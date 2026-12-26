import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'

const base = 'http://127.0.0.1:3000'
const driver = 'http://127.0.0.1:9515'

async function request(path, body, method = 'POST') {
  const response = await fetch(driver + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const { value } = await response.json()
  if (!response.ok) throw new Error(value.message)
  return value
}

test('Гостевая главная, меню и возврат с 404', { timeout: 45000 }, async t => {
  const session = await request('/session', {
    capabilities: {
      alwaysMatch: {
        browserName: 'chrome',
        'goog:chromeOptions': { args: ['--headless', '--disable-dev-shm-usage'] },
      },
    },
  })
  const root = '/session/' + session.sessionId
  t.after(() => request(root, undefined, 'DELETE'))
  const command = (path, data = {}) => request(root + path, data)
  const evaluate = script => command('/execute/sync', { script, args: [] })
  const key = value => command('/actions', { actions: [{
    type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }],
  }] })
  const click = async selector => {
    const element = await command('/element', { using: 'css selector', value: selector })
    await command('/element/' + element['element-6066-11e4-a52e-4f735466cecf'] + '/click')
  }
  const expectVisible = async condition => {
    for (let i = 0; i < 50; i++) {
      if (await evaluate('return ' + condition)) return
      await wait(100)
    }
    assert.fail(condition)
  }

  for (const width of [1440, 768, 390]) {
    await command('/window/rect', { width: Math.max(800, width), height: 960 })
    await command('/goog/cdp/execute', {
      cmd: 'Emulation.setDeviceMetricsOverride',
      params: { width, height: width === 1440 ? 745 : 900, deviceScaleFactor: 1, mobile: width < 800 },
    })
    await command('/url', { url: base + '/' })
    await command('/refresh')
    await expectVisible("document.querySelector('h1')?.textContent === 'Футбольные турниры'")
    await evaluate('return document.fonts.ready.then(() => true)')
    assert.equal(await evaluate('return innerWidth'), width)
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    assert.ok(await evaluate("return document.querySelector('[aria-current=page]')?.textContent === 'Главная'"))
    assert.ok(await evaluate("return document.body.innerText.includes('Результаты доступны после входа.')"))
    assert.ok(await evaluate("return [...document.links].every(link => link.getAttribute('href') === '/')"))
    assert.ok(await evaluate("return !performance.getEntriesByType('resource').some(r => r.name.includes('/api/'))"))

    if (width === 1440) {
      assert.equal(await evaluate("return document.querySelector('header').offsetHeight"), 88)
      assert.equal(await evaluate("return document.querySelector('h1').getBoundingClientRect().left"), 64)
      assert.equal(await evaluate("return document.querySelector('footer').getBoundingClientRect().top"), 577)
      continue
    }

    const toggle = 'button[aria-controls=site-menu]'
    await key('\uE004')
    await key('\uE004')
    await expectVisible("document.activeElement.getAttribute('aria-controls') === 'site-menu'")
    await key('\uE007')
    await expectVisible("document.querySelector('#site-menu').offsetHeight > 0")
    await key('\uE00C')
    await expectVisible("document.activeElement.getAttribute('aria-expanded') === 'false'")
    await click(toggle)
    await click('#site-menu a')
    await expectVisible("document.querySelector('#site-menu').offsetHeight === 0")
  }

  const errors = await command('/se/log', { type: 'browser' })
  assert.deepEqual(errors.filter(entry => entry.level === 'SEVERE'), [])
  assert.equal((await fetch(base + '/missing')).status, 404)
  await command('/url', { url: base + '/missing' })
  await expectVisible("document.querySelector('h1')?.textContent === 'Страница не найдена'")
  await click('header a')
  await expectVisible("location.pathname === '/'")
  await command('/back')
  await expectVisible("location.pathname === '/missing'")
  await command('/forward')
  await expectVisible("location.pathname === '/'")
})
