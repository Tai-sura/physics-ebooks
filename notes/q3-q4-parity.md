# JPFM08 Q3 ↔ Q4 parity

Q3 explainer (`explainers/jpfm08-q3-moment/`) forks the Q4 sandbox chrome (true-gravity **d sinθ**, inspect chips, moment meter, equation panel, bilingual UI) and retunes the scene to the printed seesaw:

- Known left load **600 N @ 6 m** (ACW); unknown right **F @ 9 m** (CW); beam weight neglected.
- ANS: `600×6 = F×9` ⇒ **F = 400 N** (option **B**).
- Auto-Balance / Snap / Teacher-hide target **F** (not W).
- ADR-0006 rules kept: world-vertical forces; LoA/arms outside rotating `plankGroup`; button wording **d sinθ**.

q5 moved to `explainers/jpfm08-q5-moment/` (Q3-family chrome; see `notes/q5-q4-parity.md`). Old `moment-balance/` kept for other callers.


## Boot / click-smoke（必做）

Fork 後若 JS wire 中途 throw，Sandbox 掣會「完全沒反應」（Q3 live v224：`el.btnSbUniformel.btnSbUniform`；同類於 Q4 PR #5）。

出貨前：`node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q3-moment/jpfm08-q3-moment.html [--chrome]`，並跟 `notes/explainer-click-smoke.md`／ADR-0007。
