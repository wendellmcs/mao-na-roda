---
name: chamado-n1
description: "Chamado de telefonia, de operadora ou central. Use SEMPRE que houver reclamação de ramal mudo, linha ou tronco fora, ligação que cai, não completa ou sai picotada, número marcado como spam, URA ou fila errada, para triar, priorizar, escalar ao N2 ou responder ao cliente. Ler log, CDR ou SIP: diagnostico-voip. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Chamado N1 de telefonia

Transforma um relato solto em chamado que o N2 não precisa devolver. Entregue só o que foi pedido: triagem, escalonamento, resposta ou artigo. Sem dizer qual, faça a triagem.

## Dado pessoal fora (LGPD)

- Nome, CPF, CNPJ, e-mail e endereço viram `[cliente]`, `[contato]`.
- Telefone com os 4 últimos: `…1234`. O número completo fica no sistema de chamados.
- Senha e credencial de ramal nunca entram, nem mascaradas. Se vieram no relato, avise para trocar.
- Gravação e captura de rede: cite o nome do arquivo, não o conteúdo.

## Não invente

O que o relato não diz é **"não informado"**, com a pergunta a fazer. Causa sem teste é **suspeita**. Prazo de contrato (SLA) que você não recebeu não se cria.

## 1. Triagem

```
Resumo: [sintoma] em [onde], desde [quando]
Prioridade: P? - [motivo]
Suspeita: [causa provável, ou "sem suspeita ainda"]
Perguntar ao cliente: [até 3, as que mais eliminam causas]
Próximo passo: [teste, resposta ou escalonamento]
```

| Sintoma | Pergunte e teste | Suspeitas comuns |
|---|---|---|
| Ramal fora | um ou todos? mudou rede, senha, aparelho, energia? internet funciona? | credencial, rede local, registro |
| Não completa | entra, sai ou os dois? todos os destinos? fixo e celular? que mensagem? | permissão, saldo, rota, tronco |
| Mudo de um lado | quem não ouve quem? interna também? em outra rede resolve? | NAT ou firewall no áudio (RTP), mudo no aparelho |
| Cai sozinha | sempre no mesmo tempo? | perto de 30 s: confirmação da chamada que não chega; tempo longo fixo: renovação de sessão |
| Picotada | cabo ou Wi-Fi? em que horário? | perda de pacote, variação de atraso, banda |
| URA ou fila errada | que opção, que hora, houve mudança, era feriado? | horário, feriado, configuração, agentes fora |
| Destino marca como spam ou não atende mais | quantas ligações, quão curtas, de que número? | filtro antispam ou bloqueio por muitas chamadas curtas (até 6 s) |

Antes de dar causa, o teste que separa: outro aparelho, outra rede, outro destino, ligação interna.

**Prioridade**, se a empresa não tem regra própria:

- **P1:** ninguém liga ou recebe; suspeita de invasão ou fraude; serviço de emergência ou saúde sem telefone.
- **P2:** função importante ou vários usuários parados, sem contorno.
- **P3:** um ou poucos, ou há contorno.
- **P4:** dúvida, ajuste, pedido.

Voltou depois de resolvido, aumentou o número de afetados ou o contorno parou: suba um nível. Na dúvida, o mais alto, e diga por quê.

Duas buscas antes de abrir: **mesmo cliente e sintoma ainda aberto** (complemente, não duplique) e **mesmo sintoma em outros clientes na última hora** (três ou mais, ou dois sem telefone nenhum, é incidente: um chamado mestre, P1, escale).

**Fraude** (chamadas internacionais ou de madrugada que ninguém fez, conta disparando): não espere teste. Escale na hora para quem pode bloquear destinos e trocar senhas, e guarde os registros. Bloquear é decisão de quem tem essa permissão.

## 2. Escalonar para o N2

Quando falta acesso ou conhecimento, é P1, ou os testes do N1 acabaram.

```
Título: [sintoma] em [onde], desde [data e hora]
Prioridade: P? - [motivo] | Afetados: [quantos] | Contorno: [qual, ou nenhum]
O que acontece: [2 ou 3 frases]
Reproduzir: [passos] | Esperado: [...] | Ocorre: [...] | Frequência: [...]
Exemplo de chamada: [data, hora com fuso, origem …1234, destino …5678, ID da chamada]
Testado: [teste -> resultado]
Descartado: [o quê e por quê]
Ambiente: [aparelho, versão, rede]
Preciso que o N2: [um pedido com verbo]
Retorno prometido ao cliente: [data e hora]
```

Um exemplo com hora exata vale mais que descrição. Em P1, incidente ou fraude não espere por ele: mande depois. Sem chamada (ramal sem registro), "não se aplica".

## 3. Responder ao cliente

O que entendi, o que já fiz, o que acontece agora, quando volto a falar. Com o número do protocolo. Frases curtas, sem sigla, sem culpar o cliente e sem prometer causa ou prazo não confirmados. Sem novidade, diga, e marque o próximo retorno.

> Olá, [nome]. Entendi que os ramais da recepção não recebem ligações desde as 9h. Já confirmei que as chamadas internas funcionam e levei o caso à equipe técnica. Volto a falar com você hoje até as 14h. Protocolo [número].

Operadora e cliente final: sem solução, a pessoa pode ir à ouvidoria e depois à Anatel (1331 ou Anatel Consumidor), que dá à operadora 10 dias corridos para responder. Informe se perguntarem, sem desencorajar. Chamado aberto contra uma operadora pede o protocolo dela.

## 4. Artigo de base

Quando repetiu ou demorou a resolver.

```
Título: [como o cliente diria]
Sintoma: [com a mensagem exata]
Vale para: [produto, versão]
Causa: [confirmada]
Solução: [passos numerados]
Como saber que resolveu:
Se não resolver: [para quem, com quais dados]
Conferido em: [data]
```

Regras da Anatel lidas em 24/12/2026: gov.br/anatel/pt-br/consumidor/reclamacao e gov.br/anatel/pt-br/consumidor/telemarketing.
