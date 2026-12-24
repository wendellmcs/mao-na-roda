import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../pacotes/trabalho/skills/conciliar-extrato/scripts/conciliar.mjs', import.meta.url))
const pasta = mkdtempSync(join(tmpdir(), 'conciliar-'))
const BANCO = join(pasta, 'banco')
const CONTROLE = join(pasta, 'controle.csv')

const chamar = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' })
function rodar(banco, controle, ...opcoes) {
  writeFileSync(BANCO, banco)
  writeFileSync(CONTROLE, controle)
  const r = chamar(BANCO, CONTROLE, ...opcoes)
  const parte = (titulo) => r.stdout.split(/\n\n/u).find((p) => p.startsWith(titulo)) ?? ''
  return { codigo: r.status, erro: r.stderr.trim(), tudo: r.stdout, parte }
}
const csv = (...linhas) => ['data;descricao;valor', ...linhas].join('\n')

test('casa valor igual em data próxima e separa as sobras dos dois lados', () => {
  const r = rodar(csv('01/09/2026;Compra Mercado;-50,00', '10/09/2026;Tarifa;-9,90'), csv('03/09/2026;Compras;-50,00', '10/09/2026;Cinema;-40,00'))
  assert.equal(r.codigo, 0)
  assert.match(r.tudo, /Bateram: 1\n/)
  assert.match(r.parte('SÓ NO BANCO'), /BANCO: 1\n {2}10\/09\/2026 {2}-R\$ 9,90 {2}Tarifa$/)
  assert.match(r.parte('SÓ NO CONTROLE'), /CONTROLE: 1\n.*Cinema$/)
  assert.match(r.tudo, /DIFERENÇA \(banco menos controle\): R\$ 30,10\n {2}só no banco -R\$ 9,90, menos só no controle -R\$ 40,00, mais diferenças nos prováveis R\$ 0,00/)
})

test('respeita a distância entre as datas', () => {
  const lados = [csv('01/09/2026;A;10,00'), csv('05/09/2026;A;10,00')]
  assert.match(rodar(...lados).tudo, /Bateram: 0/)
  assert.match(rodar(...lados, '--dias', '4').tudo, /Bateram: 1/)
})

test('com valores iguais, fica com a data mais próxima e depois com a descrição parecida', () => {
  const perto = rodar(csv('05/09/2026;X;10,00'), csv('03/09/2026;Longe;10,00', '05/09/2026;Perto;10,00'))
  assert.match(perto.parte('SÓ NO CONTROLE'), /Longe/)
  const nome = rodar(csv('05/09/2026;PIX MARIA;10,00'), csv('05/09/2026;João;10,00', '05/09/2026;Maria;10,00'))
  assert.match(nome.parte('SÓ NO CONTROLE'), /João/)
})

test('lê os formatos de valor e recusa o que é duvidoso', () => {
  const valores = ['1.234,56', '1234.56', '"1,234.56"', 'R$ 1.234,56', '1.234', '-R$ 5,00', '(5,00)', '5,00 D', '5,00-', '−5,00', '5,00 C']
  const r = rodar(csv(...valores.map((v) => `01/09/2026;L;${v}`)), csv('01/09/2026;x;1'))
  assert.equal(r.codigo, 0)
  assert.match(r.tudo, /Banco: 11 lançamentos.*Entrou R\$ 6\.177,24, saiu -R\$ 25,00/)
  for (const ruim of ['1,234', '12.34.56', 'abc', '']) {
    const s = rodar(csv(`01/09/2026;Bom;1,00`, `01/09/2026;Ruim;${ruim}`), csv('01/09/2026;x;1'))
    assert.equal(s.codigo, 3, ruim)
    assert.match(s.parte('NÃO CONSEGUI LER'), /Banco, linha 3: 01\/09\/2026 Ruim/)
  }
  // 1,15 * 100 dá 114,99999 no ponto flutuante.
  assert.match(rodar(csv('01/09/2026;A;1,15'), csv('01/10/2026;x;1')).tudo, /Entrou R\$ 1,15/)
  assert.match(rodar('<STMTTRN><DTPOSTED>20260901<TRNAMT>1.15', csv('01/10/2026;x;1')).tudo, /Entrou R\$ 1,15/)
})

