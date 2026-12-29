// Motor do assistente: interpreta a pergunta em português, escolhe a
// "ferramenta MCP" equivalente e calcula a resposta a partir dos dados.
// Na Etapa 2, cada função abaixo vira uma chamada real ao servidor
// mcp-server-plaid (STDIO) atrás de um backend com as chaves só no servidor.
// Aqui, Etapa 1, os dados são locais e fictícios, no formato da Plaid.
(function (global) {
  'use strict';

  var dados = (typeof module !== 'undefined' && module.exports)
    ? require('./data.js')
    : global.BANCO_TESTE;

  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function numeroPtBr(valor) {
    var partes = valor.toFixed(2).split('.');
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return partes.join(',');
  }

  function usd(valor) {
    return 'US$ ' + numeroPtBr(valor);
  }

  function brlDeUsd(valorUsd) {
    return 'R$ ' + numeroPtBr(valorUsd * dados.taxaUsdBrl);
  }

  function comConversao(valorUsd) {
    return usd(valorUsd) + ' (aprox. ' + brlDeUsd(valorUsd) +
      ', à taxa ilustrativa fixa de R$ ' + dados.taxaUsdBrl.toFixed(2).replace('.', ',') + ' por dólar)';
  }

  function contaPorId(id) {
    return dados.contas.filter(function (c) { return c.account_id === id; })[0];
  }

  function saldoLiquido() {
    var ativos = 0;
    var divida = 0;
    dados.contas.forEach(function (c) {
      if (c.type === 'credit') { divida += c.balances.current; }
      else { ativos += c.balances.current; }
    });
    return { ativos: ativos, dividaCartao: divida, liquido: ativos - divida };
  }

  // Gasto = saída (amount positivo na Plaid), sem contar receita nem
  // pagamento de fatura, para não contar a mesma compra duas vezes.
  function ehGasto(t) {
    return t.amount > 0 && t.category !== 'Pagamento de fatura';
  }

  function filtrar(opcoes) {
    opcoes = opcoes || {};
    return dados.transacoes.filter(function (t) {
      if (opcoes.categoria && t.category !== opcoes.categoria) return false;
      if (opcoes.contaId && t.account_id !== opcoes.contaId) return false;
      if (opcoes.mes && t.date.slice(0, 7) !== opcoes.mes) return false;
      return true;
    });
  }

  function totalGasto(opcoes) {
    return filtrar(opcoes).filter(ehGasto)
      .reduce(function (soma, t) { return soma + t.amount; }, 0);
  }

  function gastoPorCategoria(opcoes) {
    var mapa = {};
    filtrar(opcoes).filter(ehGasto).forEach(function (t) {
      mapa[t.category] = (mapa[t.category] || 0) + t.amount;
    });
    return Object.keys(mapa)
      .map(function (categoria) { return { categoria: categoria, total: mapa[categoria] }; })
      .sort(function (a, b) { return b.total - a.total; });
  }

  function tresPadroes() {
    var categorias = gastoPorCategoria({});
    var maior = categorias[0];

    var recorrentes = {};
    dados.transacoes.filter(ehGasto).forEach(function (t) {
      if (!recorrentes[t.name]) recorrentes[t.name] = { nome: t.name, vezes: 0, total: 0 };
      recorrentes[t.name].vezes += 1;
      recorrentes[t.name].total += t.amount;
    });
    var repetidos = Object.keys(recorrentes)
      .map(function (k) { return recorrentes[k]; })
      .filter(function (r) { return r.vezes >= 2; })
      .sort(function (a, b) { return b.vezes - a.vezes || b.total - a.total; });

    var pequenas = dados.transacoes.filter(function (t) {
      return ehGasto(t) && t.amount <= 25;
    });
    var totalPequenas = pequenas.reduce(function (s, t) { return s + t.amount; }, 0);

    return [
      {
        titulo: 'Moradia concentra o orçamento',
        detalhe: maior.categoria + ' soma ' + usd(maior.total) + ' no período, puxada pelo aluguel de ' +
          usd(1200) + ' todo dia 1º. É a maior categoria, bem à frente das demais.'
      },
      {
        titulo: 'Os mesmos lugares se repetem todo mês',
        detalhe: repetidos.slice(0, 3).map(function (r) {
          return r.nome + ' (' + r.vezes + 'x, ' + usd(r.total) + ')';
        }).join(', ') + ' aparecem de forma recorrente e previsível.'
      },
      {
        titulo: 'Compras pequenas e frequentes somam',
        detalhe: pequenas.length + ' gastos de até ' + usd(25) + ' (transporte por aplicativo, café, assinaturas) ' +
          'somam ' + usd(totalPequenas) + ' no período, sem nenhum deles chamar atenção sozinho.'
      }
    ];
  }

  var CATEGORIAS = {
    'alimentacao': 'Alimentação', 'comida': 'Alimentação', 'mercado': 'Alimentação',
    'restaurante': 'Alimentação', 'moradia': 'Moradia', 'aluguel': 'Moradia',
    'transporte': 'Transporte', 'uber': 'Transporte', 'combustivel': 'Transporte',
    'assinatura': 'Assinaturas', 'assinaturas': 'Assinaturas', 'streaming': 'Assinaturas',
    'lazer': 'Lazer', 'compras': 'Compras', 'saude': 'Saúde', 'farmacia': 'Saúde'
  };

  function detectarCategoria(q) {
    var chaves = Object.keys(CATEGORIAS);
    for (var i = 0; i < chaves.length; i++) {
      if (q.indexOf(chaves[i]) !== -1) return CATEGORIAS[chaves[i]];
    }
    return null;
  }

  function detectarMes(q) {
    if (q.indexOf('novembro') !== -1 || q.indexOf('mes passado') !== -1) return '2026-11';
    if (q.indexOf('dezembro') !== -1 || q.indexOf('este mes') !== -1 || q.indexOf('esse mes') !== -1) return '2026-12';
    return null;
  }

  function nomeMes(mes) {
    return mes === '2026-11' ? 'novembro de 2026' : 'dezembro de 2026';
  }

  function detectarConta(q) {
    if (q.indexOf('cartao') !== -1) return contaPorId('acc_cartao_003');
    if (q.indexOf('poupanca') !== -1) return contaPorId('acc_poupanca_002');
    if (q.indexOf('corrente') !== -1) return contaPorId('acc_corrente_001');
    return null;
  }

  function extrairValor(q) {
    var m = q.match(/(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/);
    if (!m) return null;
    var bruto = m[1];
    if (bruto.indexOf(',') !== -1) bruto = bruto.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(bruto)) bruto = bruto.replace(/\./g, '');
    var valor = parseFloat(bruto);
    return isNaN(valor) ? null : valor;
  }

  function linhasContas() {
    return dados.contas.map(function (c) {
      if (c.type === 'credit') {
        return '- ' + c.name + ' (final ' + c.mask + '): fatura atual de ' + usd(c.balances.current) +
          ' devidos, limite de ' + usd(c.balances.limit) + ' e ' + usd(c.balances.available) + ' disponíveis.';
      }
      return '- ' + c.name + ' (final ' + c.mask + '): ' + usd(c.balances.current) + ' disponíveis.';
    }).join('\n');
  }

  function responder(pergunta) {
    var q = normalizar(pergunta);
    var saldo = saldoLiquido();
    var categoria = detectarCategoria(q);
    var mes = detectarMes(q);
    var conta = detectarConta(q);

    if (!q || q.indexOf('ajuda') !== -1 || q.indexOf('o que voce faz') !== -1 || q.indexOf('o que pode') !== -1) {
      return {
        ferramenta: 'nenhuma (resposta do assistente)',
        texto: 'Posso responder, em português, sobre este banco de teste: qual é o seu saldo, ' +
          'quais contas você tem, suas transações recentes, quanto gastou por categoria, por período ou por conta, ' +
          'três padrões de gasto, quanto deve no cartão e se uma viagem cabe no bolso. ' +
          'Os dados são fictícios, no formato de um Item de sandbox da Plaid.'
      };
    }

    if (q.indexOf('item') !== -1 || q.indexOf('pluggy') !== -1) {
      return {
        ferramenta: 'pluggy_docs (documentação via MCP)',
        texto: 'Na Pluggy, um Item é a representação da conexão de um usuário com um conector de uma instituição ' +
          'financeira, criada depois do consentimento dele. É o ponto de entrada para os produtos dessa conexão: ' +
          'contas, transações, investimentos e identidade. Você guarda o itemId do seu lado e consulta os dados a partir dele. ' +
          'Fonte: documentação da Pluggy, servida pelo servidor MCP https://mcp.pluggy.ai/mcp (sem chave).'
      };
    }

    if (q.indexOf('viagem') !== -1 || q.indexOf('consigo pagar') !== -1 || q.indexOf('cabe no bolso') !== -1 || q.indexOf('posso gastar') !== -1) {
      var valor = extrairValor(q);
      var emReais = q.indexOf('r$') !== -1 || q.indexOf('reais') !== -1;
      var base = 'Hoje você tem ' + comConversao(saldo.ativos) + ' somando conta corrente e poupança, ' +
        'e deve ' + usd(saldo.dividaCartao) + ' no cartão. Saldo líquido: ' + comConversao(saldo.liquido) + '.';
      if (valor === null) {
        return {
          ferramenta: 'plaid_get_balances',
          texto: base + ' Me diga o valor da viagem, por exemplo "consigo pagar uma viagem de R$ 8.000?", que eu comparo para você.'
        };
      }
      var custoUsd = emReais ? valor / dados.taxaUsdBrl : valor;
      var rotulo = emReais ? 'R$ ' + numeroPtBr(valor) : usd(valor);
      if (custoUsd <= saldo.liquido) {
        return {
          ferramenta: 'plaid_get_balances',
          texto: base + ' Uma viagem de ' + rotulo + ' cabe no saldo líquido e ainda sobrariam ' +
            comConversao(saldo.liquido - custoUsd) + ', sem mexer em dívida nova. ' +
            'Como os dados são fictícios, trate como simulação, não como recomendação financeira.'
        };
      }
      return {
        ferramenta: 'plaid_get_balances',
        texto: base + ' Uma viagem de ' + rotulo + ' passa do saldo líquido em ' +
          comConversao(custoUsd - saldo.liquido) + '. Daria para parcelar no cartão (limite disponível de ' +
          usd(contaPorId('acc_cartao_003').balances.available) + '), mas aí vira dívida nova. ' +
          'Como os dados são fictícios, trate como simulação, não como recomendação financeira.'
      };
    }

    if (q.indexOf('padrao') !== -1 || q.indexOf('padroes') !== -1 || q.indexOf('habito') !== -1) {
      var padroes = tresPadroes();
      return {
        ferramenta: 'plaid_get_transactions',
        texto: 'Olhando novembro e dezembro de 2026, três padrões aparecem:\n' +
          padroes.map(function (p, i) { return (i + 1) + '. ' + p.titulo + ': ' + p.detalhe; }).join('\n')
      };
    }

    if (q.indexOf('cartao') !== -1 && (q.indexOf('devo') !== -1 || q.indexOf('fatura') !== -1 || q.indexOf('divida') !== -1 || q.indexOf('saldo') !== -1)) {
      var cartao = contaPorId('acc_cartao_003');
      return {
        ferramenta: 'plaid_get_balances',
        texto: 'No ' + cartao.name + ' (final ' + cartao.mask + ') você deve ' + comConversao(cartao.balances.current) + '. ' +
          'O saldo do cartão aparece positivo na Plaid porque ele representa o valor devido, uma dívida, ' +
          'e não dinheiro seu disponível. O limite é de ' + usd(cartao.balances.limit) +
          ' e restam ' + usd(cartao.balances.available) + ' disponíveis.'
      };
    }

    if (q.indexOf('saldo') !== -1 || q.indexOf('quanto tenho') !== -1 || q.indexOf('quanto eu tenho') !== -1) {
      if (conta && conta.type !== 'credit') {
        return {
          ferramenta: 'plaid_get_balances',
          texto: 'Na ' + conta.name + ' (final ' + conta.mask + ') o saldo é de ' + comConversao(conta.balances.current) + '.'
        };
      }
      return {
        ferramenta: 'plaid_get_balances',
        texto: 'Seu saldo nas contas é de ' + comConversao(saldo.ativos) + ' (' +
          usd(contaPorId('acc_corrente_001').balances.current) + ' na corrente e ' +
          usd(contaPorId('acc_poupanca_002').balances.current) + ' na poupança). ' +
          'Descontando os ' + usd(saldo.dividaCartao) + ' devidos no cartão, o saldo líquido fica em ' +
          comConversao(saldo.liquido) + '.'
      };
    }

    if (q.indexOf('conta') !== -1 && q.indexOf('gast') === -1) {
      return {
        ferramenta: 'plaid_get_accounts',
        texto: 'Você tem 3 contas neste banco de teste:\n' + linhasContas()
      };
    }

    if (q.indexOf('transac') !== -1 || q.indexOf('moviment') !== -1 || q.indexOf('extrato') !== -1 || q.indexOf('recentes') !== -1) {
      var lista = filtrar({ contaId: conta ? conta.account_id : null, mes: mes })
        .slice()
        .sort(function (a, b) { return b.date.localeCompare(a.date); })
        .slice(0, 8);
      return {
        ferramenta: 'plaid_get_transactions',
        texto: 'Transações mais recentes' + (conta ? ' da ' + conta.name : '') +
          (mes ? ' em ' + nomeMes(mes) : '') + ':\n' +
          lista.map(function (t) {
            var sinal = t.amount > 0 ? 'saída de ' : 'entrada de ';
            return '- ' + t.date.split('-').reverse().join('/') + ' · ' + t.name + ': ' +
              sinal + usd(Math.abs(t.amount)) + ' (' + t.category + ')';
          }).join('\n') +
          '\nNa Plaid, valor positivo é saída e valor negativo é entrada; aqui eu já traduzo para linguagem simples.'
      };
    }

    if (q.indexOf('gast') !== -1 || q.indexOf('despesa') !== -1 || categoria) {
      if (categoria) {
        var totalCat = totalGasto({ categoria: categoria, mes: mes, contaId: conta ? conta.account_id : null });
        return {
          ferramenta: 'plaid_get_transactions',
          texto: 'Com ' + categoria.toLowerCase() + (mes ? ' em ' + nomeMes(mes) : ' em novembro e dezembro de 2026') +
            (conta ? ', na ' + conta.name : '') + ', você gastou ' + comConversao(totalCat) + '.'
        };
      }
      if (conta) {
        return {
          ferramenta: 'plaid_get_transactions',
          texto: 'Na ' + conta.name + (mes ? ' em ' + nomeMes(mes) : ' em novembro e dezembro de 2026') +
            ' os gastos somam ' + comConversao(totalGasto({ contaId: conta.account_id, mes: mes })) +
            '. Pagamento de fatura fica fora dessa soma para não contar a mesma compra duas vezes.'
        };
      }
      var porCategoria = gastoPorCategoria({ mes: mes });
      return {
        ferramenta: 'plaid_get_transactions',
        texto: 'Seus gastos' + (mes ? ' em ' + nomeMes(mes) : ' em novembro e dezembro de 2026') +
          ' somam ' + comConversao(totalGasto({ mes: mes })) + ', assim:\n' +
          porCategoria.map(function (c) { return '- ' + c.categoria + ': ' + usd(c.total); }).join('\n')
      };
    }

    if (q.indexOf('salario') !== -1 || q.indexOf('recebi') !== -1 || q.indexOf('entrada') !== -1 || q.indexOf('receita') !== -1) {
      var entradas = filtrar({ mes: mes }).filter(function (t) { return t.category === 'Receita'; });
      var totalEntradas = entradas.reduce(function (s, t) { return s + Math.abs(t.amount); }, 0);
      return {
        ferramenta: 'plaid_get_transactions',
        texto: 'De receita' + (mes ? ' em ' + nomeMes(mes) : ' em novembro e dezembro de 2026') +
          ' entraram ' + comConversao(totalEntradas) + ' (' + entradas.length + ' depósito(s) de salário). ' +
          'Na Plaid essa entrada vem com valor negativo, porque positivo é saída.'
      };
    }

    if (q.indexOf('real') !== -1 || q.indexOf('reais') !== -1 || q.indexOf('convers') !== -1 || q.indexOf('dolar') !== -1) {
      return {
        ferramenta: 'plaid_get_balances',
        texto: 'Os dados do sandbox vêm em dólar. Neste projeto eu mostro também em reais usando uma taxa ' +
          'ilustrativa e fixa de R$ ' + dados.taxaUsdBrl.toFixed(2).replace('.', ',') + ' por dólar, declarada na tela: ' +
          'não é cotação ao vivo. Com ela, seu saldo líquido de ' + usd(saldo.liquido) +
          ' equivale a aprox. ' + brlDeUsd(saldo.liquido) + '.'
      };
    }

    return {
      ferramenta: 'nenhuma (fora do escopo)',
      texto: 'Isso foge do que consigo responder aqui. Neste chat eu falo das contas, saldos e transações ' +
        'deste banco de teste: tente "qual é o meu saldo?", "quanto gastei com alimentação em dezembro?" ' +
        'ou "quais são os meus padrões de gasto?".'
    };
  }

  var api = {
    dados: dados,
    normalizar: normalizar,
    usd: usd,
    brlDeUsd: brlDeUsd,
    saldoLiquido: saldoLiquido,
    totalGasto: totalGasto,
    gastoPorCategoria: gastoPorCategoria,
    tresPadroes: tresPadroes,
    responder: responder
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MOTOR_FINANCEIRO = api;
})(typeof window !== 'undefined' ? window : globalThis);
