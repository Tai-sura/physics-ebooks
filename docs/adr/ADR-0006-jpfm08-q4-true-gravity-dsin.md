# ADR-0006 — JPFM08 Q4 力矩臂：真重力 + d sinθ，唔再做 cos／法線試行

狀態：已採納 · 2026-12-09 · 相關：PR #14（v222 d cosθ 試行，ce20725）、PR #15（v223 d sinθ 真重力，merge 29cff27 / release d0ca79f）、`stem-moment-arm-verify` R1–R9

## 背景

2026-12-08 上線 v222「d cosθ trial」：力箭嘴同 LoA 沿木板法線，隨木板轉。Tai 目視審核列出 6 個顯示問題：直角符號軸對齊但模型係法線、三個直角大小位置唔一致、三條臂疊喺木板邊、三處都寫 `d cosθ₂`、逐箭嘴 `θ = 0°` 同斜木板打架、根因係重力箭嘴唔垂直。
原始碼核實：v222 的 `forceBoy`／`forcePlank`／`forceRight`／`dsinLayer` 在 `#plankGroup` 內。

v223（PR #15）改為真重力 + d sinθ；Tai 於 2026-12-09 確認顯示正確，並要求更新記錄以防重犯。

## 決定

1. JPFM08 Q4 預設模型 = **真重力**：W／F₁／F₂ 箭嘴、LoA 世界鉛直；力矩臂 = 由支點水平 ⊥ 落 LoA。
2. 角度定義 θ := ∠(F, 木板) = 90° − |α|；標籤形式 **d sinθ**；按鈕 `Show / Hide d sinθ`。
3. 重力類箭嘴、LoA、d sinθ 層放在 `#plankGroup` 外，世界座標重畫。
4. 彩色 `d sinθ_W`／`d sinθ₁`／`d sinθ₂` = 圖上臂長；灰色 `d` = 沿板 ANS；`computePhysics`／ANS 不變。
5. 直角：世界 H+V，8.5 px，內角在垂足；臂分開（W −6、F₁ +6、F₂ +11 px）並加兩端 tick；θ 只有一個共用 legend。
6. 出貨前用 `stem-moment-arm-verify` 的 R1–R9 gates 驗。

## 被否決的選擇

| 方案 | 為什麼不做 |
|---|---|
| 木板法線示意 + d cosθ（v222） | 重力箭嘴隨木板轉，教錯方向；Tai 審核列 6 項顯示問題 |
| 同一頁放模型切換（真重力 ↔ 法線） | 學生會混淆兩個 θ 定義；未有 Tai 批准 |
| level ↔ tilt 滑桿專教「d cosθ 縮短」（改 6） | 可選項，未做；需要時再議 |
| 傾斜時隱藏三角形 | 違反「像 Q1/Q2 傾斜仍可見」的產品要求 |

## 後果

- 好處：圖上方向與真重力一致；ANS 不變；有可量度 gate 防重犯。
- 代價：傾斜時彩色臂長 ≠ 沿板 ANS d，要靠灰色副標籤和 legend 解釋。

## 何時重看

- Tai 要求加入法線模型或 level↔tilt 對比滑桿。
- 其他題目（Q1–Q3）改力矩臂畫法時。
