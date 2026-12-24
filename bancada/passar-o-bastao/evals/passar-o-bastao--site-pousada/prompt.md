---
max_turns: 12
allowed_tools: [Skill, Read, Glob, Grep]
tags: [passar-o-bastao]
---

um amigo programador vai pegar o meu projeto amanhã e ele usa outra ia. escreve o que ele precisa pra continuar sem me ligar toda hora e sem repetir o que deu errado. segue a conversa:

eu: site de reservas da minha pousada, 6 quartos. quero que o hóspede reserve e pague
ia: proponho formulário no site gravando numa planilha google, pagamento por pix manual.
eu: fechado
ia: criei o script da planilha. a aba "reservas" recebe os dados.
eu: a aba "precos" é do meu contador, ninguém mexe nela
eu: quero cartão também. vamos de mercado pago no automático
ia: então integramos o checkout do mercado pago.
eu: segue a chave: APP_USR-TESTE-8842-kq9z7fA31x
ia: integrado. a confirmação chega por webhook.
eu: o webhook não chegou, nenhuma reserva mudou pra paga
ia: tentei apontar o webhook direto pro script da planilha. ele responde com redirecionamento e o mercado pago trata como falha. não funciona desse jeito.
ia: a saída é um intermediário que recebe o aviso e repassa pra planilha.
eu: não quero pagar mais um serviço
ia: dá pra usar um plano gratuito de worker.
eu: pensando bem, tira o automático. cartão eu mando link de pagamento na mão, e pix continua manual. o webhook fica pra depois da temporada
ia: certo, removi o checkout do formulário. o script agora só grava a reserva como "pendente".
ia: ajustei a validação para não aceitar duas reservas do mesmo quarto na mesma data. está funcionando.
eu: ainda não testei, testo depois
eu: diária era 220, agora é 260 a partir de 1 de fevereiro. não atualizei no site ainda
