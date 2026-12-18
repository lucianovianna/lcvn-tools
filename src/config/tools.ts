import { Hourglass, KeyRound, Timer, TimerReset } from '@lucide/vue'

export const tools = [
  {
    id: 'stopwatch',
    name: 'Cronômetro',
    description:
      'Meça o tempo decorrido de uma atividade. Você pode pausar, continuar, zerar e registrar voltas para comparar a duração de cada trecho com o tempo total. A contagem e as voltas são recuperadas ao recarregar se o armazenamento local estiver disponível.',
    category: 'Tempo',
    icon: Timer,
    route: '/cronometro',
  },
  {
    id: 'timer',
    name: 'Temporizador',
    description:
      'Defina uma contagem regressiva em horas, minutos e segundos, de 1 segundo a 99 horas, 59 minutos e 59 segundos. Pause e continue de onde parou ou volte à duração inicial com Zerar. Ao chegar a zero, o visor exibe “Tempo esgotado”.',
    category: 'Tempo',
    icon: Hourglass,
    route: '/temporizador',
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    description:
      'Organize seu tempo em ciclos de quatro períodos de foco de 25 minutos. Faça uma pausa de 5 minutos após cada um dos três primeiros períodos e de 15 minutos após o quarto. Acompanhe quantos períodos concluiu e escolha quando iniciar a próxima etapa.',
    category: 'Tempo',
    icon: TimerReset,
    route: '/pomodoro',
  },
  {
    id: 'password-generator',
    name: 'Gerador de senhas',
    description:
      'Gere uma senha de 8 a 128 caracteres. Escolha quais grupos incluir, como maiúsculas, minúsculas, números e símbolos, e copie a senha quando quiser usá-la. A geração acontece no seu navegador, e o resultado é descartado ao alterar as opções, sair da ferramenta ou recarregar.',
    category: 'Segurança',
    icon: KeyRound,
    route: '/gerador-de-senhas',
  },
] as const
