# Explainer click-smoke（防「掣完全沒反應」）

適用：`explainers/**/*.html` 大型 inline script（尤其 JPFM08 Q3／Q4／Q5／往後 fork）以及 `jpfm08-moment-lab` 入口（Q6–Q9）。

## 失敗模式（已見／可預見）

| ID | 模式 | 典型根因 | 症狀 |
|---|---|---|---|
| A | 缺 `</script>` | 合併／截斷 HTML | 整頁 script 唔跑或被當文字 |
| B | `getElementById` → null 再 `.addEventListener` | id 改咗／Sandbox-slim 刪咗 DOM 但冇 stub | boot throw；之後掣全死 |
| C | 識別字串接 typo `el.fooel.foo` | 合併／fork 時游標重複貼 | `ReferenceError` 中斷 wire（Q3 v224：`el.btnSbUniformel.btnSbUniform`） |
| D | wire block 中途 throw | 任何未接住例外 | 「後面」的掣全死；前面可能仲得 |
| E | helper 用未傳入嘅 `phys` | fork 改 prompt 時抄咗 `phys.activeF2` 入無參函數 | 每次 `renderAll` throw；Uniform／Reset 後 UI 半殘（Q3 v224：`renderQuestionCard`） |

Q4 先例：PR #5／v213（模式 A／boot 中斷）。Q3 本 fix：模式 C + E（`btnSbUniform` typo 同 `renderQuestionCard` 裸用 `phys`）。

## Pre-ship smoke（人手 30 秒）

載入 explainer（本機或 live），開 console：

1. 撳 **Lang**（EN／繁）——文案切換。
2. 撳 **Show / Hide d sinθ**——臂／直角層出現或消失（`aria-pressed`／`.on`）。
3. Sandbox：撳 **Uniform**／**Free** 其中一個——mode chip／滑桿狀態變。
4. 郁一個 **slider**——圖或力矩表更新。
5. 撳 **Reset**——回到印刷預設。

**通過條件：** 以上全部有可見 UI 變化；console **0 error**（尤其唔好有 `btnSb*`／`addEventListener`／`null`）。

## 自動化

```bash
# source regex + DOM-stub boot（無 Chrome 亦可）
node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q3-moment/jpfm08-q3-moment.html

# 有 google-chrome 時加真 click
node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q3-moment/jpfm08-q3-moment.html --chrome
```

Fork Q4→Qn：**改完先跑呢條，再開 PR**。唔好等「請上線」先發現死掣。

## 相關

- ADR-0007
- `notes/q3-q4-parity.md`
- Q4 PR #5；Q3 typo fix PR（本分支）

### Lab entries (Q6–Q9)

```bash
node tools/qa/check_explainer_boot.mjs explainers/jpfm08-q6-moment/jpfm08-q6-moment.html
```
Checker loads packs.js+lab.js, asserts `#btnDsin` + mode-tab listeners.
