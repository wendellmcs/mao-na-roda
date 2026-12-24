---
name: diagnostico-voip
description: "Achar por que a ligação VoIP falhou, a partir de log, CDR ou SIP (FreeSWITCH, Asterisk ou outra central). Use SEMPRE que houver código como 403, 488 ou CALL_REJECTED, hangup cause, trace, ou ligação recusada, muda, só com um lado ouvindo ou que cai no mesmo tempo. Triagem e resposta ao cliente: chamado-n1. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Diagnóstico de VoIP

Do registro para a causa, e para o lado que causou.

## 1. Tire o dado do cliente

Na resposta, telefone vira `…1234`, nome vira `[cliente]`, IP público vira `[IP do tronco]`, inclusive dentro do `Call-ID`. Senha, `Authorization` e `Proxy-Authorization` nunca se repetem: se vieram, avise que a credencial deve ser trocada. Não busque trecho de log na internet. A operadora precisa do `Call-ID` inteiro: a pessoa copia do log dela e manda direto.

## 2. Linha do tempo de UMA chamada

Separe por `Call-ID` (ou UUID do canal no FreeSWITCH, `[C-…]` no Asterisk).

1. Ache as **duas pernas**: A (quem ligou até a central) e B (central até o destino). Cada uma tem causa e código próprios.
2. Ache **quem encerrou primeiro**, pela hora: o primeiro código de erro, `CANCEL` ou `BYE`. O `401`/`407` seguido de novo `INVITE` com credencial é o pedido normal de senha e não conta. Mensagem **recebida** aponta quem mandou. **Enviada** sem nada recebido antes: a decisão foi da central (tempo, sem áudio, regra, permissão), e a causa está no log dela.
3. Anote o tempo do `INVITE` até o fim.

O erro comum é diagnosticar pela última linha, que costuma ser consequência, ou pela perna A, que muitas vezes só copia a B.

## 3. O código recebido

Vale o código que **chegou da rede**, não o nome que a central deu nem o que o aparelho mostrou (a central pode traduzir na volta). Cabeçalho `Reason` e o texto ao lado do código costumam dizer o motivo real.

| Código | Olhe primeiro |
|---|---|
| 401, 407 repetidos | usuário, senha ou domínio |
| 403 | IP não liberado, número de origem não autorizado, destino bloqueado, saldo ou limite |
| 404 | número, formato (`0`, DDD, `+55`) e rota |
| 408, 504 | ninguém respondeu: rede, firewall, IP ou porta errados |
| 480 | ramal sem registro ou indisponível |
| 486, 600 | ocupado, ou limite de chamadas simultâneas |
| 487 | cancelada antes de atender: quem ligou desistiu, ou acabou o tempo de toque da central (veja quem mandou o `CANCEL` e quanto tocou) |
| 488, 606 | codec ou SRTP sem acordo: compare o SDP dos dois lados |
| 500, 502, 503 | falha do outro lado; repita e compare, confira limite de canais |
| 603, 608 | recusa do destino ou de filtro antispam |

`NORMAL_CLEARING` (causa 16) é encerramento normal e não prova que deu certo: veja a duração e quem mandou o `BYE`.

**FreeSWITCH** e a tradução dele para `hangup_cause`, campos do CDR e causas internas: leia `referencias/freeswitch.md`.

## 4. Sintomas sem código

- **Mudo de um lado ou dos dois:** compare `c=` e `m=audio` do SDP com o IP real de quem mandou. IP interno (`10.`, `172.16` a `172.31`, `192.168.`) indo para a internet aponta NAT. Confira se o áudio (RTP) chega nas duas direções e se o firewall abre a faixa de portas.
- **Cai perto de 32 segundos:** `200 OK` sem `ACK` (o SIP desiste depois desse tempo). Procure o `200 OK` repetido e o endereço do `Contact`.
- **Cai sempre no mesmo tempo longo:** renovação de sessão (`Session-Expires`) ou limite da operadora.
- **Picotado:** não está no log de sinalização. Veja perda e variação de atraso nas estatísticas de RTP.
- **Liga e nada acontece:** nenhum `INVITE` chegou (aparelho, DNS, firewall, SIP ALG no roteador) ou chegou de origem não reconhecida.

## 5. Como pegar o que falta

Só leitura:

- FreeSWITCH: `sofia status profile <perfil> reg`, `sofia status gateway <nome>`.
- Asterisk (PJSIP): `pjsip show endpoint <nome>`, `pjsip show aor <nome>` (mostra o contato registrado).

Rastreio (`sngrep`, `siptrace`, `pjsip set logger`) vê ou grava chamadas e credenciais de quem passar: **só com o sim**, por uma chamada de teste, desligando em seguida. FreeSWITCH: `sofia profile <perfil> siptrace on` (e `off`); evite o `global`. Asterisk: `pjsip set logger host <IP do teste>` (e `pjsip set logger off`); evite o `on`, que pega todos. Central fechada ou na nuvem: peça ao suporte o trace da chamada, com data, hora, origem e destino.

Reiniciar perfil, tronco ou serviço, `reload` e qualquer mudança em produção derrubam ou podem derrubar chamadas: só com o sim, com hora combinada.

## 6. Entregue

```
O que houve: [uma frase, sem sigla]
Lado que causou: [nosso | operadora | cliente | não dá para dizer]
Prova: [hora + linha do log, sem dado do cliente]
Causa: [confirmada] ou [suspeita]
Teste que confirma: [um, com o resultado esperado]
Conserto: [passo e quem faz]
Pedir à operadora: [data e hora com fuso, origem …1234, destino …5678, código, Call-ID]
```

Sem o código recebido ou com uma perna só, a causa é **suspeita**: diga qual trecho falta e como pegar. Com várias explicações, dê a ordem de teste. Suspeita de fraude (chamadas que ninguém fez): pare o diagnóstico e acione quem pode bloquear.
