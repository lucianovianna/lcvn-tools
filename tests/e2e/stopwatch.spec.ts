import { expect, test } from '@playwright/test'

const initialTime = new Date('2026-01-01T00:00:00Z').getTime()
const storageKey = 'lcvn-tools:stopwatch:v1'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(initialTime)
})

test('starts, pauses, resumes, records newest laps first and resets at 320 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/cronometro')
  const elapsed = page.getByTestId('elapsed')
  const lap = page.getByRole('button', { name: 'Volta', exact: true })
  const reset = page.getByRole('button', { name: 'Zerar' })

  await expect(elapsed).toHaveText('00:00:00.00')
  await expect(lap).toBeDisabled()
  await expect(reset).toBeDisabled()
  await page.getByRole('button', { name: 'Iniciar' }).click()

  await page.clock.setFixedTime(initialTime + 4000)
  await lap.click()
  await page.clock.setFixedTime(initialTime + 5000)
  await page.getByRole('button', { name: 'Pausar' }).click()
  await expect(lap).toBeDisabled()
  await expect(elapsed).toHaveText('00:00:05.00')

  await page.clock.setFixedTime(initialTime + 25_000)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.clock.setFixedTime(initialTime + 31_000)
  await lap.click()

  const rows = page.getByRole('table', { name: 'Voltas' }).locator('tbody tr')
  await expect(rows.nth(0).getByRole('rowheader')).toHaveText('2')
  await expect(rows.nth(0).getByRole('cell')).toHaveText([
    '00:00:07.00',
    '00:00:11.00',
  ])
  await expect(rows.nth(1).getByRole('rowheader')).toHaveText('1')
  await expect(rows.nth(1).getByRole('cell')).toHaveText([
    '00:00:04.00',
    '00:00:04.00',
  ])
  expect(
    await page.locator('html').evaluate((html) => html.scrollWidth),
  ).toBeLessThanOrEqual(320)

  await reset.click()
  await expect(elapsed).toHaveText('00:00:00.00')
  await expect(page.getByRole('table', { name: 'Voltas' })).toHaveCount(0)
  await expect(reset).toBeDisabled()
})

test('restores a running session after reload and route changes, and preserves a paused session', async ({
  page,
}) => {
  await page.goto('/cronometro')
  await page.getByRole('button', { name: 'Iniciar' }).click()
  await page.clock.setFixedTime(initialTime + 1000)
  await page.getByRole('button', { name: 'Volta', exact: true }).click()

  await page.clock.setFixedTime(initialTime + 30_000)
  await page.reload()
  const elapsed = page.getByTestId('elapsed')
  await expect(elapsed).toHaveText('00:00:30.00')
  await expect(page.getByRole('rowheader', { name: '1' })).toBeVisible()

  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.clock.setFixedTime(initialTime + 40_000)
  await page.getByRole('link', { name: /Cronômetro/ }).click()
  await expect(elapsed).toHaveText('00:00:40.00')

  await page.getByRole('button', { name: 'Pausar' }).click()
  await page.clock.setFixedTime(initialTime + 70_000)
  await page.reload()
  await expect(elapsed).toHaveText('00:00:40.00')
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: '1' })).toBeVisible()

  await page.getByRole('button', { name: 'Zerar' }).click()
  await page.reload()
  await expect(elapsed).toHaveText('00:00:00.00')
  await expect(page.getByRole('table', { name: 'Voltas' })).toHaveCount(0)
})

test('recalculates when the tab returns without writing on animation frames', async ({
  page,
}) => {
  await page.goto('/cronometro')
  await page.getByRole('button', { name: 'Iniciar' }).click()
  const saved = await page.evaluate(
    (key) => localStorage.getItem(key),
    storageKey,
  )
  expect(saved).toBeTruthy()

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.setFixedTime(initialTime + 60_000)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: false,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  })

  await expect(page.getByTestId('elapsed')).toHaveText('00:01:00.00')
  expect(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
  ).toBe(saved)
})

test('handles shortcuts only on the stopwatch route and respects focused controls', async ({
  page,
}) => {
  await page.goto('/cronometro')
  const start = page.getByRole('button', { name: 'Iniciar' })
  const theme = page.getByRole('button', { name: /^Tema / })
  const laps = page.getByRole('table', { name: 'Voltas' })

  await theme.focus()
  await page.keyboard.press('Space')
  await expect(start).toBeVisible()
  await expect(theme).toBeFocused()

  await page.getByRole('main').focus()
  await page.keyboard.press('Control+Space')
  await expect(start).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible()
  await page.keyboard.down('l')
  await page.keyboard.down('l')
  await page.keyboard.up('l')
  await expect(laps.getByRole('rowheader')).toHaveCount(1)

  await page.getByRole('button', { name: 'Pausar' }).focus()
  await page.keyboard.press('r')
  await expect(laps).toBeVisible()
  await page.getByRole('main').focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.keyboard.press('r')
  await page.getByRole('link', { name: /Cronômetro/ }).click()
  await expect(laps).toBeVisible()
  await page.keyboard.press('r')
  await expect(start).toBeVisible()
  await expect(laps).toHaveCount(0)
})

for (const method of ['getItem', 'setItem']) {
  test(`keeps the session usable when storage ${method} fails`, async ({
    page,
  }) => {
    await page.addInitScript(
      ({ method, storageKey }) => {
        const original = Storage.prototype[method as 'getItem' | 'setItem']
        Object.defineProperty(Storage.prototype, method, {
          value: function (
            this: Storage,
            ...args: [key: string, value?: string]
          ) {
            if (args[0] === storageKey) throw new Error('Storage unavailable')
            return Reflect.apply(original, this, args)
          },
        })
      },
      { method, storageKey },
    )
    await page.goto('/cronometro')
    await page.getByRole('button', { name: 'Iniciar' }).click()
    await expect(
      page.getByText(/O armazenamento local está indisponível/),
    ).toBeVisible()
    await page.clock.setFixedTime(initialTime + 2500)
    await page.getByRole('link', { name: 'Voltar ao início' }).click()
    await page.getByRole('link', { name: /Cronômetro/ }).click()
    await expect(page.getByTestId('elapsed')).toHaveText('00:00:02.50')
  })
}

test('enters and leaves fullscreen when the browser provides it', async ({
  page,
}) => {
  await page.goto('/cronometro')
  const enter = page.getByRole('button', { name: 'Tela cheia', exact: true })
  await enter.click()
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(true)
  await page.getByRole('button', { name: 'Sair da tela cheia' }).click()
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(false)
  await expect(enter).toBeVisible()
})

test('hides fullscreen when the browser disables it', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false })
  })
  await page.goto('/cronometro')
  await expect(page.getByRole('button', { name: 'Iniciar' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tela cheia' })).toHaveCount(0)
})
