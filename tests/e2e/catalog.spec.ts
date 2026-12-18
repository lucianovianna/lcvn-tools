import { expect, test } from '@playwright/test'

test('opens help for the selected tool and restores keyboard focus upon closing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')

  const help = page.getByRole('button', { name: 'Sobre Pomodoro' })
  await help.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Pomodoro' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleDescription(
    /quatro períodos de foco de 25 minutos.*pausa de 5 minutos.*15 minutos após o quarto/,
  )
  await expect(dialog.getByRole('button', { name: 'Fechar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(help).toBeFocused()
  await expect(page).toHaveURL('/')

  await page.getByRole('button', { name: 'Sobre Temporizador' }).click()
  const timerHelp = page.getByRole('dialog', { name: 'Temporizador' })
  await expect(timerHelp).toHaveAccessibleDescription(
    /contagem regressiva em horas, minutos e segundos.*Tempo esgotado/,
  )
  await timerHelp.getByRole('button', { name: 'Fechar' }).click()
  await expect(timerHelp).toHaveCount(0)

  for (const [name, description] of [
    ['Cronômetro', /pausar, continuar, zerar e registrar voltas/],
    ['Gerador de senhas', /8 a 128 caracteres.*copie a senha/],
  ] as const) {
    await page.getByRole('button', { name: 'Sobre ' + name }).click()
    const help = page.getByRole('dialog', { name })
    await expect(help).toHaveAccessibleDescription(description)
    await help.getByRole('button', { name: 'Fechar' }).click()
  }

  await page.getByRole('link', { name: 'Temporizador' }).click()
  await expect(page).toHaveURL('/temporizador')
})
