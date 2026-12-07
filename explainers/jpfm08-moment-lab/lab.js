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

  var state = {
    mode: "explore",
    lang: "both", // both | en | zh
    scenario: clone(pack.printed),
    showReaction: false,
    inspected: null,
    exploreChoice: null,
    guidedStep: 1,
    guidedAnswers: {},
    practiceInput: "",
    practiceOk: null,
    streak: 0,
    sandbox: makeSandboxDefaults(),
    autoBalance: false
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
      var dW = xP - xCg; // >0 means CG left of P
      var dF = L - xP;   // right arm
      var acw = r2(W * Math.abs(dW)); // CG left → ACW
      var cw = r2(F * dF);
      var net = r2(cw - acw); // >0 CW, <0 ACW
      var R = r2(W + F);
      return {
        kind: "netMoment", L: L, xP: xP, xCg: xCg, W: W, F: F,
        dW: Math.abs(dW), dF: dF, acw: acw, cw: cw, net: net,
        balanced: Math.abs(net) < 1e-6, R: R,
        dir: net > 1e-6 ? "CW" : (net < -1e-6 ? "ACW" : "BAL")
      };
    }
    if (pack.kind === "solveForce") {
      var L = src.L, dF2 = src.dF2, Ws = src.Ws, Wp = src.Wp;
      var F2req = r2((Ws * (L / 2) + Wp * L) / dF2);
      var F2 = state.mode === "sandbox" ? src.F2 : F2req;
      var cw = r2(Ws * (L / 2) + Wp * L);
      var acw = r2(F2 * dF2);
      var net = r2(cw - acw);
      var F1 = r2(F2 - Ws - Wp); // vertical force balance, F2 up, others down + F1 down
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
    var d14 = xP; // left
    var dW = xCg - xP; // right of P
    var d3 = L - xP;
    var Wreq = r2((F14 * d14 - F3 * d3) / dW);
    var W = state.mode === "sandbox" ? src.W : (state.mode === "explore" ? src.W : Wreq);
    if (state.mode === "explore" || state.mode === "guided" || state.mode === "practice") {
      // explore uses scenario.W which starts at answer; user can change in sandbox mainly
      W = src.W;
    }
    if (state.autoBalance && state.mode === "sandbox") {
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
      dir: net > 0.05 ? "CW" : (net < -0.05 ? "ACW" : "BAL")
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
    '  </div>',
    '</div>',
    '<div class="main">',
    '  <div class="col-left">',
    '    <div class="card q-card"><div class="q-num" id="qNum"></div><div style="min-width:0">',
    '      <div id="qPromptEn"></div><div class="zh-block" id="qPromptZh"></div>',
    '      <div class="status-row"><span class="pill" id="statusPill">—</span><span class="pill warn" id="trapPill"></span></div>',
    '    </div></div>',
    '    <div class="card"><svg id="simSvg" viewBox="0 0 760 320" xmlns="http://www.w3.org/2000/svg"></svg>',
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
      if (state.mode === "sandbox") state.sandbox = makeSandboxDefaults();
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

  function mapX(x, L) {
    var left = 70, right = 690;
    return left + (x / L) * (right - left);
  }

  function renderSvg(phys) {
    var L = phys.L;
    var y = 150;
    var tilt = phys.dir === "CW" ? 4 : (phys.dir === "ACW" ? -4 : 0);
    var pivotX = pack.kind === "solveForce" ? mapX(0, L) : mapX(phys.xP != null ? phys.xP : 0, L);
    if (pack.kind === "solveForce") pivotX = mapX(0, L); // visual left grip
    var parts = [];
    parts.push('<defs><marker id="arrowDown" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#1f2933"/></marker></defs>');
    parts.push('<text x="24" y="28" font-size="13" fill="#62748a">' + pack.id.toUpperCase() + ' · ' + pack.kind + '</text>');

    // plank group with slight tilt about pivot
    parts.push('<g transform="rotate(' + tilt + ' ' + pivotX + ' ' + y + ')">');
    var x0 = mapX(0, L), x1 = mapX(L, L);
    parts.push('<rect x="' + x0 + '" y="' + (y - 8) + '" width="' + (x1 - x0) + '" height="16" rx="4" fill="#cbd5e1" stroke="#64748b"/>');

    if (pack.kind === "netMoment") {
      var xCg = mapX(phys.xCg, L), xF = mapX(L, L), xP = mapX(phys.xP, L);
      // dimensions
      parts.push(dim(x0, xP, y - 48, fmt(phys.xP) + ' ' + pack.lengthUnit));
      parts.push(dim(xP, x1, y - 48, fmt(phys.dF) + ' ' + pack.lengthUnit));
      parts.push(forceArrow(xCg, y, phys.W + ' ' + pack.forceUnit, '#0f766e'));
      parts.push(forceArrow(xF, y, phys.F + ' ' + pack.forceUnit, '#b45309'));
      parts.push('<text x="' + xCg + '" y="' + (y - 18) + '" text-anchor="middle" font-size="12" fill="#0f766e">C.G.</text>');
    } else if (pack.kind === "solveForce") {
      var xF1 = mapX(0, L), xF2 = mapX(phys.dF2, L), xS = mapX(L / 2, L), xP = mapX(L, L);
      parts.push(dim(xF1, xF2, y - 56, fmt(phys.dF2) + ' m'));
      parts.push(dim(xF1, xP, y + 78, fmt(phys.L) + ' m'));
      parts.push(forceArrow(xF1, y, 'F1 ↓', '#334155', 1));
      parts.push(forceArrowUp(xF2, y, 'F2 ↑ ' + fmt(phys.F2) + ' N', '#1d4ed8'));
      parts.push(forceArrow(xS, y, phys.Ws + ' N', '#0f766e'));
      parts.push(forceArrow(xP, y, phys.Wp + ' N', '#b45309'));
      parts.push('<text x="' + (xP + 8) + '" y="' + (y + 70) + '" font-size="12" fill="#64748b">phone</text>');
    } else {
      var xL = mapX(0, L), xP = mapX(phys.xP, L), xCg = mapX(phys.xCg, L), xR = mapX(L, L);
      parts.push(dim(xL, xP, y - 48, 'ℓ/4'));
      parts.push(dim(xL, xR, y + 78, 'ℓ'));
      parts.push(forceArrow(xL, y, phys.F14 + ' N', '#0f766e'));
      parts.push(forceArrow(xCg, y, 'W=' + fmt(phys.W) + ' N', '#1d4ed8'));
      parts.push(forceArrow(xR, y, phys.F3 + ' N', '#b45309'));
    }
    parts.push('</g>');

    // pivot / hand support
    if (pack.kind === "solveForce") {
      parts.push('<ellipse cx="' + mapX(phys.dF2 / 2, L) + '" cy="' + (y + 36) + '" rx="28" ry="16" fill="#fde68a" stroke="#b45309"/>');
      parts.push('<text x="' + mapX(phys.dF2 / 2, L) + '" y="' + (y + 40) + '" text-anchor="middle" font-size="11">hand</text>');
    } else {
      var px = mapX(phys.xP, L);
      parts.push('<polygon points="' + px + ',' + y + ' ' + (px - 18) + ',' + (y + 36) + ' ' + (px + 18) + ',' + (y + 36) + '" fill="#93c5fd" stroke="#1d4ed8"/>');
      parts.push('<text x="' + px + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" font-weight="700">P</text>');
      if (phys.dir !== "BAL") {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="' + (phys.dir === "ACW" ? "#0f766e" : "#b45309") + '">' + (phys.dir === "ACW" ? "↺ ACW" : "↻ CW") + '</text>');
      } else {
        parts.push('<text x="' + px + '" y="' + (y + 74) + '" text-anchor="middle" font-size="12" fill="#15803d">⚖ balanced</text>');
      }
      if (state.showReaction && phys.R) {
        parts.push(forceArrowUp(px, y, 'R=' + fmt(phys.R) + ' ' + pack.forceUnit, '#7c3aed'));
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
  function forceArrow(x, y, label, color, scale) {
    scale = scale || 1;
    var len = 54 * scale;
    return '<line x1="' + x + '" y1="' + (y + 10) + '" x2="' + x + '" y2="' + (y + 10 + len) + '" stroke="' + color + '" stroke-width="2.4" marker-end="url(#arrowDown)"/>' +
      '<text x="' + (x + 8) + '" y="' + (y + 36) + '" font-size="12" font-weight="700" fill="' + color + '">' + label + '</text>';
  }
  function forceArrowUp(x, y, label, color) {
    return '<line x1="' + x + '" y1="' + (y - 10) + '" x2="' + x + '" y2="' + (y - 64) + '" stroke="' + color + '" stroke-width="2.4"/>' +
      '<polygon points="' + x + ',' + (y - 68) + ' ' + (x - 6) + ',' + (y - 56) + ' ' + (x + 6) + ',' + (y - 56) + '" fill="' + color + '"/>' +
      '<text x="' + (x + 8) + '" y="' + (y - 40) + '" font-size="12" font-weight="700" fill="' + color + '">' + label + '</text>';
  }

  function renderMeters(phys) {
    var maxM = Math.max(phys.acw, phys.cw, 0.01) * 1.15;
    el.mAcw.style.width = (100 * phys.acw / maxM) + "%";
    el.mCw.style.width = (100 * phys.cw / maxM) + "%";
    el.mAcwVal.textContent = fmt(phys.acw) + " " + pack.momentUnit;
    el.mCwVal.textContent = fmt(phys.cw) + " " + pack.momentUnit;
    if (phys.kind === "netMoment") {
      el.eqBox.innerHTML = 'M<sub>ACW</sub> = ' + fmt(phys.W) + '×' + fmt(phys.dW) + ' = <b>' + fmt(phys.acw) + '</b> ' + pack.momentUnit + '<br>' +
        'M<sub>CW</sub> = ' + fmt(phys.F) + '×' + fmt(phys.dF) + ' = <b>' + fmt(phys.cw) + '</b> ' + pack.momentUnit + '<br>' +
        'Resultant = ' + fmt(Math.abs(phys.net)) + ' ' + pack.momentUnit + ' ' + (phys.dir === "BAL" ? "balanced" : (phys.dir === "ACW" ? "anti-clockwise" : "clockwise"));
    } else if (phys.kind === "solveForce") {
      el.eqBox.innerHTML = fmt(phys.Ws) + '(' + fmt(phys.L/2) + ')+' + fmt(phys.Wp) + '(' + fmt(phys.L) + ') = F<sub>2</sub>(' + fmt(phys.dF2) + ')<br>' +
        fmt(phys.cw) + ' = F<sub>2</sub>×' + fmt(phys.dF2) + '<br>' +
        'F<sub>2</sub> = <b>' + fmt(phys.F2req) + '</b> N' + (Math.abs(phys.F2req - 19.25) < 1e-6 ? ' ≈ <b>19.3 N</b> (printed option B)' : '');
    } else {
      el.eqBox.innerHTML = '14(ℓ/4) = W(ℓ/4)+3(3ℓ/4)<br>' +
        'ACW ' + fmt(phys.acw) + ' vs CW ' + fmt(phys.cw) + '<br>' +
        'Equilibrium ⇒ W = <b>' + fmt(phys.Wreq) + '</b> N';
    }
  }

  function statusFor(phys) {
    if (phys.dir === "BAL") {
      el.statusPill.className = "pill ok";
      el.statusPill.textContent = "Balanced ⚖ 平衡";
    } else if (phys.dir === "ACW") {
      el.statusPill.className = "pill bad";
      el.statusPill.textContent = "Tilts Left ↺ ACW (" + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + ") 向左傾";
    } else {
      el.statusPill.className = "pill bad";
      el.statusPill.textContent = "Tilts Right ↻ CW (" + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + ") 向右傾";
    }
  }

  function renderInspector(phys) {
    var chips = [];
    if (phys.kind === "netMoment") {
      chips = [
        { id: "W", label: "Weight " + fmt(phys.W) + " " + pack.forceUnit },
        { id: "F", label: "End force " + fmt(phys.F) + " " + pack.forceUnit }
      ];
    } else if (phys.kind === "solveForce") {
      chips = [
        { id: "F2", label: "F2 " + fmt(phys.F2) + " N" },
        { id: "Ws", label: "Stick " + fmt(phys.Ws) + " N" },
        { id: "Wp", label: "Phone " + fmt(phys.Wp) + " N" }
      ];
    } else {
      chips = [
        { id: "F14", label: "14 N" },
        { id: "W", label: "W " + fmt(phys.W) + " N" },
        { id: "F3", label: "3 N" }
      ];
    }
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
    var detail = "Click a force to read its lever arm and moment. <span class=\"zh\">點選力以顯示力臂與力矩。</span>";
    if (state.inspected === "W" && phys.kind === "netMoment") {
      detail = "Beam weight ↺ ACW · d = " + fmt(phys.dW) + " m · Moment = " + fmt(phys.W) + " × " + fmt(phys.dW) + " = <b>" + fmt(phys.acw) + "</b> " + pack.momentUnit;
    } else if (state.inspected === "F" && phys.kind === "netMoment") {
      detail = "End force ↻ CW · d = " + fmt(phys.dF) + " m · Moment = " + fmt(phys.F) + " × " + fmt(phys.dF) + " = <b>" + fmt(phys.cw) + "</b> " + pack.momentUnit;
    } else if (state.inspected === "F2") {
      detail = "F2 ↺ about F1 · d = " + fmt(phys.dF2) + " m · Moment = " + fmt(phys.F2) + " × " + fmt(phys.dF2) + " = <b>" + fmt(phys.acw) + "</b> N m";
    } else if (state.inspected === "Ws") {
      detail = "Stick weight about F1 · d = " + fmt(phys.L / 2) + " m · Moment = " + fmt(phys.Ws) + " × " + fmt(phys.L / 2) + " = <b>" + fmt(phys.Ws * phys.L / 2) + "</b> N m";
    } else if (state.inspected === "Wp") {
      detail = "Phone about F1 · d = " + fmt(phys.L) + " m · Moment = " + fmt(phys.Wp) + " × " + fmt(phys.L) + " = <b>" + fmt(phys.Wp * phys.L) + "</b> N m";
    } else if (state.inspected === "F14") {
      detail = "14 N ↺ ACW · d = ℓ/4 · Moment contribution 14(ℓ/4)";
    } else if (state.inspected === "W" && phys.kind === "solveWeight") {
      detail = "Rod weight ↻ CW · d = ℓ/4 · Moment W(ℓ/4)";
    } else if (state.inspected === "F3") {
      detail = "3 N ↻ CW · d = 3ℓ/4 · Moment 3(3ℓ/4)";
    }
    el.inspDetail.innerHTML = detail;
  }

  function renderExplore(phys) {
    var html = '<h2>Explore <span class="zh">自由探索</span></h2>';
    html += '<p style="margin:0 0 8px;color:#62748a;font-size:13px">Printed defaults loaded. Adjust in Sandbox; here check the MCQ. <span class="zh-block">已載入印刷預設；可到 Sandbox 調參，此處核對 MCQ。</span></p>';
    html += '<label class="check"><input type="checkbox" id="chkR"' + (state.showReaction ? " checked" : "") + '> Show pivot reaction R <span class="zh">顯示支點反作用力 R</span></label>';
    if (pack.kind === "solveWeight") {
      html += sliderRow("exploreW", "Trial W (N)", state.scenario.W, 0, 20, 0.5);
    }
    if (pack.kind === "solveForce") {
      html += '<div class="feedback info">Required F2 ≈ <b>' + fmt(phys.F2req) + '</b> N (matches option B 19.3 N). <span class="zh">所需 F2 ≈ ' + fmt(phys.F2req) + ' N，對應選項 B。</span></div>';
    }
    if (pack.kind === "netMoment") {
      html += '<div class="feedback info">Resultant = <b>' + fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " " + (phys.dir === "ACW" ? "ACW" : (phys.dir === "CW" ? "CW" : "0")) + '</b></div>';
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
        : '<div class="feedback bad">Not yet — revisit lever arms from the pivot. <span class="zh">未正確，請由支點重力量力臂。</span></div>';
    }
    html += '<div class="btn-row"><button type="button" class="btn" id="btnResetPrinted">Reset printed <span class="zh">還原印刷</span></button></div>';
    el.panelExplore.innerHTML = html;
    var chk = document.getElementById("chkR");
    if (chk) chk.addEventListener("change", function () { state.showReaction = chk.checked; renderAll(); });
    var sw = document.getElementById("exploreW");
    if (sw) sw.addEventListener("input", function () { state.scenario.W = Number(sw.value); renderAll(); });
    el.panelExplore.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () { state.exploreChoice = b.getAttribute("data-opt"); renderAll(); });
    });
    var br = document.getElementById("btnResetPrinted");
    if (br) br.addEventListener("click", function () { state.scenario = clone(pack.printed); state.exploreChoice = null; renderAll(); });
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
    if (pack.kind === "netMoment") {
      // keep geometry; scale forces to nearby integers with clean net
      var base = clone(pack.printed);
      var choices = pack.id === "q6"
        ? [{ W: 4, F: 2 }, { W: 5, F: 3 }, { W: 6, F: 2 }, { W: 3, F: 1 }]
        : [{ W: 2, F: 5 }, { W: 2, F: 4 }, { W: 3, F: 5 }, { W: 1, F: 5 }];
      var pick = choices[Math.floor(Math.random() * choices.length)];
      base.W = pick.W; base.F = pick.F;
      state.scenario = base;
      state._practiceAns = null; // computed live
    } else if (pack.kind === "solveForce") {
      var L = 0.7, dF2 = [0.08, 0.1, 0.12][Math.floor(Math.random() * 3)];
      var Ws = 1.5, Wp = 2.0;
      state.scenario = { L: L, dF2: dF2, Ws: Ws, Wp: Wp, F2: (Ws * L / 2 + Wp * L) / dF2 };
    } else {
      // Q9-like: keep ℓ ratios, vary end forces with integer W
      var pairs = [{ F14: 14, F3: 3, W: 5 }, { F14: 11, F3: 2, W: 5 }, { F14: 17, F3: 4, W: 5 }, { F14: 10, F3: 1, W: 7 }];
      var p = pairs[Math.floor(Math.random() * pairs.length)];
      state.scenario = { L: 1, xP: 0.25, F14: p.F14, F3: p.F3, W: p.W };
    }
  }

  function practiceAnswer(phys) {
    if (phys.kind === "netMoment") return { value: Math.abs(phys.net), dir: phys.dir, label: fmt(Math.abs(phys.net)) + " " + pack.momentUnit + " " + (phys.dir === "ACW" ? "ACW" : "CW") };
    if (phys.kind === "solveForce") return { value: phys.F2req, label: fmt(phys.F2req) + " N" };
    return { value: phys.Wreq, label: fmt(phys.Wreq) + " N" };
  }

  function renderPractice(phys) {
    var ans = practiceAnswer(phys);
    var html = '<h2>Variation <span class="zh">變式挑戰</span></h2>';
    html += '<p style="margin:0 0 8px;color:#62748a;font-size:13px">Same geometry family, fresh numbers. Enter the printed-style answer. <span class="zh-block">同族幾何、新數值；輸入答案。</span></p>';
    html += '<div class="row"><label>Your answer</label><input type="number" id="pracIn" step="0.1" value="' + (state.practiceInput || "") + '"><span style="color:#8492a6;font-size:12px">' + (phys.kind === "netMoment" ? pack.momentUnit + " (+ dir in check)" : pack.forceUnit) + "</span></div>";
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
      html += '<div class="feedback info">' + pack.worked.map(function (s, i) { return (i + 1) + ". " + s; }).join("<br>") + "</div>";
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
    html += "</div>";
    html += '<label class="check"><input type="checkbox" id="sbAuto"' + (state.autoBalance ? " checked" : "") + '> Auto-Balance <span class="zh">自動維持平衡</span></label>';
    html += '<label class="check"><input type="checkbox" id="sbR"' + (state.showReaction ? " checked" : "") + '> Show pivot reaction R <span class="zh">顯示支點反作用力 R</span></label>';
    var sb = state.sandbox;
    if (pack.kind === "netMoment") {
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Forces (' + pack.forceUnit + ')</h3>';
      html += sliderRow("sbW", "Beam / rule weight", sb.W, pack.id === "q6" ? 1 : 0.5, pack.id === "q6" ? 10 : 8, pack.id === "q6" ? 0.5 : 0.5);
      html += sliderRow("sbF", "End load", sb.F, pack.id === "q6" ? 0 : 0, pack.id === "q6" ? 8 : 10, 0.5);
      html += '<h3 style="font-size:13px;margin:10px 0 6px">Positions (' + pack.lengthUnit + ')</h3>';
      html += sliderRow("sbL", "Length L", sb.L, pack.id === "q6" ? 2 : 0.8, pack.id === "q6" ? 6 : 1.2, pack.id === "q6" ? 0.5 : 0.05);
      html += sliderRow("sbP", "Pivot from left", sb.xP, 0.2, sb.L - 0.2, pack.id === "q6" ? 0.1 : 0.05);
    } else if (pack.kind === "solveForce") {
      html += sliderRow("sbF2", "F2 (N)", sb.F2, 0, 40, 0.1);
      html += sliderRow("sbDF2", "F1–F2 distance (m)", sb.dF2, 0.05, 0.25, 0.01);
      html += sliderRow("sbWs", "Stick weight (N)", sb.Ws, 0.5, 3, 0.1);
      html += sliderRow("sbWp", "Phone weight (N)", sb.Wp, 0.5, 4, 0.1);
      html += sliderRow("sbL", "Stick length L (m)", sb.L, 0.4, 1.0, 0.05);
    } else {
      html += sliderRow("sbW", "Rod weight W (N)", sb.W, 0, 20, 0.5);
      html += sliderRow("sb14", "Left force (N)", sb.F14, 1, 30, 1);
      html += sliderRow("sb3", "Right force (N)", sb.F3, 0, 20, 1);
      html += '<p class="cap">Pivot fixed at ℓ/4; length shown in units of ℓ (L=1 means one ℓ). <span class="zh">支點固定在 ℓ/4；長度以 ℓ 為單位。</span></p>';
    }
    el.panelSandbox.innerHTML = html;
    function bind(id, key, scale) {
      var node = document.getElementById(id);
      if (!node) return;
      node.addEventListener("input", function () {
        state.sandbox[key] = Number(node.value) * (scale || 1);
        if (key === "L" && state.sandbox.xP != null) state.sandbox.xP = clamp(state.sandbox.xP, 0.2, state.sandbox.L - 0.2);
        renderAll();
      });
      var out = node.parentElement.querySelector("output");
      if (out) node.addEventListener("input", function () { out.textContent = node.value; });
      if (out) out.textContent = node.value;
    }
    bind("sbW", "W"); bind("sbF", "F"); bind("sbL", "L"); bind("sbP", "xP");
    bind("sbF2", "F2"); bind("sbDF2", "dF2"); bind("sbWs", "Ws"); bind("sbWp", "Wp");
    bind("sb14", "F14"); bind("sb3", "F3");
    document.getElementById("sbReset").addEventListener("click", function () { state.sandbox = makeSandboxDefaults(); state.autoBalance = false; renderAll(); });
    var bal = document.getElementById("sbBalance");
    if (bal) bal.addEventListener("click", function () {
      var p = physics();
      if (p.kind === "solveForce") state.sandbox.F2 = p.F2req;
      if (p.kind === "solveWeight") state.sandbox.W = Math.max(0, p.Wreq);
      renderAll();
    });
    document.getElementById("sbAuto").addEventListener("change", function (e) { state.autoBalance = e.target.checked; renderAll(); });
    document.getElementById("sbR").addEventListener("change", function (e) { state.showReaction = e.target.checked; renderAll(); });
  }

  function renderAll() {
    if (state.autoBalance && state.mode === "sandbox") {
      var probe = physics();
      if (probe.kind === "solveWeight") state.sandbox.W = Math.max(0, r1(probe.Wreq));
      if (probe.kind === "solveForce") state.sandbox.F2 = probe.F2req;
    }
    var phys = physics();
    el.panelExplore.classList.toggle("hidden", state.mode !== "explore");
    el.panelGuided.classList.toggle("hidden", state.mode !== "guided");
    el.panelPractice.classList.toggle("hidden", state.mode !== "practice");
    el.panelSandbox.classList.toggle("hidden", state.mode !== "sandbox");
    renderSvg(phys);
    renderMeters(phys);
    statusFor(phys);
    renderInspector(phys);
    if (state.mode === "explore") renderExplore(phys);
    if (state.mode === "guided") renderGuided(phys);
    if (state.mode === "practice") renderPractice(phys);
    if (state.mode === "sandbox") renderSandbox(phys);
  }

  renderAll();
})();
