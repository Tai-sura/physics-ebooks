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
    mode: "explore",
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
    panelsBuilt: { explore: false, guided: false, practice: false, sandbox: false }
  };

  function makeSandboxDefaults() {
    var p = pack.printed;
    if (pack.kind === "netMoment") {
      return { L: p.L, xP: p.xP, W: p.W, F: p.F };
    }
    if (pack.kind === "solveForce") {
      return { L: p.L, dF2: p.dF2, Ws: p.Ws, Wp: p.Wp, F2: p.F2 };
    }
    return { L: p.L, xP: p.xP, F14: p.F14, F3: p.F3, W: p.W };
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
    '  <div class="mode-tabs">',
    '    <button type="button" class="mode-tab on" data-mode="explore">Explore <span class="zh">自由探索</span></button>',
    '    <button type="button" class="mode-tab" data-mode="guided">Step-by-Step <span class="zh">分步解題</span></button>',
    '    <button type="button" class="mode-tab" data-mode="practice">Variation <span class="zh">變式挑戰</span></button>',
    '    <button type="button" class="mode-tab" data-mode="sandbox">Sandbox <span class="zh">自訂實驗</span></button>',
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
    '      <div class="meter-rows">',
    '        <div class="meter-row"><span style="color:var(--acw);font-weight:700">ACW ↺</span><div class="meter-track"><div class="meter-fill-acw" id="mAcw"></div></div><span id="mAcwVal">0</span></div>',
    '        <div class="meter-row"><span style="color:var(--cw);font-weight:700">CW ↻</span><div class="meter-track"><div class="meter-fill-cw" id="mCw"></div></div><span id="mCwVal">0</span></div>',
    '      </div>',
    '      <div class="eq-box" id="eqBox" style="margin-top:8px"></div>',
    '    </div>',
    '  </div>',
    '  <div class="col-right">',
    '    <div class="card panel" id="panelExplore"></div>',
    '    <div class="card panel hidden" id="panelGuided"></div>',
    '    <div class="card panel hidden" id="panelPractice"></div>',
    '    <div class="card panel hidden" id="panelSandbox"></div>',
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
    mAcw: document.getElementById("mAcw"),
    mCw: document.getElementById("mCw"),
    mAcwVal: document.getElementById("mAcwVal"),
    mCwVal: document.getElementById("mCwVal"),
    eqBox: document.getElementById("eqBox"),
    panelExplore: document.getElementById("panelExplore"),
    panelGuided: document.getElementById("panelGuided"),
    panelPractice: document.getElementById("panelPractice"),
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

  document.querySelectorAll(".mode-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.mode = btn.getAttribute("data-mode");
      document.querySelectorAll(".mode-tab").forEach(function (b) { b.classList.toggle("on", b === btn); });
      if (state.mode === "explore" || state.mode === "guided") state.scenario = clone(pack.printed);
      if (state.mode === "practice") randomizePractice();
      if (state.mode === "sandbox") {
        state.sandbox = makeSandboxDefaults();
        state.teacherHideW = false;
        state.autoBalance = false;
      }
      state.guidedStep = 1;
      state.guidedAnswers = {};
      state.exploreChoice = null;
      state.practiceOk = null;
      renderAll();
    });
  });
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.lang = btn.getAttribute("data-lang");
      document.querySelectorAll(".lang-btn").forEach(function (b) { b.classList.toggle("on", b === btn); });
      document.body.classList.remove("lang-en", "lang-zh");
      if (state.lang === "en") document.body.classList.add("lang-en");
      if (state.lang === "zh") document.body.classList.add("lang-zh");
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
    var pivotX = pack.kind === "solveForce" ? mapX(0, L) : mapX(phys.xP != null ? phys.xP : 0, L);
    var parts = [];
    parts.push('<defs>');
    parts.push('<marker id="arrowDown" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#1f2933"/></marker>');
    parts.push('<filter id="glow"><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#1d4ed8" flood-opacity="0.85"/></filter>');
    parts.push('</defs>');
    parts.push('<text x="24" y="28" font-size="13" fill="#62748a">' + pack.id.toUpperCase() + ' · ' + (pack.body || pack.kind) + '</text>');
    if (state.dsinShown) {
      parts.push('<text x="24" y="48" font-size="11" fill="#475569">θ = ∠(F, body) · level → d sinθ = d · ANS still uses along-body d</text>');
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
    if (state.dsinShown) {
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

    // pivot / hand support (fixed)
    if (pack.kind === "solveForce") {
      var hx = mapX(phys.dF2 / 2, L);
      parts.push('<ellipse cx="' + hx + '" cy="' + (y + 42) + '" rx="32" ry="18" fill="#fde68a" stroke="#b45309"/>');
      parts.push('<text x="' + hx + '" y="' + (y + 46) + '" text-anchor="middle" font-size="11" font-weight="700">hand</text>');
      parts.push('<text x="' + hx + '" y="' + (y + 72) + '" text-anchor="middle" font-size="11" fill="#64748b">moments about F₁</text>');
    } else {
      var px = mapX(phys.xP, L);
      parts.push('<polygon points="' + px + "," + y + " " + (px - 18) + "," + (y + 36) + " " + (px + 18) + "," + (y + 36) + '" fill="#93c5fd" stroke="#1d4ed8"/>');
      parts.push('<text x="' + px + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" font-weight="700">P</text>');
      if (phys.dir !== "BAL") {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' + (phys.dir === "ACW" ? "↺ ACW" : "↻ CW") + "</text>");
      } else {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="#15803d">⚖ balanced</text>');
      }
      if (state.showReaction && phys.R) {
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

  function renderMeters(phys) {
    var maxM = Math.max(phys.acw, phys.cw, 0.01) * 1.15;
    el.mAcw.style.width = (100 * phys.acw / maxM) + "%";
    el.mCw.style.width = (100 * phys.cw / maxM) + "%";
    el.mAcwVal.textContent = fmt(phys.acw) + " " + pack.momentUnit;
    el.mCwVal.textContent = fmt(phys.cw) + " " + pack.momentUnit;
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
    }
    el.inspDetail.innerHTML = detail;
  }

  function setTiltTarget(phys) {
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
  }

  function syncSliderOutputs() {
    document.querySelectorAll(".row input[type=range]").forEach(function (node) {
      var out = node.parentElement && node.parentElement.querySelector("output");
      if (out) out.textContent = node.value;
    });
  }

  function renderLive() {
    if (state.autoBalance && state.mode === "sandbox" && !state.teacherHideW) {
      var probe = physics();
      if (probe.kind === "solveWeight") {
        state.sandbox.W = Math.max(0, r1(probe.Wreq));
        var sw = document.getElementById("sbW");
        if (sw) { sw.value = String(state.sandbox.W); }
      }
      if (probe.kind === "solveForce") {
        state.sandbox.F2 = probe.F2req;
        var sf = document.getElementById("sbF2");
        if (sf) { sf.value = String(state.sandbox.F2); }
      }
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

  function renderExplore(phys) {
    var html = '<h2>Explore <span class="zh">自由探索</span></h2>';
    html += '<p style="margin:0 0 8px;color:#62748a;font-size:13px">Printed defaults loaded. Use the trial control, then check the MCQ. <span class="zh-block">已載入印刷預設；可調試探值後核對 MCQ。</span></p>';
    if (pack.kind !== "solveForce") {
      html += '<label class="check"><input type="checkbox" id="chkR"' + (state.showReaction ? " checked" : "") + '> Show pivot reaction R <span class="zh">顯示支點反作用力 R</span></label>';
    }
    if (pack.kind === "solveWeight") {
      html += '<h3 style="font-size:13px;margin:8px 0 6px">Assessment trial <span class="zh">考核試探</span></h3>';
      html += sliderRow("exploreW", "Trial W (N)", state.scenario.W, 0, 20, 0.5);
      html += '<div class="feedback info" id="exploreWLive"></div>';
    }
    if (pack.kind === "solveForce") {
      var trial = state.scenario.F2Trial != null ? state.scenario.F2Trial : phys.F2req;
      html += '<h3 style="font-size:13px;margin:8px 0 6px">Assessment trial <span class="zh">考核試探</span></h3>';
      html += sliderRow("exploreF2", "Trial F₂ (N)", trial, 0, 40, 0.1);
      html += '<div class="feedback info" id="exploreF2Live"></div>';
    }
    if (pack.kind === "netMoment") {
      html += '<h3 style="font-size:13px;margin:8px 0 6px">Assessment sliders <span class="zh">考核重點滑桿</span></h3>';
      if (pack.id === "q6") {
        html += sliderRow("exploreW", "Beam weight (kN)", state.scenario.W, 1, 10, 0.5);
        html += sliderRow("exploreF", "Right-end force (kN)", state.scenario.F, 0, 8, 0.5);
        html += sliderRow("exploreP", "Pivot P from left (m)", state.scenario.xP, 0.5, state.scenario.L - 0.5, 0.1);
        html += '<p class="cap">Printed: W=4 kN, P at 3 m (1 m from right), F=2 kN → net 2 kN m ACW (B). <span class="zh-block">印刷：樑重 4 kN、P 距左 3 m（右 1 m）、右端 2 kN → 合力矩 2 kN m 逆時針（B）。</span></p>';
      } else {
        // Q7 metre rule — expose cm teaching
        html += sliderRow("exploreW", "Rule weight (N)", state.scenario.W, 0.5, 8, 0.5);
        html += sliderRow("exploreF", "Hang weight at 100 cm (N)", state.scenario.F, 0, 10, 0.5);
        html += sliderRow("exploreP", "Pivot mark (cm)", Math.round(state.scenario.xP * 100), 40, 90, 1);
        html += '<p class="cap">Printed: 2 N rule, P at 70 cm, 5 N at 100 cm → 1.1 N m CW (C). Convert cm→m. <span class="zh-block">印刷：米尺 2 N、支於 70 cm、5 N 在 100 cm → 1.1 N m 順時針（C）。先 cm→m。</span></p>';
      }
      html += '<div class="feedback info" id="exploreArmLive" style="margin-bottom:6px"></div>';
      html += '<div class="feedback info" id="exploreNetLive"></div>';
    }
    html += '<div class="mcq" style="margin-top:8px">';
    pack.options.forEach(function (opt) {
      var cls = "";
      if (state.exploreChoice === opt.id) cls = opt.id === pack.answerLetter ? "on-ok" : "on-bad";
      html += '<button type="button" data-opt="' + opt.id + '" class="' + cls + '"><b>' + opt.id + '.</b> ' + opt.en + '<span class="zh-block">' + opt.zh + "</span></button>";
    });
    html += "</div>";
    if (state.exploreChoice) {
      html += state.exploreChoice === pack.answerLetter
        ? '<div class="feedback ok">Correct — matches ANS / solutions.js. <span class="zh">正確，與 ANS 一致。</span></div>'
        : '<div class="feedback bad">Not yet — ' + pack.trapEn + ' <span class="zh-block">' + pack.trapZh + '</span></div>';
    }
    html += '<div class="btn-row"><button type="button" class="btn" id="btnResetPrinted">Reset printed <span class="zh">還原印刷</span></button></div>';
    el.panelExplore.innerHTML = html;
    var chk = document.getElementById("chkR");
    if (chk) chk.addEventListener("change", function () { state.showReaction = chk.checked; scheduleLive(); });
    bindRangeLive("exploreW", function (v) { state.scenario.W = v; });
    bindRangeLive("exploreF", function (v) { state.scenario.F = v; });
    bindRangeLive("exploreP", function (v) {
      if (pack.id === "q7") state.scenario.xP = clamp(v / 100, 0.2, state.scenario.L - 0.05);
      else state.scenario.xP = clamp(v, 0.2, state.scenario.L - 0.2);
    });
    bindRangeLive("exploreF2", function (v) { state.scenario.F2Trial = v; });
    updateLivePanelReadouts(phys);
    el.panelExplore.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () { state.exploreChoice = b.getAttribute("data-opt"); renderAll(); });
    });
    var br = document.getElementById("btnResetPrinted");
    if (br) br.addEventListener("click", function () {
      state.scenario = clone(pack.printed);
      state.exploreChoice = null;
      renderAll();
    });
  }

  function sliderRow(id, label, val, min, max, step) {
    return '<div class="row"><label>' + label + '</label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output>' + val + '</output></div>';
  }

  function renderGuided(phys) {
    var steps = pack.worked;
    var stepsZh = pack.workedZh;
    var html = '<h2>Step-by-Step <span class="zh">分步解題</span></h2>';
    html += '<div class="status-row"><span class="pill">Step ' + state.guidedStep + ' / ' + steps.length + '</span></div>';
    html += '<div class="feedback info">' + steps[state.guidedStep - 1] + '<span class="zh-block">' + stepsZh[state.guidedStep - 1] + "</span></div>";
    if (state.guidedStep === steps.length) {
      html += '<div class="mcq" style="margin-top:8px">';
      pack.options.forEach(function (opt) {
        var cls = "";
        if (state.exploreChoice === opt.id) cls = opt.id === pack.answerLetter ? "on-ok" : "on-bad";
        html += '<button type="button" data-opt="' + opt.id + '" class="' + cls + '"><b>' + opt.id + '.</b> ' + opt.en + "</button>";
      });
      html += "</div>";
      if (state.exploreChoice) {
        html += state.exploreChoice === pack.answerLetter
          ? '<div class="feedback ok">Correct. <span class="zh">正確。</span></div>'
          : '<div class="feedback bad">Try again — ' + pack.trapEn + '</div>';
      }
    }
    html += '<div class="btn-row">';
    html += '<button type="button" class="btn" id="gPrev"' + (state.guidedStep === 1 ? " disabled" : "") + '>Back</button>';
    html += '<button type="button" class="btn primary" id="gNext"' + (state.guidedStep === steps.length ? " disabled" : "") + '>Next</button>';
    html += "</div>";
    html += '<p class="cap">⚠ ' + pack.trapEn + '<span class="zh-block">' + pack.trapZh + "</span></p>";
    el.panelGuided.innerHTML = html;
    document.getElementById("gPrev").addEventListener("click", function () { state.guidedStep = Math.max(1, state.guidedStep - 1); renderAll(); });
    document.getElementById("gNext").addEventListener("click", function () { state.guidedStep = Math.min(steps.length, state.guidedStep + 1); renderAll(); });
    el.panelGuided.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () { state.exploreChoice = b.getAttribute("data-opt"); renderAll(); });
    });
  }

  function randomizePractice() {
    state.practiceInput = "";
    state.practiceOk = null;
    state.guidedAnswers = {};
    if (pack.kind === "netMoment") {
      var base = clone(pack.printed);
      var choices = pack.id === "q6"
        ? [{ W: 4, F: 2 }, { W: 5, F: 3 }, { W: 6, F: 2 }, { W: 3, F: 1 }]
        : [{ W: 2, F: 5 }, { W: 2, F: 4 }, { W: 3, F: 5 }, { W: 1, F: 5 }];
      var pick = choices[Math.floor(Math.random() * choices.length)];
      base.W = pick.W; base.F = pick.F;
      state.scenario = base;
    } else if (pack.kind === "solveForce") {
      var L = 0.7, dF2 = [0.08, 0.1, 0.12][Math.floor(Math.random() * 3)];
      var Ws = 1.5, Wp = 2.0;
      state.scenario = { L: L, dF2: dF2, Ws: Ws, Wp: Wp, F2: r2((Ws * L / 2 + Wp * L) / dF2) };
    } else {
      var pairs = [{ F14: 14, F3: 3, W: 5 }, { F14: 11, F3: 2, W: 5 }, { F14: 17, F3: 4, W: 5 }, { F14: 10, F3: 1, W: 7 }];
      var p = pairs[Math.floor(Math.random() * pairs.length)];
      state.scenario = { L: 1, xP: 0.25, F14: p.F14, F3: p.F3, W: p.W };
    }
  }

  function liveWorkedLines(phys) {
    if (phys.kind === "netMoment") {
      return [
        "Weight arm about P = " + fmt(phys.dW) + " m (" + (phys.cgSide === "left" ? "ACW" : "CW") + ").",
        "End force arm = " + fmt(phys.dF) + " m (CW).",
        "M_ACW = " + fmt(phys.acw) + " " + pack.momentUnit + "; M_CW = " + fmt(phys.cw) + " " + pack.momentUnit + ".",
        "Resultant = " + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " " + (phys.dir === "ACW" ? "anti-clockwise" : (phys.dir === "CW" ? "clockwise" : "0")) + "."
      ];
    }
    if (phys.kind === "solveForce") {
      return [
        "Moments about F₁ (F₁ arm = 0).",
        fmt(phys.Ws) + "(" + fmt(phys.L / 2) + ")+" + fmt(phys.Wp) + "(" + fmt(phys.L) + ") = F₂(" + fmt(phys.dF2) + ")",
        "F₂ = " + approxPrintF2(phys.F2req) + " N."
      ];
    }
    return [
      "Take moments about the pivot.",
      phys.F14 + "(ℓ/4) = W(ℓ/4)+" + phys.F3 + "(3ℓ/4)",
      "W = " + fmt(phys.Wreq) + " N."
    ];
  }

  function practiceAnswer(phys) {
    if (phys.kind === "netMoment") return { value: Math.abs(phys.net), dir: phys.dir, label: fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " " + (phys.dir === "ACW" ? "ACW" : "CW") };
    if (phys.kind === "solveForce") return { value: phys.F2req, label: approxPrintF2(phys.F2req) + " N" };
    return { value: phys.Wreq, label: fmt(phys.Wreq) + " N" };
  }

  function renderPractice(phys) {
    var ans = practiceAnswer(phys);
    var html = '<h2>Variation <span class="zh">變式挑戰</span></h2>';
    html += '<p style="margin:0 0 8px;color:#62748a;font-size:13px">Same geometry family, fresh numbers. Enter the answer. <span class="zh-block">同族幾何、新數值；輸入答案。</span></p>';
    html += '<div class="row"><label>Your answer</label><input type="number" id="pracIn" step="0.1" value="' + (state.practiceInput || "") + '"><span style="color:#8492a6;font-size:12px">' + (phys.kind === "netMoment" ? pack.momentUnit + " (+ dir)" : pack.forceUnit) + "</span></div>";
    if (phys.kind === "netMoment") {
      html += '<div class="choice-pills" style="margin-bottom:8px">';
      html += '<button type="button" class="choice-pill' + (state.guidedAnswers.dir === "ACW" ? " ok" : "") + '" data-dir="ACW">↺ ACW</button>';
      html += '<button type="button" class="choice-pill' + (state.guidedAnswers.dir === "CW" ? " ok" : "") + '" data-dir="CW">↻ CW</button>';
      html += "</div>";
    }
    html += '<div class="btn-row"><button type="button" class="btn primary" id="pracCheck">Check</button><button type="button" class="btn" id="pracNext">New variation</button><button type="button" class="btn" id="pracReveal">Show solution</button></div>';
    html += '<div>Streak: <b>' + state.streak + '</b></div>';
    if (state.practiceOk === true) html += '<div class="feedback ok">Correct: ' + ans.label + '</div>';
    if (state.practiceOk === false) html += '<div class="feedback bad">Not yet. Hint: ' + pack.trapEn + '</div>';
    if (state.practiceOk === "reveal") {
      html += '<div class="feedback info">' + liveWorkedLines(phys).map(function (s, i) { return (i + 1) + ". " + s; }).join("<br>") + "</div>";
    }
    el.panelPractice.innerHTML = html;
    document.getElementById("pracIn").addEventListener("input", function (e) { state.practiceInput = e.target.value; });
    el.panelPractice.querySelectorAll("[data-dir]").forEach(function (b) {
      b.addEventListener("click", function () { state.guidedAnswers.dir = b.getAttribute("data-dir"); renderAll(); });
    });
    document.getElementById("pracCheck").addEventListener("click", function () {
      var v = Number(state.practiceInput);
      var ok = Math.abs(v - ans.value) <= 0.15;
      if (phys.kind === "netMoment") ok = ok && state.guidedAnswers.dir === ans.dir;
      state.practiceOk = ok;
      if (ok) state.streak += 1; else state.streak = 0;
      renderAll();
    });
    document.getElementById("pracNext").addEventListener("click", function () { randomizePractice(); renderAll(); });
    document.getElementById("pracReveal").addEventListener("click", function () { state.practiceOk = "reveal"; renderAll(); });
  }

  function renderSandbox(phys) {
    var html = '<h2>Sandbox Lab <span class="zh">自訂實驗</span></h2>';
    html += '<div class="btn-row"><button type="button" class="btn" id="sbReset">Q' + pack.id.slice(1) + ' 還原</button>';
    if (pack.kind !== "netMoment") html += '<button type="button" class="btn primary" id="sbBalance">Balance 一鍵平衡</button>';
    if (pack.kind === "solveWeight") {
      html += '<button type="button" class="btn' + (state.teacherHideW ? ' primary' : '') + '" id="sbHideW">' +
        (state.teacherHideW ? 'Show W 顯示 W' : 'Hide W (exam) 隱藏 W') + '</button>';
    }
    html += "</div>";
    if (!(pack.kind === "solveWeight" && state.teacherHideW)) {
      html += '<label class="check"><input type="checkbox" id="sbAuto"' + (state.autoBalance ? " checked" : "") + '> Auto-Balance <span class="zh">自動維持平衡</span></label>';
    }
    if (pack.kind !== "solveForce") {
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
        var out = node.parentElement.querySelector("output");
        if (out) out.textContent = node.value;
        scheduleLive();
      });
      var out = node.parentElement.querySelector("output");
      if (out) out.textContent = node.value;
    }
    bind("sbW", "W"); bind("sbF", "F"); bind("sbL", "L"); bind("sbP", "xP");
    bind("sbF2", "F2"); bind("sbDF2", "dF2"); bind("sbWs", "Ws"); bind("sbWp", "Wp");
    bind("sb14", "F14"); bind("sb3", "F3");
    document.getElementById("sbReset").addEventListener("click", function () {
      state.sandbox = makeSandboxDefaults();
      state.autoBalance = false;
      state.teacherHideW = false;
      renderAll();
    });
    var bal = document.getElementById("sbBalance");
    if (bal) bal.addEventListener("click", function () {
      var p = physics();
      if (p.kind === "solveForce") state.sandbox.F2 = p.F2req;
      if (p.kind === "solveWeight") {
        state.sandbox.W = Math.max(0, p.Wreq);
        state.teacherHideW = false;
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
    if (state.autoBalance && state.mode === "sandbox" && !state.teacherHideW) {
      var probe = physics();
      if (probe.kind === "solveWeight") state.sandbox.W = Math.max(0, r1(probe.Wreq));
      if (probe.kind === "solveForce") state.sandbox.F2 = probe.F2req;
    }
    var phys = physics();
    el.panelExplore.classList.toggle("hidden", state.mode !== "explore");
    el.panelGuided.classList.toggle("hidden", state.mode !== "guided");
    el.panelPractice.classList.toggle("hidden", state.mode !== "practice");
    el.panelSandbox.classList.toggle("hidden", state.mode !== "sandbox");
    setTiltTarget(phys);
    renderSvg(phys);
    renderMeters(phys);
    statusFor(phys);
    renderInspector(phys, false);
    // Full panel rebuild only on renderAll (mode / discrete UI changes) — NOT on slider drag.
    if (state.mode === "explore") renderExplore(phys);
    if (state.mode === "guided") renderGuided(phys);
    if (state.mode === "practice") renderPractice(phys);
    if (state.mode === "sandbox") renderSandbox(phys);
  }

  // Seed explore trial F2 for selfie stick at printed required value
  if (pack.kind === "solveForce") state.scenario.F2Trial = pack.printed.F2;

  renderAll();
})();
