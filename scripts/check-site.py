"""Check visitor-facing paths and the five enabled checkout offers using local files."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import hashlib
import sqlite3
import re

SITE = Path(__file__).resolve().parents[1]
OFFERS = {"roteiro": "9,02", "assessoria": "35,90", "grupos": "9,02", "momentos": "9,02", "documentos": "9,02"}
GUIDE_GIFT_URL = "https://app.jaguaretedicasdefoz.com.br/"
LANGUAGES = set("en es gn de fr it zh ja ko".split())


class Page(HTMLParser):
    def __init__(self, path=None, *, fragment=None):
        super().__init__()
        self.refs, self.tags, self.text, self.ids = [], [], [], set()
        self.feed(path.read_text() if fragment is None else fragment)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if "id" in attrs:
            self.ids.add(attrs["id"])
        self.refs.extend(attrs[k] for k in ("href", "src", "action") if attrs.get(k))

    def handle_data(self, data):
        self.text.append(data.strip())


def check_guide_offer(hero, offer, *, mode, expected_price=None):
    """Validate an explicit offer contract; never infer the expected price from HTML.

    The current storefront uses gift. Paid contracts are retained for isolated
    historical regression tests, without reintroducing a checkout into the gift.
    """
    assert mode in {"gift", "paid", "amostra"}, "Guia: contrato de oferta desconhecido"
    if mode == "amostra":
        assert expected_price is None, "Amostra: não recebe preço de venda"
        assert [a.get("href") for tag, a in hero.tags if tag == "a" and "data-guide-link" in a] == [
            "/guia/previa/", "/contratar/app.html"
        ], "Amostra: prévia e página da amostra devem permanecer no destaque, nesta ordem"
        assert "Começar amostra de 30 minutos" in hero.text, "Amostra: chamada ausente no destaque"
        assert "/guia/previa/" in offer.refs, "Amostra: prévia ausente na página da oferta"
        for label, page in [("destaque", hero), ("oferta", offer)]:
            text = " ".join(page.text)
            assert "30 minutos" in text and "intransferível" in text, f"Amostra: {label} deve citar 30 minutos e intransferível"
            assert "Kiwify" not in text and "Guia do Viajante" not in text, f"Amostra: {label} sem nome do produto nem plataforma de pagamento"
            assert not re.search(r"(?:US\$|R\$)\s*\d", text), f"Amostra: {label} não deve exibir preço"
        assert not [attrs for tag, attrs in offer.tags if tag == "form"], "Amostra: não deve conter formulário de cobrança"
        assert not any(urlsplit(ref).path.startswith(("/pagar/", "/api/stripe/checkout/")) for ref in offer.refs), "Amostra: não deve encaminhar a uma cobrança"
        return
    destination = GUIDE_GIFT_URL if mode == "gift" else "/contratar/app.html"
    assert [a.get("href") for tag, a in hero.tags if tag == "a" and "data-guide-link" in a] == [
        "/guia/previa/", destination
    ], "Guia: a prévia e o destino da oferta devem permanecer no destaque, nesta ordem"
    assert "Testar a prévia grátis" in hero.text, "Guia: chamada da prévia ausente"
    assert "/guia/previa/" in offer.refs, "Guia: prévia ausente na página da oferta"
    assert "Continuar no PayPal" not in offer.text, "Guia: chamada de pagamento incompatível"
    forms = [attrs for tag, attrs in offer.tags if tag == "form"]
    if mode == "gift":
        assert expected_price is None, "Guia: presente não recebe preço de venda"
        assert "Receber meu presente grátis" in hero.text and "Receber meu presente grátis" in offer.text, "Guia: chamada do presente ausente"
        assert GUIDE_GIFT_URL in offer.refs, "Guia: destino do presente incorreto"
        for label, page in [("destaque", hero), ("oferta", offer)]:
            amounts = set(re.findall(r"(?:US\$|R\$)\s*\d+(?:[.,]\d+)*", " ".join(page.text)))
            assert amounts == {"R$ 97", "R$ 0"}, f"Guia: {label} deve manter referência R$ 97 e presente R$ 0"
        assert not forms, "Guia: o presente não deve conter formulário de cobrança"
        assert not any(urlsplit(ref).path.startswith(("/pagar/", "/api/stripe/checkout/")) for ref in offer.refs), "Guia: o presente não deve encaminhar a uma cobrança"
        assert "Comprar guia" not in hero.text and "Ir para o pagamento" not in offer.text, "Guia: presente não deve ser apresentado como compra"
    else:
        assert expected_price in {"US$ 99,00", "R$ 49,99", "R$ 50,00"}, "Guia: informe explicitamente o preço histórico esperado"
        assert expected_price in hero.text and expected_price in offer.text, "Guia: preço divergente do contrato histórico"
        assert "Comprar guia" in hero.text and "Compra única" in hero.text, "Guia: chamada de compra ausente"
        assert any(f.get("action") == "/pagar/app" and f.get("method") == "post" for f in forms), "Guia: formulário de pagamento ausente"
        assert "Ir para o pagamento" in offer.text, "Guia: botão de pagamento ausente"
        assert any(tag == "input" and a.get("name") == "consent" and "required" in a for tag, a in offer.tags), "Guia: aceite obrigatório ausente"


def check_service_offer(page, slug, price):
    forms = [attrs for tag, attrs in page.tags if tag == "form"]
    assert any(f.get("action") == f"/pagar/{slug}" and f.get("method") == "post" and "hidden" not in f for f in forms), f"{slug}: formulário de pagamento ausente"
    assert any(tag == "input" and a.get("name") == "consent" and "required" in a for tag, a in page.tags), f"{slug}: aceite obrigatório ausente"
    assert any(ref.startswith("https://wa.me/") for ref in page.refs), f"{slug}: contato ausente"
    assert "Continuar no PayPal" not in page.text, slug
    assert "US$ " + price in page.text, f"{slug}: preço USD divergente"
    assert any(part.startswith("R$ ") for part in page.text), f"{slug}: preço BRL ausente"


def check():
    pages = {path: Page(path) for path in SITE.rglob("*.html")}
    # This asset is served by the existing Cloudflare Worker for /descobrir/*.
    worker_assets = {"/descobrir/grupo.js"}
    for path, page in pages.items():
        for ref in page.refs:
            url = urlsplit(ref)
            if url.netloc or url.scheme or url.path in worker_assets or url.path in {"/invite/", "/gestao/paypal", "/api/stripe/checkout/app", "/api/stripe/checkout/livro"}:
                continue
            if url.path.startswith("/pagar/"):
                assert url.path.split("/")[-1] in set(OFFERS) | {"app", "consultoria"}, ref
                continue
            base = SITE if url.path.startswith("/") else path.parent
            dest = (base / unquote(url.path).lstrip("/")).resolve() if url.path else path
            if dest.is_dir():
                dest /= "index.html"
            elif url.path == "/contratar/app" and not dest.exists():
                # Pages serves this exact clean URL from the app offer file.
                dest = dest.with_suffix(".html").resolve()
            assert dest.is_relative_to(SITE) and dest.is_file(), (path, ref)
            if url.fragment and dest in pages:
                assert unquote(url.fragment) in pages[dest].ids, (path, ref)
    for css in SITE.rglob("*.css"):
        for raw in re.findall(r"url\(([^)]+)\)", css.read_text()):
            ref = raw.strip("'\x22 ")
            if not urlsplit(ref).scheme:
                assert (css.parent / ref).is_file(), (css, ref)

    home, concierge = pages[SITE / "index.html"], pages[SITE / "concierge/index.html"]
    # The free 30-minute sample is the current public offer; gift/paid flows stay tested separately.
    hero = (SITE / "index.html").read_text().split('aria-labelledby="hero-titulo">', 1)[1].split('</section>', 1)[0]
    assert "/contratar/app.html" in home.refs, "Guia: página da oferta ausente na navegação"
    check_guide_offer(Page(fragment=hero), pages[SITE / "contratar/app.html"], mode="amostra")
    for slug, price in OFFERS.items():
        link = f"/contratar/{slug}.html"
        assert link in home.refs, link
        page = pages[SITE / link.lstrip("/")]
        check_service_offer(page, slug, price)
    assert "https://painel.giodefoz.com.br/api/stripe/livraria" in home.refs
    legacy_brand = re.compile(r"gio[\s_.-]*(?:de[\s_.-]*)?foz|\bGDF\b(?!-)", re.I)
    for path,page in pages.items():
        assert not any(legacy_brand.search(part) for part in page.text), path
        assert any(tag == "link" and attrs.get("rel") == "icon" and attrs.get("href") == "/assets/jaguarete-avatar.webp" for tag, attrs in page.tags), path
        assert not any("instagram.com/giodefoz" in ref for ref in page.refs), path
        assert not any("pay.kiwify" in ref.lower() for ref in page.refs), path
        assert not any("kiwify" in part.lower() for part in page.text), path
        route = path.relative_to(SITE).as_posix()
        if route == "planejar/cataratas/index.html":
            # The calculator owns its three translations and its selector.
            assert any(tag == "select" and a.get("id") == "lang" for tag, a in page.tags)
            assert {"pt", "es", "en"} <= {a.get("value") for tag, a in page.tags if tag == "option"}
            assert "document.documentElement.lang" in path.read_text()
            assert "/guia/previa/?lang=pt" in page.refs and "/contratar/app?lang=pt" in page.refs
        elif route in {"profissionais/resposta-ao-preco/index.html", "familia/bingo-de-natal/index.html"}:
            # Standalone Portuguese samples must return to the Portuguese storefront.
            assert ("html", {"lang": "pt-BR"}) in page.tags, path
            assert "/?lang=pt" in page.refs, path
            assert any(tag == "link" and a.get("rel") == "canonical" and
                       a.get("href") == "https://www.jaguaretedicasdefoz.com.br/" + route.removesuffix("index.html")
                       for tag, a in page.tags), path
        elif route not in {
            "roteiros/foz-sem-carro/index.html",
            "en/iguazu-falls-without-a-car/index.html",
            "es/cataratas-del-iguazu-sin-auto/index.html",
        }:
            assert any(ref.endswith("languages.js") for ref in page.refs), path
    consult = pages[SITE / "contratar/index.html"]
    assert "/contratar/" in home.refs and "/contratar/" in concierge.refs
    assert "US$ 53,94" in consult.text and any(url.startswith("https://wa.me/") for url in consult.refs)
    manifest = json.loads((SITE / "contratar/contrato.json").read_text())
    pdf = SITE / "contratar/contrato-vigente.pdf"
    if manifest["aprovado"]:
        assert manifest["versao"].strip() and pdf.is_file()
        assert pdf.read_bytes().startswith(b"%PDF-")
        assert hashlib.sha256(pdf.read_bytes()).hexdigest() == manifest["sha256"]
    else:
        assert not pdf.exists(), "Publique apenas o PDF final aprovado."
    schema = (SITE / "database/schema.sql").read_text()
    with sqlite3.connect(":memory:") as db:
        db.executescript(schema)
        db.executescript(schema)
        tables = {row[0] for row in db.execute("select name from sqlite_master where type='table'")}
        assert {"orders", "events", "limits", "sessions", "submissions", "acceptances"} <= tables
    for path in pages:
        assert "[PREENCHER]" not in path.read_text(), path

    catalog_js = (SITE / "passeios/data.js").read_text().split("const data=", 1)[1]
    trips, _ = json.JSONDecoder().raw_decode(catalog_js)
    assert trips and all((SITE / trip["img"]).is_file() for trip in trips)
    translations = json.loads((SITE / "languages.json").read_text())
    packs={f.stem:json.loads(f.read_text()) for f in (SITE/"locales").glob("*.json")}
    assert set(packs)==LANGUAGES
    assert "Testar a prévia grátis" in translations and "Comprar guia" in translations
    assert len(translations)>340 and all(set(pack)==set(translations) and all(isinstance(v,str) and v.strip() for v in pack.values()) for pack in packs.values())
    for filename in [SITE/"languages.json", *(SITE/"locales").glob("*.json")]:
        content = filename.read_text()
        assert not legacy_brand.search(content) and "GDF" not in content, filename
    contacts = (SITE / "_worker.js").read_text().split("const internationalTheo=", 1)[1].splitlines()[0]
    assert "GDF" not in contacts, "Chat international contact labels"
    for name in ["gio-de-foz-marca.webp", "logo_gio_de_foz.webp"]:
        assert (SITE/"assets"/name).read_bytes() == (SITE/"assets/jaguarete-avatar.webp").read_bytes()
    routes = json.loads((SITE / "_routes.json").read_text())
    assert "/api/*" in routes["include"]
    print(f"{len(pages)} páginas, {len(trips)} passeios, ofertas digitais Stripe e pedidos anteriores, preços em USD/BRL, dez idiomas e consultoria por contrato validados.")


if __name__ == "__main__":
    check()
