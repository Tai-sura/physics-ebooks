/* Solvers, pixel-matched SVGs & readouts for SPEM02 network questions Q13–Q35.
   Uses helper bundle H passed from lab.js. */
(function () {
  "use strict";

  var SOLVERS = (window.CIRCUIT_LAB_SOLVERS = window.CIRCUIT_LAB_SOLVERS || {});
  var SVGS = (window.CIRCUIT_LAB_SVGS = window.CIRCUIT_LAB_SVGS || {});
  var READOUTS = (window.CIRCUIT_LAB_READOUTS = window.CIRCUIT_LAB_READOUTS || {});

  // ------------------------------------------------------------------ q13
  SOLVERS.q13 = function (p) {
    var R = p.R || 1;
    var rA, rB, rC, rD, symStr = "", isSym = false;
    var sub = p.sub || "a";
    var Req = 4;
    if (sub === "a") { rA = 2; rB = 2; Req = 4; }
    else if (sub === "b") { rA = 2; rB = 4; Req = 6; }
    else if (sub === "c") { rA = 2 * R; rB = 2 * R; Req = 4 * R; symStr = "4R"; isSym = true; }
    else if (sub === "d") { rA = 20 * R; rB = 40 * R; Req = 60 * R; symStr = "60R"; isSym = true; }
    else if (sub === "e") { rA = 2; rB = 2; Req = 1; }
    else if (sub === "f") { rA = 2 * R; rB = 2 * R; Req = R; symStr = "R"; isSym = true; }
    else if (sub === "g") { rA = 2; rB = 2; rC = 5; Req = 6; }
    else { rA = 2; rB = 2; rC = 2; rD = 2; Req = 2; } // h
    var Itot = p.V / Req;
    return {
      sub: sub, R: R, rA: rA, rB: rB, rC: rC, rD: rD,
      Req: Req, symStr: symStr, isSym: isSym, Itot: Itot,
      Ib1: (sub === "e" || sub === "f" || sub === "g" || sub === "h") ? Itot / 2 : Itot
    };
  };

  SVGS.q13 = function (res, p, H) {
    var s = "";
    var symL = function (coef) { return res.isSym ? (coef + "R (" + (coef * res.R) + " Ω)") : (coef + " Ω"); };
    // Upper virtual test return loop (+ at left A, - at right B)
    s += H.wire(90, 74, 550, 74, "#94a3b8", 1.8);
    s += H.wire(90, 74, 90, 196, "#94a3b8", 1.8);
    s += H.wire(550, 74, 550, 196, "#94a3b8", 1.8);
    s += H.wire(90, 196, 118, 196);
    s += H.wire(522, 196, 550, 196);

    var ref13 = Math.max(res.Itot, 1.5);
    s += H.currPath("M 307 74 L 90 74 L 90 196 L 118 196", res.Itot, ref13, "#2563eb");
    s += H.currPath("M 522 196 L 550 196 L 550 74 L 333 74", res.Itot, ref13, "#2563eb");

    if (res.sub === "a" || res.sub === "b" || res.sub === "c" || res.sub === "d") {
      s += H.wire(118, 196, 522, 196);
      s += H.currPath("M 118 196 L 522 196", res.Itot, ref13, "#2563eb");
      var l1 = res.sub === "a" ? "2 Ω" : res.sub === "b" ? "2 Ω" : res.sub === "c" ? symL(2) : symL(20);
      var l2 = res.sub === "a" ? "2 Ω" : res.sub === "b" ? "4 Ω" : res.sub === "c" ? symL(2) : symL(40);
      s += H.resH(236, 196, 82, l1, null, "#0f766e");
      s += H.resH(404, 196, 82, l2, null, "#d97706");
    } else if (res.sub === "e" || res.sub === "f") {
      s += H.wire(118, 196, 210, 196) + H.wire(430, 196, 522, 196);
      s += H.wire(210, 146, 210, 246) + H.wire(430, 146, 430, 246);
      s += H.wire(210, 146, 430, 146) + H.wire(210, 246, 430, 246);
      s += H.currPath("M 118 196 L 210 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 430 196 L 522 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 210 196 L 210 146 L 430 146 L 430 196", res.Ib1, ref13, "#0f766e");
      s += H.currPath("M 210 196 L 210 246 L 430 246 L 430 196", res.Ib1, ref13, "#d97706");
      s += H.dot(210, 196) + H.dot(430, 196);
      var lbl = res.sub === "e" ? "2 Ω" : symL(2);
      s += H.resH(320, 146, 82, lbl, null, "#0f766e");
      s += H.resH(320, 246, 82, lbl, null, "#d97706");
    } else if (res.sub === "g") {
      s += H.wire(118, 196, 176, 196) + H.wire(354, 196, 522, 196);
      s += H.wire(176, 146, 176, 246) + H.wire(354, 146, 354, 246);
      s += H.wire(176, 146, 354, 146) + H.wire(176, 246, 354, 246);
      s += H.currPath("M 118 196 L 176 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 354 196 L 522 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 176 196 L 176 146 L 354 146 L 354 196", res.Ib1, ref13, "#0f766e");
      s += H.currPath("M 176 196 L 176 246 L 354 246 L 354 196", res.Ib1, ref13, "#d97706");
      s += H.dot(176, 196) + H.dot(354, 196);
      s += H.resH(265, 146, 72, "2 Ω", null, "#0f766e");
      s += H.resH(265, 246, 72, "2 Ω", null, "#d97706");
      s += H.resH(440, 196, 72, "5 Ω", null, "#163a86");
    } else {
      // (h) two parallel pairs in series
      s += H.wire(118, 196, 160, 196) + H.wire(296, 196, 344, 196) + H.wire(480, 196, 522, 196);
      s += H.wire(160, 148, 160, 244) + H.wire(296, 148, 296, 244);
      s += H.wire(160, 148, 296, 148) + H.wire(160, 244, 296, 244);
      s += H.wire(344, 148, 344, 244) + H.wire(480, 148, 480, 244);
      s += H.wire(344, 148, 480, 148) + H.wire(344, 244, 480, 244);
      s += H.currPath("M 118 196 L 160 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 296 196 L 344 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 480 196 L 522 196", res.Itot, ref13, "#2563eb");
      s += H.currPath("M 160 196 L 160 148 L 296 148 L 296 196", res.Ib1, ref13, "#0f766e");
      s += H.currPath("M 160 196 L 160 244 L 296 244 L 296 196", res.Ib1, ref13, "#d97706");
      s += H.currPath("M 344 196 L 344 148 L 480 148 L 480 196", res.Ib1, ref13, "#0f766e");
      s += H.currPath("M 344 196 L 344 244 L 480 244 L 480 196", res.Ib1, ref13, "#d97706");
      s += H.dot(160, 196) + H.dot(296, 196) + H.dot(344, 196) + H.dot(480, 196);
      s += H.resH(228, 148, 64, "2 Ω", null, "#0f766e");
      s += H.resH(228, 244, 64, "2 Ω", null, "#d97706");
      s += H.resH(412, 148, 64, "2 Ω", null, "#0f766e");
      s += H.resH(412, 244, 64, "2 Ω", null, "#d97706");
    }

    s += H.cellH(320, 74, "Test V = " + p.V + " V", 1);
    // Hollow terminal circles A and B
    s += '<circle cx="118" cy="196" r="4.8" fill="#fff" stroke="#163a86" stroke-width="2.2" />';
    s += '<circle cx="522" cy="196" r="4.8" fill="#fff" stroke="#163a86" stroke-width="2.2" />';
    s += '<text x="106" y="218" text-anchor="end" font-family="Times New Roman,serif" font-size="15.5" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
    s += '<text x="534" y="218" text-anchor="start" font-family="Times New Roman,serif" font-size="15.5" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
    if (p.showFlow) {
      s += H.flowArrow(90, 118, 90, 160, H.fmtFixed(res.Itot, 2) + " A");
    }
    s += '<text x="320" y="314" text-anchor="middle" font-size="12.5" font-weight="800" fill="#12326e">Case (' + res.sub + ') · R_AB = ' +
         (res.isSym ? res.symStr + " (= " + H.fmt(res.Req, 2) + " Ω)" : H.fmt(res.Req, 2) + " Ω") + '</text>';
    return s;
  };

  READOUTS.q13 = function (res, p, H) {
    var reqTxt = res.isSym ? (res.symStr + " (" + H.fmt(res.Req, 2) + " Ω)") : (H.fmt(res.Req, 2) + " Ω");
    var maxI = Math.max(res.Itot, 6);
    var status = 'Case (' + res.sub + '): R_AB = ' + reqTxt + ' · I = ' + H.fmtFixed(res.Itot, 2) + ' A';
    var bars = H.barRow("Total current I", (res.Itot / maxI) * 100, H.fmtFixed(res.Itot, 2) + " A", "blue") +
               H.barRow("Branch current", (res.Ib1 / maxI) * 100, H.fmtFixed(res.Ib1, 2) + " A", "teal");
    var formula = {
      a: "2 + 2 = 4 Ω",
      b: "2 + 4 = 6 Ω",
      c: "2R + 2R = 4R",
      d: "20R + 40R = 60R",
      e: "(2 × 2)/(2 + 2) = 1 Ω",
      f: "(2R × 2R)/(2R + 2R) = R",
      g: "(2 ∥ 2) + 5 = 1 + 5 = 6 Ω",
      h: "(2 ∥ 2) + (2 ∥ 2) = 1 + 1 = 2 Ω"
    }[res.sub];
    var eq = '<div><b>Case (' + res.sub + '):</b> <i>R</i><sub>AB</sub> = ' + formula + ' &nbsp;|&nbsp; <i>I</i><sub>total</sub> = ' + H.fmtFixed(res.Itot, 2) + ' A</div>' +
             '<div class="eq-sub">Switch presets (a)–(h) to verify all eight networks on page 6.</div>';
    return { status: status, statusCls: (res.sub === "g" || res.sub === "h") ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q15
  SOLVERS.q15 = function (p) {
    if (!p.modeB) {
      var Rtop = 2 * p.R, Rbot = 2 * p.R;
      var Req = Rtop / 2;
      var Itot = p.V / Req;
      return { modeB: false, Req: Req, Itot: Itot, Itop: Itot / 2, Ibot: Itot / 2 };
    }
    var RbotB = 3 * p.R;
    var ReqB = (p.R * RbotB) / (p.R + RbotB);
    var ItopB = p.V / p.R;
    var IbotB = p.V / RbotB;
    return { modeB: true, Req: ReqB, Itot: ItopB + IbotB, Itop: ItopB, Ibot: IbotB };
  };

  SVGS.q15 = function (res, p, H) {
    var s = "";
    // Top power supply frame matching p07.jpg
    s += H.wire(110, 62, 260, 62) + H.wire(380, 62, 530, 62);
    s += '<circle cx="260" cy="62" r="4.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    s += '<circle cx="380" cy="62" r="4.8" fill="#fff" stroke="#1c1c1c" stroke-width="2" />';
    s += '<text x="320" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#163a86">power supply (' + p.V + ' V)</text>';
    s += '<text x="252" y="50" text-anchor="end" font-size="12" font-weight="800" fill="#163a86">+</text>';
    s += '<text x="388" y="50" text-anchor="start" font-size="13" font-weight="800" fill="#5c6570">−</text>';

    var ref15 = Math.max(res.Itot, 4);
    if (!p.modeB) {
      // Fig (a): Diamond (45-deg rotated square) between A(190,192) and B(450,192), top(320,96), bot(320,288)
      s += H.wire(110, 62, 110, 192) + H.wire(530, 62, 530, 192);
      s += H.wire(110, 192, 190, 192) + H.wire(450, 192, 530, 192);
      s += H.wire(190, 192, 320, 96) + H.wire(320, 96, 450, 192);
      s += H.wire(190, 192, 320, 288) + H.wire(320, 288, 450, 192);
      s += H.currPath("M 260 62 L 110 62 L 110 192 L 190 192", res.Itot, ref15, "#2563eb");
      s += H.currPath("M 450 192 L 530 192 L 530 62 L 380 62", res.Itot, ref15, "#2563eb");
      s += H.currPath("M 190 192 L 320 96 L 450 192", res.Itop, ref15, "#0f766e");
      s += H.currPath("M 190 192 L 320 288 L 450 192", res.Ibot, ref15, "#d97706");
      s += H.dot(190, 192) + H.dot(450, 192);
      s += '<text x="176" y="214" text-anchor="end" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
      s += '<text x="464" y="214" text-anchor="start" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
      s += '<text x="242" y="132" text-anchor="end" font-size="13" font-weight="800" fill="#0f766e">' + p.R + ' Ω</text>';
      s += '<text x="398" y="132" text-anchor="start" font-size="13" font-weight="800" fill="#0f766e">' + p.R + ' Ω</text>';
      s += '<text x="242" y="258" text-anchor="end" font-size="13" font-weight="800" fill="#d97706">' + p.R + ' Ω</text>';
      s += '<text x="398" y="258" text-anchor="start" font-size="13" font-weight="800" fill="#d97706">' + p.R + ' Ω</text>';
      if (p.showFlow) {
        s += H.flowArrow(110, 100, 110, 155, H.fmtFixed(res.Itot, 2) + " A");
        s += H.flowArrow(348, 117, 392, 150, "");
        s += H.flowArrow(348, 267, 392, 234, "");
      }
      s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="700" fill="#12326e">(a) Two equal 4 Ω paths in parallel ⇒ R_AB = ' + H.fmt(res.Req, 2) + ' Ω</text>';
    } else {
      // Fig (b): Hanging square below horizontal edge A(220,148)--B(420,148), bot(220,266)--(420,266)
      s += H.wire(110, 62, 110, 148) + H.wire(530, 62, 530, 148);
      s += H.wire(110, 148, 530, 148);
      s += H.wire(220, 148, 220, 266) + H.wire(420, 148, 420, 266) + H.wire(220, 266, 420, 266);
      s += H.currPath("M 260 62 L 110 62 L 110 148 L 220 148", res.Itot, ref15, "#2563eb");
      s += H.currPath("M 420 148 L 530 148 L 530 62 L 380 62", res.Itot, ref15, "#2563eb");
      s += H.currPath("M 220 148 L 420 148", res.Itop, ref15, "#0f766e");
      s += H.currPath("M 220 148 L 220 266 L 420 266 L 420 148", res.Ibot, ref15, "#d97706");
      s += H.dot(220, 148) + H.dot(420, 148);
      s += '<text x="206" y="136" text-anchor="end" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
      s += '<text x="434" y="136" text-anchor="start" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
      s += '<text x="272" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="#0f766e">' + p.R + ' Ω</text>';
      s += '<text x="204" y="212" text-anchor="end" font-size="13" font-weight="800" fill="#d97706">' + p.R + ' Ω</text>';
      s += '<text x="320" y="286" text-anchor="middle" font-size="13" font-weight="800" fill="#d97706">' + p.R + ' Ω</text>';
      s += '<text x="436" y="212" text-anchor="start" font-size="13" font-weight="800" fill="#d97706">' + p.R + ' Ω</text>';
      if (p.showFlow) {
        s += H.flowArrow(110, 86, 110, 128, H.fmtFixed(res.Itot, 2) + " A");
        s += H.flowArrow(335, 148, 395, 148, H.fmtFixed(res.Itop, 2) + " A");
        s += H.flowArrow(285, 266, 355, 266, H.fmtFixed(res.Ibot, 2) + " A");
      }
      s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="700" fill="#12326e">(b) Top ' + p.R + ' Ω ∥ Bottom (' + (3 * p.R) + ' Ω) ⇒ R_AB = ' + H.fmt(res.Req, 2) + ' Ω</text>';
    }
    return s;
  };

  READOUTS.q15 = function (res, p, H) {
    var maxI = Math.max(res.Itot, 6);
    var status = (res.modeB ? "Fig (b) Square: " : "Fig (a) Diamond: ") + "R_AB = " + H.fmt(res.Req, 2) + " Ω · I_total = " + H.fmtFixed(res.Itot, 2) + " A";
    var bars = H.barRow("Top path I", (res.Itop / maxI) * 100, H.fmtFixed(res.Itop, 2) + " A", "teal") +
               H.barRow("Bottom path I", (res.Ibot / maxI) * 100, H.fmtFixed(res.Ibot, 2) + " A", "amber") +
               H.barRow("Total supply I", (res.Itot / maxI) * 100, H.fmtFixed(res.Itot, 2) + " A", "blue");
    var eq = '<div><i>R</i><sub>AB</sub> = <b>' + H.fmt(res.Req, 2) + ' Ω</b> &nbsp;|&nbsp; <i>I</i><sub>top</sub> = ' + H.fmtFixed(res.Itop, 2) + ' A &nbsp;|&nbsp; <i>I</i><sub>bottom</sub> = ' + H.fmtFixed(res.Ibot, 2) + ' A</div>' +
             '<div class="eq-sub">' + (res.modeB ? "Three bottom edges act in series (" + (3 * p.R) + " Ω) in parallel with top edge (" + p.R + " Ω)." : "Two symmetric halves of " + (2 * p.R) + " Ω in parallel share current equally.") + '</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q18
  SOLVERS.q18 = function (p) {
    var R_AB = p.Ra + p.Rb;
    var R_CE = p.modeB ? (p.Rc * p.Re) / (p.Rc + p.Re) : p.Rc;
    var R_ABC = (R_AB * R_CE) / (R_AB + R_CE);
    var Rtot = R_ABC + p.Rd;
    var Id = p.E / Rtot;
    var Vc = Id * R_ABC;
    var Ia = Vc / R_AB;
    var Ic = Vc / p.Rc;
    var Ie = p.modeB ? Vc / p.Re : 0;
    // Baseline without E for comparison
    var RabcBase = (R_AB * p.Rc) / (R_AB + p.Rc);
    var IdBase = p.E / (RabcBase + p.Rd);
    return {
      R_ABC: R_ABC, Rtot: Rtot, Id: Id, Vc: Vc, Ia: Ia, Ic: Ic, Ie: Ie,
      IdBase: IdBase, modeB: !!p.modeB
    };
  };

  SVGS.q18 = function (res, p, H) {
    var s = "";
    // Top 9V (+ left, - right), left drop to J1(150,180), parallel loop to J2(390,180), D(460,180) -> right up
    s += H.wire(86, 56, 554, 56);
    s += H.wire(86, 56, 86, 180) + H.wire(86, 180, 150, 180);
    s += H.wire(150, 128, 150, 224) + H.wire(390, 128, 390, 224);
    s += H.wire(150, 128, 390, 128) + H.wire(150, 224, 390, 224);
    s += H.wire(390, 180, 554, 180) + H.wire(554, 56, 554, 180);
    if (p.modeB) {
      s += H.wire(150, 224, 150, 294, "#9a5b00", 2.2) + H.wire(390, 224, 390, 294, "#9a5b00", 2.2);
      s += H.wire(150, 294, 390, 294, "#9a5b00", 2.2);
    }

    var ref18 = Math.max(res.Id, 1.5);
    s += H.currPath("M 296 56 L 86 56 L 86 180 L 150 180", res.Id, ref18, "#2563eb");
    s += H.currPath("M 150 180 L 150 128 L 390 128 L 390 180", res.Ia, ref18, "#0f766e");
    s += H.currPath("M 150 180 L 150 224 L 390 224 L 390 180", res.Ic, ref18, "#163a86");
    if (p.modeB) {
      s += H.currPath("M 150 224 L 150 294 L 390 294 L 390 224", res.Ie, ref18, "#d97706");
    }
    s += H.currPath("M 390 180 L 554 180 L 554 56 L 344 56", res.Id, ref18, "#2563eb");

    s += H.dot(150, 180) + H.dot(390, 180);
    if (p.modeB) s += H.dot(150, 224) + H.dot(390, 224);

    s += H.cellH(320, 56, p.E + " V", 2);
    s += H.resH(212, 128, 62, "A", p.Ra + " Ω", "#0f766e");
    s += H.resH(328, 128, 62, "B", p.Rb + " Ω", "#0f766e");
    s += H.resH(270, 224, 72, "C", p.Rc + " Ω", "#163a86");
    if (p.modeB) {
      s += H.resH(270, 294, 72, "E (Added ∥ C)", p.Re + " Ω", "#d97706");
    }
    s += H.resH(472, 180, 68, "D", p.Rd + " Ω (" + H.fmtFixed(res.Id, 2) + " A)", "#2563eb");
    if (p.showFlow) {
      s += H.flowArrow(86, 95, 86, 150, H.fmtFixed(res.Id, 2) + " A");
      s += H.flowArrow(258, 128, 286, 128, H.fmtFixed(res.Ia, 2) + " A");
    }
    return s;
  };

  READOUTS.q18 = function (res, p, H) {
    var status = (res.modeB ? "E Connected ∥ C: I_D = " + H.fmtFixed(res.Id, 2) + " A (↑!)" : "Original: R_tot = " + H.fmt(res.Rtot, 2) + " Ω · I_D = " + H.fmtFixed(res.Id, 2) + " A");
    var maxI = Math.max(res.Id, res.IdBase, 2.5);
    var bars = H.barRow("I_D (Main current)", (res.Id / maxI) * 100, H.fmtFixed(res.Id, 2) + " A", "blue", (res.IdBase / maxI) * 100) +
               H.barRow("I_A (Through A & B)", (res.Ia / maxI) * 100, H.fmtFixed(res.Ia, 2) + " A", "teal") +
               H.barRow("V_C (Across C)", (res.Vc / p.E) * 100, H.fmtFixed(res.Vc, 2) + " V", "amber");
    var eq = '<div><i>R</i><sub>total</sub> = ' + H.fmt(res.R_ABC, 2) + ' + ' + p.Rd + ' = <b>' + H.fmt(res.Rtot, 2) + ' Ω</b> &nbsp;|&nbsp; <i>V</i><sub>C</sub> = <b>' + H.fmtFixed(res.Vc, 2) + ' V</b> &nbsp;|&nbsp; <i>I</i><sub>A</sub> = <b>' + H.fmtFixed(res.Ia, 2) + ' A</b></div>' +
             '<div class="eq-sub">' + (res.modeB ? "Adding E ∥ C dropped R_total → I_D rose from " + H.fmtFixed(res.IdBase, 2) + " A to " + H.fmtFixed(res.Id, 2) + " A (Part d)." : "Toggle Part (d) to attach E in parallel with C and watch I_D rise.") + '</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q22
  SOLVERS.q22 = function (p) {
    var Rbot = 2 * p.Rb;
    var A2 = p.E / p.Rb;
    var A1 = p.E / Rbot;
    var A3 = A1 + A2;
    return { A1: A1, A2: A2, A3: A3, Pmid: A2 * A2 * p.Rb, PbotEach: A1 * A1 * p.Rb };
  };

  SVGS.q22 = function (res, p, H) {
    var s = "";
    // 3-row ladder matching p09.jpg
    s += H.wire(105, 64, 535, 64) + H.wire(105, 64, 105, 272) + H.wire(535, 64, 535, 272);
    s += H.wire(105, 168, 535, 168) + H.wire(105, 272, 535, 272);
    var ref22 = Math.max(res.A3, 2);
    s += H.currPath("M 218 64 L 105 64 L 105 168", res.A3, ref22, "#2563eb");
    s += H.currPath("M 105 168 L 535 168", res.A2, ref22, "#d97706");
    s += H.currPath("M 105 168 L 105 272 L 535 272 L 535 168", res.A1, ref22, "#0f766e");
    s += H.currPath("M 535 168 L 535 64 L 266 64", res.A3, ref22, "#2563eb");
    s += H.dot(105, 168) + H.dot(535, 168);

    s += H.cellH(242, 64, p.E + " V", 2);
    s += H.meterEl(428, 64, "A₃", H.fmtFixed(res.A3, 2) + " A", "#163a86", "bottom");
    s += H.bulbEl(242, 168, res.Pmid / 12, "1 Bulb (" + p.Rb + " Ω)");
    s += H.meterEl(428, 168, "A₂", H.fmtFixed(res.A2, 2) + " A", "#d97706", "bottom");
    s += H.bulbEl(205, 272, res.PbotEach / 12, null);
    s += H.bulbEl(290, 272, res.PbotEach / 12, null);
    s += '<text x="248" y="246" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f766e">2 Bulbs (' + (2 * p.Rb) + ' Ω)</text>';
    s += H.meterEl(428, 272, "A₁", H.fmtFixed(res.A1, 2) + " A", "#0f766e", "bottom");
    if (p.showFlow) {
      s += H.flowArrow(105, 92, 105, 134, "");
      s += H.flowArrow(485, 168, 520, 168, "");
      s += H.flowArrow(485, 272, 520, 272, "");
    }
    return s;
  };

  READOUTS.q22 = function (res, p, H) {
    var status = 'A₁ = ' + H.fmtFixed(res.A1, 2) + ' A · A₂ = ' + H.fmtFixed(res.A2, 2) + ' A · A₃ = ' + H.fmtFixed(res.A3, 2) + ' A';
    var maxA = Math.max(res.A3, 3);
    var bars = H.barRow("A₁ (Bottom: 2 bulbs)", (res.A1 / maxA) * 100, H.fmtFixed(res.A1, 2) + " A", "teal") +
               H.barRow("A₂ (Middle: 1 bulb)", (res.A2 / maxA) * 100, H.fmtFixed(res.A2, 2) + " A", "amber") +
               H.barRow("A₃ (Main total)", (res.A3 / maxA) * 100, H.fmtFixed(res.A3, 2) + " A", "blue");
    var eq = '<div><i>A</i><sub>2</sub> = 2 <i>A</i><sub>1</sub> = <b>' + H.fmtFixed(res.A2, 2) + ' A</b> &nbsp;|&nbsp; <i>A</i><sub>3</sub> = <i>A</i><sub>1</sub> + <i>A</i><sub>2</sub> = <b>' + H.fmtFixed(res.A3, 2) + ' A</b></div>' +
             '<div class="eq-sub">1 bulb takes twice the current of 2 bulbs in series (Option D).</div>';
    return { status: status, statusCls: "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q24
  SOLVERS.q24 = function (p) {
    var Rpar = p.R6 / 2;
    var Rtot = p.R12 + Rpar;
    var Itot = p.E / Rtot;
    var Ibr = Itot / 2;
    return { Rpar: Rpar, Rtot: Rtot, Itot: Itot, Ibr: Ibr, Vpar: Itot * Rpar };
  };

  SVGS.q24 = function (res, p, H) {
    var s = "";
    // Exact p09.jpg: top V battery, bottom-left 12Ω -> J1 -> (top A+6Ω || bot 6Ω) -> J2 -> corner
    s += H.wire(92, 62, 548, 62) + H.wire(92, 62, 92, 206) + H.wire(548, 62, 548, 206);
    s += H.wire(92, 206, 260, 206) + H.wire(510, 206, 548, 206);
    s += H.wire(260, 152, 260, 260) + H.wire(510, 152, 510, 260);
    s += H.wire(260, 152, 510, 152) + H.wire(260, 260, 510, 260);

    var ref24 = Math.max(res.Itot, 0.5);
    s += H.currPath("M 296 62 L 92 62 L 92 206 L 260 206", res.Itot, ref24, "#2563eb");
    s += H.currPath("M 260 206 L 260 152 L 510 152 L 510 206", res.Ibr, ref24, "#d97706");
    s += H.currPath("M 260 206 L 260 260 L 510 260 L 510 206", res.Ibr, ref24, "#0f766e");
    s += H.currPath("M 510 206 L 548 206 L 548 62 L 344 62", res.Itot, ref24, "#2563eb");
    s += H.dot(260, 206) + H.dot(510, 206);

    s += H.cellH(320, 62, "V = " + H.fmtFixed(p.E, 1) + " V", 2);
    s += H.resH(176, 206, 74, p.R12 + " Ω", null, "#163a86");
    s += H.meterEl(336, 152, "A", H.fmtFixed(res.Ibr, 2) + " A", "#d97706", "top");
    s += H.resH(444, 152, 66, p.R6 + " Ω", null, "#d97706");
    s += H.resH(385, 260, 68, null, p.R6 + " Ω", "#0f766e");
    if (p.showFlow) {
      s += H.flowArrow(92, 100, 92, 165, H.fmtFixed(res.Itot, 2) + " A");
      s += H.flowArrow(430, 260, 480, 260, H.fmtFixed(res.Ibr, 2) + " A");
    }
    return s;
  };

  READOUTS.q24 = function (res, p, H) {
    var hitTarget = Math.abs(res.Ibr - 0.3) < 0.005;
    var status = 'V = ' + H.fmtFixed(p.E, 1) + ' V → I_A = ' + H.fmtFixed(res.Ibr, 2) + ' A' + (hitTarget ? ' (Target 0.30 A ✓)' : '');
    var bars = H.barRow("Ammeter I_A (Target 0.30 A)", (res.Ibr / 0.6) * 100, H.fmtFixed(res.Ibr, 2) + " A", "amber", 50) +
               H.barRow("Total main I", (res.Itot / 1.2) * 100, H.fmtFixed(res.Itot, 2) + " A", "blue");
    var eq = '<div><i>R</i><sub>total</sub> = ' + p.R12 + ' + (' + p.R6 + ' ∥ ' + p.R6 + ') = <b>' + H.fmt(res.Rtot, 1) + ' Ω</b> &nbsp;|&nbsp; <i>V</i> = <i>I</i><sub>total</sub><i>R</i><sub>total</sub> = <b>' + H.fmtFixed(p.E, 1) + ' V</b></div>' +
             '<div class="eq-sub">When I_A = 0.30 A in each 6 Ω branch, total current = 0.60 A ⇒ V = 0.60 × 15 = 9.0 V (Option C).</div>';
    return { status: status, statusCls: hitTarget ? "ok" : "warn", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q25
  SOLVERS.q25 = function (p) {
    var Rpar = (p.R * p.R3) / (p.R + p.R3);
    var Rtot = p.R6 + Rpar;
    var Itot = p.E / Rtot;
    var Vpar = Itot * Rpar;
    return { Rpar: Rpar, Rtot: Rtot, Itot: Itot, Vpar: Vpar, A1: Vpar / p.R, A2: Vpar / p.R3 };
  };

  SVGS.q25 = function (res, p, H) {
    var s = "";
    // Exact p10.jpg: outer left A1 -> top R -> top-right -> dot A; mid left dot -> A2 -> 3Ω -> dot A -> right 6Ω -> B -> bottom 12V
    s += H.wire(110, 62, 495, 62) + H.wire(495, 62, 495, 274) + H.wire(110, 62, 110, 274) + H.wire(110, 274, 495, 274);
    s += H.wire(196, 162, 196, 274) + H.wire(196, 162, 495, 162);

    var ref25 = Math.max(res.Itot, 1.5);
    s += H.currPath("M 290 274 L 196 274", res.Itot, ref25, "#2563eb");
    s += H.currPath("M 196 274 L 110 274 L 110 62 L 495 62 L 495 162", res.A1, ref25, "#d97706");
    s += H.currPath("M 196 274 L 196 162 L 495 162", res.A2, ref25, "#0f766e");
    s += H.currPath("M 495 162 L 495 274 L 338 274", res.Itot, ref25, "#2563eb");
    s += H.dot(196, 274) + H.dot(495, 162);

    s += '<text x="510" y="156" font-family="Times New Roman,serif" font-size="14.5" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
    s += '<text x="510" y="286" font-family="Times New Roman,serif" font-size="14.5" font-style="italic" font-weight="bold" fill="#111">B</text>';
    s += H.cellH(314, 274, p.E + " V", 2);
    s += H.meterEl(110, 146, "A₁", H.fmtFixed(res.A1, 2) + " A", "#d97706", "left");
    s += H.resH(320, 62, 74, "R (" + H.fmt(p.R, 1) + " Ω)", null, "#d97706");
    s += H.meterEl(196, 212, "A₂", H.fmtFixed(res.A2, 2) + " A", "#0f766e", "right");
    s += H.resH(348, 162, 70, p.R3 + " Ω", null, "#0f766e");
    s += H.resV(495, 218, 60, p.R6 + " Ω", "#163a86", false);
    if (p.showFlow) {
      s += H.flowArrow(495, 92, 495, 134, "");
      s += H.flowArrow(245, 62, 280, 62, "");
    }
    return s;
  };

  READOUTS.q25 = function (res, p, H) {
    var isTarget = Math.abs(res.A1 - 1.0) < 0.015;
    var status = 'A₁ = ' + H.fmtFixed(res.A1, 2) + ' A · A₂ = ' + H.fmtFixed(res.A2, 2) + ' A · I_6Ω = ' + H.fmtFixed(res.Itot, 2) + ' A';
    var maxA = Math.max(res.Itot, 2.5);
    var bars = H.barRow("A₁ (Top branch R)", (res.A1 / maxA) * 100, H.fmtFixed(res.A1, 2) + " A", "amber") +
               H.barRow("A₂ (Middle 3 Ω)", (res.A2 / maxA) * 100, H.fmtFixed(res.A2, 2) + " A", "teal") +
               H.barRow("Main I (Right 6 Ω)", (res.Itot / maxA) * 100, H.fmtFixed(res.Itot, 2) + " A", "blue");
    var eq = '<div><i>I</i> = <i>A</i><sub>1</sub> + <i>A</i><sub>2</sub> = ' + H.fmtFixed(res.Itot, 2) + ' A &nbsp;|&nbsp; <i>V</i><sub>par</sub> = ' + H.fmtFixed(res.Vpar, 2) + ' V &nbsp;|&nbsp; <i>A</i><sub>2</sub> = <b>' + H.fmtFixed(res.A2, 2) + ' A</b></div>' +
             '<div class="eq-sub">At A₁ = 1.00 A (12 V): A₂ = 2/3 = 0.67 A (Option B, R = 2 Ω).</div>';
    return { status: status, statusCls: isTarget ? "ok" : "warn", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q26
  SOLVERS.q26 = function (p) {
    var Rup = p.R3 + p.R1;
    var Rpar = (Rup * p.R4) / (Rup + p.R4);
    var Rtot = p.Rleft + Rpar;
    var Itot = p.E / Rtot;
    var Vpar = Itot * Rpar;
    var Iup = Vpar / Rup;
    var Ibot = Vpar / p.R4;
    return { Rup: Rup, Rpar: Rpar, Rtot: Rtot, Itot: Itot, Vpar: Vpar, Iup: Iup, Ibot: Ibot, Vxy: Iup * p.R3 };
  };

  SVGS.q26 = function (res, p, H) {
    var s = "";
    // Exact p10.jpg: bottom 6V, left 4Ω -> dot Y -> upper(3Ω -> dot X -> 1Ω) || lower 4Ω
    s += H.wire(92, 148, 224, 148) + H.wire(92, 148, 92, 266) + H.wire(92, 266, 548, 266) + H.wire(548, 148, 548, 266);
    s += H.wire(224, 80, 224, 148) + H.wire(224, 80, 488, 80) + H.wire(488, 80, 488, 148);
    s += H.wire(224, 148, 548, 148);

    var ref26 = Math.max(res.Itot, 1.2);
    s += H.currPath("M 296 266 L 92 266 L 92 148 L 224 148", res.Itot, ref26, "#2563eb");
    s += H.currPath("M 224 148 L 224 80 L 488 80 L 488 148", res.Iup, ref26, "#d97706");
    s += H.currPath("M 224 148 L 488 148", res.Ibot, ref26, "#0f766e");
    s += H.currPath("M 488 148 L 548 148 L 548 266 L 344 266", res.Itot, ref26, "#2563eb");
    s += H.dot(224, 148) + H.dot(356, 80);

    s += '<text x="224" y="172" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">Y</text>';
    s += '<text x="356" y="64" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#b42318">X</text>';
    s += H.cellH(320, 266, p.E + " V", 2);
    s += H.resH(158, 148, 64, p.Rleft + " Ω", null, "#163a86");
    s += H.resH(290, 80, 62, p.R3 + " Ω", null, "#d97706");
    s += H.resH(422, 80, 62, p.R1 + " Ω", null, "#0f766e");
    s += H.resH(356, 148, 68, p.R4 + " Ω", null, "#0f766e");
    // V_XY badge cleanly in lower right empty space
    s += '<rect x="195" y="188" width="250" height="28" rx="7" fill="#fff4e0" stroke="#f0a030" />';
    s += '<text x="320" y="206" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9a5b00">V_XY = I_up × R(Y–X) = ' + H.fmtFixed(res.Vxy, 2) + ' V</text>';
    if (p.showFlow) {
      s += H.flowArrow(92, 224, 92, 178, H.fmtFixed(res.Itot, 2) + " A");
      s += H.flowArrow(450, 148, 480, 148, "");
    }
    return s;
  };

  READOUTS.q26 = function (res, p, H) {
    var status = 'I_total = ' + H.fmtFixed(res.Itot, 2) + ' A · I_up = ' + H.fmtFixed(res.Iup, 2) + ' A · V_XY = ' + H.fmtFixed(res.Vxy, 2) + ' V';
    var bars = H.barRow("V_left (" + p.Rleft + " Ω)", ((res.Itot * p.Rleft) / p.E) * 100, H.fmtFixed(res.Itot * p.Rleft, 2) + " V", "blue") +
               H.barRow("V_XY (" + p.R3 + " Ω)", (res.Vxy / p.E) * 100, H.fmtFixed(res.Vxy, 2) + " V", "amber");
    var eq = '<div><i>R</i><sub>total</sub> = ' + p.Rleft + ' + ' + H.fmt(res.Rpar, 2) + ' = <b>' + H.fmt(res.Rtot, 2) + ' Ω</b> &nbsp;|&nbsp; <i>V</i><sub>XY</sub> = ' + H.fmtFixed(res.Iup, 2) + ' × ' + p.R3 + ' = <b>' + H.fmtFixed(res.Vxy, 2) + ' V</b></div>' +
             '<div class="eq-sub">Branch (3+1) Ω splits parallel current equally at 0.50 A each (Option B).</div>';
    return { status: status, statusCls: "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q27
  SOLVERS.q27 = function (p) {
    var Imid = p.E / p.R;
    var RbotTot = 1.5 * p.R;
    var IbotIn = p.E / RbotTot;
    var IbotBranch = IbotIn / 2;
    var Vxy = IbotBranch * p.R;
    return { Imid: Imid, IbotIn: IbotIn, IbotBranch: IbotBranch, Itot: Imid + IbotIn, Vxy: Vxy };
  };

  SVGS.q27 = function (res, p, H) {
    var s = "";
    // Exact p10.jpg: top 9V, mid R, bot-left R -> X -> upper R (to Y on right rail) || lower R
    s += H.wire(95, 58, 535, 58) + H.wire(95, 58, 95, 272) + H.wire(535, 58, 535, 272);
    s += H.wire(95, 134, 535, 134);
    s += H.wire(95, 272, 535, 272);
    s += H.wire(295, 206, 295, 272) + H.wire(295, 206, 535, 206);

    var ref27 = Math.max(res.Itot, 2);
    s += H.currPath("M 296 58 L 95 58 L 95 134", res.Itot, ref27, "#2563eb");
    s += H.currPath("M 95 134 L 535 134", res.Imid, ref27, "#0f766e");
    s += H.currPath("M 95 134 L 95 272 L 295 272", res.IbotIn, ref27, "#2563eb");
    s += H.currPath("M 295 272 L 295 206 L 535 206", res.IbotBranch, ref27, "#d97706");
    s += H.currPath("M 295 272 L 535 272 L 535 206", res.IbotBranch, ref27, "#d97706");
    s += H.currPath("M 535 206 L 535 58 L 344 58", res.Itot, ref27, "#2563eb");

    s += H.dot(95, 134) + H.dot(535, 134) + H.dot(295, 272) + H.dot(535, 206);
    s += '<text x="295" y="294" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#b42318">X</text>';
    s += '<text x="550" y="211" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">Y</text>';

    s += H.cellH(320, 58, p.E + " V", 2);
    s += H.resH(315, 134, 68, p.R + " Ω", null, "#0f766e");
    s += H.resH(195, 272, 66, p.R + " Ω", null, "#163a86");
    s += H.resH(415, 206, 66, p.R + " Ω", null, "#d97706");
    s += H.resH(415, 272, 66, p.R + " Ω", null, "#d97706");
    s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#163a86">Bottom divider R + (R∥R) = 1.5R ⇒ V_XY = ε / 3 = ' + H.fmtFixed(res.Vxy, 2) + ' V</text>';
    if (p.showFlow) {
      s += H.flowArrow(95, 76, 95, 114, "");
      s += H.flowArrow(390, 134, 445, 134, H.fmtFixed(res.Imid, 2) + " A");
    }
    return s;
  };

  READOUTS.q27 = function (res, p, H) {
    var status = 'V_XY = ' + H.fmtFixed(res.Vxy, 2) + ' V (Always ε / 3!)';
    var bars = H.barRow("V_left (Across R)", ((p.E - res.Vxy) / p.E) * 100, H.fmtFixed(p.E - res.Vxy, 2) + " V", "blue") +
               H.barRow("V_XY (Across R∥R)", (res.Vxy / p.E) * 100, H.fmtFixed(res.Vxy, 2) + " V", "amber");
    var eq = '<div><i>R</i><sub>XY</sub> = ' + p.R + ' ∥ ' + p.R + ' = ' + H.fmt(p.R / 2, 2) + ' Ω &nbsp;|&nbsp; <i>V</i><sub>XY</sub> = ' + p.E + ' × (0.5 / 1.5) = <b>' + H.fmtFixed(res.Vxy, 2) + ' V</b></div>' +
             '<div class="eq-sub">Adjust slider R and verify V_XY stays fixed at 3.00 V (Option B).</div>';
    return { status: status, statusCls: "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q28
  SOLVERS.q28 = function (p) {
    if (!p.modeB) {
      var RtotA = 1.5 * p.R;
      var I3 = p.E / RtotA;
      var I1 = I3 / 2, I2 = I3 / 2;
      return { modeB: false, Vread: I3 * p.R, I1: I1, I2: I2, I3: I3, Itot: I3 };
    }
    var I1B = p.E / p.R;
    var I2B = p.E / (2 * p.R);
    return { modeB: true, Vread: p.E / 2, I1: I1B, I2: I2B, I3: I2B, Itot: I1B + I2B };
  };

  SVGS.q28 = function (res, p, H) {
    var s = "";
    // 3-row frame from p10.jpg: top (R1 + [V or bare]), mid (R2 + R3), bot battery (+ left, - right), center vertical ([bare or V])
    s += H.wire(110, 66, 530, 66) + H.wire(110, 174, 530, 174) + H.wire(110, 276, 530, 276);
    s += H.wire(110, 66, 110, 276) + H.wire(530, 66, 530, 276);
    s += H.wire(320, 66, 320, 174);

    var ref28 = Math.max(res.Itot, 2);
    if (!p.modeB) {
      s += H.currPath("M 296 276 L 110 276 L 110 174", res.Itot, ref28, "#2563eb");
      s += H.currPath("M 110 174 L 110 66 L 320 66 L 320 174", res.I1, ref28, "#0f766e");
      s += H.currPath("M 110 174 L 320 174", res.I2, ref28, "#0f766e");
      s += H.currPath("M 320 174 L 530 174 L 530 276 L 344 276", res.I3, ref28, "#d97706");
    } else {
      s += H.currPath("M 296 276 L 110 276 L 110 174", res.Itot, ref28, "#2563eb");
      s += H.currPath("M 110 174 L 110 66 L 530 66 L 530 174", res.I1, ref28, "#0f766e");
      s += H.currPath("M 110 174 L 530 174", res.I2, ref28, "#d97706");
      s += H.currPath("M 530 174 L 530 276 L 344 276", res.Itot, ref28, "#2563eb");
    }

    s += H.dot(110, 174) + H.dot(530, 174) + H.dot(320, 66) + H.dot(320, 174);
    s += H.cellH(320, 276, "ε = " + p.E + " V", 2);
    s += H.resH(215, 66, 68, "R (" + p.R + " Ω)", null, "#0f766e");
    s += H.resH(215, 174, 68, "R (" + p.R + " Ω)", null, p.modeB ? "#d97706" : "#0f766e");
    s += H.resH(425, 174, 68, "R (" + p.R + " Ω)", null, "#d97706");
    if (!p.modeB) {
      s += H.meterEl(425, 66, "V", H.fmtFixed(res.Vread, 1) + " V", "#163a86", "bottom");
    } else {
      s += H.meterEl(320, 120, "V", H.fmtFixed(res.Vread, 1) + " V", "#163a86", "right");
    }
    if (p.showFlow) {
      s += H.flowArrow(110, 250, 110, 200, "");
      if (!p.modeB) s += H.flowArrow(320, 96, 320, 144, "Short");
      else {
        s += H.flowArrow(400, 66, 460, 66, "");
        s += '<text x="430" y="48" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1f5fbf">Bare wire</text>';
      }
    }
    s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">' +
         (p.modeB ? 'Circuit (b): Ideal V carries 0 A ⇒ V_mid = ε/2 = ' : 'Circuit (a): Center short + R₃ ⇒ V = (2/3)ε = ') +
         H.fmtFixed(res.Vread, 1) + ' V</text>';
    return s;
  };

  READOUTS.q28 = function (res, p, H) {
    var status = (res.modeB ? "Circuit (b): Voltmeter = " : "Circuit (a): Voltmeter = ") + H.fmtFixed(res.Vread, 1) + " V";
    var bars = H.barRow("Voltmeter reading V", (res.Vread / p.E) * 100, H.fmtFixed(res.Vread, 1) + " V", "blue") +
               H.barRow("Current through V (Ideal)", 0, "0.00 A", "teal");
    var eq = '<div><b>' + (res.modeB ? "Circuit (b):" : "Circuit (a):") + '</b> <i>V</i> = <b>' + H.fmtFixed(res.Vread, 1) + ' V</b> &nbsp;|&nbsp; <i>I</i><sub>total</sub> = ' + H.fmtFixed(res.Itot, 2) + ' A</div>' +
             '<div class="eq-sub">Circuit (a) gives ε = 1.5 × 8 = 12 V; switching to Circuit (b) gives V = 6.0 V (Option B).</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q33 (p11 diamond)
  SOLVERS.q33 = function (p) {
    var Icw = (p.E3 - p.E1) / (p.R4 + p.R2);
    var Vxy = p.E3 - Icw * p.R2;
    return { Icw: Icw, Iabs: Math.abs(Icw), Vxy: Vxy, Enet: p.E3 - p.E1 };
  };

  SVGS.q33 = function (res, p, H) {
    var s = "";
    // Diamond vertices: Y(320,48), R(460,170), X(320,292), L(180,170)
    s += H.wire(180, 170, 320, 48) + H.wire(320, 48, 460, 170) + H.wire(460, 170, 320, 292) + H.wire(320, 292, 180, 170);
    if (res.Iabs > 0.002) {
      var path33 = res.Icw > 0
        ? "M 320 292 L 180 170 L 320 48 L 460 170 Z"
        : "M 320 48 L 180 170 L 320 292 L 460 170 Z";
      s += H.currPath(path33, res.Iabs, 0.4, res.Icw > 0 ? "#2563eb" : "#d97706");
    }
    s += H.cellDiag(180, 170, 320, 48, p.E1 + " V", -30, -18);
    s += H.resDiag(320, 48, 460, 170, p.R2 + " Ω", "#0f766e", 26, -16);
    s += H.cellDiag(320, 292, 460, 170, p.E3 + " V", 28, 22);
    s += H.resDiag(180, 170, 320, 292, p.R4 + " Ω", "#d97706", -26, 22);

    s += H.dot(320, 48, 4, "#163a86") + H.dot(320, 292, 4, "#163a86");
    s += '<text x="320" y="34" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">Y</text>';
    s += '<text x="320" y="314" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">X</text>';
    // Center readout pill
    s += '<rect x="242" y="148" width="156" height="44" rx="8" fill="#fff" stroke="#d5d9e2" />';
    s += '<text x="320" y="166" text-anchor="middle" font-size="12" font-weight="800" fill="#163a86">I = ' + H.fmtFixed(res.Iabs, 2) + ' A ' + (res.Iabs < 0.002 ? "(Zero)" : (res.Icw > 0 ? "(CW ↻)" : "(CCW ↺)")) + '</text>';
    s += '<text x="320" y="183" text-anchor="middle" font-size="12" font-weight="800" fill="#9a5b00">V_XY = ' + H.fmtFixed(res.Vxy, 2) + ' V</text>';
    return s;
  };

  READOUTS.q33 = function (res, p, H) {
    var status = 'V_XY = ' + H.fmtFixed(res.Vxy, 2) + ' V · Net I = ' + H.fmtFixed(res.Iabs, 2) + ' A';
    var bars = H.barRow("Net loop current |I|", (res.Iabs / 1.0) * 100, H.fmtFixed(res.Iabs, 2) + " A", "blue") +
               H.barRow("Potential drop V_XY", (Math.abs(res.Vxy) / 6) * 100, H.fmtFixed(res.Vxy, 2) + " V", "amber");
    var eq = '<div><i>I</i> = (' + p.E3 + ' − ' + p.E1 + ') / (' + p.R4 + ' + ' + p.R2 + ') = <b>' + H.fmtFixed(res.Icw, 2) + ' A</b> &nbsp;|&nbsp; <i>V</i><sub>XY</sub> = <b>' + H.fmtFixed(res.Vxy, 2) + ' V</b></div>' +
             '<div class="eq-sub">Two opposing cells in one loop: V_XY = E₃ − I·R₂ = 2.33 V (Option D).</div>';
    return { status: status, statusCls: res.Iabs < 0.002 ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q33b (p12 m-n bridge)
  SOLVERS.q33b = function (p) {
    if (!p.modeB) {
      var Rleft = (p.R1 * p.R4) / (p.R1 + p.R4);
      var Rright = (p.R2 * p.R3) / (p.R2 + p.R3);
      var Req = Rleft + Rright;
      var Itot = p.V / Req;
      var Vleft = Itot * Rleft, Vright = Itot * Rright;
      var I1 = Vleft / p.R1, I4 = Vleft / p.R4, I2 = Vright / p.R2, I3 = Vright / p.R3;
      return {
        modeB: false, Req: Req, Itot: Itot, Rleft: Rleft, Rright: Rright,
        I1: I1, I2: I2, I3: I3, I4: I4, Icenter: I1 - I2
      };
    }
    var Rtop = p.R1 + p.R2, Rbot = p.R4 + p.R3;
    var ReqB = (Rtop * Rbot) / (Rtop + Rbot);
    var Itop = p.V / Rtop, Ibot = p.V / Rbot;
    return {
      modeB: true, Req: ReqB, Itot: Itop + Ibot, Rleft: Rtop, Rright: Rbot,
      I1: Itop, I2: Itop, I3: Ibot, I4: Ibot, Icenter: 0
    };
  };

  SVGS.q33b = function (res, p, H) {
    var s = "";
    // Subtle top virtual test rail + m(125,196) & n(515,196) + 2x1 bridge frame (175..465, y=132..260, center x=320)
    s += H.wire(84, 62, 556, 62, "#94a3b8", 1.8) + H.wire(84, 62, 84, 196, "#94a3b8", 1.8) + H.wire(556, 62, 556, 196, "#94a3b8", 1.8);
    s += H.wire(84, 196, 175, 196) + H.wire(465, 196, 556, 196);
    s += H.wire(175, 132, 175, 260) + H.wire(465, 132, 465, 260);
    s += H.wire(175, 132, 465, 132) + H.wire(175, 260, 465, 260);
    if (!p.modeB) s += H.wire(320, 132, 320, 260, "#1d8a4a", 2.6);
    else s += '<line x1="320" y1="132" x2="320" y2="260" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 4" />';

    var refB = Math.max(res.Itot, 3);
    s += H.currPath("M 307 62 L 84 62 L 84 196 L 175 196", res.Itot, refB, "#2563eb");
    s += H.currPath("M 465 196 L 556 196 L 556 62 L 333 62", res.Itot, refB, "#2563eb");
    s += H.currPath("M 175 196 L 175 132 L 320 132", res.I1, refB, "#0f766e");
    s += H.currPath("M 320 132 L 465 132 L 465 196", res.I2, refB, "#0f766e");
    s += H.currPath("M 175 196 L 175 260 L 320 260", res.I4, refB, "#d97706");
    s += H.currPath("M 320 260 L 465 260 L 465 196", res.I3, refB, "#d97706");
    if (!p.modeB && Math.abs(res.Icenter) > 0.01) {
      var cp = res.Icenter > 0 ? "M 320 132 L 320 260" : "M 320 260 L 320 132";
      s += H.currPath(cp, Math.abs(res.Icenter), refB, "#16a34a");
    }

    s += H.dot(175, 196) + H.dot(465, 196);
    if (!p.modeB) s += H.dot(320, 132) + H.dot(320, 260);
    s += H.cellH(320, 62, "Test V = " + p.V + " V", 1);
    s += '<circle cx="122" cy="196" r="4.8" fill="#fff" stroke="#163a86" stroke-width="2.2" />';
    s += '<circle cx="518" cy="196" r="4.8" fill="#fff" stroke="#163a86" stroke-width="2.2" />';
    s += '<text x="114" y="218" text-anchor="end" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">m</text>';
    s += '<text x="526" y="218" text-anchor="start" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">n</text>';
    s += H.resH(248, 132, 62, p.R1 + " Ω", null, "#0f766e");
    s += H.resH(392, 132, 62, p.R2 + " Ω", null, "#0f766e");
    s += H.resH(248, 260, 62, null, p.R4 + " Ω", "#d97706");
    s += H.resH(392, 260, 62, null, p.R3 + " Ω", "#d97706");
    if (p.showFlow && !p.modeB && Math.abs(res.Icenter) > 0.01) {
      var ay1 = res.Icenter > 0 ? 172 : 220, ay2 = res.Icenter > 0 ? 220 : 172;
      s += H.flowArrow(320, ay1, 320, ay2, H.fmtFixed(Math.abs(res.Icenter), 2) + " A", "#12703a");
    }
    s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">' +
         (p.modeB ? 'Center wire REMOVED ⇒ (R₁+R₂)∥(R₄+R₃) = ' : 'Center short active ⇒ (R₁∥R₄)+(R₂∥R₃) = ') +
         H.fmtFixed(res.Req, 2) + ' Ω</text>';
    return s;
  };

  READOUTS.q33b = function (res, p, H) {
    var status = (res.modeB ? "No Center Wire: R_mn = " : "Shorted Bridge: R_mn = ") + H.fmtFixed(res.Req, 2) + " Ω · I_total = " + H.fmtFixed(res.Itot, 2) + " A";
    var maxI = Math.max(res.Itot, 6);
    var bars = H.barRow("Top-left R₁ (" + p.R1 + " Ω)", (res.I1 / maxI) * 100, H.fmtFixed(res.I1, 2) + " A", "teal") +
               H.barRow("Bottom-left R₄ (" + p.R4 + " Ω)", (res.I4 / maxI) * 100, H.fmtFixed(res.I4, 2) + " A", "amber") +
               H.barRow("Center wire I", (Math.abs(res.Icenter) / maxI) * 100, H.fmtFixed(Math.abs(res.Icenter), 2) + " A", "blue");
    var eq = '<div><i>R</i><sub>mn</sub> = <b>' + H.fmtFixed(res.Req, 2) + ' Ω</b> &nbsp;|&nbsp; <i>I</i><sub>center</sub> = ' + H.fmtFixed(Math.abs(res.Icenter), 2) + ' A</div>' +
             '<div class="eq-sub">' + (res.modeB ? "Without center wire, top and bottom form two separate series branches (2.10 Ω)." : "Center vertical wire shorts the midpoint node ⇒ (1∥4) + (2∥3) = 0.8 + 1.2 = 2.00 Ω.") + '</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q34
  SOLVERS.q34 = function (p) {
    var R34 = p.R3 + p.R4;
    var R345 = (R34 * p.R5) / (R34 + p.R5);
    var RbranchA = R345 + p.R1;
    var Rbd = (RbranchA * p.R2) / (RbranchA + p.R2);
    var I_R2 = p.E / p.R2;
    var I_AD = p.E / RbranchA;
    var Itot = I_R2 + I_AD;
    var I34 = I_AD * (p.R5 / (R34 + p.R5));
    var I5 = I_AD * (R34 / (R34 + p.R5));
    return { R345: R345, Rbd: Rbd, Itot: Itot, I_R2: I_R2, I_AD: I_AD, I34: I34, I5: I5 };
  };

  SVGS.q34 = function (res, p, H) {
    var s = "";
    // Square C(160,64) - B(360,64) - D(360,264) - A(160,264), diagonal A->B, battery loop far right x=510
    s += H.wire(160, 64, 510, 64) + H.wire(160, 264, 510, 264);
    s += H.wire(160, 64, 160, 264) + H.wire(360, 64, 360, 264) + H.wire(510, 64, 510, 264);
    s += H.wire(160, 264, 360, 64);

    var ref34 = Math.max(res.Itot, 4);
    // Current flows out of TOP + of battery into B(360,64) and returns to BOTTOM - via D(360,264)
    s += H.currPath("M 510 140 L 510 64 L 360 64", res.Itot, ref34, "#2563eb");
    s += H.currPath("M 360 64 L 360 264", res.I_R2, ref34, "#0f766e");
    s += H.currPath("M 360 64 L 160 264", res.I5, ref34, "#d97706");
    s += H.currPath("M 360 64 L 160 64 L 160 264", res.I34, ref34, "#163a86");
    s += H.currPath("M 160 264 L 360 264", res.I_AD, ref34, "#163a86");
    s += H.currPath("M 360 264 L 510 264 L 510 188", res.Itot, ref34, "#2563eb");

    s += H.dot(160, 64) + H.dot(360, 64) + H.dot(160, 264) + H.dot(360, 264);
    s += '<text x="148" y="54" text-anchor="end" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#111">C</text>';
    s += '<text x="360" y="48" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
    s += '<text x="148" y="282" text-anchor="end" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#111">A</text>';
    s += '<text x="360" y="286" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">D</text>';

    s += H.resH(260, 64, 62, p.R3 + " Ω", null, "#163a86");
    s += H.resV(160, 164, 62, p.R4 + " Ω", "#163a86", false);
    s += H.resDiag(160, 264, 360, 64, p.R5 + " Ω", "#d97706", -26, -16);
    s += H.resH(260, 264, 62, p.R1 + " Ω", null, "#163a86");
    s += H.resV(360, 164, 62, p.R2 + " Ω", "#0f766e", false);
    s += H.cellV(510, 164, p.E + " V", 2);
    if (p.showFlow) {
      s += H.flowArrow(460, 64, 410, 64, H.fmtFixed(res.Itot, 2) + " A");
      s += H.flowArrow(410, 264, 460, 264, "");
    }
    s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">((3+4)∥5 + 1) ∥ 2 ⇒ R_BD = ' + H.fmtFixed(res.Rbd, 2) + ' Ω</text>';
    return s;
  };

  READOUTS.q34 = function (res, p, H) {
    var status = 'R_BD = ' + H.fmtFixed(res.Rbd, 2) + ' Ω · I_total = ' + H.fmtFixed(res.Itot, 2) + ' A';
    var maxI = Math.max(res.Itot, 6);
    var bars = H.barRow("I(B→D edge " + p.R2 + " Ω)", (res.I_R2 / maxI) * 100, H.fmtFixed(res.I_R2, 2) + " A", "teal") +
               H.barRow("I(Diagonal " + p.R5 + " Ω)", (res.I5 / maxI) * 100, H.fmtFixed(res.I5, 2) + " A", "amber") +
               H.barRow("I(A→D " + p.R1 + " Ω)", (res.I_AD / maxI) * 100, H.fmtFixed(res.I_AD, 2) + " A", "blue");
    var eq = '<div><i>R</i><sub>3,4,5</sub> = ' + (p.R3 + p.R4) + ' ∥ ' + p.R5 + ' = ' + H.fmtFixed(res.R345, 2) + ' Ω &nbsp;|&nbsp; <i>R</i><sub>BD</sub> = <b>' + H.fmtFixed(res.Rbd, 2) + ' Ω</b></div>' +
             '<div class="eq-sub">Outer corner C connects only 3 Ω and 4 Ω in series, simplifying step by step.</div>';
    return { status: status, statusCls: "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q35
  SOLVERS.q35 = function (p) {
    if (!p.modeB) {
      var R13 = p.R / 2;
      var Rtop = R13 + p.R;
      var ReqA = (Rtop * p.R) / (Rtop + p.R);
      var Ir4 = p.V / p.R;
      var Ir2 = p.V / Rtop;
      return { modeB: false, Req: ReqA, Itot: Ir4 + Ir2, Ir4: Ir4, Ir2: Ir2, Ir1: Ir2 / 2, Ir3: Ir2 / 2 };
    }
    var ReqB = p.R / 2;
    var I12 = p.V / (2 * p.R);
    var I3 = p.V / p.R;
    var I45 = p.V / (2 * p.R);
    return { modeB: true, Req: ReqB, Itot: I12 + I3 + I45, I12: I12, I3: I3, I45: I45 };
  };

  SVGS.q35 = function (res, p, H) {
    var s = "";
    var ref35 = Math.max(res.Itot, 4);
    if (!p.modeB) {
      // Part (a): A(155,134) -- R1 -- J(320,134) -- R2 -- B(485,134); left bare wire A--botL(155,254); diag R3 botL->J; bot R4 -> corner(485,254) -> B
      s += H.wire(84, 58, 556, 58, "#94a3b8", 1.8) + H.wire(84, 58, 84, 134, "#94a3b8", 1.8) + H.wire(556, 58, 556, 134, "#94a3b8", 1.8);
      s += H.wire(84, 134, 485, 134) + H.wire(485, 134, 556, 134);
      s += H.wire(155, 134, 155, 254, "#1d8a4a", 2.6) + H.wire(155, 254, 485, 254) + H.wire(485, 134, 485, 254);
      s += H.wire(155, 254, 320, 134);
      s += H.currPath("M 307 58 L 84 58 L 84 134 L 155 134", res.Itot, ref35, "#2563eb");
      s += H.currPath("M 485 134 L 556 134 L 556 58 L 333 58", res.Itot, ref35, "#2563eb");
      s += H.currPath("M 155 134 L 320 134", res.Ir1, ref35, "#0f766e");
      s += H.currPath("M 155 134 L 155 254", res.Ir3 + res.Ir4, ref35, "#16a34a");
      s += H.currPath("M 155 254 L 320 134", res.Ir3, ref35, "#0f766e");
      s += H.currPath("M 320 134 L 485 134", res.Ir2, ref35, "#163a86");
      s += H.currPath("M 155 254 L 485 254 L 485 134", res.Ir4, ref35, "#d97706");
      s += H.dot(155, 134) + H.dot(320, 134) + H.dot(485, 134) + H.dot(155, 254);
      s += H.cellH(320, 58, "Test V = " + p.V + " V", 1);
      s += '<text x="155" y="116" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
      s += '<text x="485" y="116" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
      s += H.resH(238, 134, 60, "R₁ (" + p.R + "Ω)", null, "#0f766e");
      s += H.resH(402, 134, 60, "R₂ (" + p.R + "Ω)", null, "#163a86");
      s += H.resDiag(155, 254, 320, 134, "R₃ (" + p.R + "Ω)", "#0f766e", -28, -14);
      s += H.resH(320, 254, 68, "R₄ (" + p.R + "Ω)", null, "#d97706");
      s += '<text x="320" y="320" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">(a) Bare wire shorts R₁∥R₃ ⇒ ((R₁∥R₃)+R₂) ∥ R₄ = ' + H.fmtFixed(res.Req, 2) + ' Ω</text>';
    } else {
      // Part (b): Outer square 140..500, y=104..274; A(140,104) -- Jtop(260,104) -- R4 -- (500,104) -- R5 -- B(500,274)
      // Left R1 -> (140,274) -> R2 -> Jbot(380,274) -- bare wire -- B; Inner Jtop -> down to y=189 -> R3 -> (380,189) -> Jbot
      s += H.wire(80, 52, 560, 52, "#94a3b8", 1.8) + H.wire(80, 52, 80, 104, "#94a3b8", 1.8) + H.wire(80, 104, 140, 104, "#94a3b8", 1.8);
      s += H.wire(560, 52, 560, 274, "#94a3b8", 1.8) + H.wire(500, 274, 560, 274, "#94a3b8", 1.8);
      s += H.wire(140, 104, 500, 104) + H.wire(140, 274, 500, 274) + H.wire(140, 104, 140, 274) + H.wire(500, 104, 500, 274);
      s += H.wire(260, 104, 260, 189) + H.wire(260, 189, 380, 189) + H.wire(380, 189, 380, 274);
      s += H.currPath("M 307 52 L 80 52 L 80 104 L 140 104", res.Itot, ref35, "#2563eb");
      s += H.currPath("M 500 274 L 560 274 L 560 52 L 333 52", res.Itot, ref35, "#2563eb");
      s += H.currPath("M 140 104 L 140 274 L 380 274", res.I12, ref35, "#0f766e");
      s += H.currPath("M 140 104 L 260 104 L 260 189 L 380 189 L 380 274", res.I3, ref35, "#d97706");
      s += H.currPath("M 260 104 L 500 104 L 500 274", res.I45, ref35, "#163a86");
      s += H.currPath("M 380 274 L 500 274", res.I12 + res.I3, ref35, "#2563eb");
      s += H.dot(140, 104) + H.dot(260, 104) + H.dot(380, 274) + H.dot(500, 274);
      s += H.cellH(320, 52, "Test V = " + p.V + " V", 1);
      s += '<text x="140" y="90" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
      s += '<text x="500" y="298" text-anchor="middle" font-family="Times New Roman,serif" font-size="16" font-style="italic" font-weight="bold" fill="#163a86">B</text>';
      s += H.resV(140, 189, 58, "R₁", "#0f766e", true);
      s += H.resH(252, 274, 58, "R₂ (" + p.R + "Ω)", null, "#0f766e");
      s += H.resH(320, 189, 56, "R₃ (" + p.R + "Ω)", null, "#d97706");
      s += H.resH(388, 104, 58, "R₄ (" + p.R + "Ω)", null, "#163a86");
      s += H.resV(500, 189, 58, "R₅", "#163a86", false);
      s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">(b) (R₁+R₂) ∥ R₃ ∥ (R₄+R₅) = 4 ∥ 2 ∥ 4 ⇒ R_eq = ' + H.fmtFixed(res.Req, 2) + ' Ω</text>';
    }
    return s;
  };

  READOUTS.q35 = function (res, p, H) {
    var status = (res.modeB ? "Part (b): R_eq = " : "Part (a): R_eq = ") + H.fmtFixed(res.Req, 2) + " Ω · I_total = " + H.fmtFixed(res.Itot, 2) + " A";
    var maxI = Math.max(res.Itot, 8);
    var bars = !res.modeB
      ? (H.barRow("I_R4 (Bottom path)", (res.Ir4 / maxI) * 100, H.fmtFixed(res.Ir4, 2) + " A", "amber") +
         H.barRow("I_R2 (Through R₂)", (res.Ir2 / maxI) * 100, H.fmtFixed(res.Ir2, 2) + " A", "blue") +
         H.barRow("I_R1 = I_R3", (res.Ir1 / maxI) * 100, H.fmtFixed(res.Ir1, 2) + " A", "teal"))
      : (H.barRow("I(R₁+R₂ branch)", (res.I12 / maxI) * 100, H.fmtFixed(res.I12, 2) + " A", "teal") +
         H.barRow("I(Middle R₃)", (res.I3 / maxI) * 100, H.fmtFixed(res.I3, 2) + " A", "amber") +
         H.barRow("I(R₄+R₅ branch)", (res.I45 / maxI) * 100, H.fmtFixed(res.I45, 2) + " A", "blue"));
    var eq = '<div><i>R</i><sub>eq</sub> = <b>' + H.fmtFixed(res.Req, 2) + ' Ω</b> &nbsp;|&nbsp; <i>I</i><sub>total</sub> = <b>' + H.fmtFixed(res.Itot, 2) + ' A</b></div>' +
             '<div class="eq-sub">Follow bare wires to spot nodes with equal potential (A and B) before simplifying.</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q46
  SOLVERS.q46 = function (p) {
    var Rtot = p.R1 + p.R2 + p.R3;
    var I = p.E / Rtot;
    var raw = { A: 0, B: -I * p.R1, C: -I * (p.R1 + p.R2), D: -p.E };
    var ref = raw[p.earth || "C"];
    return {
      Rtot: Rtot, I: I,
      VA: raw.A - ref, VB: raw.B - ref, VC: raw.C - ref, VD: raw.D - ref,
      earth: p.earth || "C"
    };
  };

  SVGS.q46 = function (res, p, H) {
    var s = "";
    // Exact p16.jpg: Top 12V (+ left, - right); bottom left->right A(dot), 5Ω, B(dot), 2Ω, C(dot+earth), 3Ω, D(dot)
    s += H.wire(104, 66, 536, 66) + H.wire(104, 66, 104, 218) + H.wire(536, 66, 536, 218) + H.wire(104, 218, 536, 218);
    s += H.currPath("M 296 66 L 104 66 L 104 218 L 536 218 L 536 66 L 344 66", res.I, 1.5, "#2563eb");
    var nodes = { A: 104, B: 248, C: 392, D: 536 };
    s += H.dot(104, 218) + H.dot(248, 218) + H.dot(392, 218) + H.dot(536, 218);
    s += H.cellH(320, 66, p.E + " V", 2);
    s += H.resH(176, 218, 62, p.R1 + " Ω", null, "#163a86");
    s += H.resH(320, 218, 62, p.R2 + " Ω", null, "#0f766e");
    s += H.resH(464, 218, 62, p.R3 + " Ω", null, "#d97706");
    // Earth symbol at selected node (keep 0 V label inside canvas even when at A)
    var ex = nodes[res.earth];
    if (res.earth === "A") {
      s += H.wire(ex, 218, ex, 242, "#12703a", 2.2);
      s += '<line x1="' + (ex - 16) + '" y1="242" x2="' + (ex + 16) + '" y2="242" stroke="#12703a" stroke-width="2.4" />';
      s += '<line x1="' + (ex - 10) + '" y1="248" x2="' + (ex + 10) + '" y2="248" stroke="#12703a" stroke-width="2.4" />';
      s += '<line x1="' + (ex - 5) + '" y1="254" x2="' + (ex + 5) + '" y2="254" stroke="#12703a" stroke-width="2.4" />';
      s += '<text x="' + (ex + 22) + '" y="250" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#12703a">0 V (Earth)</text>';
    } else {
      s += H.earthEl(ex, 218);
    }
    // Printed node labels (A & D below corners, B & C above mid-dots)
    s += '<text x="90" y="236" text-anchor="end" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#163a86">A</text>';
    s += '<text x="248" y="201" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#111">B</text>';
    s += '<text x="392" y="201" text-anchor="middle" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#111">C</text>';
    s += '<text x="550" y="236" text-anchor="start" font-family="Times New Roman,serif" font-size="15" font-style="italic" font-weight="bold" fill="#b42318">D</text>';

    if (p.showPotentials) {
      var pill = function (cx, cy, val) {
        var bg = Math.abs(val) < 0.05 ? "#e3f5e9" : (val > 0 ? "#e3edfc" : "#fde4e1");
        var bd = Math.abs(val) < 0.05 ? "#1d8a4a" : (val > 0 ? "#2f6fd0" : "#e00000");
        var fg = Math.abs(val) < 0.05 ? "#12703a" : (val > 0 ? "#163a86" : "#b42318");
        var txt = (val > 0.05 ? "+" : "") + H.fmtFixed(val, 1) + " V";
        return '<rect x="' + (cx - 32) + '" y="' + (cy - 12) + '" width="64" height="22" rx="6" fill="' + bg + '" stroke="' + bd + '" />' +
               '<text x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + fg + '">' + txt + '</text>';
      };
      s += pill(56, 126, res.VA) + pill(248, 146, res.VB) + pill(392, 146, res.VC) + pill(584, 126, res.VD);
    }
    if (p.showFlow) {
      s += H.flowArrow(104, 152, 104, 198, H.fmtFixed(res.I, 2) + " A");
    }
    s += '<text x="320" y="320" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">V_+ = V_A = ' + (res.VA > 0.05 ? "+" : "") + H.fmtFixed(res.VA, 1) + ' V · V_D = ' + H.fmtFixed(res.VD, 1) + ' V · V_A − V_D = ' + p.E + '.0 V</text>';
    return s;
  };

  READOUTS.q46 = function (res, p, H) {
    var status = 'Earth at ' + res.earth + ': V_A = ' + (res.VA > 0.05 ? "+" : "") + H.fmtFixed(res.VA, 1) + ' V · V_B = ' + (res.VB > 0.05 ? "+" : "") + H.fmtFixed(res.VB, 1) + ' V · V_D = ' + H.fmtFixed(res.VD, 1) + ' V';
    var bars = H.barRow("V_+ / V_A (Positive end)", (Math.max(0, res.VA) / p.E) * 100, (res.VA > 0.05 ? "+" : "") + H.fmtFixed(res.VA, 1) + " V", "blue") +
               H.barRow("V_B (Above 0 V)", (Math.max(0, res.VB) / p.E) * 100, (res.VB > 0.05 ? "+" : "") + H.fmtFixed(res.VB, 1) + " V", "teal") +
               H.barRow("|V_D| (Below 0 V)", (Math.abs(res.VD) / p.E) * 100, H.fmtFixed(res.VD, 1) + " V", "red");
    var eq = '<div><i>I</i> = ' + p.E + ' / (' + p.R1 + ' + ' + p.R2 + ' + ' + p.R3 + ') = <b>' + H.fmtFixed(res.I, 2) + ' A</b> &nbsp;|&nbsp; <i>V</i><sub>D</sub> = <b>' + H.fmtFixed(res.VD, 1) + ' V</b> &nbsp;|&nbsp; <i>V</i><sub>+</sub> = <b>' + (res.VA > 0.05 ? "+" : "") + H.fmtFixed(res.VA, 1) + ' V</b></div>' +
             '<div class="eq-sub">Moving Earth shifts every point’s potential together while keeping V_A − V_D = ' + p.E + ' V constant.</div>';
    return { status: status, statusCls: res.earth === "C" ? "ok" : "warn", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q56
  SOLVERS.q56 = function (p) {
    var Isc_mA = (p.E / p.r) * 1000;
    var ImA = Math.max(0, Math.min(Isc_mA, p.ImA));
    var IA = ImA / 1000;
    var V = Math.max(0, p.E - IA * p.r);
    return { E: p.E, r: p.r, Isc_mA: Isc_mA, ImA: ImA, IA: IA, V: V, Rvar: IA > 0.0005 ? V / IA : Infinity };
  };

  SVGS.q56 = function (res, p, H) {
    var s = "";
    // Left panel (x=14..266): 3-branch measurement circuit matching p19.jpg
    s += '<rect x="14" y="18" width="252" height="298" rx="10" fill="#fbf8f2" stroke="#e4dccd" />';
    s += '<text x="140" y="34" text-anchor="middle" font-size="11.5" font-weight="800" fill="#12326e">Test Circuit 實驗電路</text>';
    s += H.wire(42, 82, 238, 82) + H.wire(42, 82, 42, 252) + H.wire(238, 82, 238, 252);
    s += H.wire(42, 166, 238, 166) + H.wire(42, 252, 238, 252);
    if (res.IA > 0.0005) {
      s += H.currPath("M 127 82 L 42 82 L 42 252 L 238 252 L 238 82 L 153 82", res.IA, 0.25, "#2563eb");
    }
    s += H.dot(42, 166) + H.dot(238, 166);
    s += H.cellH(140, 82, null, 1);
    s += '<text x="140" y="53" text-anchor="middle" font-family="Times New Roman,serif" font-size="13.5" font-weight="bold" fill="#111">ε = ' + H.fmtFixed(p.E, 1) + ' V, r = ' + H.fmtFixed(p.r, 1) + ' Ω</text>';
    s += H.meterEl(140, 166, "V", H.fmtFixed(res.V, 2) + " V", "#163a86", "bottom");
    s += H.varResH(102, 252, 54, null, res.ImA > 1 ? H.fmtFixed(res.Rvar, 1) + " Ω" : "Open", "#d97706");
    s += H.meterEl(194, 252, "A", Math.round(res.ImA) + " mA", "#0f766e", "bottom");
    if (p.showFlow && res.IA > 0.0005) {
      s += H.flowArrow(42, 190, 42, 232, "");
    }

    // Right panel (x=282..624): V / V vs I / mA graph matching p19.jpg
    s += '<rect x="282" y="20" width="342" height="296" rx="10" fill="#fff" stroke="#e4dccd" />';
    var ox = 330, gxMax = 602, oy = 278, gyTop = 48;
    var sx = function (imA) { return ox + (imA / 450) * (gxMax - ox); };
    var sy = function (v) { return oy - (v / 1.85) * (oy - gyTop); };
    // Major grid
    [100, 200, 300, 400].forEach(function (t) {
      var x = sx(t).toFixed(1);
      s += '<line x1="' + x + '" y1="' + gyTop + '" x2="' + x + '" y2="' + oy + '" stroke="#ece4d6" stroke-width="1" />';
      s += '<text x="' + x + '" y="' + (oy + 15) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#111">' + t + '</text>';
    });
    [0.4, 0.8, 1.2, 1.6].forEach(function (v) {
      var y = sy(v).toFixed(1);
      s += '<line x1="' + ox + '" y1="' + y + '" x2="' + gxMax + '" y2="' + y + '" stroke="#ece4d6" stroke-width="1" />';
      s += '<text x="' + (ox - 6) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#111">' + v.toFixed(1) + '</text>';
    });
    s += '<text x="' + (ox - 6) + '" y="' + (oy + 14) + '" text-anchor="end" font-size="11" fill="#3d4757">0</text>';
    // Axes
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="612" y2="' + oy + '" stroke="#1c1c1c" stroke-width="2" marker-end="url(#arrFlow)" />';
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="36" stroke="#1c1c1c" stroke-width="2" marker-end="url(#arrFlow)" />';
    s += '<text x="338" y="48" font-family="Times New Roman,serif" font-size="13" font-style="italic" font-weight="bold" fill="#111">V / V</text>';
    s += '<text x="614" y="268" text-anchor="end" font-family="Times New Roman,serif" font-size="12.5" font-style="italic" font-weight="bold" fill="#111">I / mA</text>';
    // Extrapolation dashed line (0..min(Isc,450)) & solid measured segment [60..340]
    var iEndEx = Math.min(res.Isc_mA, 450);
    var vEndEx = Math.max(0, p.E - (iEndEx / 1000) * p.r);
    s += '<line x1="' + ox + '" y1="' + sy(p.E).toFixed(1) + '" x2="' + sx(iEndEx).toFixed(1) + '" y2="' + sy(vEndEx).toFixed(1) + '" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="5 3" />';
    var iL = Math.min(60, iEndEx), iR = Math.min(340, iEndEx);
    if (iR > iL) {
      s += '<line x1="' + sx(iL).toFixed(1) + '" y1="' + sy(p.E - (iL / 1000) * p.r).toFixed(1) + '" x2="' + sx(iR).toFixed(1) + '" y2="' + sy(p.E - (iR / 1000) * p.r).toFixed(1) + '" stroke="#163a86" stroke-width="2.8" />';
    }
    // y-intercept & slope annotations
    s += '<circle cx="' + ox + '" cy="' + sy(p.E).toFixed(1) + '" r="4" fill="#0f766e" />';
    s += '<text x="610" y="54" text-anchor="end" font-size="11.5" font-weight="800" fill="#12326e">ε = ' + H.fmtFixed(p.E, 1) + ' V · slope = −' + H.fmtFixed(p.r, 1) + ' Ω</text>';
    // Active point + crosshair
    var px = sx(res.ImA), py = sy(res.V);
    s += '<line x1="' + ox + '" y1="' + py.toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + py.toFixed(1) + '" stroke="#d97706" stroke-dasharray="3 2" stroke-width="1.3" />';
    s += '<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + oy + '" stroke="#d97706" stroke-dasharray="3 2" stroke-width="1.3" />';
    s += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5.5" fill="#d97706" stroke="#fff" stroke-width="2" />';
    var lblAnc = res.ImA > 280 ? "end" : "start";
    var lblX = res.ImA > 280 ? px - 10 : px + 10;
    s += '<text x="' + lblX.toFixed(1) + '" y="' + Math.max(72, py - 10).toFixed(1) + '" text-anchor="' + lblAnc + '" font-size="11.5" font-weight="800" fill="#b42318" stroke="#fff" stroke-width="3" paint-order="stroke">(' + Math.round(res.ImA) + ' mA, ' + H.fmtFixed(res.V, 2) + ' V)</text>';
    return s;
  };

  READOUTS.q56 = function (res, p, H) {
    var status = 'I = ' + Math.round(res.ImA) + ' mA · V = ' + H.fmtFixed(res.V, 2) + ' V (y-intercept ε = ' + H.fmtFixed(p.E, 1) + ' V)';
    var bars = H.barRow("Terminal voltage V", (res.V / 2.0) * 100, H.fmtFixed(res.V, 2) + " V", "blue") +
               H.barRow("Lost volts (Ir)", ((p.E - res.V) / 2.0) * 100, H.fmtFixed(p.E - res.V, 2) + " V", "amber");
    var eq = '<div><i>V</i> = ε − <i>Ir</i> = ' + H.fmtFixed(p.E, 1) + ' − (' + H.fmtFixed(res.IA, 2) + ')(' + H.fmtFixed(p.r, 1) + ') = <b>' + H.fmtFixed(res.V, 2) + ' V</b></div>' +
             '<div class="eq-sub">Printed line passes (100 mA, 1.2 V) &amp; (300 mA, 0.4 V) ⇒ ε = 1.6 V, r = 4.0 Ω.</div>';
    return { status: status, statusCls: res.ImA === 0 ? "warn" : "ok", bars: bars, eq: eq };
  };

  // ------------------------------------------------------------------ q57
  SOLVERS.q57 = function (p) {
    var Req6V = (p.R * p.Rv) / (p.R + p.Rv);
    if (!p.modeB) {
      var Rbr = p.R + p.Ra;
      var Rext = (Rbr * p.Rv) / (Rbr + p.Rv);
      var Ibatt = p.E / (Rext + p.r);
      var Vread = Ibatt * Rext;
      var IA = Vread / Rbr;
      var IV = Vread / p.Rv;
      return {
        modeB: false, Req6V: Req6V, Ibatt: Ibatt, Vread: Vread, IA: IA, I6: IA, IV: IV,
        V6: IA * p.R, VA: IA * p.Ra, Vr: Ibatt * p.r
      };
    }
    var IbattB = p.E / (Req6V + p.Ra + p.r);
    var VreadB = IbattB * Req6V;
    return {
      modeB: true, Req6V: Req6V, Ibatt: IbattB, Vread: VreadB, IA: IbattB,
      I6: VreadB / p.R, IV: VreadB / p.Rv, V6: VreadB, VA: IbattB * p.Ra, Vr: IbattB * p.r
    };
  };

  SVGS.q57 = function (res, p, H) {
    var s = "";
    // Exact p20.jpg: top 24V (+ left, - right); mid branch & bottom V branch (Fig a across 6Ω+A; Fig b across 6Ω only)
    s += H.wire(108, 62, 532, 62) + H.wire(108, 62, 108, 262) + H.wire(532, 62, 532, 162);
    s += H.wire(108, 162, 532, 162);
    var ref57 = Math.max(res.Ibatt, 3.0);
    s += H.currPath("M 307 62 L 108 62 L 108 162", res.Ibatt, ref57, "#2563eb");

    if (!p.modeB) {
      s += H.wire(108, 262, 532, 262) + H.wire(532, 162, 532, 262);
      s += H.currPath("M 108 162 L 532 162", res.IA, ref57, "#0f766e");
      s += H.currPath("M 108 162 L 108 262 L 532 262 L 532 162", res.IV, ref57, "#d97706");
      s += H.currPath("M 532 162 L 532 62 L 333 62", res.Ibatt, ref57, "#2563eb");
      s += H.dot(108, 162) + H.dot(532, 162);
      s += H.resH(236, 162, 70, p.R + " Ω", "V₆ = " + H.fmtFixed(res.V6, 2) + " V", "#0f766e");
      s += H.meterEl(412, 162, "A", H.fmtFixed(res.IA, 2) + " A", "#0f766e", "top");
      s += H.meterEl(320, 262, "V", H.fmtFixed(res.Vread, 1) + " V", "#163a86", "bottom");
      if (p.showFlow) {
        s += H.flowArrow(108, 86, 108, 134, H.fmtFixed(res.Ibatt, 2) + " A");
        s += H.flowArrow(486, 262, 518, 262, "I_V " + H.fmtFixed(res.IV, 2) + "A");
      }
      s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">Fig a: V reads (6 Ω + A) = ' + H.fmtFixed(res.Vread, 1) + ' V ⇒ V_A = ' + H.fmtFixed(res.VA, 2) + ' V ⇒ R_A = ' + H.fmtFixed(p.Ra, 2) + ' Ω</text>';
    } else {
      s += H.wire(108, 262, 346, 262) + H.wire(346, 162, 346, 262);
      s += H.currPath("M 108 162 L 346 162", res.I6, ref57, "#0f766e");
      s += H.currPath("M 108 162 L 108 262 L 346 262 L 346 162", res.IV, ref57, "#d97706");
      s += H.currPath("M 346 162 L 532 162 L 532 62 L 333 62", res.IA, ref57, "#2563eb");
      s += H.dot(108, 162) + H.dot(346, 162);
      s += H.resH(228, 162, 68, p.R + " Ω", "I₆ = " + H.fmtFixed(res.I6, 2) + " A", "#0f766e");
      s += H.meterEl(228, 262, "V", H.fmtFixed(res.Vread, 1) + " V", "#163a86", "bottom");
      s += H.meterEl(444, 162, "A", H.fmtFixed(res.IA, 2) + " A", "#2563eb", "top");
      if (p.showFlow) {
        s += H.flowArrow(108, 86, 108, 134, H.fmtFixed(res.Ibatt, 2) + " A");
        s += H.flowArrow(274, 262, 326, 262, "I_V = " + H.fmtFixed(res.IV, 2) + " A");
      }
      s += '<text x="320" y="324" text-anchor="middle" font-size="12" font-weight="800" fill="#12326e">Fig b: I_A = I₆ + I_V = ' + H.fmtFixed(res.IA, 2) + ' A ⇒ R_V = ' + Math.round(p.Rv) + ' Ω, r = ' + H.fmtFixed(p.r, 3) + ' Ω</text>';
    }
    s += H.cellH(320, 62, null, 1);
    s += '<text x="320" y="31" text-anchor="middle" font-family="Times New Roman,serif" font-size="14" font-weight="bold" fill="#111">' + p.E + ' V (r = ' + H.fmtFixed(p.r, 3) + ' Ω)</text>';
    return s;
  };

  READOUTS.q57 = function (res, p, H) {
    var status = (res.modeB ? "Fig b: V = " + H.fmtFixed(res.Vread, 1) + " V · A = " + H.fmtFixed(res.IA, 2) + " A"
                            : "Fig a: V = " + H.fmtFixed(res.Vread, 1) + " V · A = " + H.fmtFixed(res.IA, 2) + " A");
    var bars = H.barRow("V_6Ω (6 Ω resistor)", (res.V6 / p.E) * 100, H.fmtFixed(res.V6, 2) + " V", "teal") +
               H.barRow("V_A (Ammeter drop)", (res.VA / 4) * 100, H.fmtFixed(res.VA, 2) + " V", "amber") +
               H.barRow("V_r (Battery lost volts)", (res.Vr / 4) * 100, H.fmtFixed(res.Vr, 2) + " V", "blue");
    var eq = '<div><i>R</i><sub>6∥V</sub> = ' + H.fmtFixed(res.Req6V, 2) + ' Ω &nbsp;|&nbsp; <i>I</i><sub>V</sub> = ' + H.fmtFixed(res.IV, 3) + ' A &nbsp;|&nbsp; <i>V</i><sub>A</sub> = ' + H.fmtFixed(res.VA, 2) + ' V &nbsp;|&nbsp; <i>V</i><sub>r</sub> = ' + H.fmtFixed(res.Vr, 2) + ' V</div>' +
             '<div class="eq-sub">Printed Q57 answers: (a) 21.6 V, (b) R_A = 0.5 Ω, (c)(ii) R_V = 360 Ω, (iii) r = 0.156 Ω.</div>';
    return { status: status, statusCls: res.modeB ? "warn" : "ok", bars: bars, eq: eq };
  };
})();
