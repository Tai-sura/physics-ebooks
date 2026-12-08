# Q6–Q9 widget notes

## Architecture
- Shared: `explainers/jpfm08-moment-lab/{lab.css,lab.js,packs.js}`
- Entries: `explainers/jpfm08-q{6,7,8,9}-moment/jpfm08-q*-moment.html`
- Wired in `books/jpfm08/book.json` embeds (page 4), same openEmbedInPane path as Q4
- Q3/Q4 left untouched (rich monoliths)

## Q4-like interactions (this release)
- **Show / Hide d sinθ** (ADR-0006): world-vertical weight/force LoA; horizontal ⊥ arms from pivot; θ = ∠(F, body); level → d sinθ = d. Grey `d` = along-body ANS lever arm (packs equations unchanged).
- Forces drawn **outside** the rotating body group (true gravity).
- Explore / Step-by-Step / Variation / Sandbox + EN+繁中 remain wired.
- Boot smoke: `node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q6-moment/jpfm08-q6-moment.html` (lab-aware; ADR-0007).

## Per question (ANS locked in packs.js ↔ solutions.js)
- Q6 netMoment: beam 4 kN, P at 3 m, 2 kN at end → **2 kN m ACW (B)**
- Q7 netMoment: meter rule 2 N @70 cm pivot, 5 N @100 cm → **1.1 N m CW (C)**
- Q8 solveForce: selfie stick moments about F1 → **F2≈19.3 N (B)**
- Q9 solveWeight: rod pivot ℓ/4, 14 N & 3 N → **W=5 N (B)**

## Deferred
- Guided / Variation depth is lab-native (not a full Q4 monolith fork per question).
- Chrome click-smoke for lab needs puppeteer-core in `tools/qa` (source+DOM-stub boot is mandatory).

## Q10
- solveReaction trolley: moments about Y → R_X=110 N (D); R_Y=44 N

Also: q11–q13 share the same lab (see notes/q11-q13-moment-lab.md).
