import { expect, test } from '@playwright/test'

const route = '/gerador-de-senhas'

test('generates all chosen groups and copies only on request at 320 px', async ({
  page,
}) => {
  const writes: string[] = []
  await page.exposeFunction('recordClipboardWrite', (value: string) => {
    writes.push(value)
  })
  await page.addInitScript(() => {
    const browser = window as Window & {
      recordClipboardWrite?: (value: string) => Promise<void>
    }
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) => browser.recordClipboardWrite?.(value),
      },
    })
  })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('link', { name: /Gerador de senhas/ }).click()
  await expect(page).toHaveURL(route)

  const input = page.getByLabel('Comprimento')
  const output = page.getByRole('textbox', { name: 'Senha gerada' })
  const copy = page.getByRole('button', { name: 'Copiar' })
  await expect(input).toHaveValue('20')
  await expect(output).toBeEmpty()
  await expect(copy).toBeDisabled()

  await input.fill('128')
  await page.getByRole('button', { name: 'Gerar senha' }).click()
  const value = await output.inputValue()
  expect(value.length).toBe(128)
  expect(
    /[A-Z]/.test(value) &&
      /[a-z]/.test(value) &&
      /[0-9]/.test(value) &&
      /[!@#$%&*+\-=?_]/.test(value),
  ).toBe(true)
  await expect(output).toHaveAttribute('readonly', '')
  await output.selectText()
  expect(
    await output.evaluate((element) => {
      if (!(element instanceof HTMLTextAreaElement)) return 0
      return element.selectionEnd - element.selectionStart
    }),
  ).toBe(128)
  expect(
    await page.locator('html').evaluate((element) => element.scrollWidth),
  ).toBeLessThanOrEqual(320)
  expect(writes).toHaveLength(0)

  await copy.click()
  await expect(page.getByRole('status')).toHaveText('Senha copiada.')
  expect(writes).toHaveLength(1)
  expect(writes[0] === value).toBe(true)
})

test('validates options and discards the result after editing, reopening or reloading', async ({
  page,
}) => {
  await page.goto(route)
  const input = page.getByLabel('Comprimento')
  const generate = page.getByRole('button', { name: 'Gerar senha' })
  const output = page.getByRole('textbox', { name: 'Senha gerada' })

  for (const value of ['', '7', '8.5', '129']) {
    await input.fill(value)
    await expect(generate).toBeDisabled()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
  }
  await input.fill('8')
  for (const checkbox of await page.getByRole('checkbox').all()) {
    await checkbox.uncheck()
  }
  await expect(generate).toBeDisabled()
  await expect(
    page.getByText('Selecione pelo menos um tipo de caractere.'),
  ).toBeVisible()
  await page.getByRole('checkbox', { name: 'Números' }).check()
  await generate.click()
  await expect(output).toHaveValue(/^\d{8}$/)
  await page.getByRole('checkbox', { name: 'Maiúsculas' }).check()
  await expect(output).toBeEmpty()
  await expect(page.getByRole('button', { name: 'Copiar' })).toBeDisabled()

  await generate.click()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await page.getByRole('link', { name: /Gerador de senhas/ }).click()
  await expect(output).toBeEmpty()

  await generate.click()
  await expect(output).not.toBeEmpty()
  await page.reload()
  await expect(output).toBeEmpty()
})

for (const mode of ['unavailable', 'denied']) {
  test(`offers manual selection when clipboard access is ${mode}`, async ({
    page,
  }) => {
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, 'clipboard', {
        value:
          mode === 'denied'
            ? {
                writeText: () =>
                  Promise.reject(new DOMException('Denied', 'NotAllowedError')),
              }
            : undefined,
      })
    }, mode)
    await page.goto(route)
    await page.getByRole('button', { name: 'Gerar senha' }).click()
    const output = page.getByRole('textbox', { name: 'Senha gerada' })
    await expect(output).not.toBeEmpty()
    await page.getByRole('button', { name: 'Copiar' }).click()
    await expect(page.getByRole('status')).toHaveText(
      'Selecione a senha e copie manualmente.',
    )
    await expect(output).not.toBeEmpty()
  })
}

test('clears a previous result if Web Crypto fails', async ({ page }) => {
  await page.goto(route)
  const generate = page.getByRole('button', { name: 'Gerar senha' })
  const output = page.getByRole('textbox', { name: 'Senha gerada' })
  await generate.click()
  await expect(output).not.toBeEmpty()

  await page.evaluate(() => {
    globalThis.crypto.getRandomValues = () => {
      throw new Error('Unavailable')
    }
  })
  await generate.click()
  await expect(output).toBeEmpty()
  await expect(page.getByRole('status')).toHaveText(
    'A geração segura de senhas está indisponível no navegador.',
  )
  await expect(page.getByRole('button', { name: 'Copiar' })).toBeDisabled()
})
