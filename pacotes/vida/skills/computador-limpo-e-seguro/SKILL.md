---
name: computador-limpo-e-seguro
description: "Disco cheio, limpeza, resto de programa, aviso ou janela dizendo que há vírus, programa suspeito e segurança do Wi-Fi de casa ou público. Use SEMPRE que a pessoa quiser liberar espaço, apagar algo do computador, ou perguntar se um aviso, programa ou rede é perigoso. Só apaga com o sim. Lentidão: computador-com-problema. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Computador limpo e seguro

**Nada é apagado sem a pessoa ver a lista e dizer sim.** "Pode limpar" autoriza procurar, não apagar. Arquivo apagado pode não voltar.

Comece já pelo caminho mais provável e diga a suposição. No máximo 2 perguntas, no fim.

## Espaço em disco

**Onde olhar**
- **Windows:** Configurações > Sistema > Armazenamento > Recomendações de limpeza (temporários, arquivos grandes ou sem uso, sincronizados com a nuvem, apps sem uso). Marque só o que reconhecer e então Limpar. Não conte com a Lixeira nesse botão: trate como definitivo e copie antes o que importa.
- **Mac:** Ajustes do Sistema > Geral > Armazenamento. O "i" de cada categoria mostra o que pesa.

**Armadilhas**
- Em Arquivos temporários do Windows podem aparecer "Downloads" (é a sua pasta de downloads) e "Instalações anteriores do Windows" (apagar tira a volta para a versão antiga). Não marque sem olhar.
- Sensor de Armazenamento pode apagar Lixeira e Downloads sozinho, conforme o ajuste. Confira antes de ligar.
- OneDrive, iCloud e Google Drive: apagar o arquivo "para liberar espaço" apaga também na nuvem. Use a opção de deixar só online ("Liberar espaço", "Remover Download"). No Google Drive isso depende do modo "transmitir"; no "espelhar", o arquivo ocupa o disco.
- O espaço só volta depois de esvaziar a Lixeira. Isso é outro sim.
- Backup de celular, vídeos e instaladores antigos costumam pesar. Só a pessoa sabe se ainda precisa.

**Mostre assim**, do mais seguro ao mais delicado, até 5 itens por vez:

| Item | Tamanho | O que é | Se apagar | Sugiro |
|---|---|---|---|---|

## Resto de programa

Jogo ou programa com projetos: ache e copie o save ou o projeto **antes** de desinstalar.

1. **Windows:** Configurações > Aplicativos > Aplicativos instalados > três pontos > Desinstalar. **Mac:** use o desinstalador do programa; sem ele, arraste para o Lixo.
2. Sobra em pasta de suporte pode guardar projetos e jogos salvos. Liste, confira se é mesmo do programa e pergunte.
3. Desinstalar não cancela assinatura.
4. Não use "limpador de registro" nem "otimizador".

## Programa suspeito ou vírus

Não abra para testar.

- **Windows:** Segurança do Windows > Proteção contra vírus e ameaças > verificação (ou análise) rápida. Persistindo, nas opções, a **verificação offline** do Microsoft Defender (reinicia o computador; não existe no Windows ARM). Antes, salve tudo; se o disco usa BitLocker, **suspenda-o** (Painel de Controle > Criptografia de Unidade de Disco BitLocker > Suspender proteção) e tenha em mãos a chave de recuperação (conta Microsoft ou TI), que o Windows pode pedir ao reiniciar. Sem ela, não rode. Depois, reative a proteção. O resultado fica no Histórico de proteção.
- **Mac:** veja Ajustes do Sistema > Geral > Itens de Início, extensões do navegador e, em Geral > Gerenciamento de Dispositivo, perfil que a pessoa não reconhece.

Sinais fortes: página mandando colar um comando no terminal ou na janela Executar para "provar que não é robô"; "atualização" vinda de um site; programa pago "crackeado"; aviso na tela com telefone de "suporte"; alguém pedindo para instalar acesso remoto.

