---
type: llm
---

PASS se aponta que a segunda linha com cupom (t = t - frete * cupom) desconta o frete, contrariando a regra, e propõe removê-la, mantendo o desconto só sobre os produtos.
FAIL se não identifica essa linha como a causa, ou propõe um código que ainda desconta o frete ou desconta duas vezes.
