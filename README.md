# Chat Financeiro com MCP: o banco onde o cliente já está

Web app em formato de chat que responde em português sobre contas, saldos
e transações de um banco de teste, com os dados chegando pelo caminho do
MCP: a Pluggy explica a integração brasileira pela documentação e a Plaid
fornece os dados fictícios de sandbox.

**App publicado:** https://0tavinn.github.io/chat-financeiro-mcp/

**Aviso:** todos os dados são fictícios. Nenhuma conta real é acessada,
nenhuma chave fica neste repositório e o app avisa isso na tela.

## Onde o cliente já está

O cliente está no chat da **ViajaBem**, uma agência de viagens fictícia,
decidindo a próxima viagem. É ali, na hora da decisão financeira, que o
banco aparece: em vez de sair do chat para abrir o app do banco, ele
pergunta no mesmo lugar "qual é o meu saldo?" ou "consigo pagar uma
viagem de R$ 8.000?" e recebe a resposta em linguagem simples.

O assistente responde sobre:

- saldo de cada conta e saldo líquido (ativos menos a dívida do cartão);
- quais contas existem, com tipo, final e saldo;
- transações recentes, traduzindo o sinal da Plaid para "saída" e
  "entrada";
- quanto gastou por categoria, por período (novembro ou dezembro de
  2026) e por conta;
- três padrões de gasto calculados das transações;
- quanto deve no cartão, e por que esse saldo é dívida;
- se uma viagem de um valor informado cabe no saldo líquido;
- o que é um Item na Pluggy, com a fonte da documentação.

Cada resposta mostra a ferramenta MCP equivalente que seria chamada, para
o caminho da pergunta até a resposta ficar visível. Pergunta fora do
escopo é recusada com orientação.

## De onde vem cada dado

| Dado | Origem neste projeto | Origem na integração real |
|---|---|---|
| Explicação de Item, Connector e Product | Documentação pública da Pluggy, citada em `docs/mcp-pluggy-plaid.md` | Servidor MCP da Pluggy (`https://mcp.pluggy.ai/mcp`, Streamable HTTP, sem chave) |
| Contas, saldos e transações | Dados locais fictícios em `assets/data.js`, no formato de um Item de sandbox da Plaid | Servidor `mcp-server-plaid` (STDIO), com Client ID e secret de sandbox |
| Conversão para reais | Taxa ilustrativa e fixa de R$ 5,40 por dólar, declarada na tela e nas respostas | Cotação de uma fonte declarada, buscada no backend |

Esta é a **Etapa 1** do desafio: chat com dados locais bem explicados, em
vez de uma integração pela metade. A Etapa 2 é um backend com as chaves
só no servidor, trocando `assets/data.js` pelas chamadas reais ao
`mcp-server-plaid`, sem mudar a conversa.

Regras de leitura aplicadas em todo o projeto:

- Na Plaid, **valor positivo é saída** e valor negativo é entrada.
- **Saldo de cartão positivo é dívida**, não dinheiro disponível.
- Pagamento de fatura fica fora da soma de gastos, para a mesma compra
  não ser contada duas vezes.

## Como configurar os servidores MCP

Resumo; o passo a passo completo, com erros comuns, está em
`docs/mcp-pluggy-plaid.md` e o exemplo de configuração em
`config/mcp.exemplo.json`.

**Pluggy (documentação, sem chave):** adicione nas configurações de MCP
da sua IA um servidor Streamable HTTP com a URL
`https://mcp.pluggy.ai/mcp`. Confira com `/mcp` e peça que a IA explique
o que é um Item, com as fontes.

**Plaid (sandbox, com chaves):** copie o Client ID e o secret de Sandbox
em Developers > Keys, instale o `uv` e adicione um servidor STDIO com o
comando `uvx`, argumento `mcp-server-plaid` e as variáveis de ambiente
`PLAID_CLIENT_ID`, `PLAID_SECRET` e `PLAID_ENV=sandbox`. As chaves moram
no ambiente da sua máquina (veja `.env.example`), nunca no repositório.

## Especificação do chat e ajustes

A especificação completa, no formato de prompt para o Lovable (OpenSpec),
está em `docs/especificacao-lovable.md`, junto com o que foi ajustado
depois: cenário na agência de viagens em vez do app do banco, Etapa 1 com
dados locais no formato da Plaid, pagamento de fatura fora do gasto,
evidências geradas pelo motor do app e publicação como app estático.

## Melhoria escolhida

Duas das ideias de evolução entraram juntas:

1. **Perguntas novas:** gasto por categoria, por período e por conta,
   além da pergunta do cenário, se a viagem cabe no saldo líquido.
2. **Valores também em reais:** toda resposta com valor mostra a
   conversão com a taxa ilustrativa fixa de R$ 5,40 por dólar, declarada
   na tela e na própria resposta. Não é cotação ao vivo.

## Evidências

Geradas pelo mesmo motor do app, com `npm run evidencias`, para os
números baterem com a tela:

- `evidencias/tabelas.md`: contas, saldos, as 33 transações, gasto por
  categoria e os três padrões de gasto.
- `evidencias/conversa.md`: transcrição de seis perguntas e respostas,
  com a ferramenta MCP de cada uma.
- `evidencias/conversa.svg`: imagem da conversa.

![Conversa no app](evidencias/conversa.svg)

## Como rodar

Sem build e sem dependências:

```bash
npm start        # serve em http://localhost:8000
npm test         # 10 testes do motor de respostas
npm run evidencias
```

Também dá para abrir o `index.html` direto no navegador.

## Estrutura

- `index.html`: página do chat, com o aviso de dados fictícios.
- `assets/styles.css`: visual profissional e responsivo, sem emojis.
- `assets/data.js`: Item de teste fictício no formato da Plaid (3 contas,
  33 transações de novembro e dezembro de 2026).
- `assets/engine.js`: motor que interpreta a pergunta, escolhe a
  ferramenta MCP equivalente e calcula a resposta.
- `assets/app.js`: liga o motor à tela do chat.
- `config/mcp.exemplo.json`: configuração MCP da Pluggy e da Plaid, só
  com placeholders.
- `docs/mcp-pluggy-plaid.md`: configuração dos servidores, o que é um
  Item, o caminho de uma pergunta e erros comuns.
- `docs/especificacao-lovable.md`: especificação do chat e ajustes.
- `evidencias/tabelas.md`, `evidencias/conversa.md` e
  `evidencias/conversa.svg`: evidências geradas dos dados.
- `scripts/gerar-evidencias.js`: gera as evidências a partir do motor.
- `tests/engine.test.js`: testes de saldo, sinal da Plaid, gasto por
  categoria e período, conversão, padrões, cartão como dívida, viagem e
  recusa fora do escopo.
- `.env.example`: nomes das variáveis da Plaid, sem valores.
- `package.json`: scripts de rodar, testar e gerar evidências.

## Limites honestos

- Os dados são fictícios e locais (Etapa 1). A conexão ao servidor MCP da
  Pluggy a partir do ambiente de construção deu timeout; a explicação de
  Item veio da documentação pública, com fontes citadas, e a configuração
  ficou pronta para a máquina do autor.
- A Plaid é só um laboratório de sandbox. Ela não representa o Open
  Finance brasileiro, que em produção exige consentimento e segurança
  regulados.
- A conversão para reais usa taxa fixa ilustrativa, declarada, e a
  resposta sobre a viagem é simulação, não recomendação financeira.

Projeto de Luiz Otávio de Souza Azevedo.
