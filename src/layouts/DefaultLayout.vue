<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'

const route = useRoute()
const isInternalPage = computed(() => route.path !== '/')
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
    <main
      ref="mainContent"
      class="app-container app-main"
      :class="{ 'app-main--internal': isInternalPage }"
      tabindex="-1"
    >
      <RouterLink
        v-if="isInternalPage"
        to="/"
        class="app-back"
        aria-label="Voltar ao início"
      >
        <ArrowLeft :size="22" aria-hidden="true" />
      </RouterLink>
      <slot />
    </main>
    <footer class="app-footer">
      <div class="app-container">Um projeto do LCVN Labs.</div>
    </footer>
  </div>
</template>

<style scoped>
.app-main--internal {
  padding-block-start: clamp(1rem, 3vw, 2rem);
}

.app-back {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-block-end: 0.75rem;
  border-radius: var(--bulma-radius);
  color: var(--bulma-text-strong);
}

.app-back:hover {
  background: var(--bulma-background);
  color: var(--bulma-text-strong);
}
</style>
