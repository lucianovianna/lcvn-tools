import { isDuration, readyTimer } from './timer'
import type { TimerState } from './timer'

const key = 'lcvn-tools:timer:v1'
type GetStorage = () => Pick<Storage, 'getItem' | 'setItem'>

export function isTimerState(state: unknown): state is TimerState {
  if (!state || typeof state !== 'object') return false
  const { version, status, durationMs, deadlineMs, remainingMs } =
    state as Record<string, unknown>
  if (version !== 1 || !isDuration(durationMs)) return false
  switch (status) {
    case 'running':
      return (
        typeof deadlineMs === 'number' &&
        Number.isSafeInteger(deadlineMs) &&
        deadlineMs > 0
      )
    case 'paused':
      return (
        typeof remainingMs === 'number' &&
        Number.isInteger(remainingMs) &&
        remainingMs > 0 &&
        remainingMs <= durationMs
      )
    default:
      return status === 'ready' || status === 'completed'
  }
}

export function loadTimer(getStorage: GetStorage) {
  let stored: string | null
  try {
    stored = getStorage().getItem(key)
  } catch {
    return { state: readyTimer(), canPersist: false }
  }

  try {
    const value: unknown = stored === null ? null : JSON.parse(stored)
    if (isTimerState(value)) return { state: value, canPersist: true }
  } catch {
    // Restore defaults if stored JSON is malformed.
  }

  return { state: readyTimer(), canPersist: true }
}

export function saveTimer(getStorage: GetStorage, state: TimerState): boolean {
  try {
    getStorage().setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
