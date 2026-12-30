import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtSek,
  fmtSignedSek,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeSeForaldrapenning
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending.');
});

test('descriptor.json equals calc-descriptor.js strictly', () => {
  const jsonDesc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.deepStrictEqual(DESCRIPTOR, jsonDesc);
});

test('manual update instructions, static traceRuleVal = —, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="sv"[^>]*\bdata-region="SE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('Swedish + English bilingual dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['sv', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.sv)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('sv-SE'), 'sv');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['sv-SE']), 'sv');
  assert.equal(detectLanguage(['en-US']), 'en');
  assert.equal(detectLanguage(['nb-NO']), 'sv');
});

test('all 32 independent-hand-calculation Oracles in tools/oracles/index.json match computeSeForaldrapenning exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 32);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeSeForaldrapenning(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation, cross-field contradiction rejection in BOTH calc.js AND native descriptor engine, and SEK formatters', () => {
  for (const badVal of ['540 000', '540000.5', ['540000'], 540.5, null, true, NaN, -1, 10000001]) {
    const r = computeSeForaldrapenning({ p1AnnualIncomeSek: badVal });
    assert.equal(r.ok, false, `should reject p1AnnualIncomeSek=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, 'p1AnnualIncomeSek');
  }

  // Conflicting evaluationDate & benefitYear rejected
  assert.equal(computeSeForaldrapenning({ evaluationDate: '2026-06-15' }, { evaluationDate: '2025-06-15' }).ok, false);
  assert.equal(computeSeForaldrapenning({ benefitYear: '2025' }, { evaluationDate: '2026-06-15' }).reason, 'conflicting-benefit-year-and-date');
  assert.equal(computeSeForaldrapenning({ benefitYear: '2026' }, { evaluationDate: '2026-06-15' }).ok, true);

  // Unknown, undefined, non-enumerable, Symbol keys rejected
  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeSeForaldrapenning(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeSeForaldrapenning({ p1SgiDays: undefined }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'p1SgiDays', { value: 195, enumerable: false });
  assert.equal(computeSeForaldrapenning(nonEnum).ok, false);
  assert.equal(computeSeForaldrapenning({ [Symbol('x')]: 1 }).ok, false);

  // Cross-field contradictions strictly rejected identically in calc.js AND native CalculatorKit engine!
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const nativeDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));
  const contradictions = [
    [{ custodyMode: 'sole', p2SgiDays: 10 }, 'sole-custody-p2-days'],
    [{ p1PriorChildSgiDays: 180 }, 'sgi-days-exceed-pool'],
    [{ p1SgiDays: 250, p2SgiDays: 200 }, 'sgi-days-exceed-pool'],
    [{ p1LagstaDays: 60, p2LagstaDays: 45 }, 'lagsta-days-exceed-pool'],
    [{ p1SgiDays: 301, p2SgiDays: 0 }, 'p1-exceeds-reserved-limit'],
    [{ p1SgiDays: 0, p2SgiDays: 301 }, 'p2-exceeds-reserved-limit'],
    [{ p1SgiDays: 300, p2SgiDays: 90, p1LagstaDays: 0, p2LagstaDays: 0, doubleDays: 60 }, 'p1-exceeds-reserved-limit'],
    [{ p1SgiDays: 300, p2SgiDays: 0, p1LagstaDays: 0, p2LagstaDays: 0, transferSgiDays: 90 }, 'p1-exceeds-reserved-limit'],
    [{ p1SgiDays: 100, p2SgiDays: 0, transferSgiDays: 91 }, 'transfer-exceeds-statutory-cap'],
    [{ doubleDays: 61 }, 'double-days-exceed-cap'],
    [{ custodyMode: 'sole', p2SgiDays: 0, p2LagstaDays: 0, doubleDays: 10, transferSgiDays: 0, transferLagstaDays: 0 }, 'double-days-exceed-available'],
    [{ doubleDays: 10, p2Meets240: '0', p1PriorChildSgiDays: 0 }, 'double-days-240-order-ambiguous'],
    [{ p1AnnualIncomeSek: 480000, p1Meets240: '0', p2Meets240: '1', p1SgiDays: 180, p2SgiDays: 60, p1LagstaDays: 0, p2LagstaDays: 0, doubleDays: 60 }, 'double-days-240-order-ambiguous'],
    [{ p1SgiDays: 100, p2SgiDays: 0, p1LagstaDays: 10, p2LagstaDays: 0, p1PriorChildSgiDays: 0 }, 'lagsta-requires-180-sgi']
  ];
  for (const [patch, expectedReason] of contradictions) {
    const adapterRes = computeSeForaldrapenning(patch);
    assert.equal(adapterRes.ok, false, `adapter should reject ${expectedReason}`);
    assert.equal(adapterRes.reason, expectedReason);
    const nativePatch = Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v)]));
    const nativeRes = nativeEngine.evaluate({ ...nativeDefaults, ...nativePatch }, { evaluationDate: '2026-06-15' });
    assert.equal(nativeRes.actionsAllowed, false, `native descriptor engine must ALSO reject ${expectedReason}`);
  }

  // P1-04: Exact 1/8-day cumulative 180-day accounting + net double-day cap
  const exactEighthsRes = computeSeForaldrapenning({
    scopeEighths: '4',
    p1PriorChildSgiDays: 179,
    p1SgiDays: 1,
    p1LagstaDays: 0,
    p2SgiDays: 1,
    p2LagstaDays: 0,
    transferSgiDays: 1,
    transferLagstaDays: 0,
    transfereeAnnualIncomeSek: 592000,
    transfereeMeets240: '0'
  });
  assert.equal(exactEighthsRes.ok, true);
  assert.equal(exactEighthsRes.trGrossTotalSek, 630, '179 + 0.5 + 0.5 = 180.0 exact -> transferee half-day gets full SGI 630 SEK');

  const halfDoubleRes = computeSeForaldrapenning({
    scopeEighths: '4',
    p1SgiDays: 100,
    p1LagstaDays: 0,
    p2SgiDays: 100,
    p2LagstaDays: 0,
    doubleDays: 61
  });
  assert.equal(halfDoubleRes.ok, true, '61 half-days = 30.5 net double days <= 60 must be accepted');

  // Exact BigInt SEK formatters
  assert.equal(fmtSek(438960), '438 960 kr');
  assert.equal(fmtSignedSek(1259), '+1 259 kr');
  assert.equal(fmtSignedSek(-180), '−180 kr');
  assert.equal(parseIntStrict('592000'), 592000);
  assert.equal(parseIntStrict('592 000'), null);
  assert.equal(parseIntStrict('14208.5'), null);
});

test('strict scenario hash round-trip, malformed hash rejection, and empty-# recovery', () => {
  const hash = encodeScenarioHash({
    benefitYear: '2027',
    childrenCount: '2',
    custodyMode: 'joint',
    scopeEighths: '8',
    p1AnnualIncomeSek: 600000,
    p1Meets240: '1',
    p1SgiDays: 240,
    p1LagstaDays: 90,
    p1PriorChildSgiDays: 0,
    p2AnnualIncomeSek: 500000,
    p2Meets240: '1',
    p2SgiDays: 240,
    p2LagstaDays: 90,
    doubleDays: 120,
    transferSgiDays: 0,
    transferLagstaDays: 0,
    transfereeAnnualIncomeSek: 0,
    transfereeMeets240: '1',
    taxRatePct: 32,
    topUpMonths: 6,
    topUpBelowCapPct: 10,
    topUpAboveCapPct: 90
  });
  const parsed = parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.benefitYear, '2027');
  assert.equal(parsed.state.childrenCount, '2');
  assert.equal(parsed.state.doubleDays, 120);
  assert.deepEqual(parseScenarioHash(hash), parsed.state);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');

  for (const bad of ['#?by=2026', '#by=2026&&cc=1', '#by=2026&by=2025', '#bogus=1', '#i1=592 000', '#cc=4', '#sc=5']) {
    assert.equal(parseScenarioHashStatus(bad).status, 'invalid', `should reject ${bad}`);
    assert.equal(parseScenarioHash(bad), null);
  }
});

test('LAW_META & Europe/Stockholm reviewDue boundary + directory/preview/offline/sw checks', () => {
  assert.equal(LAW_META.region, 'SE');
  assert.equal(LAW_META.timeZone, 'Europe/Stockholm');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  // 2026-12-31T22:59:00Z is 23:59 CET in Stockholm (still 2026-12-31); 23:01Z is 00:01 CET on 2027-01-01
  assert.equal(isLawReviewDue(new Date('2026-12-31T22:59:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T23:01:00Z')), true);

  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('../secret'), false);

  const off = read('offline.html');
  assert.equal(off, offlineHTML(), 'Rebuild offline.html with node tools/offline.mjs');
  assert.ok(fixedHTML(off, 'v001', read('LICENSE')).includes('se-foraldrapenning'));

  const files = new Set();
  const selfObj = { registration: { scope: 'https://example.org/se-foraldrapenning/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self: selfObj, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) {
    if (url === './offline.html' || url === './history/' || url === './LICENSE') continue;
    assert.ok(files.has(url), url);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.ok(new RegExp(`(['"\`#])${escaped}\\b`).test(scripts), `Orphan <${tag} id="${id}"> in index.html`);
  }
});

test('real app.js lifecycle: 0 writes pre-opt-in (incl. lang switch), 4-stage atomic QuotaExceededError rollback, 2-tab pre-write conflict + OPTIN_GEN_KEY fence, subsequent save-fail toast preserved over toastReset, normal Reset preserving storageCorruptError, mid-typing preservation, clean share + AbortError', async () => {
  const html = read('index.html');
  const makeEnv = (initialStorage = [], { failQuotaOnKey = null, shareBehavior = null, initUrl = 'https://peterkuo.github.io/se-foraldrapenning/?utm=1#by=2026' } = {}) => {
    const nodes = new Map();
    for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
      if (nodes.has(id)) continue;
      const listeners = new Map();
      const classes = new Set();
      const attrs = new Map();
      const node = {
        id,
        tagName: tag.toUpperCase(),
        value: '',
        textContent: '',
        innerHTML: '',
        hidden: id === 'storageBanner' || id === 'errorBanner' || id === 'validationMsg' || id === 'policyNotice',
        disabled: false,
        open: false,
        dataset: {},
        style: {},
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
          contains: c => classes.has(c)
        },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: k => attrs.get(k) ?? null,
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch: (ev, payload = {}) => {
          const eventObj = { target: node, ...payload };
          for (const fn of (listeners.get(ev) || [])) fn(eventObj);
          if (ev === 'click' && typeof node.onclick === 'function') return node.onclick(eventObj);
        },
        showModal: () => { node.open = true; },
        close: () => { node.open = false; }
      };
      nodes.set(id, node);
    }

    const store = new Map(initialStorage);
    const writeLog = [];
    let quotaKey = failQuotaOnKey;
    const localStorage = {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        if (quotaKey && k === quotaKey) {
          const e = new Error('QuotaExceededError');
          e.name = 'QuotaExceededError';
          throw e;
        }
        writeLog.push([k, String(v)]);
        store.set(k, String(v));
      },
      removeItem: k => { store.delete(k); },
      key: i => [...store.keys()][i] ?? null,
      get length() { return store.size; }
    };

    const parsedUrl = new URL(initUrl);
    const location = {
      href: parsedUrl.href,
      protocol: parsedUrl.protocol,
      origin: parsedUrl.origin,
      pathname: parsedUrl.pathname,
      search: parsedUrl.search,
      hash: parsedUrl.hash
    };
    const clipboardWrites = [];
    const shareCalls = [];
    const navigator = {
      languages: ['sv-SE'],
      clipboard: { writeText: async txt => { clipboardWrites.push(txt); } },
      share: shareBehavior ? async payload => { shareCalls.push(payload); return shareBehavior(payload); } : undefined
    };

    const winListeners = new Map();
    const ctx = {
      RELEASE: 'v001',
      localStorage,
      location,
      navigator,
      history: { state: null, replaceState: (_s, _t, u) => { location.hash = ''; location.search = ''; location.href = `${location.origin}${u}`; } },
      document: {
        title: 'Föräldrapenning 2026 · Sverige',
        documentElement: { lang: 'sv' },
        getElementById: id => nodes.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: () => ({ style: {}, setAttribute() {}, select() {}, remove() {}, click() {} }),
        body: { append() {} }
      },
      window: {
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        },
        print: () => {}
      },
      URL,
      Blob,
      Intl,
      Date,
      setTimeout,
      clearTimeout,
      console
    };
    ctx.globalThis = ctx;
    runInNewContext(
      [read('locales.js'), read('calc-kit.js'), read('calc-descriptor.js'), read('calc.js'), read('app.js')].join('\n;\n'),
      ctx
    );
    return {
      nodes, store, writeLog, clipboardWrites, shareCalls,
      setQuotaKey: k => { quotaKey = k; },
      fireWindow: (ev, payload) => { for (const fn of (winListeners.get(ev) || [])) fn(payload); }
    };
  };

  // 1. 0 localStorage writes pre-opt-in (including language switch & input edits)
  const e1 = makeEnv();
  assert.equal(e1.store.size, 0, '0 writes on boot');
  e1.nodes.get('language').value = 'en';
  e1.nodes.get('language').dispatch('change');
  e1.nodes.get('p1AnnualIncomeIn').value = '600000';
  e1.nodes.get('p1AnnualIncomeIn').dispatch('input');
  assert.equal(e1.writeLog.length, 0, '0 writes before explicit opt-in even after lang switch & edits');

  // 2. 4-stage atomic QuotaExceededError rollback on LANG_KEY (stage 4) rolls back ALL 4 keys, preserving .state.v2.lock
  const e2 = makeEnv([['se-foraldrapenning.state.v2.lock', '1']], { failQuotaOnKey: 'se-foraldrapenning.language' });
  e2.nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(e2.store.has('se-foraldrapenning.storageOptIn'), false);
  assert.equal(e2.store.has('se-foraldrapenning.storageOptInGen'), false);
  assert.equal(e2.store.has('se-foraldrapenning.state.v2'), false);
  assert.equal(e2.store.has('se-foraldrapenning.language'), false);
  assert.equal(e2.store.get('se-foraldrapenning.state.v2.lock'), '1', 'must preserve .state.v2.lock');
  assert.equal(e2.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');

  // 3. Pre-write 2-tab conflict detection: if another tab already holds OPTIN_KEY='1' && OPTIN_GEN_KEY, enter conflict instead of clobbering!
  const e3 = makeEnv([['se-foraldrapenning.storageOptIn', '1'], ['se-foraldrapenning.storageOptInGen', 'gen-other-tab']]);
  // Simulate booting unopted (fresh tab before other tab opted in):
  const e3b = makeEnv();
  e3b.store.set('se-foraldrapenning.storageOptIn', '1');
  e3b.store.set('se-foraldrapenning.storageOptInGen', 'gen-other-tab');
  e3b.nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(e3b.store.get('se-foraldrapenning.storageOptInGen'), 'gen-other-tab', 'must NOT clobber newer tab generation');
  assert.equal(e3b.nodes.get('storageBanner').hidden, false, 'should show conflict banner');
  e3b.nodes.get('recoverStorageBtn').dispatch('click'); // Dismiss in conflict mode
  assert.equal(e3b.nodes.get('storageBanner').hidden, true);
  assert.equal(e3b.store.get('se-foraldrapenning.storageOptInGen'), 'gen-other-tab', 'Dismiss must NOT delete other tab keys');
  assert.ok(e3);

  // 4. Subsequent quota failure on Reset preserves save-failure toast (NOT overwritten by toastReset!)
  const e4 = makeEnv();
  e4.nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(e4.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'true');
  e4.setQuotaKey('se-foraldrapenning.state.v2');
  e4.nodes.get('resetBtn').dispatch('click');
  assert.equal(e4.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  assert.equal(e4.nodes.get('toastText').textContent, messages.sv.toastSaveFailed);

  // 5. Normal #resetBtn preserves storageCorruptError
  const e5 = makeEnv([
    ['se-foraldrapenning.storageOptIn', '1'],
    ['se-foraldrapenning.storageOptInGen', 'gen-corrupt'],
    ['se-foraldrapenning.state.v2', '{corrupt']
  ]);
  assert.equal(e5.nodes.get('storageBanner').hidden, false);
  assert.equal(e5.nodes.get('heroTotalOut').textContent, '—');
  e5.nodes.get('resetBtn').dispatch('click');
  assert.equal(e5.nodes.get('heroTotalOut').textContent, '—', 'normal Reset must preserve storageCorruptError');

  // 6. Mid-typing preservation (editingDomId)
  const e6 = makeEnv();
  const inc = e6.nodes.get('p1AnnualIncomeIn');
  inc.dispatch('focus');
  inc.value = '00540000';
  inc.dispatch('input');
  assert.equal(inc.value, '00540000', 'must not reformat while user is typing');

  // 7. Clean share strips ?search & #hash, silent AbortError
  const e7 = makeEnv([], {
    initUrl: 'https://peterkuo.github.io/se-foraldrapenning/?secret=1#i1=999999',
    shareBehavior: async () => { const err = new Error('cancelled'); err.name = 'AbortError'; throw err; }
  });
  await e7.nodes.get('share').dispatch('click');
  assert.equal(e7.shareCalls.length, 1);
  assert.equal(e7.shareCalls[0].url, 'https://peterkuo.github.io/se-foraldrapenning/');
  assert.equal(e7.clipboardWrites.length, 0, 'AbortError must NOT fall back to clipboard');

  // 8. P1-05: 2-tab generation-fenced clearSavedBtn — Tab B rotates OPTIN_GEN_KEY -> Tab A clearSavedBtn enters conflict and preserves Tab B keys!
  const e8 = makeEnv();
  e8.nodes.get('saveLocalBtn').dispatch('click');
  e8.store.set('se-foraldrapenning.storageOptInGen', 'gen-tab-b-newer');
  e8.store.set('se-foraldrapenning.state.v2', '{"v":2,"tab":"B"}');
  e8.nodes.get('clearSavedBtn').dispatch('click');
  assert.equal(e8.store.get('se-foraldrapenning.storageOptInGen'), 'gen-tab-b-newer', 'clearSavedBtn must NOT delete Tab B generation');
  assert.equal(e8.store.get('se-foraldrapenning.state.v2'), '{"v":2,"tab":"B"}', 'clearSavedBtn must NOT delete Tab B state');
  assert.equal(e8.nodes.get('storageBanner').hidden, false, 'clearSavedBtn conflict must show conflict banner');
});
