import { Timer } from '@lucide/vue'

export const tools = [
  {
    id: 'stopwatch',
    name: 'Cronômetro',
    description: 'Meça o tempo decorrido de uma atividade.',
    category: 'Tempo',
    icon: Timer,
    route: '/cronometro',
  },
] as const
