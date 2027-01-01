import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { browser } from './browser.mjs'

const api = process.env.GOALISSIMO_LIVE_API
const base = process.env.GOALISSIMO_TEST_URL
const suffix = randomUUID().slice(0, 8)
const password = randomUUID()

async function request(path, data, token, method = data ? 'POST' : 'GET') {
  const response = await fetch(api + '/api/v1' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: token }) },
    body: JSON.stringify(data),
  })
  assert.ok(response.ok, path + ' ' + response.status)
  if (path === '/auth/login') return response.headers.get('Authorization')
  return response.status === 204 ? null : response.json()
}

async function register(username, role, fields, owner) {
  const { id } = await request('/users/register', {
    username, password, fullName: username, email: username + '@example.org',
    gender: 'MALE', requestedRole: role, [role.toLowerCase()]: fields,
  })
  const login = () => request('/auth/login', { username, password })
  if (owner) {
    const application = await request('/users/role-applications', { role: 'ROLE_' + role }, await login())
    await request('/users/role-applications/' + application.id + '/decision', { approved: true }, owner)
  }
  return { id, token: await login() }
}

async function prepareMatch() {
  const owner = 'owner-' + suffix
  const { token } = await register(owner, 'ORGANIZER', {})
  const referee = 'ref-' + suffix
  await register(referee, 'REFEREE', { qualificationLevel: 'A', refereeSince: '2020-01-01' }, token)
  const other = 'other-' + suffix
  await register(other, 'REFEREE', { qualificationLevel: 'B' }, token)
  const title = 'Кубок ' + suffix
  const tournament = await request('/tournaments', {
    title, format: 'CUP', plannedTeamCount: 2, playersPerTeam: 1,
  }, token)
  const root = '/tournaments/' + tournament.id
  const players = new Map()
  for (const i of [1, 2]) {
    const team = await request('/teams', { title: 'Команда ' + i + ' ' + suffix }, token)
    const path = '/teams/' + team.id
    const coach = await register('coach' + i + '-' + suffix, 'COACH', {
      teamId: team.id, qualificationLevel: 'A',
    }, token)
    await request(path + '/coaches/' + coach.id, undefined, token, 'PUT')
    await request(root + path, undefined, token, 'PUT')
    const name = 'player' + i + '-' + suffix
    await register(name, 'PLAYER', {}, token)
    const roster = await request(path + '/roster', undefined, coach.token)
    const player = roster.availablePlayers.find(item => item.displayName === name)
    assert.ok(player)
    players.set(team.id, player)
    await request(path + '/roster/' + player.id, undefined, coach.token, 'PUT')
    await request(root + path + '/roster', undefined, coach.token, 'PUT')
  }
  const draw = await request(root + '/draw', { ratings: {} }, token)
  await request(root + '/draw/' + draw.id + '/confirmation', undefined, token, 'PUT')
  const start = new Date(Date.now() - 7200000).toISOString()
  const end = new Date(Date.now() - 1800000).toISOString()
  await request(root + '/stadiums', {
    title: 'Стадион ' + suffix, city: 'Москва', address: 'Улица ' + suffix, windows: [{ start, end }],
  }, token)
  const draft = await request(root + '/schedule/drafts', { durationMinutes: 60 }, token)
  const [match] = await request(root + '/schedule/drafts/' + draft.id + '/publication', undefined, token, 'PUT')
  return { owner, other, referee, root, match, scorer: players.get(match.firstTeam.id) }
}

