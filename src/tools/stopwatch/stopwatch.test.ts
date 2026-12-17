import { expect, it } from 'vitest'
import {
  elapsedTime,
  formatElapsedTime,
  recordLap,
  resetStopwatch,
  toggleStopwatch,
} from './stopwatch'

const start = (nowMs = 0) => toggleStopwatch(resetStopwatch(), nowMs)

it('derives the elapsed time from timestamps without intermediate updates', () => {
  const running = start()
  expect(elapsedTime(running, 2500)).toBe(2500)
  expect(formatElapsedTime(elapsedTime(running, 2500))).toBe('00:00:02.50')
  expect(elapsedTime(running, 60_000)).toBe(60_000)
})

it('excludes paused time when continuing', () => {
  const paused = toggleStopwatch(start(), 5_000)
  expect(elapsedTime(paused, 25_000)).toBe(5_000)
  expect(elapsedTime(toggleStopwatch(paused, 25_000), 28_000)).toBe(8_000)
})

it('captures sequential splits and keeps them when pausing and continuing', () => {
  const first = recordLap(start(), 4_000)
  const paused = toggleStopwatch(first, 5_000)
  expect(recordLap(paused, 7_000)).toBe(paused)
  const second = recordLap(toggleStopwatch(paused, 9_000), 15_000)
  expect(second.laps).toEqual([
    { number: 1, totalMs: 4_000, splitMs: 4_000 },
    { number: 2, totalMs: 11_000, splitMs: 7_000 },
  ])
})

it('creates a new zeroed session with no laps', () => {
  const running = recordLap(start(), 1000)
  const paused = toggleStopwatch(running, 2500)
  const initial = resetStopwatch()
  expect(initial).toEqual({
    version: 1,
    status: 'idle',
    accumulatedMs: 0,
    startedAtMs: null,
    laps: [],
  })
  expect(elapsedTime(initial, 3000)).toBe(0)
  expect(recordLap(initial, 3000)).toBe(initial)
  expect(running.laps).toEqual(paused.laps)
})

it.each([
  [2599, '00:00:02.59'],
  [90_000_000, '25:00:00.00'],
  [360_000_000, '100:00:00.00'],
])('formats %i ms as %s', (milliseconds, formatted) => {
  expect(formatElapsedTime(milliseconds)).toBe(formatted)
})

it('keeps elapsed time and splits nonnegative if the clock moves backwards', () => {
  const running = start(5000)
  expect(elapsedTime(running, 1000)).toBe(0)
  const first = recordLap(running, 7000)
  expect(recordLap(first, 1000).laps.at(-1)).toEqual({
    number: 2,
    totalMs: 2000,
    splitMs: 0,
  })
})