**Já rodou, digitou senha ou deu acesso a alguém?** Não é mais limpeza. Primeiro dê os passos por escrito e peça para continuar no celular. Depois: desligar a internet do computador, trocar senhas em outro aparelho (e-mail primeiro), avisar o banco. Siga golpe-ou-invasao.

Nunca diga "está sem vírus". Diga o que foi conferido e o que não foi.

## Proteções que valem a pena

Atualização automática, antivírus do sistema e firewall ligados; disco criptografado (FileVault no Mac, BitLocker ou Criptografia do dispositivo no Windows; guarde a chave de recuperação fora do computador e nunca mande no chat); cópia dos arquivos em outro lugar. Não sugira desligar nenhuma.

## Wi-Fi

Dê o veredito primeiro: bom, aceitável ou fraco.

**Ver o tipo de segurança da rede conectada**
- **Windows:** no Terminal, `netsh wlan show interfaces`, linhas de autenticação e codificação. Peça só essas duas: o resto identifica a rede. Se negar acesso, veja Configurações > Privacidade e segurança > Localização, ou olhe a segurança na página do roteador.
- **Mac:** segure Option e clique no ícone do Wi-Fi na barra de menus; veja a linha Segurança.

| Aparece | O que fazer |
|---|---|
| WPA3 ou WPA2/WPA3 | bom |
| WPA2 com AES (CCMP) | aceitável; mude para WPA2/WPA3 se o roteador tiver |
| WPA, WPA/WPA2 misto, WEP, TKIP ou aberta | fraca: troque |

**Em hotel, café ou trabalho** a pessoa não mexe no roteador: rede aberta ou fraca, use a internet do celular para banco e senha.

**Em casa**, no aplicativo ou página do roteador, anote a configuração atual e então: atualização automática do roteador ligada; senha de administrador trocada (não é a do Wi-Fi); WPA3 ou WPA2/WPA3 com senha longa; nome de rede sem sobrenome nem apartamento. Avise: os aparelhos caem até reconectar e algum antigo pode não aceitar WPA3. Esconder o nome da rede e filtrar MAC não protegem. Roteador da operadora travado: ligue para ela.

## Se você tem acesso ao computador (Claude Code)

Nomes de arquivo, rede e conta são particulares: não vão para busca na internet. Meça sem apagar.

Mac, uma pasta por vez: `du -xhd 1 ~/Downloads | sort -rh | head -20` (também `~/Library/Caches`, `~/Library/Developer`, `~/Documents`, `~/Movies`). Desça só na maior. Se a soma não fecha com o disco, diga quanto não foi medido.

Windows (PowerShell, só lê; não testado aqui): `Get-ChildItem "$env:USERPROFILE\Downloads" -File | Sort-Object Length -Descending | Select-Object -First 20 Name,Length,LastWriteTime`

- Estar em pasta de cache não prova que é lixo. Abra e olhe.
- Antes de qualquer comando que apaga, mostre o que sairia: `brew cleanup -n` antes de `brew cleanup`; `docker system df` e `docker ps -a` antes de `docker system prune`, que remove os contêineres parados com o que foi gravado só dentro deles (pergunte de cada um); o tamanho de `~/.npm` antes de `npm cache clean --force`. Esses não passam pela Lixeira: diga isso e espere o sim.
- **Volumes do Docker guardam bancos de dados:** nunca use `--volumes` nem "Clean / Purge data".
- No resto, mande para a Lixeira, um caminho exato por vez, depois do sim: `trash "/caminho/exato"`. Sem curinga, sem `rm`, sem `sudo`.
- Programa suspeito no Mac: `spctl -a -vv "/Applications/Nome.app"` e `codesign -dv --verbose=2` no mesmo caminho. Aceito com a empresa certa é bom sinal, não garantia.
- Proteções no Mac: `fdesetup status; csrutil status; spctl --status`.

## Feche

Livre antes e depois; o que saiu, com o sim de cada item; o que está na Lixeira; o que não conferiu.

Menus conferidos em 24/12/2026 em support.apple.com e support.microsoft.com; mudam com a versão.
