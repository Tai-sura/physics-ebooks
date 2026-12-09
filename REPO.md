# This repository — physics e-books

**Subject: physics only.**
Site: <https://tai-sura.github.io/physics-ebooks/>

The primary maths books are in a different repository: `Tai-sura/primarymaths-ebooks`
(<https://tai-sura.github.io/primarymaths-ebooks/>). Nothing maths is authored here,
and nothing physics is authored there.

---

## 1. What is the truth

- The truth is **`origin/main` of this repository**. Nothing else is a base to build on.
- Deploy from a **clean worktree created from `origin/main`**. A local clone whose `main`
  has its own unrelated history can never be pushed (no common ancestor, so no merge);
  see section 5.
- Every deploy that changes a file the reader fetches bumps `CACHE` in `sw.js`; a docs-only
  or tools-only change does not, because bumping would send every iPad to re-download the
  page images for nothing. The number must be the **next free number across both
  repositories** — the maths site and this one share one counter. If the maths repository
  already shipped `v159`, the next physics deploy is `v160`. Two different contents under
  one number would leave browsers on the old files.
- The cache **name carries this site's prefix**: `const PREFIX = "physics-ebooks-"; const
  CACHE = PREFIX + "v<N>";`. Both sites are one origin, so they share one CacheStorage, and
  `activate` may delete only caches under this site's own prefix. See
  `docs/adr/ADR-0003-per-site-cache-prefix.md`.
- Tag every deploy, and record the commit, tag and CACHE in the report. Three naming lines,
  because a tag should say what kind of release it is:
  - `pre-<book>-v<number>` — a book release, e.g. `pre-jpfm08-v188`.
  - `pre-sw-v<number>` — a release that touches only `sw.js`, e.g. `pre-sw-v189`.
  - `pre-docs-<change>-v1` — docs or ADR only, named after the change: `pre-docs-canon-v1`,
    `pre-docs-fix-v1`, `pre-adr0004-v1`. No book and no cache number moved, so the number
    would say nothing about what is being rolled back.

## 2. What belongs in the catalogue

`books/catalog.json` decides what the site shows. Physics only:

| code | title | form | status | pages / Qs | `widgets.js` | `embeds` | `media` | `endPages` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `phy11` | Projectile Motion | S4 | live | 10p / 20 | `q6, q14` | — | 4 | — |
| `phy06-force2` | Force II | S4 | live | 16p / 35 | `q9, q18, q35` | — | 4 | — |
| `spem02` | Electric Circuits | S5 | live | 20p / 58 | `q2, q3, q32, q36, q41` (overridden: `q6, q9, q16, q19, q20, q46, q56`) | `q6, q9, q13, q15, q16, q18, q19, q20, q22, q24, q25, q26, q27, q28, q29, q30, q33, q33b, q34, q35, q44, q45, q46, q47, q48, q49, q50, q52, q55, q56, q57` | 9 | — |
| `jpfm08` | Moment of force | S4 | live | 16p / 32 | `q1, q2, p1, q26, q30, q32` | `q3, q4, q11` | 7 | — |
| `spem05` | Magnetic force on current-carrying wires | S5 | draft | 12p / 19 | `q3, q4, q10, q11, q12, q13, q16, q17, q18, q19` | p3 tab | 2 | `commutator` |
| `jpwm01` | Nature of waves | S4 | live | 17p / 36 | `q22, q26` | p1×2, p4, p8 tabs | 2 | — |

A code belongs to this repository when it starts with `phy`, `spem`, `jpfm` or `jpwm`.
Anything else in the catalogue is a mistake. **`node tools/qa/check_subject.mjs` fails on it.**

## 3. Frozen folders — leave them alone

`books/` also holds **15 folders that are not physics and are not in the catalogue**:

```
jm03b jm03c jm26b jm27a jm27b jm27c jm29a jm29b jm29c jm29d jm29e
jm30a jm30b jm30c m211-4
```

They are here on purpose: students still hold links to them, so the files stay published
and keep answering 200 (checked 2026-11-27: `books/jm29a/book.json` and
`books/m211-4/book.json` both 200). They are the primary maths material of an earlier
setup, and they are **not to be processed** — no re-authoring, no new widgets, no layout
fixes, no re-extraction.

Rules:
- never add them to `books/catalog.json`;
- never edit their content;
- never delete them without an explicit instruction from the owner.

## 4. Shared engine — each repository keeps its own copy

`engine/` is duplicated in the two repositories and the copies have drifted apart.
They are **not** re-synced wholesale. A fix is made in the repository that needs it; if
the other site needs the same fix, it is **ported as a patch** and then checked in both
places (widgets and reader behaviour can differ between the sites).

Current engine trees — update this table in **both** `REPO.md` files after any engine change:

| repository | engine tree | recorded at |
|---|---|---|
| physics-ebooks | `97408dc` | `da8066d` |
| primarymaths-ebooks | `63718d5` | `d50ed59` |

If the two ids are the same, the copies happen to match; if they differ, that is expected
and not a fault — but a fix that should be on both sites must be ported, not assumed.

## 5. Local clones that must never be pushed

| folder | what it is |
|---|---|
| `workspace\ebook-engine` | a clone whose `main` is an unrelated history (117 commits, no common ancestor with `origin/main`). Its files also hold unpushed authoring work (docs/chapters, docs/topics, tools/manim, tools/qa). It is **frozen**: never push it, never merge it. Salvage single files onto a clean worktree when they are needed. |

Everything still wanted from it is moved over one file at a time, as a commit on a
worktree of `origin/main`.

## 6. Checks

`tools/qa` was added here on 2026-11-27, so the published repository can reproduce its own
gates. Before that the tooling existed only in the maths repository and the physics side
had to borrow it, which meant the shipped repository could not check itself.

```
cd tools/qa && npm install          # once: puppeteer-core (needs a local Chrome)
node tools/qa/check_book.mjs jpfm08 --verbose
node tools/qa/measure_ctl.mjs jpfm08
node tools/qa/check_subject.mjs     # catalogue vs subject, and the frozen folders
node tools/qa/check_live.mjs jpfm08 # after a push: is the live site serving this build?
```

The maths repository has older copies of some of these scripts and they have drifted
(`check_book`, `measure_ctl`, `check_media` all differ in content). The copies here are the
ones the physics work is gated on; do not overwrite them with the maths copies.

## 7. Process docs — now carried here too

`docs/01-workflow.md` … `06-layout-controls-and-media.md`, `docs/tools.md` and
`docs/chapters/` used to exist only in the maths repository and in a local clone that could
never be pushed. They were committed here on 2026-11-27, so the rules they carry are
published instead of sitting on one machine:

| file | copied from | last edit in that source |
|---|---|---|
| `01-workflow.md` | the local physics clone | 2026-11-27 01:15 |
| `02-book-format.md` | the local physics clone | 2026-11-27 00:19 |
| `03-authoring-style.md` | the maths repository | 2026-11-25 17:17 |
| `04-qa-and-release.md` | the local physics clone | 2026-11-27 01:15 |
| `05-engine-notes.md` | the local physics clone | 2026-11-27 00:19 |
| `06-layout-controls-and-media.md` | the local physics clone | 2026-11-26 13:13 |
| `tools.md` | the local physics clone | 2026-11-25 22:16 |
| `chapters/` | the local physics clone, physics books only | — |

Each file came from whichever copy had the newer edit: `03` was newer in the maths
repository, everything else was newer in the local physics clone — which is where the
physics rules were written (a widget must match the printed figure; the physics-lead
sign-off at Stage 0 and Stage 7; the image rule for figures that must not be judged from
memory).

The maths repository keeps its own copy of the same six documents, so from now on they
drift exactly like `engine/` does and are handled the same way: change the copy you are
working in, port as a patch only when the other site really needs it, and never overwrite
a whole file from the other repository.

`docs/chapters/` here holds the notes for physics books only — `_template`, `jpfm08`,
`jpwm01`, `phy06-force2`, `phy11`, `spem02`, `spem05`. The maths chapter notes (jm*,
m211-4, p5m07a) stay with their books in the maths repository.

`docs/topics/` carries the **physics** topic registry — `physics.json`, 60 topics and 238
subtopics, imported from the official list on 2026-11-26 — with a `README.md` holding the
level-1 table. `tools/check_topic.py` checks a book's `code` and `title` against it; it
loads only the registries present in that folder, so each repository checks its own subject
and the maths registry is never consulted here. The maths registry lives in the maths
repository.

`docs/topics/consistency.md` was deliberately **not** copied: it is a generated report over
every book of the old combined tree, and it lists the 15 frozen maths books as
"CODE NOT IN LIST". That is the maths tidy-up, not this repository's business.

---

## 8. Reader & Engine Feature Map (`engine/`)

| Module | Capability | Notes |
| --- | --- | --- |
| `engine/viewer/answers.js` | Step-by-step KaTeX working, MC answer square/ring, answer cards, page cuts (`space`), `canGraphic(id)` | Combines `hasGraphic(id) || hasEmbed(id)` |
| `engine/viewer/links.js` | Interactive review links from question stem keywords to worked lines | Styled by `--reason: #1f5fbf` |
| `engine/viewer/panel.js` + `engine/widgets/kit.js` | Slide-out graphic drawer (`#graphic`) for `books/<id>/widgets.js` | Loaded when `hasGraphic(id)` and no `embed` overrides `id` |
| `engine/viewer/embed.js` | Full-panel `.embed-modal` iframe host for `/explainers/` | Opens from margin `.emb-btn` (`at`) or question graphic button (`q`) |
| `engine/viewer/media.js` | Inline Manim `.mp4` + frame-0 poster overlays on printed concept panels | Optional `"widget"` link beside ▶ |
| `engine/viewer/guide.js` | Worked-solution walkthrough videos (`book.json "guides"`) | Film icon on `.ctl` strip |
| `engine/ink/` (`ink.js`, `render.js`, `ruler.js`, `shapes.js`) | IndexedDB Apple Pencil ink, geometric shapes, translucent straight-edge ruler (`ruler.js`) | Keyed by `book.json` `storage` |
| `engine/viewer/endpages.js` + `engine/deck/` | Post-chapter summary sheets and landscape flashcard decks (`book.json "endPages"`) | Excluded from PDF export & ink |
| `engine/export/export.js` | Client-side PDF export combining page JPEGs and saved ink | Uses `vendor/pdf-lib` |
| `sw.js` | Offline PWA cache (`physics-ebooks-v<N>`) with byte-range `.mp4` slicing | Bump `CACHE` on reader/book/explainer releases only |

## 9. Explainers Inventory (`/explainers/`)

Catalog index: [`explainers/index.html`](explainers/index.html). Shared design tokens in [`engine/styles.css`](engine/styles.css): `--navy: #12326e`, `--ink: #163a86`, `--paper: #e9e4da`, `--surface: #fffdf9`, `--canvas: #fbf8f2`, `--red: #e00000`.  
All embeds opened inside `.embed-modal` must satisfy `tools/qa/check_embed.mjs`: zero outer document overflow (`scrollH <= clientH + 1`, `scrollW <= clientW + 1`) at iPad `1180×820`.

| Explainer Path | Book / Page | Trigger | Summary |
| --- | --- | --- | --- |
| `explainers/moment-balance/moment-balance.html` | `jpfm08` p3 | `q3` button | p5.js seesaw moment balance (`q3`, `q5` presets) |
| `explainers/jpfm08-q4-moment/jpfm08-q4-moment.html` | `jpfm08` p3 | `q4` button | 4-mode interactive lab (`Explore`, `Step-by-Step`, `Variation`, `Sandbox` with SVG drag, Auto-Balance, Hide-W, EN/繁中, `is-embed` fit) |
| `explainers/equilibrium-beam/equilibrium-beam.html` | `jpfm08` p5 | `q11` button | p5.js beam support reaction & equilibrium (`q11`) |
| `explainers/couple/couple.html` | `jpfm08` p7 | Index link | p5.js couple torque independence from pivot |
| `explainers/centroid-hang/centroid-hang.html` | `jpfm08` p7 | Index link | p5.js plumb-line centre-of-gravity experiment |
| `explainers/spem05-force-factors/spem05-force-factors.html` | `spem05` p3 | Tab `[563.7, 107]` | Factors affecting magnetic force on wire |
| `explainers/jpwm01-p01-3d/index.html` | `jpwm01` p1 | Tab `[566, 100]` | 3D wave particle oscillation demo |
| `explainers/jpwm01-p01-longitudinal/jpwm01-p01-longitudinal.html` | `jpwm01` p1 | Tab `[558.3, 465.3]` | Longitudinal wave compression/rarefaction |
| `explainers/jpwm01-p04-period/jpwm01-p04-period.html` | `jpwm01` p4 | Tab `[546.3, 367.7]` | Period & frequency wave simulation |
| `explainers/jpwm01-p08-phase/jpwm01-p08-phase.html` | `jpwm01` p8 | Tab `[568, 400]` | Phase difference interactive graph |
| `explainers/spem02-q6/spem02-q6.html` … `spem02-q57/spem02-q57.html` (31 embeds) | `spem02` p3–p4, p6–p12, p15–p20 | 31 question buttons (`q6..q57`) | Streamlined Sandbox-only `spem02-circuit-lab` (`packs.js` + `packs-net.js` + `render-net.js` + `lab.js`; slow animated current beads + `#btnFlow` ON/OFF, `Hide Ans`, sliders, switches, live compare bars, `is-embed` zero-scroll fit) |

## 10. Recent Release & Cache Log

| `sw.js` CACHE | Commit | Tag | Scope |
| --- | --- | --- | --- |
| `physics-ebooks-v205` | `da8066d` / `27cb258` | `pre-ruler-v205` | Ported translucent straight-edge ruler to `engine/ink/ruler.js` |
| `physics-ebooks-v206` | `34727d8` | `pre-jpfm08-v206` | Added `explainers/jpfm08-q4-moment/jpfm08-q4-moment.html`, wired `q4` in `books/jpfm08/book.json` & `explainers/index.html` |
| docs-only (no cache bump) | `6c34d4b` | — | Added `AGENTS.md`; `REPO.md` catalogue/engine/explainer inventory; `docs/chapters/jpfm08.md` Q4 notes |
| `physics-ebooks-v207` | (this commit) | — | Ported the shared reader engine v235–v242 from the test site: `split-resize.js` + `que-pane.js` (Both/Question/Answer panes, draggable splitter), `widget-fullpage.js` (in-widget full-page), widget ink + ruler, draggable toolbar, pane-scoped drawer; `reader.html` shell matches. No book files changed. |
| `physics-ebooks-v231` | `161bbf6` | `pre-spem02-embeds-v231` | Added `explainers/spem02-circuit-lab/` + 10 Sandbox-only circuit embeds (`q29, q30, q44, q45, q47, q48, q49, q50, q52, q55`) in `books/spem02/book.json` & `explainers/index.html` |
| `physics-ebooks-v232` | `da7d0d4` | `pre-jpfm08-q27-q28-v232` | Added Q27–Q28 moment-lab (`contactRod` / `hingedString`) |
| `physics-ebooks-v233` | (SPEM02 current anim) | `pre-spem02-current-anim-v233` | Added slow animated current-flow beads (`currPath`) + `⚡ Current: ON/OFF` toggle (`#btnFlow`) across all 10 SPEM02 circuit widgets |
| `physics-ebooks-v234` | `fe9b25b` | `pre-jpfm08-q28-caption-v234` | Fixed Q28 moment-lab: with Show d sinθ the orange `T arm` / green `weights` caption rows (baselines 300/316) moved up to 262/282 so they no longer overlap the status line (318) |
| `physics-ebooks-v235` | `bb65f88` | `pre-spem02-q6-20-v235` | Added 5 animated Sandbox circuit widgets (`q6, q9, q16, q19, q20`) with slow current beads + `#btnFlow` toggle in `spem02-circuit-lab`, plus `#app` full-height embed scroll fix |
| `physics-ebooks-v236` | `fe6b808` | `pre-spem02-q13-35-v236` | Added 13 animated Sandbox network circuit widgets (`q13, q15, q18, q22, q24, q25, q26, q27, q28, q33, q33b, q34, q35`) via modular `packs-net.js` + `render-net.js` |
| `physics-ebooks-v237` | (SPEM02 Q46, Q56, Q57) | `pre-spem02-q46-57-v237` | Added `q46` (movable earth), `q56` (`V = ε − Ir` graph + cell), and `q57` (Fig a/b non-ideal meters) animated widgets + battery label gap polish |

**Live verification of `v206` — 2026-12-07 (HKT), measured on the published site**

| Check | Result |
| --- | --- |
| Live `sw.js` | 2,749 B, md5 `DB23B5A4A3D17722BD87BC8BC523C359`, `CACHE = PREFIX + "v206"` |
| `check_live.mjs jpfm08 --expect-cache physics-ebooks-v206` | **OK** — status `live`, reader/layout/solutions all `200` |
| `check_embed.mjs jpfm08` | **PASS** — 3 embeds (`q3`, `q4`, `q11`), iframe scroll `1148x729 / 1148x729` (zero overflow) at iPad 1180×820 |
| Live explainer asset | `explainers/jpfm08-q4-moment/jpfm08-q4-moment.html` → `200` |
| Tag `pre-jpfm08-v206` | lightweight, peeled commit `34727d8a4f2ac77fcade1d394aff66f71c8cba34` (matches the widget commit) |
| Local `deploy-phy11` | fast-forwarded `f635e58` → `6c34d4b`, worktree clean |



