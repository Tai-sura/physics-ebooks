/**
 * Interactive graphics for this book, opened from a question's graphic button.
 * Build them from the shared kit; house rules are in docs/03-authoring-style.md.
 *
 * q1 is the question's own figure (force above the door, pointing away from the hinge); p1 is the
 * unchanged copy of the summary panel's picture, held for the page-1 play button. (The mathematics
 * template's marble example that shipped here by mistake was removed; nothing of it is left.)
 */

import { C, S, T, H, scene, clear, sector, tabs, slider, readout, question, buttonRow } from "../../engine/widgets/kit.js";

const J_D = 2;          // m, the printed distance from the hinge to the force
const J_F0 = 20;        // N, the printed force
const PX_PER_N = 4.8;   // drawing scale for the force vectors

/* ---------------- Q1: the question's own printed figure ----------------
 *
 * Follow pages/p01.jpg, question 1, not the summary panel above it: that figure has the hinge P
 * on the RIGHT and the 20 N force acting at the free edge A on the LEFT, pointing UP AND TO THE
 * LEFT. The angle theta is measured between the door's line carried on past A (drawn dashed)
 * and the force, so the force leans AWAY from the hinge and ABOVE the door.
 *
 * The moment arm is still 2 sin(theta): the perpendicular from the hinge onto the force's line
 * of action, whose foot lies BELOW the door because the line is carried back down through A.
 * What changes with the direction is the sense: lifting the free edge turns the door CLOCKWISE
 * seen from above, so play swings it by +30 deg (screen clockwise) and A rises. The sense label
 * is still computed from the drawn vectors (r x F), never written by hand.
 */
