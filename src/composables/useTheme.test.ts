import { expect, it } from 'vitest'
import { parseTheme } from './useTheme'

it.each([
  ['light', 'light'],
  ['dark', 'dark'],
  ['system', null],
  ['Dark', null],
  ['', null],
  [null, null],
])('interprets the stored theme %s as %s', (value, expected) => {
  expect(parseTheme(value)).toBe(expected)
})
