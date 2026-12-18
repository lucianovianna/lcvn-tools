import { computed, ref, shallowRef } from 'vue'
import { useCountdownDisplay } from '../../composables/useCountdownDisplay'
import { loadPomodoro, savePomodoro } from './pomodoro-storage'
import { nextPhase, reconcilePomodoro, updatePomodoro } from './pomodoro'
import type { PomodoroAction, PomodoroState } from './pomodoro'

const getStorage = () => window.localStorage
const restored = loadPomodoro(getStorage)
const session = shallowRef(restored.state)
const canPersist = ref(restored.canPersist)

function commit(next: PomodoroState) {
  if (next === session.value) return
  session.value = next
  canPersist.value = restored.canPersist && savePomodoro(getStorage, next)
}

export function usePomodoro() {
  const { display, refresh } = useCountdownDisplay((now) => {
    commit(reconcilePomodoro(session.value, now))
    return session.value.timer
  })

  function dispatch(action: PomodoroAction) {
    commit(updatePomodoro(session.value, action, Date.now()))
    refresh()
  }

  return {
    phase: computed(() => session.value.phase),
    next: computed(() => nextPhase(session.value)),
    status: computed(() => session.value.timer.status),
    progress: computed(() => session.value.completedFocuses),
    display: computed(() =>
      display.value.startsWith('00:') ? display.value.slice(3) : display.value,
    ),
    canPersist,
    dispatch,
  }
}
