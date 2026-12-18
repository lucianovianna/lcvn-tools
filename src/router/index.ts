import { createRouter, createWebHistory } from 'vue-router'
import { tools } from '../config/tools'
import HomePage from '../pages/HomePage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'

const [stopwatch, timer, pomodoro, passwordGenerator] = tools

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomePage },
    {
      path: stopwatch.route,
      component: () => import('../tools/stopwatch/StopwatchPage.vue'),
      meta: { title: stopwatch.name },
    },
    {
      path: timer.route,
      component: () => import('../tools/timer/TimerPage.vue'),
      meta: { title: timer.name },
    },
    {
      path: pomodoro.route,
      component: () => import('../tools/pomodoro/PomodoroPage.vue'),
      meta: { title: pomodoro.name },
    },
    {
      path: passwordGenerator.route,
      component: () =>
        import('../tools/password-generator/PasswordGeneratorPage.vue'),
      meta: { title: passwordGenerator.name },
    },
    {
      path: '/:pathMatch(.*)*',
      component: NotFoundPage,
      meta: { title: 'Página não encontrada' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to, _from, failure) => {
  if (!failure) {
    document.title = to.meta.title
      ? `${to.meta.title} | LCVN Tools`
      : 'LCVN Tools'
  }
})
