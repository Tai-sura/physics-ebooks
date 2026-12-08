# JPFM08 Q5 ↔ Q4 parity

Q5 explainer (`explainers/jpfm08-q5-moment/`) forks the Q3/Q4 sandbox chrome (true-gravity **d sinθ**, inspect chips, moment meter, equation panel, bilingual UI) and retunes the scene to the printed seesaw:

- Two boys: left **500 N**, right **300 N**, each starts **5 m** from the pivot; beam weight neglected.
- Heavier boy moves inward by unknown **x**; left distance \(d_L = 5 - x\).
- ANS: `500(5-x) = 300×5` ⇒ **x = 2 m** (option **D**) ⇒ \(d_L = 3\) m.
- Auto-Balance / Snap / Teacher-hide target **x** (not F).
- ADR-0006 rules kept: world-vertical forces; LoA/arms outside rotating `plankGroup`; button wording **Show/Hide d sinθ**.
- book.json embed points here (old `moment-balance/?q=5` left in tree for other callers).

## Boot / click-smoke（必做）

`node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q5-moment/jpfm08-q5-moment.html [--chrome]`

See `notes/explainer-click-smoke.md` / ADR-0007.
