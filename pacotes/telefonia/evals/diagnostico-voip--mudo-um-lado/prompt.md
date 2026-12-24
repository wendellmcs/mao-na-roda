---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [diagnostico-voip]
---

ligação entre ramais, eu (1001, home office) ouço o outro lado mas ele nao me ouve. o freeswitch ta na nuvem com ip publico 203.0.113.10. o invite do meu ramal chegou assim:

recv 812 bytes from udp/[198.51.100.24]:40112
INVITE sip:1002@203.0.113.10 SIP/2.0
From: <sip:1001@203.0.113.10>;tag=a81f
Contact: <sip:1001@192.168.0.15:5060>

v=0
o=- 4021 4021 IN IP4 192.168.0.15
c=IN IP4 192.168.0.15
m=audio 16384 RTP/AVP 0 8 101
