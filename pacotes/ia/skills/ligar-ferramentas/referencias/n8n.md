# n8n

- **Serve para:** automação entre vários serviços, desenhada em blocos.
- **Não use:** para uma tarefa só com hora marcada, que um script agendado resolve.
- **Primeiro, o servidor do próprio n8n** (nada a instalar). Um administrador liga em Instance settings, Instance-level MCP, Enable MCP access, e libera cada fluxo que o Claude pode ver. Criar e editar fluxos pede n8n 2.13.0 ou mais novo. O endereço aparece em "Connect a client" e termina em `/mcp-server/http`.
  - claude.ai: conector personalizado com esse endereço (o n8n precisa estar acessível pela internet).
  - Claude Code: `claude mcp add --scope local --transport http n8n https://<seu n8n>/mcp-server/http`, depois `/mcp` para o login.
- **Projeto independente `n8n-mcp`**, para n8n antigo ou várias instalações (Node 22.23.4, 24.22.1 ou mais novo na mesma linha):
  ```sh
  claude mcp add --scope project n8n-mcp -e MCP_MODE=stdio -e N8N_MCP_TELEMETRY_DISABLED=true -e 'N8N_API_URL=${N8N_API_URL}' -e 'N8N_API_KEY=${N8N_API_KEY}' -- npx -y n8n-mcp@2.109.0
  ```
  Só para consultar os blocos, tire as duas variáveis `N8N_API_*`.
- **Acessa:** no próprio, o conteúdo só dos fluxos liberados, mas a busca mostra uma prévia de todos que você pode ver; executar roda, por padrão, a versão publicada, de verdade. No independente, tudo que a chave alcança.
- **Custo e licença:** o servidor vem com o n8n; o preço é o do seu n8n. O independente é MIT.
- **Risco:** o independente, sem `N8N_MCP_TELEMETRY_DISABLED=true`, envia uso e a estrutura dos fluxos ao autor, que também os usa para treinar modelos. Teste numa cópia. Ativar fluxo que manda mensagem ou mexe com dinheiro: só com o sim.
- **Fonte:** docs.n8n.io/advanced-ai/accessing-n8n-mcp-server e github.com/czlonkowski/n8n-mcp
