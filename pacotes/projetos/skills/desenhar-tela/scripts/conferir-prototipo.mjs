#!/usr/bin/env node
// Confere um protótipo de um arquivo: todo link leva a uma tela e toda tela tem por onde entrar.
import { readFileSync } from 'node:fs'

const arquivo = process.argv[2]
if (!arquivo) {
  console.error('Uso: node conferir-prototipo.mjs <prototipo.html>')
  process.exit(1)
}
let html
try {
  html = readFileSync(arquivo, 'utf8')
} catch (e) {
  console.error(`não consegui ler ${arquivo}: ${e.message}`)
  process.exit(1)
}

html = html.replace(/<!-{2}[^]*?(-->|$)/gu, '')
const etiquetas = (nome) => [...html.matchAll(new RegExp(`<${nome}(?=[\\s/>])(?:"[^"]*"|'[^']*'|[^"'>])*>`, 'giu'))]
const atributo = (etiqueta, nome) => {
  const m = new RegExp(`\\s${nome}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'iu').exec(etiqueta)
  return m ? (m[1] ?? m[2] ?? m[3]).trim() : null
}
const volta = (etiqueta) => etiqueta.includes('history.back')
const textoAte = (m, fim) => html.slice(m.index + m[0].length).split(fim)[0].replace(/<[^>]*>/gu, ' ').trim().slice(0, 40) || '(sem texto)'

const telas = etiquetas('section').map((m) => {
  const fim = html.slice(m.index).search(/<\/section/iu)
  return { id: atributo(m[0], 'id'), inicio: m.index, fim: fim < 0 ? html.length : m.index + fim }
}).filter((t) => t.id)
const ids = telas.map((t) => t.id)
const links = etiquetas('a').map((m) => ({ onde: m.index, href: atributo(m[0], 'href') ?? '', volta: volta(m[0]) }))
const internos = links.filter((l) => l.href.startsWith('#')).map((l) => ({ ...l, id: l.href.slice(1) }))

// Anda a partir da primeira tela. Link fora de qualquer tela (menu fixo) vale sempre. "Voltar" devolve à tela
// de onde a pessoa veio: não conta como entrada.
const dentro = (l) => telas.find((t) => l.onde > t.inicio && l.onde < t.fim)
const vistas = new Set(ids.slice(0, 1))
for (let antes = -1; antes !== vistas.size;) {
  antes = vistas.size
  for (const l of internos) if (!l.volta && (!dentro(l) || vistas.has(dentro(l).id))) vistas.add(l.id)
}

const unicos = (lista) => [...new Set(lista)]
const problemas = {
  'link sem tela': unicos(internos.map((l) => l.id).filter((id) => !ids.includes(id))),
  'tela sem entrada': ids.slice(1).filter((id) => !vistas.has(id)),
  'id repetido': unicos(ids.filter((id, i) => ids.indexOf(id) !== i)),
  'botão que não leva a nada': etiquetas('button').filter((m) => !volta(m[0])).map((m) => textoAte(m, /<\/button/iu)),
  'vem de fora': unicos([
    ...links.filter((l) => !l.href.startsWith('#') && !l.volta).map((l) => l.href || '(link sem endereço)'),
    ...['script', 'img', 'iframe', 'video', 'audio', 'source'].flatMap((n) => etiquetas(n)).map((m) => atributo(m[0], 'src')).filter((src) => src && !src.startsWith('data:')),
    ...etiquetas('link').map((m) => atributo(m[0], 'href')).filter((h) => h && !h.startsWith('data:')),
  ]),
}

// O texto vem do arquivo: o que não é nome simples sai entre aspas, sem quebra de linha nem código de terminal.
const mostrar = (t) => (/^[\p{L}\p{N}_ -]+$/u.test(t) ? t : JSON.stringify(t).replace(/[\p{Cc}\p{Cf}]/gu, ' '))
console.log(`telas: ${telas.length}`)
for (const [nome, lista] of Object.entries(problemas)) console.log(`${nome}: ${lista.map(mostrar).join(', ') || 'nenhum'}`)
if (!telas.length || Object.values(problemas).some((l) => l.length)) process.exitCode = 1
