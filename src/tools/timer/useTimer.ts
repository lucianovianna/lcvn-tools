import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { loadTimer, saveTimer } from './timer-storage'
import {
  formatRemaining,
  reconcileTimer,
  remainingTime,
  updateTimer,
} from './timer'
import type { TimerAction, TimerState } from './timer'

const getStorage = () => window.localStorage
const restored = loadTimer(getStorage)
const session = shallowRef(restored.state)
const canPersist = ref(restored.canPersist)

function commit(next: TimerState) {
  if (next === session.value) return
  session.value = next
  canPersist.value = restored.canPersist && saveTimer(getStorage, next)
}

export function useTimer() {
  const now = Date.now()
  commit(reconcileTimer(session.value, now))
  const remainingMs = ref(remainingTime(session.value, now))
  let timeout: number | undefined

  function cancel() {
    window.clearTimeout(timeout)
  }

  function refresh() {
    cancel()
    const now = Date.now()
    commit(reconcileTimer(session.value, now))
    const remaining = remainingTime(session.value, now)
    remainingMs.value = remaining
    if (session.value.status === 'running' && !document.hidden) {
      timeout = window.setTimeout(refresh, remaining % 1000 || 1000)
    }
  }

  function dispatch(action: TimerAction) {
    commit(updateTimer(session.value, action, Date.now()))
    refresh()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    refresh()
  })

  onUnmounted(() => {
    cancel()
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('focus', refresh)
  })

  return {
    status: computed(() => session.value.status),
    durationMs: computed(() => session.value.durationMs),
    display: computed(() => formatRemaining(remainingMs.value)),
    canPersist,
    dispatch,
  }
}
