import { test, expect, type Page } from '@playwright/test'

const names = [
  'Pelé',
  'Lionel Messi',
  'Kylian Mbappé',
  'Cristiano Ronaldo',
  'Bukayo Saka',
  'Alexia Putellas',
  'Neymar',
  'Jude Bellingham',
  'Marta',
  'Alphonso Davies',
  'Jürgen Klinsmann',
  'Alex Morgan',
  'Harry Kane',
  'Aitana Bonmatí',
  'Vinícius Júnior',
]
const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).tap()

test.beforeEach(async ({ page }) => {
  await page.route('**/api/deck', (route) => route.fulfill({ json: { names } }))
  await page.clock.install()
  await page.goto('/')
  await page.clock.pauseAt(new Date(Date.now() + 1000))
})

async function start(page: Page) {
  await tap(page, 'Start game')
  await tap(page, 'I’m ready')
  await expect(page.locator('.countdown')).toBeVisible()
  await page.clock.runFor(3100)
  await expect(page.locator('.name')).toBeVisible()
}

test('one untimed person, no tilt or time limit, unused player next', async ({ page }) => {
  await tap(page, 'Who am I?')
  await expect(page.getByText('Round time')).not.toBeVisible()
  await page.getByLabel('Pick a category').fill('top footballers')
  await tap(page, 'Hard')
  await start(page)
  const first = await page.locator('.name').innerText()
  await page.setViewportSize({ width: 844, height: 390 })
  await page.clock.fastForward(720000)
  await expect(page.locator('.name')).toHaveText(first)
  await expect(page.locator('.hud')).not.toBeVisible()
  await tap(page, 'End turn')
  await expect(page.locator('h1')).toHaveText(first)
  await tap(page, 'Next player')
  await tap(page, 'I’m ready')
  await page.clock.runFor(3200)
  await expect(page.locator('.name')).not.toHaveText(first)
})

test('custom timer, pass, correct, pause and read-only summary', async ({ page }) => {
  await tap(page, 'Soccer')
  await tap(page, 'Custom round time')
  await page.locator('#seconds').fill('8')
  await tap(page, 'Set time')
  await start(page)
  await tap(page, 'Correct')
  await page.clock.runFor(600)
  await tap(page, 'Pass')
  await page.clock.runFor(800)
  await tap(page, 'Pause')
  await page.clock.fastForward(60000)
  await tap(page, 'Resume')
  await expect(page.locator('.countdown')).toBeVisible()
  await page.clock.runFor(3100)
  await expect(page.locator('.hud strong')).toHaveText('0:07')
  await page.clock.runFor(7100)
  await expect(page.locator('.summary')).toHaveText('1 correct · 1 passed')
  await expect(page.locator('.result-list li')).toHaveCount(3)
  await expect(page.locator('.result-list button')).toHaveCount(0)
})

test('tilt down marks a single point, up passes, in landscape', async ({ page }) => {
  await tap(page, 'Soccer')
  await start(page)
  await page.setViewportSize({ width: 740, height: 360 })
  const orient = (beta: number, gamma: number) =>
    page.evaluate(
      ([beta, gamma]) => {
        window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }))
      },
      [beta, gamma],
    )
  for (const beta of [180, 0]) {
    await orient(0, 89)
    await page.clock.runFor(200)
    await orient(0, 89)
    await orient(beta, 10)
    await page.clock.runFor(650)
    await orient(beta, 5)
    await page.clock.runFor(650)
  }
  await tap(page, 'Pause')
  await tap(page, 'End round')
  await expect(page.locator('.summary')).toHaveText('1 correct · 1 passed')
})

test('empty topic validation, retry, and reserve deck', async ({ page }) => {
  await tap(page, 'Start game')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.route('**/api/deck', (route) =>
    route.fulfill({ status: 503, json: { error: 'unavailable' } }),
  )
  await page.locator('#topic').fill('pilots')
  await tap(page, 'Start game')
  await expect(page.getByRole('alert')).toContainText('Couldn’t reach')
  await tap(page, 'Back to setup')
  await tap(page, 'NBA')
  await tap(page, 'Start game')
  await expect(page.getByText(/built-in/)).toBeVisible()
})

test('a timed category cannot leak cards into Who am I?', async ({ page }) => {
  const modes: string[] = []
  await page.route('**/api/deck', (route) => {
    const { mode } = route.request().postDataJSON()
    modes.push(mode)
    return route.fulfill({
      json: { names: mode === 'timed' ? ['Tokyo', 'London', 'Paris'] : ['Jane Jacobs'] },
    })
  })
  await page.locator('#topic').fill('cities')
  await tap(page, 'Start game')
  await tap(page, 'Back to setup')
  await tap(page, 'Who am I?')
  await start(page)
  await expect(page.locator('.name')).toHaveText('Jane Jacobs')
  expect(modes).toEqual(['timed', 'single'])
})

test('browse, search and apply mode-specific suggestions', async ({ page }) => {
  await tap(page, 'Browse categories')
  const dialog = page.getByRole('dialog', { name: 'Browse categories' })
  const search = dialog.getByRole('searchbox')
  await expect(dialog.getByRole('button', { name: 'Terrible superpowers' })).toBeVisible()
  await search.fill('does not exist')
  await expect(dialog.getByRole('status')).toContainText('No matching categories')
  await search.fill('wedding')
  await tap(page, 'Worst wedding gifts')
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('#topic')).toHaveValue('Worst wedding gifts')
  await tap(page, 'Who am I?')
  await tap(page, 'Browse categories')
  await expect(dialog.getByRole('button', { name: 'Worst wedding gifts' })).toHaveCount(0)
  await tap(page, 'Celebrities famous for memes')
  await expect(page.locator('#topic')).toHaveValue('Celebrities famous for memes')
  await tap(page, 'Random category')
  await expect(page.locator('#topic')).not.toHaveValue('')
})
