---
name: publicar-worker
description: "Publicar ou voltar versão na Cloudflare (Workers, PWA, D1) sem estragar o banco nem vazar chave. Use SEMPRE que a pessoa quiser pôr no ar, publicar com pressa, desfazer uma publicação ou aplicar migração num projeto com wrangler, mesmo na primeira vez. Traz a conferência antes e o caminho de volta. Ler erros: logs-cloudflare. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Publicar na Cloudflare

Publicar, mexer no banco de produção e voltar versão são três pedidos, e cada um precisa do seu sim.

**Rodado pelo Claude (sem teclado), o wrangler não para para confirmar:** responde "sim" sozinho ao aplicar migração, ao voltar versão (inclusive no aviso de segredo trocado), ao restaurar ou exportar o banco e ao gravar segredo num Worker que não existe (cria um novo: confira o nome). A única trava é a sua pergunta.

Sem terminal (no chat), entregue os comandos um por vez, explique o que cada um muda e peça a saída.

Projeto que usa a CLI `cf` em vez do wrangler: siga a documentação dela. `cf d1` mexe no banco remoto por padrão.

Se o projeto tem regra ou script de publicação, ele vence. Leia o script antes: pode aplicar migração junto.

Nos comandos, `npx --no --` impede o `npx` de baixar o wrangler. Se não achar, instale as dependências do projeto (`npm ci`); se o wrangler nem está no `package.json`, pergunte antes de acrescentar. Com ambientes, use `--env <nome>` em todos; com mais de um arquivo de configuração, `--config <arquivo>`. Na dúvida sobre qual é o de produção, pergunte. Bloco `env` não herda `vars` nem ligações (banco, KV): cada um declara as suas.

## 1. Antes

1. **O que vai subir:** `git status` e o que mudou desde a última publicação. Mudança pela metade não sobe por engano: pergunte.
2. **Prova:** testes e build agora, com a saída.
3. **Conta certa:** `npx --no -- wrangler whoami`. O login é a pessoa que faz.
4. **Pacote**, sem enviar: `npx --no -- wrangler deploy --dry-run`
5. **De onde voltar:** `npx --no -- wrangler deployments status`. Anote o id da versão no ar.
6. **Variáveis do painel:** o deploy passa por cima das variáveis mudadas no painel com o que está no arquivo. Confira, ou use `keep_vars`. Segredos não são apagados pelo deploy.
7. **Segredos:** nenhuma chave no código nem na pasta pública. Compare os nomes que o código usa com `npx --no -- wrangler secret list` (só nomes). O que faltar, a pessoa grava no terminal dela com `npx --no -- wrangler secret put <NOME>`: o valor nunca passa pela conversa. **Gravar um segredo já publica uma versão nova na hora**: avise antes e anote de novo o id do item 5.
8. **Banco:** `npx --no -- wrangler d1 migrations list <banco> --remote`

**Primeira publicação:** 5 e 7 dão erro porque o app ainda não existe, e é esperado. Confirme nome e conta. Não há para onde voltar. Segredos se gravam depois do primeiro envio.

## 2. Se há migração

Voltar o código **não** volta o banco. Faça em duas publicações: primeiro só acrescentar (tabela nova, coluna que aceita vazio), com o código velho ainda funcionando; depois tirar o que sobrou. Desenho da mudança: `modelo-de-dados`.

1. Aplique e teste com `--local`.
2. Anote o ponto de volta (só lê): `npx --no -- wrangler d1 time-travel info <banco>`
3. Com o sim: `npx --no -- wrangler d1 migrations apply <banco> --remote`. O banco pode ficar sem responder durante a migração.
4. Rode o `migrations list` de novo: tem de vir vazio. A migração que falha é desfeita, mas as anteriores ficam. **Não publique.** Diga o que entrou, o que faltou e o erro.

## 3. Publicar

Diga em uma linha o que muda para quem usa, o id atual e se há migração. Com o sim, o script do projeto ou `npx --no -- wrangler deploy`.

## 4. Depois, na hora

- o endereço responde e a tarefa principal funciona na tela, com login se houver;
- a versão no ar é a nova: procure algo que só ela tem;
- se é PWA (app instalável), abra no já instalado: pode mostrar a versão guardada até fechar e abrir de novo;
- olhe os erros por alguns minutos (`logs-cloudflare`);
- anote versão e data.

## 5. Quebrou: voltar

Com o sim:

```sh
npx --no -- wrangler rollback <id da versão boa> --message "<motivo>"
```

- Volta código, arquivos e configuração daquela versão, **inclusive os segredos de então**. Se uma chave foi trocada depois, a antiga volta junto, e o `secret put` é recusado enquanto a versão mais nova não for a que está no ar. Nesse caso não use `rollback`: recupere o código bom do histórico numa cópia do projeto, rode o build e publique pelo passo 3.
- Dados em D1, KV e R2 não voltam. Confira se o código antigo funciona com o banco de agora.
- É recusado se um recurso ligado à versão antiga foi apagado, ou se as classes de Durable Object mudaram entre as duas.
- Só as 100 versões mais recentes; versão apagada não volta.
- Depois, repita o passo 4.

**Estragou o banco?** Time Travel devolve o D1 a um minuto dos últimos 7 dias (30 no plano pago):

```sh
npx --no -- wrangler d1 time-travel restore <banco> --bookmark=<marcador>
```

Sem marcador, use `--timestamp=2026-12-19T14:30:00-03:00` (data, hora e fuso). **Escreve por cima de tudo**: o que foi gravado depois daquele ponto se perde, e consultas em andamento são canceladas. É a última saída. Diga o horário e o que se perde, e peça o sim só para isso. Guarde o marcador que o comando devolve: ele desfaz a restauração.
