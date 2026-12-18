import { Hourglass, KeyRound, Timer, TimerReset } from '@lucide/vue'

export const tools = [
  {
    id: 'stopwatch',
    name: 'Cronômetro',
    description: 'Meça o tempo decorrido de uma atividade.',
    category: 'Tempo',
    icon: Timer,
    route: '/cronometro',
  },
  {
    id: 'timer',
    name: 'Temporizador',
    description: 'Defina uma duração e acompanhe o tempo restante.',
    category: 'Tempo',
    icon: Hourglass,
    route: '/temporizador',
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    description: 'Alterne períodos de foco e descanso.',
    category: 'Tempo',
    icon: TimerReset,
    route: '/pomodoro',
  },
  {
    id: 'password-generator',
    name: 'Gerador de senhas',
    description: 'Crie senhas aleatórias no seu navegador.',
    category: 'Segurança',
    icon: KeyRound,
    route: '/gerador-de-senhas',
  },
] as const
