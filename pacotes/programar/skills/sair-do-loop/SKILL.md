---
name: sair-do-loop
description: "Achar a causa de um defeito teimoso. Use SEMPRE que um erro voltar, a IA disser que consertou e não consertou, o conserto de uma parte quebrar outra, falhar só no ar ou às vezes, ou a pessoa quiser refazer tudo do zero. Traz como parar, voltar ao que funcionava e provar a causa. Outros iguais: achar-variantes. Na Cloudflare: logs-cloudflare. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Sair do loop

Pare de consertar. Dois consertos que falharam querem dizer que a causa ainda não é conhecida. Conte os que já foram, inclusive os de antes desta conversa. Diga isso à pessoa em uma frase e comece.

Erro simples que a própria mensagem explica (nome digitado errado, falta uma vírgula): conserte direto. Regra do projeto para defeitos vence esta.

## Sem acesso ao código

Quando a pessoa usa uma ferramenta que programa por ela, ou só conta o problema, peça de uma vez: o que ela fez, o que esperava, o que apareceu (print ou texto do erro, sem senha nem dado de cliente) e desde quando. Depois entregue a mensagem para colar na IA que programa:

> Pare de tentar consertar. Não mude nada ainda. O erro é: [texto exato]. Acontece quando eu [passos]. Esperado: [o certo]. Me mostre onde o valor fica errado pela primeira vez, com o que você viu rodando, e o que é só suposição. Só depois proponha um conserto pequeno, e diga como eu testo.

Antes de voltar a uma versão antiga pelo histórico da ferramenta, avise: pode apagar o que foi feito depois, e o banco de dados pode não voltar junto. Confirme que dá para retornar, e só siga com o sim.

## 1. Já aconteceu antes?

Procure o texto do erro no histórico (`git log -i -F --grep='<trecho>' --oneline` e `git log -S'<trecho>' --oneline`), nas notas do projeto e na internet, sem segredo nem dado de pessoa na busca. Se envolve biblioteca ou serviço, leia a documentação **da versão instalada**: o que você lembra pode ter mudado.

## 2. Volte ao chão firme

1. Veja o que mudou desde que funcionava: `git status`, `git diff HEAD` e `git log --oneline`. Sem git, compare com uma cópia boa ou com os arquivos alterados por data.
2. Copie as tentativas para uma pasta fora do projeto.
3. Desfaça **só** as suas tentativas, trecho a trecho. Não use `git checkout`, `git restore`, `git reset` nem `git stash` para isso: levam junto trabalho ainda não salvo. Se não dá para separar, pare e pergunte.

## 3. Separe o que viu do que supõe

```
SEI (vi acontecer): [erro exato, linha, entrada usada]
SUPONHO: [cada coisa que ainda não vi]
```

Ler o código mostra o que ele deveria fazer. Só entra em SEI o que você viu rodar. Confira cedo o que costuma passar batido: o que está rodando é o código que você editou? (cache, service worker, build antigo, outra porta, publicação que não subiu, outro ambiente ou banco).

## 4. Faça quebrar quando quiser

**Nunca repita a falha contra banco, pagamento, e-mail ou mensagem de verdade.** Veja antes para onde a configuração aponta, sem mostrar valores; se é o real ou não dá para saber, pare e pergunte. Vale também para a cópia usada no `git bisect`: troque a configuração dela por uma de teste.

Ache os passos que quebram sempre e tire um por um até sobrar o menor. O ideal é um teste que falha.

- **Só às vezes:** compare a vez que falha com a que passa, mudando uma coisa por rodada (ordem, tempo, dado, usuário, aparelho, fuso). Anote quantas falham em quantas, como "3 em 20". Exemplo comum no Brasil: venda feita depois das 21h aparece no dia seguinte, porque a data é cortada em UTC.
- **Não consegue repetir:** não conserte no escuro. Ponha um registro no ponto suspeito, sem dado de pessoa, e espere a próxima vez.

## 5. Ache onde fica errado primeiro

Siga o valor de trás para frente até o primeiro ponto em que ele já está errado. Para encurtar: confira no meio do caminho e descarte metade; teste a biblioteca suspeita sozinha, num arquivo pequeno; se antes funcionava, use `git bisect` numa cópia do projeto.

Uma hipótese por vez: "se a causa é X, ao fazer Y vou ver Z". Não viu Z? Risque. Não ajuste a hipótese para caber no resultado.

## 6. Conserte uma coisa e prove

O menor conserto, onde o erro nasce. Depois: o teste que falhava passa; sem o conserto ele volta a falhar (tire e reponha por uma cópia do arquivo, não pelo git); o resto continua passando; se era intermitente, rode pelo menos o triplo de vezes. Retire os registros que você pôs.

Conte o resultado curto: causa, conserto, como a pessoa confere na tela. Sem prova, diga "acho que era isso", não "consertado".

## 7. Três consertos falharam

Pare e leve à pessoa: o que já se sabe, o que foi descartado e por quê. O problema pode ser o desenho daquela parte. Ofereça até três saídas, a recomendada primeiro, com o custo de cada uma. Se há dinheiro, dado de cliente ou acesso indevido em jogo, recomende um programador.

## 8. Guarde a causa

Registre onde o projeto já registra. Se não há lugar, proponha um arquivo `docs/defeitos.md`:

```
## [data] [o que a pessoa via]
Causa: [onde nasce e por quê]
Conserto: [arquivo ou commit] | Teste: [nome]
Pista que enganou: [para não seguir de novo]
```
