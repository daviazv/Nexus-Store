# Nexus Store

Fiz uma loja open source de produtos digitais onde você navega pelo catálogo, coloca itens no carrinho e compra por PIX. Pelo painel dá para cadastrar produtos e categorias e acompanhar os pedidos. Também tem atendimento por tickets e um assistente de IA opcional para responder dúvidas.

O projeto usa Next.js, TypeScript e MongoDB. O visual foi reconstruído a partir das páginas e capturas da [loja de referência](https://nexusstorekkkkkkk.sharpify.online/).

**[Ver as capturas](#capturas-de-tela)**

> As capturas mostram uma prévia temporária com produtos fictícios identificados como **DEMO**. Nela, a aprovação do pedido foi simulada sem gerar cobrança. O catálogo de produção começa vazio e deve ser preenchido pelo painel.

## Créditos e plataformas usadas

- **[ZPay](https://zpaysolution.com/)** — sistema de pagamentos via PIX.
- **[Kafox](https://kafox.dev/)** — IA usada no assistente virtual de atendimento.
- **[CodeNexus](https://discord.gg/codenexus)** — comunidade de desenvolvedores que organiza o evento.

## Capturas de tela

### Página inicial no desktop

![Página inicial da Nexus Store em desktop](docs/screenshots/desktop-home.png)

| Catálogo | Produto |
| --- | --- |
| [![Catálogo em desktop](docs/screenshots/desktop-catalog.png)](docs/screenshots/desktop-catalog.png) | [![Produto em desktop](docs/screenshots/desktop-product.png)](docs/screenshots/desktop-product.png) |

| Carrinho | Checkout |
| --- | --- |
| [![Carrinho em desktop](docs/screenshots/desktop-cart.png)](docs/screenshots/desktop-cart.png) | [![Checkout em desktop](docs/screenshots/desktop-checkout.png)](docs/screenshots/desktop-checkout.png) |

Mais capturas: [pagamento de teste](docs/screenshots/desktop-payment-demo.png) · [pedido confirmado](docs/screenshots/desktop-payment-success.png) · [atendimento](docs/screenshots/desktop-support.png) · [página inicial no celular](docs/screenshots/mobile-home.png).

## O que está no projeto

- Catálogo responsivo com busca, categorias, ordenação, cartões de produto e carrinho lateral.
- Painel `/ctrl` para administrar produtos, categorias, pedidos e clientes.
- Checkout PIX integrado à [Z.PAY](https://zpaysolution.com/docs), com consulta de status e webhook.
- Atendimento por tickets em `/support` e organização da equipe em `/ctrl/support`.
- Assistente virtual opcional via [Kafox](https://kafox.dev/docs).

## Executar localmente

Requer Node.js e MongoDB.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Configure ao menos `MONGODB_URI`, `ADMIN_PASSWORD` e `JWT_SECRET` em `.env.local`. Abra `http://localhost:3000/ctrl` para cadastrar categorias e produtos. O projeto não inclui produtos fictícios no banco de produção.

Para aceitar pagamentos reais, configure `ZPAY_CLIENT_ID`, `ZPAY_CLIENT_SECRET` e `ZPAY_WEBHOOK_SECRET` e cadastre o webhook HTTPS em `/api/payment/webhook`. Sem essas credenciais, o checkout não cria um PIX real. Para ativar o assistente virtual, configure `KAFOX_API_KEY`.

```bash
npm run build
npm run start
```

## Estrutura

```text
src/app/         Páginas e rotas da API
src/components/  Interface da loja
src/config/      Identidade e navegação
src/lib/         Banco, autenticação, pagamentos e modo de prévia
src/types/       Tipos compartilhados
docs/screenshots/ Capturas da prévia de demonstração
```

O modo de demonstração da prévia só ativa com variáveis de ambiente específicas; seus produtos e imagens de teste ficam fora deste repositório. Para publicar a loja para outras pessoas, configure uma hospedagem Node.js, MongoDB, as chaves dos serviços e uma URL pública própria.
