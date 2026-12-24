#!/usr/bin/env node
// Compara o extrato do banco (OFX ou CSV) com o controle da pessoa (CSV). Só lê os arquivos.
// Saída 0: leu tudo. 1: não deu para comparar. 3: comparou, mas alguma linha não foi lida.
import { readFileSync } from 'node:fs'

const USO = 'Uso: node conciliar.mjs <extrato.ofx ou .csv> <controle.csv> [--dias 3] [--taxa 6]\n--dias: distância máxima entre as datas. --taxa: desconto máximo da maquininha, em %.'
const DIA = 864e5
// Palavras que aparecem em quase todo lançamento e não provam que dois são o mesmo.
const COMUNS = new Set('para pagamento recebimento recebido recebida enviado enviada transferencia transf compra venda cartao debito credito conta banco boleto parcela'.split(' '))

const reais = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/gu, ' ')
const dataBr = (d) => new Date(d * DIA).toISOString().slice(0, 10).split('-').reverse().join('/')
const limpo = (t) => t.replace(/[\p{Cc}\p{Cf}]+/gu, ' ').replace(/\s+/gu, ' ').trim().slice(0, 80)
const simples = (t) => limpo(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const soma = (ls) => ls.reduce((a, l) => a + l.valor, 0)

function lerTexto(arquivo) {
  let bytes
  try {
    bytes = readFileSync(arquivo)
  } catch (e) {
    throw new Error(`não consegui abrir ${arquivo}: ${e.code === 'ENOENT' ? 'o arquivo não existe' : e.code === 'EISDIR' ? 'é uma pasta' : 'confira a permissão'}.`)
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes) // banco brasileiro ainda exporta assim
  }
}

function lerData(t) {
  const br = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/u.exec(t.trim())
  const iso = /^(\d{4})-?(\d{2})-?(\d{2})/u.exec(t.trim())
  if (!br && !iso) return null
  const [a, m, d] = br ? [br[3].length === 2 ? 2000 + Number(br[3]) : Number(br[3]), Number(br[2]), Number(br[1])] : iso.slice(1).map(Number)
  const quando = new Date(Date.UTC(a, m - 1, d))
  return quando.getUTCMonth() === m - 1 ? quando.getTime() / DIA : null
}

// Aceita 1.234,56 | 1234,56 | 1234.56 | 1,234.56 | R$ -10,00 | (10,00) | 10,00 D. Na dúvida devolve null.
function lerValor(t) {
  const s = t.replace(/R\$|\s/gu, '').replace(/[−–]/gu, '-')
  const negativo = /^-|-$|^\(.*\)$|D$/iu.test(s)
  const n = s.replace(/^\(|\)$/gu, '').replace(/^[+-]|[+-]$|[CD]$/giu, '')
  let numero
  if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/u.test(n)) numero = Number(n.replaceAll('.', '').replace(',', '.'))
  else if (/^(\d+|\d{1,3}(,\d{3})+)\.\d{1,2}$/u.test(n)) numero = Number(n.replaceAll(',', ''))
  else return null
  const centavos = Math.round(numero * 100)
  return negativo ? -centavos : centavos
}

function lerOfx(texto) {
  return texto.split(/<STMTTRN>/iu).slice(1).map((bloco, i) => {
    const campo = (nome) => new RegExp(`<${nome}>([^<\\r\\n]*)`, 'iu').exec(bloco)?.[1].trim() ?? ''
    const quantia = campo('TRNAMT').replace(',', '.')
    const valor = /^[+-]?\d+(\.\d+)?$/u.test(quantia) ? Math.round(Number(quantia) * 100) : null
    const desc = limpo([campo('NAME'), campo('MEMO')].filter(Boolean).join(' ').replaceAll('&amp;', '&'))
    return { onde: `lançamento ${i + 1}`, dia: lerData(campo('DTPOSTED')), valor, desc, bruto: limpo(`data "${campo('DTPOSTED')}", valor "${campo('TRNAMT')}" ${desc}`) }
  })
}

function separar(texto, sep) {
  const linhas = [['']]
  let aspas = false
  let numero = 1
  let abriu = 0
  let quebrada = 0 // linha da primeira aspa sem par: dali em diante a leitura engoliria lançamentos
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    const linha = linhas.at(-1)
    if (aspas && c === '"' && texto[i + 1] === '"') linha[linha.length - 1] += texto[i++]
    else if (c === '"' && (aspas || linha.at(-1) === '')) {
      if (!aspas) abriu = numero
      else if (![sep, '\r', '\n', undefined].includes(texto[i + 1])) quebrada ||= abriu
      aspas = !aspas
    }
    else if (!aspas && c === sep) linha.push('')
    else if (!aspas && c === '\n') linhas.push([''])
    else if (c !== '\r') linha[linha.length - 1] += c
    if (c === '\n') numero++
  }
  return { linhas, quebrada: quebrada || (aspas ? abriu : 0) }
}

