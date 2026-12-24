# Por hospedagem

Conferido nas documentações em 24/12/2026. Limite de plano muda: confirme no painel antes de afirmar.

## Cloudflare (Workers e D1), plano grátis

- 100 mil pedidos por dia no Worker. Zera à meia-noite UTC (21h de Brasília). Estourou: erro **1027**. Arquivo estático não conta. Conforme a configuração da rota, o site pode seguir sem o Worker em vez de mostrar o erro.
- **1101**: o código lançou um erro. **1102**: passou do limite de processamento ou memória (grátis: 10 ms de CPU por pedido).
- D1: 5 milhões de linhas lidas e 100 mil gravadas por dia. Estourou, as consultas falham até zerar. Consulta sem índice gasta leitura muito depressa.
- Log: skill `logs-cloudflare`. Voltar versão: skill `publicar-worker`.

## Vercel, plano grátis (Hobby)

- Estourou um limite de uso: em geral só volta depois de 30 dias, ou mudando de plano.
- Guarda 1 hora de log de execução: copie o erro logo.
- Volta (Instant Rollback) só para a publicação imediatamente anterior. As variáveis de ambiente não voltam.
- Depois de voltar, publicação nova **não vai ao ar sozinha** até desfazer a volta (promover uma versão).

## Render, plano grátis

- O serviço web dorme após 15 minutos sem visita. A visita seguinte leva cerca de 1 minuto.
- Banco Postgres grátis vence em 30 dias. Há mais 14 para passar para um pago; depois, o banco e os dados são apagados.

## Supabase, plano grátis

- Projeto com quase nenhum uso do banco por 7 dias é pausado. Retoma no painel, em "Resume project", por até 1 ano.
- Tabela nova criada por SQL pode dar erro `42501` pela API: falta `GRANT`. Vale para projetos novos desde maio de 2026, e a Supabase anunciou o mesmo para os antigos em outubro de 2026. Não desligue a segurança para "consertar": dê só a permissão que falta e mantenha o RLS (a regra que decide quais linhas cada usuário vê) ligado.
- Não há cópia automática no plano grátis.
