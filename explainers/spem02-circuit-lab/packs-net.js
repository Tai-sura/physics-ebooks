/* Question packs for SPEM02 Resistor Network & Bridge problems (Q13–Q35).
   Loaded alongside packs.js; topologies match books/spem02/pages/p06..p12. */
window.CIRCUIT_LAB_PACKS = window.CIRCUIT_LAB_PACKS || {};

Object.assign(window.CIRCUIT_LAB_PACKS, {
  q13: {
    id: "q13",
    page: 6,
    titleEn: "Equivalent Resistance Networks (a)–(h)",
    titleZh: "八種基本串並聯等效電阻網絡 (a)–(h)",
    promptEn: "Find the equivalent resistance across A and B in each of the eight cases (a)–(h).",
    promptZh: "求下列 (a) 至 (h) 各電阻網絡於接線端 A、B 之間的等效電阻（可切換子圖並觀察電流分流）。",
    answerLetter: "LQ",
    isLQ: true,
    defaults: { sub: "a", R: 1, V: 12, showFlow: true },
    conceptEn: "Series adds directly (R_AB = R₁ + R₂); parallel combines reciprocals (1/R_AB = 1/R₁ + 1/R₂). In (g), simplify 2∥2 = 1 Ω then add 5 Ω (6 Ω). In (h), each 2∥2 loop is 1 Ω, so two in series = 2 Ω.",
    conceptZh: "串聯電阻直接相加；並聯電阻以倒數相加。例如 (g) 先簡化 2∥2 = 1 Ω 再串聯 5 Ω 得 6 Ω；(h) 兩個 2∥2 迴路各為 1 Ω，串聯得 2 Ω。",
    sliders: [
      { key: "V", labelEn: "Test voltage V_AB", labelZh: "測試電壓 V_AB", unit: "V", min: 4, max: 24, step: 2, cls: "", valCls: "" },
      { key: "R", labelEn: "Symbolic base R (c, d, f)", labelZh: "符號基準電阻 R", unit: "Ω", min: 1, max: 5, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "a", activeKey: "sub", labelEn: "(a) 2+2", apply: { sub: "a" } },
      { id: "b", activeKey: "sub", labelEn: "(b) 2+4", apply: { sub: "b" } },
      { id: "c", activeKey: "sub", labelEn: "(c) 2R+2R", apply: { sub: "c" } },
      { id: "d", activeKey: "sub", labelEn: "(d) 20R+40R", apply: { sub: "d" } },
      { id: "e", activeKey: "sub", labelEn: "(e) 2∥2", apply: { sub: "e" } },
      { id: "f", activeKey: "sub", labelEn: "(f) 2R∥2R", apply: { sub: "f" } },
      { id: "g", activeKey: "sub", labelEn: "(g) (2∥2)+5", apply: { sub: "g" }, warn: true },
      { id: "h", activeKey: "sub", labelEn: "(h) 2(2∥2)", apply: { sub: "h" }, warn: true }
    ]
  },

  q15: {
    id: "q15",
    page: 7,
    titleEn: "Diamond & Square Wire Networks Across AB",
    titleZh: "菱形與懸垂正方形導線網絡（Q15）",
    promptEn: "Calculate the equivalent resistance across AB in circuit (a) and circuit (b). Each segment is 2 Ω.",
    promptZh: "計算 (a) 菱形網絡與 (b) 正方形網絡在 A、B 兩點之間的等效電阻（每段均為 2 Ω）。",
    answerLetter: "LQ",
    isLQ: true,
    modeConfig: {
      key: "modeB",
      btnOff: 'Fig (a) Diamond <span class="zh">菱形</span>',
      btnOn: 'Fig (b) Square <span class="zh">正方形</span>',
      chkLabel: 'Switch to Fig (b): Hanging square network <span class="zh">切換至圖 (b) 正方形電阻網絡</span>'
    },
    defaults: { modeB: false, R: 2, V: 12, showFlow: true },
    conceptEn: "(a) Between A and B are two parallel paths of 2 + 2 = 4 Ω each: R_AB = 4∥4 = 2.0 Ω (equal current in top and bottom paths). (b) Top edge is 2 Ω in parallel with the 3-edge bottom loop (2+2+2 = 6 Ω): R_AB = 2∥6 = 1.5 Ω (3× more current in the top edge!).",
    conceptZh: "(a) A、B 間上下兩條路徑各為 2 + 2 = 4 Ω，並聯得 4∥4 = 2.0 Ω（上下電流均分）。(b) 上邊 2 Ω 與下方三邊串聯（6 Ω）並聯，故 R_AB = 2∥6 = 1.5 Ω（上邊電流為下路徑 3 倍）。",
    sliders: [
      { key: "R", labelEn: "Each segment R", labelZh: "每段電阻值", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "V", labelEn: "Power supply V", labelZh: "電源電壓 V", unit: "V", min: 6, max: 24, step: 2, cls: "", valCls: "" }
    ],
    presets: [
      { id: "a", activeKey: "modeB", labelEn: "(a) Diamond (2.0 Ω)", labelZh: "菱形 2 Ω", apply: { modeB: false, R: 2 } },
      { id: "b", activeKey: "modeB", labelEn: "(b) Square (1.5 Ω)", labelZh: "正方形 1.5 Ω", apply: { modeB: true, R: 2 }, warn: true }
    ]
  },

  q18: {
    id: "q18",
    page: 8,
    titleEn: "Network A, B, C, D & Parallel Resistor E",
    titleZh: "四電阻網絡 A、B、C、D 與並聯電阻 E（Q18）",
    promptEn: "Four resistors A (1 Ω), B (2 Ω), C (6 Ω) and D (4 Ω) connect to a 9 V battery. Find R_tot, V_C, I_A, and what happens to I_D if E is added in parallel with C.",
    promptZh: "電阻 A (1 Ω)、B (2 Ω)、C (6 Ω) 與 D (4 Ω) 接至 9 V 電池。求總電阻、C 兩端電壓、A 電流，以及把 E 並聯接在 C 上對 D 電流的影響。",
    answerLetter: "LQ",
    isLQ: true,
    modeConfig: {
      key: "modeB",
      btnOff: 'Part (d): Add E ∥ C <span class="zh">加入並聯 E</span>',
      btnOn: 'Part (d): E Connected! <span class="zh">已並聯 E</span>',
      chkLabel: 'Part (d): Connect resistor E in parallel with C <span class="zh">(d) 把電阻 E 並聯接在 C 兩端</span>'
    },
    defaults: { modeB: false, E: 9, Ra: 1, Rb: 2, Rc: 6, Rd: 4, Re: 6, showFlow: true },
    conceptEn: "(a) (A+B) = 3 Ω ∥ C(6 Ω) = 2 Ω, plus D(4 Ω) = 6 Ω. (b) I_D = 9/6 = 1.5 A, so V_C = 1.5 × 2 = 3.0 V. (c) I_A = 3/3 = 1.0 A. (d) Connecting E in parallel with C lowers R_parallel and R_total, so main current I_D INCREASES!",
    conceptZh: "(a) (1+2)∥6 = 2 Ω，串聯 D(4 Ω) 得總電阻 6 Ω。(b) I_D = 9/6 = 1.5 A，故 V_C = 1.5 × 2 = 3.0 V。(c) I_A = 3/(1+2) = 1.0 A。(d) 把 E 並聯至 C 降低並聯與總電阻，令流經 D 的總電流增加！",
    sliders: [
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 6, max: 18, step: 1, cls: "", valCls: "" },
      { key: "Rc", labelEn: "Resistor C", labelZh: "電阻 C", unit: "Ω", min: 2, max: 12, step: 1, cls: "teal-range", valCls: "teal" },
      { key: "Rd", labelEn: "Resistor D (main)", labelZh: "主路電阻 D", unit: "Ω", min: 1, max: 8, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "Re", labelEn: "Optional E (∥ C)", labelZh: "外加電阻 E", unit: "Ω", min: 2, max: 12, step: 1, cls: "", valCls: "" }
    ],
    presets: [
      { id: "orig", activeKey: "modeB", labelEn: "(a–c) Original (R = 6 Ω, I_D = 1.5 A)", labelZh: "原電路", apply: { modeB: false, E: 9, Rc: 6, Rd: 4 } },
      { id: "addE", activeKey: "modeB", labelEn: "(d) Connect E ∥ C (I_D ↑)", labelZh: "並聯 E", apply: { modeB: true }, warn: true }
    ]
  },

  q22: {
    id: "q22",
    page: 9,
    titleEn: "Identical Bulbs & Three Ammeters",
    titleZh: "相同燈泡串並聯與三安培計讀數（Q22）",
    promptEn: "All three bulbs are identical. If ammeter A₁ reads 1 A, find the readings of ammeters A₂ and A₃.",
    promptZh: "圖中三個燈泡完全相同。若安培計 A₁ 讀數為 1 A，求 A₂ 及 A₃ 的讀數。",
    answerLetter: "D",
    defaults: { E: 6, Rb: 3, showFlow: true },
    conceptEn: "Middle branch has 1 bulb (R), bottom branch has 2 identical bulbs in series (2R) across the same voltage! Thus I_A2 = 2 × I_A1 = 2 A, and main ammeter A₃ reads I_A1 + I_A2 = 1 + 2 = 3 A → Option D.",
    conceptZh: "中間支路有 1 個燈泡（電阻 R），底層支路有 2 個燈泡串聯（總電阻 2R），兩者電壓相同，故 I_A2 = 2 × I_A1 = 2 A；主路總電流 A₃ = 1 + 2 = 3 A → 選 D。",
    sliders: [
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 3, max: 18, step: 1, cls: "", valCls: "" },
      { key: "Rb", labelEn: "Each bulb R", labelZh: "單個燈泡電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "def", labelEn: "Q22 Printed (A₁=1 A ⇒ 2 A, 3 A)", labelZh: "原題參數", apply: { E: 6, Rb: 3 } },
      { id: "dbl", labelEn: "Double ε (A₁=2 A ⇒ 4 A, 6 A)", labelZh: "雙倍電壓", apply: { E: 12, Rb: 3 }, warn: true }
    ]
  },

  q24: {
    id: "q24",
    page: 9,
    titleEn: "Branch Ammeter 0.3 A → Battery Voltage V",
    titleZh: "由支路電流 0.3 A 反推電池電壓 V（Q24）",
    promptEn: "In the circuit below, the ammeter reads 0.3 A. Find the battery voltage V.",
    promptZh: "圖中安培計讀數為 0.3 A（位於其中一條 6 Ω 支路）。反推電池電壓 V 的數值。",
    answerLetter: "C",
    defaults: { E: 9.0, R12: 12, R6: 6, showFlow: true },
    conceptEn: "Both parallel branches have 6 Ω, so each carries 0.30 A (R_parallel = 6∥6 = 3 Ω). Total main current = 0.30 + 0.30 = 0.60 A flowing through 12 Ω + 3 Ω = 15 Ω, giving V = 0.60 × 15 = 9.0 V (Option C)!",
    conceptZh: "兩條並聯支路均為 6 Ω，各分擔 0.30 A（並聯電阻 3 Ω）。主路總電流 = 0.30 + 0.30 = 0.60 A，總電阻 = 12 + 3 = 15 Ω，因此 V = 0.60 × 15 = 9.0 V（選 C）。",
    sliders: [
      { key: "E", labelEn: "Battery voltage V", labelZh: "電池電壓 V", unit: "V", min: 3.0, max: 15.0, step: 0.3, cls: "amber-range", valCls: "amber" },
      { key: "R12", labelEn: "Series resistor", labelZh: "串聯電阻", unit: "Ω", min: 6, max: 18, step: 2, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "optA", labelEn: "A: 4.8 V", apply: { E: 4.8, R12: 12 } },
      { id: "optB", labelEn: "B: 5.4 V", apply: { E: 5.4, R12: 12 } },
      { id: "optC", labelEn: "C: 9.0 V (I_A = 0.30 A ✓)", labelZh: "正解 9.0 V", apply: { E: 9.0, R12: 12 }, warn: true },
      { id: "optD", labelEn: "D: 14.4 V", apply: { E: 14.4, R12: 12 } }
    ]
  },

  q25: {
    id: "q25",
    page: 10,
    titleEn: "Unknown Resistor R with A₁ = 1 A",
    titleZh: "由 A₁ = 1 A 求解支路電流 A₂（Q25）",
    promptEn: "If ammeter A₁ reads 1 A in the 12 V circuit below, find the reading of ammeter A₂.",
    promptZh: "於 12 V 電路中，若安培計 A₁ 讀數為 1 A，求安培計 A₂ 的讀數（及隱含電阻 R 數值）。",
    answerLetter: "B",
    defaults: { E: 12, R: 2, R3: 3, R6: 6, showFlow: true },
    conceptEn: "By Kirchhoff's laws: main current through 6 Ω is I = A₁ + A₂ = 1 + A₂. Loop equation: 3·A₂ + 6(1 + A₂) = 12 ⇒ 9·A₂ = 6 ⇒ A₂ = 2/3 A (0.67 A, Option B), which corresponds to R = 2 V / 1 A = 2 Ω!",
    conceptZh: "主路電流 I = A₁ + A₂ = 1 + A₂。由迴路電壓相加：3A₂ + 6(1 + A₂) = 12 ⇒ 9A₂ = 6 ⇒ A₂ = 2/3 A（0.67 A，選 B），此時上方未知電阻 R 恰為 2 Ω。",
    sliders: [
      { key: "R", labelEn: "Top resistor R", labelZh: "未知電阻 R", unit: "Ω", min: 1, max: 12, step: 0.5, cls: "amber-range", valCls: "amber" },
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 6, max: 18, step: 1, cls: "", valCls: "" }
    ],
    presets: [
      { id: "q25", labelEn: "Match A₁ = 1.00 A (R = 2 Ω)", labelZh: "原題條件 A₁=1 A", apply: { E: 12, R: 2 }, warn: true },
      { id: "eq", labelEn: "Equal R = 3 Ω", labelZh: "對稱 3 Ω", apply: { E: 12, R: 3 } }
    ]
  },

  q26: {
    id: "q26",
    page: 10,
    titleEn: "Potential Difference V_XY Between Parallel Nodes",
    titleZh: "複雜串並聯中 X、Y 兩點電勢差（Q26）",
    promptEn: "In the 6 V circuit shown, find the potential difference between junctions X and Y.",
    promptZh: "求圖示 6 V 電路中 X 與 Y 兩點之間的電勢差。",
    answerLetter: "B",
    defaults: { E: 6, Rleft: 4, R3: 3, R1: 1, R4: 4, showFlow: true },
    conceptEn: "Upper branch (3 + 1 = 4 Ω) is in parallel with the 4 Ω branch, giving 4∥4 = 2 Ω. Total resistance = 4 + 2 = 6 Ω, main current = 1.0 A, splitting evenly into 0.50 A in the upper branch. Thus V_XY = 0.50 × 3 = 1.50 V (Option B)!",
    conceptZh: "上支路 (3+1 = 4 Ω) 與下支路 4 Ω 並聯得 2 Ω；總電阻 4+2 = 6 Ω、總電流 1.0 A，上支路分得 0.50 A，故 V_XY = 0.50 × 3 = 1.50 V（選 B）。",
    sliders: [
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 3, max: 12, step: 1, cls: "", valCls: "" },
      { key: "R3", labelEn: "Upper-left R (Y–X)", labelZh: "Y–X 間電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "R1", labelEn: "Upper-right R", labelZh: "X 右側電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "def", labelEn: "Q26 Printed (V_XY = 1.50 V)", labelZh: "原題參數", apply: { E: 6, Rleft: 4, R3: 3, R1: 1, R4: 4 }, warn: true },
      { id: "v12", labelEn: "Double Voltage (12 V)", labelZh: "雙倍電壓", apply: { E: 12, R3: 3, R1: 1 } }
    ]
  },

  q27: {
    id: "q27",
    page: 10,
    titleEn: "Identical Resistors Potential Difference V_XY",
    titleZh: "相同電阻網絡中的 X–Y 電勢差（Q27）",
    promptEn: "All four resistors are identical (resistance R) connected to a 9 V battery. Find the potential difference between X and Y.",
    promptZh: "圖中四個電阻完全相同（均為 R），接至 9 V 電池。求 X 與 Y 兩點之間的電勢差（不依賴 R 大小）。",
    answerLetter: "B",
    defaults: { E: 9, R: 6, showFlow: true },
    conceptEn: "The bottom loop is one resistor R in series with two parallel resistors (R∥R = 0.5R), forming a 1 : 0.5 voltage divider across the full 9 V! Hence V_XY = 9 × (0.5 / 1.5) = 3.0 V (Option B), completely independent of R!",
    conceptZh: "底層支路等同「R」與「R∥R = 0.5R」串聯並橫跨 9 V 電源，因此依 1 : 0.5 分壓：V_XY = 9 × (0.5 / 1.5) = 3.0 V（選 B），與單個電阻 R 大小無關！",
    sliders: [
      { key: "R", labelEn: "Each identical R", labelZh: "每個電阻 R", unit: "Ω", min: 2, max: 12, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 3, max: 18, step: 1, cls: "", valCls: "" }
    ],
    presets: [
      { id: "r6", labelEn: "R = 6 Ω (V_XY = 3.0 V)", apply: { E: 9, R: 6 }, warn: true },
      { id: "r2", labelEn: "R = 2 Ω (Still 3.0 V!)", labelZh: "改 R=2 Ω 驗證", apply: { E: 9, R: 2 } },
      { id: "r12", labelEn: "R = 12 Ω (Still 3.0 V!)", labelZh: "改 R=12 Ω 驗證", apply: { E: 9, R: 12 } }
    ]
  },

  q28: {
    id: "q28",
    page: 10,
    titleEn: "Comparing Circuits (a) and (b) With Ideal Voltmeter",
    titleZh: "電路 (a) 與 (b) 理想電壓表讀數對比（Q28）",
    promptEn: "Three identical resistors and an ideal voltmeter form Circuits (a) and (b). Given Circuit (a) reads 8 V, find the reading in Circuit (b).",
    promptZh: "三個相同電阻與理想電壓表組成電路 (a) 及 (b)。已知圖 (a) 電壓表讀數為 8 V，求圖 (b) 的讀數（注意理想電壓表支路電流為 0）。",
    answerLetter: "B",
    modeConfig: {
      key: "modeB",
      btnOff: 'Circuit (a): Reads 8 V <span class="zh">切換至圖 (b)</span>',
      btnOn: 'Circuit (b): Reads 6 V <span class="zh">已切換圖 (b)</span>',
      chkLabel: 'Switch to Circuit (b) topology <span class="zh">切換至電路 (b)（電壓表改接於中央垂線）</span>'
    },
    defaults: { modeB: false, E: 12, R: 6, showFlow: true },
    conceptEn: "In Circuit (a), the bare center wire shorts R₁∥R₂ (0.5R) in series with R₃ (R), so V reads (2/3)ε = 8 V ⇒ ε = 12 V. In Circuit (b), ideal V draws 0 A and the top bare wire connects straight to −, so R₂ and R₃ share ε = 12 V equally ⇒ V reads 12/2 = 6 V (Option B)!",
    conceptZh: "圖 (a) 中央短路導線使 R₁∥R₂（0.5R）與 R₃（R）串聯，電壓表量度 (2/3)ε = 8 V ⇒ ε = 12 V。圖 (b) 上方空白導線直通負極而電壓表不通過電流，故 R₂、R₃ 平分 12 V，電壓表讀數為 6 V（選 B）。",
    sliders: [
      { key: "E", labelEn: "Battery e.m.f. ε", labelZh: "電池電動勢 ε", unit: "V", min: 6, max: 18, step: 3, cls: "amber-range", valCls: "amber" },
      { key: "R", labelEn: "Each resistor R", labelZh: "每個電阻 R", unit: "Ω", min: 2, max: 12, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "ca", activeKey: "modeB", labelEn: "Circuit (a): 8.0 V (ε = 12 V)", labelZh: "電路 (a)", apply: { modeB: false, E: 12 } },
      { id: "cb", activeKey: "modeB", labelEn: "Circuit (b): 6.0 V (Ans B)", labelZh: "電路 (b)", apply: { modeB: true, E: 12 }, warn: true }
    ]
  },

  q33: {
    id: "q33",
    page: 11,
    titleEn: "Two Opposing Cells in a Diamond Loop",
    titleZh: "雙電池反向串聯迴路與 X–Y 電勢差（p11 Q33）",
    promptEn: "Two cells (1 V and 3 V) of negligible internal resistance connect with 2 Ω and 4 Ω resistors. Find V_XY between X and Y.",
    promptZh: "兩個無內阻電池（1 V 與 3 V）與 2 Ω、4 Ω 電阻組成單迴路。求 X 與 Y 之間的電勢差（留意兩電池正負極方向相反！）。",
    answerLetter: "D",
    defaults: { E3: 3, E1: 1, R4: 4, R2: 2, showFlow: true },
    conceptEn: "The 3 V cell pushes clockwise while the 1 V cell opposes counter-clockwise, so net e.m.f. = 3 − 1 = 2 V and clockwise I = 2 / (2 + 4) = 0.33 A. Along the right side (X to Y): V_XY = 3.0 − 0.33 × 2 = 2.33 V (Option D)!",
    conceptZh: "3 V 電池嘗試順時針推電流，而 1 V 電池反向抗衡，淨電動勢 = 3 − 1 = 2 V，順時針電流 I = 2/(2+4) = 0.33 A。由右側計算：V_XY = 3 − 0.33 × 2 = 2.33 V（選 D）。",
    sliders: [
      { key: "E3", labelEn: "Bottom-right cell", labelZh: "右下電池", unit: "V", min: 1, max: 6, step: 0.5, cls: "amber-range", valCls: "amber" },
      { key: "E1", labelEn: "Top-left cell (opposing)", labelZh: "左上反向電池", unit: "V", min: 0, max: 6, step: 0.5, cls: "teal-range", valCls: "teal" },
      { key: "R2", labelEn: "Top-right R", labelZh: "右上電阻", unit: "Ω", min: 1, max: 8, step: 1, cls: "", valCls: "" }
    ],
    presets: [
      { id: "def", labelEn: "Printed (3 V vs 1 V → 2.33 V)", labelZh: "原題參數", apply: { E3: 3, E1: 1, R4: 4, R2: 2 }, warn: true },
      { id: "bal", labelEn: "Zero Current (3 V vs 3 V)", labelZh: "零電流平衡", apply: { E3: 3, E1: 3 } },
      { id: "flip", labelEn: "Reverse Flow (1 V vs 5 V)", labelZh: "電流反轉", apply: { E3: 1, E1: 5 } }
    ]
  },

  q33b: {
    id: "q33b",
    page: 12,
    titleEn: "Shorting-Bridge Network Across m–n",
    titleZh: "含中央短路導線的 m–n 電橋網絡（p12 Q33）",
    promptEn: "Find the equivalent resistance between terminals m and n in the bridge network with the center vertical shorting wire.",
    promptZh: "求接線端 m、n 之間的等效電阻（留意中央垂直導線將上下兩端短接成同電勢節點）。",
    answerLetter: "LQ",
    isLQ: true,
    modeConfig: {
      key: "modeB",
      btnOff: 'Center Short: ON (Printed) <span class="zh">中央短接</span>',
      btnOn: 'Center Short: REMOVED <span class="zh">已移除短線</span>',
      chkLabel: 'Compare WITHOUT center vertical wire (2.10 Ω) <span class="zh">對比移除中央短接線（變成兩串聯再並聯 = 2.10 Ω）</span>'
    },
    defaults: { modeB: false, V: 10, R1: 1, R2: 2, R3: 3, R4: 4, showFlow: true },
    conceptEn: "With the center vertical wire intact, top-center and bottom-center sit at the same potential, splitting the bridge into two parallel pairs in series: (1∥4) + (2∥3) = 0.8 + 1.2 = 2.00 Ω! Even though 1 A flows vertically in the center wire, removing it raises R_mn to 3∥7 = 2.10 Ω.",
    conceptZh: "中央垂直導線使上下中點等電勢，把網絡拆成左右兩組並聯再串聯：(1∥4) + (2∥3) = 0.8 + 1.2 = 2.00 Ω！（實測仍有 1.0 A 電流向下流過中央短線；若移除該導線則升為 3∥7 = 2.10 Ω）。",
    sliders: [
      { key: "V", labelEn: "Test voltage V_mn", labelZh: "測試電壓 V_mn", unit: "V", min: 5, max: 20, step: 5, cls: "", valCls: "" },
      { key: "R1", labelEn: "Top-left R₁", labelZh: "左上電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "teal-range", valCls: "teal" },
      { key: "R4", labelEn: "Bottom-left R₄", labelZh: "左下電阻", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "shortOn", activeKey: "modeB", labelEn: "Printed (Center Short ⇒ 2.00 Ω)", labelZh: "原圖 2.00 Ω", apply: { modeB: false, R1: 1, R2: 2, R3: 3, R4: 4 }, warn: true },
      { id: "shortOff", activeKey: "modeB", labelEn: "Cut Center Wire (2.10 Ω)", labelZh: "剪斷對照 2.10 Ω", apply: { modeB: true, R1: 1, R2: 2, R3: 3, R4: 4 } }
    ]
  },

  q34: {
    id: "q34",
    page: 12,
    titleEn: "Diagonal Square Network Resistance B–D",
    titleZh: "對角線正方形電阻網絡 B–D（Q34）",
    promptEn: "Find the equivalent resistance between terminals B and D in the five-resistor network below.",
    promptZh: "求圖示五電阻正方形網絡於接點 B 與 D 之間的等效電阻（由外向內逐步化簡並聯與串聯）。",
    answerLetter: "LQ",
    isLQ: true,
    defaults: { E: 12, R3: 3, R4: 4, R5: 5, R1: 1, R2: 2, showFlow: true },
    conceptEn: "Notice 3 Ω and 4 Ω share only corner C (series = 7 Ω), which is in parallel with diagonal 5 Ω: 7∥5 = 35/12 = 2.92 Ω. Adding 1 Ω (A–D) gives 3.92 Ω, all in parallel with the 2 Ω branch across B–D: R_BD = (47/12)∥2 = 1.32 Ω!",
    conceptZh: "C 角無其他支線，故 3 Ω 與 4 Ω 串聯為 7 Ω，與對角線 5 Ω 並聯得 7∥5 = 2.92 Ω；再串聯下方 1 Ω 得 3.92 Ω，最後與右側 2 Ω 並聯，求得 R_BD = 1.32 Ω。",
    sliders: [
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 6, max: 24, step: 2, cls: "", valCls: "" },
      { key: "R5", labelEn: "Diagonal A–B", labelZh: "對角電阻 5 Ω", unit: "Ω", min: 1, max: 10, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "R2", labelEn: "Right edge B–D", labelZh: "右邊 B–D 電阻", unit: "Ω", min: 1, max: 8, step: 1, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "def", labelEn: "Q34 Printed (R_BD = 1.32 Ω)", labelZh: "原題參數", apply: { E: 12, R3: 3, R4: 4, R5: 5, R1: 1, R2: 2 }, warn: true },
      { id: "bal", labelEn: "Halve 2 Ω → 1 Ω", labelZh: "減半右邊電阻", apply: { E: 12, R2: 1 } }
    ]
  },

  q35: {
    id: "q35",
    page: 12,
    titleEn: "Short-Wire Equivalent Networks (a) & (b)",
    titleZh: "短接導線等勢識別法 (a) 與 (b)（Q35）",
    promptEn: "Each resistor is 2 Ω. Find R_eq across A and B in circuits (a) and (b) by tracing bare connecting wires.",
    promptZh: "每個電阻均為 2 Ω。利用等勢導線追蹤法分別求 (a) 及 (b) 圖中 A、B 間的等效電阻。",
    answerLetter: "LQ",
    isLQ: true,
    modeConfig: {
      key: "modeB",
      btnOff: 'Part (a): R_eq = 1.2 Ω <span class="zh">切換圖 (b)</span>',
      btnOn: 'Part (b): R_eq = 1.0 Ω <span class="zh">已選圖 (b)</span>',
      chkLabel: 'Switch to Part (b) network <span class="zh">切換至圖 (b)（三支路並聯網絡）</span>'
    },
    defaults: { modeB: false, R: 2, V: 12, showFlow: true },
    conceptEn: "(a) Left bare vertical wire puts R₁ and R₃ in parallel (2∥2 = 1 Ω), in series with R₂ (1+2 = 3 Ω), all parallel to R₄ (3∥2 = 1.2 Ω). (b) Bare top-left & bottom-right wires give three parallel paths across A–B: (R₁+R₂) ∥ R₃ ∥ (R₄+R₅) = 4∥2∥4 = 1.0 Ω!",
    conceptZh: "(a) 左側空白導線將 R₁ 與 R₃ 首尾相連成並聯 (1 Ω)，串聯 R₂ (得 3 Ω) 後再與 R₄ 並聯：3∥2 = 1.2 Ω。(b) 追蹤短接線得三條並聯路徑：(R₁+R₂) ∥ R₃ ∥ (R₄+R₅) = 4∥2∥4 = 1.0 Ω。",
    sliders: [
      { key: "R", labelEn: "Each resistor R", labelZh: "每個電阻值", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" },
      { key: "V", labelEn: "Test voltage V_AB", labelZh: "測試電壓 V_AB", unit: "V", min: 6, max: 24, step: 2, cls: "", valCls: "" }
    ],
    presets: [
      { id: "pa", activeKey: "modeB", labelEn: "Part (a): 1.20 Ω", labelZh: "圖 (a)", apply: { modeB: false, R: 2 } },
      { id: "pb", activeKey: "modeB", labelEn: "Part (b): 1.00 Ω", labelZh: "圖 (b)", apply: { modeB: true, R: 2 }, warn: true }
    ]
  },

  q46: {
    id: "q46",
    page: 16,
    titleEn: "Series Potentials & Movable Earth Point",
    titleZh: "串聯電路各點電勢與接地基準（Q46）",
    promptEn: "A 12 V battery connects 5 Ω, 2 Ω and 3 Ω resistors in series with C earthed (0 V). Find current I and electric potentials at D, B and the positive terminal (+).",
    promptZh: "12 V 電池串聯 5 Ω、2 Ω、3 Ω 電阻並將 C 點接地（0 V）。求電流 I 及 D、B 與正極（A）的電勢（可移動接地比較相對電勢）。",
    answerLetter: "LQ",
    isLQ: true,
    defaults: { E: 12, R1: 5, R2: 2, R3: 3, earth: "C", showPotentials: true, showFlow: true },
    conceptEn: "(a) I = 12 / (5 + 2 + 3) = 1.2 A everywhere. Since C = 0 V: (b) current drops across 3 Ω to D ⇒ V_D = 0 − 1.2×3 = −3.6 V; (c) B is 2 Ω upstream of C ⇒ V_B = 0 + 1.2×2 = +2.4 V; (d) positive terminal A = +2.4 + 1.2×5 = +8.4 V (Notice V_A − V_D always stays 12 V!).",
    conceptZh: "(a) 總電流 I = 12 / (5+2+3) = 1.2 A。設 C = 0 V：(b) 電流經 3 Ω 降至 D，故 V_D = −3.6 V；(c) B 在 C 上游，V_B = +2.4 V；(d) 正極 A = +8.4 V（不論接哪一點為 0 V，電勢差 V_A − V_D 恆為 12 V）。",
    sliders: [
      { key: "E", labelEn: "Battery voltage ε", labelZh: "電池電壓", unit: "V", min: 6, max: 24, step: 2, cls: "", valCls: "" },
      { key: "R3", labelEn: "Right resistor (C–D)", labelZh: "右側電阻 C–D", unit: "Ω", min: 1, max: 6, step: 1, cls: "amber-range", valCls: "amber" }
    ],
    presets: [
      { id: "ec", activeKey: "earth", labelEn: "Earth at C (Printed: −3.6 V)", labelZh: "原圖接 C", apply: { earth: "C" } },
      { id: "ed", activeKey: "earth", labelEn: "Move Earth → D", labelZh: "改接 D 點", apply: { earth: "D" }, warn: true },
      { id: "eb", activeKey: "earth", labelEn: "Move Earth → B", labelZh: "改接 B 點", apply: { earth: "B" } },
      { id: "ea", activeKey: "earth", labelEn: "Move Earth → A (+)", labelZh: "改接 A 點", apply: { earth: "A" } }
    ]
  },

  q56: {
    id: "q56",
    page: 19,
    titleEn: "Measuring e.m.f. ε & Internal Resistance r (V–I Graph)",
    titleZh: "量度電動勢 ε 與內阻 r 實驗及 V–I 圖線（Q56）",
    promptEn: "A dry cell of e.m.f. ε and internal resistance r drives a variable resistor. Deduce ε (y-intercept) and r (−slope) from V = ε − Ir.",
    promptZh: "利用可變電阻改變電流 I，以 V = ε − Ir 圖線的 y 軸截距（1.6 V）及負斜率（4 Ω）推算電池電動勢 ε 與內阻 r。",
    answerLetter: "LQ",
    isLQ: true,
    defaults: { E: 1.6, r: 4.0, ImA: 200, showFlow: true },
    conceptEn: "(a) By energy conservation, V = ε − Ir (a straight line with y-intercept = ε and slope = −r). (b) Extrapolating the printed line through (100 mA, 1.2 V) and (300 mA, 0.4 V) gives ε = 1.6 V and r = (1.6 − 0.4) / 0.300 = 4.0 Ω!",
    conceptZh: "(a) 由端電壓公式 V = ε − Ir，V–I 圖線為直線，y 截距即電動勢 ε、斜率為 −r。(b) 延伸圖線經過 (100 mA, 1.2 V) 與 (300 mA, 0.4 V)，讀得 ε = 1.6 V，而 r = (1.6 − 0.4) / 0.300 = 4.0 Ω。",
    sliders: [
      { key: "ImA", labelEn: "Circuit current I", labelZh: "電路電流 I", unit: "mA", min: 0, max: 400, step: 10, cls: "amber-range", valCls: "amber" },
      { key: "E", labelEn: "Cell e.m.f. ε", labelZh: "電池電動勢 ε", unit: "V", min: 1.0, max: 2.0, step: 0.2, cls: "", valCls: "" },
      { key: "r", labelEn: "Internal resistance r", labelZh: "內阻 r", unit: "Ω", min: 1.0, max: 6.0, step: 0.5, cls: "teal-range", valCls: "teal" }
    ],
    presets: [
      { id: "i0", labelEn: "I = 0 mA (V = ε = 1.6 V)", labelZh: "斷路截距", apply: { E: 1.6, r: 4.0, ImA: 0 } },
      { id: "i100", labelEn: "(100 mA, 1.20 V)", apply: { E: 1.6, r: 4.0, ImA: 100 } },
      { id: "i200", labelEn: "(200 mA, 0.80 V)", apply: { E: 1.6, r: 4.0, ImA: 200 }, warn: true },
      { id: "i300", labelEn: "(300 mA, 0.40 V)", apply: { E: 1.6, r: 4.0, ImA: 300 } }
    ]
  },

  q57: {
    id: "q57",
    page: 20,
    titleEn: "Non-Ideal Meters R_A, R_V & Battery Internal r",
    titleZh: "非理想電表內阻 R_A、R_V 與電池內阻 r（Q57）",
    promptEn: "In Fig a (24 V battery), V = 23.4 V and A = 3.6 A. Reconnected as Fig b, V = 21.6 V and A = 3.66 A. Find R_A, R_V and battery internal resistance r.",
    promptZh: "圖 a 中電壓表與安培計分別讀出 23.4 V 與 3.6 A；改接為圖 b 後變為 21.6 V 與 3.66 A。切換比較兩圖分流，求出 R_A = 0.5 Ω、R_V = 360 Ω 及電池內阻 r = 0.156 Ω。",
    answerLetter: "LQ",
    isLQ: true,
    modeConfig: {
      key: "modeB",
      btnOff: 'Fig a: V across 6 Ω + A <span class="zh">圖 a（長接）</span>',
      btnOn: 'Fig b: V across 6 Ω only <span class="zh">圖 b（短接）</span>',
      chkLabel: 'Reconnect as Fig b (Voltmeter across 6 Ω only) <span class="zh">改接為圖 b（電壓表只跨接 6 Ω 電阻）</span>'
    },
    defaults: { modeB: false, E: 24, R: 6, Ra: 0.5, Rv: 360, r: 0.156, showFlow: true },
    conceptEn: "(a–b) In Fig a, V_6 = 3.6×6 = 21.6 V, so V_A = 23.4 − 21.6 = 1.8 V ⇒ R_A = 0.5 Ω. (c) In Fig b, I_6 = 21.6/6 = 3.60 A so voltmeter leaks I_V = 3.66 − 3.60 = 0.06 A ⇒ R_V = 21.6/0.06 = 360 Ω. Lost volts in cell V_r = 24 − 21.6 − 3.66(0.5) = 0.57 V ⇒ r = 0.57/3.66 = 0.156 Ω!",
    conceptZh: "(a–b) 圖 a 中 6 Ω 分壓 21.6 V，安培計分壓 23.4 − 21.6 = 1.8 V，故 R_A = 1.8/3.6 = 0.5 Ω。(c) 圖 b 中安培計總電流 3.66 A 減去 6 Ω 電流 3.60 A，得電壓表分流 I_V = 0.06 A，故 R_V = 21.6/0.06 = 360 Ω；電池內阻壓降 0.57 V ⇒ r = 0.57/3.66 = 0.156 Ω。",
    sliders: [
      { key: "Ra", labelEn: "Ammeter R_A", labelZh: "安培計內阻 R_A", unit: "Ω", min: 0, max: 2.0, step: 0.1, cls: "teal-range", valCls: "teal" },
      { key: "Rv", labelEn: "Voltmeter R_V", labelZh: "電壓表內阻 R_V", unit: "Ω", min: 60, max: 1000, step: 30, cls: "amber-range", valCls: "amber" },
      { key: "r", labelEn: "Battery internal r", labelZh: "電池內阻 r", unit: "Ω", min: 0, max: 1.0, step: 0.004, cls: "", valCls: "" }
    ],
    presets: [
      { id: "figa", activeKey: "modeB", labelEn: "Fig a: 23.4 V, 3.60 A", labelZh: "圖 a", apply: { modeB: false, E: 24, R: 6, Ra: 0.5, Rv: 360, r: 0.156 } },
      { id: "figb", activeKey: "modeB", labelEn: "Fig b: 21.6 V, 3.66 A", labelZh: "圖 b", apply: { modeB: true, E: 24, R: 6, Ra: 0.5, Rv: 360, r: 0.156 }, warn: true }
    ]
  }
});
