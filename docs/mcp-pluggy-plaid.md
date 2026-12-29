# Servidores MCP: Pluggy (documentação) e Plaid (sandbox)

O MCP (Model Context Protocol) é a tomada padrão entre a IA e as fontes
externas. Neste desafio ele aparece duas vezes, com papéis diferentes:

- **Pluggy** explica a integração brasileira: o servidor MCP dela serve a
  documentação, sem chave, para a IA responder com as fontes.
- **Plaid** fornece os dados fictícios: o servidor MCP roda local (STDIO),
  com as chaves de sandbox, e expõe contas, saldos e transações de um
  banco de teste.

A configuração de exemplo está em `config/mcp.exemplo.json`, só com
placeholders. Nenhuma chave real fica versionada neste repositório.

## 1. Pluggy: servidor Streamable HTTP, sem chave

Nas configurações de MCP da sua IA (Codex, Claude Code ou outra), adicione
um servidor do tipo Streamable HTTP:

- Nome: `pluggy-docs`
- URL: `https://mcp.pluggy.ai/mcp`
- Chave: nenhuma

Exemplo de comando no Claude Code:

```bash
claude mcp add --transport http pluggy-docs https://mcp.pluggy.ai/mcp
```

Confira com `/mcp` na sua IA e peça: "explique o que é um Item na Pluggy,
com as fontes".

### O que é um Item (resposta com fonte)

Na Pluggy, um **Item** é a representação da conexão de um usuário com um
conector de uma instituição financeira, criada depois do consentimento
dele. É o ponto de entrada para os produtos dessa conexão (contas,
transações, investimentos, identidade, empréstimos): você guarda o
`itemId` do seu lado e consulta os dados a partir dele. O vocabulário
completo é: **Connector** (a instituição), **Item** (a conexão do usuário)
e **Product** (o dado normalizado que o Item entrega).

Fontes: documentação da Pluggy em https://mcp.pluggy.ai/en/docs/overview e
https://mcp.pluggy.ai/en/docs/connections/item, e o FAQ em
https://docs.pluggy.ai/pt/docs/get-started/faq.

Nota honesta deste projeto: a tentativa de conectar neste servidor a partir
do ambiente de construção deu timeout, então a explicação acima veio da
documentação pública da Pluggy, e a configuração ficou pronta para rodar
na máquina do autor com `/mcp`.

## 2. Plaid: servidor STDIO com chaves de sandbox

1. Crie a conta de desenvolvedor da Plaid e copie o **Client ID** e o
   **secret de Sandbox** em Developers > Keys.
2. Instale o `uv` (gerenciador que fornece o comando `uvx`).
3. Nas configurações de MCP da sua IA, adicione um servidor do tipo STDIO:
   - Comando: o caminho do `uvx` na sua máquina
   - Argumentos: `mcp-server-plaid`
   - Variáveis de ambiente: `PLAID_CLIENT_ID`, `PLAID_SECRET` e
     `PLAID_ENV=sandbox`, com os valores de sandbox.

```json
{
  "mcpServers": {
    "plaid-sandbox": {
      "type": "stdio",
      "command": "uvx",
      "args": ["mcp-server-plaid"],
      "env": {
        "PLAID_CLIENT_ID": "SEU_CLIENT_ID_DE_SANDBOX",
        "PLAID_SECRET": "SEU_SECRET_DE_SANDBOX",
        "PLAID_ENV": "sandbox"
      }
    }
  }
}
```

As chaves moram nas variáveis de ambiente da sua máquina (ou num `.env`
fora do Git, como mostra o `.env.example`), nunca no código nem em print.

## 3. Consultando o banco fictício

Com os dois servidores conectados, o caminho da prática é:

1. Criar um Item de teste no sandbox da Plaid.
2. Ler as contas e os saldos desse Item.
3. Ler as transações e pedir tabelas com três padrões de gasto.

Duas regras de leitura que evitam os erros mais comuns:

- **Na Plaid, valor positivo é saída.** Compra, tarifa e aluguel vêm
  positivos; depósito, salário, estorno e pagamento de fatura vêm
  negativos. Quem inverte isso transforma gasto em receita.
- **Saldo de cartão positivo é dívida.** Numa conta corrente, saldo
  positivo é dinheiro seu. Num cartão, o saldo atual positivo é o valor
  devido na fatura, ou seja, o que você deve, e o limite disponível é
  outra coisa.

## 4. O caminho de uma pergunta: "qual é o meu saldo?"

1. O cliente pergunta em português no chat.
2. O assistente entende a intenção (saldo) e escolhe a ferramenta MCP
   equivalente de leitura de saldos do servidor da Plaid.
3. A ferramenta devolve as contas do Item de teste com os saldos em dólar.
4. O assistente separa ativos (corrente e poupança) de dívida (cartão),
   calcula o líquido, converte para reais com a taxa declarada e responde
   em linguagem simples, mostrando a ferramenta chamada.

Neste app da Etapa 1, esse caminho roda com dados locais no formato da
Plaid (`assets/data.js`) e o motor em `assets/engine.js` nomeia a
ferramenta equivalente em cada resposta. Na Etapa 2, um backend guarda as
chaves só no servidor e troca os dados locais pelas chamadas reais ao
`mcp-server-plaid`.

## 5. Erros comuns

- **Chave versionada:** secret no código, no README ou em print. Use
  variáveis de ambiente e confira o `.gitignore` antes de subir.
- **Sinal invertido:** somar transações sem separar saída de entrada.
- **Cartão como dinheiro:** tratar o saldo do cartão como disponível.
- **Sandbox como produção:** a Plaid aqui é laboratório, com dados
  fictícios. Ela não representa o Open Finance brasileiro, que em produção
  exige consentimento e segurança regulados, caminho que a Pluggy
  documenta.
- **Caminho do `uvx` errado:** o guia foi feito num Mac; no Windows e no
  Linux o caminho do executável muda. Confira com `which uvx` ou
  `where uvx` e use o caminho completo na configuração.
