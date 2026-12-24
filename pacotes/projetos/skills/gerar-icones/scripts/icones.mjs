#!/usr/bin/env node
// Gera os ícones a partir de um desenho em código, sem instalar nada. O favicon.ico vem da ideia do
// web-asset-generator (MIT, Web Asset Generator Contributors).
import { lstat, mkdir, writeFile } from 'node:fs/promises'
import { realpathSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { inspect, parseArgs } from 'node:util'
import { crc32, deflateSync } from 'node:zlib'

const USO = `Uso: node icones.mjs --desenho <desenho.mjs> --saida <pasta> --para pwa,extensao,site [--regravar]

O desenho exporta duas funções, com x e y de 0 a 1 a partir do canto de cima, à esquerda:
  fundo(x, y)   devolve [r, g, b], de 0 a 255; cobre o quadro inteiro
  figura(x, y)  devolve [r, g, b], [r, g, b, opacidade de 0 a 1] ou null onde não há figura
e, se quiser: svg (texto do icon.svg) e escalaMaskable (padrão 0.8)`

// Erro com explicação pronta para quem roda; os outros saem com o arquivo e a linha.
class Aviso extends Error {}

const RAIO = 0.22
const ESCALA_MASKABLE = 0.8
// O iOS arredonda sozinho e não aceita transparência; o maskable é recortado pelo sistema. Por isso os dois vão sem canto.
const DESTINOS = {
  pwa: [
    { nome: 'icon-192.png', lado: 192, raio: RAIO },
    { nome: 'icon-512.png', lado: 512, raio: RAIO },
    { nome: 'icon-maskable-512.png', lado: 512, maskable: true },
    { nome: 'apple-touch-icon.png', lado: 180 },
  ],
  // A Chrome Web Store pede, no 128, a arte em 96x96 com 16 pontos transparentes em volta.
  extensao: [16, 32, 48, 128].map((lado) => ({ nome: `icon${lado}.png`, lado, raio: RAIO, margem: lado === 128 ? 16 / 128 : 0 })),
  site: [{ nome: 'favicon.ico', lados: [16, 32, 48], raio: RAIO }],
}

// --- Formas prontas para o desenho importar ---
export const hex = (h) => {
  if (!/^#[0-9a-f]{6}$/iu.test(h)) throw new Error(`cor inválida: "${h}" (use #rrggbb)`)
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
}
export const misturar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const circulo = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) <= r
export const retangulo = (x, y, x0, y0, x1, y1, r = 0) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false
  return Math.hypot(x - Math.min(Math.max(x, x0 + r), x1 - r), y - Math.min(Math.max(y, y0 + r), y1 - r)) <= r
}
export const traco = (x, y, x0, y0, x1, y1, largura) => {
  const [dx, dy] = [x1 - x0, y1 - y0]
  const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= largura / 2
}

// --- Desenho ---
function conferir(cor, quem, x, y, tamanhos) {
  const ok = Array.isArray(cor) && tamanhos.includes(cor.length) && cor.every(Number.isFinite) && cor.slice(0, 3).every((v) => v >= 0 && v <= 255) && (cor.length < 4 || (cor[3] >= 0 && cor[3] <= 1))
  if (!ok) throw new Aviso(`${quem}(${x.toFixed(3)}, ${y.toFixed(3)}) devolveu cor inválida: ${inspect(cor)}`)
  return cor
}

function desenhar(desenho, lado, { raio = 0, escala = 1, margem = 0 }) {
  const n = lado >= 180 ? 4 : 8 // amostras por eixo em cada ponto: o ícone pequeno precisa de mais para a borda sair lisa
  const px = Buffer.alloc(lado * lado * 4)
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const soma = [0, 0, 0]
      let dentro = 0
      for (let k = 0; k < n * n; k++) {
        // u e v são medidos dentro da arte; com margem, o que cai fora dela fica transparente.
        const u = ((i + ((k % n) + 0.5) / n) / lado - margem) / (1 - 2 * margem)
        const v = ((j + (Math.floor(k / n) + 0.5) / n) / lado - margem) / (1 - 2 * margem)
        if (margem && !retangulo(u, v, 0, 0, 1, 1)) continue
        if (raio && !retangulo(u, v, 0, 0, 1, 1, raio)) continue
        const [x, y] = [0.5 + (u - 0.5) / escala, 0.5 + (v - 0.5) / escala]
        let cor = conferir(desenho.fundo(u, v), 'fundo', u, v, [3])
        const f = desenho.figura(x, y)
        if (f) cor = misturar(cor, conferir(f, 'figura', x, y, [3, 4]), f[3] ?? 1)
        for (let c = 0; c < 3; c++) soma[c] += cor[c]
        dentro++
      }
      if (dentro) px.set([...soma.map((s) => Math.round(s / dentro)), Math.round((dentro / (n * n)) * 255)], (j * lado + i) * 4)
    }
  }
  return px
}

