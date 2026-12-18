import { Hourglass, Timer } from '@lucide/vue'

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
] as const
