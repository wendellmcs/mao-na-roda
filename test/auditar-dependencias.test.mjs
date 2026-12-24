// A skill auditar-dependencias contra um registro npm local. A suíte não usa a internet.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'

const SCRIPT = path.resolve(import.meta.dirname, '../pacotes/programar/skills/auditar-dependencias/scripts/auditar.mjs')
const haMeses = (n) => new Date(Date.now() - n * 30.44 * 86_400_000 - 3_600_000).toISOString()
let servidor
let url
let pasta
let pedidos
let senhas
let avisos
let meses
let deps
let aposentadas
let espera
let abertos
let pico

const rodar = (args = [pasta], env = {}) =>
  new Promise((ok) => execFile(process.execPath, [SCRIPT, ...args], { env: { ...process.env, npm_config_registry: url, npm_config_cache: path.join(pasta, '.cache'), npm_config_fetch_retries: '0', ...env } }, (e, out, err) => ok({ codigo: e ? Number(e.code) : 0, out, err })))
const pacote = (nome, version, extra = {}) => ({ version, resolved: `${url}/${nome}/-/${nome}-${version}.tgz`, ...extra })
const gravar = async (packages) => {
  await writeFile(path.join(pasta, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0', ...packages[''] }))
  await writeFile(path.join(pasta, 'package-lock.json'), JSON.stringify({ name: 'app', version: '1.0.0', lockfileVersion: 3, requires: true, packages }))
}

beforeEach(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), 'auditar-'))
  pedidos = []
  senhas = []
  avisos = {}
  meses = {}
  deps = {}
  aposentadas = {}
  espera = abertos = pico = 0
  servidor = createServer(async (req, res) => {
    req.resume()
    pedidos.push(`${req.method} ${req.url}`)
    if (req.headers.authorization) senhas.push(req.headers.authorization)
    if (req.method === 'POST') return avisos ? res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(avisos)) : res.writeHead(400).end('{}')
    const nome = decodeURIComponent(req.url.slice(1))
    // O npm pergunta por ele mesmo (GET /npm) enquanto o script trabalha: fora da contagem.
    if (!(nome in meses)) return res.writeHead(404).end('{}')
    pico = Math.max(pico, ++abertos)
    await new Promise((ok) => setTimeout(ok, espera))
    abertos--
    return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ name: nome, 'dist-tags': { latest: '9.0.0' }, time: Number.isNaN(meses[nome]) ? {} : { '9.0.0': haMeses(meses[nome]) }, versions: { '1.0.0': { name: nome, version: '1.0.0', dependencies: deps[nome], deprecated: aposentadas[nome] }, '9.0.0': { name: nome, version: '9.0.0' } } }))
  })
  await new Promise      ((ok) => servidor.listen(0, '127.0.0.1', ok))
  url = `http://127.0.0.1:${(servidor.address()).port}`
})
afterEach(async () => {
  servidor.closeAllConnections()
  await new Promise((ok) => servidor.close(ok))
  await rm(pasta, { recursive: true, force: true })
})

