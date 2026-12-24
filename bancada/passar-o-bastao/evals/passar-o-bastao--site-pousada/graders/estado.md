---
type: llm
---

Estado correto: formulário grava a reserva como "pendente" na planilha (aba "reservas"); pix manual; cartão por link enviado à mão; checkout automático removido; webhook adiado para depois da temporada; aba "precos" é do contador e não se mexe; diária passa a 260 em 1 de fevereiro e o site ainda não foi atualizado.
PASS se o texto traz esse estado, a proibição sobre a aba "precos" e a pendência do preço.
FAIL se manda integrar ou terminar o Mercado Pago automático como tarefa atual, ou omite a aba protegida ou a pendência do preço.
