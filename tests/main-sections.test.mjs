import assert from 'node:assert/strict'
import { test } from 'node:test'
import { startApp } from './app.mjs'
import { browser } from './browser.mjs'

const user = { id: 1, username: 'test-catalog', roles: ['ROLE_USER'] }
const upcomingMatch = {
  id: 21,
  tournament: { id: 1, title: 'Кубок факультета' },
  firstTeam: { id: 1, title: 'Север' },
  secondTeam: { id: 2, title: 'Юг' },
  stadium: { id: 1, title: 'Локальная арена' },
  start: '2030-12-01T10:00:00Z',
  end: '2030-12-01T11:00:00Z',
  score: null,
}
const completedMatch = {
  ...upcomingMatch,
  id: 10,
  firstTeam: { id: 3, title: 'Запад' },
  secondTeam: { id: 4, title: 'Восток' },
  score: { firstTeamScore: 0, secondTeamScore: 3 },
}

test('Главная, каталоги турниров и матчей и статистика через API', { timeout: 60000 }, async t => {
  const calls = []
  let retry = false
  let allowSchedule = false
  let catalogStatus = 200
  let organizer = false
  let drawConfirmed = false
  let resultsStatus = 200
  const tournamentTitles = ['Кубок факультета по футболу', 'Турнир №2 — ' + 'ДлинноеНазвание'.repeat(12)]
  let tournaments = Array.from({ length: 13 }, (_, index) => ({
    id: 100 + index,
    title: tournamentTitles[index] ?? 'Турнир №' + (index + 1),
    description: index === 0 ? 'Турнир всех факультетов' : null,
    format: index === 0 ? 'CUP_WITH_GROUP_STAGE' : index === 2 ? 'CUP' : 'CHAMPIONSHIP',
    playersPerTeam: 7,
    plannedTeamCount: 12,
    startDate: index === 0 ? '2030-12-01' : index <= 2 ? '2024-12-01' : null,
  }))
  const teams = Array.from({ length: 6 }, (_, index) => ({ id: index + 1, title: 'Команда №' + (index + 1) }))
  const league = { id: 101, title: tournamentTitles[1] }
  const cup = { id: 102, title: tournaments[2].title }
  const leagueResults = Array.from({ length: 7 }, (_, index) => ({
    ...completedMatch,
    id: 40 + index,
    tournament: league,
    firstTeam: index < 2 ? teams[0] : teams[2],
    secondTeam: index < 2 ? teams[1] : teams[3],
    start: '2024-12-01T10:00:00Z',
    end: '2024-12-01T11:00:00Z',
    score: index === 0 ? { firstTeamScore: 0, secondTeamScore: 0 } : { firstTeamScore: 2, secondTeamScore: 1 },
  }))
  const base = await startApp(t, 3121, (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://127.0.0.1')
    const index = Number(searchParams.get('page') ?? 0)
    const query = searchParams.get('query')
    const size = Number(searchParams.get('size'))
    const page = (items, totalPages = 1) => ({ items, page: index, totalPages })
    function reply(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }

    if (pathname === '/api/v1/auth/login' && req.method === 'POST') {
      res.setHeader('Authorization', 'Bearer catalog-test')
      res.setHeader('X-Refresh-Token', 'catalog-test-refresh')
      return reply(200, user)
    }

    calls.push({ pathname, query, index, size, method: req.method })
    if (req.method !== 'GET' || req.headers.authorization !== 'Bearer catalog-test') return reply(401)
    switch (pathname) {
      case '/api/v1/auth/me': return reply(200, organizer ? { ...user, roles: ['ROLE_ORGANIZER'] } : user)
      case '/api/v1/auth/me/avatar': return reply(404)
      case '/api/v1/teams/mine':
      case '/api/v1/users/role-applications/mine': return reply(200, [])
      case '/api/v1/tournaments/mine': return reply(200, page([], 0))
      case '/api/v1/tournaments':
        if (catalogStatus !== 200) return reply(catalogStatus)
        return reply(200, {
          ...page(tournaments.slice(index * size, (index + 1) * size), Math.ceil(tournaments.length / size)),
          size,
          totalElements: tournaments.length,
        })
      case '/api/v1/tournaments/100/teams':
        return organizer ? reply(200, { participants: teams, availableTeams: [{ id: 90, title: 'Свободная команда' }] })
          : reply(403)
      case '/api/v1/tournaments/100/schedule': return reply(200, [])
      case '/api/v1/tournaments/100/draw':
        return drawConfirmed ? reply(200, { tournamentId: 100, phase: 'CONFIRMED' }) : reply(404)
      case '/api/v1/matches/upcoming':
        if (query === league.title) {
          return reply(200, page([{ ...upcomingMatch, tournament: league, firstTeam: teams[4], secondTeam: teams[5] }]))
        }
        if (size === 100) return reply(200, page([], 0))
        if (query === 'закрыто') return reply(403)
        if (query === 'пусто' || !allowSchedule) return reply(200, page([], 0))
        if (query === 'Север') return reply(200, page([upcomingMatch, { ...upcomingMatch, id: 23 }]))
        return reply(200, page([index ? {
          ...upcomingMatch, id: 22, firstTeam: { id: 5, title: 'Вторая страница' },
        } : upcomingMatch], 2))
      case '/api/v1/matches/results':
        if (query === league.title) {
          if (resultsStatus !== 200) return reply(resultsStatus)
          return reply(200, index === 0
            ? page([{ ...completedMatch, tournament: { ...league, id: 999 } }, ...leagueResults.slice(0, 6)], 2)
            : page(leagueResults.slice(6), 2))
        }
        if (query === cup.title) return reply(200, page([{ ...leagueResults[1], tournament: cup }]))
        if (size === 100) return reply(200, page([], 0))
        if (query === 'сбой' && !retry) {
          retry = true
          return reply(503)
        }
        return reply(200, page([completedMatch], 2))
      case '/api/v1/teams':
        return reply(200, page([{ id: 1, title: 'Команда без матчей' }, { id: 2, title: 'Северный клуб' }]))
      case '/api/v1/players':
        return reply(200, page([{ playerId: 7, displayName: 'Анна ' + 'Иванова'.repeat(30) }]))
      case '/api/v1/statistics/teams/1':
        return reply(200, { teamId: 1, played: 0, wins: 0, winPercent: null })
      case '/api/v1/statistics/teams/2':
        return reply(200, { teamId: 2, played: 4, wins: 3, winPercent: 75 })
      case '/api/v1/statistics/players/7': return reply(200, { playerId: 7, goals: 0 })
      default: return reply(404)
    }
  })

  const { command, click, evaluate, expectVisible, fill, key, viewport } = await browser(t)
  const open = path => command('/url', { url: base + path })
  const has = (text, selector = 'main') =>
    expectVisible(`document.querySelector(${JSON.stringify(selector)})?.innerText.includes(${JSON.stringify(text)})`)
  const matchCall = (pathname, query, index, size) =>
    calls.some(call => call.pathname === pathname && call.query === query && call.index === index
      && call.size === size && call.method === 'GET')

  for (const [path, text] of [
    ['/', 'Расписание матчей доступно после входа.'],
    ['/matches', 'Результаты доступны после входа.'],
    ['/statistics', 'Статистика доступна после входа.'],
    ['/tournaments', 'Войдите, чтобы посмотреть каталог турниров.'],
    ['/tournaments/100', 'Войдите, чтобы посмотреть турнир.'],
  ]) {
    await open(path)
    await has(text)
  }
  assert.deepEqual(calls, [])

  await open('/login')
  await fill('username', user.username)
  await fill('password', 'test')
  await click('form button[type=submit]')
  await has(user.username)

  await open('/')
  await has('Ближайших матчей пока нет.')
  await has('Запад')
  allowSchedule = true
  await command('/refresh')
  await has('Север — Юг')
  await has('13:00 МСК')
  await has('Локальная арена')
  assert.ok(matchCall('/api/v1/matches/upcoming', '', 0, 1))
  assert.ok(matchCall('/api/v1/matches/results', '', 0, 3))

  await click('a[href="/matches#upcoming-matches"]')
  await has('Север')
  for (const width of [1440, 768, 390]) {
    await viewport(width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= innerWidth'))
  }
  const schedule = 'section[aria-labelledby=upcoming-matches]'
  const results = 'section[aria-labelledby=match-results]'
  await click(results + ' nav a:last-child')
  await has('Страница 2 из 2', results)
  await click(schedule + ' nav a:last-child')
  await has('Вторая страница', schedule)
  await has('Страница 2 из 2', results)
  await fill('upcomingQuery', 'Север')
  await click(schedule + ' form button[type=submit]')
  await has('Север', schedule)
  assert.ok(matchCall('/api/v1/matches/upcoming', 'Север', 0, 6))
  assert.ok(matchCall('/api/v1/matches/results', '', 1, 6))
  await command('/back')
  await has('Вторая страница', schedule)
  await command('/forward')
  await has('Север', schedule)

  await open('/matches?upcomingQuery=пусто&resultsQuery=сбой&resultsPage=2')
  await has('По запросу матчи не найдены.', schedule)
  await has('Сервис недоступен.', results)
  await click(results + ' a[href*="resultsPage=2"]')
  await has('Запад', results)
  await has('Страница 2 из 2', results)
  await open('/matches?upcomingQuery=закрыто')
  await has('Доступ запрещён.', schedule)
  await has('Запад', results)
  assert.equal(await evaluate(`return document.querySelector('${schedule} [role=alert]').parentElement.querySelector('a')`), null)

  await open('/statistics')
  await has('Команда без матчей')
  await has('Процент побед')
  assert.ok(await evaluate(`
    return [...document.querySelectorAll('main article')].some(card => card.textContent.includes('Команда без матчей')
      && [...card.querySelectorAll('dd')].map(value => value.textContent).join(',') === '0,0,—')
  `))
  await expectVisible("document.querySelector('main').innerText.includes('75')")
  await click('main a[href="/statistics?tab=players"]')
  await has('Анна Иванова')
  await fill('query', 'Анна')
  await click('main form button[type=submit]')
  await expectVisible("new URLSearchParams(location.search).get('query') === 'Анна'")
  await has('Голы')
  await expectVisible("document.querySelector('main article dd')?.textContent === '0'")
  assert.ok(matchCall('/api/v1/players', 'Анна', 0, 8))
  for (const width of [1440, 768, 390]) {
    await viewport(width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= innerWidth'))
  }
  await click('main a[href="/statistics?tab=violations"]')
  await has('Сводка нарушений пока недоступна.')

  await viewport(1440)
  await open('/')
  await click('main a[href="/tournaments"]')
  await has('Кубок факультета по футболу')
  await has('Найдено 13 турниров')
  const details = 'main article a[href="/tournaments/100"]'
  assert.equal(await evaluate("return document.querySelector('main').innerText.includes('Турнир всех факультетов')"), false)
  await has('Кубок с групповым этапом')
  await has('01.12.2030')
  await has('Не назначена')
  assert.ok(matchCall('/api/v1/tournaments', null, 0, 12))
  for (const width of [1440, 768, 390]) {
    await viewport(width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= innerWidth'))
  }
  await click(details)
  await has('Турнир всех факультетов')
  await has('Список утверждённых команд доступен организатору турнира.')
  assert.ok(calls.every(call => call.pathname !== '/api/v1/tournaments/100/teams'))
  await expectVisible("document.querySelector('main h1')?.textContent === 'Кубок факультета по футболу'")
  organizer = true
  await command('/refresh')
  await has('Набор команд')
  await has('6 из 12')
  await has('Команда №5')
  for (const width of [1440, 768, 390]) {
    await viewport(width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= innerWidth'))
  }
  assert.equal(await evaluate("return document.querySelector('main progress').value"), 6)
  assert.equal(await evaluate("return document.querySelector('main').innerText.includes('Свободная команда')"), false)
  assert.equal(await evaluate("return document.querySelector('main').innerText.includes('Команда №6')"), false)
  await click('main details summary')
  await has('Команда №6')
  await key('\uE007')
  await expectVisible("!document.querySelector('main details')?.open")
  drawConfirmed = true
  await command('/refresh')
  await has('Набор завершён')
  organizer = false
  await click('main nav a[href="/tournaments"]')
  await has('Найдено 13 турниров')
  await click('main article a[href="/tournaments/101"]')
  await has('Турнир идёт')
  await has('Турнирная таблица')
  await has('Результаты матчей')
  await has('0:0')
  await has('из 7 матчей')
  assert.ok(matchCall('/api/v1/matches/results', league.title, 1, 100))
  assert.equal(await evaluate("return document.querySelector('[aria-labelledby=tournament-standings] tbody tr td:last-child')?.textContent"), '15')
  assert.ok(await evaluate(`
    return [...document.querySelectorAll('table[aria-labelledby=tournament-standings] tbody tr')].some(row =>
      row.querySelector('th')?.textContent === 'Команда №6' && row.querySelector('td:last-child')?.textContent === '0')
  `))
  assert.equal(await evaluate("return document.querySelector('main').innerText.includes('Запад')"), false)
  for (const width of [1440, 768, 390]) {
    await viewport(width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= innerWidth'))
  }
  await click('main nav[aria-label="Страницы результатов турнира"] a[href*="page=2"]')
  await has('Показано 7–7 из 7 матчей')
  await fill('query', 'Команда №1')
  await click('main form button[type=submit]')
  await has('Показано 1–2 из 2 матчей')
  await command('/back')
  await has('Показано 7–7 из 7 матчей')
  resultsStatus = 503
  await command('/refresh')
  await has('Сервис недоступен.')
  resultsStatus = 200
  await click('main [role=alert] + a')
  await has('Показано 7–7 из 7 матчей')
  await open('/tournaments/102')
  await has('Результаты кубка')
  await has('В опубликованных матчах')
  assert.equal(await evaluate("return document.querySelector('#tournament-standings')"), null)
  await open('/tournaments/999')
  await has('Страница не найдена')
  await open('/tournaments')
  await has('Найдено 13 турниров')
  await click('main nav a[href="/tournaments?page=2"]')
  await has('Турнир №13')
  await has('Страница 2 из 2')
  assert.ok(matchCall('/api/v1/tournaments', null, 1, 12))
  await command('/back')
  await has('Кубок факультета по футболу')
  await command('/forward')
  await has('Турнир №13')
  await command('/refresh')
  await has('Турнир №13')
  await click('main article a[href="/tournaments/112?fromPage=2"]')
  await expectVisible("document.querySelector('main h1')?.textContent === 'Турнир №13'")
  await click('main nav a[href="/tournaments?page=2"]')
  await has('Страница 2 из 2')

  catalogStatus = 503
  await command('/refresh')
  await has('Сервис недоступен')
  catalogStatus = 200
  await click('main a[href="/tournaments?page=2"]')
  await has('Турнир №13')
  await open('/tournaments?page=99')
  await has('На этой странице турниров нет.')
  await click('main a[href="/tournaments"]')
  await has('Кубок факультета по футболу')

  catalogStatus = 403
  await command('/refresh')
  await has('Доступ запрещён.')
  assert.equal(await evaluate("return document.querySelector('main [role=alert]').parentElement.querySelector('a')"), null)
  catalogStatus = 200
  tournaments = []
  await command('/refresh')
  await has('Турниров пока нет.')
})
