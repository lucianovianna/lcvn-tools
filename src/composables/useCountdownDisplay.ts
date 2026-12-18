import { computed, onMounted, onUnmounted, ref } from 'vue'
import { formatRemaining, remainingTime } from '../tools/timer/timer'
import type { TimerState } from '../tools/timer/timer'

export function useCountdownDisplay(readState: (nowMs: number) => TimerState) {
  const now = Date.now()
  const remainingMs = ref(remainingTime(readState(now), now))
  let timeout: number | undefined

  function refresh() {
    window.clearTimeout(timeout)
    const now = Date.now()
    const state = readState(now)
    const remaining = remainingTime(state, now)
    remainingMs.value = remaining
    if (state.status === 'running' && !document.hidden) {
      timeout = window.setTimeout(refresh, remaining % 1000 || 1000)
    }
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    refresh()
  })

  onUnmounted(() => {
    window.clearTimeout(timeout)
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('focus', refresh)
  })

  return {
    display: computed(() => formatRemaining(remainingMs.value)),
    refresh,
  }
}
