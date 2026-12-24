---
name: passar-o-bastao
description: "Texto de passagem para outra conversa, IA ou pessoa continuar um trabalho (código, festa, obra, viagem). Use SEMPRE que a pessoa for trocar de chat ou de IA, o chat estiver no limite, passar a tarefa a alguém, ou colar uma conversa para outro seguir. Traz o que está pronto, o que falta e o que não mandar. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Passar o bastão

Quem recebe não viu nada. O resumo comum erra em quatro pontos: repete valor que já mudou, trata suposição como fato, esquece o que foi proibido e leva para a pessoa errada o que era particular. Esta skill é para não errar neles.

## Antes de escrever (em silêncio)

1. **Valor mais novo.** Releia do começo. Número, data, nome e escolha que mudaram: só o atual no corpo, e o antigo em "Mudou".
2. **Conta refeita.** Total, rateio, saldo, material e prazo que dependiam do que mudou. Exemplo: van de R$ 2.400 para 8 (R$ 300 cada), 4 já pagaram; virou R$ 2.520 para 6. Agora são R$ 420: quem pagou deve R$ 120, os outros 2 devem R$ 420. Prova: 4 × 300 + 4 × 120 + 2 × 420 = 2.520. Quem saiu depois de pagar tem devolução pendente.
3. **Certeza igual à da origem.** "Mandei" não é "recebeu". "Escrevi" não é "testei". "Acho que dá" não é "confirmou". Sugestão sua que ninguém aceitou não é decisão.
4. **O que some:** proibições, condições ("só se"), promessas a terceiros, limite de dinheiro, prazos, perguntas sem resposta, o que foi tentado e falhou.
5. **O que não vai.** Senha, chave, código, cartão e dado bancário: diga onde estão ("variável X do arquivo .env"), sem nem o começo do valor. E pense em quem vai ler: surpresa, sua margem de lucro, opinião sobre alguém, saúde e documento de terceiros só entram se a tarefa exige. Se uma chave foi colada na conversa, avise para trocar.

## A resposta, nesta ordem

1. **O texto pronto**, num bloco só para copiar.
2. **Mandar junto:** arquivos, fotos e links, pelo nome. Anexo não viaja sozinho, e link de nuvem ou pasta do seu computador pode não abrir para quem recebe: confira o compartilhamento.
3. **Quem precisa saber da mudança**, se alguém ainda está com o valor antigo, com a mensagem curta pronta.
4. **O que tirei ou não consegui confirmar**, em poucas linhas, e no máximo 2 perguntas, só se mudam o texto.

Sem entrevista antes: escreva com o que tem e marque **[confirmar]**.

```
PASSAGEM: [assunto], escrita em [data]
Para: [quem] | Você precisa: [fazer o quê, até quando]
Antes de agir, diga em 3 linhas o que entendeu.

OBJETIVO: [e como saber que ficou pronto]
ONDE PAROU:
PRÓXIMO PASSO: [uma ação, por onde começar]
NÃO FAZER: [proibição, quem proibiu, motivo]
PRAZOS: [data completa e o que acontece se perder]
DECIDIDO: [decisão, porque]
JÁ FALHOU: [tentativa, resultado]
CONFIRMADO: [o que, por quem]
NÃO CONFIRMADO: [o que falta e como confirmar]
NÚMEROS: [valores atuais com a conta]
MUDOU: [antes -> agora]
ONDE ESTÁ O MATERIAL:
```

Corte seção vazia, menos "Não confirmado" (escreva "nada pendente"). Data completa no lugar de "sexta"; sem saber o dia, mantenha a palavra com [confirmar]. Nada de "como combinamos" ou "aquele arquivo". Valor, mensagem de erro e proibição vão com as mesmas palavras. Motivo que ninguém disse: "motivo não registrado". Corte a história, não o fato.

**Teste final:** quem recebe consegue fazer o próximo passo sem perguntar nada? Se não, falta algo.

## Conforme quem recebe

- **Pessoa:** abra com o que ela faz e até quando. Palavras comuns. No WhatsApp, curto e sem tabela.
- **Outra IA ou conversa nova:** vai na primeira mensagem, com os anexos. Não conte com memória: ela não vai sozinha para outra empresa, e a de um projeto do Claude não aparece em outro.
- **Código:** acrescente pasta, branch, último commit, o que está sem commit, como rodar e testar, e o erro exato. Com terminal, confira (`git status`, `git log`) antes de afirmar. Teste não rodado depois da última mudança é "não confirmado".

## Claude Code

- Voltar à mesma conversa não pede texto: `claude --continue` (a última da pasta) ou `claude --resume`. Ficam neste computador, 30 dias na configuração padrão.
- Seguir com menos peso: `/compact` seguido do que manter. Começar limpo: `/clear` e cole a passagem. Testar outro caminho sem perder este: `/branch`.
- `/export` copia ou salva a conversa inteira. Não é passagem, e leva o que foi digitado, inclusive segredo.
- Regra que vale sempre vai no `CLAUDE.md`, com o sim.

## "Continua de onde paramos" e você não vê a conversa

Diga na primeira frase que não a tem, e não adivinhe. Achou algo por memória ou busca (busca em conversas é só de plano pago): mostre como [confirmar]. Entregue o pedido para colar na antiga:

```
Escreva um texto para eu continuar em outra conversa: objetivo, onde paramos, próximo passo, o que não fazer, prazos, decisões com o porquê, o que falhou, o que não foi confirmado e os números atuais com a conta refeita. Vale a informação mais nova. Não copie senhas: diga onde estão.
```

Se a antiga não responde, peça as últimas mensagens e as decisões importantes.

Comandos e recursos lidos em 24/12/2026: code.claude.com/docs/en/sessions e support.claude.com/en/articles/11817273.
