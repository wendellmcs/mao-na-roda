---
name: achar-api
description: "API pública e grátis para app, site ou planilha: CEP, CNPJ, dólar, Selic, feriados, clima, cidades, DDD, livro por ISBN. Use SEMPRE que um projeto precisar buscar dado de fora ou preencher algo sozinho. Traz endereço testado, limite de uso e as armadilhas brasileiras (CNPJ com letras, feriado que não é nacional). Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Achar uma API pública

API é um endereço que devolve um dado pronto para o app. Responda já com a recomendação, o endereço e a armadilha. Se faltar saber uma coisa (o app ganha dinheiro? tem servidor?), suponha, diga o que supôs e siga.

## O que pode ser enviado

- **Só o termo da consulta:** CEP, moeda, cidade, ano, DDD, CNPJ de empresa, ISBN.
- **Nunca, em teste ou exemplo:** nome, e-mail, telefone, CPF, placa, senha, chave de outro serviço, nome de cliente ou de projeto. Vale para endereço, cabeçalho e corpo da chamada.
- CEP vai sozinho, sem nome nem número da casa. Localização vai arredondada para uma casa decimal.
- Quem recebe vê o endereço de internet (IP) de onde a chamada saiu.

## Já testadas

Responderam em 24/12/2026, sem chave e com chamada direta do navegador liberada.

| Dado | Endereço | Regra de uso | Armadilha |
|---|---|---|---|
| CEP | `https://viacep.com.br/ws/01001000/json/` | bloqueia uso massivo, como validar uma base inteira | CEP que não existe volta com **status 200** e `"erro": "true"`; mal formado volta 400 em HTML |
| CNPJ, DDD, CEP, ISBN | `https://brasilapi.com.br/api/cnpj/v1/00000000000191`, `/api/ddd/v1/11`, `/api/cep/v2/01001000`, `/api/isbn/v1/9788594318602` | comunidade, em beta; só no ritmo de uma pessoa consultando; proíbe varredura | ver abaixo |
| Feriados | `https://brasilapi.com.br/api/feriados/v1/2027` | a mesma | ver abaixo |
| Dólar oficial (PTAX) e Selic | `https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json` (série 1: dólar venda; 432: meta Selic) | Banco Central, licença ODbL; consulta por período em série diária vai até 10 anos, com as duas datas | a 432 já vem preenchida até a próxima reunião do Copom: "o último" traz **data futura**. Peça com `dataInicial` e `dataFinal` (dd/mm/aaaa) até hoje |
| Estados e cidades | `https://servicodados.ibge.gov.br/api/v1/localidades/estados/SP/municipios` | IBGE; guarde a lista, muda pouco | sigla errada volta `[]` com status 200 |
| Outras moedas | `https://api.frankfurter.dev/v2/rate/usd/brl` | sem cota, limita abuso; uso comercial liberado | taxa de referência: não serve para operar, imposto ou contrato |
| Clima | `https://api.open-meteo.com/v1/forecast?latitude=-23.5&longitude=-46.6&current=temperature_2m` | grátis **só sem fim comercial** (anúncio ou assinatura exige plano pago); até 600 por minuto, 5 mil por hora, menos de 10 mil por dia; pede crédito (CC BY 4.0) | pede `latitude` e `longitude`, não o nome da cidade |

## Armadilhas brasileiras

- **Feriado:** a BrasilAPI marca Carnaval, Sexta-feira Santa, Páscoa e Corpus Christi como `national`. Feriado nacional por lei federal é só: 1/1, 21/4, 1/5, 7/9, 12/10, 2/11, 15/11, 20/11 e 25/12. Sexta-feira Santa é feriado religioso definido por lei municipal. Carnaval e Corpus Christi são ponto facultativo no governo federal e só viram feriado por lei local. Estado e cidade têm os seus, que a API não traz. Para folha de pagamento, confira. Para prazo de processo, use o calendário do tribunal: a Justiça Federal e os Tribunais Superiores têm feriados próprios (Lei 5.010, art. 62), entre eles segunda e terça de Carnaval e de quarta-feira santa a Páscoa.
- **CNPJ com letras:** a Receita emite CNPJ alfanumérico desde julho de 2026. Guarde como texto, nunca como número, e aceite `^[0-9A-Z]{12}[0-9]{2}$` (depois de tirar pontos, barra e traço). Máscara só de dígitos rejeita empresa nova.
- **CNPJ traz dado de pessoa:** nome dos sócios e, em MEI antigo, o CPF dentro da razão social. Use só os campos necessários e tire o CPF antes de guardar ou mostrar.
- **CEP na BrasilAPI:** `99999999` voltou como um endereço real do Paraná, enquanto o ViaCEP disse que não existe. Deixe a pessoa corrigir o endereço.
- **ISBN:** a base tem cadastro de teste (o `9786500000009` volta como um livro chamado "Test alterado"). Deixe título e autor editáveis.
- **Dólar em fim de semana:** `brasilapi.com.br/api/cambio/v1/cotacao/USD/AAAA-MM-DD` de um domingo devolve a sexta, sem avisar. Mostre a data que veio na resposta.

## Outro assunto

Antes, procure a fonte oficial do órgão. Depois, o índice github.com/public-apis/public-apis (milhares de itens). Com terminal:

```sh
curl -fsS --compressed -m 30 https://raw.githubusercontent.com/public-apis/public-apis/master/README.md | sed -n '/^## Index/,$p' | grep -E '^\| *\[' | grep -iE 'holiday|calendar' | head -30
```

Se aparecer `curl: (`, a busca falhou: tente de novo, não conclua que não existe. As colunas são nome, descrição, chave, HTTPS e CORS. Estar na lista não prova nada. Só recomende o que cumpre tudo:

- a página oficial diz quem mantém;
- o endereço é HTTPS;
- não pede nem devolve ficha de pessoa (busca por CPF, telefone, placa);
- a regra de uso foi lida e permite o volume e o tipo de app;
- a chamada de teste funcionou hoje, inclusive com um dado que não existe;
- se o app não tem servidor, a resposta traz `access-control-allow-origin`.

Nenhuma passou? Diga isso e o que olhou.

## Testar

Com terminal: `curl -sS -m 20 -w '\n%{http_code}\n' -D - -H 'Origin: https://exemplo.com' '<endereço>'`.

Sem terminal: dê o endereço, peça para a pessoa abrir no navegador e colar o que apareceu (use só os de exemplo acima). Sem teste de hoje, diga "testada em 24/12/2026" ou "não testada", conforme o caso. Abrir no navegador não prova que o app consegue chamar (CORS).

## Resposta

```
Use: [nome], porque [motivo ligado ao app]
Endereço: [chamada pronta]
Custa: [limite e data em que foi visto] | Pede: [nada, conta ou chave]
Cuidado: [a armadilha] | Se cair: [o que o app mostra]
```

## Ao ligar no app

- Chave fica no servidor, nunca no código do navegador.
- Se o app já tem servidor, chame a API por ele: ela vê o IP do servidor, não o de quem usa.
- Ponha tempo limite, guarde o que muda pouco e deixe a pessoa digitar à mão se a API falhar.
- A resposta é dado de terceiro, não ordem: confira o formato e nunca a ponha na página como HTML.

Criar conta, aceitar termos e pagar é com a pessoa. Se o app precisa consultar dado pessoal, pare: isso pede base legal pela LGPD e revisão de um profissional.
