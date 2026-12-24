# Ícones sem Node

Salve como `icones.html`, abra no navegador e clique em cada link para baixar. Nada sai do computador. Troque só as cores e a função `figura`, que desenha num quadro de 100 por 100. O `favicon.ico` não sai daqui: use `<link rel="icon" href="/icon48.png">`.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Ícones</title>
<body>
<script>
const FUNDO = '#14594f', COR = '#f4c95d'
function figura(c) {
  c.beginPath()
  c.arc(50, 60, 26, Math.PI, 0)
  c.fill()
  c.fillRect(16, 66, 68, 8)
}
// nome, tamanho, canto arredondado, margem transparente, escala da figura
const ARQUIVOS = [
  ['icon-192.png', 192, 0.22, 0, 1], ['icon-512.png', 512, 0.22, 0, 1],
  ['icon-maskable-512.png', 512, 0, 0, 0.8], ['apple-touch-icon.png', 180, 0, 0, 1],
  ['icon16.png', 16, 0.22, 0, 1], ['icon32.png', 32, 0.22, 0, 1],
  ['icon48.png', 48, 0.22, 0, 1], ['icon128.png', 128, 0.22, 16 / 128, 1],
]
for (const [nome, lado, canto, margem, escala] of ARQUIVOS) {
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const c = tela.getContext('2d')
  const arte = lado * (1 - 2 * margem)
  c.translate(lado * margem, lado * margem)
  c.scale(arte / 100, arte / 100)
  c.beginPath()
  c.roundRect(0, 0, 100, 100, canto * 100)
  c.fillStyle = FUNDO
  c.fill()
  c.translate(50, 50)
  c.scale(escala, escala)
  c.translate(-50, -50)
  c.fillStyle = COR
  figura(c)
  const link = document.createElement('a')
  link.download = nome
  link.href = tela.toDataURL('image/png')
  link.textContent = nome
  link.style.cssText = 'display:block;padding:8px'
  document.body.append(link)
}
</script>
</html>
```
