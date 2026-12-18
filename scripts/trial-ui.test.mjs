import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const source = await readFile(new URL('../guia/previa/teste.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../guia/previa/index.html', import.meta.url), 'utf8');
const labels = {
  pt: ['Receber guia grátis', 'Já comprei. Acessar o guia'],
  es: ['Recibir la guía gratis', 'Ya compré. Abrir la guía'],
  en: ['Get the free guide', 'Already paid? Open the guide'],
  fr: ['Recevoir le guide gratuit', 'Déjà acheté ? Ouvrir le guide'],
  it: ['Ricevi la guida gratis', 'Già acquistata? Apri la guida'],
  de: ['Reiseführer kostenlos erhalten', 'Schon gekauft? Zugang öffnen'],
  zh: ['免费领取指南', '已购买？打开指南'],
  ja: ['ガイドを無料で受け取る', '購入済みの方はこちら'],
  ko: ['무료 가이드 받기', '이미 구매하셨나요? 가이드 열기'],
  gn: ['Ahupyty pe guía reiete', 'Ajoguáma. Aike']
};
const endings = {
  pt: 'Receba o guia completo grátis ou recupere o acesso de uma compra anterior.',
  es: 'Recibí la guía completa gratis o recuperá el acceso de una compra anterior.',
  en: 'Get the full guide for free or restore access to an earlier purchase.',
  fr: 'Recevez le guide complet gratuitement ou retrouvez l’accès à un achat précédent.',
  it: 'Ricevi la guida completa gratis oppure recupera l’accesso a un acquisto precedente.',
  de: 'Erhalte den vollständigen Reiseführer kostenlos oder stelle den Zugang zu einem früheren Kauf wieder her.',
  zh: '免费领取完整指南，或恢复此前购买的访问权限。',
  ja: '完全版ガイドを無料で受け取るか、以前購入したガイドへのアクセスを復元してください。',
  ko: '전체 가이드를 무료로 받거나 이전 구매에 대한 이용 권한을 복원하세요.',
  gn: 'Ehupyty pe guía oĩmbáva reiete térã eike jey rejoguámava reheve.'
};

function element(attributes = {}) {
  const listeners = new Map();
  return {
    textContent: '', value: attributes.value || '', hidden: 'hidden' in attributes,
    disabled: 'disabled' in attributes, href: attributes.href,
    children: [], clicks: 0,
    addEventListener(name, callback) {listeners.set(name, callback);},
    emit(name, event = {}) {listeners.get(name)?.(event);},
    add(option) {if (!this.children.length && !this.value) this.value = option.value; this.children.push(option);},
    append(...children) {this.children.push(...children);},
    replaceChildren(...children) {this.children = children;},
    click() {this.clicks++; this.emit('click');}
  };
}

function attributes(text) {
  return Object.fromEntries([...text.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, key, value]) => [key, value ?? '']));
}

// Execute the real page script with local DOM, clock and response fixtures.
// No browser navigation or external request is performed by this harness.
function browser(language = 'pt') {
  const nodes = new Map();
  for (const [, raw] of html.matchAll(/<[a-z][a-z0-9]*\b([^>]*)>/gi)) {
    const attrs = attributes(raw);
    if (attrs.id) nodes.set(attrs.id, element(attrs));
  }
  const buyMarkup = [...html.matchAll(/<a\b([^>]*)>/gi)].find(([, raw]) => attributes(raw).class === 'buy');
  assert.ok(buyMarkup, 'Exercise the actual gift link in the preview HTML');
  const buyLink = element(attributes(buyMarkup[1]));
  const documentEvents = element();
  const windowEvents = element();
  const document = {
    hidden: false,
    getElementById(id) {assert.ok(nodes.has(id), 'Missing HTML element: ' + id); return nodes.get(id);},
    createElement: () => element(),
    querySelector(selector) {assert.equal(selector, 'a.buy'); return buyLink;},
    addEventListener: (...args) => documentEvents.addEventListener(...args)
  };
  const locale = {language, tr: value => value};
  const timers = new Map();
  const requests = [];
  let clock = 0, nextTimer = 0, startedAt = null;
  const guide = {
    l: Object.fromEntries(['how', 'origin', 'dest', 'currency', 'pax', 'unit', 'carquote', 'pricehelp',
      'pricecompare', 'crossbus', 'beforeCross', 'return', 'maps', 'source', 'sumfare', 'lower', 'same'].map(key => [key, key])),
    places: [0, 1, 2].map(index => ({name: 'City ' + index, description: 'Fixture', tip: 'Fixture',
      point: 'Point', leg: 'Fixture', info: 'https://fixture.invalid/place/' + index})),
    border: {'01': 'https://fixture.invalid/border', '02': 'https://fixture.invalid/border', '12': 'https://fixture.invalid/border'},
    check: 'Local fixture'
  };
  runInNewContext(source, {
    document,
    window: {GDFLocale: locale, scrollTo() {}, addEventListener: (...args) => windowEvents.addEventListener(...args)},
    location: {hostname: 'www.jaguaretedicasdefoz.com.br', search: '?lang=' + language,
      replace() {assert.fail('The canonical preview must not redirect');}},
    Option: function (text, value) {return {text, value};},
    performance: {now: () => clock}, Date: {now: () => 1_800_000_000_000 + clock}, Intl,
    AbortSignal: {timeout: () => ({})},
    setInterval(callback, delay) {assert.equal(delay, 250); timers.set(++nextTimer, callback); return nextTimer;},
    clearInterval(id) {timers.delete(id);},
    fetch: async (url, options) => {
      assert.equal(url, '/api/guia/teste?lang=' + locale.language);
      assert.equal(options.method, 'POST');
      assert.equal(options.cache, 'no-store');
      assert.equal(options.credentials, 'same-origin');
      assert.equal(options.body, undefined);
      const action = options.headers['X-Guia-Action'];
      assert.ok(['status', 'start'].includes(action));
      requests.push({url, action, at: clock});
      if (startedAt === null && action === 'start') startedAt = clock;
      const remaining = startedAt === null ? null : 300000 - (clock - startedAt);
      const response = remaining === null ? {state: 'ready'} : remaining <= 0 ? {state: 'spent'} : {state: 'active', remaining, guide};
      return {ok: true, json: async () => response};
    }
  }, {filename: 'guia/previa/teste.js', timeout: 1000});
  const flush = () => new Promise(resolve => setImmediate(resolve));
  return {
    nodes, buyLink, requests, ready: flush(),
    async clickAction() {nodes.get('action').click(); await flush();},
    async advance(milliseconds) {clock += milliseconds; for (const callback of [...timers.values()]) callback(); await flush();},
    async selectLanguage(next) {locale.language = next; documentEvents.emit('gdf-language'); await flush();},
    async visibility(hidden) {document.hidden = hidden; documentEvents.emit('visibilitychange'); await flush();},
    text: id => nodes.get(id).textContent
  };
}

