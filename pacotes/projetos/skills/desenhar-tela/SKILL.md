---
name: desenhar-tela
description: "Caminho do usuário e protótipo clicável em cinza antes de programar. Use SEMPRE que a pessoa quiser desenhar tela, fluxo, wireframe ou mockup, ou for criar tela ou etapa nova sem saber como se anda por ela. Traz os estados que todos esquecem. O que construir: destravar-projeto. Cores e fontes: identidade-visual. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Desenhar a tela antes de programar

O protótipo decide o caminho, não a aparência. Por isso é cinza, sem marca e sem efeito: a conversa fica em "falta confirmar aqui", e não na cor do botão. Mudança pequena em tela que já existe não precisa disto.

## Primeira resposta

Entregue já o caminho e o protótipo, com as suposições marcadas. No máximo 2 perguntas, no fim.

- **Quem** usa e onde ("no celular, com uma mão, no balcão").
- **A tarefa principal**, uma só.
- **O caminho:** "abre em X, faz Y, confirma em Z".

Tela que não está no caminho sai. Se o app já existe, siga os nomes, o menu e a ordem dele.

## Estados que todo mundo esquece

| Estado | O que a pessoa precisa ver |
|---|---|
| vazia, no primeiro uso | o que fazer agora, com o botão |
| carregando | que algo está vindo |
| erro | o que houve e como tentar de novo |
| sem internet | o que ainda funciona |
| cheia demais | nome longo, 200 itens, número grande |
| deu certo | a confirmação e para onde ir |

Desenhe os que fazem sentido no caso. Ação que apaga tem volta ou pergunta antes.

## O protótipo

Um arquivo HTML só, sem nada de fora. Se der para criar arquivo ou página na conversa, entregue assim, fora do código do app. Cada tela é uma `section` com `id`; cada botão é um link para a próxima:

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Protótipo</title>
<style>
body{max-width:400px;margin:0 auto;padding:16px;font:16px system-ui;background:#eee;color:#222}
section{display:none}
section:target{display:block}
body:not(:has(section:target)) section:first-of-type{display:block}
a{display:block;min-height:44px;box-sizing:border-box;padding:12px;margin:8px 0;border:1px solid #666;background:#fff;color:#222}
</style>
<section id="vazia"><h1>Pedidos de hoje</h1><p>Nenhum pedido ainda.</p><a href="#novo">Anotar o primeiro</a>
<details><summary>Outros estados</summary><a href="#erro">Erro ao abrir</a></details></section>
<section id="novo"><h1>Novo pedido</h1><p>[nome do cliente]</p><p>[item] R$ [valor]</p><a href="#salvo">Salvar</a><a href="#vazia" onclick="history.back();return false">Voltar</a></section>
<section id="salvo"><h1>Pedido anotado</h1><a href="#lista">Ver os pedidos</a></section>
<section id="lista"><h1>Pedidos de hoje</h1><p>[nome do cliente], [hora]</p><a href="#novo">Novo pedido</a></section>
<section id="erro"><h1>Pedidos de hoje</h1><p>Não deu para abrir a lista.</p><a href="#lista">Tentar de novo</a></section>
</html>
```

- Dado com cara de mentira: `[nome do cliente]`, `R$ [valor]`. Nunca dado real.
- Estado que não nasce de um botão entra em "Outros estados": é atalho de quem avalia, não parte do app.
- "Voltar" e "Cancelar" usam `history.back()`, para ir à tela de onde a pessoa veio.

**Sem arquivo nem página** (só texto), desenhe cada tela em um bloco, com os botões e para onde levam:

```
[1. Pedidos de hoje, vazia]
Nenhum pedido ainda.
( Anotar o primeiro ) -> 2
```

## Conferir antes de mostrar

Com Node: `node "<pasta desta skill>/scripts/conferir-prototipo.mjs" <arquivo.html>`. Todos os itens têm de sair "nenhum", e o número de telas tem de ser o que você desenhou. Sem Node, confira à mão: todo botão leva a uma tela que existe, dá para chegar a cada tela a partir da primeira, e nada vem de fora do arquivo.

Se houver navegador, abra e cumpra a tarefa clicando do começo ao fim.

## Validar e passar adiante

Peça que a pessoa, ou alguém que usaria, cumpra a tarefa sem ajuda. Onde ela para, o desenho tem um furo. Conserte e mostre de novo.

Com o sim:

```
Tarefa principal: | Telas:
Estados desenhados: | Fora desta versão:
Decidido (e por quê): | Em aberto:
```

Só então programe, com as cores e os componentes do projeto. O protótipo não vira código do app.
