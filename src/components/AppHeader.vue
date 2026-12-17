<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'
import { useTheme } from '../composables/useTheme'

const { theme, toggleTheme } = useTheme()
</script>

<template>
  <header class="app-header">
    <div class="app-container app-header-inner">
      <RouterLink class="app-brand" to="/">LCVN Tools</RouterLink>
      <button class="button is-small" type="button" @click="toggleTheme">
        <span class="icon" aria-hidden="true">
          <Sun v-if="theme === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </span>
        <span>{{ theme === 'dark' ? 'Tema claro' : 'Tema escuro' }}</span>
      </button>
    </div>
  </header>
</template>
