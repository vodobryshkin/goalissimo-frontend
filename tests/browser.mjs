import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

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

export async function browser(t) {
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
  const fill = async (name, text) => {
    const element = await command('/element', {
      using: 'css selector', value: ':is(input:not([type=hidden]),textarea,select)[name="' + name + '"]',
    })
    const path = '/element/' + element['element-6066-11e4-a52e-4f735466cecf']
    await command(path + '/clear')
    await command(path + '/value', { text })
  }
  const viewport = async width => {
    await command('/window/rect', { width: Math.max(800, width), height: 960 })
    await command('/goog/cdp/execute', {
      cmd: 'Emulation.setDeviceMetricsOverride',
      params: { width, height: width === 1440 ? 745 : 900, deviceScaleFactor: 1, mobile: width < 800 },
    })
  }
  const get = path => request(root + path, undefined, 'GET')
  return { command, evaluate, key, click, fill, viewport, expectVisible, get }
}
