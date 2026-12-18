import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const languages = ['pt', 'en', 'es', 'gn', 'de', 'fr', 'it', 'zh', 'ja', 'ko'];
const origin = 'https://www.jaguaretedicasdefoz.com.br';
const appOrigin = 'https://app.jaguaretedicasdefoz.com.br';
const source = await readFile(new URL('../languages.js', import.meta.url), 'utf8');
const file = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

// Exercise the complete browser script, with real page links and local locale
// files. This DOM stub models URL resolution; it never opens an external URL.
function pageLinks(html, base) {
  return [...html.matchAll(/<a\b([^>]*)>/gi)].flatMap(([, attributes]) => {
    if (!/\bdata-guide-link(?:\s|=|$)/.test(attributes)) return [];
    const href = /\bhref="([^"]+)"/.exec(attributes)?.[1];
    assert.ok(href, 'The guide link must have a destination');
    let attribute = href.replaceAll('&amp;', '&');
    return [{
      initial: new URL(attribute, base).href,
      get href() { return new URL(attribute, base).href; },
      set href(value) { attribute = value; },
      getAttribute(name) { return name === 'href' ? attribute : null; }
    }];
  });
}

function browser(html, pathname = '/', initialLanguage = 'pt', storage = new Map()) {
  const location = {href: origin + pathname + (initialLanguage ? '?lang=' + initialLanguage : ''), origin};
  const startingLanguage = initialLanguage || storage.get('gio-language') || 'pt';
  const links = pageLinks(html, location.href);
  const selectors = [];
  const elements = () => ({
    nodeType: 1, dataset: {}, value: '',
    closest: () => null, hasAttribute: () => false, matches: () => false,
    setAttribute() {}, append() {}, prepend() {}, add() {},
    addEventListener(type, callback) { this[type] = callback; }
  });
  const listeners = new Map();
  let current;
  const completed = language => new Promise(resolve => listeners.set(language, resolve));
  const ready = completed(startingLanguage);
  const document = {
    title: 'Guia do Viajante Jaguaretê',
    documentElement: {lang: 'pt'}, body: elements(), head: elements(),
    createElement(name) {
      const element = elements();
      if (name === 'select') selectors.push(element);
      return element;
    },
    createTreeWalker: () => ({nextNode: () => null}),
    querySelector: () => null,
    querySelectorAll: selector => selector === 'a[data-guide-link]' ? links : [],
    dispatchEvent(event) {
      if (event.type !== 'gdf-language') return;
      current = event.detail;
      listeners.get(current)?.();
      listeners.delete(current);
    }
  };
  const requests = [];
  runInNewContext(source, {
    document, location, URL, Intl, window: {},
    NodeFilter: {SHOW_TEXT: 4, SHOW_ELEMENT: 1},
    MutationObserver: class {observe() {} disconnect() {}},
    Option: function (name, value) {return {name, value, dataset: {}};},
    CustomEvent: class {constructor(type, {detail}) {this.type = type; this.detail = detail;}},
    navigator: {language: 'pt'},
    localStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)},
    history: {replaceState: (_state, _title, url) => {location.href = String(url);}},
    fetch: async path => {
      assert.match(path, /^\/locales\/(en|es|gn|de|fr|it|zh|ja|ko)\.json$/);
      requests.push(path);
      const pack = JSON.parse(await file(path.slice(1)));
      return {ok: true, json: async () => pack};
    }
  }, {filename: 'languages.js', timeout: 1000});
  return {
    ready, links, requests, storage,
    get language() {return current;},
    async select(language) {
      const done = completed(language);
      selectors[0].value = language;
      selectors[0].change();
      await done;
    }
  };
}

function assertDestinations(links, language) {
  for (const link of links) {
    const before = new URL(link.initial);
    const after = new URL(link.href);
    assert.equal(after.origin, before.origin, 'Language selection must preserve the link host');
    assert.equal(after.pathname, before.pathname);
    assert.equal(after.hash, before.hash);
    const expected = new URL(before);
    expected.searchParams.set('lang', language);
    assert.equal(after.href, expected.href);
    assert.deepEqual(after.searchParams.getAll('lang'), [language]);
    if (before.origin === origin) assert.ok(link.getAttribute('href').startsWith('/'));
    else assert.ok(link.getAttribute('href').startsWith(before.origin + '/'));
  }
}

for (const [filename, pathname] of [['index.html', '/'], ['guia/previa/index.html', '/guia/previa/']]) {
  test(filename + ': the free app link keeps its host through all ten languages', {timeout: 3000}, async () => {
    const html = await file(filename);
    const page = browser(html, pathname);
    await page.ready;
    assert.ok(page.links.some(link => new URL(link.initial).origin === appOrigin), 'Use the real free app CTA');
    assert.ok(page.links.some(link => new URL(link.initial).origin === origin), 'Also exercise internal guide links');
    for (const language of languages) {
      await page.select(language);
      assert.equal(page.language, language);
      assertDestinations(page.links, language);
    }
    await page.select('pt');
    assertDestinations(page.links, 'pt');
    assert.equal(page.requests.length, 9, 'Each locale is loaded once from local files');
  });
}

test('initial loading and revisiting with a saved language preserve the external app destination', {timeout: 3000}, async () => {
  const html = await file('index.html');
  const first = browser(html, '/', 'es');
  await first.ready;
  assertDestinations(first.links, 'es');
  await first.select('ja');
  const revisited = browser(html, '/', null, first.storage);
  await revisited.ready;
  assertDestinations(revisited.links, 'ja');
  await revisited.select('en');
  assertDestinations(revisited.links, 'en');
});

test('internal and external links retain query parameters and anchors without duplicating lang', {timeout: 3000}, async () => {
  const html = '<a data-guide-link href="/guia/previa/?source=qa&amp;lang=es#conteudo">Prévia</a>' +
    '<a data-guide-link href="' + appOrigin + '/?source=qa&amp;lang=es#mapa">Presente</a>' +
    '<a data-guide-link href="' + origin + '/pagamento/app.html?source=qa#instalacao">Acesso</a>';
  const page = browser(html);
  await page.ready;
  for (const language of ['pt', 'es', 'de', 'es', 'pt']) {
    await page.select(language);
    assertDestinations(page.links, language);
    for (const link of page.links) assert.equal(new URL(link.href).searchParams.get('source'), 'qa');
  }
});
