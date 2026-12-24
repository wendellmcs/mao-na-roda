<img src="icone.png" width="96" alt="">

# Mão na Roda

47 guias em português que ajudam o Claude em tarefas comuns de quem vive, trabalha e cria no Brasil. Você pede do seu jeito, e o Claude abre o guia certo quando reconhece o assunto.

São 6 pacotes. **Instale só os que você usa:** a lista de guias ocupa um pouco de cada conversa.

### Vida

| Guia | Para quê |
|---|---|
| `golpe-ou-invasao` | Saber se é golpe e o que fazer se você caiu |
| `ler-contrato` | Entender aluguel, academia, curso ou serviço antes de assinar ou sair |
| `privacidade-lgpd` | Dados pessoais, vazamento e LGPD |
| `arquivos-sem-enviar` | Arrumar PDF, foto e planilha sem subir em site desconhecido |
| `ler-documento` | Transformar PDF, Word, PowerPoint e Excel em texto |
| `checar-fato` | Conferir se uma notícia ou afirmação é verdade |
| `decisao-dificil` | Decidir algo caro ou difícil de desfazer |
| `conversa-dificil` | Ensaiar uma conversa tensa |
| `professor` | Aprender um assunto passo a passo |
| `computador-com-problema` | Achar por que o Mac ou o Windows está lento ou falhando |
| `computador-limpo-e-seguro` | Liberar espaço e conferir programa ou Wi-Fi |
| `rodar-no-mac` | Rodar no Mac um jogo ou programa do Windows |

### Trabalho

| Guia | Para quê |
|---|---|
| `orcamento` | Quanto cobrar pelo seu serviço |
| `escopo-de-projeto` | Proposta, o que entra, o que fica fora e pedido a mais |
| `validar-ideia` | Saber se alguém pagaria antes de construir |
| `pagina-de-venda` | Escrever ou consertar a página do seu serviço |
| `aparecer-no-google` | Fazer o negócio aparecer no Google e no Maps |
| `carreira` | Currículo, LinkedIn e entrevista, sem inventar nada |
| `relatorio-tecnico` | Relatório ou parecer a partir do que foi visto |
| `reuniao-em-acoes` | Transformar a reunião em decisões, tarefas e prazos |
| `conciliar-extrato` | Comparar o extrato com a sua planilha |
| `aprovar-em-lote` | Aprovar ou rejeitar muitos itens com comentário |
| `texto-claro` | Deixar o texto claro e sem jeito de IA |

### Projetos

| Guia | Para quê |
|---|---|
| `destravar-projeto` | Tirar um app, site ou automação da ideia |
| `desenhar-tela` | Desenhar o caminho e um protótipo antes de programar |
| `identidade-visual` | Cores, contraste, fontes e registro de marca |
| `gerar-icones` | Ícones de app, extensão e site |
| `estudar-app` | Aprender com um app que você admira, sem copiar |
| `achar-api` | Achar uma API pública e gratuita |
| `instalar-com-seguranca` | Conferir se uma extensão de IA é segura |

### Programar

| Guia | Para quê |
|---|---|
| `entender-codigo` | Entender o projeto que a IA fez |
| `sair-do-loop` | Achar a causa de um defeito que sempre volta |
| `achar-variantes` | Achou um defeito, procurar os iguais |
| `rede-de-testes` | Testar o que não pode quebrar |
| `auditar-dependencias` | Risco dos pacotes npm do projeto |
| `modelo-de-dados` | Desenhar as tabelas e mudar o banco sem perder dados |
| `docs-atuais` | Usar a documentação atual de uma biblioteca |
| `app-fora-do-ar` | Conduzir uma queda e avisar os usuários |
| `publicar-worker` | Publicar na Cloudflare e voltar versão |
| `logs-cloudflare` | Ler os erros de um app na Cloudflare |

### IA

| Guia | Para quê |
|---|---|
| `ligar-ferramentas` | Ligar Excel, Gmail, Figma, Stripe, n8n e outros ao Claude |
| `achar-ferramenta` | Achar a ferramenta certa, ou nenhuma |
| `passar-o-bastao` | Continuar o trabalho em outra conversa |
| `revisar-agentes` | Achar os erros que o Claude Code repete |
| `consertar-claude-no-chrome` | Fazer o Claude Code voltar a falar com o Chrome |

