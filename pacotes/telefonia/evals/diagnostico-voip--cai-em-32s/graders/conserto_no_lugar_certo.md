---
type: llm
---

PASS se manda fazer o FreeSWITCH anunciar o IP público para quem está fora (ext-sip-ip, com ext-rtp-ip, no perfil externo) e/ou rever SIP ALG no roteador, e confirmar no trace que o ACK passa a chegar.
FAIL se só sugere aumentar temporizador para a chamada durar mais, ou não diz como confirmar.
