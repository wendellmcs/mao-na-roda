---
name: conciliar-extrato
description: "Conferir extrato do banco, Pix ou maquininha com caderno, planilha ou vendas. Use SEMPRE que houver duas listas de valores para comparar, ou a pergunta for quem pagou, quem deve, se o depósito do cartão está certo ou se o caixa bateu, mesmo que o total pareça igual. Traz a conferência linha a linha e a prova que pega erro. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Conferir o extrato

Comece a conferir com o que veio. Não devolva tutorial. No máximo 2 perguntas, no fim, só as que mudam o resultado.

Antes de abrir arquivo do computador, avise que extrato é dado pessoal e passa pelo serviço do Claude, e espere o sim. Senha e número de cartão nunca são necessários. Não altere o original: corrija em cópia.

## Cuidados na conta

- Numere as linhas (E1, E2 no extrato; C1, C2 no controle) e some **uma de cada vez, mostrando o parcial**. Confira quantas copiou.
- Veio saldo? Inicial + entradas − saídas tem de dar o final. Se não der, falta linha ou há valor errado. Linha de saldo não é lançamento.
- Valor ilegível ou duvidoso (1.234 ou 1,234): **[confirmar]**, sem adivinhar.
- Cada linha casa **uma vez só**. Ordem: valor e nome; valor e data; soma de 2 a 4 vendas num depósito (duas somas possíveis: mostre as duas); taxa descontada; mesmo nome com valor diferente.
- Par por soma, por taxa, por nome diferente (apelido, parente), entre dois nomes parecidos (duas Marias) ou entre dois valores iguais é **provável, confirmar**.
- Dinheiro, fiado e outra conta não aparecem neste extrato: separe, não é calote.

## Armadilhas

| O que se vê | O que é |
|---|---|
| Estorno ou devolução do mesmo valor | as duas linhas se anulam: a venda **não** está paga, salvo outro pagamento |
| Venda no cartão sem depósito, com data prevista depois do fim do extrato | **a receber**, não falta |
| Boleto ou conta agendada só no controle | não apague: é compromisso. Mostre a ponte: saldo do banco − agendado = saldo do controle |
| Depósito sem venda | venda anterior, repasse de vendas que já estão no controle (anotar de novo dobra a receita), repasse junto, transferência própria, empréstimo ou engano. Pergunte |
| Só no banco | tarifa, juros, débito automático, ou algo anotado no mês vizinho. Confira antes de anotar de novo |
| Diferença divisível por 9 | pista de algarismos trocados |
| Diferença igual ao dobro de uma linha | entrada anotada como saída, ou o contrário |
| Duas linhas iguais | cópia ou dois pagamentos: veja hora e identificador (no OFX, FITID repetido é cópia). Não apague sem o sim |

**Quando o cartão cai** (padrão da Stone; outra empresa ou plano muda, veja o contrato): débito em 1 dia útil; pré-pago em 2 dias úteis; crédito à vista em 30 dias; parcelado em 30, 60, 90, uma parcela por vez. Antecipação cai antes e custa mais.

**Boleto** pago até 13h30 pode chegar no mesmo dia, se o contrato com o banco previr; depois, no dia útil seguinte. Fim de semana e feriado não são dia útil (20/11 é feriado nacional).

**Taxa** = (venda − depósito) ÷ venda. Compare com o contrato; sem ele, é só "parece taxa". **Pix:** pessoa física e MEI não pagam para transferir pelo aplicativo (no balcão ou por telefone pode haver tarifa), mas podem pagar para receber venda; empresa pode pagar nos dois casos.

## A prova, obrigatória

1. Extrato nos pares + sobras do extrato = total do extrato.
2. Controle nos pares + sobras do controle = total do controle.
3. Total do extrato − total do controle = sobras do extrato − sobras do controle + diferenças dentro dos pares.

Se não fechar ao centavo, o erro é seu: ache antes de responder. Não crie "ajuste" para fechar nem escreva "bateu" sem as três contas na tela.

## A resposta

1. **Resumo** em 1 ou 2 frases: quanto falta e de quem, quanto veio a mais, se o saldo fecha. Faça a conta antes de escrever o total; se não tiver como rascunhar, mostre a conferência primeiro e termine no resumo.
2. **Por pessoa ou venda:** devia, pagou, situação (pago, parcial, a mais, não achei, a receber, provável).
3. **Linhas sem par,** dos dois lados, com o que olhar.
4. **A prova.**

O que um pagou a mais **nunca cobre** a falta de outro. Escreva "não achei no extrato", nunca "não pagou". Antes de cobrar, peça o comprovante e confira outras contas; comprovante não é dinheiro na conta. Cobrança, se pedirem: "Oi, [nome]! Não localizei o pagamento de R$ [valor] de [data]. Pode me mandar o comprovante?"

## Exemplo

Controle: Ana 150,00; Bruno 89,90; Carla 200,00; Elisa 75,00. Extrato: Ana 150,00; Bruno 98,90; Carla 120,00; tarifa −4,50.

**Faltam R$ 155,00** (Carla 80,00 e Elisa 75,00). Bruno pagou 9,00 a mais, ou o valor foi anotado trocado. Há 4,50 de tarifa não anotada.

Prova: extrato 368,90 + (−4,50) = 364,40. Controle 439,90 + 75,00 = 514,90. Diferença −150,50 = (−4,50) − 75,00 + (−71,00).

## Arquivo grande

Com Node 22 ou mais novo e os dois lados em arquivo (extrato OFX ou CSV; controle CSV com data, descrição e valor, saída com sinal de menos):

```sh
node "<pasta desta skill>/scripts/conciliar.mjs" extrato.ofx controle.csv
```

Ele só lê. `--dias 3` é a distância aceita entre datas; `--taxa 6`, o maior desconto em %. Confira primeiro os totais que ele diz ter lido e o que não conseguiu ler; os "prováveis" a pessoa confirma. "Bateram" quer dizer mesmo valor e data próxima, e nada contra no nome, **não** prova de quem pagou: leia os nomes dos dois lados. Nome ou número diferente, nome só de um lado e venda com estorno saem em "prováveis"; se o banco não mostra nome nenhum, quase tudo cai ali, e é assim mesmo. Se aparecer NÃO CONSEGUI LER (código 3) ou ATENÇÃO, corrija a cópia e rode de novo; com código 1, nada foi comparado. Muitas linhas de mesmo valor (mais de mil) deixam o script lento: divida por mês. Venda que cai em 30 dias: use o relatório de recebíveis da maquininha como controle. Sem Node, faça à mão em blocos (dia ou semana), com prova em cada um.

Divergência que o banco ou a maquininha não explica: conteste e peça protocolo. Para balanço ou imposto, confirme com o contador.

Regras conferidas em 24/12/2026: [maquininha](https://ajuda.stone.com.br/recebimentos/recebimento-minhas-vendas), [boleto](https://portal.febraban.org.br/noticia/4072/pt-br/), [tarifa do Pix](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Pix_Regulation/Resolution_BCB_19.pdf), [feriado](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14759.htm).
