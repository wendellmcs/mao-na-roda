<img src="icone.png" width="96" alt="">

# Mão na Roda

Nove guias em português que ajudam o Claude em tarefas comuns de quem vive e trabalha no Brasil. Você pede do seu jeito, e o Claude abre o guia certo quando reconhece o assunto.

| Pacote | Guia | Para quê |
|---|---|---|
| **Vida** | `golpe-ou-invasao` | Saber se é golpe e o que fazer se você caiu |
| | `ler-contrato` | Entender aluguel, academia, curso ou serviço antes de assinar ou sair |
| | `privacidade-lgpd` | Dados pessoais, vazamento e LGPD |
| | `arquivos-sem-enviar` | Arrumar PDF, foto e planilha sem subir em site desconhecido |
| **Trabalho** | `orcamento` | Quanto cobrar pelo seu serviço |
| | `aparecer-no-google` | Fazer o negócio aparecer no Google e no Maps |
| **Projetos** | `destravar-projeto` | Tirar um app, site ou automação da ideia |
| | `identidade-visual` | Cores, contraste, fontes e registro de marca |
| | `instalar-com-seguranca` | Conferir se uma extensão de IA é segura |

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
```

## Experimente

- "me ligaram dizendo que era do banco e pediram pra instalar um app. instalei, e agora?"
- "quanto cobro pra pintar um apê de 2 quartos? levo 5 dias"
- "achei um MCP no GitHub pra ligar o Claude na minha planilha. é seguro instalar?"

## O que foi testado, e o que não foi

- **Testado no Claude Code:** cada guia foi comparado com o Claude sem ele. No Haiku, o modelo mais leve, todos ajudaram. No Sonnet o ganho foi pequeno, e em 6 dos 9 foi zero.
- **Nem sempre o guia abre:** na última medida no Haiku, ele abriu em 38 de 43 pedidos.
- **Não testado:** uso no chat, no celular e no VS Code, e uso por outras pessoas.
- **Segurança:** a revisão foi feita por um agente de IA, não por advogado nem por empresa de segurança.

Os números completos, inclusive os ruins, estão em [NOTAS.md](NOTAS.md). A origem de cada ideia está em [ORIGENS.md](ORIGENS.md).

## Antes de confiar

Os guias orientam e podem errar. Não substituem advogado, contador nem o atendimento do seu banco. Se um golpe está acontecendo agora, ligue primeiro para o banco. Leis e prazos foram conferidos em 24/12/2026 e podem mudar.

Eles não coletam nenhum dado. Não cole senha, código ou CPF na conversa.

Achou um erro? [Abra uma issue](https://github.com/wendellmcs/mao-na-roda/issues), sem dados pessoais. Licença MIT.
