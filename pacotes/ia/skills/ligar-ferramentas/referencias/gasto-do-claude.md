# Gasto do Claude

- **Serve para:** saber o que consumiu o limite.
- **claude.ai:** Settings, Usage.
- **Claude Code, primeiro e sem instalar:** `/usage`. Em plano de assinatura mostra as barras do limite e quanto veio de cada skill, subagente, plugin e servidor MCP (teclas `d` e `w`: 24 horas e 7 dias), com sugestões.
- **Use o ccusage só se:** precisar de total por dia, mês ou projeto em período maior. Precisa do Node, e o `npx` baixa o programa (pede o sim).
  ```sh
  DO_NOT_TRACK=1 npx ccusage@20.1.4 claude daily
  DO_NOT_TRACK=1 npx ccusage@20.1.4 claude daily --instances --since 2026-12-01
  DO_NOT_TRACK=1 npx ccusage@20.1.4 blocks
  ```
  Por dia; por projeto desde uma data; por janela de 5 horas. `--json` para montar conta.
- **Acessa:** as conversas gravadas neste computador. Outro aparelho e o claude.ai não entram (vale também para o `/usage`).
- **Custo e licença:** gratuito, MIT. Projeto de terceiros.
- **Risco:** sem `DO_NOT_TRACK=1` ele manda um aviso de uso por dia aos autores (versão, sistema, nome do comando e um número aleatório; segundo eles, nada das conversas). O valor em dólar é o preço da API, não a sua fatura na assinatura.
- **Não use:** para entender por que o Claude errou e repetiu tentativas: isso é a skill `revisar-agentes`.
- **Fonte:** code.claude.com/docs/en/costs e github.com/ccusage/ccusage
