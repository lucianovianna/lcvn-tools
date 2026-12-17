import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import {
  elapsedTime,
  formatElapsedTime,
  recordLap,
  resetStopwatch,
  toggleStopwatch,
} from './stopwatch'
import type { StopwatchState } from './stopwatch'
import { loadStopwatch, saveStopwatch } from './stopwatch-storage'

const getStorage = () => window.localStorage
const restored = loadStopwatch(getStorage)
const state = shallowRef(restored.state)
const canPersist = ref(restored.canPersist)

export function useStopwatch() {
  const elapsedMs = ref(elapsedTime(state.value, Date.now()))
  const display = computed(() => formatElapsedTime(elapsedMs.value))
  const laps = computed(() => [...state.value.laps].reverse())
  let frame: number | undefined

  function cancelFrame() {
    if (frame !== undefined) window.cancelAnimationFrame(frame)
    frame = undefined
  }

  function draw() {
    elapsedMs.value = elapsedTime(state.value, Date.now())
    if (state.value.status === 'running' && !document.hidden) {
      frame = window.requestAnimationFrame(draw)
    }
  }

  function redraw() {
    cancelFrame()
    draw()
  }

  function commit(next: StopwatchState) {
    if (state.value === next) return
    state.value = next
    canPersist.value = restored.canPersist && saveStopwatch(getStorage, next)
    redraw()
  }

  function toggle() {
    commit(toggleStopwatch(state.value, Date.now()))
  }

  function lap() {
    commit(recordLap(state.value, Date.now()))
  }

  function reset() {
    if (state.value.status !== 'idle') commit(resetStopwatch())
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', redraw)
    window.addEventListener('focus', redraw)
    redraw()
  })

  onUnmounted(() => {
    cancelFrame()
    document.removeEventListener('visibilitychange', redraw)
    window.removeEventListener('focus', redraw)
  })

  return {
    display,
    laps,
    status: computed(() => state.value.status),
    canPersist,
    toggle,
    lap,
    reset,
  }
}
