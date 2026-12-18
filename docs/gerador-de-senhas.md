# Gerador de senhas

**Fase 2 · Proposta**

## Objetivo

Gerar no navegador uma senha aleatória que o usuário possa copiar e usar em outro serviço.

## Interface e comportamento

- Rota `/gerador-de-senhas` e card na categoria **Segurança** do catálogo quando a ferramenta estiver disponível.
- Comprimento inteiro de 8 a 128 caracteres, com padrão de 20. Os quatro grupos de caracteres começam selecionados.

| Grupo      | Caracteres     |
| ---------- | -------------- |
| Maiúsculas | `A–Z`          |
| Minúsculas | `a–z`          |
| Números    | `0–9`          |
| Símbolos   | `!@#$%&*+-=?_` |

- Exigir ao menos um grupo selecionado. Cada senha contém apenas caracteres dos grupos escolhidos e ao menos um de cada grupo habilitado. Informar valores inválidos no formulário e deixar **Gerar senha** desabilitado até a correção.
- **Gerar senha** cria um novo resultado sob demanda. Exibir apenas o resultado atual em um campo de leitura e seleção. Alterar as opções invalida o resultado e desabilita a cópia até gerar novamente.
- **Copiar** é uma ação explícita. Usar `navigator.clipboard.writeText()` e confirmar o sucesso sem anunciar a senha. Se a cópia automática estiver indisponível ou for recusada, orientar a seleção e cópia manual. [Clipboard API](https://www.w3.org/TR/clipboard-apis/#dom-clipboard-writetext)
- Frases-senha, geração em lote, histórico, medidor de força, regras por serviço e sincronização ficam fora desta versão.

## Geração e privacidade

- Usar apenas `crypto.getRandomValues()` como fonte de aleatoriedade. Se estiver indisponível ou falhar, informar o erro e limpar o resultado. [Web Crypto API](https://www.w3.org/TR/webcrypto/#Crypto-method-getRandomValues)
- Sortear caracteres uniformemente do conjunto habilitado. Para mapear bytes aleatórios a índices, rejeitar o trecho excedente que não se divide igualmente pelo tamanho do conjunto. Se a senha sorteada não contiver todos os grupos ativos, descartar a senha inteira e sortear outra.
- Manter a senha em memória apenas enquanto a página da ferramenta estiver aberta. Descartar o resultado ao sair da rota ou recarregar. A aplicação não deve gravar a senha em URL, logs ou armazenamento local, nem enviá-la pela rede. A área de transferência do sistema recebe a senha somente quando o usuário solicita a cópia.

## Critérios de aceite

- Validar os limites 8 e 128, valores vazios, valores fracionários e ausência de grupos ativos.
- Gerar com um ou vários grupos, garantindo comprimento, caracteres permitidos e presença de todos os grupos selecionados. Testar de forma determinística o descarte de bytes excedentes e de senhas sem todos os grupos.
- Copiar o resultado somente sob demanda. Simular a recusa da cópia, a indisponibilidade da área de transferência e uma falha do gerador seguro. Conferir que cada caso apresenta a mensagem adequada.
- Sair da rota, recarregar ou alterar as opções limpa o resultado. Mensagens de status não incluem o conteúdo da senha.
- O resultado de 128 caracteres pode ser selecionado e copiado a 320 px sem alargar a página. Cobrir a geração com Vitest e o formulário, a cópia e o descarte com Playwright.
