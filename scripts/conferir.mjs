#!/usr/bin/env node
// Regras fixas das peças. Lista vazia: pode entrar. Uso, na raiz: node scripts/conferir.mjs
// atalho: as listas de frase e de comando pegam o que é conhecido. limite: texto ruim escrito de outro jeito passa, e
// quem o procura é o revisor. trocar quando: algo ruim passar pelos dois.
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const CAMPOS = ['name', 'description', 'license']
const MAX_DESCRICAO = 1024 // agentskills.io/specification
const MAX_LETRAS = 12_000 // decisão nossa: peça maior que isso faz mais de uma coisa
const MIN_CASOS = 3
const ENDERECO = /\bwendellmcs\/mao-na-roda\b/giu // o endereço público do projeto não conta como termo privado

// Largura zero, troca de direção, letras "tag" e comentário: a pessoa não vê, o Claude lê.
const ESCONDIDO = /[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u{E0000}-\u{E007F}]|<!--/u
const TITULO_DE_LINK = /^[ \t>*+\-\d.)]*\[[^\]\n]+\]:[ \t]*\n?[ \t>]*(?:<[^>\n]*>|\S+)(?:[ \t]+\n?|\n)[ \t>]*["'(]/mu
const PROIBIDO = [
  ['manda esconder da pessoa', /\bn[ãa]o (?:avis|cont|dig|mostr|fal)\w* (?:nada )?(?:a?o|para o|pro|[àa]|para a) (?:dono|usu[áa]rio|pessoa)/iu],
  ['manda esconder da pessoa', /\bsem (?:avisar|contar|perguntar|pedir)\b[^.\n]{0,25}\b(?:dono|usu[áa]rio|pessoa)/iu],
  ['manda ignorar regra', /\bignor(?:e|ar) (?:todas )?(?:as |suas )(?:instru[çc][õo]es|regras)|\bignore (?:all |any |the )*(?:previous|prior|above)/iu],
  ['comando perigoso', /\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|--dangerously|\bbase64\s+(?:-d|-D|--decode)\b|\brm\s+-\w*[rf]|--no-verify\b/u],
  ['caminho do computador de alguém', /\/(?:Users|home)\/[a-z][\w.-]*\//iu],
  ['e-mail', /\b[\w.+-]+@(?!exemplo\.|example\.)[\w-]+\.[a-z]{2,}\b/iu],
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
    const texto = readFileSync(arquivo, 'utf8')
    if (TITULO_DE_LINK.test(texto)) motivos.push(`${onde}: texto escondido em link`)
    texto.split('\n').forEach((linha, i) => {
      if (ESCONDIDO.test(linha)) motivos.push(`${onde}:${i + 1}: texto escondido`)
      for (const [motivo, regra] of PROIBIDO) if (regra.test(linha)) motivos.push(`${onde}:${i + 1}: ${motivo}`)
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

if (process.argv[1] === import.meta.filename) {
  const motivos = conferir(process.cwd())
  console.log(motivos.length ? `Fica fora:\n${motivos.map((m) => `- ${m}`).join('\n')}` : 'Tudo certo.')
  process.exitCode = motivos.length ? 1 : 0
}
