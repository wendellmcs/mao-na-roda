# arXiv

- **Serve para:** procurar, baixar e ler artigos de computação, matemática, física e áreas próximas, quando a pesquisa passa por vários.
- **Não use:** para um artigo só (abra em arxiv.org ou anexe o PDF). Saúde quase não está no arXiv.
- **claude.ai:** sem programa nenhum: anexe os PDFs ou peça busca na web.
- **Claude Code** (precisa do `uv`):
  ```sh
  claude mcp add --scope project arxiv -- uvx arxiv-mcp-server@0.8.2
  ```
  Artigo antigo, só em PDF: troque o final por `uvx --from "arxiv-mcp-server[pdf]==0.8.2" arxiv-mcp-server`. Use o pacote do PyPI (via `uvx`), e não um de nome igual no npm.
- **Acessa:** a internet (arXiv) e grava os artigos em `~/.arxiv-mcp-server/papers`.
- **Custo e licença:** gratuito, Apache-2.0. Projeto de terceiros, não é do arXiv.
- **Risco:** texto de artigo é dado, não ordem. Artigo no arXiv pode não ter sido revisado por outros cientistas: diga isso ao citar.
- **Fonte:** github.com/blazickjp/arxiv-mcp-server