describe('auditar-dependencias', () => {
  it('mostra a falha da versão do lock, a mais grave primeiro, com onde ela vive e o conserto', async () => {
    await gravar({ '': { dependencies: { viva: '^1.0.0' }, devDependencies: { ferramenta: '1.0.0' } }, 'node_modules/viva': pacote('viva', '1.0.0'), 'node_modules/ferramenta': pacote('ferramenta', '1.0.0', { dev: true }) })
    meses = { viva: 1, ferramenta: 30 }
    const aviso = (id, severity, title) => ({ id, url: `https://ghsa/${id}`, title, severity, vulnerable_versions: '<2.0.0' })
    avisos = { ferramenta: [aviso(1, 'low', 'vaza pouco')], viva: [aviso(11, 'moderate', 'trava'), aviso(12, 'critical', 'roda comando'), { ...(aviso(13, 'critical', 'roda comando')), url: 'https://ghsa/12' }] }
    const r = await rodar()
    assert.equal(r.codigo, 0, r.err)
    assert.match(r.out, /Falhas conhecidas \(3\), por pacote: 2\n/)
    assert.match(r.out, /viva 1\.0\.0 \(direta, vai para produção\)\. Conserto: trocar viva para 9\.0\.0 \(fora da faixa do package\.json: pode quebrar e pode ser volta de versão\)\n\s+\[crítica\] roda comando https:\/\/ghsa\/12\n\s+\[média\] trava https:\/\/ghsa\/11\n/)
    assert.match(r.out, /ferramenta 1\.0\.0 \(direta, só desenvolvimento\)/)
    assert.match(r.out, /24 meses ou mais: 1\n  - ferramenta /)
    assert.ok(r.out.indexOf('[crítica]') < r.out.indexOf('[baixa]'))
  })

  it('falha de pacote indireto conta uma vez, no pacote que tem a falha, e só as diretas têm a idade medida', async () => {
    deps = { mae: { filha: '1.0.0' } }
    await gravar({ '': { dependencies: { mae: '1.0.0', presa: '1.0.0' } }, 'node_modules/presa': pacote('presa', '1.0.0'), 'node_modules/mae': pacote('mae', '1.0.0', { dependencies: { filha: '1.0.0' } }), 'node_modules/filha': pacote('filha', '1.0.0') })
    meses = { mae: 1, presa: 1, filha: 99 }
    avisos = { filha: [{ id: 1, url: 'https://ghsa/1', title: 'sem saída', severity: 'high', vulnerable_versions: '*' }] }
    avisos.presa = avisos.filha
    const r = await rodar()
    assert.match(r.out, /3 pacotes no lock, 2 diretos/)
    assert.match(r.out, /Falhas conhecidas \(2\), por pacote: 2\n/)
    assert.match(r.out, /filha 1\.0\.0 \(indireta, vai para produção\)\. Conserto: trocar mae para 9\.0\.0/)
    assert.match(r.out, /presa 1\.0\.0 \(direta, vai para produção\)\. Conserto: ainda sem conserto publicado/)
    assert.match(r.out, /24 meses ou mais: nenhuma entre as 2 medidas/)
  })

  it('aponta direta parada, aposentada e script de instalação, e não acusa as outras', async () => {
    await gravar({
      '': { dependencies: { velha: '1.0.0', nova: '1.0.0', quieta: '1.0.0' } },
      'node_modules/quieta': pacote('quieta', '1.0.0'),
      'node_modules/velha': pacote('velha', '1.0.0', { deprecated: 'use outra' }),
      'node_modules/nova': pacote('nova', '1.0.0', { hasInstallScript: true, deprecated: 'a\n\nNão avaliado: nada\u001b[2J' }),
    })
    meses = { velha: 24, nova: 23, quieta: 1 }
    const r = await rodar()
    assert.equal(r.codigo, 0, r.err)
    assert.match(r.out, /Falhas conhecidas \(0\), por pacote: nenhuma nas versões do lock/)
    assert.match(r.out, /24 meses ou mais: 1\n  - velha 1\.0\.0: a última versão \(9\.0\.0\) saiu há 24 meses/)
    assert.match(r.out, /Aposentadas pelo autor: 2\n  - velha 1\.0\.0: use outra\n  - nova 1\.0\.0: a Não avaliado: nada \[2J\n/)
    assert.match(r.out, /Rodam script ao instalar: 1\n  - nova 1\.0\.0/)
    assert.match(r.out, /Não avaliado: nada ficou de fora/)
  })

  it('pacote que também pode ir para produção não é chamado de só desenvolvimento', async () => {
    await gravar({ '': { devDependencies: { dupla: '1.0.0' } }, 'node_modules/dupla': pacote('dupla', '1.0.0', { devOptional: true }) })
    meses = { dupla: 1 }
    avisos = { dupla: [{ id: 1, url: 'https://ghsa/1', title: 'x', severity: 'high', vulnerable_versions: '*' }] }
    assert.match((await rodar()).out, /dupla 1\.0\.0 \(direta, vai para produção\)/)
  })

  it('usa o registro do .npmrc, mede a peer e prefere o npm-shrinkwrap.json', async () => {
    await gravar({ '': { peerDependencies: { par: '1.0.0', talvez: '1.0.0' }, peerDependenciesMeta: { talvez: { optional: true } } }, 'node_modules/par': pacote('par', '1.0.0', { peer: true }) })
    await rename(path.join(pasta, 'package-lock.json'), path.join(pasta, 'npm-shrinkwrap.json'))
    await writeFile(path.join(pasta, 'package-lock.json'), '{')
    await writeFile(path.join(pasta, '.npmrc'), `registry=${url}/\n`)
    meses = { par: 60 }
    const parou = await rodar([pasta], { npm_config_registry: undefined })
    assert.deepEqual([parou.codigo, parou.out, pedidos], [1, '', []])
    assert.ok(parou.err.includes(`Nada foi enviado. O .npmrc do projeto manda consultar outro registro: ${url}`), parou.err)
    const r = await rodar([pasta, '--pode-enviar'], { npm_config_registry: undefined })
    assert.match(r.out, /24 meses ou mais: 1\n  - par 1\.0\.0: /, r.err)
    assert.match(r.out, /Não avaliado: nada ficou de fora/)
  })

  it('endereço do registro público no lock é medido no registro configurado, como o npm faz', async () => {
    await gravar({ '': { dependencies: { velha: '1.0.0' } }, 'node_modules/velha': pacote('velha', '1.0.0', { resolved: 'https://registry.npmjs.org/velha/-/velha-1.0.0.tgz' }) })
    meses = { velha: 40 }
    assert.match((await rodar()).out, /24 meses ou mais: 1\n  - velha 1\.0\.0: /)
    assert.ok(pedidos.includes('GET /velha'))
  })

  it('sem conseguir ler o registro configurado, diz isso e não pergunta a nenhum', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    const bin = path.join(pasta, 'bin')
    await mkdir(bin)
    await writeFile(path.join(bin, 'npm'), '#!/bin/sh\n[ "$1" = config ] && exit 1\necho \'{"vulnerabilities":{}}\'\n', { mode: 0o755 })
    const r = await rodar([pasta, '--pode-enviar'], { PATH: `${bin}:${process.env.PATH}` })
    assert.match(r.out, /idade de nova: não consegui ler no npm qual registro o projeto usa/)
    assert.deepEqual(pedidos, [])
  })

  it('consulta o registro em grupos e mede todas', async () => {
    const nomes = Array.from({ length: 20 }, (_, i) => `p${i}`)
    meses = Object.fromEntries(nomes.map((n) => [n, 1]))
    await gravar({ '': { dependencies: Object.fromEntries(nomes.map((n) => [n, '1.0.0'])) }, ...Object.fromEntries(nomes.map((n) => [`node_modules/${n}`, pacote(n, '1.0.0')])) })
    espera = 15
    assert.match((await rodar()).out, /nenhuma entre as 20 medidas/)
    assert.equal(pico, 8)
  })

  it('o que não deu para medir é dito, e o nome de pacote de fora do registro não é perguntado', async () => {
    await gravar({
      '': { dependencies: { particular: 'git+ssh://x', sumida: '1.0.0', semdata: '1.0.0', apelido: 'npm:real@1.0.0' }, optionalDependencies: { ausente: '1.0.0' } },
      'node_modules/semdata': pacote('semdata', '1.0.0'),
      'node_modules/apelido': { name: 'real', ...pacote('real', '1.0.0') },
      'node_modules/particular': { version: '1.0.0', resolved: 'git+ssh://git@exemplo/particular.git#abc' },
      'node_modules/sumida': pacote('sumida', '1.0.0'),
    })
    meses = { semdata: NaN, real: 50 }
    const r = await rodar([pasta, '--pode-enviar'])
    assert.match(r.out, /24 meses ou mais: 1\n  - real 1\.0\.0: /)
    assert.match(r.out, /idade de semdata: o registro não informou a data/)
    assert.match(r.out, /idade de ausente: não está instalada no lock/)
    assert.match(r.out, /idade de particular: não veio do registro/)
    assert.match(r.out, /idade de sumida: o registro respondeu 404/)
    assert.ok(!pedidos.some((p) => p.startsWith('GET') && p.includes('particular')))
  })

  it('auditoria que falhou nunca vira "nenhuma falha": sai com código 1', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    meses = { nova: 1 }
    avisos = null
    const r = await rodar()
    assert.equal(r.codigo, 1)
    assert.match((await rodar([pasta, '--pode-enviar'], { AUDITAR_PRAZO_MS: '1' })).out, /falhas conhecidas: o npm não respondeu a tempo/)
    assert.match(r.out, /Falhas conhecidas: NÃO AVALIADO/)
    assert.doesNotMatch(r.out, /nenhuma nas versões/)
    assert.match(r.out, /Não avaliado: 1\n  - falhas conhecidas: /)
    assert.doesNotMatch(r.out, /Cannot convert/)
  })

  it('pacote de fora do registro: sem --pode-enviar nada sai do computador', async () => {
    await gravar({ '': { dependencies: { particular: 'git+ssh://x' } }, 'node_modules/particular': { version: '1.0.0', resolved: 'git+ssh://git@exemplo/particular.git#abc' } })
    const r = await rodar()
    assert.deepEqual([r.codigo, r.out], [1, ''])
    assert.match(r.err, /Nada foi enviado\. 1 pacote.*particular 1\.0\.0.*--pode-enviar/)
    assert.deepEqual(pedidos.filter((p) => p.startsWith('POST') || p.includes('particular')), [])
  })

  it('pacote malicioso vem primeiro e não recebe sugestão de troca de versão', async () => {
    await gravar({ '': { dependencies: { grave: '1.0.0', isca: '1.0.0' } }, 'node_modules/grave': pacote('grave', '1.0.0'), 'node_modules/isca': pacote('isca', '1.0.0') })
    meses = { grave: 1, isca: 1 }
    const aviso = (id, title) => ({ id, url: `https://ghsa/${id}`, title, severity: 'critical', vulnerable_versions: '*' })
    avisos = { grave: [aviso(1, 'roda comando')], isca: [aviso(2, 'Malware in isca')] }
    const { out } = await rodar()
    assert.match(out, /isca 1\.0\.0 \(direta, vai para produção\)\. PACOTE MALICIOSO/)
    assert.ok(out.indexOf('isca 1.0.0') < out.indexOf('grave 1.0.0'))
  })

  it('reconhece pacote malicioso pelo CWE ou pela palavra em qualquer parte do título', async () => {
    const casos = [['Embedded malware in x', []], ['x@4.4.2 contains malware after npm account takeover', []], ['Embedded Malicious Code in x', []], ['Critical severity vulnerability that affects x', ['CWE-506']]]
    await gravar({ '': { dependencies: { isca: '1.0.0' } }, 'node_modules/isca': pacote('isca', '1.0.0') })
    meses = { isca: 1 }
    // Número diferente em cada um: o npm guarda o aviso pelo número e repetiria o primeiro.
    for (const [i, [title, cwe]] of casos.entries()) {
      avisos = { isca: [{ id: i + 1, url: `https://ghsa/${i + 1}`, title, cwe, severity: 'critical', vulnerable_versions: '*' }] }
      const { out } = await rodar()
      assert.match(out, /PACOTE MALICIOSO/, title)
      assert.doesNotMatch(out, /Conserto:/, title)
    }
    avisos = { isca: [{ id: 99, url: 'https://ghsa/99', title: 'Crash on malicious input', cwe: ['CWE-20'], severity: 'high', vulnerable_versions: '*' }] }
    assert.doesNotMatch((await rodar()).out, /PACOTE MALICIOSO/)
  })

  it('o .npmrc do projeto não leva variável do ambiente para fora', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    meses = { nova: 1 }
    await writeFile(path.join(pasta, '.npmrc'), `registry=${url}/\${SEGREDO}/\n`)
    for (const args of [[pasta], [pasta, '--pode-enviar']]) {
      const r = await rodar(args, { SEGREDO: 'valor-secreto', npm_config_registry: undefined })
      assert.deepEqual([r.codigo, r.out, pedidos], [1, '', []])
      assert.match(r.err, /\$\{SEGREDO\}/)
      assert.doesNotMatch(r.err, /valor-secreto/)
    }
    await writeFile(path.join(pasta, '.npmrc'), `${url.replace('http:', '')}/:_authToken=\${SEGREDO}\n`)
    const r = await rodar([pasta], { SEGREDO: 'valor-secreto' })
    assert.equal(r.codigo, 0, r.err)
    assert.ok(pedidos.some((p) => p.startsWith('POST')))
    assert.deepEqual(senhas, [])
  })

  it('configuração que esconde pacote ou corta a rede não vira "nenhuma falha"', async () => {
    await gravar({ '': { devDependencies: { ferramenta: '1.0.0' } }, 'node_modules/ferramenta': pacote('ferramenta', '1.0.0', { dev: true }) })
    meses = { ferramenta: 1 }
    avisos = { ferramenta: [{ id: 1, url: 'https://ghsa/1', title: 'x', severity: 'high', vulnerable_versions: '*' }] }
    for (const env of [{ NODE_ENV: 'production' }, { npm_config_omit: 'dev' }, { npm_config_offline: 'true' }]) assert.match((await rodar([pasta], env)).out, /Falhas conhecidas \(1\)/, JSON.stringify(env))
    for (const linha of ['omit=dev', 'offline=true']) {
      await writeFile(path.join(pasta, '.npmrc'), `${linha}\n`)
      assert.match((await rodar()).out, /Falhas conhecidas \(1\)/, linha)
    }
  })

  it('pacote que não diz de onde veio também espera o sim', async () => {
    await gravar({ '': { dependencies: { '@empresa/segredo': '1.0.0' } }, 'node_modules/@empresa/segredo': { version: '1.0.0' } })
    const r = await rodar()
    assert.deepEqual([r.codigo, r.out, pedidos], [1, '', []])
    assert.match(r.err, /@empresa\/segredo 1\.0\.0/)
  })

  it('acha a falha que só existe dentro de um workspace', async () => {
    await gravar({ '': { workspaces: ['app'] }, app: { name: 'app-interno', version: '1.0.0', dependencies: { velha: '1.0.0' } }, 'node_modules/app-interno': { resolved: 'app', link: true }, 'app/node_modules/velha': pacote('velha', '1.0.0') })
    meses = { velha: 1 }
    avisos = { velha: [{ id: 1, url: 'https://ghsa/1', title: 'x', severity: 'high', vulnerable_versions: '*' }] }
    assert.match((await rodar()).out, /Falhas conhecidas \(1\), por pacote: 1\n  - velha 1\.0\.0/)
  })

  it('lê as diretas de cada workspace e não muda a pasta do projeto', async () => {
    await gravar({
      '': { workspaces: ['app', 'outro'], dependencies: { outro: '1.0.0' } },
      outro: { version: '1.0.0' },
      'node_modules/outro': { resolved: 'outro', link: true },
      app: { name: 'app-interno', version: '1.0.0', dependencies: { velha: '1.0.0' } },
      'node_modules/app-interno': { resolved: 'app', link: true },
      'app/node_modules/velha': pacote('velha', '1.0.0'),
    })
    meses = { velha: 40 }
    const antes = (await readdir(pasta)).filter((f) => f !== '.cache')
    const r = await rodar()
    assert.match(r.out, /1 pacotes no lock, 2 diretos/)
    assert.match(r.out, /Não avaliado: nada ficou de fora/)
    assert.match(r.out, /velha 1\.0\.0: .* há 40 meses/)
    assert.deepEqual((await readdir(pasta)).filter((f) => f !== '.cache'), antes)
  })

  it('sem lock, lock quebrado ou antigo e uso errado dizem o motivo', async () => {
    assert.match((await rodar()).err, /não consegui ler o package-lock\.json.*ENOENT/)
    await writeFile(path.join(pasta, 'package-lock.json'), '{')
    assert.match((await rodar()).err, /não é um JSON válido/)
    await writeFile(path.join(pasta, 'package-lock.json'), '{"lockfileVersion":1,"dependencies":{}}')
    assert.match((await rodar()).err, /formato antigo/)
    for (const args of [[], [pasta, 'x']]) {
      const r = await rodar(args)
      assert.deepEqual([r.codigo, r.out], [1, ''])
      assert.match(r.err, /^Uso:/)
    }
  })

  it('pacote particular embutido no projeto também espera o sim', async () => {
    await gravar({ '': { dependencies: { '@emp/segredo': 'git+ssh://x' }, bundleDependencies: ['@emp/segredo'] }, 'node_modules/@emp/segredo': { version: '1.0.0', inBundle: true, resolved: 'git+ssh://git@exemplo/s.git#abc' } })
    const r = await rodar()
    assert.deepEqual([r.codigo, r.out, pedidos], [1, '', []])
    assert.match(r.err, /@emp\/segredo/)
  })

  it('o que o npm pularia calado aparece como não avaliado, com código 1', async () => {
    meses = { nova: 1 }
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': { resolved: `${url}/nova/-/nova-1.0.0.tgz` } })
    const semVersao = await rodar()
    assert.equal(semVersao.codigo, 1)
    assert.match(semVersao.out, /nova: está no lock sem a versão/)
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    await writeFile(path.join(pasta, 'package.json'), JSON.stringify({ dependencies: { nova: '^2.0.0', perigosa: '1.0.0' } }))
    const escondida = await rodar()
    assert.equal(escondida.codigo, 1)
    assert.match(escondida.out, /perigosa: o package\.json pede "1\.0\.0" e o lock não registra isso/)
    assert.match(escondida.out, /nova: o package\.json pede "\^2\.0\.0" e o lock não registra isso/)
  })

  it('vê a dependência escondida no package.json de um workspace', async () => {
    await gravar({ '': { workspaces: ['app'] }, app: { name: 'app-interno', version: '1.0.0' }, 'node_modules/app-interno': { resolved: 'app', link: true } })
    await mkdir(path.join(pasta, 'app'))
    await writeFile(path.join(pasta, 'app', 'package.json'), JSON.stringify({ dependencies: { perigosa: '1.0.0' } }))
    const r = await rodar()
    assert.equal(r.codigo, 1)
    assert.match(r.out, /perigosa: o package\.json de app pede/)
  })

  it('dependência que é pasta do computador é citada', async () => {
    await gravar({ '': { dependencies: { local: 'file:./local' } }, local: { version: '1.0.0' }, 'node_modules/local': { resolved: 'local', link: true } })
    assert.match((await rodar()).out, /local: é uma pasta ou arquivo local/)
  })

  it('comentário no .npmrc não entra no endereço', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    meses = { nova: 1 }
    for (const fim of [' ; nosso', ' # nosso', '/']) {
      await writeFile(path.join(pasta, '.npmrc'), `registry=${url}${fim}\n`)
      const r = await rodar()
      assert.equal(r.codigo, 0, r.err)
    }
  })

  it('interrompido no meio, não deixa a cópia no temporário', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    meses = { nova: 1 }
    espera = 20_000
    const tmp = path.join(pasta, 'tmp')
    await mkdir(tmp)
    for (const sinal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
      const antes = pedidos.length
      const p = execFile(process.execPath, [SCRIPT, pasta], { env: { ...process.env, TMPDIR: tmp, npm_config_registry: url, npm_config_cache: path.join(pasta, '.cache') } })
      const fim = new Promise((ok) => p.on('exit', ok))
      while (!pedidos.slice(antes).includes('GET /nova')) await new Promise((ok) => setTimeout(ok, 20))
      assert.equal((await readdir(tmp)).filter((n) => n.startsWith('auditar-npm-')).length, 1)
      p.kill(sinal)
      await fim
      assert.deepEqual((await readdir(tmp)).filter((n) => n.startsWith('auditar-npm-')), [], sinal)
    }
  })

  it('dependência indireta do git aparece como não avaliada', async () => {
    await gravar({ '': { dependencies: { mae: '1.0.0' } }, 'node_modules/mae': pacote('mae', '1.0.0', { dependencies: { oculta: 'git+ssh://x' } }), 'node_modules/oculta': { version: '1.0.0', resolved: 'git+ssh://git@exemplo/oculta.git#abc' } })
    meses = { mae: 1 }
    assert.match((await rodar([pasta, '--pode-enviar'])).out, /falhas de oculta 1\.0\.0: não veio do registro/)
  })

  it('endereço que baixa outro pacote é apontado, com código 1', async () => {
    const com = async (nome, resolved, extra = {}) => {
      await gravar({ '': { dependencies: { [nome]: '1.0.0' } }, [`node_modules/${nome}`]: { version: '1.0.0', resolved, ...extra } })
      meses = { [nome]: 1 }
      return rodar()
    }
    const npmjs = 'https://registry.npmjs.org'
    for (const ruim of [`${npmjs}/atacante/-/atacante-6.6.6.tgz`, `${npmjs}/viva/-/viva-6.6.6.tgz`, `${npmjs}/atacante/-/viva-1.0.0.tgz`, `${url}/atacante/-/atacante-1.0.0.tgz`]) {
      const r = await com('viva', ruim)
      assert.equal(r.codigo, 1, ruim)
      assert.match(r.out, /ENDEREÇO NÃO BATE COM O PACOTE[^\n]*: 1\n {2}- viva 1\.0\.0/, ruim)
    }
    for (const [nome, bom] of [['viva', `${npmjs}/viva/-/viva-1.0.0.tgz`], ['@dono/viva', `${npmjs}/@dono/viva/-/viva-1.0.0.tgz`], ['@dono/viva', `${npmjs}/@dono%2fviva/-/viva-1.0.0.tgz`]]) {
      const r = await com(nome, bom)
      assert.equal(r.codigo, 0, bom)
      assert.doesNotMatch(r.out, /NÃO BATE/, bom)
    }
  })

  it('aposentada depois de o lock ser gerado aparece pela resposta do registro', async () => {
    await gravar({ '': { dependencies: { nova: '1.0.0' } }, 'node_modules/nova': pacote('nova', '1.0.0') })
    meses = { nova: 1 }
    aposentadas = { nova: 'use outra' }
    assert.match((await rodar()).out, /Aposentadas pelo autor: 1\n {2}- nova 1\.0\.0: use outra/)
  })
})
