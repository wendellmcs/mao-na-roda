// A peça docs-atuais contra um servidor local que responde como o Context7. A suíte não usa a internet.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, describe, it } from 'node:test'

const SCRIPT = fileURLToPath(new URL('../pacotes/programar/skills/docs-atuais/scripts/docs.mjs', import.meta.url))
let servidor, url, pedidos, responder

const sse = (o) => `event: message\ndata: ${JSON.stringify(o)}\n\n`
const resultado = (text, isError = false) => sse({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text }], isError } })
const rodar = (args, alvo = url) =>
  new Promise((ok) => execFile(process.execPath, [SCRIPT, ...args], { env: { ...process.env, DOCS_URL: alvo } }, (e, out, err) => ok({ codigo: e ? Number(e.code) : 0, out, err })))

beforeEach(async () => {
  pedidos = []
  responder = () => ({ corpo: resultado('texto da doc') })
  servidor = createServer(async (req, res) => {
    let corpo = ''
    for await (const p of req) corpo += p
    pedidos.push(JSON.parse(corpo))
    const r = responder()
    res.writeHead(r.status ?? 200, { 'content-type': r.tipo ?? 'text/event-stream' }).end(r.corpo)
  })
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok))
  url = `http://127.0.0.1:${servidor.address().port}/mcp`
})
afterEach(() => new Promise((ok) => servidor.close(ok)))

describe('docs-atuais', () => {
  it('achar pergunta o id da biblioteca', async () => {
    const r = await rodar(['achar', 'preact', 'usar signals'])
    assert.deepEqual([r.codigo, r.out], [0, 'texto da doc\n'])
    assert.equal(pedidos[0].method, 'tools/call')
    assert.deepEqual(pedidos[0].params, { name: 'resolve-library-id', arguments: { libraryName: 'preact', query: 'usar signals' } })
  })

  it('ler traz a documentação do id, e aceita resposta em JSON puro', async () => {
    responder = () => ({ tipo: 'application/json', corpo: JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: 'json' }] } }) })
    const r = await rodar(['ler', '/preactjs/signals', 'useSignal'])
    assert.equal(r.out, 'json\n')
    responder = () => ({ tipo: 'application/json', corpo: JSON.stringify({ result: { content: [{ type: 'text', text: 'em linhas' }] } }, null, 2) })
    assert.equal((await rodar(['ler', '/preactjs/signals', 'useSignal'])).out, 'em linhas\n')
    assert.deepEqual(pedidos[0].params, { name: 'query-docs', arguments: { libraryId: '/preactjs/signals', query: 'useSignal' } })
  })

  it('toda falha sai com código 1 e motivo, nunca como documentação', async () => {
    for (const [r, motivo] of [
      [{ status: 429, corpo: 'x' }, /limite.*sem chave/i],
      [{ status: 500, corpo: 'x' }, /500.*documentação oficial/],
      [{ corpo: resultado('biblioteca não existe', true) }, /biblioteca não existe/],
      [{ corpo: sse({ jsonrpc: '2.0', id: 1, error: { message: 'pedido ruim' } }) }, /pedido ruim/],
      [{ corpo: 'nada' }, /não entendi.*documentação oficial/],
    ]) {
      responder = () => r
      const s = await rodar(['ler', '/a/b', 'c'])
      assert.deepEqual([s.codigo, s.out], [1, ''])
      assert.match(s.err, motivo)
    }
    assert.match((await rodar(['ler', '/a/b', 'c'], 'http://127.0.0.1:1/mcp')).err, /não consegui falar/)
  })

  it('conexão cortada no meio da resposta também diz que foi o Context7', async () => {
    servidor.removeAllListeners('request')
    servidor.on('request', (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'content-length': '999' })
      res.write('data: {')
      setTimeout(() => res.destroy(), 50)
    })
    const r = await rodar(['ler', '/a/b', 'c'])
    assert.equal(r.codigo, 1)
    assert.match(r.err, /não consegui falar com o Context7/)
  })

  it('sem argumento, ou com id que não é id, explica o uso e não faz pedido', async () => {
    for (const args of [[], ['ler', 'preact', 'x'], ['achar', 'preact'], ['outra', 'a', 'b'], ['ler', '/a/b', 'how', 'to']]) {
      const r = await rodar(args)
      assert.equal(r.codigo, 1)
      assert.match(r.err, /Uso:/)
    }
    assert.equal(pedidos.length, 0)
  })

  it('não envia pergunta com e-mail, chave ou caminho de pasta', async () => {
    for (const q of ['erro de fulano@example.com', 'token ghp_abcdefghij0123456789', 'falha em /home/x/app', 'chave sk-abcdefghij0123456789', 'FULANO@EXEMPLO.COM', 'AIza' + 'b1'.repeat(17), 'glpat-' + 'a1'.repeat(10), 'npm_' + 'a1'.repeat(18), 'SG.' + 'a1'.repeat(11), 'whsec_' + 'a1'.repeat(16), 'sb_secret_' + 'a1'.repeat(10), 'Bearer ' + 'a1b2'.repeat(10), 'password=hunter2hunter2', 'postgres://u:p@localhost/x', '-----BEGIN PRIVATE KEY-----', '/root/app/x']) {
      const r = await rodar(['ler', '/a/b', q])
      assert.equal(r.codigo, 1)
      assert.match(r.err, /não enviei/)
    }
    assert.equal(pedidos.length, 0)
    for (const q of ['how to use the @Component decorator', 'next.js app router caching in v16', 'how to set a secret with wrangler', 'npm_config_min_release_age option', 'npm-package-json-checks usage']) assert.equal((await rodar(['ler', '/a/b', q])).codigo, 0)
  })

  it('tira caracteres de controle do texto que volta', async () => {
    responder = () => ({ corpo: resultado('a\u001b[2Jb\nc') })
    assert.equal((await rodar(['ler', '/a/b', 'c'])).out, 'a[2Jb\nc\n')
  })
})
