import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../pacotes/ia/skills/revisar-agentes/scripts/colher.mjs', import.meta.url))

let n = 0
const linha = (type, content, extra = {}) =>
  JSON.stringify({ type, uuid: `u${n++}`, cwd: '/casa/Meu App', timestamp: new Date().toISOString(), message: { content }, ...extra })
const pedido = (t, extra = {}) => linha('user', t, extra)
const falha = (nome, input, erro) => {
  const id = `t${n++}`
  return [
    linha('assistant', [{ type: 'tool_use', id, name: nome, input }]),
    linha('user', [{ type: 'tool_result', tool_use_id: id, is_error: true, content: erro }]),
  ]
}

function rodar(conversas, ...args) {
  const pasta = mkdtempSync(join(tmpdir(), 'colher-'))
  mkdirSync(join(pasta, 'projeto'))
  for (const [id, linhas] of Object.entries(conversas)) {
    const f = join(pasta, 'projeto', `${id}.jsonl`)
    writeFileSync(f, linhas.join('\n'))
    if (id.startsWith('velha')) utimesSync(f, 1_600_000_000, 1_600_000_000)
    if (id.startsWith('fechada')) chmodSync(f, 0)
  }
  const r = spawnSync(process.execPath, [SCRIPT, '--pasta', pasta, ...args], { encoding: 'utf8' })
  return { codigo: r.status, saida: r.stdout, erro: r.stderr.trim() }
}

test('junta o mesmo erro de 3 conversas, mesmo com caminho, número e nome diferentes', () => {
  const r = rodar({
    a: falha('Read', { f: 1 }, `"a.ts" not found in /x/a.ts line 10`),
    b: falha('Read', { f: 2 }, `"b.ts" not found in /y/z/b.ts line 25`),
    c: falha('Read', { f: 3 }, `"c.ts" not found in ~/c.ts line 7`),
    d: falha('Bash', { c: 1 }, 'só aqui'),
  })
  assert.match(r.saida, /- 3 conversas, 3 vezes \| Read: … not found in <caminho> line N/)
  assert.doesNotMatch(r.saida, /vezes \| Bash/)
})

test('chamada que deu certo não é erro', () => {
  const certa = [linha('assistant', [{ type: 'tool_use', id: 'ok', name: 'Bash', input: {} }]), linha('user', [{ type: 'tool_result', tool_use_id: 'ok', content: 'pronto' }])]
  assert.match(rodar({ a: certa }).saida, /chamadas: 1 \| erros: 0/)
})

test('duas conversas ainda não são padrão', () => {
  const r = rodar({ a: falha('Read', 1, 'erro'), b: [...falha('Read', 2, 'erro'), ...falha('Read', 3, 'erro')] })
  assert.match(r.saida, /3 conversas ou mais \(0 de 0\)\nnenhum/)
})

test('linha copiada por conversa retomada conta uma vez só', () => {
  const copia = falha('Bash', { c: 'x' }, 'quebrou')
  const r = rodar({ a: copia, b: copia })
  assert.match(r.saida, /chamadas: 1 \| erros: 1/)
})

test('mostra a chamada igual que falhou de novo, e não a que mudou', () => {
  const r = rodar({ a: [...falha('Bash', { c: 'igual' }, 'e'), ...falha('Bash', { c: 'igual' }, 'e'), ...falha('Bash', { c: 'outra' }, 'e')] })
  assert.match(r.saida, /mesma chamada falhou 2x: Bash \{"c":"igual"\}/)
  assert.doesNotMatch(r.saida, /falhou \dx: Bash \{"c":"outra"\}/)
})

test('conta só pedido de gente, e separa a correção da conversa comum', () => {
  const r = rodar({
    a: [
      pedido('faça a tela'), pedido('não era isso, volta'), pedido('não precisa de login'), pedido('não estou vendo a câmera'), pedido('não fizemos o cadastro ainda'),
      pedido('não era do sistema', { isMeta: true }), pedido('não era gancho', { promptSource: 'system' }),
      pedido('não era resumo', { isCompactSummary: true }), pedido('não era do agente', { isSidechain: true }),
      linha('user', [{ type: 'tool_result', tool_use_id: 'x' }, { type: 'text', text: 'não era da ferramenta' }]),
      pedido('<task-notification>não era</task-notification>'), pedido('[Request interrupted by user]'),
      pedido('<system-reminder>aviso</system-reminder>você esqueceu o botão'),
    ],
  })
  assert.match(r.saida, /pedidos 6 .*interrompida 1x/)
  assert.deepEqual([...r.saida.matchAll(/uma correção sua: "(.*)"/g)].map((m) => m[1]), ['não era isso, volta', 'você esqueceu o botão'])
})

