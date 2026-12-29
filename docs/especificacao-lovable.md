# Especificação do chat (prompt para o Lovable, formato OpenSpec)

Este é o texto da especificação do app, no formato de prompt para colar no
Lovable (primeiro no modo chat, para tirar as dúvidas, depois publicar) ou
em outra IA geradora de apps. O app deste repositório foi construído
seguindo esta especificação, como Etapa 1 com dados locais.

## Prompt

```text
Crie um web app em formato de chat, em português, chamado "ViajaBem Chat
Financeiro", de Luiz Otávio de Souza Azevedo.

Cenário: o cliente já está no chat de uma agência de viagens decidindo a
próxima viagem. O banco vai até ele ali: um assistente responde sobre
contas, saldos e transações de um banco de teste, para ele decidir com o
bolso na conversa.

Requisitos:
1. Tela com cabeçalho, aviso visível de que os dados são fictícios de
   sandbox, painel lateral com as contas e a área de conversa.
2. Três contas fictícias no formato da Plaid: conta corrente, poupança e
   cartão de crédito, com saldos em dólar. No cartão, o saldo atual é o
   valor devido (dívida), com limite e disponível separados.
3. Transações fictícias de dois meses, na convenção da Plaid: valor
   positivo é saída, valor negativo é entrada. A interface traduz para
   "saída de" e "entrada de", sem expor o sinal cru ao cliente.
4. O assistente responde em português a: saldo, contas, transações
   recentes, gasto por categoria, gasto por período, gasto por conta,
   três padrões de gasto, dívida do cartão e se uma viagem de um valor
   informado cabe no saldo líquido.
5. Valores também em reais, com taxa de conversão ilustrativa e fixa
   declarada na tela e nas respostas. Nada de cotação ao vivo disfarçada.
6. Cada resposta mostra a ferramenta MCP equivalente que seria chamada
   (documentação da Pluggy ou dados da Plaid), para o caminho da resposta
   ficar visível.
7. Pergunta fora do escopo é recusada com orientação do que o assistente
   sabe responder. Nenhuma chave, token ou senha no app.
8. Visual profissional, sem emojis, responsivo para celular.
```

## O que foi ajustado depois da especificação

- **Cenário trocado de propósito:** em vez do app do banco, o cliente está
  no chat da agência de viagens, que é onde a decisão financeira acontece.
  Isso criou a pergunta "consigo pagar uma viagem de R$ 8.000?", que usa
  saldo líquido (ativos menos dívida do cartão), e não só o saldo bruto.
- **Etapa 1 assumida:** sem as chaves de sandbox da Plaid no ambiente de
  construção, os dados ficaram locais e fictícios, mas no formato exato da
  Plaid (contas, `balances`, transações com sinal e categoria), para a
  troca pelas chamadas MCP reais ser direta na Etapa 2.
- **Pagamento de fatura fora do gasto:** a soma de gastos exclui o
  pagamento da fatura, para a mesma compra não ser contada duas vezes
  (uma no cartão, outra na corrente).
- **Evidência gerada, não encenada:** as tabelas e a transcrição em
  `evidencias/` são geradas pelo mesmo motor do app
  (`npm run evidencias`), então os números batem com a tela e com os
  testes.
- **Publicação:** o app é estático (HTML, CSS e JavaScript sem build),
  então publica em qualquer hospedagem de arquivos, incluindo GitHub
  Pages a partir deste repositório, sem depender de exportação do
  Lovable. A especificação acima continua válida para recriar no Lovable
  e exportar o código para cá, se o autor quiser.
