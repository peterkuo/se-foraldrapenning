# 專案知識庫 — `se-foraldrapenning`

## 🎯 願景、憲法與真人原話
- 遵循 `Truth-First Constitution (R274 r3 #3431)`：所有 2025/2026/2027 瑞典 *Föräldrapenning* 數據均獨立查核自 *Socialförsäkringsbalken (2010:110)*、*SFS 2023:905*、Regeringen/SCB 與 Försäkringskassan（`Vägledning 2004:5`、`2002:1`）。

## 💡 給人看的技術真相與決策依據
- **24% PBB 未捨入門檻先行**：`SFB 25 kap. 3 & 5 §§` 要求先檢驗「原始未捨入年薪 `>= 14,208 SEK`（2026）」，通過後才向下取整至百克朗（`14,200 SEK`）；因此 `14,200–14,207 SEK` 仍無 SGI。
- **單獨監護＋受讓人雙人同休日**：`SFB 12 kap. 4 a §` 允許單獨監護人與已受讓天數的非監護人共用 *Dubbeldagar*（上限 `60 × 子女數`）。
- **10-dagar（`7.5 × PBB = 444,000 SEK`）與 VAB** 屬於 `SFB 13 kap.` *tillfällig föräldrapenning*，明確列於核心試算外。

## ⭐ 核心決策與踩坑解法
- `descriptor.json` 內所有跨欄位矛盾防線（單獨監護禁 P2、SGI/Lägsta 總池、90 天保留日、雙人同休日上限、轉讓上限、180 天 Lägstanivå 解鎖門檻）與 `calc.js` 雙邊同步，零靜默 clamp。
- `app.js` 採 4 階段原子 Opt-In（`OPTIN_GEN_KEY` → `OPTIN_KEY` → `STORAGE_V2_KEY` → `LANG_KEY`），任一階段 `QuotaExceededError` 完整回滾並保留 `.state.v2.lock`。

## 📥 近期收件區
- `2026-12-30`：完成 R0-VERIFIED 與 `calculator-kit v1.1.0` 全套建置，待 Codex R1 獨立驗收。
