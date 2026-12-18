# LCVN Tools — Especificação de produto e técnica (SDD)

**Versão:** 1.0  
**Data:** 17/12/2026  
**Status:** Pronta para revisão e início da implementação do MVP  
**Projeto:** `lucianovianna/lcvn-tools` (nome planejado)  
**URL de produção:** `https://tools.lcvnlabs.com.br` (planejada)

## 1. Contexto e objetivo

O LCVN Tools é uma coleção de ferramentas web para produtividade, desenvolvimento e uso cotidiano, criada inicialmente para substituir sites de terceiros utilizados pelo próprio autor.

O produto deve ser útil, gratuito, rápido, simples e agradável de usar. A arquitetura deve permitir adicionar ferramentas de forma incremental, sem transformar o projeto em um SaaS ou aumentar desnecessariamente a manutenção.

O primeiro problema a resolver é a falta de um cronômetro online confiável, especialmente quando a aba fica em segundo plano ou a página é recarregada.

**Critério de sucesso:** o autor consegue substituir seu cronômetro online atual pelo LCVN Tools e utilizá-lo no dia a dia sem perda indevida da contagem.

## 2. Princípios e limites

- Client-side por padrão: sem backend, banco de dados, conta ou autenticação.
- Gratuito, sem anúncios, monetização, analytics ou rastreadores no MVP.
- Processamento local e privacidade por padrão; evitar dependências de serviços externos em tempo de execução.
- Interface minimalista, responsiva, acessível, em português do Brasil.
- Código aberto, licença MIT.
- Preferir recursos nativos do navegador e do Bulma antes de adicionar dependências.
- A arquitetura deve crescer por necessidade real, não por antecipação.

### 2.1 Escopo do MVP

- Página inicial com catálogo e acesso ao cronômetro.
- Layout e identidade visual compartilhados.
- Temas claro e escuro.
- Cronômetro funcional, com voltas, atalhos e persistência local.
- Testes da lógica temporal e dos fluxos críticos.
- Publicação e documentação do projeto.

### 2.2 Fora do escopo do MVP

- Gerador de senhas, temporizador, Pomodoro ou outras ferramentas.
- PWA, service worker, instalação e funcionamento offline garantido.
- Favoritos, busca no catálogo, histórico de sessões, exportação de voltas e sincronização entre dispositivos.
- Arbitragem de ações simultâneas em múltiplas abas.
- Internacionalização, SEO avançado, notificações e alarmes.
- Backend, API própria, banco de dados, autenticação, Docker e infraestrutura dedicada.

Não criar páginas fictícias ou botões sem função para ferramentas futuras.

## 3. Stack e decisões de arquitetura

| Camada | Tecnologia |
|---|---|
| Framework | Vue 3, Composition API, `<script setup>` |
| Linguagem | TypeScript em modo estrito |
| Build | Vite |
| Roteamento | Vue Router |
| CSS | Bulma |
| Ícones | Lucide Vue (`lucide-vue-next`) |
| Persistência | LocalStorage |
| Testes unitários | Vitest |
| Testes E2E | Playwright |
| Qualidade | Type checking, ESLint e formatação consistente |
| Gerenciador de pacotes | npm, com lockfile versionado |
| Hospedagem | Cloudflare Pages (deploy estático) |

### 3.1 Diretrizes técnicas

- Selecionar versões estáveis e compatíveis na inicialização; documentar a versão LTS do Node.js exigida e versionar o lockfile.
- Usar classes e componentes CSS nativos do Bulma (botões, cards, formulários, tabelas, layout). Personalizar com variáveis CSS; escrever CSS próprio para detalhes específicos, como o visor do cronômetro.
- Não adicionar Tailwind, Vuetify, Pinia, bibliotecas de datas ou de timer. Usar Vue para comportamentos interativos.
- Separar o domínio do cronômetro da renderização. A lógica temporal deve ser testável sem DOM.
- Preferir componentes compartilhados quando houver necessidade comprovada de reutilização.
- Carregar páginas de ferramentas sob demanda via lazy loading no roteador.
- Não introduzir camadas genéricas, interfaces ou abstrações sem uso concreto.

### 3.2 Estrutura inicial sugerida