test('cobre senha, chave, endereço com senha e e-mail', () => {
  // Iscas em pedaços: inteiras, o detector de segredos do commit as toma por chaves de verdade.
  const segredos = ['sk-ant-' + 'abcdefghijklmnop1234', 'ghp_' + 'abcdefghijklmnop1234', 'AKIA' + 'ABCDEFGHIJKLMNOP', 'eyJ' + 'hbGciOiJI.eyJ' + 'zdWIiOiIx.abc_123',
    'segredoDoBanco', 'minhaSenha99', 'fulano@exemplo.com', 'tokenSoltoAqui1']
  const t = `não era isso ${segredos[0]} ${segredos[1]} ${segredos[2]} ${segredos[3]}`
  const u = `de novo postgres://eu:${segredos[4]}@host senha: ${segredos[5]} ${segredos[6]} Bearer ${segredos[7]}`
  const r = rodar({ a: [pedido(t), pedido(u), ...falha('Bash', { c: u }, u), ...falha('Bash', { c: u }, u)] })
  assert.match(r.saida, /<segredo>/)
  assert.match(r.saida, /<email>/)
  for (const s of segredos) assert.ok(!r.saida.includes(s), s)
})

test('cobre o segredo em JSON dentro do comando, com sobrenome, em opção e entre aspas com espaço', () => {
  const comandos = [
    `curl -d '{"password":"valorum11"}' https://x.y`, 'AWS_SECRET_ACCESS_KEY=valordois22 aws s3 ls', 'banco --password valortres33',
    'banco --db-token "valorquatro 44 resto"', 'curl -u eu:valorcinco55 https://x.y', `senha: 'valorseis 66'`,
    'DB_PASSWORD=ab,valorsete77 x', 'DB_PASSWORD=a;valoroito88 x', 'DB_PASSWORD=ab\\valornove99 x', 'DB_PASSWORD=ab\\novalor x',
    `DB_PASSWORD=ab\\'valordez10 x`, 'DB_PASSWORD=ab\\"valoronze11 x', 'DB_PASSWORD=ab\\ valordoze12 x', 'senha: "ab\\"c valortreze13" x',
  ]
  for (const command of comandos) {
    const r = rodar({ a: [...falha('Bash', { command }, command), ...falha('Bash', { command }, command)] })
    assert.match(r.saida, /mesma chamada falhou 2x: .*<segredo>.*=> .*<segredo>/, command)
    assert.doesNotMatch(r.saida, /valor|resto/, command)
  }
})

