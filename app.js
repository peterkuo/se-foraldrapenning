'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SeForaldrapenningCalc !== 'undefined' ? SeForaldrapenningCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('SeForaldrapenningCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'se-foraldrapenning.storageOptIn';
  const OPTIN_GEN_KEY = 'se-foraldrapenning.storageOptInGen';
  const STORAGE_V2_KEY = 'se-foraldrapenning.state.v2';
  const STORAGE_V1_KEY = 'se-foraldrapenning.state.v1';
  const STORAGE_MIRROR_KEY = 'se-foraldrapenning.state.v2.mirror';
  const LANG_KEY = 'se-foraldrapenning.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barGrossVal', 'barTaxVal', 'barNetVal', 'barTopUpVal',
    'p1DailyOut', 'p1DailySub',
    'poolOut', 'poolSub',
    'netOut', 'netSub',
    'topUpOut', 'topUpSub',
    'sgiDetailOut', 'poolDetailOut', 'age4DetailOut', 'pbbDetailOut',
    'traceRuleVal'
  ]);

  // Strict v1.1.0 schema using `options: [...]` for all enum fields
  const stateSchema = CK.createStrictStateSchema({
    benefitYear: { type: 'enum', options: [...VALID_YEARS], default: DEFAULT_STATE.benefitYear },
    childrenCount: { type: 'enum', options: [...VALID_CHILDREN], default: DEFAULT_STATE.childrenCount },
    custodyMode: { type: 'enum', options: [...VALID_CUSTODY], default: DEFAULT_STATE.custodyMode },
    scopeEighths: { type: 'enum', options: [...VALID_SCOPES], default: DEFAULT_STATE.scopeEighths },
    p1AnnualIncomeSek: { type: 'int', min: 0, max: MAX_INCOME_SEK, default: DEFAULT_STATE.p1AnnualIncomeSek, v2String: true },
    p1Meets240: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.p1Meets240 },
    p1SgiDays: { type: 'int', min: 0, max: 660, default: DEFAULT_STATE.p1SgiDays },
    p1LagstaDays: { type: 'int', min: 0, max: 180, default: DEFAULT_STATE.p1LagstaDays },
    p1PriorChildSgiDays: { type: 'int', min: 0, max: 660, default: DEFAULT_STATE.p1PriorChildSgiDays },
    p2AnnualIncomeSek: { type: 'int', min: 0, max: MAX_INCOME_SEK, default: DEFAULT_STATE.p2AnnualIncomeSek, v2String: true },
    p2Meets240: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.p2Meets240 },
    p2SgiDays: { type: 'int', min: 0, max: 660, default: DEFAULT_STATE.p2SgiDays },
    p2LagstaDays: { type: 'int', min: 0, max: 180, default: DEFAULT_STATE.p2LagstaDays },
    doubleDays: { type: 'int', min: 0, max: 180, default: DEFAULT_STATE.doubleDays },
    transferSgiDays: { type: 'int', min: 0, max: 270, default: DEFAULT_STATE.transferSgiDays },
    transferLagstaDays: { type: 'int', min: 0, max: 180, default: DEFAULT_STATE.transferLagstaDays },
    transfereeAnnualIncomeSek: { type: 'int', min: 0, max: MAX_INCOME_SEK, default: DEFAULT_STATE.transfereeAnnualIncomeSek, v2String: true },
    transfereeMeets240: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.transfereeMeets240 },
    taxRatePct: { type: 'int', min: 0, max: 60, default: DEFAULT_STATE.taxRatePct },
    topUpMonths: { type: 'int', min: 0, max: 12, default: DEFAULT_STATE.topUpMonths },
    topUpBelowCapPct: { type: 'int', min: 0, max: 100, default: DEFAULT_STATE.topUpBelowCapPct },
    topUpAboveCapPct: { type: 'int', min: 0, max: 100, default: DEFAULT_STATE.topUpAboveCapPct }
  });

  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let currentLang = 'sv';
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const all = typeof messages !== 'undefined' ? messages : {};
    const dict = all[currentLang] || all.sv || {};
    return dict[key] ?? (all.sv && all.sv[key]) ?? key;
  }

  function applyLanguage(lang) {
    const normalized = (typeof matchLanguage === 'function' ? matchLanguage(lang) : null) || 'sv';
    currentLang = normalized;
    if (document.documentElement) document.documentElement.lang = normalized;
    if (el('language')) el('language').value = normalized;
    if (typeof document.querySelectorAll === 'function') {
      for (const node of document.querySelectorAll('[data-text]')) {
        const key = node.dataset?.text || node.getAttribute?.('data-text');
        if (key) node.textContent = t(key);
      }
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return `gen-${Date.now()}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeKey(key, val) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        let liveOpt = null;
        let liveGen = null;
        try {
          liveOpt = localStorage.getItem(OPTIN_KEY);
          liveGen = localStorage.getItem(OPTIN_GEN_KEY);
        } catch {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOpt !== '1' || liveGen !== ctrlGen) {
          return { ok: false, reason: 'revoked' };
        }
        try {
          localStorage.setItem(key, val);
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota', err };
        }
      },
      writeV2(v2Obj) {
        return this.writeKey(STORAGE_V2_KEY, JSON.stringify(v2Obj));
      }
    };
  }

  // NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    try {
      for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  // 4-stage atomic rollback guarded by liveGen === expectedGen || liveGen === null
  function rollbackInitialOptIn(expectedGen) {
    try {
      const liveGen = localStorage.getItem(OPTIN_GEN_KEY);
      if (liveGen === expectedGen || liveGen === null) {
        for (const k of [OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY, LANG_KEY]) {
          localStorage.removeItem(k);
        }
      }
    } catch { /* ignore */ }
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Strict opt-in persistence: 0 localStorage writes before user opts in!
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) {
      return { ok: true, reason: null };
    }
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && res.reason === 'revoked') {
      handleCrossTabRevoke();
      return { ok: false, reason: 'revoked' };
    }
    if (!res.ok) {
      storageOptIn = false;
      optInGen = null;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return { ok: false, reason: 'quota' };
    }
    return { ok: true, reason: null };
  }

  function loadInitialStorageAndHash() {
    currentLang = typeof detectLanguage === 'function' ? detectLanguage() : 'sv';
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        optInGen = localStorage.getItem(OPTIN_GEN_KEY) || newGenToken();
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang && typeof matchLanguage === 'function' && matchLanguage(savedLang)) {
          currentLang = matchLanguage(savedLang);
        }
        const raw = localStorage.getItem(STORAGE_V2_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (stateSchema.isValidV2(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeSeForaldrapenning(candidate).ok) {
              state = candidate;
            } else {
              storageCorruptError = true;
              corruptSeenGen = localStorage.getItem(OPTIN_GEN_KEY);
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = localStorage.getItem(OPTIN_GEN_KEY);
            updateStorageBanner('corrupt');
          }
        }
      }
    } catch {
      storageCorruptError = true;
      try { corruptSeenGen = localStorage.getItem(OPTIN_GEN_KEY); } catch { corruptSeenGen = null; }
      updateStorageBanner('corrupt');
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['jointEqual2026', 'presetJointBtn'],
    ['maxCapTopUp6m', 'presetMaxTopUpBtn'],
    ['twins660Days', 'presetTwinsBtn'],
    ['soleGrandparentTransfer', 'presetSoleTrBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('benefitYearIn', state.benefitYear);
    setSel('childrenCountIn', state.childrenCount);
    setSel('custodyModeIn', state.custodyMode);
    setSel('scopeEighthsIn', state.scopeEighths);
    setSel('p1Meets240In', state.p1Meets240);
    setSel('p2Meets240In', state.p2Meets240);
    setSel('transfereeMeets240In', state.transfereeMeets240);

    const syncInt = (domId, draftKey, valInt) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(valInt);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncInt('p1AnnualIncomeIn', 'p1AnnualIncomeSek', state.p1AnnualIncomeSek);
    syncInt('p1SgiDaysIn', 'p1SgiDays', state.p1SgiDays);
    syncInt('p1LagstaDaysIn', 'p1LagstaDays', state.p1LagstaDays);
    syncInt('p1PriorChildSgiDaysIn', 'p1PriorChildSgiDays', state.p1PriorChildSgiDays);
    syncInt('p2AnnualIncomeIn', 'p2AnnualIncomeSek', state.p2AnnualIncomeSek);
    syncInt('p2SgiDaysIn', 'p2SgiDays', state.p2SgiDays);
    syncInt('p2LagstaDaysIn', 'p2LagstaDays', state.p2LagstaDays);
    syncInt('doubleDaysIn', 'doubleDays', state.doubleDays);
    syncInt('transferSgiDaysIn', 'transferSgiDays', state.transferSgiDays);
    syncInt('transferLagstaDaysIn', 'transferLagstaDays', state.transferLagstaDays);
    syncInt('transfereeAnnualIncomeIn', 'transfereeAnnualIncomeSek', state.transfereeAnnualIncomeSek);
    syncInt('taxRatePctIn', 'taxRatePct', state.taxRatePct);
    syncInt('topUpMonthsIn', 'topUpMonths', state.topUpMonths);
    syncInt('topUpBelowCapPctIn', 'topUpBelowCapPct', state.topUpBelowCapPct);
    syncInt('topUpAboveCapPctIn', 'topUpAboveCapPct', state.topUpAboveCapPct);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barGrossFill', 'barTaxFill', 'barNetFill', 'barTopUpFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'sole-custody-p2-days': return t('errSoleP2');
      case 'sgi-days-exceed-pool': return t('errSgiPool');
      case 'lagsta-days-exceed-pool': return t('errLagstaPool');
      case 'p1-exceeds-reserved-limit':
      case 'p2-exceeds-reserved-limit':
      case 'transfer-exceeds-reserved-limit': return t('errReserved');
      case 'transfer-exceeds-statutory-cap': return t('errTransferCap');
      case 'double-days-exceed-cap': return t('errDoubleCap');
      case 'double-days-exceed-available': return t('errDoubleAvail');
      case 'double-days-240-order-ambiguous': return t('errDouble240');
      case 'lagsta-requires-180-sgi': return t('errLagstaGate');
      case 'conflicting-benefit-year-and-date': return t('errConflictYearDate');
      default: return t('errInvalidInput');
    }
  }

  function fmtNetDays(eighths) {
    const whole = Math.floor(eighths / 8);
    const rem = eighths % 8;
    if (rem === 0) return String(whole);
    return `${whole}.${String(Math.round((rem / 8) * 1000)).replace(/0+$/, '')}`;
  }

  function render() {
    syncControlsFromState();
    syncUndoButtons();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    lastValidResult = res;
    if (el('validationMsg')) {
      el('validationMsg').textContent = '';
      el('validationMsg').hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.snapshot.ruleSetId} · ${res.custodyMode}`;

    const pill = el('statusPill');
    const notice = el('policyNotice');
    if (state.benefitYear === '2027') {
      pill.textContent = t('statusFuture2027');
      pill.dataset.status = 'info';
      if (notice) {
        notice.textContent = t('lawReviewText');
        notice.hidden = false;
      }
    } else if (!res.p1QualifiesSgi) {
      pill.textContent = t('statusLowSgi');
      pill.dataset.status = 'warn';
      if (notice) {
        notice.textContent = currentLang === 'sv'
          ? `Förälder 1 under 24 %-gränsen (${fmtSek(res.sgiThresholdSek)}) — ingen SGI fastställs, grundnivå 250 kr/dag gäller.`
          : `Parent 1 below 24% PBB gate (${fmtSek(res.sgiThresholdSek)}) — SGI is 0 SEK; Grundnivå 250 SEK/day applies.`;
        notice.hidden = false;
      }
    } else {
      pill.textContent = t('statusValid');
      pill.dataset.status = 'ok';
      if (notice) {
        notice.textContent = '';
        notice.hidden = true;
      }
    }

    el('heroTotalOut').textContent = fmtSek(res.totalGrossSek);
    const isSv = currentLang === 'sv';
    const subParts = [`P1 ${fmtSek(res.p1GrossTotalSek)}`];
    if (res.p2GrossTotalSek > 0) subParts.push(`P2 ${fmtSek(res.p2GrossTotalSek)}`);
    if (res.trGrossTotalSek > 0) subParts.push(`${isSv ? 'Mott.' : 'Recip.'} ${fmtSek(res.trGrossTotalSek)}`);
    subParts.push(`${isSv ? 'Est. netto' : 'Est. net'} ${fmtSek(res.totalEstNetSek)} (${state.taxRatePct} %)`);
    if (res.topUpTotalSek > 0) subParts.push(`+${fmtSek(res.topUpTotalSek)} ${isSv ? 'föräldralön' : 'top-up'}`);
    el('heroSubOut').textContent = subParts.join(' · ');

    const maxBar = Math.max(res.totalGrossSek, res.topUpTotalSek, 1);
    const pct = v => `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%`;
    el('barGrossVal').textContent = fmtSek(res.totalGrossSek);
    el('barTaxVal').textContent = fmtSek(res.totalEstTaxSek);
    el('barNetVal').textContent = fmtSek(res.totalEstNetSek);
    el('barTopUpVal').textContent = fmtSek(res.topUpTotalSek);
    el('barGrossFill').style.width = pct(res.totalGrossSek);
    el('barTaxFill').style.width = pct(res.totalEstTaxSek);
    el('barNetFill').style.width = pct(res.totalEstNetSek);
    el('barTopUpFill').style.width = pct(res.topUpTotalSek);

    const dayUnit = isSv ? '/dag' : '/day';
    const perDayLabel = state.scopeEighths === '8'
      ? `${fmtSek(res.p1FullDailySgi)}${dayUnit}`
      : `${fmtSek(res.p1ScopeDailySgi)}${dayUnit} (${state.scopeEighths}/8 ${isSv ? 'av' : 'of'} ${fmtSek(res.p1FullDailySgi)})`;
    el('p1DailyOut').textContent = perDayLabel;
    el('p1DailySub').textContent = `SGI ${fmtSek(res.p1SgiCapped)} (${isSv ? 'tak' : 'cap'} ${fmtSek(res.sgiCeilingSek)})`;

    el('poolOut').textContent = `${fmtNetDays(res.totalNetDaysEighths)} / ${res.poolTotal} d`;
    el('poolSub').textContent = `${res.poolSgi} SGI + ${res.poolLagsta} ${isSv ? 'lägsta' : 'min'} · ${state.doubleDays}/${res.maxDoubleDays} ${isSv ? 'dubb' : 'dbl'}`;

    el('netOut').textContent = fmtSek(res.totalEstNetSek);
    el('netSub').textContent = `−${fmtSek(res.totalEstTaxSek)} (${state.taxRatePct}% ${isSv ? 'indikativ skatt' : 'illustrative tax'})`;

    el('topUpOut').textContent = fmtSek(res.topUpTotalSek);
    el('topUpSub').textContent = res.topUpTotalSek > 0
      ? `${state.topUpMonths} ${isSv ? 'mån' : 'mo'} × ${fmtSek(res.topUpMonthlySek)}/${isSv ? 'mån' : 'mo'} (${state.topUpBelowCapPct}%/${state.topUpAboveCapPct}%)`
      : t('kpiTopUpLabel');

    el('sgiDetailOut').textContent = `P1 ${fmtSek(res.p1SgiCapped)} · P2 ${fmtSek(res.p2SgiCapped)} (24% ${isSv ? 'gräns' : 'gate'} ${fmtSek(res.sgiThresholdSek)})`;
    el('poolDetailOut').textContent = isSv
      ? `${res.custodyMode === 'joint' ? 'Res. 90 SGI/förälder' : 'Ensam vårdnad'} · Dubbel ${state.doubleDays}/${res.maxDoubleDays} · Överlåt ${state.transferSgiDays + state.transferLagstaDays}/${res.maxTransferTotal}`
      : `${res.custodyMode === 'joint' ? '90 SGI res./parent' : 'Sole custody'} · Double ${state.doubleDays}/${res.maxDoubleDays} · Transfer ${state.transferSgiDays + state.transferLagstaDays}/${res.maxTransferTotal}`;
    el('age4DetailOut').textContent = isSv
      ? `Max ${res.age4SavedCap} d efter 4 år · senare av 12 år / åk 5`
      : `Max ${res.age4SavedCap} d after age 4 · later of age 12 / yr 5`;
    el('pbbDetailOut').textContent = `2025: 1 250 · 2026: 1 259 · 2027: 1 267 ${isSv ? 'kr/dag' : 'kr/day'} (PBB ${fmtSek(res.pbbSek)})`;

    return { ok: true, actionsAllowed: true, snapshot: res.snapshot, result: res };
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    return [
      `Sverige Föräldrapenning (${r.snapshot.ruleSetId}, ${r.custodyMode}, ${r.childrenCount} barn)`,
      `PBB: ${fmtSek(r.pbbSek)} · SGI-tak: ${fmtSek(r.sgiCeilingSek)} · 24 %-gräns: ${fmtSek(r.sgiThresholdSek)}`,
      `Förälder 1 SGI: ${fmtSek(r.p1SgiCapped)} -> ${fmtSek(r.p1FullDailySgi)}/dag (${fmtSek(r.p1GrossTotalSek)} brutto)`,
      `Förälder 2 SGI: ${fmtSek(r.p2SgiCapped)} -> ${fmtSek(r.p2FullDailySgi)}/dag (${fmtSek(r.p2GrossTotalSek)} brutto)`,
      `Överlåtna dagar mottagare: ${fmtSek(r.trGrossTotalSek)} brutto`,
      `Total lagstadgad föräldrapenning (brutto): ${fmtSek(r.totalGrossSek)}`,
      `Indikativ preliminärskatt (${state.taxRatePct} %): ${fmtSek(r.totalEstTaxSek)}`,
      `Indikativt netto: ${fmtSek(r.totalEstNetSek)}`,
      `Föräldralön (kollektivavtal, ej lagstadgat): ${fmtSek(r.topUpTotalSek)}`,
      `Totalt brutto inkl. föräldralön: ${fmtSek(r.combinedGrossWithTopUpSek)}`
    ].join('\n');
  }

  // Clean share URL: strips BOTH ?search AND #hash!
  function buildCleanUrl() {
    if (!/^https?:$/.test(location.protocol)) return '';
    try {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    } catch {
      return `${location.origin}${location.pathname}`;
    }
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback below */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Prisbasbelopp (PBB)' }, { kind: 'validated-number', minor: BigInt(r.pbbSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'SGI Ceiling (10 x PBB)' }, { kind: 'validated-number', minor: BigInt(r.sgiCeilingSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Parent 1 SGI' }, { kind: 'validated-number', minor: BigInt(r.p1SgiCapped), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Parent 1 Full Daily SGI Rate' }, { kind: 'validated-number', minor: BigInt(r.p1FullDailySgi), digits: 0 }, { kind: 'text', value: 'SEK/day' }],
      [{ kind: 'text', value: 'Parent 1 Gross Benefit' }, { kind: 'validated-number', minor: BigInt(r.p1GrossTotalSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Parent 2 Gross Benefit' }, { kind: 'validated-number', minor: BigInt(r.p2GrossTotalSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Transferee Gross Benefit' }, { kind: 'validated-number', minor: BigInt(r.trGrossTotalSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Total Statutory Gross Benefit' }, { kind: 'validated-number', minor: BigInt(r.totalGrossSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Illustrative Preliminary Tax' }, { kind: 'validated-number', minor: BigInt(r.totalEstTaxSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Illustrative Net Benefit' }, { kind: 'validated-number', minor: BigInt(r.totalEstNetSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Employer Top-Up (Foraldralon, Policy)' }, { kind: 'validated-number', minor: BigInt(r.topUpTotalSek), digits: 0 }, { kind: 'text', value: 'SEK' }],
      [{ kind: 'text', value: 'Combined Gross (FK + Foraldralon)' }, { kind: 'validated-number', minor: BigInt(r.combinedGrossWithTopUpSek), digits: 0 }, { kind: 'text', value: 'SEK' }]
    ];
    const csvText = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `se-foraldrapenning-${r.snapshot.ruleSetId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  function commitStatePatch(patch, mergeKey = null) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey });
    const out = render();
    if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
  }

  function wireIntInput(domId, draftKey, stateKey, min, max) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseIntStrict(raw, { min, max });
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
      } else {
        const nextDrafts = { ...drafts };
        delete nextDrafts[draftKey];
        drafts = nextDrafts;
        state = { ...state, [stateKey]: parsed };
      }
      historyStack.push({ state: { ...state }, drafts: { ...drafts } }, 'edit', { mergeKey: `in-${draftKey}` });
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = String(state[stateKey]);
      }
    });
  }

  function wireEvents() {
    // Zero auto-mutation on select toggles — contradictions are surfaced transparently!
    el('benefitYearIn')?.addEventListener('change', e => commitStatePatch({ benefitYear: e.target.value }, 'benefitYear'));
    el('childrenCountIn')?.addEventListener('change', e => commitStatePatch({ childrenCount: e.target.value }, 'childrenCount'));
    el('custodyModeIn')?.addEventListener('change', e => commitStatePatch({ custodyMode: e.target.value }, 'custodyMode'));
    el('scopeEighthsIn')?.addEventListener('change', e => commitStatePatch({ scopeEighths: e.target.value }, 'scopeEighths'));
    el('p1Meets240In')?.addEventListener('change', e => commitStatePatch({ p1Meets240: e.target.value }, 'p1Meets240'));
    el('p2Meets240In')?.addEventListener('change', e => commitStatePatch({ p2Meets240: e.target.value }, 'p2Meets240'));
    el('transfereeMeets240In')?.addEventListener('change', e => commitStatePatch({ transfereeMeets240: e.target.value }, 'transfereeMeets240'));

    el('language')?.addEventListener('change', e => {
      applyLanguage(e.target.value);
      render();
      // 0 localStorage writes before explicit opt-in!
      if (storageOptIn && optInGen) {
        const w = createGatedAdapter(optInGen).writeKey(LANG_KEY, currentLang);
        if (!w.ok && w.reason === 'revoked') handleCrossTabRevoke();
        else if (!w.ok) {
          storageOptIn = false;
          optInGen = null;
          if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          showToast(t('toastSaveFailed'));
        }
      }
    });

    wireIntInput('p1AnnualIncomeIn', 'p1AnnualIncomeSek', 'p1AnnualIncomeSek', 0, MAX_INCOME_SEK);
    wireIntInput('p1SgiDaysIn', 'p1SgiDays', 'p1SgiDays', 0, 660);
    wireIntInput('p1LagstaDaysIn', 'p1LagstaDays', 'p1LagstaDays', 0, 180);
    wireIntInput('p1PriorChildSgiDaysIn', 'p1PriorChildSgiDays', 'p1PriorChildSgiDays', 0, 660);
    wireIntInput('p2AnnualIncomeIn', 'p2AnnualIncomeSek', 'p2AnnualIncomeSek', 0, MAX_INCOME_SEK);
    wireIntInput('p2SgiDaysIn', 'p2SgiDays', 'p2SgiDays', 0, 660);
    wireIntInput('p2LagstaDaysIn', 'p2LagstaDays', 'p2LagstaDays', 0, 180);
    wireIntInput('doubleDaysIn', 'doubleDays', 'doubleDays', 0, 180);
    wireIntInput('transferSgiDaysIn', 'transferSgiDays', 'transferSgiDays', 0, 270);
    wireIntInput('transferLagstaDaysIn', 'transferLagstaDays', 'transferLagstaDays', 0, 180);
    wireIntInput('transfereeAnnualIncomeIn', 'transfereeAnnualIncomeSek', 'transfereeAnnualIncomeSek', 0, MAX_INCOME_SEK);
    wireIntInput('taxRatePctIn', 'taxRatePct', 'taxRatePct', 0, 60);
    wireIntInput('topUpMonthsIn', 'topUpMonths', 'topUpMonths', 0, 12);
    wireIntInput('topUpBelowCapPctIn', 'topUpBelowCapPct', 'topUpBelowCapPct', 0, 100);
    wireIntInput('topUpAboveCapPctIn', 'topUpAboveCapPct', 'topUpAboveCapPct', 0, 100);

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        if (state.topUpMonths > 0 && el('taxTopUpDetails')) el('taxTopUpDetails').open = true;
        if ((state.doubleDays > 0 || state.transferSgiDays > 0 || state.transferLagstaDays > 0) && el('doubleTransferDetails')) {
          el('doubleTransferDetails').open = true;
        }
        historyStack.push({ state: { ...state }, drafts: {} }, presetKey);
        const out = render();
        if (out.ok) saveStateIfOptIn();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev.state };
      drafts = { ...(prev.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next.state };
      drafts = { ...(next.drafts || {}) };
      clearHashErrorOnUserAction();
      const out = render();
      if (out.ok && Object.keys(drafts).length === 0) saveStateIfOptIn();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      if (!storageOptIn) {
        // Check BEFORE writing if another tab already holds an active opt-in generation!
        let existingOpt = null;
        let existingGen = null;
        try {
          existingOpt = localStorage.getItem(OPTIN_KEY);
          existingGen = localStorage.getItem(OPTIN_GEN_KEY);
        } catch { /* ignore */ }
        if (existingOpt === '1' && existingGen) {
          storageOptIn = false;
          optInGen = null;
          el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          updateStorageBanner('conflict');
          return;
        }

        // Strict 4-stage atomic opt-in: OPTIN_GEN_KEY FIRST, then OPTIN_KEY, then STORAGE_V2_KEY, then LANG_KEY
        const nextGen = newGenToken();
        try {
          localStorage.setItem(OPTIN_GEN_KEY, nextGen);
          localStorage.setItem(OPTIN_KEY, '1');
          if (lastValidResult && lastValidResult.ok && !activeHashError && !storageCorruptError && Object.keys(drafts).length === 0) {
            localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
          }
          localStorage.setItem(LANG_KEY, currentLang);
        } catch {
          rollbackInitialOptIn(nextGen);
          storageOptIn = false;
          optInGen = null;
          el('saveLocalBtn').setAttribute('aria-pressed', 'false');
          showToast(t('toastQuotaFail'));
          return;
        }
        storageOptIn = true;
        optInGen = nextGen;
        el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        if (storageBannerMode === 'conflict') updateStorageBanner('none');
      } else {
        // Generation-fenced opt-out: stale tab NEVER deletes newer-generation keys!
        let liveGen = null;
        try { liveGen = localStorage.getItem(OPTIN_GEN_KEY); } catch {}
        const sameGen = !liveGen || liveGen === optInGen;
        storageOptIn = false;
        optInGen = null;
        el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (sameGen) {
          clearAllAppStorage();
        } else {
          updateStorageBanner('conflict');
        }
        clearAllHistory(state);
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    if (el('exportCsvBtn')) el('exportCsvBtn').onclick = () => exportCsv();
    if (el('printBtn')) el('printBtn').onclick = () => window.print();

    // Normal #resetBtn NEVER clears storageCorruptError and NEVER overwrites quota save-failure toast!
    const doReset = () => {
      editingDomId = null;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push({ state: { ...state }, drafts: {} }, 'reset');
      const out = render();
      let saveRes = { ok: true, reason: null };
      if (out.ok) saveRes = saveStateIfOptIn();
      if (saveRes.ok || saveRes.reason === 'revoked') {
        showToast(t('toastReset'), { withUndo: true });
      }
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push({ state: { ...state }, drafts: {} }, 'undo-reset');
      const out = render();
      if (out.ok) saveStateIfOptIn();
    });

    const clearSaved = () => {
      // P1-05: Generation-fenced clearSaved — never delete another tab's newer generation!
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const canDelete = liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen) || (storageCorruptError && liveGenRes.value === corruptSeenGen));
      editingDomId = null;
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
      if (canDelete) {
        clearAllAppStorage();
        updateStorageBanner('none');
        render();
        showToast(t('toastSavedClear'));
      } else {
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        render();
      }
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        updateStorageBanner('none');
        return;
      }
      // Generation-fenced corrupt recovery: never delete a newer tab's valid generation!
      let liveOpt = null;
      let liveGen = null;
      try {
        liveOpt = localStorage.getItem(OPTIN_KEY);
        liveGen = localStorage.getItem(OPTIN_GEN_KEY);
      } catch {}
      if (liveOpt === '1' && liveGen && liveGen !== corruptSeenGen) {
        editingDomId = null;
        storageOptIn = false;
        optInGen = null;
        storageCorruptError = false;
        corruptSeenGen = null;
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        updateStorageBanner('none');
        drafts = {};
        clearHashErrorOnUserAction();
        state = { ...DEFAULT_STATE };
        clearAllHistory(state);
        render();
        return;
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });
    el('closeHelpBtn')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && dlg.open && typeof dlg.close === 'function') dlg.close();
    });

    // Mobile tab switcher
    if (typeof document.querySelectorAll === 'function') {
      const grid = document.querySelector('.workbench-grid');
      for (const btn of document.querySelectorAll('.tab-btn')) {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab;
          if (!tab || !grid) return;
          grid.dataset.activeTab = tab;
          for (const other of document.querySelectorAll('.tab-btn')) {
            other.classList.toggle('is-active', other === btn);
          }
        });
      }
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('hashchange', () => {
        editingDomId = null;
        const parsed = parseScenarioHashStatus(location.hash);
        if (parsed.status === 'invalid') {
          activeHashError = parsed.reason || 'invalid-hash';
          drafts = {};
          clearAllHistory(state);
          render();
        } else if (parsed.status === 'empty') {
          activeHashError = null;
          drafts = {};
          clearAllHistory(state);
          render();
        } else if (parsed.status === 'valid' && parsed.state) {
          activeHashError = null;
          drafts = {};
          state = { ...parsed.state };
          clearAllHistory(state);
          render();
        }
      });

      window.addEventListener('storage', e => {
        if (!e || (e.key !== null && ![OPTIN_KEY, OPTIN_GEN_KEY, STORAGE_V2_KEY].includes(e.key))) return;
        if (storageOptIn) {
          let liveOpt = null;
          let liveGen = null;
          try {
            liveOpt = localStorage.getItem(OPTIN_KEY);
            liveGen = localStorage.getItem(OPTIN_GEN_KEY);
          } catch {}
          if (liveOpt !== '1' || liveGen !== optInGen) {
            handleCrossTabRevoke();
          }
        }
      });

      window.addEventListener('error', () => {
        if (el('errorBanner')) el('errorBanner').hidden = false;
      });

      const printOpenedDetails = [];
      window.addEventListener('beforeprint', () => {
        printOpenedDetails.length = 0;
        if (typeof document.querySelectorAll === 'function') {
          for (const d of document.querySelectorAll('main details')) {
            if (!d.open) {
              d.open = true;
              printOpenedDetails.push(d);
            }
          }
        }
      });
      window.addEventListener('afterprint', () => {
        for (const d of printOpenedDetails) d.open = false;
        printOpenedDetails.length = 0;
      });
    }
  }

  if (typeof globalThis !== 'undefined') {
    globalThis.webAppCanReload = () => !editingDomId && Object.keys(drafts).length === 0;
  }

  if (el('version') && typeof RELEASE !== 'undefined') el('version').textContent = RELEASE;
  if (el('lawReview')) {
    try { el('lawReview').hidden = !isLawReviewDue(new Date()); } catch {}
  }

  applyLanguage(currentLang);
  wireEvents();
  render();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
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
  };
}
})();
