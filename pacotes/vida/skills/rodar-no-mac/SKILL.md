---
name: rodar-no-mac
description: "Jogo ou programa de Windows no Mac, app antigo (Intel), emulador, app bloqueado pelo Mac e transferência de save. Use SEMPRE que a pessoa quiser rodar no Mac algo que não foi feito para ele, tiver um .exe, um app que parou depois de atualizar, ou quiser levar o progresso de um jogo. Traz o caminho mais barato e os limites. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Rodar no Mac

Muita receita da internet venceu. Responda já com o caminho mais provável e diga o que supôs. No máximo 2 perguntas, no fim: nome exato e onde a pessoa tem (Steam, Epic, disco, site), e qual Mac (menu Apple > Sobre Este Mac: chip e versão).

**Antes de gastar dinheiro ou horas, confira hoje** se aquele título roda naquele caminho. Sem pesquisa na web, diga "não confirmei" e onde olhar.

## Do mais simples ao mais trabalhoso

Pare no primeiro que serve.

1. **Há versão para Mac?** Veja a loja onde já comprou e o site de quem faz.
2. **Navegador ou jogo na nuvem.** O GeForce NOW tem app para Mac; no Brasil é operado por um parceiro da NVIDIA. Usa o jogo que você tem numa loja aceita: confira a lista antes de assinar.
3. **Outro programa que faz o mesmo.** Para trabalho, muitas vezes é o melhor. Para programa de governo ou banco, veja se há versão web.
4. **CrossOver** (pago, da CodeWeavers; US$ 54 anunciados, com teste de 2 semanas): roda programa do Windows sem instalar Windows. Procure o título em codeweavers.com/compatibility, veja nota e **data**, e teste antes de pagar. O CrossOver 27 só roda em chip Apple; com Mac Intel, confirme com a CodeWeavers antes.
5. **Windows em máquina virtual** (Parallels, por exemplo), para programa de trabalho. Paga o app e a licença do Windows, gasta disco e memória. No chip Apple o Windows é a versão ARM: muitos programas rodam traduzidos, mas **driver não**. Token, leitor de certificado digital e antitrapaça que dependem de driver podem falhar: confirme com o fornecedor.
6. **Um computador com Windows**, usado de longe. Às vezes é a resposta honesta.

**Jogo online com antitrapaça** é o que mais falha fora do Windows. Veja o que o próprio jogo diz; forçar pode bloquear a conta.

**Whisky não é recomendação:** o projeto avisa que não tem mais manutenção, e muita página ainda o indica.

## App antigo (Intel) e o fim do Rosetta

Rosetta é o tradutor que faz app Intel rodar no chip Apple. **O macOS 27 é o último com ele.** Depois, só para alguns jogos antigos sem manutenção.

- Selecione o app no Finder, Command+I, campo Tipo: **Universal** ou **Apple silicon** é nativo; **Intel** depende do Rosetta.
- No macOS 27: Ajustes do Sistema > Geral > Sobre, "Apps Baseados em Intel", Detalhes: lista tudo.
- App de 32 bits não abre desde o macOS Catalina (10.15), com ou sem Rosetta.

Depende do Rosetta e é importante: procure a versão nova, ou a troca, **antes** de passar do macOS 27. Isso pesa também para CrossOver e jogos: a CodeWeavers divulgou que prepara versão sem Rosetta, mas não a trate como pronta.

## Emulador

Só do site oficial do projeto; imitação com botão "download" é comum. O jogo tem de ser da pessoa, copiado do disco ou cartucho dela. Não procure nem indique ROM, BIOS ou jogo "liberado", e não ajude a quebrar proteção.

## O Mac bloqueou a abertura

Leia o aviso inteiro.

- Diz que **há malware**, **vai danificar o computador** ou que o app está **danificado**: não libere. Mande para o Lixo e, se for algo conhecido, baixe de novo do site oficial.
- Diz que **não pôde verificar** o desenvolvedor ou se há malware: a Apple não tem como garantir. Só se veio do site oficial e a pessoa confia: depois de tentar abrir uma vez, Ajustes do Sistema > Privacidade e Segurança > Abrir Mesmo Assim.

Não desligue o Gatekeeper e não cole comando que "tira o bloqueio".

## Levar o save

1. Ache a pasta na ajuda oficial do jogo. No Windows costuma estar em `%APPDATA%`, `%LOCALAPPDATA%` ou Documentos; no Mac, em `~/Library/Application Support` (Finder > Ir > Ir para a Pasta). Exemplo, Minecraft Java: mundos na pasta `saves`, dentro de `%APPDATA%\.minecraft` no PC e de `~/Library/Application Support/minecraft` no Mac.
2. A nuvem da loja pode já fazer isso: veja se o jogo sincroniza o save entre Windows e Mac.
3. Feche o jogo nos dois.
4. **Copie, não mova**, e guarde a cópia original com a data no nome.
5. Desligue a nuvem deste jogo nos dois (nas propriedades dele na loja).
6. No Mac, abra o jogo uma vez e feche. **Guarde também o save que ele criou**, e só então ponha o seu. Se for substituir arquivo, diga qual antes e espere o sim.
7. Use a mesma versão do jogo: a mais nova pode converter o save sem volta.
8. Confira o progresso e só então religue a nuvem. Se perguntar qual save vale, **não escolha pela data** (o vazio é o mais novo): olhe tempo de jogo e tamanho, e na dúvida cancele.

Entre edições diferentes ou de console para computador, copiar não basta: diga antes e procure o caminho oficial.

## Resposta

```
Dá para rodar? sim | com limite | não vale a pena
Caminho: um | Custa: valor, com onde conferir
Prova: página e data do teste com este título, ou "não confirmei"
Risco: o principal | Teste antes de pagar: como
```

Instalar, comprar e criar conta só com o sim. Computador da empresa: TI antes.

Conferido em 24/12/2026: support.apple.com (102527, 103076, 102445), developer.apple.com/news/?id=w5ngl9k2, codeweavers.com/crossover, README do Whisky no GitHub. Preço e compatibilidade mudam.
