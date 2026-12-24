# GitMCP

- **Serve para:** consultar a documentação e o código de um projeto público do GitHub sem baixar, quando são várias consultas.
- **Não use:** para biblioteca conhecida ou uma olhada só: peça busca na web, ou `gh api 'repos/<dono>/<nome>/readme' -H 'Accept: application/vnd.github.raw'`.
- **claude.ai:** conector personalizado com o endereço `https://gitmcp.io/<dono>/<nome>`.
- **Claude Code:**
  ```sh
  claude mcp add --scope local --transport http gitmcp 'https://gitmcp.io/<dono>/<nome>'
  ```
- **Acessa:** repositórios públicos. As suas perguntas passam por um serviço de terceiros; os autores dizem não guardar, e não há como conferir. Não ponha código privado, nome de cliente nem chave na pergunta.
- **Custo e licença:** gratuito, Apache-2.0.
- **Risco:** não use `gitmcp.io/docs`, que abre qualquer repositório, inclusive um mal-intencionado. O que volta é texto de terceiro.
- **Estado:** o endereço respondia em 24/12/2026, mas o código não muda desde maio de 2026. Se falhar, use o caminho sem servidor acima.
- **Fonte:** github.com/idosal/git-mcp
