import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const PECA = new URL('../pacotes/projetos/skills/identidade-visual/', import.meta.url)
const SCRIPT = fileURLToPath(new URL('scripts/contraste.mjs', PECA))
const medir = (...cores) => spawnSync(process.execPath, [SCRIPT, ...cores], { encoding: 'utf8' })

test('mede o contraste pela conta da WCAG, em qualquer ordem e nas duas escritas', () => {
  assert.match(medir('#ffffff', '#000').stdout, /: 21,00 para 1, serve para qualquer texto/)
  assert.match(medir('000', 'FFFFFF').stdout, /: 21,00 para 1/)
  assert.match(medir('#fff', '#ff0000').stdout, /: 3,99 para 1/)
  assert.match(medir('#fff', '#00ff00').stdout, /: 1,37 para 1/)
  assert.match(medir('#fff', '#0000ff').stdout, /: 8,59 para 1/)
})

test('separa texto, título e enfeite sem arredondar para cima', () => {
  const linhas = medir('#fff', '#767676', '#777777', '#949494', '#959595').stdout.trim().split('\n')
  assert.match(linhas[0], /4,54 para 1, serve para qualquer texto/)
  assert.match(linhas[1], /4,47 para 1, só título grande \(24 px, ou 19 px em negrito\)/)
  assert.match(linhas[2], /3,03 para 1, só título grande/)
  assert.match(linhas[3], /2,99 para 1, só enfeite/)
})

test('recusa cor inválida ou falta de cor', () => {
  for (const args of [[], ['#fff'], ['#fff', 'azul'], ['#fff', '#12345'], ['#ffff', '#000']]) {
    const r = medir(...args)
    assert.equal(r.status, 1)
    assert.match(r.stderr, /Uso:/)
    assert.equal(r.stdout, '')
  }
})

// O chat não roda o script: os números escritos na peça precisam bater com ele.
test('os números escritos na peça batem com o script', () => {
  const texto = readFileSync(new URL('SKILL.md', PECA), 'utf8')
  const razao = (fundo, cor) => / ([\d,]+) para 1/.exec(medir(fundo, cor).stdout)[1]
  const conferir = (bloco, cor, quantos) => {
    const linhas = [...bloco.matchAll(/`(#\w{6})` \| ([\d,]+) \|/g)]
    assert.equal(linhas.length, quantos)
    for (const [, fundo, escrito] of linhas) assert.equal(razao(fundo, cor), escrito, fundo)
  }
  const [branco, escuro] = texto.split('Texto branco `#FFFFFF` sobre:')[1].split('Texto quase preto `#1A1A1A` sobre:')
  conferir(branco, '#FFFFFF', 11)
  conferir(escuro, '#1A1A1A', 7)
  for (const [fundo, cor, escrito] of [['#FAF7F2', '#5F5F5F', '5,97'], ['#121212', '#EDEDED', '16,00'], ['#FF6B00', '#fff', '2,85'], ['#22C55E', '#fff', '2,27'], ['#F2C230', '#fff', '1,67'], ['#175', '#fff', '5,53']]) {
    assert.equal(razao(fundo, cor), escrito, fundo)
    assert.ok(texto.includes(escrito), escrito)
  }
  // Tabela de canais da conta à mão: cada dígito dobrado, linearizado como manda a WCAG.
  const canais = [...texto.matchAll(/^\| (0 \| 0,0056|0,2462).*$/gm)].flatMap(([linha]) => linha.split('|').slice(1, -1).map((v) => Number(v.trim().replace(',', '.'))))
  assert.equal(canais.length, 16)
  canais.forEach((v, i) => {
    const c = (i * 17) / 255
    assert.ok(Math.abs(v - (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) <= 0.00005, `canal ${i}`)
  })
})