// --- Arquivos ---
function bloco(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados])
  const b = Buffer.alloc(dados.length + 12)
  b.writeUInt32BE(dados.length)
  corpo.copy(b, 4)
  b.writeUInt32BE(crc32(corpo), dados.length + 8)
  return b
}
function png(lado, px) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(lado, 0)
  ihdr.writeUInt32BE(lado, 4)
  ihdr.set([8, 6], 8) // 8 bits por canal, RGBA
  const linha = lado * 4
  const cru = Buffer.alloc((linha + 1) * lado)
  for (let y = 0; y < lado; y++) px.copy(cru, y * (linha + 1) + 1, y * linha, (y + 1) * linha)
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), bloco('IHDR', ihdr), bloco('IDAT', deflateSync(cru, { level: 9 })), bloco('IEND', Buffer.alloc(0))])
}
function ico(imagens) {
  const cabeca = Buffer.alloc(6 + imagens.length * 16)
  cabeca.writeUInt16LE(1, 2)
  cabeca.writeUInt16LE(imagens.length, 4)
  let inicio = cabeca.length
  imagens.forEach(({ lado, dados }, i) => {
    const e = 6 + i * 16
    cabeca.set([lado, lado], e)
    cabeca.writeUInt16LE(1, e + 4)
    cabeca.writeUInt16LE(32, e + 6)
    cabeca.writeUInt32LE(dados.length, e + 8)
    cabeca.writeUInt32LE(inicio, e + 12)
    inicio += dados.length
  })
  return Buffer.concat([cabeca, ...imagens.map((x) => x.dados)])
}

function trechos(para, svg) {
  const t = []
  if (para.includes('pwa')) {
    t.push(`No manifest do PWA (ajuste o caminho):
"icons": [
  { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
]
No <head>: <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">`)
  }
  if (para.includes('extensao')) t.push(`No manifest.json da extensão (ajuste o caminho):\n"icons": { ${DESTINOS.extensao.map(({ nome, lado }) => `"${lado}": "icons/${nome}"`).join(', ')} }`)
  if (para.includes('site')) t.push(`No <head> (ajuste o caminho):\n<link rel="icon" href="/icons/favicon.ico" sizes="48x48">${svg ? '\n<link rel="icon" href="/icons/icon.svg" type="image/svg+xml">' : ''}`)
  return t.join('\n\n')
}

function lerOpcoes(args) {
  const texto = { type: 'string' }
  try {
    return parseArgs({ args, options: { desenho: texto, saida: texto, para: texto, regravar: { type: 'boolean' } } }).values
  } catch {
    throw new Aviso(USO) // opção desconhecida ou sem valor
  }
}

async function desenharTodos(arquivo, para) {
  const desenho = await import(pathToFileURL(path.resolve(arquivo)).href)
  for (const f of ['fundo', 'figura']) if (typeof desenho[f] !== 'function') throw new Aviso(`o desenho ${arquivo} não exporta a função ${f}.\n\n${USO}`)
  const { svg, escalaMaskable = ESCALA_MASKABLE } = desenho
  if (svg !== undefined && typeof svg !== 'string') throw new Aviso(`svg, no desenho ${arquivo}, tem de ser um texto`)
  if (!(escalaMaskable > 0 && escalaMaskable <= 1)) throw new Aviso(`escalaMaskable, no desenho ${arquivo}, tem de ser maior que 0 e no máximo 1; veio ${escalaMaskable}`)
  const arquivos = para.flatMap((p) => DESTINOS[p]).map(({ nome, lado, lados, raio, maskable, margem }) => {
    const um = (l) => png(l, desenhar(desenho, l, { raio, margem, escala: maskable ? escalaMaskable : 1 }))
    return [nome, lados ? ico(lados.map((l) => ({ lado: l, dados: um(l) }))) : um(lado)]
  })
  return svg ? [...arquivos, ['icon.svg', svg]] : arquivos
}

async function principal(args) {
  const { desenho, saida, para: lista, regravar } = lerOpcoes(args)
  if (!desenho || !saida || !lista) throw new Aviso(USO)
  const para = lista.split(',').map((p) => p.trim())
  if (!para.every((p) => Object.hasOwn(DESTINOS, p))) throw new Aviso(`--para "${lista}" não vale. Use um ou mais de: ${Object.keys(DESTINOS).join(', ')}`)
  // Tudo pronto na memória antes da primeira gravação: desenho com erro não deixa metade dos ícones trocada.
  const arquivos = await desenharTodos(desenho, para).catch((e) => {
    if (e instanceof Aviso) throw e
    // O Node não diz a linha do erro de sintaxe a quem importa o arquivo; o --check diz.
    const dica = e instanceof SyntaxError ? `\nPara ver a linha: node --check "${desenho}"` : ''
    throw new Aviso(`o desenho ${desenho} falhou:\n${inspect(e)}${dica}`)
  })
  const existentes = (await Promise.all(arquivos.map(async ([nome]) => ({ nome, info: await lstat(path.join(saida, nome)).catch((e) => { if (e.code !== 'ENOENT') throw e }) })))).filter((e) => e.info)
  const estranhos = existentes.filter((e) => !e.info.isFile()).map((e) => e.nome)
  if (estranhos.length) throw new Aviso(`não gravei nada: em ${saida}, ${estranhos.join(', ')} é pasta ou atalho para outro lugar. Use outra pasta.`)
  if (existentes.length && !regravar) throw new Aviso(`não gravei nada: já existe em ${saida}: ${existentes.map((e) => e.nome).join(', ')}. Use outra pasta, ou --regravar para trocar.`)
  await mkdir(saida, { recursive: true })
  for (const [nome, dados] of arquivos) await writeFile(path.join(saida, nome), dados)
  console.log(`ok: ${arquivos.map(([nome]) => nome).join(', ')} em ${saida}\n\n${trechos(para, arquivos.some(([nome]) => nome === 'icon.svg'))}`)
}

// Sem await aqui: o desenho importa as formas deste arquivo, e um await no topo travaria os dois.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal(process.argv.slice(2)).catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