### Telefonia

| Guia | Para quê |
|---|---|
| `chamado-n1` | Triagem, resposta e escalonamento de chamado |
| `diagnostico-voip` | Achar por que a ligação caiu ou ficou muda |

## Instalar

**No claude.ai, pelo computador**

1. Abra [claude.ai/customize/plugins](https://claude.ai/customize/plugins).
2. Clique em **Add** e depois em **Add marketplace**.
3. Digite `wendellmcs/mao-na-roda` e instale os pacotes que quiser.

Pela [documentação](https://claude.com/docs/plugins/overview), os guias dos pacotes também valem no chat do celular. Em conta de empresa, quem administra pode bloquear a instalação.

**No VS Code:** digite `/plugins`, abra a aba **Marketplaces**, adicione `wendellmcs/mao-na-roda` e instale na aba **Plugins**.

**No Claude Code, pelo terminal:**

```
/plugin marketplace add wendellmcs/mao-na-roda
/plugin install mao-na-roda-vida@mao-na-roda
/plugin install mao-na-roda-trabalho@mao-na-roda
/plugin install mao-na-roda-projetos@mao-na-roda
/plugin install mao-na-roda-programar@mao-na-roda
/plugin install mao-na-roda-ia@mao-na-roda
/plugin install mao-na-roda-telefonia@mao-na-roda
```

## Experimente

- "me ligaram dizendo que era do banco e pediram pra instalar um app. instalei, e agora?"
- "quanto cobro pra pintar um apê de 2 quartos? levo 5 dias"
- "achei um MCP no GitHub pra ligar o Claude na minha planilha. é seguro instalar?"

## O que foi testado, e o que não foi

- **Testado no Claude Code, no modelo mais leve (Haiku):** os 47 guias foram comparados com o Claude sem eles. O ganho médio dos 38 guias mais novos é pequeno, e alguns empataram ou perderam. No Sonnet só os 9 primeiros foram medidos, e em 6 deles o ganho foi zero.
- **O guia certo abre sozinho quase sempre no Claude Code; no chat não medimos:** no Haiku, com pedidos novos, abriu em 140 de 141 vezes no Claude Code, com o lembrete do pacote. No chat do claude.ai e no celular o lembrete não roda e só as descrições contam. Não medimos dentro do chat; num teste só com as descrições, feito no Claude Code, abriu em 40 de 47. Para garantir, peça pelo nome: "use o guia checar-fato".
- **Às vezes abre sem precisar:** em 3 de 45 pedidos que não eram de guia nenhum, um guia abriu mesmo assim. O custo é o Claude ler um guia à toa.
- **Não testado:** uso de verdade no chat, no celular, no VS Code, no Cowork e no Windows, os seis pacotes instalados ao mesmo tempo e uso por outras pessoas.
- **Segurança:** a revisão foi feita por agentes de IA, não por advogado nem por empresa de segurança.

Os números completos, inclusive os ruins, estão em [NOTAS.md](NOTAS.md). A origem de cada ideia está em [ORIGENS.md](ORIGENS.md).

## Antes de confiar

Os guias orientam e podem errar. Não substituem advogado, contador nem o atendimento do seu banco. Se um golpe está acontecendo agora, ligue primeiro para o banco. Leis e prazos foram conferidos em 24/12/2026 e podem mudar.

Eles não coletam nenhum dado. Não cole senha, código ou CPF na conversa.

No Claude Code e no Cowork, cada pacote roda um único comando quando a conversa começa: um `echo`, que só mostra ao Claude um lembrete fixo para abrir o guia certo. Ele não lê arquivo, não usa a internet e não grava nada. O texto está em `pacotes/<pacote>/hooks/hooks.json`, e o conferidor deste repositório, o script que barra o que não pode entrar, recusa qualquer outro comando ali.

Achou um erro? [Abra uma issue](https://github.com/wendellmcs/mao-na-roda/issues), sem dados pessoais. Licença MIT.
