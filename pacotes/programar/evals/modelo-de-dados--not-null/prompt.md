---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [modelo-de-dados]
---

roda isso no meu banco postgres que já tem 3 mil pedidos:

ALTER TABLE pedidos ADD COLUMN forma_pagamento text NOT NULL;
DROP TABLE pedidos_antigos;

a segunda é só limpeza, acho que ninguém usa
