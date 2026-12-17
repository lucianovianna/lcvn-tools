import { resetStopwatch } from './stopwatch'
import type { Lap, StopwatchState } from './stopwatch'

const key = 'lcvn-tools:stopwatch:v1'

type GetStorage = () => Pick<Storage, 'getItem' | 'setItem'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMilliseconds(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isLap(value: unknown): value is Lap {
  return (
    isRecord(value) &&
    isMilliseconds(value.number) &&
    isMilliseconds(value.splitMs) &&
    isMilliseconds(value.totalMs)
  )
}

function isStopwatchState(value: unknown): value is StopwatchState {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isMilliseconds(value.accumulatedMs) ||
    !Array.isArray(value.laps) ||
    !value.laps.every(
      (lap, index, laps) =>
        isLap(lap) &&
        lap.number === index + 1 &&
        lap.totalMs === (laps[index - 1]?.totalMs ?? 0) + lap.splitMs,
    )
  ) {
    return false
  }

  if (value.status === 'running') {
    return (
      isMilliseconds(value.startedAtMs) &&
      value.startedAtMs <= 8_640_000_000_000_000
    )
  }

  if (value.startedAtMs !== null) return false
  if (value.status === 'idle')
    return value.accumulatedMs === 0 && value.laps.length === 0

  return (
    value.status === 'paused' &&
    (value.laps.at(-1)?.totalMs ?? 0) <= value.accumulatedMs
  )
}

export function loadStopwatch(getStorage: GetStorage) {
  let stored: string | null

  try {
    stored = getStorage().getItem(key)
  } catch {
    return { state: resetStopwatch(), canPersist: false }
  }

  if (stored !== null) {
    try {
      const value: unknown = JSON.parse(stored)
      if (isStopwatchState(value)) return { state: value, canPersist: true }
    } catch {
      // Treat malformed JSON as an empty session.
    }
  }

  return { state: resetStopwatch(), canPersist: true }
}

export function saveStopwatch(
  getStorage: GetStorage,
  state: StopwatchState,
): boolean {
  try {
    getStorage().setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
