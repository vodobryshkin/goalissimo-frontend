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

test('Кабинет тренера на изолированном API', { skip: !api, timeout: 120000 }, async t => {
  assert.match(api, /^http:\/\/127\.0\.0\.1:\d+$/)
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
  const { token: owner } = await register('owner-' + suffix, 'ORGANIZER', {})
  const title = 'Атлант ' + suffix
  const team = await request('/teams', { title }, owner)
  const path = '/teams/' + team.id
  const username = 'coach-' + suffix
  const coach = await register(username, 'COACH', { teamId: team.id, qualificationLevel: 'A' }, owner)
  await request(path + '/coaches/' + coach.id, undefined, owner, 'PUT')
  const other = await request('/teams', { title: suffix + ' 0' + 'Б'.repeat(130) }, owner)
  for (let i = 1; i < 9; i++) await request('/teams', { title: suffix + ' ' + i + 'Б'.repeat(130) }, owner)

  const { command, evaluate, expectVisible, viewport, fill, key, click } = await browser(t)
  const visit = route => command('/url', { url: base + route })
  const has = label => expectVisible('document.querySelector("main")?.innerText.includes(' + JSON.stringify(label) + ')')
  const press = async label => {
    const selector = `[...document.querySelectorAll('main button,main a')].find(b=>b.textContent==='${label}'&&!b.disabled&&b.offsetWidth)`
    await expectVisible('!!' + selector)
    await evaluate(selector + '.click()')
  }
  const widths = async () => {
    for (const width of [768, 390, 1440]) {
      await viewport(width)
      await expectVisible('document.documentElement.scrollWidth <= innerWidth')
    }
  }
  await viewport(1440)
  await visit(path)
  await expectVisible("location.pathname === '/login'")
  await fill('username', username)
  await fill('password', password)
  await key('\uE007')
  await has(title)
  await click('a[href="/teams"]')
  await has('Найти')
  await fill('query', 'нет-' + suffix)
  await press('Найти')
  await has('Команды не найдены')
  await fill('query', suffix)
  await press('Найти')
  await has('Далее')
  await widths()
  await press('Далее')
  await has('Страница 2')
  await click('main li a')
  await expectVisible("document.querySelector('main h1').innerText.includes('" + suffix + "')")
  await press('Все команды')
  await has('Страница 2')
  assert.equal(await evaluate("return document.querySelector('[name=query]').value"), suffix)
  await visit('/teams?query=' + suffix + '+0')
  await expectVisible("!!document.querySelector('main li a')")
  await click('main li a')
  await has('только тренеру этой команды')
  assert.equal(await evaluate("return document.querySelector('main input[type=file]')"), null)
  await visit(path)
  await has('В составе пока нет футболистов')
  await widths()
  await click('main summary')
  for (const color of ['red', 'blue']) {
    await evaluate(`const el=document.querySelector('main input[type=file]')
      const canvas=document.createElement('canvas'); canvas.width=canvas.height=16
      const ctx=canvas.getContext('2d'); ctx.fillStyle='${color}'; ctx.fillRect(0,0,16,16)
      const bytes=Uint8Array.from(atob(canvas.toDataURL().split(',')[1]),c=>c.charCodeAt(0))
      const data=new DataTransfer(); data.items.add(new File([bytes],'club.png',{type:'image/png'}))
      el.files=data.files; el.dispatchEvent(new Event('change',{bubbles:true}))`)
    await press('Сохранить логотип')
    await has('Логотип сохранён')
    await command('/refresh')
    await expectVisible("document.querySelector('main img')?.naturalWidth === 16")
    await click('main summary')
  }
  const player = 'forward-' + suffix
  await register(player, 'PLAYER', {}, owner)
  await press('Добавить футболиста')
  await has('Найти')
  await fill('query', player)
  await press('Найти')
  await expectVisible("document.querySelectorAll('tbody tr').length === 1")
  await has(player)
  await widths()
  await press('Добавить')
  await has('Подтвердить')
  await key('\uE00C')
  await expectVisible("!document.querySelector('dialog[open]')")
  await press('Добавить')
  await press('Подтвердить')
  await has('В составе')
  await press('← К команде')
  await has(player)
  await widths()
  await evaluate("document.querySelector('tbody tr').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true}))")
  await has('Исключить футболиста')
  await press('Отмена')
  await evaluate("document.querySelector('tbody button').focus()")
  await key('\uE007')
  await press('Подтвердить')
  await has('В составе пока нет футболистов')
  await command('/refresh')
  await has('В составе пока нет футболистов')
  await visit(path + '/players?query=' + player)
  await press('Добавить')
  await press('Подтвердить')
  await has('В составе')
  await visit(path)
  await has(player)
  const tournament = await request('/tournaments', {
    title: 'Турнир ' + suffix, format: 'CUP', plannedTeamCount: 2, playersPerTeam: 2,
  }, owner)
  const second = await request('/teams', { title: 'Запасная ' + suffix }, owner)
  await request('/teams/' + second.id + '/coaches/' + coach.id, undefined, owner, 'PUT')
  const root = '/tournaments/' + tournament.id
  await visit('/account')
  await has('Перейти к заявке')
  await fill('tournament', '99999999')
  await press('Перейти к заявке')
  await has('Турнир №99999999')
  await press('Заявить команду')
  await has('Турнир не найден')
  await command('/back')
  await has('Перейти к заявке')
  await fill('tournament', String(tournament.id))
  await press('Перейти к заявке')
  await has('Заявка на участие')
  const choose = async () => {
    assert.equal(await evaluate("return document.querySelector('select[name=team]').options.length"), 2)
    await evaluate(`const el=document.querySelector('select[name=team]'); el.value='${team.id}'
      el.dispatchEvent(new Event('change', {bubbles:true}))`)
  }
  await choose()
  await widths()
  await press('Заявить команду')
  await has('зарегистрирована')
  const receipt = await evaluate("return document.querySelector('main [role=status] strong').innerText")
  assert.match(receipt, /^Заявка №\d+ зарегистрирована$/)
  assert.equal(await evaluate("return !!document.querySelector('main button[type=submit]')"), false)
  await widths()
  await command('/refresh')
  await has('Заявить команду')
  await choose()
  assert.ok(!await evaluate("return document.body.innerText.includes('зарегистрирована')"))
  await press('Заявить команду')
  await has(receipt)
  assert.equal(await evaluate("return location.pathname"), root + '/apply')
  await press('Состав на турнир')
  await has('Утвердить состав')
  const snapshot = root + path + '/roster'
  assert.equal(await evaluate("return location.pathname"), snapshot)
  const confirm = async () => {
    await press('Утвердить состав')
    await has('После утверждения')
    await press('Подтвердить')
  }
  await press('Утвердить состав')
  await press('Отмена')
  await expectVisible("!document.querySelector('dialog[open]')")
  await confirm()
  await has('Команда не включена')
  // Включение в турнир выполняет организатор независимо от подачи заявки тренером.
  await request(root + path, undefined, owner, 'PUT')
  await confirm()
  await has('В составе недостаточно футболистов')
  const extra = 'keeper-' + suffix
  await register(extra, 'PLAYER', {}, owner)
  const current = await request(path + '/roster', undefined, coach.token)
  const keeper = current.availablePlayers.find(item => item.displayName === extra)
  assert.ok(keeper)
  await request(path + '/roster/' + keeper.id, undefined, coach.token, 'PUT')
  await confirm()
  await has('Основной состав изменился')
  await command('/refresh')
  await has(extra)
  await widths()
  await fill('query', player)
  await press('Найти')
  await expectVisible("document.querySelectorAll('tbody tr').length === 1")
  await press('Утвердить состав')
  await has('После утверждения')
  assert.equal(await evaluate("return document.querySelectorAll('dialog[open] li').length"), 2)
  await press('Подтвердить')
  await has('Утверждённый состав на турнир')
  await expectVisible("document.querySelectorAll('main [role=status] li').length === 2")
  await command('/refresh')
  await has('Утвердить состав')
  assert.ok(!await evaluate("return document.body.innerText.includes('Утверждённый состав')"))
  await request(path + '/roster/' + keeper.id, undefined, coach.token, 'DELETE')
  await visit(path)
  await has('Основной состав')
  await click('main section:last-child details summary')
  await fill('tournament', String(tournament.id))
  await press('Открыть состав')
  await has('Утвердить состав')
  await confirm()
  await has('Сохранённый состав отличается')
  await has(extra)
  await widths()
  await visit(root + '/teams/' + other.id + '/roster')
  await has('Доступ запрещён')
  assert.equal(await evaluate("return document.querySelector('main table')"), null)
  const logs = await command('/se/log', { type: 'browser' })
  assert.deepEqual(logs.filter(entry => entry.level === 'SEVERE'), [])
})