const COLUNAS = { dia: /^(data|dt|date)\b/u, valor: /^(valor|quantia|amount)/u, entrou: /^(credito|entrada)/u, saiu: /^(debito|saida)/u, tipo: /^(tipo|natureza|d\/c|c\/d)/u, desc: /^(descricao|historico|lancamento|memo|titulo|title|estabelecimento|detalhe)/u }

function lerCsv(texto) {
  for (const sep of [';', '\t', ',']) {
    const { linhas, quebrada } = separar(texto, sep)
    const topo = linhas.slice(0, 40).findIndex((l) => {
      const nomes = l.map(simples)
      return nomes.some((n) => COLUNAS.dia.test(n)) && nomes.some((n) => COLUNAS.valor.test(n) || COLUNAS.entrou.test(n) || COLUNAS.saiu.test(n))
    })
    if (topo < 0) continue
    if (quebrada) throw new Error(`a linha ${quebrada} tem uma aspa (") sem par, e o que vem depois dela se perderia. Apague a aspa e rode de novo.`)
    const nomes = linhas[topo].map(simples)
    const col = Object.fromEntries(Object.entries(COLUNAS).map(([k, r]) => [k, nomes.findIndex((n) => r.test(n))]))
    const corpo = linhas.slice(topo + 1)
    // Sem nenhum sinal de menos no arquivo, só a coluna de tipo diz o que é saída.
    const temSinal = corpo.some((l) => lerValor(l[col.valor] ?? '') < 0 && !eSaldo(l[col.desc] ?? ''))
    return corpo.flatMap((l, i) => {
      if (l.every((c) => !c.trim())) return []
      const celula = (k) => (l[col[k]] ?? '').trim()
      let valor
      let tipoNovo
      if (col.valor >= 0) {
        valor = lerValor(celula('valor'))
        const tipo = simples(celula('tipo'))
        if (valor !== null && /^(sai|debito|despesa|gasto|pago|d$)/u.test(tipo)) valor = -Math.abs(valor)
        else if (!temSinal && !/^(entr|credito|receita|recebi|c$)/u.test(tipo)) tipoNovo = limpo(celula('tipo'))
      } else {
        const [entrou, saiu] = ['entrou', 'saiu'].map((k) => (celula(k) ? lerValor(celula(k)) : 0))
        valor = entrou === null || saiu === null || (!celula('entrou') && !celula('saiu')) ? null : Math.abs(entrou) - Math.abs(saiu)
      }
      return [{ onde: `linha ${topo + i + 2}`, dia: lerData(celula('dia')), valor, desc: limpo(celula('desc')), bruto: limpo(l.join(' ')), tipoNovo }]
    })
  }
  throw new Error('não achei o cabeçalho. O CSV precisa de uma coluna "data" e de uma "valor" (ou "entrada" e "saída").')
}

// "Saldo final do dia" é linha do banco; "Saldo final do serviço" é um pagamento. Só vale se todas as palavras são de banco.
const SALDO = /^saldo( (anterior|inicial|final|atual|total|parcial|disponivel|bloqueado|em|na|no|de|do|da|dia|mes|periodo|conta|corrente|c|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))*$/u
const eSaldo = (desc) => SALDO.test(simples(desc).replace(/[^a-z]+/gu, ' ').trim())

function ler(arquivo) {
  const texto = lerTexto(arquivo)
  const todas = /<(OFX|STMTTRN)>/iu.test(texto) ? lerOfx(texto) : lerCsv(texto)
  const uteis = todas.filter((l) => !eSaldo(l.desc) && l.valor !== 0)
  const naoLidas = uteis.filter((l) => l.dia === null || l.valor === null)
  const boas = uteis.filter((l) => !naoLidas.includes(l))
  if (!boas.length) {
    const [ruim] = naoLidas
    const motivo = ruim ? `Não entendi ${ruim.onde}: ${ruim.bruto}. A data precisa ter dia, mês e ano, e o valor precisa ser um número.` : todas.length ? 'Só há linhas de saldo ou de valor zero.' : 'O arquivo não tem movimento: confira o período que você exportou.'
    throw new Error(`não li nenhum lançamento em ${arquivo}. ${motivo}`)
  }
  return { boas, naoLidas, puladas: todas.filter((l) => !uteis.includes(l)) }
}

