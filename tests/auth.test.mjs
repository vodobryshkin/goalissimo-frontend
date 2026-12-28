import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { browser } from './browser.mjs'

async function startApp(t, handler) {
  const api = createServer(handler).listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => api.close())
  const base = 'http://127.0.0.1:3119'
  const app = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3119',
  ], {
    env: { ...process.env, GOALISSIMO_API_URL: 'http://127.0.0.1:' + api.address().port },
    stdio: 'inherit',
  })
  t.after(() => app.kill())
  for (let i = 0; i < 100; i++) {
    if (app.exitCode !== null) assert.fail('Не удалось запустить Next.js')
    if (await fetch(base).catch(() => null)) return base
    await wait(100)
  }
  assert.fail('Next.js не отвечает')
}

test('Вход, защищённый кабинет, ротация токенов и выход', { timeout: 60000 }, async t => {
  const user = { id: 1, username: 'tester', roles: ['ROLE_USER', 'ROLE_COACH'] }
  let meStatus = 200
  let rotations = 0
  let loggedOut = false
  const base = await startApp(t, async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    const data = body ? JSON.parse(body) : {}
    function reply(status, value) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(value))
    }
    function issue() {
      res.setHeader('Authorization', 'Bearer test-' + rotations)
      res.setHeader('X-Refresh-Token', 'session-' + rotations)
      reply(200, user)
    }
    switch (req.method + ' ' + req.url) {
      case 'POST /api/v1/auth/login':
        if (data.password === 'offline') return req.socket.destroy()
        if (data.username !== user.username || data.password !== 'valid') return reply(401)
        return issue()
      case 'GET /api/v1/auth/me':
        if (req.headers.authorization !== 'Bearer test-' + rotations) return reply(401)
        return reply(meStatus, user)
      case 'POST /api/v1/auth/refresh':
        if (data.refreshToken !== 'session-' + rotations || rotations > 0) return reply(401)
        rotations++
        meStatus = 200
        return issue()
      case 'POST /api/v1/auth/logout':
        loggedOut = data.refreshToken === 'session-1'
        return reply(204)
      default:
        return reply(404)
    }
  })
  const { command, evaluate, expectVisible, viewport, click, fill, get, key } = await browser(t)
  const submit = 'button[type=submit]'
  const has = text => expectVisible(`document.body.innerText.includes('${text}')`)
  const noOverflow = () => expectVisible('document.documentElement.scrollWidth <= innerWidth')
  for (const width of [390, 768, 1440]) {
    await viewport(width)
    await command('/url', { url: base + '/' })
    if (width < 960) await click('button[aria-controls=site-menu]')
    await click('header a[href="/login"]')
    await expectVisible("location.pathname === '/login' && !!document.querySelector('form')")
    await noOverflow()
  }
  await command('/url', { url: base + '/account' })
  await expectVisible("location.pathname === '/login' && !!document.querySelector('form')")
  await fill('username', user.username)
  await fill('password', 'wrong')
  await key('\uE007')
  await has('Неверное имя')
  assert.equal(await evaluate("return document.querySelector('[name=password]').value"), 'wrong')
  await fill('password', 'offline')
  await click(submit)
  await has('Сервис недоступен')
  async function signIn() {
    await fill('username', user.username)
    await fill('password', 'valid')
    await click(submit)
    await has('tester')
    await has('Тренер')
  }
  await signIn()
  const cookies = (await get('/cookie')).filter(c => c.name.startsWith('goalissimo-'))
  assert.equal(cookies.length, 2)
  assert.ok(cookies.every(c => c.httpOnly && c.sameSite === 'Lax'))
  for (const width of [390, 768, 1440]) {
    await viewport(width)
    await command('/refresh')
    await has('tester')
    await noOverflow()
  }
  meStatus = 403
  await command('/refresh')
  await has('Доступ запрещён')
  assert.equal(rotations, 0)
  meStatus = 401
  await command('/refresh')
  await has('tester')
  assert.equal(rotations, 1)
  await click('header button:not([aria-controls])')
  await expectVisible("location.pathname === '/login'")
  assert.ok(loggedOut)
  await command('/url', { url: base + '/account' })
  await expectVisible("location.pathname === '/login' && !!document.querySelector('form')")
  await signIn()
  meStatus = 401
  await command('/refresh')
  await expectVisible("location.pathname === '/login'")
  assert.ok(!(await get('/cookie')).some(c => c.name.startsWith('goalissimo-')))
  const errors = await command('/se/log', { type: 'browser' })
  assert.deepEqual(errors.filter(entry => entry.level === 'SEVERE'), [])
})
