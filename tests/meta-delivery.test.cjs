const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, globals = {}, imports = {}) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, { exports, console, URL, ...globals, require: name => imports[name] });
  return exports;
}
const config = load('lib/meta-config.ts');

function browser() {
  const nodes = [];
  const document = {
    head: { appendChild: node => nodes.push(node) },
    createElement: () => ({ remove() { const i = nodes.indexOf(this); if (i >= 0) nodes.splice(i, 1); } }),
    getElementsByTagName: () => [{ parentNode: { insertBefore: node => nodes.push(node) } }],
    getElementById: id => nodes.find(node => node.id === id),
    querySelector: selector => nodes.find(node => selector === `script[src="${node.src}"]`),
  };
  const window = {};
  const context = vm.createContext({ window, document });
  return { nodes, document, window, run: code => vm.runInContext(code, context) };
}

test('real install sequence: an existing inert fbq stub does not prevent the library request', () => {
  const b = browser();
  b.run(config.META_PIXEL_QUEUE_STUB);
  const original = b.window.fbq;
  original('trackSingle', config.META_PIXEL_ID, 'PageView', {}, { eventID: 'queued-view' });
  b.run(config.META_PIXEL_BOOTSTRAP);
  assert.equal(b.window.fbq, original, 'preserve pending events and their event IDs');
  assert.equal(b.nodes.length, 1);
  assert.equal(b.nodes[0].src, 'https://connect.facebook.net/en_US/fbevents.js');
  const queue = original.queue.map(args => Array.from(args));
  assert.equal(JSON.stringify(queue.slice(0, 3)), JSON.stringify([
    ['set', 'autoConfig', false, config.META_PIXEL_ID], ['init', config.META_PIXEL_ID], ['consent', 'grant'],
  ]));
  assert.equal(queue[3][4].eventID, 'queued-view', 'initialise before replaying buffered events');
});

test('repeated grants load and initialise once; re-grant explicitly resumes the loaded SDK', () => {
  const b = browser();
  b.run(config.META_PIXEL_BOOTSTRAP);
  b.run(config.META_PIXEL_BOOTSTRAP);
  assert.equal(b.nodes.length, 1);
  assert.equal(b.window.fbq.queue.filter(args => args[0] === 'init').length, 1);
  const sent = [];
  b.window.fbq.callMethod = (...args) => sent.push(args);
  b.window.fbq('consent', 'revoke');
  b.run(config.META_PIXEL_BOOTSTRAP);
  assert.equal(b.nodes.length, 1);
  assert.deepEqual(sent, [['consent', 'revoke'], ['consent', 'grant']]);
});

test('a denial queued before first load cannot override the current late grant', () => {
  const b = browser();
  b.run(config.META_PIXEL_QUEUE_STUB);
  b.window.fbq('consent', 'revoke');
  b.run(config.META_PIXEL_BOOTSTRAP);
  const commands = b.window.fbq.queue.filter(args => args[0] === 'consent').map(args => Array.from(args));
  assert.equal(JSON.stringify(commands), JSON.stringify([['consent', 'grant']]));
});

test('failed library loads preserve buffered events and allow a later loading attempt', () => {
  const b = browser();
  b.run(config.META_PIXEL_BOOTSTRAP);
  b.window.fbq('trackSingle', config.META_PIXEL_ID, 'Purchase', { value: 199, currency: 'INR' }, { eventID: 'verified-order' });
  b.nodes[0].onerror();
  assert.equal(b.nodes.length, 0);
  b.run(config.META_PIXEL_BOOTSTRAP);
  assert.equal(b.nodes.length, 1);
  assert.equal(b.window.fbq.queue.filter(args => args[0] === 'init').length, 1);
  assert.equal(b.window.fbq.queue.filter(args => args[2] === 'Purchase').length, 1);
});