```text
lcvn-tools/
├── public/
├── src/
│   ├── App.vue
│   ├── main.ts
│   ├── components/
│   │   ├── AppHeader.vue
│   │   └── AppFooter.vue
│   ├── layouts/
│   │   └── DefaultLayout.vue
│   ├── pages/
│   │   ├── HomePage.vue
│   │   └── NotFoundPage.vue
│   ├── config/
│   │   └── tools.ts
│   ├── router/
│   │   └── index.ts
│   ├── styles/
│   │   └── main.css
│   ├── composables/
│   │   └── useTheme.ts
│   └── tools/
│       └── stopwatch/
│           ├── StopwatchPage.vue
│           ├── useStopwatch.ts
│           ├── stopwatch.ts
│           ├── stopwatch.test.ts
│           └── stopwatch-storage.ts
├── tests/
│   └── e2e/
├── docs/
│   └── spec.md
├── README.md
├── LICENSE
├── package.json
└── package-lock.json
```

A organização é uma referência, não uma obrigação de criar arquivos vazios. Ajustes internos são permitidos se mantiverem a separação de responsabilidades e o escopo.

### 3.3 Rotas

| Rota | Responsabilidade |
|---|---|
| `/` | Catálogo de ferramentas disponíveis |
| `/cronometro` | Cronômetro |
| Demais caminhos | Página 404 com link para o início |

O catálogo centralizado deve conter identificador, nome, descrição, categoria, ícone e rota de cada ferramenta publicada. No MVP haverá somente o cronômetro.

## 4. UX e identidade visual

### 4.1 Layout compartilhado

- Cabeçalho com a marca LCVN Tools (link para início) e controle de tema.
- Área principal com largura confortável para leitura e uso no desktop. Fora da home, oferecer uma seta no canto superior esquerdo com o rótulo acessível **Voltar ao início**.
- Rodapé discreto com referência a LCVN Labs e ao repositório quando publicado.
- Usar ícones Lucide com nomes acessíveis; evitar ícones como único indicador quando seu significado não for claro.
- Usar uma paleta neutra com uma cor de destaque própria; manter proporções, cores e espaçamentos consistentes.

### 4.2 Página inicial

- Apresentação curta do produto.
- Catálogo centralizado, com cards compactos que exibem o ícone e o nome de cada ferramenta e dão acesso direto à sua página. O botão de ajuda abre um diálogo com a descrição da ferramenta.
- Sem busca, seções vazias, anúncios ou promessas de ferramentas que ainda não existem.

### 4.3 Página de cronômetro

- Visor central, grande e com algarismos de largura fixa (tabular).
- Ação principal contextual: **Iniciar**, **Pausar** ou **Continuar**.
- Ações secundárias: **Volta** e **Zerar**.
- Atalho/controle de tela cheia quando suportado.
- Tabela de voltas abaixo do cronômetro, sem ocupar espaço excessivo quando vazia.
- Controles utilizáveis em telas estreitas sem rolagem horizontal. Não usar apenas cor para indicar estado.
- Tema claro/escuro consistente, respeitando contraste, foco visível e navegação por teclado.

## 5. Requisitos funcionais

| ID | Requisito | Comportamento esperado |
|---|---|---|
| RF-01 | Iniciar | Partir de zero no estado inicial e começar a contagem. |
| RF-02 | Pausar | Congelar o tempo decorrido e preservar as voltas. |
| RF-03 | Continuar | Prosseguir do tempo acumulado sem incluir o intervalo pausado. |
| RF-04 | Zerar | Parar a sessão, limpar as voltas e retornar ao estado inicial, mesmo durante a contagem. |
| RF-05 | Visor | Exibir horas, minutos, segundos e centésimos no formato `HH:MM:SS.cc`. Não reiniciar após 24 horas. |
| RF-06 | Voltas | Registrar apenas durante a execução. Capturar tempo acumulado e duração desde a última volta (ou desde o início). Numerar sequencialmente. Exibir as mais recentes primeiro. |
| RF-07 | Aba em segundo plano | Ao retornar à aba, o valor deve refletir todo o tempo transcorrido durante a execução, independentemente da frequência das atualizações visuais. |
| RF-08 | Persistência | Restaurar estado, tempo acumulado, início do segmento ativo e voltas após recarga ou reabertura no mesmo navegador/origem, desde que o armazenamento permaneça disponível. |
| RF-09 | Tela cheia | Entrar/sair do modo de tela cheia pela API do navegador quando suportada. Se indisponível, não apresentar uma ação enganosa. |
| RF-10 | Atalhos | Na rota do cronômetro: Espaço (alternar início/pausa/continuação), L (volta), R (zerar). Não interceptar digitação, campos editáveis ou controles interativos em foco; ignorar repetição automática e atalhos modificados. |
| RF-11 | Tema | Alternar entre claro e escuro no layout compartilhado. Usar preferência do sistema enquanto não houver escolha explícita e persistir a escolha localmente. |
| RF-12 | Navegação | Sair da página do cronômetro não interrompe a sessão ativa; ao voltar, reconstruir seu estado. |

