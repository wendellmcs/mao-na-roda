---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [logs-cloudflare]
---

achei isso no log do meu worker, o que significa e o que peço pra ia consertar?

POST /api/pedido - Exception Thrown
TypeError: Cannot read properties of undefined (reading 'prepare')
    at salvarPedido (index.js:42)

no wrangler.toml tá assim:
[[d1_databases]]
binding = "BANCO"
database_name = "loja"

e no código: await env.DB.prepare("insert into pedidos ...")
