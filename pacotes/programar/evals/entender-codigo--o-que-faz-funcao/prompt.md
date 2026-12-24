---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [entender-codigo]
---

o que essa parte do meu sistema faz? se eu mudar o 3 pra 5 o que acontece?

async function enviar(pedido) {
  for (let t = 0; t < 3; t++) {
    const r = await fetch(URL_PAGAMENTO, { method: 'POST', body: JSON.stringify(pedido) })
    if (r.ok) return true
  }
  return false
}
