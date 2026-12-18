import { expect, it, vi } from 'vitest'
import { generatePassword, isPasswordLength, passwordGroups } from './password'
import type { PasswordGroup } from './password'

it.each([0, 7, 8.5, 129, NaN, Infinity])(
  'rejects invalid length %s',
  (length) => {
    expect(isPasswordLength(length)).toBe(false)
    const fill = vi.fn()
    expect(() => generatePassword(length, ['numbers'], fill)).toThrow(
      RangeError,
    )
    expect(fill).not.toHaveBeenCalled()
  },
)

it('requires at least one group', () => {
  const fill = vi.fn()
  expect(() => generatePassword(20, [], fill)).toThrow(RangeError)
  expect(fill).not.toHaveBeenCalled()
})

it('rejects bytes in the biased tail before mapping them to digits', () => {
  const result = generatePassword(8, ['numbers'], (bytes) => {
    bytes.set([250, 255, 0, 1, 2, 3, 4, 5, 6, 249])
  })
  expect(result).toBe('01234569')
})

it('discards a whole candidate that omits a selected group', () => {
  const result = generatePassword(
    8,
    ['uppercase', 'lowercase', 'numbers', 'symbols'],
    (bytes) => {
      bytes.set([0, 0, 0, 0, 0, 0, 0, 0, 0, 26, 52, 62, 1, 27, 53, 63])
    },
  )
  expect(result).toBe('Aa0!Bb1@')
})

it.each(Object.keys(passwordGroups) as PasswordGroup[])(
  'accepts the maximum length for %s alone',
  (group) => {
    const result = generatePassword(128, [group], (bytes) => bytes.fill(0))
    expect(result).toBe(passwordGroups[group][0].repeat(128))
  },
)

it('propagates a failure of the random source', () => {
  const failure = new Error('Random source failed')
  expect(() =>
    generatePassword(20, ['numbers'], () => {
      throw failure
    }),
  ).toThrow(failure)
})

it('stops if the source never supplies an admissible byte', () => {
  expect(() =>
    generatePassword(8, ['numbers'], (bytes) => bytes.fill(255)),
  ).toThrow()
})
