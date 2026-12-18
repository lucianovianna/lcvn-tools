<script setup lang="ts">
import { computed } from 'vue'
import { usePomodoro } from './usePomodoro'

const { phase, next, status, progress, display, canPersist, dispatch } =
  usePomodoro()

const phases = {
  focus: 'Foco',
  shortBreak: 'Pausa curta',
  longBreak: 'Pausa longa',
}
const labels = {
  ready: 'Pronto',
  running: 'Em execução',
  paused: 'Pausado',
  completed: 'Etapa concluída',
}
const primary = computed(() => {
  switch (status.value) {
    case 'ready':
      return {
        label: `Iniciar ${phases[phase.value].toLowerCase()}`,
        action: 'start',
      } as const
    case 'running':
      return { label: 'Pausar contagem', action: 'pause' } as const
    case 'paused':
      return { label: 'Continuar', action: 'resume' } as const
    default:
      return {
        label:
          phase.value === 'longBreak'
            ? 'Iniciar novo ciclo'
            : `Iniciar ${phases[next.value].toLowerCase()}`,
        action: 'advance',
      } as const
  }
})
</script>

<template>
  <section class="pomodoro" aria-labelledby="pomodoro-title">
    <h1 id="pomodoro-title" class="title is-2">Pomodoro</h1>
    <h2 class="title is-4 mb-2">{{ phases[phase] }}</h2>
    <p class="countdown-display">
      <span class="is-sr-only">Tempo restante</span>
      <span data-testid="pomodoro-remaining">{{ display }}</span>
    </p>
    <p class="mb-3" role="status">{{ phases[phase] }} · {{ labels[status] }}</p>
    <p class="mb-5">Focos concluídos: {{ progress }} de 4</p>

    <div class="buttons is-centered">
      <button
        type="button"
        class="button is-primary"
        @click="dispatch(primary.action)"
      >
        {{ primary.label }}
      </button>
      <button
        v-if="status === 'running' || status === 'paused'"
        type="button"
        class="button"
        @click="dispatch('reset')"
      >
        Reiniciar etapa
      </button>
    </div>

    <p v-if="!canPersist" class="mt-2 is-size-7" role="status">
      O armazenamento local está indisponível. A recuperação após recarregar ou
      fechar a página não é garantida.
    </p>
  </section>
  <RouterLink class="is-inline-block mt-5" to="/">Voltar ao início</RouterLink>
</template>

<style scoped>
.pomodoro {
  max-width: 30rem;
  margin-inline: auto;
  text-align: center;
}
</style>
