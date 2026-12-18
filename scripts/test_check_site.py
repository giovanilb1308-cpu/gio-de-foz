"""Offline regressions for explicit guide offers and existing service checkouts."""
import importlib.util
from pathlib import Path
import unittest


SCRIPT = Path(__file__).with_name("check-site.py")
spec = importlib.util.spec_from_file_location("check_site", SCRIPT)
site = importlib.util.module_from_spec(spec)
spec.loader.exec_module(site)


class OfferChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        home = (site.SITE / "index.html").read_text()
        cls.hero = home.split('aria-labelledby="hero-titulo">', 1)[1].split('</section>', 1)[0]
        cls.offer = (site.SITE / "contratar/app.html").read_text()

    def gift(self, hero=None, offer=None):
        site.check_guide_offer(
            site.Page(fragment=self.hero if hero is None else hero),
            site.Page(fragment=self.offer if offer is None else offer), mode="gift")

    def test_current_gift_is_explicitly_validated(self):
        self.gift()

    def test_changed_reference_or_gift_amount_is_rejected(self):
        for original, wrong in [("R$ 97", "R$ 98"), ("R$ 0", "R$ 1")]:
            for target in ["hero", "offer"]:
                with self.subTest(target=target, amount=wrong), self.assertRaisesRegex(AssertionError, "referência R\\$ 97"):
                    self.gift(**{target: getattr(self, target).replace(original, wrong, 1)})

    def test_wrong_gift_destination_is_rejected(self):
        for wrong in ["/?lang=pt", "https://app.jaguaretedicasdefoz.com.br.other.invalid/", "http://app.jaguaretedicasdefoz.com.br/"]:
            for target in ["hero", "offer"]:
                with self.subTest(target=target, url=wrong), self.assertRaises(AssertionError):
                    self.gift(**{target: getattr(self, target).replace(site.GUIDE_GIFT_URL, wrong)})

    def test_preview_must_remain_in_both_places(self):
        for target in ["hero", "offer"]:
            with self.subTest(target=target), self.assertRaisesRegex(AssertionError, "prévia"):
                self.gift(**{target: getattr(self, target).replace("/guia/previa/", "/")})

    def test_gift_cannot_collect_payment(self):
        for element in [
            '<form action="/pagar/app" method="post" hidden></form>',
            '<a href="/pagar/app">Pagar</a>',
            '<a href="/api/stripe/checkout/app">Pagar</a>',
        ]:
            with self.subTest(element=element), self.assertRaisesRegex(AssertionError, "cobrança"):
                self.gift(offer=self.offer + element)

    @staticmethod
    def paid(price):
        # Relevant historical contracts: b294a5f (USD), f84fc23 and 066f005 (BRL).
        hero = f'''<span>{price}</span><small>Compra única</small>
          <a href="/guia/previa/" data-guide-link>Testar a prévia grátis</a>
          <a href="/contratar/app.html" data-guide-link>Comprar guia</a>'''
        offer = f'''<span>{price}</span><a href="/guia/previa/">Prévia</a>
          <form action="/pagar/app" method="post" hidden>
            <input type="checkbox" name="consent" value="yes" required>
            <button>Ir para o pagamento</button>
          </form>'''
        return hero, offer

    def test_paid_historical_contracts_keep_their_explicit_price(self):
        for price in ["US$ 99,00", "R$ 49,99", "R$ 50,00"]:
            hero, offer = self.paid(price)
            with self.subTest(price=price):
                site.check_guide_offer(site.Page(fragment=hero), site.Page(fragment=offer), mode="paid", expected_price=price)
                with self.assertRaisesRegex(AssertionError, "preço divergente"):
                    site.check_guide_offer(site.Page(fragment=hero.replace(price, "R$ 1,00")), site.Page(fragment=offer), mode="paid", expected_price=price)

    def test_paid_contract_requires_explicit_price_and_consent(self):
        hero, offer = self.paid("R$ 49,99")
        with self.assertRaisesRegex(AssertionError, "explicitamente"):
            site.check_guide_offer(site.Page(fragment=hero), site.Page(fragment=offer), mode="paid")
        with self.assertRaisesRegex(AssertionError, "aceite obrigatório"):
            site.check_guide_offer(site.Page(fragment=hero), site.Page(fragment=offer.replace(" required", "")), mode="paid", expected_price="R$ 49,99")

    def test_gift_and_paid_contracts_are_not_interchangeable(self):
        hero, offer = self.paid("US$ 99,00")
        with self.assertRaises(AssertionError):
            self.gift(hero=hero, offer=offer)
        with self.assertRaises(AssertionError):
            site.check_guide_offer(site.Page(fragment=self.hero), site.Page(fragment=self.offer), mode="paid", expected_price="US$ 99,00")

    def test_five_service_checkouts_keep_form_consent_and_price(self):
        self.assertEqual(set(site.OFFERS), {"roteiro", "assessoria", "grupos", "momentos", "documentos"})
        for slug, price in site.OFFERS.items():
            html = (site.SITE / f"contratar/{slug}.html").read_text()
            with self.subTest(slug=slug):
                site.check_service_offer(site.Page(fragment=html), slug, price)
                for changed in [html.replace(" required", ""), html.replace(f"/pagar/{slug}", "/pagar/app"), html.replace("US$ " + price, "US$ 1,00")]:
                    with self.assertRaises(AssertionError):
                        site.check_service_offer(site.Page(fragment=changed), slug, price)


if __name__ == "__main__":
    unittest.main()
