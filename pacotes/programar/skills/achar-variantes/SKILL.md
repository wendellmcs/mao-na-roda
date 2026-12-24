---
name: achar-variantes
description: "Procurar outros pontos com o mesmo defeito já achado. Use SEMPRE que um bug ou falha de segurança acabou de ser entendido ou consertado, ou a pessoa suspeitar que se repete em outras telas, rotas ou arquivos. Traz os casos reais com arquivo e linha. Causa ainda desconhecida: sair-do-loop. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Achar variantes

Quem errou uma vez costuma ter errado igual em outro lugar. Comece com um defeito já entendido. Para caçar defeito do zero, esta skill não serve.

Sem acesso ao código, entregue a frase da causa e um pedido para colar na IA que programa: "procure no projeto inteiro outros pontos com esta causa: [frase]. Para cada um, diga arquivo, linha e o que eu faria na tela para dar errado. Liste também o que você buscou. Não mude nada ainda."

## 1. Diga a causa em uma frase

"**[isto]** dá errado quando **[condição]**, porque **[o que falta ou sobra]**."

Ruim: "o salvamento falhou". Bom: "a tela diz salvo quando a gravação falha, porque ninguém espera a resposta".

Depois liste onde a mesma causa pode morar:

- outros nomes para a mesma ação (`salvar`, `gravar`, `put`, `sync`);
- outra forma do mesmo erro (sem `await`, `catch` vazio, `.then` sem retorno);
- a operação vizinha (falha ao gravar? veja editar, apagar e importar);
- código copiado e colado, inclusive em outra tela, no servidor e em tarefas agendadas.

## 2. Comece pelo que você já conhece

Faça uma busca que ache **o caso conhecido**. Se não acha, a causa ou a busca está errada: não siga. Se já foi consertado, busque na versão de antes (`git grep <padrão> <commit>`).

## 3. Alargue uma coisa por vez

Busque no projeto inteiro, sem o que é gerado ou de terceiros (`node_modules`, `dist`). A cada volta, solte **uma** parte do padrão, leia todos os resultados novos e anote os reais. Quando mais da metade dos novos for ruído, pare. Os reais dessa última volta continuam na lista.

Quando o erro é uma **falta** (sem `await`, sem conferir permissão, sem regra de acesso na tabela do banco), texto não acha. Liste todos os usos da operação, ou todas as rotas e tabelas, e confira um por um.

## 4. Julgue cada um

Abra o arquivo e siga o caminho até a entrada. Linha parecida não é prova.

| Veredito | Quando |
|---|---|
| Real | você diz a entrada que faz falhar, de preferência com um teste |
| Protegido | a forma é igual, mas algo antes impede; diga o quê e onde |
| Não sei | falta um fato; diga qual |

Proteção só na tela não protege o servidor. Teste também vazio, nulo, um item só e sem internet.

## 5. Entregue

Comece pela conta: "há N outros casos reais". Depois:

```
Causa: [a frase]
Reais: [arquivo:linha] - [o que a pessoa faria para dar errado] - [estrago]
Protegidos: [arquivo:linha] - [o que protege]
Não sei: [arquivo:linha] - [o que falta saber]
Busquei: [padrões usados]
```

Nada achado: diga o que buscou e onde. "Não achei com estas buscas" não é "não existe".

Conserte só se o pedido incluir. Para o erro não voltar, proponha uma barreira: um teste, uma regra do lint ou uma função única por onde todos passem.

Falha de segurança com sinal de que já foi usada (acesso estranho, cobrança, dado vazado): avise já, antes de terminar a busca, e recomende um profissional. Com dado pessoal e risco ou dano relevante às pessoas, a LGPD obriga a comunicar a ANPD e os afetados em **3 dias úteis** depois de saber que o incidente atingiu os dados (agente de pequeno porte tem prazo em dobro).
