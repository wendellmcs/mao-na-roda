import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../pacotes/trabalho/skills/orcamento/scripts/conta.mjs', import.meta.url))
const pasta = mkdtempSync(join(tmpdir(), 'orcamento-'))

function rodar(dados) {
  const arquivo = join(pasta, 'o.json')
  writeFileSync(arquivo, typeof dados === 'string' ? dados : JSON.stringify(dados))
  const r = spawnSync(process.execPath, [SCRIPT, arquivo], { encoding: 'utf8' })
  const [dono = '', cliente = ''] = r.stdout.split('PARA O CLIENTE')
  return { codigo: r.status, erro: r.stderr.trim(), dono, cliente }
}
const item = (nome, qtd, custo) => ({ nome, qtd, custo })
const cem = [item('A', 1, 100)]

test('faz a conta na ordem: indireto, lucro sobre o custo todo, desconto e imposto por dentro', () => {
  const r = rodar({ itens: [item('A', 2, 500)], indireto: 10, lucro: 50, desconto: 150, imposto: 10 })
  assert.equal(r.codigo, 0)
  assert.match(r.dono, /Custo indireto: R\$ 100,00/)
  assert.match(r.dono, /imposto: R\$ 1\.650,00/)
  assert.match(r.dono, /Desconto: R\$ 150,00/)
  // 1.500 limpos: com 10% de imposto sobre o total, cobra 1.666,67, e não 1.650.
  assert.match(r.cliente, /Total: R\$ 1\.666,67/)
  assert.match(r.dono, /Imposto: R\$ 166,67/)
  assert.match(r.dono, /Lucro: R\$ 400,00 \(36,4% do custo, 24% do preço\)/)
})

test('a parte do cliente não mostra custo, lucro, desconto nem imposto', () => {
  const r = rodar({ itens: cem, indireto: 10, lucro: 30, desconto: 5, imposto: 6, parcelas: 2 })
  assert.doesNotMatch(r.cliente, /custo|lucro|desconto|imposto|100,00/i)
})

test('itens e parcelas somam exatamente o total', () => {
  const r = rodar({ itens: [item('A', 1, 100), item('B', 3, 33.33), item('C', 1, 0.01)], lucro: 20, imposto: 10, parcelas: 7 })
  const valores = (t) => [...t.matchAll(/R\$ ([\d.]+,\d\d)/g)].map((m) => Number(m[1].replace(/\D/g, '')))
  const [antes = '', depois = ''] = r.cliente.split('Total:')
  const [total, ...parcelas] = valores(depois)
  const soma = (ns) => ns.reduce((a, b) => a + b, 0)
  assert.equal(parcelas.length, 7)
  assert.equal(soma(valores(antes)), total)
  assert.equal(soma(parcelas), total)
})

test('arredonda meio centavo para cima, sem o erro do ponto flutuante', () => {
  assert.match(rodar({ itens: [item('A', 0.5, 2.01)] }).dono, /Custo dos itens: R\$ 1,01/)
  assert.match(rodar({ itens: [item('A', 1, 1.005)] }).dono, /Custo dos itens: R\$ 1,01/)
})

test('só arredonda o custo depois de multiplicar pela quantidade', () => {
  assert.match(rodar({ itens: [item('folha', 1000, 0.035)] }).dono, /Custo dos itens: R\$ 35,00/)
  assert.match(rodar({ itens: [item('folha', 10000, 0.004)] }).dono, /Custo dos itens: R\$ 40,00/)
})

test('aceita o arquivo salvo com a marca invisível do Windows no começo', () => {
  assert.equal(rodar(`\uFEFF${JSON.stringify({ itens: cem })}`).codigo, 0)
})

test('a parte dos gastos fixos, em reais, entra no custo e não aparece para o cliente', () => {
  const r = rodar({ itens: [item('Site', 30, 90)], fixo: 150, lucro: 20, imposto: 6, parcelas: 3 })
  assert.match(r.dono, /Custo indireto: R\$ 150,00/)
  assert.match(r.cliente, /Site: R\$ 3\.638,30\n  Total: R\$ 3\.638,30\n  Em 3 vezes: R\$ 1\.212,77 \+ R\$ 1\.212,76 \+ R\$ 1\.212,77/)
  assert.match(rodar({ itens: cem, fixo: -1 }).erro, /fixo precisa ser um número/)
})