### 5.1 Estados e ações

| Estado | Ação principal | Volta | Zerar |
|---|---|---|---|
| Inicial (`idle`) | Iniciar | Desabilitada | Desabilitada |
| Executando (`running`) | Pausar | Habilitada | Habilitada |
| Pausado (`paused`) | Continuar | Desabilitada | Habilitada |

Zerar é imediato no MVP, sem confirmação. Não existe histórico após zerar.

## 6. Modelo temporal e persistência

### 6.1 Regra principal de precisão

O cronômetro deve ser derivado de timestamps. **Nunca utilizar a quantidade de ticks de `setInterval`, `setTimeout` ou `requestAnimationFrame` como fonte do tempo medido.**

Para o MVP, usar timestamps de época em milissegundos (`Date.now()`) como fonte do tempo decorrido, incluindo períodos em que a aba esteve suspensa ou o dispositivo dormiu, desde que o relógio do sistema esteja correto.

Modelo sugerido (nomes podem variar):

```ts
type StopwatchStatus = 'idle' | 'running' | 'paused'

interface Lap {
  number: number
  splitMs: number
  totalMs: number
}

interface StopwatchState {
  version: 1
  status: StopwatchStatus
  accumulatedMs: number
  startedAtMs: number | null
  laps: Lap[]
}
```

`accumulatedMs` representa somente a soma dos segmentos já encerrados. Quando executando:

```ts
elapsedMs =
  accumulatedMs + Math.max(0, nowMs - startedAtMs)
```

No estado inicial ou pausado, `elapsedMs = accumulatedMs`. No estado de execução, `startedAtMs` deve ser obrigatoriamente um timestamp válido.

Regras de transição:

1. Iniciar: estado executando, acumulado zero, início igual ao timestamp atual.
2. Pausar: somar o segmento corrente ao acumulado e limpar o timestamp de início.
3. Continuar: preservar o acumulado, definir novo timestamp de início.
4. Zerar: restaurar o estado inicial, acumulado zero, início nulo e lista vazia.
5. Volta: capturar um único timestamp; total igual ao tempo decorrido naquele instante, split igual ao total menos o total da volta anterior; na primeira volta, o split é igual ao próprio total.

Deduzir centésimos por truncamento, não por arredondamento. Horas têm no mínimo dois dígitos e podem crescer além de 24 e 99.

### 6.2 Atualização do visor

- Usar `requestAnimationFrame` (ou atualização visual equivalente) apenas para atualizar a exibição durante a execução.
- Não realizar processamento contínuo quando o estado estiver pausado ou inicial.
- Cancelar o loop ao desmontar a página; isso não interrompe o tempo lógico da sessão.
- Recalcular imediatamente ao voltar à aba, recuperar foco ou montar a página.
- `performance.now()` pode servir para instrumentação e agendamento, mas não deve substituir o timestamp persistido ou criar duas fontes de verdade.
- Alterações manuais do relógio do sistema ou ajustes bruscos estão fora da garantia de precisão do MVP. Evitar resultados negativos e não gerar valores inválidos.

### 6.3 Persistência

- Chave do cronômetro: `lcvn-tools:stopwatch:v1`.
- Chave do tema: `lcvn-tools:theme:v1`.
- Persistir o estado completo em JSON a cada transição e registro de volta, não a cada quadro de renderização.
- Restaurar o estado antes da primeira exibição útil. Não depender de eventos disparados ao fechar a aba.
- Validar a versão, o status, os timestamps, os valores finitos/não negativos e a estrutura das voltas. Estado incompatível ou corrompido deve ser descartado sem quebrar a aplicação.
- Se LocalStorage estiver indisponível, bloqueado ou atingir seu limite, o cronômetro deve continuar funcional em memória durante a sessão e informar discretamente que a recuperação posterior não está garantida; não prometer persistência.
- O MVP presume uma sessão ativa por origem. Ações concorrentes em múltiplas abas não serão sincronizadas/arbitradas; evitar gravações contínuas que sobrescrevam o estado por mera renderização.
- Não persistir histórico de sessões nem enviar dados para serviços externos.

