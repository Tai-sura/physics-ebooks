(function () {
  "use strict";

  /* Pure physics solver — also exposed on window for automated Node QA. */
  function solveCircuit(qId, p) {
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

  function resV(cx, cy, h, label, strokeCol) {
    var hh = (h || 70) / 2;
    var col = strokeCol || "#1c1c1c";
    var s = '<rect x="' + (cx - 12) + '" y="' + (cy - hh) + '" width="24" height="' + (hh * 2) + '" rx="2" fill="#fffdf9" stroke="' + col + '" stroke-width="2.2" />';
    if (label) {
      s += '<text x="' + (cx + 18) + '" y="' + (cy + 5) + '" font-family="Times New Roman,serif" font-size="14.5" font-weight="bold" fill="#111">' + label + '</text>';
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

  // Render SVG per question (matching pixel-verified topologies 1:1)
  function renderSvg(res) {
    var p = state.params;
    var s = svgDefs();

    if (qId === "q29") {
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

    if (qId === "q29") {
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

  renderAll();
})();
