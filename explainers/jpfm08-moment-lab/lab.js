(function () {
  "use strict";
  var PACKS = window.MOMENT_LAB_PACKS || {};
  var qid = (window.MOMENT_LAB_Q || "q6").toLowerCase();
  var pack = PACKS[qid];
  if (!pack) {
    document.body.innerHTML = "<p style='padding:20px'>Unknown pack: " + qid + "</p>";
    return;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function fmt(v, n) {
    if (n == null) n = Math.abs(v) >= 10 ? 1 : 2;
    var s = Number(v).toFixed(n);
    return s.replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
  }
  function approxPrintF2(v) {
    // Printed option B is 19.3 N while exact is 19.25 — keep internal exact, label with ≈ when close.
    if (Math.abs(v - 19.25) < 1e-6) return "19.25 ≈ 19.3";
    return fmt(v);
  }

  var state = {
    mode: "sandbox",
    lang: "both",
    scenario: clone(pack.printed),
    showReaction: false,
    dsinShown: false, // ADR-0006 true-gravity d sinθ overlay
    inspected: null,
    exploreChoice: null,
    guidedStep: 1,
    guidedAnswers: {},
    practiceInput: "",
    practiceOk: null,
    streak: 0,
    sandbox: makeSandboxDefaults(),
    autoBalance: false,
    teacherHideW: false,
    tilt: 0,
    tiltTarget: 0,
    tiltRaf: 0,
    liveRaf: 0,
    panelsBuilt: { sandbox: false }
  };

  function makeSandboxDefaults() {
    var p = pack.printed;
    if (pack.kind === "netMoment") {
      return { L: p.L, xP: p.xP, W: p.W, F: p.F };
    }
    if (pack.kind === "solveForce") {
      return { L: p.L, dF2: p.dF2, Ws: p.Ws, Wp: p.Wp, F2: p.F2 };
    }
    if (pack.kind === "solveReaction") {
      return { L: p.L, dGY: p.dGY, W: p.W, RX: p.RX };
    }
    if (pack.kind === "solveEndForce") {
      return { L: p.L, xP: p.xP, W: p.W, F: p.F };
    }
    if (pack.kind === "solveDistance") {
      return { L: p.L, mP: p.mP, mQ: p.mQ, mBar: p.mBar, d: p.d, g: p.g || 9.81 };
    }
    if (pack.kind === "dualSupport") {
      return { L: p.L, xP: p.xP, xQ: p.xQ, W: p.W, Q: p.Q };
    }
    if (pack.kind === "contactRod") {
      return { L: p.L, W: p.W, F: p.F, theta: p.theta, fMode: p.fMode || "vertical" };
    }
    if (pack.kind === "hingedString") {
      return { L: p.L, Wrod: p.Wrod, Wblock: p.Wblock, T: p.T, alpha: p.alpha };
    }
    return { L: p.L, xP: p.xP, F14: p.F14, F3: p.F3, W: p.W };
  }


  function balanceNetMoment(sb) {
    // Solve end-load F so ACW = CW when CG and end load sit on opposite sides of P.
    // Fallback: move pivot to the two-force centre so net moment is 0.
    var L = sb.L, xP = sb.xP, W = sb.W, F = sb.F;
    var xCg = L / 2;
    var armCg = xCg - xP; // >0 CG right of P → CW
    var armF = L - xP;    // end load at right end
    if (armCg < -1e-9 && armF > 1e-9) {
      // Classic Q6/Q7 layout: weight left of P (ACW), end load right (CW)
      sb.F = Math.max(0, r1(W * (-armCg) / armF));
      return "F";
    }
    if (armCg > 1e-9 && armF < -1e-9) {
      sb.F = Math.max(0, r1(W * armCg / (-armF)));
      return "F";
    }
    // Same-side or degenerate arms: move P to (W·xCg + F·L) / (W+F)
    var den = W + F;
    if (den > 1e-9) {
      sb.xP = clamp(r1((W * xCg + F * L) / den), 0.2, L - 0.2);
      return "xP";
    }
    return null;
  }

  function applyAutoBalance() {
    if (!state.autoBalance || state.teacherHideW) return;
    if (state.mode !== "sandbox") return;
    if (pack.kind === "solveWeight") {
      var probe = physics();
      state.sandbox.W = Math.max(0, r1(probe.Wreq));
      return;
    }
    if (pack.kind === "solveForce") {
      var probe2 = physics();
      state.sandbox.F2 = probe2.F2req;
      return;
    }
    if (pack.kind === "netMoment") {
      balanceNetMoment(state.sandbox);
      return;
    }
    if (pack.kind === "solveReaction") {
      var probeR = physics();
      state.sandbox.RX = r1(probeR.RXreq);
      return;
    }
    if (pack.kind === "solveEndForce") {
      var probeF = physics();
      state.sandbox.F = r1(probeF.Freq);
      return;
    }
    if (pack.kind === "solveDistance") {
      var probeD = physics();
      state.sandbox.d = r2(probeD.dReq);
      return;
    }
    if (pack.kind === "dualSupport") {
      var probeQ = physics();
      state.sandbox.Q = r1(probeQ.Qreq);
      return;
    }
    if (pack.kind === "contactRod") {
      var probeC = physics();
      state.sandbox.F = r1(probeC.Freq);
      return;
    }
    if (pack.kind === "hingedString") {
      var probeT = physics();
      state.sandbox.T = r1(probeT.Treq);
      return;
    }
  }

  function physics() {
    var src = state.mode === "sandbox" ? state.sandbox : state.scenario;
    if (pack.kind === "netMoment") {
      var L = src.L, xP = src.xP, W = src.W, F = src.F;
      var xCg = L / 2;
      // Moments about P: downward force LEFT of P → ACW; RIGHT of P → CW.
      var armCg = xCg - xP; // >0 CG right of P → CW
      var armF = L - xP;    // end load assumed at right end → CW if >0
      var acw = 0, cw = 0;
      if (armCg < 0) acw += W * (-armCg);
      else cw += W * armCg;
      if (armF > 0) cw += F * armF;
      else acw += F * (-armF);
      acw = r2(acw); cw = r2(cw);
      var net = r2(cw - acw); // >0 CW, <0 ACW
      var R = r2(W + F);
      return {
        kind: "netMoment", L: L, xP: xP, xCg: xCg, W: W, F: F,
        dW: Math.abs(armCg), dF: Math.abs(armF),
        cgSide: armCg < 0 ? "left" : (armCg > 0 ? "right" : "on"),
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 1e-6, R: R,
        dir: net > 1e-6 ? "CW" : (net < -1e-6 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "solveForce") {
      var L = src.L, dF2 = src.dF2, Ws = src.Ws, Wp = src.Wp;
      var F2req = (Ws * (L / 2) + Wp * L) / dF2;
      F2req = r2(F2req);
      var F2 = state.mode === "sandbox" ? src.F2 : (state.mode === "explore" && src.F2 != null ? src.F2 : F2req);
      // Explore: allow trial F2 stored on scenario.F2Trial
      if (state.mode === "explore" && src.F2Trial != null) F2 = src.F2Trial;
      if (state.mode === "guided" || state.mode === "practice") F2 = F2req;
      var cw = r2(Ws * (L / 2) + Wp * L); // weights about F1 (CW if stick to the right)
      var acw = r2(F2 * dF2);             // F2 up about F1 → ACW
      var net = r2(cw - acw);
      var F1 = r2(F2 - Ws - Wp); // F2 up; Ws,Wp,F1 down → F1 = F2 − Ws − Wp
      return {
        kind: "solveForce", L: L, dF2: dF2, Ws: Ws, Wp: Wp,
        F2: F2, F2req: F2req, F1: F1, acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.05, R: 0,
        dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "solveReaction") {
      // Moments about Y (right wheel). G is dGY left of Y; X is L left of Y.
      var L = src.L, dGY = src.dGY, W = src.W;
      dGY = clamp(dGY, 0.05, Math.max(0.05, L - 0.05));
      var xG = L - dGY; // from X
      var RXreq = L > 1e-9 ? r2(W * dGY / L) : 0;
      var RYreq = r2(W - RXreq);
      var RX = src.RX != null ? src.RX : RXreq;
      if (state.autoBalance && state.mode === "sandbox") {
        RX = r1(RXreq);
        state.sandbox.RX = RX;
        state.sandbox.dGY = dGY;
      }
      var RY = r2(W - RX);
      var acw = r2(W * dGY);   // weight about Y
      var cw = r2(RX * L);     // R_X about Y
      var net = r2(cw - acw);
      return {
        kind: "solveReaction", L: L, dGY: dGY, xG: xG, xP: L, W: W,
        RX: RX, RY: RY, RXreq: RXreq, RYreq: RYreq,
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.05, R: r2(RX + RY),
        dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "solveEndForce") {
      // Q11: F↓ at X=0, pivot at xP, weight at L/2. Moments about P.
      var L = src.L, xP = src.xP, W = src.W;
      xP = clamp(xP, 0.05, Math.max(0.05, L - 0.05));
      var xCg = L / 2;
      var dF = xP;               // F left of P
      var dW = xCg - xP;         // W right of P when xP < L/2
      var Freq = (dF > 1e-9 && dW > 0) ? r2(W * dW / dF) : 0;
      var F = src.F != null ? src.F : Freq;
      if (state.autoBalance && state.mode === "sandbox") {
        F = r1(Freq);
        state.sandbox.F = F;
        state.sandbox.xP = xP;
      }
      var acw = r2(F * dF);
      var cw = r2(W * Math.max(0, dW));
      if (dW < 0) { // pivot past midpoint: weight left of P → ACW
        acw = r2(F * dF + W * (-dW));
        cw = 0;
      }
      var net = r2(cw - acw);
      var R = r2(F + W);
      return {
        kind: "solveEndForce", L: L, xP: xP, xCg: xCg, W: W, F: F, Freq: Freq,
        dF: Math.abs(dF), dW: Math.abs(dW), R: R,
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.05,
        dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "solveDistance") {
      // Q12: P at left (mP), Q at right (mQ), bar mBar, pivot at L−d. Solve d.
      var L = src.L, mP = src.mP, mQ = src.mQ, mBar = src.mBar, g = src.g || 9.81;
      var d = src.d != null ? src.d : 0.205;
      d = clamp(d, 0.05, Math.max(0.05, L - 0.05));
      // Required d from  mQ*d = mBar*(L/2 − d) + mP*(L − d)  (g cancels; L/2−d = 0.45−d when L=0.9)
      // mQ d + mBar d + mP d = mBar*(L/2) + mP*L
      var dReq = (mBar * (L / 2) + mP * L) / (mQ + mBar + mP);
      dReq = Math.round(dReq * 1000) / 1000; // printed 0.205 m
      if (state.autoBalance && state.mode === "sandbox") {
        d = dReq;
        state.sandbox.d = d;
      }
      var WP = r2(mP * g), WQ = r2(mQ * g), WBar = r2(mBar * g);
      var xPivot = L - d;
      var xCg = L / 2;
      var armP = xPivot;          // P at 0
      var armBar = xPivot - xCg;  // >0 ⇒ CG left of pivot → ACW
      var armQ = d;              // Q at L
      var acw = r2(WP * armP + WBar * Math.max(0, armBar));
      var cw = r2(WQ * armQ);
      if (armBar < 0) { // CG right of pivot
        cw = r2(WQ * armQ + WBar * (-armBar));
        acw = r2(WP * armP);
      }
      var net = r2(cw - acw);
      return {
        kind: "solveDistance", L: L, mP: mP, mQ: mQ, mBar: mBar, g: g,
        d: d, dReq: dReq, xP: xPivot, xCg: xCg,
        WP: WP, WQ: WQ, WBar: WBar,
        armP: armP, armBar: Math.abs(armBar), armQ: armQ,
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(d - dReq) < 0.002 || Math.abs(net) < 0.15,
        dir: net > 0.15 ? "CW" : (net < -0.15 ? "ACW" : "BAL"),
        R: 0
      };
    }
    if (pack.kind === "dualSupport") {
      // Q13: spring balances P (left) & Q (right). Moments about P → solve Q.
      var L = src.L, xP = src.xP, xQ = src.xQ, W = src.W;
      xP = clamp(xP, 0.05, L - 0.1);
      xQ = clamp(xQ, xP + 0.05, L - 0.05);
      var xCg = L / 2;
      var dW = xCg - xP;   // weight right of P
      var dQ = xQ - xP;    // Q right of P
      var Qreq = dQ > 1e-9 ? r2(W * dW / dQ) : 0;
      var Preq = r2(W - Qreq);
      var Q = src.Q != null ? src.Q : Qreq;
      if (state.autoBalance && state.mode === "sandbox") {
        Q = r1(Qreq);
        state.sandbox.Q = Q;
        state.sandbox.xP = xP;
        state.sandbox.xQ = xQ;
      }
      var P = r2(W - Q);
      // Moments about P: weight CW, Q up → ACW
      var cw = r2(W * dW);
      var acw = r2(Q * dQ);
      var net = r2(cw - acw);
      return {
        kind: "dualSupport", L: L, xP: xP, xQ: xQ, xCg: xCg, W: W,
        P: P, Q: Q, Preq: Preq, Qreq: Qreq,
        dW: dW, dQ: dQ, overhangL: xP, span: dQ, overhangR: L - xQ,
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.05, R: r2(P + Q),
        dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "contactRod") {
      // Q27: inclined rod, moments about contact.
      // Vertical F: 50(0.6)cosθ = F(1.2)cosθ ⇒ F = W/2.
      // Perp F: F·L = W·(L/2)·cosθ.
      var L = src.L, W = src.W, theta = src.theta != null ? src.theta : 30;
      theta = clamp(theta, 5, 80);
      var fMode = src.fMode === "perp" ? "perp" : "vertical";
      var cos = Math.cos(theta * Math.PI / 180);
      var armW = (L / 2) * cos;
      var armF = fMode === "vertical" ? (L * cos) : L;
      // Perp ANS prints 1 d.p. (21.7 / 16.1); vertical is exact W/2.
      var Freq = armF > 1e-9 ? r1(W * armW / armF) : 0;
      if (fMode === "vertical") Freq = r1(W / 2);
      var F = src.F != null ? src.F : Freq;
      if (state.autoBalance && state.mode === "sandbox") {
        F = r1(Freq);
        state.sandbox.F = F;
        state.sandbox.theta = theta;
        state.sandbox.fMode = fMode;
      }
      var Fv = fMode === "vertical" ? F : (F * cos);
      var Rreq = r2(W - (fMode === "vertical" ? Freq : (Freq * cos)));
      var R = r2(W - Fv);
      var cw = r2(W * armW);
      var acw = r2(F * armF);
      var net = r2(cw - acw);
      return {
        kind: "contactRod", L: L, W: W, F: F, Freq: Freq, theta: theta, fMode: fMode,
        cos: cos, armW: armW, armF: armF, Fv: Fv, R: R, Rreq: Rreq,
        xP: 0, acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.08,
        dir: net > 0.08 ? "CW" : (net < -0.08 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "hingedString") {
      // Q28: horizontal rod + string at alpha. Moments about P.
      var L = src.L, Wrod = src.Wrod, Wblock = src.Wblock;
      var alpha = src.alpha != null ? src.alpha : 30;
      alpha = clamp(alpha, 5, 85);
      var sinA = Math.sin(alpha * Math.PI / 180);
      var cosA = Math.cos(alpha * Math.PI / 180);
      var armT = L * sinA;
      var Treq = armT > 1e-9 ? r2((Wrod * (L / 2) + Wblock * L) / armT) : 0;
      var T = src.T != null ? src.T : Treq;
      if (state.autoBalance && state.mode === "sandbox") {
        T = r1(Treq);
        state.sandbox.T = T;
        state.sandbox.alpha = alpha;
      }
      var Ty = r2(T * sinA);
      var Tx = r2(T * cosA);
      var Fgrav = r2(Wrod + Wblock);
      var Ry = r2(Fgrav - Ty);
      var Rx = r2(Tx);
      var Rmag = r2(Math.sqrt(Rx * Rx + Ry * Ry));
      var Rdeg = Math.abs(Rx) > 1e-9 ? r1(Math.atan2(Math.abs(Ry), Math.abs(Rx)) * 180 / Math.PI) : 90;
      var cw = r2(Wrod * (L / 2) + Wblock * L);
      var acw = r2(T * armT);
      var net = r2(cw - acw);
      return {
        kind: "hingedString", L: L, Wrod: Wrod, Wblock: Wblock, W: Fgrav,
        T: T, Treq: Treq, alpha: alpha, armT: armT, Ty: Ty, Tx: Tx,
        Fgrav: Fgrav, Rx: Rx, Ry: Ry, R: Rmag, Rdeg: Rdeg,
        xP: 0, xCg: L / 2,
        acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 0.15,
        dir: net > 0.15 ? "CW" : (net < -0.15 ? "ACW" : "BAL")
      };
    }
    // solveWeight (Q9), L in ℓ units
    var L = src.L, xP = src.xP, F14 = src.F14, F3 = src.F3;
    var xCg = L / 2;
    var d14 = xP;
    var dW = xCg - xP;
    var d3 = L - xP;
    var Wreq = r2((F14 * d14 - F3 * d3) / dW);
    var W = src.W;
    if (state.mode === "sandbox" && state.teacherHideW && state.sandbox._testedW == null) {
      W = Wreq; // hidden from labels but physics uses required for meter honesty? No — hide means unknown; show imbalance only after guess.
      // Keep W as slider-hidden; use 0 for visual "?" until tested — actually Q4 uses null tested then equation with required. Simpler: use Wreq for balance display of meters only when auto; else use sandbox W.
      W = state.sandbox.W;
    }
    if (state.autoBalance && state.mode === "sandbox" && !state.teacherHideW) {
      W = Math.max(0, r1(Wreq));
      state.sandbox.W = W;
    }
    var acw = r2(F14 * d14);
    var cw = r2(W * dW + F3 * d3);
    var net = r2(cw - acw);
    return {
      kind: "solveWeight", L: L, xP: xP, xCg: xCg, F14: F14, F3: F3, W: W, Wreq: Wreq,
      d14: d14, dW: dW, d3: d3, acw: acw, cw: cw, net: net,
      balanced: Math.abs(net) < 0.05, R: r2(F14 + W + F3),
      dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL"),
      hideW: state.mode === "sandbox" && state.teacherHideW
    };
  }

  var root = document.getElementById("app");
  root.innerHTML = [
    '<div class="topbar">',
    '  <div><span class="brand-title" id="titleEn"></span><span class="brand-zh zh" id="titleZh"></span></div>',
    '  <div class="mode-tabs" role="tablist" aria-label="Sandbox only">',
    '    <span class="mode-tab on" id="tabSandboxLabel" style="cursor:default">Sandbox <span class="zh">自訂實驗</span></span>',
    '    <button type="button" class="lang-btn on" data-lang="both">EN + 繁中</button>',
    '    <button type="button" class="lang-btn" data-lang="en">EN</button>',
    '    <button type="button" class="lang-btn" data-lang="zh">繁中</button>',
    '    <button type="button" class="dsin-btn" id="btnDsin" aria-pressed="false" title="Show or hide d sinθ moment arms (true gravity)">Show d sinθ <span class="zh">顯示 d sinθ</span></button>',
    '  </div>',
    '</div>',
    '<div class="main">',
    '  <div class="col-left">',
    '    <div class="card q-card"><div class="q-num" id="qNum"></div><div style="min-width:0">',
    '      <div id="qPromptEn"></div><div class="zh-block" id="qPromptZh"></div>',
    '      <div class="status-row"><span class="pill" id="statusPill">—</span><span class="pill warn" id="trapPill"></span></div>',
    '    </div></div>',
    '    <div class="card"><svg id="simSvg" viewBox="0 0 760 340" xmlns="http://www.w3.org/2000/svg"></svg>',
    '      <div class="inspector" style="margin-top:8px" id="inspBar"></div>',
    '      <div class="insp-detail" id="inspDetail"></div>',
    '    </div>',
    '    <div class="card"><h2>Moment Balance & Synced Equation <span class="zh">力矩錶與算式聯動</span></h2>',
    '      <div class="cmp-bar" id="cmpBar">',
    '        <div class="cmp-labels" id="cmpLabels">',
    '          <div class="cmp-lbl acw" id="cmpLblAcw">↺ ACW <span class="zh">逆時針</span> <span id="cmpValAcw">0</span></div>',
    '          <div class="cmp-lbl cw" id="cmpLblCw"><span id="cmpValCw">0</span> ↻ CW <span class="zh">順時針</span></div>',
    '        </div>',
    '        <div class="cmp-plot" id="cmpPlot" role="img" aria-label="Counterclockwise vs clockwise moment compare bar">',
    '          <div class="cmp-baseline" aria-hidden="true"></div>',
    '          <div class="cmp-side cmp-side-acw"><div class="cmp-fill cmp-fill-acw" id="cmpFillAcw" style="width:100%;"></div></div>',
    '          <div class="cmp-side cmp-side-cw"><div class="cmp-fill cmp-fill-cw" id="cmpFillCw" style="width:100%;"></div></div>',
    '          <div class="cmp-spine" aria-hidden="true"></div>',
    '        </div>',
    '        <div class="cmp-caption"><span class="cmp-en">Bar length = force × distance</span> <span class="zh">力矩條長度 = 力 × 距離</span></div>',
    '        <div class="cmp-state" id="cmpState" aria-live="polite">—</div>',
    '      </div>',
    '      <div class="eq-box" id="eqBox" style="margin-top:8px"></div>',
    '    </div>',
    '  </div>',
    '  <div class="col-right">',
    '    <div class="card panel" id="panelSandbox"></div>',
    '    <p class="cap" id="capNote"></p>',
    '  </div>',
    '</div>'
  ].join("\n");

  var el = {
    titleEn: document.getElementById("titleEn"),
    titleZh: document.getElementById("titleZh"),
    qNum: document.getElementById("qNum"),
    qPromptEn: document.getElementById("qPromptEn"),
    qPromptZh: document.getElementById("qPromptZh"),
    statusPill: document.getElementById("statusPill"),
    trapPill: document.getElementById("trapPill"),
    svg: document.getElementById("simSvg"),
    inspBar: document.getElementById("inspBar"),
    inspDetail: document.getElementById("inspDetail"),
    cmpBar: document.getElementById("cmpBar"),
    cmpLabels: document.getElementById("cmpLabels"),
    cmpLblAcw: document.getElementById("cmpLblAcw"),
    cmpLblCw: document.getElementById("cmpLblCw"),
    cmpValAcw: document.getElementById("cmpValAcw"),
    cmpValCw: document.getElementById("cmpValCw"),
    cmpFillAcw: document.getElementById("cmpFillAcw"),
    cmpFillCw: document.getElementById("cmpFillCw"),
    cmpState: document.getElementById("cmpState"),
    eqBox: document.getElementById("eqBox"),
    panelSandbox: document.getElementById("panelSandbox"),
    capNote: document.getElementById("capNote")
  };

  el.titleEn.textContent = pack.titleEn;
  el.titleZh.textContent = " / " + pack.titleZh;
  el.qNum.textContent = pack.id.toUpperCase();
  el.qPromptEn.textContent = pack.promptEn;
  el.qPromptZh.textContent = pack.promptZh;
  el.trapPill.textContent = "⚠ " + (pack.trapEn.length > 42 ? "Trap / 常見陷阱" : pack.trapEn);
  el.trapPill.title = pack.trapEn + " | " + pack.trapZh;
  el.capNote.innerHTML = pack.signsNoteEn + '<span class="zh-block">' + pack.signsNoteZh + "</span>";

  // Sandbox-only: Explore / Step-by-Step / Variation tabs removed (Q4 parity).
  function applyLang(lang) {
    state.lang = lang || "both";
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-lang") === state.lang);
    });
    document.body.classList.remove("lang-en", "lang-zh");
    if (state.lang === "en") document.body.classList.add("lang-en");
    if (state.lang === "zh") document.body.classList.add("lang-zh");
    try { localStorage.setItem("jpfm08-moment-lab-lang", state.lang); } catch (e) {}
  }
  try {
    var savedLang = localStorage.getItem("jpfm08-moment-lab-lang");
    if (savedLang === "en" || savedLang === "zh" || savedLang === "both") applyLang(savedLang);
  } catch (e) {}
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"));
    });
  });

  var btnDsin = document.getElementById("btnDsin");
  if (btnDsin) {
    btnDsin.addEventListener("click", function () {
      state.dsinShown = !state.dsinShown;
      btnDsin.classList.toggle("on", state.dsinShown);
      btnDsin.setAttribute("aria-pressed", state.dsinShown ? "true" : "false");
      btnDsin.innerHTML = state.dsinShown
        ? 'Hide d sinθ <span class="zh">隱藏 d sinθ</span>'
        : 'Show d sinθ <span class="zh">顯示 d sinθ</span>';
      renderSvg(physics());
    });
  }

  function mapX(x, L) {
    var left = 70, right = 690;
    return left + (x / L) * (right - left);
  }

  function updateTiltTarget(phys) { setTiltTarget(phys); }
  function stepSpring() {
    var k = 0.18;
    state.tilt += (state.tiltTarget - state.tilt) * k;
    if (Math.abs(state.tiltTarget - state.tilt) < 0.05) {
      state.tilt = state.tiltTarget;
      state.tiltRaf = 0;
    } else {
      state.tiltRaf = requestAnimationFrame(stepSpring);
    }
    // Re-render SVG only (cheap path): call renderSvg with last phys via physics()
    renderSvg(physics());
  }

  function hilite(id) {
    return state.inspected === id ? ' filter="url(#glow)"' : "";
  }

  function worldPoint(localX, localY, pivotX, pivotY, tiltDeg) {
    var rad = tiltDeg * Math.PI / 180;
    var dx = localX - pivotX;
    var dy = localY - pivotY;
    return {
      x: pivotX + dx * Math.cos(rad) - dy * Math.sin(rad),
      y: pivotY + dx * Math.sin(rad) + dy * Math.cos(rad)
    };
  }

  function renderSvg(phys) {
    var L = phys.L;
    var y = 155;
    var tilt = state.tilt;
    // Default viewBox for Q4/Q6–Q13 / Q28; contactRod raises height in its branch only.
    if (el.svg && pack.kind !== "contactRod") el.svg.setAttribute("viewBox", "0 0 760 340");
    var pivotX = pack.kind === "solveForce" ? mapX(0, L)
      : (pack.kind === "solveReaction" ? mapX(L, L)
        : (pack.kind === "dualSupport" ? mapX(phys.xP, L)
          : (pack.kind === "contactRod" || pack.kind === "hingedString" ? mapX(0, L)
            : mapX(phys.xP != null ? phys.xP : 0, L))));
    var parts = [];
    parts.push('<defs>');
    parts.push('<marker id="arrowDown" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#1f2933"/></marker>');
    parts.push('<filter id="glow"><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#1d4ed8" flood-opacity="0.85"/></filter>');
    parts.push('</defs>');
    parts.push('<text x="24" y="28" font-size="13" fill="#62748a">' + pack.id.toUpperCase() + ' · ' + (pack.body || pack.kind) + '</text>');
    if (state.dsinShown) {
      // Q27/Q28: keep legend clear of inclined rod / string overlays (Q4–Q13 unchanged).
      if (pack.kind === "contactRod") {
        parts.push('<text x="400" y="48" font-size="11" fill="#475569">θ = ground∠ · vertical F ⇒ arm = L cosθ (ANS)</text>');
      } else if (pack.kind === "hingedString") {
        parts.push('<text x="24" y="48" font-size="11" fill="#475569">level rod · d sinθ = d for weights · T uses L sinα</text>');
      } else {
        parts.push('<text x="24" y="48" font-size="11" fill="#475569">θ = ∠(F, body) · level → d sinθ = d · ANS still uses along-body d</text>');
      }
    }

    // Rotating body only (ADR-0006): forces / LoA / arms stay in world space
    parts.push('<g transform="rotate(' + tilt.toFixed(2) + ' ' + pivotX + ' ' + y + ')">');

    var forceSpecs = []; // {id, localX, label, color, up, ansD}

    if (pack.kind === "solveForce") {
      var xF1 = mapX(0, L), xF2 = mapX(phys.dF2, L), xS = mapX(L / 2, L), xP = mapX(L, L);
      var x0 = xF1, x1 = xP;
      parts.push('<rect x="' + x0 + '" y="' + (y - 4) + '" width="' + (x1 - x0) + '" height="8" rx="3" fill="#94a3b8" stroke="#475569"/>');
      parts.push('<rect x="' + (xP - 6) + '" y="' + (y - 22) + '" width="18" height="36" rx="3" fill="#1e293b" stroke="#0f172a"' + hilite("Wp") + '/>');
      parts.push('<rect x="' + (xP - 2) + '" y="' + (y - 16) + '" width="10" height="16" rx="1" fill="#38bdf8"/>');
      parts.push('<text x="' + (xP + 22) + '" y="' + (y - 8) + '" font-size="12" fill="#64748b">phone</text>');
      parts.push('<rect x="' + (xF1 - 2) + '" y="' + (y - 10) + '" width="' + (xF2 - xF1 + 8) + '" height="20" rx="4" fill="#fde68a" fill-opacity="0.55" stroke="#b45309" stroke-dasharray="3 2"/>');
      parts.push(dim(xF1, xF2, y - 58, fmt(phys.dF2) + ' m'));
      parts.push(dim(xF1, xP, y + 86, fmt(phys.L) + ' m'));
      parts.push('<text x="' + xS + '" y="' + (y - 18) + '" text-anchor="middle" font-size="11" fill="#0f766e">stick C.G.</text>');
      forceSpecs.push({ id: "F1", localX: xF1, label: "F₁ ↓", color: "#334155", up: false, ansD: 0 });
      forceSpecs.push({ id: "F2", localX: xF2, label: "F₂ ↑ " + fmt(phys.F2) + " N", color: "#1d4ed8", up: true, ansD: phys.dF2 });
      forceSpecs.push({ id: "Ws", localX: xS, label: phys.Ws + " N", color: "#0f766e", up: false, ansD: L / 2 });
      forceSpecs.push({ id: "Wp", localX: xP, label: phys.Wp + " N", color: "#b45309", up: false, ansD: L });
    } else if (pack.kind === "netMoment") {
      var x0 = mapX(0, L), x1 = mapX(L, L);
      var beamH = pack.printed.ruleTicks ? 14 : 16;
      parts.push('<rect x="' + x0 + '" y="' + (y - beamH / 2) + '" width="' + (x1 - x0) + '" height="' + beamH + '" rx="3" fill="#cbd5e1" stroke="#64748b"/>');
      if (pack.printed.ruleTicks) {
        for (var cm = 0; cm <= 100; cm += 10) {
          var xx = mapX(cm / 100 * L, L);
          var major = cm % 50 === 0;
          parts.push('<line x1="' + xx + '" y1="' + (y - beamH / 2) + '" x2="' + xx + '" y2="' + (y - beamH / 2 + (major ? 10 : 6)) + '" stroke="#475569" stroke-width="' + (major ? 1.6 : 1) + '"/>');
          if (major) parts.push('<text x="' + xx + '" y="' + (y - beamH / 2 - 4) + '" text-anchor="middle" font-size="10" fill="#64748b">' + cm + '</text>');
        }
      }
      var xCg = mapX(phys.xCg, L), xF = mapX(L, L), xPv = mapX(phys.xP, L);
      var leftArm = phys.xP;
      var rightArm = phys.L - phys.xP;
      if (pack.printed.ruleTicks) {
        parts.push(dim(x0, xPv, y - 52, Math.round(leftArm * 100) + ' cm'));
        parts.push(dim(xPv, x1, y + 78, Math.round(rightArm * 100) + ' cm (= ' + fmt(rightArm) + ' m)'));
      } else {
        parts.push(dim(x0, xPv, y - 52, fmt(leftArm) + ' ' + pack.lengthUnit));
        parts.push(dim(xPv, x1, y - 52, fmt(rightArm) + ' ' + pack.lengthUnit));
      }
      parts.push('<text x="' + xCg + '" y="' + (y - 18) + '" text-anchor="middle" font-size="12" fill="#0f766e">C.G.</text>');
      if (pack.printed.ruleTicks && (state.inspected === "F" || state.guidedStep >= 2)) {
        parts.push('<rect x="' + ((xPv + xF) / 2 - 70) + '" y="' + (y + 96) + '" width="140" height="22" rx="6" fill="#ffedd5" stroke="#fdba74"/>');
        parts.push('<text x="' + ((xPv + xF) / 2) + '" y="' + (y + 111) + '" text-anchor="middle" font-size="11" fill="#9a3412">30 cm = 0.3 m</text>');
      }
      forceSpecs.push({ id: "W", localX: xCg, label: phys.W + " " + pack.forceUnit, color: "#0f766e", up: false, ansD: phys.dW });
      forceSpecs.push({ id: "F", localX: xF, label: phys.F + " " + pack.forceUnit, color: "#b45309", up: false, ansD: phys.dF });
    } else if (pack.kind === "solveReaction") {
      // Supermarket trolley — readable silhouette; wheels X (left) / Y (right)
      var xX = mapX(0, L), xY = mapX(L, L), xG = mapX(phys.xG, L);
      var groundY = y + 28;
      var basketTop = y - 48;
      var basketBot = y - 6;
      parts.push('<path d="M ' + (xX - 18) + ' ' + basketBot +
        ' L ' + (xX - 8) + ' ' + basketTop +
        ' L ' + (xY + 10) + ' ' + basketTop +
        ' L ' + (xY + 22) + ' ' + basketBot +
        ' Z" fill="#dbe4f0" stroke="none"/>');
      parts.push('<path d="M ' + (xX - 18) + ' ' + basketBot +
        ' L ' + (xX - 8) + ' ' + basketTop +
        ' L ' + (xY + 10) + ' ' + basketTop +
        ' L ' + (xY + 22) + ' ' + basketBot +
        ' Z" fill="none" stroke="#475569" stroke-width="2"/>');
      parts.push('<line x1="' + (xX - 2) + '" y1="' + (basketTop + 10) + '" x2="' + (xY + 4) + '" y2="' + (basketTop + 10) + '" stroke="#94a3b8" stroke-width="1"/>');
      parts.push('<line x1="' + (xX + 4) + '" y1="' + (basketTop + 22) + '" x2="' + (xY + 8) + '" y2="' + (basketTop + 22) + '" stroke="#94a3b8" stroke-width="1"/>');
      parts.push('<path d="M ' + (xX - 8) + ' ' + basketTop + ' L ' + (xX - 36) + ' ' + (basketTop - 18) +
        ' L ' + (xX - 44) + ' ' + (basketTop - 10) + '" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>');
      parts.push('<line x1="' + xX + '" y1="' + y + '" x2="' + xY + '" y2="' + y + '" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>');
      parts.push('<circle cx="' + xX + '" cy="' + groundY + '" r="16" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>');
      parts.push('<circle cx="' + xX + '" cy="' + groundY + '" r="6" fill="#94a3b8"/>');
      parts.push('<circle cx="' + xY + '" cy="' + groundY + '" r="16" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>');
      parts.push('<circle cx="' + xY + '" cy="' + groundY + '" r="6" fill="#94a3b8"/>');
      parts.push('<text x="' + xX + '" y="' + (groundY + 34) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">X</text>');
      parts.push('<text x="' + xY + '" y="' + (groundY + 34) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#b45309">Y</text>');
      parts.push('<line x1="40" y1="' + (groundY + 16) + '" x2="720" y2="' + (groundY + 16) + '" stroke="#94a3b8" stroke-width="2"/>');
      parts.push('<circle cx="' + xG + '" cy="' + (y - 28) + '" r="5" fill="#0f766e" stroke="#fff" stroke-width="1.5"/>');
      parts.push('<text x="' + xG + '" y="' + (y - 38) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0f766e">G</text>');
      parts.push(dim(xX, xY, groundY + 52, fmt(phys.L) + ' m'));
      parts.push(dim(xG, xY, y + 58, fmt(phys.dGY) + ' m'));
      forceSpecs.push({ id: "W", localX: xG, label: fmt(phys.W) + " N", color: "#0f766e", up: false, ansD: phys.dGY });
      forceSpecs.push({ id: "RX", localX: xX, label: "R_X=" + fmt(phys.RX) + " N", color: "#1d4ed8", up: true, ansD: phys.L });
      forceSpecs.push({ id: "RY", localX: xY, label: "R_Y=" + fmt(phys.RY) + " N", color: "#b45309", up: true, ansD: 0 });
    } else if (pack.kind === "solveEndForce") {
      // Q11 beam XY — F at X, pivot P, weight at mid
      var x0 = mapX(0, L), x1 = mapX(L, L);
      var xPv = mapX(phys.xP, L), xCg = mapX(phys.xCg, L);
      parts.push('<rect x="' + x0 + '" y="' + (y - 8) + '" width="' + (x1 - x0) + '" height="16" rx="3" fill="#cbd5e1" stroke="#64748b"/>');
      parts.push('<text x="' + x0 + '" y="' + (y + 36) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">X</text>');
      parts.push('<text x="' + x1 + '" y="' + (y + 36) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">Y</text>');
      parts.push(dim(x0, xPv, y - 52, fmt(phys.xP * 100, 0) + ' cm'));
      parts.push(dim(x0, x1, y + 86, fmt(phys.L) + ' m'));
      parts.push('<text x="' + xCg + '" y="' + (y - 18) + '" text-anchor="middle" font-size="12" fill="#0f766e">C.G.</text>');
      forceSpecs.push({ id: "F", localX: x0, label: "F=" + fmt(phys.F) + " N", color: "#b45309", up: false, ansD: phys.dF });
      forceSpecs.push({ id: "W", localX: xCg, label: fmt(phys.W) + " N", color: "#0f766e", up: false, ansD: phys.dW });
      if (state.showReaction) {
        forceSpecs.push({ id: "R", localX: xPv, label: "R_P=" + fmt(phys.R) + " N", color: "#7c3aed", up: true, ansD: 0 });
      }
    } else if (pack.kind === "solveDistance") {
      // Q12 hanging bar — P left, Q right, pivot at L−d
      var x0 = mapX(0, L), x1 = mapX(L, L);
      var xPv = mapX(phys.xP, L), xCg = mapX(phys.xCg, L);
      parts.push('<rect x="' + x0 + '" y="' + (y - 7) + '" width="' + (x1 - x0) + '" height="14" rx="3" fill="#94a3b8" stroke="#475569"/>');
      // hanging masses
      parts.push('<rect x="' + (x0 - 16) + '" y="' + (y + 28) + '" width="32" height="28" rx="3" fill="#fdba74" stroke="#b45309"/>');
      parts.push('<line x1="' + x0 + '" y1="' + (y + 7) + '" x2="' + x0 + '" y2="' + (y + 28) + '" stroke="#334155" stroke-width="2"/>');
      parts.push('<text x="' + x0 + '" y="' + (y + 47) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#7c2d12">P</text>');
      parts.push('<rect x="' + (x1 - 16) + '" y="' + (y + 28) + '" width="32" height="28" rx="3" fill="#fdba74" stroke="#b45309"/>');
      parts.push('<line x1="' + x1 + '" y1="' + (y + 7) + '" x2="' + x1 + '" y2="' + (y + 28) + '" stroke="#334155" stroke-width="2"/>');
      parts.push('<text x="' + x1 + '" y="' + (y + 47) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#7c2d12">Q</text>');
      parts.push(dim(x0, x1, y - 58, Math.round(phys.L * 100) + ' cm'));
      parts.push(dim(xPv, x1, y - 36, 'd=' + fmt(phys.d * 100, 1) + ' cm'));
      parts.push('<text x="' + xCg + '" y="' + (y - 16) + '" text-anchor="middle" font-size="11" fill="#0f766e">bar C.G.</text>');
      forceSpecs.push({ id: "P", localX: x0, label: fmt(phys.mP) + " kg", color: "#0f766e", up: false, ansD: phys.armP });
      forceSpecs.push({ id: "Wbar", localX: xCg, label: fmt(phys.mBar) + " kg", color: "#1d4ed8", up: false, ansD: phys.armBar });
      forceSpecs.push({ id: "Q", localX: x1, label: fmt(phys.mQ) + " kg", color: "#b45309", up: false, ansD: phys.armQ });
    } else if (pack.kind === "dualSupport") {
      // Q13 rod + spring balances P & Q from ceiling
      var x0 = mapX(0, L), x1 = mapX(L, L);
      var xPs = mapX(phys.xP, L), xQs = mapX(phys.xQ, L), xCg = mapX(phys.xCg, L);
      parts.push('<line x1="40" y1="42" x2="720" y2="42" stroke="#334155" stroke-width="3"/>');
      for (var hx = 50; hx < 720; hx += 14) {
        parts.push('<line x1="' + hx + '" y1="42" x2="' + (hx - 8) + '" y2="54" stroke="#64748b" stroke-width="1"/>');
      }
      // spring boxes
      function springBox(x, tag) {
        parts.push('<line x1="' + x + '" y1="42" x2="' + x + '" y2="' + (y - 50) + '" stroke="#475569" stroke-width="2"/>');
        parts.push('<rect x="' + (x - 22) + '" y="' + (y - 50) + '" width="44" height="36" rx="4" fill="#f8fafc" stroke="#1e293b" stroke-width="1.6"/>');
        parts.push('<line x1="' + (x - 14) + '" y1="' + (y - 40) + '" x2="' + (x + 14) + '" y2="' + (y - 40) + '" stroke="#94a3b8"/>');
        parts.push('<line x1="' + (x - 14) + '" y1="' + (y - 32) + '" x2="' + (x + 14) + '" y2="' + (y - 32) + '" stroke="#94a3b8"/>');
        parts.push('<line x1="' + (x - 14) + '" y1="' + (y - 24) + '" x2="' + (x + 14) + '" y2="' + (y - 24) + '" stroke="#94a3b8"/>');
        parts.push('<text x="' + x + '" y="' + (y - 56) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">' + tag + '</text>');
        parts.push('<line x1="' + x + '" y1="' + (y - 14) + '" x2="' + x + '" y2="' + y + '" stroke="#475569" stroke-width="2"/>');
      }
      springBox(xPs, "P");
      springBox(xQs, "Q");
      parts.push('<rect x="' + x0 + '" y="' + (y - 6) + '" width="' + (x1 - x0) + '" height="12" rx="2" fill="#1e293b" stroke="#0f172a"/>');
      parts.push(dim(x0, xPs, y + 72, fmt(phys.overhangL) + ' m'));
      parts.push(dim(xPs, xQs, y + 72, fmt(phys.span) + ' m'));
      parts.push(dim(xQs, x1, y + 72, fmt(phys.overhangR) + ' m'));
      parts.push('<text x="' + xCg + '" y="' + (y - 18) + '" text-anchor="middle" font-size="11" fill="#0f766e">C.G.</text>');
      forceSpecs.push({ id: "W", localX: xCg, label: fmt(phys.W) + " N", color: "#0f766e", up: false, ansD: phys.dW });
      forceSpecs.push({ id: "P", localX: xPs, label: "P=" + fmt(phys.P) + " N", color: "#1d4ed8", up: true, ansD: 0 });
      forceSpecs.push({ id: "Q", localX: xQs, label: "Q=" + fmt(phys.Q) + " N", color: "#b45309", up: true, ansD: phys.dQ });
    } else if (pack.kind === "contactRod") {
      // Teaching silhouette: contact at left, free end up-right at theta.
      // Fit rod + F arrow inside viewBox for θ ∈ [10°, 70°] (do not change other kinds' viewBox).
      if (el.svg) el.svg.setAttribute("viewBox", "0 0 760 400");
      var xC = mapX(0, L);
      var yC = 250; // lower contact so rise at 70° still clears F arrow
      var ang = phys.theta * Math.PI / 180;
      var sinT = Math.sin(ang), cosT = Math.cos(ang);
      // room: tip ≥ 78 (F vertical ~66px + label), tip x ≤ 700, mid weight below tip
      var rodPx = Math.min((yC - 78) / Math.max(sinT, 0.08), (700 - xC) / Math.max(cosT, 0.08), 300);
      rodPx = Math.max(rodPx, 90);
      var xEnd = xC + rodPx * cosT;
      var yEnd = yC - rodPx * sinT;
      var xMid = (xC + xEnd) / 2;
      var yMid = (yC + yEnd) / 2;
      // ground
      parts.push('<rect x="40" y="' + (yC + 8) + '" width="680" height="18" fill="#d6d0c4" stroke="#9a9284"/>');
      parts.push('<line x1="40" y1="' + (yC + 8) + '" x2="720" y2="' + (yC + 8) + '" stroke="#64748b" stroke-width="2"/>');
      // rod
      parts.push('<line x1="' + xC + '" y1="' + yC + '" x2="' + xEnd + '" y2="' + yEnd + '" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>');
      parts.push('<circle cx="' + xC + '" cy="' + yC + '" r="7" fill="#0f172a"/>');
      parts.push('<text x="' + (xC - 8) + '" y="' + (yC + 28) + '" font-size="12" font-weight="700">C</text>');
      parts.push('<text x="' + (xC + 28) + '" y="' + (yC - 8) + '" font-size="12" fill="#b45309">' + fmt(phys.theta) + '°</text>');
      parts.push('<text x="' + xMid + '" y="' + (yMid - 14) + '" text-anchor="middle" font-size="12" fill="#64748b">rod ' + fmt(phys.L) + ' m</text>');
      phys._c = { xC: xC, yC: yC, xEnd: xEnd, yEnd: yEnd, xMid: xMid, yMid: yMid, rodPx: rodPx };
    } else if (pack.kind === "hingedString") {
      var x0 = mapX(0, L), x1 = mapX(L, L), xCg = mapX(L / 2, L);
      parts.push('<rect x="' + x0 + '" y="' + (y - 6) + '" width="' + (x1 - x0) + '" height="12" rx="2" fill="#1e293b" stroke="#0f172a"/>');
      parts.push(dim(x0, x1, y + 78, fmt(phys.L) + ' m'));
      parts.push('<text x="' + xCg + '" y="' + (y - 28) + '" text-anchor="middle" font-size="11" fill="#0f766e">rod C.G.</text>');
      // block at Q
      parts.push('<rect x="' + (x1 - 16) + '" y="' + (y + 10) + '" width="32" height="28" rx="3" fill="#94a3b8" stroke="#334155"' + hilite("Wb") + '/>');
      parts.push('<text x="' + x1 + '" y="' + (y + 58) + '" text-anchor="middle" font-size="11" fill="#334155">5 kg</text>');
      forceSpecs.push({ id: "Wr", localX: xCg, label: fmt(phys.Wrod) + " N", color: "#0f766e", up: false, ansD: L / 2 });
      forceSpecs.push({ id: "Wb", localX: x1, label: fmt(phys.Wblock) + " N", color: "#b45309", up: false, ansD: L });
      phys._h = { x0: x0, x1: x1, y: y };
    } else {
      // Q9 rod
      var xL = mapX(0, L), xPv = mapX(phys.xP, L), xCg = mapX(phys.xCg, L), xR = mapX(L, L);
      parts.push('<rect x="' + xL + '" y="' + (y - 7) + '" width="' + (xR - xL) + '" height="14" rx="3" fill="#cbd5e1" stroke="#64748b"/>');
      parts.push(dim(xL, xPv, y - 52, "ℓ/4"));
      parts.push(dim(xL, xR, y + 86, "ℓ"));
      parts.push('<text x="' + xCg + '" y="' + (y - 18) + '" text-anchor="middle" font-size="11" fill="#1d4ed8">C.G. (ℓ/2)</text>');
      var wLabel = phys.hideW ? "?" : ("W=" + fmt(phys.W) + " N");
      forceSpecs.push({ id: "F14", localX: xL, label: phys.F14 + " N", color: "#0f766e", up: false, ansD: phys.d14 });
      forceSpecs.push({ id: "W", localX: xCg, label: wLabel, color: "#1d4ed8", up: false, ansD: phys.dW });
      forceSpecs.push({ id: "F3", localX: xR, label: phys.F3 + " N", color: "#b45309", up: false, ansD: phys.d3 });
    }
    parts.push("</g>");

    // World-vertical force arrows (true gravity) — outside rotating group
    forceSpecs.forEach(function (fs) {
      var wp = worldPoint(fs.localX, y, pivotX, y, tilt);
      if (fs.up) parts.push(forceArrowUp(wp.x, wp.y, fs.label, fs.color, fs.id));
      else parts.push(forceArrow(wp.x, wp.y, fs.label, fs.color, 1, fs.id));
    });

    // d sinθ overlay: vertical LoA + horizontal ⊥ arm from pivot
    // contactRod / hingedString use custom overlays (avoid double labels on the rod).
    if (state.dsinShown && pack.kind !== "contactRod" && pack.kind !== "hingedString") {
      var offsets = [-8, 6, 12, 18];
      forceSpecs.forEach(function (fs, i) {
        if (fs.ansD == null || fs.ansD < 1e-6) return; // skip F1 about itself
        var wp = worldPoint(fs.localX, y, pivotX, y, tilt);
        var armY = y + (offsets[i % offsets.length] || 10);
        var col = fs.color;
        parts.push('<line x1="' + wp.x + '" y1="' + (y - 70) + '" x2="' + wp.x + '" y2="' + (y + 70) + '" stroke="#8a8f98" stroke-width="1.1" stroke-dasharray="7 5" stroke-opacity="0.8"/>');
        parts.push('<line x1="' + pivotX + '" y1="' + armY + '" x2="' + wp.x + '" y2="' + armY + '" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="8 5" stroke-opacity="0.95"/>');
        parts.push('<line x1="' + pivotX + '" y1="' + (armY - 5) + '" x2="' + pivotX + '" y2="' + (armY + 5) + '" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>');
        parts.push('<line x1="' + wp.x + '" y1="' + (armY - 5) + '" x2="' + wp.x + '" y2="' + (armY + 5) + '" stroke="' + col + '" stroke-width="2" stroke-linecap="round"/>');
        // right angle at foot (world H+V)
        var s = 8.5;
        var ra = wp.x >= pivotX
          ? ("M " + (wp.x - s) + " " + armY + " L " + (wp.x - s) + " " + (armY - s) + " L " + wp.x + " " + (armY - s))
          : ("M " + (wp.x + s) + " " + armY + " L " + (wp.x + s) + " " + (armY - s) + " L " + wp.x + " " + (armY - s));
        parts.push('<path d="' + ra + '" fill="none" stroke="' + col + '" stroke-width="1.6"/>');
        var midX = (pivotX + wp.x) / 2;
        var drawn = Math.abs(wp.x - pivotX);
        var pxPerM = (690 - 70) / L;
        var drawnM = pxPerM > 0 ? drawn / pxPerM : fs.ansD;
        parts.push('<text x="' + midX + '" y="' + (armY - 6) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + col + '" stroke="#fffdf8" stroke-width="3" paint-order="stroke">d sinθ = ' + fmt(drawnM) + '</text>');
        parts.push('<text x="' + midX + '" y="' + (armY + 14) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#5b6470" stroke="#fffdf8" stroke-width="2.5" paint-order="stroke">d = ' + fmt(fs.ansD) + '</text>');
      });
    }

    // Custom world-space overlays for angled bodies
    if (pack.kind === "contactRod" && phys._c) {
      var c = phys._c;
      var hiF = state.inspected === "F" ? ' filter="url(#glow)"' : "";
      var hiW = state.inspected === "W" ? ' filter="url(#glow)"' : "";
      // Weight ↓ at mid (true gravity) — world space, not in rotating group
      parts.push('<g' + hiW + '><line x1="' + c.xMid + '" y1="' + (c.yMid + 8) + '" x2="' + c.xMid + '" y2="' + (c.yMid + 62) + '" stroke="#0f766e" stroke-width="2.4" marker-end="url(#arrowDown)"/>');
      parts.push('<text x="' + (c.xMid + 8) + '" y="' + (c.yMid + 36) + '" font-size="12" font-weight="700" fill="#0f766e">' + fmt(phys.W) + ' N</text></g>');
      // F at free end
      if (phys.fMode === "vertical") {
        parts.push('<g' + hiF + '><line x1="' + c.xEnd + '" y1="' + (c.yEnd - 8) + '" x2="' + c.xEnd + '" y2="' + (c.yEnd - 62) + '" stroke="#1d4ed8" stroke-width="2.4"/>');
        parts.push('<polygon points="' + c.xEnd + ',' + (c.yEnd - 66) + ' ' + (c.xEnd - 6) + ',' + (c.yEnd - 54) + ' ' + (c.xEnd + 6) + ',' + (c.yEnd - 54) + '" fill="#1d4ed8"/>');
        parts.push('<text x="' + (c.xEnd + 8) + '" y="' + (c.yEnd - 40) + '" font-size="12" font-weight="700" fill="#1d4ed8">F=' + fmt(phys.F) + ' N</text></g>');
      } else {
        // Perp to rod on the sky/upper side (balances CW weight). û=(cosθ,−sinθ);
        // n = (−sinθ, −cosθ) = rotate û 90° CW in screen coords — NOT (sinθ, cosθ) ground side.
        var ux = (c.xEnd - c.xC), uy = (c.yEnd - c.yC);
        var len = Math.sqrt(ux * ux + uy * uy) || 1;
        ux /= len; uy /= len;
        var nx = uy, ny = -ux; // sky side
        var fx2 = c.xEnd + nx * 56, fy2 = c.yEnd + ny * 56;
        parts.push('<g' + hiF + '><line x1="' + c.xEnd + '" y1="' + c.yEnd + '" x2="' + fx2 + '" y2="' + fy2 + '" stroke="#1d4ed8" stroke-width="2.4"/>');
        parts.push('<polygon points="' + fx2 + ',' + fy2 + ' ' + (fx2 - nx * 12 - ny * 6) + ',' + (fy2 - ny * 12 + nx * 6) + ' ' + (fx2 - nx * 12 + ny * 6) + ',' + (fy2 - ny * 12 - nx * 6) + '" fill="#1d4ed8"/>');
        parts.push('<text x="' + (fx2 + 6) + '" y="' + (fy2 + 4) + '" font-size="12" font-weight="700" fill="#1d4ed8">F⊥=' + fmt(phys.F) + ' N</text></g>');
      }
      if (state.showReaction) {
        parts.push(forceArrowUp(c.xC, c.yC, "R=" + fmt(phys.R) + " N", "#7c3aed", "R"));
      }
      if (state.dsinShown) {
        // Horizontal arms from contact to vertical LoAs at visible application points (ANS cosθ model).
        var armYW = c.yC + 36;
        var armYF = c.yC + 58;
        // W LoA + arm
        parts.push('<line x1="' + c.xMid + '" y1="' + (c.yMid - 20) + '" x2="' + c.xMid + '" y2="' + (armYW + 10) + '" stroke="#8a8f98" stroke-width="1.1" stroke-dasharray="7 5"/>');
        parts.push('<line x1="' + c.xC + '" y1="' + armYW + '" x2="' + c.xMid + '" y2="' + armYW + '" stroke="#0f766e" stroke-width="2.2" stroke-dasharray="8 5"/>');
        parts.push('<line x1="' + c.xC + '" y1="' + (armYW - 5) + '" x2="' + c.xC + '" y2="' + (armYW + 5) + '" stroke="#0f766e" stroke-width="2"/>');
        parts.push('<line x1="' + c.xMid + '" y1="' + (armYW - 5) + '" x2="' + c.xMid + '" y2="' + (armYW + 5) + '" stroke="#0f766e" stroke-width="2"/>');
        parts.push('<text x="' + ((c.xC + c.xMid) / 2) + '" y="' + (armYW - 8) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e" stroke="#fffdf8" stroke-width="3" paint-order="stroke">arm_W = ' + fmt(phys.armW) + ' m</text>');
        if (phys.fMode === "vertical") {
          parts.push('<line x1="' + c.xEnd + '" y1="' + (c.yEnd - 20) + '" x2="' + c.xEnd + '" y2="' + (armYF + 10) + '" stroke="#8a8f98" stroke-width="1.1" stroke-dasharray="7 5"/>');
          parts.push('<line x1="' + c.xC + '" y1="' + armYF + '" x2="' + c.xEnd + '" y2="' + armYF + '" stroke="#1d4ed8" stroke-width="2.2" stroke-dasharray="8 5"/>');
          parts.push('<line x1="' + c.xC + '" y1="' + (armYF - 5) + '" x2="' + c.xC + '" y2="' + (armYF + 5) + '" stroke="#1d4ed8" stroke-width="2"/>');
          parts.push('<line x1="' + c.xEnd + '" y1="' + (armYF - 5) + '" x2="' + c.xEnd + '" y2="' + (armYF + 5) + '" stroke="#1d4ed8" stroke-width="2"/>');
          parts.push('<text x="' + ((c.xC + c.xEnd) / 2) + '" y="' + (armYF - 8) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8" stroke="#fffdf8" stroke-width="3" paint-order="stroke">arm_F = ' + fmt(phys.armF) + ' m</text>');
        } else {
          parts.push('<text x="520" y="36" text-anchor="middle" font-size="11" fill="#1d4ed8">perp F · arm = L = ' + fmt(phys.armF) + ' m (ANS)</text>');
        }
      }
      parts.push('<text x="720" y="28" text-anchor="end" font-size="12" fill="#64748b">moments about contact</text>');
      if (phys.dir === "BAL") {
        parts.push('<text x="380" y="388" text-anchor="middle" font-size="12" fill="#15803d">⚖ W·(L/2)cosθ = F·(arm of F) · F=' + fmt(phys.Freq) + ' N</text>');
      } else {
        parts.push('<text x="380" y="388" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' +
          (phys.dir === "ACW" ? "↺ net ACW about contact" : "↻ net CW about contact") + "</text>");
      }
    }

    if (pack.kind === "hingedString" && phys._h) {
      var h = phys._h;
      var alpha = phys.alpha * Math.PI / 180;
      // string from Q up-left at alpha to horizontal
      var strLen = 110;
      var qx = h.x1, qy = h.y;
      var rx = qx - strLen * Math.cos(alpha);
      var ry = qy - strLen * Math.sin(alpha);
      parts.push('<line x1="' + qx + '" y1="' + qy + '" x2="' + rx + '" y2="' + ry + '" stroke="#b45309" stroke-width="2.4"/>');
      parts.push('<circle cx="' + rx + '" cy="' + ry + '" r="4" fill="#b45309"/>');
      parts.push('<text x="' + (rx - 8) + '" y="' + (ry - 8) + '" font-size="12" font-weight="700" fill="#b45309">R</text>');
      parts.push('<text x="' + ((qx + rx) / 2 - 10) + '" y="' + ((qy + ry) / 2) + '" font-size="12" font-weight="700" fill="#b45309">T=' + fmt(phys.T) + ' N</text>');
      parts.push('<text x="' + (qx - 36) + '" y="' + (qy - 8) + '" font-size="11" fill="#b45309">' + fmt(phys.alpha) + '°</text>');
      // hinge at P
      parts.push('<circle cx="' + h.x0 + '" cy="' + h.y + '" r="8" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>');
      parts.push('<text x="' + h.x0 + '" y="' + (h.y + 28) + '" text-anchor="middle" font-size="13" font-weight="700">P</text>');
      parts.push('<text x="' + h.x0 + '" y="' + (h.y + 44) + '" text-anchor="middle" font-size="11" fill="#64748b">hinge</text>');
      if (state.showReaction) {
        // hinge resultant roughly along rod (small angle)
        var rd = phys.Rdeg * Math.PI / 180;
        var hx2 = h.x0 + 54 * Math.cos(rd);
        var hy2 = h.y - 54 * Math.sin(rd);
        parts.push('<line x1="' + h.x0 + '" y1="' + h.y + '" x2="' + hx2 + '" y2="' + hy2 + '" stroke="#7c3aed" stroke-width="2.4"/>');
        parts.push('<text x="' + (hx2 + 4) + '" y="' + hy2 + '" font-size="11" font-weight="700" fill="#7c3aed">R=' + fmt(phys.R) + ' N @ ' + fmt(phys.Rdeg) + '°</text>');
      }
      if (state.dsinShown) {
        // Level rod: θ=90° to vertical weights ⇒ d sinθ = d. One clean callout (no generic overlay / no on-rod stack).
        // Q28 dsin captions: lift both rows into the clear band between the L dimension line (ticks end y=238)
        // and the status line (baseline 318) so the three baselines 262 / 282 / 318 are ≥18 px apart.
        parts.push('<text x="200" y="262" text-anchor="start" font-size="11" fill="#b45309">T arm = L sinα = ' + fmt(phys.armT) + ' m</text>');
        parts.push('<text x="200" y="282" text-anchor="start" font-size="11" fill="#0f766e">weights: d sinθ = d (level) · Wrod d=' + fmt(phys.L / 2) + ' · Wblock d=' + fmt(phys.L) + '</text>');
      }
      parts.push('<text x="720" y="28" text-anchor="end" font-size="12" fill="#64748b">moments about P</text>');
      if (phys.dir === "BAL") {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="#15803d">⚖ T(L sinα)=Wrod(L/2)+Wblock(L) · T=' + fmt(phys.Treq) + ' N</text>');
      } else {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' +
          (phys.dir === "ACW" ? "↺ net ACW about P" : "↻ net CW about P") + "</text>");
      }
    }

    // pivot / hand support (fixed)
    if (pack.kind === "solveForce") {
      var hx = mapX(phys.dF2 / 2, L);
      parts.push('<ellipse cx="' + hx + '" cy="' + (y + 42) + '" rx="32" ry="18" fill="#fde68a" stroke="#b45309"/>');
      parts.push('<text x="' + hx + '" y="' + (y + 46) + '" text-anchor="middle" font-size="11" font-weight="700">hand</text>');
      parts.push('<text x="' + hx + '" y="' + (y + 72) + '" text-anchor="middle" font-size="11" fill="#64748b">moments about F₁</text>');
    } else if (pack.kind === "solveReaction") {
      var xYcap = mapX(L, L);
      parts.push('<text x="' + xYcap + '" y="28" text-anchor="end" font-size="12" fill="#64748b">moments about Y</text>');
      if (phys.dir !== "BAL") {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' +
          (phys.dir === "ACW" ? "↺ net ACW about Y (raise X)" : "↻ net CW about Y") + "</text>");
      } else {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="#15803d">⚖ R_X(L)=W(d_GY) · balanced</text>');
      }
    } else if (pack.kind === "dualSupport") {
      parts.push('<text x="720" y="28" text-anchor="end" font-size="12" fill="#64748b">moments about P</text>');
      if (phys.dir !== "BAL") {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' +
          (phys.dir === "ACW" ? "↺ net ACW about P" : "↻ net CW about P") + "</text>");
      } else {
        parts.push('<text x="380" y="318" text-anchor="middle" font-size="12" fill="#15803d">⚖ 50(0.3)=Q(0.5) · P+Q=W · balanced</text>');
      }
    } else if (pack.kind !== "solveForce" && pack.kind !== "contactRod" && pack.kind !== "hingedString") {
      var px = mapX(phys.xP, L);
      parts.push('<polygon points="' + px + "," + y + " " + (px - 18) + "," + (y + 36) + " " + (px + 18) + "," + (y + 36) + '" fill="#93c5fd" stroke="#1d4ed8"/>');
      parts.push('<text x="' + px + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" font-weight="700">P</text>');
      if (phys.dir !== "BAL") {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' + (phys.dir === "ACW" ? "↺ ACW" : "↻ CW") + "</text>");
      } else {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="#15803d">⚖ balanced</text>');
      }
      if (state.showReaction && phys.R && pack.kind !== "solveEndForce") {
        // solveEndForce draws R via forceSpecs when checkbox on
        parts.push(forceArrowUp(px, y, "R=" + fmt(phys.R) + " " + pack.forceUnit, "#7c3aed"));
      }
    }
    el.svg.innerHTML = parts.join("");
  }


  function dim(xA, xB, y, label) {
    var mid = (xA + xB) / 2;
    return '<path d="M ' + xA + ' ' + y + ' L ' + xB + ' ' + y + '" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<path d="M ' + xA + ' ' + (y - 5) + ' L ' + xA + ' ' + (y + 5) + '" stroke="#94a3b8"/>' +
      '<path d="M ' + xB + ' ' + (y - 5) + ' L ' + xB + ' ' + (y + 5) + '" stroke="#94a3b8"/>' +
      '<text x="' + mid + '" y="' + (y - 8) + '" text-anchor="middle" font-size="12" fill="#475569">' + label + '</text>';
  }
  function forceArrow(x, y, label, color, scale, id) {
    scale = scale || 1;
    var len = 54 * scale;
    var hi = id && state.inspected === id ? ' filter="url(#glow)"' : "";
    return '<g' + hi + '><line x1="' + x + '" y1="' + (y + 10) + '" x2="' + x + '" y2="' + (y + 10 + len) + '" stroke="' + color + '" stroke-width="2.4" marker-end="url(#arrowDown)"/>' +
      '<text x="' + (x + 8) + '" y="' + (y + 36) + '" font-size="12" font-weight="700" fill="' + color + '">' + label + '</text></g>';
  }
  function forceArrowUp(x, y, label, color, id) {
    var hi = id && state.inspected === id ? ' filter="url(#glow)"' : "";
    return '<g' + hi + '><line x1="' + x + '" y1="' + (y - 10) + '" x2="' + x + '" y2="' + (y - 64) + '" stroke="' + color + '" stroke-width="2.4"/>' +
      '<polygon points="' + x + ',' + (y - 68) + ' ' + (x - 6) + ',' + (y - 56) + ' ' + (x + 6) + ',' + (y - 56) + '" fill="' + color + '"/>' +
      '<text x="' + (x + 8) + '" y="' + (y - 40) + '" font-size="12" font-weight="700" fill="' + color + '">' + label + '</text></g>';
  }

  var cmpLastFracs = { a: 1, c: 1 };
  var cmpResizeQueued = false;
  function positionCompareLabels(fracAcw, fracCw) {
    var row = el.cmpLabels;
    if (!row) return;
    var W = row.clientWidth || 0;
    if (!W) return;
    var wA = el.cmpLblAcw.offsetWidth || 0;
    var wC = el.cmpLblCw.offsetWidth || 0;
    var gap = 12;
    var narrow = (wA + wC + gap > W) || (W < 300);
    el.cmpBar.classList.toggle("narrow", narrow);
    if (narrow) {
      el.cmpLblAcw.style.left = "";
      el.cmpLblCw.style.right = "";
      return;
    }
    var half = W / 2;
    var endA = half - fracAcw * half;
    var leftA = Math.min(endA, half - gap / 2 - wA);
    leftA = Math.max(0, leftA);
    var endC = half - fracCw * half;
    var rightC = Math.min(endC, half - gap / 2 - wC);
    rightC = Math.max(0, rightC);
    el.cmpLblAcw.style.left = leftA.toFixed(1) + "px";
    el.cmpLblCw.style.right = rightC.toFixed(1) + "px";
  }
  window.addEventListener("resize", function () {
    if (cmpResizeQueued) return;
    cmpResizeQueued = true;
    requestAnimationFrame(function () {
      cmpResizeQueued = false;
      positionCompareLabels(cmpLastFracs.a, cmpLastFracs.c);
    });
  });

  function renderMeters(phys) {
    var acw = Math.max(0, phys.acw || 0);
    var cw = Math.max(0, phys.cw || 0);
    var maxM = Math.max(acw, cw, 1e-6);
    var fracAcw = acw / maxM;
    var fracCw = cw / maxM;
    el.cmpFillAcw.style.width = (fracAcw * 100).toFixed(2) + "%";
    el.cmpFillCw.style.width = (fracCw * 100).toFixed(2) + "%";
    el.cmpValAcw.textContent = fmt(phys.acw) + " " + pack.momentUnit;
    el.cmpValCw.textContent = fmt(phys.cw) + " " + pack.momentUnit;
    el.cmpState.classList.toggle("ok", !!phys.balanced);
    var unit = pack.momentUnit;
    if (phys.balanced) {
      el.cmpState.innerHTML =
        '<span class="cmp-en">Balanced —— Clockwise = Counterclockwise = ' + fmt(phys.acw) + ' ' + unit + '</span>' +
        ' <span class="zh">平衡 —— 順時針 = 逆時針 = ' + fmt(phys.acw) + ' ' + unit + '</span>';
    } else if (phys.dir === "CW") {
      el.cmpState.innerHTML =
        '<span class="cmp-en">Clockwise larger by ' + fmt(Math.abs(phys.net)) + ' ' + unit + '</span>' +
        ' <span class="zh">順時針大 ' + fmt(Math.abs(phys.net)) + ' ' + unit + '</span>';
    } else {
      el.cmpState.innerHTML =
        '<span class="cmp-en">Counterclockwise larger by ' + fmt(Math.abs(phys.net)) + ' ' + unit + '</span>' +
        ' <span class="zh">逆時針大 ' + fmt(Math.abs(phys.net)) + ' ' + unit + '</span>';
    }
    cmpLastFracs.a = fracAcw;
    cmpLastFracs.c = fracCw;
    positionCompareLabels(fracAcw, fracCw);

    if (phys.kind === "netMoment") {
      var cgEq = phys.cgSide === "left"
        ? ('M<sub>ACW</sub> = ' + fmt(phys.W) + '×' + fmt(phys.dW) + ' = <b>' + fmt(phys.acw) + '</b> ' + pack.momentUnit)
        : ('M<sub>CW</sub>(weight) = ' + fmt(phys.W) + '×' + fmt(phys.dW) + ' = <b>' + fmt(phys.W * phys.dW) + '</b>');
      el.eqBox.innerHTML = cgEq + '<br>' +
        'M<sub>CW</sub>(end) = ' + fmt(phys.F) + '×' + fmt(phys.dF) + ' = <b>' + fmt(phys.F * phys.dF) + '</b> ' + pack.momentUnit + '<br>' +
        'Resultant = <b>' + fmt(Math.abs(phys.net)) + ' ' + pack.momentUnit + ' ' +
        (phys.dir === "BAL" ? "balanced" : (phys.dir === "ACW" ? "anti-clockwise" : "clockwise")) + '</b>';
    } else if (phys.kind === "solveForce") {
      el.eqBox.innerHTML = fmt(phys.Ws) + '(' + fmt(phys.L / 2) + ')+' + fmt(phys.Wp) + '(' + fmt(phys.L) + ') = F<sub>2</sub>(' + fmt(phys.dF2) + ')<br>' +
        fmt(phys.cw) + ' = F<sub>2</sub>×' + fmt(phys.dF2) + '<br>' +
        'F<sub>2</sub> = <b>' + approxPrintF2(phys.F2req) + '</b> N' +
        (Math.abs(phys.F2req - 19.25) < 1e-6 ? ' <span class="zh">(印刷選項 B)</span>' : '');
    } else if (phys.kind === "solveReaction") {
      el.eqBox.innerHTML = 'Take moments about Y:<br>' +
        'R<sub>X</sub>(' + fmt(phys.L) + ') = ' + fmt(phys.W) + '(' + fmt(phys.dGY) + ')<br>' +
        'R<sub>X</sub> = <b>' + fmt(phys.RXreq) + '</b> N' +
        (Math.abs(phys.RXreq - 110) < 1e-6 ? ' <span class="zh">(印刷選項 D)</span>' : '') + '<br>' +
        'R<sub>Y</sub> = W − R<sub>X</sub> = <b>' + fmt(phys.RYreq) + '</b> N · trial R<sub>X</sub>=' + fmt(phys.RX) + ' N';
    } else if (phys.kind === "solveEndForce") {
      el.eqBox.innerHTML = 'Take moments about P:<br>' +
        'F(' + fmt(phys.dF) + ') = ' + fmt(phys.W) + '(' + fmt(phys.dW) + ')<br>' +
        'F = <b>' + fmt(phys.Freq) + '</b> N' +
        (Math.abs(phys.Freq - 15) < 1e-6 ? ' <span class="zh">(印刷選項 B 之 F)</span>' : '') + '<br>' +
        'R<sub>P</sub> = F + W = <b>' + fmt(phys.R) + '</b> N · trial F=' + fmt(phys.F) + ' N';
    } else if (phys.kind === "solveDistance") {
      el.eqBox.innerHTML = 'Cancel g · moments about pivot:<br>' +
        fmt(phys.mQ) + ' d = ' + fmt(phys.mBar) + '(' + fmt(phys.L / 2) + '−d)+' + fmt(phys.mP) + '(' + fmt(phys.L) + '−d)<br>' +
        'd = <b>' + fmt(phys.dReq, 3) + '</b> m = <b>' + fmt(phys.dReq * 100, 1) + ' cm</b>' +
        (Math.abs(phys.dReq - 0.205) < 1e-6 ? ' <span class="zh">(印刷選項 C)</span>' : '') + '<br>' +
        'trial d=' + fmt(phys.d * 100, 1) + ' cm';
    } else if (phys.kind === "dualSupport") {
      el.eqBox.innerHTML = 'Take moments about P:<br>' +
        fmt(phys.W) + '(' + fmt(phys.dW) + ') = Q(' + fmt(phys.dQ) + ')<br>' +
        'Q = <b>' + fmt(phys.Qreq) + '</b> N · P = W − Q = <b>' + fmt(phys.Preq) + '</b> N' +
        (Math.abs(phys.Qreq - 30) < 1e-6 ? ' <span class="zh">(印刷選項 B)</span>' : '') + '<br>' +
        'trial Q=' + fmt(phys.Q) + ' N · P=' + fmt(phys.P) + ' N';
    } else if (phys.kind === "contactRod") {
      el.eqBox.innerHTML = 'Moments about contact (' + (phys.fMode === "perp" ? "F ⊥ rod" : "F vertical") + ', θ=' + fmt(phys.theta) + '°):<br>' +
        (phys.fMode === "vertical"
          ? ('50(0.6)cosθ = F(1.2)cosθ ⇒ F = <b>' + fmt(phys.Freq) + '</b> N (cos cancels)')
          : ('F(1.2) = 50(0.6)cosθ ⇒ F = <b>' + fmt(phys.Freq) + '</b> N')) + '<br>' +
        'R = W − F<sub>v</sub> = <b>' + fmt(phys.R) + '</b> N · trial F=' + fmt(phys.F) + ' N' +
        '<br><span class="zh">印刷：(a)(c) 25 N；(b) R=25 N；(d) 21.7 / 16.1 N</span>';
    } else if (phys.kind === "hingedString") {
      el.eqBox.innerHTML = 'x = L sinα = <b>' + fmt(phys.armT) + '</b> m · about P:<br>' +
        'T(' + fmt(phys.armT) + ') = ' + fmt(phys.Wrod) + '(' + fmt(phys.L / 2) + ')+' + fmt(phys.Wblock) + '(' + fmt(phys.L) + ')<br>' +
        'T = <b>' + fmt(phys.Treq) + '</b> N · T<sub>y</sub> = <b>' + fmt(phys.Ty) + '</b> N · F<sub>grav</sub> = <b>' + fmt(phys.Fgrav) + '</b> N<br>' +
        'Hinge R = <b>' + fmt(phys.R) + '</b> N at <b>' + fmt(phys.Rdeg) + '</b>° · trial T=' + fmt(phys.T) + ' N' +
        '<br><span class="zh">印刷：T=110 N；Ty=55 N；F=60 N；R=95.4 N @ 3°</span>';
    } else {
      var wShow = phys.hideW ? '?' : fmt(phys.W);
      el.eqBox.innerHTML = '14(ℓ/4) = W(ℓ/4)+3(3ℓ/4)<br>' +
        'ACW ' + fmt(phys.acw) + ' vs CW ' + fmt(phys.cw) + ' (W=' + wShow + ')<br>' +
        'Equilibrium ⇒ W = <b>' + fmt(phys.Wreq) + '</b> N';
    }
  }

  function statusFor(phys) {
    if (phys.kind === "netMoment") {
      // Printed Q6/Q7: beam held horizontal; report net moment, not free-fall tilt jargon only.
      if (phys.dir === "BAL") {
        el.statusPill.className = "pill ok";
        el.statusPill.textContent = "Net moment 0 ⚖ 合力矩為 0";
      } else if (phys.dir === "ACW") {
        el.statusPill.className = "pill bad";
        el.statusPill.textContent = "Net ↺ ACW " + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " 合力矩逆時針";
      } else {
        el.statusPill.className = "pill bad";
        el.statusPill.textContent = "Net ↻ CW " + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " 合力矩順時針";
      }
      return;
    }
    if (phys.dir === "BAL") {
      el.statusPill.className = "pill ok";
      el.statusPill.textContent = "Balanced ⚖ 平衡";
    } else if (phys.dir === "ACW") {
      el.statusPill.className = "pill bad";
      el.statusPill.textContent = "Net ↺ ACW (" + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + ") 逆時針淨矩";
    } else {
      el.statusPill.className = "pill bad";
      el.statusPill.textContent = "Net ↻ CW (" + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + ") 順時針淨矩";
    }
  }

  function renderInspector(phys, liveOnly) {
    var chips = [];
    if (phys.kind === "netMoment") {
      chips = [
        { id: "W", label: "Weight " + fmt(phys.W) + " " + pack.forceUnit },
        { id: "F", label: "End force " + fmt(phys.F) + " " + pack.forceUnit }
      ];
    } else if (phys.kind === "solveForce") {
      chips = [
        { id: "F2", label: "F₂ " + fmt(phys.F2) + " N" },
        { id: "Ws", label: "Stick " + fmt(phys.Ws) + " N" },
        { id: "Wp", label: "Phone " + fmt(phys.Wp) + " N" }
      ];
    } else if (phys.kind === "solveReaction") {
      chips = [
        { id: "W", label: "Weight " + fmt(phys.W) + " N" },
        { id: "RX", label: "R_X " + fmt(phys.RX) + " N" },
        { id: "RY", label: "R_Y " + fmt(phys.RY) + " N" }
      ];
    } else if (phys.kind === "solveEndForce") {
      chips = [
        { id: "F", label: "F " + fmt(phys.F) + " N" },
        { id: "W", label: "Weight " + fmt(phys.W) + " N" },
        { id: "R", label: "R_P " + fmt(phys.R) + " N" }
      ];
    } else if (phys.kind === "solveDistance") {
      chips = [
        { id: "P", label: "P " + fmt(phys.mP) + " kg" },
        { id: "Wbar", label: "Bar " + fmt(phys.mBar) + " kg" },
        { id: "Q", label: "Q " + fmt(phys.mQ) + " kg" }
      ];
    } else if (phys.kind === "dualSupport") {
      chips = [
        { id: "W", label: "Weight " + fmt(phys.W) + " N" },
        { id: "P", label: "P " + fmt(phys.P) + " N" },
        { id: "Q", label: "Q " + fmt(phys.Q) + " N" }
      ];
    } else if (phys.kind === "contactRod") {
      chips = [
        { id: "W", label: "Weight " + fmt(phys.W) + " N" },
        { id: "F", label: "F " + fmt(phys.F) + " N" },
        { id: "R", label: "R " + fmt(phys.R) + " N" }
      ];
    } else if (phys.kind === "hingedString") {
      chips = [
        { id: "Wr", label: "Rod " + fmt(phys.Wrod) + " N" },
        { id: "Wb", label: "Block " + fmt(phys.Wblock) + " N" },
        { id: "T", label: "T " + fmt(phys.T) + " N" },
        { id: "R", label: "Hinge " + fmt(phys.R) + " N" }
      ];
    } else {
      chips = [
        { id: "F14", label: "14 N" },
        { id: "W", label: phys.hideW ? "W ?" : ("W " + fmt(phys.W) + " N") },
        { id: "F3", label: "3 N" }
      ];
    }
    if (!liveOnly) {
      el.inspBar.innerHTML = '<span style="font-size:12.5px;color:#62748a">Inspect Force <span class="zh">檢視力臂</span>:</span>' +
        chips.map(function (c) {
          return '<button type="button" class="insp-chip' + (state.inspected === c.id ? ' on' : '') + '" data-id="' + c.id + '">' + c.label + '</button>';
        }).join("") +
        '<button type="button" class="insp-chip" data-id="">Clear 清除</button>';
      el.inspBar.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          state.inspected = b.getAttribute("data-id") || null;
          renderAll();
        });
      });
    } else {
      // Refresh chip labels in place when possible
      chips.forEach(function (c) {
        var btn = el.inspBar.querySelector('button[data-id="' + c.id + '"]');
        if (btn) btn.textContent = c.label;
      });
    }
    var detail = "Click a force to read its lever arm and moment. <span class=\"zh\">點選力以顯示力臂與力矩。</span>";
    if (state.inspected === "W" && phys.kind === "netMoment") {
      var sense = phys.cgSide === "left" ? "↺ ACW" : "↻ CW";
      detail = "Beam/rule weight " + sense + " · d = " + fmt(phys.dW) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.dW) + " = <b>" + fmt(phys.W * phys.dW) + "</b> " + pack.momentUnit;
      if (pack.printed.ruleTicks) detail += " <span class=\"zh\">（先 cm→m）</span>";
    } else if (state.inspected === "F" && phys.kind === "netMoment") {
      detail = "End force ↻ CW · d = " + fmt(phys.dF) + " m · Moment = " + fmt(phys.F) + " × " + fmt(phys.dF) + " = <b>" + fmt(phys.F * phys.dF) + "</b> " + pack.momentUnit;
      if (pack.printed.ruleTicks) detail += " · tip: " + Math.round(phys.dF * 100) + " cm = " + fmt(phys.dF) + " m";
    } else if (state.inspected === "F2") {
      detail = "F₂ ↑ about F₁ · d = " + fmt(phys.dF2) + " m · Moment = " + fmt(phys.F2) + " × " + fmt(phys.dF2) + " = <b>" + fmt(phys.acw) + "</b> N m";
    } else if (state.inspected === "Ws") {
      detail = "Stick weight about F₁ · d = " + fmt(phys.L / 2) + " m · Moment = " + fmt(phys.Ws) + " × " + fmt(phys.L / 2) + " = <b>" + fmt(r2(phys.Ws * phys.L / 2)) + "</b> N m";
    } else if (state.inspected === "Wp") {
      detail = "Phone about F₁ · d = " + fmt(phys.L) + " m · Moment = " + fmt(phys.Wp) + " × " + fmt(phys.L) + " = <b>" + fmt(r2(phys.Wp * phys.L)) + "</b> N m";
    } else if (state.inspected === "F14") {
      detail = "14 N ↺ ACW · d = ℓ/4 · Moment contribution 14(ℓ/4)";
    } else if (state.inspected === "W" && phys.kind === "solveWeight") {
      detail = "Rod weight ↻ CW · d = ℓ/4 · Moment W(ℓ/4)" + (phys.hideW ? " · <b>hidden for exam mode</b>" : "");
    } else if (state.inspected === "F3") {
      detail = "3 N ↻ CW · d = 3ℓ/4 · Moment 3(3ℓ/4)";
    } else if (state.inspected === "W" && phys.kind === "solveReaction") {
      detail = "Weight ↺ ACW about Y · d = " + fmt(phys.dGY) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.dGY) + " = <b>" + fmt(phys.acw) + "</b> N m";
    } else if (state.inspected === "RX") {
      detail = "R_X ↑ ↻ CW about Y · d = " + fmt(phys.L) + " m · Moment = " + fmt(phys.RX) + " × " + fmt(phys.L) + " = <b>" + fmt(phys.cw) + "</b> N m · required <b>" + fmt(phys.RXreq) + "</b> N";
    } else if (state.inspected === "RY") {
      detail = "R_Y ↑ at Y · arm about Y = 0 · vertical: R_Y = W − R_X = <b>" + fmt(phys.RY) + "</b> N (required " + fmt(phys.RYreq) + " N)";
    } else if (state.inspected === "F" && phys.kind === "solveEndForce") {
      detail = "F ↓ at X ↺ ACW about P · d = " + fmt(phys.dF) + " m · Moment = " + fmt(phys.F) + " × " + fmt(phys.dF) + " = <b>" + fmt(phys.acw) + "</b> N m · required F = <b>" + fmt(phys.Freq) + "</b> N";
    } else if (state.inspected === "W" && phys.kind === "solveEndForce") {
      detail = "Beam weight ↻ CW about P · d = " + fmt(phys.dW) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.dW) + " = <b>" + fmt(phys.cw) + "</b> N m";
    } else if (state.inspected === "R" && phys.kind === "solveEndForce") {
      detail = "R_P ↑ at pivot · arm about P = 0 · vertical: R_P = F + W = <b>" + fmt(phys.R) + "</b> N";
    } else if (state.inspected === "P" && phys.kind === "solveDistance") {
      detail = "Mass P ↺ ACW · arm = " + fmt(phys.armP) + " m · (cancel g) contribution m_P(L−d)";
    } else if (state.inspected === "Wbar") {
      detail = "Bar mass at C.G. ↺ ACW · arm = " + fmt(phys.armBar) + " m · contribution m_bar(L/2−d)";
    } else if (state.inspected === "Q" && phys.kind === "solveDistance") {
      detail = "Mass Q ↻ CW · arm d = " + fmt(phys.armQ) + " m · required d = <b>" + fmt(phys.dReq * 100, 1) + " cm</b>";
    } else if (state.inspected === "W" && phys.kind === "dualSupport") {
      detail = "Rod weight ↻ CW about P · d = " + fmt(phys.dW) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.dW) + " = <b>" + fmt(phys.cw) + "</b> N m";
    } else if (state.inspected === "P" && phys.kind === "dualSupport") {
      detail = "Reading P ↑ at support · arm about P = 0 · P = W − Q = <b>" + fmt(phys.P) + "</b> N (required " + fmt(phys.Preq) + " N)";
    } else if (state.inspected === "Q" && phys.kind === "dualSupport") {
      detail = "Reading Q ↑ ↺ ACW about P · d = " + fmt(phys.dQ) + " m · Moment = " + fmt(phys.Q) + " × " + fmt(phys.dQ) + " = <b>" + fmt(phys.acw) + "</b> N m · required <b>" + fmt(phys.Qreq) + "</b> N";
    } else if (state.inspected === "W" && phys.kind === "contactRod") {
      detail = "Rod weight about contact · horizontal arm = " + fmt(phys.armW) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.armW) + " = <b>" + fmt(phys.cw) + "</b> N m";
    } else if (state.inspected === "F" && phys.kind === "contactRod") {
      detail = "F (" + (phys.fMode === "perp" ? "⊥ rod" : "vertical") + ") about contact · arm = " + fmt(phys.armF) + " m · Moment = " + fmt(phys.F) + " × " + fmt(phys.armF) + " = <b>" + fmt(phys.acw) + "</b> N m · required F = <b>" + fmt(phys.Freq) + "</b> N";
    } else if (state.inspected === "R" && phys.kind === "contactRod") {
      detail = "Normal reaction at contact · R = W − F<sub>v</sub> = <b>" + fmt(phys.R) + "</b> N (required " + fmt(phys.Rreq) + " N)";
    } else if (state.inspected === "Wr") {
      detail = "Rod weight about P · d = " + fmt(phys.L / 2) + " m · Moment = " + fmt(phys.Wrod) + " × " + fmt(phys.L / 2) + " = <b>" + fmt(r2(phys.Wrod * phys.L / 2)) + "</b> N m";
    } else if (state.inspected === "Wb") {
      detail = "Block weight about P · d = " + fmt(phys.L) + " m · Moment = " + fmt(phys.Wblock) + " × " + fmt(phys.L) + " = <b>" + fmt(r2(phys.Wblock * phys.L)) + "</b> N m";
    } else if (state.inspected === "T") {
      detail = "Tension about P · arm = L sinα = " + fmt(phys.armT) + " m · Moment = " + fmt(phys.T) + " × " + fmt(phys.armT) + " = <b>" + fmt(phys.acw) + "</b> N m · required T = <b>" + fmt(phys.Treq) + "</b> N";
    } else if (state.inspected === "R" && phys.kind === "hingedString") {
      detail = "Hinge force R = <b>" + fmt(phys.R) + "</b> N at <b>" + fmt(phys.Rdeg) + "</b>° · R<sub>x</sub>=" + fmt(phys.Rx) + " N · R<sub>y</sub>=" + fmt(phys.Ry) + " N (Ty≠Fgrav ⇒ hinge has vertical component)";
    }
    el.inspDetail.innerHTML = detail;
  }

  function setTiltTarget(phys) {
    // Trolley rests on both wheels — keep level; imbalance shown via meters / caption only.
    if (pack.kind === "solveReaction" || pack.kind === "dualSupport" || pack.kind === "contactRod" || pack.kind === "hingedString") {
      state.tiltTarget = 0;
      state.tilt = 0;
      return;
    }
    state.tiltTarget = phys.dir === "CW" ? 5 : (phys.dir === "ACW" ? -5 : 0);
    if (!state.tiltRaf) state.tiltRaf = requestAnimationFrame(stepSpring);
  }

  function updateLivePanelReadouts(phys) {
    var netEl = document.getElementById("exploreNetLive");
    if (netEl && phys.kind === "netMoment") {
      netEl.innerHTML = 'Resultant = <b>' + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " " +
        (phys.dir === "ACW" ? "ACW" : (phys.dir === "CW" ? "CW" : "0")) + '</b>' +
        '<span class="zh-block">印刷題假設水平支撐；此為對 P 的合力矩。調滑桿睇考核量如何改變合力矩。</span>';
    }
    var armEl = document.getElementById("exploreArmLive");
    if (armEl && phys.kind === "netMoment") {
      var leftArm = fmt(phys.xP);
      var rightArm = fmt(phys.L - phys.xP);
      if (pack.printed.ruleTicks) {
        armEl.textContent = "P @ " + Math.round(phys.xP * 100) + " cm · left " + Math.round(phys.xP * 100) +
          " cm · right " + Math.round((phys.L - phys.xP) * 100) + " cm (= " + rightArm + " m) · d(CG)=" +
          fmt(phys.dW) + " m";
      } else {
        armEl.textContent = "P from left = " + leftArm + " m · right arm = " + rightArm + " m · d(CG→P) = " +
          fmt(phys.dW) + " m (" + phys.cgSide + ")";
      }
    }
    var f2Live = document.getElementById("exploreF2Live");
    if (f2Live && phys.kind === "solveForce") {
      f2Live.innerHTML = 'Required F₂ = <b>' + approxPrintF2(phys.F2req) + '</b> N (option B). Trial F₂ = <b>' +
        fmt(phys.F2) + '</b> N · net ' + fmt(Math.abs(phys.net)) + ' N m ' +
        (phys.dir === "BAL" ? "balanced" : phys.dir) +
        '<span class="zh">所需 F₂ 對應選項 B。</span>';
    }
    var wLive = document.getElementById("exploreWLive");
    if (wLive && phys.kind === "solveWeight") {
      wLive.innerHTML = 'Trial W = <b>' + fmt(phys.W) + '</b> N · required <b>' + fmt(phys.Wreq) +
        '</b> N · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir));
    }
    var rxLive = document.getElementById("exploreRXLive");
    if (rxLive && phys.kind === "solveReaction") {
      rxLive.innerHTML = 'Required R_X = <b>' + fmt(phys.RXreq) + '</b> N · R_Y = <b>' + fmt(phys.RYreq) +
        '</b> N · trial R_X=<b>' + fmt(phys.RX) + '</b> N · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. Printed: R_X(0.7)=154(0.5)⇒110 N. <span class="zh-block">印刷：對 Y 取矩得 R_X=110 N；R_Y=44 N。</span>';
    }
    var fLive = document.getElementById("exploreFLive");
    if (fLive && phys.kind === "solveEndForce") {
      fLive.innerHTML = 'Required F = <b>' + fmt(phys.Freq) + '</b> N · R_P = <b>' + fmt(phys.Freq + phys.W) +
        '</b> N · trial F=<b>' + fmt(phys.F) + '</b> N · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. Printed: F(0.2)=10(0.3)⇒15 N; R_P=25 N. <span class="zh-block">印刷：F=15 N、R_P=25 N → B。</span>';
    }
    var dLive = document.getElementById("exploreDLive");
    if (dLive && phys.kind === "solveDistance") {
      dLive.innerHTML = 'Required d = <b>' + fmt(phys.dReq * 100, 1) + ' cm</b> (' + fmt(phys.dReq, 3) +
        ' m) · trial=<b>' + fmt(phys.d * 100, 1) + ' cm</b> · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. <span class="zh-block">印刷：d=20.5 cm → C（重心用 0.45 m，非 4.5）。</span>';
    }
    var qLive = document.getElementById("exploreQLive");
    if (qLive && phys.kind === "dualSupport") {
      qLive.innerHTML = 'Required Q = <b>' + fmt(phys.Qreq) + '</b> N · P = <b>' + fmt(phys.Preq) +
        '</b> N · trial Q=<b>' + fmt(phys.Q) + '</b> N · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. Printed: 50(0.3)=Q(0.5)⇒Q=30 N; P=20 N. <span class="zh-block">印刷：Q=30 N、P=20 N → B。</span>';
    }
    var cLive = document.getElementById("exploreCLive");
    if (cLive && phys.kind === "contactRod") {
      cLive.innerHTML = 'Required F = <b>' + fmt(phys.Freq) + '</b> N · R = <b>' + fmt(phys.Rreq) +
        '</b> N · trial F=<b>' + fmt(phys.F) + '</b> N · θ=' + fmt(phys.theta) + '° · mode=' + phys.fMode +
        ' · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. <span class="zh-block">印刷：鉛直 F=25 N；垂直於杆 21.7 / 16.1 N。</span>';
    }
    var tLive = document.getElementById("exploreTLive");
    if (tLive && phys.kind === "hingedString") {
      tLive.innerHTML = 'Required T = <b>' + fmt(phys.Treq) + '</b> N · Ty=<b>' + fmt(phys.Ty) +
        '</b> N · Fgrav=<b>' + fmt(phys.Fgrav) + '</b> N · R=<b>' + fmt(phys.R) + '</b> N @ ' + fmt(phys.Rdeg) +
        '° · trial T=<b>' + fmt(phys.T) + '</b> N · ' + (phys.balanced ? "⚖ balanced" : ("net " + phys.dir)) +
        '. <span class="zh-block">印刷：T=110 N；Ty=55 N；F=60 N；R=95.4 N @ 3°。</span>';
    }
  }

  function syncSliderOutputs() {
    document.querySelectorAll(".row input[type=range]").forEach(function (node) {
      var out = node.parentElement && node.parentElement.querySelector("output");
      if (out) out.textContent = node.value;
    });
  }

  function renderLive() {
    if (state.autoBalance && state.mode === "sandbox" && !state.teacherHideW) {
      applyAutoBalance();
      var sw = document.getElementById("sbW");
      if (sw && state.sandbox.W != null) sw.value = String(state.sandbox.W);
      var sf = document.getElementById("sbF2");
      if (sf && state.sandbox.F2 != null) sf.value = String(state.sandbox.F2);
      var sF = document.getElementById("sbF");
      if (sF && state.sandbox.F != null) sF.value = String(state.sandbox.F);
      var sP = document.getElementById("sbP");
      if (sP && state.sandbox.xP != null) sP.value = String(state.sandbox.xP);
      var sRX = document.getElementById("sbRX");
      if (sRX && state.sandbox.RX != null) sRX.value = String(state.sandbox.RX);
      var sT = document.getElementById("sbT");
      if (sT && state.sandbox.T != null) sT.value = String(state.sandbox.T);
    }
    var phys = physics();
    setTiltTarget(phys);
    renderSvg(phys);
    renderMeters(phys);
    statusFor(phys);
    // Update inspect detail only — do NOT rebuild chips (avoids thrash while dragging).
    renderInspector(phys, true);
    updateLivePanelReadouts(phys);
    syncSliderOutputs();
  }

  function scheduleLive() {
    if (state.liveRaf) return;
    state.liveRaf = requestAnimationFrame(function () {
      state.liveRaf = 0;
      renderLive();
    });
  }

  function bindRangeLive(id, applyFn) {
    var node = document.getElementById(id);
    if (!node) return;
    node.addEventListener("input", function () {
      applyFn(Number(node.value), node);
      var out = node.parentElement.querySelector("output");
      if (out) out.textContent = node.value;
      scheduleLive();
    });
  }

  // Explore / Guided / Variation panel renderers removed — sandbox only.

  function sliderRow(id, label, val, min, max, step) {
    return '<div class="row"><label>' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output>' + val + '</output></div>';
  }

  function renderSandbox(phys) {
    var html = '<h2>Sandbox Lab <span class="zh">自訂實驗</span></h2>';
    html += '<div class="btn-row"><button type="button" class="btn" id="sbReset">Q' + pack.id.slice(1) + ' 還原</button>';
    html += '<button type="button" class="btn primary" id="sbBalance">Balance 一鍵平衡</button>';
    if (pack.kind === "solveWeight") {
      html += '<button type="button" class="btn' + (state.teacherHideW ? ' primary' : '') + '" id="sbHideW">' +
        (state.teacherHideW ? 'Show W 顯示 W' : 'Hide W (exam) 隱藏 W') + '</button>';
    }
    html += "</div>";
    if (!(pack.kind === "solveWeight" && state.teacherHideW)) {
      html += '<label class="check"><input type="checkbox" id="sbAuto"' + (state.autoBalance ? " checked" : "") + '> Auto-Balance' +
        (pack.kind === "netMoment" ? ' (solve end load) <span class="zh">自動維持平衡（調末端力）</span>' :
          (pack.kind === "solveForce" ? ' (solve F₂) <span class="zh">自動維持平衡</span>' :
            (pack.kind === "solveReaction" ? ' (solve R_X) <span class="zh">自動維持平衡（求 R_X）</span>' :
              (pack.kind === "solveEndForce" ? ' (solve F) <span class="zh">自動維持平衡（求 F）</span>' :
                (pack.kind === "solveDistance" ? ' (solve d) <span class="zh">自動維持平衡（求 d）</span>' :
                  (pack.kind === "dualSupport" ? ' (solve Q) <span class="zh">自動維持平衡（求 Q）</span>' :
                    (pack.kind === "contactRod" ? ' (solve F) <span class="zh">自動維持平衡（求 F）</span>' :
                      (pack.kind === "hingedString" ? ' (solve T) <span class="zh">自動維持平衡（求 T）</span>' :
                        ' (solve W) <span class="zh">自動維持平衡</span>')))))))) + '</label>';
    }
    if (pack.kind !== "solveForce" && pack.kind !== "solveReaction" && pack.kind !== "dualSupport" && pack.kind !== "solveDistance") {
      html += '<label class="check"><input type="checkbox" id="sbR"' + (state.showReaction ? " checked" : "") + '> Show pivot reaction R <span class="zh">顯示支點反作用力 R</span></label>';
    }
    var sb = state.sandbox;
    if (pack.kind === "netMoment") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Forces (' + pack.forceUnit + ')</h3>';
      html += sliderRow("sbW", "Beam / rule weight", sb.W, pack.id === "q6" ? 1 : 0.5, pack.id === "q6" ? 10 : 8, 0.5);
      html += sliderRow("sbF", "End load", sb.F, 0, pack.id === "q6" ? 8 : 10, 0.5);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Positions (' + pack.lengthUnit + ')</h3>';
      html += sliderRow("sbL", "Length L", sb.L, pack.id === "q6" ? 2 : 0.8, pack.id === "q6" ? 6 : 1.2, pack.id === "q6" ? 0.5 : 0.05);
      html += sliderRow("sbP", "Pivot from left", sb.xP, 0.2, sb.L - 0.2, pack.id === "q6" ? 0.1 : 0.05);
      html += '<p class="cap">Moving P past the midpoint correctly flips the weight\'s sense (ACW ↔ CW). <span class="zh">支點越过中點時，自重轉向會正確對調。</span></p>';
    } else if (pack.kind === "solveForce") {
      html += sliderRow("sbF2", "F₂ (N)", sb.F2, 0, 40, 0.1);
      html += sliderRow("sbDF2", "F₁–F₂ distance (m)", sb.dF2, 0.05, 0.25, 0.01);
      html += sliderRow("sbWs", "Stick weight (N)", sb.Ws, 0.5, 3, 0.1);
      html += sliderRow("sbWp", "Phone weight (N)", sb.Wp, 0.5, 4, 0.1);
      html += sliderRow("sbL", "Stick length L (m)", sb.L, 0.4, 1.0, 0.05);
      html += '<p class="cap">Keep F₁↓ / F₂↑ — this is a selfie stick + phone, not a plank. <span class="zh">保持 F₁↓／F₂↑；這是自拍棍＋手機，不是木板。</span></p>';
    } else if (pack.kind === "solveReaction") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Load &amp; geometry</h3>';
      html += sliderRow("sbW", "Total weight W (N)", sb.W, 40, 300, 2);
      html += sliderRow("sbL", "Wheel span X–Y (m)", sb.L, 0.4, 1.2, 0.05);
      html += sliderRow("sbDGY", "G from Y (m)", sb.dGY, 0.1, Math.max(0.15, sb.L - 0.1), 0.05);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Reactions</h3>';
      html += sliderRow("sbRX", "Trial R_X (N)", sb.RX, 0, 300, 1);
      html += '<p class="cap" id="exploreRXLive">Required R_X = <b>' + fmt(phys.RXreq) + '</b> N · R_Y = <b>' + fmt(phys.RYreq) +
        '</b> N. Printed: R_X(0.7)=154(0.5)⇒110 N. <span class="zh-block">印刷：對 Y 取矩得 R_X=110 N；R_Y=44 N。</span></p>';
    } else if (pack.kind === "solveEndForce") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Forces</h3>';
      html += sliderRow("sbF", "Trial F at X (N)", sb.F, 0, 40, 0.5);
      html += sliderRow("sbW", "Beam weight W (N)", sb.W, 2, 30, 0.5);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Geometry</h3>';
      html += sliderRow("sbL", "Beam length L (m)", sb.L, 0.6, 1.5, 0.05);
      html += sliderRow("sbP", "Pivot from X (m)", sb.xP, 0.1, Math.max(0.15, sb.L / 2), 0.05);
      html += '<p class="cap" id="exploreFLive">Required F = <b>' + fmt(phys.Freq) + '</b> N · R_P = <b>' + fmt(phys.R) +
        '</b> N. Printed: F(0.2)=10(0.3)⇒15 N; R_P=25 N. <span class="zh-block">印刷：F=15 N、R_P=25 N → B。</span></p>';
    } else if (pack.kind === "solveDistance") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Masses (kg)</h3>';
      html += sliderRow("sbMP", "Mass P (left)", sb.mP, 0.2, 2, 0.1);
      html += sliderRow("sbMQ", "Mass Q (right)", sb.mQ, 0.5, 5, 0.1);
      html += sliderRow("sbMBar", "Bar mass", sb.mBar, 0.1, 1.5, 0.1);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Geometry</h3>';
      html += sliderRow("sbL", "Bar length L (m)", sb.L, 0.5, 1.2, 0.05);
      html += sliderRow("sbD", "Trial d (m)", sb.d, 0.05, Math.max(0.1, sb.L - 0.1), 0.005);
      html += '<p class="cap" id="exploreDLive">Required d = <b>' + fmt(phys.dReq * 100, 1) + ' cm</b>. Printed option C. <span class="zh-block">印刷：d=20.5 cm → C。</span></p>';
    } else if (pack.kind === "dualSupport") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Load &amp; geometry</h3>';
      html += sliderRow("sbW", "Rod weight W (N)", sb.W, 20, 100, 1);
      html += sliderRow("sbL", "Rod length L (m)", sb.L, 0.8, 1.5, 0.05);
      html += sliderRow("sbP", "P from left end (m)", sb.xP, 0.05, 0.4, 0.05);
      html += sliderRow("sbXQ", "Q from left end (m)", sb.xQ, 0.4, Math.max(0.5, sb.L - 0.05), 0.05);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Readings</h3>';
      html += sliderRow("sbQ", "Trial Q (N)", sb.Q, 0, 80, 1);
      html += '<p class="cap" id="exploreQLive">Required Q = <b>' + fmt(phys.Qreq) + '</b> N · P = <b>' + fmt(phys.Preq) +
        '</b> N. Printed: 50(0.3)=Q(0.5)⇒30 N; P=20 N. <span class="zh-block">印刷：Q=30 N、P=20 N → B。</span></p>';
    } else if (pack.kind === "contactRod") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Geometry &amp; mode</h3>';
      html += sliderRow("sbTheta", "Angle θ (°)", sb.theta, 10, 70, 1);
      html += sliderRow("sbL", "Rod length L (m)", sb.L, 0.6, 2.0, 0.1);
      html += sliderRow("sbW", "Rod weight W (N)", sb.W, 10, 100, 1);
      html += '<div class="btn-row" style="margin:6px 0">';
      html += '<button type="button" class="btn' + (sb.fMode !== "perp" ? ' primary' : '') + '" id="sbModeVert">F vertical 鉛直</button>';
      html += '<button type="button" class="btn' + (sb.fMode === "perp" ? ' primary' : '') + '" id="sbModePerp">F ⊥ rod 垂直於杆</button>';
      html += '</div>';
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Force</h3>';
      html += sliderRow("sbF", "Trial F (N)", sb.F, 0, 60, 0.1);
      html += '<p class="cap" id="exploreCLive">Required F = <b>' + fmt(phys.Freq) + '</b> N · R = <b>' + fmt(phys.Rreq) +
        '</b> N. <span class="zh-block">印刷：鉛直 F=25 N；⊥杆 21.7(30°)/16.1(50°) N。</span></p>';
    } else if (pack.kind === "hingedString") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Loads &amp; geometry</h3>';
      html += sliderRow("sbWrod", "Rod weight (N)", sb.Wrod, 2, 40, 1);
      html += sliderRow("sbWblock", "Block weight (N)", sb.Wblock, 10, 120, 1);
      html += sliderRow("sbL", "Rod length L (m)", sb.L, 0.5, 2.0, 0.05);
      html += sliderRow("sbAlpha", "String angle α (°)", sb.alpha, 10, 80, 1);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Tension</h3>';
      html += sliderRow("sbT", "Trial T (N)", sb.T, 0, 250, 1);
      html += '<p class="cap" id="exploreTLive">Required T = <b>' + fmt(phys.Treq) + '</b> N · Ty = <b>' + fmt(phys.Ty) +
        '</b> N · Fgrav = <b>' + fmt(phys.Fgrav) + '</b> N · R = <b>' + fmt(phys.R) + '</b> N @ ' + fmt(phys.Rdeg) +
        '°. <span class="zh-block">印刷：T=110；Ty=55；F=60；R=95.4 N @ 3°。</span></p>';
    } else {
      if (!state.teacherHideW) html += sliderRow("sbW", "Rod weight W (N)", sb.W, 0, 20, 0.5);
      else {
        html += '<div class="feedback info">Exam mode: W is hidden. Balance or enter a trial after revealing. Required W = <b>' + fmt(phys.Wreq) + '</b> N once you check. <span class="zh-block">出題模式：已隱藏 W。</span></div>';
        html += '<div class="row"><label>Trial W (N)</label><input type="number" id="sbTrialW" step="0.5" value=""><button type="button" class="btn" id="sbApplyTrial">Apply</button></div>';
      }
      html += sliderRow("sb14", "Left force (N)", sb.F14, 1, 30, 1);
      html += sliderRow("sb3", "Right force (N)", sb.F3, 0, 20, 1);
      html += '<p class="cap">Pivot fixed at ℓ/4; length in units of ℓ. <span class="zh">支點固定在 ℓ/4；長度以 ℓ 為單位。</span></p>';
    }
    el.panelSandbox.innerHTML = html;
    function bind(id, key) {
      var node = document.getElementById(id);
      if (!node) return;
      function syncOut() {
        var parent = node.parentElement;
        var out = parent && parent.querySelector ? parent.querySelector("output") : null;
        if (out) out.textContent = node.value;
      }
      node.addEventListener("input", function () {
        state.sandbox[key] = Number(node.value);
        if (key === "L" && state.sandbox.xP != null) {
          state.sandbox.xP = clamp(state.sandbox.xP, 0.2, state.sandbox.L - 0.2);
          var pNode = document.getElementById("sbP");
          if (pNode) {
            pNode.max = String(state.sandbox.L - 0.2);
            pNode.value = String(state.sandbox.xP);
          }
        }
        syncOut();
        scheduleLive();
      });
      syncOut();
    }
    bind("sbW", "W"); bind("sbF", "F"); bind("sbL", "L"); bind("sbP", "xP");
    bind("sbF2", "F2"); bind("sbDF2", "dF2"); bind("sbWs", "Ws"); bind("sbWp", "Wp");
    bind("sb14", "F14"); bind("sb3", "F3");
    bind("sbDGY", "dGY"); bind("sbRX", "RX");
    bind("sbMP", "mP"); bind("sbMQ", "mQ"); bind("sbMBar", "mBar"); bind("sbD", "d");
    bind("sbXQ", "xQ"); bind("sbQ", "Q");
    bind("sbTheta", "theta"); bind("sbT", "T"); bind("sbAlpha", "alpha");
    bind("sbWrod", "Wrod"); bind("sbWblock", "Wblock");
    if (pack.kind === "solveReaction") {
      var sbLnode = document.getElementById("sbL");
      if (sbLnode) {
        sbLnode.addEventListener("input", function () {
          state.sandbox.dGY = clamp(state.sandbox.dGY, 0.05, Math.max(0.05, state.sandbox.L - 0.05));
          var dNode = document.getElementById("sbDGY");
          if (dNode) {
            dNode.max = String(Math.max(0.15, state.sandbox.L - 0.1));
            dNode.value = String(state.sandbox.dGY);
            var out = dNode.parentElement && dNode.parentElement.querySelector("output");
            if (out) out.textContent = dNode.value;
          }
        });
      }
    }
    if (pack.kind === "netMoment" && state.autoBalance) {
      var lockF = document.getElementById("sbF");
      if (lockF) lockF.disabled = true;
    }
    if (pack.kind === "solveForce" && state.autoBalance) {
      var lockF2 = document.getElementById("sbF2");
      if (lockF2) lockF2.disabled = true;
    }
    if (pack.kind === "solveWeight" && state.autoBalance && !state.teacherHideW) {
      var lockW = document.getElementById("sbW");
      if (lockW) lockW.disabled = true;
    }
    if (pack.kind === "solveReaction" && state.autoBalance) {
      var lockRX = document.getElementById("sbRX");
      if (lockRX) lockRX.disabled = true;
    }
    if (pack.kind === "solveEndForce" && state.autoBalance) {
      var lockFend = document.getElementById("sbF");
      if (lockFend) lockFend.disabled = true;
    }
    if (pack.kind === "solveDistance" && state.autoBalance) {
      var lockD = document.getElementById("sbD");
      if (lockD) lockD.disabled = true;
    }
    if (pack.kind === "dualSupport" && state.autoBalance) {
      var lockQ = document.getElementById("sbQ");
      if (lockQ) lockQ.disabled = true;
    }
    if (pack.kind === "contactRod" && state.autoBalance) {
      var lockCF = document.getElementById("sbF");
      if (lockCF) lockCF.disabled = true;
    }
    if (pack.kind === "hingedString" && state.autoBalance) {
      var lockT = document.getElementById("sbT");
      if (lockT) lockT.disabled = true;
    }
    var modeV = document.getElementById("sbModeVert");
    if (modeV) modeV.addEventListener("click", function () {
      state.sandbox.fMode = "vertical";
      if (state.autoBalance) applyAutoBalance();
      renderAll();
    });
    var modeP = document.getElementById("sbModePerp");
    if (modeP) modeP.addEventListener("click", function () {
      state.sandbox.fMode = "perp";
      if (state.autoBalance) applyAutoBalance();
      renderAll();
    });
    var resetBtn = document.getElementById("sbReset");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      state.sandbox = makeSandboxDefaults();
      state.autoBalance = false;
      state.teacherHideW = false;
      renderAll();
    });
    var bal = document.getElementById("sbBalance");
    if (bal) bal.addEventListener("click", function () {
      if (pack.kind === "netMoment") {
        balanceNetMoment(state.sandbox);
      } else {
        var p = physics();
        if (p.kind === "solveForce") state.sandbox.F2 = p.F2req;
        if (p.kind === "solveWeight") {
          state.sandbox.W = Math.max(0, p.Wreq);
          state.teacherHideW = false;
        }
        if (p.kind === "solveReaction") state.sandbox.RX = r1(p.RXreq);
        if (p.kind === "solveEndForce") state.sandbox.F = r1(p.Freq);
        if (p.kind === "solveDistance") state.sandbox.d = p.dReq;
        if (p.kind === "dualSupport") state.sandbox.Q = r1(p.Qreq);
        if (p.kind === "contactRod") state.sandbox.F = r1(p.Freq);
        if (p.kind === "hingedString") state.sandbox.T = r1(p.Treq);
      }
      renderAll();
    });
    var hideBtn = document.getElementById("sbHideW");
    if (hideBtn) hideBtn.addEventListener("click", function () {
      state.teacherHideW = !state.teacherHideW;
      if (state.teacherHideW) state.autoBalance = false;
      renderAll();
    });
    var trial = document.getElementById("sbApplyTrial");
    if (trial) trial.addEventListener("click", function () {
      var v = Number(document.getElementById("sbTrialW").value);
      if (!isNaN(v)) {
        state.sandbox.W = v;
        state.teacherHideW = false;
        renderAll();
      }
    });
    var auto = document.getElementById("sbAuto");
    if (auto) auto.addEventListener("change", function (e) { state.autoBalance = e.target.checked; renderAll(); });
    var sbR = document.getElementById("sbR");
    if (sbR) sbR.addEventListener("change", function (e) { state.showReaction = e.target.checked; renderAll(); });
  }

  function renderAll() {
    state.mode = "sandbox";
    if (state.autoBalance && !state.teacherHideW) {
      applyAutoBalance();
    }
    var phys = physics();
    if (el.panelSandbox) el.panelSandbox.classList.remove("hidden");
    setTiltTarget(phys);
    renderSvg(phys);
    renderMeters(phys);
    statusFor(phys);
    renderInspector(phys, false);
    // Full panel rebuild only on renderAll (discrete UI changes) — NOT on slider drag.
    renderSandbox(phys);
  }

  // Seed explore trial F2 for selfie stick at printed required value
  if (pack.kind === "solveForce") state.scenario.F2Trial = pack.printed.F2;

  renderAll();
})();
