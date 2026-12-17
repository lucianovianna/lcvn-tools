<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'

const route = useRoute()
const mainContent = ref<HTMLElement | null>(null)

watch(
  () => route.path,
  () => mainContent.value?.focus({ preventScroll: true }),
  { flush: 'post' },
)
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    <main ref="mainContent" class="app-container app-main" tabindex="-1">
      <slot />
    </main>
    <footer class="app-footer">
      <div class="app-container">Um projeto do LCVN Labs.</div>
    </footer>
  </div>
</template>
