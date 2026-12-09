/* Question packs for jpfm08 Q6–Q13 moment lab. Numbers locked to solutions.js / ANS. */
window.MOMENT_LAB_PACKS = {
  q6: {
    id: "q6",
    page: 4,
    kind: "netMoment",
    body: "beam",
    titleEn: "Moment of Force — Beam Resultant (Q6)",
    titleZh: "力矩平衡互動模擬：樑的合力矩",
    promptEn: "A uniform beam of weight 4 kN is pivoted at P; a 2 kN force acts at the right end. Find the resultant moment about P.",
    promptZh: "均勻樑重 4 kN，支於 P，右端施 2 kN。求對 P 的合力矩。",
    forceUnit: "kN",
    momentUnit: "kN m",
    lengthUnit: "m",
    answerLetter: "B",
    options: [
      { id: "A", en: "2 kN m clockwise", zh: "2 kN m 順時針" },
      { id: "B", en: "2 kN m anti-clockwise", zh: "2 kN m 逆時針" },
      { id: "C", en: "6 kN m clockwise", zh: "6 kN m 順時針" },
      { id: "D", en: "6 kN m anti-clockwise", zh: "6 kN m 逆時針" }
    ],
    printed: { L: 4, xP: 3, W: 4, F: 2, showWArrow: true },
    // Weight at L/2=2 → 1 m left of P (ACW). F at 4 → 1 m right (CW). Net ACW 2.
    signsNoteEn: "Downward force left of P → ACW; right of P → CW.",
    signsNoteZh: "支點左側向下力 → 逆時針；右側向下力 → 順時針。",
    worked: [
      "Weight acts at midpoint (2 m from left) ⇒ lever arm about P = |3 − 2| = 1 m (ACW).",
      "End force 2 kN is 1 m to the right of P (CW).",
      "M_ACW = 4 × 1 = 4 kN m; M_CW = 2 × 1 = 2 kN m.",
      "Resultant = 4 − 2 = 2 kN m anti-clockwise → B."
    ],
    workedZh: [
      "樑重作用於中點（距左端 2 m）⇒ 對 P 力臂 |3−2| = 1 m（逆時針）。",
      "右端 2 kN 距 P 為 1 m（順時針）。",
      "逆時針力矩 4×1 = 4 kN m；順時針 2×1 = 2 kN m。",
      "合力矩 = 4 − 2 = 2 kN m 逆時針 → B。"
    ],
    trapEn: "Do not take the whole 3 m as the weight's lever arm — measure from the pivot to the centre of gravity.",
    trapZh: "力臂要由支點量到重心，不要誤用整段 3 m。"
  },
  q7: {
    id: "q7",
    page: 4,
    kind: "netMoment",
    body: "meter-rule",
    titleEn: "Moment of Force — Meter Rule (Q7)",
    titleZh: "力矩平衡互動模擬：米尺合力矩",
    promptEn: "A uniform meter rule (2 N) is pivoted at the 70 cm mark. A 5 N mass hangs at the 100 cm end. Find the resultant turning moment about P when horizontal.",
    promptZh: "均勻米尺重 2 N，支於 70 cm 刻度；5 N 懸於 100 cm 端。水平時求對 P 的合力矩。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "C",
    options: [
      { id: "A", en: "0.5 N m clockwise", zh: "0.5 N m 順時針" },
      { id: "B", en: "0.5 N m anti-clockwise", zh: "0.5 N m 逆時針" },
      { id: "C", en: "1.1 N m clockwise", zh: "1.1 N m 順時針" },
      { id: "D", en: "1.1 N m anti-clockwise", zh: "1.1 N m 逆時針" }
    ],
    printed: { L: 1.0, xP: 0.7, W: 2, F: 5, showWArrow: true, ruleTicks: true },
    // W at 0.5 → 0.2 m left ACW; F at 1.0 → 0.3 m right CW. Net CW 1.1
    signsNoteEn: "Clockwise positive in the printed solution: 5(0.3) − 2(0.2) = 1.1 N m clockwise.",
    signsNoteZh: "印刷解答以順時針為正：5(0.3) − 2(0.2) = 1.1 N m 順時針。",
    worked: [
      "Rule C.G. at 50 cm ⇒ distance to P = 20 cm = 0.2 m (ACW).",
      "5 N at 100 cm ⇒ distance to P = 30 cm = 0.3 m (CW).",
      "5(0.3) = 1.5 N m; 2(0.2) = 0.4 N m.",
      "1.5 − 0.4 = 1.1 N m clockwise → C."
    ],
    workedZh: [
      "米尺重心在 50 cm ⇒ 至 P 距離 0.2 m（逆時針）。",
      "5 N 在 100 cm ⇒ 至 P 距離 0.3 m（順時針）。",
      "5(0.3)=1.5 N m；2(0.2)=0.4 N m。",
      "1.5 − 0.4 = 1.1 N m 順時針 → C。"
    ],
    trapEn: "Convert cm → m before multiplying (0.3 m and 0.2 m), and include the rule's own weight.",
    trapZh: "先把 cm 換成 m（0.3 m、0.2 m），並記得計入米尺自重。"
  },
  q8: {
    id: "q8",
    page: 4,
    kind: "solveForce",
    body: "selfie-stick",
    titleEn: "Moment of Force — Selfie Stick (Q8)",
    titleZh: "力矩平衡互動模擬：自拍棍",
    promptEn: "Uniform selfie stick 0.7 m, weight 1.5 N; phone 2.0 N at the far end. Hand forces: F1 downward at the grip end, F2 upward 0.1 m from F1. Estimate F2.",
    promptZh: "均勻自拍棍長 0.7 m、重 1.5 N；遠端手機 2.0 N。手施 F1 向下（握柄端）、F2 向上（距 F1 0.1 m）。估計 F2。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "B",
    options: [
      { id: "A", en: "3.5 N", zh: "3.5 N" },
      { id: "B", en: "19.3 N", zh: "19.3 N" },
      { id: "C", en: "35 N", zh: "35 N" },
      { id: "D", en: "Cannot be determined as F1 is unknown", zh: "因 F1 未知而無法求出" }
    ],
    printed: { L: 0.7, dF2: 0.1, Ws: 1.5, Wp: 2.0, F2: 19.25 },
    // Moments about F1: F2*0.1 = 1.5*0.35 + 2.0*0.7 = 1.925 → F2=19.25≈19.3
    signsNoteEn: "Take moments about F1 so F1 has no moment; F2 provides the balancing couple.",
    signsNoteZh: "對 F1 取矩使 F1 力矩為 0；由 F2 提供平衡力矩。",
    worked: [
      "Take moments about the hand point of F1 (F1 arm = 0).",
      "(1.5)(0.35) + (2.0)(0.7) = F2(0.1)",
      "0.525 + 1.4 = 0.1 F2 ⇒ F2 = 19.25 N ≈ 19.3 N → B."
    ],
    workedZh: [
      "對 F1 作用點取矩（F1 力臂 = 0）。",
      "(1.5)(0.35)+(2.0)(0.7)=F2(0.1)",
      "0.525+1.4=0.1 F2 ⇒ F2=19.25 N ≈ 19.3 N → B。"
    ],
    trapEn: "Option A (3.5 N) is only the total weight — equilibrium of forces is not enough; you need moments. F1 unknown does not block finding F2 if you pivot at F1.",
    trapZh: "選 A（3.5 N）只是總重；單靠力平衡不足，要用力矩。對 F1 取矩後，F1 未知也不妨礙求 F2。"
  },
  q9: {
    id: "q9",
    page: 4,
    kind: "solveWeight",
    body: "rod",
    titleEn: "Moment of Force — Rod Equilibrium (Q9)",
    titleZh: "力矩平衡互動模擬：杆的平衡",
    promptEn: "A uniform rod of length ℓ is pivoted at ℓ/4 from one end. Forces 14 N and 3 N act at the two ends. Find the weight W of the rod in equilibrium.",
    promptZh: "均勻杆長 ℓ，支點距一端 ℓ/4；兩端分別施 14 N 與 3 N。平衡時求杆重 W。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "ℓ",
    answerLetter: "B",
    options: [
      { id: "A", en: "2.5 N", zh: "2.5 N" },
      { id: "B", en: "5 N", zh: "5 N" },
      { id: "C", en: "8 N", zh: "8 N" },
      { id: "D", en: "11 N", zh: "11 N" }
    ],
    printed: { L: 1, xP: 0.25, F14: 14, F3: 3, W: 5 },
    // 14(ℓ/4)=W(ℓ/4)+3(3ℓ/4) → 14=W+9 → W=5. Use L=1 as ℓ units.
    signsNoteEn: "14 N is left of pivot (ACW); W and 3 N are right of pivot (CW).",
    signsNoteZh: "14 N 在支點左側（逆時針）；W 與 3 N 在右側（順時針）。",
    worked: [
      "Take moments about the pivot.",
      "14(ℓ/4) = W(ℓ/4) + 3(3ℓ/4)",
      "14 = W + 9 ⇒ W = 5 N → B."
    ],
    workedZh: [
      "對支點取矩。",
      "14(ℓ/4)=W(ℓ/4)+3(3ℓ/4)",
      "14=W+9 ⇒ W=5 N → B。"
    ],
    trapEn: "Cancel ℓ throughout; the weight acts at the midpoint (ℓ/2), which is ℓ/4 to the right of the pivot — not at the pivot.",
    trapZh: "ℓ 可約去；杆重作用於中點 ℓ/2，即支點右側 ℓ/4，不是在支點上。"
  },
  q10: {
    id: "q10",
    page: 4,
    kind: "solveReaction",
    body: "trolley",
    titleEn: "Moment of Force — Supermarket Trolley (Q10)",
    titleZh: "力矩平衡互動模擬：超市手推車",
    promptEn: "A supermarket trolley rests on wheels X and Y 0.7 m apart. Loaded weight 154 N; centre of gravity G is 0.5 m horizontally from Y. Find the reaction at wheel X.",
    promptZh: "超市手推車輪距 X–Y 為 0.7 m；載重後總重 154 N，重心 G 距 Y 水平 0.5 m。求輪 X 所受地面反作用力。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "D",
    options: [
      { id: "A", en: "44 N", zh: "44 N" },
      { id: "B", en: "62 N", zh: "62 N" },
      { id: "C", en: "92 N", zh: "92 N" },
      { id: "D", en: "110 N", zh: "110 N" }
    ],
    // G is 0.5 m from Y → 0.2 m from X. Moments about Y: R_X(0.7)=154(0.5) ⇒ R_X=110 N; R_Y=44 N.
    printed: { L: 0.7, dGY: 0.5, W: 154, RX: 110 },
    signsNoteEn: "Take moments about Y so R_Y has no moment. Weight left of Y → ACW; R_X upward at X → CW. Vertical: R_X + R_Y = W.",
    signsNoteZh: "對 Y 取矩使 R_Y 力矩為 0。G 在 Y 左側向下 → 逆時針；X 處向上 R_X → 順時針。鉛直：R_X + R_Y = W。",
    worked: [
      "Take moments about wheel Y (R_Y arm = 0).",
      "R_X(0.7) = 154(0.5)",
      "R_X = 77 / 0.7 = 110 N → D.",
      "Vertical force balance: R_Y = 154 − 110 = 44 N (option A is R_Y, not R_X)."
    ],
    workedZh: [
      "對輪 Y 取矩（R_Y 力臂 = 0）。",
      "R_X(0.7)=154(0.5)",
      "R_X=77/0.7=110 N → D。",
      "鉛直力平衡：R_Y=154−110=44 N（選 A 是 R_Y，不是 R_X）。"
    ],
    trapEn: "Option A (44 N) is the reaction at Y, not X. Do not swap which wheel you take moments about.",
    trapZh: "選 A（44 N）是輪 Y 的反作用力，不是 X。取矩支點不要搞錯。"
  },
  q11: {
    id: "q11",
    page: 5,
    kind: "solveEndForce",
    body: "beam-xy",
    titleEn: "Moment of Force — Beam Equilibrium (Q11)",
    titleZh: "力矩平衡互動模擬：樑的平衡",
    promptEn: "Uniform beam XY of length 1 m weighs 10 N. Pivot at P, 20 cm from X. A force F acts downward at X. Find F and the reaction at P for equilibrium.",
    promptZh: "均勻樑 XY 長 1 m、重 10 N；支於 P（距 X 端 20 cm）。X 端向下施力 F。求平衡時的 F 與 P 處反作用力。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "B",
    options: [
      { id: "A", en: "F = 15 N, R_P = 15 N", zh: "F = 15 N，R_P = 15 N" },
      { id: "B", en: "F = 15 N, R_P = 25 N", zh: "F = 15 N，R_P = 25 N" },
      { id: "C", en: "F = 25 N, R_P = 15 N", zh: "F = 25 N，R_P = 15 N" },
      { id: "D", en: "F = 25 N, R_P = 25 N", zh: "F = 25 N，R_P = 25 N" }
    ],
    // F at X=0; P at 0.2 m; W at mid 0.5 m. F(0.2)=10(0.3)⇒F=15; R_P=F+W=25.
    printed: { L: 1, xP: 0.2, W: 10, F: 15 },
    signsNoteEn: "Take moments about P: F left of P (ACW) balances weight right of P (CW). Vertical: R_P = F + W.",
    signsNoteZh: "對 P 取矩：F 在 P 左側（逆時針）平衡右側樑重（順時針）。鉛直：R_P = F + W。",
    worked: [
      "Uniform beam ⇒ C.G. at midpoint, 50 cm from X ⇒ 30 cm = 0.3 m from P.",
      "Take moments about P: F(0.20) = 10(0.30)",
      "F = 3 / 0.2 = 15 N.",
      "Vertical forces: R_P = F + 10 = 25 N → B."
    ],
    workedZh: [
      "均勻樑 ⇒ 重心在中點，距 X 50 cm ⇒ 距 P 30 cm = 0.3 m。",
      "對 P 取矩：F(0.20)=10(0.30)",
      "F = 3/0.2 = 15 N。",
      "鉛直力平衡：R_P = F+10 = 25 N → B。"
    ],
    trapEn: "Option A keeps F = 15 N but forgets R_P = F + W. Option C swaps the two readings.",
    trapZh: "選 A 求得 F=15 N 卻漏了 R_P=F+W；選 C 把兩個讀數對調。"
  },
  q12: {
    id: "q12",
    page: 5,
    kind: "solveDistance",
    body: "hanging-bar",
    titleEn: "Moment of Force — Find Pivot Distance d (Q12)",
    titleZh: "力矩平衡互動模擬：求支點距離 d",
    promptEn: "Objects P (0.8 kg) and Q (3.2 kg) hang from a uniform 90 cm bar of mass 0.4 kg. Distance from the string holding Q to the pivot is d. Find d for equilibrium.",
    promptZh: "物體 P（0.8 kg）與 Q（3.2 kg）懸於均勻棒（長 90 cm、質量 0.4 kg）。Q 的繩至支點距離為 d。求平衡時的 d。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "C",
    options: [
      { id: "A", en: "13.5 cm", zh: "13.5 cm" },
      { id: "B", en: "18 cm", zh: "18 cm" },
      { id: "C", en: "20.5 cm", zh: "20.5 cm" },
      { id: "D", en: "22.5 cm", zh: "22.5 cm" }
    ],
    // Q at right end; pivot at L−d; P at left; bar C.G. at L/2.
    // 3.2 g d = 0.4 g (0.45−d) + 0.8 g (0.9−d) ⇒ d = 0.205 m = 20.5 cm.
    printed: { L: 0.9, mP: 0.8, mQ: 3.2, mBar: 0.4, d: 0.205, g: 9.81 },
    signsNoteEn: "Cancel g. Moments about the pivot: Q alone on the right (CW); P and the bar C.G. on the left (ACW). Key misprint used (4.5−d); C.G. of a 90 cm bar is 0.45 m.",
    signsNoteZh: "g 可約去。對支點取矩：右側只有 Q（順時針）；左側為 P 與棒重心（逆時針）。印刷 key 誤寫 (4.5−d)；90 cm 棒重心在 0.45 m。",
    worked: [
      "Clockwise moment = anticlockwise moment (g cancels):",
      "3.2 d = 0.4(0.45 − d) + 0.8(0.9 − d)",
      "3.2d = 0.9 − 1.2d ⇒ 4.4d = 0.9 ⇒ d = 0.205 m = 20.5 cm → C."
    ],
    workedZh: [
      "順時針力矩 = 逆時針力矩（約去 g）：",
      "3.2 d = 0.4(0.45 − d) + 0.8(0.9 − d)",
      "3.2d = 0.9 − 1.2d ⇒ 4.4d = 0.9 ⇒ d = 0.205 m = 20.5 cm → C。"
    ],
    trapEn: "Do not use 4.5 − d from the misprinted key — the C.G. is at 0.45 m. Option D (22.5 cm) often comes from putting the bar weight at the wrong place.",
    trapZh: "不要用印刷 key 誤寫的 4.5−d——重心在 0.45 m。選 D（22.5 cm）常見於棒重位置放錯。"
  },
  q13: {
    id: "q13",
    page: 5,
    kind: "dualSupport",
    body: "spring-rod",
    titleEn: "Moment of Force — Spring Balances P & Q (Q13)",
    titleZh: "力矩平衡互動模擬：彈簧秤 P 與 Q",
    promptEn: "A uniform rod of weight 50 N is supported by spring balances P and Q and stays at rest. Distances: 0.2 m (left end→P), 0.5 m (P→Q), 0.3 m (Q→right end). Find readings of P and Q.",
    promptZh: "均勻杆重 50 N，由彈簧秤 P、Q 支承而靜止。距離：左端→P 為 0.2 m，P→Q 為 0.5 m，Q→右端為 0.3 m。求 P、Q 讀數。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: "B",
    options: [
      { id: "A", en: "P = 17 N, Q = 33 N", zh: "P = 17 N，Q = 33 N" },
      { id: "B", en: "P = 20 N, Q = 30 N", zh: "P = 20 N，Q = 30 N" },
      { id: "C", en: "P = 30 N, Q = 20 N", zh: "P = 30 N，Q = 20 N" },
      { id: "D", en: "P = 33 N, Q = 17 N", zh: "P = 33 N，Q = 17 N" }
    ],
    // Rod L=1.0; xP=0.2; xQ=0.7; W at 0.5. About P: 50(0.3)=Q(0.5)⇒Q=30; P=20.
    printed: { L: 1.0, xP: 0.2, xQ: 0.7, W: 50, Q: 30 },
    signsNoteEn: "Take moments about P so P has no moment. Weight is 0.3 m right of P (CW); Q is 0.5 m right (ACW upward). Vertical: P + Q = W.",
    signsNoteZh: "對 P 取矩使 P 力矩為 0。杆重在 P 右側 0.3 m（順時針）；Q 向上在右側 0.5 m（逆時針）。鉛直：P+Q=W。",
    worked: [
      "Take moments about the point under P:",
      "50(0.3) = Q(0.5)",
      "Q = 15 / 0.5 = 30 N.",
      "Balance of forces: P + 30 = 50 ⇒ P = 20 N → B."
    ],
    workedZh: [
      "對 P 下方取矩：",
      "50(0.3)=Q(0.5)",
      "Q=15/0.5=30 N。",
      "力平衡：P+30=50 ⇒ P=20 N → B。"
    ],
    trapEn: "Option C swaps P and Q. Taking moments about the mid-point or mixing the 0.3 m end overhang with the weight arm are common traps.",
    trapZh: "選 C 把 P、Q 對調。對中點取矩，或把右端懸臂 0.3 m 誤當杆重力臂，都是常見錯。"
  },
  q27: {
    id: "q27",
    page: 11,
    kind: "contactRod",
    body: "rod-contact",
    titleEn: "Moment of Force — Rod on Rough Ground (Q27)",
    titleZh: "力矩平衡互動模擬：斜杆與接觸點",
    promptEn: "Uniform rod 1.2 m, weight 50 N, rests at angle θ to the ground. Force F at the free end. Find F (and R) for equilibrium — vertical F, then F perpendicular to the rod.",
    promptZh: "均勻杆長 1.2 m、重 50 N，與地面成 θ。自由端施力 F。求平衡時的 F（與 R）——先鉛直 F，再垂直於杆的 F。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: null,
    options: [],
    // Vertical F: 50(0.6)cosθ = F(1.2)cosθ ⇒ F=25. Perp F: F(1.2)=50(0.6)cosθ.
    printed: { L: 1.2, W: 50, F: 25, theta: 30, fMode: "vertical" },
    signsNoteEn: "Moments about the contact point. Vertical forces use horizontal arms (along-rod × cosθ). Perpendicular F uses arm = full rod length L.",
    signsNoteZh: "對接觸點取矩。鉛直力的力臂是水平距離（沿杆距離 × cosθ）。垂直於杆的 F 力臂為整段杆長 L。",
    worked: [
      "(a) About contact: 50(0.6)cos30° = F(1.2)cos30° ⇒ F = 25 N.",
      "(b) Vertical: R + 25 = 50 ⇒ R = 25 N.",
      "(c) At 50° the cos cancels the same way ⇒ F = 25 N.",
      "(d) Perp F: F(1.2) = 50(0.6)cosθ ⇒ 30°: 21.7 N; 50°: 16.1 N."
    ],
    workedZh: [
      "(a) 對接觸點：50(0.6)cos30° = F(1.2)cos30° ⇒ F = 25 N。",
      "(b) 鉛直：R+25=50 ⇒ R=25 N。",
      "(c) 50° 時 cos 同樣約去 ⇒ F=25 N。",
      "(d) 垂直於杆：F(1.2)=50(0.6)cosθ ⇒ 30°：21.7 N；50°：16.1 N。"
    ],
    trapEn: "In (a)(c) do not drop only one cos — both arms carry cosθ, so F stays 25 N. In (d) only the weight keeps the cos.",
    trapZh: "(a)(c) 不要只消一邊的 cos——兩邊都有 cosθ，故 F 仍是 25 N。(d) 只有杆重保留 cos。"
  },
  q28: {
    id: "q28",
    page: 12,
    kind: "hingedString",
    body: "hinged-rod-string",
    titleEn: "Moment of Force — Hinged Rod & String (Q28)",
    titleZh: "力矩平衡互動模擬：鉸接杆與繩",
    promptEn: "Uniform rod PQ (1 m, 1 kg) hinged at P, 5 kg block at Q, string at Q at 30° to the horizontal. Find T, Ty, total gravity force, hinge force.",
    promptZh: "均勻杆 PQ（1 m、1 kg）鉸於 P，Q 端固定 5 kg，繩於 Q 與水平成 30°。求 T、Ty、總重力、鉸力。",
    forceUnit: "N",
    momentUnit: "N m",
    lengthUnit: "m",
    answerLetter: null,
    options: [],
    // T(0.5)=10(0.5)+50(1)⇒T=110; Ty=55; Fgrav=60; R=95.4 at 3°.
    printed: { L: 1.0, Wrod: 10, Wblock: 50, T: 110, alpha: 30 },
    signsNoteEn: "Moments about hinge P. Moment arm of T is L sinα (=0.5 m). Weights act vertically; hinge also has a vertical component because Ty ≠ total weight.",
    signsNoteZh: "對鉸 P 取矩。T 的力臂是 L sinα（=0.5 m）。重力鉛直；因 Ty ≠ 總重，鉸亦有鉛直分量。",
    worked: [
      "(a) x = PQ sin30° = 0.5 m. About P: T(0.5) = 10(0.5)+50(1) ⇒ T = 110 N.",
      "(b) Ty = 110 sin30° = 55 N.",
      "(c) Total gravity on rod+block: F = 10+50 = 60 N.",
      "(d) Hinge must supply the missing vertical force (Ty ≠ 60 N).",
      "(e) R sinθ + 55 = 60 ⇒ R sinθ = 5; R cosθ = 110 cos30° = 95.2; R = 95.4 N at 3°.",
      "(f) Draw T 110 N at 30°, 10 N at centre, 50 N at Q, hinge 95.4 N at 3°."
    ],
    workedZh: [
      "(a) x = PQ sin30° = 0.5 m。對 P：T(0.5)=10(0.5)+50(1) ⇒ T=110 N。",
      "(b) Ty = 110 sin30° = 55 N。",
      "(c) 杆+塊總重力 F=10+50=60 N。",
      "(d) 鉸須補上鉛直差（Ty ≠ 60 N）。",
      "(e) R sinθ+55=60 ⇒ R sinθ=5；R cosθ=110 cos30°=95.2；R=95.4 N、3°。",
      "(f) 畫：T 110 N@30°、中點 10 N、Q 端 50 N、鉸 95.4 N@3°。"
    ],
    trapEn: "Do not take the moment arm of T as the full 1 m — it is L sin30° = 0.5 m. Part (c) asks for total gravity (60 N), not the hinge force.",
    trapZh: "T 的力臂不是整段 1 m，而是 L sin30°=0.5 m。(c) 問的是總重力 60 N，不是鉸力。"
  }
};

