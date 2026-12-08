# JPFM08 Q3 ↔ Q4 parity

Q3 explainer (`explainers/jpfm08-q3-moment/`) forks the Q4 sandbox chrome (true-gravity **d sinθ**, inspect chips, moment meter, equation panel, bilingual UI) and retunes the scene to the printed seesaw:

- Known left load **600 N @ 6 m** (ACW); unknown right **F @ 9 m** (CW); beam weight neglected.
- ANS: `600×6 = F×9` ⇒ **F = 400 N** (option **B**).
- Auto-Balance / Snap / Teacher-hide target **F** (not W).
- ADR-0006 rules kept: world-vertical forces; LoA/arms outside rotating `plankGroup`; button wording **d sinθ**.

q5 stays on `explainers/moment-balance/moment-balance.html` (optional `?q=5`).
