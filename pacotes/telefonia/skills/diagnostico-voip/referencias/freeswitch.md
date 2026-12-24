# FreeSWITCH

## Onde olhar no CDR e nas variáveis

| Campo | Diz |
|---|---|
| `hangup_cause` | a causa daquela perna |
| `last_bridge_hangup_cause` | a causa da perna B, copiada na A |
| `sip_term_status`, `proto_specific_hangup_cause` | o código SIP que chegou (`480`, `sip:480`) |
| `originate_disposition` | o resultado da tentativa de discar |

## Código recebido e causa que aparece

| Código | `hangup_cause` |
|---|---|
| 401, 402, 403, 407, 603, 608 | CALL_REJECTED |
| 404 | UNALLOCATED_NUMBER |
| 405 | SERVICE_UNAVAILABLE |
| 408, 504 | RECOVERY_ON_TIMER_EXPIRE |
| 400, 481, 500, 503 | NORMAL_TEMPORARY_FAILURE |
| 410 | NUMBER_CHANGED |
| 480 | NO_USER_RESPONSE |
| 484 | INVALID_NUMBER_FORMAT |
| 485, 604 | NO_ROUTE_DESTINATION |
| 486, 600 | USER_BUSY |
| 487 | ORIGINATOR_CANCEL |
| 488, 606 | INCOMPATIBLE_DESTINATION |
| 502 | NETWORK_OUT_OF_ORDER |
| 482, 483 | EXCHANGE_ROUTING_ERROR (quase sempre rota em círculo) |
| 406, 415, 501 | SERVICE_NOT_IMPLEMENTED |
| 607 | UNWANTED |
| outro código fora desta tabela | confira no manual; o padrão é NORMAL_UNSPECIFIED |

Vários códigos viram a mesma causa: decida pelo código.

**CALL_REJECTED sem nenhum código recebido:** a recusa pode ter sido local (ACL, plano de discagem, `respond`, `hangup`). Procure no log a regra.

## Causas da própria central (não vêm da operadora)

`USER_NOT_REGISTERED` (ramal sem registro), `GATEWAY_DOWN` (tronco existe e não está utilizável), `INVALID_GATEWAY` e `INVALID_PROFILE` (nome errado ou perfil parado), `INVALID_URL` (texto de discagem mal escrito), `PROGRESS_TIMEOUT` (chamou e não avançou), `ALLOTTED_TIMEOUT` (tempo da tentativa acabou antes de atenderem), `MEDIA_TIMEOUT` (áudio não chegou no tempo).

## Plano de discagem e tronco

- A linha `Processing ... in context ...` mostra número e contexto usados. `public` onde se esperava `default`: a origem não se autenticou.
- `console loglevel debug` mostra `Regex (PASS)` e `Regex (FAIL)` de cada condição. Volte ao nível anterior depois.
- `sofia status gateway <nome>`: leia `State` e `Status` juntos. `REGED` com `UP` é bom; `NOREG` é normal em tronco por IP; `FAIL_WAIT`, `FAILED` e `EXPIRED` são registro com problema.

Fonte: developer.signalwire.com/freeswitch/troubleshooting/call-setup, lida em 24/12/2026 (`MEDIA_TIMEOUT` não consta lá).
