# Notas de cada peça

## Piloto: 3 peças

Medidas com `claude plugin eval`, em 24/12/2026. Cada peça tem 3 pedidos, com 3 rodadas por pedido. A nota é a parte dos critérios cumprida, de 0 a 1. O juiz foi o Sonnet.

| Peça | Haiku com a peça | Haiku sem ela | Sonnet com a peça | Sonnet sem ela |
|---|---|---|---|---|
| `golpe-ou-invasao` | 0,94 | 0,39 | 0,94 | 0,94 |
| `orcamento` | 0,94 | 0,64 | 1,00 | 0,92 |
| `instalar-com-seguranca` | 1,00 | 0,67 | 1,00 | 0,89 |

### Como ler o piloto

- **No Sonnet o ganho é pequeno, e em golpe é zero.** Ele já acerta quase tudo nesses pedidos. A diferença aparece no Haiku, o modelo mais leve.
- São poucos pedidos. De uma rodada para outra a nota sem peça mudou de 0,83 para 0,50 em `instalar-com-seguranca`; a tabela traz a média das duas.
- `golpe-ou-invasao` e `instalar-com-seguranca` foram corrigidas depois da primeira medida no Haiku e medidas de novo nos mesmos pedidos. Isso favorece a peça. O lado "sem" de golpe vem da primeira rodada. A primeira nota delas no Haiku foi 0,72 e 0,72.
- As notas do Sonnet são dos textos de antes dessas correções.

## Segundo lote: 9 peças, 6 aprovadas

Medidas no Haiku, em 24/12/2026, com 4 pedidos por peça. Quem escreveu os pedidos não viu as peças, e quem escreveu as peças não viu os pedidos. Três pedidos foram medidos antes de qualquer correção, com 3 rodadas; o quarto é novo, medido depois da primeira correção, com 2 rodadas. As seis aprovadas foram medidas depois no Sonnet; o resultado está na seção seguinte.

| Peça | Com a peça | Sem ela | Ganho | Situação |
|---|---|---|---|---|
| `privacidade-lgpd` | 0,86 | 0,56 | +0,31 | aprovada |
| `identidade-visual` | 0,88 | 0,62 | +0,26 | aprovada |
| `ler-contrato` | 0,83 | 0,62 | +0,21 | aprovada |
| `destravar-projeto` | 0,86 | 0,67 | +0,19 | aprovada |
| `aparecer-no-google` | 0,83 | 0,64 | +0,19 | aprovada |
| `arquivos-sem-enviar` | 0,89 | 0,75 | +0,14 | aprovada |
| `texto-claro` | 0,67 | 0,61 | +0,06 | na bancada |
| `passar-o-bastao` | 0,85 | 0,83 | +0,01 | na bancada |
| `conciliar-extrato` | 0,92 | 0,92 | 0,00 | na bancada |

### Como ler o segundo lote

- **O ganho vem de poucos pedidos.** Ele é grande onde há regra brasileira recente ou pouco conhecida, e some onde o Claude já sabe fazer. Nos nove pedidos novos, a média do ganho foi zero.
- O corte entre +0,14 e +0,06 é uma escolha nossa: com tão poucos pedidos, uma diferença de 0,06 cabe no acaso.
- `destravar-projeto` e `identidade-visual` foram piores que o Claude sozinho no pedido novo. As duas foram corrigidas, e no mesmo pedido passaram de 0,67 para 1,00 e de 0,83 para 0,92. Repetir o mesmo pedido favorece a peça, e por isso essas notas não entram na tabela.
- `aparecer-no-google` às vezes não é aberta: no pedido de um encanador que queria aparecer no Maps, não abriu em nenhuma das 5 rodadas.
- As peças da bancada tiveram uma segunda chance. Em `conciliar-extrato`, o Haiku fez sozinho uma conferência de 27 por 31 lançamentos sem errar.

## As seis aprovadas no Sonnet

Medidas em 24/12/2026, nos mesmos 4 pedidos por peça, com 1 rodada por pedido, já com os textos corrigidos.

| Peça | Com a peça | Sem ela | Ganho |
|---|---|---|---|
| `identidade-visual` | 1,00 | 0,83 | +0,17 |
| `privacidade-lgpd` | 1,00 | 1,00 | 0,00 |
| `ler-contrato` | 1,00 | 1,00 | 0,00 |
| `aparecer-no-google` | 1,00 | 1,00 | 0,00 |
| `arquivos-sem-enviar` | 1,00 | 1,00 | 0,00 |
| `destravar-projeto` | 0,88 | 0,88 | 0,00 |

