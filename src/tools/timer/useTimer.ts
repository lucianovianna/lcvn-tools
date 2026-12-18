import { computed, ref, shallowRef } from 'vue'
import { useCountdownDisplay } from '../../composables/useCountdownDisplay'
import { loadTimer, saveTimer } from './timer-storage'
import { reconcileTimer, updateTimer } from './timer'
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
  const { display, refresh } = useCountdownDisplay((now) => {
    commit(reconcileTimer(session.value, now))
    return session.value
  })

  function dispatch(action: TimerAction) {
    commit(updateTimer(session.value, action, Date.now()))
    refresh()
  }

  return {
    status: computed(() => session.value.status),
    durationMs: computed(() => session.value.durationMs),
    display,
    canPersist,
    dispatch,
  }
}