// Только для одноразовой локальной базы. ID первого нового профиля судьи задаёт стенд.
test('От расписания до счёта и статистики на локальном API', { skip: !api, timeout: 120000 }, async t => {
  assert.match(api, /^http:\/\/127\.0\.0\.1:\d+$/)
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
  const refereeId = process.env.GOALISSIMO_TEST_REFEREE_ID ?? '1'
  const { owner, referee, other, root, match, scorer } = await prepareMatch()
  const card = '/matches/' + match.id
  const protocol = card + '/protocol'
  const { command, click, evaluate, expectVisible, fill, key, viewport } = await browser(t)
  const visit = path => command('/url', { url: base + path })
  const has = text => expectVisible(`document.querySelector('main')?.innerText.includes('${text}')`)
  const press = async text => {
    const button = `[...document.querySelectorAll('main button,main a')].find(b => b.textContent === '${text}' && !b.disabled && b.offsetWidth)`
    await expectVisible('!!' + button)
    await evaluate(button + '.click()')
  }
  const select = (name, value) => evaluate(`const el=document.querySelector('select[name=${name}]')
    el.value='${value}'; el.dispatchEvent(new Event('change', {bubbles:true}))`)
  const widths = async () => {
    for (const width of [768, 390, 1440]) {
      await viewport(width)
      await expectVisible('document.documentElement.scrollWidth <= innerWidth')
    }
  }
  const login = async username => {
    await visit('/login')
    await fill('username', username)
    await fill('password', password)
    await key('\uE007')
    await has(username)
  }
  const logout = async () => {
    await click('header button:not([aria-controls])')
    await expectVisible("!!document.querySelector('header a[href=\"/login\"]')")
  }
  await viewport(1440)
  await login(owner)
  await visit(root + '/schedule')
  await has(match.firstTeam.title)
  await click('main a[href^="' + card + '?"]')
  await has('Событий пока нет')
  await press('К расписанию турнира')
  await has('Опубликованное расписание')
  await click('main a[href^="' + card + '?"]')
  await press('Назначить судью')
  await fill('refereeId', refereeId)
  await press('Сохранить')
  await has('Судья №' + refereeId)
  await widths()
  await press('Открыть протокол')
  await press('Добавить событие')
  await select('type', 'YELLOW_CARD')
  await fill('description', 'Спор с судьёй')
  await press('Сохранить')
  await has('Жёлтая карточка')
  await press('Удалить')
  await press('Отмена')
  await command('/refresh')
  await has('Спор с судьёй')
  await press('Удалить')
  await press('Подтвердить удаление')
  await has('Событий пока нет')
  await logout()

  await login(other)
  await visit(protocol)
  await press('Добавить событие')
  await fill('playerId', String(scorer.id))
  await fill('description', 'Попытка другого судьи')
  await press('Сохранить')
  await has('Изменять события могут')
  await press('Отмена')
  await logout()

  await login(referee)
  await visit(protocol)
  await has('Событий пока нет')
  await press('Добавить событие')
  await fill('playerId', '999999')
  await fill('description', 'Удар головой')
  await press('Сохранить')
  await has('Игрока нет в утверждённых составах')
  await widths()
  await fill('playerId', String(scorer.id))
  await press('Сохранить')
  await has('Удар головой')
  await press('Изменить')
  await fill('description', 'Гол со штрафного')
  await press('Сохранить')
  await has('Гол со штрафного')
  await command('/refresh')
  await has('Гол со штрафного')
  await widths()
  await press('Подтвердить результат')
  await fill('firstTeamScore', '2')
  await fill('secondTeamScore', '0')
  await select('result', 'FIRST_TEAM_WIN_REGULATION')
  await press('Подтвердить')
  await has('Счёт расходится с голами')
  await widths()
  await fill('firstTeamScore', '1')
  await press('Подтвердить')
  await expectVisible("location.pathname === '/matches' && location.hash === '#match-results'")
  await has('Расписание на ближайшие дни')
  await has(match.firstTeam.title)
  await click('main a[href^="' + card + '?"][href*="from=results"]')
  await has('Открыть протокол')
  await has('Гол со штрафного')
  await has('1:0')
  await widths()
  await press('Статистика · ' + match.firstTeam.title)
  await has('Процент побед')
  await expectVisible("[...document.querySelectorAll('main dd')].map(d=>d.textContent).join(',').startsWith('1,1,100')")
  await press('Футболисты')
  await expectVisible("!!document.querySelector('main form[aria-label=\"Поиск по игроку или команде\"] input[name=query]')")
  await fill('query', scorer.displayName)
  await key('\uE007')
  await expectVisible(`new URLSearchParams(location.search).get('query') === '${scorer.displayName}'`)
  await has('ID игрока · ' + scorer.id)
  await expectVisible("document.querySelector('main article dd')?.textContent === '1'")
  await press('Нарушения')
  await has('Сводка нарушений пока недоступна')
  await visit('/')
  await has(match.firstTeam.title)
  await click('main a[href="' + card + '?from=home"]')
  await has('1:0')
  await press('На главную')
  await has('Последние результаты')
  const logs = await command('/log', { type: 'browser' })
  assert.deepEqual(logs.filter(row => row.level === 'SEVERE' && row.source !== 'network'), [])
})