## 7. Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 | A precisão de cálculo decorre dos timestamps; atrasos do loop de desenho não devem acumular erro temporal. A resolução visual de centésimos não garante precisão física de 10 ms. |
| RNF-02 | A interface deve ser utilizável em desktop e celular, incluindo largura de 320 px sem overflow horizontal. |
| RNF-03 | Usar elementos HTML semânticos, foco visível, contraste suficiente e rótulos acessíveis. Não anunciar cada centésimo a leitores de tela. |
| RNF-04 | Operar sem API própria, sem requisições para contabilizar tempo e sem fontes/CDNs externas obrigatórias em runtime. |
| RNF-05 | Não deixar listeners, timers ou loops de renderização ativos após a desmontagem da página. |
| RNF-06 | Compatibilidade alvo: versões estáveis atuais de Chrome/Chromium, Firefox e Safari; recursos opcionais devem degradar com segurança. |
| RNF-07 | O build estático deve passar sem erros de TypeScript e o aplicativo não pode apresentar erros de console nos fluxos críticos. |

## 8. Critérios de aceitação e estratégia de testes

### 8.1 Testes unitários (Vitest)

Criar testes determinísticos com relógio injetável ou timestamps definidos explicitamente. Não depender de esperas reais para testar o domínio.

| ID | Cenário | Resultado esperado |
|---|---|---|
| CA-01 | Iniciar em t=0 e consultar em t=2500 ms | Tempo de 2500 ms, exibido como `00:00:02.50`. |
| CA-02 | Iniciar, executar 5 s, pausar 20 s, continuar e executar mais 3 s | Tempo final de 8 s. |
| CA-03 | Consultar após 60 s sem realizar atualizações intermediárias | Tempo de 60 s, não zero ou um único tick. |
| CA-04 | Registrar volta em 4 s e outra em 11 s | Totais 4 s e 11 s; splits 4 s e 7 s. |
| CA-05 | Zerar durante execução ou pausa | Estado inicial, tempo zero e nenhuma volta. |
| CA-06 | Restaurar sessão ativa, após 30 s sem página aberta | Exibir o tempo acumulado somado a todo o segmento ativo transcorrido. |
| CA-07 | Restaurar sessão pausada após 30 s | Exibir o mesmo tempo registrado na pausa. |
| CA-08 | Formatar tempo superior a 24 h e a 99 h | Não truncar nem reiniciar a contagem. |
| CA-09 | Carregar JSON malformado, versão desconhecida ou valores inválidos | Não quebrar; iniciar com estado válido. |
| CA-10 | Simular relógio anterior ao início do segmento | Não gerar duração negativa ou formato inválido. |
| CA-11 | Simular falha de leitura/escrita do armazenamento | Não quebrar a lógica temporal; sinalizar ausência de persistência. |

### 8.2 Testes E2E (Playwright)

- Navegar da home ao cronômetro e voltar.
- Iniciar, pausar, continuar, registrar voltas e zerar.
- Recarregar durante a execução e verificar a recuperação do estado.
- Recarregar com a sessão pausada e verificar que o valor não muda.
- Sair da rota e voltar; verificar que a contagem ativa prosseguiu.
- Alternar tema, recarregar e verificar a preferência.
- Validar atalhos, estados dos botões e layout em viewport mobile.
- Acessar diretamente `/cronometro` e uma rota inexistente.
- Testar no mínimo o fluxo principal em Chromium; testar Firefox e WebKit quando disponíveis.

Para a UI, usar comparação com o valor de referência ou tolerância apropriada ao teste; não exigir que um instante específico coincida exatamente com o quadro renderizado.

### 8.3 Validação manual

Antes da publicação, usar o cronômetro por um período real (por exemplo, cinco minutos), alternando abas e recarregando. Comparar a contagem aproximada com uma referência independente e verificar que não há atraso acumulado observável.

Exercitar também a suspensão/retomada do dispositivo, tela cheia quando oferecida, teclado, zoom e layout no celular. Registrar quais navegadores e dispositivos foram efetivamente testados; não alegar compatibilidade que não foi verificada.

## 9. Plano de implementação

### Fase 0 — Fundação

- [ ] Inicializar repositório Vue + TypeScript + Vite.
- [ ] Configurar Bulma, Lucide, router, lint, type checking e testes.
- [ ] Criar layout compartilhado, tema, catálogo inicial e página 404.
- [ ] Estruturar a home e a rota do cronômetro.
- [ ] Validar build inicial e documentar os comandos de desenvolvimento.

