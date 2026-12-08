/* Question packs for jpfm08 Q6–Q10 moment lab. Numbers locked to solutions.js / ANS. */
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
  }
};
