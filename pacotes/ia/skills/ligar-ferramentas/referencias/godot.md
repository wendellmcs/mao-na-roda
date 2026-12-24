# Godot

- **Serve para:** rodar um jogo feito no Godot, ler os erros e montar cenas.
- **Não use:** em jogo simples de navegador: HTML e JavaScript bastam.
- **claude.ai:** não há como ligar ao Godot do seu computador. O Claude escreve os scripts e você cola.
- **Claude Code, sem servidor (tente primeiro):** com o Godot instalado, o próprio terminal roda o projeto:
  ```sh
  godot --headless --path <pasta do projeto> --quit-after 60
  ```
  Sem tela, e os erros saem no texto. No Mac o programa costuma estar em `/Applications/Godot.app/Contents/MacOS/Godot`.
- **Com servidor** (Node 18 ou mais novo):
  ```sh
  claude mcp add --scope local godot -- npx -y @coding-solo/godot-mcp@0.1.1
  ```
  Se não achar o Godot, acrescente `-e GODOT_PATH=<caminho>` depois de `godot`.
- **Acessa:** grava cenas no disco e executa o código do projeto.
- **Custo e licença:** gratuito, MIT. Projeto de terceiros.
- **Risco:** a 0.1.1 (fevereiro de 2026) não tem a correção de abril que impede executar script do projeto ao criar nó. Só rode projeto seu ou já lido, e prefira o terminal. Salve no git antes.
- **Estado:** o servidor está sem atualização desde abril de 2026. Se falhar com um Godot novo, fique com o terminal.
- **Fonte:** github.com/Coding-Solo/godot-mcp e docs.godotengine.org (command line tutorial)
