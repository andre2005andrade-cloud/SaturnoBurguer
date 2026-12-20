# Saturno Burger — website e plataforma de encomendas

Website responsivo com identidade espacial, menu ligado ao catálogo D1, checkout, gestão de encomendas e painel administrativo.

## Arquitetura e opções gratuitas
- Cloudflare Pages + Pages Functions: alojamento do site e API, com plano gratuito sujeito aos limites atuais.
- Cloudflare D1: base de dados SQL com quota gratuita; só é necessário criar a base e associar o binding quando quisermos ativar os pedidos.
- Telegram Bot API (opcional): notificações de novas encomendas sem custo de utilização. Requer TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID.
- Stripe Checkout (opcional): sem mensalidade padrão, mas com comissões por transação. Requer STRIPE_SECRET_KEY e STRIPE_WEBHOOK_SECRET.
- Não é necessário contratar um serviço de email para a primeira versão.
- Os limites e condições dos planos gratuitos podem mudar; confirmar sempre no painel e documentação dos fornecedores.

## Deploy
Publicar o repositório no Cloudflare Pages ligado ao GitHub, com a raiz do projeto na pasta principal. GitHub Pages não executa Pages Functions.

### Configuração inicial (quando decidirmos ativar a base de dados)
1. Criar uma base de dados D1 na Cloudflare.
2. Executar todo o ficheiro schema.sql. Cria as tabelas orders e products e insere o catálogo inicial.
3. Em Pages → Settings → Functions → D1 database bindings, associar a base de dados ao binding DB.
4. Definir PUBLIC_SITE_URL com o URL público completo do site.
5. Criar os segredos ADMIN_PASSWORD (palavra-passe forte) e SESSION_SECRET (segredo aleatório longo, idealmente 32 bytes ou mais).
6. Fazer novo deploy para aplicar as variáveis e o binding.

### Painel administrativo
- Endereço: /admin/
- Login com ADMIN_PASSWORD; a sessão é assinada no servidor e guardada num cookie HttpOnly, Secure e SameSite=Lax.
- Lista as últimas 200 encomendas, permite alterar estados e gerir produtos/preços.
- As APIs administrativas exigem sessão válida. Nunca colocar segredos no JavaScript do browser.

### Pagamentos online (opcional)
1. Criar/validar a conta Stripe e ativar os métodos pretendidos.
2. Definir STRIPE_SECRET_KEY.
3. Criar um webhook para https://TEU-DOMINIO/api/stripe-webhook com os eventos checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed e checkout.session.expired.
4. Guardar o segredo de assinatura em STRIPE_WEBHOOK_SECRET.
5. Testar primeiro em modo de teste Stripe.
O endpoint só cria pedidos online se a configuração Stripe estiver presente. O webhook valida a assinatura antes de atualizar o pagamento.

### Notificações Telegram (opcional e gratuito)
1. Criar um bot através do BotFather e iniciar uma conversa com ele (ou adicioná-lo ao grupo de operação).
2. Obter o ID do chat e definir TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID como segredos.
3. A API envia uma notificação resumida quando é criada uma encomenda com pagamento na entrega/recolha.

## Endpoints
- POST /api/orders — cria encomenda; preços lidos do catálogo D1 no servidor.
- GET /api/products — catálogo público ativo.
- POST /api/admin/login e POST /api/admin/logout — sessão administrativa.
- GET/PATCH /api/admin/orders — consultar e atualizar estados.
- GET/POST/PATCH/DELETE /api/admin/products — gerir catálogo.
- POST /api/stripe-webhook — confirmação segura de eventos Stripe.

## Estados de encomenda
pending, confirmed, preparing, ready, out_for_delivery, completed, cancelled.

## Antes de aceitar encomendas reais
- Criar D1, executar o schema e configurar os segredos.
- Confirmar produtos, preços, ingredientes, horário, zonas de entrega, taxas e tempos de preparação. Os valores do catálogo inicial são indicativos.
- Testar encomenda, painel, notificações e pagamentos.
- Preencher os dados legais do responsável pelo tratamento e publicar informação de privacidade e termos de venda/entrega adequados.
- Definir procedimentos para cancelamentos, reembolsos, indisponibilidade e contacto com o cliente.
- Restringir o acesso administrativo e usar uma palavra-passe forte.

O número de contacto/WhatsApp indicado para o estabelecimento é +351 962 810 650.