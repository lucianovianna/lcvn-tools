export const passwordGroups = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%&*+-=?_',
} as const

export type PasswordGroup = keyof typeof passwordGroups

export const minPasswordLength = 8
export const maxPasswordLength = 128

export function isPasswordLength(length: number): boolean {
  return (
    Number.isInteger(length) &&
    length >= minPasswordLength &&
    length <= maxPasswordLength
  )
}

export function generatePassword(
  length: number,
  groups: readonly PasswordGroup[],
  fillBytes: (bytes: Uint8Array<ArrayBuffer>) => void = (bytes) =>
    globalThis.crypto.getRandomValues(bytes),
): string {
  if (!isPasswordLength(length) || groups.length === 0) {
    throw new RangeError('Invalid password options')
  }

  const alphabets = Array.from(
    new Set(groups),
    (group) => passwordGroups[group],
  )
  const alphabet = alphabets.join('')
  // Use only the largest range of bytes that maps evenly onto the alphabet.
  const cutoff = 256 - (256 % alphabet.length)
  const bytes = new Uint8Array(256)
  let candidate = ''

  for (let batch = 0; batch < 64; batch++) {
    fillBytes(bytes)

    for (const byte of bytes) {
      if (byte >= cutoff) continue
      candidate += alphabet.charAt(byte % alphabet.length)
      if (candidate.length !== length) continue

      if (
        alphabets.every((group) =>
          Array.from(candidate).some((character) => group.includes(character)),
        )
      ) {
        return candidate
      }
      candidate = ''
    }
  }

  throw new Error('Could not generate a password within the sampling budget')
}
