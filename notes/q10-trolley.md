# Q10 trolley widget notes

## Architecture
- Shared lab: `explainers/jpfm08-moment-lab/{lab.css,lab.js,packs.js}`
- Entry: `explainers/jpfm08-q10-moment/jpfm08-q10-moment.html` (`MOMENT_LAB_Q = "q10"`)
- Wired in `books/jpfm08/book.json` embeds (page 4)

## Kind / body
- `kind: "solveReaction"`, `body: "trolley"`
- Printed (ANS D): L=0.7 m, d_GY=0.5 m, W=154 N → moments about Y: `R_X(0.7)=154(0.5)` ⇒ **R_X=110 N**; `R_Y=W−R_X=44 N`
- Options A–D match print: 44 / 62 / 92 / 110 N

## Sandbox (Q4/Q6–Q9 parity)
- Warm paper `#e9e4da`, Sandbox only, ACW/CW cmp-bar, Show d sinθ (ADR-0006 about Y), Reset + Auto-Balance (solve R_X)
- Sliders: W, XY span, G-from-Y, trial R_X
- Visual: supermarket trolley silhouette, wheels X/Y, W through G, R_X/R_Y up

## Smoke
`node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q10-moment/jpfm08-q10-moment.html`
