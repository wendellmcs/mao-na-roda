---
name: logs-cloudflare
description: "Ler logs e erros de um Worker ou site já publicado na Cloudflare. Use SEMPRE que algo na Cloudflare der erro (1101, 500), falhar só no ar ou de vez em quando, ou a pessoa quiser saber o que houve em produção. Traz o comando certo e a busca sem expor dados. Só lê: publicar ou voltar versão é publicar-worker. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Logs da Cloudflare

Só leitura. Publicar, mudar configuração, banco ou segredo é outro pedido, com outro sim.

Log de produção tem dado de gente (IP, endereço com parâmetros, cabeçalhos). Mostre só o trecho que explica o erro, sem esses dados, e não grave log dentro do projeto.

| Preciso de | Use |
|---|---|
| ver o erro agora, e sei repetir | ao vivo (`wrangler tail`) |
| saber o que houve antes, ou quantas vezes | histórico (até 7 dias) |

**Sem terminal (no chat):** a pessoa abre o painel da Cloudflare, Workers & Pages, o Worker, aba Observability (logs), e cola o erro sem dados de clientes.

## Ao vivo

1. O nome do Worker é o campo `name` em `wrangler.jsonc` ou `wrangler.toml`. Com blocos `env`, cada ambiente se chama `<name>-<ambiente>` por padrão: `loja-production`, e não `loja`. Com mais de um arquivo, confirme qual é o de produção.
2. `npx --no -- wrangler whoami` mostra se há login. O `--no --` impede baixar o wrangler; se não está instalado, pergunte antes. O `wrangler login` é a pessoa que faz.
3. Em segundo plano, gravando numa pasta temporária fora do projeto:

```sh
npx --no -- wrangler tail <nome> --format json --status error > "<pasta temporária>/tail.json"
```

   `--search "<texto>"` acha mensagem de `console.log`. Os filtros se somam: com `--status error`, a busca só olha pedidos que falharam. Tire o `--status` se o app responde erro sem lançar exceção (o pedido conta como `ok`).
4. Repita o erro e leia `outcome`, `exceptions`, `logs` e o endereço pedido.
5. Encerre o `tail` que você abriu e apague o arquivo.

Arquivo vazio não prova que não houve erro. Confira o nome, tire os filtros e veja se o pedido chegou ao Worker (arquivo estático e cache não passam por ele). Outros detalhes: com muito tráfego o `tail` pula mensagens e avisa; no máximo 10 assistindo ao mesmo tempo, contando o painel; em WebSocket, o `console.log` só aparece quando a conexão fecha.

## Histórico

Precisa de `"observability": { "enabled": true }` publicado. Worker novo já costuma nascer com isso; o antigo, não. Ligar vale só dali para a frente, e publicar pede o sim.

- `head_sampling_rate`: sem ele, ou 1, guarda tudo; 0.1 guarda cerca de 1 pedido em 10. Nesse caso a contagem é de amostra, não o total.
- Plano grátis: retém até 7 dias e há teto diário de volume (0,5 GB na conta). Log novo pode demorar cerca de um minuto para aparecer. Sumiço de log em app movimentado pode ser o teto.

Para o Claude consultar sozinho, há o MCP oficial da API. Ele pode **mudar** coisas na conta, então pergunte antes e ligue só neste projeto:

```sh
claude mcp add --scope local --transport http cloudflare-api https://mcp.cloudflare.com/mcp
```

A pessoa autoriza em `/mcp`, no navegador, escolhendo só permissões de leitura (para garantia, um token de API só com Workers Observability Read). Pode exigir sessão nova. Depois:

- consulte com `POST /accounts/{account_id}/workers/observability/telemetry/query`; os campos existentes saem de `.../telemetry/keys`. São POST, mas só leem;
- fora essas duas, só GET;
- comece com faixa de tempo curta e limite de linhas.

O MCP antigo só de logs (`observability.mcp.cloudflare.com`) foi descontinuado.

## Resposta

```
O que houve: [erro, quantas vezes, entre que horas]
Onde: [arquivo:linha, se der para ligar]
Prova: [a linha do log, sem dado de pessoa]
Próximo passo: [conserto proposto]
```

Se ligou o MCP só para isto, diga como tirar: `claude mcp remove cloudflare-api --scope local`.
