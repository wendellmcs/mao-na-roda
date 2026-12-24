---
name: consertar-claude-no-chrome
description: "Claude no Chrome que não conecta no Claude Code. Use SEMPRE que aparecer 'Browser extension is not connected', 'No browsers are connected', 'Receiving end does not exist' ou 'Not detected', o Claude não achar o navegador, as ferramentas do navegador sumirem ou o Chrome parar no meio da tarefa. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Consertar o Claude no Chrome

Do mais simples ao mais trabalhoso, um passo por vez, testando depois de cada um. O teste tem duas partes: pedir a lista de abas e repetir a ação que falhou. Comece respondendo com o passo que o erro indica, sem interrogatório.

## 0. Pode funcionar nesta montagem?

Se não, nenhum conserto adianta. Precisa de:

- plano pago direto da Anthropic (Pro, Max, Ultra, Team ou Enterprise) e login com `/login`;
- **não** funciona com chave de API, token do `claude setup-token`, Amazon Bedrock, Google Cloud, Microsoft Foundry nem WSL;
- extensão Claude 1.0.36 ou mais nova;
- em empresa, o administrador pode ter desligado (retenção zero de dados e algumas políticas desligam): `/chrome` avisa.

A documentação do Claude Code aceita Chrome, Edge e outros baseados em Chromium (Brave, Arc, Opera, Vivaldi). A ajuda da extensão diz que o suporte é só no Google Chrome. Se falhar em outro navegador, teste no Chrome.

## 1. O erro diz onde olhar

| O que aparece | Causa provável | Faça |
|---|---|---|
| "Receiving end does not exist", ou parou depois de um tempo parado | a extensão dormiu | passo 2 |
| "No tab available" | não há aba pronta | peça uma aba nova |
| trava sem erro | caixa de aviso da página (alerta, confirmação) aberta | a pessoa fecha a caixa |
| "Browser extension is not connected" | extensão ausente ou desligada, conta ou organização diferente, ou rede bloqueando | passos 3 e 4 |
| "No browsers are connected" | Chrome fechado ou sem login na mesma conta, ou rede | passos 3 e 4 |
| "Not detected" em `/chrome` | extensão ausente ou desligada; na primeira vez, Chrome ainda não reiniciado | passo 3 |
| as ferramentas nem aparecem | desligadas nesta sessão | veja abaixo |

**Ferramentas sumidas:** rode `/chrome` e leia a linha `Status`. Ligado e mesmo assim sem ferramentas: procure em `/permissions` uma regra que negue `mcp__claude-in-chrome` (mostre a regra, pergunte se foi posta de propósito e só tire com o sim; se veio da empresa, quem decide é o administrador). Desligado em `/mcp`: ligue lá. Nunca ligado: `claude --chrome`, ou ligue por padrão em `/chrome` (gasta mais contexto). Um arquivo de configuração do projeto não consegue ligar o Chrome, de propósito.

## 2. Reconectar

`/chrome`, "Reconnect extension". Em versões anteriores à 2.1.290 isso não reiniciava uma conexão que falhou: atualize o Claude Code.

## 3. O básico

**Acabou de ligar a integração pela primeira vez?** Vá direto ao passo 5: feche e abra o Chrome. É a causa mais provável.

Chrome aberto; em `chrome://extensions`, a extensão Claude instalada e ligada (desligar e ligar acorda); `claude --version` atualizado. Vários navegadores ligados: escolha o certo em `/chrome`.

## 4. Mesma conta e organização

A mesma conta não basta: a organização também precisa bater. `/status` mostra a do Claude Code, na linha "Organization". Para trocar a da extensão é preciso sair e entrar, e **sair apaga os atalhos e tarefas agendadas dela**: avise antes e deixe por último. Quem faz o login é a pessoa.

## 5. Reiniciar os dois

Feche o Chrome de verdade (no Mac, Cmd+Q; fechar a janela não encerra) e o Claude Code. Abra o Chrome, espere, abra o Claude Code. Na primeira vez que se liga o navegador, o Chrome só lê o arquivo de conexão ao iniciar.

Antes, avise: formulário não enviado se perde, e esta conversa encerra. Diga o que já foi testado e como voltar: `claude --continue --chrome` na mesma pasta.

## 6. Arquivo de conexão (só leitura)

Nome: `com.anthropic.claude_code_browser_extension.json`.

- Mac: `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/`
- Linux: `~/.config/google-chrome/NativeMessagingHosts/`
- Windows: registro, `HKCU\Software\Google\Chrome\NativeMessagingHosts\`

Edge e Brave usam a pasta ou chave do próprio navegador.

```sh
ls -l ~/Library/Application\ Support/Google/Chrome/NativeMessagingHosts/
```

- Falta o arquivo e a conexão falha: ligue o Chrome de novo em `/chrome` e repita o passo 5.
- Abra o arquivo e confira com `ls` se o programa do campo `path` existe. Se não existe, atualize ou reinstale o Claude Code e repita.
- Há também `com.anthropic.claude_browser_extension.json`, do aplicativo Claude para computador. Há relatos de conflito entre os dois, não confirmados na documentação oficial. Só se tudo acima falhou, e com o sim: renomeie o do aplicativo para terminar em `.desligado`, reinicie e teste. Não resolveu, devolva o nome. Resolveu, diga que ficou desligado e como voltar, porque o aplicativo pode perder o acesso ao Chrome.

Não apague esses arquivos e não encerre processo que você não abriu.

## 7. Ainda falha

- Rede de empresa, proxy ou lista de IPs: o Claude Code precisa alcançar `bridge.claudeusercontent.com`. Aí quem resolve é a TI.
- Windows, erro `EADDRINUSE`: feche outras sessões do Claude Code que usem o Chrome e reinicie.
- Extensão em vários perfis do Chrome: deixe ligada só no que você usa.
- Nada resolveu: `/feedback` no Claude Code ou o suporte da Anthropic, com a mensagem exata, a versão e o que foi testado.

Entregue: o que o erro dizia, o que resolveu (ou não) e o que a pessoa precisa fazer com as próprias mãos.

Fontes, lidas em 24/12/2026: code.claude.com/docs/en/chrome e support.claude.com/en/articles/12012173.
