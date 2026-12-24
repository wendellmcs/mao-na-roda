---
name: app-fora-do-ar
description: "Site ou app publicado que caiu, está lento ou dando erro, e aviso antes do usuário reclamar. Use SEMPRE que algo no ar parar ou piorar, ou a pessoa quiser vigiar o site, avisar usuários ou rever uma queda. Traz a ordem dos primeiros minutos e o aviso pronto. Invasão: golpe-ou-invasao. Erro na Cloudflare: logs-cloudflare. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# App fora do ar

Primeiro volta a funcionar, depois se entende. Separe sempre o que foi **visto** do que é **suspeita**.

Comece a agir com o que a pessoa disse. Se faltar o essencial, pergunte só: desde quando, e qual mensagem aparece.

## Ver com os próprios olhos

Com terminal:

```sh
curl -sSL -m 20 -o /dev/null -w '%{http_code} em %{time_total}s, em %{url_effective}\n' '<endereço>'
```

Sem terminal, peça um teste: abrir numa janela anônima e também pelo celular no 4G. Se abre no 4G e não no Wi-Fi, o problema está na rede ou no aparelho, e não no app.

Teste a página inicial e uma tela que lê o banco. Resposta 200 não prova que a tela funciona. No `curl`, `000` é sem resposta, e a linha de erro diz se foi demora, endereço (DNS) ou certificado.

## Tamanho

- **Grave** (ninguém usa, ou há dado em risco): agora, sem parar.
- **Parcial** (parte importante falha, ou só para alguns): hoje.
- **Leve** (há outro jeito de fazer): na fila.

Na dúvida, trate como mais grave e baixe depois.

## Suspeitas, nesta ordem

| Suspeita | Sinal | Primeiro movimento |
|---|---|---|
| última mudança | começou depois de publicar ou mexer em configuração | voltar à versão anterior |
| serviço de fora | o erro cita outro serviço, ou vários sites caíram juntos | ver a página de status dele |
| plano ou cobrança | parou num pico, ou o cartão falhou | painel da hospedagem, aba de uso e faturas |
| dormiu por falta de uso | a primeira visita demora muito, ou o banco grátis foi pausado | ver `referencias/hospedagens.md` |
| domínio, certificado ou chave vencida | parou sem ninguém mexer: aviso de segurança, endereço não encontrado, 401 ou 403 | a pessoa renova |
| banco | só falha o que lê ou grava | ler o erro do banco antes de mexer nele |
| versão guardada no aparelho | funciona em janela anônima e não no app instalado | atualizar o service worker (o programa que guarda o app para usar sem internet) |

Limites grátis, comandos de log e de volta por hospedagem (Cloudflare, Vercel, Render, Supabase): `referencias/hospedagens.md`. Em outra, procure na documentação dela em vez de supor.

Domínio `.br` vencido é congelado, e depois liberado para outra pessoa registrar. Se o endereço sumiu, confira a data no Registro.br já. Certificado grátis também vence quando a renovação automática falha, e o Let's Encrypt não avisa mais por e-mail (desde 2025).

**Peça o sim antes** de voltar versão, mexer em banco, trocar chave, mudar de plano ou reiniciar algo que apague dado. Se a última mudança alterou o banco, voltar só o código pode piorar: diga isso.

Uma tentativa por vez, com a hora anotada. Copie o erro e o log antes de consertar.

**Chame um profissional** quando houver sinal de invasão, dado de cliente sumido ou exposto, ou dinheiro sendo perdido e ninguém souber a causa. Vazamento de dado pessoal tem prazo legal para avisar (veja `privacidade-lgpd`).

## Aviso aos usuários

Escreva pronto; quem envia é a pessoa. Curto, sem termo técnico, sem culpar ninguém.

```
14h20. O agendamento da barbearia está fora do ar desde as 13h50.
Os horários já marcados continuam valendo. Para marcar agora, chame no WhatsApp.
Próxima notícia até as 15h.
```

Na volta: quando voltou, se algo se perdeu e se o cliente precisa fazer algo. Sem certeza sobre perda, diga que está conferindo.

**Resolvido** é quando o mesmo teste que falhava passa, na rede e na tela, e continua passando 15 minutos depois.

## Revisão, no dia seguinte

Meia página, sem culpado:

```
O que houve: [frase], de [hora] a [hora], afetou [quem]
Começou [hora] | Percebido [hora], por [usuário ou alerta] | Voltou [hora]
Por quê: [causa] <- [por quê] <- [por quê]
O que ajudou: [para manter]
Para não repetir: [1 a 3 ações, com responsável e data]
Que alerta teria avisado antes: [um]
```

"Ter mais cuidado" não é ação.

## Ser avisado antes do usuário

1. Vigie a página inicial e uma rota que consulta o banco e responde erro quando ele falha. Se não existe, proponha criar: só leitura, sem mostrar dado nem versão.
2. Use um serviço externo de monitoramento (há planos grátis; confira termos e intervalo no site, porque mudam). O próprio computador não serve: ele dorme. Quem cria a conta é a pessoa.
3. Avise só após 2 falhas seguidas.
4. Ligue também o aviso de vencimento do certificado e do domínio, se o serviço tiver.
5. **Teste o alerta:** crie um segundo monitor para um endereço que não existe, veja o aviso chegar e apague só esse. Alerta nunca testado não conta.