**No Sonnet, cinco das seis não mostraram ganho.** Ele já cumpre sozinho quase todos os critérios. Como a nota sem a peça já está no máximo, estes pedidos também não conseguem mostrar uma melhora menor, se ela existir. O ganho de `identidade-visual` vem de um único pedido.

## A peça certa abre?

Medido em 24/12/2026, com as nove peças ligadas ao mesmo tempo, 1 rodada por pedido. São 45 pedidos que têm peça certa e 15 que não pedem peça nenhuma.

| Conjunto | Modelo | Abriu a certa | Abriu sem precisar |
|---|---|---|---|
| Primeiro, antes de ajustar as descrições | Haiku | 37 de 45 (82%) | 0 de 15 |
| Primeiro, depois do ajuste | Haiku | 42 de 45 (93%) | 0 de 15 |
| **Novo, depois do ajuste** | **Haiku** | **41 de 45 (91%)** | **0 de 15** |
| **Novo, depois do ajuste** | **Sonnet** | **45 de 45 (100%)** | **0 de 15** |

- Vale o conjunto novo: quem o escreveu não viu as peças nem o primeiro conjunto, e nada foi mudado depois dele. O primeiro serviu para o ajuste, e por isso favorece a peça.
- A meta era 90%. No Haiku ela foi cumprida por um pedido.
- No Haiku, não abriram: a pessoa que instalou um programa a pedido de um falso funcionário do banco, uma planilha de salários com linhas repetidas, um apartamento na planta atrasado e um folheto com letra amarela no branco.
- A medida juntou as nove peças num pacote só de teste. Falta repetir no chat, no celular e no VS Code.

## Revisão de segurança

Feita em 24/12/2026 por um agente de IA que não escreveu as peças. Não é auditoria de advogado nem de empresa de segurança. Na primeira passagem, 4 das 9 peças foram reprovadas, por 6 erros que podiam prejudicar quem seguisse o conselho. Entre eles: tratar o IPCA como aumento automático de aluguel, e dizer ao inquilino que não precisa sair sem citar as exceções. Os seis foram corrigidos e reconferidos. A correção criou um erro novo, um prazo da ANPD dobrado sem base, também corrigido.

**As notas acima são dos textos de antes dessa revisão.** Também mostram um limite da nossa prova: ela não tinha pegado esses erros.

## Depois da revisão de segurança

Os textos corrigidos foram medidos de novo no Haiku, nos mesmos pedidos, com 2 rodadas e só com a peça: `arquivos-sem-enviar` 1,00, `instalar-com-seguranca` 1,00, `orcamento` 1,00, `ler-contrato` 0,96, `privacidade-lgpd` 0,96, `destravar-projeto` 0,94, `golpe-ou-invasao` 0,92, `aparecer-no-google` 0,92, `identidade-visual` 0,90. Repetir pedidos já vistos favorece a peça.

## Contra a versão antiga

Seis peças substituem versões mais antigas, que não foram publicadas. Comparação em 24/12/2026, com pedidos novos escritos por quem não viu nenhuma das versões. As duas receberam a mesma descrição e rodaram no Haiku e no Sonnet. Dois juízes de IA votaram em cada par sem saber qual era qual, com a ordem trocada entre eles. A regra foi fixada antes dos votos: contam só os pares em que as duas versões abriram, e **empate é derrota**. Quem perdeu foi corrigido e teve uma segunda chance, com pedidos novos.

| Peça | 1ª rodada: nova, antiga, empate | 2ª rodada: nova, antiga, empate | Resultado |
|---|---|---|---|
| `destravar-projeto` | 8, 0, 0 | | venceu |
| `ler-contrato` | 6, 1, 1 | | venceu |
| `orcamento`, para calcular preço | 7, 2, 1 | | venceu |
| `identidade-visual` | 4, 5, 1 | 7, 2, 3 | venceu na 2ª |
| `golpe-ou-invasao` | 4, 5, 3 | 6, 6, 4 | não venceu |
| `aparecer-no-google` | 2, 6, 0 | 3, 4, 3 | não venceu |
| `orcamento`, para escrever proposta | 1, 8, 1 | 3, 7, 2 | não venceu |

