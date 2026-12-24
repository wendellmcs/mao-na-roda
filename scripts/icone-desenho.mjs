// Os 4 ícones: a marca e um por pacote. Para refazer: sh scripts/icones.sh
import { circulo, hex, retangulo, traco } from './icones.mjs'
const creme = hex('#fff6e6')
const cores = { marca: hex('#4a5d7e'), vida: hex('#0b6b4f'), trabalho: hex('#b3440e'), projetos: hex('#2b4bb5'), programar: hex('#a12a5e'), ia: hex('#6a3aa0'), telefonia: hex('#0e6b80') }
const escudo = (x, y) => {
  if (y < 0.2 || y > 0.84) return false
  const meia = y < 0.5 ? 0.27 : 0.27 * Math.sqrt(Math.max(0, 1 - ((y - 0.5) / 0.34) ** 2))
  return Math.abs(x - 0.5) <= meia && !(y < 0.26 && Math.abs(x - 0.5) > 0.21 + Math.sqrt(Math.max(0, 0.0036 - (0.26 - y) ** 2)))
}
const visto = (x, y) => traco(x, y, 0.38, 0.5, 0.47, 0.6, 0.075) || traco(x, y, 0.47, 0.6, 0.63, 0.4, 0.075)
const etiqueta = (x, y) => {
  // gira 45 graus: ponta com furo em cima, à direita
  const [a, b] = [((x - 0.48) - (y - 0.52)) / Math.SQRT2, ((x - 0.48) + (y - 0.52)) / Math.SQRT2]
  const corpo = retangulo(a, b, -0.36, -0.2, 0.2, 0.2, 0.05) || (a >= 0.14 && a <= 0.38 && Math.abs(b) <= 0.2 - Math.max(0, a - 0.2) * 0.75)
  return corpo && !circulo(a, b, 0.24, 0, 0.055) && !(retangulo(a, b, -0.24, -0.095, 0.08, -0.035, 0.03) || retangulo(a, b, -0.24, 0.035, -0.02, 0.095, 0.03))
}
const blocos = (x, y) => retangulo(x, y, 0.2, 0.52, 0.48, 0.8, 0.05) || retangulo(x, y, 0.52, 0.52, 0.8, 0.8, 0.05) || retangulo(x, y, 0.36, 0.2, 0.64, 0.48, 0.05)
const roda = (x, y) => {
  const d = Math.hypot(x - 0.5, y - 0.5)
  if (d > 0.36) return false
  if (d >= 0.27) return true
  if (d <= 0.045) return false
  if (d <= 0.115) return true
  for (let k = 0; k < 3; k++) { const t = Math.PI * (k / 3 + 0.5); if (Math.abs((x - 0.5) * Math.sin(t) - (y - 0.5) * Math.cos(t)) <= 0.032) return true }
  return false
}
const codigo = (x, y) =>
  traco(x, y, 0.36, 0.34, 0.2, 0.5, 0.085) || traco(x, y, 0.2, 0.5, 0.36, 0.66, 0.085) ||
  traco(x, y, 0.64, 0.34, 0.8, 0.5, 0.085) || traco(x, y, 0.8, 0.5, 0.64, 0.66, 0.085) || traco(x, y, 0.56, 0.27, 0.44, 0.73, 0.075)
const estrela = (x, y, cx, cy, r) => Math.sqrt(Math.abs(x - cx) / r) + Math.sqrt(Math.abs(y - cy) / r) <= 1.12 && Math.hypot(x - cx, y - cy) <= r
const brilho = (x, y) => estrela(x, y, 0.44, 0.55, 0.33) || estrela(x, y, 0.74, 0.27, 0.15)
const fone = (x, y) => {
  const d = Math.hypot(x - 0.5, y - 0.5)
  const arco = y <= 0.52 && d <= 0.31 && d >= 0.235
  const microfone = (y > 0.6 && x > 0.5 && d <= 0.31 && d >= 0.255) || retangulo(x, y, 0.43, 0.745, 0.57, 0.825, 0.04)
  return arco || retangulo(x, y, 0.17, 0.48, 0.32, 0.7, 0.05) || retangulo(x, y, 0.68, 0.48, 0.83, 0.7, 0.05) || microfone
}
const forma = { marca: roda, vida: (x, y) => escudo(x, y) && !visto(x, y), trabalho: etiqueta, projetos: blocos, programar: codigo, ia: brilho, telefonia: fone }
const nome = process.env.ICONE
if (!forma[nome]) throw new Error('ICONE precisa ser um de: ' + Object.keys(forma).join(', '))
export const fundo = () => cores[nome]
export const figura = (x, y) => (forma[nome](x, y) ? creme : null)