function jq1(root) {
  const CW = 620, CH = 430;
  const XA = 230, YA = 250, XO = 490;   // A and O on the door line; 260 px is the printed 2 m
  const XC = 560;                        // fixed reading column, top right
  const svg = scene(CW, CH);
  const fS = slider({ label: "force F (N)", min: 10, max: 40, step: 1, value: J_F0,
    fmt: (v) => v.toFixed(0) + " N", play: false });
  const tS = slider({ label: "angle \u03B8 (degrees)", min: 0, max: 90, step: 1, value: 30,
    fmt: (v) => v.toFixed(0) + "\u00B0", play: false });
  const r = readout();

  /* ---- the swing: the door turns about the hinge and comes back ----
   * Timed by the torque, not a fixed timer: a door of moment of inertia I kicked by a moment
   * tau sweeps an angle A in t = sqrt(2 A I / tau). I = 14 kg m^2 keeps the printed case near
   * 0.7 s; the time is clamped to 0.35-1.6 s so the ends stay watchable.
   */
  let phi = 0;                    // live rotation, degrees; +phi is clockwise on screen, so A rises
  let raf = 0;                    // the running requestAnimationFrame id, 0 when idle
  const SWING = 30;               // degrees, as asked
  const INERTIA = 14.0;           // kg m^2, see above
  const spin = () => {
    const tauNow = fS.get() * J_D * Math.sin((tS.get() * Math.PI) / 180);
    if (tauNow < 0.05) return;                      // no moment: the door cannot turn
    if (raf) cancelAnimationFrame(raf);
    const arc = (SWING * Math.PI) / 180;
    const tSwing = Math.max(350, Math.min(1600, 1000 * Math.sqrt((2 * arc * INERTIA) / tauNow)));  // ms
    const hold = 150;                                                                             // ms
    const total = 2 * tSwing + hold;
    const t0 = performance.now();
    const step = (now) => {
      const ms = Math.min(total, now - t0);
      let k;
      if (ms <= tSwing) k = ms / tSwing;
      else if (ms <= tSwing + hold) k = 1;
      else k = 1 - (ms - tSwing - hold) / tSwing;
      k = Math.max(0, Math.min(1, k));
      k = k * k * (3 - 2 * k);        // smooth ease in and out
      phi = SWING * k;
      render();
      raf = ms < total ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };

  const playBtn = H("button", { type: "button", onclick: () => spin() }, ["\u25B6 play 30\u00B0 swing"]);
  const playRow = H("div", { class: "g-btns" }, [playBtn]);

  root.append(
    question("A 20 N force acts on a door 2 m from the hinge, at an angle \u03B8 to the door. Find the torque, then the torque when \u03B8 is 45\u00B0 and when the force is along the door.", [
      "Moment about the hinge: $\\tau = F d \\sin\\theta$",
      "Only the part perpendicular to the door turns it: $F\\sin\\theta$",
      "Along the door the moment arm is 0, so $\\tau = 0$",
    ]),
    playRow,
    svg,
    fS.el, tS.el,
    buttonRow([
      ["\u03B8 = 30\u00B0", () => { fS.set(J_F0); tS.set(30); }],
      ["\u03B8 = 45\u00B0", () => { fS.set(J_F0); tS.set(45); }],
      ["\u03B8 = 0\u00B0", () => { fS.set(J_F0); tS.set(0); }],
    ]),
    r.el,
  );

  const render = () => {
    clear(svg);
    const F = fS.get(), th = tS.get();
    const rad = (th * Math.PI) / 180;
    const tau = F * J_D * Math.sin(rad);
    const tauOut = Math.abs(tau) < 0.05 ? 0 : tau;   // never print a signed zero
    const L = F * PX_PER_N;                // force arrow length, px
    const ux = -Math.cos(rad), uy = -Math.sin(rad);   // from A, away from the hinge and above the door
    const perp = L * Math.sin(rad);                   // square to the door, upwards
    const along = L * Math.cos(rad);                  // along the door, away from the hinge
    const a = (phi * Math.PI) / 180;

    // every drawing point lives in the door's own frame; the group transform turns it about O,
    // and the labels are placed at rotated anchors but kept upright so they stay readable
    const rp = (x, y) => {
      if (!phi) return [x, y];
      const dx = x - XO, dy = y - YA, c = Math.cos(a), s = Math.sin(a);
      return [XO + dx * c - dy * s, YA + dx * s + dy * c];
    };
    const fit = (p) => [Math.max(26, Math.min(CW - 26, p[0])), Math.max(16, Math.min(CH - 10, p[1]))];
    const put = (x, y, s, attrs) => T(svg, ...fit(rp(x, y)), s, attrs);

    // where the door rests, so the 30 deg it has turned is visible while it is turned
    if (Math.abs(phi) > 0.5) {
      S("rect", { x: XA, y: YA - 6, width: XO - XA, height: 12, fill: "none", stroke: C.grey,
        "stroke-width": 1, "stroke-dasharray": "4 4", "stroke-opacity": 0.55 }, svg);
    }

    const g = S("g", { transform: "rotate(" + phi + " " + XO + " " + YA + ")" }, svg);

    /* ---- the door, seen from above, with its line carried on past the free edge: that dashed
     * run is the line the printed figure measures theta against ---- */
    S("line", { x1: XA - 46, y1: YA, x2: XA, y2: YA, stroke: C.grey, "stroke-width": 1,
      "stroke-dasharray": "3 4" }, g);
    S("rect", { x: XA, y: YA - 6, width: XO - XA, height: 12, fill: C.soft, stroke: C.line, "stroke-width": 2 }, g);
    put((XA + XO) / 2, YA - 12, "d = 2 m", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.line });
    S("circle", { cx: XO, cy: YA, r: 5.5, fill: C.red, stroke: C.red, "stroke-width": 1 }, g);
    T(svg, XO + 10, YA + 6, "O", { "text-anchor": "start", "font-size": 13, "font-weight": 700, fill: C.red });
    T(svg, XO + 10, YA + 21, "hinge", { "text-anchor": "start", "font-size": 10.5, fill: C.grey });
    put(XA + 16, YA - 10, "A", { "text-anchor": "start", "font-size": 13, "font-weight": 700, fill: C.line });

    const tipX = XA + ux * L, tipY = YA + uy * L;

    /* ---- the moment arm: from O, perpendicular onto the force's line of action ----
     * The line runs back down through A, so its foot sits below the door; at theta = 90 it is
     * the free edge itself and the arm lies along the bar, drawn there rather than moved. */
    const tt = (XO - XA) * ux;                       // (O - A) projected on the force line, negative
    const fx = XA + ux * tt, fy = YA + uy * tt;
    const arm = Math.hypot(fx - XO, fy - YA);        // px; = 260 sin(theta)
    if (arm > 4) {
      // the line of action itself, so the foot is visibly on it
      S("line", { x1: XA + ux * (tt - 24), y1: YA + uy * (tt - 24), x2: XA + ux * 24, y2: YA + uy * 24,
        stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
      S("line", { x1: XO, y1: YA, x2: fx, y2: fy, stroke: C.amber, "stroke-width": 2.6,
        "stroke-dasharray": "7 4", "stroke-opacity": 0.92 }, g);
      // the right angle at the foot (skipped when the arm is a few pixels long, where a 10 px
      // square would swamp the little it marks)
      const wnX = (XO - fx) / arm, wnY = (YA - fy) / arm, k = 10;
      if (arm > 20) {
        S("path", { d: "M " + (fx - ux * k) + " " + (fy - uy * k) + " L " + (fx - ux * k + wnX * k) + " " +
          (fy - uy * k + wnY * k) + " L " + (fx + wnX * k) + " " + (fy + wnY * k),
          fill: "none", stroke: C.amber, "stroke-width": 1.3 }, g);
      }
      // near theta = 90 the arm lies on the bar, so its label drops below the bar's middle. A
      // long arm takes its label inside the corner between the arm and the hinge; a short one
      // would land on the "O"/"hinge" labels there, so it goes under the foot instead.
      if (Math.abs(fy - YA) < 0.25 * arm) {
        put((XO + fx) / 2, YA + 36, "d sin\u03B8",
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.amber });
      } else if (arm > 90) {
        put((XO + fx) / 2 - wnY * 13, (YA + fy) / 2 + wnX * 13, "d sin\u03B8",
          { "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: C.amber });
      } else {
        put(fx - 14, fy + 16, "d sin\u03B8",
          { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.amber });
      }
    } else {
      put(XO - 14, YA + 30, "moment arm = 0",
        { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.amber });
    }

    /* ---- the force and its two parts: F sin(theta) lifts the free edge, F cos(theta) runs
     * along the door away from the hinge. A part gets its label only once its arrow is long
     * enough to own it; below that the labels would pile onto "A" ---- */
    if (perp > 8) {
      S("line", { x1: XA, y1: YA, x2: XA, y2: YA - perp, stroke: C.blue, "stroke-width": 2,
        "stroke-dasharray": "6 4", "marker-end": "url(#arr-" + svg.dataset.uid + ")" }, g);
      if (perp > 24) {
        put(XA + 10, YA - perp / 2, "F sin\u03B8",
          { "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: C.blue });
      }
    }
    if (along > 8) {
      S("line", { x1: XA, y1: YA, x2: XA - along, y2: YA, stroke: C.green, "stroke-width": 2,
        "stroke-dasharray": "6 4", "marker-end": "url(#arrGreen-" + svg.dataset.uid + ")" }, g);
      if (along > 34) {
        put(XA - along / 2, YA + 16, "F cos\u03B8",
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.green });
      }
    }
    S("line", { x1: XA, y1: YA, x2: tipX, y2: tipY, stroke: C.red, "stroke-width": 3,
      "marker-end": "url(#arrRed-" + svg.dataset.uid + ")" }, g);
    // the label sits just off the arrowhead on the side away from the door
    put(tipX + Math.sin(rad) * 18, tipY - Math.cos(rad) * 18, "F = " + F.toFixed(0) + " N",
      { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.red });

    /* ---- the angle between the door's line and the force, at A ----
     * only the symbol, as the printed figure writes it: a horizontal "theta = 30 deg" is wider
     * than a 30 deg wedge and would sit on the force arrow once the door starts to turn. Under
     * 12 deg the wedge is too narrow for even that, so the reading column carries the number. */
    if (th > 2) {
      const bis = sector(g, XA, YA, 34, Math.PI, Math.PI + rad, "none", C.amber);
      // inside a wedge narrower than about 25 deg a horizontal glyph touches the force arrow,
      // so the arc alone carries it there and the reading column carries the number
      if (th >= 25) {
        put(XA + 46 * Math.cos(bis), YA + 46 * Math.sin(bis), "\u03B8",
          { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.amber });
      }
    } else {
      put(XA - 6, YA - 12, "\u03B8 = 0\u00B0",
        { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.amber });
    }

    /* ---- which way the door turns, read off r x F (positive z is clockwise on screen) ---- */
    const tz = (XA - XO) * uy - (YA - YA) * ux;
    const turning = Math.abs(tz) > 1e-9;
    const clockwise = tz > 0;
    const sense = !turning ? "no moment" : clockwise ? "clockwise" : "anticlockwise";
    if (turning) {
      // a small arc about O, sweeping the way the door turns, its head at the far end
      const r0 = 30, a0 = ((clockwise ? 200 : 250) * Math.PI) / 180, a1 = ((clockwise ? 250 : 200) * Math.PI) / 180;
      S("path", { d: "M " + (XO + r0 * Math.cos(a0)) + " " + (YA + r0 * Math.sin(a0)) +
        " A " + r0 + " " + r0 + " 0 0 " + (clockwise ? 1 : 0) + " " +
        (XO + r0 * Math.cos(a1)) + " " + (YA + r0 * Math.sin(a1)),
        fill: "none", stroke: C.red, "stroke-width": 1.8, "marker-end": "url(#arrRed-" + svg.dataset.uid + ")" }, svg);
    }

    /* ---- the play control: a real button, so it works with a mouse, a finger and the keyboard ---- */
    const canPlay = tau >= 0.05;                  // tau = 0 means no moment: nothing to play
    playBtn.disabled = !canPlay;
    /* the shared sheet gives every button cursor:pointer and has no :disabled override, so a
     * disabled play would still show a hand and read as clickable; set it per state here
     * rather than touching engine/styles.css */
    playBtn.style.cursor = canPlay ? "pointer" : "default";
    playBtn.title = canPlay
      ? "swing the door 30\u00B0 about the hinge; the bigger the torque, the faster"
      : "no moment: the door cannot turn";

    /* ---- the reading column, top right, clear of the drawing ---- */
    const col = (y, s, color, size) =>
      T(svg, XC, y, s, { "text-anchor": "middle", "font-size": size, "font-weight": 700, fill: color });
    col(66, "F = " + F.toFixed(0) + " N", C.red, 13);
    col(96, "\u03B8 = " + th.toFixed(0) + "\u00B0", C.amber, 13);
    col(126, "d = 2 m", C.grey, 12);
    col(156, "arm = " + (J_D * Math.sin(rad)).toFixed(2) + " m", C.amber, 12);
    col(190, "\u03C4 = " + tauOut.toFixed(1) + " N m", C.blue, 16);
    col(218, sense, C.grey, 11.5);

    /* ---- the reading row ---- */
    const latex = "\\tau = F d \\sin\\theta = " + F.toFixed(0) + "\\times 2\\times\\sin " + th.toFixed(0) +
      "^\\circ = " + tauOut.toFixed(1) + "\\ \\text{N m}";
    let caption;
    if (th === 0) {
      caption = "The force lies along the door's line, so its line of action runs straight through the hinge: the moment arm is zero and the door cannot turn (\u03C4 = 0), so the play button is off.";
    } else if (th === 90) {
      caption = "The force is square to the door: the whole of it turns the door and the moment arm is the full 2 m, so \u03C4 = 2F = " + tau.toFixed(1) + " N m. Press play: the bigger the torque, the faster the door swings.";
    } else {
      caption = "Only F sin\u03B8 turns the door; it acts 2 m from the hinge, so \u03C4 = F d sin\u03B8 = " + tauOut.toFixed(1) +
        " N m. The F cos\u03B8 part runs along the door and has no moment arm. The force lifts the free edge A, so the door turns clockwise. Press play: the bigger the torque, the faster the swing.";
    }
    r.set(latex, true, caption, { yes: "live readings" });
  };

  [fS, tS].forEach((s) => s.on(render));
  render();
}

/* ---------------- Page 1: the summary panel's own picture, swept through 0-360 degrees --------
 *
 * The printed summary panel at the top of page 1 draws the hinge O on the RIGHT (red dot) and
 * the force hanging BELOW the door at A, with theta measured from the door towards O: the right
 * panel is theta = 0 (force along the door, towards the hinge, moment arm 0) and the left panel is
 * theta = 90 (force square to the door, moment arm the full d). Measured on pages/p01.jpg the red
 * arrows run (+3,+115) px, (+58,+92) px and (+123,-3) px, i.e. straight down, down-towards-O and
 * along the door towards O - this widget keeps that convention and now lets theta run right round,
 * 0-360 deg, so the reader can see the force go below, behind and above the door.
 *
 * Over the whole turn the signed moment is F d sin(theta): positive (anticlockwise) while the force
 * is on the A side, negative (clockwise) once it swings round past 180 deg, and zero at 0/180/360
 * where its line of action runs through the hinge. The swing always follows that sign, so play
 * turns the door the way the moment would, and the button is off where the moment vanishes.
 *
 * The layout is sized for the swing as well as the still picture: turning the whole figure 30 deg
 * about O sweeps every drawn point round O, so O sits near the middle of a 670 x 580 frame and the
 * door is 210 px with the force at most 152 px long (scale 3.8). That way the largest force stays
 * inside the frame at every angle, during the swing too. (Checked for 36 angles at F = 40 N with
 * the swing running: no pixel leaves the frame.)
 */
const AX = 170, EY = 290;   // A is where the force acts, on the left
const OX = 380;             // O is the hinge, on the right (as the printed figure has it)
const CX = 600;             // the fixed reading column, top right
const P1_PX_PER_N = 3.8;    // p1's own force scale (the question's widget keeps 4.8)

function jp1(root) {
  const CW = 670, CH = 580;
  const svg = scene(CW, CH);
  const fS = slider({ label: "force F (N)", min: 10, max: 40, step: 1, value: J_F0,
    fmt: (v) => v.toFixed(0) + " N", play: false });
  const tS = slider({ label: "angle \u03B8 (degrees)", min: 0, max: 360, step: 1, value: 30,
    fmt: (v) => v.toFixed(0) + "\u00B0", play: false });
  const r = readout();

  /* ---- the swing: the door turns about the hinge and comes back ----
   * Timed by the moment, not by a fixed timer: a door of moment of inertia I kicked by a moment
   * tau sweeps an angle A in t = sqrt(2 A I / |tau|), so the same 30 deg takes longer at a small F
   * or a small theta. I = 14 kg m^2 keeps the printed case near 0.7 s; clamped to 0.35-1.6 s so
   * the ends stay watchable. The direction follows the sign of the moment, and at tau = 0 (force
   * along the door, line of action through the hinge) the door cannot turn at all.
   */
  let phi = 0;                      // live rotation, degrees; negative swings the free end A down
  let raf = 0;                      // the running requestAnimationFrame id, 0 when idle
  const SWING = 30;                 // degrees, as asked
  const INERTIA = 14.0;             // kg m^2, see above
  const spin = () => {
    const th0 = (tS.get() * Math.PI) / 180;
    const tauNow = fS.get() * J_D * Math.sin(th0);
    if (Math.abs(tauNow) < 0.05) return;            // no moment: the door cannot turn
    if (raf) cancelAnimationFrame(raf);
    // screen sense: with A left of O, a downward force turns the door anticlockwise (A drops),
    // an upward one clockwise (A rises)
    const dir = Math.sin(th0) > 0 ? -1 : 1;
    const arc = (SWING * Math.PI) / 180;
    const tSwing = Math.max(350, Math.min(1600, 1000 * Math.sqrt((2 * arc * INERTIA) / Math.abs(tauNow))));
    const hold = 150;                                                                             // ms
    const total = 2 * tSwing + hold;
    const t0 = performance.now();
    const step = (now) => {
      const ms = Math.min(total, now - t0);
      let k;
      if (ms <= tSwing) k = ms / tSwing;
      else if (ms <= tSwing + hold) k = 1;
      else k = 1 - (ms - tSwing - hold) / tSwing;
      k = Math.max(0, Math.min(1, k));
      k = k * k * (3 - 2 * k);        // smooth ease in and out
      phi = dir * SWING * k;
      render();
      raf = ms < total ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
  };

  const playBtn = H("button", { type: "button", onclick: () => spin() }, ["\u25B6 play 30\u00B0 swing"]);
  const playRow = H("div", { class: "g-btns" }, [playBtn]);

  root.append(
    question("A 20 N force acts on a door 2 m from the hinge, at an angle \u03B8 to the door. Find the torque, then the torque when \u03B8 is 45\u00B0 and when the force is along the door.", [
      "Moment about the hinge: $\\tau = F d \\sin\\theta$",
      "Only the part perpendicular to the door turns it: $F\\sin\\theta$",
      "Along the door the moment arm is 0, so $\\tau = 0$",
    ]),
    playRow,
    svg,
    fS.el, tS.el,
    buttonRow([
      ["\u03B8 = 30\u00B0", () => { fS.set(J_F0); tS.set(30); }],
      ["\u03B8 = 45\u00B0", () => { fS.set(J_F0); tS.set(45); }],
      ["\u03B8 = 0\u00B0", () => { fS.set(J_F0); tS.set(0); }],
    ]),
    r.el,
  );

  const render = () => {
    clear(svg);
    const F = fS.get(), th = tS.get();
    const rad = (th * Math.PI) / 180;
    const sinT = Math.sin(rad), cosT = Math.cos(rad);
    const tau = F * J_D * sinT;                      // signed: the sign is the sense, see below
    const L = F * P1_PX_PER_N;                       // force arrow length, px
    const ux = cosT, uy = sinT;                      // from A, along the door towards O and below it
    const perp = L * sinT;                           // square to the door, signed (below is +)
    const along = L * cosT;                          // along the door, signed (towards O is +)
    const a = (phi * Math.PI) / 180;
    /* sin(360 deg) comes back as a tiny negative number, which would print as "-0.0"; anything that
     * small is simply zero, and it must not carry a sign */
    const tauOut = Math.abs(tau) < 0.05 ? 0 : tau;
    /* the explanatory labels (the two parts and the moment arm) fade out while the door is turning,
     * so the moving figure is not crossed by text; the numbers stay in the reading column */
    const fade = Math.max(0, 1 - Math.abs(phi) / 1.2);
    const showParts = fade > 0.05;

    // every drawing point lives in the door's own frame; the group transform turns it about O,
    // and the labels are placed at rotated anchors but kept upright so they stay readable
    const rp = (x, y) => {
      if (!phi) return [x, y];
      const dx = x - OX, dy = y - EY, c = Math.cos(a), s = Math.sin(a);
      return [OX + dx * c - dy * s, EY + dx * s + dy * c];
    };
    const fit = (p) => [Math.max(26, Math.min(CW - 26, p[0])), Math.max(16, Math.min(CH - 10, p[1]))];
    const put = (x, y, s, attrs) => T(svg, ...fit(rp(x, y)), s, attrs);

    // where the door rests, so the 30 deg it has turned is visible while it is turned
    if (Math.abs(phi) > 0.5) {
      S("rect", { x: AX, y: EY - 6, width: OX - AX, height: 12, fill: "none", stroke: C.grey,
        "stroke-width": 1, "stroke-dasharray": "4 4", "stroke-opacity": 0.55 }, svg);
    }

    const g = S("g", { transform: "rotate(" + phi + " " + OX + " " + EY + ")" }, svg);

    /* ---- the door, seen from above: A on the left, the hinge O on the right ---- */
    S("rect", { x: AX, y: EY - 6, width: OX - AX, height: 12, fill: C.soft, stroke: C.line, "stroke-width": 2 }, g);
    put((AX + OX) / 2, EY - 12, "d = 2 m", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.line });
    S("circle", { cx: OX, cy: EY, r: 5.5, fill: C.red, stroke: C.red, "stroke-width": 1 }, g);
    T(svg, OX + 10, EY + 6, "O", { "text-anchor": "start", "font-size": 13, "font-weight": 700, fill: C.red });
    T(svg, OX + 10, EY + 21, "hinge", { "text-anchor": "start", "font-size": 10.5, fill: C.grey });
    put(AX - 10, EY - 2, "A", { "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: C.line });

    const tipX = AX + ux * L, tipY = EY + uy * L;

    /* ---- the moment arm: from O, perpendicular onto the force's line of action ----
     * The foot is where the perpendicular lands; at 0, 180 and 360 deg it is O itself (the line of
     * action runs through the hinge), at 90 and 270 deg it is A (the arm lies along the door). */
    const tt = (OX - AX) * ux;                       // (O - A) projected on the force line
    const fx = AX + ux * tt, fy = EY + uy * tt;
    const arm = Math.hypot(fx - OX, fy - EY);
    if (arm > 4) {
      // the line of action itself, so the foot is visibly on it
      const t0 = Math.min(0, tt) - 24, t1 = Math.max(0, tt) + 24;
      S("line", { x1: AX + ux * t0, y1: EY + uy * t0, x2: AX + ux * t1, y2: EY + uy * t1,
        stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
      // starts at O, never moved: at 90/270 deg this lies along the door, which is correct
      S("line", { x1: OX, y1: EY, x2: fx, y2: fy, stroke: C.amber, "stroke-width": 2.6,
        "stroke-dasharray": "7 4", "stroke-opacity": 0.92 }, g);
      // the right angle at the foot, skipped when the arm is only a few pixels long
      const wnX = (OX - fx) / arm, wnY = (EY - fy) / arm, k = 10;
      if (arm > 20) {
        S("path", { d: "M " + (fx - ux * k) + " " + (fy - uy * k) + " L " + (fx - ux * k + wnX * k) + " " +
          (fy - uy * k + wnY * k) + " L " + (fx + wnX * k) + " " + (fy + wnY * k),
          fill: "none", stroke: C.amber, "stroke-width": 1.3 }, g);
      }
      // the arm's label: below the bar when the arm lies on it, inside the corner between the arm
      // and the hinge when it is long, and under the foot when it is short. It fades out while the
      // door is turning (see `fade`), so the moving figure stays clean
      if (showParts && Math.abs(fy - EY) < 0.25 * arm) {
        put((OX + fx) / 2, EY + 36, "d sin\u03B8",
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.amber, "fill-opacity": fade });
      } else if (showParts && arm > 130) {
        const nx = -(fy - EY) / arm, ny = (fx - OX) / arm;
        put((OX + fx) / 2 + nx * 13, (EY + fy) / 2 + ny * 13, "d sin\u03B8",
          { "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: C.amber, "fill-opacity": fade });
      } else if (showParts) {
        put(fx - 14, fy > EY ? fy + (arm < 130 ? 30 : 16) : fy - (arm < 130 ? 24 : 10), "d sin\u03B8",
          { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.amber, "fill-opacity": fade });
      }
    } else {
      put(OX - 14, EY + 46, "moment arm = 0",
        { "text-anchor": "end", "font-size": 11, "font-weight": 700, fill: C.amber });
    }

    /* ---- the force and its two parts ----
     * Both parts are signed: past 90 deg F sin(theta) points up and past 180 deg F cos(theta)
     * points away from the hinge, which is what the drawing has to show. */
    if (Math.abs(perp) > 8) {
      S("line", { x1: AX, y1: EY, x2: AX, y2: EY + perp, stroke: C.blue, "stroke-width": 2,
        "stroke-dasharray": "6 4", "marker-end": "url(#arr-" + svg.dataset.uid + ")" }, g);
      if (showParts && Math.abs(perp) > 24) {
        put(AX + 10, EY + perp / 2, "F sin\u03B8",
          { "text-anchor": "start", "font-size": 11, "font-weight": 700, fill: C.blue, "fill-opacity": fade });
      }
    }
    if (Math.abs(along) > 8) {
      S("line", { x1: AX, y1: EY, x2: AX + along, y2: EY, stroke: C.green, "stroke-width": 2,
        "stroke-dasharray": "6 4", "marker-end": "url(#arrGreen-" + svg.dataset.uid + ")" }, g);
      // drawn on the bar's own line (as the printed right panel draws F), so its label goes above
      // the bar where the theta arc cannot reach it
      if (showParts && Math.abs(along) > 34) {
        put(AX + along / 2, EY - 30, "F cos\u03B8",
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.green, "fill-opacity": fade });
      }
    }
    S("line", { x1: AX, y1: EY, x2: tipX, y2: tipY, stroke: C.red, "stroke-width": 3,
      "marker-end": "url(#arrRed-" + svg.dataset.uid + ")" }, g);
    /* the label sits off the arrowhead, offset square to the arrow and anchored outward along that
     * offset, so it clears the shaft at every angle of the turn; if that side would run off the
     * canvas (the force points left, so the tip is near the left edge) it goes on the other side */
    const fnx = -uy, fny = ux;
    const F_W = 70;                            // generous width of "F = nn N" at 12 px bold
    const place = (sign) => {
      const nx = fnx * sign, ny = fny * sign;
      const ax = tipX + nx * 26;
      const anchor = nx > 0.3 ? "start" : nx < -0.3 ? "end" : "middle";
      const left = anchor === "start" ? ax : anchor === "end" ? ax - F_W : ax - F_W / 2;
      const right = anchor === "start" ? ax + F_W : anchor === "end" ? ax : ax + F_W / 2;
      return { ax, ay: tipY + ny * 26, anchor, fits: left > 8 && right < CW - 8 };
    };
    const fl = place(1).fits ? place(1) : place(-1);
    put(fl.ax, fl.ay, "F = " + F.toFixed(0) + " N",
      { "text-anchor": fl.anchor, "font-size": 12, "font-weight": 700, fill: C.red });

    /* ---- the angle between the door and the force, at A, swept through the full turn ---- */
    if (th > 2) {
      const r0 = 34;
      const x1 = AX + r0 * Math.cos(rad), y1 = EY + r0 * Math.sin(rad);
      S("path", { d: "M " + (AX + r0) + " " + EY + " A " + r0 + " " + r0 + " 0 " +
        (rad > Math.PI ? 1 : 0) + " 1 " + x1 + " " + y1,
        fill: "none", stroke: C.amber, "stroke-width": 1.5, "stroke-opacity": 0.85 }, g);
      // the glyph sits at the middle of the swept angle; it is dropped where that middle falls on
      // the door itself (angles near 0 and 360 deg), where it would sit on the bar
      const bis = rad / 2;
      const onDoor = Math.abs(Math.sin(bis)) < 0.35;
      if (!onDoor && th <= 90) {
        put(AX + 46 * Math.cos(bis), EY + 46 * Math.sin(bis), "\u03B8",
          { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.amber });
      }
    } else {
      put(AX + 32, EY + 20, "\u03B8 = 0\u00B0",
        { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.amber });
    }

    /* ---- which way the door turns, read off r x F (positive z is clockwise on screen) ---- */
    const tz = (AX - OX) * uy - (EY - EY) * ux;
    const turning = Math.abs(tz) > 1e-9;
    const clockwise = tz > 0;
    if (turning) {
      const up = "M " + (OX - 30 * 0.342) + " " + (EY - 30 * 0.940) + " A 30 30 0 0 0 " +
        (OX - 30 * 0.342) + " " + (EY + 30 * 0.940);
      const down = "M " + (OX - 30 * 0.342) + " " + (EY + 30 * 0.940) + " A 30 30 0 0 1 " +
        (OX - 30 * 0.342) + " " + (EY - 30 * 0.940);
      S("path", { d: clockwise ? down : up, fill: "none", stroke: C.red, "stroke-width": 1.8,
        "marker-end": "url(#arrRed-" + svg.dataset.uid + ")" }, svg);
    }

    /* ---- the play control: a real button, so it works with a mouse, a finger and the keyboard ---- */
    const canPlay = Math.abs(tau) >= 0.05;        // no moment means nothing to play
    playBtn.disabled = !canPlay;
    /* the shared sheet gives every button cursor:pointer and has no :disabled override, so a
     * disabled play would still show a hand and read as clickable; set it per state here
     * rather than touching engine/styles.css */
    playBtn.style.cursor = canPlay ? "pointer" : "default";
    playBtn.title = canPlay
      ? "swing the door 30\u00B0 about the hinge, the way the moment turns it; the bigger the moment, the faster"
      : "no moment: the force's line of action passes through the hinge, so the door cannot turn";

    /* ---- the reading column, top right, clear of the drawing ---- */
    const sense = !turning ? "no moment" : clockwise ? "clockwise" : "anticlockwise";
    const col = (y, s, color, size) =>
      T(svg, CX, y, s, { "text-anchor": "middle", "font-size": size, "font-weight": 700, fill: color });
    col(66, "F = " + F.toFixed(0) + " N", C.red, 13);
    col(96, "\u03B8 = " + th.toFixed(0) + "\u00B0", C.amber, 13);
    col(126, "d = 2 m", C.grey, 12);
    col(156, "arm = " + (J_D * Math.abs(sinT)).toFixed(2) + " m", C.amber, 12);
    col(190, "\u03C4 = " + tauOut.toFixed(1) + " N m", C.blue, 16);
    col(218, sense, C.grey, 11.5);

    /* ---- the reading row ---- */
    const latex = "\\tau = F d \\sin\\theta = " + F.toFixed(0) + "\\times 2\\times\\sin " + th.toFixed(0) +
      "^\\circ = " + tauOut.toFixed(1) + "\\ \\text{N m}";
    let caption;
    if (arm <= 4) {
      caption = "The force lies along the door's line, so its line of action runs through the hinge: the moment arm is zero and the door cannot turn (\u03C4 = 0), so the play button is off.";
    } else if (Math.abs(th % 180 - 90) < 0.5) {
      caption = "The force is square to the door: the whole of it turns the door and the moment arm is the full 2 m, so \u03C4 = " + tauOut.toFixed(1) + " N m. Press play: the bigger the moment, the faster the door swings.";
    } else if (th > 180) {
      caption = "Past 180\u00B0 the force has swung round to the other side of the door, so \u03C4 = F d sin\u03B8 is negative: the door turns the other way. Only F sin\u03B8 turns it, and the moment arm is still 2|sin\u03B8| = " + (J_D * Math.abs(sinT)).toFixed(2) + " m. Press play: it swings " + sense + ".";
    } else {
      caption = "Only F sin\u03B8 turns the door; it acts 2 m from the hinge, so \u03C4 = F d sin\u03B8 = " + tauOut.toFixed(1) +
        " N m. The F cos\u03B8 part runs along the door and has no moment arm. Press play: the door swings " + sense + ", faster the bigger the moment.";
    }
    r.set(latex, true, caption, { yes: "live readings" });
  };

  [fS, tS].forEach((s) => s.on(render));
  render();
}

/* ---------------- Q2: the moment of a force about a point you can move ----------------
 *
 * The teacher's own brief: pick one of four objects, drag the pivot anywhere (inside the object,
 * on its edge, or right off it), and add up to three forces whose position, direction and size
 * can all be changed. Every force then shows its line of action, the perpendicular arm from P to
 * that line (dashed, with a right angle at the foot), its own moment with the sense in words, and
 * the net moment. Moving P re-solves everything - that is the point of the widget.
 *
 * Nothing is written by hand. With r = point - P, the drawn force vector F and screen y down,
 *   z = r_x F_y - r_y F_x      z > 0 turns clockwise on screen (the same reading q1 uses)
 *   d = |z| / F                tau = F d, sense = z > 0 ? clockwise : anticlockwise
 * The numbers below were read back out of the reader, not worked on paper only:
 *   F = 30 N at d = 0.40 m -> 12.0 N m clockwise;
 *   F = 18 N at d = 0.50 m -> 9.0 N m clockwise;
 *   30 N at 0.40 m against 12 N at 1.00 m -> 12.0 and 12.0, net 0, "balanced - does not turn".
 *
 * The drawing is 620 x 400 with 150 px per metre. The object sits at (232, 190) and never
 * moves; the reading column lives at x = 462..614, clear of it. Point targets are 47 px across
 * at the drawer width an iPad gives (24 viewBox units) so a finger can hold them.
 */
const Q2_W = 620, Q2_H = 400;
let Q2_S = 150;                      // px per metre; every printed case brings its own scale
const Q2_CX = 232, Q2_CY = 190;      // centre of the object
const Q2_COLX = 462;                 // the reading column starts here
const Q2_COL = [C.red, C.blue, C.green];   // F1, F2, F3
const Q2_SUB = ["\u2081", "\u2082", "\u2083"];
const Q2_PIVOT_R = 24, Q2_PT_R = 22, Q2_TIP_R = 22;   // hit radii, viewBox units

/* ---- the six printed cases (a)-(f) on page 2 ----
 *
 * The bar, P and the force of each case are the printed ones, and each case brings its own
 * px-per-metre S, chosen so that tau = F * d_px / S lands on the number in
 * books/jpfm08/solutions.js q2 (checked on paper, then read back out of the reader):
 *   (a) 30 x 0.4                  = 12    anticlockwise
 *   (b) 30 x 0.4 x sin 60         = 10.4  clockwise
 *   (c) 120 x 1.5 x cos 40        = 138   clockwise
 *   (d) 50 x 1 x sin 0            = 0
 *   (e) 6 x 0.4                   = 2.4   clockwise
 *   (f) 20(7+3) sin 70 + 15(3) sin 60 = 227 anticlockwise
 *
 * deg is the screen angle: 0 = +x (right), 90 = +y (down), so a = deg * PI / 180.
 * (d)'s 369.81 / -30 deg is deliberate: cos(-30) * 300 = 259.808 and sin(-30) * 300 = -150 put
 * the line of action exactly through P, so d reads 0.000 rather than 0.001.
 * (e) keeps the sandbox plate and its 150 px/m frame; P = (-0.42, -0.40) m = (169, 130) and the
 * force acts at P + (0.40, 0.30) m = (229, 175), straight down.
 *
 * `ref` says which direction theta is measured from at the force's point: +1 is the rod seen from
 * the force point back towards P (the sandbox default), -1 is the ray from P out to the force
 * point. The printed arcs do not use one convention: (b) marks 60 deg between the rod towards P
 * and the force itself, while (c) marks 130 deg between the rod away from P and the force (and
 * (f)'s second force does the same). Each case therefore carries the reference its own arc uses,
 * so the live theta prints exactly the printed number; sin is the same either way, which is why
 * d = r sin(theta) comes out on the printed value in all six. */
const Q2_CASES = [
  { label: "(a)", S: 700, bar: [[120, 190], [400, 190]], pivot: [400, 190],
    forces: [{ x: 120, y: 190, deg: 90, F: 30 }],
    note: "30 N at 0.4 m from P",
    answer: "\u03C4 = 30 \u00D7 0.4 = 12 N m anticlockwise" },
  { label: "(b)", S: 700, bar: [[120, 250], [400, 250]], pivot: [400, 250],
    forces: [{ x: 120, y: 250, deg: -60, F: 30 }],
    note: "30 N at 0.4 m from P, 60\u00B0 to the bar",
    answer: "\u03C4 = 30 \u00D7 0.4 \u00D7 sin 60\u00B0 = 10.4 N m clockwise" },
  { label: "(c)", S: 220, bar: [[80, 200], [450, 200]], pivot: [80, 200],
    forces: [{ x: 410, y: 200, deg: 130, F: 120, ref: -1, arcOff: 180 }],
    note: "120 N at 1.5 m from P",
    answer: "\u03C4 = 120 \u00D7 1.5 \u00D7 cos 40\u00B0 = 138 N m clockwise" },
  { label: "(d)", S: 300, bar: [[110, 290], [355.746, 117.927]], pivot: [110, 290],
    forces: [{ x: 355.746, y: 117.927, deg: -35, F: 50, ref: -1 }],
    note: "50 N, its line of action passes through P",
    answer: "\u03C4 = 50 \u00D7 1 \u00D7 sin 0\u00B0 = 0" },
  { label: "(e)", S: 150, plate: true, pivot: [169, 130],
    forces: [{ x: 229, y: 175, deg: 90, F: 6 }],
    note: "6 N at 0.4 m from P",
    answer: "\u03C4 = 6 \u00D7 0.4 = 2.4 N m clockwise" },
  { label: "(f)", S: 40, bar: [[40, 200], [440, 200]], pivot: [440, 200],
    forces: [{ x: 40, y: 200, deg: 70, F: 20 }, { x: 320, y: 200, deg: 120, F: 15, ref: -1 }],
    note: "20 N at 10 m and 15 N at 3 m from P",
    answer: "\u03C4 = 20(7+3) sin 70\u00B0 + 15(3) sin 60\u00B0 = 227 N m anticlockwise" },
];

/* 3 significant figures with the trailing zeros dropped, so the live reading reads word for word
 * like the printed answer: 12, 10.4, 138, 0, 2.4, 227, 39, 188. */
const sig3 = (v) => {
  if (!Number.isFinite(v) || Math.abs(v) < 0.0005) return "0";
  const dp = Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v))));
  const s = Math.abs(v).toFixed(dp);
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
};

function jq2(root) {
  const svg = scene(Q2_W, Q2_H);
  svg.style.touchAction = "none";          // dragging inside must not scroll the drawer
  const r = readout();

  /* The four objects. Each is drawn from metres about the centre, with the state it opens in:
   * the pivot where the printed figures put P (the rod's end, the box's corner, the door's
   * hinge, the plate's printed P) and one force to start from. */
  const SHAPES = {
    rod: { name: "rod", pivot: [-0.86, 0], at: [0.55, 0], F: 30 },
    box: { name: "box", pivot: [-0.60, 0.42], at: [0.34, -0.42], F: 30 },
    door: { name: "flat door", pivot: [-0.85, 0], at: [0.60, 0], F: 30 },
    plate: { name: "irregular plate", pivot: [-0.42, -0.40], at: [0.12, 0.22], F: 30 },
  };

  let shape = "rod";
  let caseIdx = -1;                    // >= 0 while a printed case (a)-(f) is showing
  /* the arm layer, on or off. The "r sin(theta)" reading, the coloured dashed arm and the right
   * angle at its foot are one statement, so one button hides all three together; the reading
   * column keeps d, tau and the net either way, and nothing here changes a number. */
  let armShown = true;
  /* the toolbar is built after the first render(), so the button is declared here and the
   * render guards on it instead of reaching into a const that is not initialised yet */
  let armBtn = null;
  let pivot = [0, 0];                  // screen px
  let forces = [];                     // {id, x, y, a, F}: screen px, radians (screen), newtons
  let nextFid = 1;                     // every force carries its own id, so a row's control can
                                       // never act on whatever happens to sit at that index now

  /* the 30 degree swing. The whole picture turns about P, the reading column does not, and the
   * swing is timed by the clock rather than by the moment: the six cases run from 0 to 227 N m,
   * so torque timing would flash (f) past and crawl (e) - it would teach the wrong thing. */
  let phi = 0;                         // live swing angle, degrees; +phi is clockwise on screen
  let swingK = 1;                      // camera zoom about P while swinging (see fitScale)
  let raf = 0;                         // the running requestAnimationFrame id, 0 when idle
  let sceneG = null, ghostG = null;    // the swinging group and the dashed rest outline
  const SWING = 30;                    // degrees, as asked
  const SW_UP = 900, SW_HOLD = 150, SW_DOWN = 900;   // ms

  const X = (m) => Q2_CX + m * Q2_S;
  const Y = (m) => Q2_CY + m * Q2_S;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* An angle is shown to the precision that keeps the picture's own arithmetic readable: a whole
   * degree when it is whole, one decimal when it is not. Case (e) is the reason - the arm reads
   * r = 0.500 m and r sin(theta) = 0.400 m, so theta printed as 127 makes 0.500 sin 127 = 0.399
   * and the three numbers on the drawing no longer multiply back; 126.9 gives 0.4000. The five
   * angles the printed page marks are whole (90, 60, 130, 0, 70, 60) and print unchanged. */
  const degStr = (v) => (Math.abs(v - Math.round(v)) < 0.05 ? v.toFixed(0) : v.toFixed(1)) + "\u00B0";

  /* ---- the objects ---- */
  function drawShape() {
    if (caseIdx >= 0) {                  // a printed case draws its own bar (or the plate)
      const c = Q2_CASES[caseIdx];
      if (c.plate) drawPlate();
      else drawBar(c.bar[0], c.bar[1]);
      return;
    }
    if (shape === "rod") {
      S("rect", { x: X(-0.86), y: Y(-0.055), width: 1.72 * Q2_S, height: 0.11 * Q2_S, rx: 5,
        fill: C.soft, stroke: C.line, "stroke-width": 2 }, svg);
      S("line", { x1: X(-0.86) + 6, y1: Y(0), x2: X(0.86) - 6, y2: Y(0), stroke: C.line,
        "stroke-width": 1, "stroke-opacity": 0.25 }, svg);
    } else if (shape === "box") {
      S("rect", { x: X(-0.6), y: Y(-0.42), width: 1.2 * Q2_S, height: 0.84 * Q2_S, rx: 3,
        fill: C.soft, stroke: C.line, "stroke-width": 2 }, svg);
    } else if (shape === "door") {
      /* the flat door, drawn as a door and not as a second rod: a panel with real thickness
       * (0.34 m against the rod's 0.11 m), an inset panel line, two hinge knuckles straddling
       * its left edge, and a lever handle high on the free edge - high so the force arrow at
       * mid-height stays clear of it. Same object box as the other three (x -0.85..0.85 m,
       * y -0.17..0.17 m), so P, every arm and every moment are unchanged: only the picture
       * got readable. */
      const L = X(-0.85), R = X(0.85), TP = Y(-0.17), BT = Y(0.17), HH = BT - TP;
      S("rect", { x: L, y: TP, width: R - L, height: HH, rx: 3,
        fill: C.soft, stroke: C.line, "stroke-width": 2.2 }, svg);
      S("rect", { x: L + 8, y: TP + 8, width: R - L - 16, height: HH - 16, rx: 2,
        fill: "none", stroke: C.line, "stroke-width": 1.2, "stroke-opacity": 0.3 }, svg);
      [-1, 1].forEach((s) => {                    // two hinges, centred on the hinge edge
        S("rect", { x: L - 7, y: Y(0) + s * 17 - 4.5, width: 14, height: 9, rx: 3.5,
          fill: C.line }, svg);
      });
      const hx = R - 12, hy = TP + 14;            // the lever handle: a grey rose and a short
      S("circle", { cx: hx, cy: hy, r: 4.2, fill: C.grey, "fill-opacity": 0.85 }, svg);
      S("line", { x1: hx, y1: hy, x2: hx - 16, y2: hy, stroke: C.grey, "stroke-width": 3.4,
        "stroke-linecap": "round", "stroke-opacity": 0.85 }, svg);
    } else {
      drawPlate();
    }
  }

  /* the kidney plate of printed case (e): a smooth outline with the concave left edge. The path
   * lives in its own function so the rest outline can trace exactly the same curve. */
  const plateD = () => {
    const P = (mx, my) => `${X(mx)},${Y(my)}`;
    return `M${P(-0.55, -0.60)} C${P(-0.28, -0.74)} ${P(0.20, -0.70)} ${P(0.46, -0.48)} `
      + `C${P(0.74, -0.24)} ${P(0.78, 0.16)} ${P(0.54, 0.44)} `
      + `C${P(0.30, 0.70)} ${P(-0.06, 0.74)} ${P(-0.20, 0.58)} `
      + `C${P(-0.36, 0.40)} ${P(-0.26, 0.12)} ${P(-0.40, -0.06)} `
      + `C${P(-0.52, -0.22)} ${P(-0.62, -0.44)} ${P(-0.55, -0.60)} Z`;
  };
  function drawPlate() {
    S("path", { d: plateD(), fill: C.soft, stroke: C.line, "stroke-width": 2 }, svg);
  }

  /* a printed case's bar: 10 px thick with round ends, C.soft fill and a 2 px C.line edge, drawn
   * between the two printed endpoints whatever the bar's angle. The soft core is 6 px, so the
   * outline shows 2 px all round and the total is the printed 10 px. */
  function drawBar(p, q) {
    const [x1, y1] = p, [x2, y2] = q;
    S("line", { x1, y1, x2, y2, stroke: C.line, "stroke-width": 10, "stroke-linecap": "round" }, svg);
    S("line", { x1, y1, x2, y2, stroke: C.soft, "stroke-width": 6, "stroke-linecap": "round" }, svg);
    S("line", { x1, y1, x2, y2, stroke: C.line, "stroke-width": 1, "stroke-opacity": 0.25 }, svg);
  }

  /* ---- the printed distance markers ----
   * Grey and double-headed on purpose: a coloured, single-headed dashed line is a d-perpendicular
   * arm, and these must never be read as one. Values are the printed ones word for word
   * (40 cm, 40 cm, 1.5 m, 1 m, 0.40 m, 0.30 m, 7 m, 3 m - cm and m are not unified).
   * Only the six printed cases carry them; the sandbox objects do not. */
  function dimHead(x, y, ang, size) {
    const bx = x - Math.cos(ang) * size, by = y - Math.sin(ang) * size;
    const nx = -Math.sin(ang) * size * 0.42, ny = Math.cos(ang) * size * 0.42;
    S("polygon", { points: `${x},${y} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`,
      fill: C.grey, "fill-opacity": 0.85 }, svg);
  }
  function dimLine(p, q) {
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const hs = 7;
    S("line", {
      x1: p[0] + Math.cos(ang) * hs, y1: p[1] + Math.sin(ang) * hs,
      x2: q[0] - Math.cos(ang) * hs, y2: q[1] - Math.sin(ang) * hs,
      stroke: C.grey, "stroke-width": 1.2, "stroke-opacity": 0.8,
    }, svg);
    dimHead(p[0], p[1], ang + Math.PI, hs);
    dimHead(q[0], q[1], ang, hs);
  }
  function dimLabel(text, at, opts = {}) {
    const rot = opts.rotate == null ? {} : { transform: `rotate(${opts.rotate} ${at[0]} ${at[1]})` };
    T(svg, at[0], at[1], text, {
      "text-anchor": opts.anchor || "middle", "font-size": 11, "font-weight": 700, fill: C.grey,
      stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round",
      "class": opts.cls || "g-dim", ...rot,
    });
  }
  function extLine(x1, y1, x2, y2, dashed) {
    S("line", {
      x1, y1, x2, y2, stroke: C.grey, "stroke-width": 1, "stroke-opacity": 0.55,
      ...(dashed ? { "stroke-dasharray": "4 3" } : {}),
    }, svg);
  }
  function drawCaseDims(k) {
    const c = Q2_CASES[k];
    switch (c.label) {
      case "(a)":   // the bar is 10 px thick: the extensions start at its top edge, not the centre
        extLine(120, 185, 120, 143); extLine(400, 185, 400, 143);
        dimLine([120, 148], [400, 148]);
        dimLabel("40 cm", [260, 141]);
        break;
      case "(b)":   // measured below the bar: the force points up-right, so that side is empty
        extLine(120, 255, 120, 304); extLine(400, 255, 400, 304);
        dimLine([120, 300], [400, 300]);
        dimLabel("40 cm", [260, 315]);
        break;
      case "(c)":   // above the bar: the force is drawn down-left from its point
        extLine(80, 195, 80, 143); extLine(410, 195, 410, 143);
        dimLine([80, 148], [410, 148]);
        dimLabel("1.5 m", [245, 141]);
        break;
      case "(d)": {
        /* the slanted bar of (d), its own endpoints and angle (it is at -35 deg now, not -30), and
         * a parallel line 26 px away on its upper-left side - the force label sits on the
         * lower-right side, so a "below the bar" line would run through it */
        const [p0, p1] = c.bar;
        const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const ux = (p1[0] - p0[0]) / L, uy = (p1[1] - p0[1]) / L;
        const nx = -uy, ny = ux;                    // perpendicular, pointing down-right
        const a0 = [p0[0] - nx * 26, p0[1] - ny * 26];
        const a1 = [p1[0] - nx * 26, p1[1] - ny * 26];
        extLine(p0[0], p0[1], a0[0], a0[1]);
        extLine(p1[0], p1[1], a1[0], a1[1]);
        const mid = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2];
        dimLine(a0, a1);
        dimLabel("1 m", [mid[0] - nx * 13, mid[1] - ny * 13],
          { rotate: (Math.atan2(uy, ux) * 180 / Math.PI).toFixed(1) });
        break;
      }
      case "(e)":   // the two guide lines from P, then one arm each way
        extLine(169, 130, 229, 130, true); extLine(169, 130, 169, 175, true);
        /* the two dimensions hang off the pair rather than floating: the 0.40 m line needs a
         * line down from P's guide and a short one up from the force point (starting below the
         * knob, so it does not run along the arrow), and the 0.30 m line needs one across from
         * each guide. Without them the arrows measured nothing visible. */
        extLine(169, 175, 169, 217);
        extLine(229, 212, 229, 217);
        dimLine([169, 213], [229, 213]);
        dimLabel("0.40 m", [199, 229]);
        extLine(229, 130, 269, 130);
        extLine(229, 175, 269, 175);
        dimLine([265, 130], [265, 175]);
        dimLabel("0.30 m", [272, 156], { anchor: "start" });
        break;
      case "(f)": {
        // one dimension line broken by a tick where the 7 m meets the 3 m
        extLine(40, 195, 40, 153); extLine(320, 195, 320, 153); extLine(440, 195, 440, 153);
        S("line", { x1: 47, y1: 158, x2: 433, y2: 158, stroke: C.grey, "stroke-width": 1.2,
          "stroke-opacity": 0.8 }, svg);
        dimHead(40, 158, Math.PI, 7);
        dimHead(440, 158, 0, 7);
        S("line", { x1: 320, y1: 151, x2: 320, y2: 165, stroke: C.grey, "stroke-width": 1.2,
          "stroke-opacity": 0.8 }, svg);
        dimLabel("7 m", [180, 150]);
        dimLabel("3 m", [380, 150]);
        break;
      }
      default:
        break;
    }
  }

  /* ---- the printed angles ----
   * The same grey language as the distances, but an open arc drawn with the A command: a whole
   * circle would read as a protractor rather than "this is the angle between these two lines".
   * (c) marks the 130 deg between the bar towards P and the line of action - which is why
   * d = 1.5 sin 130 = 1.5 cos 40, so the printed 40 deg and the drawn 130 deg agree. */
  function drawArc(cx, cy, r, a0, a1, stroke = C.grey, w = 1.2, parent = svg) {
    const A0 = (a0 * Math.PI) / 180, A1 = (a1 * Math.PI) / 180;
    let d = A1 - A0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    const x0 = cx + r * Math.cos(A0), y0 = cy + r * Math.sin(A0);
    const x1 = cx + r * Math.cos(A1), y1 = cy + r * Math.sin(A1);
    S("path", {
      d: `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${x1.toFixed(2)},${y1.toFixed(2)}`,
      fill: "none", stroke, "stroke-width": w, "stroke-opacity": 0.85,
    }, parent);
  }
  /* the same arc, but keeping the sweep it is given: a 0..360 theta needs the large-arc flag past
   * 180 instead of being folded back to the short way. Used only by the sandbox protractor. */
  function arcSweep(cx, cy, r, a0deg, sweepDeg, stroke = C.grey, w = 1.2, parent = svg) {
    const A0 = (a0deg * Math.PI) / 180, A1 = ((a0deg + sweepDeg) * Math.PI) / 180;
    const x0 = cx + r * Math.cos(A0), y0 = cy + r * Math.sin(A0);
    const x1 = cx + r * Math.cos(A1), y1 = cy + r * Math.sin(A1);
    S("path", {
      d: `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${Math.abs(sweepDeg) > 180 ? 1 : 0} ${sweepDeg >= 0 ? 1 : 0} ${x1.toFixed(2)},${y1.toFixed(2)}`,
      fill: "none", stroke, "stroke-width": w, "stroke-opacity": 0.85,
    }, parent);
  }
  function drawCaseAngles(k) {
    const c = Q2_CASES[k];
    const label = (text, at) => dimLabel(text, at, { cls: "g-ang" });
    /* a printed arc belongs to the force it was drawn for: once that force has been turned away
     * from the printed angle the arc is no longer true, so it steps aside and the live arc takes
     * over (see the theta drawing in render). Nothing else on the printed picture moves. */
    const at = (i) => !movedFromPrint(k, i);
    switch (c.label) {
      case "(b)":   // the bar towards P runs right; the force points up-right
        if (at(0)) { drawArc(120, 250, 46, 0, -60); label("60\u00B0", [168, 232]); }
        break;
      case "(c)":   // from the bar's left direction, over the top, to the up-right line of action
        if (at(0)) { drawArc(410, 200, 52, 180, 310); label("130\u00B0", [352, 158]); }
        break;
      case "(f)":
        if (at(0)) { drawArc(40, 200, 44, 0, 70); label("70\u00B0", [84, 236]); }
        if (at(1)) { drawArc(320, 200, 44, 180, 120); label("60\u00B0", [268, 236]); }
        break;
      default:
        break;
    }
  }

  /* ---- the rod from P out to the point the force acts at, in a printed case ----
   * Five of the six cases put P on one end of the bar and the force on the other, so the bar
   * itself already is that segment and the printed distance (40 cm, 1.5 m, 1 m, 7 m/3 m) already
   * gives its length - a second line over the bar would only thicken it, and a second number
   * would repeat the printed one in different units. Case (e) is the one where P is off the
   * point the force acts at: the printed figure gives the two legs (0.40 m and 0.30 m) but never
   * the diagonal the moment is measured along, so that case gets the line and its length,
   * r = hypot(0.40, 0.30) = 0.500 m. */
  function drawCaseRod(k) {
    const c = Q2_CASES[k];
    if (!c.plate) return;
    const meas = S("g", { class: "g-meas" }, svg);
    const [px0, py0] = c.pivot, f = c.forces[0];
    S("line", { x1: px0, y1: py0, x2: f.x, y2: f.y, stroke: C.grey, "stroke-width": 1.1,
      "stroke-opacity": 0.55 }, meas);
    const rr = Math.hypot(f.x - px0, f.y - py0) / c.S;
    T(meas, (px0 + f.x) / 2 - 7, (py0 + f.y) / 2 - 7, `r = ${rr.toFixed(3)} m`,
      { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.grey,
        stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round",
        "class": "g-arm-lab" });
  }

  /* ---- where the object rests, drawn only while it is swinging ----
   * A dashed outline of the shape in its rest position, so the 30 deg it has turned is visible.
   * It is a separate, static layer: it must not turn, but it must take the same camera zoom the
   * swinging group takes (see applySwing), or the comparison would be between two scales. */
  function drawGhost(parent) {
    const at = { fill: "none", stroke: C.grey, "stroke-width": 1.2, "stroke-dasharray": "5 4",
      "stroke-opacity": 0.7 };
    if (caseIdx >= 0) {
      const c = Q2_CASES[caseIdx];
      if (c.plate) { S("path", { d: plateD(), ...at }, parent); return; }
      const [p, q] = c.bar;
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, h = 5;
      const box = [[p[0] - uy * h, p[1] + ux * h], [q[0] - uy * h, q[1] + ux * h],
        [q[0] + uy * h, q[1] - ux * h], [p[0] + uy * h, p[1] - ux * h]];
      S("polygon", { points: box.map((pt) => pt.join(",")).join(" "), ...at }, parent);
      return;
    }
    if (shape === "rod") {
      S("rect", { x: X(-0.86), y: Y(-0.055), width: 1.72 * Q2_S, height: 0.11 * Q2_S, ...at }, parent);
    } else if (shape === "box") {
      S("rect", { x: X(-0.6), y: Y(-0.42), width: 1.2 * Q2_S, height: 0.84 * Q2_S, ...at }, parent);
    } else if (shape === "door") {
      S("rect", { x: X(-0.85), y: Y(-0.17), width: 1.7 * Q2_S, height: 0.34 * Q2_S, ...at }, parent);
    } else {
      S("path", { d: plateD(), ...at }, parent);
    }
  }

  /* ---- one arrowhead, drawn rather than a marker, so any colour works ---- */
  function arrow(x1, y1, x2, y2, color, w, head) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const bx = x2 - Math.cos(a) * head, by = y2 - Math.sin(a) * head;
    const nx = -Math.sin(a) * head * 0.42, ny = Math.cos(a) * head * 0.42;
    S("line", { x1, y1, x2: bx, y2: by, stroke: color, "stroke-width": w, "stroke-linecap": "round" }, svg);
    S("polygon", { points: `${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`, fill: color }, svg);
  }

  /* ---- the geometry of one force: its arrow tip, its arm, its moment ---- */
  const lenOf = (F) => clamp(26 + F * 0.58, 26, 84);          // px; never zero, never off the frame
  const tipOf = (f) => {
    const L = lenOf(f.F);
    return [f.x + Math.cos(f.a) * L, f.y + Math.sin(f.a) * L];
  };
  const armOf = (f) => {
    const ux = Math.cos(f.a), uy = Math.sin(f.a);
    const rx = f.x - pivot[0], ry = f.y - pivot[1];
    const along = rx * ux + ry * uy;                          // projection of r on the force line
    const foot = [f.x - ux * along, f.y - uy * along];
    const z = rx * uy - ry * ux;                              // > 0: clockwise on screen
    return { foot, z, d: Math.abs(z), ux, uy, along };
  };

  /* ---- theta: the angle between the rod and the force ----
   * The arm and theta carry the same information twice: d = r sin(theta) exactly, because
   * |z| = |r| |u| sin(theta) with |u| = 1. theta is measured at the force's point from a reference
   * ray into the force's direction; the reference is the rod seen from the force point back
   * towards P (ref = +1, the sandbox default) or the ray from P out to the force point (ref = -1,
   * which is what the printed (c), (d) and (f)-second arcs mark). Either way theta = 0 means the
   * force lies along the rod, i.e. its line of action runs through P and the arm is 0.
   * Both sliders are 0..360: the sandbox counts from the ray P -> point below, and a printed case
   * counts from this reference, in the direction its printed arc sweeps (see caseTheta). The sign
   * of the moment is the sign of sin(theta) either way, so d = r sin(theta) holds in both. */
  const refAngle = (f) => {
    const dx = f.x - pivot[0], dy = f.y - pivot[1];
    return f.ref < 0 ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx);
  };
  const phiOf = (f) => {                       // signed angle from the reference, (-PI, PI]
    let p = f.a - refAngle(f);
    while (p > Math.PI) p -= 2 * Math.PI;
    while (p <= -Math.PI) p += 2 * Math.PI;
    return p;
  };


  /* ---- the sandbox's theta is a protractor angle, 0..360 ----
   * Measured at the force's point from the ray P -> point (the rod pointing AWAY from P), counted
   * the way screen angles count, i.e. clockwise on the page. That is the only rule a 0..360 slider
   * can show without a sign flip at 180: theta = 0 and 180 put the line of action through P, so
   * d = 0; 90 and 270 are the two perpendiculars, d = r, with opposite senses; 360 is 0 again.
   * The sign of sin(theta) is the sense, which is why the slider may run the whole way round.
   * The printed cases keep their own reference (ref) because their printed arcs mark the angle on
   * whichever side of the rod their figure chose: (b) and (f)-first mark it from the rod towards
   * P, (c) and (f)-second from the rod away from P. Those arcs must keep reading 60/130/70/60, so
   * case mode measures from that reference instead (see caseTheta below) and the sandbox uses the
   * protractor. Both are 0..360 sliders; only the ray they count from differs, and each printed
   * case shows that ray as the arc its page already draws. */
  const outAngle = (f) => Math.atan2(f.y - pivot[1], f.x - pivot[0]);
  const theta360 = (f) => {
    let d = ((f.a - outAngle(f)) * 180) / Math.PI;
    d = ((d % 360) + 360) % 360;
    return d;
  };
  const setTheta360 = (f, deg) => { f.a = outAngle(f) + (deg * Math.PI) / 180; };

  /* ---- the printed cases carry the same 0..360 slider, but measured from their own arc ----
   * Each printed case marks its angle from the ray its own figure chose, and in the direction its
   * arc sweeps, so the number on the slider is the number on the page while the force still sits
   * where the page puts it: (a) 90, (b) 60, (c) 130, (d) 0, (e) 126.9, (f) 70 and 60. `caseSign`
   * is fixed when the case is built (the sign of phi at that moment), so dragging the slider on
   * past 180 keeps going the way the printed arc sweeps instead of flipping to the short way
   * round. Nothing here changes d = r sin(theta): the sign of the sweep does not touch an angle's
   * sine, and the reference only says where the arc starts. */
  const caseTheta = (f) => {
    let d = ((phiOf(f) * (f.caseSign || 1)) * 180) / Math.PI;
    d = ((d % 360) + 360) % 360;
    return d;
  };
  const setCaseTheta = (f, deg) => {
    f.a = refAngle(f) + ((f.caseSign || 1) * deg * Math.PI) / 180;
  };
  function movedFromPrint(k, i) {
    const c = Q2_CASES[k], fp = c.forces[i], f = forces[i];
    if (!fp || !f) return true;
    let d = f.a - (fp.deg * Math.PI) / 180;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    return Math.abs(d) > 0.001;            // 0.057 deg: above the 0.03 deg a displayed angle rounds by
  }
  const thetaShow = (f) => (caseIdx >= 0 ? caseTheta(f) : theta360(f));    // what the column prints

  /* Every force carries its own id, the reference its theta is measured from and the side of the
   * rod it sits on, so neither control can act on the wrong force or flip it across the rod. */
  function newForce(x, y, a, F, extra = {}) {
    return { id: nextFid++, x, y, a, F, ref: 1, side: 1, ...extra };
  }

  /* ---- the drawing ---- */
  function render() {
    clear(svg);
    phi = 0; swingK = 1;                 // a redraw always starts from rest

    // which printed case is on show: a thin line in the empty top-left corner of the canvas.
    // Drawn first and outside the swinging group: it is a label, not part of the picture, so it
    // must neither tilt nor leave the frame.
    if (caseIdx >= 0) {
      const c = Q2_CASES[caseIdx];
      T(svg, 14, 20, `${c.label} ${c.note}`,
        { "font-size": 11.5, "font-weight": 700, fill: C.grey, "class": "g-case-tag" });
    }

    ghostG = S("g", { class: "g-ghost", style: "display:none" }, svg);
    const mark = S("g", { class: "g-mark" }, svg);
    drawShape();
    if (caseIdx >= 0) {                  // the printed distances and angles, under the forces
      drawCaseDims(caseIdx);
      drawCaseAngles(caseIdx);
      drawCaseRod(caseIdx);
    }

    const sums = [];
    forces.forEach((f, i) => {
      const col = Q2_COL[i];
      const { foot, z, d, ux, uy, along } = armOf(f);
      const tau = f.F * d / Q2_S;                             // N m: arm in px -> m
      sums.push({ tau: Math.sign(z) * tau, F: f.F, d: d / Q2_S, theta: thetaShow(f), col, i });

      if (f.F < 0.5) {
        // no force: the point stays, so it can be found and turned again, but nothing acts
        S("circle", { cx: f.x, cy: f.y, r: 5, fill: "#fff", stroke: col, "stroke-width": 2.4 }, svg);
        T(svg, f.x + 10, f.y - 9, `F${Q2_SUB[i]} = 0 N`, { "font-size": 11.5, "font-weight": 700, fill: col });
        return;
      }

      /* the line of action, carried a little past the point and the foot so both sit on it.
       * Measured, not guessed: the foot lies at t = -along on the u axis measured from the force
       * point, so the span must be [min(0,-along) - ext, max(0,-along) + ext]. The old form used
       * |x - foot.x| with a fixed sign and, once the force pointed away from P, drew the dashed
       * line on the foot side only - seen in the anticlockwise shot at 23:06. */
      /* the measuring layer: the line of action, the arm from P, its right angle and its value.
       * It turns with the picture, but fades while the picture swings (see applySwing): the arm
       * of (f) is 9.397 m long, so at 30 deg its foot would sweep some 90 px below the frame, and
       * shrinking the whole picture to fit would take the 11 px labels down to 6 px. */
      const meas = S("g", { class: "g-meas" }, svg);
      const ext = 26;
      const t0 = Math.min(0, -along) - ext, t1 = Math.max(0, -along) + ext;
      S("line", {
        x1: f.x + ux * t0, y1: f.y + uy * t0,
        x2: f.x + ux * t1, y2: f.y + uy * t1,
        stroke: C.grey, "stroke-width": 1.1, "stroke-dasharray": "7 5", "stroke-opacity": 0.8,
      }, meas);

      /* ---- the rod from P to the point the force acts at, and theta ----
       * Thin, solid and grey against the arm's thick coloured dashes: the rod is a length to the
       * point, the arm is a distance to the line, and the two must never be read as one line.
       * The rod is also the first edge of the theta arc - the arc runs from it round to the force
       * itself, so the number always measures the two lines it is drawn between. In case mode the
       * printed arc already marks theta, and where the bar itself is the rod (five of the six
       * cases), the bar is that line: no second arc and no second number go on top of it. */
      const rr = Math.hypot(f.x - pivot[0], f.y - pivot[1]);
      const rBase = refAngle(f), ph = phiOf(f), thDeg = Math.abs(ph) * 180 / Math.PI;
      /* in a printed case the printed distance already IS r (40 cm, 1.5 m, 1 m, 7 m/3 m), so a
       * second "r = 0.400 m" beside it would only repeat the printed number in other units; case
       * (e), where the rod is not a printed distance, draws its own line in drawCaseRod */
      if (rr > 2 && caseIdx < 0) {
        S("line", { x1: pivot[0], y1: pivot[1], x2: f.x, y2: f.y, stroke: C.grey,
          "stroke-width": 1.1, "stroke-opacity": 0.55 }, meas);
        // its length, set off the rod's middle on the far side from the arm
        const rmx = (pivot[0] + f.x) / 2, rmy = (pivot[1] + f.y) / 2;
        const rnx = -(f.y - pivot[1]) / rr, rny = (f.x - pivot[0]) / rr;
        const rside = Math.sign((foot[0] - pivot[0]) * rnx + (foot[1] - pivot[1]) * rny) || 1;
        T(meas, rmx - rnx * rside * 16, rmy - rny * rside * 16 + 4, `r = ${(rr / Q2_S).toFixed(3)} m`,
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.grey,
            "class": "g-arm-lab", stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke",
            "stroke-linejoin": "round" });
      }
      /* ---- the angle on the drawing ----
       * In the sandbox it is always shown, from the ray P -> point. In a printed case the picture
       * starts exactly as the page draws it, and the live arc appears only once that force has been
       * turned away from its printed angle (the printed arc steps aside at the same moment), so a
       * case at rest is the printed picture and a case being edited is an honest live one. */
      const inCase = caseIdx >= 0;
      if (!inCase || movedFromPrint(caseIdx, i)) {
        const tDeg = inCase ? caseTheta(f) : theta360(f);
        const base = ((inCase ? refAngle(f) : outAngle(f)) * 180) / Math.PI + (inCase ? (f.arcOff || 0) : 0);
        const sweep = (inCase ? (f.caseSign || 1) : 1) * tDeg;
        /* "(through P)" is a claim about the arm, so it is made from the arm and not from the
         * angle: within half a pixel the line of action really does pass through P and there is
         * no wedge to draw. At 357 deg the arm is still 0.074 m and the picture draws it, so
         * writing "through P" there would contradict the arm shown on the same drawing. */
        if (d < 0.5) {
          if (rr > 2) {
            T(meas, f.x + 10, f.y + 24, `\u03B8 = ${degStr(tDeg)} (through P)`,
              { "font-size": 10.5, "font-weight": 700, fill: C.grey, "class": "g-arm-lab" });
          }
        } else {
          /* a 0..360 angle can be reflex: the arc has to take the long way round, so it needs the
           * large-arc flag - drawArc folds anything past 180 back to the short way */
          arcSweep(f.x, f.y, 30, base, sweep, C.grey, 1.1, meas);
          const bis = ((base + sweep / 2) * Math.PI) / 180;
          T(meas, f.x + 45 * Math.cos(bis), f.y + 45 * Math.sin(bis) + 4, `\u03B8 = ${degStr(tDeg)}`,
            { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.grey,
              "class": "g-arm-lab", stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke",
              "stroke-linejoin": "round" });
        }
      }

      if (armShown) {
      // the arm: the perpendicular from P to that line, with a right angle at the foot
      if (d > 3) {
        S("line", { x1: pivot[0], y1: pivot[1], x2: foot[0], y2: foot[1], stroke: col,
          "stroke-width": 2.2, "stroke-dasharray": "8 5" }, meas);
        if (d > 16) {
          const wx = (pivot[0] - foot[0]) / d, wy = (pivot[1] - foot[1]) / d, k = 9;
          S("path", {
            d: `M${foot[0] - ux * k},${foot[1] - uy * k} L${foot[0] - ux * k + wx * k},${foot[1] - uy * k + wy * k} L${foot[0] + wx * k},${foot[1] + wy * k}`,
            fill: "none", stroke: col, "stroke-width": 1.4,
          }, meas);
        }
        // the arm's value, set square to the arm so it never lies along it. Its spot along the
        // arm is staggered by the force's index, so three arms that cross near the middle do not
        // stack their numbers on top of each other.
        const tLab = clamp(0.28 + i * 0.15, 0.26, 0.55);
        const mx = pivot[0] + (foot[0] - pivot[0]) * tLab;
        const my = pivot[1] + (foot[1] - pivot[1]) * tLab;
        const ox = (pivot[1] - foot[1]) / d * 28, oy = (foot[0] - pivot[0]) / d * 28;
        /* the arm's value, with the relation the whole widget is about: the arm is the rod r times
         * sin theta. The reading column keeps the short "d1 = ..." form the printed answers use;
         * the canvas carries the relation, and both print the same number (the arm in px over
         * Q2_S, never a second calculation). The full "d-perp = r sin theta = 9.397 m" form was
         * measured on case (f) and ran 130 px wide, into the reading column: two bbox hits of 9.8
         * and 11.8 px. "r sin theta = 9.397 m" is 95 px and clears it. */
        const armLab = T(meas, mx + ox, my + oy + 4, `r sin\u03B8 = ${(d / Q2_S).toFixed(3)} m`,
          { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: col, "class": "g-arm-lab",
            stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
        armLab.dataset.short = `${(d / Q2_S).toFixed(3)} m`;   // see nudgeArmLabels: (f) needs it
      } else {
        T(meas, foot[0] + 10, foot[1] + 18, `d${Q2_SUB[i]} = 0 (line through P)`,
          { "font-size": 11, "font-weight": 700, fill: col });
      }
      }

      // the force itself, ending at the round knob so the head is not buried in it
      const [tx, ty] = tipOf(f);
      arrow(f.x, f.y, tx - Math.cos(f.a) * 8, ty - Math.sin(f.a) * 8, col, 3.4, 11);
      // the label runs beside the shaft, on the far side from P, and is anchored away from the
      // shaft: centred 12 px off a vertical shaft the text still crossed it (seen at 22:48).
      // Where that side would push the text off the frame it hops to the other side of the
      // shaft instead of sliding onto it: case (f) puts a force at x = 40, and a label clamped
      // to the edge there lost its first character and then sat under the arrow (23:41, 23:45).
      const side = Math.sign((pivot[0] - f.x) * uy - (pivot[1] - f.y) * ux) || 1;
      const nx = -uy * side, ny = ux * side;
      const anchor = nx > 0.25 ? "start" : nx < -0.25 ? "end" : "middle";
      const off = anchor === "middle" ? 18 : 14;
      const mid = Math.max(20, lenOf(f.F) * 0.55);
      let anc = anchor;
      let lx = f.x + ux * mid + nx * off;
      let ly = f.y + uy * mid + ny * off + 4;
      if ((anc === "end" && lx < 54) || (anc === "start" && lx > 566)) {
        anc = anc === "end" ? "start" : "end";
        lx = f.x + ux * mid - nx * off;
        ly = f.y + uy * mid - ny * off + 4;
      }
      T(svg, clamp(lx, 6, 614), ly,
        `F${Q2_SUB[i]} ${f.F.toFixed(0)} N`,
        { "text-anchor": anc, "font-size": 11.5, "font-weight": 700, fill: col,
          stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });

      // the point it acts at, and a hollow knob on the head: both are drag handles
      S("circle", { cx: f.x, cy: f.y, r: 5.5, fill: col, stroke: "#fff", "stroke-width": 1.6 }, svg);
      S("circle", { cx: tx, cy: ty, r: 6.5, fill: "#fff", stroke: col, "stroke-width": 2 }, svg);
    });

    // the pivot, drawn last so it is always grabbable, and its label. Case (c) hangs its P up
    // and left: its 1.5 m extension line has to run up x = 80, and below the bar the label sat
    // on the pivot dot itself (text box 75..85 x 175..188 against a dot at 80,200 with r 8.5).
    S("circle", { cx: pivot[0], cy: pivot[1], r: 8.5, fill: C.ink, stroke: "#fff", "stroke-width": 2.2 }, svg);
    const isC = caseIdx >= 0 && Q2_CASES[caseIdx].label === "(c)";
    T(svg, pivot[0] + (isC ? -9 : 0), pivot[1] + (isC ? -12 : -15), "P",
      { "text-anchor": isC ? "end" : "middle", "font-size": 13, "font-weight": 700, fill: C.ink });

    nudgeArmLabels();

    /* everything drawn since the marker swings about P as one piece: the object, every force,
     * P itself, the arms, the printed distances and the printed angles. The reading column is
     * drawn afterwards on the static layer, so no number ever tilts or leaves the frame. */
    const g = S("g", { class: "g-scene" });
    for (let n = mark.nextSibling; n;) { const nx = n.nextSibling; g.append(n); n = nx; }
    svg.replaceChild(g, mark);
    sceneG = g;

    /* the angle slider and its chips follow the picture: the knob on an arrow's head is the same
     * state, so a drag has to move them too, and the printed cases carry the slider as well.
     * Guarded, or set() would write the rounded value back into the geometry and the force would
     * creep by a half degree on every redraw. */
    if (forces.length) {
      syncing = true;
      const f = forces.find((z) => z.id === selId);
      if (f) thS.set(clamp(Math.round(thetaShow(f) * 10) / 10, 0, 360));
      syncing = false;
      /* the chips print each force's theta, so they follow a drag as well as a click. syncUI()
       * rebuilds them, but rebuilding mid-drag would throw away the button under the finger and
       * the click that is still in progress, so the text and the "on" ring are updated in place. */
      const btns = [...chipRow.children];
      if (btns.length === forces.length) {
        forces.forEach((z, i) => {
          btns[i].textContent = `F${Q2_SUB[i]} ${degStr(thetaShow(z))}`;
          btns[i].classList.toggle("on", z.id === selId);
        });
      }
    }

    drawColumn(sums);
    writeReading(sums);
    /* the arm labels are nudged only now: the reading column is part of what they must clear, and
     * the first nudge above runs before it is drawn - that is how case (f)'s 2.598 m label came to
     * sit on top of "F2 = 15 N" (measured: 356.8..473.8 against the column at 462) */
    nudgeArmLabels();

    /* the play button greys out when there is nothing to turn: |sum| < 0.05, i.e. case (d) and
     * any sandbox arrangement whose lines of action all pass through P */
    const liveNow = sums.filter((s) => s.F >= 0.5);
    const netNow = liveNow.reduce((a, s) => a + s.tau, 0);
    const can = liveNow.length > 0 && Math.abs(netNow) >= 0.05;
    playBtn.disabled = !can;
    playBtn.style.cursor = can ? "pointer" : "default";
    playBtn.title = can
      ? "swing the picture 30\u00B0 about P and back"
      : "the net moment is zero, so nothing would turn";
    if (armBtn) armBtn.textContent = armShown ? "hide r sin\u03B8" : "show r sin\u03B8";

    drawGhost(ghostG);
    applySwing();
  }

  /* ---- the swing itself: rotate about P, hold, come back ----
   * 900 ms out + 150 ms hold + 900 ms back, smoothstep, the direction taken from the net moment:
   * clockwise (positive SVG angle) when the net is positive, anticlockwise when it is negative,
   * and no movement at all within 0.05 N m of zero. Nothing here touches the readings: the
   * numbers are re-derived from the unrotated state, so d, tau and the net cannot change. */
  function applySwing() {
    if (!sceneG) return;
    const px = pivot[0], py = pivot[1];
    const zoom = swingK === 1 ? ""
      : ` translate(${px} ${py}) scale(${swingK}) translate(${-px} ${-py})`;
    sceneG.setAttribute("transform", `rotate(${phi} ${px} ${py})${zoom}`);
    if (ghostG) {
      ghostG.setAttribute("transform", zoom.trim());
      ghostG.style.display = Math.abs(phi) > 0.5 ? "" : "none";
    }
    /* the measuring layer goes before the picture does: it is the only part that reaches far
     * past the object, and at 30 deg its arm would either leave the frame or force a zoom that
     * shrinks every label. It is back the moment the swing is over; the readings never move. */
    const op = Math.max(0, 1 - Math.abs(phi) / 6);
    for (const el of sceneG.querySelectorAll(".g-meas")) el.style.opacity = String(op.toFixed(3));
  }

  /* How far the picture may turn before a corner of 620 x 400 is crossed, measured on the
   * drawn geometry: each element's own box, turned about P, and the smallest zoom that keeps
   * every corner inside a 7 px margin. Most cases need none (k = 1); case (f) is a 10 m bar
   * pivoted at one end, so its far end would otherwise dip about 24 px below the frame. The
   * zoom is uniform and about P, so it is a camera, not a change of shape: every angle and
   * every ratio on the picture stays true, and P itself does not move. */
  function fitScale(dir) {
    if (!sceneG) return 1;
    const px = pivot[0], py = pivot[1];
    const a = (dir * SWING * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const PAD = 7;
    let k = 1;
    const kids = [...sceneG.children];
    for (const el of kids) {
      if (el.classList && el.classList.contains("g-meas")) continue;   // faded out while swinging
      let b;
      try { b = el.getBBox(); } catch { continue; }
      if (!b || !(b.width || b.height)) continue;
      const corners = [[b.x, b.y], [b.x + b.width, b.y],
        [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]];
      for (const [x, y] of corners) {
        const dx = x - px, dy = y - py;
        const rx = dx * c - dy * s, ry = dx * s + dy * c;
        if (rx > 1e-6) k = Math.min(k, (Q2_W - PAD - px) / rx);
        if (rx < -1e-6) k = Math.min(k, (px - PAD) / -rx);
        if (ry > 1e-6) k = Math.min(k, (Q2_H - PAD - py) / ry);
        if (ry < -1e-6) k = Math.min(k, (py - PAD) / -ry);
      }
    }
    return Math.max(0.55, Math.min(1, k));
  }

  function spin() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const live = forces.filter((f) => f.F >= 0.5);
    const net = live.reduce((a, f) => {
      const { z, d } = armOf(f);
      return a + Math.sign(z) * f.F * d / Q2_S;
    }, 0);
    if (!live.length || Math.abs(net) < 0.05) { phi = 0; swingK = 1; applySwing(); return; }
    const dir = net > 0 ? 1 : -1;
    const kFull = fitScale(dir);         // how far the camera must pull back at the full 30 deg
    swingK = 1;
    const total = SW_UP + SW_HOLD + SW_DOWN;
    const t0 = performance.now();
    const step = (now) => {
      const ms = Math.min(total, now - t0);
      let k;
      if (ms <= SW_UP) k = ms / SW_UP;
      else if (ms <= SW_UP + SW_HOLD) k = 1;
      else k = 1 - (ms - SW_UP - SW_HOLD) / SW_DOWN;
      k = Math.max(0, Math.min(1, k));
      k = k * k * (3 - 2 * k);            // smoothstep: eases out of rest and back into it
      phi = dir * SWING * k;
      /* the camera pulls back faster than the picture turns: the zoom needed at 30 deg is already
       * enough at every smaller angle, so reaching it by 6 deg keeps every frame inside the
       * frame - a zoom that merely kept pace let (c) reach y = 413 at 15 deg - and the picture
       * never jumps smaller before it starts to move. */
      swingK = 1 + (kFull - 1) * Math.min(1, k / 0.2);
      applySwing();
      if (ms < total) {
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        phi = 0; swingK = 1;
        applySwing();
      }
    };
    raf = requestAnimationFrame(step);
  }

  /* ---- keep the arm numbers clear: nudge each one until its box clears every other text and
   * every drag handle (the dots and knobs are drawn after the labels, so a label under one is
   * hidden). Gives up and leaves it alone if the widget is not laid out yet. ---- */
  function nudgeArmLabels() {
    let texts, circles;
    try {
      texts = [...svg.querySelectorAll("text")].map((el) => ({ el, box: el.getBBox(), arm: el.classList.contains("g-arm-lab") }));
      circles = [...svg.querySelectorAll("circle")].map((c) => {
        const cx = Number(c.getAttribute("cx")), cy = Number(c.getAttribute("cy")), r = Number(c.getAttribute("r")) || 0;
        return { x: cx - r - 2, y: cy - r - 2, width: 2 * r + 4, height: 2 * r + 4 };
      });
    } catch {
      return;
    }
    const hit = (a, b) => Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) + 1
      && Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y) + 1;
    const fixed = [...texts.filter((o) => !o.arm).map((o) => o.box), ...circles];
    const D = [];
    for (const dy of [0, 13, -13, 26, -26, 39, -39, 52, -52]) for (const dx of [0, 20, -20, 38, -38]) D.push([dx, dy]);
    D.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - (Math.abs(b[0]) + Math.abs(b[1])));
    for (const o of texts.filter((x) => x.arm)) {
      const x0 = Number(o.el.getAttribute("x")), y0 = Number(o.el.getAttribute("y"));
      const tryPlace = (box) => {
        for (const [dx, dy] of D) {
          const b = { x: box.x + dx, y: box.y + dy, width: box.width, height: box.height };
          if (!fixed.some((f) => hit(f, b))) {
            if (dx) o.el.setAttribute("x", x0 + dx);
            if (dy) o.el.setAttribute("y", y0 + dy);
            return b;
          }
        }
        return null;
      };
      let placed = tryPlace(o.box);
      /* The long "r sin theta = 9.397 m" form does not fit case (f): its two arms, the printed
       * 7 m/3 m dimensions and two printed angles leave no clear 95 px slot, and the label ran
       * 15.9 px into the printed 60 deg and into F2's own label. That one arm falls back to the
       * bare value the widget printed before; the relation is still in the reading column and in
       * the caption under the canvas. Everywhere else the relation stays on the picture. */
      if (!placed && o.el.dataset && o.el.dataset.short) {
        o.el.textContent = o.el.dataset.short;
        const b = o.el.getBBox();
        o.box = b;
        placed = tryPlace(b);
      }
      fixed.push(placed || o.box);
    }
  }

  /* ---- the reading column: one block per force, then the net ----
   * Measured on the render: a 12 px line box is 15.5 px tall and a 10.5 px one is 13.4, so the
   * old 13 px step put the sense line 0.4 px inside the tau line and the old 56 px block pitch
   * put the next "F2 = ..." line on top of it. The steps below are 17 px inside a block and
   * 70 px between blocks; the reader showed every gap positive (see the bbox report).
   * The block now carries five lines (F, theta, d, tau, sense), i.e. 68 px of text: a 70 px pitch
   * left 0 px between one block's sense line and the next block's F line (measured overlap 1.1 px
   * at three forces), so the pitch is 85 px. The net block starts below whichever is lower, the
   * last block or y = 232, so the canvas never runs out of room. */
  function drawColumn(sums) {
    const x = Q2_COLX;
    T(svg, x, 34, "about P", { "font-size": 11, fill: C.grey });
    sums.forEach((s, k) => {
      const y = 60 + k * 85;
      T(svg, x, y, `F${Q2_SUB[s.i]} = ${s.F.toFixed(0)} N`, { "font-size": 12, "font-weight": 700, fill: s.col });
      /* the angle, straight under the force it belongs to, in the same amber the arc uses */
      T(svg, x, y + 17, s.F < 0.5 ? `\u03B8${Q2_SUB[s.i]} = \u2014` : `\u03B8${Q2_SUB[s.i]} = ${degStr(s.theta)}`,
        { "font-size": 11.5, fill: C.amber });
      /* a force of zero has no line of action, and so no arm: printing "d1 = 1.410 m" next to
       * "F1 = 0 N" reads as "the force is there, its moment just happens to be zero". The arm of
       * a force that is not acting is not a number, so it prints the same dash the sense line
       * uses for a zero moment - which keeps the block's rhythm and its 17 px step unchanged. */
      T(svg, x, y + 34, s.F < 0.5 ? `d${Q2_SUB[s.i]} = \u2014` : `d${Q2_SUB[s.i]} = ${s.d.toFixed(3)} m`,
        { "font-size": 11.5, fill: C.amber });
      if (s.F < 0.5) {
        T(svg, x, y + 51, "no force", { "font-size": 11, fill: C.grey });
      } else {
        T(svg, x, y + 51, `\u03C4${Q2_SUB[s.i]} = ${sig3(s.tau)} N m`,
          { "font-size": 11.5, "font-weight": 700, fill: s.col });
        T(svg, x + 2, y + 68, Math.abs(s.tau) < 0.05 ? "\u2014" : s.tau > 0 ? "clockwise" : "anticlockwise",
          { "font-size": 10.5, fill: C.grey });
      }
    });

    /* ---- the net, on the canvas: it is the answer, so it must not sit below the fold (the
     * drawer scrolls, and the reading used to be outside the picture) ---- */
    const live = sums.filter((s) => s.F >= 0.5);
    const net = live.reduce((a, s) => a + s.tau, 0);
    const y0 = Math.max(232, 60 + sums.length * 85 + 16);
    S("line", { x1: x, y1: y0, x2: Q2_W - 14, y2: y0, stroke: C.grey, "stroke-width": 1, "stroke-opacity": 0.45 }, svg);
    T(svg, x, y0 + 22, live.length ? `\u03A3\u03C4 = ${sig3(net)} N m` : "\u03A3\u03C4 = 0 N m",
      { "font-size": 14, "font-weight": 700, fill: C.ink });
    const flat = !live.length ? "no force"
      : Math.abs(net) < 0.05 ? "balanced \u2014 does not turn"
        : net > 0 ? "clockwise" : "anticlockwise";
    T(svg, x, y0 + 40, flat,
      { "font-size": 11, "font-weight": 700, fill: !live.length || Math.abs(net) < 0.05 ? C.green : C.grey });
  }

  function writeReading(sums) {
    const live = sums.filter((s) => s.F >= 0.5);
    const net = live.reduce((a, s) => a + s.tau, 0);
    /* a moment under 0.05 N m is zero: without this, case (d) - whose line of action runs through
     * P, so d = 0 - printed "0 (acw)" and read "0 N m anticlockwise" */
    const acts = live.filter((s) => Math.abs(s.tau) >= 0.05);
    const cw = acts.filter((s) => s.tau > 0);
    const acw = acts.filter((s) => s.tau < 0);
    const tot = (list) => list.reduce((a, s) => a + Math.abs(s.tau), 0);
    /* "F??and F?? reads well, "F??and F??and F?? does not: join a longer list properly */
    const names = (list) => (list.length > 2
      ? list.slice(0, -1).map((s) => `F${Q2_SUB[s.i]}`).join(", ") + ` and F${Q2_SUB[list[list.length - 1].i]}`
      : list.map((s) => `F${Q2_SUB[s.i]}`).join(" and "));
    const parts = acts.map((s) => `${sig3(s.tau)}\\ (${s.tau > 0 ? "cw" : "acw"})`);
    /* the terms are rounded for printing, so with three forces they no longer add up exactly
     * (42.3 + 43.4 + 31.8 = 117.5 against a net of 118): print an approximation then, the same
     * way q30's moment line does, and keep the plain "=" whenever the terms do add up - which is
     * every printed case, including (f)'s 188 + 39. */
    const shownSum = acts.reduce((a, s) => a + Number(sig3(s.tau)), 0);
    const eq = acts.length > 1 && Math.abs(shownSum - Number(sig3(net))) > 0.05 ? "\\approx" : "=";
    const latex = acts.length
      ? `\\Sigma\\tau = ${parts.join(" + ")} ${eq} ${sig3(net)}\\ \\text{N m}`
      : `\\Sigma\\tau = 0\\ \\text{N m}`;
    let caption;
    if (!live.length) {
      caption = "No force acting: add one by tapping the object, then drag its dot to move it, its knob or its angle slider to turn it, and its size slider for F. Drag P anywhere \u2014 the arms and moments follow.";
    } else if (Math.abs(net) < 0.05) {
      // Say how the two senses cancel, never "the same size in opposite senses" unless that is
      // true. A force whose line runs through P has no moment at all: that is not a cancellation.
      const sides = [cw.length ? `${sig3(tot(cw))} N m clockwise from ${names(cw)}` : "",
        acw.length ? `${sig3(tot(acw))} N m anticlockwise from ${names(acw)}` : ""].filter(Boolean);
      caption = sides.length
        ? `The moments cancel: ${sides.join(" against ")} give a net moment of zero, so the object does not turn.`
        : `The line of action of ${names(live)} passes through P, so ${live.length > 1 ? "the arm is zero for each force" : "the arm is zero"} and the moment is zero: the object does not turn.`;
    } else {
      // Name the forces that act each way and add up each side. Never say a force "wins": the
      // moment is what is being summed, and two equal moments are not a contest.
      const phrase = cw.length && acw.length
        ? `${names(cw)} ${cw.length > 1 ? "give" : "gives"} ${sig3(tot(cw))} N m clockwise against ${names(acw)} (${sig3(tot(acw))} N m anticlockwise)`
        : (() => {
          const one = cw.length ? cw : acw;
          const w = cw.length ? "clockwise" : "anticlockwise";
          return one.length > 1
            ? `${names(one)} all act ${w}, adding to ${sig3(tot(one))} N m`
            : `${names(one)} acts ${w}, ${sig3(tot(one))} N m`;
        })();
      caption = `Net moment ${sig3(net)} N m ${net > 0 ? "clockwise" : "anticlockwise"}: ${phrase}. Move P and watch every arm and moment change \u2014 the moment is F times the perpendicular distance from P to the line of action, not the distance to the point of application. On the picture r is the distance from P to the point the force acts at, \u03B8 is the angle between that rod and the force\u2019s line of action, and d = r sin\u03B8.`;
    }
    r.set(latex, null, caption);
  }

  /* ---- the controls ----
   * Each force has two: its size, then its angle. The angle slider is the same state as the knob
   * on the arrow's head - dragging either one turns the force about its point, and whichever one
   * the reader touches, the other follows (the knob writes back through render(), the slider
   * through setCaseTheta in a printed case and setTheta360 in the sandbox). The printed cases now
   * carry the slider too: their geometry is the starting point, not a cage, and the page's own arc
   * steps aside the moment a force is turned away from it. Hidden only when there is no force at
   * all - hidden plus display, because .g-slider is display:flex and beats [hidden]. */
  const sfc = [0, 1, 2].map((i) => slider({
    label: `F${Q2_SUB[i]} (N)`, min: 0, max: 150, step: 1, value: 30, play: false,
    fmt: (v) => v.toFixed(0) + " N",
  }));
  /* ---- one theta slider, under all the F sliders, editing whichever force the chips select ----
   * Three sliders under three bars read as three angles to set at once, and in a printed case (one
   * or two forces) the spare ones pointed at forces that were not on the page. The chips name the
   * force being turned and carry its theta, so all of them stay readable at a glance; a chip and
   * the slider both follow the force's id, never its slot, so deleting the middle force cannot
   * leave a chip or a slider editing a different one. */
  const thS = slider({
    /* a tenth of a degree, not a whole one: case (e)'s printed angle is 126.87 deg, and a slider
     * that could only show 127 would sit next to a column printing 126.9 - the two-number problem
     * in one picture. At a tenth the slider, the chip and the column can print the same number. */
    label: "angle \u03B8 (degrees)", min: 0, max: 360, step: 0.1, value: 90, play: false,
    fmt: (v) => degStr(v),
  });
  let selId = 0;                        // the force the angle slider is editing, by id
  const chipRow = H("div", { class: "g-btns g-chips" });
  thS.on((v) => {
    if (syncing) return;
    const f = forces.find((x) => x.id === selId);
    if (!f) return;
    if (caseIdx >= 0) setCaseTheta(f, v); else setTheta360(f, v);
    render();
  });
  thS.el.hidden = true;
  let syncing = false;
  const rowFid = [0, 0, 0];            // which force each visible row is editing
  const rows = sfc.map((s, i) => {
    /* Resolve the force by id, never by index: after a delete the array shifts under the rows,
     * and a row that still pointed at slot i would edit - or remove - a different force. */
    s.on((v) => {
      if (syncing) return;
      const f = forces.find((x) => x.id === rowFid[i]);
      if (!f) return;
      f.F = v;
      render();
    });
    const del = H("button", {
      type: "button",
      /* its own class as well as the nudge look: .g-nudge is also the slider's - and + buttons,
       * so a test (or a stray selector) could not tell "remove this force" from "one newton up" */
      class: "g-nudge g-del",
      title: `remove F${i + 1}`,
      onclick: () => removeForce(rowFid[i]),
    }, ["\u2715"]);
    s.el.append(del);
    s.el.hidden = true;
    return s.el;
  });

  const addBtn = H("button", { type: "button", onclick: () => addForce() }, ["+ add a force"]);
  const resetBtn = H("button", { type: "button", onclick: () => reset() }, ["reset this object"]);
  /* hide or show the arm layer: the "r sin(theta)" reading, the coloured dashed arm and its right
   * angle. A teaching aid, not a second answer - the reading column never changes with it. */
  const armBtnEl = H("button", {
    type: "button",
    onclick: () => { armShown = !armShown; render(); },
  }, ["hide r sin\u03B8"]);
  armBtnEl.title = "show or hide the r sin(theta) arm and its dashed line on the drawing";
  armBtn = armBtnEl;
  const tools = H("div", { class: "g-btns" }, [addBtn, resetBtn, armBtnEl]);

  /* the swing button: its own row under the case tabs and above the canvas, as asked */
  const playBtn = H("button", { type: "button", onclick: () => spin() }, ["\u25B6 play 30\u00B0 swing"]);
  const playRow = H("div", { class: "g-btns" }, [playBtn]);

  /* the printed answer, kept visually apart from the live reading below the canvas: a static
   * line on a tinted card, so a student can compare their own sum with the book's */
  const printed = H("div", {
    class: "g-printed",
    style: "margin:2px 0 8px;padding:7px 10px;border-left:3px solid #c8a24a;background:#fdf9ef;"
      + "border-radius:6px;font-size:12.5px;line-height:1.4;color:#3c3c3c",
  });
  printed.hidden = true;

  function syncUI() {
    syncing = true;
    sfc.forEach((s, i) => {
      const on = i < forces.length;
      rowFid[i] = on ? forces[i].id : 0;
      s.el.hidden = !on;
      /* the hidden attribute alone is not enough: .g-slider is display:flex, which beats it, so
       * a one-force case still showed F2 and F3 sliders reading 30 N (seen 00:34 in case (c)) */
      s.el.style.display = on ? "" : "none";
      if (on) s.set(clamp(Math.round(forces[i].F), 0, 150));
    });
    /* the chips and the one angle slider: they are shown in the printed cases too, because the
     * printed geometry is now the starting point a reader can turn away from - the page's own arc
     * steps aside when they do, and "reset this object" puts the case back. Hidden only when there
     * is no force to turn; hidden plus display, because .g-slider is display:flex and beats it. */
    if (!forces.some((f) => f.id === selId)) selId = forces.length ? forces[0].id : 0;
    const sel = forces.find((f) => f.id === selId) || null;
    const chipsOff = !forces.length;
    chipRow.textContent = "";
    if (!chipsOff) {
      forces.forEach((f, i) => {
        chipRow.append(H("button", {
          type: "button",
          class: "g-chip" + (f.id === selId ? " on" : ""),
          title: `turn F${i + 1}`,
          onclick: () => { selId = f.id; syncUI(); },
        }, [`F${Q2_SUB[i]} ${degStr(thetaShow(f))}`]));
      });
    }
    chipRow.hidden = chipsOff;
    chipRow.style.display = chipsOff ? "none" : "";
    thS.el.hidden = chipsOff;
    thS.el.style.display = chipsOff ? "none" : "";
    if (sel) thS.set(clamp(Math.round(thetaShow(sel) * 10) / 10, 0, 360));
    syncing = false;
    addBtn.disabled = forces.length >= 3;
    addBtn.title = forces.length >= 3 ? "three forces is the limit" : "add a force at the middle of the object";
  }

  /* two forces on the same spot bury each other's dot, knob, arm and label: step a new one
   * sideways until it is clear of every force already there */
  function clearSpot(x, y) {
    let nx = clamp(x, 40, 456), ny = clamp(y, 34, 370);
    for (let k = 0; k < 6 && forces.some((f) => Math.hypot(f.x - nx, f.y - ny) < 46); k++) {
      nx = clamp(nx + 44, 40, 456);
      if (k % 2) ny = clamp(ny + 34, 34, 370);
    }
    return [nx, ny];
  }

  function addForce(at) {
    if (forces.length >= 3) return;
    const p = at ?? [Q2_CX + 0.2 * Q2_S, Q2_CY];
    const [nx, ny] = clearSpot(p[0], p[1]);
    forces.push(newForce(nx, ny, Math.PI / 2, 30));
    selId = forces[forces.length - 1].id;      // the force just added is the one to turn
    syncUI();
    render();
  }

  /* by id, not by slot: the row that asked is pinned to the force it was showing when it was
   * built, so a delete can never take out a different force than the one the reader saw */
  function removeForce(id) {
    const k = forces.findIndex((f) => f.id === id);
    if (k < 0) return;
    forces.splice(k, 1);
    // the selection follows its own force: if the selected one went, fall back to the first left
    if (selId === id) selId = forces.length ? forces[0].id : 0;
    syncUI();
    render();
  }

  /* ---- a printed case: set its scale, its object, its P and its forces in one go ----
   * Every case carries its own px/m, so tau = F * d_px / S comes out on the printed number. */
  function applyCase(k) {
    const c = Q2_CASES[k];
    caseIdx = k;
    Q2_S = c.S;
    shape = "case";
    pivot = [c.pivot[0], c.pivot[1]];
    forces = c.forces.map((f) => newForce(f.x, f.y, f.deg * Math.PI / 180, f.F, { ref: f.ref || 1, arcOff: f.arcOff || 0 }));
    /* the direction this case's printed arc sweeps, captured from the printed angle itself, so the
     * slider starts on the printed number and keeps that direction past 180 degrees */
    forces.forEach((f) => { f.caseSign = Math.sign(phiOf(f)) || 1; });
    selId = forces[0].id;
    clearTabs(shapeTabs);              // the object tabs stop being lit: this is a case now
    printed.textContent = "Printed answer: " + c.answer;
    printed.hidden = false;
    syncUI();
    render();
  }

  function reset() {
    if (caseIdx >= 0) { applyCase(caseIdx); return; }      // "reset" here = back to this case
    const s = SHAPES[shape];
    pivot = [X(s.pivot[0]), Y(s.pivot[1])];
    forces = [newForce(X(s.at[0]), Y(s.at[1]), Math.PI / 2, s.F)];
    selId = forces[0].id;
    syncUI();
    render();
  }

  const clearTabs = (row) => [...row.children].forEach((b) => b.classList.remove("on"));
  let caseTabs;                        // built below; the object tabs have to un-highlight it

  const shapeTabs = tabs(["rod", "box", "flat door", "irregular plate"], (i) => {
    caseIdx = -1;                      // picking an object leaves case mode
    Q2_S = 150;
    shape = Object.keys(SHAPES)[i];
    clearTabs(caseTabs);
    printed.hidden = true;
    reset();
  });

  caseTabs = tabs(Q2_CASES.map((c) => c.label), (i) => applyCase(i));
  clearTabs(caseTabs);                 // nothing is on show until a case is picked

  /* ---- dragging: one handler on the svg, hit-tested by distance so a finger has 47 px ---- */
  let drag = null;
  let down = null;
  const at = (e) => {
    const b = svg.getBoundingClientRect();
    const k = Q2_W / b.width;
    return [(e.clientX - b.left) * k, (e.clientY - b.top) * k];
  };
  const hit = (x, y) => {
    let best = null, bestD = Infinity;
    const see = (kind, i, hx, hy, rad) => {
      const d = Math.hypot(x - hx, y - hy);
      if (d <= rad && d < bestD) { bestD = d; best = { kind, i }; }
    };
    for (let i = forces.length - 1; i >= 0; i--) {
      const f = forces[i];
      if (f.F >= 0.5) {
        const t = tipOf(f);
        see("tip", i, t[0], t[1], Q2_TIP_R);
      }
      see("pt", i, f.x, f.y, Q2_PT_R);
    }
    see("pivot", -1, pivot[0], pivot[1], Q2_PIVOT_R);
    return best;
  };

  svg.addEventListener("pointerdown", (e) => {
    const [x, y] = at(e);
    drag = null;                    // never inherit a drag whose pointerup went missing

    /* the finger wins over the animation: stop the swing dead at rest, so what is dragged is
     * the picture where the reader sees it, not a turned copy of it */
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (phi || swingK !== 1) { phi = 0; swingK = 1; applySwing(); }

    const h = hit(x, y);
    down = [x, y];
    if (h) {
      /* touching a force's knob (or its dot) selects it, so the one angle slider always edits the
       * force the reader is holding; P is not a force and selects nothing */
      if (h.kind !== "pivot" && forces[h.i] && forces[h.i].id !== selId) {
        selId = forces[h.i].id;
        syncUI();
      }
      drag = h;
      try { svg.setPointerCapture(e.pointerId); } catch { /* no capture: the moves still arrive */ }
      e.preventDefault();
    }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const [x, y] = at(e);
    if (drag.kind === "pivot") {
      // the safe area is the whole canvas bar the reading column: (f) puts P at x = 440, so a
      // 432 ceiling would drag it away the moment the reader touched it
      pivot = [clamp(x, 26, 456), clamp(y, 34, 370)];
    } else {
      const f = forces[drag.i];
      if (!f) { drag = null; return; }
      if (drag.kind === "pt") {
        f.x = clamp(x, 40, 456);
        f.y = clamp(y, 34, 370);
      } else {
        f.a = Math.atan2(y - f.y, x - f.x);          // the head sets the direction
        // remember which side of the rod the reader turned it to, so the angle slider keeps it
        const ph = phiOf(f);
        if (Math.abs(ph) > 1e-6) f.side = Math.sign(ph);
      }
    }
    render();
    e.preventDefault();
  });
  const up = (e) => {
    if (drag) {
      drag = null;
      try { svg.releasePointerCapture(e.pointerId); } catch { /* already gone */ }
      return;
    }
    // a tap that never became a drag adds a force where it landed
    if (!down) return;
    const [x, y] = at(e);
    const moved = Math.hypot(x - down[0], y - down[1]);
    down = null;
    if (moved < 6 && forces.length < 3) {
      const [nx, ny] = clearSpot(x, y);
      forces.push(newForce(nx, ny, Math.PI / 2, 30));
      selId = forces[forces.length - 1].id;
      syncUI();
      render();
    }
  };
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", () => { drag = null; down = null; });

  root.append(
    question("In each case below, find the net moment of force F about point P. Here you can move P, add up to three forces, and change any force's position, direction and size.", [
      "Moment about P: $\\tau = F d$, where $d$ is the perpendicular distance from P to the line of action",
      "The arm is measured to the line of action, never to the point where the force is applied",
      "Net moment: add the moments, clockwise against anticlockwise",
      "Drag P anywhere (even off the object) \u00B7 tap the object to add a force \u00B7 drag a force's dot to move it, its round knob (or the angle slider) to turn it",
    ]),
    shapeTabs,
    caseTabs,
    playRow,
    printed,
    svg,
    tools,
    ...rows,
    chipRow,
    thS.el,
    r.el,
  );

  reset();
}

