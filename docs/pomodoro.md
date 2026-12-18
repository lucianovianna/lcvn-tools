# Pomodoro

**Fase 2 · Proposta**

## Objetivo

Alternar períodos de foco e descanso e acompanhar o progresso de um ciclo sem perder a etapa atual ao trocar de aba ou recarregar.

## Ciclo e interface

- Rota `/pomodoro` e card na categoria **Tempo** do catálogo quando a ferramenta estiver disponível.
- Um ciclo tem quatro etapas de **Foco** de 25 minutos. Após cada uma das três primeiras, oferecer uma **Pausa curta** de 5 minutos. Após a quarta, oferecer uma **Pausa longa** de 15 minutos.
- Exibir a etapa atual, o visor `MM:SS` com algarismos tabulares e o número de etapas de foco concluídas no ciclo, de 0 a 4.
- A primeira etapa fica pronta para começar. Durante a contagem, oferecer **Pausar contagem** e **Reiniciar etapa**. No estado pausado, oferecer **Continuar** e **Reiniciar etapa**. Reiniciar devolve a duração integral da etapa e aguarda novo início, preservando o progresso já conquistado.
- Quando uma etapa termina, exibir o aviso de conclusão e um botão com o nome da próxima etapa. A próxima contagem inicia somente ao acionar esse botão. Após concluir a pausa longa, **Iniciar novo ciclo** volta ao primeiro foco e zera o progresso.
- Contar uma etapa de foco uma única vez, ao terminar seu prazo. Pausas e etapas reiniciadas antes do prazo não incrementam o contador.
- Durações fixas nesta versão. Pular etapas, início automático da próxima etapa, histórico, metas, sons e notificações ficam fora do escopo.

## Contagem e recuperação

- Aplicar as [regras temporais do temporizador](temporizador.md#contagem-e-recuperação), com vencimento absoluto, tempo congelado na pausa, arredondamento do visor, liberação de agendamentos e recuperação ao retornar à página.
- Usar a chave independente `lcvn-tools:pomodoro:v1` para a etapa, o estado da contagem, o prazo ou o restante e o número de focos concluídos. Gravar a conclusão e a atualização do progresso juntas.
- Se a sessão for restaurada após o prazo, concluir apenas a etapa que estava em execução e aguardar a próxima ação. Uma etapa pausada continua pausada. Se o armazenamento falhar, manter a sessão em memória enquanto a aplicação estiver aberta e avisar que a recuperação pode falhar.
- Compartilhar apenas a lógica de contagem que for de fato comum ao temporizador. A sequência de etapas faz parte do domínio do Pomodoro.

## Critérios de aceite

- A sequência começa em foco. Os três primeiros focos oferecem pausa curta, e o quarto oferece pausa longa. A conclusão da pausa longa permite iniciar um novo ciclo com progresso zero.
- Pausar e continuar preserva o restante. Reiniciar uma etapa ativa ou pausada devolve sua duração integral e conserva o progresso anterior.
- Sair durante um foco e retornar depois do prazo mostra aquele foco concluído uma vez, mesmo após várias recargas. Nenhuma pausa começa sozinha.
- A troca de etapa e a conclusão têm rótulos e avisos acessíveis, sem anunciar cada segundo. O fluxo funciona com teclado e a 320 px sem rolagem horizontal.
- Cobrir a sequência e a recuperação com Vitest e os fluxos principais com Playwright.
