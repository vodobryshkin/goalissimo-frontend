import assert from 'node:assert/strict'
import { test } from 'node:test'
import { startApp } from './app.mjs'
import { browser } from './browser.mjs'

test('Карточка опубликованного матча и возврат к результатам', { timeout: 90000 }, async t => {
  const user = { id: 31, username: 'match-user', roles: ['ROLE_PLAYER'] }
  const match = {
    id: 12, tournament: { id: 7, title: 'Кубок города' }, refereeId: null,
    firstTeam: { id: 8, title: 'Север' }, secondTeam: { id: 9, title: 'Волга' },
    stadium: { id: 9, title: 'Арена' }, start: '2025-03-20T10:00:00Z', end: '2025-03-20T11:00:00Z',
    score: { firstTeamScore: 0, secondTeamScore: 0 },
  }
  const events = []
  let offline = false
  let owner = false
  const assignments = []
  const base = await startApp(t, 3124, async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://127.0.0.1')
    const page = Number(searchParams.get('page'))
    function reply(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }
    if (req.headers.authorization !== 'Bearer match') return reply(401)
    if (pathname === '/api/v1/matches/12/referee' && req.method === 'PUT') {
      let body = ''
      for await (const chunk of req) body += chunk
      const data = JSON.parse(body)
      assignments.push(data)
      if (data.refereeId === 66) return reply(409, { detail: 'REFEREE_ROLE_REQUIRED' })
      if (data.refereeId === 67) return reply(404, { detail: 'REFEREE_NOT_FOUND' })
      match.refereeId = data.refereeId
      return reply(204)
    }
    switch (pathname) {
      case '/api/v1/tournaments/7/teams': return owner ? reply(200, { participants: [], availableTeams: [] }) : reply(403)
      case '/api/v1/auth/me': return reply(200, user)
      case '/api/v1/matches/results': return reply(200, { items: [match], page, totalPages: 3 })
      case '/api/v1/matches/upcoming': return reply(200, { items: [], page, totalPages: 2 })
      case '/api/v1/matches/12': return offline ? reply(503) : reply(200, match)
      case '/api/v1/matches/12/events': return reply(200, events)
      default: return reply(404)
    }
  })
  const { command, click, expectVisible, viewport, evaluate, fill, key } = await browser(t)
  const open = path => command('/url', { url: base + path })
  const has = text => expectVisible(`document.querySelector('main')?.innerText.includes('${text}')`)
  const widths = async () => {
    for (const width of [1440, 768, 390]) {
      await viewport(width)
      await expectVisible('document.documentElement.scrollWidth <= innerWidth')
    }
  }

  await open('/matches/12')
  await has('Войдите')
  for (const name of ['goalissimo-access', 'goalissimo-refresh']) {
    await command('/cookie', { cookie: { name, value: 'match', httpOnly: true, path: '/' } })
  }
  await open('/matches/99')
  await has('404')
  const list = '/matches?upcomingQuery=A&upcomingPage=2&resultsQuery=B&resultsPage=3'
  await open(list)
  await has('Волга')
  await click('main a[href^="/matches/12"]')
  await has('Событий пока нет')
  await has('0:0')
  await has('13:00 — 14:00 МСК')
  await click('main a[href^="/matches?"]')
  await has('По запросу матчи не найдены')
  assert.equal(await evaluate('return location.search'), new URL(base + list).search)
  await command('/back')
  await has('Событий пока нет')
  await command('/forward')
  await has('По запросу матчи не найдены')

  offline = true
  await open('/matches/12')
  await has('Сервис недоступен')
  offline = false
  events.push({ id: 1, playerId: null, type: 'YELLOW_CARD', description: 'Задержка игры' })
  await click('main a[href="/matches/12"]')
  await has('Жёлтая карточка')
  await has('Задержка игры')
  await widths()
  match.firstTeam.title = 'Команда'.repeat(30)
  await command('/refresh')
  await has(match.firstTeam.title)
  await widths()
  const press = async text => {
    const button = `[...document.querySelectorAll('main button')].find(b => b.textContent === '${text}' && !b.disabled && b.offsetWidth)`
    await expectVisible('!!' + button)
    await evaluate(button + '.click()')
  }
  match.firstTeam.title = 'Север'
  user.roles.push('ROLE_ORGANIZER')
  await command('/refresh')
  await has('Судья не назначен')
  assert.equal(await evaluate("return !!document.querySelector('main dialog')"), false)
  owner = true
  await command('/refresh')
  await press('Назначить судью')
  await fill('refereeId', '66')
  await press('Сохранить')
  await has('нет подтверждённой роли судьи')
  assert.equal(await evaluate("return document.querySelector('[name=refereeId]').value"), '66')
  await fill('refereeId', '67')
  await press('Сохранить')
  await has('Профиль судьи не найден')
  await widths()
  await key('\uE00C')
  await press('Назначить судью')
  await fill('refereeId', '68')
  await press('Сохранить')
  await has('Судья №68')
  await press('Заменить судью')
  await fill('refereeId', '69')
  await press('Сохранить')
  await has('Судья №69')
  await command('/refresh')
  await has('Судья №69')
  assert.deepEqual(assignments, [66, 67, 68, 69].map(refereeId => ({ refereeId })))
})
