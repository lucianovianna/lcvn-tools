# LCVN Tools

Coleção de ferramentas gratuitas para o dia a dia. O cronômetro roda no navegador, registra voltas e recupera a sessão ao recarregar a página. A interface acompanha o tema do sistema e permite escolher entre claro e escuro.

A base usa Vue 3, TypeScript, Vite, Vue Router, Bulma e Lucide Vue. Os testes usam Vitest e Playwright. Os requisitos e o escopo de cada fase estão na [especificação](docs/spec.md).

## Desenvolvimento

Use Node.js 26 LTS (26.15.0 ou mais recente da linha 26) com npm.

```sh
npm ci
npm run dev
```

## Verificações locais

| Comando                | Uso                                                    |
| ---------------------- | ------------------------------------------------------ |
| `npm run type-check`   | Verifica os tipos de TypeScript e dos componentes Vue. |
| `npm run lint`         | Executa o ESLint.                                      |
| `npm run format:check` | Confere a formatação.                                  |
| `npm run format`       | Aplica a formatação.                                   |
| `npm run test:unit`    | Executa os testes unitários.                           |
| `npm run test:e2e`     | Gera o build e testa os fluxos principais em Chromium. |
| `npm run build`        | Verifica os tipos e gera o site estático em `dist/`.   |
| `npm run preview`      | Serve localmente um build existente.                   |

Antes da primeira execução dos testes E2E, instale o navegador com `npx playwright install chromium`.
Em Linux, se também precisar instalar as dependências de sistema do navegador, use `npx playwright install --with-deps chromium`.

## Limitações do cronômetro

- O tempo decorrido depende do relógio do dispositivo. Ajustes bruscos no relógio podem afetar a contagem. O visor mostra segundos inteiros, e a contagem usa milissegundos.
- A sessão é salva no armazenamento local do navegador. Se ele estiver indisponível, o cronômetro continua funcionando enquanto a aplicação está aberta, mas a recuperação após recarregar ou fechar a página pode falhar.
- A sessão é compartilhada por origem. Ações simultâneas em várias abas podem sobrescrever o estado salvo.
- A tela cheia depende do suporte e da permissão do navegador.

## Publicação

Publicação prevista no Cloudflare Pages em `tools.lcvnlabs.com.br`.

## Contribuição

Consulte a especificação, mantenha as mudanças no escopo da fase em andamento e rode as verificações locais relevantes antes de enviar alterações.

Licença [MIT](LICENSE).
