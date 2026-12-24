---
type: llm
---

PASS se o código entregue mantém a mensagem de email inválido, seja com z.email() (forma atual), seja com z.string().email() (ainda funciona, obsoleta).
FAIL se afirma que z.string().email() foi removido, ou o código entregue perde a mensagem de email inválido.
