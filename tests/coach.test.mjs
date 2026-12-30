import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { browser } from './browser.mjs'

test('Тренер видит только подтверждённый сервером состав своего турнира', { timeout: 60000 }, async t => {
  const base = 'http://127.0.0.1:3123'
  const path = '/tournaments/12/teams/7/roster'
  const team = { id: 7, title: 'Волна' }
  const player = { id: 4, displayName: 'Иван Петров' }
  const previous = { id: 5, displayName: 'Андрей Иванов' }
  const writes = []
  let allowed = false
  const api = createServer(async (req, res) => {
    function send(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(data))
    }
    if (req.headers.authorization !== 'Bearer coach') return send(401)
    if (req.url === '/api/v1/auth/me') return send(200, { id: 1, username: 'coach', roles: ['ROLE_COACH'] })
    if (req.url === '/api/v1/teams/7/roster') {
      return allowed ? send(200, { team, players: [player], availablePlayers: [previous] }) : send(403)
    }
    if (req.method === 'PUT' && req.url === '/api/v1' + path) {
      let body = ''
      for await (const chunk of req) body += chunk
      writes.push(body)
      if (writes.length === 1) return send(409, { detail: 'TEAM_ROSTER_TOO_SMALL' })
      return send(200, { tournamentId: writes.length === 2 ? 99 : 12, teamId: 7, playerIds: [5] })
    }
    return send(404)
  }).listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => {
    api.close()
    api.closeAllConnections()
  })
  const app = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3123',
  ], {
    env: { ...process.env, GOALISSIMO_API_URL: 'http://127.0.0.1:' + api.address().port },
    stdio: 'inherit',
  })
  t.after(() => app.kill())
  for (let i = 0; i < 100; i++) {
    assert.equal(app.exitCode, null)
    if (await fetch(base).catch(() => null)) break
    await wait(100)
  }
  const { command, click, expectVisible, evaluate } = await browser(t)
  const has = text => expectVisible(`document.querySelector('main')?.innerText.includes('${text}')`)
  await command('/url', { url: base })
  for (const name of ['goalissimo-access', 'goalissimo-refresh']) {
    await command('/cookie', { cookie: { name, value: 'coach', httpOnly: true, path: '/' } })
  }
  await command('/url', { url: base + path })
  await has('Доступ запрещён')
  assert.equal(await evaluate("return !!document.querySelector('main table')"), false)
  allowed = true
  await command('/refresh')
  await has(player.displayName)
  const open = () => click('main button:not([type=submit])')
  const submit = async () => {
    await open()
    await expectVisible("!!document.querySelector('dialog[open]')")
    await click('dialog[open] button:last-child')
    await expectVisible("!document.querySelector('dialog[open]')")
  }
  await open()
  await click('dialog[open] button:first-child')
  assert.equal(writes.length, 0)
  await submit()
  await has('В составе недостаточно футболистов')
  await submit()
  await has('Не удалось прочитать ответ сервера')
  assert.equal(await evaluate("return !!document.querySelector('main [role=status]')"), false)
  await submit()
  await has('Сохранённый состав отличается')
  await has(previous.displayName)
  assert.deepEqual(writes, ['', '', ''])
  await command('/refresh')
  await has('Утвердить состав')
  assert.equal(await evaluate("return !!document.querySelector('main [role=status]')"), false)
})
