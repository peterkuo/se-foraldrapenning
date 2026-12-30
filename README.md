# Föräldrapenning 2026 Kalkylator (`se-foraldrapenning`)

Exakt **BigInt**-kalkylator för svensk föräldrapenning (**2025 / 2026 / 2027**) enligt *Socialförsäkringsbalken (2010:110)* kap. 12, 25, 26, 28 och *SFS 2023:905* (1 juli 2024-reformen) — fungerar 100 % offline.

## Funktioner
- **2026 Prisbasbelopp (`59 200 kr`)**, SGI-tak `10 × PBB` (`592 000 kr/år`), max **`1 259 kr/dag`** (samt historiskt `2025`: `58 800 kr` / `1 250 kr/dag` och fastställt `2027`: `59 600 kr` / `1 267 kr/dag`).
- **Exakt 24 %-gräns före 100-kronorsavrundning** (`SFB 25 kap. 3 & 5 §§`, `Vägledning 2004:5`): rå årsinkomst `>= 14 208 kr` (2026) krävs innan SGI avrundas nedåt till närmaste 100 kr.
- **480 / 660 / 840 dagar** (1 barn / tvillingar / trillingar), **90 reserverade SGI-dagar/förälder**, **240-dagarsvillkoret** (första 180 SGI-dagarna), **60 × barnantal dubbeldagar** (inkl. ensam vårdnadshavare + mottagare), **45/90 × barnantal överlåtelse**, samt **1/8-dels uttagsomfattning**.
- **Indikativ preliminärskatt** och valfri **kollektivavtalad föräldralön** (`10 %` under `10 PBB` + `90 %` över `10 PBB`), tydligt separerade från lagstadgad ersättning.
- **Tvåspråkig** (`sv-SE` / `en`), CSV-export med BOM, A4-utskrift och fristående `offline.html`.

## Verifiering & förhandsvisning
```sh
node tools/verify.mjs
node tools/offline.mjs
node tools/smoke.mjs
node tools/preview.mjs
```
