import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../pacotes/trabalho/skills/aprovar-em-lote/scripts/painel.mjs', import.meta.url))

function rodar(dados) {
  const pasta = mkdtempSync(join(tmpdir(), 'painel-'))
  mkdirSync(join(pasta, 'img'))
  writeFileSync(join(pasta, 'img', 'a.png'), 'PNG')
  const [entrada, saida] = [join(pasta, 'itens.json'), join(pasta, 'painel.html')]
  writeFileSync(entrada, JSON.stringify(dados))
  const gerar = () => spawnSync(process.execPath, [SCRIPT, entrada, saida], { encoding: 'utf8', cwd: tmpdir() })
  const r = gerar()
  return { codigo: r.status, erro: r.stderr.trim(), gerar, ler: () => readFileSync(saida, 'utf8') }
}
const item = (extra = {}) => ({ id: 'a', titulo: 'A', ...extra })
const embutido = (html) => JSON.parse(/const dados = ([^\n]*);\n/.exec(html)[1])

test('o texto do item chega inteiro e não consegue virar código da página', () => {
  const texto = '</script><script>alert(1)</script><!-- "aspas" \u2028 $& $1'
  const r = rodar({ titulo: texto, itens: [item({ texto, antes: texto, depois: '' })] })
  assert.equal(r.codigo, 0)
  const html = r.ler()
  assert.equal(html.match(/<\/script>/g).length, 1)
  assert.deepEqual(embutido(html), { titulo: texto, itens: [item({ texto, antes: texto, depois: '' })] })
})

test('a página proíbe a rede', () => {
  const html = rodar({ titulo: 'T', itens: [item()] }).ler()
  assert.match(html, /Content-Security-Policy" content="default-src 'none'; img-src data:;/)
})

test('a imagem vai dentro do arquivo, e o caminho conta a partir do JSON', () => {
  const r = rodar({ titulo: 'T', itens: [item({ imagem: 'img/a.png' })] })
  assert.equal(embutido(r.ler()).itens[0].imagem, `data:image/png;base64,${Buffer.from('PNG').toString('base64')}`)
})

test('lista diferente não herda os votos da anterior', () => {
  const chave = (t) => /const CHAVE = "(painel-[0-9a-f]{16})"/.exec(rodar({ titulo: 'T', itens: [item({ texto: t })] }).ler())[1]
  assert.notEqual(chave('um'), chave('dois'))
  assert.equal(chave('um'), chave('um'))
})

test('não escreve por cima de um painel que já existe', () => {
  const r = rodar({ titulo: 'T', itens: [item()] })
  const segunda = r.gerar()
  assert.equal(segunda.status, 1)
  assert.match(segunda.stderr, /já existe; escolha outro nome/)
})

test('recusa a lista errada dizendo qual item e por quê', () => {
  const casos = [
    [null, /falta "titulo"/],
    [{ titulo: ' ', itens: [item()] }, /falta "titulo"/],
    [{ titulo: 'T', itens: [] }, /pelo menos um item/],
    [{ titulo: 'T', itens: [item(), null] }, /item 2: não é um objeto/],
    [{ titulo: 'T', itens: [{ id: 'a' }] }, /item 1: falta "titulo"/],
    [{ titulo: 'T', itens: [{ id: ' ', titulo: 'A' }] }, /item 1: falta "id"/],
    [{ titulo: 'T', itens: [item(), item()] }, /item 2: id repetido "a"/],
    [{ titulo: 'T', itens: [item({ descricao: 'x' })] }, /campo desconhecido "descricao"/],
    [{ titulo: 'T', itens: [item({ texto: 3 })] }, /"texto" precisa ser texto/],
    [{ titulo: 'T', itens: [item({ link: 'javascript:alert(1)' })] }, /"link" precisa começar/],
    [{ titulo: 'T', itens: [item({ imagem: 'img/a.svg' })] }, /a imagem precisa ser/],
    [{ titulo: 'T', itens: [item({ imagem: 'falta.png' })] }, /item 1: não consegui abrir a imagem "falta\.png" \(ENOENT\)/],
  ]
  for (const [dados, motivo] of casos) {
    const r = rodar(dados)
    assert.equal(r.codigo, 1)
    assert.match(r.erro, motivo)
  }
  assert.equal(spawnSync(process.execPath, [SCRIPT]).status, 2)
})

test('aceita JSON com a marca que o Windows põe no começo', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'painel-'))
  const [entrada, saida] = [join(pasta, 'itens.json'), join(pasta, 'painel.html')]
  writeFileSync(entrada, `\uFEFF${JSON.stringify({ titulo: 'T', itens: [item()] })}`)
  const r = spawnSync(process.execPath, [SCRIPT, entrada, saida], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
})

test('arquivo que não abre, JSON quebrado e pasta que não existe dizem qual arquivo', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'painel-'))
  const [quebrado, bom] = [join(pasta, 'quebrado.json'), join(pasta, 'bom.json')]
  writeFileSync(quebrado, '{"titulo":"T",}')
  writeFileSync(bom, JSON.stringify({ titulo: 'T', itens: [item()] }))
  const erro = (entrada, saida) => spawnSync(process.execPath, [SCRIPT, entrada, saida], { encoding: 'utf8' }).stderr
  assert.match(erro(join(pasta, 'nada.json'), 'x.html'), /não consegui abrir .*nada\.json \(ENOENT\)/)
  assert.match(erro(quebrado, 'x.html'), /quebrado\.json não é um JSON válido/)
  assert.match(erro(bom, join(pasta, 'nada', 'x.html')), /não consegui gravar .*x\.html \(ENOENT\)/)
})

test('o resultado colado na conversa leva o título de cada item', () => {
  assert.match(rodar({ titulo: 'T', itens: [item()] }).ler(), /\{ id: i\.id, titulo: i\.titulo, voto:/)
})
