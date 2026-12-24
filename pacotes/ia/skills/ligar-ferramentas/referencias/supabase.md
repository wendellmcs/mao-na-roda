# Supabase

- **Serve para:** ver tabelas, rodar consultas, criar migração e ler logs de um projeto no Supabase. Servidor oficial.
- **Não use:** se o app guarda tudo no aparelho ou usa outro banco: não troque de banco pela ferramenta.
- **claude.ai:** conector "Supabase" no diretório. Para travar em um projeto e só leitura, use conector personalizado com o endereço abaixo.
- **Claude Code:**
  ```sh
  claude mcp add --scope project --transport http supabase 'https://mcp.supabase.com/mcp?project_ref=<id do projeto>&read_only=true'
  ```
  Depois `/mcp`, supabase. `project_ref` prende a um projeto; `read_only=true` faz as consultas rodarem como usuário só de leitura. Para criar tabela, tire o `read_only` apenas num projeto de desenvolvimento.
- **Acessa:** sem `project_ref`, todos os projetos da conta.
- **Custo:** o do seu plano Supabase. **Licença:** Apache-2.0.
- **Risco:** evite produção; se precisar, um projeto só e só leitura. O que usuários escreveram nas tabelas pode trazer ordens escondidas. Mantenha a confirmação de cada ação.
- **Fonte:** supabase.com/docs/guides/getting-started/mcp
