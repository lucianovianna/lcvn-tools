<script setup lang="ts">
import { Maximize, Minimize } from '@lucide/vue'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { formatElapsedTime } from './stopwatch'
import { useStopwatch } from './useStopwatch'

const { display, laps, status, canPersist, toggle, lap, reset } = useStopwatch()

const labels = {
  idle: { action: 'Iniciar', status: 'Pronto' },
  running: { action: 'Pausar', status: 'Em execução' },
  paused: { action: 'Continuar', status: 'Pausado' },
}
const currentLabels = computed(() => labels[status.value])
const panel = ref<HTMLElement | null>(null)
const canFullscreen = ref(false)
const isFullscreen = ref(false)
const fullscreenError = ref(false)

function updateFullscreen() {
  isFullscreen.value = document.fullscreenElement === panel.value
}

async function toggleFullscreen() {
  fullscreenError.value = false
  try {
    if (isFullscreen.value) await document.exitFullscreen()
    else await panel.value?.requestFullscreen()
  } catch {
    fullscreenError.value = true
  }
}

function handleShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  ) {
    return
  }

  const target = event.target
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest(
        'a[href], button, input, select, textarea, label, summary, audio[controls], video[controls], [role="button"], [role="link"], [role="textbox"], [tabindex]:not([tabindex="-1"])',
      ))
  ) {
    return
  }

  switch (event.key.toLowerCase()) {
    case ' ':
      event.preventDefault()
      toggle()
      break
    case 'l':
      if (status.value === 'running') lap()
      break
    case 'r':
      reset()
      break
  }
}

onMounted(() => {
  canFullscreen.value =
    document.fullscreenEnabled &&
    typeof panel.value?.requestFullscreen === 'function' &&
    typeof document.exitFullscreen === 'function'
  document.addEventListener('fullscreenchange', updateFullscreen)
  window.addEventListener('keydown', handleShortcut)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', updateFullscreen)
  window.removeEventListener('keydown', handleShortcut)
})
</script>

<template>
  <section ref="panel" class="stopwatch" aria-labelledby="stopwatch-title">
    <h1 id="stopwatch-title" class="title is-2">Cronômetro</h1>

    <p class="stopwatch-display">
      <span class="is-sr-only">Tempo decorrido</span>
      <span data-testid="elapsed">{{ display }}</span>
    </p>
    <p class="mb-4" role="status">{{ currentLabels.status }}</p>

    <div class="buttons is-centered">
      <button
        type="button"
        class="button is-primary"
        aria-keyshortcuts="Space"
        @click="toggle"
      >
        {{ currentLabels.action }}
      </button>
      <button
        type="button"
        class="button"
        aria-keyshortcuts="L"
        :disabled="status !== 'running'"
        @click="lap"
      >
        Volta
      </button>
      <button
        type="button"
        class="button"
        aria-keyshortcuts="R"
        :disabled="status === 'idle'"
        @click="reset"
      >
        Zerar
      </button>
    </div>

    <button
      v-if="canFullscreen"
      type="button"
      class="button is-small"
      @click="toggleFullscreen"
    >
      <span class="icon" aria-hidden="true">
        <Minimize v-if="isFullscreen" :size="16" />
        <Maximize v-else :size="16" />
      </span>
      <span>{{ isFullscreen ? 'Sair da tela cheia' : 'Tela cheia' }}</span>
    </button>
    <p v-if="fullscreenError" class="mt-2 is-size-7" role="status">
      O navegador recusou a ação de tela cheia.
    </p>

    <p class="mt-4 is-size-7">
      Espaço para iniciar, pausar ou continuar. L para volta. R para zerar.
    </p>
    <p v-if="!canPersist" class="mt-2 is-size-7" role="status">
      O armazenamento local está indisponível. A recuperação após recarregar ou
      fechar a página não é garantida.
    </p>

    <table
      v-if="laps.length"
      class="table is-fullwidth is-striped stopwatch-laps mt-5"
    >
      <caption class="has-text-weight-semibold mb-2">
        Voltas
      </caption>
      <thead>
        <tr>
          <th scope="col">Volta</th>
          <th scope="col">Duração</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="entry in laps" :key="entry.number">
          <th scope="row">{{ entry.number }}</th>
          <td>{{ formatElapsedTime(entry.splitMs) }}</td>
          <td>{{ formatElapsedTime(entry.totalMs) }}</td>
        </tr>
      </tbody>
    </table>
  </section>

  <RouterLink class="is-inline-block mt-5" to="/">Voltar ao início</RouterLink>
</template>

<style scoped>
.stopwatch {
  margin-inline: auto;
  max-width: 36rem;
  text-align: center;
}

.stopwatch:fullscreen {
  max-width: none;
  overflow: auto;
  padding: clamp(1rem, 6vw, 4rem);
  background: var(--bulma-scheme-main);
  color: var(--bulma-text);
}

.stopwatch-display {
  color: var(--bulma-text-strong);
  font-size: clamp(1.875rem, 9vw, 4.25rem);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.2;
  margin-block-end: 0.75rem;
  overflow-wrap: anywhere;
}

.stopwatch-laps {
  font-variant-numeric: tabular-nums;
  margin-inline: auto;
  max-width: 36rem;
  overflow-wrap: anywhere;
  table-layout: fixed;
}

.stopwatch-laps :is(th, td) {
  font-size: clamp(0.875rem, 3.5vw, 1rem);
  padding-inline: 0.375rem;
  text-align: center;
}
</style>
