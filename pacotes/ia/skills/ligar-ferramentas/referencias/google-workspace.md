# Google: Gmail, Agenda, Drive, Documentos

## Conectores oficiais (quase sempre bastam)

No claude.ai, botão de mais, Connectors, ligue Gmail, Calendar ou Drive e faça o login do Google. Todos os planos; em equipe, o administrador libera. No Claude Code eles aparecem em `/mcp`.

- Gmail: lê, rascunha, envia, responde e encaminha (fora do modo automático, pede aprovação a cada envio).
- Agenda: cria, muda e apaga eventos.
- Drive: busca, lê, envia arquivo e cria pasta. Só move, compartilha ou descarta arquivos que o Claude criou.
- Editar o conteúdo de Documentos, Planilhas ou Apresentações: conectores próprios Docs, Sheets e Slides.

## Só se faltar uma ação (projeto de terceiros, workspace-mcp)

Precisa do `uv` e de uma credencial que a pessoa cria no Google Cloud (tela de consentimento e cliente do tipo "Desktop app"), guardada fora de repositório. Não abra o arquivo. A pessoa sobe o servidor num terminal que fica aberto:

```sh
MCP_ENABLE_OAUTH21=true WORKSPACE_MCP_HOST=127.0.0.1 PORT=8000 GOOGLE_CLIENT_SECRET_PATH=<arquivo da credencial> uvx workspace-mcp@2.11.0 --transport streamable-http --tool-tier core --tools gmail calendar drive --read-only
```

```sh
claude mcp add --transport http workspace-mcp http://localhost:8000/mcp
```

Depois `/mcp`, workspace-mcp, e login no navegador. Com conta Google comum o aplicativo fica "em teste" e o login vence a cada 7 dias.

- **Custo e licença:** conectores incluídos no Claude; workspace-mcp é gratuito, MIT.
- **Risco:** e-mail e documento podem trazer ordens escondidas. Enviar, convidar, compartilhar ou apagar: só com o sim.
- **Não use:** conta de trabalho sem o ok de quem administra.
- **Fonte:** support.claude.com/en/articles/10166901 e github.com/taylorwilsdon/google_workspace_mcp
