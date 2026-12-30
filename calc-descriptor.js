'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "se-foraldrapenning",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SE",
    "jurisdiction": "Sweden",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Sveriges Riksdag / Försäkringskassan / Regeringen / SCB — Socialförsäkringsbalk (2010:110) kap. 12, 25, 26, 28 & SFS 2023:905 (eff. 2024-07-01)",
    "officialUrl": "https://www.forsakringskassan.se/privatperson/aktuella-belopp",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Stockholm",
    "sources": [
      "riksdagen.se — Socialförsäkringsbalk (2010:110) kap. 12 (4 a § dubbeldagar, 9 & 32 §§ partial scope, 12 § incl. 3 st. 480/660/840 days, 13 & 41 a–h §§ age-4 cap & later of age 12/årskurs 5, 17 & 17 b §§ 90 reserved days & non-guardian transfer, 22–26 §§ tiers & 10 PBB cap, 35 § 240-day rule), kap. 25 (3 & 5 §§ 24% PBB threshold before 100-SEK round-down), kap. 28 (7 & 10 §§ 0.97×0.80/365 whole-SEK rounding).",
      "riksdagen.se — Lag (2023:905) om ändring i socialförsäkringsbalken (eff. 2024-07-01: 60×childCount double days within 15 months; 45/90×childCount non-guardian transfer).",
      "regeringen.se / scb.se — Prisbasbelopp: 2025 historical 58,800 SEK, 2026 active 59,200 SEK (10×PBB = 592,000 SEK, max 1,259 SEK/day), 2027 enacted future-scheduled 59,600 SEK (eff. 2027-01-01).",
      "forsakringskassan.se — Aktuella belopp 2026, Vägledning 2004:5 (pp. 35–36 SGI 24% threshold), Vägledning 2002:1 (pp. 91, 102–103 Dubbeldagar incl. sole custodian + transferee), Om skatt (skattetabell / 30% side income)."
    ],
    "exclusions": [
      "Scoped to Sweden-resident parents with full residence-based + work-based insurance, children born >= 2016 (90 reserved days), and eligible benefit days (respecting the 2025-04-01 non-workday adjacency rule).",
      "Excludes 10-dagar vid barns födelse (tillfällig föräldrapenning, SFB 13 kap., 7.5×PBB = 444,000 SEK cap in 2026), VAB, Graviditetspenning, SGI-skydd continuity edge cases, enskild firma SGI assessment, and automatic cross-year PBB splitting."
    ],
    "assumptions": [
      "All arithmetic uses exact BigInt whole SEK (no floats). SGI tests raw annual income >= round(24%×PBB) (14,208 SEK in 2026) BEFORE rounding down to nearest 100 SEK.",
      "Core statutory oracles target full-day (100%) benefit; partial-day scopes (75%/50%/25%/12.5%) use exact 1/8-day integer accounting as an illustrative secondary calculation.",
      "Preliminary tax (preliminärskatt) and collective-agreement employer top-up (Föräldralön 10%/90%) are explicitly non-statutory, user-editable illustrative estimates."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "se-sfb-fp-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "se2025"
    },
    {
      "id": "se-sfb-fp-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "se2026"
    },
    {
      "id": "se-sfb-fp-2027",
      "from": "2027-01-01",
      "toExclusive": "2028-01-01",
      "paramsRef": "se2027"
    }
  ],
  "format": {
    "currency": "SEK",
    "moneyDigits": 0,
    "decimal": ",",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "childrenCount",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3"
      ],
      "default": "1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "custodyMode",
      "type": "enum",
      "options": [
        "joint",
        "sole"
      ],
      "default": "joint",
      "privacy": "public",
      "required": true
    },
    {
      "id": "scopeEighths",
      "type": "enum",
      "options": [
        "8",
        "6",
        "4",
        "2",
        "1"
      ],
      "default": "8",
      "privacy": "public",
      "required": true
    },
    {
      "id": "p1AnnualIncomeSek",
      "type": "integer",
      "min": "0",
      "max": "10000000",
      "default": "540000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1Meets240",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1SgiDays",
      "type": "integer",
      "min": "0",
      "max": "660",
      "default": "195",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1LagstaDays",
      "type": "integer",
      "min": "0",
      "max": "180",
      "default": "45",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1PriorChildSgiDays",
      "type": "integer",
      "min": "0",
      "max": "660",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2AnnualIncomeSek",
      "type": "integer",
      "min": "0",
      "max": "10000000",
      "default": "480000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2Meets240",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2SgiDays",
      "type": "integer",
      "min": "0",
      "max": "660",
      "default": "195",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2LagstaDays",
      "type": "integer",
      "min": "0",
      "max": "180",
      "default": "45",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "doubleDays",
      "type": "integer",
      "min": "0",
      "max": "180",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "transferSgiDays",
      "type": "integer",
      "min": "0",
      "max": "270",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "transferLagstaDays",
      "type": "integer",
      "min": "0",
      "max": "180",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "transfereeAnnualIncomeSek",
      "type": "integer",
      "min": "0",
      "max": "10000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "transfereeMeets240",
      "type": "enum",
      "options": [
        "1",
        "0"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxRatePct",
      "type": "integer",
      "min": "0",
      "max": "60",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "topUpMonths",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "topUpBelowCapPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "10",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "topUpAboveCapPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "90",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "jointEqual2026",
      "kind": "official",
      "values": {
        "childrenCount": "1",
        "custodyMode": "joint",
        "scopeEighths": "8",
        "p1AnnualIncomeSek": "540000",
        "p1Meets240": "1",
        "p1SgiDays": "195",
        "p1LagstaDays": "45",
        "p1PriorChildSgiDays": "0",
        "p2AnnualIncomeSek": "480000",
        "p2Meets240": "1",
        "p2SgiDays": "195",
        "p2LagstaDays": "45",
        "doubleDays": "0",
        "transferSgiDays": "0",
        "transferLagstaDays": "0",
        "transfereeAnnualIncomeSek": "0",
        "transfereeMeets240": "1",
        "taxRatePct": "30",
        "topUpMonths": "0",
        "topUpBelowCapPct": "10",
        "topUpAboveCapPct": "90"
      }
    },
    {
      "id": "maxCapTopUp6m",
      "kind": "official",
      "values": {
        "childrenCount": "1",
        "custodyMode": "joint",
        "scopeEighths": "8",
        "p1AnnualIncomeSek": "720000",
        "p1Meets240": "1",
        "p1SgiDays": "195",
        "p1LagstaDays": "45",
        "p1PriorChildSgiDays": "0",
        "p2AnnualIncomeSek": "592000",
        "p2Meets240": "1",
        "p2SgiDays": "195",
        "p2LagstaDays": "45",
        "doubleDays": "60",
        "transferSgiDays": "0",
        "transferLagstaDays": "0",
        "transfereeAnnualIncomeSek": "0",
        "transfereeMeets240": "1",
        "taxRatePct": "30",
        "topUpMonths": "6",
        "topUpBelowCapPct": "10",
        "topUpAboveCapPct": "90"
      }
    },
    {
      "id": "twins660Days",
      "kind": "official",
      "values": {
        "childrenCount": "2",
        "custodyMode": "joint",
        "scopeEighths": "8",
        "p1AnnualIncomeSek": "592000",
        "p1Meets240": "1",
        "p1SgiDays": "240",
        "p1LagstaDays": "90",
        "p1PriorChildSgiDays": "0",
        "p2AnnualIncomeSek": "592000",
        "p2Meets240": "1",
        "p2SgiDays": "240",
        "p2LagstaDays": "90",
        "doubleDays": "120",
        "transferSgiDays": "0",
        "transferLagstaDays": "0",
        "transfereeAnnualIncomeSek": "0",
        "transfereeMeets240": "1",
        "taxRatePct": "30",
        "topUpMonths": "0",
        "topUpBelowCapPct": "10",
        "topUpAboveCapPct": "90"
      }
    },
    {
      "id": "soleGrandparentTransfer",
      "kind": "official",
      "values": {
        "childrenCount": "1",
        "custodyMode": "sole",
        "scopeEighths": "8",
        "p1AnnualIncomeSek": "480000",
        "p1Meets240": "1",
        "p1SgiDays": "390",
        "p1LagstaDays": "30",
        "p1PriorChildSgiDays": "0",
        "p2AnnualIncomeSek": "0",
        "p2Meets240": "1",
        "p2SgiDays": "0",
        "p2LagstaDays": "0",
        "doubleDays": "30",
        "transferSgiDays": "0",
        "transferLagstaDays": "60",
        "transfereeAnnualIncomeSek": "0",
        "transfereeMeets240": "1",
        "taxRatePct": "30",
        "topUpMonths": "0",
        "topUpBelowCapPct": "10",
        "topUpAboveCapPct": "90"
      }
    }
  ],
  "params": {
    "se2025": {
      "pbbSek": "58800",
      "sgiThresholdSek": "14112",
      "sgiCeilingSek": "588000",
      "grundnivaSek": "250",
      "lagstanivaSek": "180"
    },
    "se2026": {
      "pbbSek": "59200",
      "sgiThresholdSek": "14208",
      "sgiCeilingSek": "592000",
      "grundnivaSek": "250",
      "lagstanivaSek": "180"
    },
    "se2027": {
      "pbbSek": "59600",
      "sgiThresholdSek": "14304",
      "sgiCeilingSek": "596000",
      "grundnivaSek": "250",
      "lagstanivaSek": "180"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "four",
      "op": "const",
      "value": {
        "int": "4"
      }
    },
    {
      "id": "six",
      "op": "const",
      "value": {
        "int": "6"
      }
    },
    {
      "id": "eight",
      "op": "const",
      "value": {
        "int": "8"
      }
    },
    {
      "id": "twelve",
      "op": "const",
      "value": {
        "int": "12"
      }
    },
    {
      "id": "fortyFive",
      "op": "const",
      "value": {
        "int": "45"
      }
    },
    {
      "id": "sixty",
      "op": "const",
      "value": {
        "int": "60"
      }
    },
    {
      "id": "ninety",
      "op": "const",
      "value": {
        "int": "90"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "oneEighty",
      "op": "const",
      "value": {
        "int": "180"
      }
    },
    {
      "id": "threeNinety",
      "op": "const",
      "value": {
        "int": "390"
      }
    },
    {
      "id": "fourEighty",
      "op": "const",
      "value": {
        "int": "480"
      }
    },
    {
      "id": "sixSixty",
      "op": "const",
      "value": {
        "int": "660"
      }
    },
    {
      "id": "ninetySix",
      "op": "const",
      "value": {
        "int": "96"
      }
    },
    {
      "id": "oneThirtyTwo",
      "op": "const",
      "value": {
        "int": "132"
      }
    },
    {
      "id": "oneSixtyEight",
      "op": "const",
      "value": {
        "int": "168"
      }
    },
    {
      "id": "factor776",
      "op": "const",
      "value": {
        "int": "776"
      }
    },
    {
      "id": "denom365k",
      "op": "const",
      "value": {
        "int": "365000"
      }
    },
    {
      "id": "pbbSek",
      "op": "math.add",
      "args": [
        "$p.pbbSek",
        "$n.zero"
      ]
    },
    {
      "id": "sgiThresholdSek",
      "op": "math.add",
      "args": [
        "$p.sgiThresholdSek",
        "$n.zero"
      ]
    },
    {
      "id": "sgiCeilingSek",
      "op": "math.add",
      "args": [
        "$p.sgiCeilingSek",
        "$n.zero"
      ]
    },
    {
      "id": "grundnivaSek",
      "op": "math.add",
      "args": [
        "$p.grundnivaSek",
        "$n.zero"
      ]
    },
    {
      "id": "lagstanivaSek",
      "op": "math.add",
      "args": [
        "$p.lagstanivaSek",
        "$n.zero"
      ]
    },
    {
      "id": "isSingle",
      "op": "logic.eq",
      "args": [
        "$in.childrenCount",
        "1"
      ]
    },
    {
      "id": "isTwins",
      "op": "logic.eq",
      "args": [
        "$in.childrenCount",
        "2"
      ]
    },
    {
      "id": "isTriplets",
      "op": "logic.eq",
      "args": [
        "$in.childrenCount",
        "3"
      ]
    },
    {
      "id": "childCountNum",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.one",
        "$n.two"
      ]
    },
    {
      "id": "childCountBig",
      "op": "logic.if",
      "args": [
        "$n.isTriplets",
        "$n.three",
        "$n.childCountNum"
      ]
    },
    {
      "id": "isJoint",
      "op": "logic.eq",
      "args": [
        "$in.custodyMode",
        "joint"
      ]
    },
    {
      "id": "isSole",
      "op": "logic.eq",
      "args": [
        "$in.custodyMode",
        "sole"
      ]
    },
    {
      "id": "isScope8",
      "op": "logic.eq",
      "args": [
        "$in.scopeEighths",
        "8"
      ]
    },
    {
      "id": "isScope6",
      "op": "logic.eq",
      "args": [
        "$in.scopeEighths",
        "6"
      ]
    },
    {
      "id": "isScope4",
      "op": "logic.eq",
      "args": [
        "$in.scopeEighths",
        "4"
      ]
    },
    {
      "id": "isScope2",
      "op": "logic.eq",
      "args": [
        "$in.scopeEighths",
        "2"
      ]
    },
    {
      "id": "scopeA",
      "op": "logic.if",
      "args": [
        "$n.isScope2",
        "$n.two",
        "$n.one"
      ]
    },
    {
      "id": "scopeB",
      "op": "logic.if",
      "args": [
        "$n.isScope4",
        "$n.four",
        "$n.scopeA"
      ]
    },
    {
      "id": "scopeC",
      "op": "logic.if",
      "args": [
        "$n.isScope6",
        "$n.six",
        "$n.scopeB"
      ]
    },
    {
      "id": "scopeEighthsBig",
      "op": "logic.if",
      "args": [
        "$n.isScope8",
        "$n.eight",
        "$n.scopeC"
      ]
    },
    {
      "id": "poolSgi12",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.threeNinety",
        "$n.fourEighty"
      ]
    },
    {
      "id": "poolSgi",
      "op": "logic.if",
      "args": [
        "$n.isTriplets",
        "$n.sixSixty",
        "$n.poolSgi12"
      ]
    },
    {
      "id": "poolLagsta",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.ninety",
        "$n.oneEighty"
      ]
    },
    {
      "id": "poolTotal",
      "op": "math.add",
      "args": [
        "$n.poolSgi",
        "$n.poolLagsta"
      ]
    },
    {
      "id": "age4Cap12",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.ninetySix",
        "$n.oneThirtyTwo"
      ]
    },
    {
      "id": "age4SavedCap",
      "op": "logic.if",
      "args": [
        "$n.isTriplets",
        "$n.oneSixtyEight",
        "$n.age4Cap12"
      ]
    },
    {
      "id": "maxDoubleDays",
      "op": "math.mul",
      "args": [
        "$n.sixty",
        "$n.childCountBig"
      ]
    },
    {
      "id": "maxTransferTotal",
      "op": "math.mul",
      "args": [
        "$n.ninety",
        "$n.childCountBig"
      ]
    },
    {
      "id": "maxTransferPerJointParent",
      "op": "math.mul",
      "args": [
        "$n.fortyFive",
        "$n.childCountBig"
      ]
    },
    {
      "id": "p1SgiEighths",
      "op": "math.mul",
      "args": [
        "$in.p1SgiDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "p2SgiEighths",
      "op": "math.mul",
      "args": [
        "$in.p2SgiDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "trSgiEighths",
      "op": "math.mul",
      "args": [
        "$in.transferSgiDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "p12SgiEighths",
      "op": "math.add",
      "args": [
        "$n.p1SgiEighths",
        "$n.p2SgiEighths"
      ]
    },
    {
      "id": "totalSgiEighths",
      "op": "math.add",
      "args": [
        "$n.p12SgiEighths",
        "$n.trSgiEighths"
      ]
    },
    {
      "id": "p1LagstaEighths",
      "op": "math.mul",
      "args": [
        "$in.p1LagstaDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "p2LagstaEighths",
      "op": "math.mul",
      "args": [
        "$in.p2LagstaDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "trLagstaEighths",
      "op": "math.mul",
      "args": [
        "$in.transferLagstaDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "p12LagstaEighths",
      "op": "math.add",
      "args": [
        "$n.p1LagstaEighths",
        "$n.p2LagstaEighths"
      ]
    },
    {
      "id": "totalLagstaEighths",
      "op": "math.add",
      "args": [
        "$n.p12LagstaEighths",
        "$n.trLagstaEighths"
      ]
    },
    {
      "id": "totalNetDaysEighths",
      "op": "math.add",
      "args": [
        "$n.totalSgiEighths",
        "$n.totalLagstaEighths"
      ]
    },
    {
      "id": "p1TotalCalDays",
      "op": "math.add",
      "args": [
        "$in.p1SgiDays",
        "$in.p1LagstaDays"
      ]
    },
    {
      "id": "p2TotalCalDays",
      "op": "math.add",
      "args": [
        "$in.p2SgiDays",
        "$in.p2LagstaDays"
      ]
    },
    {
      "id": "trTotalCalDays",
      "op": "math.add",
      "args": [
        "$in.transferSgiDays",
        "$in.transferLagstaDays"
      ]
    },
    {
      "id": "trTotalEighths",
      "op": "math.add",
      "args": [
        "$n.trSgiEighths",
        "$n.trLagstaEighths"
      ]
    },
    {
      "id": "p1PriorEighths",
      "op": "math.mul",
      "args": [
        "$in.p1PriorChildSgiDays",
        "$n.eight"
      ]
    },
    {
      "id": "combinedSgiEighths",
      "op": "math.add",
      "args": [
        "$n.p1PriorEighths",
        "$n.totalSgiEighths"
      ]
    },
    {
      "id": "doubleEighths",
      "op": "math.mul",
      "args": [
        "$in.doubleDays",
        "$n.scopeEighthsBig"
      ]
    },
    {
      "id": "maxDoubleEighths",
      "op": "math.mul",
      "args": [
        "$n.maxDoubleDays",
        "$n.eight"
      ]
    },
    {
      "id": "poolSgiEighths",
      "op": "math.mul",
      "args": [
        "$n.poolSgi",
        "$n.eight"
      ]
    },
    {
      "id": "poolLagstaEighths",
      "op": "math.mul",
      "args": [
        "$n.poolLagsta",
        "$n.eight"
      ]
    },
    {
      "id": "maxTransferEighths",
      "op": "math.mul",
      "args": [
        "$n.maxTransferTotal",
        "$n.eight"
      ]
    },
    {
      "id": "reservedEighths",
      "op": "math.mul",
      "args": [
        "$n.ninety",
        "$n.eight"
      ]
    },
    {
      "id": "jointMaxSingleParentSgiEighths",
      "op": "math.sub",
      "args": [
        "$n.poolSgiEighths",
        "$n.reservedEighths"
      ]
    },
    {
      "id": "bothReservedEighths",
      "op": "math.mul",
      "args": [
        "$n.oneEighty",
        "$n.eight"
      ]
    },
    {
      "id": "jointMaxTransferSgiEighths",
      "op": "math.sub",
      "args": [
        "$n.poolSgiEighths",
        "$n.bothReservedEighths"
      ]
    },
    {
      "id": "p1DblSgiRaw",
      "op": "math.sub",
      "args": [
        "$n.doubleEighths",
        "$n.p1LagstaEighths"
      ]
    },
    {
      "id": "p1DblSgiMin",
      "op": "math.max",
      "args": [
        "$n.p1DblSgiRaw",
        "$n.zero"
      ]
    },
    {
      "id": "p2DblSgiRaw",
      "op": "math.sub",
      "args": [
        "$n.doubleEighths",
        "$n.p2LagstaEighths"
      ]
    },
    {
      "id": "p2DblSgiMin",
      "op": "math.max",
      "args": [
        "$n.p2DblSgiRaw",
        "$n.zero"
      ]
    },
    {
      "id": "p2ZeroDays",
      "op": "logic.eq",
      "args": [
        "$n.p2TotalCalDays",
        "$n.zero"
      ]
    },
    {
      "id": "gSoleP2Ok",
      "op": "logic.or",
      "args": [
        "$n.isJoint",
        "$n.p2ZeroDays"
      ]
    },
    {
      "id": "guardSoleP2Num",
      "op": "logic.if",
      "args": [
        "$n.gSoleP2Ok",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSoleP2",
      "op": "round.clamp",
      "args": [
        "$n.guardSoleP2Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p2SgiDays"
    },
    {
      "id": "gSgiPoolOk",
      "op": "logic.lte",
      "args": [
        "$n.combinedSgiEighths",
        "$n.poolSgiEighths"
      ]
    },
    {
      "id": "guardSgiPoolNum",
      "op": "logic.if",
      "args": [
        "$n.gSgiPoolOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardSgiPool",
      "op": "round.clamp",
      "args": [
        "$n.guardSgiPoolNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p1SgiDays"
    },
    {
      "id": "gLagstaPoolOk",
      "op": "logic.lte",
      "args": [
        "$n.totalLagstaEighths",
        "$n.poolLagstaEighths"
      ]
    },
    {
      "id": "guardLagstaPoolNum",
      "op": "logic.if",
      "args": [
        "$n.gLagstaPoolOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardLagstaPool",
      "op": "round.clamp",
      "args": [
        "$n.guardLagstaPoolNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p1LagstaDays"
    },
    {
      "id": "p1PlusTrSgi",
      "op": "math.add",
      "args": [
        "$n.p1SgiEighths",
        "$n.trSgiEighths"
      ]
    },
    {
      "id": "p1PlusTrPlusP2Dbl",
      "op": "math.add",
      "args": [
        "$n.p1PlusTrSgi",
        "$n.p2DblSgiMin"
      ]
    },
    {
      "id": "gP1ResOkRaw",
      "op": "logic.lte",
      "args": [
        "$n.p1PlusTrPlusP2Dbl",
        "$n.jointMaxSingleParentSgiEighths"
      ]
    },
    {
      "id": "gP1ResOk",
      "op": "logic.or",
      "args": [
        "$n.isSole",
        "$n.gP1ResOkRaw"
      ]
    },
    {
      "id": "guardP1ReservedNum",
      "op": "logic.if",
      "args": [
        "$n.gP1ResOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardP1Reserved",
      "op": "round.clamp",
      "args": [
        "$n.guardP1ReservedNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p1SgiDays"
    },
    {
      "id": "p2PlusTrSgi",
      "op": "math.add",
      "args": [
        "$n.p2SgiEighths",
        "$n.trSgiEighths"
      ]
    },
    {
      "id": "p2PlusTrPlusP1Dbl",
      "op": "math.add",
      "args": [
        "$n.p2PlusTrSgi",
        "$n.p1DblSgiMin"
      ]
    },
    {
      "id": "gP2ResOkRaw",
      "op": "logic.lte",
      "args": [
        "$n.p2PlusTrPlusP1Dbl",
        "$n.jointMaxSingleParentSgiEighths"
      ]
    },
    {
      "id": "gP2ResOk",
      "op": "logic.or",
      "args": [
        "$n.isSole",
        "$n.gP2ResOkRaw"
      ]
    },
    {
      "id": "guardP2ReservedNum",
      "op": "logic.if",
      "args": [
        "$n.gP2ResOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardP2Reserved",
      "op": "round.clamp",
      "args": [
        "$n.guardP2ReservedNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p2SgiDays"
    },
    {
      "id": "gTrResOkRaw",
      "op": "logic.lte",
      "args": [
        "$n.trSgiEighths",
        "$n.jointMaxTransferSgiEighths"
      ]
    },
    {
      "id": "gTrResOk",
      "op": "logic.or",
      "args": [
        "$n.isSole",
        "$n.gTrResOkRaw"
      ]
    },
    {
      "id": "guardTrReservedNum",
      "op": "logic.if",
      "args": [
        "$n.gTrResOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardTrReserved",
      "op": "round.clamp",
      "args": [
        "$n.guardTrReservedNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "transferSgiDays"
    },
    {
      "id": "gTrCapOk",
      "op": "logic.lte",
      "args": [
        "$n.trTotalEighths",
        "$n.maxTransferEighths"
      ]
    },
    {
      "id": "guardTransferCapNum",
      "op": "logic.if",
      "args": [
        "$n.gTrCapOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardTransferCap",
      "op": "round.clamp",
      "args": [
        "$n.guardTransferCapNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "transferSgiDays"
    },
    {
      "id": "gDblMaxOk",
      "op": "logic.lte",
      "args": [
        "$n.doubleEighths",
        "$n.maxDoubleEighths"
      ]
    },
    {
      "id": "guardDoubleMaxNum",
      "op": "logic.if",
      "args": [
        "$n.gDblMaxOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDoubleMax",
      "op": "round.clamp",
      "args": [
        "$n.guardDoubleMaxNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "doubleDays"
    },
    {
      "id": "gDblP1Ok",
      "op": "logic.lte",
      "args": [
        "$in.doubleDays",
        "$n.p1TotalCalDays"
      ]
    },
    {
      "id": "guardDoubleP1Num",
      "op": "logic.if",
      "args": [
        "$n.gDblP1Ok",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDoubleP1",
      "op": "round.clamp",
      "args": [
        "$n.guardDoubleP1Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "doubleDays"
    },
    {
      "id": "dblPartnerDays",
      "op": "logic.if",
      "args": [
        "$n.isJoint",
        "$n.p2TotalCalDays",
        "$n.trTotalCalDays"
      ]
    },
    {
      "id": "gDblPartnerOk",
      "op": "logic.lte",
      "args": [
        "$in.doubleDays",
        "$n.dblPartnerDays"
      ]
    },
    {
      "id": "guardDoublePartnerNum",
      "op": "logic.if",
      "args": [
        "$n.gDblPartnerOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDoublePartner",
      "op": "round.clamp",
      "args": [
        "$n.guardDoublePartnerNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "doubleDays"
    },
    {
      "id": "hasDoubleDays",
      "op": "logic.gt",
      "args": [
        "$in.doubleDays",
        "$n.zero"
      ]
    },
    {
      "id": "priorUnder180",
      "op": "logic.lt",
      "args": [
        "$in.p1PriorChildSgiDays",
        "$n.oneEighty"
      ]
    },
    {
      "id": "p1Fails240",
      "op": "logic.eq",
      "args": [
        "$in.p1Meets240",
        "0"
      ]
    },
    {
      "id": "p2Fails240",
      "op": "logic.eq",
      "args": [
        "$in.p2Meets240",
        "0"
      ]
    },
    {
      "id": "trFails240",
      "op": "logic.eq",
      "args": [
        "$in.transfereeMeets240",
        "0"
      ]
    },
    {
      "id": "p12Fails240",
      "op": "logic.or",
      "args": [
        "$n.p1Fails240",
        "$n.p2Fails240"
      ]
    },
    {
      "id": "anyFails240",
      "op": "logic.or",
      "args": [
        "$n.p12Fails240",
        "$n.trFails240"
      ]
    },
    {
      "id": "dblAndUnder180",
      "op": "logic.and",
      "args": [
        "$n.hasDoubleDays",
        "$n.priorUnder180"
      ]
    },
    {
      "id": "dbl240Ambiguous",
      "op": "logic.and",
      "args": [
        "$n.dblAndUnder180",
        "$n.anyFails240"
      ]
    },
    {
      "id": "gDbl240Ok",
      "op": "logic.not",
      "args": [
        "$n.dbl240Ambiguous"
      ]
    },
    {
      "id": "guardDouble240Num",
      "op": "logic.if",
      "args": [
        "$n.gDbl240Ok",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardDouble240",
      "op": "round.clamp",
      "args": [
        "$n.guardDouble240Num"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "doubleDays"
    },
    {
      "id": "noLagstaDays",
      "op": "logic.eq",
      "args": [
        "$n.totalLagstaEighths",
        "$n.zero"
      ]
    },
    {
      "id": "min180Eighths",
      "op": "math.mul",
      "args": [
        "$n.oneEighty",
        "$n.eight"
      ]
    },
    {
      "id": "has180Sgi",
      "op": "logic.gte",
      "args": [
        "$n.combinedSgiEighths",
        "$n.min180Eighths"
      ]
    },
    {
      "id": "gLagstaGateOk",
      "op": "logic.or",
      "args": [
        "$n.noLagstaDays",
        "$n.has180Sgi"
      ]
    },
    {
      "id": "guardLagstaGateNum",
      "op": "logic.if",
      "args": [
        "$n.gLagstaGateOk",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardLagstaGate",
      "op": "round.clamp",
      "args": [
        "$n.guardLagstaGateNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "p1LagstaDays"
    },
    {
      "id": "p1QualifiesSgi",
      "op": "logic.gte",
      "args": [
        "$in.p1AnnualIncomeSek",
        "$n.sgiThresholdSek"
      ]
    },
    {
      "id": "p1FloorHundreds",
      "op": "math.divRound",
      "args": [
        "$in.p1AnnualIncomeSek",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p1Floor100",
      "op": "math.mul",
      "args": [
        "$n.p1FloorHundreds",
        "$n.hundred"
      ]
    },
    {
      "id": "p1SgiUncapped",
      "op": "logic.if",
      "args": [
        "$n.p1QualifiesSgi",
        "$n.p1Floor100",
        "$n.zero"
      ]
    },
    {
      "id": "p1SgiCapped",
      "op": "math.min",
      "args": [
        "$n.p1SgiUncapped",
        "$n.sgiCeilingSek"
      ]
    },
    {
      "id": "p1RawDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1SgiCapped",
        "$n.factor776",
        "$n.denom365k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1FullDailySgi",
      "op": "math.max",
      "args": [
        "$n.p1RawDailySgi",
        "$n.grundnivaSek"
      ]
    },
    {
      "id": "p1ScopeDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1FullDailySgi",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1ScopeDailyGrund",
      "op": "math.mulDivRound",
      "args": [
        "$n.grundnivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1ScopeDailyLagsta",
      "op": "math.mulDivRound",
      "args": [
        "$n.lagstanivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1Meets240Bool",
      "op": "logic.eq",
      "args": [
        "$in.p1Meets240",
        "1"
      ]
    },
    {
      "id": "p1Rem180EighthsRaw",
      "op": "math.sub",
      "args": [
        "$n.min180Eighths",
        "$n.p1PriorEighths"
      ]
    },
    {
      "id": "p1Rem180Eighths",
      "op": "math.max",
      "args": [
        "$n.p1Rem180EighthsRaw",
        "$n.zero"
      ]
    },
    {
      "id": "p1Rem180CalDays",
      "op": "math.divRound",
      "args": [
        "$n.p1Rem180Eighths",
        "$n.scopeEighthsBig"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p1GrundDaysIfFail",
      "op": "math.min",
      "args": [
        "$in.p1SgiDays",
        "$n.p1Rem180CalDays"
      ]
    },
    {
      "id": "p1GrundDays",
      "op": "logic.if",
      "args": [
        "$n.p1Meets240Bool",
        "$n.zero",
        "$n.p1GrundDaysIfFail"
      ]
    },
    {
      "id": "p1SgiRateDays",
      "op": "math.sub",
      "args": [
        "$in.p1SgiDays",
        "$n.p1GrundDays"
      ]
    },
    {
      "id": "p1GrossGrundSek",
      "op": "math.mul",
      "args": [
        "$n.p1GrundDays",
        "$n.p1ScopeDailyGrund"
      ]
    },
    {
      "id": "p1GrossSgiRateSek",
      "op": "math.mul",
      "args": [
        "$n.p1SgiRateDays",
        "$n.p1ScopeDailySgi"
      ]
    },
    {
      "id": "p1GrossSgiTotalSek",
      "op": "math.add",
      "args": [
        "$n.p1GrossGrundSek",
        "$n.p1GrossSgiRateSek"
      ]
    },
    {
      "id": "p1GrossLagstaSek",
      "op": "math.mul",
      "args": [
        "$in.p1LagstaDays",
        "$n.p1ScopeDailyLagsta"
      ]
    },
    {
      "id": "p1GrossTotalSek",
      "op": "math.add",
      "args": [
        "$n.p1GrossSgiTotalSek",
        "$n.p1GrossLagstaSek"
      ]
    },
    {
      "id": "p2PriorEighths",
      "op": "math.add",
      "args": [
        "$n.p1PriorEighths",
        "$n.p1SgiEighths"
      ]
    },
    {
      "id": "p2QualifiesSgi",
      "op": "logic.gte",
      "args": [
        "$in.p2AnnualIncomeSek",
        "$n.sgiThresholdSek"
      ]
    },
    {
      "id": "p2FloorHundreds",
      "op": "math.divRound",
      "args": [
        "$in.p2AnnualIncomeSek",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p2Floor100",
      "op": "math.mul",
      "args": [
        "$n.p2FloorHundreds",
        "$n.hundred"
      ]
    },
    {
      "id": "p2SgiUncapped",
      "op": "logic.if",
      "args": [
        "$n.p2QualifiesSgi",
        "$n.p2Floor100",
        "$n.zero"
      ]
    },
    {
      "id": "p2SgiCapped",
      "op": "math.min",
      "args": [
        "$n.p2SgiUncapped",
        "$n.sgiCeilingSek"
      ]
    },
    {
      "id": "p2RawDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.p2SgiCapped",
        "$n.factor776",
        "$n.denom365k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2FullDailySgi",
      "op": "math.max",
      "args": [
        "$n.p2RawDailySgi",
        "$n.grundnivaSek"
      ]
    },
    {
      "id": "p2ScopeDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.p2FullDailySgi",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2ScopeDailyGrund",
      "op": "math.mulDivRound",
      "args": [
        "$n.grundnivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2ScopeDailyLagsta",
      "op": "math.mulDivRound",
      "args": [
        "$n.lagstanivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2Meets240Bool",
      "op": "logic.eq",
      "args": [
        "$in.p2Meets240",
        "1"
      ]
    },
    {
      "id": "p2Rem180EighthsRaw",
      "op": "math.sub",
      "args": [
        "$n.min180Eighths",
        "$n.p2PriorEighths"
      ]
    },
    {
      "id": "p2Rem180Eighths",
      "op": "math.max",
      "args": [
        "$n.p2Rem180EighthsRaw",
        "$n.zero"
      ]
    },
    {
      "id": "p2Rem180CalDays",
      "op": "math.divRound",
      "args": [
        "$n.p2Rem180Eighths",
        "$n.scopeEighthsBig"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "p2GrundDaysIfFail",
      "op": "math.min",
      "args": [
        "$in.p2SgiDays",
        "$n.p2Rem180CalDays"
      ]
    },
    {
      "id": "p2GrundDays",
      "op": "logic.if",
      "args": [
        "$n.p2Meets240Bool",
        "$n.zero",
        "$n.p2GrundDaysIfFail"
      ]
    },
    {
      "id": "p2SgiRateDays",
      "op": "math.sub",
      "args": [
        "$in.p2SgiDays",
        "$n.p2GrundDays"
      ]
    },
    {
      "id": "p2GrossGrundSek",
      "op": "math.mul",
      "args": [
        "$n.p2GrundDays",
        "$n.p2ScopeDailyGrund"
      ]
    },
    {
      "id": "p2GrossSgiRateSek",
      "op": "math.mul",
      "args": [
        "$n.p2SgiRateDays",
        "$n.p2ScopeDailySgi"
      ]
    },
    {
      "id": "p2GrossSgiTotalSek",
      "op": "math.add",
      "args": [
        "$n.p2GrossGrundSek",
        "$n.p2GrossSgiRateSek"
      ]
    },
    {
      "id": "p2GrossLagstaSek",
      "op": "math.mul",
      "args": [
        "$in.p2LagstaDays",
        "$n.p2ScopeDailyLagsta"
      ]
    },
    {
      "id": "p2GrossTotalSek",
      "op": "math.add",
      "args": [
        "$n.p2GrossSgiTotalSek",
        "$n.p2GrossLagstaSek"
      ]
    },
    {
      "id": "trPriorEighths",
      "op": "math.add",
      "args": [
        "$n.p2PriorEighths",
        "$n.p2SgiEighths"
      ]
    },
    {
      "id": "trQualifiesSgi",
      "op": "logic.gte",
      "args": [
        "$in.transfereeAnnualIncomeSek",
        "$n.sgiThresholdSek"
      ]
    },
    {
      "id": "trFloorHundreds",
      "op": "math.divRound",
      "args": [
        "$in.transfereeAnnualIncomeSek",
        "$n.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "trFloor100",
      "op": "math.mul",
      "args": [
        "$n.trFloorHundreds",
        "$n.hundred"
      ]
    },
    {
      "id": "trSgiUncapped",
      "op": "logic.if",
      "args": [
        "$n.trQualifiesSgi",
        "$n.trFloor100",
        "$n.zero"
      ]
    },
    {
      "id": "trSgiCapped",
      "op": "math.min",
      "args": [
        "$n.trSgiUncapped",
        "$n.sgiCeilingSek"
      ]
    },
    {
      "id": "trRawDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.trSgiCapped",
        "$n.factor776",
        "$n.denom365k"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trFullDailySgi",
      "op": "math.max",
      "args": [
        "$n.trRawDailySgi",
        "$n.grundnivaSek"
      ]
    },
    {
      "id": "trScopeDailySgi",
      "op": "math.mulDivRound",
      "args": [
        "$n.trFullDailySgi",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trScopeDailyGrund",
      "op": "math.mulDivRound",
      "args": [
        "$n.grundnivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trScopeDailyLagsta",
      "op": "math.mulDivRound",
      "args": [
        "$n.lagstanivaSek",
        "$n.scopeEighthsBig",
        "$n.eight"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trMeets240Bool",
      "op": "logic.eq",
      "args": [
        "$in.transfereeMeets240",
        "1"
      ]
    },
    {
      "id": "trRem180EighthsRaw",
      "op": "math.sub",
      "args": [
        "$n.min180Eighths",
        "$n.trPriorEighths"
      ]
    },
    {
      "id": "trRem180Eighths",
      "op": "math.max",
      "args": [
        "$n.trRem180EighthsRaw",
        "$n.zero"
      ]
    },
    {
      "id": "trRem180CalDays",
      "op": "math.divRound",
      "args": [
        "$n.trRem180Eighths",
        "$n.scopeEighthsBig"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "trGrundDaysIfFail",
      "op": "math.min",
      "args": [
        "$in.transferSgiDays",
        "$n.trRem180CalDays"
      ]
    },
    {
      "id": "trGrundDays",
      "op": "logic.if",
      "args": [
        "$n.trMeets240Bool",
        "$n.zero",
        "$n.trGrundDaysIfFail"
      ]
    },
    {
      "id": "trSgiRateDays",
      "op": "math.sub",
      "args": [
        "$in.transferSgiDays",
        "$n.trGrundDays"
      ]
    },
    {
      "id": "trGrossGrundSek",
      "op": "math.mul",
      "args": [
        "$n.trGrundDays",
        "$n.trScopeDailyGrund"
      ]
    },
    {
      "id": "trGrossSgiRateSek",
      "op": "math.mul",
      "args": [
        "$n.trSgiRateDays",
        "$n.trScopeDailySgi"
      ]
    },
    {
      "id": "trGrossSgiTotalSek",
      "op": "math.add",
      "args": [
        "$n.trGrossGrundSek",
        "$n.trGrossSgiRateSek"
      ]
    },
    {
      "id": "trGrossLagstaSek",
      "op": "math.mul",
      "args": [
        "$in.transferLagstaDays",
        "$n.trScopeDailyLagsta"
      ]
    },
    {
      "id": "trGrossTotalSek",
      "op": "math.add",
      "args": [
        "$n.trGrossSgiTotalSek",
        "$n.trGrossLagstaSek"
      ]
    },
    {
      "id": "p12GrossSek",
      "op": "math.add",
      "args": [
        "$n.p1GrossTotalSek",
        "$n.p2GrossTotalSek"
      ],
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "totalGrossSek",
      "op": "math.add",
      "args": [
        "$n.p12GrossSek",
        "$n.trGrossTotalSek"
      ],
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "p1EstTaxSek",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1GrossTotalSek",
        "$in.taxRatePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "p1EstNetSek",
      "op": "math.sub",
      "args": [
        "$n.p1GrossTotalSek",
        "$n.p1EstTaxSek"
      ],
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "totalEstTaxSek",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalGrossSek",
        "$in.taxRatePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "totalEstNetSek",
      "op": "math.sub",
      "args": [
        "$n.totalGrossSek",
        "$n.totalEstTaxSek"
      ],
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "p1AnnualBelowCap",
      "op": "math.min",
      "args": [
        "$in.p1AnnualIncomeSek",
        "$n.sgiCeilingSek"
      ]
    },
    {
      "id": "p1AnnualAboveRaw",
      "op": "math.sub",
      "args": [
        "$in.p1AnnualIncomeSek",
        "$n.sgiCeilingSek"
      ]
    },
    {
      "id": "p1AnnualAboveCap",
      "op": "math.max",
      "args": [
        "$n.p1AnnualAboveRaw",
        "$n.zero"
      ]
    },
    {
      "id": "topUpBelowNum",
      "op": "math.mul",
      "args": [
        "$n.p1AnnualBelowCap",
        "$in.topUpBelowCapPct"
      ]
    },
    {
      "id": "topUpAboveNum",
      "op": "math.mul",
      "args": [
        "$n.p1AnnualAboveCap",
        "$in.topUpAboveCapPct"
      ]
    },
    {
      "id": "topUpAnnualNum",
      "op": "math.add",
      "args": [
        "$n.topUpBelowNum",
        "$n.topUpAboveNum"
      ]
    },
    {
      "id": "topUpAnnualSek",
      "op": "math.divRound",
      "args": [
        "$n.topUpAnnualNum",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "topUpMonthlySek",
      "op": "math.divRound",
      "args": [
        "$n.topUpAnnualSek",
        "$n.twelve"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "topUpTotalSek",
      "op": "math.mulDivRound",
      "args": [
        "$n.topUpAnnualSek",
        "$in.topUpMonths",
        "$n.twelve"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    },
    {
      "id": "combinedGrossWithTopUpSek",
      "op": "math.add",
      "args": [
        "$n.totalGrossSek",
        "$n.topUpTotalSek"
      ],
      "requires": [
        "$n.guardSoleP2",
        "$n.guardTransferCap",
        "$n.guardTrReserved",
        "$n.guardP1Reserved",
        "$n.guardP2Reserved",
        "$n.guardSgiPool",
        "$n.guardLagstaPool",
        "$n.guardDoubleMax",
        "$n.guardDoubleP1",
        "$n.guardDoublePartner",
        "$n.guardDouble240",
        "$n.guardLagstaGate"
      ]
    }
  ],
  "outputs": [
    {
      "id": "pbbSek",
      "ref": "$n.pbbSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sgiThresholdSek",
      "ref": "$n.sgiThresholdSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "sgiCeilingSek",
      "ref": "$n.sgiCeilingSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "poolSgi",
      "ref": "$n.poolSgi",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "poolLagsta",
      "ref": "$n.poolLagsta",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "poolTotal",
      "ref": "$n.poolTotal",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "age4SavedCap",
      "ref": "$n.age4SavedCap",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "maxDoubleDays",
      "ref": "$n.maxDoubleDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "maxTransferTotal",
      "ref": "$n.maxTransferTotal",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalNetDaysEighths",
      "ref": "$n.totalNetDaysEighths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1QualifiesSgi",
      "ref": "$n.p1QualifiesSgi",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "p1SgiCapped",
      "ref": "$n.p1SgiCapped",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1FullDailySgi",
      "ref": "$n.p1FullDailySgi",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1ScopeDailySgi",
      "ref": "$n.p1ScopeDailySgi",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1GrundDays",
      "ref": "$n.p1GrundDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1SgiRateDays",
      "ref": "$n.p1SgiRateDays",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1GrossSgiTotalSek",
      "ref": "$n.p1GrossSgiTotalSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1GrossLagstaSek",
      "ref": "$n.p1GrossLagstaSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1GrossTotalSek",
      "ref": "$n.p1GrossTotalSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1EstTaxSek",
      "ref": "$n.p1EstTaxSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1EstNetSek",
      "ref": "$n.p1EstNetSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p2QualifiesSgi",
      "ref": "$n.p2QualifiesSgi",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "p2SgiCapped",
      "ref": "$n.p2SgiCapped",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p2FullDailySgi",
      "ref": "$n.p2FullDailySgi",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p2GrossTotalSek",
      "ref": "$n.p2GrossTotalSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "trSgiCapped",
      "ref": "$n.trSgiCapped",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "trFullDailySgi",
      "ref": "$n.trFullDailySgi",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "trGrossTotalSek",
      "ref": "$n.trGrossTotalSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalGrossSek",
      "ref": "$n.totalGrossSek",
      "type": "integer",
      "role": "primary"
    },
    {
      "id": "totalEstTaxSek",
      "ref": "$n.totalEstTaxSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalEstNetSek",
      "ref": "$n.totalEstNetSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "topUpMonthlySek",
      "ref": "$n.topUpMonthlySek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "topUpTotalSek",
      "ref": "$n.topUpTotalSek",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "combinedGrossWithTopUpSek",
      "ref": "$n.combinedGrossWithTopUpSek",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalGrossSek",
          "totalEstNetSek",
          "p1FullDailySgi",
          "topUpTotalSek"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "se-01-max-sgi-2026-joint-share",
      "se-02-sgi-floor-100-mid-salary",
      "se-03-240d-rule-split-180-60",
      "se-04-sgi-24pct-14207-disqualified",
      "se-05-sgi-24pct-14208-qualified",
      "se-06-exact-776-daily-365k",
      "se-07-scope-half-1259-rounds-630",
      "se-08-scope-three-quarters-944",
      "se-09-scope-quarter-315",
      "se-10-scope-eighth-157",
      "se-11-joint-60-double-45-transfer",
      "se-12-twins-660-120-double",
      "se-13-triplets-840-180-double",
      "se-14-sole-custody-transferee-double",
      "se-15-foraldralon-6m-720k",
      "se-16-year-2025-max-1250",
      "se-17-year-2027-max-1267",
      "se-18-year-2025-24pct-14111-vs-14112",
      "se-19-year-2027-24pct-14303-vs-14304",
      "se-20-default-joint-540k-480k",
      "se-21-breakeven-sgi-117600-vs-117900",
      "se-22-joint-max-300-sgi-90-reserved",
      "se-23-prior-180-sgi-unlocks-240d-fail",
      "se-24-prior-180-sgi-unlocks-lagsta-only",
      "se-25-transferee-sgi-own-income",
      "se-26-transferee-fails-240d-within-180",
      "se-27-tax-0-pct-net-equals-gross",
      "se-28-tax-35-pct-municipal-estimate",
      "se-29-foraldralon-below-cap-10pct-only",
      "se-30-sole-full-480-grundniva",
      "se-31-zero-days-zero-payout",
      "se-32-twins-sole-180-transfer-max"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
