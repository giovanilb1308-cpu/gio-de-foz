# Publicação do site Gio de Foz

A raiz do repositório contém a versão pública para o projeto Cloudflare Pages `gio-de-foz`. O painel administrativo permanece em seu repositório próprio. A integração nativa do Cloudflare Pages publica uma prévia por branch e atualiza o site ao integrar em `main`. Verifique, na prévia e no domínio principal, a página inicial, as seis ofertas e o endpoint do contrato. As rotas públicas ficam na raiz. A pasta `database/`, os scripts de verificação e o material do repositório ficam fora das rotas dos visitantes.

## Pagamentos na vitrine internacional

A página do app e a seção do livro consultam `GET /api/stripe/ofertas`. O Worker usa o país informado pela borda da Cloudflare para disponibilizar as compras. A oferta pública do app usa `STRIPE_APP_PUBLIC_PAYMENT_LINK` (US$ 99), uma URL de produção de buy.stripe.com. Para o livro de US$ 50, o Worker consulta a disponibilidade do painel em `/api/stripe/livraria`. A compra segue para a página individual, que concilia o pagamento com a Stripe e mantém a vinculação ao dispositivo. A oferta do app de US$ 50 dentro da GDF exige o acesso correspondente e não usa a variável pública.

Para o app, configure a confirmação do Payment Link como redirecionamento para `https://giodefoz.com.br/pagamento/app.html?session_id={CHECKOUT_SESSION_ID}`. Registre o webhook `https://giodefoz.com.br/api/stripe/app-webhook` para checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded e charge.dispute.created. No serviço do guia, defina o ID do mesmo link em `STRIPE_APP_PUBLIC_LINK_ID` e o segredo de assinatura em `STRIPE_APP_WEBHOOK_SECRET`. Para o livro, o painel usa `STRIPE_SECRET_KEY` e o segredo `STRIPE_BOOK_WEBHOOK_SECRET` do webhook `https://painel.giodefoz.com.br/api/stripe/livro-webhook` para checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed e checkout.session.expired.

Configure cada URL após conferir na Stripe o produto, o preço único em USD, o tratamento fiscal e o recebimento do acesso individual no fluxo de entrega. A filtragem por país controla a entrada pela vitrine. Um Payment Link copiado pode ser aberto diretamente. Antes de ativar, confira a restrição internacional também no provedor. Sem a URL da oferta, o visitante encontra o atendimento GDF. As páginas de retorno dos pedidos PayPal anteriores continuam disponíveis.

## Publicação manual alternativa

O GitHub Actions também permite publicar manualmente.

1. Guarde `CLOUDFLARE_ACCOUNT_ID` e um `CLOUDFLARE_API_TOKEN` válido e reservado no GitHub, em **Settings → Secrets and variables → Actions**. A publicação precisa de **Cloudflare Pages → Editar**.
2. Com a versão integrada em `main`, abra **Actions → Site Gio de Foz → Run workflow** e escolha `preview`. A ação confirma o domínio do projeto, registra o ID da implantação que está em produção e publica a prévia na branch `revisao-site`.
3. Compare a prévia com a implantação atual indicada no resumo, inclusive as páginas que já recebiam tráfego. Valide os caminhos de compra, o concierge e a confirmação pós-compra em ambiente de teste. Descarte a prévia se o site atual contiver mudanças ausentes nesta versão.
4. Para publicar, repita a ação com `production`, o ID da prévia validada (em **Pages → Deployments**) e o ID de produção mostrado na comparação. O fluxo exige o mesmo commit da prévia e verifica se a produção continua na versão comparada. O histórico de implantações da Cloudflare permite retornar à versão anterior.

A rotina não altera DNS, segredos, produtos da Kiwify nem o banco de dados. O Worker existente utiliza o banco D1 `DB` para o pós-compra, Workers AI `AI` para o concierge e as variáveis listadas em `scripts/cloudflare-target.mjs`. A expiração do token impede novas publicações por essa credencial.

## Concierge público

O binding `AI` é configurado para prévia e produção no arquivo `wrangler.toml`. A conversa responde saudações e condições comerciais pelo guia da marca. Perguntas abertas são encaminhadas ao modelo. Antes de acrescentar bindings ou variáveis necessários ao pós-compra, preserve as configurações existentes no projeto e no arquivo Wrangler.

## Consultoria individual

A oferta de R$ 299 encaminha o visitante para solicitar o contrato e os horários diretamente a Gio. O material disponível continha uma minuta com dados do prestador em aberto. Para reativar o pagamento automático, inclua o PDF final aprovado em `contratar/contrato-vigente.pdf` e registre a versão, o SHA-256 exato e `"aprovado": true` em `contratar/contrato.json`. A página confere o PDF e o Worker registra o aceite antes de liberar o checkout e o recibo. O esquema idempotente usado pelo Worker está em `database/schema.sql`, com acesso bloqueado no site. Valide o fluxo na prévia. As demais ofertas de serviço encaminham o visitante ao contato comercial.

## Verificação local

Execute `python3 scripts/check-site.py` e `node --test scripts/site.test.mjs` na raiz do repositório. Os testes usam arquivos locais e dados sintéticos. Nenhuma compra é realizada.
