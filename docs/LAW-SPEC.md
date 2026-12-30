# LAW-SPEC — `se-foraldrapenning` (`Sweden` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `se-foraldrapenning`
- **Primary Model / Region**: `M05` (L2) · `SE` (`timeZone`: `Europe/Stockholm`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - *Selectable Fixed-PBB-Year Estimator*: Supports **`2026`** (Default Active: `PBB = 59,200 SEK`, `10 × PBB = 592,000 SEK`, max `1,259 SEK/day`, `2026-01-01`–`2026-12-31`), **`2025`** (Historical: `PBB = 58,800 SEK`, `10 × PBB = 588,000 SEK`, max `1,250 SEK/day`, `2025-01-01`–`2025-12-31`), and **`2027`** (Enacted Future-Scheduled: `PBB = 59,600 SEK`, `10 × PBB = 596,000 SEK`, max `1,267 SEK/day`, effective `2027-01-01`–`2027-12-31`). Claims spanning a calendar year boundary recalculate against the new year's PBB from 1 January; v1.0 evaluates a single selected benefit year cleanly and discloses cross-year PBB transitions.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `se-sfb-foraldrapenning-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, *Socialförsäkringsbalk (2010:110)* [SFB] kap. 12, 25, 26, 28 + Regeringen/SCB 2026 Prisbasbelopp `59,200 SEK` + 1 July 2024 Reform `SFS 2023:905`):
    - **Prisbasbelopp (PBB)**: `59,200 SEK` (`2025` historical: `58,800 SEK`; `2027` enacted future-scheduled: `59,600 SEK`).
    - **SGI 24% Qualification Threshold BEFORE Rounding Down to `100 SEK` (`SFB 25 kap. 3 § & 5 §`, `Vägledning 2004:5 pp. 35–36`)**: First test **raw unrounded** annual qualifying earned income against `roundHalfUp(24% × PBB)` (**`14,208 SEK`** in 2026; `14,112 SEK` in 2025; `14,304 SEK` in 2027). If raw annual income `< 14,208 SEK` (including `14,200–14,207 SEK`), SGI is **`0 SEK`** (Grundnivå only). ONLY if raw annual income `>= 14,208 SEK`, round DOWN to nearest `100 SEK` (`floor(income / 100) × 100`, giving minimum qualifying SGI `14,200 SEK` in 2026) and cap at `10 × PBB` (`592,000 SEK` in 2026, `SFB 12 kap. 26 §`).
    - **SGI-nivå Formula & Rounding (`SFB 12 kap. 25 §`, `28 kap. 7 & 10 §§`)**: `dailySgi = roundHalfUp((sgiCapped × 0.97 × 0.80) / 365)` to nearest **whole SEK** (`0.50 SEK` rounds UP), floored at **Grundnivå (`250 SEK/day`)**. 2026 maximum = **`1,259 SEK/day`**.
    - **Flat-Rate Statutory Tiers (`SFB 12 kap. 19, 23–24 §§`)**: **Grundnivå** = `250 SEK/day`; **Lägstanivå** = `180 SEK/day` (usable only after `180` SGI-level/grundnivå days have been taken for the child, `SFB 12 kap. 19 §`).
    - **240-Day Rule (*240-dagarsvillkoret*, `SFB 12 kap. 35 §`)**: Scoped to Sweden-resident parents with **full residence-based + work-based insurance** (*bosättningsbaserad + arbetsbaserad försäkring*). To receive SGI-nivå (above Grundnivå `250 SEK/day`) during the **child's first 180 SGI-level days** (counted jointly across both parents), the parent must have been insured for SGI above `180 SEK/day` sickness-benefit level (`~85,000 SEK/yr`) for at least `240` consecutive days prior to estimated/actual birth; otherwise those initial `180` SGI-level days are paid at `250 SEK/day` (Grundnivå), and subsequent SGI-level days (`181+`) revert to `effectiveSgiDaily`. *(Note: work-only insured claimants without residence-based insurance who fail the 240-day rule do not automatically qualify for 250 SEK Grundnivå or 180 SEK Lägstanivå — out of scope.)*
    - **Day Allowances & Multiples (`SFB 12 kap. 12 §`, incl. `12 kap. 12 § 3 st.`)**: `1` child = **`480` days** (`390` SGI + `90` lägstanivå); Twins (`2` children) = **`660` days** (`480` SGI + `180` lägstanivå, adding `+90` SGI and `+90` lägstanivå); Triplets (`3` children) = **`840` days** (`660` SGI + `180` lägstanivå, adding `+180` SGI days per child beyond the second).
    - **Reserved Days (`SFB 12 kap. 17 §`)**: Applies to children born `>= 2016` (pre-2016 `60`-day rule out of scope). Joint custody (*gemensam vårdnad*) splits days `50/50` initially with **`90` SGI-level days (including Grundnivå days) reserved per parent** (non-transferable, forfeited if unused; note a sole qualifying parent in joint custody may receive all days). Sole custody (*ensam vårdnad*) receives the full pool (`480` / `660` / `840`).
    - **Double Days (*Dubbeldagar*, `SFB 12 kap. 4 a §`, `SFS 2023:905`, `Vägledning 2002:1 pp. 91, 102–103`, eff. `2024-07-01`)**: Up to **`60 × childCount` double days** (`60` single, `120` twins, `180` triplets) during the child's first **`15` months**; each double day consumes **`2` net days** (`1` per person simultaneously); cannot draw from reserved `90` SGI days. A **sole custodian CAN take Dubbeldagar together with an eligible non-guardian transferee** (when transferred days `> 0`, `doubleDays <= transferredDays` and `<= 60 × childCount`). Both takers must claim the **same day fraction** (`100%/75%/50%/25%/12.5%`), though they may use different benefit levels.
    - **Transfer to Non-Guardian (*Överlåta dagar*, `SFB 12 kap. 17 b §`, `SFS 2023:905`, eff. `2024-07-01`)**: Up to **`45 × childCount` days per parent** (joint custody: `45/90/135` per parent, `90/180/270` combined) or **`90 × childCount` days** (sole custody: `90/180/270`) may be transferred to another insured person (e.g., grandparent). Recipient must satisfy own Swedish insurance & applicable 240-day rule and **cannot re-transfer**; may be SGI-nivå (paid on recipient's SGI/grundnivå) or lägstanivå (`180 SEK/day`); cannot draw from reserved `90` SGI days.
    - **Partial-Day Scope (`SFB 12 kap. 9 & 32 §§`, `28 kap. 10 §`)**: Core statutory oracles target full-day (`100%`) benefit; partial-day scopes (`3/4`, `1/2`, `1/4`, `1/8`) are modeled as an illustrative secondary calculation using exact `1/8`-day integer accounting (`scopeEighths ∈ {8, 6, 4, 2, 1}`), rounding per-calendar-day payout half-up to whole SEK.
    - **Age Limits & Age-4 Saved Cap (`SFB 12 kap. 13 §`, `41 a–h §§`)**: Final deadline is the **LATER** of child turning **`12` years** or finishing **year 5 of compulsory school (*årskurs 5*)**. After child turns **`4` years**, max **`96` days** (1 child), **`132` days** (twins), or **`168` days** (triplets) may be saved, split proportionally between parents (`12 kap. 41 a–h §§`).
    - **Non-Workday Rule (`2025-04-01`, `SFB 12 kap.`)**: Calculator models **eligible benefit days** only; users planning weekend/holiday claims must note the `2025-04-01` rule requiring adjacent workday coverage for `<= 4` consecutive non-workdays.
    - **Tax & Employer Top-Up Boundaries**: Statutory output is **Gross SEK** (taxable earned income & pensionable `PGI`). Preliminary tax (*preliminärskatt* — municipal *skattetabell* for main income or `30%` flat for side income) is modeled strictly as an **illustrative user-editable withholding rate**, not final Skatteverket tax assessment. Employer top-up (*Föräldralön*, e.g., collective agreement `10%` up to `10 × PBB` + `90%` above `10 × PBB`) is strictly an **illustrative non-statutory collective-agreement parameter**.
    - **Explicit Exclusions**: *Tillfällig föräldrapenning* (`10-dagar vid barns födelse`, `SFB 13 kap. 10–14 §§`, capped at `7.5 × PBB = 444,000 SEK` in 2026) and *VAB* (care of sick child) are out of scope of core Föräldrapenning calculation (referenced informatively only); pre-2016 `60`-day reserved rule, work-only insured claimants without residence-based insurance, *Graviditetspenning*, *SGI-skydd* continuity edge cases, self-employed *enskild firma* SGI assessment, adoption date rules, and cross-year automatic PBB splitting are explicitly out of scope.
    - **Refusal / Input Validation**: Refuse calculation and retract outputs on negative/non-numeric inputs, unsupported years, invalid `scopeEighths`, `prior + planned` SGI days exceeding statutory pool, joint-custody allocations/transfers/Dubbeldagar invading either parent's `90` reserved SGI days, concurrent Dubbeldagar inside the first `180` SGI days when any party (`P1`, `P2`, or transferee) fails the 240-day rule (`double-days-240-order-ambiguous`), net `doubleDays > 60 × childCount` (or sole custody `doubleDays > transferredDays`), non-guardian transfer exceeding `45 × childCount` per joint parent or `90 × childCount` sole parent, or lägstanivå usage before `180` SGI-level days are planned/used (`SFB 12 kap. 19 §`).
- **Review**: Independently audited against Swedish primary legislation (*Socialförsäkringsbalk 2010:110*, `SFS 2023:905`, *Föräldraledighetslagen 1995:584*), Regeringen/SCB PBB decrees, Försäkringskassan (`forsakringskassan.se`, `Vägledning 2004:5` & `2002:1`), and Skatteverket + Codex R0 dual-audit (`01a2c772-acf0-78d1-b6ff-4b1cdc494125`). Collective agreement *Föräldralön* and illustrative preliminary tax withholding are explicitly separated from statutory Försäkringskassan entitlements.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Sveriges Riksdag — *Socialförsäkringsbalk (2010:110)* [SFB]: kap. 12 (4 a § dubbeldagar, 9 & 32 §§ partial scopes, 12 § incl. 3 st. 480/660/840 days, 13 & 41 a–h §§ age-4 saved cap & later of age 12 / årskurs 5, 17 & 17 b §§ 90 reserved days & non-guardian transfer, 19 § / 22–26 §§ lägstanivå/grundnivå/SGI-nivå & 10 PBB cap, 35 § 240-day rule), kap. 25 (3 § 24% PBB SGI threshold & 5 § round-down to 100 SEK), kap. 28 (7 § `0.97 × 0.80 / 365`, 10 § whole-SEK rounding) | `2011-01-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/socialforsakringsbalk-2010110_sfs-2010-110/ |
| S2 | Sveriges Riksdag — *Lag (2023:905) om ändring i socialförsäkringsbalken* (`SFS 2023:905`, eff. `2024-07-01`: `60` dubbeldagar per child up to `15` months under `12 kap. 4 a §`; transfer up to `45` days per joint parent / `90` days sole parent per child under `12 kap. 17 b §`) | `2024-07-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2023905-om-andring-i-socialforsakringsbalken_sfs-2023-905/ |
| S3 | Regeringen — *Prisbasbelopp för 2026* (`59,200 SEK`, eff. `2026-01-01`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.regeringen.se/pressmeddelanden/2025/09/prisbasbeloppet-for-2026-faststallt/ |
| S4 | Statistiska centralbyrån (SCB) — *Prisbasbelopp* (`2025` historical: `58,800 SEK`; `2026`: `59,200 SEK`; `2027` enacted future-scheduled: `59,600 SEK`, eff. `2027-01-01`) | `2025-01-01` – `2027-12-31` | `enacted-future`（**2027 禁止提前套用於現行年度**） | https://www.scb.se/hitta-statistik/statistik-efter-amne/priser-och-konsumtion/konsumentprisindex/konsumentprisindex-kpi/pong/tabell-och-diagram/prisbasbelopp/prisbasbelopp/ |
| S5 | Försäkringskassan — *Aktuella belopp* (2026 PBB `59,200 SEK`, SGI ceiling `10 × PBB = 592,000 SEK`, SGI floor `14,200 SEK`, max daily Föräldrapenning `1,259 SEK`, Grundnivå `250 SEK`, Lägstanivå `180 SEK`, TFP/10-dagar cap `7.5 × PBB = 444,000 SEK`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.forsakringskassan.se/privatperson/aktuella-belopp |
| S6 | Försäkringskassan — *Föräldralediga tillsammans (dubbeldagar)* & *Vägledning 2002:1 (Föräldrapenning)* (`60 × childCount` double days within `15` months, sole custodian + transferee eligibility, same day fraction rule, transfer caps, 240-day rule) | `2024-07-01` – `2026-12-31` | `in-force` | https://www.forsakringskassan.se/privatperson/foralder/foraldrapenning/foraldraledigatillsammansdubbeldagar |
| S7 | Försäkringskassan — *Vägledning 2004:5 (Sjukpenninggrundande inkomst och årsarbetstid)* (pp. 35–36: `24% × PBB` unrounded threshold tested BEFORE rounding SGI down to nearest `100 SEK`) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.forsakringskassan.se/om-forsakringskassan/lagar-och-regler/vagledningar |
| S8 | Försäkringskassan / Skatteverket — *Om skatt på ersättningar från Försäkringskassan* (municipal *skattetabell* for main income; `30%` flat preliminary tax for side income; *jämkning* override) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.forsakringskassan.se/privatperson/om-skatt |
| S9 | Sveriges Riksdag — *Föräldraledighetslagen (1995:584)*, 6 § (employment right to reduce working hours matching `3/4`, `1/2`, `1/4`, `1/8` Föräldrapenning, including transferred days under SFB 12 kap. 17 b §) | `1995-07-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/foraldraledighetslag-1995584_sfs-1995-584/ |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

| Parameter | `2025` (Historical) | `2026` (Default Active) | `2027` (Enacted Future-Scheduled) | Statutory Basis |
|---|---|---|---|---|
| **Effective Window** | `2025-01-01` to `2025-12-31` | `2026-01-01` to `2026-12-31` | `2027-01-01` to `2027-12-31` | S3, S4 |
| **Prisbasbelopp (PBB)** | `58,800 SEK` | **`59,200 SEK`** | `59,600 SEK` | S1, S3, S4 |
| **SGI 24% Qualification Threshold (Unrounded `round(24% × PBB)`)** | `14,112 SEK/yr` | **`14,208 SEK/yr`** | `14,304 SEK/yr` | S1 (`25 kap. 3 §`), S7 (`Vägledning 2004:5 pp. 35–36`) |
| **Minimum Qualifying SGI (after `>= 24% PBB` & round-down to 100)** | `14,100 SEK/yr` | **`14,200 SEK/yr`** | `14,300 SEK/yr` | S1 (`25 kap. 5 §`), S5, S7 |
| **SGI Ceiling (`10 × PBB`)** | `588,000 SEK/yr` (`49,000 SEK/mo`) | **`592,000 SEK/yr`** (`49,333.33 SEK/mo`) | `596,000 SEK/yr` (`49,666.67 SEK/mo`) | S1 (`12 kap. 26 §`), S5 |
| **Max Daily SGI-nivå Benefit** | `1,250 SEK/day` | **`1,259 SEK/day`** | `1,267 SEK/day` | S1 (`12 kap. 25 §`, `28 kap. 7 & 10 §§`), S5 |
| **Grundnivå (Flat Guaranteed Floor)** | `250 SEK/day` | **`250 SEK/day`** | `250 SEK/day` | S1 (`12 kap. 23 §`), S5 |
| **Lägstanivå (Minimum Level)** | `180 SEK/day` | **`180 SEK/day`** | `180 SEK/day` | S1 (`12 kap. 24 §`), S5 |
| **Single Child Days (Total / SGI / Lägsta)** | `480` (`390` + `90`) | **`480` (`390` + `90`)** | `480` (`390` + `90`) | S1 (`12 kap. 12 §`), S5 |
| **Twins Days (Total / SGI / Lägsta)** | `660` (`480` + `180`) | **`660` (`480` + `180`)** | `660` (`480` + `180`) | S1 (`12 kap. 12 § 3 st.`), S5 |
| **Triplets Days (Total / SGI / Lägsta)** | `840` (`660` + `180`) | **`840` (`660` + `180`)** | `840` (`660` + `180`) | S1 (`12 kap. 12 § 3 st.`) |
| **Reserved Days per Parent (Joint Custody, child born `>= 2016`)** | `90` SGI/Grundnivå days | **`90` SGI/Grundnivå days** | `90` SGI/Grundnivå days | S1 (`12 kap. 17 §`), S5 |
| **Double Days (*Dubbeldagar*, per child within `15` months)** | `60 × childCount` (`60/120/180`) | **`60 × childCount` (`60/120/180`)** | `60 × childCount` (`60/120/180`) | S1 (`12 kap. 4 a §`), S2, S6 |
| **Transfer to Non-Guardian (*Överlåta dagar*, per child)** | `45 × childCount` / parent (`90 × childCount` sole) | **`45 × childCount` / parent (`90 × childCount` sole)** | `45 × childCount` / parent (`90 × childCount` sole) | S1 (`12 kap. 17 b §`), S2, S6 |
| **Max Days Saved After Age 4 (proportional split)** | `96` (`132` twins / `168` triplets) | **`96` (`132` twins / `168` triplets)** | `96` (`132` twins / `168` triplets) | S1 (`12 kap. 12 § 3 st., 13 & 41 a–h §§`), S5 |
| **Final Usage Deadline** | Later of age `12` or end of *årskurs 5* | **Later of age `12` or end of *årskurs 5*** | Later of age `12` or end of *årskurs 5* | S1 (`12 kap. 13 §`), S5 |
| **10-dagar TFP Reference Cap (`7.5 × PBB`, Out of Core Scope)** | `441,000 SEK/yr` | **`444,000 SEK/yr`** | `447,000 SEK/yr` | S1 (`13 kap.`), S5 |

### 3.2 Formula, Calculation Order & Statutory Rounding

All monetary arithmetic is performed in **exact `BigInt` integer SEK** (zero IEEE-754 floating-point arithmetic).

1. **Exact Rounding Primitives**:
   - **Half-Up to Nearest Whole SEK (`SFB 28 kap. 10 §`)**:
     - `roundHalfUpSek(num, den) = (num * 2n + den) / (den * 2n)` (for `num >= 0n, den > 0n`), ensuring exact `0.50 SEK` (`50 öre`) rounds **UP**.
   - **Floor to Nearest `100 SEK` (`SFB 25 kap. 5 §`)**:
     - `floor100Sek(amountSek) = (amountSek / 100n) * 100n`.
2. **SGI Determination (`SFB 25 kap. 3 & 5 §§`, `12 kap. 26 §`, `Vägledning 2004:5 pp. 35–36`)**:
   - Input: `annualIncomeSek` (whole SEK).
   - `sgiThresholdSek = roundHalfUpSek(pbbSek * 24n, 100n)` (`14,208n` in 2026; `14,112n` in 2025; `14,304n` in 2027).
   - `sgiCeilingSek = pbbSek * 10n` (`592,000n` in 2026).
   - **Threshold gate FIRST on raw unrounded income**:
     - If `annualIncomeSek < sgiThresholdSek` (e.g., `14,207 SEK` in 2026), then `sgiCappedSek = 0n` (NOT qualified for SGI; Grundnivå `250 SEK/day` only).
     - Else (`annualIncomeSek >= sgiThresholdSek`): `sgiCappedSek = min(floor100Sek(annualIncomeSek), sgiCeilingSek)` (e.g., `14,208 SEK` → `14,200 SEK`).
3. **Full-Day Statutory Rates (`SFB 12 kap. 23–25 §§`, `28 kap. 7 & 10 §§`)**:
   - `sgiRawDailySek = roundHalfUpSek(sgiCappedSek * 97n * 80n, 10000n * 365n)` = `roundHalfUpSek(sgiCappedSek * 776n, 365000n)`.
   - `effectiveSgiDailySek = max(250n, sgiRawDailySek)` (floored at **Grundnivå `250 SEK/day`**).
   - `grundnivaDailySek = 250n`.
   - `lagstanivaDailySek = 180n`.
4. **240-Day Rule (*240-dagarsvillkoret*, `SFB 12 kap. 35 §`)**:
   - Scoped to Sweden-resident parents with full residence-based + work-based insurance.
   - Let `priorChildSgiDaysUsed` (`0..poolSgi`) be the SGI-level days already taken for the child before the parent's planned SGI days.
   - `remainingFirst180Window = max(0, 180 - priorChildSgiDaysUsed)`.
   - If `meets240DayRule === true`: all planned `sgiDays` are paid at `effectiveSgiDailySek`.
   - If `meets240DayRule === false`:
     - `grundnivaDays = min(sgiDays, remainingFirst180Window)` → paid at `250 SEK/day`.
     - `post180SgiDays = sgiDays - grundnivaDays` → paid at `effectiveSgiDailySek`.
5. **Partial-Day Scope (`SFB 12 kap. 9 & 32 §§`, `28 kap. 10 §` — Illustrative Secondary Calculation)**:
   - Core statutory oracles target full-day (`100%`, `scopeEighths = 8`) benefit.
   - Partial-day scopes are represented in exact `1/8`-day integer accounting (`scopeEighths ∈ {8, 6, 4, 2, 1}` corresponding to `100%`, `75%`, `50%`, `25%`, `12.5%`).
   - Per-calendar-day payout = `roundHalfUpSek(fullDaySek * BigInt(scopeEighths), 8n)`.
   - Net days consumed (in `1/8`-day units) for `calendarDays` = `calendarDays * scopeEighths`.
6. **Pool Allocation, Reserved Days, Double Days & Non-Guardian Transfers (`SFB 12 kap. 4 a, 12, 17, 17 b, 19, 22 §§`)**:
   - Total statutory pool for `childrenCount ∈ {1, 2, 3}`:
     - `childrenCount = 1`: `poolSgi = 390`, `poolLagsta = 90`, `poolTotal = 480`, `age4Cap = 96`, `maxDoubleDays = 60`, `maxTransferPerJointParent = 45`, `maxTransferSole = 90`.
     - `childrenCount = 2`: `poolSgi = 480`, `poolLagsta = 180`, `poolTotal = 660`, `age4Cap = 132`, `maxDoubleDays = 120`, `maxTransferPerJointParent = 90`, `maxTransferSole = 180`.
     - `childrenCount = 3`: `poolSgi = 660`, `poolLagsta = 180`, `poolTotal = 840`, `age4Cap = 168`, `maxDoubleDays = 180`, `maxTransferPerJointParent = 135`, `maxTransferSole = 270`.
   - **Joint custody (`custody === 'joint'`)**:
     - Each parent has `90` reserved SGI/Grundnivå days (`reservedPerParent = 90`, children born `>= 2016`).
     - Maximum SGI days one parent may take = `poolSgi - 90`.
     - `doubleDays ∈ 0..(60 × childrenCount)` within child's first 15 months; each double day consumes `2` net days (`1` per parent simultaneously) and cannot draw from either parent's `90` reserved SGI days.
     - Non-guardian transfer: `0..(45 × childrenCount)` per parent (`0..(90 × childrenCount)` combined); cannot draw from reserved `90` SGI days; recipient cannot re-transfer.
   - **Sole custody (`custody === 'sole'`)**:
     - Single parent holds entire `poolSgi + poolLagsta`; non-guardian transfer `0..(90 × childrenCount)`.
     - **Sole custodian + transferee Dubbeldagar (`SFB 12 kap. 4 a §`, `Vägledning 2002:1 pp. 91, 102–103`)**: Permitted when `transferDays > 0`! `doubleDays` must satisfy `doubleDays <= 60 × childrenCount` AND `doubleDays <= transferDays` AND `doubleDays <= parent1TotalDays` (if `transferDays === 0` in sole custody and `doubleDays > 0`, reject contradiction!).
   - **Lägstanivå Gate (`SFB 12 kap. 19 §`)**: Lägstanivå days (`180 SEK/day`) may only be drawn once `180` SGI-level/grundnivå days have been taken for the child (`priorChildSgiEighths + plannedTotalSgiEighths >= 1,440` eighths whenever planned lägstanivå days `> 0`).
7. **Illustrative Preliminary Tax Withholding (*Preliminärskatt*, `S8` — Non-Final Estimate)**:
   - User-editable `taxRatePct` (`0..60%`, e.g., `30%` side-income flat rate or municipal *skattetabell* estimate).
   - `estimatedTaxSek = roundHalfUpSek(totalGrossSek * BigInt(taxRatePct), 100n)`.
   - `estimatedNetSek = totalGrossSek - estimatedTaxSek`.
8. **Optional Employer Top-Up (*Föräldralön* — Illustrative Collective Agreement Parameter, Non-Statutory)**:
   - Clearly separated from statutory Försäkringskassan benefit.
   - Illustrative collective agreement formula (e.g., ITP / Unionen / AFA):
     - `annualBelowCap = min(annualIncomeSek, sgiCeilingSek)` (`10 × PBB`).
     - `annualAboveCap = max(0n, annualIncomeSek - sgiCeilingSek)`.
     - `annualTopUpSek = roundHalfUpSek(annualBelowCap * BigInt(topUpBelowCapPct) + annualAboveCap * BigInt(topUpAboveCapPct), 100n)` (default `10%` below `10 × PBB`, `90%` above `10 × PBB`).
     - `monthlyTopUpSek = roundHalfUpSek(annualTopUpSek, 12n)`.
     - `totalTopUpSek = roundHalfUpSek(annualTopUpSek * BigInt(topUpMonths), 12n)` (`0..12` months, typical `6` months).

### 3.3 Eligibility, Exceptions & Exclusions

- **Qualifying Conditions**: Sweden-resident parent with full residence-based + work-based insurance (*bosättningsbaserad + arbetsbaserad försäkring*), child born `>= 2016`, legal guardian (*vårdnadshavare*) or eligible transferee (`SFB 12 kap. 17 b §`), claiming eligible benefit days (respecting the `2025-04-01` non-workday adjacency rule for `<= 4` consecutive non-workdays).
- **Statutory Rules vs Local Conventions / Product Assumptions**:
  - **Hard Statutory Law**: PBB (`59,200 SEK` in 2026), `24% × PBB` unrounded SGI threshold (`14,208 SEK`) BEFORE rounding SGI down to `100 SEK`, `10 × PBB` SGI ceiling, `(SGI × 0.97 × 0.80) / 365` whole-SEK half-up rounding, `250 SEK` grundnivå, `180 SEK` lägstanivå, `240`-day rule, `480/660/840` day pools, `90` reserved SGI/grundnivå days, `60 × childCount` double days / `15` months (incl. sole custodian + transferee), `45/90 × childCount` non-guardian transfer, `96/132/168` age-4 cap (proportional split), later of age `12` or end of *årskurs 5*.
  - **Illustrative / Non-Statutory Assumptions**: Partial-day `1/8`-day secondary calculation, municipal preliminary tax percentage (actual withholding follows Skatteverket's municipal *skattetabell* or `30%` side-income rule), and employer *Föräldralön* (`10%`/`90%` collective agreement convention).
- **Explicit Exclusions**: *10-dagar vid barns födelse* (*tillfällig föräldrapenning*, `SFB 13 kap.`, `7.5 × PBB = 444,000 SEK` cap), *VAB*, pre-2016 `60`-day reserved rule, work-only insured claimants without residence-based insurance, *Graviditetspenning*, *SGI-skydd* continuity rules, self-employed *enskild firma* SGI assessment, adoption special timelines, and cross-year automatic PBB recalculation.

---

## 4. Independent Ground-Truth Spot Checks（8 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory rules under single-PBB-year, full residence + work-based Swedish insurance, child born `>= 2016`, and eligible full benefit days (`100%` unless noted):

1. **Case 1 (2026 Max SGI Ceiling `10 × PBB` — Joint Custody Share, 195 SGI + 45 Lägsta, 30% Illustrative Tax)**: `year = 2026` (`PBB = 59,200 SEK`, `10 × PBB = 592,000 SEK`), `annualIncome = 720,000 SEK`, `meets240DayRule = true`, `sgiDays = 195`, `lagstaDays = 45`, `scopeEighths = 8`, `taxRatePct = 30` → `annualIncome >= 14,208` → `sgiCapped = 592,000 SEK`; `dailySgi = roundHalfUp(592,000 × 776 / 365,000) = roundHalfUp(459,392 / 365) = roundHalfUp(1,258.6082...)` = **`1,259 SEK/day`**; `grossSgi = 195 × 1,259 = 245,505 SEK`; `grossLagsta = 45 × 180 = 8,100 SEK`; `totalGross` = **`253,605 SEK`**; Illustrative 30% tax = `roundHalfUp(253,605 × 30 / 100) = 76,082 SEK`; Illustrative Net = **`177,523 SEK`**.
2. **Case 2 (2026 Mid-Range Salary with SGI Round-Down to Nearest `100 SEK` — `SFB 25 kap. 5 §`)**: `year = 2026`, `annualIncome = 456,789 SEK`, `meets240DayRule = true`, `sgiDays = 240`, `lagstaDays = 0`, `scopeEighths = 8` → `456,789 >= 14,208` → `sgiCapped = floor(456,789 / 100) × 100` = **`456,700 SEK`**; `dailySgi = roundHalfUp(456,700 × 776 / 365,000) = roundHalfUp(354,399.2 / 365) = roundHalfUp(970.9567...)` = **`971 SEK/day`**; `totalGross = 240 × 971` = **`233,040 SEK`**.
3. **Case 3 (2026 240-Day Rule Split — First 180 SGI Days at Grundnivå, Next 60 at SGI-nivå — `SFB 12 kap. 35 §`)**: `year = 2026`, `annualIncome = 480,000 SEK` (`SGI = 480,000 SEK`), `meets240DayRule = false`, `priorChildSgiDaysUsed = 0`, `sgiDays = 240`, `lagstaDays = 0`, `scopeEighths = 8` → `dailySgi = roundHalfUp(480,000 × 776 / 365,000) = roundHalfUp(372,480 / 365) = roundHalfUp(1,020.49315...)` = **`1,020 SEK/day`**; First `180` days at Grundnivå = `180 × 250 = 45,000 SEK`; Remaining `60` days at SGI-nivå = `60 × 1,020 = 61,200 SEK`; `totalGross = 45,000 + 61,200` = **`106,200 SEK`**.
4. **Case 4 (2026 SGI 24% Unrounded Threshold Boundary — `14,207 SEK` vs `14,208 SEK`, `SFB 25 kap. 3 & 5 §§`)**: `year = 2026` (`24% × 59,200 = 14,208 SEK`), `custody = sole`, `sgiDays = 390`, `lagstaDays = 90` → (a) `annualIncome = 14,207 SEK` (`< 14,208`) → `sgiCapped = 0 SEK` (disqualified from SGI; Grundnivå `250 SEK/day`); (b) `annualIncome = 14,208 SEK` (`>= 14,208`) → `sgiCapped = floor(14,208 / 100) × 100` = **`14,200 SEK`** (SGI qualified, raw daily `30 SEK` floored to Grundnivå `250 SEK/day`); Full 480-day gross = `390 × 250 + 90 × 180 = 97,500 + 16,200` = **`113,700 SEK`**.
5. **Case 5 (2026 Exact `.50 SEK` Half-Up Boundary & Illustrative Partial-Day `1/8`-Day Scope — `SFB 12 kap. 9 & 32 §§`)**: `year = 2026`, `SGI = 592,000 SEK` (`fullDay = 1,259 SEK/day`) → `scopeEighths = 4` (`50%`): `roundHalfUp(1,259 × 4 / 8) = roundHalfUp(629.50)` = **`630 SEK/day`** (`20` calendar days = `10` net days = **`12,600 SEK`**); `scopeEighths = 6` (`75%`): **`944 SEK/day`**; `scopeEighths = 2` (`25%`): **`315 SEK/day`**; `scopeEighths = 1` (`12.5%`): **`157 SEK/day`**; exact integer check at `SGI = 365,000 SEK`: `(365,000 × 776) / 365,000` = **`776 SEK/day`**.
6. **Case 6 (2026 Two-Parent Household with 60 Double Days & 45-Day Non-Guardian Transfer — `SFS 2023:905`)**: `year = 2026`, `childrenCount = 1` (`480` days), `custody = joint`, Parent 1 (`annualIncome = 600,000 SEK` → `1,259 SEK/day`, `195` SGI days incl. `60` double days, transfers `45` lägstanivå days to grandparent), Parent 2 (`annualIncome = 420,000 SEK` → `roundHalfUp(325,920 / 365) = 893 SEK/day`, `195` SGI days incl. `60` double days + `45` lägstanivå days) → Parent 1 gross = `195 × 1,259` = **`245,505 SEK`**; Parent 2 gross = `195 × 893 + 45 × 180 = 174,135 + 8,100` = **`182,235 SEK`**; Grandparent gross = `45 × 180` = **`8,100 SEK`**; Combined `480`-day gross = **`435,840 SEK`**.
7. **Case 7 (2026 Twins — `660` Days Total, `120` Double Days Cap, `132`-Day Age-4 Cap + Sole Custody with Transferee Dubbeldagar)**: (a) `year = 2026`, `childrenCount = 2` (twins), `custody = joint`, both parents at `SGI = 592,000 SEK` (`1,259 SEK/day`), split `50/50` (`240` SGI + `90` lägstanivå each) → Each parent = `240 × 1,259 + 90 × 180 = 302,160 + 16,200` = **`318,360 SEK`**; Combined household gross = **`636,720 SEK`** across **`660` days** (`maxDoubleDays = 120`, `age4Cap = 132`); (b) Sole custody (`childrenCount = 1`) transferring `60` lägstanivå days to grandparent and taking `30` Dubbeldagar together with grandparent (`30 <= 60` & `30 <= 60` transfer) → Valid under `SFB 12 kap. 4 a §`!
8. **Case 8 (2026 Illustrative Collective Agreement Föräldralön + Multi-Year PBB Comparison 2025 vs 2026 vs 2027)**: (a) Illustrative non-statutory *Föräldralön* (`10%` up to `10 × PBB`, `90%` above `10 × PBB`): `annualIncome = 720,000 SEK` (`60,000 SEK/mo`), `year = 2026` (`10 × PBB = 592,000 SEK`), `topUpMonths = 6` → Annual top-up = `10% × 592,000 + 90% × 128,000 = 59,200 + 115,200 = 174,400 SEK/yr`; Monthly = `roundHalfUp(174,400 / 12)` = **`14,533 SEK/mo`**; 6-month total = `roundHalfUp(174,400 × 6 / 12)` = **`87,200 SEK`**; (b) Max daily SGI-nivå across years: `2025` (`PBB = 58,800`, `10 × PBB = 588,000`, `24% = 14,112`) = **`1,250 SEK/day`**; `2026` (`PBB = 59,200`, `10 × PBB = 592,000`, `24% = 14,208`) = **`1,259 SEK/day`** (`+9 SEK/day`); `2027` enacted future-scheduled (`PBB = 59,600`, `10 × PBB = 596,000`, `24% = 14,304`) = **`1,267 SEK/day`** (`+8 SEK/day`).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c772-acf0-78d1-b6ff-4b1cdc494125`) fixes: `24% × PBB` unrounded SGI threshold (`14,208 SEK`) BEFORE 100-SEK floor (`SFB 25 kap. 3 & 5 §§`, `Vägledning 2004:5`), `60 × childCount` Dubbeldagar incl. sole custodian + transferee (`SFB 12 kap. 4 a §`), `45/90 × childCount` transfer caps (`SFB 12 kap. 17 b §`), `SFS 2023:905` citation, full residence+work insurance & `>= 2016` reserved-day scope, `2025-04-01` non-workday note, and verified URLs | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md`, marked `R0-VERIFIED`; cleared for build |
