import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'

export async function startApp(t, port, handler) {
  const api = createServer(handler).listen(0, '127.0.0.1')
  await once(api, 'listening')
  t.after(() => {
    api.close()
    api.closeAllConnections()
  })
  const base = 'http://127.0.0.1:' + port
  const app = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port),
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
