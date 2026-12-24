#!/usr/bin/env node
// Mede o risco das dependências npm de um projeto a partir do package-lock.json. Não instala nem executa nada delas.
// O que não deu para medir aparece como "não avaliado": nunca como risco e nunca como limpo.
import { execFile } from 'node:child_process'
import { rmSync } from 'node:fs'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const USO = 'Uso: node auditar.mjs <pasta do projeto> [--pode-enviar]   (a pasta precisa ter package-lock.json)'
const PRAZO_NPM = Number(process.env.AUDITAR_PRAZO_MS ?? 120_000) // a variável só existe para os testes
const POR_VEZ = 8
const NPMJS = 'https://registry.npmjs.org'
const MESES_PARADA = 24
const GRAUS = ['critical', 'high', 'moderate', 'low', 'info']
const NOMES = { critical: 'crítica', high: 'alta', moderate: 'média', low: 'baixa', info: 'aviso' }

async function lerLock(pasta) {
  // Quando os dois existem, o npm usa o npm-shrinkwrap.json.
  const ler = (nome) => readFile(path.join(pasta, nome), 'utf8')
  const texto = await ler('npm-shrinkwrap.json').catch(() => ler('package-lock.json')).catch((e) => {
    throw new Error(`não consegui ler o package-lock.json de ${pasta} (${e.code}). Este script só lê projeto npm; pnpm, yarn e bun têm auditoria própria.`)
  })
  let pacotes
  try {
    pacotes = JSON.parse(texto).packages
  } catch {
    throw new Error('o package-lock.json não é um JSON válido.')
  }
  if (!pacotes?.['']) throw new Error('o package-lock.json é de um formato antigo, sem a lista "packages". Precisa de npm 7 ou mais novo.')
  return { pacotes, texto }
}

// O npm roda numa cópia só com o package.json e o lock. Na pasta do projeto ele obedeceria ao .npmrc dela, que pode mandar
// variável de ambiente (senha, token) para o endereço que quiser.
// Do package.json vão só os campos de dependência: "packageManager" e "volta", por exemplo, poderiam trocar o npm usado.
const CAMPOS = ['name', 'version', 'dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies', 'peerDependenciesMeta', 'bundleDependencies', 'bundledDependencies', 'workspaces', 'overrides']
async function encherCopia(destino, projeto, texto) {
  await writeFile(path.join(destino, 'package.json'), JSON.stringify(Object.fromEntries(CAMPOS.filter((c) => projeto[c] !== undefined).map((c) => [c, projeto[c]]))))
  await writeFile(path.join(destino, 'package-lock.json'), texto)
}

async function lerProjeto(pasta, dentro) {
  const nome = path.join(dentro, 'package.json')
  const texto = await readFile(path.join(pasta, nome), 'utf8').catch((e) => {
    if (e.code === 'ENOENT') return null
    throw new Error(`não consegui ler o ${nome} (${e.code}).`)
  })
  if (texto === null) return null
  try {
    return Object(JSON.parse(texto.replace(/^\uFEFF/u, '')))
  } catch {
    throw new Error(`o ${nome} não é um JSON válido.`)
  }
}

// O npm audit só olha o lock. O que o package.json pede e o lock não registra seria instalado sem ter sido avaliado.
// atalho: confere as pastas que o lock já conhece. limite: pasta nova que entra por "pacotes/*" não aparece. trocar quando: houver um caso.
async function foraDoLock(pasta, pacotes, projeto) {
  const faltas = []
  for (const [dentro, registrado] of Object.entries(pacotes)) {
    if (dentro.includes('node_modules') || dentro.split('/').includes('..')) continue
    const p = dentro ? await lerProjeto(pasta, dentro) : projeto
    if (!p) continue
    const onde = dentro ? `o package.json de ${dentro}` : 'o package.json'
    for (const campo of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
      for (const [nome, faixa] of Object.entries(p[campo] ?? {})) {
        // O npm junta no lock a mesma dependência escrita em dois campos: vale em qualquer um deles.
        const noLock = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'].some((c) => registrado[c]?.[nome] === faixa)
        if (!noLock) faltas.push(`${nome}: ${onde} pede "${faixa}" e o lock não registra isso`)
      }
    }
    if (!dentro && JSON.stringify(p.workspaces) !== JSON.stringify(registrado.workspaces)) faltas.push('workspaces: a lista do package.json é diferente da do lock')
  }
  return [...new Set(faltas)]
}

const locais = (pacotes) =>
  Object.entries(pacotes).filter(([k]) => !k.includes('node_modules')).flatMap(([, p]) => Object.entries({ ...p.dependencies, ...p.devDependencies, ...p.optionalDependencies }))
    .filter(([, faixa]) => /^(file|link):/u.test(faixa)).map(([nome]) => `${nome}: é uma pasta ou arquivo local, que o registro não conhece; leia o código dela`)

