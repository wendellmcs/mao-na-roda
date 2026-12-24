# Por banco

D1, Supabase e a troca de tabela no SQLite foram conferidos na documentação em 24/12/2026. Os comandos que entram no banco de produção pedem o sim da pessoa.

## SQLite

- Cópia: `sqlite3 -readonly <banco> ".backup '<arquivo>'"`. Sem o `-readonly`, um nome errado de banco grava uma cópia vazia sem dar erro.
- Ligações entre tabelas vêm desligadas: `PRAGMA foreign_keys=ON` em cada conexão.
- `DROP COLUMN` falha se a coluna tem índice, `UNIQUE`, é chave ou é usada em outra parte do esquema. Aí é preciso recriar a tabela, nesta ordem: desligar `foreign_keys` antes da transação, criar a nova, copiar, apagar a velha, renomear a nova, refazer índices, gatilhos e views, `PRAGMA foreign_key_check`, `COMMIT` e religar `foreign_keys`. Renomear a velha primeiro quebra as referências.

## Cloudflare D1

- Cópia: `npx --no -- wrangler d1 export <banco> --remote --output=<arquivo>.sql`. **Enquanto exporta, o banco não responde**, e, rodado sem teclado, o comando não pede confirmação: peça o sim e combine a hora. Não exporta banco com tabela virtual (busca FTS5).
- Mudança em arquivo de migração: `npx --no -- wrangler d1 migrations create <banco> <descricao>`, depois `migrations apply <banco> --local`, e por último `--remote` (mexe em produção; rodado sem teclado, não pede confirmação). Publicação: skill `publicar-worker`.
- As ligações entre tabelas são sempre conferidas e não dá para desligar. `PRAGMA defer_foreign_keys = on` só adia a conferência e **não desliga o `CASCADE`**: recriar uma tabela-mãe pode apagar as filhas. Prefira acrescentar coluna; se recriar, ensaie numa cópia e conte as filhas antes e depois.
- No Worker não há `BEGIN`: para tudo ou nada, `env.DB.batch([...])`. Valores por `.bind()`.

## Postgres

- Cópia: `pg_dump -Fc -f <arquivo> <banco>`. Restaurar: `pg_restore -d <banco vazio> <arquivo>`. Papéis (roles) saem à parte, com `pg_dumpall --globals-only`. Senha vai em `~/.pgpass`, nunca no comando. Teste do esquema: `psql <banco de teste> -v ON_ERROR_STOP=1 -f esquema.sql`.
- Coluna de referência **não** ganha índice sozinha: crie.
- Em tabela grande e em uso, `CREATE INDEX CONCURRENTLY` (fora de transação; se falhar, sobra um índice `INVALID`: apague-o e refaça) e `SET lock_timeout = '5s'` antes de `ALTER TABLE`, para não travar o app esperando.

## Supabase (Postgres)

- Plano grátis **não tem cópia automática**: exporte e guarde fora. Desde a versão 3, a CLI copia o banco **local** se você não disser o contrário. Com o projeto ligado (`supabase link`), confira `supabase --version` e use `supabase db dump -f estrutura.sql --remote` e `supabase db dump --data-only -f dados.sql --remote` (na versão 2, `--linked` no lugar de `--remote`). Confira se o arquivo tem as tabelas e linhas de produção. Precisa do Docker. Papéis saem com `--role-only`, e os arquivos do Storage **não** vêm: baixe separado.
- Toda tabela que a API alcança precisa de `ENABLE ROW LEVEL SECURITY` e de regras (policies). Sem isso, quem tem a chave pública lê e grava. Teste como usuário comum, não no editor SQL, que passa por cima das regras.
- Tabela nova pode precisar de `GRANT` para aparecer na API (erro `42501`): conceda só o necessário, com o RLS ligado.
- A chave secreta (`service_role`) ignora o RLS: nunca no navegador nem no app.

## MySQL e MariaDB

- Cópia: `mysqldump --single-transaction --routines --events <banco> > <arquivo>.sql` (consistente sem travar, em tabelas InnoDB; não mude tabelas enquanto roda).
- `ALTER TABLE` não volta atrás com `ROLLBACK`: uma migração que falha no meio fica pela metade.
- Use `utf8mb4`; o `utf8` antigo não guarda emoji.
