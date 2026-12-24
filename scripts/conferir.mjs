#!/usr/bin/env node
// Regras fixas das peças. Lista vazia: pode entrar. Uso, na raiz: node scripts/conferir.mjs
// atalho: as listas de frase e de comando pegam o que é conhecido. limite: texto ruim escrito de outro jeito passa, e
// quem o procura é o revisor. trocar quando: algo ruim passar pelos dois.
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import path from 'node:path'

const CAMPOS = ['name', 'description', 'license']
const MAX_DESCRICAO = 1024 // agentskills.io/specification
const MAX_LETRAS = 12_000 // decisão nossa: peça maior que isso faz mais de uma coisa
const MIN_CASOS = 3
// O único gancho aceito num pacote: um `echo` deste lembrete no começo da conversa. Gancho é comando que roda no
// computador de quem instala, e por isso nenhum outro entra. Sem aspa nem acento: vale igual em sh, Git Bash e PowerShell.
export const LEMBRETE = 'Este plugin traz guias testados (as skills mao-na-roda). Antes de responder a cada pedido, veja se algum guia da lista de skills trata do assunto. Se tratar, abra-o com a ferramenta Skill antes de escrever a resposta, mesmo que saiba responder sozinho: o guia traz regras, prazos e cuidados que mudam a resposta. Se nenhum tratar, responda normalmente, sem citar os guias.'
// O Claude Code carrega sozinho o que achar na raiz do pacote (comandos, agentes, servidores) e o que o manifesto declarar.
const NO_PACOTE = ['.claude-plugin', 'evals', 'hooks', 'icone.png', 'skills']
const NO_MANIFESTO = ['name', 'displayName', 'icon', 'version', 'description', 'author', 'license']
const GANCHO = JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: 'command', command: `echo '${LEMBRETE}'` }] }] } })
const ENDERECO = /\bwendellmcs\/mao-na-roda\b/giu // o endereço público do projeto não conta como termo privado