**Saída:** aplicação navegável, com base visual e técnica pronta.

### Fase 1 — Cronômetro (MVP)

- [ ] Implementar o domínio temporal e os testes unitários.
- [ ] Implementar restauração e gravação do estado.
- [ ] Conectar o domínio à interface, incluindo ações e voltas.
- [ ] Implementar atalhos, tela cheia e tratamento de falhas de armazenamento.
- [ ] Testar fluxos, responsividade e acessibilidade.
- [ ] Revisar código, eliminar dependências desnecessárias e documentar limitações.

**Saída:** ferramenta utilizável localmente, atendendo aos critérios de aceitação.

### Fase 1.1 — Publicação

- [ ] Garantir licença MIT, README e lockfile no repositório.
- [ ] Executar build e verificações em ambiente limpo.
- [ ] Configurar Cloudflare Pages a partir do repositório.
- [ ] Usar `npm run build` como comando de build e `dist/` como saída prevista; verificar a configuração e o fallback de SPA no ambiente real.
- [ ] Configurar o subdomínio `tools.lcvnlabs.com.br` e HTTPS.
- [ ] Validar acesso ao endereço final, navegação direta, recarregamento da rota e persistência no domínio publicado.

Não comprar serviços, alterar DNS ou publicar sem autorização e acesso efetivo às contas. Se o deploy depender do autor, entregar instruções verificáveis e marcar essa etapa como pendente.

### Fase 2 — Expansão (não implementar junto ao MVP)

Adicionar ferramentas conforme necessidade:

1. [Gerador de senhas](gerador-de-senhas.md) (primeira ferramenta pós-MVP).
2. [Temporizador](temporizador.md).
3. JSON Formatter.
4. Timestamp Converter.
5. UUID Generator.
6. [Pomodoro](pomodoro.md).

Cada ferramenta será objeto de uma spec curta própria. Para o gerador de senhas, exigir geração criptograficamente segura no navegador, sem envio, persistência ou registro das senhas; definir os detalhes na respectiva spec.

PWA, favoritos, internacionalização e outras melhorias somente após uso real justificar a implementação.

## 10. Definition of Done do MVP

- [ ] RF-01 a RF-12 atendidos, respeitando a disponibilidade das APIs opcionais.
- [ ] Critérios de aceitação aplicáveis verificados e testes automatizados passam.
- [ ] Type checking, lint e build passam.
- [ ] Interface revisada em desktop e mobile.
- [ ] Nenhum botão fictício, stub de ferramenta futura ou erro de console nos fluxos principais.
- [ ] README descreve objetivo, stack, como rodar, scripts de validação e como contribuir.
- [ ] Limitações conhecidas documentadas, em especial relógio do sistema, armazenamento local e ações concorrentes em múltiplas abas.
- [ ] Cronômetro publicado e testado no domínio planejado (ou implementação pronta com publicação explicitamente pendente).

A entrega de código local não equivale à publicação. O MVP de produto só é concluído após validação no ambiente publicado.

## 11. Instruções ao agente de implementação (Codex)

1. Leia esta spec integralmente e inspecione o estado do repositório antes de fazer alterações.
2. Se o projeto já existir, preserve o trabalho existente e adapte a implementação à base atual. Não reinicialize ou sobrescreva o repositório sem necessidade.
3. Antes de codificar, apresente um plano curto da fase em andamento, dependências e eventuais divergências da base. Comece pela Fase 0; avance para a Fase 1 somente depois de validar a fundação.
4. Implemente em incrementos pequenos, mantendo o projeto executável. Execute verificações relevantes ao finalizar cada incremento.
5. Priorize comportamento correto, legibilidade e experiência de uso. Não acrescente funcionalidades fora do escopo.
6. Não invente integrações nem declare testes ou deploys concluídos sem executá-los.
7. Quando houver ambiguidade que afete escopo ou dados, consulte o autor; decisões internas simples podem ser tomadas e documentadas.
8. Ao finalizar cada fase, informe o que foi feito, arquivos relevantes, comandos e resultados de testes, limitações e próximos passos.
9. Mantenha esta spec como referência de requisitos. Proponha alterações de escopo ao autor antes de modificá-las.

---

**Decisão de produto:** começar pequeno. Uma ferramenta confiável em produção é mais valiosa do que um catálogo grande de ferramentas incompletas.
