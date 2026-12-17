import { expect, test } from '@playwright/test'

test('opens the stopwatch from the catalog and returns home by keyboard', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  const stopwatchLink = page.getByRole('link', { name: /Cronômetro/ })
  await stopwatchLink.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/cronometro')
  await expect(page.getByRole('heading', { name: 'Cronômetro' })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Iniciar' })).toBeFocused()
  await page.keyboard.press('Tab')
  if (
    await page.getByRole('button', { name: 'Tela cheia', exact: true }).count()
  ) {
    await page.keyboard.press('Tab')
  }
  await expect(
    page.getByRole('link', { name: 'Voltar ao início' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('heading', { name: 'Ferramentas para o dia a dia' }),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test('serves the direct stopwatch route and offers recovery from an unknown route', async ({
  page,
}) => {
  await page.goto('/cronometro')
  await expect(page.getByRole('heading', { name: 'Cronômetro' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Cronômetro' })).toBeVisible()
  await page.goto('/endereco-inexistente')
  await expect(
    page.getByRole('heading', { name: 'Página não encontrada' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/')
})

test('follows the system until the user selects a theme and restores that choice', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Tema claro' }).click()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.getByRole('link', { name: /Cronômetro/ }).click()
  await expect(root).toHaveAttribute('data-theme', 'light')
})

test('fits the foundation pages at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })

  for (const path of ['/', '/cronometro', '/endereco-inexistente']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /^Tema / })).toBeInViewport()
    expect(
      await page.locator('html').evaluate((html) => html.scrollWidth),
    ).toBeLessThanOrEqual(320)
  }
})
