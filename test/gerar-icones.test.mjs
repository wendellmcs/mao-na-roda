// A peça gerar-icones, rodada como o projeto roda: por linha de comando, com um desenho de mentira numa pasta temporária.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rename, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { beforeEach, describe, it } from 'node:test'
import { pathToFileURL } from 'node:url'
import { crc32, inflateSync } from 'node:zlib'

const SCRIPT = path.resolve(import.meta.dirname, '../pacotes/projetos/skills/gerar-icones/scripts/icones.mjs')
// Fundo preto e um quadrado vermelho que vai de 0,1 a 0,9.
const DESENHO = `export const fundo = () => [0, 0, 0]
export const figura = (x, y) => (x > 0.1 && x < 0.9 && y > 0.1 && y < 0.9 ? [255, 0, 0] : null)
`
let dir
const rodar = (...args) =>
  new Promise((ok) => execFile(process.execPath, [SCRIPT, ...args], { cwd: dir }, (e, out, err) => ok({ codigo: e ? Number(e.code) : 0, saida: out + err })))
const gerar = async (para, desenho = DESENHO) => {
  await writeFile(path.join(dir, 'desenho.mjs'), desenho)
  return rodar('--desenho', 'desenho.mjs', '--saida', 'saida/icones', '--para', para)
}
const arquivos = () => readdir(path.join(dir, 'saida/icones')).then((l) => l.sort(), () => [])

// Lê o PNG do jeito que o script grava (RGBA de 8 bits, sem filtro).
function abrir(b) {
  assert.equal(b.subarray(1, 4).toString(), 'PNG')
  const lado = b.readUInt32BE(16)
  assert.equal(b.readUInt32BE(20), lado)
  const i = b.indexOf('IDAT')
  assert.equal(b.readUInt32BE(i + 4 + b.readUInt32BE(i - 4)), crc32(b.subarray(i, i + 4 + b.readUInt32BE(i - 4))), 'CRC')
  const cru = inflateSync(b.subarray(i + 4, i + 4 + b.readUInt32BE(i - 4)))
  return { lado, ponto: (x, y) => [...cru.subarray(y * (lado * 4 + 1) + 1 + x * 4, y * (lado * 4 + 1) + 5 + x * 4)] }
}
const png = async (nome) => abrir(await readFile(path.join(dir, 'saida/icones', nome)))

beforeEach(async () => { dir = await mkdtemp(path.join(os.tmpdir(), 'icones-')) })

