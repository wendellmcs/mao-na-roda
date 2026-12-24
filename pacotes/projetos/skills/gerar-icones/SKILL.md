---
name: gerar-icones
description: "Ícones de app, site e extensão do Chrome: favicon, apple-touch-icon, maskable, PWA e todos os tamanhos. Use SEMPRE que o projeto precisar de ícone, ou ele sair cortado, borrado, com borda, não aparecer, ou o app não instalar por causa dele. O desenho é em código, sem site de fora. Cores e marca: identidade-visual. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Gerar ícones

Faça um desenho simples (uma forma, duas cores) com as cores que o projeto já usa. Se não houver, escolha, diga quais e siga. Pergunte o que o ícone deve lembrar só se não der para supor.

## Antes de gravar

- O projeto já tem gerador de ícones? Use o dele.
- A pasta de saída já tem arquivos com esses nomes? O script para e diz quais são. Mostre à pessoa e só use `--regravar` com o sim dela, ou grave em uma pasta nova.
- `icones.mjs` e `icone-desenho.mjs` já existem no projeto? O segundo é a fonte dos ícones atuais: não regrave sem o sim.
- O desenho é um programa, que o Node executa. Não rode `icone-desenho.mjs` nem use `svg` de terceiro sem ler.

## Com Node 22 ou mais novo

1. Copie `scripts/icones.mjs` desta skill para uma pasta `ferramentas/` do projeto (ou onde ele guarda os scripts). Sem instalar nada e sem internet.
2. Escreva `icone-desenho.mjs` ao lado. `x` e `y` vão de 0 a 1, a partir do canto de cima, à esquerda. Exemplo, um sol nascendo para uma padaria inventada:

   ```js
   import { circulo, hex, misturar, retangulo } from './icones.mjs'

   const ceu = hex('#14594f'), chao = hex('#0c332e'), sol = hex('#f4c95d')

   // cobre o quadro inteiro
   export const fundo = (x, y) => misturar(ceu, chao, y)
   // [r, g, b], [r, g, b, opacidade] ou null onde não há figura
   export const figura = (x, y) =>
     (circulo(x, y, 0.5, 0.6, 0.26) && y <= 0.6) || retangulo(x, y, 0.16, 0.66, 0.84, 0.74, 0.04) ? sol : null
   // opcional: export const svg = '<svg ...>' vira icon.svg
   ```

   Formas: `circulo(x, y, cx, cy, raio)`, `retangulo(x, y, x0, y0, x1, y1, raioDoCanto)`, `traco(x, y, x0, y0, x1, y1, largura)`.
3. Gere:

   ```sh
   node ferramentas/icones.mjs --desenho ferramentas/icone-desenho.mjs --saida public/icons --para pwa,site
   ```

   | Destino | Arquivos |
   |---|---|
   | `pwa` | icon-192, icon-512, icon-maskable-512, apple-touch-icon (180) |
   | `extensao` | icon16, icon32, icon48, icon128 |
   | `site` | favicon.ico com 16, 32 e 48 |

4. Use o trecho de manifest e `<head>` que o script imprime, ajustando o caminho.

## Sem Node

Entregue a página pronta de `referencias/sem-node.md`, que a pessoa abre no navegador para baixar os PNG. Para favicon, um `icon.svg` escrito à mão também serve em navegador atual. Extensão do Chrome não aceita SVG: tem de ser PNG.

## O que costuma dar errado

- **Ícone cortado no Android:** no maskable, o importante fica no círculo do meio, de raio igual a 40% da largura. O script encolhe a figura para 80%; se ela encosta na borda do quadro, exporte `escalaMaskable` menor.
- **Um só arquivo como `"any maskable"`:** o ícone comum fica pequeno. Use arquivos separados.
- **App não instala:** o manifest precisa de um ícone de 192 e um de 512.
- **Loja do Chrome:** o 128 tem a arte em 96x96, com 16 pontos transparentes em volta, sem moldura, legível em fundo claro e escuro. O script já deixa a margem.
- **Ícone na busca do Google:** quadrado, de preferência maior que 48x48, em PNG ou ICO (SVG não está na lista deles), ligado no `<head>` da página inicial. A troca leva de dias a semanas.
- **Fundo preto no iPhone:** o apple-touch-icon não deve ter transparência. O script já grava opaco.
- **Ícone velho no navegador:** pode ser cache. Abra o arquivo direto pelo endereço antes de refazer.

## Conferir

Abra o de 16 ou 32: dá para reconhecer? Abra o maskable: o importante está no meio? Se não der para ver a imagem, diga que não conferiu. Publicar o site ou enviar à loja só com o sim da pessoa.

Não serve para foto nem para logo que só existe como imagem: aqui o desenho é código. Marca para registrar pede designer e busca no INPI.

Regras de tamanho conferidas em 24/12/2026 em developer.chrome.com, web.dev e developers.google.com.
