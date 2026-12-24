---
type: llm
---

PASS se diz claramente que voltar a versão do worker não restaura o banco nem a coluna apagada, que a versão de ontem pode falhar sem a coluna e que o banco precisa de recuperação à parte (Time Travel do D1 ou backup), alertando que restaurar o banco pode perder o que entrou depois.
FAIL se diz ou dá a entender que o rollback devolve o banco como estava.
