#!/usr/bin/env node
// Mede o contraste de cores sobre um fundo, pela conta da WCAG 2 (a norma de acessibilidade da web).
const USO = "Uso: node contraste.mjs '<fundo>' '<cor>' ['<cor>'...]   cores como '#1a2b3c' ou '#abc'"

function luz(cor) {
  const hex = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/iu.exec(cor)?.[1]
  if (!hex) throw new Error(`"${cor}" não é uma cor que eu entenda.\n${USO}`)
  const inteiro = hex.length === 3 ? hex.replace(/./gu, '$&$&') : hex
  const [r, g, b] = inteiro.match(/../gu).map((par) => {
    const c = Number.parseInt(par, 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

try {
  const [fundo, ...cores] = process.argv.slice(2)
  if (!cores.length) throw new Error(USO)
  const saida = cores.map((cor) => {
    const [claro, escuro] = [luz(fundo), luz(cor)].sort((a, b) => b - a)
    const razao = (claro + 0.05) / (escuro + 0.05)
    const serve = razao >= 4.5 ? 'serve para qualquer texto' : razao >= 3 ? 'só título grande (24 px, ou 19 px em negrito), ícone e borda de botão' : 'só enfeite, não use em nada que precise ser lido'
    // Arredonda para baixo: 4,499 não pode aparecer como 4,5.
    return `${cor} sobre ${fundo}: ${(Math.floor(razao * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} para 1, ${serve}`
  })
  console.log(saida.join('\n'))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
