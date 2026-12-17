import { expect, it } from 'vitest'
import { loadStopwatch, saveStopwatch } from './stopwatch-storage'
import {
  elapsedTime,
  recordLap,
  resetStopwatch,
  toggleStopwatch,
} from './stopwatch'

const running = recordLap(toggleStopwatch(resetStopwatch(), 0), 2000)
const paused = toggleStopwatch(running, 5000)

it.each([
  { state: toggleStopwatch(paused, 15_000), expectedMs: 35_000 },
  { state: paused, expectedMs: 5000 },
])(
  'restores a $state.status session and its laps after 30 seconds',
  ({ state, expectedMs }) => {
    const values = new Map<string, string>()
    const getStorage = () => ({
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    })

    expect(saveStopwatch(getStorage, state)).toBe(true)
    const restored = loadStopwatch(getStorage)
    expect(restored).toEqual({ state, canPersist: true })
    expect(
      elapsedTime(restored.state, state.status === 'running' ? 45_000 : 35_000),
    ).toBe(expectedMs)
  },
)

it.each([
  '{',
  JSON.stringify({ ...running, version: 2 }),
  JSON.stringify({ ...running, status: 'unknown' }),
  JSON.stringify({ ...running, accumulatedMs: -1 }),
  JSON.stringify({ ...running, startedAtMs: null }),
  JSON.stringify({ ...paused, startedAtMs: 0 }),
  JSON.stringify({ ...paused, accumulatedMs: 1 }),
  JSON.stringify({
    ...running,
    laps: [{ number: 1, totalMs: 2000, splitMs: 1500 }],
  }),
])('discards invalid storage %s', (value) => {
  expect(
    loadStopwatch(() => ({ getItem: () => value, setItem: () => {} })),
  ).toEqual({
    state: resetStopwatch(),
    canPersist: true,
  })
})

it('signals a read failure and keeps a valid initial state', () => {
  const getStorage = () => {
    throw new Error('Blocked')
  }
  expect(loadStopwatch(getStorage)).toEqual({
    state: resetStopwatch(),
    canPersist: false,
  })
})

it('signals a failed write', () => {
  const getStorage = () => ({
    getItem: () => null,
    setItem: () => {
      throw new Error('Quota exceeded')
    },
  })
  expect(saveStopwatch(getStorage, running)).toBe(false)
  expect(elapsedTime(running, 5000)).toBe(5000)
})
