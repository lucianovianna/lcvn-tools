import { isTimerState } from '../timer/timer-storage'
import { matchesCycle, readyPomodoro } from './pomodoro'
import type { PomodoroState } from './pomodoro'

const key = 'lcvn-tools:pomodoro:v1'
type GetStorage = () => Pick<Storage, 'getItem' | 'setItem'>

function isPomodoroState(state: unknown): state is PomodoroState {
  if (!state || typeof state !== 'object') return false
  const { version, phase, completedFocuses, timer } = state as Record<
    string,
    unknown
  >

  return (
    version === 1 &&
    (phase === 'focus' || phase === 'shortBreak' || phase === 'longBreak') &&
    typeof completedFocuses === 'number' &&
    isTimerState(timer) &&
    matchesCycle({ version, phase, completedFocuses, timer })
  )
}

export function loadPomodoro(getStorage: GetStorage) {
  let stored: string | null
  try {
    stored = getStorage().getItem(key)
  } catch {
    return { state: readyPomodoro(), canPersist: false }
  }

  try {
    const value: unknown = stored === null ? null : JSON.parse(stored)
    if (isPomodoroState(value)) return { state: value, canPersist: true }
  } catch {
    // Restore defaults if stored JSON is malformed.
  }

  return { state: readyPomodoro(), canPersist: true }
}

export function savePomodoro(
  getStorage: GetStorage,
  state: PomodoroState,
): boolean {
  try {
    getStorage().setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
