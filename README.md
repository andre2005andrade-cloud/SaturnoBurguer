# Saturno Burger — website e plataforma de encomendas

Website espacial responsivo. O checkout recolhe dados do cliente, modalidade (recolha/entrega), método de pagamento e produtos.

## Infraestrutura necessária (Cloudflare Pages)
O frontend usa Pages Functions em `/functions/api/orders.js` e uma base de dados Cloudflare D1.

1. Criar uma base de dados D1 no Cloudflare.
2. Executar o conteúdo de `schema.sql` na consola D1.
3. Em Pages → Settings → Functions, associar a base de dados com binding **DB**.
4. Definir a variável **PUBLIC_SITE_URL** com o URL público do site.
5. Para pagamento online, criar uma conta Stripe e definir o segredo **STRIPE_SECRET_KEY** nas variáveis secretas do Pages. O checkout usa Stripe Checkout; métodos como cartão e MB WAY dependem dos métodos ativados e disponíveis na conta Stripe.
6. Fazer deploy do projeto no Cloudflare Pages. GitHub Pages não executa Pages Functions.

## Estado atual
- O endpoint regista encomendas com pagamento na entrega/recolha em D1.
- O fluxo de pagamento online cria uma sessão Stripe quando a chave está configurada.
- Ainda falta configurar D1, Stripe e os métodos de pagamento na conta do estabelecimento antes de aceitar encomendas reais.
- Os preços do catálogo no endpoint devem ser atualizados em conjunto com o menu do site.
- Antes de produção, acrescentar autenticação administrativa, política de privacidade, termos de venda, regras de entrega, notificações e validação operacional dos pedidos.

O número WhatsApp de contacto é +351 962 810 650.