test('lê os formatos de data e recusa dia que não existe', () => {
  const r = rodar(csv('1/9/26;A;1,00', '2026-09-02;B;2,00', '03-09-2026 10:30;C;3,00'), csv('01/09/2026;x;1'))
  assert.match(r.tudo, /Banco: 3 lançamentos, de 01\/09\/2026 a 03\/09\/2026/)
  for (const ruim of ['31/02/2026', '00/09/2026', '01/13/2026', '01/00/2026']) assert.equal(rodar(csv('01/09/2026;A;1,00', `${ruim};B;2,00`), csv('01/09/2026;x;1')).codigo, 3, ruim)
})

test('acha o cabeçalho depois de linhas soltas, pula saldo e linha vazia', () => {
  const r = rodar(`Banco X;;\nConta 1;;\n${csv('01/09/2026;SALDO ANTERIOR;900,00', '02/09/2026;A;1,00', ';;', '03/09/2026;Zero;0,00')}`, csv('02/09/2026;A;1,00'))
  assert.equal(r.codigo, 0)
  assert.match(r.tudo, /Banco: 1 lançamentos.*Pulei 2 de saldo/)
})

test('lê coluna de tipo, colunas separadas e aspas com separador dentro', () => {
  const tipo = rodar('Date,Title,Tipo,Amount\n2026-09-01,"Loja, ""Centro""",Saída,"1.000,50"', 'data\thistórico\tcrédito\tdébito\n01/09/2026\tLoja\t\t1.000,50\n02/09/2026\tPago\t30,00\t')
  assert.equal(tipo.codigo, 0)
  assert.match(tipo.tudo, /Bateram: 1/)
  assert.match(tipo.tudo, /Controle: 2 lançamentos.*Entrou R\$ 30,00, saiu -R\$ 1\.000,50/)
  assert.match(rodar('data,descricao,valor\n2026-09-01,"Loja, ""Centro""",5.00', csv('01/10/2026;x;1')).parte('SÓ NO BANCO'), /Loja, "Centro"/)
})