/* ---------------- Q26: the smallest push that gets a wheel up a step ----------------
 *
 * Printed page 11: a wheel of radius 1 m rests against a 0.5 m step, and a horizontal 50 N
 * pushes the top of its 0.2 m axle to the right. Every moment is taken about the step corner P:
 *   (a) W(0.866) = 50(0.700)  ->  W = 40.4 N
 *   (b) F(2.000) = W(0.866)   ->  F = 17.5 N     (2R = 2.000 m is the longest arm possible)
 * Nothing below is typed in as an answer: every arm is measured on the drawn force with
 *   z = r_x u_y - r_y u_x    (z > 0 turns clockwise on screen, the reading q1 and q2 use)
 *   arm = |z| / 120 m        moment = F * arm, its sign from z
 * The drawing is 620 x 400 at 120 px per metre, y down: ground y = 300, step corner
 * P = (403.92, 240), wheel centre C = (300, 180), R = 120 px, axle 24 px. P is exactly one
 * radius from C - hypot(103.92, 60) = 120 - so the rim passes through the corner.
 *
 * THE ANGLE, and why its reference ray runs from P and not from the centre C:
 *   theta is measured at the point where the force acts, from the ray P -> that point to the
 *   force's direction, clockwise positive on screen (the same convention and the same sign as
 *   q2's sandbox). Only that reference makes "d_perp = r sin(theta)" true, because
 *       |r x u| = r |sin(theta)|      with r = the vector P -> the point, u the force's unit vector
 *   is an identity. Measured from the radius C -> point instead, the same 360-degree reading is
 *   a different angle: at (b)'s best point the two coincide (P, C and the point are collinear),
 *   but at, say, the top of the rim the C-anchored angle is 90 deg away and r sin(theta) misses
 *   d_perp by the sine of the half-angle of the chord. The wedge on the drawing is therefore
 *   drawn between the P-ray and the force, and the reading column prints d_perp = r sin(theta)
 *   from the same two numbers the arc is drawn from.
 *
 * THE SWING: the whole picture (wheel, forces, lines of action, arms, angle arcs and the three
 * printed distances) turns about P by 30 deg and comes back - the wheel rolls up the step, so
 * the ground and the step stay where they are. Fixed clock: 900 ms out + 150 ms hold + 900 ms
 * back, smoothstep, no torque timing (the net here never leaves 0.05..13 N m). The direction is
 * the sign of the net moment; within 0.05 N m the button is disabled. The measuring layer fades
 * out over the first 6 deg and is restored at the end; every reading is computed from the
 * unrotated state, so nothing in the column moves.
 */
