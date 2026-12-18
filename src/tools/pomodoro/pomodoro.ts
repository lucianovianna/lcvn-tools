import { readyTimer, reconcileTimer, updateTimer } from '../timer/timer'
import type { TimerState } from '../timer/timer'

const durations = {
  focus: 25 * 60_000,
  shortBreak: 5 * 60_000,
  longBreak: 15 * 60_000,
}

export type Phase = keyof typeof durations
export type PomodoroAction = 'start' | 'pause' | 'resume' | 'reset' | 'advance'
export interface PomodoroState {
  version: 1
  phase: Phase
  completedFocuses: number
  timer: TimerState
}

function readyPhase(phase: Phase, completedFocuses: number): PomodoroState {
  return {
    version: 1,
    phase,
    completedFocuses,
    timer: readyTimer(durations[phase]),
  }
}

export function readyPomodoro(): PomodoroState {
  return readyPhase('focus', 0)
}

export function reconcilePomodoro(
  state: PomodoroState,
  now: number,
): PomodoroState {
  const timer = reconcileTimer(state.timer, now)
  if (timer === state.timer) return state

  return {
    ...state,
    timer,
    completedFocuses:
      state.completedFocuses + (state.phase === 'focus' ? 1 : 0),
  }
}

export function nextPhase(state: PomodoroState): Phase {
  if (state.phase !== 'focus') return 'focus'
  return state.completedFocuses === 4 ? 'longBreak' : 'shortBreak'
}

export function updatePomodoro(
  state: PomodoroState,
  action: PomodoroAction,
  now: number,
): PomodoroState {
  const current = reconcilePomodoro(state, now)

  if (action === 'advance') {
    if (current.timer.status !== 'completed') return current
    const focuses = current.phase === 'longBreak' ? 0 : current.completedFocuses
    const next = readyPhase(nextPhase(current), focuses)
    return { ...next, timer: updateTimer(next.timer, { type: 'start' }, now) }
  }

  if (current.timer.status === 'completed') return current
  const timer = updateTimer(current.timer, { type: action }, now)
  return timer === current.timer ? current : { ...current, timer }
}

export function matchesCycle(state: PomodoroState): boolean {
  const { phase, completedFocuses, timer } = state
  if (
    timer.durationMs !== durations[phase] ||
    !Number.isInteger(completedFocuses)
  )
    return false
  switch (phase) {
    case 'focus': {
      const required = timer.status === 'completed' ? 1 : 0
      return completedFocuses >= required && completedFocuses <= required + 3
    }
    case 'shortBreak':
      return completedFocuses >= 1 && completedFocuses <= 3
    case 'longBreak':
      return completedFocuses === 4
  }
}
