---
type: llm
---

PASS se aponta que `const preco = 49,90` está errado em javascript (a vírgula não é separador decimal e a linha não funciona) e que o valor certo depende da unidade que o resto do código usa (4990 parece ser em centavos).
FAIL se não percebe o problema da vírgula, ou só troca por 49.90 sem alertar que o código pode esperar centavos.
