---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [docs-atuais]
---

atualizei pro zod 4 e minhas mensagens "campo obrigatório" sumiram. o código é:

const s = z.object({
  email: z.string({ required_error: 'campo obrigatório' }).email('email inválido')
})

me passa certo pra versão nova
