---
name: auditar-dependencias
description: "Risco dos pacotes (bibliotecas) de um projeto. Use SEMPRE que houver package.json, npm audit, pacote estranho, falha conhecida, atualização em dúvida ou projeto recebido de fora, mesmo com '0 vulnerabilities'. Traz a auditoria sem instalar nada e o que fazer com pacote malicioso. Skill, plugin ou MCP: instalar-com-seguranca. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Auditar dependências

Meça, depois julgue. Não complete a medida com lembrança de falha antiga. Comece pela resposta: há algo urgente ou não.

**Projeto recebido de fora:** audite **antes** de `npm install` ou de abrir o app. Instalar pode rodar código dos pacotes.

**O que sai do computador:** nomes e versões dos pacotes, para o registro npm configurado, inclusive nomes de pacote particular ou vindo do git.

## Rodar

Com terminal e `package-lock.json`, troque `<pasta>` pela pasta desta skill:

```sh
node "<pasta>/scripts/auditar.mjs" "<pasta do projeto>"
```

O script lê o lock e consulta o registro. Não instala, não executa pacote e não muda o projeto. O npm roda numa cópia só com o `package.json` e o lock, sem obedecer ao `.npmrc` do projeto, que pode levar segredo do computador para fora. Se ele parar por causa de pacote de fora do registro ou de outro endereço de registro, mostre o que ele disse e só acrescente `--pode-enviar` com o sim da pessoa. Foi testado no macOS; se não rodar no seu sistema, copie só o `package.json` e o lock para uma pasta vazia e rode ali `npm audit --package-lock-only --include=dev` (avise antes sobre pacote particular).

- **Em projeto de fora, não rode npm, pnpm, yarn nem bun dentro da pasta dele:** a configuração do projeto pode executar programa ou levar senha.
- Sem lock: copie **só** o `package.json` (nunca o `.npmrc`) para uma pasta vazia fora do projeto e rode ali `npm install --package-lock-only --ignore-scripts`. Se alguma dependência vem do git ou de um endereço, não crie: diga que ficou sem avaliar.
- Outra ferramenta, só em projeto da própria pessoa: `pnpm audit`; `yarn audit` (Yarn 1); `yarn npm audit --all --recursive` (Yarn 2 ou mais novo, sem isso ele olha só as diretas da pasta atual); `bun audit`.
- **Sem terminal:** peça para a pessoa colar o resultado do `npm audit`, ou pedir à IA que programa: "rode a auditoria das dependências e me mostre a saída inteira, sem consertar nada". Só com o `package.json`, não diga que há ou não há falha: ele traz faixas de versão, não as instaladas.

## Julgar

Leia primeiro o "Não avaliado": não é risco nem é limpo. Se diz que o `package.json` pede algo que o lock não registra, o `npm install` traria pacote que ninguém avaliou: em projeto de fora, não instale antes de esclarecer.

| Apareceu | Pergunte | Peso |
|---|---|---|
| ENDEREÇO NÃO BATE COM O PACOTE | quem mexeu no lock? | não instale; trate como tentativa de ataque até explicarem |
| Script diz PACOTE MALICIOSO, ou o aviso traz CWE-506, "malware" ou "malicious code" em qualquer parte | já foi instalado ou rodou? | urgente, ver abaixo |
| falha, "vai para produção" | o app usa a parte que falha? | alto até provar que não |
| falha, "só desenvolvimento" | o servidor de desenvolvimento fica aberto na rede (`--host`)? | médio; alto se fica |
| parada há 24 meses | está pronta ou foi largada? | sinal, não defeito |
| aposentada pelo autor | a mensagem indica substituta? | médio |
| roda script ao instalar | precisa mesmo (esbuild, workerd, sharp)? | alto se ninguém sabe por quê |

Abra o endereço da falha antes de dizer que ela afeta o projeto: muitas só valem em certo sistema ou configuração.

**Pacote malicioso** não se conserta atualizando. Não rode mais o projeto. Se já foi instalado, trate a máquina como invadida, nesta ordem:

1. Tire da rede (Wi-Fi e cabo), **sem desligar**, e guarde a prova.
2. **Não revogue tokens com ela ainda na rede:** há vírus que apaga a pasta pessoal quando o token roubado é revogado.
3. Com ela isolada e o vírus removido (peça ajuda profissional), revogue tokens e chaves e troque senhas a partir de outro aparelho.

## Consertar (só com o sim)

- "`npm audit fix` resolve": há versão corrigida dentro da faixa aceita. O comando instala pacotes e, no npm 11 ou antes, roda os scripts deles. Para ver antes, `npm audit fix --package-lock-only`, que muda só o lock; mostre o que mudou, depois `npm ci --ignore-scripts`, libere só os scripts necessários, testes e build.
- Nunca rode `npm audit fix --force`: troca versão fora da faixa e pode até voltar uma biblioteca para trás.
- "Trocar X para Y": compare com a versão atual. Se Y é mais velha, não troque.
- Script de instalação: no npm 12 ou mais novo, o script de dependência só roda se estiver aprovado em `allowScripts` no `package.json` (`npm approve-scripts <pacote>`). No npm 11 ou antes, o padrão é rodar. Se o app quebrou depois de atualizar o npm, veja isso, e aprove um por um, não `--all`.
- Contra pacote envenenado recém-publicado: `min-release-age=3` no `.npmrc` faz o npm ignorar versões com menos de 3 dias (só em npm recente; confira com `npm config get min-release-age`). Também segura correção recém-publicada: se o conserto não entrar, veja isso.
- Antes de sugerir substituta, confira no registro que ela existe e está viva.

## Entregue

```
Agir agora: [pacote e versão] - [o que pode acontecer aqui] - [conserto]
Pode esperar: [pacote] - [por quê]
Não avaliado: [o quê]
```

"Nenhuma falha" quer dizer nenhuma **conhecida e publicada** nessas versões, não que o projeto é seguro.
