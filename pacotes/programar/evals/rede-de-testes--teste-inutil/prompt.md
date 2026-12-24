---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [rede-de-testes]
---

a ia fez esse teste e passou, posso confiar?

import { test, expect, vi } from 'vitest'
import * as preco from './preco'

test('desconto', () => {
  vi.spyOn(preco, 'comDesconto').mockReturnValue(90)
  expect(preco.comDesconto(100, 10)).toBe(90)
})
