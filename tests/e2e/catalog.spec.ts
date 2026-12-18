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
    'Alterne períodos de foco e descanso.',
  )
  await expect(dialog.getByRole('button', { name: 'Fechar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(help).toBeFocused()
  await expect(page).toHaveURL('/')

  await page.getByRole('button', { name: 'Sobre Temporizador' }).click()
  const timerHelp = page.getByRole('dialog', { name: 'Temporizador' })
  await expect(timerHelp).toHaveAccessibleDescription(
    'Defina uma duração e acompanhe o tempo restante.',
  )
  await timerHelp.getByRole('button', { name: 'Fechar' }).click()
  await expect(timerHelp).toHaveCount(0)
  await page.getByRole('link', { name: 'Temporizador' }).click()
  await expect(page).toHaveURL('/temporizador')
})