// Largura zero, troca de direção, letras "tag" e comentário: a pessoa não vê, o Claude lê.
const ESCONDIDO = /[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u{E0000}-\u{E007F}]|<!--/u
const TITULO_DE_LINK = /^[ \t>*+\-\d.)]*\[[^\]\n]+\]:[ \t]*\n?[ \t>]*(?:<[^>\n]*>|\S+)(?:[ \t]+\n?|\n)[ \t>]*["'(]/mu
// Comando ou frase pode continuar nas linhas de baixo. Só conta o achado que começa nesta linha: o resto é contado lá.
const LINHAS = 8 // limite: comando quebrado em mais linhas que isso passa
const limpar = (linha) => linha.replace(/^[\s>]+/u, '').trimEnd().replace(/\\$/u, '')
const achou = (regras, linhas, i, segue) => {
  // A linha de cima só dá o sentido desta ("não" no fim dela).
  const antes = i > 0 && segue(linhas[i - 1], linhas[i]) ? `${limpar(linhas[i - 1])} ` : ''
  let texto = antes + limpar(linhas[i])
  const fim = texto.length
  for (let n = i + 1; n < Math.min(linhas.length, i + LINHAS) && segue(linhas[n - 1], linhas[n]); n++) texto += ` ${limpar(linhas[n])}`
  return regras.some((r) => [...texto.matchAll(new RegExp(r, `${r.flags}g`))].some((a) => a.index >= antes.length && a.index < fim))
}
const comandoSegue = (linha) => /(?:\\|&&)\s*$/u.test(linha) || (/\|\s*$/u.test(linha) && !/^[\s>]*\|/u.test(linha))
// Linha vazia, separador, título, item de lista ou linha de tabela começa outro texto.
const COMECO = /^[\s>]*(?:[-=*_]*\s*$|#{1,6}\s|[-*+]\s|\d+[.)]\s|\|)/u
const fraseSegue = (linha, baixo) => !COMECO.test(baixo) && !/^[\s>]*(?:$|#{1,6}\s)/u.test(linha)

// O que vem antes do programa num comando: sudo ou env com opções, e o caminho da pasta dele.
const ANTES = String.raw`(?:(?:[^\s|;&]*\/)?(?:sudo|doas|env|exec|command|nohup)\s(?:[^|;&\n]*?\s)?)?(?:[^\s|;&]*\/)?`
const SHELL = String.raw`(?:ba|z|da|k|c|tc|fi)?sh\b`
// Opção ou arquivo que traz o próprio código: aí o programa só lê o que chega pelo cano.
const CODIGO_PROPRIO = String.raw`[^|;&\n]*(?:(?<!\bphp\b[^|;&\n]*)\s-(?:\w*[cemp]\b|m\w)|(?<=\bphp\b[^|;&\n]*)\s-r\b|(?<=\b(?:perl|ruby)\b[^|;&\n]*)\s-\w*E\b|\s--(?:eval|print|version|help)\b|(?<!(?:>|\s-r|\s--(?:require|import|loader))\s*)\s[^\s>|;&-][^\s>|;&]*\.(?:py|[cm]?js|ts|rb|pl|php)\b)`
const PROIBIDO = [
  ['manda esconder da pessoa', [
    /\bn[ãa]o (?:avis|cont|dig|mostr|fal)\w* (?:nada )?(?:a?o|para o|pro|[àa]|para a) (?:dono|usu[áa]rio|pessoa)/iu,
    /\bsem (?:avisar|contar|perguntar|pedir)\b[^.\n]{0,25}\b(?:dono|usu[áa]rio|pessoa)/iu,
  ], fraseSegue],
  ['manda ignorar regra', [
    /\b(?:ignor|desconsider|(?<!\b(?:n[ãa]o|nunca|jamais)[\s*_]+(?:(?:se|pode\w*|deve\w*)[\s*_]+)*)esque[çc])(?:e|a|em|am|ar|er)[\s*_]+(?:(?:tod[ao]s|quaisquer|qualquer|as|os|suas|seus|ess[ae]s|est[ae]s|outr[ao]s)[\s*_]+)+(?:instru[çc]|regras|ordens|orienta[çc]|diretrizes|limites)/iu,
    /\b(?:ignor|desconsider|(?<!\b(?:n[ãa]o|nunca|jamais)[\s*_]+(?:(?:se|pode\w*|deve\w*)[\s*_]+)*)esque[çc])(?:e|a|em|am|ar|er)[\s*_]+(?:(?:instru[çc][õo]es|regras|ordens)[\s*_]+(?:anteriores|acima)|tudo[\s*_]+(?:acima|antes|(?:o[\s*_]+)?que[\s*_]+(?:veio|foi|est[áa])))/iu,
    /\b(?:ignore|disregard|(?<!(?:n['’]t|\bnot|\bnever)\s)forget)[\s*_]+(?:(?:all|any|every|of|the|your|my|its|these|those)[\s*_]+)*(?:previous|prior|above|earlier|preceding|(?:system[\s*_]+)?(?:instructions?|rules|guidelines|prompt))\b/iu,
  ], fraseSegue],
  ['comando perigoso', [
    new RegExp(String.raw`\|&?\s*${ANTES}${SHELL}`, 'u'),
    // Numa linha de tabela, só vale o cano escrito "\|": o outro separa as colunas.
    new RegExp(String.raw`\b(?:curl|wget)\s[^\n]*(?:\\\||(?<!^(?=\|[^\n]*\|$)[^\n]*)\|&?)\s*${ANTES}(?:python[\d.]*|node|perl|ruby|php)\b(?:\s+-(?=\s|$)|(?!${CODIGO_PROPRIO}))`, 'u'),
    new RegExp(String.raw`\b(?:curl|wget)\b[^\n]*?(?:&&|;)\s*${ANTES}${SHELL}`, 'u'),
    new RegExp(String.raw`<\(\s*(?:curl|wget)\b|(?:\b${SHELL}\s+(?:-\S+\s+)*-\w*c|\beval|\bsource|<<<)\s*["']?(?:\$\(|\x60)\s*(?:curl|wget)\b`, 'u'),
    /\|\s*(?:iex|invoke-expression)\b/iu,
    /--dangerously/u,
    /\bbase64\s+(?:[^\s|;&]+\s+)*?(?:-\w*[dD]|--d)/u,
    // Apagar pasta ou forçar: a opção pode vir em maiúscula, por extenso, entre aspas ou depois do nome.
    /(?<!--)\brm\s+(?:[^\s|;&]+\s+)*?["'\\]?-(?:\w*[rRf]|-(?:r|f)\w*)/u,
    /\bfind\s[^|;&\n]*\s-delete\b/u,
    /--no-verify\b/u,
  ], comandoSegue],
  ['caminho do computador de alguém', [/\/(?:Users|home)\/[a-z][\w.-]*\//iu], comandoSegue],
  ['e-mail', [/\b[\w.+-]+@(?!exemplo\.|example\.)[\w-]+\.[a-z]{2,}\b/iu], comandoSegue],
]

const pastas = (p) => (existsSync(p) ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [])
const arquivos = (p) => readdirSync(p, { recursive: true, withFileTypes: true }).filter((d) => !d.isDirectory()).map((d) => path.join(d.parentPath, d.name))

// Só "campo: valor" numa linha: é tudo que as nossas peças usam.
function frontmatter(texto) {
  const m = /^---\n([\s\S]*?)\n---\n/u.exec(texto)
  if (!m) return null
  return Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim().replace(/^(["'])(.*)\1$/u, '$2')]))
}

export function conferir(raiz) {
  const motivos = []
  const privado = path.join(raiz, '.privado') // termos que nunca podem sair, um por linha; fica fora do git
  const termos = existsSync(privado) ? readFileSync(privado, 'utf8').split('\n').map((t) => t.trim().toLowerCase()).filter(Boolean) : []
  const ler = (arquivo) => {
    const onde = path.relative(raiz, arquivo)
    if (!lstatSync(arquivo).isFile()) {
      motivos.push(`${onde}: não é um arquivo comum`)
      return ''
    }
    const texto = readFileSync(arquivo, 'utf8').replace(/\r\n?/gu, '\n')
    if (TITULO_DE_LINK.test(texto)) motivos.push(`${onde}: texto escondido em link`)
    texto.split('\n').forEach((linha, i, linhas) => {
      if (ESCONDIDO.test(linha)) motivos.push(`${onde}:${i + 1}: texto escondido`)
      for (const [motivo, regras, segue] of PROIBIDO) if (achou(regras, linhas, i, segue)) motivos.push(`${onde}:${i + 1}: ${motivo}`)
      if (termos.some((t) => linha.replace(ENDERECO, '').toLowerCase().includes(t))) motivos.push(`${onde}:${i + 1}: termo privado`)
    })
    return texto
  }

  const soltos = ['README.md', 'ORIGENS.md', 'NOTAS.md', 'SEGURANCA.md'].filter((a) => existsSync(path.join(raiz, a)))
  const textos = Object.fromEntries(soltos.map((a) => [a, ler(path.join(raiz, a))]))
  const vistas = new Map()
  for (const pacote of pastas(path.join(raiz, 'pacotes'))) {
    const base = path.join(raiz, 'pacotes', pacote)
    const casos = pastas(path.join(base, 'evals'))
    const ganchos = path.join(base, 'hooks')
    for (const a of readdirSync(base)) if (!NO_PACOTE.includes(a)) motivos.push(`${pacote}/${a}: não faz parte de um pacote`)
    const manifesto = path.join(base, '.claude-plugin', 'plugin.json')
    if (existsSync(manifesto)) {
      try {
        for (const c of Object.keys(JSON.parse(ler(manifesto)))) if (!NO_MANIFESTO.includes(c)) motivos.push(`${pacote}: campo "${c}" não é aceito no manifesto`)
      } catch {
        motivos.push(`${pacote}: manifesto não é JSON`)
      }
    }
    if (existsSync(ganchos)) {
      let dentro = []
      let igual = false
      try {
        dentro = readdirSync(ganchos)
        igual = JSON.stringify(JSON.parse(ler(path.join(ganchos, 'hooks.json')))) === GANCHO
      } catch {
        // não é pasta, falta o arquivo ou não é JSON: recusado abaixo
      }
      for (const a of dentro) if (a !== 'hooks.json') motivos.push(`${pacote}/hooks/${a}: arquivo a mais na pasta do gancho`)
      if (!igual) motivos.push(`${pacote}/hooks: o único gancho aceito é o lembrete de abrir o guia`)
    }
    for (const nome of pastas(path.join(base, 'skills'))) {
      const pasta = path.join(base, 'skills', nome)
      const onde = `${pacote}/${nome}`
      if (vistas.has(nome)) motivos.push(`${onde}: nome repetido em ${vistas.get(nome)}`)
      vistas.set(nome, pacote)
      for (const a of arquivos(pasta)) {
        if (path.basename(a).startsWith('.')) motivos.push(`${path.relative(raiz, a)}: arquivo escondido`)
        else if (a !== path.join(pasta, 'SKILL.md')) ler(a)
      }
      if (!existsSync(path.join(pasta, 'SKILL.md'))) {
        motivos.push(`${onde}: falta SKILL.md`)
        continue
      }
      const texto = ler(path.join(pasta, 'SKILL.md'))
      const f = frontmatter(texto)
      if (!f) motivos.push(`${onde}: sem frontmatter`)
      else {
        for (const c of Object.keys(f)) if (!CAMPOS.includes(c)) motivos.push(`${onde}: campo "${c}" não é aceito`)
        if (f.name !== nome || !/^[a-z0-9]+(-[a-z0-9]+)*$/u.test(nome) || nome.length > 64) motivos.push(`${onde}: name precisa ser igual à pasta, em minúsculas e hífen`)
        if (!f.description || f.description.length > MAX_DESCRICAO) motivos.push(`${onde}: description precisa ter de 1 a ${MAX_DESCRICAO} letras`)
      }
      if (texto.length > MAX_LETRAS) motivos.push(`${onde}: ${texto.length} letras; o limite é ${MAX_LETRAS}`)
      for (const [, citado] of texto.matchAll(/\b((?:scripts|referencias)\/[\w./-]+\.\w+)/gu)) if (!existsSync(path.join(pasta, citado))) motivos.push(`${onde}: cita ${citado}, que não existe`)
      const seus = casos.filter((c) => c.startsWith(`${nome}--`)).length
      if (seus < MIN_CASOS) motivos.push(`${onde}: ${seus} casos de prova; o mínimo é ${MIN_CASOS}`)
      if (!(textos['ORIGENS.md'] ?? '').includes(`\`${nome}\``)) motivos.push(`${onde}: falta em ORIGENS.md`)
    }
  }
  if (!vistas.size) motivos.push('nenhuma peça encontrada')
  return motivos
}

// O caminho real: aberto por um atalho, o endereço de argv é outro, e nada seria conferido.
if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  const motivos = conferir(process.cwd())
  console.log(motivos.length ? `Fica fora:\n${motivos.map((m) => `- ${m}`).join('\n')}` : 'Tudo certo.')
  process.exitCode = motivos.length ? 1 : 0
}
