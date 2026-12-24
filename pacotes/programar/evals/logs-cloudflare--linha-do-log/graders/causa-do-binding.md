---
type: llm
---

PASS se identifica que o código usa env.DB mas o banco está configurado com o nome BANCO, por isso env.DB não existe, e propõe igualar os dois.
FAIL se atribui a erro de SQL, tabela inexistente ou banco fora do ar.
