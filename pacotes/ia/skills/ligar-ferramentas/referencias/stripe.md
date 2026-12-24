# Stripe

- **Serve para:** consultar e criar clientes, produtos, preços, cobranças e assinaturas, e buscar na documentação. Servidor oficial.
- **Não use:** se você só recebe Pix ou boleto pelo seu banco, ou só quer ler a documentação.
- **claude.ai:** conector "Stripe" no diretório.
- **Claude Code:**
  ```sh
  claude mcp add --transport http stripe https://mcp.stripe.com/
  ```
  Depois `/mcp`, stripe.
- **Permissão:** na tela de autorização marque só o ambiente de teste (sandbox) e o mínimo. Conta real só quando a tarefa pedir.
- **Login:** vence em 14 dias. Sem navegador, use "agent API key". A partir de 11/01/2027 o servidor não aceita mais a chave secreta comum nem chave restrita que não seja de agente.
- **Acessa:** a conta inteira que você autorizar, inclusive mover dinheiro.
- **Custo:** o servidor não tem preço à parte indicado; valem as taxas da Stripe. **Licença:** termos da Stripe; repositório MIT.
- **Risco:** cobrar, devolver, cancelar assinatura ou mudar preço na conta real: só com o sim, dizendo valor e de quem. Nome e descrição de cliente são texto de terceiros.
- **Fonte:** docs.stripe.com/mcp
