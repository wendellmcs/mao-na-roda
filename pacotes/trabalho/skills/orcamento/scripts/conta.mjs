#!/usr/bin/env node
// Faz a conta de um orçamento, em centavos. Lê um JSON e mostra duas partes: a do dono e a do cliente.
// No JSON, "indireto", "lucro" e "imposto" são porcentagens; "custo", "fixo" e "desconto" são em reais.
import { readFileSync } from 'node:fs'

const USO = 'Uso: node conta.mjs <arquivo.json>\nindireto, lucro e imposto em %; custo, fixo e desconto em reais.'
const PADRAO = { indireto: 0, fixo: 0, lucro: 0, desconto: 0, imposto: 0, parcelas: 1 }
const MAX_PARCELAS = 120
const LEITURA = {
  ENOENT: 'o arquivo não existe, confira o caminho',
  EISDIR: 'o caminho é de uma pasta, informe o arquivo',
  EACCES: 'falta permissão para abrir o arquivo',
}

// O toFixed tira o ruído do ponto flutuante antes de arredondar (1.005 * 100 = 100.49999999999999).
const cent = (n) => Math.round(Number(n.toFixed(6)))
const reais = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/gu, ' ')
const somar = (ns) => ns.reduce((a, b) => a + b, 0)
// Divide sem perder centavo: a soma das partes é sempre o total.
function repartir(total, pesos) {
  const soma = somar(pesos)
  let acumulado = 0
  let dado = 0
  return pesos.map((p) => {
    acumulado += p
    const ate = cent((total * acumulado) / soma)
    const parte = ate - dado
    dado = ate
    return parte
  })
}

function conferir(objeto, campos, onde) {
  if (typeof objeto !== 'object' || objeto === null || Array.isArray(objeto)) throw new Error(`${onde} precisa ser um objeto.`)
  for (const chave of Object.keys(objeto)) if (!campos.includes(chave)) throw new Error(`${onde}: não conheço "${chave}". Aceito: ${campos.join(', ')}.`)
}
function numero(valor, nome) {
  if (!Number.isFinite(valor) || valor < 0) throw new Error(`${nome} precisa ser um número sem aspas, zero ou mais, com ponto no lugar da vírgula.`)
  return valor
}

function ler(arquivo) {
  let dados
  try {
    dados = JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/u, ''))
  } catch (e) {
    const motivo = e instanceof SyntaxError ? 'o conteúdo não é um JSON válido' : (LEITURA[e.code] ?? `o sistema recusou a leitura (${e.code}), confira o arquivo`)
    throw new Error(`não consegui ler ${arquivo}: ${motivo}.`)
  }
  conferir(dados, ['itens', ...Object.keys(PADRAO)], 'o orçamento')
  if (!Array.isArray(dados.itens) || !dados.itens.length) throw new Error('falta a lista "itens".')
  const itens = dados.itens.map((item, i) => {
    const onde = `item ${i + 1}`
    conferir(item, ['nome', 'qtd', 'custo'], onde)
    // Quebra de linha ou código de cor no nome faria aparecer um total falso na parte do cliente.
    const nome = typeof item.nome === 'string' ? item.nome.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').trim() : ''
    if (!nome) throw new Error(`${onde}: falta o nome.`)
    return { nome, custo: cent(numero(item.qtd, `${onde}, qtd`) * numero(item.custo, `${onde}, custo`) * 100) }
  })
  const ajustes = Object.fromEntries(Object.entries(PADRAO).map(([k, v]) => [k, numero(k in dados ? dados[k] : v, k)]))
  if (ajustes.imposto >= 100) throw new Error('imposto precisa ser menor que 100.')
  if (!Number.isInteger(ajustes.parcelas) || ajustes.parcelas < 1 || ajustes.parcelas > MAX_PARCELAS) throw new Error(`parcelas precisa ser um número inteiro de 1 a ${MAX_PARCELAS}.`)
  return { itens, ...ajustes }
}

try {
  const [arquivo, ...sobra] = process.argv.slice(2)
  if (!arquivo || sobra.length) throw new Error(USO)
  const o = ler(arquivo)
  const direto = somar(o.itens.map((i) => i.custo))
  if (!direto) throw new Error('a soma dos custos deu zero: não há o que calcular.')
  const indireto = cent((direto * o.indireto) / 100) + cent(o.fixo * 100)
  const custo = direto + indireto
  const cheio = custo + cent((custo * o.lucro) / 100)
  const desconto = cent(o.desconto * 100)
  if (desconto > cheio) throw new Error(`o desconto passa do preço (${reais(cheio)}).`)
  const liquido = cheio - desconto
  // O imposto incide sobre o valor cobrado, que já o inclui. Somar a porcentagem por cima faria faltar dinheiro.
  const total = cent(liquido / (1 - o.imposto / 100))
  if (![cheio, total].every(Number.isSafeInteger)) throw new Error('os valores são grandes demais para uma conta exata.')
  if (o.parcelas > 1 && total < o.parcelas) throw new Error(`${reais(total)} não dá para dividir em ${o.parcelas} parcelas.`)
  const ganho = liquido - custo
  const pct = (parte, todo) => `${((100 * parte) / todo).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

  console.log('SÓ PARA VOCÊ')
  console.log(`  Custo dos itens: ${reais(direto)}`)
  console.log(`  Custo indireto: ${reais(indireto)}`)
  console.log(`  Preço antes do desconto e do imposto: ${reais(cheio)}`)
  console.log(`  Desconto: ${reais(desconto)}`)
  console.log(`  Imposto: ${reais(total - liquido)}`)
  console.log(`  Lucro: ${reais(ganho)}${total ? ` (${pct(ganho, custo)} do custo, ${pct(ganho, total)} do preço)` : ''}`)
  const virgula = (n) => String(Number(n.toFixed(4))).replace('.', ',')
  for (const k of ['indireto', 'lucro', 'imposto']) if (o[k] > 0 && o[k] < 1) console.log(`  ATENÇÃO: ${k} está em ${virgula(o[k])}%. Se queria ${virgula(o[k] * 100)}%, escreva ${Number((o[k] * 100).toFixed(4))}.`)
  if (ganho <= 0) console.log('  ATENÇÃO: com esse preço, não sobra lucro.')
  console.log('\nPARA O CLIENTE')
  const precos = repartir(total, o.itens.map((i) => i.custo))
  o.itens.forEach((item, i) => console.log(`  ${item.nome}: ${reais(precos[i])}`))
  console.log(`  Total: ${reais(total)}`)
  if (o.parcelas > 1) console.log(`  Em ${o.parcelas} vezes: ${repartir(total, Array(o.parcelas).fill(1)).map(reais).join(' + ')}`)
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
