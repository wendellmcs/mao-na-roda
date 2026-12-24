# Figma

- **Serve para:** ler telas, cores, espaços e componentes de um arquivo do Figma e transformar em código. É o servidor oficial do Figma.
- **Não use:** se não há arquivo no Figma. Para uma tela só, exportar a imagem costuma bastar.
- **claude.ai:** conector "Figma" no diretório.
- **Claude Code:** o Figma recomenda o plugin, que traz o servidor e as instruções dele:
  ```sh
  claude plugin install figma@claude-plugins-official
  ```
  Só o servidor: `claude mcp add --transport http figma https://mcp.figma.com/mcp`, depois `/mcp`, figma, Authenticate.
- **Acessa:** os arquivos que a sua conta vê. Também escreve neles: só com o sim.
- **Custo:** lugar View ou Collab, e plano Starter, têm até 20 leituras por mês. Lugar Dev em plano pago: 200 por dia (600 no Enterprise). Lugar Full: milhares por dia. Algumas ferramentas de geração gastam créditos de IA do Figma.
- **Licença:** serviço com termos do Figma.
- **Risco:** cada leitura conta no limite: copie o link do quadro exato, não do arquivo inteiro. O código devolvido é ponto de partida: adapte ao que o projeto usa.
- **Fonte:** developers.figma.com/docs/figma-mcp-server (remote-server-installation e rate-limits-access)
