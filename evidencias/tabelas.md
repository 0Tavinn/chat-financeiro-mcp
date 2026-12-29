# Evidência: tabelas do banco de teste

Gerado por `npm run evidencias` a partir de `assets/data.js` e `assets/engine.js`. Dados fictícios, no formato de um Item de sandbox da Plaid (valor positivo = saída).

## Contas e saldos

| Conta | Tipo | Final | Saldo (USD) | Aprox. (BRL) | Leitura |
|---|---|---|---|---|---|
| Conta Corrente Horizonte | checking | 4821 | US$ 2.840,55 | R$ 15.338,97 | dinheiro disponível |
| Poupança Horizonte | savings | 9034 | US$ 5.120,00 | R$ 27.648,00 | dinheiro disponível |
| Cartão Horizonte Platinum | credit card | 7712 | US$ 642,18 | R$ 3.467,77 | valor devido (dívida) |

Saldo líquido (ativos menos dívida do cartão): **US$ 7.318,37** (aprox. R$ 39.519,20, à taxa ilustrativa fixa de R$ 5,40 por dólar).

## Transações (novembro e dezembro de 2026)

| Data | Descrição | Conta | Categoria | Valor na Plaid (USD) | Leitura |
|---|---|---|---|---|---|
| 01/11/2026 | Aluguel - Imobiliária Central | Conta Corrente Horizonte | Moradia | 1200,00 | saída |
| 03/11/2026 | Mercado Bom Preço | Conta Corrente Horizonte | Alimentação | 186,40 | saída |
| 05/11/2026 | Restaurante Sabor da Terra | Cartão Horizonte Platinum | Alimentação | 64,90 | saída |
| 05/11/2026 | Salário - Empresa Exemplo LTDA | Conta Corrente Horizonte | Receita | -3200,00 | entrada |
| 07/11/2026 | Uber Viagem | Cartão Horizonte Platinum | Transporte | 18,75 | saída |
| 09/11/2026 | Streaming CinePlus | Cartão Horizonte Platinum | Assinaturas | 15,99 | saída |
| 11/11/2026 | Conta de Energia | Conta Corrente Horizonte | Moradia | 92,30 | saída |
| 14/11/2026 | Farmácia Saúde Total | Cartão Horizonte Platinum | Saúde | 43,60 | saída |
| 16/11/2026 | Loja TechPoint | Cartão Horizonte Platinum | Compras | 129,99 | saída |
| 18/11/2026 | Mercado Bom Preço | Conta Corrente Horizonte | Alimentação | 154,25 | saída |
| 21/11/2026 | Cinema Estrela | Cartão Horizonte Platinum | Lazer | 32,00 | saída |
| 24/11/2026 | Posto Estrada Livre | Conta Corrente Horizonte | Transporte | 58,40 | saída |
| 27/11/2026 | Restaurante Sabor da Terra | Cartão Horizonte Platinum | Alimentação | 71,20 | saída |
| 28/11/2026 | Internet Fibra Lar | Conta Corrente Horizonte | Moradia | 49,90 | saída |
| 01/12/2026 | Aluguel - Imobiliária Central | Conta Corrente Horizonte | Moradia | 1200,00 | saída |
| 02/12/2026 | Mercado Bom Preço | Conta Corrente Horizonte | Alimentação | 203,85 | saída |
| 04/12/2026 | Uber Viagem | Cartão Horizonte Platinum | Transporte | 22,10 | saída |
| 05/12/2026 | Salário - Empresa Exemplo LTDA | Conta Corrente Horizonte | Receita | -3200,00 | entrada |
| 06/12/2026 | Streaming CinePlus | Cartão Horizonte Platinum | Assinaturas | 15,99 | saída |
| 07/12/2026 | MúsicaPlay Premium | Cartão Horizonte Platinum | Assinaturas | 11,99 | saída |
| 08/12/2026 | Pagamento de fatura do cartão | Conta Corrente Horizonte | Pagamento de fatura | 400,00 | saída |
| 08/12/2026 | Pagamento recebido - obrigado | Cartão Horizonte Platinum | Pagamento de fatura | -400,00 | entrada |
| 10/12/2026 | Restaurante Maré Alta | Cartão Horizonte Platinum | Alimentação | 88,50 | saída |
| 11/12/2026 | Conta de Energia | Conta Corrente Horizonte | Moradia | 97,15 | saída |
| 12/12/2026 | Livraria Páginas | Cartão Horizonte Platinum | Lazer | 46,80 | saída |
| 13/12/2026 | Mercado Bom Preço | Conta Corrente Horizonte | Alimentação | 167,30 | saída |
| 14/12/2026 | Academia Corpo Livre | Cartão Horizonte Platinum | Saúde | 39,90 | saída |
| 15/12/2026 | Uber Viagem | Cartão Horizonte Platinum | Transporte | 16,40 | saída |
| 16/12/2026 | Posto Estrada Livre | Conta Corrente Horizonte | Transporte | 61,75 | saída |
| 17/12/2026 | Loja TechPoint | Cartão Horizonte Platinum | Compras | 89,99 | saída |
| 18/12/2026 | Internet Fibra Lar | Conta Corrente Horizonte | Moradia | 49,90 | saída |
| 19/12/2026 | Restaurante Sabor da Terra | Cartão Horizonte Platinum | Alimentação | 59,35 | saída |
| 20/12/2026 | Café Aroma | Cartão Horizonte Platinum | Alimentação | 12,50 | saída |

## Gasto por categoria

| Categoria | Total (USD) | Aprox. (BRL) |
|---|---|---|
| Moradia | US$ 2.689,25 | R$ 14.521,95 |
| Alimentação | US$ 1.008,25 | R$ 5.444,55 |
| Compras | US$ 219,98 | R$ 1.187,89 |
| Transporte | US$ 177,40 | R$ 957,96 |
| Saúde | US$ 83,50 | R$ 450,90 |
| Lazer | US$ 78,80 | R$ 425,52 |
| Assinaturas | US$ 43,97 | R$ 237,44 |

## Três padrões de gasto

1. **Moradia concentra o orçamento**: Moradia soma US$ 2.689,25 no período, puxada pelo aluguel de US$ 1.200,00 todo dia 1º. É a maior categoria, bem à frente das demais.
2. **Os mesmos lugares se repetem todo mês**: Mercado Bom Preço (4x, US$ 711,80), Restaurante Sabor da Terra (3x, US$ 195,45), Uber Viagem (3x, US$ 57,25) aparecem de forma recorrente e previsível.
3. **Compras pequenas e frequentes somam**: 7 gastos de até US$ 25,00 (transporte por aplicativo, café, assinaturas) somam US$ 113,72 no período, sem nenhum deles chamar atenção sozinho.
