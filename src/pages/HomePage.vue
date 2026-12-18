<script setup lang="ts">
import { CircleQuestionMark } from '@lucide/vue'
import { nextTick, ref } from 'vue'
import { tools } from '../config/tools'

const helpDialog = ref<HTMLDialogElement | null>(null)
const activeTool = ref<(typeof tools)[number] | null>(null)

async function showHelp(tool: (typeof tools)[number]) {
  activeTool.value = tool
  await nextTick()
  helpDialog.value?.showModal()
}
</script>

<template>
  <h1 class="title is-2 has-text-centered">Ferramentas para o dia a dia</h1>
  <p class="subtitle is-5 has-text-centered">
    Utilitários gratuitos que rodam no seu navegador.
  </p>

  <div class="tool-catalog">
    <div v-for="tool in tools" :key="tool.id" class="card tool-card">
      <RouterLink :to="tool.route" class="tool-card-link">
        <span class="tool-card-icon" aria-hidden="true">
          <component :is="tool.icon" :size="20" />
        </span>
        <h2 class="title tool-card-title">{{ tool.name }}</h2>
      </RouterLink>
      <button
        type="button"
        class="tool-help-trigger"
        :aria-label="'Sobre ' + tool.name"
        aria-haspopup="dialog"
        @click="showHelp(tool)"
      >
        <CircleQuestionMark :size="17" aria-hidden="true" />
      </button>
    </div>
  </div>

  <dialog
    ref="helpDialog"
    class="tool-help-dialog"
    aria-labelledby="tool-help-title"
    aria-describedby="tool-help-description"
  >
    <h2 id="tool-help-title" class="title is-4 mb-3">{{ activeTool?.name }}</h2>
    <p id="tool-help-description" class="mb-5">{{ activeTool?.description }}</p>
    <form method="dialog">
      <button type="submit" class="button">Fechar</button>
    </form>
  </dialog>
</template>

<style scoped>
.tool-help-trigger {
  position: absolute;
  inset-block-start: 0.25rem;
  inset-inline-end: 0.25rem;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 0;
  border-radius: var(--bulma-radius);
  background: transparent;
  color: var(--bulma-text);
  cursor: pointer;
}

.tool-help-trigger:hover {
  background: var(--bulma-background);
  color: var(--bulma-text-strong);
}

.tool-help-dialog {
  position: fixed;
  inset: 0;
  width: min(100% - 2rem, 25rem);
  margin: auto;
  padding: 1.25rem;
  border: 1px solid var(--bulma-border);
  border-radius: var(--bulma-radius-large);
  background: var(--bulma-scheme-main);
  color: var(--bulma-text);
}

.tool-help-dialog::backdrop {
  background: rgb(0 0 0 / 55%);
}
</style>
