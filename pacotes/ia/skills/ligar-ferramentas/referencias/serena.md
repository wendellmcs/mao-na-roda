# Serena

- **Serve para:** em projeto grande, achar onde uma função é usada e renomear pelo significado, como num editor.
- **Não use:** em app pequeno ou médio. Antes, veja os plugins oficiais de "code intelligence" do Claude Code, mais leves, para linguagens com tipos.
- **claude.ai:** não se aplica (roda no computador).
- **Claude Code** (precisa do `uv`). Não instale por loja de plugins: os autores dizem que os comandos de lá estão velhos.
  ```sh
  uv tool install -p 3.13 serena-agent==2.1.0
  serena init
  claude mcp add serena -- serena start-mcp-server --context claude-code --project "$(pwd)"
  ```
  Rode a última dentro do projeto. Há o atalho `serena setup claude-code`, que configura por você. Algumas linguagens pedem um programa a mais.
- **Acessa:** lê e edita arquivos do projeto.
- **Custo e licença:** gratuito. O aplicativo é GPL-3.0-or-later (uma parte é MIT); usar não atrapalha, copiar o código dele para o seu app, sim.
- **Desfazer:** `claude mcp remove serena` e `uv tool uninstall serena-agent`.
- **Risco:** versões abaixo da 2.0.0 têm falha grave ao abrir projeto malicioso: atualize antes. Comece com tudo salvo no git e confira o `git diff`. Faça a mesma tarefa com e sem ela e fique só se ajudar.
- **Fonte:** github.com/oraios/serena e oraios.github.io/serena/02-usage/030_clients.html