const Q26_S = 120;                   // px per metre
const Q26_CX = 300, Q26_CY = 180;    // the wheel's centre
const Q26_R = 120, Q26_AXR = 24;     // 1 m wheel, 0.2 m axle
const Q26_PX = 403.92, Q26_PY = 240; // the step corner, the pivot for both moments
const Q26_GROUND = 300, Q26_TOP = 240, Q26_STEP_END = 470;
const Q26_W0 = 40.4;                 // the printed weight, solutions.js q26(a)
const Q26_SWING = 30;                // degrees
const Q26_UP = 900, Q26_HOLD = 150, Q26_DOWN = 900;   // ms; fixed, not torque-timed

/* 3 significant figures, kept the way the printed answers are written: 35.0, 43.3, 17.5, 0.866.
 * 100 or more drops the decimal, under 1 keeps three. */
const n3 = (v) => {
  if (!Number.isFinite(v)) return "\u2014";
  const a = Math.abs(v);
  if (a < 0.0005) return "0";
  return a.toFixed(a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3);
};

/* The same figure rule for a length that can be very short: a 3-decimal arm would print
 * 0.008 m for 0.00754 m, and 4641 x 0.008 is 37.1 N m, not the 35.0 N m the sentence claims.
 * Below 0.1 m the figures are given rather than the decimals; 0.1 m and up is unchanged.
 * A radius always carries three figures, so the printed r sin(theta) closes against the arm. */
