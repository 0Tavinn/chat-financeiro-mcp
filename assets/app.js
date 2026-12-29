(function () {
  'use strict';

  var motor = window.MOTOR_FINANCEIRO;
  var dados = motor.dados;

  var caixaContas = document.getElementById('contas');
  dados.contas.forEach(function (conta) {
    var div = document.createElement('div');
    div.className = 'conta';
    var ehCartao = conta.type === 'credit';
    div.innerHTML =
      '<div class="nome"></div>' +
      '<div class="detalhe"></div>' +
      '<div class="valor' + (ehCartao ? ' divida' : '') + '"></div>' +
      '<div class="detalhe conversao"></div>';
    div.querySelector('.nome').textContent = conta.name;
    div.querySelector('.detalhe').textContent = 'Final ' + conta.mask + ' · ' +
      (ehCartao ? 'cartão de crédito' : conta.subtype === 'savings' ? 'poupança' : 'conta corrente');
    div.querySelector('.valor').textContent = ehCartao
      ? motor.usd(conta.balances.current) + ' devidos'
      : motor.usd(conta.balances.current);
    div.querySelector('.conversao').textContent = 'aprox. ' + motor.brlDeUsd(conta.balances.current);
    caixaContas.appendChild(div);
  });

  var mensagens = document.getElementById('mensagens');

  function adicionar(texto, classe, ferramenta) {
    var div = document.createElement('div');
    div.className = 'mensagem ' + classe;
    div.textContent = texto;
    if (ferramenta) {
      var selo = document.createElement('span');
      selo.className = 'ferramenta';
      selo.textContent = 'ferramenta MCP: ' + ferramenta;
      div.appendChild(selo);
    }
    mensagens.appendChild(div);
    mensagens.scrollTop = mensagens.scrollHeight;
  }

  function perguntar(texto) {
    adicionar(texto, 'usuario');
    var resposta = motor.responder(texto);
    adicionar(resposta.texto, 'assistente', resposta.ferramenta);
  }

  var sugestoes = [
    'Qual é o meu saldo?',
    'Quais contas eu tenho?',
    'Quanto gastei com alimentação em dezembro?',
    'Quais são os meus padrões de gasto?',
    'Quanto eu devo no cartão?',
    'Consigo pagar uma viagem de R$ 8.000?',
    'O que é um Item na Pluggy?'
  ];

  var caixaSugestoes = document.getElementById('sugestoes');
  sugestoes.forEach(function (texto) {
    var botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = texto;
    botao.addEventListener('click', function () { perguntar(texto); });
    caixaSugestoes.appendChild(botao);
  });

  document.getElementById('formulario').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var campo = document.getElementById('pergunta');
    var texto = campo.value.trim();
    if (!texto) return;
    campo.value = '';
    perguntar(texto);
  });

  adicionar(
    'Olá! Eu sou o assistente financeiro da ViajaBem. Antes de fechar a viagem, posso olhar suas contas ' +
    'neste banco de teste e responder em português sobre saldo, gastos e fatura. Os dados são fictícios. ' +
    'Pergunte, por exemplo: "qual é o meu saldo?"',
    'assistente',
    'nenhuma (boas-vindas)'
  );
})();