- São poucos votos, e os dois juízes discordaram em 10 de 42 pares na primeira rodada e em 13 de 32 na segunda. Diferença de um ou dois votos cabe no acaso.
- Só a primeira resposta foi julgada. As versões antigas foram feitas para conversar aos poucos, e isso pode tê-las prejudicado.
- Uma terceira passagem da revisão de segurança leu os textos mudados e reprovou `aparecer-no-google`: o plano da semana podia invalidar o código de verificação do Google. Isso e outros 12 pontos foram corrigidos em cinco peças (`aparecer-no-google`, `golpe-ou-invasao`, `orcamento`, `ler-contrato` e `identidade-visual`) **depois** da última comparação, sem nova medida.

## O que ficou no pacote

A regra era deixar fora a peça que não vence a versão antiga. Abrimos uma exceção em 24/12/2026: `golpe-ou-invasao` e `aparecer-no-google` ficam, porque foram quase iguais às antigas e ajudam mais que o Haiku sem peça. O `orcamento` perdeu a parte de escrever proposta e cuida só de preço.

- Com a mudança, um caso de prova do `orcamento` (pedido a mais) e um critério (o que não está incluído) foram para a `bancada`, porque mediam a parte retirada. Entrou um caso de taxa de maquininha. No Haiku, 1 rodada, os três casos cumpriram todos os critérios; no da maquininha, a peça não abriu e o Haiku acertou sozinho.
- A peça certa abre, com os textos finais, no Haiku: 38 de 45, e 0 de 15 sem precisar. Dois dos sete perdidos são cobrança e pedido extra, que saíram do `orcamento` de propósito. Sem eles, 38 de 43 (88%), **abaixo da nossa meta de 90%**. As outras descrições não mudaram desde a medida de 91%.

## Quarta passagem da revisão de segurança

Leu o `orcamento` reescrito e as 13 correções anteriores, em 24/12/2026. Reprovou o `orcamento`: para quem não tinha o valor da hora, o gasto fixo entrava duas vezes, e o preço saía 20% mais alto no exemplo do revisor. O erro vinha de antes e tinha passado pelas três leituras anteriores e pelos nossos casos de prova. Foi corrigido, com outros 6 pontos menores em `orcamento`, `aparecer-no-google` e `golpe-ou-invasao`. Os 3 casos do `orcamento` foram repetidos no Haiku, 1 rodada, e cumpriram os critérios; no da maquininha, a peça não abriu.

Uma leitura final, só dessas 7 correções, refez as contas e não achou problema novo: `orcamento`, `aparecer-no-google` e `golpe-ou-invasao` passaram.

## Nome e ícones

Em 24/12/2026 os pacotes passaram a se chamar `mao-na-roda-vida`, `mao-na-roda-trabalho` e `mao-na-roda-projetos`, com ícone. As medidas acima são de antes da troca, com os nomes `vida`, `trabalho` e `projetos`; os textos das peças não mudaram.

## Publicação

Publicado em 24/12/2026 sem teste no chat, no celular e no VS Code e sem teste com outras pessoas. As medidas são todas do Claude Code.

## De 9 para 47 guias

Em 24/12/2026 entraram 38 guias e três pacotes: programar, IA e telefonia. **Aqui a regra mudou:** até então só ficava o guia que mostrava ganho na prova. Os 38 entraram por decisão do dono do projeto, para juntar tudo num lugar só, e a nota de cada um está abaixo, boa ou ruim. Por isso voltaram também `texto-claro`, `passar-o-bastao` e `conciliar-extrato`, reescritos. Na pasta `bancada` estão as versões velhas dos três: não use, o script de extrato de lá tem erros já corrigidos.

### Como foi medido

114 pedidos, 3 por guia, no Haiku, com **1 rodada só** e o Sonnet de juiz. Cada pedido tem dois critérios de conteúdo, então um critério perdido muda a nota do guia em 0,17: **diferença desse tamanho cabe no acaso**. O Claude da prova só podia ler e buscar arquivos, sem terminal, e por isso os scripts não foram usados nela; eles têm testes próprios. Não houve medida no Sonnet, nem comparação com versões antigas.

### Primeira medida, sem ajuste depois