const m3 = (v) => (Math.abs(v) < 0.1 ? Number(v).toPrecision(3) : v.toFixed(3));   // an arm, metres
const r2 = (v) => (Math.abs(v) < 0.0005 ? "0.00" : Number(v).toPrecision(3));     // a radius, metres

function jq26(root) {
  const svg = scene(620, 400);
  svg.style.touchAction = "none";
  const r = readout();

  let mode = 0;                        // 0 = (a) the printed 50 N push, 1 = (b) the smallest force
  let W = Q26_W0;                      // N, the slider in (a): the printed answer, 40.4
  let bx = 300, by = 60;               // (b) where the force acts: always on the rim
  let ba = 0;                          // (b) its direction, radians (screen)
  let knobAt = [bx, by];               // (b) where the direction knob was drawn
  let armShown = false;                // the moment layer: d_perp, its right angle, theta, the value
  let pShown = false;                  // the corner P: the printed page prints no P, so it starts off
  let rShown = false;                  // r: the line from P to the force point, and its value
  let rLabVisible = false;             // (b) the r label's on/off state, for the 2 px lag
  let wShown = false, fShown = true;   // the W and F forces (arrow and label together)
  /* What a tab shows when it opens. (a) is the printed figure and nothing else: page 11 has the
   * wheel, the step, the ground, the 50 N push and the three sizes - no P, no theta, no d_perp,
   * and no W (the page asks you to find W). (b) is the moment comparison, so the moment layer
   * and the weight are on there. Reset puts the current tab back to its own row. */
  const VIEW = [
    { p: false, r: false, w: false, f: true, arm: false },
    { p: true, r: false, w: true, f: true, arm: true },
  ];
  function applyView(m) {
    const v = VIEW[m] || VIEW[0];
    pShown = v.p; rShown = v.r; wShown = v.w; fShown = v.f; armShown = v.arm;
    paintToggles();
  }
  let k = 1;                           // (b) how much harder than the minimum you push
  let phi = 0, swingK = 1, fitK = 1, raf = 0, camLocked = false, camK = 1;  // the swing; camK is the one locked camera scale
  /* fitK is the one scale the whole picture is drawn at, chosen at rest so that a 30 deg
   * turn either way still fits the 620 x 400 box; the swing then only rotates, so the
   * wheel keeps exactly the same radius while it moves. */
  let sceneG = null;                   // what swings (everything but the ground, the step, P)
  let syncing = false;                 // a slider being written from a drag
  let gotNow = [];                     // what the last render measured, for spin()

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const armW = Math.abs(Q26_CX - Q26_PX) / Q26_S;      // 0.866 m: the weight's arm about P
  const Fmin = Q26_W0 * armW / (2 * Q26_R / Q26_S);    // 17.5 N: at the longest arm, 2.000 m
  const lenOf = (F) => clamp(26 + F * 0.9, 26, 96);

  /* the same reading q2 uses: r from P to the point where the force acts, u its unit direction */
  const armOf = (x, y, a) => {
    const ux = Math.cos(a), uy = Math.sin(a);
    const rx = x - Q26_PX, ry = y - Q26_PY;
    const along = rx * ux + ry * uy;
    const z = rx * uy - ry * ux;
    return { foot: [x - ux * along, y - uy * along], z, d: Math.abs(z), ux, uy, along, rr: Math.hypot(rx, ry) };
  };

  /* theta: at the point, from the ray P -> point, to the force, clockwise positive, 0..360 */
  const ptAngle = () => Math.atan2(by - Q26_PY, bx - Q26_PX);
  const thetaDeg = (x, y, a) => {
    let d = (((a - Math.atan2(y - Q26_PY, x - Q26_PX)) * 180) / Math.PI) % 360;
    if (d < 0) d += 360;
    return d;
  };
  const setTheta = (deg) => { ba = ptAngle() + (deg * Math.PI) / 180; };
  /* whole degrees print without a decimal, everything else to one place (q2's slider format) */
  const degStr = (d) => (Math.abs(d - Math.round(d)) < 0.05 ? String(Math.round(d)) : d.toFixed(1)) + "\u00B0";

  function arrow(parent, x1, y1, x2, y2, color, w, head) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const bx2 = x2 - Math.cos(a) * head, by2 = y2 - Math.sin(a) * head;
    const nx = -Math.sin(a) * head * 0.42, ny = Math.cos(a) * head * 0.42;
    S("line", { x1, y1, x2: bx2, y2: by2, stroke: color, "stroke-width": w, "stroke-linecap": "round" }, parent);
    S("polygon", { points: `${x2},${y2} ${bx2 + nx},${by2 + ny} ${bx2 - nx},${by2 - ny}`, fill: color }, parent);
  }

  /* an open thin arc from baseDeg sweeping sweepDeg (screen degrees, clockwise positive). Past
   * 180 it has to take the long way round, so it needs the large-arc flag. */
  function arcSweep(parent, cx, cy, rad, baseDeg, sweepDeg, colour, w, cls) {
    const a0 = (baseDeg * Math.PI) / 180, a1 = ((baseDeg + sweepDeg) * Math.PI) / 180;
    const p0 = [cx + rad * Math.cos(a0), cy + rad * Math.sin(a0)];
    const p1 = [cx + rad * Math.cos(a1), cy + rad * Math.sin(a1)];
    const large = Math.abs(sweepDeg) > 180 ? 1 : 0;
    const flag = sweepDeg >= 0 ? 1 : 0;
    S("path", {
      d: `M${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${rad},${rad} 0 ${large} ${flag} ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`,
      fill: "none", stroke: colour, "stroke-width": w, "stroke-linecap": "round", class: cls,
    }, parent);
  }

  /* a grey dimension: a thin line with a bar at each end and its value in 11 px, as printed */
  function dim(parent, x1, y1, x2, y2, label, tx, ty, anchor) {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
    S("line", { x1, y1, x2, y2, stroke: C.grey, "stroke-width": 1.1, "stroke-opacity": 0.75 }, parent);
    for (const [px, py] of [[x1, y1], [x2, y2]]) {
      S("line", { x1: px - nx * 4, y1: py - ny * 4, x2: px + nx * 4, y2: py + ny * 4,
        stroke: C.grey, "stroke-width": 1.1, "stroke-opacity": 0.75 }, parent);
    }
    T(parent, tx, ty, label, { "text-anchor": anchor || "middle", "font-size": 11, "font-weight": 700,
      fill: C.grey, stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
  }

  /* the ground, the step and P: they do not swing - the wheel climbs the step, the step stays.
   * The 0.5 m is on the step, so it belongs here; the wheel's own 1 m and 0.2 m are drawn with
   * the wheel (dimWheel), or the wheel's fill would cover them. */
  function drawBase(parent) {
    S("line", { x1: 40, y1: Q26_GROUND, x2: Q26_PX, y2: Q26_GROUND, stroke: C.line, "stroke-width": 2.2 }, parent);
    S("line", { x1: Q26_PX, y1: Q26_TOP, x2: Q26_PX, y2: Q26_GROUND, stroke: C.line, "stroke-width": 2.2 }, parent);
    S("line", { x1: Q26_PX, y1: Q26_TOP, x2: Q26_STEP_END, y2: Q26_TOP, stroke: C.line, "stroke-width": 2.2 }, parent);
    dim(parent, Q26_PX + 12, Q26_TOP, Q26_PX + 12, Q26_GROUND, "0.5 m", Q26_PX + 19, (Q26_TOP + Q26_GROUND) / 2 + 4, "start");
  }

  /* The sizes exactly as page 11 prints them: one vertical chain to the left of the rim, 0.2 m
   * from the axle top down to the centre and 1 m from the centre down to the ground, the labels
   * centred on the line (their white halo opens the gap the page has). Grey and thin, so they
   * can never be read as a moment arm - the arms are the coloured dashed lines.
   * Measured on the page: the chain sits 47 px left of the printed rim (R = 169.8 px), so
   * 0.279 R = 33 units here, and the two extension lines run at the axle top and the centre. */
  function dimWheel(parent) {
    /* the printed chain sits 74.1 pt left of the wheel centre = 1.295 R, and its segments are the
     * axle radius (0.2 R) and the wheel radius (1 R), meeting at the centre: the print itself puts
     * that joint 1.7 pt high, which is recorded as a known difference rather than copied. */
    const x = Q26_CX - 1.295 * Q26_R;
    const axleTop = Q26_CY - 0.2 * Q26_R;
    S("line", { x1: x, y1: axleTop, x2: x, y2: Q26_GROUND,
      stroke: C.grey, "stroke-width": 1.1, "stroke-opacity": 0.8 }, parent);
    for (const [y, down] of [[axleTop, true], [Q26_CY, false], [Q26_GROUND, true]]) {
      const wy = y + (down ? -9 : 9);
      S("path", { d: `M${x - 4.5},${wy} L${x},${y} L${x + 4.5},${wy}`, fill: "none",
        stroke: C.grey, "stroke-width": 1.1, "stroke-opacity": 0.8 }, parent);
    }
    /* label anchors taken from the print (page pt) through the single factor R/R_print = 2.098:
     * "0.2 m" almost centred on its short span, "1 m" 2.35 pt above its span's midpoint; both
     * 1.9 user units left of the line. */
    T(parent, x - 1.9, Q26_CY - 13.5, "0.2 m", { "text-anchor": "middle", "font-size": 11, "font-weight": 700,
      fill: C.grey, stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
    T(parent, x - 1.9, Q26_CY + 56.3, "1 m", { "text-anchor": "middle", "font-size": 11, "font-weight": 700,
      fill: C.grey, stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
    for (const y of [axleTop, Q26_CY]) {
      S("line", { x1: x, y1: y, x2: Q26_CX + Q26_AXR + 8, y2: y, stroke: C.grey,
        "stroke-width": 1, "stroke-opacity": 0.5, "stroke-dasharray": "5 4" }, parent);
    }
  }

  /* ---- one force: its line of action, its arm from P (dashed, right angle, value), r and the
   * angle wedge. Everything the arm/angle layer draws is `g-meas`, so the swing can fade it. ---- */
  function oneForce(f, parent, idx) {
    /* the W and F switches take the whole force off the drawing - the arrow is the force, so it
     * goes with its label - while the numbers below the canvas are computed either way. The whole
     * force is drawn into its own group so one switch can drop it in one go. */
    const shown = f.key === "W" ? wShown : fShown;
    parent = S("g", {}, parent);
    const { foot, z, d, ux, uy, along, rr } = armOf(f.x, f.y, f.a);
    const arm = d / Q26_S;
    const th = thetaDeg(f.x, f.y, f.a);

    /* the line of action, extended past the force so the perpendicular foot can be found: a
     * construction line, so it appears with the moment layer (the printed page has none) */
    if (armShown) {
      const ext = 24;
      const t0 = Math.min(0, -along) - ext, t1 = Math.max(0, -along) + ext;
      S("line", {
        x1: f.x + ux * t0, y1: f.y + uy * t0, x2: f.x + ux * t1, y2: f.y + uy * t1,
        stroke: C.grey, "stroke-width": 1.1, "stroke-dasharray": "7 5", "stroke-opacity": 0.8,
      }, parent);
    }

    /* r: the line from P to the point where the force acts. It is one side of the r sin(theta)
     * triangle, so it belongs to the moment layer; its value is the r switch. */
    if (rShown) {
      S("line", { x1: Q26_PX, y1: Q26_PY, x2: f.x, y2: f.y, stroke: C.grey, "stroke-width": 1,
        "stroke-opacity": 0.85, class: "g-meas" }, parent);
    }
    /* the page prints no r at all, so this label waits for the r button. It is left out whenever
     * it would land on the step corner P, on the force point or on the right-angle mark: the
     * label is about 2 x 35 px wide, so below ~44 px of separation there is nowhere for it to go.
     * A 2 px lag keeps it from flickering when the finger stops right on the boundary.
     * The r LINE above is geometry and stays; only the text is dropped. */
    const rLabGate = f.knob && rLabVisible ? 42 : 44;
    if (f.knob) rLabVisible = rShown && rr / Q26_S >= 0.002 && rr >= rLabGate;
    if (rShown && rr / Q26_S >= 0.002 && (!f.knob || rr >= rLabGate)) {
      const mx = (Q26_PX + f.x) / 2, my = (Q26_PY + f.y) / 2;
      const L = Math.hypot(f.x - Q26_PX, f.y - Q26_PY) || 1;
      const ox = ((Q26_PY - f.y) / L) * 13, oy = ((f.x - Q26_PX) / L) * 13;
      T(parent, mx + ox, my + oy + 4, `r = ${r2(rr / Q26_S)} m`,
        { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: C.grey,
          stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round",
          class: "g-meas g-arm-lab" });
    }

    if (armShown) {
      /* the same 0.002 m bound as the reading column and the caption: below it the arm is
       * thinner than the drawing can resolve, so the label says "no arm" and the numbers
       * say "no finite force"; at or above it all three carry the value */
      if (d > 0.002 * Q26_S) {
        S("line", { x1: Q26_PX, y1: Q26_PY, x2: foot[0], y2: foot[1], stroke: f.color,
          "stroke-width": 2.2, "stroke-dasharray": "8 5", class: "g-meas" }, parent);
        if (d > 16) {
          const wx = (Q26_PX - foot[0]) / d, wy = (Q26_PY - foot[1]) / d, k = 9;
          S("path", {
            d: `M${foot[0] - ux * k},${foot[1] - uy * k} L${foot[0] - ux * k + wx * k},${foot[1] - uy * k + wy * k} L${foot[0] + wx * k},${foot[1] + wy * k}`,
            fill: "none", stroke: f.color, "stroke-width": 1.4, class: "g-meas",
          }, parent);
        }
        /* the value sits at the arm's midpoint; (b)'s best point makes the arm a diameter, so the
         * midpoint IS the centre of the wheel - slide it back along the arm until it clears the hub
         * instead of printing 2.000 m across it. */
        let tLab = 0.5;
        const armPx = Math.hypot(foot[0] - Q26_PX, foot[1] - Q26_PY);
        if (armPx > 1) {
          const ux2 = (foot[0] - Q26_PX) / armPx, uy2 = (foot[1] - Q26_PY) / armPx;
          const clear = () => Math.hypot(Q26_PX + ux2 * armPx * tLab - Q26_CX, Q26_PY + uy2 * armPx * tLab - Q26_CY) >= Q26_AXR + 22;
          while (!clear() && tLab > 0.14) tLab -= 0.06;
        }
        const mx = Q26_PX + (foot[0] - Q26_PX) * tLab, my = Q26_PY + (foot[1] - Q26_PY) * tLab;
        const ox = ((Q26_PY - foot[1]) / d) * 16, oy = ((foot[0] - Q26_PX) / d) * 16;
        /* an arm shorter than this has no midpoint worth printing at: its label would sit across
         * the rim, so it goes where the "no arm" label used to, just outside P, and still carries
         * the value that the reading column and the caption carry */
        const shortArm = d <= 16;
        /* the relation is written only while r is on the drawing: without it the label is half as
         * long, which is what keeps it off the rim at theta = 75 and 120 deg */
        const rel = rShown && f.arc;
        const labTxt = rel ? `d\u22A5 = r sin\u03B8 = ${m3(arm)} m` : `d\u22A5 = ${m3(arm)} m`;
        /* two sides to sit on; take the one whose box keeps furthest from the rim, the step and
         * the ground, so a long label never lies across a drawn line */
        let sideSgn = 1;
        if (!shortArm) {
          let bestCost = -1;
          for (const sgn of [1, -1]) {
            const lx = mx + ox * sgn, ly = my + oy * sgn + 4;
            const half = rel ? 62 : 34;
            let cost = 99;
            for (const u of [-1, -0.5, 0, 0.5, 1]) {
              const qx = lx + half * u;
              cost = Math.min(cost, Math.abs(Math.hypot(qx - Q26_CX, ly - Q26_CY) - Q26_R));
              if (qx > Q26_PX - 40) cost = Math.min(cost, Math.abs(ly - Q26_TOP) + 6);
              cost = Math.min(cost, Math.abs(ly - Q26_GROUND) + 8);
            }
            if (cost > bestCost) { bestCost = cost; sideSgn = sgn; }
          }
        }
        const lab = T(parent, shortArm ? f.x + 10 : mx + ox * sideSgn, shortArm ? f.y + 22 : my + oy * sideSgn + 4,
          labTxt,
          { "text-anchor": shortArm ? "start" : "middle", "font-size": 11, "font-weight": 700, fill: f.color,
            stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round",
            class: "g-meas g-arm-lab" });
        lab.dataset.short = `${m3(arm)} m`;
        lab.dataset.full = labTxt;
      } else {
        /* no arm, and no pretend one: the line of action runs through P */
        T(parent, f.x + 10, f.y + 22, "no arm \u2014 line through P",
          { "font-size": 10.5, "font-weight": 700, fill: f.color, stroke: "#fff",
            "stroke-width": 3, "paint-order": "stroke", class: "g-meas g-arm-lab" });
      }
    }

    /* the angle wedge: only the force being edited carries one. W's theta is a bookkeeping angle
     * for the column (its line of action is fixed), so a 240 deg near-circle around the hub would
     * be noise on the drawing - ruled out by the user. */
    if (armShown && f.arc && d > 0.6) {
      const base = (Math.atan2(f.y - Q26_PY, f.x - Q26_PX) * 180) / Math.PI;
      arcSweep(parent, f.x, f.y, 26, base, th, f.color, 1.3, "g-meas g-theta");
      const bis = ((base + th / 2) * Math.PI) / 180;
      T(parent, f.x + 40 * Math.cos(bis), f.y + 40 * Math.sin(bis) + 4, `\u03B8 = ${degStr(th)}`,
        { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: f.color,
          stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round",
          class: "g-meas g-arm-lab" });
    }

    const L = lenOf(f.F);
    const tx = f.x + ux * L, ty = f.y + uy * L;
    arrow(parent, f.x, f.y, tx - ux * 8, ty - uy * 8, f.color, 3.4, 11);

    // the label runs beside the shaft, on the far side from the wheel's centre
    const side = Math.sign((Q26_CX - f.x) * uy - (Q26_CY - f.y) * ux) || 1;
    const nx = -uy * side, ny = ux * side;
    const anchor = nx > 0.25 ? "start" : nx < -0.25 ? "end" : "middle";
    const off = anchor === "middle" ? 16 : 12;
    /* W and F labels can be switched off; the arrows themselves stay - they are the drawing */
    if (f.key === "W" ? wShown : fShown) {
      T(parent, clamp(f.x + ux * (L * 0.55) + nx * off, 34, 588), f.y + uy * (L * 0.55) + ny * off + 4, f.label,
        { "text-anchor": anchor, "font-size": 11.5, "font-weight": 700, fill: f.color,
          stroke: "#fff", "stroke-width": 3.2, "paint-order": "stroke", "stroke-linejoin": "round" });
    }

    // the point it acts at, and the hollow knob that turns it (mode b only).
    // In (b) the point can be dragged anywhere round the rim, so it is drawn with a dashed
    // handle ring and is a little larger: a control you can see, not one you have to guess.
    if (f.knob) {
      S("circle", { cx: f.x, cy: f.y, r: 12.5, fill: "none", stroke: f.color, "stroke-width": 1.1,
        "stroke-dasharray": "3 3", "stroke-opacity": 0.55 }, parent);
    }
    S("circle", { cx: f.x, cy: f.y, r: f.knob ? 7 : 5.5, fill: f.color, stroke: "#fff", "stroke-width": 1.6 }, parent);
    if (f.knob) S("circle", { cx: tx, cy: ty, r: 6.5, fill: "#fff", stroke: f.color, "stroke-width": 2 }, parent);

    /* a force of 0 N, or one that no finite value can give, has no moment: the reading says so
     * rather than printing a NaN into the column */
    const Fin = Number.isFinite(f.F) ? f.F : 0;
    if (!shown) parent.remove();
    return { arm, th, r: rr / Q26_S, tau: Math.sign(z) * Fin * arm, tip: [tx, ty], F: f.F, key: f.key, color: f.color, note: f.note };
  }

  /* ---- keep the arm / r / theta numbers off each other: nudge each tagged label until its box
   * clears every other text and every dot. Leaves it alone if the widget is not laid out yet. ---- */
  function nudgeArmLabels() {
    let texts, circles;
    try {
      texts = [...svg.querySelectorAll("text")].map((el) => ({ el, box: el.getBBox(), arm: el.classList.contains("g-arm-lab") }));
      circles = [...svg.querySelectorAll("circle")].map((c) => {
        const cx = Number(c.getAttribute("cx")), cy = Number(c.getAttribute("cy")), r0 = Number(c.getAttribute("r")) || 0;
        return { x: cx - r0 - 2, y: cy - r0 - 2, width: 2 * r0 + 4, height: 2 * r0 + 4 };
      });
    } catch { return; }
    const hit = (a, b) => Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) + 1
      && Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y) + 1;
    const fixed = [...texts.filter((o) => !o.arm).map((o) => o.box), ...circles];
    /* how many points of a box lie on a printed line: the rim, the step's top and its vertical
     * edge, the ground. A label that crosses one of them is moved (the 75 and 120 deg arms used
     * to run straight across the rim and the step). */
    const onLine = (b) => {
      let n = 0;
      const corners = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]];
      const near = Math.hypot(Math.max(b.x, Math.min(Q26_CX, b.x + b.width)) - Q26_CX,
        Math.max(b.y, Math.min(Q26_CY, b.y + b.height)) - Q26_CY);
      const far = Math.max(...corners.map(([x, y]) => Math.hypot(x - Q26_CX, y - Q26_CY)));
      if (near < Q26_R - 3 && far > Q26_R + 3) n += 6;                       // the rim crosses it
      if (b.x < Q26_PX && b.x + b.width > Q26_PX && b.y + b.height > Q26_TOP - 4) n += 4;
      if (b.y < Q26_TOP && b.y + b.height > Q26_TOP && b.x + b.width > Q26_PX - 40) n += 4;
      if (b.y + b.height > Q26_GROUND - 4) n += 4;
      if (b.x < 26 || b.x + b.width > 594 || b.y < 26 || b.y + b.height > 386) n += 8;   // off the canvas
      return n;
    };
    const D = [];
    for (const dy of [0, 13, -13, 26, -26, 39, -39, 52, -52]) {
      for (const dx of [0, 18, -18, 34, -34, 52, -52, 72, -72]) D.push([dx, dy]);
    }
    D.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - (Math.abs(b[0]) + Math.abs(b[1])));
    for (const o of texts.filter((x) => x.arm)) {
      const x0 = Number(o.el.getAttribute("x")), y0 = Number(o.el.getAttribute("y"));
      const before = { x: o.box.x, y: o.box.y, width: o.box.width, height: o.box.height };
      let best = null, bestCost = null;
      for (const [dx, dy] of D) {
        const b = { x: before.x + dx, y: before.y + dy, width: before.width, height: before.height };
        const cost = fixed.filter((f) => hit(f, b)).length * 1000 + onLine(b) * 40 + Math.abs(dx) + Math.abs(dy);
        if (bestCost === null || cost < bestCost) { bestCost = cost; best = [dx, dy]; }
        if (cost < 1) break;
      }
      if (best && (best[0] || best[1])) {
        o.el.setAttribute("x", x0 + best[0]);
        o.el.setAttribute("y", y0 + best[1]);
      }
      try { fixed.push(o.el.getBBox()); } catch { /* not laid out */ }
    }
  }

  function render() {
    clear(svg);
    /* The camera group holds EVERYTHING -- the ground, the step, P and the wheel -- so the
     * constant scale shrinks the whole picture about P and the wheel cannot come off the
     * ground; the swing then only rotates the wheel group inside it. */
    const camG = S("g", { class: "g-cam" }, svg);
    drawBase(camG);

    const g = S("g", { class: "g-scene" }, camG);
    sceneG = g;
    // the wheel, inside the swinging group: the wheel is what rolls up the step
    S("circle", { cx: Q26_CX, cy: Q26_CY, r: Q26_R, fill: C.soft, stroke: C.line, "stroke-width": 2.4 }, g);
    S("circle", { cx: Q26_CX, cy: Q26_CY, r: Q26_AXR, fill: "#fff", stroke: C.line, "stroke-width": 2 }, g);
    S("circle", { cx: Q26_CX, cy: Q26_CY, r: 3, fill: C.line }, g);
    dimWheel(camG);

    const list = [];
    if (mode === 0) {
      // (a) the printed push: 50 N horizontal at the top of the axle, weight on the centre
      list.push({ x: Q26_CX, y: Q26_CY - Q26_AXR, a: 0, F: 50, color: C.red, label: "F = 50.0 N", key: "F", arc: true });
      list.push({ x: Q26_CX, y: Q26_CY, a: Math.PI / 2, F: W, color: C.blue, label: `W = ${n3(W)} N`, key: "W" });
    } else {
      // (b) the weight is the printed 40.4 N and the force is whatever is just enough
      const armM = armOf(bx, by, ba).d / Q26_S;                          // the arm about P, metres
      /* one bound for both places: a thinner arm than the drawing can resolve reads as zero
       * here and in the caption (0.002 m = 0.24 px), so the two never disagree */
      const need = armM > 0.002 ? (Q26_W0 * armW) / armM : Infinity;      // the minimum, Newtons
      const push = Number.isFinite(need) ? k * need : Infinity;          // what you actually push
      list.push({ x: Q26_CX, y: Q26_CY, a: Math.PI / 2, F: Q26_W0, color: C.blue, label: `W = ${n3(Q26_W0)} N`, key: "W" });
      list.push({ x: bx, y: by, a: ba, F: push, color: C.red,
        label: Number.isFinite(push) ? `F = ${n3(push)} N` : "F = \u2014", knob: true, key: "F", arc: true,
        note: `(k = ${k.toFixed(2)})` });
    }
    const got = list.map((f, i) => oneForce(f, g, i));
    gotNow = got;
    if (mode === 1) knobAt = got[1].tip;

    // the pivot, outside the swing group and last, so it is never covered. The printed figure has
    // no P, so it belongs to the moment layer and appears with the arms.
    if (pShown) {
      S("circle", { cx: Q26_PX, cy: Q26_PY, r: 8.5, fill: C.ink, stroke: "#fff", "stroke-width": 2.2 }, camG);
      T(svg, Q26_PX + 13, Q26_PY - 12, "P", { "font-size": 13, "font-weight": 700, fill: C.ink });
    }

    nudgeArmLabels();

    /* the reading column: one block per force with F, theta, d_perp and tau, then the net and the
     * answer. Nothing here goes through the swing transform, so no number tilts or crawls. */
    const rows = got.map((o) => {
      /* a force that no finite value can supply prints a dash, not "0.0 N": at theta = 0/180 the
       * line of action runs through P, so there is no force that would turn the wheel that way */
      const head = Number.isFinite(o.F)
        ? `${o.key} &= ${o.F.toFixed(1)}\\ \\text{N}${o.note ? "\\ \\text{" + o.note + "}" : ""},\\ \\ \\theta = ${degStr(o.th)},\\ \\ d_\\perp = ${m3(o.arm)}\\ \\text{m}`
        : `${o.key} &= \\text{\u2014}\\ \\text{(no finite force)},\\ \\ \\theta = ${degStr(o.th)}`;
      const tail = `\\tau_{${o.key}} &= ${n3(Math.abs(o.tau))}\\ \\text{N m (${o.key === "F" && !Number.isFinite(o.F) ? "no arm" : o.tau >= 0 ? "clockwise" : "anticlockwise"})}`;
      return `${head}\\\\[-2pt] ${tail}`;
    }).join("\\\\[-4pt] ");
    const net = got.reduce((a, o) => a + o.tau, 0);
    const near = Math.abs(net) <= 0.05;
    const netRow = `\\Sigma\\tau &${near ? "\\approx 0" : "= " + n3(Math.abs(net)) + "\\ \\text{N m (" + (net > 0 ? "clockwise" : "anticlockwise") + ")}"}`;

    if (mode === 0) {
      T(svg, 14, 20, near ? "(a) balanced on P" : net > 0 ? "(a) clockwise \u2014 up the step" : "(a) still on the ground",
        { "font-size": 11.5, "font-weight": 700, fill: near ? C.green : C.grey });
      const ans = `\\tau_F = 50.0(0.700) \\approx ${n3(got[0].tau)}\\ \\text{N m}`;
      r.set(`\\begin{aligned}${rows}\\\\[-2pt] ${netRow}\\\\[-2pt] ${ans}\\end{aligned}`, null,
        near
          ? `Both moments are ${n3(Math.abs(got[0].tau))} N m, so the wheel is balanced on the corner P: it is on the point of climbing. At W = 40.4 N the printed 50 N push is exactly enough \u2014 that is the answer to (a).`
          : net > 0
            ? `The push turns the wheel clockwise about P with ${n3(got[0].tau)} N m; the weight holds it back with ${n3(Math.abs(got[1].tau))} N m, so ${n3(net)} N m clockwise is left over and the wheel starts up the step. It climbs for any W below 40.4 N.`
            : `The weight holds the wheel with ${n3(Math.abs(got[1].tau))} N m about P, more than the ${n3(got[0].tau)} N m the 50 N push can give, so it stays on the ground. Bring W down to 40.4 N and the two moments match.`);
    } else {
      const arm = got[1].arm;
      const need = arm > 0.002 ? (Q26_W0 * armW) / arm : Infinity;
      const atMax = arm >= 1.9995;
      T(svg, 14, 20, atMax ? "(b) d\u22A5 at its maximum \u2014 2.000 m" : "(b) drag the point and its knob",
        { "font-size": 11.5, "font-weight": 700, fill: atMax ? C.green : C.grey });
      /* the answer line substitutes rounded numbers, so it carries a tilde */
      const fminRow = `F_{\\min} &= ${n3(need)}\\ \\text{N (just enough)}`;
      const ans = Number.isFinite(need)
        ? `F_{\\min} = \\frac{W(0.866)}{d_\\perp} = \\frac{${n3(Q26_W0)}(0.866)}{${m3(arm)}} \\approx ${n3(need)}\\ \\text{N}`
        : `F_{\\min} = \\frac{W(0.866)}{d_\\perp}: d_\\perp = 0 \\Rightarrow \\text{no finite force}`;
      r.set(`\\begin{aligned}${rows}\\\\[-2pt] ${fminRow}\\\\[-2pt] ${netRow}\\\\[-2pt] ${ans}\\end{aligned}`, null,
        atMax
          ? `d\u22A5 = 2.000 m is as long as an arm about P can get (the line of action is 2R from P, a diameter away), so ${n3(need)} N is the smallest force that will start the wheel up the step \u2014 the printed answer to (b). You are pushing ${n3(k * need)} N (k = ${k.toFixed(2)}): k > 1 means you push harder than the minimum, so the wheel climbs the step.`
          : Number.isFinite(need)
            ? `The force acts ${m3(arm)} m from P, so ${n3(need)} N is just enough to match the weight's ${n3(Q26_W0 * armW)} N m; you are pushing ${n3(k * need)} N (k = ${k.toFixed(2)}). Drag the point round the rim, turn its knob or use the angle slider until the arm reaches 2.000 m and only ${n3(Fmin)} N is needed. k > 1 means you push harder than the minimum, so the wheel climbs the step.`
            : `The line of action now runs through P, so the arm is zero and no force applied this way can turn the wheel about the corner. Give it an arm by turning the angle away from 0\u00B0 or 180\u00B0.`);
    }

    /* the angle slider, its knob state, the arm button and the play button follow the picture */
    if (mode === 1) {
      syncing = true;
      thS.set(clamp(Math.round(thetaDeg(bx, by, ba) * 10) / 10, 0, 360));
      syncing = false;
    }
    /* Only a net moment that would actually LIFT the wheel (clockwise about P) may play.
     * With the weight winning -- and at k = 1, where the wheel is on the point of climbing
     * and the net is still not positive -- the button is dead: no rotation, no animation. */
    const can = got.length > 0 && net > 0.05;
    playBtn.disabled = !can;
    /* a screen reader must hear what the greyed button shows: (a) with the weight winning and
     * (b) on the point of climbing are inert, not merely dimmed */
    playBtn.setAttribute("aria-disabled", can ? "false" : "true");
    playBtn.style.cursor = can ? "pointer" : "default";
    playBtn.style.opacity = can ? "" : "0.45";
    playBtn.style.filter = can ? "" : "grayscale(1)";
    /* the two ways of being dead read differently: the weight may win outright, or the two
     * moments may balance exactly (b) k = 1 and (a) at W = 40.4) -- then nothing starts */
    playBtn.title = can
      ? "swing the picture 30\u00B0 about P and back"
      : net < -0.05
        ? "the weight's moment wins \u2014 the wheel stays on the ground"
        : "on the point of climbing: the moments balance, so the wheel does not start";

    /* the camera: one scale for both turn directions, applied even at rest, so a swing
     * never changes the size of anything. Not recomputed while a swing is running. */
    /* the camera: ONE scale for the whole widget, decided at the first render and never
     * recomputed. Re-fitting on every render made the wheel change size while a point was
     * dragged (measured 184.19 -> 182.23 px between two angles in (b)); the user asked for the
     * wheel to keep one size, so the scale is locked and the picture is clipped rather than
     * rescaled if a drag reaches further than the locked scale allows. */
    if (!camLocked) {
      camK = Math.min(fitScale(1), fitScale(-1)) * 0.98;   // 2 % margin covers tab (b)
      camLocked = true;
    }
    swingK = camK;
    camG.setAttribute("transform",
      `translate(${Q26_PX} ${Q26_PY}) scale(${swingK}) translate(${-Q26_PX} ${-Q26_PY})`);
    applySwing();
  }

  /* ---- the swing: rotate the picture about P, hold, come back ----
   * 900 + 150 + 900 ms, smoothstep, direction from the net moment; the measuring layer fades out
   * over the first 6 deg and is exactly restored at the end. Readings never leave the unrotated
   * state, so d, tau and the net cannot change while it moves. */
  function applySwing() {
    if (!sceneG) return;
    /* rotate only: the camera group already carries the one fixed scale */
    sceneG.setAttribute("transform", `rotate(${phi} ${Q26_PX} ${Q26_PY})`);
    const op = Math.max(0, 1 - Math.abs(phi) / 6);
    for (const el of sceneG.querySelectorAll(".g-meas")) el.style.opacity = String(op.toFixed(3));
  }

  /* how far the picture may turn before a corner of 620 x 400 is crossed: the smallest uniform
   * zoom about P that keeps every drawn corner inside a 7 px margin (a camera, not a change of
   * shape, so every angle and ratio stays true and P does not move) */
  function fitScale(dir) {
    if (!sceneG) return 1;
    const a = (dir * Q26_SWING * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const PAD = 7;
    let k = 1;
    for (const el of [...sceneG.children]) {
      if (el.classList && el.classList.contains("g-meas")) continue;   // faded out while swinging
      let b;
      try { b = el.getBBox(); } catch { continue; }
      if (!b || !(b.width || b.height)) continue;
      for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
        const dx = x - Q26_PX, dy = y - Q26_PY;
        const rx = dx * c - dy * s, ry = dx * s + dy * c;
        if (rx > 1e-6) k = Math.min(k, (620 - PAD - Q26_PX) / rx);
        if (rx < -1e-6) k = Math.min(k, (Q26_PX - PAD) / -rx);
        if (ry > 1e-6) k = Math.min(k, (400 - PAD - Q26_PY) / ry);
        if (ry < -1e-6) k = Math.min(k, (Q26_PY - PAD) / -ry);
      }
    }
    return clamp(k, 0.6, 1);
  }

  function spin() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const live = gotNow.filter((o) => o.F >= 0.5);
    const net = live.reduce((a, o) => a + o.tau, 0);
    /* same rule as the button: a measured weight can hold the wheel, and then nothing
     * turns -- in particular it must never turn the other way */
    if (!live.length || net <= 0.05) { phi = 0; applySwing(); return; }
    const dir = 1;
    const total = Q26_UP + Q26_HOLD + Q26_DOWN;
    const t0 = performance.now();
    const step = (now) => {
      const ms = Math.min(total, now - t0);
      let k;
      if (ms <= Q26_UP) k = ms / Q26_UP;
      else if (ms <= Q26_UP + Q26_HOLD) k = 1;
      else k = 1 - (ms - Q26_UP - Q26_HOLD) / Q26_DOWN;
      k = Math.max(0, Math.min(1, k));
      k = k * k * (3 - 2 * k);                    // smoothstep: eases out of rest and back into it
      phi = dir * Q26_SWING * k;
      applySwing();                       // rotate only: the scale is fixed
      if (ms < total) raf = requestAnimationFrame(step);
      else { raf = 0; phi = 0; applySwing(); }
    };
    raf = requestAnimationFrame(step);
  }

  /* ---- controls ---- */
  const modeTabs = tabs(["(a) the 50 N push", "(b) the smallest force"], (i) => {
    mode = i;
    applyView(i);
    syncUI();
    render();
  });

  const playBtn = H("button", { type: "button", onclick: () => spin() }, ["\u25B6 play 30\u00B0 swing"]);
  /* Puts the tab you are on back to the state the widget opens in: (a) W = 40.4 N, the
   * printed answer;
   * (b) the point at the top of the rim (300, 60), its direction along +x (ba = 0),
   * k = 1.00 and the r sin(theta) layer shown. The three switches go back too - r off, W on,
   * F on - because the button promises "how it opened". The readings redraw with it. */
  const resetBtn = H("button", {
    type: "button", onclick: () => {
      if (mode === 0) {
        W = Q26_W0;
        wS.set(Q26_W0);
      } else {
        bx = 300; by = 60; ba = 0;
        k = 1; kS.set(1);
      }
      applyView(mode);
      render();
    }, title: "put this tab back to how it opened",
  }, ["Reset"]);
  const playRow = H("div", { class: "g-btns" }, [playBtn, resetBtn]);

  const wS = slider({
    label: "W (N)", min: 0, max: 100, step: 0.1, value: Q26_W0, play: false,
    fmt: (v) => v.toFixed(1) + " N",
  });
  wS.on((v) => { W = v; render(); });

  /* the angle: 0..360 measured at the point from the ray P -> point to the force, clockwise
   * positive, the same reading and the same sign as q2's sandbox. One step is 0.1 deg. */
  const thS = slider({
    label: "angle \u03B8 (degrees)", min: 0, max: 360, step: 0.1, value: 30, play: false,
    fmt: (v) => (Math.abs(v - Math.round(v)) < 0.05 ? v.toFixed(0) : v.toFixed(1)) + "\u00B0",
  });
  thS.on((v) => {
    if (syncing) return;
    if (mode !== 1) return;
    setTheta(v);
    render();
  });

  /* (b) how much harder than the minimum you push: F = k x F_min. k = 1 is the printed answer
   * and the wheel is on the point of climbing; above 1 the net moment is positive, so play works */
  const kS = slider({
    label: "push k \u00D7", min: 1, max: 2, step: 0.05, value: 1, play: false,
    fmt: (v) => "\u00D7" + v.toFixed(2),
  });
  kS.on((v) => { k = v; render(); });

  /* the best point: diametrically opposite P, with the force square to the radius, so the line of
   * action is a full 2R = 2.000 m from P and the force needed drops to 17.5 N */
  const bestBtn = H("button", { type: "button", onclick: () => {
    bx = 2 * Q26_CX - Q26_PX;
    by = 2 * Q26_CY - Q26_PY;
    ba = -60 * Math.PI / 180;
    render();
  } }, ["put it at the best point"]);

  /* three view switches: r (off, because the printed page prints no r), W and F (on).
   * Reset leaves them alone - they are how the reader is looking at the picture, not a state
   * of this tab. */
  const togState = [];
  let allBtn = null;                   // the show all / hide all switch, painted below
  const paintToggles = () => {
    for (const [btn, isOn] of togState) {
      const on = isOn();
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.style.background = on ? C.blueSoft : "#fff";
      btn.style.color = on ? C.ink : C.grey;
      btn.style.borderColor = on ? C.blue : C.soft;
    }
    if (allBtn) allBtn.textContent = (pShown && rShown && fShown && wShown && armShown)
      ? "hide all" : "show all";
  };
  const togBtn = (label, isOn, flip, title) => {
    const b = H("button", { type: "button", onclick: () => { flip(); paintToggles(); render(); } }, [label]);
    b.title = title;
    togState.push([b, isOn]);
    return b;
  };
  const pBtn = togBtn("P", () => pShown, () => { pShown = !pShown; },
    "show or hide the corner P: the pivot every moment is taken about");
  const rBtn = togBtn("r", () => rShown, () => { rShown = !rShown; },
    "show or hide r: the line from P to the point where each force acts, and its value");
  const fBtn = togBtn("F", () => fShown, () => { fShown = !fShown; }, "show or hide the force F: its arrow and its label");
  const wBtn = togBtn("W", () => wShown, () => { wShown = !wShown; }, "show or hide the weight W: its arrow and its label");
  const armBtn = togBtn("d sin\u03B8", () => armShown, () => { armShown = !armShown; },
    "show or hide the moment layer: d\u22A5, its right angle, the angle \u03B8 and the d\u22A5 value");
  /* show all / hide all: one switch for a reader comparing the drawing with the printed page. hide all
   * turns off every added layer and keeps only the force arrows, so what is left is the printed
   * picture; the reading column never moves either way. */
  allBtn = H("button", { type: "button", onclick: () => {
    const allOn = pShown && rShown && fShown && wShown && armShown;
    if (allOn) {
      /* hide all keeps the force arrow: it is the question's own setup (in (a) the printed 50 N
       * push), so what is left is the printed picture, not an empty wheel */
      pShown = rShown = wShown = armShown = false;
      fShown = true;
    } else {
      pShown = rShown = fShown = wShown = armShown = true;
    }
    paintToggles();
    render();
  } }, ["show all"]);
  allBtn.title = "show every layer, or hide them all and leave only the printed picture";
  const tools = H("div", { class: "g-btns" }, [pBtn, rBtn, fBtn, wBtn, armBtn, allBtn]);
  const bestRow = H("div", { class: "g-btns" }, [bestBtn]);
  paintToggles();

  function syncUI() {
    /* the hidden attribute alone loses to .g-slider's display:flex, and to nothing else, so the
     * slider needs the inline display too or it stays on screen in the wrong mode */
    wS.el.hidden = mode !== 0;
    wS.el.style.display = mode === 0 ? "" : "none";
    thS.el.hidden = mode !== 1;
    thS.el.style.display = mode === 1 ? "" : "none";
    kS.el.hidden = mode !== 1;
    kS.el.style.display = mode === 1 ? "" : "none";
    bestBtn.hidden = mode !== 1;
  }

  /* ---- dragging in (b): the point slides round the rim, the knob sets the direction ---- */  let drag = null;
  const at = (e) => {
    /* the viewBox is 620 x 400 but the CSS box rarely keeps that ratio, so the drawing sits
     * letterboxed inside it. The screen matrix carries that scale and offset, so its inverse
     * puts a pointer exactly where the drawing thinks it is -- no per-axis guesswork. */
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = svg.createSVGPoint ? svg.createSVGPoint() : new DOMPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  svg.addEventListener("pointerdown", (e) => {
    if (mode !== 1) return;
    const [x, y] = at(e);
    drag = Math.hypot(x - bx, y - by) <= 28 ? "pt"
      : Math.hypot(x - knobAt[0], y - knobAt[1]) <= 22 ? "tip" : null;
    if (!drag) return;
    try { svg.setPointerCapture(e.pointerId); } catch { /* the moves still arrive */ }
    e.preventDefault();
  });
  svg.addEventListener("pointermove", (e) => {
    /* (b) is the only tab with a draggable point, so the cursor says what can be grabbed:
     * grab over the point or its knob, grabbing while it is being moved */
    if (!drag) {
      if (mode === 1) {
        const [hx, hy] = at(e);
        const near = Math.hypot(hx - bx, hy - by) <= 28 || Math.hypot(hx - knobAt[0], hy - knobAt[1]) <= 22;
        svg.style.cursor = near ? "grab" : "";
      } else if (svg.style.cursor) svg.style.cursor = "";
      return;
    }
    svg.style.cursor = "grabbing";
    const [x, y] = at(e);
    if (drag === "pt") {
      const ang = Math.atan2(y - Q26_CY, x - Q26_CX);   // stay on the rim, wherever the finger is
      bx = Q26_CX + Q26_R * Math.cos(ang);
      by = Q26_CY + Q26_R * Math.sin(ang);
    } else {
      ba = Math.atan2(y - by, x - bx);
    }
    render();
    e.preventDefault();
  });
  const off = () => { drag = null; svg.style.cursor = ""; };
  svg.addEventListener("pointerup", off);
  svg.addEventListener("pointercancel", off);

  /* the render above computes `got` inside; keep it for spin() and the button state */

  /* v240 sized every reader control to the screen (--tap); this widget's buttons were left at
   * 40 CSS px, under that floor. Raise them here, scoped to this widget, without touching the
   * shared sheet or any other book's controls. */
  const tapStyle = document.createElement("style");
  tapStyle.textContent = ".q26-tap button { min-height: 44px; }";
  root.classList.add("q26-tap");
  root.append(tapStyle);

  root.append(
    question("A wheel of radius 1 m rests against a 0.5 m step. In (a) a horizontal 50 N pushes the top of its 0.2 m axle. In (b) the weight is the printed 40.4 N: find the smallest force, and where to put it.", [
      "Take moments about the step corner P: the wheel climbs when the push's moment beats the weight's",
      "The weight's arm about P is $\\sqrt{1^2 - 0.5^2} = 0.866$ m",
      "In (b) drag the force point round the rim and its knob, or set the angle \u03B8: the longest arm possible is $2R = 2.000$ m",
    ]),
    modeTabs,
    playRow,
    svg,
    bestRow,
    tools,
    thS.el,
    kS.el,
    wS.el,
    r.el,
  );

  syncUI();
  render();
}
/* ---------------- Q30: the ladder against a wall ----------------
 *
 * This replaces the small play-video panel on page 14 with the model behind it. A 4 m ladder
 * rests at 60 deg against a wall, its foot on the ground at P. The ladder weighs 1000 N and a
 * 500 N person stands x metres up it (x = 0 means nobody is on it). Nothing is written by hand:
 *
 *   moments about P:   N (4 sin 60) = 1000 (2 cos 60) + 500 (x cos 60)
 *   so                 N = (1000 + 250 x) / (4 sin 60),  with 4 sin 60 = 3.4641
 *   horizontal balance f = N, and the floor can supply at most 400 N
 *
 * Read back out of the reader (x in m, N and f in N):
 *   x = 0     -> N = 289, f = 289   (the printed answers (a) and (b))
 *   x = 1.00  -> N = 361, f = 361
 *   x = 1.54  -> N = 400, f = 400   limiting equilibrium - about to slip
 *   x = 2.00  -> N = 433, f = 433   slips
 *   x = 4.00  -> N = 577, f = 577   slips   (the printed (c) gives x = 1.54 m for f = 400 N)
 *
 * The drawing is 620 x 400 at 80 px per metre, with the wall on the LEFT and the foot P on the
 * RIGHT, as the printed figures have it: P at (430, 358), the wall standing at x = 430 - 4 cos 60
 * * 80 = 270, the ladder top at y = 358 - 4 sin 60 * 80 = 80.9. N is drawn from the wall towards
 * the ladder (rightwards), f from P towards the wall (leftwards) with the 400 N limit tick on
 * that same side, and the 60 deg at P opens towards the wall. The N and f bars share one scale,
 * 400 N = 110 px, so f can be read straight against the limit tick.
 *
 * Three details of the printed figures (measured off the 3x / 4x crops of page 12, Fig.a-c):
 *   - R, the ground's normal reaction at P: a vertical arrow up from P, label "R" to its right at
 *     the arrow's shoulder. Fig.b draws it as R and Fig.c as R' (the limiting case); this widget
 *     steps through every x in one drawing, so it always writes R. It has no moment about P, so
 *     it changes no number. Fixed length 44 px - it is a reaction at P, not one of the scaled
 *     N / f bars, so it is deliberately not drawn at 0.275 px per newton.
 *   - "smooth wall" beside the wall's top (Fig.a: grey, with a short leader touching the wall) and
 *     "rough ground" above the ground to the right of P. The labels matter physically: the wall is
 *     smooth, so N has no vertical companion; the ground is rough, so it can supply f.
 *   - "4 m" as bare text beside the ladder's middle, no dimension line and no arrows: that is what
 *     the printed Fig.a has (6x crop of the ladder's middle). An earlier version drew a thin line
 *     parallel to the ladder with an arrowhead at each end, but it had to stop 0.15 m short at both
 *     ends to stay out of the wall hatching and the ground, i.e. it under-measured the 4 m it
 *     labelled - worse than no line at all.
 *   - the person's "500 N" label moves itself out of the way (see nudgePersonLabel): it is the only
 *     label that travels, so it yields to the fixed ones instead of covering them.
 */
