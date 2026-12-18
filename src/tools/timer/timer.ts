const maxDurationMs = 359_999_000

type TimerMode =
  | { status: 'ready' | 'completed' }
  | { status: 'running'; deadlineMs: number }
  | { status: 'paused'; remainingMs: number }

export type TimerState = { version: 1; durationMs: number } & TimerMode

export type TimerAction =
  | { type: 'configure'; durationMs: number }
  | { type: 'start' | 'pause' | 'resume' | 'reset' }

export function isDuration(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1000 &&
    value <= maxDurationMs &&
    value % 1000 === 0
  )
}

export function readDuration(
  hours: string,
  minutes: string,
  seconds: string,
): number | null {
  if (![hours, minutes, seconds].every((part) => /^\d{1,2}$/.test(part)))
    return null
  if (Number(minutes) > 59 || Number(seconds) > 59) return null
  const durationMs =
    (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000
  return isDuration(durationMs) ? durationMs : null
}

export function readyTimer(durationMs = 300_000): TimerState {
  return { version: 1, status: 'ready', durationMs }
}

export function remainingTime(state: TimerState, nowMs: number): number {
  switch (state.status) {
    case 'running':
      return Math.max(0, state.deadlineMs - nowMs)
    case 'paused':
      return state.remainingMs
    case 'completed':
      return 0
    case 'ready':
      return state.durationMs
  }
}

export function reconcileTimer(state: TimerState, nowMs: number): TimerState {
  if (state.status !== 'running' || remainingTime(state, nowMs) > 0)
    return state
  return { version: 1, status: 'completed', durationMs: state.durationMs }
}

export function updateTimer(
  state: TimerState,
  action: TimerAction,
  nowMs: number,
): TimerState {
  const current = reconcileTimer(state, nowMs)
  const base = readyTimer(current.durationMs)

  switch (action.type) {
    case 'configure':
      if (current.status !== 'ready' && current.status !== 'completed')
        return current
      if (!isDuration(action.durationMs)) return current
      return current.status === 'ready' &&
        current.durationMs === action.durationMs
        ? current
        : readyTimer(action.durationMs)
    case 'start':
      return current.status === 'ready' || current.status === 'completed'
        ? { ...base, status: 'running', deadlineMs: nowMs + current.durationMs }
        : current
    case 'pause':
      return current.status === 'running'
        ? {
            ...base,
            status: 'paused',
            remainingMs: Math.min(
              current.durationMs,
              remainingTime(current, nowMs),
            ),
          }
        : current
    case 'resume':
      return current.status === 'paused'
        ? {
            ...base,
            status: 'running',
            deadlineMs: nowMs + current.remainingMs,
          }
        : current
    case 'reset':
      return current.status === 'running' || current.status === 'paused'
        ? base
        : current
  }
}

export function formatRemaining(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000)
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}
