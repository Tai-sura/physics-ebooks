# AGENTS.md — AI Agent Handoff Guide (`physics-ebooks`)

**Subject: Physics only.** Live site: <https://tai-sura.github.io/physics-ebooks/>  
Base of truth: **`origin/main`** of `Tai-sura/physics-ebooks` (deploy from a clean worktree on `origin/main`).

## 1. Fast Reading Order (Read Before Editing)

1. [`REPO.md`](REPO.md) — Live book catalogue, reader/engine feature map, `/explainers/` inventory, recent `sw.js` cache log, and frozen maths rules.
2. [`docs/00-onepager.md`](docs/00-onepager.md) — Role boundaries (`Chief`, `ebook`, `visual`) and 7-step book workflow.
3. [`docs/02-book-format.md`](docs/02-book-format.md) — `book.json` schema (`embeds`, `media`, `guides`, `endPages`, `extract.overrides`), coordinate units (PDF pt, A4 = 595.32 × 841.92), and page-cut rules.
4. [`docs/04-qa-and-release.md`](docs/04-qa-and-release.md) — Local preview, automated QA scripts, and figure-from-pixels rules.
5. `docs/chapters/<id>.md` — Chapter-specific layout fixes, verifier notes, and interactive status (e.g. [`docs/chapters/jpfm08.md`](docs/chapters/jpfm08.md)).

## 2. Five Hard Guardrails

1. **Physics-only catalogue & 15 frozen folders**: Only `phy*`, `spem*`, `jpfm*`, `jpwm*` belong in `books/catalog.json`. The 15 legacy maths folders in `books/` (`jm*`, `m211-4`) must never be edited, added to catalog, or deleted.
2. **Never rename `id` or `storage`**: iPad Apple Pencil ink is keyed by `book.json` `storage` (defaults to `id`).
3. **Canon doc ownership**: Files under `docs/` carrying `<!-- canon: ebook-starter-v2/docs/... -->` (`00-*`..`08-*`, `tech-debt.md`, `CANON.md`, `tools.md`) are canon-synced; do not make ad-hoc edits to them in this repo. Repo-specific handoff updates belong in `AGENTS.md`, `REPO.md`, and `docs/chapters/<id>.md`.
4. **Cache (`sw.js`) & tagging**:
   - Prefix must remain `const PREFIX = "physics-ebooks-";` (`ADR-0003`).
   - Cache numbers share one global counter with `primarymaths-ebooks` (`ADR-0002`); latest physics cache is **`v206`** (`34727d8`).
   - Bump `sw.js` **only** when changing files fetched by the reader (`engine/`, `books/`, `explainers/`, `reader.html`, `index.html`). **Do NOT bump `sw.js` on docs-only or tools-only commits.**
   - Tag releases per `REPO.md` §1 (`pre-<book>-v<N>`, `pre-sw-v<N>`, `pre-docs-<change>-v1`).
5. **Read figures from pixels, not PDF text**: Never assume force directions, symbols, or geometry from extracted PDF text (`docs/04-qa-and-release.md` §7). Always inspect rendered page crops (`books/<id>/pages/pNN.jpg`).

## 3. Choosing Between the Two Interactive Authoring Paths

| Path | Best For | Files & Wiring | QA Gate |
| --- | --- | --- | --- |
| **Inline Drawer Graphic** | Lightweight question-specific diagrams/sliders in the slide-out drawer | `books/<id>/widgets.js` exporting `hasGraphic` / `mountGraphic` via `REGISTRY`, using helpers in `engine/widgets/kit.js` | `node tools/qa/check_book.mjs <id>` |
| **Full-Panel Iframe Explainer** | Multi-mode labs, physics simulations, sandboxes, or p5/custom SVG pages | Page under `explainers/<slug>/<slug>.html` + entry in `books/<id>/book.json` `"embeds"` + card in `explainers/index.html` | `node tools/qa/check_embed.mjs <id>` |

### Embed Wiring Rules (`book.json "embeds"` & `explainers/`)

- **Question-button embed** (preferred when replacing/adding a question's amber graphic button): include `"q": "q4"` (omit `"at"`). `engine/viewer/answers.js` (`canGraphic`) and `engine/viewer/app.js` (`openGraphic`) detect `hasEmbed(id)` automatically.
- **Page-margin tab embed**: include `"at": [x, y]` in PDF points on measured blank margin (20 × 22 pt blue tab). Must pass `check_embed_tabs.py` (no printed ink under tab).
- **Zero-scroll iframe contract**: `tools/qa/check_embed.mjs` tests at iPad `1180×820` and **fails** if `scrollH > clientH + 1` or `scrollW > clientW + 1` inside the iframe. Use responsive flex/grid shell (`height: 100vh; overflow: hidden;` when `window.self !== window.top` or `?embed=1`, scrolling internally within columns if needed).
- **Visual tokens**: Match `engine/styles.css` (`--navy: #12326e`, `--ink: #163a86`, `--paper: #e9e4da`, `--surface: #fffdf9`, `--canvas: #fbf8f2`, `--line: #d9d1c3`, `--red: #e00000`).

## 4. Standard Local Preview & QA Commands

```powershell
# Local preview (ES modules + JSON require HTTP)
python -m http.server 8090   # -> http://127.0.0.1:8090/reader.html?book=jpfm08

# QA checks (run from repo root or tools/qa)
node tools/qa/check_subject.mjs
node tools/qa/check_book.mjs jpfm08 --verbose
node tools/qa/measure_ctl.mjs jpfm08
node tools/qa/check_embed.mjs jpfm08
node tools/qa/check_live.mjs jpfm08
```
