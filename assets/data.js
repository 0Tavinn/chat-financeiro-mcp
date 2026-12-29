// Dados fictícios no formato de um Item de sandbox da Plaid.
// Convenção de sinal da Plaid: amount positivo = saída de dinheiro;
// amount negativo = entrada (depósito, salário, estorno, pagamento de fatura).
// Nenhum dado real, nenhuma chave: é a Etapa 1 do desafio, com dados locais.
(function (global) {
  'use strict';

  var TAXA_USD_BRL = 5.40; // taxa ilustrativa e fixa do projeto, não é cotação ao vivo
  var DATA_REFERENCIA = '2026-12-20';

  var contas = [
    {
      account_id: 'acc_corrente_001',
      name: 'Conta Corrente Horizonte',
      official_name: 'Banco Horizonte Checking (fictício)',
      type: 'depository',
      subtype: 'checking',
      mask: '4821',
      balances: { available: 2840.55, current: 2840.55, iso_currency_code: 'USD' }
    },
    {
      account_id: 'acc_poupanca_002',
      name: 'Poupança Horizonte',
      official_name: 'Banco Horizonte Savings (fictício)',
      type: 'depository',
      subtype: 'savings',
      mask: '9034',
      balances: { available: 5120.00, current: 5120.00, iso_currency_code: 'USD' }
    },
    {
      account_id: 'acc_cartao_003',
      name: 'Cartão Horizonte Platinum',
      official_name: 'Banco Horizonte Credit Card (fictício)',
      type: 'credit',
      subtype: 'credit card',
      mask: '7712',
      // No cartão, current positivo é o valor devido (dívida), não dinheiro disponível.
      balances: { available: 4357.82, current: 642.18, limit: 5000.00, iso_currency_code: 'USD' }
    }
  ];

  // category em português para a conversa; personal_finance_category guarda
  // o rótulo no estilo da Plaid, para mostrar de onde o dado viria no sandbox.
  function tx(id, conta, data, nome, valor, categoria, pfc) {
    return {
      transaction_id: id,
      account_id: conta,
      date: data,
      name: nome,
      amount: valor,
      category: categoria,
      personal_finance_category: { primary: pfc },
      pending: false,
      iso_currency_code: 'USD'
    };
  }

  var transacoes = [
    // Novembro de 2026
    tx('tx_001', 'acc_corrente_001', '2026-11-01', 'Aluguel - Imobiliária Central', 1200.00, 'Moradia', 'RENT_AND_UTILITIES'),
    tx('tx_002', 'acc_corrente_001', '2026-11-03', 'Mercado Bom Preço', 186.40, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_003', 'acc_cartao_003', '2026-11-05', 'Restaurante Sabor da Terra', 64.90, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_004', 'acc_corrente_001', '2026-11-05', 'Salário - Empresa Exemplo LTDA', -3200.00, 'Receita', 'INCOME'),
    tx('tx_005', 'acc_cartao_003', '2026-11-07', 'Uber Viagem', 18.75, 'Transporte', 'TRANSPORTATION'),
    tx('tx_006', 'acc_cartao_003', '2026-11-09', 'Streaming CinePlus', 15.99, 'Assinaturas', 'ENTERTAINMENT'),
    tx('tx_007', 'acc_corrente_001', '2026-11-11', 'Conta de Energia', 92.30, 'Moradia', 'RENT_AND_UTILITIES'),
    tx('tx_008', 'acc_cartao_003', '2026-11-14', 'Farmácia Saúde Total', 43.60, 'Saúde', 'MEDICAL'),
    tx('tx_009', 'acc_cartao_003', '2026-11-16', 'Loja TechPoint', 129.99, 'Compras', 'GENERAL_MERCHANDISE'),
    tx('tx_010', 'acc_corrente_001', '2026-11-18', 'Mercado Bom Preço', 154.25, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_011', 'acc_cartao_003', '2026-11-21', 'Cinema Estrela', 32.00, 'Lazer', 'ENTERTAINMENT'),
    tx('tx_012', 'acc_corrente_001', '2026-11-24', 'Posto Estrada Livre', 58.40, 'Transporte', 'TRANSPORTATION'),
    tx('tx_013', 'acc_cartao_003', '2026-11-27', 'Restaurante Sabor da Terra', 71.20, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_014', 'acc_corrente_001', '2026-11-28', 'Internet Fibra Lar', 49.90, 'Moradia', 'RENT_AND_UTILITIES'),
    // Dezembro de 2026
    tx('tx_015', 'acc_corrente_001', '2026-12-01', 'Aluguel - Imobiliária Central', 1200.00, 'Moradia', 'RENT_AND_UTILITIES'),
    tx('tx_016', 'acc_corrente_001', '2026-12-02', 'Mercado Bom Preço', 203.85, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_017', 'acc_cartao_003', '2026-12-04', 'Uber Viagem', 22.10, 'Transporte', 'TRANSPORTATION'),
    tx('tx_018', 'acc_corrente_001', '2026-12-05', 'Salário - Empresa Exemplo LTDA', -3200.00, 'Receita', 'INCOME'),
    tx('tx_019', 'acc_cartao_003', '2026-12-06', 'Streaming CinePlus', 15.99, 'Assinaturas', 'ENTERTAINMENT'),
    tx('tx_020', 'acc_cartao_003', '2026-12-07', 'MúsicaPlay Premium', 11.99, 'Assinaturas', 'ENTERTAINMENT'),
    tx('tx_021', 'acc_corrente_001', '2026-12-08', 'Pagamento de fatura do cartão', 400.00, 'Pagamento de fatura', 'TRANSFER_OUT'),
    tx('tx_022', 'acc_cartao_003', '2026-12-08', 'Pagamento recebido - obrigado', -400.00, 'Pagamento de fatura', 'TRANSFER_IN'),
    tx('tx_023', 'acc_cartao_003', '2026-12-10', 'Restaurante Maré Alta', 88.50, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_024', 'acc_corrente_001', '2026-12-11', 'Conta de Energia', 97.15, 'Moradia', 'RENT_AND_UTILITIES'),
    tx('tx_025', 'acc_cartao_003', '2026-12-12', 'Livraria Páginas', 46.80, 'Lazer', 'ENTERTAINMENT'),
    tx('tx_026', 'acc_corrente_001', '2026-12-13', 'Mercado Bom Preço', 167.30, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_027', 'acc_cartao_003', '2026-12-14', 'Academia Corpo Livre', 39.90, 'Saúde', 'MEDICAL'),
    tx('tx_028', 'acc_cartao_003', '2026-12-15', 'Uber Viagem', 16.40, 'Transporte', 'TRANSPORTATION'),
    tx('tx_029', 'acc_corrente_001', '2026-12-16', 'Posto Estrada Livre', 61.75, 'Transporte', 'TRANSPORTATION'),
    tx('tx_030', 'acc_cartao_003', '2026-12-17', 'Loja TechPoint', 89.99, 'Compras', 'GENERAL_MERCHANDISE'),
    tx('tx_031', 'acc_corrente_001', '2026-12-18', 'Internet Fibra Lar', 49.90, 'Moradia', 'RENT_AND_UTILITIES'),
    tx('tx_032', 'acc_cartao_003', '2026-12-19', 'Restaurante Sabor da Terra', 59.35, 'Alimentação', 'FOOD_AND_DRINK'),
    tx('tx_033', 'acc_cartao_003', '2026-12-20', 'Café Aroma', 12.50, 'Alimentação', 'FOOD_AND_DRINK')
  ];

  var dados = {
    item: {
      item_id: 'item_sandbox_ficticio_001',
      institution_name: 'Banco Horizonte (instituição fictícia de teste)',
      products: ['transactions', 'balance'],
      consentimento: 'Item de teste: nenhum consentimento real foi coletado.'
    },
    taxaUsdBrl: TAXA_USD_BRL,
    dataReferencia: DATA_REFERENCIA,
    contas: contas,
    transacoes: transacoes
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = dados;
  }
  global.BANCO_TESTE = dados;
})(typeof window !== 'undefined' ? window : globalThis);