function comuns(a, b) {
  const palavras = (l) => new Set(simples(l.desc).split(/[^a-z0-9]+/u).filter((p) => p.length > 3 && !COMUNS.has(p)))
  const deB = palavras(b)
  return [...palavras(a)].filter((p) => deB.has(p)).length
}

// Até duas combinações de 2 a 4 lançamentos que somam o alvo: com duas, não dá para saber qual é a certa.
function combinacoes(alvo, itens) {
  const achadas = []
  const descer = (inicio, falta, escolhidos) => {
    if (falta === 0) achadas.push(escolhidos)
    if (escolhidos.length === 4) return
    for (let i = inicio; i < itens.length && achadas.length < 2; i++) descer(i + 1, falta - itens[i].valor, [...escolhidos, itens[i]])
  }
  descer(0, alvo, [])
  return achadas
}

function conciliar(banco, controle, dias, taxa) {
  const usados = new Set()
  const livres = (ls) => ls.filter((l) => !usados.has(l))
  const longe = (a, b) => Math.abs(a.dia - b.dia)
  const pares = []
  const guardar = (tipo, b, c) => {
    for (const l of [...b, ...c]) usados.add(l)
    pares.push({ tipo, b, c })
  }
  // Um para um. Primeiro quem tem mais palavras em comum na descrição; entre iguais, a data mais próxima.
  const umPorUm = (tipo, serve) => {
    const possiveis = livres(banco).flatMap((b) => livres(controle).filter((c) => longe(b, c) <= dias && serve(b, c)).map((c) => ({ b, c, longe: longe(b, c), comuns: comuns(b, c) })))
    possiveis.sort((x, y) => y.comuns - x.comuns || x.longe - y.longe)
    for (const nivel of new Set(possiveis.map((p) => p.comuns))) {
      const deste = possiveis.filter((p) => p.comuns === nivel && !usados.has(p.b) && !usados.has(p.c))
      const opcoes = Map.groupBy(deste, (p) => p.b)
      const par = new Map() // controle -> banco
      const comPar = new Set()
      for (const { b, c } of deste) {
        if (par.has(c) || comPar.has(b)) continue
        par.set(c, b)
        comPar.add(b)
      }
      // Quem sobrou tenta tomar o par de outro que tenha para onde ir: assim ninguém fica sem par à toa.
      const encaixar = (b, vistos) => opcoes.get(b).some(({ c }) => {
        if (vistos.has(c)) return false
        vistos.add(c)
        if (par.has(c) && !encaixar(par.get(c), vistos)) return false
        par.set(c, b)
        return true
      })
      for (const b of opcoes.keys()) if (!comPar.has(b)) encaixar(b, new Set())
      for (const [c, b] of par) {
        // Com outro candidato de mesmo valor e nome igualmente parecido, o par é só um palpite pela data.
        const outro = (p) => (p.b === b ? simples(p.c.desc) !== simples(c.desc) : p.c === c && simples(p.b.desc) !== simples(b.desc))
        guardar(tipo === 'certo' && deste.some(outro) ? 'mesmo valor, mas havia outro igual por perto' : tipo, [b], [c])
      }
    }
  }
  const agrupar = (um, muitos, tipo, montar) => {
    for (const u of livres(um)) {
      const perto = livres(muitos).filter((m) => longe(u, m) <= dias && Math.sign(m.valor) === Math.sign(u.valor) && Math.abs(m.valor) < Math.abs(u.valor))
      // atalho: olha os 20 mais próximos e avisa. limite: repasse com mais de 20 vendas em volta. trocar quando: aparecer um caso real.
      if (perto.length > 20) u.nota = 'só testei somas com os 20 mais próximos na data'
      const achadas = combinacoes(u.valor, perto.sort((x, y) => longe(u, x) - longe(u, y)).slice(0, 20))
      if (achadas.length === 1) guardar(tipo, ...montar(u, achadas[0]))
      else if (achadas.length) u.nota = 'mais de uma soma possível, confira à mão'
    }
  }
  umPorUm('certo', (b, c) => b.valor === c.valor)
  agrupar(banco, controle, 'um no banco, vários no controle', (u, ms) => [[u], ms])
  agrupar(controle, banco, 'vários no banco, um no controle', (u, ms) => [ms, [u]])
  umPorUm('desconto de taxa', (b, c) => c.valor > b.valor && (c.valor - b.valor) * 100 <= taxa * c.valor)
  umPorUm('valor diferente', (b, c) => Math.sign(b.valor) === Math.sign(c.valor) && comuns(b, c) > 0)
  return { pares, soBanco: livres(banco), soControle: livres(controle) }
}

