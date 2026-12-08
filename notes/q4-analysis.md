# JPFM08 Q4 Widget 詳細分析（2026-12-08 HKT）

來源：`explainers/jpfm08-q4-moment/jpfm08-q4-moment.html`、`books/jpfm08/solutions.js`、印刷 `pages/p03.jpg`、book.json embeds。截圖僅作 UI 參考。

## 印刷處境（ANS 真相）

- 題文：木板重量 100 N 已平衡，求男孩重量 W。
- 圖：男孩在支點左側；支點；木板重 100 N 在支點右側；右端另有 200 N。
- 力臂鏈：W→pivot = 0.5 m；pivot→100 N = 0.5 m；100 N→200 N = 1 m ⇒ pivot→200 N = **1.5 m**（常見陷阱是把 1 m 當力臂）。
- 解答：`W(0.5) = 100(0.5)+200(1.5)` ⇒ `W = 700 N` ⇒ 選 **C**。
- 程式內建 `Q4_SCENARIO`：`L=2.0, d1=0.5, d2=0.5, d3=1.0, Wp=100, F2=200, W_ans=700`。

## 接線

- `book.json` → `embeds[]`：`q: "q4"`, page 3, title「力矩平衡：木板與男孩（q4）」, `src: explainers/jpfm08-q4-moment/jpfm08-q4-moment.html`
- Reader：`engine/viewer/embed.js` / `app.js` 用 `openEmbedInPane`（v208 雙屏會開喺對應 pane）
- **唔喺** `widgets.js` REGISTRY（Q4 係全頁 embed HTML，唔係 kit.js SVG graphic）

## 四個模式

| Mode | EN / 繁中 | 用途 |
|------|-----------|------|
| Explore | 自由探索 | 拖 W、睇傾斜／力矩表／方程；可開 R、可「輕木板」；MCQ A–D 診斷 |
| Step-by-Step | 分步解題 | 4 步鷹架：轉向 → 力臂（含 1 m vs 1.5 m 陷阱）→ 方程 → 解 W／選 C |
| Variation | 變式挑戰 | `generateVariation()` 隨機合法整數 W 情景（刻意排除純 Q4 數）；輸入 W 驗證 |
| Sandbox | 自訂實驗 | Uniform Plank / Free Distances；滑桿改 L、pivot、dW、dF2、W/F1/F2；Auto-Balance；Hide W 出題；Show R |

另有 **EN + 繁中** 切換（預設雙語顯示 zh 區塊）。

## Sandbox 重點

- 預設（進入 sandbox 後可改；reset 會還原接近印刷）：Uniform 下 F1 鎖在 L/2。
- Tai 截圖所見係已調參狀態（例如 pivot 0.6 m、F1=260 N 等），唔係印刷預設。
- 物理：ACW = W·dW（+ 若 F1 在左側）；CW = F1·dF1(>0) + F2·dF2；淨力矩決定傾斜；平衡條件顯示所需 W。
- Inspect Force chips、力矩條與方程聯動、距離陷阱 overlay。

## 「相似 widget」應保留 vs 按題改

**保留：** 模式頁籤、雙語、力矩正負／ACW–CW 慣例、方程聯動、狀態 chip、inspect、sandbox 滑桿家族、embed 接線方式。  
**按題改：** 物體（樑／米尺／自拍棍／杆）、已知／未知、單位（N vs kN）、教學目標（淨力矩 vs 求 W／F2）、陷阱文案、guided 步驟與 MCQ。


## Boot 死掣教訓（跨 Q3／Q4）

- Q4 PR #5／v213：boot 中斷 → 全部控制死。
- Q3 v224：`el.btnSbUniformel.btnSbUniform` 串接 typo → Uniform 起之後 listener 全冇。
- 閘：`notes/explainer-click-smoke.md`、ADR-0007、`tools/qa/check_explainer_boot.mjs`。
