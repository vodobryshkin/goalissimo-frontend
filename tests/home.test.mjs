import assert from 'node:assert/strict'
import { test } from 'node:test'
import { browser } from './browser.mjs'

const base = process.env.GOALISSIMO_TEST_URL ?? 'http://127.0.0.1:3000'
const sections = [
  ['/tournaments', 'Турниры'],
  ['/matches', 'Матчи'],
  ['/statistics', 'Статистика'],
]

test('Гостевая главная, переходы по меню и возврат с 404', { timeout: 45000 }, async t => {
  const { command, evaluate, click, key, expectVisible, viewport } = await browser(t)
  const toggle = 'button[aria-controls=site-menu]'
  const expectNoOverflow = async () => {
    assert.ok(await evaluate('return document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
  }
  const expectNoApiRequests = async () => {
    assert.ok(await evaluate("return !performance.getEntriesByType('resource').some(r => r.name.includes('/api/'))"))
  }

  for (const width of [1440, 768, 390]) {
    await viewport(width)
    await command('/url', { url: base + '/' })
    await command('/refresh')
    await expectVisible("document.querySelector('h1')?.textContent === 'Футбольные турниры'")
    await evaluate('return document.fonts.ready.then(() => true)')
    assert.equal(await evaluate('return innerWidth'), width)
    await expectNoOverflow()
    assert.ok(await evaluate("return document.querySelector('[aria-current=page]')?.textContent === 'Главная'"))
    assert.ok(await evaluate("return document.body.innerText.includes('Результаты доступны после входа.')"))
    assert.deepEqual(
      await evaluate("return [...document.querySelectorAll('#site-menu a')].map(link => link.getAttribute('href'))"),
      ['/', ...sections.map(([path]) => path), '/login', '/register'],
    )
    await expectNoApiRequests()

    assert.equal(await evaluate("return document.querySelector('header').offsetHeight"), width === 1440 ? 100 : 80)
    if (width === 1440) {
      assert.equal(await evaluate("return document.querySelector('h1').getBoundingClientRect().left"), 64)
      assert.equal(await evaluate("return document.querySelector('footer').getBoundingClientRect().top"), 589)
    } else {
      await key('\uE004')
      await key('\uE004')
      await expectVisible("document.activeElement.getAttribute('aria-controls') === 'site-menu'")
      await key('\uE007')
      await expectVisible("document.querySelector('#site-menu').offsetHeight > 0")
      assert.ok(await evaluate(`return Math.abs(
        document.querySelector('#site-menu').getBoundingClientRect().top
        - document.querySelector('header').getBoundingClientRect().bottom
      ) <= 1`))
      await key('\uE00C')
      await expectVisible("document.activeElement.getAttribute('aria-expanded') === 'false'")
    }

    for (const [path, title] of sections) {
      if (width < 960) await click(toggle)
      await click(`#site-menu a[href="${path}"]`)
      const currentPage = `location.pathname === '${path}' && document.querySelector('h1')?.textContent === '${title}'`
      await expectVisible(currentPage)
      assert.equal(await evaluate("return document.querySelector('#site-menu [aria-current=page]')?.textContent"), title)
      if (width < 960) await expectVisible("document.querySelector('#site-menu').offsetHeight === 0")
      await command('/refresh')
      await expectVisible(currentPage)
      await expectNoOverflow()
      await expectNoApiRequests()
    }
  }

  await click('main a[href="/statistics?tab=players"]')
  await expectVisible("location.search === '?tab=players' && document.querySelector('main [aria-current]')?.textContent === 'Футболисты'")
  await command('/refresh')
  await expectVisible("document.querySelector('main [aria-current]')?.textContent === 'Футболисты'")
  await command('/back')
  await expectVisible("location.search === '' && document.querySelector('main [aria-current]')?.textContent === 'Команды'")
  await command('/forward')
  await expectVisible("location.search === '?tab=players'")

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
