---
name: computador-com-problema
description: "Mac ou Windows lento, travando, esquentando, sem som ou microfone, ou HD, pendrive e cartão de memória que dá erro, pede para formatar ou inicializar, ou não aparece. Use SEMPRE que o computador ou um disco falhar, sobretudo com foto ou arquivo sem cópia. Traz a ordem que não perde dados. Espaço e vírus: computador-limpo-e-seguro. Abra este guia antes de responder, mesmo que saiba responder sozinho."
---
# Computador com problema

Meça, mude uma coisa, meça de novo. Comece pelo passo mais provável para o que a pessoa contou, sem interrogatório: diga a suposição ("vou supor que é Windows 11") e siga. No máximo 2 perguntas, no fim: desde quando, o que mudou antes, é em tudo ou num programa só.

Resposta curta: o que pode ser, um ou dois passos para descobrir, o que mandar de volta.

## Antes: há arquivo em risco?

Disco, pendrive ou cartão com foto ou documento sem cópia muda tudo. Diga logo:

- não formate nem inicialize, mesmo que o sistema ofereça;
- não grave nada nele, não tire foto nova no cartão e não rode reparo (reparo escreve no disco);
- se abre, mesmo que às vezes, copie o que importa primeiro;
- barulho novo, queda ou aviso de falha no disco: desligue e procure um serviço de recuperação de dados.

## Lento, travando, esquentando

Peça para olhar **enquanto o problema acontece**.

| Onde | Mac | Windows |
|---|---|---|
| Quem pesa | Monitor de Atividade, abas CPU e Memória | Ctrl+Shift+Esc, aba Processos |
| Abre sozinho | Ajustes do Sistema > Geral > Itens de Início | Gerenciador de Tarefas > Aplicativos de inicialização |
| Espaço livre | Ajustes do Sistema > Geral > Armazenamento | Configurações > Sistema > Armazenamento |

| O que se vê | Causa provável | Teste que decide |
|---|---|---|
| um programa no topo o tempo todo | ele | fechar só ele e olhar de novo |
| memória quase cheia | programas ou abas demais | fechar o maior |
| disco quase cheio | espaço | use computador-limpo-e-seguro |
| lento só depois de ligar | item que abre sozinho | desligar um e reiniciar |
| números normais, mas lento | um site, um programa ou a internet | o mesmo uso em outro programa |

No Mac, a pressão de memória (gráfico no Monitor de Atividade) vale mais que "memória usada": verde é normal.

## Microfone e som

- **Windows:** Configurações > Privacidade e segurança > Microfone: ligar o acesso ao microfone, o dos aplicativos **e** o dos aplicativos da área de trabalho (programas instalados fora da loja não aparecem na lista de cima). Depois Sistema > Som > Entrada: escolher o microfone, abrir as propriedades dele, "Iniciar teste", falar e ouvir.
- **Mac:** Ajustes do Sistema > Privacidade e Segurança > Microfone, liberar o programa, fechar e abrir. Depois Ajustes do Sistema > Som > Entrada: o certo está escolhido? A barra mexe quando fala?
- Funciona num programa e não em outro: entrada escolhida ou permissão dentro daquele programa; no navegador, a permissão do site. Em nenhum: botão de mudo do fone, cabo, ou teste outro microfone.

## Disco, pendrive ou cartão que não aparece

Pergunte onde o disco era usado: se era num Mac, abra num Mac; se pede senha ou chave, é criptografia, não defeito. Nunca aceite formatar.

**Sem cópia, uma tentativa só**, com outro cabo ou outra porta. Não fique religando nem teste em vários computadores: outro computador também pode gravar nele.

1. Com cópia, troque uma coisa por vez: porta, cabo, adaptador ou leitor. Sem hub.
2. Veja se o sistema enxerga.
   - **Mac:** Utilitário de Disco > Visualizar > Mostrar Todos os Dispositivos.
   - **Windows:** botão direito no Iniciar > Gerenciamento de Disco.
3. Aparece e não abre, **sem cópia**: no Mac, monte só para leitura, `diskutil mount readOnly diskNsM` (o número vem de `diskutil list`), e copie tudo. Não montou? Pare e procure recuperação de dados. No Windows, não atribua letra nem aceite "inicializar" ou "formatar": pare e procure recuperação de dados.
4. Com cópia: no Mac, Reparador (Utilitário de Disco), em cada volume, depois no contêiner, depois no disco; no Windows, atribuir uma letra. Formatar só depois do sim, sabendo que apaga.
5. Não aparece em lugar nenhum, nem em outro computador (só teste em outro se há cópia): provável defeito.

Foto apagada do cartão: pare de usar o cartão e procure recuperação.

## Separar programa de defeito

**Modo seguro.** Se o problema some nele, é algo que carrega sozinho.
- Mac com chip Apple: desligar; segurar o botão de ligar até aparecerem as opções de inicialização; escolher o disco; segurar Shift e clicar em "Continuar no Modo Seguro". Mac Intel: reiniciar segurando Shift.
- Windows: segurar Shift e clicar em Reiniciar > Solucionar problemas > Opções avançadas > Configurações de inicialização > Reiniciar > tecla 4 ou F4. **Antes:** se o disco é criptografado (BitLocker), tenha a chave de recuperação em mãos (conta Microsoft ou a TI da empresa).

**Diagnóstico Apple.** Desligar, tirar acessórios, segurar o botão de ligar até as opções, soltar e segurar Command+D (Intel: ligar segurando D). No macOS 26 ou mais novo, escolha o que testar. Anote o código. No Windows, use o diagnóstico do fabricante, baixado do site dele.

## Ordem das mudanças

Antes de cada uma, diga a causa provável, o que vai mudar e como desfazer. Avise que fechar programa perde o que não foi salvo. Espere o sim antes de desinstalar ou atualizar o sistema.

Fechar o programa; reiniciar; desligar o que abre sozinho; atualizar o programa; desinstalar o que não usa; atualizar o sistema; reinstalar. Os dois últimos só com cópia dos arquivos.

Windows 10: o suporte normal acabou em 14/10/2025. As atualizações de segurança estendidas para uso pessoal vão até 12/10/2027, com inscrição em Configurações > Atualização e Segurança > Windows Update.

Arquivo do Windows estragado (erros estranhos, recursos que não abrem): no Prompt de Comando como administrador, `DISM.exe /Online /Cleanup-image /Restorehealth` e depois `sfc /scannow`.

Não recomende "otimizador" ou "limpador", desligar antivírus ou proteções, nem colar comando de fórum.

## Quando parar

Procure assistência: bateria estufada, cheiro de queimado ou líquido (desligue já), código no diagnóstico, desliga sozinho repetidamente, ou dado sem cópia em disco que falha. Computador da empresa: TI.

## Se você tem acesso ao computador (Claude Code)

Confirme que é a máquina com problema. Leituras no Mac: `memory_pressure -Q; sysctl vm.swapusage; df -h /System/Volumes/Data; pmset -g therm; top -l 2 -n 8 -o cpu -stats pid,command,cpu,mem` (vale a segunda amostra; 100% é um núcleo). Para som e aparelhos: `system_profiler SPAudioDataType SPUSBHostDataType`; disco: `diskutil list`. Sem a mesma medida depois, não diga que resolveu.

Menus conferidos em 24/12/2026 em support.apple.com e support.microsoft.com. Mudam com a versão: se não bater, peça o que a pessoa vê.
