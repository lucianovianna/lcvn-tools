import { expect, test } from '@playwright/test'

const start = Date.UTC(2026, 0, 1)
const minute = 60_000

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(start)
})

test('restores an expired focus once, then starts the next phase by keyboard at 320 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('link', { name: /Pomodoro/ }).click()
  const remaining = page.getByTestId('pomodoro-remaining')
  await expect(remaining).toHaveText('25:00')
  const focus = page.getByRole('button', { name: 'Iniciar foco' })
  await focus.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('button', { name: 'Pausar contagem' }),
  ).toBeFocused()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()

  await page.clock.setFixedTime(start + 40 * minute)
  await page.getByRole('link', { name: /Pomodoro/ }).click()
  await expect(page.getByRole('status')).toHaveText('Foco · Etapa concluída')
  await expect(remaining).toHaveText('00:00')
  await page.reload()
  await expect(page.getByText('Focos concluídos: 1 de 4')).toBeVisible()
  await page.clock.setFixedTime(start + 50 * minute)
  await expect(remaining).toHaveText('00:00')

  const shortBreak = page.getByRole('button', { name: 'Iniciar pausa curta' })
  await shortBreak.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Pausa curta · Em execução')
  await expect(remaining).toHaveText('05:00')
  expect(
    await page.locator('html').evaluate((element) => element.scrollWidth),
  ).toBeLessThanOrEqual(320)
})

test('preserves a paused phase after reload and restarts it on request', async ({
  page,
}) => {
  await page.goto('/pomodoro')
  await page.getByRole('button', { name: 'Iniciar foco' }).click()
  await page.clock.setFixedTime(start + 10 * minute)
  await page.getByRole('button', { name: 'Pausar contagem' }).click()

  await page.clock.setFixedTime(start + 50 * minute)
  await page.reload()
  const remaining = page.getByTestId('pomodoro-remaining')
  await expect(remaining).toHaveText('15:00')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.clock.setFixedTime(start + 52 * minute)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(remaining).toHaveText('13:00')

  await page.getByRole('button', { name: 'Reiniciar etapa' }).click()
  await expect(remaining).toHaveText('25:00')
  await expect(page.getByRole('button', { name: 'Iniciar foco' })).toBeEnabled()
  await expect(page.getByText('Focos concluídos: 0 de 4')).toBeVisible()
})

test('continues in memory when browser storage blocks Pomodoro saves', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'lcvn-tools:pomodoro:v1')
        throw new Error('Storage unavailable')
      setItem.call(this, key, value)
    }
  })
  await page.goto('/pomodoro')
  await page.getByRole('button', { name: 'Iniciar foco' }).click()
  await expect(
    page.getByText(/armazenamento local está indisponível/),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.clock.setFixedTime(start + minute)
  await page.getByRole('link', { name: /Pomodoro/ }).click()
  await expect(page.getByTestId('pomodoro-remaining')).toHaveText('24:00')
})
