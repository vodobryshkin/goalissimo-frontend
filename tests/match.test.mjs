import assert from 'node:assert/strict'
import { test } from 'node:test'
import { startApp } from './app.mjs'
import { browser } from './browser.mjs'

test('Карточка матча, назначение судьи, события и подтверждение счёта', { timeout: 90000 }, async t => {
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
  const writes = []
  const scores = []
  const pendingRequests = []
  let deny = false
  let pendingOffline = false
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
    if (pathname === '/api/v1/matches/12/result' && req.method === 'PUT') {
      let body = ''
      for await (const chunk of req) body += chunk
      const data = JSON.parse(body)
      scores.push(data)
      if (data.firstTeamScore) return reply(409, { detail: 'MATCH_RESULT_SCORE_MISMATCH' })
      if (deny) return reply(403, { detail: 'MATCH_RESULT_FORBIDDEN' })
      match.score = { firstTeamScore: data.firstTeamScore, secondTeamScore: data.secondTeamScore }
      return reply(204)
    }
    if (pathname.startsWith('/api/v1/matches/12/events')) {
      const id = Number(pathname.split('/').at(-1))
      const event = events.find(item => item.id === id)
      if (req.method === 'GET') {
        if (!id) return reply(200, events)
        return event ? reply(200, event) : reply(404, { detail: 'MATCH_EVENT_NOT_FOUND' })
      }
      if (deny) return reply(403, { detail: 'MATCH_EVENT_FORBIDDEN' })
      if (req.method === 'DELETE' && event) {
        writes.push('DELETE')
        events.splice(events.indexOf(event), 1)
        return reply(204)
      }
      let body = ''
      for await (const chunk of req) body += chunk
      const data = JSON.parse(body)
      if (data.playerId === 99) return reply(400, { detail: 'PLAYER_NOT_IN_MATCH_ROSTER' })
      writes.push([req.method, data])
      if (event && req.method === 'PATCH') return reply(200, Object.assign(event, data))
      events.push({ ...data, id: 2 })
      return reply(201, events.at(-1))
    }
    switch (pathname) {
      case '/api/v1/tournaments/7/teams': return owner ? reply(200, { participants: [], availableTeams: [] }) : reply(403)
      case '/api/v1/auth/me': return reply(200, user)
      case '/api/v1/matches/results': return reply(200, { items: match.score ? [match] : [], page, totalPages: 3 })
      case '/api/v1/matches/upcoming': return reply(200, { items: [], page, totalPages: 2 })
      case '/api/v1/matches/pending-results': {
        const query = searchParams.get('query')
        pendingRequests.push({ query, page })
        if (pendingOffline) return reply(503)
        const matchesQuery = [match.tournament, match.firstTeam, match.secondTeam]
          .some(item => item.title.toLowerCase().includes(query.toLowerCase()))
        const allowed = owner || (user.roles.includes('ROLE_REFEREE') && !deny && match.refereeId)
        const found = allowed && !match.score && Date.parse(match.end) <= Date.now() && matchesQuery
        return reply(200, { items: found && page === 0 ? [match] : [], page, totalPages: found ? 1 : 0 })
      }
      case '/api/v1/matches/12': return offline ? reply(503) : reply(200, match)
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
  assert.equal(await evaluate("return !!document.querySelector('#pending-results')"), false)
  assert.equal(pendingRequests.length, 0)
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

  match.score = null
  await open('/account')
  await has('Матчи и расписание')
  await click('main a[href="/matches"]')
  await has('Ожидают результата')
  await has('Заполнить протокол')
  await expectVisible("document.querySelector('#match-results').nextElementSibling.id === 'pending-results'")
  await widths()
  await open('/matches?resultsQuery=Лига&pendingQuery=Север&pendingPage=2#pending-results')
  await has('К первой странице')
  await click('#pending-results a[href$="#pending-results"]')
  await has('Заполнить протокол')
  assert.ok(pendingRequests.some(item => item.query === 'Север' && item.page === 1))
  assert.equal(await evaluate("return new URLSearchParams(location.search).get('resultsQuery')"), 'Лига')
  await fill('pendingQuery', 'Кубок')
  await click('#pending-results button[type="submit"]')
  await expectVisible("new URLSearchParams(location.search).get('pendingQuery') === 'Кубок'")
  assert.equal(await evaluate('return location.hash'), '#pending-results')
  await has('Заполнить протокол')
  await click('#pending-results a[href$="#protocol"]')
  await expectVisible("location.pathname === '/matches/12' && location.hash === '#protocol'")
  await has('К списку матчей')
  await click('main a[href$="#pending-results"]')
  await has('Заполнить протокол')
  pendingOffline = true
  await command('/refresh')
  await has('Сервис недоступен')
  await has('Расписание на ближайшие дни')
  pendingOffline = false
  await click('#pending-results a[href*="pendingQuery="]:not([href*="#"])')
  await has('Заполнить протокол')

  const protocol = '/matches/12/protocol'
  const start = match.start
  const end = match.end
  match.start = '2099-03-20T10:00:00Z'
  match.end = '2099-03-20T11:00:00Z'
  await open(protocol + '?from=schedule')
  await has('События можно добавлять с начала матча')
  await expectVisible("location.pathname === '/matches/12' && location.hash === '#protocol'")
  assert.equal(await evaluate("return !!document.querySelector('#protocol button')"), false)
  await has('К расписанию турнира')
  match.start = start
  match.end = end
  owner = false
  await open(protocol)
  await has('Изменять протокол могут')
  assert.equal(await evaluate("return !!document.querySelector('main button')"), false)
  user.roles = ['ROLE_REFEREE']
  deny = true
  await open('/matches')
  await has('Матчей, ожидающих результата, пока нет')
  deny = false
  await command('/refresh')
  await has('Заполнить протокол')
  await click('#pending-results a[href$="#protocol"]')
  await expectVisible("location.pathname === '/matches/12' && location.hash === '#protocol'")
  deny = true
  await press('Добавить событие')
  await fill('playerId', '99')
  await fill('description', 'Удар в угол')
  await press('Сохранить')
  await has('Изменять события могут')
  deny = false
  await press('Сохранить')
  await has('Игрока нет в утверждённых составах')
  await widths()
  await fill('playerId', '7')
  await press('Сохранить')
  await has('Игрок №7')
  await widths()
  await press('Изменить')
  await fill('description', 'Срыв атаки')
  await press('Сохранить')
  await has('Срыв атаки')
  await press('Удалить')
  await expectVisible("!!document.querySelector('dialog[open] form')")
  // Повторное открытие до отложенного события close предыдущего диалога.
  await evaluate(`const dialog = document.querySelector('dialog[open]')
    dialog.querySelector('button[type=button]').click()
    dialog.previousElementSibling.click()
    return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))`)
  assert.equal(events.length, 2)
  await press('Подтвердить удаление')
  await expectVisible("document.querySelectorAll('main ol > li').length === 1")
  await press('Изменить')
  events[0].description = 'Изменено другим судьёй'
  await fill('description', 'Другое описание')
  await press('Сохранить')
  await has('Событие уже изменено')
  await press('Отмена')
  await command('/refresh')
  await has('Изменено другим судьёй')
  await press('Удалить')
  events.length = 0
  await press('Подтвердить удаление')
  await has('Событие не найдено')
  await press('Отмена')
  await command('/refresh')
  await has('Событий пока нет')
  assert.deepEqual(writes, [
    ['POST', { type: 'GOAL', playerId: 7, description: 'Удар в угол' }],
    ['PATCH', { description: 'Срыв атаки' }],
    'DELETE',
  ])

  match.score = null
  match.end = '2099-03-20T11:00:00Z'
  await command('/refresh')
  await has('Итог можно подтвердить после окончания матча')
  match.end = end
  await command('/refresh')
  await press('Подтвердить результат')
  const select = value => evaluate(`const el=document.querySelector('select[name=result]')
    el.value='${value}'; el.dispatchEvent(new Event('change', {bubbles:true}))`)
  await fill('firstTeamScore', '1')
  await fill('secondTeamScore', '0')
  await select('DRAW_REGULATION')
  await press('Подтвердить')
  await has('Исход не соответствует счёту')
  assert.equal(scores.length, 0)
  await select('FIRST_TEAM_WIN_REGULATION')
  await press('Подтвердить')
  await has('Счёт расходится с голами')
  assert.equal(await evaluate("return document.querySelector('[name=firstTeamScore]').value"), '1')
  await widths()
  await fill('firstTeamScore', '0')
  await select('SECOND_TEAM_WIN_PENALTIES')
  deny = true
  await press('Подтвердить')
  await has('Подтвердить результат могут')
  deny = false
  await press('Подтвердить')
  await expectVisible("location.pathname === '/matches' && location.hash === '#match-results'")
  await expectVisible(`[...document.querySelectorAll('#match-results a[href^="/matches/12"] strong')]
    .map(score => score.textContent).join(':') === '0:0'`)
  await has('Матчей, ожидающих результата, пока нет')
  assert.equal(await evaluate("return !!document.querySelector('#pending-results a[href$=\"#protocol\"]')"), false)
  assert.deepEqual(scores.at(-1), { firstTeamScore: 0, secondTeamScore: 0, result: 'SECOND_TEAM_WIN_PENALTIES' })
  await click('#match-results a[href^="/matches/12"]')
  await has('Открыть протокол')
  await has('Изменить результат')
  await has('0:0')
  await widths()
  const logs = await command('/log', { type: 'browser' })
  assert.deepEqual(logs.filter(row => row.level === 'SEVERE' && row.source !== 'network'), [])
})
