/* Question packs for SPEM02 Electric Circuits Sandbox Lab.
   Topologies & defaults match the printed figures in books/spem02/pages/. */
window.CIRCUIT_LAB_PACKS = {
  q29: {
    id: "q29",
    page: 11,
    titleEn: "Short-Circuiting a Light Bulb",
    titleZh: "可變電阻短路燈泡",
    promptEn: "What will happen if the variable resistor is set to zero in the circuit below?",
    promptZh: "若把圖中的可變電阻調至零，燈泡會發生什麼變化？",
    answerLetter: "B",
    defaults: { E: 6, Rs: 6, Rb: 6, Rv: 6, showFlow: true },
    conceptEn: "When R_var = 0 Ω, it creates a zero-resistance bypass path in parallel with the bulb. All current flows through the variable resistor, so I_bulb = 0 A (bulb does not light up, not burn out).",
    conceptZh: "當可變電阻調至 0 Ω 時，它與燈泡並聯形成零電阻通路（短路），電流全部經可變電阻通過，燈泡電流變為 0 A 而熄滅（不會燒毀）。",
    sliders: [
      { key: "Rv", labelEn: "Variable resistor R_var", labelZh: "可變電阻", unit: "Ω", min: 0, max: 24, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "Rb", labelEn: "Bulb resistance R_bulb", labelZh: "燈泡電阻", unit: "Ω", min: 2, max: 12, step: 1, cls: "", valCls: "" },
      { key: "Rs", labelEn: "Series resistor R_s", labelZh: "串聯電阻", unit: "Ω", min: 2, max: 12, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "zero", labelEn: "Set R_var = 0 Ω (Short)", labelZh: "調至 0 Ω（短路）", apply: { Rv: 0 }, warn: true },
      { id: "equal", labelEn: "R_var = 6 Ω", labelZh: "6 Ω 均分", apply: { Rv: 6 } },
      { id: "high", labelEn: "R_var = 18 Ω", labelZh: "18 Ω", apply: { Rv: 18 } }
    ]
  },

  q30: {
    id: "q30",
    page: 11,
    titleEn: "Voltmeter Reading with Shorting Switch",
    titleZh: "開關短路與電壓表讀數",
    promptEn: "The resistors are identical and the 6 V battery has negligible internal resistance. Find the voltmeter readings when S is open and closed.",
    promptZh: "兩個電阻相同且 6 V 電池內阻可忽略。比較開關 S 斷開與閉合時電壓表 V 的讀數。",
    answerLetter: "B",
    defaults: { E: 6, R: 4, closed: false, showFlow: true },
    conceptEn: "With S open, both identical resistors share the 6 V equally (V = 3.0 V each). Closing S short-circuits the right resistor (0 V across it), so the entire 6.0 V drops across the left resistor.",
    conceptZh: "S 斷開時兩個相同電阻平分 6 V 電壓（各 3.0 V）；S 閉合後右側電阻被短路（電壓為 0 V），6.0 V 全部加在左側電阻上。",
    hasSwitch: true,
    sliders: [
      { key: "E", labelEn: "Battery e.m.f. ε", labelZh: "電池電動勢", unit: "V", min: 2, max: 12, step: 1, cls: "", valCls: "" },
      { key: "R", labelEn: "Each resistor R", labelZh: "每個電阻值", unit: "Ω", min: 2, max: 12, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "open", labelEn: "S Open (斷開)", apply: { closed: false } },
      { id: "closed", labelEn: "S Closed (閉合短路)", apply: { closed: true }, warn: true }
    ]
  },

  q44: {
    id: "q44",
    page: 15,
    titleEn: "Uniform Resistance Wire PQ Slider",
    titleZh: "均勻電阻線 PQ 滑動接觸",
    promptEn: "PQ is a uniform resistance wire. When the sliding contact slowly moves from P to Q, observe how the ammeter reading changes.",
    promptZh: "PQ 為均勻電阻線。將滑動觸點由 P 慢慢移至 Q，觀察安培計讀數如何變化。",
    answerLetter: "C",
    defaults: { x: 0.15, E: 6, R: 3, Rpq: 12, showFlow: true },
    conceptEn: "Because P and Q are shorted together, the slider splits PQ into two parallel sections x·R_PQ and (1−x)·R_PQ. Their parallel resistance x(1−x)R_PQ peaks at the midpoint (x = 0.5), so current I decreases at first and then increases!",
    conceptZh: "因 P 與 Q 兩端相連，觸點把 PQ 分成並聯的兩段 x·R_PQ 與 (1−x)·R_PQ。並聯總電阻在中點（x = 0.5）達最大，故電流 I 先減小後增大！",
    sliders: [
      { key: "x", labelEn: "Contact position (0 = P → 1 = Q)", labelZh: "觸點位置", unit: "", min: 0, max: 1, step: 0.05, cls: "amber-range", valCls: "amber" },
      { key: "Rpq", labelEn: "Wire PQ resistance", labelZh: "電阻線 PQ 總電阻", unit: "Ω", min: 4, max: 20, step: 2, cls: "", valCls: "" },
      { key: "R", labelEn: "Series resistor R", labelZh: "串聯電阻 R", unit: "Ω", min: 1, max: 10, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "atP", labelEn: "At P (x = 0)", labelZh: "於 P 點", apply: { x: 0 } },
      { id: "atMid", labelEn: "Midpoint (x = 0.5)", labelZh: "中點（電流最小）", apply: { x: 0.5 }, warn: true },
      { id: "atQ", labelEn: "At Q (x = 1)", labelZh: "於 Q 點", apply: { x: 1 } }
    ]
  },

  q45: {
    id: "q45",
    page: 15,
    titleEn: "Three Ammeters & Variable Resistor R₁",
    titleZh: "三個安培計與可變電阻變化",
    promptEn: "What happens to the readings of A₁, A₂ and A₃ if the resistance of R₁ is increased?",
    promptZh: "若增加可變電阻 R₁ 的阻值，安培計 A₁、A₂ 和 A₃ 的讀數分別有何變化？",
    answerLetter: "A",
    defaults: { E: 12, R1: 6, R2: 6, R3: 4, baseR1: 6, showFlow: true },
    conceptEn: "Increasing R₁ increases the parallel resistance R₁₂ and total resistance, so main current A₃ drops. Lower voltage drop across R₃ means higher voltage across the parallel pair, so A₂ rises! Since A₁ = A₃ − A₂, A₁ drops.",
    conceptZh: "R₁ 增加 → 並聯電阻 R₁₂ 與總電阻上升 → 總電流 A₃ 減少。R₃ 分壓減少令並聯部分電壓上升，故 A₂ 增加；而 A₁ = A₃ − A₂，因此 A₁ 減少。",
    sliders: [
      { key: "R1", labelEn: "Variable resistor R₁", labelZh: "可變電阻 R₁", unit: "Ω", min: 2, max: 24, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "R2", labelEn: "Branch resistor R₂", labelZh: "支路電阻 R₂", unit: "Ω", min: 2, max: 12, step: 1, cls: "teal-range", valCls: "teal" },
      { key: "R3", labelEn: "Main resistor R₃", labelZh: "主路電阻 R₃", unit: "Ω", min: 2, max: 10, step: 1, cls: "", valCls: "" }
    ],
    presets: [
      { id: "base", labelEn: "Baseline R₁ = 6 Ω", labelZh: "基準 6 Ω", apply: { R1: 6 } },
      { id: "inc", labelEn: "Increase R₁ → 18 Ω", labelZh: "調大至 18 Ω", apply: { R1: 18 }, warn: true },
      { id: "dec", labelEn: "Decrease R₁ → 2 Ω", labelZh: "調小至 2 Ω", apply: { R1: 2 } }
    ]
  },

  q47: {
    id: "q47",
    page: 16,
    titleEn: "Electric Potential at P (Earthed Circuit)",
    titleZh: "接地電路的電勢計算（P 點）",
    promptEn: "A 6 V battery of negligible internal resistance is connected to three resistors. Find the potential at P before and after switch S is closed.",
    promptZh: "6 V 電池內阻可忽略。求開關 S 斷開與閉合時 P 點的電勢。",
    answerLetter: "D",
    defaults: { E: 6, R1: 2, R2: 4, R3: 4, closed: false, showPotentials: true, showFlow: true },
    conceptEn: "Earth fixes the junction after the 2 Ω resistor at 0 V. Since P is on the + side of the 2 Ω resistor, V_P = +I·(2 Ω). Closing S adds a parallel 4 Ω path, lowering total resistance, raising I from 1.0 A to 1.5 A, so V_P rises from +2 V to +3 V!",
    conceptZh: "接地處固定為 0 V。P 在 2 Ω 電阻正極一側，故 V_P = +I×2 Ω。閉合 S 並聯多一條 4 Ω 支路使總電阻下降、電流由 1.0 A 增至 1.5 A，因此 V_P 由 +2 V 升至 +3 V！",
    hasSwitch: true,
    sliders: [
      { key: "E", labelEn: "Battery e.m.f. ε", labelZh: "電池電動勢", unit: "V", min: 3, max: 12, step: 1, cls: "", valCls: "" },
      { key: "R1", labelEn: "Left resistor (2 Ω)", labelZh: "左側電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "open", labelEn: "S Open (+2.0 V)", apply: { closed: false } },
      { id: "closed", labelEn: "S Closed (+3.0 V)", apply: { closed: true }, warn: true }
    ]
  },

  q48: {
    id: "q48",
    page: 16,
    titleEn: "Potentials P, Q & Branch Current I₂",
    titleZh: "開關閉合後的電勢 P、Q 與 R₂ 電流",
    promptEn: "The battery has constant e.m.f. and negligible internal resistance. Which statement is incorrect when switch S is closed?",
    promptZh: "電池電動勢不變且內阻可忽略。當開關 S 閉合時，哪一項陳述不正確？",
    answerLetter: "D",
    defaults: { E: 12, R1: 2, R2: 4, R3: 4, closed: false, showPotentials: true, showFlow: true },
    conceptEn: "Closing S raises both V_P and V_Q (while V_PQ = V_P − V_Q stays equal to ε). Because V_P rises (Earth stays 0 V), V_Q rises toward 0 V (less negative), so the p.d. across R₂ shrinks and I_R2 DECREASES (D claims it increases — false!).",
    conceptZh: "閉合 S 後總電流上升，V_P 升而 V_Q 亦升（負值變小），P、Q 電勢差維持等於 ε。由於右側並聯部分電壓下降，流經 R₂ 的電流減少（選項 D 稱其增加，故為錯誤陳述）。",
    hasSwitch: true,
    sliders: [
      { key: "E", labelEn: "Battery e.m.f. ε", labelZh: "電池電動勢", unit: "V", min: 6, max: 18, step: 2, cls: "", valCls: "" },
      { key: "R1", labelEn: "Resistor R₁", labelZh: "電阻 R₁", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "R2", labelEn: "Resistor R₂", labelZh: "電阻 R₂", unit: "Ω", min: 2, max: 8, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "open", labelEn: "Before S Closed", labelZh: "閉合前", apply: { closed: false } },
      { id: "closed", labelEn: "After S Closed", labelZh: "閉合後", apply: { closed: true }, warn: true }
    ]
  },

  q49: {
    id: "q49",
    page: 17,
    titleEn: "Measuring Resistance: Voltmeter Across R",
    titleZh: "伏安法測電阻誤差（內接 / 外接對比）",
    promptEn: "A student measures R using R_meas = V / I with the voltmeter connected directly across R. Check how finite voltmeter resistance affects the readings.",
    promptZh: "學生以 V/I 測量電阻 R（電壓表直接並聯在 R 兩端）。觀察電壓表分流如何影響讀數與誤差。",
    answerLetter: "D",
    defaults: { E: 6, R: 100, Rv: 1000, Ra: 1, longConn: false, showFlow: true },
    conceptEn: "Voltmeter reads the true voltage across R (2), but the ammeter records I_R + I_V (too large!). Thus R_meas = V / I_A is smaller than true R (3). Works best when R ≪ R_V.",
    conceptZh: "電壓表讀數等於 R 兩端真實電壓 (2)，但安培計量度了 I_R + I_V（電流過大），因此測得電阻 V/I 偏小 (3)。適合測量小電阻（R ≪ R_V）。",
    hasConnToggle: true,
    sliders: [
      { key: "R", labelEn: "True resistance R", labelZh: "真實電阻 R", unit: "Ω", min: 10, max: 1000, step: 10, cls: "amber-range", valCls: "amber" },
      { key: "Rv", labelEn: "Voltmeter R_V", labelZh: "電壓表內阻 R_V", unit: "Ω", min: 200, max: 5000, step: 100, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "lowR", labelEn: "Small R = 20 Ω", labelZh: "小電阻 20 Ω", apply: { R: 20 } },
      { id: "medR", labelEn: "R = 100 Ω", labelZh: "100 Ω", apply: { R: 100 } },
      { id: "highR", labelEn: "Large R = 800 Ω", labelZh: "大電阻 800 Ω", apply: { R: 800 }, warn: true }
    ]
  },

  q50: {
    id: "q50",
    page: 17,
    titleEn: "Three-Rail Ammeter-Voltmeter Circuit",
    titleZh: "電壓表並聯分流誤差（適用小電阻）",
    promptEn: "Identify why this circuit yields R_meas < R and why it is suited for measuring small resistance rather than high resistance.",
    promptZh: "分析此接線為何使安培計讀數偏大、測得電阻偏小，並比較測量「小電阻」與「大電阻」的誤差百分比。",
    answerLetter: "C",
    defaults: { E: 6, R: 50, Rv: 1000, Ra: 1, longConn: false, showFlow: true },
    conceptEn: "Tracing the junctions shows V is directly across R while A sits in the main upper-right branch carrying I_R + I_V > I_R (1). Hence V / I_A < R (2). When R is small, I_V ≪ I_R so % error is tiny; when R is large, error blows up — so (3) is false!",
    conceptZh: "追蹤接點可見 V 直接並聯在 R 兩端，而安培計 A 位於主路量度 I_R + I_V > I_R (1)，故 V/I_A 偏小 (2)。當 R 小時分流極少、誤差低；R 大時誤差顯著，因此不適合高電阻（(3) 錯）。",
    hasConnToggle: true,
    sliders: [
      { key: "R", labelEn: "True resistance R", labelZh: "真實電阻 R", unit: "Ω", min: 10, max: 1000, step: 10, cls: "amber-range", valCls: "amber" },
      { key: "Rv", labelEn: "Voltmeter R_V", labelZh: "電壓表內阻 R_V", unit: "Ω", min: 200, max: 5000, step: 100, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "lowR", labelEn: "Low R = 20 Ω (Accurate)", labelZh: "小電阻 20 Ω（誤差小）", apply: { R: 20 } },
      { id: "highR", labelEn: "High R = 1000 Ω (Large Error)", labelZh: "大電阻 1000 Ω（誤差大）", apply: { R: 1000 }, warn: true }
    ]
  },

  q52: {
    id: "q52",
    page: 18,
    titleEn: "Parallel Branches with Internal Resistance",
    titleZh: "含內阻電池與並聯支路電流",
    promptEn: "The cell has e.m.f. 12 V and internal resistance 2 Ω. Find the current in the 6 Ω resistor.",
    promptZh: "電池電動勢 12 V、內阻 2 Ω，與 3 Ω 及 6 Ω 電阻並聯。求流經 6 Ω 電阻的電流。",
    answerLetter: "B",
    defaults: { E: 12, r: 2, Rtop: 3, Rbot: 6, showFlow: true },
    conceptEn: "External resistance R_ext = (3 × 6)/(3 + 6) = 2 Ω. Total current I = 12/(2 + 2) = 3.0 A, so lost volts = 3.0 × 2 = 6.0 V and terminal voltage V = 6.0 V. Thus I_6Ω = 6.0 / 6 = 1.0 A!",
    conceptZh: "外電路並聯電阻為 3∥6 = 2 Ω。總電流 I = 12/(2+2) = 3.0 A，內阻壓降 Ir = 6.0 V，故端電壓 V = 6.0 V，流經 6 Ω 電流為 6.0/6 = 1.0 A。",
    sliders: [
      { key: "r", labelEn: "Internal resistance r", labelZh: "電池內阻 r", unit: "Ω", min: 0, max: 6, step: 0.5, cls: "amber-range", valCls: "amber" },
      { key: "E", labelEn: "Battery e.m.f. ε", labelZh: "電池電動勢", unit: "V", min: 6, max: 18, step: 1, cls: "", valCls: "" },
      { key: "Rbot", labelEn: "Bottom resistor", labelZh: "下方支路電阻", unit: "Ω", min: 2, max: 12, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "q52def", labelEn: "Q52 Printed (r = 2 Ω)", labelZh: "原題參數", apply: { E: 12, r: 2, Rtop: 3, Rbot: 6 } },
      { id: "ideal", labelEn: "Ideal Cell (r = 0 Ω)", labelZh: "理想電池 r=0", apply: { r: 0 } }
    ]
  },

  q55: {
    id: "q55",
    page: 19,
    titleEn: "Bypass Switch & Internal Resistance Bound",
    titleZh: "旁路開關與未知內阻電流範圍",
    promptEn: "When S is closed, the ammeter reads 3.0 A. When S is open, explore why only 2.4 A gives a valid positive internal resistance r.",
    promptZh: "S 閉合時安培計讀數為 3.0 A。打開 S 後，調整內阻 r 觀察為何只有 2.4 A（> 2.0 A 且 < 3.0 A）能給出正數內阻。",
    answerLetter: "C",
    defaults: { r: 6, R3: 3, R6: 6, closed: false, lockI3: true, showFlow: true },
    conceptEn: "With S closed, the 3 Ω resistor is bypassed so ε = 3.0(6 + r). With S open, I_open = 3.0(6 + r)/(9 + r), which is strictly bounded between 2.0 A (when r = 0) and 3.0 A (as r → ∞). Only 2.4 A lies in (2.0, 3.0) and yields r = 6 Ω!",
    conceptZh: "S 閉合時 3 Ω 被短路，故 ε = 3.0(6+r)。S 斷開時 I_open = 3.0(6+r)/(9+r)，必然介乎 2.0 A（r=0）與 3.0 A（r→∞）之間！只有 2.4 A 在此區間並對應 r = 6 Ω。",
    hasSwitch: true,
    hasLockI3: true,
    sliders: [
      { key: "r", labelEn: "Internal resistance r", labelZh: "電池內阻 r", unit: "Ω", min: 0, max: 24, step: 0.5, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "r0", labelEn: "r = 0 Ω (I = 2.0 A)", apply: { r: 0, closed: false } },
      { id: "r6", labelEn: "r = 6 Ω (I = 2.4 A)", apply: { r: 6, closed: false }, warn: true },
      { id: "closed", labelEn: "S Closed (3.0 A)", apply: { closed: true } }
    ]
  }
};
