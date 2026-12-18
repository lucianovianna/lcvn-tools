<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatRemaining, readDuration } from './timer'
import { useTimer } from './useTimer'

const { status, durationMs, display, canPersist, dispatch } = useTimer()
const [hours, minutes, seconds] = formatRemaining(durationMs.value).split(':')
const fields = [
  { id: 'hours', label: 'Horas', max: 99 },
  { id: 'minutes', label: 'Minutos', max: 59 },
  { id: 'seconds', label: 'Segundos', max: 59 },
] as const
const values = ref({ hours, minutes, seconds })
const editable = computed(
  () => status.value === 'ready' || status.value === 'completed',
)
const parsedDuration = computed(() =>
  readDuration(values.value.hours, values.value.minutes, values.value.seconds),
)
const labels = {
  ready: { status: 'Pronto', label: 'Iniciar', action: 'start' },
  running: { status: 'Em execução', label: 'Pausar', action: 'pause' },
  paused: { status: 'Pausado', label: 'Continuar', action: 'resume' },
  completed: { status: 'Tempo esgotado', label: 'Iniciar', action: 'start' },
} as const
const current = computed(() => labels[status.value])

function fieldError(value: string, max: number) {
  return !/^\d{1,2}$/.test(value) || Number(value) > max
}

const isZeroDuration = computed(() =>
  fields.every(
    ({ id, max }) =>
      !fieldError(values.value[id], max) && Number(values.value[id]) === 0,
  ),
)

watch(parsedDuration, (duration) => {
  if (editable.value && duration !== null)
    dispatch({ type: 'configure', durationMs: duration })
})

function runPrimary() {
  if (editable.value && parsedDuration.value === null) return
  dispatch({ type: current.value.action })
}
</script>

<template>
  <section class="timer" aria-labelledby="timer-title">
    <h1 id="timer-title" class="title is-2">Temporizador</h1>
    <p class="timer-display">
      <span class="is-sr-only">Tempo restante</span>
      <span data-testid="timer-remaining">{{ display }}</span>
    </p>
    <p class="mb-5" role="status">{{ current.status }}</p>

    <form novalidate @submit.prevent="runPrimary">
      <fieldset :disabled="!editable">
        <legend class="is-sr-only">Duração</legend>
        <div class="timer-fields">
          <div v-for="field in fields" :key="field.id" class="field">
            <label class="label" :for="field.id">{{ field.label }}</label>
            <input
              :id="field.id"
              v-model="values[field.id]"
              class="input has-text-centered"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              :class="{ 'is-danger': fieldError(values[field.id], field.max) }"
              :aria-invalid="
                fieldError(values[field.id], field.max) || undefined
              "
              :aria-describedby="
                fieldError(values[field.id], field.max)
                  ? field.id + '-error'
                  : isZeroDuration
                    ? 'duration-error'
                    : undefined
              "
            />
            <p
              v-if="fieldError(values[field.id], field.max)"
              :id="field.id + '-error'"
              class="help is-danger"
            >
              Informe de 0 a {{ field.max }}.
            </p>
          </div>
        </div>
        <p v-if="isZeroDuration" id="duration-error" class="help is-danger">
          Informe pelo menos 1 segundo.
        </p>
      </fieldset>

      <div class="buttons is-centered mt-5">
        <button
          type="submit"
          class="button is-primary"
          :disabled="editable && parsedDuration === null"
        >
          {{ current.label }}
        </button>
        <button
          type="button"
          class="button"
          :disabled="editable"
          @click="dispatch({ type: 'reset' })"
        >
          Zerar
        </button>
      </div>
    </form>

    <p v-if="!canPersist" class="mt-2 is-size-7" role="status">
      O armazenamento local está indisponível. A recuperação após recarregar ou
      fechar a página não é garantida.
    </p>
  </section>
  <RouterLink class="is-inline-block mt-5" to="/">Voltar ao início</RouterLink>
</template>

<style scoped>
.timer {
  max-width: 30rem;
  margin-inline: auto;
  text-align: center;
}

.timer-display {
  color: var(--bulma-text-strong);
  font-size: clamp(1.875rem, 9vw, 4.25rem);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.timer-fields {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  align-items: start;
}

.timer-fields .field {
  margin-bottom: 0;
}
</style>
