import { test, expect, type Page } from '@playwright/test'

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).tap()

test('fullscreen persists through a handoff or shows browser guidance when unsupported', async ({
  page,
}) => {
  await page.route('**/api/deck', (route) => route.fulfill({ json: { names: ['Pelé', 'Alex Morgan'] } }))
  await page.goto('/')
  await tap(page, 'Enter fullscreen')
  if (!(await page.evaluate(() => document.fullscreenEnabled))) {
    await expect(page.getByRole('dialog')).toContainText('Hide browser tabs')
    return
  }
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement === document.documentElement))
    .toBe(true)
  await tap(page, 'Who am I?')
  await tap(page, 'Soccer')
  await tap(page, 'Start game')
  await page.setViewportSize({ width: 844, height: 390 })
  await tap(page, 'I’m ready')
  await expect(page.locator('.name')).toBeVisible()
  const name = await page.locator('.name').innerText()
  await tap(page, 'Exit fullscreen')
  await expect(page.locator('.name')).toHaveText(name)
  await tap(page, 'Enter fullscreen')
  await tap(page, 'End turn')
  await expect(page.getByRole('button', { name: 'Exit fullscreen' })).toBeVisible()
  await page.evaluate(() => document.exitFullscreen())
  await expect(page.getByRole('button', { name: 'Enter fullscreen' })).toBeVisible()
})

test('iPhone without a fullscreen API can follow home screen steps', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' })
    Object.defineProperty(document, 'fullscreenEnabled', { value: false })
    Object.defineProperty(document, 'webkitFullscreenEnabled', { value: false })
  })
  await page.goto('/')
  await tap(page, 'Enter fullscreen')
  await expect(page.getByRole('dialog')).toContainText('Add to Home Screen')
  await tap(page, 'Got it!')
  await tap(page, 'Soccer')
  await expect(page.locator('#topic')).toHaveValue('Soccer')
})

test('installed standalone game omits redundant fullscreen control', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('/')
  await expect(page.locator('#topic')).toBeVisible()
  await expect(page.locator('.fullscreen')).toHaveCount(0)
})

test('timed play retains the same name, score and clock when switching fullscreen', async ({ page }) => {
  await page.route('**/api/deck', (route) =>
    route.fulfill({ json: { names: ['Pelé', 'Alex Morgan', 'Harry Kane'] } }),
  )
  await page.clock.install()
  await page.goto('/')
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  await tap(page, 'Soccer')
  await tap(page, 'Start game')
  await tap(page, 'I’m ready')
  await expect(page.locator('.countdown')).toBeVisible()
  await page.clock.runFor(3300)
  await tap(page, 'Correct')
  await page.clock.runFor(2100)
  const name = await page.locator('.name').innerText()
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await tap(page, 'Enter fullscreen')
    await tap(page, 'Exit fullscreen')
  } else {
    await tap(page, 'Pause')
    await tap(page, 'Enter fullscreen')
    await tap(page, 'Got it!')
    await tap(page, 'Resume')
    await expect(page.locator('.countdown')).toBeVisible()
    await page.clock.runFor(3100)
  }
  await expect(page.locator('.name')).toHaveText(name)
  await expect(page.locator('.hud b')).toHaveText('1')
  await expect(page.locator('.hud strong')).toHaveText('0:58')
})