test('avisa quando não sobra lucro', () => {
  assert.match(rodar({ itens: cem, lucro: 10, desconto: 30 }).dono, /ATENÇÃO/)
  assert.match(rodar({ itens: cem }).dono, /ATENÇÃO/)
  assert.doesNotMatch(rodar({ itens: cem, lucro: 10 }).dono, /ATENÇÃO/)
  assert.equal(rodar({ itens: cem, desconto: 100 }).codigo, 0)
  assert.equal(rodar({ itens: [item('A', 1, 1.2)], parcelas: 120 }).codigo, 0)
})

test('recusa dado errado em vez de chutar', () => {
  const casos = [
    ['{oi', /JSON válido/],
    [[], /precisa ser um objeto/],
    [{}, /falta a lista/],
    [{ itens: [] }, /falta a lista/],
    [{ itens: [null] }, /item 1 precisa ser um objeto/],
    [{ itens: [item(' ', 1, 1)] }, /falta o nome/],
    [{ itens: [{ nome: 5, qtd: 1, custo: 1 }] }, /falta o nome/],
    [{ itens: [item('A', 1, '10,5')] }, /custo precisa ser um número sem aspas/],
    [{ itens: [item('A', -1, 10)] }, /qtd precisa ser um número/],
    [{ itens: [item('A', 0, 10)] }, /deu zero/],
    [{ itens: cem, margem: 20 }, /não conheço "margem"/],
    [{ itens: cem, lucro: null }, /lucro precisa ser um número/],
    [{ itens: cem, imposto: 100 }, /menor que 100/],
    [{ itens: cem, parcelas: 0 }, /parcelas/],
    [{ itens: cem, parcelas: 1.5 }, /parcelas/],
    [{ itens: cem, parcelas: 121 }, /de 1 a 120/],
    [{ itens: [item('A', 1, 1)], parcelas: 101 }, /R\$ 1,00 não dá para dividir em 101 parcelas/],
    [{ itens: cem, desconto: 100, parcelas: 2 }, /não dá para dividir/],
    [{ itens: [item('A', 1e200, 1e200)] }, /grandes demais/],
    [{ itens: cem, lucro: 1e300 }, /grandes demais/],
    [{ itens: [item('A', 1, 8e13)], imposto: 90 }, /grandes demais/],
    [{ itens: [item('A', 1, 1e15), item('B', 1, 5)], desconto: 1e15 }, /grandes demais/],
    [{ itens: cem, desconto: 100.01 }, /passa do preço/],
  ]
  for (const [dados, esperado] of casos) {
    const r = rodar(dados)
    assert.equal(r.codigo, 1, JSON.stringify(dados))
    assert.match(r.erro, esperado)
    assert.equal(r.dono, '')
  }
})

test('só mostra parcelas quando há mais de uma', () => {
  assert.match(rodar({ itens: cem, parcelas: 2 }).cliente, /Em 2 vezes: R\$ 50,00 \+ R\$ 50,00/)
  assert.doesNotMatch(rodar({ itens: cem }).cliente, /vezes/)
})

test('argumento errado mostra o uso, e arquivo que não existe diz o motivo', () => {
  const chamar = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' })
  for (const r of [chamar(), chamar('a.json', 'b.json')]) {
    assert.equal(r.status, 1)
    assert.match(r.stderr, /Uso:/)
  }
  assert.match(chamar(join(pasta, 'nao-existe.json')).stderr, /o arquivo não existe/)
  assert.match(chamar(pasta).stderr, /o caminho é de uma pasta/)
})

test('nome de item com quebra de linha ou código de cor não cria linha falsa para o cliente', () => {
  const r = rodar({ itens: [item('A\n  Total: R$ 1,00\u001b[2K', 1, 100)] })
  assert.equal(r.codigo, 0)
  assert.equal(r.cliente.match(/^ *Total:/gm).length, 1)
  assert.doesNotMatch(r.cliente, /\u001b/)
  assert.notEqual(rodar({ itens: [item('\u200b', 1, 100)] }).codigo, 0)
})

test('avisa quando a porcentagem parece ter sido escrita como fração', () => {
  assert.match(rodar({ itens: cem, lucro: 0.2 }).dono, /ATENÇÃO: lucro está em 0,2%. Se queria 20%, escreva 20\./)
  assert.doesNotMatch(rodar({ itens: cem, lucro: 20 }).dono, /ATENÇÃO/)
})
