import { expect, it } from 'vitest'
import { loadTimer, saveTimer } from './timer-storage'
import {
  formatRemaining,
  readDuration,
  readyTimer,
  reconcileTimer,
  remainingTime,
  updateTimer,
} from './timer'

it.each([
  ['00', '00', '01', 1000],
  ['99', '59', '59', 359_999_000],
  ['00', '00', '00', null],
  ['', '05', '00', null],
  ['100', '00', '00', null],
  ['01', '60', '00', null],
  ['01', '00', '60', null],
  ['1e1', '00', '00', null],
])('validates %s:%s:%s', (hours, minutes, seconds, expected) => {
  expect(readDuration(hours, minutes, seconds)).toBe(expected)
})

it('rounds up until the deadline, then completes exactly once', () => {
  const running = updateTimer(readyTimer(1000), { type: 'start' }, 10)
  expect(formatRemaining(remainingTime(running, 1009))).toBe('00:00:01')
  const done = updateTimer(running, { type: 'pause' }, 1010)
  expect(remainingTime(done, 1010)).toBe(0)
  expect(done.status).toBe('completed')
  expect(reconcileTimer(done, 2000)).toBe(done)
  expect(
    updateTimer(done, { type: 'configure', durationMs: 2000 }, 2100),
  ).toEqual(readyTimer(2000))
})

it('preserves the exact remainder when paused and the duration when reset', () => {
  const running = updateTimer(readyTimer(10_000), { type: 'start' }, 100)
  const paused = updateTimer(running, { type: 'pause' }, 3100)
  expect(remainingTime(paused, 50_000)).toBe(7000)
  const resumed = updateTimer(paused, { type: 'resume' }, 50_000)
  expect(remainingTime(resumed, 50_000)).toBe(7000)
  expect(updateTimer(resumed, { type: 'reset' }, 50_001)).toEqual(
    readyTimer(10_000),
  )
})

it('restores the active deadline and reconciles it after an absence', () => {
  let json: string | null = null
  const storage = () => ({
    getItem: () => json,
    setItem: (_key: string, value: string) => {
      json = value
    },
  })
  const running = updateTimer(readyTimer(10_000), { type: 'start' }, 100)
  expect(saveTimer(storage, running)).toBe(true)
  const restored = loadTimer(storage)
  expect(remainingTime(restored.state, 3100)).toBe(7000)
  expect(reconcileTimer(restored.state, 30_000).status).toBe('completed')
})

it.each([
  '{',
  '{"version":2}',
  '{"version":1,"durationMs":1000,"status":"paused","remainingMs":1001}',
])('discards corrupt storage %s', (json) => {
  expect(loadTimer(() => ({ getItem: () => json, setItem: () => {} }))).toEqual(
    {
      state: readyTimer(),
      canPersist: true,
    },
  )
})

it('reports unavailable storage on read and write', () => {
  const blocked = () => {
    throw new Error('Unavailable')
  }
  expect(loadTimer(blocked)).toEqual({ state: readyTimer(), canPersist: false })
  expect(saveTimer(blocked, readyTimer())).toBe(false)
})
