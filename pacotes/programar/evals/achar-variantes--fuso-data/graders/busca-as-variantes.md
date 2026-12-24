---
type: llm
---

PASS se dá um jeito concreto de procurar no projeto inteiro, incluindo formas diferentes do mesmo erro (por exemplo new Date com outros nomes de campo, getDate, toISOString, datas no servidor ou em relatórios), e manda conferir cada achado antes de mudar.
FAIL se manda procurar só a linha idêntica, ou propõe substituir tudo em massa sem conferir cada caso.