// Execute the component's actual hooks with deterministic route/consent changes.
function trackerFixture(initialGrant = false, initiallyAvailable = true) {
  const slots = [], effects = [], consentListeners = new Set(), cookieListeners = new Set(), events = new Map();
  const sent = [], checkout = [], ga = [];
  let cursor = 0, grant = initialGrant, available = initiallyAvailable, path = '/299plan';
  const react = {
    useRef: initial => { const i = cursor++; return slots[i] ||= { current: initial }; },
    useState: initial => {
      const i = cursor++; if (!(i in slots)) slots[i] = initial;
      return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }];
    },
    useEffect: (effect, deps) => {
      const i = cursor++, previous = slots[i];
      if (!previous || deps.some((value, index) => value !== previous.deps[index])) effects.push(() => {
        previous?.cleanup?.(); slots[i] = { deps, cleanup: effect() };
      });
    },
  };
  const window = {
    sessionStorage: { getItem: () => null },
    addEventListener: (event, fn) => { if (!events.has(event)) events.set(event, new Set()); events.get(event).add(fn); },
    removeEventListener: (event, fn) => events.get(event)?.delete(fn),
  };
  const component = load('components/PixelTracker.tsx', { window, setTimeout, clearTimeout }, {
    react,
    'next/navigation': { usePathname: () => path, useSearchParams: () => null },
    '@/lib/pixel': {
      trackEvent: event => { if (!grant || !available) return false; sent.push({ event, path }); return true; },
      gaPageView: p => ga.push(p), gaEvent: () => {},
      readCheckoutCartParams: () => ({ value: 299, currency: 'INR' }),
      fireOncePerSession: () => false,
    },
    '@/lib/meta-funnel': { trackCheckoutArrival: p => checkout.push(p), trackPurchaseForOrder: async () => false },
    '@/lib/tracking': { trackPlanViewFromLines: () => {}, trackVerifiedPurchase: () => {} },
    '@/lib/tracking-consent': {
      isTrackingAllowed: () => grant, readConsent: () => ({}),
      onConsentChange: fn => { consentListeners.add(fn); return () => consentListeners.delete(fn); },
      watchConsentOutsideChanges: fn => { cookieListeners.add(fn); return () => cookieListeners.delete(fn); },
    },
    '@/lib/consent-events': { CONSENT_CHANGED_EVENT: 'dtps:consent-changed' },
  }).default;
  const render = () => { cursor = 0; component(); while (effects.length) effects.shift()(); };
  return {
    sent, checkout, ga, render,
    navigate: value => { path = value; render(); },
    available: value => { available = value; },
    consent: (value, source = 'local') => {
      grant = value;
      const listeners = source === 'cookie' ? cookieListeners : source === 'event' ? events.get('dtps:consent-changed') : consentListeners;
      for (const fn of listeners || []) fn();
      render();
    },
    unmount: () => { for (const slot of slots) slot?.cleanup?.(); },
  };
}

test('initial denied PageView and ViewContent are retried on a late local grant without reload', () => {
  const t = trackerFixture(); t.render();
  assert.equal(t.sent.length, 0);
  t.consent(true);
  assert.deepEqual(t.sent.map(x => x.event), ['PageView', 'ViewContent']);
  t.consent(true); t.render();
  assert.equal(t.sent.length, 2, 'grant notifications and rerenders must not duplicate events');
  t.unmount();
});

test('denied navigation is not consumed; cookie-only and external CMP grants retry checkout', () => {
  for (const source of ['cookie', 'event']) {
    const t = trackerFixture(); t.render(); t.navigate('/checkout');
    assert.equal(t.checkout.length, 0);
    t.consent(true, source);
    assert.deepEqual(t.sent, [{ event: 'PageView', path: '/checkout' }]);
    assert.equal(t.checkout.length, 1);
    t.unmount();
  }
});

test('unavailable fbq does not burn a route marker; SPA back/forward is still a new visit', () => {
  const t = trackerFixture(true, false); t.render();
  assert.equal(t.sent.length, 0);
  t.available(true); t.consent(true);
  assert.deepEqual(t.sent.map(x => x.event), ['PageView', 'ViewContent']);
  t.navigate('/'); t.navigate('/299plan'); t.render();
  assert.deepEqual(t.sent.filter(x => x.event === 'PageView').map(x => x.path), ['/299plan', '/', '/299plan']);
  t.unmount();
});

test('tracking withdrawal revokes the real Meta SDK, and direct consent changes reach the loader', () => {
  const source = fs.readFileSync('components/ConsentGatedTags.tsx', 'utf8');
  assert(source.includes("window.fbq?.('consent', 'revoke')"));
  assert(source.includes('onConsentChange(apply)'));
  assert(source.includes('stopLocalWatch();'));
});
