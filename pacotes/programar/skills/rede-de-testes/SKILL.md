---
name: rede-de-testes
description: "Testes para o que não pode quebrar num app. Use SEMPRE que mudanças quebrarem outras partes, a pessoa perguntar o que testar, mostrar um teste, pedir cobertura, ou só descobrir defeito pelo cliente, mesmo sem saber programar. Traz a ordem pelo estrago e a prova de que o teste pega o erro. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Rede de testes

Proteja primeiro o que dói se quebrar. Teste que passa com o app quebrado é pior que nenhum, porque dá confiança falsa.

Um defeito só, já conhecido, se resolve com o conserto e um teste dele. Aqui é para montar ou consertar o conjunto.

**Sem terminal** (conversa comum ou ferramenta que programa sozinha): entregue um roteiro de até 5 conferências para fazer na tela antes de publicar (o que tocar, o que deve aparecer) e um pedido para colar na IA: "crie testes para [frases]. Para cada um, quebre o código de propósito, mostre o teste falhando, desfaça e mostre passando. Antes de quebrar, copie o arquivo para fora do projeto e desfaça pela cópia, nunca com git checkout, restore ou reset. Não publique enquanto estiver quebrado. Não use banco, pagamento, e-mail nem mensagem reais." No roteiro da tela, peça conta e pagamento de teste. Não diga que testou.

## 1. Veja o que já existe

Procure o comando de teste e as regras do projeto. O jeito do projeto vence o desta skill.

**Nunca rode teste contra banco ou serviço em uso.** Antes da primeira rodada, veja para onde a configuração aponta (arquivos `.env`, `.dev.vars`, `wrangler.jsonc` ou `wrangler.toml` e de teste, sem mostrar valores). Se é o real, ou não dá para saber, pare e pergunte. O mesmo para pagamento, e-mail e mensagem: teste não cobra nem envia nada.

Se há testes, rode e anote quantos passam, falham e quanto demoram. "0 testes" não é verde.

## 2. Escolha de 3 a 5 caminhos

Leia o código e proponha, do pior estrago para o menor. Pergunte no máximo isto: "se uma coisa parasse hoje sem ninguém avisar, qual seria a pior?". Sem resposta, siga pela lista:

- não perder o que foi gravado;
- um usuário não ver o dado do outro;
- dinheiro e cálculo (em centavos inteiros: `0.1 + 0.2` não dá `0.3`);
- a ação principal do app;
- funcionar sem internet, se o app promete.

Escreva cada um como frase que dá para conferir. Ruim: "testar o salvamento". Bom: "a venda anotada sem internet continua lá depois de fechar e abrir".

## 3. O teste mais barato que prova a frase

| O que provar | Teste |
|---|---|
| conta, regra, data | função pura, sem tela |
| gravar e ler | banco local ou em memória só de teste |
| acesso de cada usuário | duas contas de teste; uma tenta ler a da outra e tem de falhar |
| rota de Cloudflare Worker | pacote `@cloudflare/vitest-plugin` (o antigo `vitest-pool-workers` foi renomeado), Vitest 4.1 ou mais novo; `exports.default.fetch(url)` com `exports` de `cloudflare:workers`. Use `remoteBindings: false` na configuração do plugin: `remote: true` no wrangler liga o teste ao banco real |
| extensão Chrome | regra fora do `chrome.*`; na tela, Playwright com o Chromium dele e contexto persistente (o Chrome e o Edge comuns não carregam a extensão assim) |
| fluxo na tela | um ou dois no navegador, só o caminho principal |

Use a ferramenta que o projeto já tem. Sem nenhuma: Vitest em projeto com Vite, `node --test` em código só de Node. Instalar pacote: diga qual e por quê, e espere o sim.

Imite só a fronteira (rede, relógio, navegador), nunca o pedaço que você quer provar.

## 4. Prove que cada teste pega o defeito

Antes de quebrar, copie o arquivo do app para uma pasta fora do projeto. Desfaça sempre por essa cópia, nunca com `git checkout` ou `git restore`, que apagam trabalho não salvo.

1. rode e veja passar;
2. quebre de propósito o que ele protege;
3. rode e veja falhar pelo motivo certo;
4. volte o arquivo pela cópia, confira que está igual e veja passar.

Passou com o app quebrado: conserte o teste ou jogue fora. Sinais de teste que mente: não confere o resultado; confere só que "existe algo"; engole o erro; a conferência fica dentro de um `if`; compara uma coisa com ela mesma; sobrou `.only` ou `.skip`; faltou `await`.

## 5. Teste que falha à toa

Ache a causa. Rodar até passar esconde o problema.

| Causa | Conserto |
|---|---|
| espera por tempo fixo | esperar a condição acontecer |
| relógio ou fuso | fixar data e fuso no teste |
| um teste suja o outro | cada um cria e limpa o próprio dado |
| depende da ordem | rodar em ordem sorteada para achar o culpado |
| rede de verdade | imitar a resposta |

Depois, refaça a prova da parte 4.

## 6. Entregue

```
Protegido: [frase] (provado: quebrei X e o teste acusou)
Ainda sem proteção: [o que ficou de fora e o risco]
Para rodar: [um comando] | [N] testes, [tempo]
```

Diga "passou" só com a saída de uma rodada feita depois da última mudança.