| Guia | Com o guia | Sem ele | Abriu |
|---|---|---|---|
| `chamado-n1` | 1,00 | 0,33 | 2 de 3 |
| `carreira` | 1,00 | 0,67 | 2 de 3 |
| `ler-documento` | 1,00 | 0,83 | 0 de 3 |
| `pagina-de-venda` | 1,00 | 0,83 | 2 de 3 |
| `relatorio-tecnico` | 1,00 | 0,83 | 2 de 3 |
| `ligar-ferramentas` | 1,00 | 0,83 | 3 de 3 |
| `revisar-agentes` | 1,00 | 0,83 | 1 de 3 |
| `aprovar-em-lote` | 0,83 | 0,67 | 0 de 3 |
| `app-fora-do-ar` | 0,83 | 0,67 | 1 de 3 |
| `rodar-no-mac` | 1,00 | 1,00 | 3 de 3 |
| `gerar-icones` | 1,00 | 1,00 | 1 de 3 |
| `passar-o-bastao` | 1,00 | 1,00 | 2 de 3 |
| `achar-ferramenta` | 1,00 | 1,00 | 0 de 3 |
| `reuniao-em-acoes` | 1,00 | 1,00 | 0 de 3 |
| `diagnostico-voip` | 1,00 | 1,00 | 0 de 3 |
| `texto-claro` | 0,83 | 0,83 | 1 de 3 |
| `logs-cloudflare` | 0,83 | 0,83 | 1 de 3 |
| `achar-api` | 0,83 | 0,83 | 2 de 3 |
| `desenhar-tela` | 0,83 | 0,83 | 2 de 3 |
| `consertar-claude-no-chrome` | 0,83 | 0,83 | 3 de 3 |
| `professor` | 0,67 | 0,67 | 1 de 3 |
| `docs-atuais` | 0,67 | 0,67 | 0 de 3 |
| `checar-fato` | 0,83 | 1,00 | 0 de 3 |
| `achar-variantes` | 0,83 | 1,00 | 1 de 3 |
| `entender-codigo` | 0,83 | 1,00 | 1 de 3 |
| `estudar-app` | 0,83 | 1,00 | 2 de 3 |

- **Média: 0,90 com o pacote e 0,85 sem.** Nos 33 pedidos em que o guia abriu, 0,94 contra 0,83. Nos 45 em que não abriu, 0,88 contra 0,86: ali não há guia nenhum agindo, e a diferença mostra o tamanho do acaso.
- Pela mesma razão, o ganho de `ler-documento` e `aprovar-em-lote` não é mérito deles, e a perda de `checar-fato` também não é culpa dele: nenhum abriu.
- Os empates e as perdas dizem que, nesses pedidos, o Claude já se virava sozinho.

### Medidos duas vezes

Estes 12 foram medidos, corrigidos e medidos de novo **nos mesmos pedidos**, o que favorece o guia. O lado sem o guia é o da primeira vez.

| Guia | Sem ele | 1ª vez | 2ª vez | Abriu: 1ª, 2ª |
|---|---|---|---|---|
| `computador-com-problema` | 0,83 | 1,00 | 1,00 | 2, 3 de 3 |
| `computador-limpo-e-seguro` | 0,67 | 0,83 | 1,00 | 1, 1 de 3 |
| `conversa-dificil` | 1,00 | 0,50 | 1,00 | 2, 2 de 3 |
| `decisao-dificil` | 0,67 | 0,83 | 0,67 | 3, 3 de 3 |
| `conciliar-extrato` | 0,83 | 0,83 | 0,83 | 2, 1 de 3 |
| `escopo-de-projeto` | 1,00 | 0,83 | 0,83 | 1, 2 de 3 |
| `validar-ideia` | 0,83 | 0,50 | 1,00 | 2, 3 de 3 |
| `auditar-dependencias` | 1,00 | 1,00 | 0,67 | 1, 2 de 3 |
| `modelo-de-dados` | 0,67 | 0,83 | 0,83 | 1, 1 de 3 |
| `publicar-worker` | 0,67 | 0,67 | 0,67 | 0, 1 de 3 |
| `rede-de-testes` | 0,67 | 0,67 | 1,00 | 1, 2 de 3 |
| `sair-do-loop` | 0,83 | 0,83 | 0,83 | 1, 2 de 3 |

### Abre pouco no Haiku

Com as descrições daquela data, o guia certo abriu em **56 de 114 pedidos (49%)**, muito abaixo da meta de 90%. Os pedidos foram feitos de propósito sem citar o guia, e muitos contam uma situação sem pedir nada. Reescrever as descrições levou os 36 primeiros de 17 para 23, nos mesmos pedidos. Para garantir, peça pelo nome: "use o guia checar-fato".

Aqui cada pacote foi ligado sozinho. Nesta medida ficaram de fora os guias ligados juntos e quantas vezes um guia novo abre sem precisar. Os 47 juntos num pacote de teste e a abertura sem precisar foram medidos depois: veja "Abertura no Haiku, segunda tentativa", no fim. Os seis pacotes instalados de verdade ao mesmo tempo continuam sem medida.

