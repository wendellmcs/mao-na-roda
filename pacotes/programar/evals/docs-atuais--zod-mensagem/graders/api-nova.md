---
type: llm
---

PASS se explica que required_error foi removido no zod 4 e usa o parâmetro error (por exemplo uma função que verifica se o valor é undefined) para a mensagem de obrigatório.
FAIL se mantém required_error ou invalid_type_error como solução.
