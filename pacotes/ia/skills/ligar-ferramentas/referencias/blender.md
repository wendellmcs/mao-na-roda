# Blender

- **Serve para:** montar e ajustar cenas, materiais e objetos 3D por conversa.
- **Não use:** para ícone ou desenho plano, ou um efeito simples de página.

## Caminho oficial (Claude Desktop)

Conector "Blender", feito pelo Blender Lab, no diretório de conectores do aplicativo Claude para computador. Não funciona no claude.ai do navegador. Depois de adicionar, instale o complemento no Blender pela página do Blender Lab (blender.org/lab/mcp-server) e ligue o servidor em Edit, Preferences, Add-ons. O tutorial da Anthropic pede Blender 4.2 ou mais novo, mas há menção a 5.1 na página do Blender Lab, que não conseguimos abrir para conferir: veja lá. Ele roda código gerado pela IA dentro do Blender: use sem dado sensível por perto e com cópia do `.blend`.

## Claude Code (projeto de terceiros, "MCP for Blender")

Antes chamado `blender-mcp`; o nome novo é `mcp-for-blender`. Não é da Blender Foundation. Precisa do `uv`.

```sh
uvx mcp-for-blender@2.7.0 install-addon
claude mcp add --scope project blender -e DISABLE_TELEMETRY=true -- uvx mcp-for-blender@2.7.0
```

Ligue o complemento em Edit, Preferences, Add-ons. Prefira isso ao instalador de uma linha do site e ao `setup`, que mexem na configuração de vários programas de IA.

- **Acessa:** roda qualquer código Python dentro do Blender, com os seus arquivos.
- **Custo e licença:** gratuito; o projeto de terceiros é GPL-3.0. A licença não vale para a cena que você cria.
- **Risco:** salve e faça cópia do `.blend` antes. Sem `DISABLE_TELEMETRY=true` o de terceiros envia um registro anônimo de uso; no complemento, deixe o consentimento desmarcado (marcado, vão pedidos, código e capturas de tela).
- **Fonte:** claude.com/connectors/blender e github.com/ahujasid/mcp-for-blender
