# Temporizador

**Fase 2 · Proposta**

## Objetivo

Definir uma duração e acompanhar quanto tempo falta, inclusive ao trocar de aba, sair da página da ferramenta ou recarregar.

## Interface e comportamento

- Rota `/temporizador` e card na categoria **Tempo** do catálogo quando a ferramenta estiver disponível.
- Campos de horas, minutos e segundos. A primeira duração é de 5 minutos. Aceitar de `00:00:01` a `99:59:59`, com minutos e segundos entre 0 e 59. Informar valores inválidos junto aos campos e deixar **Iniciar** desabilitado até a correção.
- Visor `HH:MM:SS` com algarismos tabulares. Arredondar os segundos restantes para cima para exibir zero somente ao vencer o prazo.
- Exibir o estado em texto e anunciar a conclusão de forma acessível. O visor permanece legível por leitor de tela, com anúncio apenas nas mudanças relevantes de estado.

| Estado      | Ações e resultado                                                                             |
| ----------- | --------------------------------------------------------------------------------------------- |
| Pronto      | Editar a duração e iniciar a contagem.                                                        |
| Em execução | Pausar congela o restante. Zerar volta ao estado pronto com a duração configurada.            |
| Pausado     | Continuar conta a partir do restante. Zerar volta ao estado pronto com a duração configurada. |
| Concluído   | Exibir `00:00:00` e **Tempo esgotado**. Editar a duração ou iniciar uma nova contagem.        |

A duração fica bloqueada durante a execução e a pausa. Editar a duração após a conclusão volta ao estado pronto. Zerar é imediato. A conclusão é visual e acessível, sem som ou notificação do sistema. Presets, repetição e múltiplos temporizadores simultâneos ficam fora desta versão.

## Contagem e recuperação

- Ao iniciar ou continuar, salvar o timestamp de vencimento em milissegundos. Em execução, o restante é `Math.max(0, venceEmMs - Date.now())`. Na pausa, salvar o restante em milissegundos e limpar o vencimento. Antes de aplicar uma ação, reconhecer qualquer vencimento já ocorrido.
- Atualizações do visor servem apenas para desenhar. Reconciliar o prazo ao montar a página, recuperar foco ou visibilidade e chegar a zero. Liberar os agendamentos e listeners ao desmontar. Ajustes do relógio do dispositivo podem afetar a contagem.
- Salvar em `lcvn-tools:timer:v1` a última duração configurada válida e o estado da sessão, com prazo ou restante conforme o estado. Gravar nas mudanças, incluindo conclusão ou alteração válida da duração, em vez de gravar a cada atualização visual.
- Ao restaurar uma sessão ativa cujo prazo venceu, exibir a conclusão de imediato. Preservar o restante de uma sessão pausada. Descartar dados incompatíveis ou inválidos e restaurar o estado inicial. Se o armazenamento falhar, manter a sessão em memória enquanto a aplicação estiver aberta e avisar que a recuperação pode falhar.
- Uma sessão por origem, sem sincronização de ações entre abas. A lógica temporal deve ser testável sem DOM.

## Critérios de aceite

- A duração mínima termina em um segundo. A máxima é aceita. Zero, campos vazios e valores fora dos limites impedem o início.
- Pausar após 3 segundos em uma contagem de 10 e continuar após qualquer intervalo deixa 7 segundos.
- Voltar à página antes do prazo mostra o restante correto. Voltar ou recarregar após o prazo mostra zero e a conclusão. Uma sessão pausada conserva o mesmo restante após recarga.
- A falha de armazenamento mantém os controles funcionando e apresenta o aviso. A conclusão ocorre uma vez por execução.
- O fluxo funciona com teclado e a 320 px sem rolagem horizontal. Cobrir as regras temporais com Vitest e os fluxos principais com Playwright.