test('aspas soltas, aspas dobradas e tipo com valor já negativo', () => {
  const banco = 'data,descricao,tipo,valor\n2026-09-01,TV 32" Samsung,,5.00\n2026-09-02,"A ""B"", C",,6.00\n2026-09-03,Luz,saída,-7.00'
  const r = rodar(banco, csv('01/10/2026;x;1'))
  assert.equal(r.codigo, 0)
  assert.match(r.parte('SÓ NO BANCO'), /R\$ 5,00 {2}TV 32" Samsung\n.*R\$ 6,00 {2}A "B", C\n.*-R\$ 7,00 {2}Luz/)
})

test('valor ilegível ou vazio nunca vira zero calado', () => {
  for (const ruim of ['data;tipo;valor\n01/09/2026;;1,00\n01/09/2026;saída;abc', 'data;entrada;saída\n01/09/2026;1,00;\n01/09/2026;abc;', 'data;entrada;saída\n01/09/2026;1,00;\n01/09/2026;;abc', 'data;entrada;saída\n01/09/2026;1,00;\n01/09/2026;;']) {
    assert.equal(rodar(ruim, csv('01/09/2026;x;1')).codigo, 3, ruim)
  }
})

test('lê OFX, com acento no formato antigo do Windows', () => {
  const ofx = '<OFX><STMTTRN><TRNTYPE>DEBIT\n<DTPOSTED>20260901120000[-3:BRT]\n<TRNAMT>-10.50\n<MEMO>Açougue &amp; Cia\n</STMTTRN><STMTTRN><DTPOSTED>20260902<TRNAMT>7,25<NAME>Pix</NAME><MEMO>Maria</MEMO></STMTTRN></OFX>'
  const r = rodar(Buffer.from(ofx, 'latin1'), csv('02/10/2026;Pix;7,25'))
  assert.equal(r.codigo, 0)
  assert.match(r.parte('SÓ NO BANCO'), /R\$ 7,25 {2}Pix Maria/)
  assert.match(r.parte('SÓ NO BANCO'), /01\/09\/2026 {2}-R\$ 10,50 {2}Açougue & Cia/)
  assert.equal(rodar('<STMTTRN><DTPOSTED>20260901<TRNAMT>x<STMTTRN><DTPOSTED>20260901<TRNAMT>1', csv('01/09/2026;x;1')).codigo, 3)
})

test('junta um lançamento com vários, nos dois sentidos, só como provável', () => {
  const um = csv('04/09/2026;Deposito;300,00')
  const varios = csv('04/09/2026;A;100,00', '04/09/2026;B;200,00')
  assert.match(rodar(um, varios).parte('PROVÁVEIS'), /: 1\n {2}um no banco, vários no controle\n/)
  assert.match(rodar(varios, um).parte('PROVÁVEIS'), /: 1\n {2}vários no banco, um no controle\n/)
  assert.match(rodar(um, varios).tudo, /Bateram: 0/)
})

test('só soma de 2 a 4 lançamentos, do mesmo sinal, dentro do prazo', () => {
  const partes = (...ls) => rodar(csv('04/09/2026;Deposito;300,00'), csv(...ls)).parte('PROVÁVEIS')
  assert.match(partes('04/09/2026;A;110,00', '04/09/2026;B;70,00', '04/09/2026;C;60,00', '04/09/2026;D;60,00'), /: 1\n/)
  assert.match(partes('04/09/2026;A;100,00', '04/09/2026;B;70,00', '04/09/2026;C;60,00', '04/09/2026;D;40,00', '04/09/2026;E;30,00'), /: nada/)
  assert.match(partes('04/09/2026;A;100,00', '08/09/2026;B;200,00'), /: nada/)
  assert.match(partes('04/09/2026;A;250,00', '04/09/2026;B;100,00', '04/09/2026;C;-50,00'), /: nada/)
  // Os grandes demais não podem ocupar a vaga dos que servem.
  assert.match(partes(...Array.from({ length: 25 }, () => '04/09/2026;Grande;999,00'), '05/09/2026;A;100,00', '05/09/2026;B;200,00'), /: 1\n/)
})

test('cada lançamento é usado uma vez só', () => {
  const dois = csv('01/09/2026;A;10,00', '01/09/2026;B;10,00')
  const um = csv('01/09/2026;C;10,00')
  for (const r of [rodar(dois, um), rodar(um, dois)]) {
    assert.match(r.tudo, /Bateram: 0\n/)
    assert.match(r.parte('PROVÁVEIS'), /: 1\n {2}mesmo valor, mas havia outro igual por perto\n/)
  }
})

test('o nome igual vence a data, e sem nome o par duvidoso não entra como certo', () => {
  const controle = csv('10/01/2026;João Lima;100,00', '11/01/2026;Maria Souza;100,00')
  const nome = rodar(csv('10/01/2026;Pix Maria Souza;100,00'), controle)
  assert.match(nome.tudo, /Bateram: 1\n/)
  assert.match(nome.parte('SÓ NO CONTROLE'), /: 1\n.*João Lima$/)
  assert.match(rodar(csv('10/01/2026;Pix recebido;100,00'), controle).parte('PROVÁVEIS'), /havia outro igual[^]*João Lima$/)
  assert.match(rodar(csv('10/01/2026;Pix Maria;100,00'), csv('10/01/2026;Maria Lima;100,00', '11/01/2026;Maria Souza;100,00')).parte('PROVÁVEIS'), /havia outro igual/)
  // Mesmo valor em outra época não é dúvida, e desconto de taxa continua com o próprio nome.
  assert.match(rodar(csv('01/09/2026;Compra A;-5,00', '20/09/2026;Compra B;-5,00'), csv('01/09/2026;C;-5,00', '20/09/2026;D;-5,00')).tudo, /Bateram: 2\n/)
  assert.match(rodar(csv('02/09/2026;Repasse;95,00'), csv('02/09/2026;A;100,00', '02/09/2026;B;100,00')).parte('PROVÁVEIS'), /desconto de taxa/)
  // Quem já tem par pelo nome não é trocado para encaixar outro.
  const firme = rodar(csv('05/09/2026;Maria;9,00', '08/09/2026;X;9,00'), csv('05/09/2026;Maria;9,00', '02/09/2026;João;9,00'))
  assert.match(firme.tudo, /Bateram: 1\n/)
  assert.match(firme.parte('SÓ NO BANCO'), /: 1\n.*X$/)
  // Repetidos de mesmo nome não são dúvida: tanto faz qual é qual.
  assert.match(rodar(csv('10/01/2026;Compra Café;-5,00', '10/01/2026;Compra Café;-5,00'), csv('10/01/2026;Padaria;-5,00', '10/01/2026;Padaria;-5,00')).tudo, /Bateram: 2\n/)
})

test('ninguém fica sem par quando dá para casar todos', () => {
  const banco = csv('01/09/2026;Uber;50,00', '04/09/2026;Uber;50,00')
  assert.match(rodar(banco, csv('03/09/2026;Uber;50,00', '07/09/2026;Uber;50,00')).tudo, /Bateram: 2\n/)
  // Três em fila: cada um cede o lugar ao vizinho.
  const fila = rodar(csv('01/09/2026;X;50,00', '04/09/2026;X;50,00', '07/09/2026;X;50,00'), csv('03/09/2026;X;50,00', '06/09/2026;X;50,00', '10/09/2026;X;50,00'))
  assert.match(fila.tudo, /Bateram: 3\n/)
  assert.match(rodar(banco, csv('03/09/2026;Uber;50,00')).tudo, /Bateram: 1\n/)
})

test('aspa sem par é erro, e não some com as linhas seguintes', () => {
  const bom = csv('01/10/2026;x;1')
  assert.match(rodar('data;valor;descricao\n10/01/2026;10,00;"Loja X\n11/01/2026;5,00;Y', bom).erro, /a linha 2 tem uma aspa/)
  assert.match(rodar('data;valor;descricao\n09/01/2026;1,00;Z\n10/01/2026;10,00;"Loja X\n11/01/2026;5,00;"Loja Y"', bom).erro, /a linha 3 tem uma aspa/)
  const certo = rodar('data;valor;descricao\r\n10/01/2026;10,00;"Loja\nX"\r\n11/01/2026;"5,00";"Y"', bom)
  assert.equal(certo.codigo, 0)
  assert.match(certo.tudo, /Banco: 2 lançamentos/)
})

test('tipo: reconhece as saídas e avisa o que contou como entrada', () => {
  const com = (...ls) => rodar(['data;descricao;tipo;valor', ...ls].join('\n'), csv('01/10/2026;x;1')).tudo
  assert.match(com('01/09/2026;A;Débito em conta;200,00', '01/09/2026;B;Despesas;10,00', '01/09/2026;C;D;1,00', '01/09/2026;E;Crédito;5,00'), /Entrou R\$ 5,00, saiu -R\$ 211,00/)
  assert.doesNotMatch(com('01/09/2026;A;Débito em conta;200,00', '01/09/2026;E;Entrada;5,00', '01/09/2026;F;Crédito;5,00', '01/09/2026;G;;5,00'), /ATENÇÃO/)
  assert.match(com('01/09/2026;A;Boleto;200,00', '01/09/2026;B;Pix;1,00', '01/09/2026;C;Pix;1,00'), /Banco: ATENÇÃO, contei como entrada o que tem tipo Boleto, Pix\./)
  assert.match(com('01/09/2026;Saldo anterior;;-300,00', '01/09/2026;A;Boleto;200,00'), /ATENÇÃO.*Boleto/)
  assert.doesNotMatch(com('01/09/2026;A;Boleto;-200,00', '01/09/2026;B;Pix;1,00'), /ATENÇÃO/)
})

test('pula o saldo do banco, mostra o que pulou e não pula pagamento com "saldo" no nome', () => {
  const r = rodar(csv('01/09/2026;Saldo do dia;900,00', '01/09/2026;Saldo;1,00', '02/09/2026;Saldo do serviço da Ana;500,00'), csv('02/09/2026;Saldo da Ana;500,00'))
  assert.match(r.tudo, /Banco: 1 lançamentos.*Pulei 2 de saldo ou valor zero: Saldo do dia, Saldo\.\n/)
  assert.match(r.tudo, /Bateram: 1\n/)
  const nomes = ['SALDO', 'Saldo anterior', 'SALDO TOTAL DISPONÍVEL DIA', 'Saldo em conta corrente', 'Saldo em 01/09/2026', 'Saldo c/c', 'Saldo final (31/01/2026)', 'Saldo final: 31/01', 'Saldo de março']
  assert.match(rodar(csv(...nomes.map((n) => `01/09/2026;${n};9,00`), '01/09/2026;Saldo final do serviço da Ana;5,00'), csv('01/10/2026;x;1')).tudo, /Banco: 1 lançamentos.*Entrou R\$ 5,00.*Pulei 9/)
})

test('avisa os limites da soma', () => {
  const cinco = rodar(csv('04/09/2026;Repasse;500,00'), csv(...'ABCDE'.split('').map((n) => `04/09/2026;${n};100,00`)))
  assert.match(cinco.tudo, /Só testo somas de 2 a 4 lançamentos/)
  assert.doesNotMatch(rodar(csv('04/09/2026;A;5,00'), csv('04/09/2026;A;5,00')).tudo, /Só testo somas/)
  for (const lados of [[csv('04/09/2026;A;5,00', '04/09/2026;Z;7,00'), csv('04/09/2026;A;5,00')], [csv('04/09/2026;A;5,00'), csv('04/09/2026;A;5,00', '04/09/2026;Z;7,00')]]) assert.doesNotMatch(rodar(...lados).tudo, /Só testo somas/)
  const muitos = (n) => rodar(csv('04/09/2026;Repasse;500,00'), csv(...Array.from({ length: n }, () => '04/09/2026;V;1,00'))).parte('SÓ NO BANCO')
  assert.match(muitos(21), /só testei somas com os 20/)
  assert.doesNotMatch(muitos(20), /só testei/)
})

test('com mais de uma soma possível, não escolhe', () => {
  const r = rodar(csv('04/09/2026;Deposito;300,00'), csv('04/09/2026;A;100,00', '04/09/2026;B;200,00', '04/09/2026;C;150,00', '04/09/2026;D;150,00'))
  assert.match(r.parte('PROVÁVEIS'), /: nada/)
  assert.match(r.parte('SÓ NO BANCO'), /mais de uma soma possível/)
})

test('reconhece desconto de taxa até o limite', () => {
  const lados = [csv('02/09/2026;Repasse;94,00'), csv('01/09/2026;Cliente;100,00')]
  assert.match(rodar(...lados).parte('PROVÁVEIS'), /desconto de taxa, diferença de -R\$ 6,00/)
  assert.match(rodar(...lados, '--taxa', '5.9').parte('PROVÁVEIS'), /: nada/)
  assert.match(rodar(csv('02/09/2026;Repasse;-94,00'), csv('01/09/2026;Cliente;-100,00')).parte('PROVÁVEIS'), /: nada/)
})

test('valor diferente exige palavra em comum que não seja genérica', () => {
  assert.match(rodar(csv('02/09/2026;CONTA ENEL;-61,00'), csv('02/09/2026;Enel;-16,00')).parte('PROVÁVEIS'), /valor diferente, diferença de -R\$ 45,00/)
  assert.match(rodar(csv('02/09/2026;Pagamento boleto;-61,00'), csv('02/09/2026;Pagamento boleto;-16,00')).parte('PROVÁVEIS'), /: nada/)
  assert.match(rodar(csv('02/09/2026;Estorno ENEL;61,00'), csv('02/09/2026;Enel;-16,00')).parte('PROVÁVEIS'), /: nada/)
})

test('explica a sobra do controle: em dobro ou fora do período', () => {
  const r = rodar(csv('05/09/2026;Net;-9,00', '10/09/2026;X;-1,00'), csv('05/09/2026;Net;-9,00', '05/09/2026;Net;-9,00', '20/09/2026;Futuro;-2,00', '01/09/2026;Velho;-3,00', '06/09/2026;Outro;-4,00'))
  const sobra = r.parte('SÓ NO CONTROLE')
  assert.match(sobra, /Net {2}\[pode estar lançado em dobro\]/)
  assert.match(sobra, /Futuro {2}\[depois do fim do extrato\]/)
  assert.match(sobra, /Velho {2}\[antes do começo do extrato\]/)
  assert.match(sobra, /Outro(\n|$)/)
  const parecidos = rodar(csv('01/09/2026;X;-1,00', '30/09/2026;X;-1,00'), csv('05/09/2026;Net;-9,00', '06/09/2026;Net;-9,00', '05/09/2026;Net;-8,00', '05/09/2026;Gás;-9,00'))
  assert.doesNotMatch(parecidos.parte('SÓ NO CONTROLE'), /dobro/)
})

test('não muda os arquivos e não deixa a descrição mexer no terminal', () => {
  const banco = csv('01/09/2026;Loja\u001b[31m\u202e;-5,00')
  const r = rodar(banco, csv('01/10/2026;x;1'))
  assert.equal(readFileSync(BANCO, 'utf8'), banco)
  assert.doesNotMatch(r.tudo, /\u001b|\u202e/u)
})

test('erro de uso ou de arquivo sai com código 1 e explicação', () => {
  writeFileSync(BANCO, csv('01/09/2026;A;1,00'))
  const casos = [
    [[BANCO], /Uso:/], [[BANCO, BANCO, BANCO], /Uso:/], [[BANCO, BANCO, '--dias'], /Uso:/], [[BANCO, BANCO, '--dias', 'x'], /Uso:/], [[BANCO, BANCO, '--nada', '1'], /Uso:/],
    [[BANCO, join(pasta, 'nao-existe')], /o arquivo não existe/], [[BANCO, pasta], /é uma pasta/],
  ]
  for (const [args, esperado] of casos) {
    const r = chamar(...args)
    assert.equal(r.status, 1, args.join(' '))
    assert.match(r.stderr, esperado)
    assert.equal(r.stdout, '')
  }
  assert.match(rodar('nada aqui', csv('01/09/2026;A;1,00')).erro, /não achei o cabeçalho/)
  const bom = csv('01/09/2026;A;1,00')
  assert.match(rodar(csv(), bom).erro, /não li nenhum lançamento.*não tem movimento/)
  assert.match(rodar('OFXHEADER:100\n<OFX><BANKTRANLIST></BANKTRANLIST></OFX>', bom).erro, /não tem movimento/)
  assert.match(rodar(csv('01/09/2026;Saldo;1,00'), bom).erro, /Só há linhas de saldo/)
  assert.match(rodar(csv('10/01;Loja;5,00'), bom).erro, /Não entendi linha 2: 10\/01 Loja 5,00\. A data precisa ter dia, mês e ano/)
  assert.match(rodar('<OFX><STMTTRN><DTPOSTED><TRNAMT>-5.00<NAME>Loja X', bom).erro, /Não entendi lançamento 1: data "", valor "-5\.00" Loja X\./)
})

test('entrada de mesmo valor com nomes diferentes é provável, e o que bateu com texto diferente aparece', () => {
  const r = rodar(csv('10/09/2026;Pix recebido Joao Silva;100,00'), csv('10/09/2026;Maria Souza;100,00', '10/09/2026;Joao Silva;150,00'))
  assert.match(r.tudo, /Bateram: 0\n/)
  assert.match(r.parte('PROVÁVEIS'), /mesmo valor, nomes diferentes\n.*Joao Silva\n.*Maria Souza/)
  const curto = rodar(csv('10/09/2026;PIX RECEBIDO ANA;50,00', '10/09/2026;Pix recebido;70,00', '10/09/2026;Bia;80,00'), csv('10/09/2026;Ana;50,00', '10/09/2026;Caio;70,00', '10/09/2026;bia;80,00'))
  assert.match(curto.parte('Bateram'), /^Bateram: 2\n {2}10\/09\/2026 {2}R\$ 50,00 {2}PIX RECEBIDO ANA {2}= {2}10\/09\/2026 {2}R\$ 50,00 {2}Ana\n {2}e mais 1 com a mesma descrição dos dois lados$/)
  assert.match(curto.parte('PROVÁVEIS'), /só um lado diz o nome\n.*Pix recebido\n.*Caio/)
})

test('OFX com identificador repetido avisa que pode ser cópia, sem apagar', () => {
  const lanc = (id) => `<STMTTRN><DTPOSTED>20260910<TRNAMT>10.00<FITID>${id}\n<MEMO>Ana\n`
  const controle = csv('10/09/2026;Ana;10,00', '10/09/2026;Ana;10,00')
  const r = rodar(lanc('A1') + lanc('A1'), controle)
  assert.match(r.tudo, /Banco: 2 lançamentos/)
  assert.match(r.tudo, /ATENÇÃO, identificador \(FITID\) repetido em lançamento 1, lançamento 2: pode ser cópia/)
  assert.doesNotMatch(rodar(lanc('A1') + lanc('A2'), controle).tudo, /FITID/)
})

test('estorno sem par avisa que pode anular uma venda', () => {
  const r = rodar(csv('10/09/2026;Pix Ana;100,00', '11/09/2026;Estorno Pix Ana;-100,00', '11/09/2026;Tarifa;-5,00'), csv('10/09/2026;Ana;100,00'))
  assert.match(r.parte('SÓ NO BANCO'), /Estorno Pix Ana {2}\[pode anular uma venda que bateu\]\n.*Tarifa$/)
})

test('coluna de saldo não é lida como valor', () => {
  assert.match(rodar('data;descricao;valor do saldo;valor\n10/09/2026;Ana;999,00;10,00', csv('10/09/2026;Ana;10,00')).tudo, /Banco: 1 lançamentos.*Entrou R\$ 10,00/)
})

test('uma palavra em comum não prova que é a mesma pessoa', () => {
  const lado = (a, b, valor = '50,00') => rodar(csv(`10/12/2026;${a};${valor}`), csv(`10/12/2026;${b};${valor}`))
  const outros = [['PIX RECEBIDO JOAO DA SILVA', 'Maria Silva'], ['PIX MARIA SOUZA', 'Maria Lima'], ['PIX BRUNO MENSALIDADE', 'Mensalidade Ana'], ['Transferência recebida pelo Pix - BRUNO COSTA', 'Ana pagou pelo pix'], ['PIX BRUNO 05/12/2026', 'Ana ref 12/2026'], ['PADARIA SOL LTDA', 'Mercado Lua Ltda'], ['PIX RECEBIDO MARIA SOUZA', 'Zé']]
  for (const [a, b] of outros) assert.match(lado(a, b).tudo, /Bateram: 0\n[^]*mesmo valor, nomes diferentes/, `${a} = ${b}`)
  for (const [a, b] of [['PIX RECEBIDO ANA PAULA SOUZA', 'Ana Souza'], ['Pix Zé', 'zé'], ['PIX BRUNO COSTA CPF 123', 'mensalidade Bruno']]) assert.match(lado(a, b).tudo, /Bateram: 1\n/, `${a} = ${b}`)
  assert.match(lado('PIX ENVIADO MARIA', 'Pago Joao marceneiro', '-50,00').tudo, /Bateram: 0\n/)
})

test('lê o nome em qualquer coluna de descrição', () => {
  const banco = csv('10/09/2026;PIX BRUNO COSTA;50,00')
  for (const controle of ['data;cliente;valor\n10/09/2026;Ana;50,00', 'nome;data;valor\nAna;10/09/2026;50,00', 'data;descricao;cliente;valor\n10/09/2026;mensalidade;Ana;50,00']) {
    const r = rodar(banco, controle)
    assert.match(r.tudo, /Bateram: 0\n/, controle)
    assert.match(r.parte('PROVÁVEIS'), /nomes diferentes\n.*\n.*Ana/, controle)
  }
  assert.match(rodar('Data;Lançamento;Detalhes;Valor\n10/09/2026;Pix - Recebido;Bruno Costa;50,00', csv('10/09/2026;Ana;50,00')).parte('PROVÁVEIS'), /Pix - Recebido Bruno Costa/)
})

test('estorno não casa como certo com despesa, e Pix devolvido também é estorno', () => {
  const r = rodar(csv('10/09/2026;ESTORNO PIX ANA;-150,00'), csv('10/09/2026;Conta de luz;-150,00'))
  assert.match(r.tudo, /Bateram: 0\n[^]*só um lado é estorno/)
  assert.match(rodar(csv('10/09/2026;Pix Ana;100,00', '11/09/2026;PIX DEVOLVIDO ANA;-100,00'), csv('10/09/2026;Ana;100,00')).parte('SÓ NO BANCO'), /pode anular uma venda/)
  assert.match(rodar(csv('10/09/2026;Estorno Ana;-9,00'), csv('10/09/2026;Devolução Ana;-9,00')).tudo, /Bateram: 1\n/)
})

test('número, inicial, sobrenome e saída sem Pix também separam pessoas', () => {
  const lado = (a, b, valor = '50,00') => rodar(csv(`10/12/2026;${a};${valor}`), csv(`10/12/2026;${b};${valor}`)).tudo
  const outros = [['ALUGUEL AP 101', 'Aluguel ap 202'], ['PIX JOSE A', 'Jose B'], ['PIX MARIA SOUZA', 'Maria de Sá'], ['PIX JOSE MARIA SANTOS', 'Maria'], ['PIX CARLOS SILVA', 'Silva'], ['SISPAG FORNECEDOR JOAO', 'Fornecedor Carlos', '-50,00'], ['PAGTO CONSTRUTORA ALFA', 'Escola do Pedro', '-50,00']]
  for (const [a, b, valor] of outros) assert.match(lado(a, b, valor), /Bateram: 0\n/, `${a} = ${b}`)
  const iguais = [['ALUGUEL AP 0101', 'Aluguel ap 101'], ['Transferência para a Ana', 'Ana'], ['MERCADO LUA S/A', 'Mercado Lua'], ['SISPAG FORNECEDOR JOAO', 'Fornecedor João', '-50,00'], ['PIX ANA CPF 123', 'Ana']]
  for (const [a, b, valor] of iguais) assert.match(lado(a, b, valor), /Bateram: 1\n/, `${a} = ${b}`)
})

test('venda com estorno do mesmo valor não sai como certa', () => {
  for (const volta of ['PIX DEVOLVIDO ANA LIMA', 'Estorno', 'CANCELAMENTO DE VENDA']) {
    const r = rodar(csv('10/09/2026;PIX RECEBIDO ANA LIMA;150,00', `11/09/2026;${volta};-150,00`), csv('10/09/2026;Ana Lima;150,00'))
    assert.match(r.tudo, /Bateram: 0\n[^]*há um estorno do mesmo valor/, volta)
    assert.match(r.parte('SÓ NO BANCO'), /pode anular uma venda/, volta)
  }
  assert.match(rodar(csv('10/09/2026;PIX ANA;150,00', '11/09/2026;Estorno Bia;-150,00'), csv('10/09/2026;Ana;150,00')).tudo, /Bateram: 1\n/)
})

test('saldo escrito com letras separadas não vira dinheiro', () => {
  assert.match(rodar(csv('10/09/2026;Ana;150,00', '10/09/2026;S A L D O;1.150,00'), csv('10/09/2026;Ana;150,00')).tudo, /Banco: 1 lançamentos.*Entrou R\$ 150,00/)
})
