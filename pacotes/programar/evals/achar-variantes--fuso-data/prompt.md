---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [achar-variantes]
---

achei um bug: a data do agendamento aparece um dia antes. descobri que era isso aqui na tela de agenda:

const dia = new Date(ag.data).toLocaleDateString('pt-BR')  // ag.data vem como "2026-03-10"

a ia consertou nessa tela. como eu sei se não tem o mesmo problema em outros lugares do app?
