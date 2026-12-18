<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  generatePassword,
  isPasswordLength,
  maxPasswordLength,
  minPasswordLength,
} from './password'
import type { PasswordGroup } from './password'

const groupLabels = {
  uppercase: 'Maiúsculas',
  lowercase: 'Minúsculas',
  numbers: 'Números',
  symbols: 'Símbolos',
} satisfies Record<PasswordGroup, string>

const length = ref<number | string>(20)
const groups = ref<PasswordGroup[]>([
  'uppercase',
  'lowercase',
  'numbers',
  'symbols',
])
const password = ref('')
const status = ref('')
const validLength = computed(() => isPasswordLength(Number(length.value)))
const canGenerate = computed(() => validLength.value && groups.value.length > 0)
let copyRequest = 0

function clearResult() {
  copyRequest++
  password.value = ''
  status.value = ''
}

watch([length, groups], clearResult, { flush: 'sync' })

function generate() {
  if (!canGenerate.value) return
  clearResult()
  try {
    password.value = generatePassword(Number(length.value), groups.value)
    status.value = 'Senha gerada.'
  } catch {
    status.value = 'A geração segura de senhas está indisponível no navegador.'
  }
}

async function copy() {
  if (!password.value) return
  const request = ++copyRequest
  status.value = ''

  try {
    await navigator.clipboard.writeText(password.value)
    if (request === copyRequest) status.value = 'Senha copiada.'
  } catch {
    if (request === copyRequest)
      status.value = 'Selecione a senha e copie manualmente.'
  }
}
</script>

<template>
  <section
    class="password-generator"
    aria-labelledby="password-generator-title"
  >
    <h1 id="password-generator-title" class="title is-2">Gerador de senhas</h1>

    <form class="mb-5" novalidate @submit.prevent="generate">
      <div class="field">
        <label class="label" for="password-length">Comprimento</label>
        <div class="control">
          <input
            id="password-length"
            v-model.number="length"
            class="input password-length"
            type="number"
            inputmode="numeric"
            :min="minPasswordLength"
            :max="maxPasswordLength"
            step="1"
            required
            :class="{ 'is-danger': !validLength }"
            :aria-invalid="!validLength || undefined"
            :aria-describedby="
              !validLength ? 'password-length-error' : undefined
            "
          />
        </div>
        <p
          v-if="!validLength"
          id="password-length-error"
          class="help is-danger"
        >
          Informe um número inteiro de {{ minPasswordLength }} a
          {{ maxPasswordLength }}.
        </p>
      </div>

      <fieldset
        class="field"
        :aria-describedby="
          groups.length === 0 ? 'password-groups-error' : undefined
        "
      >
        <legend class="label">Tipos de caracteres</legend>
        <div class="password-groups">
          <label
            v-for="(label, group) in groupLabels"
            :key="group"
            class="checkbox"
          >
            <input v-model="groups" type="checkbox" :value="group" />
            {{ label }}
          </label>
        </div>
        <p
          v-if="groups.length === 0"
          id="password-groups-error"
          class="help is-danger"
        >
          Selecione pelo menos um tipo de caractere.
        </p>
      </fieldset>

      <button
        type="submit"
        class="button is-primary mt-2"
        :disabled="!canGenerate"
      >
        Gerar senha
      </button>
    </form>

    <div class="field">
      <label class="label" for="generated-password">Senha gerada</label>
      <div class="control">
        <textarea
          id="generated-password"
          class="textarea password-result"
          :value="password"
          rows="3"
          readonly
          autocomplete="off"
          spellcheck="false"
        ></textarea>
      </div>
    </div>
    <button type="button" class="button" :disabled="!password" @click="copy">
      Copiar
    </button>
    <p class="help mt-2" role="status">{{ status }}</p>
  </section>

  <RouterLink class="is-inline-block mt-5" to="/">Voltar ao início</RouterLink>
</template>

<style scoped>
.password-generator {
  max-width: 36rem;
  margin-inline: auto;
}

.password-length {
  max-width: 9rem;
}

.password-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
}

.password-result {
  font-family: var(--bulma-family-monospace);
  overflow-wrap: anywhere;
  resize: vertical;
}
</style>