function argumentos(args) {
  const arquivos = []
  const opcoes = { dias: 3, taxa: 6 }
  for (let i = 0; i < args.length; i++) {
    const nome = args[i].replace(/^--/u, '')
    if (!args[i].startsWith('--')) arquivos.push(args[i])
    else if (!Object.hasOwn(opcoes, nome) || !/^\d+(\.\d+)?$/u.test(args[i + 1] ?? '')) throw new Error(USO)
    else opcoes[nome] = Number(args[++i])
  }
  if (arquivos.length !== 2) throw new Error(USO)
  return [...arquivos, opcoes]
}

try {
  const [arqBanco, arqControle, { dias, taxa }] = argumentos(process.argv.slice(2))
  const lados = { Banco: ler(arqBanco), Controle: ler(arqControle) }
  const { Banco: banco, Controle: controle } = lados
  const { pares, soBanco, soControle } = conciliar(banco.boas, controle.boas, dias, taxa)
  const linha = (l) => `${dataBr(l.dia)}  ${reais(l.valor)}  ${l.desc || '(sem descrição)'}${l.nota ? `  [${l.nota}]` : ''}`
  const lista = (titulo, itens) => console.log(`\n${titulo}: ${itens.length || 'nada'}${itens.map((i) => `\n  ${i}`).join('')}`)

  console.log('O QUE EU LI (confira com os arquivos)')
  for (const [nome, { boas, puladas }] of Object.entries(lados)) {
    const ds = boas.map((l) => l.dia).sort((a, b) => a - b)
    console.log(`  ${nome}: ${boas.length} lançamentos, de ${dataBr(ds[0])} a ${dataBr(ds.at(-1))}. Entrou ${reais(soma(boas.filter((l) => l.valor > 0)))}, saiu ${reais(soma(boas.filter((l) => l.valor < 0)))}.${puladas.length ? ` Pulei ${puladas.length} de saldo ou valor zero: ${[...new Set(puladas.map((l) => l.desc || '(sem descrição)'))].join(', ')}.` : ''}`)
    const tipos = [...new Set(boas.map((l) => l.tipoNovo).filter(Boolean))]
    if (tipos.length) console.log(`  ${nome}: ATENÇÃO, contei como entrada o que tem tipo ${tipos.join(', ')}. Se algum for saída, troque por "saída" e rode de novo.`)
  }
  const naoLidas = Object.entries(lados).flatMap(([nome, l]) => l.naoLidas.map((n) => `${nome}, ${n.onde}: ${n.bruto}`))
  if (naoLidas.length) lista('NÃO CONSEGUI LER (resolva antes de confiar no resto)', naoLidas)

  const provaveis = pares.filter((p) => p.tipo !== 'certo')
  console.log(`\nBateram: ${pares.length - provaveis.length}`)
  lista('PROVÁVEIS, para confirmar', provaveis.map((p) => `${p.tipo}${soma(p.b) === soma(p.c) ? '' : `, diferença de ${reais(soma(p.b) - soma(p.c))}`}${p.b.map((l) => `\n    banco     ${linha(l)}`).join('')}${p.c.map((l) => `\n    controle  ${linha(l)}`).join('')}`))
  lista('SÓ NO BANCO', soBanco.map(linha))
  const fim = Math.max(...banco.boas.map((l) => l.dia))
  const comeco = Math.min(...banco.boas.map((l) => l.dia))
  lista('SÓ NO CONTROLE', soControle.map((l) => {
    const dobro = controle.boas.some((o) => o !== l && o.dia === l.dia && o.valor === l.valor && simples(o.desc) === simples(l.desc))
    const nota = dobro ? 'pode estar lançado em dobro' : l.dia > fim ? 'depois do fim do extrato' : l.dia < comeco ? 'antes do começo do extrato' : l.nota
    return linha({ ...l, nota })
  }))

  if (soBanco.length && soControle.length) console.log('\nSó testo somas de 2 a 4 lançamentos. Um repasse de 5 vendas ou mais fica nas sobras dos dois lados.')

  const nosPares = soma(pares.flatMap((p) => p.b)) - soma(pares.flatMap((p) => p.c))
  console.log(`\nDIFERENÇA (banco menos controle): ${reais(soma(banco.boas) - soma(controle.boas))}`)
  console.log(`  só no banco ${reais(soma(soBanco))}, menos só no controle ${reais(soma(soControle))}, mais diferenças nos prováveis ${reais(nosPares)}`)
  if (naoLidas.length) process.exitCode = 3
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
