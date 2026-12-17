export interface Lap {
  number: number
  splitMs: number
  totalMs: number
}

export interface StopwatchState {
  version: 1
  status: 'idle' | 'running' | 'paused'
  accumulatedMs: number
  startedAtMs: number | null
  laps: Lap[]
}

export function resetStopwatch(): StopwatchState {
  return {
    version: 1,
    status: 'idle',
    accumulatedMs: 0,
    startedAtMs: null,
    laps: [],
  }
}

export function elapsedTime(state: StopwatchState, nowMs: number): number {
  if (state.startedAtMs === null) return state.accumulatedMs

  const elapsedMs = state.accumulatedMs + Math.max(0, nowMs - state.startedAtMs)
  return Math.max(elapsedMs, state.laps.at(-1)?.totalMs ?? 0)
}

export function toggleStopwatch(
  state: StopwatchState,
  nowMs: number,
): StopwatchState {
  if (state.status === 'running') {
    return {
      ...state,
      status: 'paused',
      accumulatedMs: elapsedTime(state, nowMs),
      startedAtMs: null,
    }
  }

  return { ...state, status: 'running', startedAtMs: nowMs }
}

export function recordLap(
  state: StopwatchState,
  nowMs: number,
): StopwatchState {
  if (state.status !== 'running') return state

  const totalMs = elapsedTime(state, nowMs)
  const previousTotal = state.laps.at(-1)?.totalMs ?? 0
  const lap = {
    number: state.laps.length + 1,
    splitMs: totalMs - previousTotal,
    totalMs,
  }

  return { ...state, laps: [...state.laps, lap] }
}

export function formatElapsedTime(elapsedMs: number): string {
  const centiseconds = Math.floor(elapsedMs / 10) % 100
  const seconds = Math.floor(elapsedMs / 1000) % 60
  const minutes = Math.floor(elapsedMs / 60_000) % 60
  const hours = Math.floor(elapsedMs / 3_600_000)
  const parts = [hours, minutes, seconds, centiseconds].map((part) =>
    String(part).padStart(2, '0'),
  )
  return `${parts[0]}:${parts[1]}:${parts[2]}.${parts[3]}`
}
