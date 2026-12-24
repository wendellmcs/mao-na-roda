# Repomix

- **Serve para:** juntar um projeto num arquivo para outra IA, que não vê a pasta, ou medir o peso de cada arquivo em tokens.
- **Não use:** para o próprio Claude Code, que já abre os arquivos e gasta menos.
- **Sem terminal:** repomix.com no navegador, só com código público.
- **Com terminal** (Node 22+; o `npx` baixa o programa e por isso pede o sim). Grave fora do projeto:
  ```sh
  npx repomix@1.19.0 --style markdown --include 'src/**,package.json' -o '<pasta temporária>/projeto.md'
  npx repomix@1.19.0 --token-count-tree 1000 -o '<pasta temporária>/projeto.xml'
  ```
  A segunda mostra arquivos com 1.000 tokens ou mais. `--compress` guarda só o esqueleto.
- **Acessa:** os arquivos do projeto; respeita o `.gitignore`.
- **Custo e licença:** gratuito, MIT.
- **Risco:** o arquivo leva o código inteiro, e mandar para outra IA é entregar a ela. Pergunte antes, ainda mais se for código do trabalho. A busca de chaves dele pode falhar: confira a lista de arquivos e procure senha e dado de cliente. Nunca `--no-security-check`, e nunca `--remote-trust-config` em projeto de desconhecido.
- **Fonte:** github.com/yamadashy/repomix
