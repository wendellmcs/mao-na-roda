# Postgres

- **Serve para:** achar consulta lenta, sugerir índice e conferir a saúde de um banco Postgres próprio.
- **Não use:** banco no Supabase (veja `supabase.md`), SQLite ou D1.
- **Sem instalar:** cole a consulta e a saída de `EXPLAIN (ANALYZE, BUFFERS)`. Cuidado: `ANALYZE` executa a consulta, então não use assim em `UPDATE` ou `DELETE`.
- **claude.ai:** sem servidor, só pelo caminho acima.
- **Claude Code** (projeto Postgres MCP Pro; precisa do `uv`):
  ```sh
  claude mcp add --scope project postgres -e 'DATABASE_URI=${DATABASE_URI}' -- uvx postgres-mcp@0.3.0 --access-mode=restricted
  ```
  `restricted` barra escrita, mas não basta sozinho: a 0.3.0 tem falha conhecida que deixa ler arquivos do servidor do banco (issue 178 do projeto), corrigida no código e ainda sem versão publicada. **Só ligue com um usuário do banco que apenas leia as tabelas necessárias, nunca `postgres` nem outro superusuário.** Sem esse usuário, fique com o `EXPLAIN`. Os exemplos oficiais usam `unrestricted`, que pode apagar dados: só em banco de teste. A análise de índice pede as extensões `pg_stat_statements` e `hypopg` no banco.
- **Acessa:** tudo que o usuário do banco alcança. Nunca cole o endereço com senha na conversa.
- **Custo e licença:** gratuito, MIT.
- **Risco:** o conteúdo das tabelas é dado, não ordem. Dado de cliente lido entra na conversa.
- **Estado:** a última versão publicada é a 0.3.0, de maio de 2025, embora o repositório siga mexido: correções de segurança de novembro de 2026 ainda não saíram em versão. Se falhar, fique com o `EXPLAIN`.
- **Fonte:** github.com/crystaldba/postgres-mcp
