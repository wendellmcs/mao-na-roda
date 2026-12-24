---
name: modelo-de-dados
description: "Desenhar tabelas e mudar banco em uso sem perder dados (SQLite, Postgres, Supabase, D1, MySQL). Use SEMPRE que a pessoa for criar, alterar, separar, renomear ou apagar tabela ou coluna, pedir um comando SQL que muda o banco, ou não souber como guardar algo. Traz a cópia antes, a ordem segura e o comando testado. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Modelo de dados

Entregue um SQL testado e uma explicação que a pessoa entende. Nada roda no banco de verdade sem o sim dela.

## Entender

O app precisa de banco? Dado de uma pessoa, num aparelho só, cabe no navegador (IndexedDB) ou numa planilha.

Proponha já um primeiro desenho com as suposições escritas. Pergunte no máximo 2 coisas, em português comum, das que mudam o desenho: **que telas ou relatórios vão ler isso**, e o que acontece quando algo é apagado.

## Desenhar

- Uma tabela por coisa. Teste: "cada linha é um ___".
- Cada fato num lugar só. `telefone1`, `telefone2` ou lista dentro de uma célula pede outra tabela.
- Um para muitos: a referência fica no lado dos muitos (`pedidos.cliente_id`). Muitos para muitos: tabela no meio, com chave única para o par.
- O que precisa ficar como era na hora (preço pago, endereço da entrega) é copiado de propósito.
- Só crie o que alguma tela usa. Índice vem das telas.
- Vários clientes (lojas, clínicas) no mesmo banco: coluna do cliente em toda tabela e filtro em toda consulta.

Armadilhas brasileiras:

- CPF, CNPJ, CEP e telefone são **texto**: têm zero à esquerda, e o CNPJ novo tem letras (emissão desde julho de 2026). Guarde sem pontuação.
- Dinheiro: inteiro em centavos, ou `numeric(12,2)` no Postgres e `DECIMAL` no MySQL. Nunca número quebrado (`float`, `REAL`).
- Data e hora em UTC (`timestamptz` no Postgres) e mostrada no fuso do lugar. Data sem hora (nascimento, vencimento) é `date`, sem fuso.
- Dado sensível (saúde, biometria, de criança): guarde só o necessário (veja `privacidade-lgpd`).

Exemplo, em SQLite ou D1:

```sql
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL) STRICT;
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
  situacao TEXT NOT NULL DEFAULT 'aberto' CHECK (situacao IN ('aberto','pago','cancelado')),
  total_centavos INTEGER NOT NULL CHECK (total_centavos >= 0),
  criado_em TEXT NOT NULL CHECK (criado_em GLOB '????-??-??T??:??:??*Z')
) STRICT;
CREATE INDEX pedidos_cliente ON pedidos(cliente_id);
```

No SQLite não há tipo de data nem de sim/não: use texto ISO e `INTEGER` com `CHECK (x IN (0,1))`. `ON DELETE CASCADE` apaga os filhos junto: só se a pessoa disse que quer isso.

Particularidades de Postgres, Supabase, D1 e MySQL: `referencias/bancos.md`. Leia a do banco em uso.

## Testar

Com SQLite ou D1 e terminal:

```sh
sqlite3 :memory: '.read esquema.sql' '.lint fkey-indexes'
```

O que o `.lint` imprimir são índices que faltam. Em Postgres ou MySQL, rode num banco de teste, nunca no real. Depois insira dados de exemplo, tente gravar um errado de cada tipo (tem de ser recusado; no SQLite ligue `PRAGMA foreign_keys=ON`) e rode a consulta de cada tela.

Sem terminal, diga que o SQL não foi testado e dê os comandos de teste para a pessoa colar no editor SQL de um projeto vazio.

Mostre uma lista por tabela: o que guarda e como se liga.

## Mudar um banco em uso

1. **Cópia antes**, fora do repositório (tem dado de gente). Restaure num banco vazio e compare a contagem das tabelas. Cópia nunca restaurada não conta. Comando por banco na referência; ler o banco de produção pede o sim.
2. **Acrescentar primeiro:** coluna ou tabela nova, sem tirar a velha.
3. Publicar código que grava nas duas e **ainda lê da velha**.
4. Copiar os dados antigos, em lotes se forem muitos, e conferir contagem e amostras.
5. Publicar código que lê da nova.
6. Depois de dias sem problema, parar de gravar na velha. Se ela é `NOT NULL` sem valor padrão, todo cadastro novo passa a falhar: tire a obrigação antes.
7. Só então apagar a velha, com um sim só para isso.

Renomear direto quebra o código que ainda está no ar. Escreva como voltar atrás antes de começar. Em app pequeno, com pouco uso, uma parada avisada de poucos minutos pode ser mais segura que os sete passos: diga a opção.

Valor vindo de fora entra sempre como parâmetro da consulta (`?` ou `$1`), nunca colado no texto do SQL.

**Chame um profissional** se o banco tem dado de saúde ou de pagamento de terceiros, se uma mudança falhou no meio em produção, ou se sumiu dado e não há cópia: pare de gravar nele antes de tentar qualquer coisa.
