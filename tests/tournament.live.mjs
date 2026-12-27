import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { browser } from './browser.mjs'

// Только для пустого локального стенда. Создаёт пользователей и турнир.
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
  return { body: await response.json(), token: response.headers.get('Authorization') }
}

async function signIn(client, username) {
  await client.command('/url', { url: base + '/login' })
  await client.fill('username', username)
  await client.fill('password', password)
  await client.key('\uE007')
  await client.expectVisible(`document.body.innerText.includes('${username}')`)
}

test('Подготовка турнира на локальном API', { skip: !api, timeout: 120000 }, async t => {
  assert.match(api, /^http:\/\/127\.0\.0\.1:\d+$/)
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
  const organizer = 'owner-' + suffix
  await request('/users/register', {
    username: organizer, password, fullName: 'Тест организатора', email: organizer + '@example.org',
    gender: 'FEMALE', requestedRole: 'ORGANIZER', organizer: {},
  })
  const { token } = await request('/auth/login', { username: organizer, password })
  const client = await browser(t)
  const { command, evaluate, expectVisible, viewport, fill, click } = client
  const has = text => expectVisible(`document.body.innerText.includes('${text}')`)
  const press = async (text, scope = 'main') => {
    const selector = `[...document.querySelectorAll('${scope} button')].find(b => b.textContent === '${text}' && !b.disabled && b.offsetWidth)`
    await expectVisible('!!' + selector)
    await evaluate(selector + '.click()')
  }
  const select = (name, value) => evaluate(`const el=document.querySelector('[name=${name}]')
    el.value='${value}'; el.dispatchEvent(new Event('change', { bubbles: true }))`)
  const widths = async () => {
    for (const width of [768, 390, 1440]) {
      await viewport(width)
      await expectVisible('document.documentElement.scrollWidth <= innerWidth')
    }
  }
  await viewport(1440)
  await signIn(client, organizer)
  await click('a[href="/tournaments/new"]')
  await has('Создание турнира')
  await widths()
  await fill('title', 'Кубок ' + suffix)
  await fill('playersPerTeam', '5')
  await fill('plannedTeamCount', '4')
  for (const format of ['CUP', 'CHAMPIONSHIP']) {
    await select('format', format)
    await expectVisible("!document.querySelector('[name=groupCount]')")
  }
  await select('format', 'CUP_WITH_GROUP_STAGE')
  await fill('groupCount', '2')
  await press('Создать турнир')
  await has('Доступные команды')
  const path = await evaluate("return location.pathname.replace(/\\/teams$/, '')")
  assert.match(path, /^\/tournaments\/\d+$/)
  const name = 'Клуб ' + suffix
  await fill('title', name)
  await press('Создать команду')
  await has(name)
  const first = (await request(path + '/teams', undefined, token)).body.availableTeams.find(team => team.title === name)
  const coach = 'coach-' + suffix
  const { body: profile } = await request('/users/register', {
    username: coach, password, fullName: 'Тренер', email: coach + '@example.org', gender: 'MALE',
    requestedRole: 'COACH', coach: { teamId: first.id, qualificationLevel: 'A' },
  })
  const coachLogin = await request('/auth/login', { username: coach, password })
  const application = await request('/users/role-applications', { role: 'ROLE_COACH' }, coachLogin.token)
  await request('/users/role-applications/' + application.body.id + '/decision', { approved: true }, token)
  const teamButton = (title, button) => evaluate(`const row=[...document.querySelectorAll('li')].find(li=>li.innerText.includes('${title}'))
    row.querySelector('${button}').click()`)
  await teamButton(name, 'button')
  await has('Участники · 1')
  await teamButton(name, 'summary')
  await fill('coach', String(profile.id))
  await press('Назначить')
  await has('Тренер назначен')
  await press('Исключить')
  await press('Отмена')
  await press('Исключить')
  await press('Подтвердить')
  await has('Участники · 0')
  for (let i = 1; i < 4; i++) await request('/teams', { title: name + '-' + i }, token)
  await command('/refresh')
  await has(name + '-3')
  for (let i = 0; i < 4; i++) {
    await teamButton(name + (i ? '-' + i : '') + ' ·', 'button')
    await has('Участники · ' + (i + 1))
  }
  await widths()
  const started = await request('/tournaments', {
    title: 'Прошедший турнир ' + suffix, playersPerTeam: 5, plannedTeamCount: 4,
    format: 'CUP', startDate: '2020-01-01',
  }, token)
  await command('/url', { url: base + '/tournaments/' + started.body.id + '/teams' })
  await has('Нет доступных команд.')
  const conflict = await fetch(api + '/api/v1/tournaments/' + started.body.id + '/teams/' + first.id, {
    method: 'PUT', headers: { Authorization: token },
  })
  assert.equal(conflict.status, 409)
  assert.equal((await conflict.json()).detail, 'TOURNAMENT_ALREADY_STARTED')
  await command('/back')
  await has('Участники · 4')
  await click('a[href$="/draw"]')
  await has('Жеребьёвка ещё не проводилась')
  await press('Провести жеребьёвку')
  await has('Группа 1')
  await click('a[href$="/teams"]')
  await has('Участники · 4')
  await press('Исключить')
  await press('Подтвердить')
  await has('Участники · 3')
  await click('a[href$="/draw"]')
  await has('Состав изменился')
  await click('a[href$="/teams"]')
  await has('Участники · 3')
  const selected = (await request(path + '/teams', undefined, token)).body
  const removed = selected.availableTeams.find(team => team.title.startsWith(name))
  await teamButton(removed.title + ' ·', 'button')
  await has('Участники · 4')
  await click('a[href$="/draw"]')
  await has('Группа 1')
  await press('Повторить жеребьёвку')
  await has('Состав или жеребьёвка изменились')
  await press('Обновить состав')
  await expectVisible("!document.querySelector('main [role=alert]')")
  const heading = await evaluate("return document.querySelector('h2').textContent")
  await click('main details summary')
  const ratings = await evaluate("return [...document.querySelectorAll('[name^=rating]')].map(i=>i.name)")
  assert.equal(ratings.length, 4)
  for (const [index, field] of ratings.entries()) await fill(field, String(index + 1))
  await press('Повторить жеребьёвку')
  await has('Корзина 1')
  assert.notEqual(await evaluate("return document.querySelector('h2').textContent"), heading)
  await press('Подтвердить корзины')
  await has('Группа 2')
  await widths()
  await press('Подтвердить жеребьёвку')
  await press('Подтвердить')
  await has('Жеребьёвка подтверждена')
  await command('/refresh')
  await has('Жеребьёвка подтверждена')
  await click('a[href$="/stadiums"]')
  await has('Доступность стадионов')
  await press('Добавить стадион')
  await press('Отмена')
  await expectVisible("!document.querySelector('dialog[open]')")
  await press('Добавить стадион')
  const stadium = 'Арена ' + suffix
  await fill('title', stadium)
  await fill('city', 'Санкт-Петербург')
  await fill('address', 'Улица Спорта, 1')
  await press('Сохранить')
  await has('Интервалов пока нет')
  await press('Изменить стадион')
  await fill('capacity', '800')
  await press('Сохранить')
  await has('Вместимость · 800')
  const date = '2030-12-12T'
  const time = (field, hour) => select(field, date + hour + ':00')
  await press('Добавить интервал')
  await time('start', '10')
  await time('end', '09')
  await press('Сохранить')
  await has('Конец интервала должен быть позже начала')
  await time('end', '14')
  await press('Сохранить')
  await has('12.12.2030, 14:00')
  await press('Изменить интервал')
  await time('end', '15')
  await press('Сохранить')
  await has('12.12.2030, 15:00')
  await press('Удалить')
  await press('Подтвердить')
  await has('Интервалов пока нет')
  await press('Добавить интервал')
  await time('start', '10')
  await time('end', '14')
  await press('Сохранить')
  await has('12.12.2030, 14:00')
  await command('/refresh')
  await has('12.12.2030, 10:00')
  await widths()
  await click('a[href$="/schedule/draft"]')
  await has('Черновик расписания')
  await fill('durationMinutes', '60')
  await press('Сформировать черновик')
  await has('Перенести матч')
  await command('/refresh')
  await has('Перенести матч')
  await widths()
  await press('Перенести матч')
  await time('start', '12')
  await client.key('\uE00C')
  await expectVisible("!document.querySelector('dialog[open]')")
  await press('Перенести матч')
  await expectVisible("document.querySelector('[name=start]')?.value.endsWith('10:00')")
  await time('start', '11')
  await press('Сохранить')
  await has('Стадион занят')
  assert.equal(await evaluate("return document.querySelector('[name=start]').value"), date + '11:00')
  await time('start', '12')
  await press('Сохранить')
  await expectVisible("!document.querySelector('dialog[open]')")
  await command('/refresh')
  await has('12.12.2030, 13:00')
  const participant = await browser(t)
  await participant.viewport(1440)
  await signIn(participant, coach)
  await participant.click('a[href="' + path + '/schedule"]')
  await participant.expectVisible("document.body.innerText.includes('Расписание пока не опубликовано')")
  await participant.command('/url', { url: base + path + '/schedule/draft' })
  await participant.expectVisible("document.body.innerText.includes('Доступ запрещён')")
  await participant.command('/back')
  await participant.expectVisible("document.body.innerText.includes('Расписание пока не опубликовано')")
  await press('Опубликовать расписание')
  await press('Отмена')
  await press('Опубликовать расписание')
  await press('Подтвердить')
  await expectVisible("location.pathname === '" + path + "/schedule'")
  await has('12.12.2030, 13:00')
  await participant.command('/refresh')
  await participant.expectVisible("document.body.innerText.includes('12.12.2030, 12:00')")
  await participant.expectVisible(`document.body.innerText.includes('${stadium}')`)
  assert.equal(await participant.evaluate("return document.querySelectorAll('tbody tr').length"), 2)
  assert.equal(await participant.evaluate("return document.querySelectorAll('main button').length"), 0)
  for (const width of [1440, 768, 390]) {
    await participant.viewport(width)
    await participant.expectVisible('document.documentElement.scrollWidth <= innerWidth')
  }
  await command('/url', { url: base + path + '/stadiums' })
  await has('Доступность стадионов')
  await press('Удалить')
  await press('Подтвердить')
  await has('Интервал нужен для уже опубликованного матча')
  await participant.command('/url', { url: base + '/tournaments/' + started.body.id + '/schedule' })
  await participant.expectVisible("document.body.innerText.includes('Доступ запрещён')")
  await command('/url', { url: base + path + '/schedule/draft' })
  await has('Сформировать черновик')
  await fill('durationMinutes', '30')
  await press('Сформировать черновик')
  await has('Перенести матч')
  await participant.command('/url', { url: base + path + '/schedule' })
  await participant.expectVisible("document.body.innerText.includes('12.12.2030, 13:00')")
  assert.ok(!await participant.evaluate("return document.body.innerText.includes('10:30')"))
  // Отдельная учётная запись игрока. Для подготовки состава используем API тренера.
  const player = 'player-' + suffix
  await request('/users/register', {
    username: player, password, fullName: player, email: player + '@example.org', gender: 'MALE',
    requestedRole: 'PLAYER', player: {},
  })
  const playerLogin = await request('/auth/login', { username: player, password })
  const role = await request('/users/role-applications', { role: 'ROLE_PLAYER' }, playerLogin.token)
  await request('/users/role-applications/' + role.body.id + '/decision', { approved: true }, token)
  const approvedCoach = await request('/auth/login', { username: coach, password })
  const roster = '/teams/' + first.id + '/roster'
  const squad = (await request(roster, undefined, approvedCoach.token)).body
  const footballer = squad.availablePlayers.find(item => item.displayName === player)
  assert.ok(footballer)
  await request(roster + '/' + footballer.id, undefined, approvedCoach.token, 'PUT')
  const viewer = await browser(t)
  await signIn(viewer, player)
  await viewer.command('/url', { url: base + path + '/schedule' })
  await viewer.expectVisible("document.body.innerText.includes('12.12.2030, 13:00')")
  await viewer.expectVisible("document.querySelectorAll('tbody tr').length === 2")

  for (const [format, heading] of [['CUP', 'Пара 1'], ['CHAMPIONSHIP', 'Порядок команд']]) {
    await command('/url', { url: base + '/tournaments/new' })
    await has('Создание турнира')
    await fill('title', format + ' ' + suffix)
    await select('format', format)
    await fill('playersPerTeam', '5')
    await fill('plannedTeamCount', '2')
    await press('Создать турнир')
    await has('Доступные команды')
    const other = await evaluate("return location.pathname.slice(0, -6)")
    await teamButton(name + ' ·', 'button')
    await has('Участники · 1')
    await teamButton(name + '-1 ·', 'button')
    await has('Участники · 2')
    await click('a[href$="/draw"]')
    await has('Жеребьёвка ещё не проводилась')
    await press('Провести жеребьёвку')
    await has(heading)
    await press('Подтвердить жеребьёвку')
    await press('Подтвердить')
    await has('Жеребьёвка подтверждена')
    await request(other + '/stadiums', {
      title: format + ' ' + stadium, city: 'Казань', address: 'Улица Спорта, 2',
      windows: [{ start: '2031-03-05T09:00:00+03:00', end: '2031-03-05T18:00:00+03:00' }],
    }, token)
    await click('a[href$="/schedule/draft"]')
    await has('Сформировать черновик')
    await fill('durationMinutes', '45')
    await press('Сформировать черновик')
    await has('Перенести матч')
    await press('Опубликовать расписание')
    await press('Подтвердить')
    await expectVisible("location.pathname === '" + other + "/schedule'")
    await has(format + ' ' + stadium)
  }
  const coachLogs = await participant.command('/se/log', { type: 'browser' })
  assert.deepEqual(coachLogs.filter(entry => entry.level === 'SEVERE'), [])
  const logs = await command('/se/log', { type: 'browser' })
  assert.deepEqual(logs.filter(entry => entry.level === 'SEVERE'), [])
})
