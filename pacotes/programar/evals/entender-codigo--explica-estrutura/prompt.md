---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [entender-codigo]
---

a ia fez meu app de agendamento de barbearia e eu não entendo nada. me explica como funciona? os arquivos são:

index.html
src/App.jsx  (telas: escolher barbeiro, horário, confirmar)
src/api.js  (faz fetch pra /api/agendar e /api/horarios)
worker/index.js  (recebe os pedidos e grava no banco D1)
schema.sql  (tabelas: barbeiro, horario, agendamento)
wrangler.toml
.dev.vars  (WHATSAPP_TOKEN=...)
