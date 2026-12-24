import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const PECA = new URL('../pacotes/projetos/skills/desenhar-tela/', import.meta.url)
const SCRIPT = fileURLToPath(new URL('scripts/conferir-prototipo.mjs', PECA))
const dir = mkdtempSync(path.join(os.tmpdir(), 'tela-'))
const conferir = (html) => {
  const arquivo = path.join(dir, 'p.html')
  writeFileSync(arquivo, html)
  return spawnSync(process.execPath, [SCRIPT, arquivo], { encoding: 'utf8' })
}

test('o protótipo de exemplo do SKILL.md passa', () => {
  const skill = readFileSync(new URL('SKILL.md', PECA), 'utf8')
  const r = conferir(skill.match(/```html\n([\s\S]*?)```/)[1])
  assert.equal(r.status, 0, r.stdout)
  assert.match(r.stdout, /telas: 5\nlink sem tela: nenhum\ntela sem entrada: nenhum\nid repetido: nenhum/)
})

test('acha link quebrado, tela solta e id repetido; "voltar" não conta como entrada', () => {
  const r = conferir(`<section id="a"><a href="#sumiu">x</a></section>
<section id="b"><a href="#c" onclick="history.back();return false">Voltar</a></section>
<section id="c"></section><section id="c"></section>`)
  assert.equal(r.status, 1)
  assert.match(r.stdout, /link sem tela: sumiu\n/)
  assert.match(r.stdout, /tela sem entrada: b, c, c\n/)
  assert.match(r.stdout, /id repetido: c\n/)
})

test('falha sem arquivo, com arquivo que não existe e sem nenhuma tela', () => {
  assert.equal(spawnSync(process.execPath, [SCRIPT]).status, 1)
  assert.equal(spawnSync(process.execPath, [SCRIPT, path.join(dir, 'nao.html')]).status, 1)
  assert.equal(conferir('<p>nada</p>').status, 1)
})

test('não aprova link sem aspas quebrado, botão parado, coisa de fora nem tela em comentário', () => {
  const r = conferir(`<script src="https://x.test/a.js"></script><section id=a><A HREF=#b>ok</A> <a href=#sumiu>x</a><button>Pagar</button><button onclick="history.back()">Voltar</button>
<a href="javascript:alert(1)">y</a></section><section id="b"></section><!-- <section id="fantasma"></section> -->`)
  assert.equal(r.status, 1)
  assert.match(r.stdout, /telas: 2\nlink sem tela: sumiu\ntela sem entrada: nenhum\n/)
  assert.match(r.stdout, /botão que não leva a nada: Pagar\n/)
  assert.match(r.stdout, /vem de fora: "javascript:alert\(1\)", "https:\/\/x\.test\/a\.js"\n/)
})

test('tela que só se aponta, ou par que só se aponta, não tem caminho desde a primeira', () => {
  const r = conferir('<section id="a"></section><section id="b"><a href="#b">x</a></section><section id="c"><a href="#d">x</a></section><section id="d"><a href="#c">x</a></section>')
  assert.equal(r.status, 1)
  assert.match(r.stdout, /tela sem entrada: b, c, d\n/)
})

test('id hostil não forja linha nem manda código ao terminal', () => {
  const r = conferir('<section id="a"><a href="#x\u001b[2J\nlink sem tela: nenhum">x</a></section>')
  assert.equal(r.status, 1)
  assert.ok(!r.stdout.includes('\u001b'))
  assert.doesNotMatch(r.stdout, /^link sem tela: nenhum/m)
})
