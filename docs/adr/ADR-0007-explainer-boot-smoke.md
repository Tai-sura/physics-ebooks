# ADR-0007 — Explainer boot 不可 throw；出貨前 click-smoke

狀態：已採納 · 2026-12-09 · 相關：Q4 PR #5（v212→v213 死掣／缺 `</script>`）、本 PR（Q3 `el.btnSbUniformel.btnSbUniform` 拼錯，live v224）

## 背景

JPFM08 力矩 explainer 係單檔 HTML + 大型 inline `<script>`。wiring 係線性 `addEventListener`：中途一 throw，後面全部掣／滑桿看起來「完全沒反應」。

已發生兩次：

| 版 | 題 | 失敗模式 | 症狀 |
|---|---|---|---|
| v212 → v213（PR #5） | Q4 | (A) 缺 `</script>`／boot 中斷 | 全部控制死 |
| v224（本 fix） | Q3（fork Q4） | (C) 識別字串接 `el.fooel.foo` | Uniform 之後的 Sandbox 掣全死 |
| v224（本 fix） | Q3（fork Q4） | (E) `renderQuestionCard` 裸用 `phys` | 每次 `renderAll` throw；Uniform／Reset 半殘 |

## 決定

1. Explainer boot（IIFE 至 wire 完）**必須跑完且 console 0 error**；任何 throw 視為出貨阻擋。
2. 出貨／開 PR 前跑 click-smoke（見 `notes/explainer-click-smoke.md`）：Lang、d sinθ、至少一個 Sandbox mode、一個滑桿、Reset 都要改 UI。
3. Fork Q4→Qn 後必跑 `node tools/qa/check_explainer_boot.mjs <html>`（source regex + DOM stub／可選 Chrome）。
4. 已知失敗模式必須寫入 checklist，唔好只靠人眼。

## 被否決的選擇

| 方案 | 為什麼不做 |
|---|---|
| 只靠人工「撳吓掣」就上線 | 兩次都漏咗；fork 大檔時難掃完 |
| try/catch 吞掉 wire 錯誤繼續跑 | 會遮住真正 bug，學生見到半殘 UI |
| 把 wire 拆成每掣獨立 try | 可選強化，但唔取代 source／smoke 閘 |

## 後果

- 好處：同類「全掣沒反應」可在 PR 前自動抓；fork 有明確閘。
- 代價：多一步本機／CI 指令；Chrome smoke 需 `google-chrome`／puppeteer-core。

## 何時重看

- Explainer 改為模組化 bundler（不再單檔 IIFE）。
- 加入 headless CI job 對全部 `explainers/**/*.html` 跑 boot check。