const Q30_W = 620, Q30_H = 400;
/* The printed figure (page 12, Fig.a-c) has the wall on the LEFT and the foot P on the RIGHT: the
 * ladder runs from the wall at the top left down to P at the bottom right, N pushes away from the
 * wall (to the right) and the friction acts to the left, back towards the wall. So the unit vector
 * up the ladder has a NEGATIVE x component. P sits at x = 430, which keeps the wall at x = 270 -
 * the same place it has always been - and leaves the longest N bar (577 N at x = 4 m, 158.7 px)
 * ending at x = 428.7, clear of the reading column at 462. */
const Q30_GX = 430, Q30_GY = 358;                 // the foot of the ladder, P
const Q30_S = 80;                                 // px per metre
const Q30_A = Math.PI / 3;                        // 60 deg to the ground
const Q30_UX = -Math.cos(Q30_A), Q30_UY = -Math.sin(Q30_A);   // up the ladder: up and LEFT
const Q30_LEN = 4, Q30_BODY = 1000, Q30_PERSON = 500, Q30_LIMIT = 400;
const Q30_FPX = 110 / Q30_LIMIT;                  // px per newton for the N and f bars
const Q30_WPX = 70 / Q30_BODY;                    // px per newton for the weights
const Q30_TOPX = Q30_GX + Q30_LEN * Q30_UX * Q30_S;   // 270, where the ladder meets the wall
const Q30_TOPY = Q30_GY + Q30_LEN * Q30_UY * Q30_S;   // 80.87
const Q30_RLEN = 44;                               // R, the ground's reaction at P, fixed length px

