import { expect, test } from '@playwright/test'

const startTime = Date.UTC(2026, 0, 1)
const storageKey = 'lcvn-tools:timer:v1'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(startTime)
})

test('validates the duration and completes once using the keyboard at 320 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('link', { name: /Temporizador/ }).click()
  const remaining = page.getByTestId('timer-remaining')
  const start = page.getByRole('button', { name: 'Iniciar' })
  await expect(remaining).toHaveText('00:05:00')

  const minutes = page.getByLabel('Minutos')
  await minutes.fill('60')
  await expect(minutes).toHaveAttribute('aria-invalid', 'true')
  await expect(start).toBeDisabled()
  await minutes.fill('00')
  await expect(page.getByText('Informe pelo menos 1 segundo.')).toBeVisible()
  await expect(start).toBeDisabled()
  await page.getByLabel('Segundos').fill('01')
  await start.focus()
  await page.keyboard.press('Enter')
  await expect(minutes).toBeDisabled()
  await page.clock.setFixedTime(startTime + 500)
  await expect(remaining).toHaveText('00:00:01')
  await page.clock.setFixedTime(startTime + 1000)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(remaining).toHaveText('00:00:00')
  await expect(page.getByRole('status')).toHaveText('Tempo esgotado')
  expect(
    await page.locator('html').evaluate((element) => element.scrollWidth),
  ).toBeLessThanOrEqual(320)

  await page.reload()
  await expect(page.getByRole('status')).toHaveText('Tempo esgotado')
  await page.getByLabel('Segundos').fill('02')
  await expect(page.getByRole('status')).toHaveText('Pronto')
  await expect(remaining).toHaveText('00:00:02')
})

test('restores a paused or running session and finishes after the deadline away from the route', async ({
  page,
}) => {
  await page.goto('/temporizador')
  await page.getByLabel('Minutos').fill('00')
  await page.getByLabel('Segundos').fill('10')
  await page.getByRole('button', { name: 'Iniciar' }).click()
  await page.clock.setFixedTime(startTime + 3000)
  await page.getByRole('button', { name: 'Pausar' }).click()
  const remaining = page.getByTestId('timer-remaining')
  await expect(remaining).toHaveText('00:00:07')
  await page.clock.setFixedTime(startTime + 20_000)
  await page.reload()
  await expect(remaining).toHaveText('00:00:07')
  await page.getByRole('button', { name: 'Continuar' }).click()

  await page.clock.setFixedTime(startTime + 22_000)
  await page.reload()
  await expect(remaining).toHaveText('00:00:05')
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.clock.setFixedTime(startTime + 30_000)
  await page.getByRole('link', { name: /Temporizador/ }).click()
  await expect(page.getByRole('status')).toHaveText('Tempo esgotado')
  await page.getByRole('button', { name: 'Iniciar' }).click()
  await page.getByRole('button', { name: 'Zerar' }).click()
  await expect(remaining).toHaveText('00:00:10')
  await expect(page.getByRole('status')).toHaveText('Pronto')
})

test('keeps the countdown in memory when saving is blocked', async ({
  page,
}) => {
  await page.addInitScript((key) => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('Storage unavailable')
      set.call(this, name, value)
    }
  }, storageKey)
  await page.goto('/temporizador')
  await page.getByRole('button', { name: 'Iniciar' }).click()
  await expect(
    page.getByText(/armazenamento local está indisponível/),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.clock.setFixedTime(startTime + 2000)
  await page.getByRole('link', { name: /Temporizador/ }).click()
  await expect(page.getByTestId('timer-remaining')).toHaveText('00:04:58')
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeEnabled()
})
