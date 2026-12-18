# Oferta histórica usada somente nos testes

`guide-offer-legacy.html.fixture` é uma cópia literal de `contratar/app.html`
do commit `b294a5f2115b90b6fd282155baa68fdec1fbffae`, anterior às mudanças de
preço de 13/12/2026 e à oferta gratuita. Ela conserva o HTML de US$ 99 utilizado
pela promoção encerrada em 10/12/2026, às 19h20 de Brasília.

O teste da promoção usa essa entrada histórica para verificar o código legado
sem exigir que a página pública atual volte ao preço antigo. A extensão
`.fixture` evita que o validador de páginas públicas trate a amostra como uma
página do site. O fluxo de publicação já exclui a pasta `scripts`.

Não publicar esta amostra nem usá-la para definir preços ou links comerciais.
