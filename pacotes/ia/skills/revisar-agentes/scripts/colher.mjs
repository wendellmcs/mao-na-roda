#!/usr/bin/env node
// Lê as conversas gravadas pelo Claude Code e mostra onde os agentes tropeçaram. Só lê; não usa rede nem modelo.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { parseArgs } from 'node:util'

const USO = 'Uso: node colher.mjs [--dias 7] [--projeto <trecho do caminho>] [--limite 15] [--pasta <pasta das conversas>]'

// Nome de segredo seguido de : ou =, ou opção de comando (--token valor). Dentro de JSON a aspa vem como \".
const NOME = '(?:senha|password|passwd|token|secret|segredo|api[_-]?key|chave|[a-z_]{1,40}_key)[\\w-]{0,40}'
const ANTES = `(${NOME}\\\\*["']?\\s*[:=]\\s*|--?[a-z-]{0,30}${NOME}\\s+)`
const SEGREDOS = [
  [/(?<![\d.])\d{3}[. ]?\d{3}[. ]?\d{3}[- ]?\d{2}(?!\d)/g, '<cpf>'],
  [/(?<![A-Z\d])[A-Z\d]{2}\.[A-Z\d]{3}\.[A-Z\d]{3}\/[A-Z\d]{4}-\d{2}(?!\d)|(?<!\d)\d{14}(?!\d)/g, '<cnpj>'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY[A-Z ]*-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY[A-Z ]*-----|$)/g, '<segredo>'],
  [/\b(hf|npm|sbp|dop_v1|shpat)_[A-Za-z0-9]{12,}|\bSG\.[\w-]{12,}(\.[\w-]+)?|\bya29\.[\w-]{12,}|\bGOCSPX-[\w-]{8,}|\b\d{8,10}:AA[\w-]{30,}|hooks\.slack\.com\/services\/\S+/g, '<segredo>'],
  [/\b(senha|password|passwd|pin|token|chave)((?:\s+[\p{L}]{1,12}){0,3}\s*(?:é|eh|is|[:=])\s*)[^\s"'\\]+/giu, '$1$2<segredo>'],
  [/((?:[_-]|\b)(?:pass|pwd|passphrase|credentials?|credencia(?:l|is))\\*["']?\s*[:=]\s*\\*["']?)[^\s"'\\]+/gi, '$1<segredo>'],
  [/\b((?:Proxy-)?Authorization|(?:Set-)?Cookie)(\\*["']?\s*:\s*)[^"'\\\r\n]+/gi, '$1$2<segredo>'],
  [/((?:mysql|mysqldump|mariadb)\b[^|;&\n]{0,200}?\s-p|sshpass\s+-p\s*)[^\s"'\\]+/g, '$1<segredo>'],
  [/(\s-u[^\s:"'\\]+:)[^\s"'\\]+/g, '$1<segredo>'],
  [/(:\/\/[^\s:/@]{0,100}:)[^\s"']{1,300}@/g, '$1<segredo>@'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g, '<segredo>'],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '<cpf>'],
  [/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g, '<cnpj>'],
  [/\b(sk|pk|rk|ghp|gho|ghs|ghu|github_pat|glpat|xox[abprs]|re|whsec|sb_secret)[-_][A-Za-z0-9_-]{12,}/g, '<segredo>'],
  [/\b(AKIA|ASIA)[A-Z0-9]{16}\b/g, '<segredo>'],
  [/\bAIza[A-Za-z0-9_-]{30,}/g, '<segredo>'],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(\.[A-Za-z0-9_-]*)?/g, '<segredo>'],
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, '$1 <segredo>'],
  [/(:\/\/[^\s:/@]+:)[^\s@]+@/g, '$1<segredo>@'],
  [new RegExp(`${ANTES}(\\\\*["'])[\\s\\S]{1,500}?(?<!\\\\)\\2`, 'gi'), '$1<segredo>'],
  [new RegExp(`${ANTES}(\\\\*["']?)(?:[^\\s"'\\\\]|\\\\+["' ]?)+`, 'gi'), '$1$2<segredo>'],
  [/(\s(?:-u|--user)[\s=]+\\*["']?[^\s:"'\\]+:)[^\s"'\\]+/g, '$1<segredo>'],
  [/(?<![\p{L}\d._%+-])[\p{L}\d._%+-]{1,64}(?:@|%40)[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,}/gu, '<email>'],
]
const limpar = (t) => SEGREDOS.reduce((s, [de, para]) => s.replace(de, para), t)
const curto = (t, n) => {
  const s = limpar(t).replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ').trim()
  return s.length > n ? `${s.slice(0, n)}…` : s
}
const texto = (c) =>
  typeof c === 'string' ? c : Array.isArray(c) ? c.filter((b) => b?.type === 'text').map((b) => b.text).join('\n') : ''

// O mesmo erro em arquivos e linhas diferentes tem de virar a mesma linha.
const assinatura = (ferramenta, erro) =>
  `${ferramenta}: ${curto(erro, 400)
    .replace(/(["'`]).*?\1/g, '…')
    .replace(/(?:~|\.{0,2})?\/[^\s:,)]+/g, '<caminho>')
    .replace(/\b[0-9a-f]{7,}\b/gi, '<id>')
    .replace(/\d+/g, 'N')
    .slice(0, 110)}`

function pedidoHumano(o) {
  if (o.type !== 'user' || o.isMeta || o.isSidechain || o.isCompactSummary || o.promptSource === 'system') return ''
  const c = o.message?.content
  if (Array.isArray(c) && c.some((b) => b?.type === 'tool_result')) return ''
  const t = texto(c).replace(/<(system-reminder|ide_[a-z_]+)\b[^>]*>[\s\S]*?<\/\1>/g, '').trim()
  return /^(<|\[Request interrupted|This session is being continued|Caveat:)/.test(t) ? '' : t
}

// Palpite: pega só o começo que costuma ser correção. "Não precisa" e "não consigo ligar" são conversa comum.
const CORRECAO =
  /^(n[aã]o[ ,]+(era|é|foi|fiz|ficou|deu certo|funciona|funcionou|respondeu|pedi|mandei|quero isso)(?![a-zà-ú])|n[aã]o[!.]|errad[oa]|est[aá] errad|de novo|eu (j[aá] )?(disse|falei|pedi)|(voc[eê]|vc) (n[aã]o|esqueceu|errou)|pare\b|desfa[zç])/i

// A pessoa negou o pedido de usar a ferramenta: é sinal de correção, e não erro dela.
const RECUSA = /^The user doesn't want to (proceed with this tool use|take this action)/
// Chamada que nem chegou a rodar porque outra falhou ou chegou mensagem: contar seria culpar duas vezes.
const NAO_RODOU = /^(<tool_use_error>)?(Cancelled:|Sibling tool call errored|This call has not run)/

// O que não abriu: a conversa de um arquivo ruim não pode esconder as outras.
const semAcesso = []
const tentar = (f, caminho) => {
  try {
    return f()
  } catch {
    semAcesso.push(caminho)
  }
}

function lerConversa(arquivo, vistos, desde) {
  const s = {
    id: basename(arquivo, '.jsonl'), arquivo, projeto: '', de: '', pedidos: 0, chamadas: 0, erros: [], correcoes: [], interrompeu: 0, recusas: 0, ilegiveis: 0,
  }
  const linhas = tentar(() => readFileSync(arquivo, 'utf8').split('\n'), arquivo) ?? []
  const chamadas = new Map()
  for (const linha of linhas) {
    if (!linha) continue
    let o
    try {
      o = JSON.parse(linha)
    } catch {
      s.ilegiveis++
      continue
    }
    if (o?.type !== 'user' && o?.type !== 'assistant') continue
    // Conversa retomada copia as linhas antigas para um arquivo novo: conte cada uma só uma vez.
    if (o.uuid) {
      if (vistos.has(o.uuid)) continue
      vistos.add(o.uuid)
    }
    if (typeof o.cwd === 'string') s.projeto ||= o.cwd
    // A chamada de antes do prazo não conta, mas dá nome ao erro que veio depois.
    const noPrazo = !(Date.parse(o.timestamp) < desde)
    for (const b of Array.isArray(o.message?.content) ? o.message.content : []) {
      if (b?.type === 'tool_use') {
        if (noPrazo) s.chamadas++
        chamadas.set(b.id, { nome: b.name, entrada: JSON.stringify(b.input ?? null) })
      }
      if (noPrazo && b?.type === 'tool_result' && b.is_error) {
        const c = chamadas.get(b.tool_use_id) ?? { nome: '?', entrada: String(b.tool_use_id) }
        const erro = texto(b.content) || 'sem mensagem'
        if (RECUSA.test(erro)) s.recusas++
        else if (!NAO_RODOU.test(erro)) s.erros.push({ ...c, erro })
      }
    }
    if (!noPrazo) continue
    if (typeof o.timestamp === 'string') s.de ||= o.timestamp
    if (texto(o.message?.content).startsWith('[Request interrupted')) s.interrompeu++
    const p = pedidoHumano(o)
    if (p) {
      s.pedidos++
      if (CORRECAO.test(p)) s.correcoes.push(curto(p, 140))
    }
  }
  const iguais = new Map()
  for (const e of s.erros) {
    const k = `${e.nome} ${e.entrada}`
    iguais.set(k, [...(iguais.get(k) ?? []), e])
  }
  s.repetidos = [...iguais.values()].filter((l) => l.length > 1)
  return s
}

let op
try {
  op = parseArgs({
    options: {
      dias: { type: 'string', default: '7' },
      limite: { type: 'string', default: '15' },
      projeto: { type: 'string', default: '' },
      pasta: { type: 'string' },
    },
  }).values
  for (const k of ['dias', 'limite']) if (!/^[1-9]\d{0,3}$/.test(op[k])) throw new Error(`--${k} pede um número inteiro de 1 a 9999`)
} catch (e) {
  // Com código, é o parseArgs reclamando em inglês.
  console.error(`Erro: ${e.code ? `opção que não existe ou sem valor: ${/'(-[^'\s]+)/.exec(e.message)?.[1] ?? e.message}` : e.message}\n${USO}`)
  process.exit(2)
}

const pasta = op.pasta ?? join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects')
const desde = Date.now() - Number(op.dias) * 86_400_000
let arquivos
try {
  arquivos = readdirSync(pasta, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(pasta, d.name))
    .flatMap((d) => (tentar(() => readdirSync(d), d) ?? []).filter((f) => f.endsWith('.jsonl')).map((f) => join(d, f)))
    .map((f) => ({ f, quando: tentar(() => statSync(f).mtimeMs, f) }))
    .filter((a) => a.quando >= desde)
    .sort((a, b) => a.quando - b.quando)
    .map((a) => a.f)
} catch (e) {
  console.error(`Erro: não li as conversas em ${pasta} (${e.code ?? e.message}). Se ficam em outro lugar, use --pasta`)
  process.exit(1)
}

const vistos = new Set()
const lidas = arquivos.map((f) => lerConversa(f, vistos, desde))
// Linha ilegível não diz de que projeto é: conta antes do filtro.
const ilegiveis = lidas.reduce((n, s) => n + s.ilegiveis, 0)
const conversas = lidas
  .filter((s) => s.chamadas + s.pedidos + s.erros.length + s.interrompeu + s.recusas > 0 && s.projeto.toLowerCase().includes(op.projeto.toLowerCase()))

const porErro = new Map()
for (const s of conversas)
  for (const e of s.erros) {
    const k = assinatura(e.nome, e.erro)
    const r = porErro.get(k) ?? { vezes: 0, conversas: new Set() }
    r.vezes++
    r.conversas.add(s.id)
    porErro.set(k, r)
  }
const padroes = [...porErro]
  .filter(([, r]) => r.conversas.size >= 3)
  .sort((a, b) => b[1].conversas.size - a[1].conversas.size || b[1].vezes - a[1].vezes)

const soma = (f) => conversas.reduce((n, s) => n + f(s), 0)
console.log(`Conversas: ${conversas.length} (últimos ${op.dias} dias) | chamadas: ${soma((s) => s.chamadas)} | erros: ${soma((s) => s.erros.length)}`)
if (ilegiveis) console.log(`Linhas que não consegui ler: ${ilegiveis}`)
if (semAcesso.length) console.log(`Não consegui abrir: ${semAcesso.join(', ')}`)

const limite = Number(op.limite)
const parte = (l) => `(${Math.min(l.length, limite)} de ${l.length})`
console.log(`\n## Erros que aparecem em 3 conversas ou mais ${parte(padroes)}`)
console.log(padroes.length ? padroes.slice(0, limite).map(([k, r]) => `- ${r.conversas.size} conversas, ${r.vezes} vezes | ${k}`).join('\n') : 'nenhum')

const peso = (s) => s.correcoes.length * 5 + s.interrompeu * 3 + s.recusas * 3 + s.repetidos.length * 3 + s.erros.length
const piores = conversas.filter((s) => peso(s) > 0).sort((a, b) => peso(b) - peso(a))
console.log(`\n## Conversas para olhar primeiro ${parte(piores)}`)
for (const s of piores.slice(0, limite)) {
  console.log(`\n### ${s.id}`)
  console.log(
    `${curto(basename(s.projeto), 80) || '?'} | ${s.de.slice(0, 10)} | pedidos ${s.pedidos} | chamadas ${s.chamadas} | erros ${s.erros.length} | interrompida ${s.interrompeu}x | recusas ${s.recusas}`,
  )
  console.log(s.arquivo)
  for (const l of s.repetidos.slice(0, 3)) console.log(`- mesma chamada falhou ${l.length}x: ${l[0].nome} ${curto(l[0].entrada, 120)} => ${curto(l[0].erro, 120)}`)
  for (const c of s.correcoes.slice(0, 3)) console.log(`- talvez uma correção sua: "${c}"`)
}
if (!piores.length) console.log('nenhuma')
