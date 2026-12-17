import { computed, onScopeDispose, ref, watchEffect } from 'vue'

const themeKey = 'lcvn-tools:theme:v1'

type Theme = 'light' | 'dark'

export function parseTheme(value: string | null): Theme | null {
  return value === 'light' || value === 'dark' ? value : null
}

export function useTheme() {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const system = ref<Theme>(media.matches ? 'dark' : 'light')
  const preference = ref<Theme | null>(null)

  try {
    preference.value = parseTheme(window.localStorage.getItem(themeKey))
  } catch {
    // The system preference is available even if storage is blocked.
  }

  const theme = computed(() => preference.value ?? system.value)

  function updateSystem({ matches }: MediaQueryListEvent) {
    system.value = matches ? 'dark' : 'light'
  }

  media.addEventListener('change', updateSystem)
  onScopeDispose(() => media.removeEventListener('change', updateSystem))

  watchEffect(() => {
    document.documentElement.dataset.theme = theme.value
  })

  function toggleTheme() {
    preference.value = theme.value === 'dark' ? 'light' : 'dark'

    try {
      window.localStorage.setItem(themeKey, preference.value)
    } catch {
      // The selected theme still applies while the app is open.
    }
  }

  return { theme, toggleTheme }
}
