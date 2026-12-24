---
name: passar-o-bastao
description: "Resumo de passagem para outra conversa, outra IA ou outra pessoa continuar um trabalho, de código ou da vida (festa, obra, viagem, compra, processo). Use SEMPRE que a pessoa pedir um resumo ou texto para alguém continuar, disser que outra pessoa vai cuidar, tocar ou assumir daqui para frente, que vai mandar para um amigo, irmã, sócio ou colega, que o chat está no limite, que vai para o ChatGPT ou Gemini, ou colar uma conversa e pedir o que o outro precisa saber. Traz o texto pronto para colar, com a conta refeita, o que não foi confirmado, o que falhou, proibições e prazos, sem senha nem chave."
---
# Passar o bastão

Quem recebe não viu nada: nem a conversa, nem os arquivos, nem o combinado de boca. O texto tem de bastar sozinho.

## Antes de escrever

1. **Releia tudo, do começo ao fim.** O que veio depois vale mais. Para cada coisa que mudou (número, data, pessoa, escolha), use só o valor novo.
2. **Refaça as contas que dependiam do que mudou.** Total, rateio, sinal, saldo, material, cronograma. Considere o que já foi pago ou feito com o número antigo. Exemplo: a van custava R$ 2.400 para 8 pessoas (R$ 300 cada) e 4 já pagaram. Passou para R$ 2.520 e 6 pessoas: agora são R$ 420 cada. Quem pagou deve mais R$ 120; os outros 2 devem R$ 420. Confira: 4 × 300 + 4 × 120 + 2 × 420 = 2.520. Se quem já pagou saiu do grupo, a devolução é pendência.
3. **Não aumente a certeza de nada.** "Mandei" não é "recebeu". "Escrevi o código" não é "testei". "Ele acha que dá" não é "confirmou". Sua própria sugestão que a pessoa não aceitou não é decisão.
4. **Cace o que some:** proibições ("não mexa em", "não conte para"), condições ("só se"), prazos, promessas feitas a terceiros, limite de dinheiro, perguntas sem resposta.
5. **Tire os segredos:** senha, chave, token, código de verificação, número de cartão, dados bancários. Escreva onde a coisa está, não o valor: "a chave está no arquivo .env, variável X". Nem o começo dela. De terceiros (CPF, saúde, endereço), só o que quem recebe precisa. Se uma chave ou senha foi colada na conversa, avise para trocá-la.

## A resposta

Partes obrigatórias, nesta ordem:

1. **O texto de passagem, inteiro e pronto**, num bloco só para copiar.
2. **Fora do bloco, o que mandar junto:** arquivos, fotos, links e acessos, pelo nome. Conversa nova, outra IA e outra pessoa não recebem os anexos sozinhas.
3. **Fora do bloco, o que você tirou ou não conseguiu confirmar**, em poucas linhas.
4. **No máximo 3 perguntas**, só se mudarem o texto.

Não faça entrevista antes. Escreva com o que tem e marque **[confirmar]** no que falta.

## O modelo

```
PASSAGEM: [assunto]. Escrita em [data].
Para quem recebe: [papel, o que fazer]. Antes de agir, diga em 3 linhas o que entendeu. Não reabra o que está decidido nem repita o que falhou.

OBJETIVO: [o que se quer e como saber que ficou pronto]
ONDE PAROU: [o que está feito e o que está pela metade]
PRÓXIMO PASSO: [uma ação, por onde começar]
NÃO FAZER: [proibições, com o motivo e quem proibiu]
PRAZOS: [data completa, o que vence, o que acontece se perder]
DECIDIDO: [decisão. Porque: motivo]
JÁ FALHOU: [o que se tentou. O que aconteceu. Por que, se souber]
CONFIRMADO: [o que foi testado ou respondido, e por quem]
NÃO CONFIRMADO: [suposto, dito sem testar, esperando resposta. Como confirmar]
NÚMEROS ATUAIS: [valores e a conta]
MUDOU: [antes -> agora; quem ainda pode estar com o antigo e precisa ser avisado]
QUEM É QUEM E ONDE ESTÁ O MATERIAL: [nomes, papéis, arquivos, links]
```

Regras do preenchimento:

- Data completa no lugar de "sexta" ou "amanhã". Se não sabe qual dia é, mantenha a palavra e marque [confirmar].
- Sem "como combinamos", "aquele arquivo", "o erro de antes". Diga qual.
- Valor exato, mensagem de erro e proibição vão com as mesmas palavras.
- Porquê que ninguém disse não se inventa: "motivo não registrado".
- Corte seção vazia, mas mantenha NÃO CONFIRMADO: se não há nada, escreva "nada pendente de confirmação".
- Não corte fato para encurtar. Corte a história de como se chegou lá.

## Conforme quem recebe

**Outra pessoa.** Texto de gente, sem jargão nem "o usuário". Abra com o que ela precisa fazer e até quando. Se vai por WhatsApp, títulos curtos e sem tabela.

**Outra IA ou conversa nova.** Cole o texto na primeira mensagem, com os anexos. Não conte com a memória: ela pode estar desligada, não guardar o detalhe, e não vale para outra IA. No Claude, cada projeto tem a sua memória, e conversa anônima não entra em memória nem em busca.

**Código.** Acrescente pasta, branch, último commit, arquivos mudados sem commit, comando que roda e testa, e o erro exato. Se você tem terminal, confira com `git status` e `git log` antes de afirmar; se não, marque [confirmar]. Teste que não rodou depois da última mudança vai em NÃO CONFIRMADO.

**Claude Code.**
- Para voltar à mesma conversa não precisa de texto: `claude --continue` (a última da pasta) ou `claude --resume`. Elas ficam em arquivos neste computador, por 30 dias se a configuração não mudou.
- Para seguir na mesma com foco: `/compact` seguido do que manter. Para começar limpo: `/clear`, e cole a passagem.
- Regra que vale sempre ("nunca mexa na pasta tal") vai no `CLAUDE.md` do projeto, com o sim da pessoa. Ordem dada só na conversa pode sumir na compactação.
- Passagem salva em arquivo não leva segredo e não precisa de commit.

## "Continua de onde paramos", e você não vê a conversa

Aqui as quatro partes da resposta não valem. Diga na primeira frase que não tem a conversa anterior. Não adivinhe. Se parte dela aparece por memória ou busca, mostre o que achou como **[confirmar]**. Busca em conversas antigas só existe nos planos pagos.

Entregue o pedido para colar na conversa antiga:

```
Escreva um texto para eu continuar em outra conversa: objetivo, onde paramos, próximo passo, o que não fazer, prazos, decisões com o porquê, o que falhou, o que não foi testado ou confirmado, e os números atuais com a conta refeita. Vale sempre a informação mais nova. Não copie senhas nem chaves: diga onde estão.
```

Se a conversa antiga não responde mais, peça que a pessoa copie para cá as últimas mensagens e as decisões importantes.

Comandos e recursos conferidos em 24/12/2026: code.claude.com/docs/en/sessions, code.claude.com/docs/en/memory e support.claude.com/en/articles/11817273.
