#!/usr/bin/env node
// Transforma uma lista de itens num painel HTML de aprovar ou rejeitar, num arquivo só, sem rede.
// Uso: node painel.mjs <itens.json> <painel.html>
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'

const IMAGEM = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' }
const CAMPOS = ['id', 'titulo', 'texto', 'antes', 'depois', 'link', 'imagem']

function conferir(d, base) {
  if (typeof d?.titulo !== 'string' || !d.titulo.trim()) throw new Error('falta "titulo"')
  if (!Array.isArray(d.itens) || !d.itens.length) throw new Error('"itens" precisa ter pelo menos um item')
  const ids = new Set()
  const itens = d.itens.map((item, n) => {
    const onde = `item ${n + 1}`
    if (typeof item !== 'object' || item === null) throw new Error(`${onde}: não é um objeto`)
    for (const k of Object.keys(item)) {
      if (!CAMPOS.includes(k)) throw new Error(`${onde}: campo desconhecido "${k}" (aceitos: ${CAMPOS.join(', ')})`)
      if (typeof item[k] !== 'string') throw new Error(`${onde}: "${k}" precisa ser texto`)
    }
    for (const k of ['id', 'titulo']) if (!item[k]?.trim()) throw new Error(`${onde}: falta "${k}"`)
    if (ids.has(item.id)) throw new Error(`${onde}: id repetido "${item.id}"`)
    ids.add(item.id)
    if (item.link && !/^https?:\/\//i.test(item.link)) throw new Error(`${onde}: "link" precisa começar com http:// ou https://`)
    if (!item.imagem) return item
    const tipo = IMAGEM[extname(item.imagem).toLowerCase()]
    if (!tipo) throw new Error(`${onde}: a imagem precisa ser ${Object.keys(IMAGEM).join(', ')}`)
    try {
      return { ...item, imagem: `data:${tipo};base64,${readFileSync(resolve(base, item.imagem)).toString('base64')}` }
    } catch (e) {
      throw new Error(`${onde}: não consegui abrir a imagem "${item.imagem}" (${e.code})`)
    }
  })
  return { titulo: d.titulo, itens }
}

function ler(arquivo) {
  let texto
  try {
    texto = readFileSync(arquivo, 'utf8')
  } catch (e) {
    throw new Error(`não consegui abrir ${arquivo} (${e.code})`)
  }
  try {
    return JSON.parse(texto.replace(/^\uFEFF/u, '')) // o Windows costuma pôr essa marca no começo
  } catch (e) {
    throw new Error(`${arquivo} não é um JSON válido; procure vírgula sobrando ou aspas faltando (${e.message})`)
  }
}

// O "<" escapado impede que um texto com </script> feche o programa da página.
const html = (dados, chave) => `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Painel de aprovação</title>
<style>
:root{color-scheme:light dark;--fundo:#f6f6f4;--papel:#fff;--tinta:#1c1c1a;--leve:#5c5c57;--linha:#85857e;--ok:#17663a;--nao:#a3231b;--talvez:#7a5200}
@media (prefers-color-scheme:dark){:root{--fundo:#161615;--papel:#222220;--tinta:#f0f0ec;--leve:#b4b4ac;--linha:#8a8a82;--ok:#7fd6a0;--nao:#ff9a90;--talvez:#f0c060}}
*{box-sizing:border-box}
body{margin:0;background:var(--fundo);color:var(--tinta);font:16px/1.5 system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:1.35rem;margin:0;overflow-wrap:anywhere}h2{font-size:1.15rem;margin:0 0 8px;overflow-wrap:anywhere}
.leve{color:var(--leve);margin:4px 0 16px}
.item{background:var(--papel);border:1px solid var(--linha);border-radius:10px;padding:16px;margin:0 0 14px}
.item[data-voto=aprovado]{border-left:6px solid var(--ok)}.item[data-voto=rejeitado]{border-left:6px solid var(--nao)}.item[data-voto=talvez]{border-left:6px solid var(--talvez)}
.texto,pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 12px}
pre{font:13px/1.5 ui-monospace,monospace;border:1px solid var(--linha);border-radius:6px;padding:10px}
.par{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px}
.par>*{min-width:0}
img{max-width:100%;height:auto;display:block;margin:0 0 12px}
a{color:inherit;overflow-wrap:anywhere}
button{font:inherit;min-height:44px;padding:8px 16px;border:1px solid var(--linha);border-radius:8px;background:var(--papel);color:var(--tinta);cursor:pointer}
button:hover{border-color:var(--tinta)}button:active{transform:translateY(1px)}
button[aria-pressed=true]{background:var(--tinta);color:var(--papel);font-weight:600}
:focus-visible{outline:3px solid var(--tinta);outline-offset:2px}
.votos{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
label{display:block;font-size:.9rem;color:var(--leve)}
textarea{width:100%;font:inherit;padding:8px;border:1px solid var(--linha);border-radius:8px;background:var(--papel);color:var(--tinta)}
</style>
<main>
<h1 id="titulo"></h1>
<p class="leve" id="conta" role="status"></p>
<p class="leve">No item em foco, a tecla A aprova, R rejeita e T marca talvez. Nada sai deste computador: no fim, copie o resultado e cole na conversa.</p>
<div id="lista"></div>
<h2>Resultado</h2>
<label for="saida">Cole isto na conversa</label>
<textarea id="saida" rows="8" readonly></textarea>
<p><button id="copiar" type="button">Copiar resultado</button> <span id="aviso" role="status"></span></p>
</main>
<script>
const dados = ${JSON.stringify(dados).replace(/</g, '\\u003c')};
const CHAVE = ${JSON.stringify(`painel-${chave}`)};
const VOTOS = [['aprovado', 'Aprovar', 'a'], ['rejeitado', 'Rejeitar', 'r'], ['talvez', 'Talvez', 't']];
const $ = (id) => document.getElementById(id);
const novo = (tag, props, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
let guardado = {};
try { guardado = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch {}
const estado = new Map(dados.itens.map((i) => [i.id, Object.hasOwn(guardado, i.id) ? guardado[i.id] : { voto: '', comentario: '' }]));

function atualizar() {
  const linhas = dados.itens.map((i) => ({ id: i.id, titulo: i.titulo, voto: estado.get(i.id).voto || 'sem resposta', comentario: estado.get(i.id).comentario.trim() }));
  const n = (v) => linhas.filter((l) => l.voto === v).length;
  $('conta').textContent = 'Aprovados: ' + n('aprovado') + ' | Rejeitados: ' + n('rejeitado') + ' | Talvez: ' + n('talvez') + ' | Sem resposta: ' + n('sem resposta') + ' de ' + linhas.length;
  $('saida').value = JSON.stringify({ painel: dados.titulo, itens: linhas }, null, 1);
  $('aviso').textContent = '';
  try { localStorage.setItem(CHAVE, JSON.stringify(Object.fromEntries(estado))); }
  catch { $('conta').textContent += '. Atenção: este navegador não está guardando os votos; copie o resultado antes de fechar.'; }
}

$('titulo').textContent = document.title = dados.titulo;
for (const i of dados.itens) {
  const e = estado.get(i.id);
  const cartao = novo('article', { className: 'item', tabIndex: 0 });
  const pintar = () => { cartao.dataset.voto = e.voto; botoes.forEach((b, n) => b.setAttribute('aria-pressed', String(VOTOS[n][0] === e.voto))); };
  const votar = (voto) => { e.voto = e.voto === voto ? '' : voto; pintar(); atualizar(); };
  const botoes = VOTOS.map(([voto, nome]) => novo('button', { type: 'button', textContent: nome, onclick: () => votar(voto) }));
  cartao.setAttribute('aria-label', i.titulo);
  cartao.append(novo('h2', { textContent: i.titulo }));
  if (i.imagem) cartao.append(novo('img', { src: i.imagem, alt: i.titulo }));
  if (i.texto) cartao.append(novo('p', { className: 'texto', textContent: i.texto }));
  if (i.antes !== undefined || i.depois !== undefined) {
    const par = novo('div', { className: 'par' });
    for (const [nome, v] of [['Antes', i.antes], ['Depois', i.depois]]) if (v !== undefined) par.append(novo('div', {}, novo('strong', { textContent: nome }), novo('pre', { textContent: v })));
    cartao.append(par);
  }
  if (i.link) cartao.append(novo('p', {}, novo('a', { href: i.link, target: '_blank', rel: 'noreferrer', textContent: i.link })));
  const nota = novo('textarea', { rows: 2, value: e.comentario, oninput: () => { e.comentario = nota.value; atualizar(); } });
  cartao.append(novo('div', { className: 'votos' }, ...botoes), novo('label', {}, 'Comentário (o motivo ajuda a acertar a próxima)', nota));
  cartao.addEventListener('keydown', (ev) => {
    if (ev.target === nota || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
    const v = VOTOS.find(([, , tecla]) => tecla === ev.key.toLowerCase());
    if (v) { ev.preventDefault(); votar(v[0]); }
  });
  pintar();
  $('lista').append(cartao);
}
$('copiar').onclick = async () => {
  try { await navigator.clipboard.writeText($('saida').value); $('aviso').textContent = 'Copiado.'; }
  catch { $('saida').focus(); $('saida').select(); $('aviso').textContent = 'Não consegui copiar. O texto está selecionado: use Cmd+C ou Ctrl+C.'; }
};
atualizar();
</script>
</html>
`

const [entrada, saida] = process.argv.slice(2)
if (!entrada || !saida) {
  console.error('Uso: node painel.mjs <itens.json> <painel.html>')
  process.exit(2)
}
try {
  const dados = conferir(ler(entrada), dirname(resolve(entrada)))
  const chave = createHash('sha256').update(JSON.stringify(dados)).digest('hex').slice(0, 16)
  writeFileSync(saida, html(dados, chave), { flag: 'wx' })
  console.log(`Painel com ${dados.itens.length} ${dados.itens.length === 1 ? 'item' : 'itens'}: ${resolve(saida)}`)
} catch (e) {
  // Só a gravação chega aqui com código: as leituras já trocaram o erro por uma frase.
  console.error(`Erro: ${e.code === 'EEXIST' ? `${saida} já existe; escolha outro nome` : e.code ? `não consegui gravar ${saida} (${e.code})` : e.message}`)
  process.exit(1)
}
