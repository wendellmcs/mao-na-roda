#!/usr/bin/env node
// Documentação atual de uma biblioteca, pelo serviço público do Context7, sem instalar, configurar nem usar chave.
// DOCS_URL só existe para os testes apontarem para um servidor local.
const URL_PADRAO = 'https://mcp.context7.com/mcp'
const USO = `Uso:
  node docs.mjs achar <biblioteca> "<pergunta>"   lista os ids, por exemplo /preactjs/signals
  node docs.mjs ler </dono/projeto> "<pergunta>"  traz a documentação
Escreva a pergunta em inglês e sem nada do projeto: ela sai do computador.`

const OFICIAL = 'Tente de novo em um minuto ou leia a documentação oficial da biblioteca.'

// O que parece e-mail, caminho de pasta pessoal ou chave não sai do computador. Não pega nomes de pessoa ou projeto.
const PRIVADO = /[^\s@]+@[^\s@]+\.[a-z]{2,}|:\/\/[^\s\/@]*:[^\s\/@]+@|\/(Users|home|root)\/|[A-Z]:[\\/]Users[\\/]|\b(sk|pk|rk|gh[a-z]|github_pat|glpat|whsec|sb_secret|xox[a-z]|AKIA|AIza|SG)[-_.]?[A-Za-z0-9_-]{16,}|\bnpm_[A-Za-z0-9]{36}|\beyJ[A-Za-z0-9_-]{20,}|\b(?=[\w-]*\d)(?=[\w-]*[a-z])[\w-]{32,}|-----BEGIN|\b(password|senha|secret|token|api[_-]?key)\s*[=:]\s*\S{8,}/iu
// Tira caracteres de controle do texto de terceiros, para ele não mexer no terminal.
const limpo = (t) => t.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/gu, '')

const [acao, alvo, pergunta, ...sobra] = process.argv.slice(2)
const pedido = {
  achar: { name: 'resolve-library-id', arguments: { libraryName: alvo, query: pergunta } },
  ler: { name: 'query-docs', arguments: { libraryId: alvo, query: pergunta } },
}

async function pedir(params) {
  try {
    const r = await fetch(process.env.DOCS_URL ?? URL_PADRAO, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params }),
      signal: AbortSignal.timeout(40_000),
    })
    return { status: r.status, corpo: await r.text() }
  } catch (e) {
    throw new Error(`não consegui falar com o Context7 (${e.cause?.message ?? e.message}). ${OFICIAL}`)
  }
}

const comoJson = (t) => {
  try {
    return JSON.parse(t)
  } catch {
    return null
  }
}

async function consultar(params) {
  const { status, corpo } = await pedir(params)
  if (status === 429) throw new Error(`o Context7 recusou por limite de uso sem chave. ${OFICIAL}`)
  if (status !== 200) throw new Error(`o Context7 respondeu com erro ${status}. ${OFICIAL}`)
  // A resposta vem como JSON puro ou como evento, em linhas "data: {...}".
  const eventos = corpo.split('\n').filter((l) => l.startsWith('data:')).map((l) => comoJson(l.slice(5)))
  const m = [comoJson(corpo), ...eventos].find((x) => x?.result || x?.error)
  const texto = m?.result?.content?.map((c) => c.text ?? '').join('\n').trim()
  if (m?.error || m?.result?.isError) throw new Error(`o Context7 recusou: ${m.error?.message ?? texto}`)
  if (!texto) throw new Error('o Context7 mandou uma resposta que não entendi. ' + OFICIAL)
  return texto
}

try {
  if (!Object.hasOwn(pedido, acao ?? '') || !alvo || !pergunta || sobra.length || (acao === 'ler' && !/^\/[^/\s]+\/\S+$/u.test(alvo))) throw new Error(USO)
  if (PRIVADO.test(`${alvo} ${pergunta}`)) throw new Error('não enviei: a pergunta parece ter e-mail, chave ou caminho de pasta. Reescreva só com a dúvida sobre a biblioteca.')
  console.log(limpo(await consultar(pedido[acao])))
} catch (e) {
  console.error(limpo(e.message))
  process.exitCode = 1
}
