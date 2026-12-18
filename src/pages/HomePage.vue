<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { tools } from '../config/tools'
</script>

<template>
  <h1 class="title is-2">Ferramentas para o dia a dia</h1>
  <p class="subtitle is-5">Utilitários gratuitos que rodam no seu navegador.</p>

  <div class="tool-catalog">
    <RouterLink
      v-for="tool in tools"
      :key="tool.id"
      :to="tool.route"
      class="card tool-card"
    >
      <div class="card-content">
        <div class="tool-card-header">
          <span class="tool-card-icon" aria-hidden="true"
            ><component :is="tool.icon" :size="24"
          /></span>
          <ArrowRight :size="20" aria-hidden="true" />
        </div>
        <p class="is-size-7 mb-2">{{ tool.category }}</p>
        <h2 class="title is-4 mb-2">{{ tool.name }}</h2>
        <p>{{ tool.description }}</p>
      </div>
    </RouterLink>
  </div>
</template>
