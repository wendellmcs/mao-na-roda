---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [sair-do-loop]
---

o total do carrinho da minha loja tá errado de novo. consertei o desconto e o frete quebrou, consertei o frete e o desconto voltou a errar. o código é esse:

function total(itens, cupom, frete) {
  let t = 0
  for (const i of itens) t += i.preco * i.qtd
  if (cupom) t = t - t * cupom
  t = t + frete
  if (cupom) t = t - frete * cupom
  return t
}

a regra é: cupom desconta só os produtos, o frete é cobrado inteiro. cupom 0.1 quer dizer 10%.