function jq30(root) {
  const svg = scene(Q30_W, Q30_H);
  svg.style.touchAction = "none";
  const r = readout();
  let x = 0;                                      // how far up the ladder the person stands, m
  let personLab = null;                           // the "500 N" text, nudged after everything is drawn

  /* ---- the physics, derived from the four printed numbers ---- */
  const arm = Q30_LEN * Math.sin(Q30_A);                                 // 4 sin 60 = 3.4641 m
  const bodyTerm = Q30_BODY * (Q30_LEN / 2) * Math.cos(Q30_A);           // 1000 (2 cos 60) = 1000
  const personPerM = Q30_PERSON * Math.cos(Q30_A);                       // 500 cos 60 = 250 per m
  const NAt = (xx) => (bodyTerm + personPerM * xx) / arm;
  const fAt = (xx) => NAt(xx);                                           // horizontal balance: f = N
  const xLimit = (Q30_LIMIT * arm - bodyTerm) / personPerM;              // 1.5426 m
  const px = (xx) => Q30_GX + xx * Q30_UX * Q30_S;
  const py = (xx) => Q30_GY + xx * Q30_UY * Q30_S;

  /* "limiting" is the one slider step whose friction lands on 400 N: x = 1.54 gives 399.8 N and
   * x = 1.55 gives 400.5 N, so a half-newton band around the limit separates the three states. */
  const stateOf = (xx) => {
    const f = fAt(xx);
    if (xx < 0.005) return "empty";
    if (Math.abs(f - Q30_LIMIT) <= 0.4) return "limit";
    return f > Q30_LIMIT ? "slip" : "ok";
  };

  function arrow(x1, y1, x2, y2, color, w, head) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const bx = x2 - Math.cos(a) * head, by = y2 - Math.sin(a) * head;
    const nx = -Math.sin(a) * head * 0.42, ny = Math.cos(a) * head * 0.42;
    S("line", { x1, y1, x2: bx, y2: by, stroke: color, "stroke-width": w, "stroke-linecap": "round" }, svg);
    S("polygon", { points: `${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`, fill: color }, svg);
  }

  /* ---- the stage: wall, ground and the ladder itself ---- */
  function drawStage() {
    // the wall, with its hatching on the far side (the left), as the printed figure has it
    S("line", { x1: Q30_TOPX, y1: 24, x2: Q30_TOPX, y2: Q30_GY, stroke: C.line, "stroke-width": 3 }, svg);
    for (let yy = 30; yy < Q30_GY - 4; yy += 16) {
      S("line", { x1: Q30_TOPX, y1: yy, x2: Q30_TOPX - 9, y2: yy + 9,
        stroke: C.line, "stroke-width": 1.4, "stroke-opacity": 0.4 }, svg);
    }
    S("line", { x1: 36, y1: Q30_GY, x2: Q30_W - 20, y2: Q30_GY, stroke: C.line, "stroke-width": 2.4 }, svg);
    for (let xx = 44; xx < Q30_W - 24; xx += 16) {
      S("line", { x1: xx, y1: Q30_GY, x2: xx - 9, y2: Q30_GY + 9,
        stroke: C.line, "stroke-width": 1.4, "stroke-opacity": 0.4 }, svg);
    }
    // the ladder, drawn as a bar with rungs so it is not mistaken for a plank
    S("line", { x1: Q30_GX, y1: Q30_GY, x2: Q30_TOPX, y2: Q30_TOPY,
      stroke: C.line, "stroke-width": 9, "stroke-linecap": "round" }, svg);
    S("line", { x1: Q30_GX, y1: Q30_GY, x2: Q30_TOPX, y2: Q30_TOPY,
      stroke: C.soft, "stroke-width": 5, "stroke-linecap": "round" }, svg);
    const nx = Q30_UY, ny = -Q30_UX;               // square to the ladder
    for (let k = 0.5; k < Q30_LEN; k += 0.5) {
      S("line", { x1: px(k) - nx * 8, y1: py(k) - ny * 8, x2: px(k) + nx * 8, y2: py(k) + ny * 8,
        stroke: C.line, "stroke-width": 1.6, "stroke-opacity": 0.55 }, svg);
    }

    /* ---- the 60 deg at P, opening towards the wall, exactly as Fig.a draws it: an open arc from
     * the ground pointed at the wall (180 deg on screen) round to the ladder (240 deg) ---- */
    const AR = 46;
    const ex = Q30_GX + AR * Math.cos((4 * Math.PI) / 3), ey = Q30_GY + AR * Math.sin((4 * Math.PI) / 3);
    S("path", {
      d: `M${Q30_GX - AR},${Q30_GY} A${AR},${AR} 0 0 1 ${ex.toFixed(2)},${ey.toFixed(2)}`,
      fill: "none", stroke: C.line, "stroke-width": 1.1, "stroke-opacity": 0.5,
    }, svg);
    T(svg, Q30_GX - 54, Q30_GY - 30, "60\u00B0",
      { "text-anchor": "middle", "font-size": 11.5, fill: C.grey,
        stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });

    /* ---- "4 m" beside the ladder's middle, on the wall side. The printed Fig.a carries the bare
     * text only - no dimension line, no arrows, no end ticks (checked on the 6x crop of the
     * ladder's middle) - so the line this widget first drew has gone: it had to stop 0.15 m short
     * of each end to keep clear of the wall hatching and the ground, and a student could measure
     * it against the 4 m it claims. 30 px inside the ladder keeps it clear of both weight labels
     * and reads as the ladder's own length rather than the wall's height. ---- */
    T(svg, px(2) + nx * 30, py(2) + ny * 30 + 4, "4 m",
      { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.grey,
        stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });

    /* ---- the two surfaces: "smooth wall" (so N has no vertical companion) beside the wall's
     * top, and "rough ground" (so the floor can supply f) above the ground right of P, both as
     * Fig.a prints them: grey, each with a short leader touching the surface it names. The wall
     * text sits at y = 34, right of the moment equation and above the N label, because the
     * person's "500 N" label reaches (281..313, 42..60) at x = 4 and collided with it at y = 46. ---- */
    T(svg, 300, 34, "smooth wall",
      { "font-size": 9.5, fill: C.grey });
    S("line", { x1: 298, y1: 33, x2: 271.5, y2: 41, stroke: C.grey, "stroke-width": 1,
      "stroke-opacity": 0.6 }, svg);
    T(svg, 470, 298, "rough ground",
      { "font-size": 9.5, fill: C.grey });
    // the leader runs almost straight down to the ground right of P, clear of R's arrow and label
    S("line", { x1: 473, y1: 304, x2: 471, y2: 351, stroke: C.grey, "stroke-width": 1,
      "stroke-opacity": 0.6 }, svg);
  }

  function drawPerson() {
    // nobody on the ladder at all (Fig.b has no figure): the ghost head sat exactly on R's shaft
    if (x < 0.005) return;
    const cx = px(x), cy = py(x);
    const col = C.ink;
    S("circle", { cx, cy: cy - 21, r: 4.6, fill: "none", stroke: col, "stroke-width": 2 }, svg);
    S("line", { x1: cx, y1: cy - 16.4, x2: cx, y2: cy - 6, stroke: col, "stroke-width": 2.2, "stroke-linecap": "round" }, svg);
    S("line", { x1: cx - 6, y1: cy - 13, x2: cx + 6, y2: cy - 13, stroke: col, "stroke-width": 1.8, "stroke-linecap": "round" }, svg);
    S("line", { x1: cx, y1: cy - 6, x2: cx - 5.5, y2: cy, stroke: col, "stroke-width": 1.8, "stroke-linecap": "round" }, svg);
    S("line", { x1: cx, y1: cy - 6, x2: cx + 5.5, y2: cy, stroke: col, "stroke-width": 1.8, "stroke-linecap": "round" }, svg);
  }

  /* ---- the person's "500 N" label yields when it would touch another label ----
   * It sits 30 px above the person's feet, so as x runs 0 -> 4 it sweeps a band roughly 22..50 px
   * outside the ladder. Two labels that never move sit in that band: R at the shoulder of the
   * ground reaction (hit at x = 0.01..0.17) and the canvas "N = ..." at the ladder's top (hit at
   * x = 3.52..3.71). Same approach as q2's nudgeArmLabels: the moving label tries a fixed list of
   * offsets - first along the ladder it belongs to, then square to it - and takes the first one
   * whose box touches neither a text nor a dot (2 px of slack, so the halos do not kiss). If every
   * offset touches something it stays where it is; the QA sweep then reports the overlap instead
   * of this function hiding it. Returns the offset it used, or null when nothing was clear. */
  function nudgePersonLabel(el) {
    let fixed;
    try {
      fixed = [
        ...[...svg.querySelectorAll("text")].filter((t) => t !== el)
          .map((t) => { const b = t.getBBox(); return { x: b.x, y: b.y, width: b.width, height: b.height }; }),
        ...[...svg.querySelectorAll("circle")].map((c) => {
          const ccx = Number(c.getAttribute("cx")), ccy = Number(c.getAttribute("cy")), r = Number(c.getAttribute("r")) || 0;
          return { x: ccx - r - 2, y: ccy - r - 2, width: 2 * r + 4, height: 2 * r + 4 };
        }),
      ];
      el.getBBox();
    } catch { return null; }
    const hit = (a, b) => Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) + 1
      && Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y) + 1;
    const GAP = 2;                                   // wanted clearance, so the two halos do not kiss
    const own = el.getBBox();
    const box = { x: own.x, y: own.y, width: own.width, height: own.height };
    const clearAt = (dx, dy) => {
      const b = { x: box.x + dx - GAP, y: box.y + dy - GAP,
        width: box.width + 2 * GAP, height: box.height + 2 * GAP };
      return !fixed.some((f) => hit(f, b));
    };
    const here = fixed.filter((f) => hit(f, box));
    const x0 = Number(el.getAttribute("x")), y0 = Number(el.getAttribute("y"));
    const place = (dx, dy) => {
      if (dx) el.setAttribute("x", x0 + dx);
      if (dy) el.setAttribute("y", y0 + dy);
      return [dx, dy];
    };
    if (!here.length) return [0, 0];

    /* Which way to move: away from what it touches. A neighbour above means go down the ladder,
     * a neighbour below means go up it - that is what puts the label under the canvas N label at
     * x = 3.52 and above R at x = 0.01, while staying beside the person who owns it. */
    const above = here.some((f) => f.y + f.height / 2 < box.y + box.height / 2);
    const dirs = above
      ? [[-Q30_UX, -Q30_UY], [Q30_UX, Q30_UY], [-Q30_UY, Q30_UX], [Q30_UY, -Q30_UX]]
      : [[Q30_UX, Q30_UY], [-Q30_UX, -Q30_UY], [Q30_UY, -Q30_UX], [-Q30_UY, Q30_UX]];
    for (const k of [13, 26, 39, 52, 65]) {
      for (const [ux, uy] of dirs) {
        const dx = Math.round(ux * k), dy = Math.round(uy * k);
        if (clearAt(dx, dy)) return place(dx, dy);
      }
    }
    return null;                                     // nothing clear: stays put, and QA says so
  }

  function render() {
    clear(svg);
    const N = NAt(x), f = fAt(x), st = stateOf(x);
    drawStage();

    /* ---- the two weights, drawn from the point on the ladder where each one acts ---- */
    const mwx = px(Q30_LEN / 2), mwy = py(Q30_LEN / 2);       // the ladder's weight, at its middle
    arrow(mwx, mwy, mwx, mwy + Q30_BODY * Q30_WPX, C.ink, 3, 10);
    // the label goes on the far side of the arrow from the ladder, which crosses the near side.
    // With the wall on the left the ladder runs down-right, so the far side is now the left one.
    T(svg, mwx - 9, mwy + Q30_BODY * Q30_WPX - 4, "1000 N",
      { "text-anchor": "end", "font-size": 10.5, "font-weight": 700, fill: C.ink,
        stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });
    /* the figure and its weight arrow share one threshold, x >= 0.005: the moment equation counts
     * the person from x > 0, so the drawing must never show the person without the 500 N arrow (or
     * the arrow without the person). The slider steps in 0.01, so x = 0.01 is the first step that
     * has a person - and it used to draw the figure with no arrow at all. */
    if (x >= 0.005) {
      const cx = px(x), cy = py(x);
      arrow(cx, cy, cx, cy + Q30_PERSON * Q30_WPX, C.ink, 3, 10);
      /* the person's label sits above their head and on the open side of the ladder: the middle
       * of the ladder is where the person crosses the ladder's own weight arrow, and two "N"
       * labels on one line there read as a single number. It is the one label that travels, so it
       * is the one that yields: nudgePersonLabel moves it clear of R and of the canvas N label. */
      personLab = T(svg, cx + 8, cy - 30, "500 N",
        { "text-anchor": "start", "font-size": 10.5, "font-weight": 700, fill: C.ink,
          stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });
    } else personLab = null;

    /* ---- the wall's reaction N, and the friction f it forces on the floor ----
     * N pushes away from the wall (to the right, into the ladder), as the printed Fig.b draws it;
     * f acts back towards the wall (to the left). The printed f sits ON the ground line, a little
     * above it - this drawing instead puts the f bar 9 px BELOW the line, and the label 17 px
     * lower still. That is a deliberate difference, not a copy of the print: the 60 deg arc and
     * its "60 deg" label need the space just above the ground at P, and the bar cannot share it. */
    arrow(Q30_TOPX, Q30_TOPY, Q30_TOPX + N * Q30_FPX, Q30_TOPY, C.blue, 3.4, 11);
    T(svg, Q30_TOPX + N * Q30_FPX / 2, Q30_TOPY - 9, `N = ${sig3(N)} N`,
      { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.blue,
        stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });
    arrow(Q30_GX, Q30_GY + 9, Q30_GX - f * Q30_FPX, Q30_GY + 9, C.red, 3.4, 11);
    T(svg, Q30_GX - f * Q30_FPX / 2, Q30_GY + 26, `f = ${sig3(f)} N`,
      { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.red,
        stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" });

    /* ---- R, the ground's normal reaction at P. Vertical, so it has no moment about P and changes
     * no number, but Fig.b (R) and Fig.c (R') both draw it and a student reading the book will look
     * for it. Fixed length, label at the arrow's shoulder on its right, as the print has it. ---- */
    arrow(Q30_GX, Q30_GY, Q30_GX, Q30_GY - Q30_RLEN, C.ink, 3, 10);
    T(svg, Q30_GX + 9, Q30_GY - Q30_RLEN + 16, "R",
      { "text-anchor": "start", "font-size": 12.5, "font-weight": 700, fill: C.ink });

    /* ---- the 400 N limit, on the same scale as the two bars above, on f's side ---- */
    const lx = Q30_GX - Q30_LIMIT * Q30_FPX;
    S("line", { x1: lx, y1: Q30_GY - 10, x2: lx, y2: Q30_GY + 10, stroke: C.red, "stroke-width": 1.6,
      "stroke-dasharray": "4 3" }, svg);
    // the label sits above the tick: beside it, the f label (centred on a bar that ends at the
    // tick once f reaches the limit) runs into it - seen at x = 2.00 m, 00:16
    T(svg, lx, Q30_GY - 24, "400 N limit",
      { "text-anchor": "middle", "font-size": 9.5, fill: C.red });

    drawPerson();

    // P, the point every moment is taken about, labelled below and to the right as printed
    S("circle", { cx: Q30_GX, cy: Q30_GY, r: 4.5, fill: C.ink, stroke: "#fff", "stroke-width": 1.6 }, svg);
    T(svg, Q30_GX + 11, Q30_GY + 13, "P", { "text-anchor": "start", "font-size": 12.5, "font-weight": 700, fill: C.ink });

    // the moment equation, split over two lines the way the printed solution splits it
    T(svg, 14, 18, "Take moments about P:", { "font-size": 10.5, fill: C.grey });
    T(svg, 14, 34, "N(4 sin 60\u00B0) = 1000(2 cos 60\u00B0)", { "font-size": 12, "font-weight": 700, fill: C.ink });
    T(svg, 14, 50, "+ 500(x cos 60\u00B0)", { "font-size": 12, "font-weight": 700, fill: C.ink });

    /* ---- the state, written under the ground line on the left, clear of the friction label ---- */
    const talk = st === "empty" ? ["no one on the ladder", C.grey]
      : st === "limit" ? ["limiting equilibrium \u2014 about to slip", C.amber]
        : st === "slip" ? ["slips", C.red]
          : ["equilibrium", C.green];
    T(svg, 14, Q30_H - 8, talk[0], { "font-size": 12.5, "font-weight": 700, fill: talk[1] });

    drawColumn(N, f, st);
    // last, so the nudge sees every label and both dots (P and the person's head)
    if (personLab) nudgePersonLabel(personLab);
    writeReading(N, f, st);
  }

  function drawColumn(N, f, st) {
    const cx = 462;
    T(svg, cx, 42, "at the wall", { "font-size": 10.5, fill: C.grey });
    T(svg, cx, 68, `N = ${sig3(N)} N`, { "font-size": 13, "font-weight": 700, fill: C.blue });
    T(svg, cx, 88, `f = ${sig3(f)} N`, { "font-size": 12.5, "font-weight": 700, fill: C.red });
    T(svg, cx, 104, `limit ${Q30_LIMIT} N`, { "font-size": 10.5, fill: C.grey });
    T(svg, cx, 132, `x = ${x.toFixed(2)} m`, { "font-size": 13, "font-weight": 700, fill: C.ink });
    T(svg, cx, 156, "N = (1000 + 250x) / 3.464", { "font-size": 10.5, fill: C.grey });
    T(svg, cx, 172, "f = N (horizontal balance)", { "font-size": 10.5, fill: C.grey });
    T(svg, cx, 194, `slips once x > ${xLimit.toFixed(2)} m`, { "font-size": 10.5,
      fill: st === "slip" ? C.red : C.grey });
  }

  function writeReading(N, f, st) {
    const latex = `N = ${sig3(N)}\\ \\text{N}\\qquad f = ${sig3(f)}\\ \\text{N}`;
    /* the two sides are both rounded for display (N to 3 s.f., the arm to 3 d.p.), so the line is
     * an approximation, not an identity: 577 x 3.464 = 1998.7 against 1000 + 1000, and
     * 400 x 3.464 = 1385.6 against 1000 + 385. An "=" there is a 1.3 N m lie. */
    const moment = `${sig3(N)} \u00D7 ${arm.toFixed(3)} \u2248 ${sig3(bodyTerm)} + ${sig3(personPerM * x)}`;
    let caption;
    if (st === "empty") {
      caption = `Nobody on the ladder: N(4 sin 60\u00B0) = 1000(2 cos 60\u00B0) gives N = ${sig3(N)} N, and horizontal balance makes f = N = ${sig3(f)} N, far below the ${Q30_LIMIT} N the floor can supply.`;
    } else if (st === "limit") {
      caption = `The floor is at its limit: f has reached ${Q30_LIMIT} N, so N = ${sig3(N)} N and the moment equation gives x = ${xLimit.toFixed(2)} m. One step further and the foot needs more friction than the floor has.`;
    } else if (st === "slip") {
      caption = `At x = ${x.toFixed(2)} m the balance needs f = N = ${sig3(f)} N, more than the ${Q30_LIMIT} N the floor can supply, so the foot slides out and the ladder slips.`;
    } else {
      caption = `x = ${x.toFixed(2)} m: taking moments about P, ${moment} gives N = ${sig3(N)} N, and horizontal balance gives f = N = ${sig3(f)} N \u2014 still below the ${Q30_LIMIT} N limit.`;
    }
    r.set(latex, null, caption);
  }

  /* ---- the controls: a slider for x, and the person can be dragged up the ladder ---- */
  const sfc = slider({
    label: "x (m)", min: 0, max: Q30_LEN, step: 0.01, value: 0, play: false,
    fmt: (v) => v.toFixed(2) + " m",
  });
  let syncing = false;
  function setX(v) {
    x = Math.max(0, Math.min(Q30_LEN, Math.round(v * 100) / 100));
    syncing = true;
    sfc.set(x);
    syncing = false;
    render();
  }
  sfc.on((v) => { if (!syncing) { x = v; render(); } });

  let drag = false;
  const at = (e) => {
    const b = svg.getBoundingClientRect();
    const k = Q30_W / b.width;
    return [(e.clientX - b.left) * k, (e.clientY - b.top) * k];
  };
  svg.addEventListener("pointerdown", (e) => {
    const [mx, my] = at(e);
    // the grab area is a 46 px circle round the person's body, not the 9 px head
    if (Math.hypot(mx - px(x), my - (py(x) - 12)) <= 23) {
      drag = true;
      try { svg.setPointerCapture(e.pointerId); } catch { /* the moves still arrive */ }
      e.preventDefault();
    }
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const [mx, my] = at(e);
    const along = ((mx - Q30_GX) * Q30_UX + (my - Q30_GY) * Q30_UY) / Q30_S;
    setX(along);
    e.preventDefault();
  });
  const up = (e) => {
    if (!drag) return;
    drag = false;
    try { svg.releasePointerCapture(e.pointerId); } catch { /* already gone */ }
  };
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", () => { drag = false; });

  root.append(
    question("A 4 m ladder rests against a wall at 60\u00B0 to the ground; the ladder weighs 1000 N and a 500 N person stands x metres up it. Find the wall's reaction N, the friction f at the foot, and how high the person can climb before the foot slips (the floor supplies at most 400 N of friction).", [
      "Take moments about the foot P: only N, the ladder's weight and the person's weight have moments there",
      "The wall's reaction and the friction are the only two horizontal forces, so they are equal",
      "Slide x up and watch f grow until it reaches the 400 N the floor can give",
      "Drag the person up the ladder, or use the slider",
    ]),
    svg,
    sfc.el,
    r.el,
  );

  setX(0);
}

/* ---------------- Q32: the bending lift (Fig x) ----------------
 *
 * Measured on pages/p16.jpg, which renders at 3 px per pt (1786 x 2526 px for 595 x 842 pt):
 *   the spine's printed bar lies flat - its centre line is y = 382.5 px = 127.5 pt below the page's
 *   top edge - so the spine makes 0 deg with the horizontal. P (the bar's left end) is at
 *   x = 1124 px = 374.7 pt, Q (its right end) at x = 1415 px = 471.7 pt, so the printed bar is
 *   291 px = 97.0 pt long. The three dots stand at x = 1248 (W), 1299 (F) and 1396 (L) px, that is
 *   41.3, 58.3 and 90.7 pt from P. The printed dimension lines lie at y = 454, 546 and 577 px and
 *   read 30, 35 and 50 cm, every one measured from P - they are not chained (30 + 35 is not 50).
 *   The printed F arrow is drawn at 13.6 deg above the spine (least squares through its stem), but
 *   the page labels it 10 deg. The label is the physics: 0.35 sin 10 = 0.0608 m of arm and
 *   F = 3290 N close the moment sum, so this drawing uses 10 deg and one honest scale
 *   (1 m = 720 px) rather than the print's schematic spacing, where the 30 cm arrow stops at 43 %
 *   of the bar while the 50 cm one reaches 93 %.
 *
 * W is the weight of the upper body, F the back muscles' resultant, L the hands and the box. R, the
 * force the pivot puts on the spine, is deliberately not printed - part (a) asks for its direction -
 * so it has a switch of its own, off to begin with. Everything on the page is red; here each force
 * carries one colour, so the arm of the force being measured can be followed on its own.
 */
const Q32_S = 720;                        // px per metre: the 0.50 m spine is 360 px
const Q32_PX = 110, Q32_PY = 150;         // P, the pivot, on the spine's centre line
const Q32_W = 620, Q32_H = 430;
const Q32_LEN = 0.50;                     // m, P to Q - the page's 50 cm
const Q32_W_AT = 0.30, Q32_F_AT = 0.35;   // m, where W and F act - the page's 30 cm and 35 cm
const Q32_ANG = (10 * Math.PI) / 180;     // the page's 10 deg between F and the spine
const Q32_WT = 500, Q32_LD = 100;         // N, the two values part (b) gives

const q32at = (m) => Q32_PX + m * Q32_S;
const Q32_ARM = Q32_F_AT * Math.sin(Q32_ANG);                      // 0.0608 m
const Q32_F = (Q32_WT * Q32_W_AT + Q32_LD * Q32_LEN) / Q32_ARM;    // 3290.7 N
const Q32_RS = Q32_F * Math.cos(Q32_ANG);                          // 3240.7 N along the spine
const Q32_RP = Q32_WT + Q32_LD - Q32_F * Math.sin(Q32_ANG);        // 28.7 N square to it, up

/* Three significant figures at the right decade - 3290, 3240, 0.0608, 150 - for the two answers
 * part (b) asks for. (sig3 above writes 100 and up to the nearest whole number, which turns 3290.7
 * into 3291: the book prints 3290, which is 3.29 x 10^3.) */
const sf3 = (v) => {
  if (!Number.isFinite(v)) return "\u2014";
  if (Math.abs(v) < 0.0005) return "0";
  const e = Math.floor(Math.log10(Math.abs(v)));
  const f = 10 ** (e - 2);
  return String(Number((Math.round(v / f) * f).toPrecision(3)));
};

function jq32(root) {
  const svg = scene(Q32_W, Q32_H);
  const r = readout();
  const Y = Q32_PY;

  let sel = "F";                        // the force being measured - W, F or L
  let pShown = true;                    // P's label and its pivot mark (both on the page)
  let rShown = false;                   // r: P to the point, drawn beside the spine
  let RShown = false;                   // R: the pivot's reaction - not printed, so it starts off
  let fShown = true, wShown = true, lShown = true;   // the three printed forces
  let armShown = false;                 // d_perp, its right angle, theta and the value

  /* One entry per force: where it acts along the spine, how big it is, which way it points on
   * screen, and theta, the angle it makes with the spine - the angle whose sine gives its arm. */
  const F3 = {
    W: { at: Q32_W_AT, mag: Q32_WT, u: [0, 1], th: 90, cw: 1, color: C.red, lab: "W" },
    F: { at: Q32_F_AT, mag: Q32_F, u: [-Math.cos(Q32_ANG), -Math.sin(Q32_ANG)], th: 10, cw: -1,
      color: C.blue, lab: "F" },
    L: { at: Q32_LEN, mag: Q32_LD, u: [0, 1], th: 90, cw: 1, color: C.green, lab: "L" },
  };
  const KEYS = ["W", "F", "L"];
  const on = (k) => (k === "F" ? fShown : k === "L" ? lShown : wShown);
  const lenOf = (k) => (k === "F" ? 115 : 110);
  const labAt = (k) => {
    const x = q32at(F3[k].at);
    return k === "F" ? [x - 66, 122, "middle"] : [x + 12, k === "W" ? 264 : 250, "start"];
  };

  function arrow(x1, y1, x2, y2, color, w, head) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const bx = x2 - Math.cos(a) * head, by = y2 - Math.sin(a) * head;
    const nx = -Math.sin(a) * head * 0.42, ny = Math.cos(a) * head * 0.42;
    S("line", { x1, y1, x2: bx, y2: by, stroke: color, "stroke-width": w, "stroke-linecap": "round" }, svg);
    S("polygon", { points: `${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`, fill: color }, svg);
  }

  /* An open arc between two screen angles (degrees, clockwise positive with y down). The sweep
   * flag follows the sign, so a 10 deg wedge and a 90 deg one are drawn the same way round. */
  function arcPath(cx, cy, rr, a0, a1, color, w, cls) {
    const rad = Math.PI / 180;
    const d = a1 - a0;
    const x0 = cx + rr * Math.cos(a0 * rad), y0 = cy + rr * Math.sin(a0 * rad);
    const x1 = cx + rr * Math.cos(a1 * rad), y1 = cy + rr * Math.sin(a1 * rad);
    S("path", {
      d: `M${x0.toFixed(2)},${y0.toFixed(2)} A${rr},${rr} 0 ${Math.abs(d) > 180 ? 1 : 0} ${d >= 0 ? 1 : 0} ${x1.toFixed(2)},${y1.toFixed(2)}`,
      fill: "none", stroke: color, "stroke-width": w, class: cls,
    }, svg);
  }

  /* The square that marks a right angle at a foot: k px along each of the two directions. */
  function rightAngle(px, py, u1, u2, color, k = 9) {
    const ax = px + u1[0] * k, ay = py + u1[1] * k;
    const bx = px + (u1[0] + u2[0]) * k, by = py + (u1[1] + u2[1]) * k;
    const cx2 = px + u2[0] * k, cy2 = py + u2[1] * k;
    S("path", { d: `M${ax.toFixed(1)},${ay.toFixed(1)} L${bx.toFixed(1)},${by.toFixed(1)} L${cx2.toFixed(1)},${cy2.toFixed(1)}`,
      fill: "none", stroke: color, "stroke-width": 1.3, class: "g-meas" }, svg);
  }

  /* A printed dimension: the thin line, an outward chevron at each end, the value above it. */
  function dim(y, x1, x2, label) {
    S("line", { x1, y1: y, x2, y2: y, stroke: C.line, "stroke-width": 1, "stroke-opacity": 0.85 }, svg);
    for (const [x, s] of [[x1, 1], [x2, -1]]) {
      S("path", { d: `M${x + s * 7},${y - 3.6} L${x},${y} L${x + s * 7},${y + 3.6}`,
        fill: "none", stroke: C.line, "stroke-width": 1.1 }, svg);
    }
    T(svg, (x1 + x2) / 2, y - 7, label,
      { "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: C.line });
  }

  /* The dashed riser that carries a point on the spine down to its dimension line. */
  function riser(x, y2) {
    S("line", { x1: x, y1: Y + 12, x2: x, y2, stroke: C.line, "stroke-width": 0.9,
      "stroke-dasharray": "5 4", "stroke-opacity": 0.55 }, svg);
  }

  const halo = { stroke: "#fff", "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round" };

  function render() {
    clear(svg);

    /* ---- the printed figure: the three dimensions, their risers, and the spine itself ---- */
    riser(Q32_PX, 366);
    riser(q32at(Q32_W_AT), 306);
    riser(q32at(Q32_F_AT), 336);
    riser(q32at(Q32_LEN), 366);
    dim(300, Q32_PX, q32at(Q32_W_AT), "30 cm");
    dim(330, Q32_PX, q32at(Q32_F_AT), "35 cm");
    dim(360, Q32_PX, q32at(Q32_LEN), "50 cm");
    S("rect", { x: Q32_PX, y: Y - 10, width: Q32_LEN * Q32_S, height: 20, fill: "#fff",
      stroke: C.line, "stroke-width": 1.5 }, svg);
    T(svg, q32at(Q32_LEN) + 12, Y + 15, "Q", { "font-size": 13, "font-weight": 700, fill: C.ink });

    /* ---- the three printed forces, each with the dot that marks where it acts ---- */
    for (const k of KEYS) {
      if (!on(k)) continue;
      const o = F3[k];
      const x0 = q32at(o.at), len = lenOf(k);
      arrow(x0, Y, x0 + o.u[0] * len, Y + o.u[1] * len, o.color, 3.4, 11);
      const [lx, ly, anchor] = labAt(k);
      T(svg, lx, ly, o.lab, { "text-anchor": anchor, "font-size": 12, "font-weight": 700, fill: o.color, ...halo });
    }

    /* ---- the printed 10 deg at F. When that force is the one being measured, the same wedge
     * carries the measuring layer's theta instead of a second arc on top of it ---- */
    const fArc = armShown && sel === "F";
    if (fShown) {
      arcPath(q32at(Q32_F_AT), Y, 118, 180, 190, fArc ? C.blue : C.line, fArc ? 1.6 : 1.1,
        fArc ? "g-meas" : "");
      T(svg, 228, 122, fArc ? "\u03B8 = 10\u00B0" : "10\u00B0",
        { "text-anchor": "middle", "font-size": 11, "font-weight": 700,
          fill: fArc ? C.blue : C.line, ...halo });
    }

    /* ---- P: the pivot, the point every moment is taken about ---- */
    if (pShown) {
      T(svg, Q32_PX - 12, Y + 15, "P", { "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: C.ink });
    }

    /* ---- the measuring layer, for the force that was clicked ---- */
    const o = F3[sel];
    const ax = q32at(o.at);
    const A = [ax, Y];
    const proj = (Q32_PX - A[0]) * o.u[0] + (Y - A[1]) * o.u[1];
    const foot = [A[0] + o.u[0] * proj, A[1] + o.u[1] * proj];
    const armPx = Math.hypot(Q32_PX - foot[0], Y - foot[1]) || 1;
    const armM = o.at * Math.sin((o.th * Math.PI) / 180);
    const labX = Q32_PX + (ax - Q32_PX) * 0.22;   // where the r and arm values sit, clear of W's arrow

    if ((rShown || armShown) && on(sel)) {
      S("circle", { cx: ax, cy: Y, r: 11, fill: "none", stroke: o.color, "stroke-width": 1.1,
        "stroke-dasharray": "3 3", "stroke-opacity": 0.7 }, svg);
    }

    if (rShown) {
      /* r runs from P along the spine to the point, drawn just under the bar so it does not sit
       * on the bar's own outline; it is the same line for all three forces, hence one at a time */
      S("line", { x1: Q32_PX, y1: Y + 17, x2: ax, y2: Y + 17, stroke: C.grey, "stroke-width": 1.2,
        "stroke-dasharray": "6 4", class: "g-meas" }, svg);
      for (const x of [Q32_PX, ax]) {
        S("line", { x1: x, y1: Y + 13, x2: x, y2: Y + 21, stroke: C.grey, "stroke-width": 1.1,
          class: "g-meas" }, svg);
      }
      T(svg, labX, Y + 36, `r = ${m3(o.at)} m`,
        { "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: C.grey, ...halo,
          class: "g-meas" });
    }

    if (armShown) {
      /* d_perp: the perpendicular from P onto this force's line of action. For W and L, which hang
       * square to the spine, that foot IS the point where the force acts, so the arm runs along the
       * spine; for F it is a short line up from P to F's own line. */
      const alongSpine = sel !== "F";
      S("line", { x1: Q32_PX, y1: alongSpine ? Y + 2 : Y, x2: foot[0],
        y2: alongSpine ? Y + 2 : foot[1], stroke: o.color, "stroke-width": 2.2,
        "stroke-dasharray": "8 5", class: "g-meas" }, svg);
      const u1 = [(Q32_PX - foot[0]) / armPx, (Y - foot[1]) / armPx];
      rightAngle(foot[0], foot[1], u1, o.u, o.color);
      /* theta: from the spine's direction back towards P round to the force - the angle whose
       * sine gives the arm. F's arc is the printed 10 deg wedge, already drawn above. */
      if (sel !== "F") {
        const a1 = (Math.atan2(o.u[1], o.u[0]) * 180) / Math.PI;
        arcPath(ax, Y, 42, 180, a1, o.color, 1.5, "g-meas");
        const bis = ((180 + a1) / 2) * (Math.PI / 180);
        T(svg, ax + 58 * Math.cos(bis), Y + 58 * Math.sin(bis) + 4, `\u03B8 = ${o.th}\u00B0`,
          { "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: o.color, ...halo,
            class: "g-meas" });
      }
      /* the arm's value: F's short arm lives up at its own foot, where there is room; W's and L's
       * go under the bar, clear of the force arrows and of the printed dimensions */
      const fArm = sel === "F";
      T(svg, fArm ? Q32_PX + 16 : labX, fArm ? 106 : Y + 46, `d\u22A5 = ${m3(armM)} m`,
        { "text-anchor": fArm ? "start" : "middle", "font-size": 11, "font-weight": 700,
          fill: o.color, ...halo, class: "g-meas" });
    }

    /* ---- R, the pivot's reaction at P - part (a)'s answer, and not on the page ----
     * Its true direction is 0.5 deg above the spine: F's part along the spine (3241 N) has to be
     * pushed back, and F's 571 N up against W + L's 600 N down leaves only 29 N to carry. R is
     * therefore drawn where it acts, inside the bar along the spine - 3 px above the centre line so
     * that W's or L's dashed arm, which runs along that line, cannot bury it - and the reading says
     * what is left over. */
    if (RShown) {
      const ang = Math.atan2(-Q32_RP, Q32_RS);
      const tx = Q32_PX + 95 * Math.cos(ang), ty = Y - 6 + 95 * Math.sin(ang);
      S("line", { x1: Q32_PX, y1: Y - 6, x2: tx, y2: ty, stroke: "#fff", "stroke-width": 6,
        "stroke-linecap": "round" }, svg);
      arrow(Q32_PX, Y - 6, tx, ty, C.amber, 3.6, 11);
      T(svg, 150, 130, "R", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700,
        fill: C.amber, ...halo });
    }

    /* ---- the dots last: an arm that runs along the spine would otherwise be drawn across
     * them, and a dot sliced by a dashed line reads as a mistake ---- */
    for (const k of KEYS) {
      if (!on(k)) continue;
      S("circle", { cx: q32at(F3[k].at), cy: Y, r: 5, fill: C.ink, stroke: "#fff", "stroke-width": 1.6 }, svg);
    }
    if (pShown) {
      S("circle", { cx: Q32_PX, cy: Y, r: 5, fill: C.ink, stroke: "#fff", "stroke-width": 1.6 }, svg);
    }

    /* ---- the method, the state, and how to change which force is measured ---- */
    T(svg, 14, 24, "Take moments about P:", { "font-size": 10.5, fill: C.grey });
    T(svg, 14, 44, "F(0.35 sin 10\u00B0) = 500(0.30) + 100(0.50)",
      { "font-size": 12, "font-weight": 700, fill: C.ink });
    T(svg, 606, 24, "click a force's arrow to measure it",
      { "text-anchor": "end", "font-size": 10, fill: C.grey });
    T(svg, 14, Q32_H - 28, "Fig x", { "font-size": 11.5, "font-style": "italic", fill: C.grey });
    T(svg, 62, Q32_H - 28, "the spine held still \u2014 the three moments cancel about P",
      { "font-size": 12.5, "font-weight": 700, fill: C.green });

    /* ---- the arrows are the buttons that pick the force being measured ---- */
    for (const k of KEYS) {
      if (!on(k)) continue;
      const o2 = F3[k], x0 = q32at(o2.at), len = lenOf(k);
      const hit = S("line", { x1: x0, y1: Y, x2: x0 + o2.u[0] * len, y2: Y + o2.u[1] * len,
        stroke: C.ink, "stroke-width": 24, "stroke-opacity": 0, "pointer-events": "stroke",
        style: "cursor:pointer" }, svg);
      hit.addEventListener("pointerdown", (e) => {
        if (sel !== k) { sel = k; render(); }
        e.preventDefault();
      });
    }
  }

  /* ---- the switches: P, r, R, the three forces, the arm layer, and the one that clears them ---- */
  const togState = [];
  let allBtn = null;
  const allOn = () => pShown && rShown && RShown && fShown && wShown && lShown && armShown;
  const paintToggles = () => {
    for (const [btn, isOn] of togState) {
      const onNow = isOn();
      btn.setAttribute("aria-pressed", onNow ? "true" : "false");
      btn.style.background = onNow ? C.blueSoft : "#fff";
      btn.style.color = onNow ? C.ink : C.grey;
      btn.style.borderColor = onNow ? C.blue : C.soft;
    }
    if (allBtn) allBtn.textContent = allOn() ? "hide all" : "show all";
  };
  const togBtn = (label, isOn, flip, title) => {
    const b = H("button", { type: "button", onclick: () => { flip(); paintToggles(); render(); } }, [label]);
    b.title = title;
    togState.push([b, isOn]);
    return b;
  };
  const pBtn = togBtn("P", () => pShown, () => { pShown = !pShown; },
    "show or hide the pivot P and its mark");
  const rBtn = togBtn("r", () => rShown, () => { rShown = !rShown; },
    "show or hide r: P to the point where the selected force acts, measured along the spine");
  const RBtn = togBtn("R", () => RShown, () => { RShown = !RShown; },
    "show or hide R, the force the pivot puts on the spine at P - not printed; this is part (a)'s answer");
  const fBtn = togBtn("F", () => fShown, () => { fShown = !fShown; },
    "show or hide F, the back muscles' resultant");
  const wBtn = togBtn("W", () => wShown, () => { wShown = !wShown; },
    "show or hide W, the weight of the upper body");
  const lBtn = togBtn("L", () => lShown, () => { lShown = !lShown; },
    "show or hide L, the hands and the box");
  const armBtn = togBtn("d\u22A5", () => armShown, () => { armShown = !armShown; },
    "show or hide d\u22A5, its right angle, the angle \u03B8 and the value - for the selected force");
  /* hide-all goes back to the printed picture: the page's own P, its three forces, R off, r off and
   * the measuring layer off. show-all turns every layer on. The reading never moves either way. */
  allBtn = H("button", { type: "button", onclick: () => {
    if (allOn()) {
      pShown = fShown = wShown = lShown = true;
      rShown = RShown = armShown = false;
    } else {
      pShown = rShown = RShown = fShown = wShown = lShown = armShown = true;
    }
    paintToggles();
    render();
  } }, ["show all"]);
  allBtn.title = "show every layer, or clear them back to the printed figure";
  const tools = H("div", { class: "g-btns" },
    [pBtn, rBtn, RBtn, fBtn, wBtn, lBtn, armBtn, allBtn]);

  /* ---- the reading: one block per force, the net, and the two answers part (b) asks for ---- */
  const caption = "The spine lies flat, so W and L hang square to it and their arms are the printed "
    + "30 cm and 50 cm. F leans 10\u00B0 to the spine at 35 cm, so its arm is only "
    + "0.35 sin 10\u00B0 = 0.0608 m: it takes 3290 N to make 200 N m against the weights' 150 + 50. "
    + "The pivot then carries 3240 N along the spine (only 29 N square to it), about 6.5 times the "
    + "500 N the upper body weighs - which is why lifting like this may injure the back. "
    + "Drawn to scale (1 m = 720 px); the page's Fig x is a sketch, its arrow for F is drawn at "
    + "about 13.6\u00B0 although the label and the answer use 10\u00B0, and its L acts some 7 % "
    + "inside the bar's end to leave room for the label. The page prints every force red; here F is "
    + "blue, L green, R amber (the answer's colours) and W takes red.";
  function writeReading() {
    const rows = KEYS.map((k) => {
      const o = F3[k];
      const arm = o.at * Math.sin((o.th * Math.PI) / 180);
      const tau = o.cw * o.mag * arm;
      const head = `${k} &= ${sf3(o.mag)}\\ \\text{N},\\ \\ \\theta = ${o.th}^\\circ,\\ \\ d_\\perp = ${m3(arm)}\\ \\text{m}`;
      const tail = `\\tau_{${k}} &= ${sf3(Math.abs(tau))}\\ \\text{N m (${tau > 0 ? "clockwise" : "anticlockwise"})}`;
      return `${head}\\\\[-2pt] ${tail}`;
    }).join("\\\\[-4pt] ");
    /* the substitution uses the printed numbers and sin 10 deg, but the answer itself is rounded,
     * so it carries a tilde: 3290.7 -> 3290 and 3240.7 -> 3240 */
    const ans = `F &= \\frac{500(0.30) + 100(0.50)}{0.35\\sin 10^\\circ} \\approx ${sf3(Q32_F)}\\ \\text{N}\\\\[-2pt] `
      + `R_\\parallel &= F\\cos 10^\\circ \\approx ${sf3(Q32_RS)}\\ \\text{N}`;
    r.set(`\\begin{aligned}${rows}\\\\[-2pt] \\Sigma\\tau &\\approx 0\\\\[-2pt] ${ans}\\end{aligned}`, null, caption);
  }

  root.append(
    question("A man bends his back to lift a box (Fig w). Suppose he stays still at the moment shown. "
      + "His spine is the straight rod PQ, pivoted at P (Fig x). Four forces act on it: W the weight of "
      + "his upper body, F the resultant force of the back muscles, L the load of his hands and the box, "
      + "and R the force the pivot puts on the spine at P, which is not drawn. Take W = 500 N and "
      + "L = 100 N.", [
      "Take moments about P: R acts there, so it has no moment and the other three must cancel",
      "W and L hang square to the spine, so their arms are the printed 30 cm and 50 cm",
      "F leans 10\u00B0 to the spine at 35 cm, so its arm is 0.35 sin 10\u00B0 = 0.0608 m, not 35 cm",
      "(a) asks for R's direction: press R. The pivot pushes back along the spine towards Q, "
      + "and a touch upwards (29 N) \u2014 the answer is to the top right",
    ]),
    svg,
    tools,
    r.el,
  );
  paintToggles();
  writeReading();
  render();
}

const REGISTRY = { q1: jq1, q2: jq2, p1: jp1, q26: jq26, q30: jq30, q32: jq32 };

export function hasGraphic(id) {
  return Boolean(REGISTRY[id]);
}

export function mountGraphic(id, root) {
  REGISTRY[id]?.(root);
}