// O registro pedido pelo .npmrc do projeto, como está escrito, sem trocar ${VARIAVEL} pelo valor.
async function registroPedido(pasta) {
  const texto = await readFile(path.join(pasta, '.npmrc'), 'utf8').catch((e) => {
    if (e.code === 'ENOENT') return ''
    throw new Error(`não consegui ler o .npmrc do projeto (${e.code}).`)
  })
  const achados = [...texto.matchAll(/^\s*["']?registry["']?\s*=\s*(.*?)\s*$/gmu)]
  const valor = achados.at(-1)?.[1] ?? ''
  // Depois de ; ou # é comentário, a não ser dentro de aspas.
  const semComentario = /^(["'])(.*?)\1/u.exec(valor)?.[2] ?? valor.replace(/[;#].*$/u, '').trim()
  return semComentario.replace(/\/+$/u, '')
}

const npm = (pasta, ...args) =>
  new Promise((ok) => {
    execFile('npm', args, { cwd: pasta, maxBuffer: 64 * 1024 * 1024, timeout: PRAZO_NPM }, (erro, saida) => ok({ erro, saida }))
  })

// O registro da configuração da pessoa, ou o do projeto quando ela autorizou. Sem resposta, devolve vazio: não supõe um.
async function registroDo(pasta, extra = []) {
  const { erro, saida } = await npm(pasta, 'config', 'get', 'registry', ...extra)
  return erro ? '' : saida.trim().replace(/\/+$/u, '')
}

// O npm sai com código 1 quando acha falha, então quem decide é a resposta, não o código de saída.
// Os --include e o --offline=false vencem a configuração que esconderia pacotes ou nem perguntaria ao registro.
async function npmAudit(pasta, extra) {
  const { erro, saida } = await npm(pasta, 'audit', '--json', '--package-lock-only', '--include=dev', '--include=optional', '--include=peer', '--offline=false', ...extra)
  if (erro?.killed) throw new Error('o npm não respondeu a tempo. Confira a internet e rode de novo')
  let r
  try {
    r = JSON.parse(saida)
  } catch {
    throw new Error(`o npm não devolveu um relatório (${erro?.message.split('\n')[0] ?? 'resposta que não é JSON'})`)
  }
  if (!r.vulnerabilities) throw new Error(r.message ?? r.error?.summary ?? 'o npm não devolveu a lista de falhas')
  return Object.values(r.vulnerabilities)
}

const conserto = (f) => {
  if (f === true) return '`npm audit fix` resolve'
  if (!f) return 'ainda sem conserto publicado'
  return `trocar ${f.name} para ${f.version}${f.isSemVerMajor ? ' (fora da faixa do package.json: pode quebrar e pode ser volta de versão)' : ''}`
}

const peso = (grau) => GRAUS.indexOf(grau)

// Um bloco por pacote, do mais grave para o menos grave.
function falhas(vulneraveis, pacotes) {
  const blocos = []
  for (const v of vulneraveis) {
    // Item de "via" em texto só aponta para outro pacote da lista; a falha em si vem como objeto, às vezes repetida.
    const avisos = [...new Map(v.via.filter((x) => typeof x === 'object').map((a) => [a.url, a])).values()].sort((a, b) => peso(a.severity) - peso(b.severity))
    if (!avisos.length) continue
    const copias = v.nodes.map((n) => pacotes[n])
    const versoes = [...new Set(copias.map((c) => c.version))].join(', ')
    const onde = `${v.isDirect ? 'direta' : 'indireta'}, ${copias.every((c) => c.dev) ? 'só desenvolvimento' : 'vai para produção'}`
    const linhas = avisos.map((a) => `[${NOMES[a.severity] ?? a.severity}] ${a.title} ${a.url}`)
    // Aviso de pacote malicioso não é defeito a atualizar: vem primeiro e sem sugestão de troca de versão.
    const malicioso = avisos.some((a) => a.cwe?.includes('CWE-506') || /\bmalware\b|\bmalicious (code|package|version)/iu.test(a.title))
    const oQueFazer = malicioso ? 'PACOTE MALICIOSO. Não instale nem rode o projeto; trate como invasão' : `Conserto: ${conserto(v.fixAvailable)}`
    blocos.push({ pior: malicioso ? -1 : peso(avisos[0].severity), total: avisos.length, linhas: [`${v.name} ${versoes} (${onde}). ${oQueFazer}`, ...linhas] })
  }
  return blocos.sort((a, b) => a.pior - b.pior)
}

// Diretas da raiz e de cada pasta de workspace: são as entradas do lock fora de node_modules.
function diretas(pacotes) {
  const achadas = new Map()
  for (const [pasta, p] of Object.entries(pacotes)) {
    if (pasta.includes('node_modules')) continue
    for (const apelido of Object.keys({ ...p.dependencies, ...p.devDependencies, ...p.optionalDependencies, ...p.peerDependencies })) {
      const item = pacotes[`${pasta}/node_modules/${apelido}`] ?? pacotes[`node_modules/${apelido}`]
      if (!item && p.peerDependenciesMeta?.[apelido]?.optional) continue
      achadas.set(`${item?.name ?? apelido}@${item?.version}`, { nome: item?.name ?? apelido, item })
    }
  }
  return [...achadas.values()]
}

async function idade({ nome, item }, registro) {
  if (!item) return { nome, motivo: 'não está instalada no lock' }
  if (item.link) return null
  if (!registro) return { nome, motivo: 'não consegui ler no npm qual registro o projeto usa' }
  // Só pergunta ao registro pelo que vem dele. Endereço do registro público conta: o npm o troca pelo do registro configurado.
  if (![registro, NPMJS].some((r) => item.resolved?.startsWith(`${r}/`))) return { nome, motivo: 'não veio do registro npm usado aqui' }
  try {
    const r = await fetch(`${registro}/${nome.replace('/', '%2f')}`, { signal: AbortSignal.timeout(40_000) })
    if (r.status !== 200) return { nome, motivo: `o registro respondeu ${r.status}` }
    const d = await r.json()
    const ultima = d['dist-tags']?.latest
    const aposentada = d.versions?.[item.version]?.deprecated
    const quando = Date.parse(d.time?.[ultima])
    if (Number.isNaN(quando)) return { nome, item, aposentada, motivo: 'o registro não informou a data da última versão' }
    return { nome, item, aposentada, ultima, instalada: item.version, meses: Math.floor((Date.now() - quando) / (30.44 * 86_400_000)) }
  } catch (e) {
    return { nome, motivo: `sem resposta do registro (${e.cause?.message ?? e.message})` }
  }
}

async function idades(lista, registro) {
  const prontas = []
  for (let i = 0; i < lista.length; i += POR_VEZ) prontas.push(...(await Promise.all(lista.slice(i, i + POR_VEZ).map((d) => idade(d, registro)))))
  return prontas
}

// Nome, título e mensagem vêm de terceiros: sem quebra de linha nem caractere de controle, não forjam o relatório.
const limpo = (t) => t.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ')

const nomeDe = (k, p) => `${p.name ?? k.slice(k.lastIndexOf('node_modules/') + 13)} ${p.version}`

// O npm audit manda o nome de todo pacote do lock, inclusive o que veio do git, de arquivo ou de outro registro.
// Pacote que não diz de onde veio (sem "resolved") conta como de fora, menos o que vem embutido em outro.
function deFora(instalados, registro) {
  const conhecidos = [registro, NPMJS].filter(Boolean)
  return instalados.filter(([, p]) => !(p.inBundle && !p.resolved) && !conhecidos.some((r) => String(p.resolved ?? '').startsWith(`${r}/`))).map(([k, p]) => nomeDe(k, p))
}

// O audit avalia o nome; o npm baixa o endereço. Num lock adulterado os dois são de pacotes diferentes.
// Endereço sem "/-/" é de registro com outro formato (GitHub Packages, por exemplo): só no registro público isso já é errado.
function enderecoTrocado([k, p], registro) {
  const base = [registro, NPMJS].filter(Boolean).find((r) => String(p.resolved ?? '').startsWith(`${r}/`))
  if (!base || !p.version) return false
  const resto = p.resolved.slice(base.length + 1).replace(/%2f/giu, '/')
  if (base !== NPMJS && !resto.includes('/-/')) return false
  const nome = p.name ?? k.slice(k.lastIndexOf('node_modules/') + 13)
  return resto !== `${nome}/-/${nome.split('/').at(-1)}-${p.version.split('+')[0]}.tgz`
}

// Cada item é uma linha, ou uma lista em que a primeira é o título e as outras são os detalhes.
function secao(titulo, itens, vazio) {
  const linhas = itens.flatMap((i) => [i].flat().map((l, n) => `\n${n ? '      ' : '  - '}${limpo(l)}`))
  console.log(`\n${titulo}: ${itens.length || vazio}${linhas.join('')}`)
}

let copia
const apagarCopia = () => copia && rmSync(copia, { recursive: true, force: true })
// Interromper no meio (Ctrl+C, fechar o terminal) pula o finally.
for (const [sinal, codigo] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) {
  process.on(sinal, () => {
    apagarCopia()
    process.exit(codigo)
  })
}
try {
  const [pasta, ...resto] = process.argv.slice(2)
  const podeEnviar = resto.length === 1 && resto[0] === '--pode-enviar'
  if (!pasta || pasta.startsWith('--') || (resto.length && !podeEnviar)) throw new Error(USO)
  const { pacotes, texto } = await lerLock(pasta)
  const instalados = Object.entries(pacotes).filter(([k, p]) => k.includes('node_modules') && !p.link)
  const lista = diretas(pacotes)
  const pedido = await registroPedido(pasta)
  if (pedido.includes('${')) throw new Error(limpo(`Nada foi enviado. O .npmrc do projeto monta o endereço do registro com variável do seu ambiente, que pode ser segredo: ${pedido}. Este script não usa esse endereço; pergunte a quem fez o projeto.`))
  const projeto = (await lerProjeto(pasta, '')) ?? pacotes['']
  const pulados = [...instalados.filter(([, p]) => !p.version).map(([k]) => `${k.slice(k.lastIndexOf('node_modules/') + 13)}: está no lock sem a versão, e o npm o pula`), ...(await foraDoLock(pasta, pacotes, projeto))]
  copia = await mkdtemp(path.join(tmpdir(), 'auditar-npm-'))
  await encherCopia(copia, projeto, texto)
  const extra = []
  let registro = await registroDo(copia)
  if (pedido && ![registro, NPMJS].includes(pedido)) {
    if (!podeEnviar) throw new Error(limpo(`Nada foi enviado. O .npmrc do projeto manda consultar outro registro: ${pedido}. A lista de pacotes iria para lá. Com o sim da pessoa, rode de novo com --pode-enviar.`))
    extra.push(`--registry=${pedido}`)
    registro = await registroDo(copia, extra)
  }
  const particulares = deFora(instalados, registro)
  if (particulares.length && !podeEnviar)
    throw new Error(limpo(`Nada foi enviado. ${particulares.length} pacote(s) do lock não vêm do registro ${registro || 'público'}, ou não dizem de onde vêm, e o npm audit mandaria o nome deles para lá: ${particulares.slice(0, 20).join(', ')}. Com o sim da pessoa, rode de novo com --pode-enviar.`))
  const [audit, medidasOuMotivos] = await Promise.all([npmAudit(copia, extra).then((v) => ({ v }), (e) => ({ erro: e.message })), idades(lista, registro)])
  const medidas = medidasOuMotivos.filter((i) => i?.ultima)
  const semMedida = medidasOuMotivos.filter((i) => i?.motivo).map((i) => `idade de ${i.nome}: ${i.motivo}`)

  console.log(`${instalados.length} pacotes no lock, ${lista.length} diretos.`)
  if (registro && registro !== NPMJS) console.log(limpo(`Registro consultado (vem da configuração do npm ou do .npmrc): ${registro}`))
  const trocados = instalados.filter((i) => enderecoTrocado(i, registro))
  if (trocados.length) secao('ENDEREÇO NÃO BATE COM O PACOTE (o lock baixaria outra coisa; não instale)', trocados.map(([k, p]) => `${nomeDe(k, p)}: ${p.resolved}`))
  if (audit.v) {
    const blocos = falhas(audit.v, pacotes)
    const total = blocos.reduce((n, b) => n + b.total, 0)
    secao(`Falhas conhecidas (${total}), por pacote`, blocos.map((b) => b.linhas), 'nenhuma nas versões do lock')
  } else console.log('\nFalhas conhecidas: NÃO AVALIADO')
  secao(`Diretas sem versão nova há ${MESES_PARADA} meses ou mais`, medidas.filter((i) => i.meses >= MESES_PARADA).map((i) => `${i.nome} ${i.instalada}: a última versão (${i.ultima}) saiu há ${i.meses} meses`), `nenhuma entre as ${medidas.length} medidas`)
  const peloRegistro = new Map(medidasOuMotivos.filter((i) => i?.aposentada).map((i) => [i.item, i.aposentada]))
  secao('Aposentadas pelo autor', instalados.filter(([, p]) => p.deprecated || peloRegistro.has(p)).map(([k, p]) => `${nomeDe(k, p)}: ${p.deprecated || peloRegistro.get(p)}`), 'nenhuma')
  secao('Rodam script ao instalar', instalados.filter(([, p]) => p.hasInstallScript).map(([k, p]) => nomeDe(k, p)), 'nenhuma')
  if (audit.erro) semMedida.unshift(`falhas conhecidas: ${audit.erro}`)
  semMedida.unshift(...pulados, ...locais(pacotes), ...particulares.map((n) => `falhas de ${n}: não veio do registro npm, ou não diz de onde veio`))
  secao('Não avaliado', semMedida, 'nada ficou de fora')
  if (audit.erro || pulados.length || trocados.length) process.exitCode = 1
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  apagarCopia()
}
