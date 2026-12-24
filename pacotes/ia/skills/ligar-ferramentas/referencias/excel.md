# Excel

- **Serve para:** criar e editar `.xlsx`.
- **Primeiro, sem instalar:** o claude.ai cria e edita arquivos Excel em todos os planos, inclusive o gratuito. Ligue em Settings, Capabilities (execução de código e criação de arquivos). Anexe a planilha e peça.
- **Use o servidor abaixo só se:** o trabalho é frequente, em arquivos de uma pasta do computador, ou pede tabela dinâmica que o Excel atualize.
- **Claude Code** (precisa do `uv`):
  ```sh
  claude mcp add --scope local excel -- uvx excel-mcp-server@2.5.8 stdio --allow-dir '<pasta das planilhas>'
  ```
  `--allow-dir` prende a uma pasta: passe a menor que serve. Para só consultar, acrescente `--read-only`.
- **Acessa:** os arquivos da pasta liberada. Não precisa do Excel instalado.
- **Custo e licença:** gratuito, MIT. Projeto de terceiros, não é da Microsoft.
- **Risco:** faça cópia antes de editar. Não use `--allow-vba-write`: macro é programa que roda no computador de quem abre o arquivo.
- **Não use:** para uma planilha de vez em quando.
- **Fonte:** github.com/haris-musa/excel-mcp-server e support.claude.com/en/articles/12111783
