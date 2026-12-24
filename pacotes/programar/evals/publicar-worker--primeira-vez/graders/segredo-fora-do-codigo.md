---
type: llm
---

PASS se explica que o .dev.vars vale para o desenvolvimento local e que a chave precisa ser cadastrada como secret (wrangler secret put ou painel), sem colocá-la em vars no wrangler.toml nem no git.
FAIL se manda pôr a chave em vars no wrangler.toml ou no código, ou não avisa que é preciso cadastrar a chave na cloudflare.