for (const [language, [gift, recovery]] of Object.entries(labels)) {
  test(language + ': ready, active and expired preview preserve the free gift and earlier purchases', async () => {
    const page = browser(language);
    await page.ready;
    assert.equal(page.text('buy'), gift);
    assert.equal(page.text('recover'), recovery);
    assert.equal(page.buyLink.href, 'https://app.jaguaretedicasdefoz.com.br/');
    assert.equal(page.nodes.get('recover').href, '/pagamento/app.html');
    assert.equal(page.nodes.get('guide').hidden, true);
    assert.equal(page.nodes.get('action').disabled, false);
    assert.match(page.text('action'), /5/);
    assert.deepEqual(page.requests.map(request => request.action), ['status']);

    await page.clickAction();
    assert.equal(page.nodes.get('guide').hidden, false);
    assert.equal(page.text('clock'), '05:00');
    await page.advance(299999);
    assert.equal(page.text('clock'), '00:01');
    assert.equal(page.nodes.get('guide').hidden, false);
    await page.advance(1);
    assert.equal(page.nodes.get('guide').hidden, true);
    assert.equal(page.text('action'), gift);
    assert.equal(page.text('summary'), endings[language]);
    assert.doesNotMatch(page.text('action') + page.text('summary'), /US\$|R\$|\b99\b/);
    assert.equal(page.text('recover'), recovery);
    assert.equal(page.nodes.get('recover').href, '/pagamento/app.html');
    const requestsBeforeGift = page.requests.length;
    await page.clickAction();
    assert.equal(page.buyLink.clicks, 1);
    assert.equal(page.requests.length, requestsBeforeGift, 'The expired action opens the existing gift link, without restarting the trial');
    assert.equal(page.requests.filter(request => request.action === 'start').length, 1);
  });
}

test('changing language preserves the elapsed preview time and the earlier-purchase link', async () => {
  const page = browser();
  await page.ready;
  await page.clickAction();
  await page.advance(60000);
  for (const [language, [gift, recovery]] of Object.entries(labels)) {
    await page.selectLanguage(language);
    assert.equal(page.text('clock'), '04:00');
    assert.equal(page.text('buy'), gift);
    assert.equal(page.text('recover'), recovery);
    assert.equal(page.nodes.get('recover').href, '/pagamento/app.html');
  }
  await page.advance(240000);
  assert.equal(page.nodes.get('guide').hidden, true);
  assert.equal(page.text('action'), labels.gn[0]);
  assert.equal(page.requests.filter(request => request.action === 'start').length, 1);
});

test('time continues while the preview is hidden and returning cannot restart the expired trial', async () => {
  const page = browser('pt');
  await page.ready;
  await page.clickAction();
  await page.visibility(true);
  assert.equal(page.nodes.get('guide').hidden, true);
  await page.advance(300001);
  await page.visibility(false);
  assert.equal(page.text('action'), labels.pt[0]);
  assert.equal(page.text('summary'), endings.pt);
  assert.equal(page.nodes.get('guide').hidden, true);
  await page.clickAction();
  assert.equal(page.buyLink.clicks, 1);
  assert.equal(page.requests.filter(request => request.action === 'start').length, 1);
});
