# Evidência: conversa no app

Transcrição gerada pelo mesmo motor do chat (`assets/engine.js`), com a ferramenta MCP equivalente de cada resposta. Dados fictícios.

**Cliente:** Qual é o meu saldo?

**Assistente** (ferramenta MCP: `plaid_get_balances`): Seu saldo nas contas é de US$ 7.960,55 (aprox. R$ 42.986,97, à taxa ilustrativa fixa de R$ 5,40 por dólar) (US$ 2.840,55 na corrente e US$ 5.120,00 na poupança). Descontando os US$ 642,18 devidos no cartão, o saldo líquido fica em US$ 7.318,37 (aprox. R$ 39.519,20, à taxa ilustrativa fixa de R$ 5,40 por dólar).

**Cliente:** Quanto gastei com alimentação em dezembro?

**Assistente** (ferramenta MCP: `plaid_get_transactions`): Com alimentação em dezembro de 2026, você gastou US$ 531,50 (aprox. R$ 2.870,10, à taxa ilustrativa fixa de R$ 5,40 por dólar).

**Cliente:** Quais são os meus padrões de gasto?

**Assistente** (ferramenta MCP: `plaid_get_transactions`): Olhando novembro e dezembro de 2026, três padrões aparecem:
1. Moradia concentra o orçamento: Moradia soma US$ 2.689,25 no período, puxada pelo aluguel de US$ 1.200,00 todo dia 1º. É a maior categoria, bem à frente das demais.
2. Os mesmos lugares se repetem todo mês: Mercado Bom Preço (4x, US$ 711,80), Restaurante Sabor da Terra (3x, US$ 195,45), Uber Viagem (3x, US$ 57,25) aparecem de forma recorrente e previsível.
3. Compras pequenas e frequentes somam: 7 gastos de até US$ 25,00 (transporte por aplicativo, café, assinaturas) somam US$ 113,72 no período, sem nenhum deles chamar atenção sozinho.

**Cliente:** Quanto eu devo no cartão?

**Assistente** (ferramenta MCP: `plaid_get_balances`): No Cartão Horizonte Platinum (final 7712) você deve US$ 642,18 (aprox. R$ 3.467,77, à taxa ilustrativa fixa de R$ 5,40 por dólar). O saldo do cartão aparece positivo na Plaid porque ele representa o valor devido, uma dívida, e não dinheiro seu disponível. O limite é de US$ 5.000,00 e restam US$ 4.357,82 disponíveis.

**Cliente:** Consigo pagar uma viagem de R$ 8.000?

**Assistente** (ferramenta MCP: `plaid_get_balances`): Hoje você tem US$ 7.960,55 (aprox. R$ 42.986,97, à taxa ilustrativa fixa de R$ 5,40 por dólar) somando conta corrente e poupança, e deve US$ 642,18 no cartão. Saldo líquido: US$ 7.318,37 (aprox. R$ 39.519,20, à taxa ilustrativa fixa de R$ 5,40 por dólar). Uma viagem de R$ 8.000,00 cabe no saldo líquido e ainda sobrariam US$ 5.836,89 (aprox. R$ 31.519,20, à taxa ilustrativa fixa de R$ 5,40 por dólar), sem mexer em dívida nova. Como os dados são fictícios, trate como simulação, não como recomendação financeira.

**Cliente:** O que é um Item na Pluggy?

**Assistente** (ferramenta MCP: `pluggy_docs (documentação via MCP)`): Na Pluggy, um Item é a representação da conexão de um usuário com um conector de uma instituição financeira, criada depois do consentimento dele. É o ponto de entrada para os produtos dessa conexão: contas, transações, investimentos e identidade. Você guarda o itemId do seu lado e consulta os dados a partir dele. Fonte: documentação da Pluggy, servida pelo servidor MCP https://mcp.pluggy.ai/mcp (sem chave).

