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
  const base = await startApp(t, 3124, (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://127.0.0.1')
    const page = Number(searchParams.get('page'))
    function reply(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }
    if (req.headers.authorization !== 'Bearer match') return reply(401)
    switch (pathname) {
      case '/api/v1/auth/me': return reply(200, user)
      case '/api/v1/matches/results': return reply(200, { items: [match], page, totalPages: 3 })
      case '/api/v1/matches/upcoming': return reply(200, { items: [], page, totalPages: 2 })
      case '/api/v1/matches/12': return offline ? reply(503) : reply(200, match)
      case '/api/v1/matches/12/events': return reply(200, events)
      default: return reply(404)
    }
  })
  const { command, click, expectVisible, viewport, evaluate } = await browser(t)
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
})