describe('gerar-icones', () => {
  it('pwa: tamanhos certos, cantos transparentes só nos comuns e figura na área segura do maskable', async () => {
    const r = await gerar('pwa')
    assert.equal(r.codigo, 0, r.saida)
    assert.deepEqual(await arquivos(), ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
    for (const [nome, lado, canto] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-maskable-512.png', 512, 255], ['apple-touch-icon.png', 180, 255]]) {
      const p = await png(nome)
      assert.equal(p.lado, lado, nome)
      assert.equal(p.ponto(0, 0)[3], canto, `canto de ${nome}`)
      assert.deepEqual(p.ponto(lado / 2, lado / 2), [255, 0, 0, 255], nome)
    }
    // 0,1 a 0,9 encolhido a 80% fica de 0,18 a 0,82: em 15% já é fundo, nos comuns ainda é figura.
    assert.deepEqual((await png('icon-maskable-512.png')).ponto(77, 256), [0, 0, 0, 255])
    assert.deepEqual((await png('icon-512.png')).ponto(77, 256), [255, 0, 0, 255])
    assert.match(r.saida, /"purpose": "maskable"/)
  })

  it('extensao: 16, 32, 48 e 128, com o trecho do manifest', async () => {
    const r = await gerar('extensao')
    assert.deepEqual(await arquivos(), ['icon128.png', 'icon16.png', 'icon32.png', 'icon48.png'])
    for (const l of [16, 32, 48, 128]) assert.equal((await png(`icon${l}.png`)).lado, l)
    assert.match(r.saida, /"128": "[^"]*icon128\.png"/)
  })

  it('site: favicon.ico com 16, 32 e 48 dentro', async () => {
    const r = await gerar('site')
    assert.equal(r.codigo, 0, r.saida)
    const b = await readFile(path.join(dir, 'saida/icones/favicon.ico'))
    assert.deepEqual([b.readUInt16LE(0), b.readUInt16LE(2), b.readUInt16LE(4)], [0, 1, 3])
    const lados = [0, 1, 2].map((i) => {
      const e = 6 + i * 16
      const ini = b.readUInt32LE(e + 12)
      const { lado } = abrir(b.subarray(ini, ini + b.readUInt32LE(e + 8)))
      assert.equal(b[e], lado)
      return lado
    })
    assert.deepEqual(lados, [16, 32, 48])
    assert.match(r.saida, /ajuste o caminho[\s\S]*href="\/icons\/favicon\.ico"/)
  })

  it('junta destinos e grava o SVG do desenho, quando há', async () => {
    await gerar('extensao,site', `${DESENHO}export const svg = '<svg xmlns="http://www.w3.org/2000/svg"/>'\n`)
    assert.deepEqual(await arquivos(), ['favicon.ico', 'icon.svg', 'icon128.png', 'icon16.png', 'icon32.png', 'icon48.png'])
  })

  it('maskable: o fundo não encolhe com a figura, e o desenho pode escolher a escala', async () => {
    await gerar('pwa', `export const fundo = (x) => (x < 0.05 ? [0, 0, 255] : [0, 0, 0])
export const figura = (x, y) => (x > 0.1 && x < 0.9 && y > 0.1 && y < 0.9 ? [255, 0, 0] : null)
export const escalaMaskable = 0.5\n`)
    const p = await png('icon-maskable-512.png')
    assert.deepEqual(p.ponto(20, 256), [0, 0, 255, 255])
    assert.deepEqual(p.ponto(40, 256), [0, 0, 0, 255])
    // a 50%, a figura vai de 0,3 a 0,7
    assert.deepEqual(p.ponto(130, 256), [0, 0, 0, 255])
    assert.deepEqual(p.ponto(170, 256), [255, 0, 0, 255])
  })

  it('formas prontas: canto reto, traço com a largura pedida e cor malfeita recusada', async () => {
    const { hex, retangulo, traco } = await import(pathToFileURL(SCRIPT))
    assert.equal(retangulo(0.2, 0.2, 0.2, 0.2, 0.8, 0.8), true)
    for (const [x, y] of [[0.21, 0.21], [0.79, 0.21], [0.21, 0.79], [0.79, 0.79]]) assert.equal(retangulo(x, y, 0.2, 0.2, 0.8, 0.8, 0.1), false, `canto ${x}, ${y}`)
    for (const [x, y] of [[0.5, 0.21], [0.79, 0.5], [0.5, 0.79], [0.21, 0.5]]) assert.equal(retangulo(x, y, 0.2, 0.2, 0.8, 0.8, 0.1), true, `lado ${x}, ${y}`)
    assert.deepEqual([0.04, 0.06].map((d) => traco(0.5, 0.5 + d, 0.2, 0.5, 0.8, 0.5, 0.1)), [true, false])
    assert.deepEqual(hex('#0A10ff'), [10, 16, 255])
    for (const cor of ['#fff', '0a10ff', '#gg0000']) assert.throws(() => hex(cor), /cor inválida/)
  })

  it('mistura a figura meio transparente com o fundo', async () => {
    await gerar('extensao', 'export const fundo = () => [0, 0, 0]\nexport const figura = () => [200, 100, 0, 0.5]\n')
    assert.deepEqual((await png('icon128.png')).ponto(64, 64), [100, 50, 0, 255])
  })

  it('desenho que importa as formas prontas do script funciona', async () => {
    const r = await gerar('extensao', `import { circulo, hex } from ${JSON.stringify(pathToFileURL(SCRIPT).href)}
export const fundo = () => hex('#102030')
export const figura = (x, y) => (circulo(x, y, 0.5, 0.5, 0.2) ? hex('#ffffff') : null)\n`)
    assert.equal(r.codigo, 0, r.saida)
    assert.deepEqual((await png('icon128.png')).ponto(64, 64), [255, 255, 255, 255])
    assert.deepEqual((await png('icon128.png')).ponto(64, 20), [16, 32, 48, 255])
  })

  it('cor inválida e falta de argumento falham com motivo e não gravam nada', async () => {
    for (const [desenho, motivo] of [
      ['export const fundo = () => [0, NaN, 0]\nexport const figura = () => null\n', /fundo.*cor inválida/],
      ['export const fundo = () => [0, 0, 0]\nexport const figura = () => [0, 0, 300]\n', /figura.*cor inválida/],
      ['export const fundo = () => [0, -1, 0]\nexport const figura = () => null\n', /fundo.*cor inválida/],
      ['export const fundo = () => [0, 0, 0]\nexport const figura = () => [0, 0, 0, 2]\n', /figura.*cor inválida/],
      ['export const fundo = () => [0, 0, 0]\n', /figura/],
      ['export const fundo = () => [0, 0, 0]\nexport const figura = () => [0 / 0, 0, 0]\n', /figura.*cor inválida.*NaN/],
      ["export const fundo = () => { throw 'paleta vazia' }\nexport const figura = () => null\n", /falhou[\s\S]*paleta vazia/],
      ['export const fundo = () => [0, 0, 0\n', /falhou[\s\S]*SyntaxError[\s\S]*node --check "desenho\.mjs"/],
      ['export const fundo = () => ["10", "20", "30"]\nexport const figura = () => null\n', /fundo.*cor inválida/],
      [`${DESENHO}export const svg = () => ''\n`, /svg.*texto/],
      [`${DESENHO}export const escalaMaskable = 80\n`, /escalaMaskable.*0.*1/],
      [`${DESENHO}export const escalaMaskable = 0\n`, /escalaMaskable/],
      ['export const fundo = () => [0, 0, 0]\nexport const figura = () => raioo\n', /desenho\.mjs falhou[\s\S]*raioo[\s\S]*desenho\.mjs:2/],
    ]) {
      const r = await gerar('pwa', desenho)
      assert.equal(r.codigo, 1)
      assert.match(r.saida, motivo)
      assert.deepEqual(await arquivos(), [])
    }
    assert.match((await gerar('iphone')).saida, /--para.*pwa, extensao, site/)
    assert.match((await rodar()).saida, /Uso:/)
    assert.match((await rodar('--desenho', 'desenho.mjs', '--saida', '--para', 'pwa')).saida, /Uso:/)
    assert.deepEqual((await readdir(dir)).sort(), ['desenho.mjs'])
    assert.match((await rodar('--desenho', 'nao-existe.mjs', '--saida', 's', '--para', 'pwa')).saida, /nao-existe\.mjs/)
  })

  it('extensao: o 128 deixa 16 pontos transparentes em volta, como a loja do Chrome pede', async () => {
    await gerar('extensao')
    const p = await png('icon128.png')
    assert.equal(p.ponto(15, 64)[3], 0)
    assert.equal(p.ponto(112, 64)[3], 0)
    assert.equal(p.ponto(16, 64)[3], 255)
    assert.equal(p.ponto(111, 64)[3], 255)
    assert.equal((await png('icon48.png')).ponto(0, 24)[3], 255)
  })

  it('não troca arquivo que já existe sem --regravar, e nunca segue atalho nem pasta', async () => {
    const saida = path.join(dir, 'saida/icones')
    await mkdir(saida, { recursive: true })
    await writeFile(path.join(saida, 'icon48.png'), 'meu')
    const r = await gerar('extensao')
    assert.equal(r.codigo, 1)
    assert.match(r.saida, /icon48\.png[\s\S]*--regravar/)
    assert.deepEqual(await arquivos(), ['icon48.png'])
    const forcar = () => rodar('--desenho', 'desenho.mjs', '--saida', 'saida/icones', '--para', 'extensao', '--regravar')
    assert.equal((await forcar()).codigo, 0)
    assert.equal((await png('icon48.png')).lado, 48)
    await writeFile(path.join(dir, 'fora.txt'), 'fora')
    await rename(path.join(saida, 'icon48.png'), path.join(dir, 'antigo.png'))
    await symlink(path.join(dir, 'fora.txt'), path.join(saida, 'icon48.png'))
    const preso = await forcar()
    assert.equal(preso.codigo, 1)
    assert.match(preso.saida, /icon48\.png/)
    assert.equal(await readFile(path.join(dir, 'fora.txt'), 'utf8'), 'fora')
  })

  it('o desenho de exemplo do SKILL.md roda', async () => {
    const skill = await readFile(path.resolve(import.meta.dirname, '../pacotes/projetos/skills/gerar-icones/SKILL.md'), 'utf8')
    const exemplo = skill.match(/```js\n([\s\S]*?)```/)[1].replace("'./icones.mjs'", JSON.stringify(pathToFileURL(SCRIPT).href))
    const r = await gerar('pwa,extensao,site', exemplo)
    assert.equal(r.codigo, 0, r.saida)
  })
})
