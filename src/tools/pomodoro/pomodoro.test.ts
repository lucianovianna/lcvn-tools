import { expect, it } from 'vitest'
import { remainingTime } from '../timer/timer'
import { reconcilePomodoro, readyPomodoro, updatePomodoro } from './pomodoro'
import { loadPomodoro, savePomodoro } from './pomodoro-storage'

const minute = 60_000

it('requires an action between each phase and resets progress after the long break', () => {
  let now = 0
  let state = updatePomodoro(readyPomodoro(), 'start', now)
  for (let focus = 1; focus <= 4; focus++) {
    expect(state.phase).toBe('focus')
    expect(remainingTime(state.timer, now)).toBe(25 * minute)
    now += 25 * minute
    state = reconcilePomodoro(state, now)
    expect(state.timer.status).toBe('completed')
    expect(state.completedFocuses).toBe(focus)
    expect(reconcilePomodoro(state, now + minute)).toBe(state)

    state = updatePomodoro(state, 'advance', now)
    expect(state.phase).toBe(focus < 4 ? 'shortBreak' : 'longBreak')
    const breakDuration = (focus < 4 ? 5 : 15) * minute
    expect(remainingTime(state.timer, now)).toBe(breakDuration)
    now += breakDuration
    state = reconcilePomodoro(state, now)
    expect(state.completedFocuses).toBe(focus)
    state = updatePomodoro(state, 'advance', now)
  }
  expect(state.phase).toBe('focus')
  expect(state.completedFocuses).toBe(0)
  expect(state.timer.status).toBe('running')
})

it('pauses exactly, resumes and restarts the current phase without changing progress', () => {
  const focus = updatePomodoro(readyPomodoro(), 'start', 0)
  const pause = updatePomodoro(
    reconcilePomodoro(focus, 25 * minute),
    'advance',
    25 * minute,
  )
  const pausedBreak = updatePomodoro(pause, 'pause', 26 * minute)
  expect(remainingTime(pausedBreak.timer, 35 * minute)).toBe(4 * minute)
  const resumed = updatePomodoro(pausedBreak, 'resume', 35 * minute)
  expect(remainingTime(resumed.timer, 36 * minute)).toBe(3 * minute)
  const reset = updatePomodoro(resumed, 'reset', 36 * minute)
  expect(reset.phase).toBe('shortBreak')
  expect(reset.timer.status).toBe('ready')
  expect(remainingTime(reset.timer, 36 * minute)).toBe(5 * minute)
  expect(reset.completedFocuses).toBe(1)
})

it('restores a running focus, counts it only once on expiry and saves progress with the timer', () => {
  const data = new Map<string, string>()
  const storage = () => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  })
  const focus = updatePomodoro(readyPomodoro(), 'start', 0)
  expect(savePomodoro(storage, focus)).toBe(true)
  const complete = reconcilePomodoro(loadPomodoro(storage).state, 40 * minute)
  expect(complete.completedFocuses).toBe(1)
  expect(complete.timer.status).toBe('completed')
  expect(savePomodoro(storage, complete)).toBe(true)
  expect(reconcilePomodoro(loadPomodoro(storage).state, 60 * minute)).toEqual(
    complete,
  )
  expect(data.has('lcvn-tools:pomodoro:v1')).toBe(true)
})

it('discards invalid cycle data and reports inaccessible storage', () => {
  const corrupt = JSON.stringify({ ...readyPomodoro(), completedFocuses: 4 })
  expect(
    loadPomodoro(() => ({ getItem: () => corrupt, setItem: () => {} })).state,
  ).toEqual(readyPomodoro())
  const blocked = () => {
    throw new Error('Unavailable')
  }
  expect(loadPomodoro(blocked).canPersist).toBe(false)
  expect(savePomodoro(blocked, readyPomodoro())).toBe(false)
})
