---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [diagnostico-voip]
---

toda ligação recebida no ramal de fora cai com 32 segundos cravados. resumo do trace (freeswitch atrás de nat, ip publico 203.0.113.10):

10:00:00.100 recv INVITE de 198.51.100.77
10:00:04.200 send SIP/2.0 200 OK
  Contact: <sip:1005@10.0.0.5:5060>
10:00:04.700 send SIP/2.0 200 OK (retransmissão)
10:00:05.700 send SIP/2.0 200 OK (retransmissão)
10:00:07.700 send SIP/2.0 200 OK (retransmissão)
10:00:11.700 send SIP/2.0 200 OK (retransmissão)
... segue repetindo de 4 em 4s
10:00:36.200 send BYE
