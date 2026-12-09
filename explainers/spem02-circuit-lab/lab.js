(function () {
  "use strict";

  /* Pure physics solver — also exposed on window for automated Node QA. */
  var RHO_Q9 = (0.6 * Math.PI * 0.0005 * 0.0005) / 0.7;

  function solveCircuit(qId, p) {
    if (window.CIRCUIT_LAB_SOLVERS && window.CIRCUIT_LAB_SOLVERS[qId]) {
      return window.CIRCUIT_LAB_SOLVERS[qId](p);
    }
    if (qId === "q6") {
      var I6 = Math.max(0, Math.min(7, p.I));
      if (I6 <= 3) {
        return {
          I: I6, V: 4 * I6, R: 4, dVdI: 4, ohmic: true,
          R_at3: 4, R_at5: 2.6, R_at7: 2.0
        };
      }
      var V6 = 12 + (I6 - 3) * 0.5;
      return {
        I: I6, V: V6, R: V6 / I6, dVdI: 0.5, ohmic: false,
        R_at3: 4, R_at5: 2.6, R_at7: 2.0
      };
    }

    if (qId === "q9") {
      var l_m = p.l / 100;
      var r_m = (p.d / 2) / 1000;
      var A9 = Math.PI * r_m * r_m;
      var R9 = (RHO_Q9 * l_m) / A9;
      var I9 = p.E / R9;
      return { l_m: l_m, r_m: r_m, A: A9, rho: RHO_Q9, R: R9, I: I9 };
    }

    if (qId === "q16") {
      if (!p.parallel) {
        var Req16s = p.R1 + p.R2;
        var Itot16s = p.E / Req16s;
        return {
          parallel: false, Req: Req16s, Itot: Itot16s,
          I1: Itot16s, I2: Itot16s, V1: Itot16s * p.R1, V2: Itot16s * p.R2
        };
      }
      var Req16p = (p.R1 * p.R2) / (p.R1 + p.R2);
      var I1_16 = p.E / p.R1;
      var I2_16 = p.E / p.R2;
      return {
        parallel: true, Req: Req16p, Itot: I1_16 + I2_16,
        I1: I1_16, I2: I2_16, V1: p.E, V2: p.E
      };
    }

    if (qId === "q19") {
      var Rpar19 = p.closed ? p.R / 3 : p.R / 2;
      var Rad19 = p.R + Rpar19;
      var Itot19 = p.E / Rad19;
      var VR1_19 = Itot19 * p.R;
      var Vpar19 = p.E - VR1_19;
      return {
        Rpar: Rpar19, Rad: Rad19, Itot: Itot19, VR1: VR1_19, Vpar: Vpar19,
        I2: p.closed ? Vpar19 / p.R : 0, I3: Vpar19 / p.R, I4: Vpar19 / p.R,
        VAC: p.E, closed: !!p.closed
      };
    }

    if (qId === "q20") {
      var Rtot20 = p.Rx + p.Ry + p.Rz;
      var I20 = p.E / Rtot20;
      return {
        Rtot: Rtot20, I: I20,
        Vx: I20 * p.Rx, Vy: I20 * p.Ry, Vz: I20 * p.Rz
      };
    }

    if (qId === "q29") {
      var Rpar = p.Rv <= 0.0001 ? 0 : (p.Rb * p.Rv) / (p.Rb + p.Rv);
      var Itot = p.E / (p.Rs + Rpar);
      var Vpar = Itot * Rpar;
      var Ib = p.Rv <= 0.0001 ? 0 : Vpar / p.Rb;
      var Iv = Itot - Ib;
      var Pb = Ib * Ib * p.Rb;
      return {
        Rpar: Rpar, Itot: Itot, Vpar: Vpar, Ib: Ib, Iv: Iv, Pb: Pb,
        shorted: p.Rv <= 0.0001
      };
    }

    if (qId === "q30") {
      var Vleft = p.closed ? p.E : p.E / 2;
      var Vright = p.closed ? 0 : p.E / 2;
      var I30 = p.closed ? p.E / p.R : p.E / (2 * p.R);
      return { Vleft: Vleft, Vright: Vright, I: I30, closed: !!p.closed };
    }

    if (qId === "q44") {
      var x = Math.max(0, Math.min(1, p.x));
      var Rtop = x * p.Rpq;
      var Rbot = (1 - x) * p.Rpq;
      var Rpar44 = (x <= 0.001 || x >= 0.999) ? 0 : (Rtop * Rbot) / (Rtop + Rbot);
      var I44 = p.E / (p.R + Rpar44);
      var Itop = Rpar44 === 0 ? (x <= 0.001 ? I44 : 0) : I44 * (Rbot / (Rtop + Rbot));
      var Ibot = I44 - Itop;
      return { x: x, Rtop: Rtop, Rbot: Rbot, Rpar: Rpar44, I: I44, Itop: Itop, Ibot: Ibot };
    }

    if (qId === "q45") {
      var calc45 = function (r1) {
        var R12 = (r1 * p.R2) / (r1 + p.R2);
        var Rtot = p.R3 + R12;
        var A3 = p.E / Rtot;
        var Vpar45 = A3 * R12;
        var A2 = Vpar45 / p.R2;
        var A1 = Vpar45 / r1;
        return { R12: R12, Rtot: Rtot, A1: A1, A2: A2, A3: A3, Vpar: Vpar45 };
      };
      var cur = calc45(p.R1);
      var base = calc45(p.baseR1 || 6);
      return {
        R12: cur.R12, Rtot: cur.Rtot, A1: cur.A1, A2: cur.A2, A3: cur.A3, Vpar: cur.Vpar,
        baseA1: base.A1, baseA2: base.A2, baseA3: base.A3
      };
    }

    if (qId === "q47" || qId === "q48") {
      var Rright = p.closed ? (p.R2 * p.R3) / (p.R2 + p.R3) : p.R2;
      var I47 = p.E / (p.R1 + Rright);
      var VP = I47 * p.R1;
      var VQ = -I47 * Rright;
      var IR2 = I47 * (p.closed ? p.R3 / (p.R2 + p.R3) : 1);
      var Iopen = p.E / (p.R1 + p.R2);
      var Iclosed = p.E / (p.R1 + (p.R2 * p.R3) / (p.R2 + p.R3));
      return {
        Rright: Rright, I: I47, VP: VP, VQ: VQ, VPQ: VP - VQ, IR2: IR2,
        VP_open: Iopen * p.R1, VP_closed: Iclosed * p.R1,
        VQ_open: -Iopen * p.R2, VQ_closed: -Iclosed * ((p.R2 * p.R3) / (p.R2 + p.R3)),
        IR2_open: Iopen, IR2_closed: Iclosed * (p.R3 / (p.R2 + p.R3))
      };
    }

    if (qId === "q49" || qId === "q50") {
      if (!p.longConn) {
        var Rpar49 = (p.R * p.Rv) / (p.R + p.Rv);
        var Vread = p.E * (Rpar49 / (Rpar49 + p.Ra));
        var IR = Vread / p.R;
        var IV = Vread / p.Rv;
        var IA = IR + IV;
        var Rmeas = Vread / IA;
        var errPct = ((Rmeas - p.R) / p.R) * 100;
        return { Vread: Vread, IR: IR, IV: IV, IA: IA, Rmeas: Rmeas, errPct: errPct, longConn: false };
      } else {
        var IA_long = p.E / (p.R + p.Ra);
        var Vread_long = IA_long * (p.R + p.Ra);
        var Rmeas_long = p.R + p.Ra;
        var errPct_long = ((Rmeas_long - p.R) / p.R) * 100;
        return { Vread: Vread_long, IR: IA_long, IV: 0, IA: IA_long, Rmeas: Rmeas_long, errPct: errPct_long, longConn: true };
      }
    }

    if (qId === "q52") {
      var Rext = (p.Rtop * p.Rbot) / (p.Rtop + p.Rbot);
      var Itot52 = p.E / (Rext + p.r);
      var Vlost = Itot52 * p.r;
      var Vterm = p.E - Vlost;
      var Itop52 = Vterm / p.Rtop;
      var Ibot52 = Vterm / p.Rbot;
      return { Rext: Rext, Itot: Itot52, Vlost: Vlost, Vterm: Vterm, Itop: Itop52, Ibot: Ibot52 };
    }

    if (qId === "q55") {
      var E55 = p.lockI3 ? 3.0 * (p.R6 + p.r) : 36;
      var Iclosed55 = E55 / (p.R6 + p.r);
      var Iopen55 = E55 / (p.R3 + p.R6 + p.r);
      var Icur55 = p.closed ? Iclosed55 : Iopen55;
      return { E: E55, Iclosed: Iclosed55, Iopen: Iopen55, Icur: Icur55, closed: !!p.closed };
    }

    return {};
  }

  window.solveSpem02Circuit = solveCircuit;

  if (typeof document === "undefined") return;

  var qId = window.CIRCUIT_LAB_Q || "q29";
  var pack = (window.CIRCUIT_LAB_PACKS || {})[qId];
  if (!pack) return;

  // Detect iframe / ?embed=1
  var isEmbed = false;
  try {
    isEmbed = window.self !== window.top || new URLSearchParams(window.location.search).get("embed") === "1";
  } catch (e) {
    isEmbed = true;
  }
  if (isEmbed) {
    document.documentElement.classList.add("is-embed");
    document.body.classList.add("is-embed");
  }
  document.body.classList.add("bilingual");

  var state = {
    bilingual: true,
    hideAnswer: false,
    params: Object.assign({}, pack.defaults),
    rafPending: false
  };

  function fmt(n, d) {
    var dec = d === undefined ? 2 : d;
    return Number(n.toFixed(dec)).toString();
  }

  function fmtFixed(n, d) {
    return Number(n).toFixed(d === undefined ? 2 : d);
  }

  // Build Shell UI
  var app = document.getElementById("app");
  app.innerHTML = [
    '<div class="widget-shell">',
      '<header class="topbar">',
        '<div class="brand">',
          '<span class="brand-badge">S5 SPEM02 · ' + pack.id.toUpperCase() + '</span>',
          '<h1 class="brand-title">' + pack.titleEn + ' <span class="brand-zh">' + pack.titleZh + '</span></h1>',
        '</div>',
        '<div class="topbar-actions">',
          '<span class="mode-pill">Sandbox <span class="zh">自訂實驗</span></span>',
          '<button type="button" id="btnLang" class="lang-btn on">EN + 繁中</button>',
        '</div>',
      '</header>',
      '<main class="main-body">',
        '<section class="q-card">',
          '<div class="q-text">',
            '<span class="q-num">' + pack.id.replace("q", "") + '.</span>',
            '<span>' + pack.promptEn + '</span>',
            '<div class="q-zh-sub zh-block">' + pack.promptZh + '</div>',
          '</div>',
          '<div class="q-badge-wrap">',
            '<div class="ans-box revealed" id="ansBox">' + pack.answerLetter + '</div>',
          '</div>',
        '</section>',
        '<div class="grid-layout">',
          '<div class="col-left">',
            '<section class="stage-card">',
              '<div class="stage-header">',
                '<div class="status-pill" id="statusPill">● <span id="statusText"></span></div>',
                '<div class="stage-tools" id="stageTools"></div>',
              '</div>',
              '<div class="svg-wrap">',
                '<svg id="simSvg" viewBox="0 0 640 340" role="img" aria-label="Interactive circuit diagram"></svg>',
              '</div>',
            '</section>',
            '<section class="meter-card">',
              '<div class="card-title-row"><h2 class="card-title">Live Readings &amp; Equation <span class="zh" style="font-weight:500;color:var(--text-sub);">即時讀數與物理關係</span></h2></div>',
              '<div class="bar-rows" id="barRows"></div>',
              '<div class="eq-box" id="eqBox"></div>',
            '</section>',
          '</div>',
          '<div class="col-right">',
            '<section class="panel-card" id="panelSandbox">',
              '<div class="sb-toolbar">',
                '<span class="card-title">Controls <span class="zh">參數控制</span></span>',
                '<div class="btn-group">',
                  '<button type="button" class="btn-secondary" id="btnReset">↺ ' + pack.id.toUpperCase() + ' <span class="zh">還原</span></button>',
                  '<button type="button" class="btn-secondary" id="btnHideAns">👁 Hide Ans <span class="zh">出題</span></button>',
                '</div>',
              '</div>',
              '<div class="preset-row" id="presetRow"></div>',
              '<div class="sb-group-card" id="sliderGroup"></div>',
              '<div class="check-card" id="checkGroup"></div>',
              '<div class="feedback-box info" id="conceptBox"></div>',
            '</section>',
          '</div>',
        '</div>',
      '</main>',
    '</div>'
  ].join("");

  var el = {
    btnLang: document.getElementById("btnLang"),
    ansBox: document.getElementById("ansBox"),
    statusPill: document.getElementById("statusPill"),
    statusText: document.getElementById("statusText"),
    stageTools: document.getElementById("stageTools"),
    simSvg: document.getElementById("simSvg"),
    barRows: document.getElementById("barRows"),
    eqBox: document.getElementById("eqBox"),
    btnReset: document.getElementById("btnReset"),
    btnHideAns: document.getElementById("btnHideAns"),
    presetRow: document.getElementById("presetRow"),
    sliderGroup: document.getElementById("sliderGroup"),
    checkGroup: document.getElementById("checkGroup"),
    conceptBox: document.getElementById("conceptBox")
  };

  // Build dynamic controls from pack
  function buildControls() {
    // Stage tools (toggle current flow / potentials / connection mode)
    var toolsHtml = "";
    if (pack.defaults.showFlow !== undefined) {
      toolsHtml += '<button type="button" class="tool-chip on" id="btnFlow" aria-pressed="true">⚡ Current: ON <span class="zh">電流：開</span></button>';
    }
    if (pack.defaults.showPotentials !== undefined) {
      toolsHtml += '<button type="button" class="tool-chip on" id="btnPot">Potentials <span class="zh">電勢標註</span></button>';
    }
    if (pack.hasConnToggle) {
      toolsHtml += '<button type="button" class="tool-chip" id="btnConn">Compare V across R+A <span class="zh">對照長接法</span></button>';
    }
    if (pack.hasParallelToggle) {
      toolsHtml += '<button type="button" class="tool-chip" id="btnMode">Mode: Series <span class="zh">串聯</span></button>';
    } else if (pack.modeConfig) {
      toolsHtml += '<button type="button" class="tool-chip" id="btnMode"></button>';
    }
    el.stageTools.innerHTML = toolsHtml;

    // Presets
    el.presetRow.innerHTML = (pack.presets || []).map(function (pr, idx) {
      return '<button type="button" class="preset-btn' + (pr.warn ? ' warn' : '') + '" data-pidx="' + idx + '">' +
        pr.labelEn + (pr.labelZh ? ' <span class="zh">' + pr.labelZh + '</span>' : '') + '</button>';
    }).join("");

    // Sliders
    el.sliderGroup.innerHTML = (pack.sliders || []).map(function (sl) {
      return '<div class="sb-slider-row">' +
        '<div class="sb-slider-head">' +
          '<span>' + sl.labelEn + ' <span class="zh">' + sl.labelZh + '</span></span>' +
          '<span class="sb-val ' + sl.valCls + '" id="val_' + sl.key + '"></span>' +
        '</div>' +
        '<input type="range" id="sld_' + sl.key + '" class="' + sl.cls + '" min="' + sl.min + '" max="' + sl.max + '" step="' + sl.step + '" value="' + state.params[sl.key] + '">' +
      '</div>';
    }).join("");

    // Checkboxes
    var chkHtml = "";
    if (pack.hasSwitch) {
      chkHtml += '<label class="toggle-row"><input type="checkbox" id="chkSwitch"><div><div class="toggle-title">Close switch <i>S</i> <span class="zh">閉合開關 S（亦可直接在電路圖點擊 S）</span></div></div></label>';
    }
    if (pack.hasLockI3) {
      chkHtml += '<label class="toggle-row"><input type="checkbox" id="chkLockI3"><div><div class="toggle-title">Lock <i>I</i><sub>closed</sub> = 3.0 A (adjust ε = 3(6 + r)) <span class="zh">鎖定閉合讀數 3.0 A</span></div></div></label>';
    }
    if (pack.hasConnToggle) {
      chkHtml += '<label class="toggle-row"><input type="checkbox" id="chkConn"><div><div class="toggle-title">Connect voltmeter across R + A (Comparison) <span class="zh">切換對照組：電壓表跨接 R 與 A</span></div></div></label>';
    }
    if (pack.hasParallelToggle) {
      chkHtml += '<label class="toggle-row"><input type="checkbox" id="chkParallel"><div><div class="toggle-title">Connect in parallel (Fig b) <span class="zh">切換至並聯電路（圖 b）</span></div></div></label>';
    } else if (pack.modeConfig && pack.modeConfig.chkLabel) {
      chkHtml += '<label class="toggle-row"><input type="checkbox" id="chkMode"><div><div class="toggle-title">' + pack.modeConfig.chkLabel + '</div></div></label>';
    }
    el.checkGroup.innerHTML = chkHtml;
    el.checkGroup.classList.toggle("hidden", !chkHtml);
  }

  // SVG Drawing Helpers
  function wire(x1, y1, x2, y2, col, w) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (col || "#2c3a55") + '" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" />';
  }

  function dot(x, y, r, col) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.8) + '" fill="' + (col || "#2c3a55") + '" />';
  }

  // Horizontal cell/battery with + on LEFT (long thin) and - on RIGHT (short thick)
  function cellH(cx, cy, label, cells) {
    var count = cells || 1;
    var gap = 11;
    var startX = cx - ((count - 1) * gap) / 2;
    var s = '<rect x="' + (cx - count * 8 - 4) + '" y="' + (cy - 18) + '" width="' + (count * 16 + 8) + '" height="36" fill="#fbf8f2" />';
    for (var i = 0; i < count; i++) {
      var x = startX + i * gap;
      s += '<line x1="' + (x - 3) + '" y1="' + (cy - 16) + '" x2="' + (x - 3) + '" y2="' + (cy + 16) + '" stroke="#1c1c1c" stroke-width="2" />';
      s += '<line x1="' + (x + 4) + '" y1="' + (cy - 8) + '" x2="' + (x + 4) + '" y2="' + (cy + 8) + '" stroke="#1c1c1c" stroke-width="4" />';
    }
    // Connecting stubs
    s += wire(cx - count * 8 - 8, cy, startX - 3, cy);
    s += wire(startX + (count - 1) * gap + 4, cy, cx + count * 8 + 8, cy);
    s += '<text x="' + (startX - 11) + '" y="' + (cy - 12) + '" font-size="12" font-weight="700" fill="#163a86">+</text>';
    s += '<text x="' + (startX + (count - 1) * gap + 9) + '" y="' + (cy - 12) + '" font-size="13" font-weight="700" fill="#5c6570">−</text>';
    if (label) {
      s += '<text x="' + cx + '" y="' + (cy - 23) + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#111">' + label + '</text>';
    }
    return s;
  }

  // Vertical cell/battery with + on TOP (long thin) and - on BOTTOM (short thick)
  function cellV(cx, cy, label, cells) {
    var count = cells || 2;
    var gap = 11;
    var startY = cy - ((count - 1) * gap) / 2;
    var s = '<rect x="' + (cx - 18) + '" y="' + (cy - count * 8 - 4) + '" width="36" height="' + (count * 16 + 8) + '" fill="#fbf8f2" />';
    for (var i = 0; i < count; i++) {
      var y = startY + i * gap;
      s += '<line x1="' + (cx - 16) + '" y1="' + (y - 3) + '" x2="' + (cx + 16) + '" y2="' + (y - 3) + '" stroke="#1c1c1c" stroke-width="2" />';
      s += '<line x1="' + (cx - 8) + '" y1="' + (y + 4) + '" x2="' + (cx + 8) + '" y2="' + (y + 4) + '" stroke="#1c1c1c" stroke-width="4" />';
    }
    s += wire(cx, cy - count * 8 - 8, cx, startY - 3);
    s += wire(cx, startY + (count - 1) * gap + 4, cx, cy + count * 8 + 8);
    s += '<text x="' + (cx + 18) + '" y="' + (startY - 6) + '" font-size="12" font-weight="700" fill="#163a86">+</text>';
    s += '<text x="' + (cx + 18) + '" y="' + (startY + (count - 1) * gap + 11) + '" font-size="13" font-weight="700" fill="#5c6570">−</text>';
    if (label) {
      s += '<text x="' + (cx - 22) + '" y="' + (cy + 5) + '" text-anchor="end" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#111">' + label + '</text>';
    }
    return s;
  }

  function resH(cx, cy, w, label, sublabel, strokeCol) {
    var hw = (w || 74) / 2;
    var col = strokeCol || "#1c1c1c";
    var s = '<rect x="' + (cx - hw) + '" y="' + (cy - 12) + '" width="' + (hw * 2) + '" height="24" rx="2" fill="#fffdf9" stroke="' + col + '" stroke-width="2.2" />';
    if (label) {
      s += '<text x="' + cx + '" y="' + (cy - 18) + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="14.5" font-weight="bold" fill="#111">' + label + '</text>';
    }
    if (sublabel) {
      s += '<text x="' + cx + '" y="' + (cy + 27) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="' + col + '">' + sublabel + '</text>';
    }
    return s;
  }

  function resV(cx, cy, h, label, strokeCol, labelLeft) {
    var hh = (h || 70) / 2;
    var col = strokeCol || "#1c1c1c";
    var s = '<rect x="' + (cx - 12) + '" y="' + (cy - hh) + '" width="24" height="' + (hh * 2) + '" rx="2" fill="#fffdf9" stroke="' + col + '" stroke-width="2.2" />';
    if (label) {
      var lx = labelLeft ? (cx - 18) : (cx + 18);
      var anch = labelLeft ? ' text-anchor="end"' : '';
      s += '<text x="' + lx + '" y="' + (cy + 5) + '"' + anch + ' font-family="Times New Roman,serif" font-size="14.5" font-weight="bold" fill="#111">' + label + '</text>';
    }
    return s;
  }

  // Diagonal resistor centered on (x1,y1)->(x2,y2) with upright halo label
  function resDiag(x1, y1, x2, y2, label, strokeCol, lblDx, lblDy) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var ang = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
    var col = strokeCol || "#1c1c1c";
    var s = '<rect x="-25" y="-10" width="50" height="20" rx="2" fill="#fffdf9" stroke="' + col + '" stroke-width="2.2" transform="translate(' + mx.toFixed(1) + ',' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')" />';
    if (label) {
      s += '<text x="' + (mx + (lblDx || 0)).toFixed(1) + '" y="' + (my + (lblDy || -16)).toFixed(1) + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#111" stroke="#fbf8f2" stroke-width="3" paint-order="stroke">' + label + '</text>';
    }
    return s;
  }

  // Single cell centered on (x1,y1)->(x2,y2): + (long thin) toward (x1,y1), - (short thick) toward (x2,y2)
  function cellDiag(x1, y1, x2, y2, label, lblDx, lblDy) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var ang = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
    var s = '<g transform="translate(' + mx.toFixed(1) + ',' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">';
    s += '<rect x="-8" y="-16" width="16" height="32" fill="#fbf8f2" />';
    s += '<line x1="-4" y1="-15" x2="-4" y2="15" stroke="#1c1c1c" stroke-width="2" />';
    s += '<line x1="4" y1="-8" x2="4" y2="8" stroke="#1c1c1c" stroke-width="4" />';
    s += '<text x="-13" y="-10" font-size="11" font-weight="800" fill="#163a86">+</text>';
    s += '<text x="8" y="-10" font-size="12" font-weight="800" fill="#5c6570">−</text>';
    s += '</g>';
    if (label) {
      s += '<text x="' + (mx + (lblDx || 0)).toFixed(1) + '" y="' + (my + (lblDy || -18)).toFixed(1) + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#111" stroke="#fbf8f2" stroke-width="3" paint-order="stroke">' + label + '</text>';
    }
    return s;
  }

  function varResH(cx, cy, w, label, sublabel, strokeCol) {
    var s = resH(cx, cy, w, label, sublabel, strokeCol);
    s += '<line x1="' + (cx - 28) + '" y1="' + (cy + 20) + '" x2="' + (cx + 28) + '" y2="' + (cy - 20) + '" stroke="' + (strokeCol || "#d97706") + '" stroke-width="2.2" marker-end="url(#arrAmber)" />';
    return s;
  }

  function bulbEl(cx, cy, powerRatio, label) {
    var glowOp = Math.max(0, Math.min(0.85, powerRatio * 0.85));
    var s = '';
    if (glowOp > 0.02) {
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (22 + powerRatio * 14).toFixed(1) + '" fill="#fbbf24" opacity="' + (glowOp * 0.48).toFixed(2) + '" />';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="18" fill="' + (glowOp > 0.05 ? '#fef3c7' : '#fffdf9') + '" stroke="#1c1c1c" stroke-width="2.2" />';
    // Inverted-U filament loop matching printed symbol
    s += '<path d="M ' + (cx - 18) + ' ' + cy + ' L ' + (cx - 7) + ' ' + cy + ' C ' + (cx - 7) + ' ' + (cy - 12) + ', ' + (cx + 7) + ' ' + (cy - 12) + ', ' + (cx + 7) + ' ' + cy + ' L ' + (cx + 18) + ' ' + cy + '" fill="none" stroke="' + (glowOp > 0.05 ? '#d97706' : '#5c6570') + '" stroke-width="2.2" />';
    if (label) {
      s += '<text x="' + cx + '" y="' + (cy - 24) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="#111">' + label + '</text>';
    }
    return s;
  }

  function meterEl(cx, cy, letter, reading, col, labelPos) {
    var c = col || "#163a86";
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="#fff" stroke="' + c + '" stroke-width="2.3" />';
    s += '<text x="' + cx + '" y="' + (cy + 5.5) + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-weight="bold" fill="' + c + '">' + letter + '</text>';
    if (reading) {
      var rx = cx, ry = cy + 31;
      if (labelPos === "left") { rx = cx - 24; ry = cy + 4; }
      else if (labelPos === "right") { rx = cx + 24; ry = cy + 4; }
      else if (labelPos === "top") { rx = cx; ry = cy - 23; }
      var anchor = labelPos === "left" ? "end" : (labelPos === "right" ? "start" : "middle");
      s += '<text x="' + rx + '" y="' + ry + '" text-anchor="' + anchor + '" font-family="system-ui,sans-serif" font-size="12" font-weight="800" fill="' + c + '" stroke="#fbf8f2" stroke-width="3" paint-order="stroke">' + reading + '</text>';
    }
    return s;
  }

  function switchH(x1, y, x2, closed, label, lblAbove) {
    var s = '<g class="svg-switch" id="svgSwitchHit">';
    s += '<rect class="sw-hit" x="' + (x1 - 8) + '" y="' + (y - 26) + '" width="' + (x2 - x1 + 16) + '" height="48" rx="8" fill="transparent" />';
    s += '<rect x="' + x1 + '" y="' + (y - 16) + '" width="' + (x2 - x1) + '" height="32" fill="#fbf8f2" />';
    if (closed) {
      s += '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#1d8a4a" stroke-width="3" />';
    } else {
      s += '<line x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - 4) + '" y2="' + (y - 20) + '" stroke="#b42318" stroke-width="2.6" stroke-linecap="round" />';
    }
    s += '<circle cx="' + x1 + '" cy="' + y + '" r="3.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    s += '<circle cx="' + x2 + '" cy="' + y + '" r="3.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    var ly = lblAbove ? y - 22 : y + 20;
    s += '<text x="' + ((x1 + x2) / 2) + '" y="' + ly + '" text-anchor="middle" font-family="Times New Roman,serif" font-size="14.5" font-style="italic" font-weight="bold" fill="#111">' + (label || "S") + '</text>';
    s += '</g>';
    return s;
  }

  function switchV(x, y1, y2, closed, label) {
    var s = '<g class="svg-switch" id="svgSwitchHit">';
    s += '<rect class="sw-hit" x="' + (x - 20) + '" y="' + (y1 - 8) + '" width="48" height="' + (y2 - y1 + 16) + '" rx="8" fill="transparent" />';
    s += '<rect x="' + (x - 16) + '" y="' + y1 + '" width="32" height="' + (y2 - y1) + '" fill="#fbf8f2" />';
    if (closed) {
      s += '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="#1d8a4a" stroke-width="3" />';
    } else {
      s += '<line x1="' + x + '" y1="' + y1 + '" x2="' + (x + 19) + '" y2="' + (y2 - 4) + '" stroke="#b42318" stroke-width="2.6" stroke-linecap="round" />';
    }
    s += '<circle cx="' + x + '" cy="' + y1 + '" r="3.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    s += '<circle cx="' + x + '" cy="' + y2 + '" r="3.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    s += '<text x="' + (x + 24) + '" y="' + ((y1 + y2) / 2 + 5) + '" font-family="Times New Roman,serif" font-size="14.5" font-style="italic" font-weight="bold" fill="#111">' + (label || "S") + '</text>';
    s += '</g>';
    return s;
  }

  function earthEl(x, y) {
    var s = wire(x, y, x, y + 24, "#12703a", 2.2);
    s += '<line x1="' + (x - 16) + '" y1="' + (y + 24) + '" x2="' + (x + 16) + '" y2="' + (y + 24) + '" stroke="#12703a" stroke-width="2.4" />';
    s += '<line x1="' + (x - 10) + '" y1="' + (y + 30) + '" x2="' + (x + 10) + '" y2="' + (y + 30) + '" stroke="#12703a" stroke-width="2.4" />';
    s += '<line x1="' + (x - 5) + '" y1="' + (y + 36) + '" x2="' + (x + 5) + '" y2="' + (y + 36) + '" stroke="#12703a" stroke-width="2.4" />';
    s += '<text x="' + (x - 20) + '" y="' + (y + 32) + '" text-anchor="end" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#12703a">0 V (Earth)</text>';
    return s;
  }

  function flowArrow(x1, y1, x2, y2, label, col) {
    var c = col || "#1f5fbf";
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var ux = (dx / len) * 18, uy = (dy / len) * 18;
    var s = '<line x1="' + (mx - ux) + '" y1="' + (my - uy) + '" x2="' + (mx + ux) + '" y2="' + (my + uy) + '" stroke="' + c + '" stroke-width="2.4" marker-end="url(#arrFlow)" />';
    if (label) {
      var isVert = Math.abs(dx) < 2;
      var lx = isVert ? mx - 10 : mx;
      var ly = isVert ? my + 4 : my - 8;
      var anch = isVert ? "end" : "middle";
      s += '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anch + '" font-family="system-ui,sans-serif" font-size="11.5" font-weight="800" fill="' + c + '" stroke="#fbf8f2" stroke-width="3" paint-order="stroke">' + label + '</text>';
    }
    return s;
  }

  function currPath(d, currentA, refA, col) {
    if (!state.params.showFlow || currentA <= 0.0005) return "";
    var ratio = Math.max(0.22, Math.min(2.6, currentA / (refA || 1)));
    var dur = Math.max(0.45, Math.min(4.8, 1.35 / ratio)).toFixed(2);
    var c = col || "#2563eb";
    return '<path class="curr-glow" d="' + d + '" stroke="' + c + '" />' +
           '<path class="curr-beads" d="' + d + '" stroke="' + c + '" style="animation-duration:' + dur + 's" />';
  }

  function svgDefs() {
    return '<defs>' +
      '<marker id="arrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 2 L 9 5 L 1 8 z" fill="#d97706" /></marker>' +
      '<marker id="arrFlow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 2 L 9 5 L 1 8 z" fill="#1f5fbf" /></marker>' +
      '<marker id="arrSlider" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 2 L 9 5 L 1 8 z" fill="#d97706" /></marker>' +
    '</defs>';
  }

  var H = {
    wire: wire, dot: dot, cellH: cellH, cellV: cellV, cellDiag: cellDiag,
    resH: resH, resV: resV, resDiag: resDiag, varResH: varResH, bulbEl: bulbEl,
    meterEl: meterEl, switchH: switchH, switchV: switchV, earthEl: earthEl,
    flowArrow: flowArrow, currPath: currPath, barRow: barRow, fmt: fmt, fmtFixed: fmtFixed
  };

  // Render SVG per question (matching pixel-verified topologies 1:1)
  function renderSvg(res) {
    var p = state.params;
    var s = svgDefs();

    if (window.CIRCUIT_LAB_SVGS && window.CIRCUIT_LAB_SVGS[qId]) {
      s += window.CIRCUIT_LAB_SVGS[qId](res, p, H);
    } else if (qId === "q6") {
      // Left: p03.jpg I-V piecewise graph; Right: live mini test circuit with animated current
      var ox = 56, oy = 278, gxMax = 330, gyTop = 44;
      var sx6 = function (v) { return ox + (v / 15) * (gxMax - ox); };
      var sy6 = function (iVal) { return oy - (iVal / 8) * (oy - gyTop); };
      var p12x = sx6(12), p12y = sy6(3), p14x = sx6(14), p14y = sy6(7);
      var ptX = sx6(res.V), ptY = sy6(res.I);
      s += '<rect x="18" y="20" width="360" height="296" rx="10" fill="#fff" stroke="#e4dccd" />';
      // Axes
      s += '<line x1="' + ox + '" y1="' + oy + '" x2="342" y2="' + oy + '" stroke="#1c1c1c" stroke-width="2" marker-end="url(#arrFlow)" />';
      s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="34" stroke="#1c1c1c" stroke-width="2" marker-end="url(#arrFlow)" />';
      s += '<text x="372" y="' + (oy + 5) + '" text-anchor="end" font-family="Times New Roman,serif" font-size="13.5" font-style="italic" font-weight="bold" fill="#111">V / V</text>';
      s += '<text x="' + (ox - 10) + '" y="42" text-anchor="end" font-family="Times New Roman,serif" font-size="13.5" font-style="italic" font-weight="bold" fill="#111">I / A</text>';
      s += '<text x="' + (ox - 8) + '" y="' + (oy + 14) + '" text-anchor="end" font-size="12" fill="#3d4757">0</text>';
      // Printed dashed guides for (12, 3) and (14, 7)
      s += '<line x1="' + ox + '" y1="' + p12y.toFixed(1) + '" x2="' + p12x.toFixed(1) + '" y2="' + p12y.toFixed(1) + '" stroke="#9ca3af" stroke-dasharray="4 3" />';
      s += '<line x1="' + p12x.toFixed(1) + '" y1="' + p12y.toFixed(1) + '" x2="' + p12x.toFixed(1) + '" y2="' + oy + '" stroke="#9ca3af" stroke-dasharray="4 3" />';
      s += '<line x1="' + ox + '" y1="' + p14y.toFixed(1) + '" x2="' + p14x.toFixed(1) + '" y2="' + p14y.toFixed(1) + '" stroke="#9ca3af" stroke-dasharray="4 3" />';
      s += '<line x1="' + p14x.toFixed(1) + '" y1="' + p14y.toFixed(1) + '" x2="' + p14x.toFixed(1) + '" y2="' + oy + '" stroke="#9ca3af" stroke-dasharray="4 3" />';
      s += '<text x="' + (ox - 8) + '" y="' + (p12y + 4).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="700" fill="#111">3</text>';
      s += '<text x="' + (ox - 8) + '" y="' + (p14y + 4).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="700" fill="#111">7</text>';
      s += '<text x="' + p12x.toFixed(1) + '" y="' + (oy + 16) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#111">12</text>';
      s += '<text x="' + p14x.toFixed(1) + '" y="' + (oy + 16) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#111">14</text>';
      // Curve + Chord R = V/I
      s += '<polyline fill="none" stroke="#163a86" stroke-width="2.8" points="' + ox + ',' + oy + ' ' + p12x.toFixed(1) + ',' + p12y.toFixed(1) + ' ' + p14x.toFixed(1) + ',' + p14y.toFixed(1) + '" />';
      if (res.I > 3) {
        s += '<line x1="' + p12x.toFixed(1) + '" y1="' + p12y.toFixed(1) + '" x2="' + p14x.toFixed(1) + '" y2="' + p14y.toFixed(1) + '" stroke="#d97706" stroke-width="3.2" />';
      }
      if (res.I > 0.05) {
        s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + ptX.toFixed(1) + '" y2="' + ptY.toFixed(1) + '" stroke="#0f766e" stroke-width="2" stroke-dasharray="5 3" />';
        s += '<line x1="' + ox + '" y1="' + ptY.toFixed(1) + '" x2="' + ptX.toFixed(1) + '" y2="' + ptY.toFixed(1) + '" stroke="#d97706" stroke-width="1.3" stroke-dasharray="2 2" />';
        s += '<line x1="' + ptX.toFixed(1) + '" y1="' + ptY.toFixed(1) + '" x2="' + ptX.toFixed(1) + '" y2="' + oy + '" stroke="#d97706" stroke-width="1.3" stroke-dasharray="2 2" />';
        s += '<rect x="134" y="246" width="128" height="22" rx="6" fill="#e6f6f4" stroke="#0f766e" stroke-width="1.4" />';
        s += '<text x="198" y="261" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">R = V/I = ' + fmtFixed(res.R, 2) + ' Ω</text>';
      }
      s += '<circle cx="' + ptX.toFixed(1) + '" cy="' + ptY.toFixed(1) + '" r="5.5" fill="#d97706" stroke="#fff" stroke-width="2" />';
      var lblPtX = res.V > 10.5 ? ptX - 10 : ptX + 10;
      var lblAnch = res.V > 10.5 ? "end" : "start";
      s += '<text x="' + lblPtX.toFixed(1) + '" y="' + Math.max(58, ptY - 10).toFixed(1) + '" text-anchor="' + lblAnch + '" font-size="11.5" font-weight="800" fill="#b42318" stroke="#fff" stroke-width="3" paint-order="stroke">(' + fmtFixed(res.V, 1) + ' V, ' + fmtFixed(res.I, 2) + ' A)</text>';

      // Right: Live Mini Test Circuit
      s += '<rect x="394" y="20" width="228" height="296" rx="10" fill="#fbf8f2" stroke="#e4dccd" />';
      s += '<text x="508" y="40" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">Test Circuit 實驗電路</text>';
      s += wire(424, 90, 592, 90);
      s += wire(424, 90, 424, 212);
      s += wire(592, 90, 592, 212);
      s += wire(424, 212, 592, 212);
      s += wire(444, 212, 444, 276);
      s += wire(572, 212, 572, 276);
      s += wire(444, 276, 572, 276);
      s += currPath("M 495 90 L 424 90 L 424 212 L 592 212 L 592 90 L 521 90", res.I, 3.5, "#2563eb");
      s += dot(444, 212) + dot(572, 212);
      s += cellH(508, 90, fmtFixed(res.V, 1) + " V", 1);
      s += meterEl(424, 152, "A", fmtFixed(res.I, 2) + " A", "#163a86", "right");
      s += resH(508, 212, 68, "Conductor", fmtFixed(res.R, 2) + " Ω", "#d97706");
      s += meterEl(508, 276, "V", fmtFixed(res.V, 1) + " V", "#0f766e", "bottom");
      if (p.showFlow && res.I > 0.05) {
        s += flowArrow(592, 175, 592, 125, "");
      }
    } else if (qId === "q9") {
      // Cylindrical uniform wire connected in test loop; l & d deform wire visually
      var lenPx = 110 + ((p.l - 20) / 80) * 165;
      var radPx = 7 + ((p.d - 0.5) / 1.5) * 12;
      var wx1 = 320 - lenPx / 2, wx2 = 320 + lenPx / 2;
      s += wire(95, 68, 545, 68);
      s += wire(95, 68, 95, 224);
      s += wire(545, 68, 545, 224);
      s += wire(95, 224, wx1, 224);
      s += wire(wx2, 224, 545, 224);
      // Metal wire cylinder body
      s += '<rect x="' + wx1.toFixed(1) + '" y="' + (224 - radPx).toFixed(1) + '" width="' + lenPx.toFixed(1) + '" height="' + (radPx * 2).toFixed(1) + '" rx="' + Math.min(8, radPx * 0.45).toFixed(1) + '" fill="#f5deb3" stroke="#9a5b00" stroke-width="2" />';
      // Animated current path drawn over loop & right through the metal cylinder
      s += currPath("M 307 68 L 95 68 L 95 224 L 545 224 L 545 68 L 333 68", res.I, 2.0, "#2563eb");
      s += cellH(320, 68, fmtFixed(p.E, 1) + " V", 1);
      s += meterEl(95, 146, "A", fmtFixed(res.I, 2) + " A", "#163a86", "right");
      // Diameter & Length callouts
      s += '<line x1="' + wx1.toFixed(1) + '" y1="184" x2="' + wx2.toFixed(1) + '" y2="184" stroke="#9a5b00" stroke-width="1.8" marker-start="url(#arrAmber)" marker-end="url(#arrAmber)" />';
      s += '<text x="320" y="176" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9a5b00" stroke="#fbf8f2" stroke-width="3" paint-order="stroke">l = ' + p.l + ' cm · R = ' + fmtFixed(res.R, 2) + ' Ω</text>';
      s += '<text x="320" y="' + (224 + radPx + 20).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0f766e">Diameter d = ' + fmtFixed(p.d, 1) + ' mm (A = ' + (res.A * 1e6).toFixed(2) + ' mm²)</text>';
      s += '<rect x="195" y="286" width="250" height="28" rx="8" fill="#e3edfc" stroke="#2f6fd0" />';
      s += '<text x="320" y="305" text-anchor="middle" font-size="12.5" font-weight="800" fill="#163a86">ρ = 6.73 × 10⁻⁷ Ω m (Material constant)</text>';
      if (p.showFlow) {
        s += flowArrow(545, 185, 545, 115, fmtFixed(res.I, 2) + " A");
      }
    } else if (qId === "q16") {
      if (!p.parallel) {
        // Fig a: Series loop matching p07.jpg
        s += wire(115, 68, 525, 68);
        s += wire(115, 68, 115, 248);
        s += wire(525, 68, 525, 248);
        s += wire(115, 248, 525, 248);
        s += currPath("M 296 68 L 115 68 L 115 248 L 525 248 L 525 68 L 344 68", res.Itot, 2.0, "#2563eb");
        s += cellH(320, 68, p.E + " V", 2);
        s += resH(235, 248, 76, null, p.R1 + " Ω (" + fmtFixed(res.V1, 1) + " V)", "#0f766e");
        s += resH(405, 248, 76, null, p.R2 + " Ω (" + fmtFixed(res.V2, 1) + " V)", "#d97706");
        if (p.showFlow) {
          s += flowArrow(115, 125, 115, 190, fmtFixed(res.Itot, 2) + " A");
        }
        s += '<text x="320" y="316" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#12326e">Fig a · Resistors in Series (R_eq = ' + fmt(res.Req, 2) + ' Ω)</text>';
      } else {
        // Fig b: Parallel branches matching p07.jpg
        s += wire(115, 62, 525, 62);
        s += wire(115, 62, 115, 204);
        s += wire(525, 62, 525, 204);
        s += wire(115, 204, 200, 204);
        s += wire(440, 204, 525, 204);
        s += wire(200, 146, 200, 262);
        s += wire(440, 146, 440, 262);
        s += wire(200, 146, 440, 146);
        s += wire(200, 262, 440, 262);
        s += currPath("M 296 62 L 115 62 L 115 204 L 200 204", res.Itot, 2.5, "#2563eb");
        s += currPath("M 440 204 L 525 204 L 525 62 L 344 62", res.Itot, 2.5, "#2563eb");
        s += currPath("M 200 204 L 200 146 L 440 146 L 440 204", res.I1, 2.5, "#0f766e");
        s += currPath("M 200 204 L 200 262 L 440 262 L 440 204", res.I2, 2.5, "#d97706");
        s += dot(200, 204) + dot(440, 204);
        s += cellH(320, 62, p.E + " V", 2);
        s += resH(320, 146, 76, p.R1 + " Ω (" + fmtFixed(res.V1, 1) + " V)", null, "#0f766e");
        s += resH(320, 262, 76, null, p.R2 + " Ω (" + fmtFixed(res.V2, 1) + " V)", "#d97706");
        if (p.showFlow) {
          s += flowArrow(115, 105, 115, 165, fmtFixed(res.Itot, 2) + " A");
          s += flowArrow(380, 146, 425, 146, fmtFixed(res.I1, 2) + " A");
          s += flowArrow(380, 262, 425, 262, fmtFixed(res.I2, 2) + " A");
        }
        s += '<text x="320" y="318" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#12326e">Fig b · Resistors in Parallel (R_eq = ' + fmt(res.Req, 2) + ' Ω)</text>';
      }
    } else if (qId === "q19") {
      // Exact p08.jpg: Left vertical 12V (+ top, - bottom); top R1 & A, B; bottom D, C; 3 vertical branches (S+R2, R3, R4)
      s += wire(92, 62, 548, 62);
      s += wire(92, 274, 548, 274);
      s += wire(92, 62, 92, 274);
      s += wire(312, 62, 312, 274);
      s += wire(430, 62, 430, 274);
      s += wire(548, 62, 548, 274);
      // Clockwise current paths from top + into bottom -
      s += currPath("M 92 148 L 92 62 L 312 62", res.Itot, 2.0, "#2563eb");
      s += currPath("M 312 62 L 430 62", res.I3 + res.I4, 2.0, "#2563eb");
      s += currPath("M 430 62 L 548 62 L 548 274 L 430 274", res.I4, 2.0, "#0f766e");
      s += currPath("M 430 62 L 430 274", res.I3, 2.0, "#0f766e");
      if (p.closed) {
        s += currPath("M 312 62 L 312 274", res.I2, 2.0, "#d97706");
      }
      s += currPath("M 430 274 L 312 274", res.I3 + res.I4, 2.0, "#2563eb");
      s += currPath("M 312 274 L 92 274 L 92 196", res.Itot, 2.0, "#2563eb");
      // Dots for nodes A, B, C, D and branch junctions
      s += dot(142, 62) + dot(370, 62) + dot(142, 274) + dot(370, 274);
      s += dot(312, 62) + dot(430, 62) + dot(312, 274) + dot(430, 274);
      s += '<text x="142" y="46" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#163a86">A</text>';
      s += '<text x="370" y="46" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#111">B</text>';
      s += '<text x="142" y="295" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#111">D</text>';
      s += '<text x="370" y="295" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#163a86">C</text>';
      // Components matching p08.jpg
      s += cellV(92, 172, p.E + " V", 2);
      s += resH(226, 62, 68, "R₁ (" + p.R + " Ω)", fmtFixed(res.VR1, 1) + " V", "#163a86");
      s += switchV(312, 86, 134, p.closed, "S");
      s += resV(312, 206, 62, "R₂", p.closed ? "#d97706" : "#9ca3af", true);
      s += resV(430, 206, 62, "R₃", "#0f766e", true);
      s += resV(548, 206, 62, "R₄", "#0f766e", true);
      if (p.showFlow) {
        s += flowArrow(104, 128, 104, 78, "");
        s += '<text x="114" y="108" font-size="11.5" font-weight="800" fill="#1f5fbf">' + fmtFixed(res.Itot, 2) + ' A</text>';
      }
      s += '<text x="344" y="324" text-anchor="middle" font-size="11.5" font-weight="700" fill="#163a86">D — C share same wire (0 Ω) ⇒ V_AC = V_AD = ' + p.E + ' V</text>';
    } else if (qId === "q20") {
      // Three resistors X, Y, Z in series + ammeter + proportional V readouts
      s += wire(96, 60, 544, 60);
      s += wire(96, 60, 96, 214);
      s += wire(544, 60, 544, 214);
      s += wire(96, 214, 544, 214);
      // Dashed voltmeter taps beneath X, Y, Z
      var vxCoords = [[156, 244, res.Vx, "V_X", "#0f766e"], [276, 364, res.Vy, "V_Y", "#163a86"], [396, 484, res.Vz, "V_Z", "#d97706"]];
      vxCoords.forEach(function (vc) {
        var mx = (vc[0] + vc[1]) / 2;
        s += '<polyline fill="none" stroke="' + vc[4] + '" stroke-width="1.3" stroke-dasharray="3 3" points="' + vc[0] + ',214 ' + vc[0] + ',282 ' + vc[1] + ',282 ' + vc[1] + ',214" />';
        s += '<rect x="' + (mx - 42) + '" y="269" width="84" height="24" rx="6" fill="#fff" stroke="' + vc[4] + '" stroke-width="1.8" />';
        s += '<text x="' + mx + '" y="285" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + vc[4] + '">' + vc[3] + ' = ' + fmtFixed(vc[2], 2) + ' V</text>';
      });
      s += currPath("M 296 60 L 96 60 L 96 214 L 544 214 L 544 60 L 344 60", res.I, 1.2, "#2563eb");
      s += cellH(320, 60, p.E + " V", 2);
      s += meterEl(96, 138, "A", fmtFixed(res.I, 2) + " A", "#163a86", "right");
      s += resH(200, 214, 64, "X", p.Rx + " Ω", "#0f766e");
      s += resH(320, 214, 64, "Y", p.Ry + " Ω", "#163a86");
      s += resH(440, 214, 64, "Z", p.Rz + " Ω", "#d97706");
      if (p.showFlow) {
        s += flowArrow(110, 214, 150, 214, "");
        s += flowArrow(248, 214, 272, 214, "");
        s += flowArrow(368, 214, 392, 214, "");
        s += flowArrow(490, 214, 530, 214, "");
      }
      s += '<text x="320" y="324" text-anchor="middle" font-size="11.5" font-weight="700" fill="#163a86">Same series current I = ' + fmtFixed(res.I, 2) + ' A (1 : 1 : 1) · V_X : V_Y : V_Z = ' + p.Rx + ' : ' + p.Ry + ' : ' + p.Rz + '</text>';
    } else if (qId === "q29") {
      // Top cell (+ left, - right), bottom-left Rs, bottom-right parallel (bulb TOP, varR BOTTOM)
      s += wire(105, 62, 535, 62);
      s += wire(105, 62, 105, 240);
      s += wire(535, 62, 535, 240);
      s += wire(105, 240, 265, 240);
      s += wire(265, 178, 265, 294);
      s += wire(265, 178, 485, 178);
      s += wire(265, 294, 485, 294);
      s += wire(485, 178, 485, 294);
      s += wire(485, 240, 535, 240);
      s += currPath("M 272 62 L 105 62 L 105 240 L 265 240", res.Itot, 1.0, "#2563eb");
      s += currPath("M 485 240 L 535 240 L 535 62 L 298 62", res.Itot, 1.0, "#2563eb");
      s += currPath("M 265 240 L 265 178 L 485 178 L 485 240", res.Ib, 1.0, "#d97706");
      s += currPath("M 265 240 L 265 294 L 485 294 L 485 240", res.Iv, 1.0, "#0f766e");
      s += dot(265, 240) + dot(485, 240);
      s += cellH(285, 62, p.E + " V", 1);
      s += resH(185, 240, 68, "R_s", p.Rs + " Ω", "#0f766e");
      s += bulbEl(375, 178, res.Pb / 6, "Bulb (" + p.Rb + " Ω)");
      s += varResH(375, 294, 72, "Variable R", p.Rv + " Ω", res.shorted ? "#b42318" : "#d97706");
      if (p.showFlow) {
        s += flowArrow(105, 100, 105, 180, fmtFixed(res.Itot, 2) + " A");
        if (!res.shorted) s += flowArrow(420, 178, 474, 178, fmtFixed(res.Ib, 2) + " A");
        s += flowArrow(420, 294, 474, 294, fmtFixed(res.Iv, 2) + " A");
      }
    } else if (qId === "q30") {
      // Top rail 6V (+ left, - right), 4 vertical branches: V | R | R | S
      s += wire(110, 66, 530, 66);
      s += wire(110, 276, 530, 276);
      s += wire(110, 66, 110, 276);
      s += wire(225, 66, 225, 276);
      s += wire(415, 66, 415, 276);
      s += wire(530, 66, 530, 276);
      s += currPath("M 300 66 L 225 66 L 225 276 L 415 276", res.I, 1.0, "#2563eb");
      if (!p.closed) s += currPath("M 415 276 L 415 66 L 340 66", res.I, 1.0, "#d97706");
      else s += currPath("M 415 276 L 530 276 L 530 66 L 340 66", res.I, 1.0, "#16a34a");
      s += dot(225, 66) + dot(225, 276) + dot(415, 66) + dot(415, 276);
      s += cellH(320, 66, p.E + " V", 2);
      s += meterEl(110, 171, "V", fmtFixed(res.Vleft, 1) + " V", "#163a86", "right");
      s += resV(225, 171, 68, p.R + " Ω");
      s += resV(415, 171, 68, p.R + " Ω");
      s += switchV(530, 146, 198, p.closed, "S");
      if (p.showFlow) {
        s += flowArrow(225, 80, 225, 125, fmtFixed(res.I, 2) + " A");
        if (!p.closed) s += flowArrow(415, 215, 415, 260, fmtFixed(res.I, 2) + " A");
        else s += flowArrow(530, 210, 530, 260, "Short!");
      }
    } else if (qId === "q44") {
      // Vertical bar PQ at x=360, y=54..224; left shorting rail x=220; mid drop to x=100; bottom R + cell; right slider -> A -> bottom-right
      var sy = 54 + res.x * 170;
      s += wire(220, 54, 360, 54);
      s += wire(220, 224, 360, 224);
      s += wire(220, 54, 220, 224);
      s += wire(105, 139, 220, 139);
      s += wire(105, 139, 105, 282);
      s += wire(105, 282, 535, 282);
      s += wire(535, 165, 535, 282);
      s += currPath("M 372 282 L 105 282 L 105 139 L 220 139", res.I, 1.5, "#2563eb");
      s += currPath("M 220 139 L 220 54 L 360 54 L 360 " + sy.toFixed(1), res.Itop, 1.5, "#2563eb");
      s += currPath("M 220 139 L 220 224 L 360 224 L 360 " + sy.toFixed(1), res.Ibot, 1.5, "#d97706");
      s += currPath("M 371 " + sy.toFixed(1) + " L 406 " + sy.toFixed(1) + " Q 445 " + sy.toFixed(1) + " 445 165 L 535 165 L 535 282 L 398 282", res.I, 1.5, "#2563eb");
      s += dot(220, 139);
      // Uniform resistance wire PQ
      s += '<rect x="352" y="54" width="16" height="170" rx="2" fill="#efe2c4" stroke="#5c4727" stroke-width="2" />';
      s += '<text x="374" y="58" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#111">P</text>';
      s += '<text x="374" y="232" font-family="Times New Roman,serif" font-size="15" font-weight="bold" fill="#111">Q</text>';
      // Highlight split segments
      s += '<rect x="354" y="56" width="12" height="' + Math.max(2, sy - 56).toFixed(1) + '" fill="#93c5fd" opacity="0.55" />';
      s += '<rect x="354" y="' + sy.toFixed(1) + '" width="12" height="' + Math.max(2, 222 - sy).toFixed(1) + '" fill="#fcd34d" opacity="0.55" />';
      // Sliding contact arrow from right onto PQ + curved lead to Ammeter
      s += '<line x1="406" y1="' + sy.toFixed(1) + '" x2="371" y2="' + sy.toFixed(1) + '" stroke="#d97706" stroke-width="2.8" marker-end="url(#arrSlider)" />';
      s += '<path d="M 406 ' + sy.toFixed(1) + ' Q 445 ' + sy.toFixed(1) + ' 445 165 L 535 165" fill="none" stroke="#2c3a55" stroke-width="2.4" />';
      s += meterEl(488, 165, "A", fmtFixed(res.I, 2) + " A", "#163a86", "top");
      s += resH(200, 282, 68, "R (" + p.R + " Ω)", null, "#0f766e");
      s += cellH(385, 282, p.E + " V", 1);
      if (p.showFlow) {
        s += flowArrow(105, 240, 105, 175, fmtFixed(res.I, 2) + " A");
      }
    } else if (qId === "q45") {
      // 3 horizontal rows: top battery -> A3 -> R3; mid A2 -> R2; bot A1 -> var R1
      s += wire(105, 64, 535, 64);
      s += wire(105, 64, 105, 270);
      s += wire(535, 64, 535, 270);
      s += wire(105, 167, 535, 167);
      s += wire(105, 270, 535, 270);
      s += currPath("M 165 64 L 105 64 L 105 167", res.A3, 1.5, "#2563eb");
      s += currPath("M 105 167 L 535 167", res.A2, 1.5, "#0f766e");
      s += currPath("M 105 167 L 105 270 L 535 270 L 535 167", res.A1, 1.5, "#d97706");
      s += currPath("M 535 167 L 535 64 L 205 64", res.A3, 1.5, "#2563eb");
      s += dot(105, 167) + dot(535, 167);
      s += cellH(185, 64, p.E + " V", 2);
      s += meterEl(295, 64, "A₃", fmtFixed(res.A3, 2) + " A", "#163a86", "bottom");
      s += resH(425, 64, 72, "R₃ (" + p.R3 + " Ω)");
      s += meterEl(250, 167, "A₂", fmtFixed(res.A2, 2) + " A", "#0f766e", "bottom");
      s += resH(415, 167, 72, "R₂ (" + p.R2 + " Ω)", null, "#0f766e");
      s += meterEl(250, 270, "A₁", fmtFixed(res.A1, 2) + " A", "#d97706", "bottom");
      s += varResH(415, 270, 72, "R₁ (" + p.R1 + " Ω)", null, "#d97706");
      if (p.showFlow) {
        s += flowArrow(105, 90, 105, 130, "");
        s += flowArrow(470, 167, 515, 167, "");
        s += flowArrow(470, 270, 515, 270, "");
      }
    } else if (qId === "q47" || qId === "q48") {
      var lbl1 = qId === "q47" ? (p.R1 + " Ω") : ("R₁ (" + p.R1 + " Ω)");
      var lbl2 = qId === "q47" ? (p.R2 + " Ω") : ("R₂ (" + p.R2 + " Ω)");
      var lbl3 = qId === "q47" ? (p.R3 + " Ω") : ("R₃ (" + p.R3 + " Ω)");
      s += wire(95, 60, 545, 60);
      s += wire(95, 60, 95, 232);
      s += wire(95, 232, 315, 232);
      s += wire(315, 174, 315, 282);
      s += wire(315, 174, 545, 174);
      s += wire(315, 282, 545, 282);
      s += wire(545, 60, 545, 282);
      s += currPath("M 296 60 L 95 60 L 95 232 L 315 232", res.I, 1.5, "#2563eb");
      s += currPath("M 315 232 L 315 174 L 545 174", res.IR2, 1.5, "#0f766e");
      if (p.closed) s += currPath("M 315 232 L 315 282 L 545 282 L 545 174", res.I - res.IR2, 1.5, "#d97706");
      s += currPath("M 545 174 L 545 60 L 344 60", res.I, 1.5, "#2563eb");
      s += dot(265, 232) + dot(315, 232) + dot(545, 174);
      s += cellH(320, 60, p.E + " V", qId === "q47" ? 3 : 2);
      s += resH(180, 232, 72, lbl1);
      s += earthEl(265, 232);
      s += resH(430, 174, 72, lbl2, null, "#0f766e");
      s += resH(385, 282, 64, lbl3, null, "#d97706");
      s += switchH(450, 282, 504, p.closed, "S", true);
      s += '<text x="78" y="238" text-anchor="end" font-family="Times New Roman,serif" font-size="16" font-weight="bold" fill="#163a86">P</text>';
      if (qId === "q48") {
        s += '<text x="560" y="286" font-family="Times New Roman,serif" font-size="16" font-weight="bold" fill="#b42318">Q</text>';
      }
      if (p.showPotentials) {
        s += '<rect x="34" y="192" width="54" height="22" rx="6" fill="#e3edfc" stroke="#2f6fd0" /><text x="61" y="207" text-anchor="middle" font-size="12" font-weight="800" fill="#163a86">+' + fmtFixed(res.VP, 1) + ' V</text>';
        s += '<rect x="552" y="196" width="60" height="22" rx="6" fill="#fde4e1" stroke="#e00000" /><text x="582" y="211" text-anchor="middle" font-size="12" font-weight="800" fill="#b42318">' + fmtFixed(res.VQ, 1) + ' V</text>';
      }
    } else if (qId === "q49") {
      // Top battery, mid R -> A, bottom V across R (or across R+A in comparison mode)
      s += wire(110, 62, 535, 62);
      s += wire(110, 62, 110, 268);
      s += wire(535, 62, 535, p.longConn ? 268 : 168);
      s += wire(110, 168, 535, 168);
      s += wire(110, 268, p.longConn ? 535 : 345, 268);
      if (!p.longConn) s += wire(345, 168, 345, 268);
      var ref49 = Math.max(res.IA, 0.02);
      s += currPath("M 302 62 L 110 62 L 110 168", res.IA, ref49, "#2563eb");
      s += currPath("M 110 168 L 345 168", res.IR, ref49, "#0f766e");
      s += currPath("M 345 168 L 535 168 L 535 62 L 342 62", res.IA, ref49, "#2563eb");
      if (!p.longConn) s += currPath("M 110 168 L 110 268 L 345 268 L 345 168", res.IV, ref49, "#d97706");
      s += dot(110, 168) + dot(p.longConn ? 535 : 345, 168);
      s += cellH(322, 62, p.E + " V", 2);
      s += resH(225, 168, 76, "R = " + p.R + " Ω");
      s += meterEl(445, 168, "A", fmtFixed(res.IA * 1000, 1) + " mA", "#d97706", "top");
      s += meterEl(p.longConn ? 322 : 225, 268, "V", fmtFixed(res.Vread, 2) + " V", "#163a86", "bottom");
      if (p.showFlow) {
        s += flowArrow(110, 95, 110, 130, "");
        s += flowArrow(280, 168, 315, 168, "I_R");
        if (!p.longConn) s += flowArrow(345, 215, 345, 250, "I_V");
      }
    } else if (qId === "q50") {
      // 3-rail layout: top cell, upper-right vertical A above mid-right dot, mid V, bot R
      s += wire(115, 58, 525, 58);
      s += wire(115, 58, 115, 276);
      s += wire(525, 58, 525, 276);
      s += wire(115, 174, 525, 174);
      s += wire(115, 276, 525, 276);
      var ref50 = Math.max(res.IA, 0.02);
      s += currPath("M 307 58 L 115 58 L 115 174", res.IA, ref50, "#2563eb");
      s += currPath("M 115 174 L 115 276 L 525 276 L 525 174", res.IR, ref50, "#0f766e");
      s += currPath("M 115 174 L 525 174", res.IV, ref50, "#d97706");
      s += currPath("M 525 174 L 525 58 L 333 58", res.IA, ref50, "#2563eb");
      s += dot(115, 174) + dot(525, 174);
      s += cellH(320, 58, p.E + " V", 1);
      s += meterEl(525, 114, "A", fmtFixed(res.IA * 1000, 1) + " mA", "#d97706", "left");
      s += meterEl(320, 174, "V", fmtFixed(res.Vread, 2) + " V", "#163a86", "top");
      s += resH(320, 276, 78, "R = " + p.R + " Ω");
      if (p.showFlow) {
        s += flowArrow(115, 85, 115, 130, "");
        s += flowArrow(390, 276, 450, 276, "I_R");
        s += flowArrow(390, 174, 450, 174, "I_V");
      }
    } else if (qId === "q52") {
      // 3 parallel horizontal rungs: top 3 Ω, mid cell (12V, r=2Ω), bot 6 Ω
      s += wire(130, 68, 510, 68);
      s += wire(130, 170, 510, 170);
      s += wire(130, 272, 510, 272);
      s += wire(130, 68, 130, 272);
      s += wire(510, 68, 510, 272);
      s += currPath("M 307 170 L 130 170", res.Itot, 2.0, "#2563eb");
      s += currPath("M 130 170 L 130 68 L 510 68 L 510 170", res.Itop, 2.0, "#0f766e");
      s += currPath("M 130 170 L 130 272 L 510 272 L 510 170", res.Ibot, 2.0, "#d97706");
      s += currPath("M 510 170 L 333 170", res.Itot, 2.0, "#2563eb");
      s += dot(130, 170) + dot(510, 170);
      s += resH(320, 68, 76, p.Rtop + " Ω", null, "#0f766e");
      s += cellH(320, 170, p.E + " V, r = " + p.r + " Ω", 1);
      s += resH(320, 272, 76, p.Rbot + " Ω", null, "#d97706");
      if (p.showFlow) {
        s += flowArrow(235, 170, 180, 170, fmtFixed(res.Itot, 2) + " A");
        s += flowArrow(220, 68, 270, 68, fmtFixed(res.Itop, 2) + " A");
        s += flowArrow(220, 272, 270, 272, fmtFixed(res.Ibot, 2) + " A");
      }
    } else if (qId === "q55") {
      // Bottom cell, left vertical A, mid 3Ω -> 6Ω, top bypass S across 3Ω ONLY
      s += wire(115, 165, 525, 165);
      s += wire(115, 165, 115, 274);
      s += wire(525, 165, 525, 274);
      s += wire(115, 274, 525, 274);
      s += wire(115, 82, 115, 165);
      s += wire(320, 82, 320, 165);
      s += wire(115, 82, 320, 82);
      s += currPath("M 307 274 L 115 274 L 115 165", res.Icur, 2.5, "#2563eb");
      if (!p.closed) s += currPath("M 115 165 L 320 165", res.Icur, 2.5, "#0f766e");
      else s += currPath("M 115 165 L 115 82 L 320 82 L 320 165", res.Icur, 2.5, "#16a34a");
      s += currPath("M 320 165 L 525 165 L 525 274 L 333 274", res.Icur, 2.5, "#2563eb");
      s += dot(115, 165) + dot(320, 165);
      s += cellH(320, 274, "ε = " + fmt(res.E, 1) + " V, r = " + p.r + " Ω", 1);
      s += meterEl(115, 220, "A", fmtFixed(res.Icur, 2) + " A", "#163a86", "right");
      s += resH(218, 165, 72, "3 Ω", null, p.closed ? "#9ca3af" : "#0f766e");
      s += resH(425, 165, 72, "6 Ω", null, "#d97706");
      s += switchH(190, 82, 246, p.closed, "S", true);
      if (p.showFlow) {
        s += flowArrow(115, 256, 115, 238, "");
        if (p.closed) s += flowArrow(145, 82, 180, 82, "Bypass!");
      }
    }

    el.simSvg.innerHTML = s;
    var swHit = document.getElementById("svgSwitchHit");
    if (swHit) {
      swHit.addEventListener("click", function () {
        state.params.closed = !state.params.closed;
        renderAll();
      });
    }
  }

  function barRow(label, pct, valText, cls, basePct) {
    return '<div class="bar-row">' +
      '<div class="bar-lbl">' + label + '</div>' +
      '<div class="bar-track">' +
        '<div class="bar-fill ' + cls + '" style="width:' + Math.max(0, Math.min(100, pct)).toFixed(1) + '%;"></div>' +
        (basePct !== undefined ? '<div class="bar-base-mark" style="left:' + Math.max(0, Math.min(99, basePct)).toFixed(1) + '%;"></div>' : '') +
      '</div>' +
      '<div class="bar-val">' + valText + '</div>' +
    '</div>';
  }

  function renderReadouts(res) {
    var p = state.params;
    var bars = "";
    var eq = "";
    var status = "";
    var statusCls = "ok";

    if (window.CIRCUIT_LAB_READOUTS && window.CIRCUIT_LAB_READOUTS[qId]) {
      var ro = window.CIRCUIT_LAB_READOUTS[qId](res, p, H);
      status = ro.status;
      statusCls = ro.statusCls || "ok";
      bars = ro.bars;
      eq = ro.eq;
    } else if (qId === "q6") {
      status = 'I = ' + fmtFixed(res.I, 2) + ' A · V = ' + fmtFixed(res.V, 2) + ' V · R = V/I = ' + fmtFixed(res.R, 2) + ' Ω';
      statusCls = res.ohmic ? "ok" : "warn";
      bars = barRow("Chord R = V / I", (res.R / 5) * 100, fmtFixed(res.R, 2) + " Ω", "teal") +
             barRow("Slope ΔV / ΔI (Trap)", (res.dVdI / 5) * 100, fmtFixed(res.dVdI, 2) + " Ω", "amber");
      eq = '<div><i>R</i> = <i>V</i> / <i>I</i> = ' + fmtFixed(res.V, 2) + ' / ' + fmtFixed(res.I, 2) + ' = <b>' + fmtFixed(res.R, 2) + ' Ω</b> &nbsp;|&nbsp; Slope Δ<i>V</i>/Δ<i>I</i> = ' + fmtFixed(res.dVdI, 2) + ' Ω</div>' +
           '<div class="eq-sub">At I = 5 A (V = 13 V): R = 13/5 = 2.60 Ω (NOT 0.50 Ω!) → Option C is incorrect.</div>';
    } else if (qId === "q9") {
      status = 'l = ' + p.l + ' cm · d = ' + fmtFixed(p.d, 1) + ' mm → R = ' + fmtFixed(res.R, 2) + ' Ω';
      statusCls = p.l === 35 ? "warn" : "ok";
      bars = barRow("Resistance R", (res.R / 2.4) * 100, fmtFixed(res.R, 2) + " Ω", "amber") +
             barRow("Current I (at " + fmtFixed(p.E, 1) + " V)", (res.I / 8) * 100, fmtFixed(res.I, 2) + " A", "blue");
      eq = '<div><i>R</i> = ρ<i>l</i> / <i>A</i> = <b>' + fmtFixed(res.R, 2) + ' Ω</b> &nbsp;|&nbsp; Resistivity ρ = <b>6.73 × 10⁻⁷ Ω m</b> (constant!)</div>' +
           '<div class="eq-sub">Halving length (70 → 35 cm) halves R (0.60 → 0.30 Ω), while material property ρ stays unchanged.</div>';
    } else if (qId === "q16") {
      status = (res.parallel ? "Fig b Parallel: R_eq = " : "Fig a Series: R_eq = ") + fmt(res.Req, 2) + " Ω · I_total = " + fmtFixed(res.Itot, 2) + " A";
      statusCls = res.parallel ? "warn" : "ok";
      bars = barRow("I₁ (" + p.R1 + " Ω, " + fmtFixed(res.V1, 1) + " V)", (res.I1 / 6) * 100, fmtFixed(res.I1, 2) + " A", "teal") +
             barRow("I₂ (" + p.R2 + " Ω, " + fmtFixed(res.V2, 1) + " V)", (res.I2 / 6) * 100, fmtFixed(res.I2, 2) + " A", "amber") +
             barRow("I_total (Main)", (res.Itot / 6) * 100, fmtFixed(res.Itot, 2) + " A", "blue");
      eq = '<div><i>R</i><sub>eq</sub> = <b>' + fmt(res.Req, 2) + ' Ω</b> &nbsp;|&nbsp; <i>V</i><sub>' + p.R1 + 'Ω</sub> = ' + fmtFixed(res.V1, 1) + ' V &nbsp;|&nbsp; <i>V</i><sub>' + p.R2 + 'Ω</sub> = <b>' + fmtFixed(res.V2, 1) + ' V</b></div>' +
           '<div class="eq-sub">' + (res.parallel ? "Parallel: both branches see full " + p.E + " V, so total current rises to " + fmtFixed(res.Itot, 2) + " A." : "Series: same " + fmtFixed(res.Itot, 2) + " A passes through both; 6 Ω takes 2/3 of " + p.E + " V.") + '</div>';
    } else if (qId === "q19") {
      status = (res.closed ? "S Closed: R_AD = " : "S Open: R_AD = ") + fmt(res.Rad, 2) + " Ω · V_R1 = " + fmtFixed(res.VR1, 1) + " V · V_AC = " + fmtFixed(res.VAC, 1) + " V";
      statusCls = res.closed ? "warn" : "ok";
      bars = barRow("V_R1 (Series R₁)", (res.VR1 / p.E) * 100, fmtFixed(res.VR1, 1) + " V", "blue") +
             barRow("V_par (R₃∥R₄ branch)", (res.Vpar / p.E) * 100, fmtFixed(res.Vpar, 1) + " V", "teal") +
             barRow("V_AC (Across A–C)", 100, fmtFixed(res.VAC, 1) + " V", "amber");
      eq = '<div><i>R</i><sub>AD</sub> = ' + p.R + ' + ' + fmt(res.Rpar, 2) + ' = <b>' + fmt(res.Rad, 2) + ' Ω</b> &nbsp;|&nbsp; <i>I</i><sub>total</sub> = ' + fmtFixed(res.Itot, 2) + ' A &nbsp;|&nbsp; <i>V</i><sub>R1</sub> = <b>' + fmtFixed(res.VR1, 1) + ' V</b></div>' +
           '<div class="eq-sub">Branch currents: I₂ = ' + fmtFixed(res.I2, 2) + ' A, I₃ = ' + fmtFixed(res.I3, 2) + ' A, I₄ = ' + fmtFixed(res.I4, 2) + ' A. Wire C–D has 0 Ω → V_AC = ' + fmtFixed(res.VAC, 1) + ' V.</div>';
    } else if (qId === "q20") {
      status = 'I = 1 : 1 : 1 (' + fmtFixed(res.I, 2) + ' A) · V = ' + p.Rx + ' : ' + p.Ry + ' : ' + p.Rz;
      statusCls = "ok";
      bars = barRow("V_X (" + p.Rx + " Ω)", (res.Vx / p.E) * 100, fmtFixed(res.Vx, 2) + " V", "teal") +
             barRow("V_Y (" + p.Ry + " Ω)", (res.Vy / p.E) * 100, fmtFixed(res.Vy, 2) + " V", "blue") +
             barRow("V_Z (" + p.Rz + " Ω)", (res.Vz / p.E) * 100, fmtFixed(res.Vz, 2) + " V", "amber");
      eq = '<div><i>I</i><sub>X</sub> = <i>I</i><sub>Y</sub> = <i>I</i><sub>Z</sub> = <b>' + fmtFixed(res.I, 2) + ' A</b> (1:1:1) &nbsp;|&nbsp; <i>V</i><sub>X</sub> + <i>V</i><sub>Y</sub> + <i>V</i><sub>Z</sub> = ' + p.E + ' V</div>' +
           '<div class="eq-sub">V_X : V_Y : V_Z = R_X : R_Y : R_Z = ' + p.Rx + ' : ' + p.Ry + ' : ' + p.Rz + ' (Option A).</div>';
    } else if (qId === "q29") {
      if (res.shorted) {
        status = 'Bulb Short-Circuited (I_bulb = 0 A · OFF) <span class="zh">燈泡被短路熄滅</span>';
        statusCls = "bad";
      } else {
        status = 'Bulb Lit (' + fmtFixed(res.Ib, 2) + ' A) <span class="zh">燈泡發光</span>';
        statusCls = "ok";
      }
      var maxI = Math.max(res.Itot, 1);
      bars = barRow("I_bulb (Top)", (res.Ib / maxI) * 100, fmtFixed(res.Ib, 2) + " A", "amber") +
             barRow("I_var (Bottom)", (res.Iv / maxI) * 100, fmtFixed(res.Iv, 2) + " A", "blue");
      eq = '<div><i>R</i><sub>par</sub> = ' + (res.shorted ? "<b>0 Ω</b> (short)" : fmtFixed(res.Rpar, 2) + " Ω") +
           ' &nbsp;|&nbsp; <i>I</i><sub>total</sub> = ' + fmtFixed(res.Itot, 2) + ' A</div>' +
           '<div class="eq-sub">' + (res.shorted ? "All current bypasses the bulb → Bulb goes OUT (Option B)." : "Raising R_var sends more current through the bulb.") + '</div>';
    } else if (qId === "q30") {
      status = (res.closed ? "S Closed: V = " + fmtFixed(res.Vleft, 1) + " V" : "S Open: V = " + fmtFixed(res.Vleft, 1) + " V") +
               ' <span class="zh">' + (res.closed ? "閉合短路" : "斷開均分") + '</span>';
      statusCls = res.closed ? "warn" : "ok";
      bars = barRow("V_left (Voltmeter)", (res.Vleft / p.E) * 100, fmtFixed(res.Vleft, 1) + " V", "blue") +
             barRow("V_right", (res.Vright / p.E) * 100, fmtFixed(res.Vright, 1) + " V", "amber");
      eq = '<div><i>V</i><sub>left</sub> + <i>V</i><sub>right</sub> = ' + fmtFixed(res.Vleft, 1) + ' + ' + fmtFixed(res.Vright, 1) + ' = <b>' + p.E + ' V</b></div>' +
           '<div class="eq-sub">' + (res.closed ? "Switch S shorts right resistor (0 V), so voltmeter reads full " + p.E + " V." : "Two identical resistors share " + p.E + " V equally → " + fmtFixed(res.Vleft, 1) + " V.") + '</div>';
    } else if (qId === "q44") {
      status = 'x = ' + fmtFixed(res.x, 2) + ' → I = ' + fmtFixed(res.I, 2) + ' A' +
               (Math.abs(res.x - 0.5) < 0.06 ? ' (Minimum!) <span class="zh">中點電流最小</span>' : '');
      statusCls = Math.abs(res.x - 0.5) < 0.06 ? "warn" : "ok";
      // Mini I(x) curve
      var curvePts = [];
      var maxI44 = p.E / p.R;
      for (var xi = 0; xi <= 20; xi++) {
        var xx = xi / 20;
        var rp = (xx <= 0 || xx >= 1) ? 0 : (xx * (1 - xx) * p.Rpq);
        var ii = p.E / (p.R + rp);
        var px = 12 + xx * 260;
        var py = 54 - (ii / maxI44) * 42;
        curvePts.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      var curPx = 12 + res.x * 260;
      var curPy = 54 - (res.I / maxI44) * 42;
      bars = barRow("Parallel R_PQ", (res.Rpar / (p.Rpq / 4)) * 100, fmtFixed(res.Rpar, 2) + " Ω", "amber") +
             barRow("Ammeter I", (res.I / maxI44) * 100, fmtFixed(res.I, 2) + " A", "blue");
      eq = '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
             '<div style="flex:1;min-width:170px;">' +
               '<div><i>R</i><sub>top</sub> ∥ <i>R</i><sub>bot</sub> = ' + fmtFixed(res.Rtop, 1) + ' ∥ ' + fmtFixed(res.Rbot, 1) + ' = <b>' + fmtFixed(res.Rpar, 2) + ' Ω</b></div>' +
               '<div><i>I</i> = ' + p.E + ' / (' + p.R + ' + ' + fmtFixed(res.Rpar, 2) + ') = <b>' + fmtFixed(res.I, 2) + ' A</b></div>' +
             '</div>' +
             '<svg width="284" height="64" viewBox="0 0 284 64" style="background:#fff;border:1px solid #e4dccd;border-radius:6px;">' +
               '<polyline fill="none" stroke="#163a86" stroke-width="2" points="' + curvePts.join(" ") + '" />' +
               '<circle cx="' + curPx.toFixed(1) + '" cy="' + curPy.toFixed(1) + '" r="4.5" fill="#d97706" />' +
               '<text x="12" y="61" font-size="9.5" fill="#5c6570">P</text><text x="140" y="61" text-anchor="middle" font-size="9.5" fill="#5c6570">I(x) curve</text><text x="272" y="61" text-anchor="end" font-size="9.5" fill="#5c6570">Q</text>' +
             '</svg>' +
           '</div>';
    } else if (qId === "q45") {
      var tr = function (cur, base) { return Math.abs(cur - base) < 0.005 ? "—" : (cur > base ? "↑" : "↓"); };
      status = 'A₁ ' + tr(res.A1, res.baseA1) + ' · A₂ ' + tr(res.A2, res.baseA2) + ' · A₃ ' + tr(res.A3, res.baseA3);
      statusCls = p.R1 > p.baseR1 ? "ok" : "warn";
      var maxA = Math.max(res.A3, res.baseA3, 2.5);
      bars = barRow("A₁ (R₁=" + p.R1 + "Ω)", (res.A1 / maxA) * 100, fmtFixed(res.A1, 2) + " A " + tr(res.A1, res.baseA1), "amber", (res.baseA1 / maxA) * 100) +
             barRow("A₂ (R₂=" + p.R2 + "Ω)", (res.A2 / maxA) * 100, fmtFixed(res.A2, 2) + " A " + tr(res.A2, res.baseA2), "teal", (res.baseA2 / maxA) * 100) +
             barRow("A₃ (Main)", (res.A3 / maxA) * 100, fmtFixed(res.A3, 2) + " A " + tr(res.A3, res.baseA3), "blue", (res.baseA3 / maxA) * 100);
      eq = '<div><i>R</i><sub>12</sub> = ' + fmtFixed(res.R12, 2) + ' Ω &nbsp;|&nbsp; <i>V</i><sub>parallel</sub> = ' + fmtFixed(res.Vpar, 2) + ' V &nbsp;|&nbsp; <i>A</i><sub>3</sub> = <i>A</i><sub>1</sub> + <i>A</i><sub>2</sub></div>' +
           '<div class="eq-sub">Dashed markers show baseline readings at R₁ = 6 Ω.</div>';
    } else if (qId === "q47" || qId === "q48") {
      status = (p.closed ? "S Closed: V_P = +" + fmtFixed(res.VP, 1) + " V" : "S Open: V_P = +" + fmtFixed(res.VP, 1) + " V") +
               (qId === "q48" ? " · I_R2 = " + fmtFixed(res.IR2, 2) + " A" : "");
      statusCls = p.closed ? "warn" : "ok";
      bars = barRow("V_P (+ above 0V)", (res.VP / p.E) * 100, "+" + fmtFixed(res.VP, 2) + " V", "blue") +
             barRow("|V_Q| (− below 0V)", (Math.abs(res.VQ) / p.E) * 100, fmtFixed(res.VQ, 2) + " V", "red");
      eq = '<div>Before S: <i>V</i><sub>P</sub> = +' + fmtFixed(res.VP_open, 2) + ' V, <i>V</i><sub>Q</sub> = ' + fmtFixed(res.VQ_open, 2) + ' V, <i>I</i><sub>R2</sub> = ' + fmtFixed(res.IR2_open, 2) + ' A</div>' +
           '<div>After S: &nbsp;<i>V</i><sub>P</sub> = +' + fmtFixed(res.VP_closed, 2) + ' V, <i>V</i><sub>Q</sub> = ' + fmtFixed(res.VQ_closed, 2) + ' V, <i>I</i><sub>R2</sub> = ' + fmtFixed(res.IR2_closed, 2) + ' A</div>' +
           '<div class="eq-sub">V_P − V_Q always equals ' + p.E + ' V; closing S drops V_Q magnitude, so I_R2 decreases!</div>';
    } else if (qId === "q49" || qId === "q50") {
      var errSign = res.errPct >= 0 ? "+" : "";
      status = 'R_meas = ' + fmtFixed(res.Rmeas, 1) + ' Ω (Error: ' + errSign + fmtFixed(res.errPct, 1) + '%)';
      statusCls = Math.abs(res.errPct) < 5 ? "ok" : (Math.abs(res.errPct) > 15 ? "bad" : "warn");
      var maxC = Math.max(res.IA, 0.001);
      bars = barRow("I_R (True)", (res.IR / maxC) * 100, fmtFixed(res.IR * 1000, 1) + " mA", "teal") +
             barRow("I_V (Leak in V)", (res.IV / maxC) * 100, fmtFixed(res.IV * 1000, 1) + " mA", "amber");
      eq = '<div><i>I</i><sub>A</sub> = <i>I</i><sub>R</sub> + <i>I</i><sub>V</sub> = ' + fmtFixed(res.IA * 1000, 1) + ' mA &nbsp;|&nbsp; <i>R</i><sub>meas</sub> = <i>V</i>/<i>I</i><sub>A</sub> = <b>' + fmtFixed(res.Rmeas, 1) + ' Ω</b> (True: ' + p.R + ' Ω)</div>' +
           '<div class="eq-sub">' + (p.longConn ? "Comparison (V across R+A): A reads true I_R, but V includes V_A → R_meas > R." : "Small R ≪ R_V keeps I_V tiny; large R makes I_V large → big underestimate.") + '</div>';
    } else if (qId === "q52") {
      status = 'V_term = ' + fmtFixed(res.Vterm, 2) + ' V · I_6Ω = ' + fmtFixed(res.Ibot, 2) + ' A';
      statusCls = "ok";
      bars = barRow("Terminal V", (res.Vterm / p.E) * 100, fmtFixed(res.Vterm, 2) + " V", "blue") +
             barRow("Lost Volts (Ir)", (res.Vlost / p.E) * 100, fmtFixed(res.Vlost, 2) + " V", "amber");
      eq = '<div><i>R</i><sub>ext</sub> = ' + p.Rtop + ' ∥ ' + p.Rbot + ' = <b>' + fmtFixed(res.Rext, 2) + ' Ω</b> &nbsp;|&nbsp; <i>I</i><sub>total</sub> = ' + fmtFixed(res.Itot, 2) + ' A</div>' +
           '<div><i>I</i><sub>top</sub> = ' + fmtFixed(res.Itop, 2) + ' A &nbsp;|&nbsp; <i>I</i><sub>bottom</sub> = <b>' + fmtFixed(res.Ibot, 2) + ' A</b></div>';
    } else if (qId === "q55") {
      status = (p.closed ? "S Closed: I = " + fmtFixed(res.Icur, 2) + " A" : "S Open: I = " + fmtFixed(res.Icur, 2) + " A (Range: 2.0–3.0 A)");
      statusCls = p.closed ? "warn" : "ok";
      bars = barRow("I_closed (3Ω shorted)", (res.Iclosed / 3.5) * 100, fmtFixed(res.Iclosed, 2) + " A", "blue") +
             barRow("I_open (3Ω+6Ω)", (res.Iopen / 3.5) * 100, fmtFixed(res.Iopen, 2) + " A", "teal", (2.0 / 3.5) * 100);
      eq = '<div>ε = 3.0(6 + ' + p.r + ') = ' + fmt(res.E, 1) + ' V &nbsp;|&nbsp; <i>I</i><sub>open</sub> = 3(6 + <i>r</i>)/(9 + <i>r</i>) = <b>' + fmtFixed(res.Iopen, 2) + ' A</b></div>' +
           '<div class="eq-sub">Dashed mark = 2.0 A lower limit (r = 0). For any r &gt; 0, 2.0 A &lt; I_open &lt; 3.0 A!</div>';
    }

    el.statusPill.className = "status-pill " + statusCls;
    el.statusText.innerHTML = status;
    el.barRows.innerHTML = bars;
    el.eqBox.innerHTML = eq;
  }

  function renderPanel() {
    el.ansBox.textContent = state.hideAnswer ? "?" : pack.answerLetter;
    el.ansBox.classList.toggle("revealed", !state.hideAnswer);
    el.ansBox.classList.toggle("lq", !!pack.isLQ && !state.hideAnswer);
    el.btnHideAns.classList.toggle("on", state.hideAnswer);
    el.btnHideAns.innerHTML = state.hideAnswer ? '👁 Show Ans <span class="zh">揭曉</span>' : '👁 Hide Ans <span class="zh">出題</span>';

    (pack.sliders || []).forEach(function (sl) {
      var sld = document.getElementById("sld_" + sl.key);
      var val = document.getElementById("val_" + sl.key);
      if (sld && val) {
        sld.value = state.params[sl.key];
        val.textContent = (sl.unit === "" ? fmtFixed(state.params[sl.key], 2) : fmt(state.params[sl.key], 2) + " " + sl.unit);
      }
    });

    var chkSw = document.getElementById("chkSwitch");
    if (chkSw) chkSw.checked = !!state.params.closed;
    var chkLock = document.getElementById("chkLockI3");
    if (chkLock) chkLock.checked = !!state.params.lockI3;
    var chkConn = document.getElementById("chkConn");
    if (chkConn) chkConn.checked = !!state.params.longConn;

    var btnFlow = document.getElementById("btnFlow");
    if (btnFlow) {
      var flowOn = !!state.params.showFlow;
      btnFlow.classList.toggle("on", flowOn);
      btnFlow.setAttribute("aria-pressed", flowOn ? "true" : "false");
      btnFlow.innerHTML = flowOn
        ? '⚡ Current: ON <span class="zh">電流：開</span>'
        : '⚡ Current: OFF <span class="zh">電流：關</span>';
    }
    var btnPot = document.getElementById("btnPot");
    if (btnPot) btnPot.classList.toggle("on", !!state.params.showPotentials);
    var btnConn = document.getElementById("btnConn");
    if (btnConn) btnConn.classList.toggle("on", !!state.params.longConn);
    var chkPar = document.getElementById("chkParallel");
    if (chkPar) chkPar.checked = !!state.params.parallel;
    var btnMode = document.getElementById("btnMode");
    if (btnMode) {
      if (pack.hasParallelToggle) {
        var isPar = !!state.params.parallel;
        btnMode.classList.toggle("on", isPar);
        btnMode.setAttribute("aria-pressed", isPar ? "true" : "false");
        btnMode.innerHTML = isPar
          ? 'Mode: Parallel (Fig b) <span class="zh">並聯</span>'
          : 'Mode: Series (Fig a) <span class="zh">串聯</span>';
      } else if (pack.modeConfig) {
        var mc = pack.modeConfig;
        var isOn = !!state.params[mc.key];
        btnMode.classList.toggle("on", isOn);
        btnMode.setAttribute("aria-pressed", isOn ? "true" : "false");
        btnMode.innerHTML = isOn ? mc.btnOn : mc.btnOff;
      }
    }
    var chkMode = document.getElementById("chkMode");
    if (chkMode && pack.modeConfig) {
      chkMode.checked = !!state.params[pack.modeConfig.key];
    }
    Array.prototype.forEach.call(el.presetRow.querySelectorAll("[data-pidx]"), function (btn) {
      var pr = (pack.presets || [])[Number(btn.getAttribute("data-pidx"))];
      if (pr && pr.activeKey && pr.apply) {
        btn.classList.toggle("on", state.params[pr.activeKey] === pr.apply[pr.activeKey]);
      }
    });

    if (state.hideAnswer) {
      el.conceptBox.className = "feedback-box info";
      el.conceptBox.innerHTML = '<b>Challenge Active:</b> Use the simulation controls to find the answer before revealing!' +
        '<span class="zh-block"><b>出題模式：</b>請利用左側電路模擬與讀數推算答案，完成後按「揭曉」。</span>';
    } else {
      el.conceptBox.className = "feedback-box info";
      el.conceptBox.innerHTML = '<b>Key Concept (Ans: ' + pack.answerLetter + '):</b> ' + pack.conceptEn +
        '<span class="zh-block">' + pack.conceptZh + '</span>';
    }
  }

  function renderAll() {
    var res = solveCircuit(qId, state.params);
    renderSvg(res);
    renderReadouts(res);
    renderPanel();
  }

  function scheduleLive() {
    if (state.rafPending) return;
    state.rafPending = true;
    requestAnimationFrame(function () {
      state.rafPending = false;
      renderAll();
    });
  }

  buildControls();

  // Wire events
  el.btnLang.addEventListener("click", function () {
    state.bilingual = !state.bilingual;
    document.body.classList.toggle("bilingual", state.bilingual);
    el.btnLang.classList.toggle("on", state.bilingual);
    el.btnLang.textContent = state.bilingual ? "EN + 繁中" : "EN Only";
  });

  el.btnReset.addEventListener("click", function () {
    state.params = Object.assign({}, pack.defaults);
    state.hideAnswer = false;
    renderAll();
  });

  el.btnHideAns.addEventListener("click", function () {
    state.hideAnswer = !state.hideAnswer;
    renderAll();
  });

  el.presetRow.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-pidx]");
    if (!btn) return;
    var pr = pack.presets[Number(btn.getAttribute("data-pidx"))];
    if (pr && pr.apply) {
      Object.assign(state.params, pr.apply);
      renderAll();
    }
  });

  (pack.sliders || []).forEach(function (sl) {
    var sld = document.getElementById("sld_" + sl.key);
    if (!sld) return;
    sld.addEventListener("input", function () {
      state.params[sl.key] = Number(sld.value);
      scheduleLive();
    });
  });

  var chkSw = document.getElementById("chkSwitch");
  if (chkSw) chkSw.addEventListener("change", function () { state.params.closed = chkSw.checked; renderAll(); });

  var chkLock = document.getElementById("chkLockI3");
  if (chkLock) chkLock.addEventListener("change", function () { state.params.lockI3 = chkLock.checked; renderAll(); });

  var chkConn = document.getElementById("chkConn");
  if (chkConn) chkConn.addEventListener("change", function () { state.params.longConn = chkConn.checked; renderAll(); });

  var btnFlow = document.getElementById("btnFlow");
  if (btnFlow) btnFlow.addEventListener("click", function () { state.params.showFlow = !state.params.showFlow; renderAll(); });

  var btnPot = document.getElementById("btnPot");
  if (btnPot) btnPot.addEventListener("click", function () { state.params.showPotentials = !state.params.showPotentials; renderAll(); });

  var btnConn = document.getElementById("btnConn");
  if (btnConn) btnConn.addEventListener("click", function () { state.params.longConn = !state.params.longConn; renderAll(); });

  var chkPar = document.getElementById("chkParallel");
  if (chkPar) chkPar.addEventListener("change", function () { state.params.parallel = chkPar.checked; renderAll(); });

  var btnMode = document.getElementById("btnMode");
  if (btnMode) {
    btnMode.addEventListener("click", function () {
      if (pack.modeConfig) {
        state.params[pack.modeConfig.key] = !state.params[pack.modeConfig.key];
      } else {
        state.params.parallel = !state.params.parallel;
      }
      renderAll();
    });
  }

  var chkMode = document.getElementById("chkMode");
  if (chkMode && pack.modeConfig) {
    chkMode.addEventListener("change", function () {
      state.params[pack.modeConfig.key] = chkMode.checked;
      renderAll();
    });
  }

  renderAll();
})();