test('a conversa antiga que continua hoje só conta o que é do prazo', () => {
  const antes = { timestamp: '2020-01-01T00:00:00Z' }
  const r = rodar({ a: [pedido('não era isso, antigo', antes), pedido('não era isso, novo'), ...falha('Read', 1, 'velho').map((l) => l.replace(/"timestamp":"[^"]+"/, '"timestamp":"2020-01-01T00:00:00Z"'))] })
  assert.match(r.saida, /pedidos 1 \| chamadas 0 \| erros 0 /)
  assert.doesNotMatch(r.saida, /antigo/)
})

test('a conversa que não abre é avisada e não derruba as outras', { skip: process.getuid?.() === 0 }, () => {
  const r = rodar({ fechada: falha('Read', 1, 'e'), a: falha('Read', 2, 'e') })
  assert.equal(r.codigo, 0)
  assert.match(r.saida, /^Conversas: 1 /)
  assert.match(r.saida, /Não consegui abrir: .*fechada\.jsonl/)
})

test('pasta fechada e atalho quebrado também não derrubam as outras', { skip: process.getuid?.() === 0 }, () => {
  const pasta = mkdtempSync(join(tmpdir(), 'colher-'))
  for (const p of ['boa', 'trancada']) mkdirSync(join(pasta, p))
  writeFileSync(join(pasta, 'boa', 'a.jsonl'), falha('Read', 1, 'e').join('\n'))
  symlinkSync(join(pasta, 'sumiu'), join(pasta, 'boa', 'quebrado.jsonl'))
  chmodSync(join(pasta, 'trancada'), 0)
  const r = spawnSync(process.execPath, [SCRIPT, '--pasta', pasta], { encoding: 'utf8' })
  chmodSync(join(pasta, 'trancada'), 0o700)
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /^Conversas: 1 /)
  assert.match(r.stdout, /Não consegui abrir: .*trancada, .*quebrado\.jsonl/)
})

test('erro de hoje numa chamada de antes do prazo mantém o nome da ferramenta', () => {
  const [chamada, erro] = falha('Bash', { c: 'x' }, 'quebrou')
  const antiga = chamada.replace(/"timestamp":"[^"]+"/, '"timestamp":"2020-01-01T00:00:00Z"')
  const de = () => [antiga, erro].map((l) => l.replace(/"uuid":"u\d+"/, `"uuid":"d${n++}"`))
  const r = rodar({ a: de(), b: de(), c: de() })
  assert.match(r.saida, /chamadas: 0 \| erros: 3/)
  assert.match(r.saida, /3 vezes \| Bash: quebrou/)
})

test('o limite vale para as duas listas, e cada uma diz quantas ficaram de fora', () => {
  const tres = [...falha('Read', 1, 'erro um'), ...falha('Bash', 2, 'erro dois')]
  const copia = () => tres.map((l) => l.replace(/"uuid":"u\d+"/, `"uuid":"c${n++}"`))
  const r = rodar({ a: copia(), b: copia(), c: copia() }, '--limite', '1')
  assert.match(r.saida, /3 conversas ou mais \(1 de 2\)\n- [^\n]*\n\n## Conversas para olhar primeiro \(1 de 3\)/)
})

test('CLAUDE_CONFIG_DIR vazia é como não ter', () => {
  const casa = mkdtempSync(join(tmpdir(), 'casa-'))
  mkdirSync(join(casa, '.claude', 'projects'), { recursive: true })
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8', cwd: tmpdir(), env: { ...process.env, HOME: casa, USERPROFILE: casa, CLAUDE_CONFIG_DIR: '' } })
  assert.equal(r.status, 0, r.stderr)
})

test('respeita o prazo, o projeto e o limite, e põe a pior conversa na frente', () => {
  const conversas = {
    velha: falha('Read', 1, 'e'),
    leve: falha('Read', 2, 'e'),
    grave: [...falha('Read', 3, 'e'), pedido('não era isso')],
    vizinho: [linha('user', 'errado', { cwd: '/casa/Outro' })],
  }
  const r = rodar(conversas, '--projeto', 'meu app', '--limite', '1')
  assert.match(r.saida, /^Conversas: 2 /)
  assert.match(r.saida, /\(1 de 2\)\n\n### grave\n.*\n\/.*grave\.jsonl\n/)
  assert.doesNotMatch(r.saida, /### leve/)
  assert.match(rodar(conversas, '--dias', '9999').saida, /^Conversas: 4 /)
})

test('linha estragada é avisada e não derruba o resto', () => {
  const r = rodar({ a: ['{meia linha', 'null', ...falha('Read', 1, 'e')] })
  assert.equal(r.codigo, 0)
  assert.match(r.saida, /não consegui ler: 1/)
  assert.match(r.saida, /erros: 1/)
})

test('conversa toda ilegível e interrupção sozinha não somem do relatório', () => {
  const r = rodar({ podre: ['{meia', '{linha'], parada: [pedido('[Request interrupted by user]')] }, '--projeto', 'meu app')
  assert.match(r.saida, /não consegui ler: 2/)
  assert.match(r.saida, /### parada\n.*interrompida 1x/)
})

test('opção errada e pasta que não existe param com o motivo', () => {
  assert.deepEqual([rodar({}, '--dias', '0').codigo, rodar({}, '--limite', 'x').codigo, rodar({}, '--nada').codigo], [2, 2, 2])
  assert.match(rodar({}, '--nada').erro, /^Erro: opção que não existe ou sem valor: --nada\nUso: node colher\.mjs \[--dias 7\]/)
  assert.match(rodar({}, '--dias', '0').erro, /--dias pede um número inteiro/)
  const r = spawnSync(process.execPath, [SCRIPT, '--pasta', '/nao/existe'], { encoding: 'utf8' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /não li as conversas em \/nao\/existe \(ENOENT\)/)
})

test('recusa sua conta à parte e chamada que nem rodou não é erro', () => {
  const r = rodar({ a: [
    ...falha('Bash', 1, "The user doesn't want to proceed with this tool use. The tool use was rejected"),
    ...falha('Bash', 2, '<tool_use_error>Cancelled: parallel tool call errored</tool_use_error>'),
    ...falha('Bash', 3, '<tool_use_error>This call has not run, because a message for you came first.</tool_use_error>'),
  ] })
  assert.match(r.saida, /chamadas: 3 \| erros: 0/)
  assert.match(r.saida, /recusas 1\n/)
})

test('cobre CPF, CNPJ e chave privada', () => {
  // Iscas em pedaços, pelo mesmo motivo de cima.
  const t = 'não era isso: ' + ['123.456', '789-09'].join('.') + ' e ' + '12.345.678/' + '0001-95' + ' -----BEGIN RSA ' + 'PRIVATE KEY-----\nMIIabc123\n-----END RSA ' + 'PRIVATE KEY-----'
  const r = rodar({ a: [pedido(t)] })
  assert.match(r.saida, /<cpf> e <cnpj> <segredo>/)
  assert.doesNotMatch(r.saida, /789-09|0001-95|MIIabc/)
})

test('esconde senha, documento e chave nos formatos comuns daqui', () => {
  // As chaves são montadas em pedaços para o alarme de segredo do GitHub não disparar.
  const X = 'Falsa9988'
  const casos = {
    'cpf 11144477735': '11144477735', 'cpf 111444777-35': '111444777', 'cpf 111 444 777 35': '444 777', 'cnpj 11222333000181': '11222333000181', 'cnpj 12.ABC.345/01DE-35': '12.ABC.345',
    [`a senha é ${X} ta`]: X, [`senha do banco: ${X}`]: X, [`DB_PASS=${X}`]: X, [`pwd: ${X}`]: X, [`CREDENTIAL=${X}`]: X, 'PIN: 998877': '998877',
    [`mysql -u root -p${X}`]: X, [`sshpass -p ${X} ssh x`]: X, [`curl -ueu:${X} x`]: X, [`Authorization: Token ${X}aa`]: X, [`Cookie: session=${X}aa`]: X,
    [`redis://:${X}@h:6379`]: X, 'postgres://u:Falsa@9988@h/db': '9988', [['npm', `${X}abcdefghijklmnop`].join('_')]: X, [['hf', `${X}abcdefghijklmnop`].join('_')]: X,
    [`-----BEGIN PGP PRIVATE KEY BLOCK-----\n${X}\n-----END PGP PRIVATE KEY BLOCK-----`]: X, 'falsa%40exemplo.com': 'falsa%40', 'joão.falsa@exemplo.com': 'joã', 'ok \u001b[31mvermelho': '\u001b',
  }
  for (const [t, segredo] of Object.entries(casos)) {
    const f = () => [...falha('Bash', { command: t }, t), ...falha('Bash', { command: t }, t)]
    const r = rodar({ a: [pedido(`não era isso ${t}`), ...f()], b: f(), c: f() })
    assert.equal(r.codigo, 0, r.erro)
    assert.match(r.saida, /- 3 conversas/, t)
    assert.ok(!r.saida.includes(segredo), t)
  }
})

test('erro enorme e sem espaço não trava', () => {
  const antes = Date.now()
  assert.equal(rodar({ a: falha('Bash', { c: 1 }, 'a'.repeat(200_000)) }).codigo, 0)
  assert.ok(Date.now() - antes < 5000)
})

test('campo de tipo inesperado não derruba o relatório, e a pasta passa pela limpeza', () => {
  const r = rodar({ a: [...falha('Bash', 1, 'e'), pedido('não era isso', { cwd: 5, timestamp: 17 })], b: [pedido('não era isso', { cwd: { x: 1 } })], c: [pedido('não era isso', { cwd: '/casa/fulano@exemplo.com' })] })
  assert.equal(r.codigo, 0, r.erro)
  assert.match(r.saida, /<email>/)
  assert.doesNotMatch(r.saida, /fulano@/)
})
