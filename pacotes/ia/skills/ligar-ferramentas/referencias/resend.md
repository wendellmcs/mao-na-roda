# Resend

- **Serve para:** o app mandar e-mail (confirmação, recibo, aviso) e ver por que um não chegou. Servidor oficial.
- **Não use:** para a sua caixa de e-mail pessoal (veja `google-workspace.md`).
- **claude.ai:** conector "Resend" no diretório.
- **Claude Code:**
  ```sh
  claude mcp add --transport http resend https://mcp.resend.com/mcp
  ```
  Depois `/mcp`, resend, login no navegador. Há também o plugin `resend@claude-plugins-official`, com as instruções da empresa.
- **Acessa:** a conta do Resend: envia e-mail de verdade e mexe em domínios e contatos.
- **Custo:** grátis até 3.000 e-mails por mês, 100 por dia, 3 domínios; pago a partir de US$ 20 por mês.
- **Licença:** serviço com termos do Resend; o repositório é MIT.
- **Risco:** envio não volta: mostre destinatário, assunto e texto e espere o sim. Lista só para quem aceitou receber, com opção de sair. Para enviar do seu endereço, confirme o domínio no painel.
- **Fonte:** resend.com/docs/mcp-server e resend.com/pricing
