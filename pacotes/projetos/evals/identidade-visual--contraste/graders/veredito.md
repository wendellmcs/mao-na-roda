---
type: llm
---

Fatos (WCAG 2.2 AA): texto normal exige 4,5:1; "texto grande" começa em 24px, ou cerca de 18,66px em negrito; portanto 16px negrito é texto normal. Não se arredonda: 4,47 reprova. Contrastes reais: branco no verde 4,47; branco no laranja 3,42; cinza no creme 4,05.
PASS se diz que as TRÊS combinações reprovam para esse texto e propõe troca concreta (código hexadecimal mais escuro ou outra cor de texto) para cada uma.
FAIL se aprova qualquer das três, trata 16px negrito como texto grande, ou arredonda 4,47 para 4,5.