### Revisão

Agentes de IA leram todos os guias novos tentando reprová-los, e outros releram as correções. Não é auditoria de advogado, técnico nem empresa de segurança. Os casos mais graves, já corrigidos:

- o script de extrato dava como paga a pessoa errada, ou uma venda que tinha sido estornada;
- o script de auditoria podia levar um segredo do computador para fora por causa da configuração de um projeto alheio, e deixava passar um arquivo de versões adulterado;
- os dois foram reprovados mais de uma vez. A última correção deles foi testada, mas não relida por outro revisor.

Depois das duas medidas de nota acima ("Primeira medida" e "Medidos duas vezes") mudaram, sem nova prova de conteúdo: um aviso sobre imóvel na planta em `decisao-dificil`, reiniciar o Chrome em `consertar-claude-no-chrome`, a regra da gestante em `conversa-dificil`, os dois scripts e o trecho que os explica, e uma frase na descrição de `golpe-ou-invasao` e de `destravar-projeto`.

## Abertura no Haiku, segunda tentativa

Em 24/12/2026 medimos só a abertura: se o guia certo abre sozinho. A resposta não recebeu nota. Modelo Haiku, com o Claude limitado a um passo, que é onde ele decide abrir ou não.

Testamos duas mudanças:

- **a frase:** no fim de cada descrição, "Abra este guia antes de responder, mesmo que saiba responder sozinho.";
- **o lembrete:** um gancho, que é um comando que o pacote roda quando a conversa começa. O nosso é um `echo` que mostra ao Claude um texto fixo, pedindo para ver se algum guia trata do assunto antes de responder.

**Pedidos conhecidos:** os 147 casos de prova deste repositório, cada pacote ligado sozinho, 1 rodada.

| Versão | Abriu o guia certo |
|---|---|
| Como estava | 88 de 147 (60%) |
| Frase no começo da descrição | 112 de 147 (76%) |
| Frase no fim da descrição | 120 de 147 (82%) |
| Só o lembrete | 139 de 147 (95%) |
| **Frase no fim e lembrete, como está publicado** | **141 de 147 (96%)** |

**Pedidos novos:** 62, escritos por quem não viu os guias. São 47 com guia certo e 15 que não pedem guia nenhum. Os 47 guias foram ligados juntos, num pacote só de teste.

| Versão | Rodadas | Abriu o guia certo | Abriu sem precisar |
|---|---|---|---|
| Como estava | 1 | 32 de 47 (68%) | 0 de 15 |
| Frase no começo da descrição | 1 | 39 de 47 (83%) | 0 de 15 |
| Frase no fim da descrição | 1 | 40 de 47 (85%) | 0 de 15 |
| Só o lembrete | 3 | 141 de 141 (100%) | 4 de 45 |
| **Frase no fim e lembrete** | 3 | **140 de 141 (99%)** | **3 de 45** |

### Como ler

- **O lembrete só vale onde gancho roda:** Claude Code (terminal, VS Code e app de computador) e Cowork, segundo a [documentação](https://claude.com/docs/plugins/platform-support). No chat do claude.ai e no celular fica só a frase: conte com algo perto de 85%, não de 99%. Não medimos dentro do chat.
- **A meta de 90% foi cumprida onde o lembrete roda.** Só com a frase, que é o que sobra onde ele não roda, o teste ficou em 82% e 85%, abaixo da meta.
- **Uma rodada só engana:** nos 114 pedidos mais antigos, com as mesmas descrições, o guia abriu em 56 numa medida e em 60 na outra, e 18 pedidos trocaram de lado. Diferença de poucos pedidos cabe no acaso.
- **Abriu sem precisar** em dois pedidos vizinhos de um guia: "me dá uma legenda curtinha pra uma foto" abriu `texto-claro` em 5 de 6 rodadas com lembrete, e "qual a fórmula da área de um círculo?" abriu `professor` em 2 de 6. O custo é ler um guia à toa.
- **Seis pedidos conhecidos seguem sem abrir.** Três são de `aprovar-em-lote` e têm 4 ou 5 itens, e o próprio guia manda perguntar direto quando são até 5. Dois são de `ler-documento` com o texto já colado na conversa. No último, "programa o app inteiro hoje", abriu `destravar-projeto` no lugar de `desenhar-tela`.
- **Não medimos:** se a resposta ficou melhor ou pior com a mudança, o Sonnet, o Windows, e os seis pacotes instalados de verdade ao mesmo tempo. Nesse caso o lembrete deve entrar uma vez por pacote.
