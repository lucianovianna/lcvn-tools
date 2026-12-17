# LCVN Tools

- Consulte a [especificação](docs/spec.md) antes de implementar. Ela define os requisitos, a arquitetura e o escopo de cada fase. O [README](README.md) reúne os comandos de desenvolvimento e validação.
- Antes de codificar uma fase, apresente um plano curto com dependências e divergências em relação ao código atual. Avance para a próxima fase somente com aprovação explícita.
- Siga o princípio KISS. Escolha a solução mais simples que atenda aos requisitos, preserve o trabalho existente e implemente em incrementos pequenos. Prefira recursos nativos do navegador e do Bulma. Adicione dependências ou abstrações apenas para uma necessidade concreta.
- Para alterações de código, rode `npm run lint` e `npm run type-check`. Use `npm run test:unit` para a lógica afetada e `npm run test:e2e` para fluxos de interface afetados. Valide o build quando a mudança afetar a compilação, o empacotamento ou a entrega estática, ou ao concluir uma fase de implementação. `npm run test:e2e` já executa o build. Informe as verificações executadas e eventuais pendências.
