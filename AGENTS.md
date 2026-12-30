# AGENTS — `se-foraldrapenning`

- **Model / Region**: `M05` (L2) · `SE` (`Europe/Stockholm`), `calculator-kit v1.1.0`.
- **Single Source of Truth**: `docs/LAW-SPEC.md` (`R0-VERIFIED`) → `tools/calculator-kit/descriptor.json` == `calc-descriptor.js` → `calc.js` → `app.js`.
- **Zero floats**: All monetary and day-fraction arithmetic uses exact `BigInt` whole SEK and `1/8`-day integer accounting.
- **Privacy**: Strict opt-in storage (`se-foraldrapenning.storageOptIn` + UUID `storageOptInGen`); 0 `localStorage` writes before user opts in; Clean Share strips `?search` and `#hash`.
- **Verification**:
  - `node tools/verify.mjs`
  - `node tools/smoke.mjs`
  - `node ../webapp-kit/tools/verify-calc-app.mjs se-foraldrapenning --smoke --require-law-spec`
