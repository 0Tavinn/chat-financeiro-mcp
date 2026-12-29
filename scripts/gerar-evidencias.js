'use strict';

// Gera as evidências do projeto a partir do mesmo motor do app,
// para os números das tabelas e da conversa baterem com a tela.
// Uso: npm run evidencias

const fs = require('fs');
const path = require('path');
const motor = require('../assets/engine.js');

const raiz = path.join(__dirname, '..');
const dados = motor.dados;
const saldo = motor.saldoLiquido();

function escaparXml(texto) {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function quebrar(texto, largura) {
  const linhas = [];
  texto.split('\n').forEach((paragrafo) => {
    let atual = '';
    paragrafo.split(' ').forEach((palavra) => {
      if ((atual + ' ' + palavra).trim().length > largura) {
        linhas.push(atual.trim());
        atual = palavra;
      } else {
        atual += ' ' + palavra;
      }
    });
    linhas.push(atual.trim());
  });
  return linhas;
}

// --- Tabelas (contas, transações, padrões) ---
let tabelas = '# Evidência: tabelas do banco de teste\n\n';
tabelas += 'Gerado por `npm run evidencias` a partir de `assets/data.js` e `assets/engine.js`. ';
tabelas += 'Dados fictícios, no formato de um Item de sandbox da Plaid (valor positivo = saída).\n\n';

tabelas += '## Contas e saldos\n\n';
tabelas += '| Conta | Tipo | Final | Saldo (USD) | Aprox. (BRL) | Leitura |\n';
tabelas += '|---|---|---|---|---|---|\n';
dados.contas.forEach((c) => {
  const leitura = c.type === 'credit' ? 'valor devido (dívida)' : 'dinheiro disponível';
  tabelas += `| ${c.name} | ${c.subtype} | ${c.mask} | ${motor.usd(c.balances.current)} | ${motor.brlDeUsd(c.balances.current)} | ${leitura} |\n`;
});
tabelas += `\nSaldo líquido (ativos menos dívida do cartão): **${motor.usd(saldo.liquido)}** ` +
  `(aprox. ${motor.brlDeUsd(saldo.liquido)}, à taxa ilustrativa fixa de R$ 5,40 por dólar).\n\n`;

tabelas += '## Transações (novembro e dezembro de 2026)\n\n';
tabelas += '| Data | Descrição | Conta | Categoria | Valor na Plaid (USD) | Leitura |\n';
tabelas += '|---|---|---|---|---|---|\n';
dados.transacoes.forEach((t) => {
  const conta = dados.contas.find((c) => c.account_id === t.account_id);
  const leitura = t.amount > 0 ? 'saída' : 'entrada';
  tabelas += `| ${t.date.split('-').reverse().join('/')} | ${t.name} | ${conta.name} | ${t.category} | ${t.amount.toFixed(2).replace('.', ',')} | ${leitura} |\n`;
});

tabelas += '\n## Gasto por categoria\n\n';
tabelas += '| Categoria | Total (USD) | Aprox. (BRL) |\n|---|---|---|\n';
motor.gastoPorCategoria({}).forEach((c) => {
  tabelas += `| ${c.categoria} | ${motor.usd(c.total)} | ${motor.brlDeUsd(c.total)} |\n`;
});

tabelas += '\n## Três padrões de gasto\n\n';
motor.tresPadroes().forEach((p, i) => {
  tabelas += `${i + 1}. **${p.titulo}**: ${p.detalhe}\n`;
});

fs.writeFileSync(path.join(raiz, 'evidencias', 'tabelas.md'), tabelas);

// --- Conversa de exemplo ---
const perguntas = [
  'Qual é o meu saldo?',
  'Quanto gastei com alimentação em dezembro?',
  'Quais são os meus padrões de gasto?',
  'Quanto eu devo no cartão?',
  'Consigo pagar uma viagem de R$ 8.000?',
  'O que é um Item na Pluggy?'
];

let conversa = '# Evidência: conversa no app\n\n';
conversa += 'Transcrição gerada pelo mesmo motor do chat (`assets/engine.js`), com a ferramenta MCP ' +
  'equivalente de cada resposta. Dados fictícios.\n\n';
const turnos = perguntas.map((pergunta) => ({ pergunta, resposta: motor.responder(pergunta) }));
turnos.forEach(({ pergunta, resposta }) => {
  conversa += `**Cliente:** ${pergunta}\n\n`;
  conversa += `**Assistente** (ferramenta MCP: \`${resposta.ferramenta}\`): ${resposta.texto}\n\n`;
});
fs.writeFileSync(path.join(raiz, 'evidencias', 'conversa.md'), conversa);

// --- Imagem da conversa (SVG, texto versionável) ---
const largura = 860;
let y = 70;
let corpo = '';
corpo += `<text x="30" y="40" font-size="22" font-weight="bold" fill="#17222b">ViajaBem · Chat Financeiro (dados fictícios)</text>`;
turnos.slice(0, 4).forEach(({ pergunta, resposta }) => {
  const linhasPergunta = quebrar(pergunta, 62);
  const alturaPergunta = 26 + linhasPergunta.length * 20;
  corpo += `<rect x="330" y="${y}" width="500" height="${alturaPergunta}" rx="14" fill="#0b5cad"/>`;
  linhasPergunta.forEach((linha, i) => {
    corpo += `<text x="350" y="${y + 30 + i * 20}" font-size="15" fill="#ffffff">${escaparXml(linha)}</text>`;
  });
  y += alturaPergunta + 12;

  const linhasResposta = quebrar(resposta.texto, 66);
  const alturaResposta = 44 + linhasResposta.length * 20;
  corpo += `<rect x="30" y="${y}" width="560" height="${alturaResposta}" rx="14" fill="#e8f1f9"/>`;
  linhasResposta.forEach((linha, i) => {
    corpo += `<text x="50" y="${y + 30 + i * 20}" font-size="15" fill="#17222b">${escaparXml(linha)}</text>`;
  });
  corpo += `<text x="50" y="${y + alturaResposta - 12}" font-size="12" font-family="monospace" fill="#084a8c">ferramenta MCP: ${escaparXml(resposta.ferramenta)}</text>`;
  y += alturaResposta + 18;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${y + 10}" viewBox="0 0 ${largura} ${y + 10}">` +
  `<rect width="${largura}" height="${y + 10}" fill="#ffffff"/>${corpo}</svg>\n`;
fs.writeFileSync(path.join(raiz, 'evidencias', 'conversa.svg'), svg);

console.log('Evidências geradas: evidencias/tabelas.md, evidencias/conversa.md, evidencias/conversa.svg');
