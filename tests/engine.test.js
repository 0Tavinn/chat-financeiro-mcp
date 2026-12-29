'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const motor = require('../assets/engine.js');

function perto(atual, esperado) {
  assert.ok(Math.abs(atual - esperado) < 0.005, `${atual} deveria ser ${esperado}`);
}

test('saldo líquido desconta a dívida do cartão', () => {
  const saldo = motor.saldoLiquido();
  perto(saldo.ativos, 2840.55 + 5120.00);
  perto(saldo.dividaCartao, 642.18);
  perto(saldo.liquido, 7960.55 - 642.18);
});

test('convenção da Plaid: positivo é saída, negativo é entrada', () => {
  const salario = motor.dados.transacoes.find((t) => t.category === 'Receita');
  const mercado = motor.dados.transacoes.find((t) => t.name === 'Mercado Bom Preço');
  assert.ok(salario.amount < 0);
  assert.ok(mercado.amount > 0);
});

test('gasto por categoria e período bate com a soma manual', () => {
  // Alimentação em dezembro: 203,85 + 88,50 + 167,30 + 59,35 + 12,50
  perto(motor.totalGasto({ categoria: 'Alimentação', mes: '2026-12' }), 531.50);
  // Moradia em novembro: 1200 + 92,30 + 49,90
  perto(motor.totalGasto({ categoria: 'Moradia', mes: '2026-11' }), 1342.20);
});

test('pagamento de fatura não entra no gasto (sem contar duas vezes)', () => {
  const dezembro = motor.totalGasto({ mes: '2026-12' });
  const categorias = motor.gastoPorCategoria({ mes: '2026-12' });
  assert.ok(!categorias.some((c) => c.categoria === 'Pagamento de fatura'));
  perto(dezembro, categorias.reduce((s, c) => s + c.total, 0));
});

test('conversão para reais usa a taxa declarada', () => {
  assert.equal(motor.dados.taxaUsdBrl, 5.40);
  assert.equal(motor.brlDeUsd(100), 'R$ 540,00');
  const resposta = motor.responder('Qual é o meu saldo?');
  assert.match(resposta.texto, /taxa ilustrativa fixa/);
});

test('três padrões de gasto são gerados dos dados', () => {
  const padroes = motor.tresPadroes();
  assert.equal(padroes.length, 3);
  assert.match(padroes[0].detalhe, /Moradia/);
});

test('perguntas principais respondem com a ferramenta MCP equivalente', () => {
  assert.equal(motor.responder('Qual é o meu saldo?').ferramenta, 'plaid_get_balances');
  assert.equal(motor.responder('Quais contas eu tenho?').ferramenta, 'plaid_get_accounts');
  assert.equal(motor.responder('Mostre minhas transações recentes').ferramenta, 'plaid_get_transactions');
  assert.equal(motor.responder('O que é um Item na Pluggy?').ferramenta, 'pluggy_docs (documentação via MCP)');
});

test('cartão é explicado como dívida', () => {
  const resposta = motor.responder('Quanto eu devo no cartão?');
  assert.match(resposta.texto, /dívida/);
  assert.match(resposta.texto, /642,18/);
});

test('viagem cabe ou não cabe conforme o saldo líquido', () => {
  assert.match(motor.responder('Consigo pagar uma viagem de R$ 8.000?').texto, /cabe no saldo líquido/);
  assert.match(motor.responder('Consigo pagar uma viagem de R$ 60.000?').texto, /passa do saldo líquido/);
});

test('pergunta fora do escopo é recusada com orientação', () => {
  const resposta = motor.responder('Qual é a capital da França?');
  assert.match(resposta.texto, /foge do que consigo responder/);
});
