'use strict';

// Single-source-of-truth adapter delegating all Sweden 2025/2026/2027 Föräldrapenning (SFB kap. 12, 25, 26, 28
// & SFS 2023:905) exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const SeForaldrapenningCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const SE_2025 = DESCRIPTOR.params.se2025;
const SE_2026 = DESCRIPTOR.params.se2026;
const SE_2027 = DESCRIPTOR.params.se2027;

const LAW_META = Object.freeze({
  region: 'SE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('sv-SE', {
      timeZone: LAW_META.timeZone || 'Europe/Stockholm',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const PBB_2025_SEK = Number(SE_2025.pbbSek); // 58800
const PBB_2026_SEK = Number(SE_2026.pbbSek); // 59200
const PBB_2027_SEK = Number(SE_2027.pbbSek); // 59600
const MAX_INCOME_SEK = 10000000;

const VALID_YEARS = Object.freeze(['2025', '2026', '2027']);
const VALID_CHILDREN = Object.freeze(['1', '2', '3']);
const VALID_CUSTODY = Object.freeze(['joint', 'sole']);
const VALID_SCOPES = Object.freeze(['8', '6', '4', '2', '1']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

const DEFAULT_EVAL_DATES = Object.freeze({
  '2025': '2025-06-15',
  '2026': '2026-06-15',
  '2027': '2027-06-15'
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'benefitYear',
  'childrenCount',
  'custodyMode',
  'scopeEighths',
  'p1AnnualIncomeSek',
  'p1Meets240',
  'p1SgiDays',
  'p1LagstaDays',
  'p1PriorChildSgiDays',
  'p2AnnualIncomeSek',
  'p2Meets240',
  'p2SgiDays',
  'p2LagstaDays',
  'doubleDays',
  'transferSgiDays',
  'transferLagstaDays',
  'transfereeAnnualIncomeSek',
  'transfereeMeets240',
  'taxRatePct',
  'topUpMonths',
  'topUpBelowCapPct',
  'topUpAboveCapPct'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'p1AnnualIncomeSek',
  'p1SgiDays',
  'p1LagstaDays',
  'p1PriorChildSgiDays',
  'p2AnnualIncomeSek',
  'p2SgiDays',
  'p2LagstaDays',
  'doubleDays',
  'transferSgiDays',
  'transferLagstaDays',
  'transfereeAnnualIncomeSek',
  'taxRatePct',
  'topUpMonths',
  'topUpBelowCapPct',
  'topUpAboveCapPct'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'by', 'cc', 'cm', 'sc', 'i1', 'm1', 's1', 'l1', 'pr',
  'i2', 'm2', 's2', 'l2', 'dd', 'ts', 'tl', 'it', 'mt',
  'tx', 'tm', 'tb', 'ta'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  benefitYear: '2026',
  childrenCount: '1',
  custodyMode: 'joint',
  scopeEighths: '8',
  p1AnnualIncomeSek: 540000,
  p1Meets240: '1',
  p1SgiDays: 195,
  p1LagstaDays: 45,
  p1PriorChildSgiDays: 0,
  p2AnnualIncomeSek: 480000,
  p2Meets240: '1',
  p2SgiDays: 195,
  p2LagstaDays: 45,
  doubleDays: 0,
  transferSgiDays: 0,
  transferLagstaDays: 0,
  transfereeAnnualIncomeSek: 0,
  transfereeMeets240: '1',
  taxRatePct: 30,
  topUpMonths: 0,
  topUpBelowCapPct: 10,
  topUpAboveCapPct: 90
});

const SCENARIO_PRESETS = Object.freeze({
  jointEqual2026: DEFAULT_STATE,
  maxCapTopUp6m: Object.freeze({
    ...DEFAULT_STATE,
    p1AnnualIncomeSek: 720000,
    p2AnnualIncomeSek: 592000,
    doubleDays: 60,
    topUpMonths: 6
  }),
  twins660Days: Object.freeze({
    ...DEFAULT_STATE,
    childrenCount: '2',
    p1AnnualIncomeSek: 592000,
    p1SgiDays: 240,
    p1LagstaDays: 90,
    p2AnnualIncomeSek: 592000,
    p2SgiDays: 240,
    p2LagstaDays: 90,
    doubleDays: 120
  }),
  soleGrandparentTransfer: Object.freeze({
    ...DEFAULT_STATE,
    custodyMode: 'sole',
    p1AnnualIncomeSek: 480000,
    p1SgiDays: 390,
    p1LagstaDays: 30,
    p2AnnualIncomeSek: 0,
    p2SgiDays: 0,
    p2LagstaDays: 0,
    doubleDays: 30,
    transferSgiDays: 0,
    transferLagstaDays: 60
  })
});

function fmtSek(amountSek) {
  return CK.formatMinorCurrencyBigInt(amountSek, {
    digits: 0,
    decimal: ',',
    group: ' ',
    symbol: 'kr',
    symbolPosition: 'suffix',
    space: ' ',
    signed: false
  });
}

function fmtSignedSek(amountSek) {
  return CK.formatMinorCurrencyBigInt(amountSek, {
    digits: 0,
    decimal: ',',
    group: ' ',
    symbol: 'kr',
    symbolPosition: 'suffix',
    space: ' ',
    signed: true
  });
}

function parseIntStrict(raw, { min = 0, max = MAX_INCOME_SEK } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: ',',
    group: ' ',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const m = { ...DEFAULT_STATE, ...input };
  if (!VALID_YEARS.includes(m.benefitYear)) throw new RangeError(`Invalid benefitYear: ${m.benefitYear}`);
  if (!VALID_CHILDREN.includes(m.childrenCount)) throw new RangeError(`Invalid childrenCount: ${m.childrenCount}`);
  if (!VALID_CUSTODY.includes(m.custodyMode)) throw new RangeError(`Invalid custodyMode: ${m.custodyMode}`);
  if (!VALID_SCOPES.includes(m.scopeEighths)) throw new RangeError(`Invalid scopeEighths: ${m.scopeEighths}`);
  if (!VALID_BOOL_FLAGS.includes(m.p1Meets240)) throw new RangeError(`Invalid p1Meets240: ${m.p1Meets240}`);
  if (!VALID_BOOL_FLAGS.includes(m.p2Meets240)) throw new RangeError(`Invalid p2Meets240: ${m.p2Meets240}`);
  if (!VALID_BOOL_FLAGS.includes(m.transfereeMeets240)) throw new RangeError(`Invalid transfereeMeets240: ${m.transfereeMeets240}`);

  assertSafeIntInRange(m.p1AnnualIncomeSek, 0, MAX_INCOME_SEK, 'p1AnnualIncomeSek');
  assertSafeIntInRange(m.p1SgiDays, 0, 660, 'p1SgiDays');
  assertSafeIntInRange(m.p1LagstaDays, 0, 180, 'p1LagstaDays');
  assertSafeIntInRange(m.p1PriorChildSgiDays, 0, 660, 'p1PriorChildSgiDays');
  assertSafeIntInRange(m.p2AnnualIncomeSek, 0, MAX_INCOME_SEK, 'p2AnnualIncomeSek');
  assertSafeIntInRange(m.p2SgiDays, 0, 660, 'p2SgiDays');
  assertSafeIntInRange(m.p2LagstaDays, 0, 180, 'p2LagstaDays');
  assertSafeIntInRange(m.doubleDays, 0, 180, 'doubleDays');
  assertSafeIntInRange(m.transferSgiDays, 0, 270, 'transferSgiDays');
  assertSafeIntInRange(m.transferLagstaDays, 0, 180, 'transferLagstaDays');
  assertSafeIntInRange(m.transfereeAnnualIncomeSek, 0, MAX_INCOME_SEK, 'transfereeAnnualIncomeSek');
  assertSafeIntInRange(m.taxRatePct, 0, 60, 'taxRatePct');
  assertSafeIntInRange(m.topUpMonths, 0, 12, 'topUpMonths');
  assertSafeIntInRange(m.topUpBelowCapPct, 0, 100, 'topUpBelowCapPct');
  assertSafeIntInRange(m.topUpAboveCapPct, 0, 100, 'topUpAboveCapPct');

  return Object.freeze({ ...m });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `by=${encodeURIComponent(s.benefitYear)}`,
    `cc=${encodeURIComponent(s.childrenCount)}`,
    `cm=${encodeURIComponent(s.custodyMode)}`,
    `sc=${encodeURIComponent(s.scopeEighths)}`,
    `i1=${encodeURIComponent(String(s.p1AnnualIncomeSek))}`,
    `m1=${encodeURIComponent(s.p1Meets240)}`,
    `s1=${encodeURIComponent(String(s.p1SgiDays))}`,
    `l1=${encodeURIComponent(String(s.p1LagstaDays))}`,
    `pr=${encodeURIComponent(String(s.p1PriorChildSgiDays))}`,
    `i2=${encodeURIComponent(String(s.p2AnnualIncomeSek))}`,
    `m2=${encodeURIComponent(s.p2Meets240)}`,
    `s2=${encodeURIComponent(String(s.p2SgiDays))}`,
    `l2=${encodeURIComponent(String(s.p2LagstaDays))}`,
    `dd=${encodeURIComponent(String(s.doubleDays))}`,
    `ts=${encodeURIComponent(String(s.transferSgiDays))}`,
    `tl=${encodeURIComponent(String(s.transferLagstaDays))}`,
    `it=${encodeURIComponent(String(s.transfereeAnnualIncomeSek))}`,
    `mt=${encodeURIComponent(s.transfereeMeets240)}`,
    `tx=${encodeURIComponent(String(s.taxRatePct))}`,
    `tm=${encodeURIComponent(String(s.topUpMonths))}`,
    `tb=${encodeURIComponent(String(s.topUpBelowCapPct))}`,
    `ta=${encodeURIComponent(String(s.topUpAboveCapPct))}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') return { status: 'empty', state: null, reason: null };
  if (parsed.status !== 'valid') return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };

  const p = parsed.params;
  const has = k => Object.prototype.hasOwnProperty.call(p, k);
  const next = { ...DEFAULT_STATE };

  const enumSpecs = [
    ['by', 'benefitYear', VALID_YEARS],
    ['cc', 'childrenCount', VALID_CHILDREN],
    ['cm', 'custodyMode', VALID_CUSTODY],
    ['sc', 'scopeEighths', VALID_SCOPES],
    ['m1', 'p1Meets240', VALID_BOOL_FLAGS],
    ['m2', 'p2Meets240', VALID_BOOL_FLAGS],
    ['mt', 'transfereeMeets240', VALID_BOOL_FLAGS]
  ];
  for (const [hk, sk, valid] of enumSpecs) {
    if (has(hk)) {
      if (!valid.includes(p[hk])) return { status: 'invalid', state: null, reason: `invalid-${sk}` };
      next[sk] = p[hk];
    }
  }

  const intSpecs = [
    ['i1', 'p1AnnualIncomeSek', 0, MAX_INCOME_SEK],
    ['s1', 'p1SgiDays', 0, 660],
    ['l1', 'p1LagstaDays', 0, 180],
    ['pr', 'p1PriorChildSgiDays', 0, 660],
    ['i2', 'p2AnnualIncomeSek', 0, MAX_INCOME_SEK],
    ['s2', 'p2SgiDays', 0, 660],
    ['l2', 'p2LagstaDays', 0, 180],
    ['dd', 'doubleDays', 0, 180],
    ['ts', 'transferSgiDays', 0, 270],
    ['tl', 'transferLagstaDays', 0, 180],
    ['it', 'transfereeAnnualIncomeSek', 0, MAX_INCOME_SEK],
    ['tx', 'taxRatePct', 0, 60],
    ['tm', 'topUpMonths', 0, 12],
    ['tb', 'topUpBelowCapPct', 0, 100],
    ['ta', 'topUpAboveCapPct', 0, 100]
  ];
  for (const [hk, sk, min, max] of intSpecs) {
    if (has(hk)) {
      const v = parseIntStrict(p[hk], { min, max });
      if (v === null) return { status: 'invalid', state: null, reason: `invalid-${sk}` };
      next[sk] = v;
    }
  }

  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function failResult(errorField, reason) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    errorField: errorField || null,
    reason: reason || 'invalid-input'
  });
}

function resolveIntField(rawInput, key, min, max, defaultVal) {
  if (!Object.prototype.hasOwnProperty.call(rawInput, key)) {
    return { ok: true, str: String(defaultVal), num: defaultVal };
  }
  const parsed = parseIntStrict(rawInput[key], { min, max });
  if (parsed === null) return { ok: false, field: key, reason: `invalid-${key}` };
  return { ok: true, str: String(parsed), num: parsed };
}

function yearForIsoDate(iso) {
  if (iso >= '2025-01-01' && iso < '2026-01-01') return '2025';
  if (iso >= '2026-01-01' && iso < '2027-01-01') return '2026';
  if (iso >= '2027-01-01' && iso < '2028-01-01') return '2027';
  return null;
}

function computeSeForaldrapenning(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(null, err.message);
  }

  const has = k => Object.prototype.hasOwnProperty.call(rawInput, k);
  const explicitYear = has('benefitYear');
  const benefitYear = explicitYear ? rawInput.benefitYear : DEFAULT_STATE.benefitYear;
  if (typeof benefitYear !== 'string' || !VALID_YEARS.includes(benefitYear)) {
    return failResult('benefitYear', 'invalid-benefit-year');
  }

  const fallbackDate = DEFAULT_EVAL_DATES[benefitYear];
  const dateRes = CK.resolveEvaluationDateStrict(rawInput.evaluationDate, options.evaluationDate, fallbackDate);
  if (!dateRes.ok) return failResult('evaluationDate', dateRes.reason);

  const dateYear = yearForIsoDate(dateRes.date);
  if (!dateYear) return failResult('evaluationDate', 'out-of-supported-year-window');

  const hasExplicitDate = has('evaluationDate') || Object.prototype.hasOwnProperty.call(options, 'evaluationDate');
  if (explicitYear && hasExplicitDate && dateYear !== benefitYear) {
    return failResult('benefitYear', 'conflicting-benefit-year-and-date');
  }

  const childrenCount = has('childrenCount') ? rawInput.childrenCount : DEFAULT_STATE.childrenCount;
  if (!VALID_CHILDREN.includes(childrenCount)) return failResult('childrenCount', 'invalid-childrenCount');
  const custodyMode = has('custodyMode') ? rawInput.custodyMode : DEFAULT_STATE.custodyMode;
  if (!VALID_CUSTODY.includes(custodyMode)) return failResult('custodyMode', 'invalid-custodyMode');
  const scopeEighths = has('scopeEighths') ? rawInput.scopeEighths : DEFAULT_STATE.scopeEighths;
  if (!VALID_SCOPES.includes(scopeEighths)) return failResult('scopeEighths', 'invalid-scopeEighths');
  const p1Meets240 = has('p1Meets240') ? rawInput.p1Meets240 : DEFAULT_STATE.p1Meets240;
  if (!VALID_BOOL_FLAGS.includes(p1Meets240)) return failResult('p1Meets240', 'invalid-p1Meets240');
  const p2Meets240 = has('p2Meets240') ? rawInput.p2Meets240 : DEFAULT_STATE.p2Meets240;
  if (!VALID_BOOL_FLAGS.includes(p2Meets240)) return failResult('p2Meets240', 'invalid-p2Meets240');
  const transfereeMeets240 = has('transfereeMeets240') ? rawInput.transfereeMeets240 : DEFAULT_STATE.transfereeMeets240;
  if (!VALID_BOOL_FLAGS.includes(transfereeMeets240)) return failResult('transfereeMeets240', 'invalid-transfereeMeets240');

  const i1 = resolveIntField(rawInput, 'p1AnnualIncomeSek', 0, MAX_INCOME_SEK, DEFAULT_STATE.p1AnnualIncomeSek);
  if (!i1.ok) return failResult(i1.field, i1.reason);
  const s1 = resolveIntField(rawInput, 'p1SgiDays', 0, 660, DEFAULT_STATE.p1SgiDays);
  if (!s1.ok) return failResult(s1.field, s1.reason);
  const l1 = resolveIntField(rawInput, 'p1LagstaDays', 0, 180, DEFAULT_STATE.p1LagstaDays);
  if (!l1.ok) return failResult(l1.field, l1.reason);
  const pr = resolveIntField(rawInput, 'p1PriorChildSgiDays', 0, 660, DEFAULT_STATE.p1PriorChildSgiDays);
  if (!pr.ok) return failResult(pr.field, pr.reason);
  const i2 = resolveIntField(rawInput, 'p2AnnualIncomeSek', 0, MAX_INCOME_SEK, DEFAULT_STATE.p2AnnualIncomeSek);
  if (!i2.ok) return failResult(i2.field, i2.reason);
  const s2 = resolveIntField(rawInput, 'p2SgiDays', 0, 660, DEFAULT_STATE.p2SgiDays);
  if (!s2.ok) return failResult(s2.field, s2.reason);
  const l2 = resolveIntField(rawInput, 'p2LagstaDays', 0, 180, DEFAULT_STATE.p2LagstaDays);
  if (!l2.ok) return failResult(l2.field, l2.reason);
  const dd = resolveIntField(rawInput, 'doubleDays', 0, 180, DEFAULT_STATE.doubleDays);
  if (!dd.ok) return failResult(dd.field, dd.reason);
  const ts = resolveIntField(rawInput, 'transferSgiDays', 0, 270, DEFAULT_STATE.transferSgiDays);
  if (!ts.ok) return failResult(ts.field, ts.reason);
  const tl = resolveIntField(rawInput, 'transferLagstaDays', 0, 180, DEFAULT_STATE.transferLagstaDays);
  if (!tl.ok) return failResult(tl.field, tl.reason);
  const it = resolveIntField(rawInput, 'transfereeAnnualIncomeSek', 0, MAX_INCOME_SEK, DEFAULT_STATE.transfereeAnnualIncomeSek);
  if (!it.ok) return failResult(it.field, it.reason);
  const tx = resolveIntField(rawInput, 'taxRatePct', 0, 60, DEFAULT_STATE.taxRatePct);
  if (!tx.ok) return failResult(tx.field, tx.reason);
  const tm = resolveIntField(rawInput, 'topUpMonths', 0, 12, DEFAULT_STATE.topUpMonths);
  if (!tm.ok) return failResult(tm.field, tm.reason);
  const tb = resolveIntField(rawInput, 'topUpBelowCapPct', 0, 100, DEFAULT_STATE.topUpBelowCapPct);
  if (!tb.ok) return failResult(tb.field, tb.reason);
  const ta = resolveIntField(rawInput, 'topUpAboveCapPct', 0, 100, DEFAULT_STATE.topUpAboveCapPct);
  if (!ta.ok) return failResult(ta.field, ta.reason);

  // Exact cross-field contradiction guards mirroring descriptor.json (zero silent clamping!)
  const cc = Number(childrenCount);
  const sc = Number(scopeEighths);
  const poolSgi = cc === 1 ? 390 : (cc === 2 ? 480 : 660);
  const poolLagsta = cc === 1 ? 90 : 180;
  const maxDouble = 60 * cc;
  const maxTransfer = 90 * cc;

  if (custodyMode === 'sole' && (s2.num > 0 || l2.num > 0)) {
    return failResult('p2SgiDays', 'sole-custody-p2-days');
  }
  const priorSgiEighths = pr.num * 8;
  const p1SgiEighths = s1.num * sc;
  const p2SgiEighths = s2.num * sc;
  const trSgiEighths = ts.num * sc;
  const p1LagstaEighths = l1.num * sc;
  const p2LagstaEighths = l2.num * sc;
  const totalSgiEighths = p1SgiEighths + p2SgiEighths + trSgiEighths;
  const combinedSgiEighths = priorSgiEighths + totalSgiEighths;
  const totalLagstaEighths = (l1.num + l2.num + tl.num) * sc;
  const doubleEighths = dd.num * sc;
  const p1DblSgiMin = Math.max(0, doubleEighths - p1LagstaEighths);
  const p2DblSgiMin = Math.max(0, doubleEighths - p2LagstaEighths);

  if ((ts.num + tl.num) * sc > maxTransfer * 8) {
    return failResult('transferSgiDays', 'transfer-exceeds-statutory-cap');
  }
  if (custodyMode === 'joint') {
    if (trSgiEighths > (poolSgi - 180) * 8) return failResult('transferSgiDays', 'transfer-exceeds-reserved-limit');
    if (p1SgiEighths + trSgiEighths + p2DblSgiMin > (poolSgi - 90) * 8) return failResult('p1SgiDays', 'p1-exceeds-reserved-limit');
    if (p2SgiEighths + trSgiEighths + p1DblSgiMin > (poolSgi - 90) * 8) return failResult('p2SgiDays', 'p2-exceeds-reserved-limit');
  }
  if (combinedSgiEighths > poolSgi * 8) {
    return failResult('p1SgiDays', 'sgi-days-exceed-pool');
  }
  if (totalLagstaEighths > poolLagsta * 8) {
    return failResult('p1LagstaDays', 'lagsta-days-exceed-pool');
  }
  if (doubleEighths > maxDouble * 8) {
    return failResult('doubleDays', 'double-days-exceed-cap');
  }
  const p1Tot = s1.num + l1.num;
  const p2Tot = s2.num + l2.num;
  const trTot = ts.num + tl.num;
  if (dd.num > p1Tot || dd.num > (custodyMode === 'joint' ? p2Tot : trTot)) {
    return failResult('doubleDays', 'double-days-exceed-available');
  }
  if (dd.num > 0 && pr.num < 180 && (p1Meets240 === '0' || p2Meets240 === '0' || transfereeMeets240 === '0')) {
    return failResult('doubleDays', 'double-days-240-order-ambiguous');
  }
  if (totalLagstaEighths > 0 && combinedSgiEighths < 180 * 8) {
    return failResult('p1LagstaDays', 'lagsta-requires-180-sgi');
  }

  const engineInput = {
    childrenCount,
    custodyMode,
    scopeEighths,
    p1AnnualIncomeSek: i1.str,
    p1Meets240,
    p1SgiDays: s1.str,
    p1LagstaDays: l1.str,
    p1PriorChildSgiDays: pr.str,
    p2AnnualIncomeSek: i2.str,
    p2Meets240,
    p2SgiDays: s2.str,
    p2LagstaDays: l2.str,
    doubleDays: dd.str,
    transferSgiDays: ts.str,
    transferLagstaDays: tl.str,
    transfereeAnnualIncomeSek: it.str,
    transfereeMeets240,
    taxRatePct: tx.str,
    topUpMonths: tm.str,
    topUpBelowCapPct: tb.str,
    topUpAboveCapPct: ta.str
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: dateRes.date });
  if (!res.actionsAllowed) {
    return failResult(res.errorField, res.reason);
  }

  const out = res.snapshot.outputs;
  const toNum = v => {
    if (typeof v === 'bigint') return Number(v);
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    throw new TypeError(`Expected BigInt or finite number output, got ${typeof v}: ${String(v)}`);
  };

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    errorField: null,
    reason: null,
    ruleSetId: res.ruleSetId,
    evaluationDate: dateRes.date,
    effectiveYear: dateYear,
    childrenCount,
    custodyMode,
    scopeEighths,
    pbbSek: toNum(out.pbbSek),
    sgiThresholdSek: toNum(out.sgiThresholdSek),
    sgiCeilingSek: toNum(out.sgiCeilingSek),
    poolSgi: toNum(out.poolSgi),
    poolLagsta: toNum(out.poolLagsta),
    poolTotal: toNum(out.poolTotal),
    age4SavedCap: toNum(out.age4SavedCap),
    maxDoubleDays: toNum(out.maxDoubleDays),
    maxTransferTotal: toNum(out.maxTransferTotal),
    totalNetDaysEighths: toNum(out.totalNetDaysEighths),
    p1QualifiesSgi: Boolean(out.p1QualifiesSgi),
    p1SgiCapped: toNum(out.p1SgiCapped),
    p1FullDailySgi: toNum(out.p1FullDailySgi),
    p1ScopeDailySgi: toNum(out.p1ScopeDailySgi),
    p1GrundDays: toNum(out.p1GrundDays),
    p1SgiRateDays: toNum(out.p1SgiRateDays),
    p1GrossSgiTotalSek: toNum(out.p1GrossSgiTotalSek),
    p1GrossLagstaSek: toNum(out.p1GrossLagstaSek),
    p1GrossTotalSek: toNum(out.p1GrossTotalSek),
    p1EstTaxSek: toNum(out.p1EstTaxSek),
    p1EstNetSek: toNum(out.p1EstNetSek),
    p2QualifiesSgi: Boolean(out.p2QualifiesSgi),
    p2SgiCapped: toNum(out.p2SgiCapped),
    p2FullDailySgi: toNum(out.p2FullDailySgi),
    p2GrossTotalSek: toNum(out.p2GrossTotalSek),
    trSgiCapped: toNum(out.trSgiCapped),
    trFullDailySgi: toNum(out.trFullDailySgi),
    trGrossTotalSek: toNum(out.trGrossTotalSek),
    totalGrossSek: toNum(out.totalGrossSek),
    totalEstTaxSek: toNum(out.totalEstTaxSek),
    totalEstNetSek: toNum(out.totalEstNetSek),
    topUpMonthlySek: toNum(out.topUpMonthlySek),
    topUpTotalSek: toNum(out.topUpTotalSek),
    combinedGrossWithTopUpSek: toNum(out.combinedGrossWithTopUpSek),
    snapshot: res.snapshot
  });
}

function evaluateRuntimeWithDrafts(stateInput = {}, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateInput, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(null, err.message);
  }

  let norm;
  try {
    norm = normalizeStateRuntime(stateInput);
  } catch (err) {
    return failResult(null, err.message);
  }

  const has = k => Object.prototype.hasOwnProperty.call(drafts, k);
  const ci = { ...norm };
  for (const k of RUNTIME_DRAFT_ALLOWED_KEYS) {
    if (has(k)) ci[k] = drafts[k];
  }
  return computeSeForaldrapenning(ci, options);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  PBB_2025_SEK,
  PBB_2026_SEK,
  PBB_2027_SEK,
  MAX_INCOME_SEK,
  VALID_YEARS,
  VALID_CHILDREN,
  VALID_CUSTODY,
  VALID_SCOPES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtSek,
  fmtSignedSek,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeSeForaldrapenning,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SeForaldrapenningCalc;
}
if (typeof globalThis !== 'undefined') {
  globalThis.SeForaldrapenningCalc = SeForaldrapenningCalc;
}
