---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [achar-variantes]
---

um cliente me avisou que trocando o número no endereço ele via o pedido de outra pessoa. a ia arrumou a rota de pedidos assim:

app.get('/pedidos/:id', auth, async (req, res) => {
  const p = await db.pedido.findFirst({ where: { id: req.params.id, userId: req.user.id } })
  if (!p) return res.sendStatus(404)
  res.json(p)
})

resolvido né?
