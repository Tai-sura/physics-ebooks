/**
 * Checks book.json "embeds" (interactive explainers opened from a page tab).
 *
 *   node check_embed.mjs <book-id> [site-root]
 *
 * Serves the site, opens reader.html?book=<id> as an iPad (1180×820, touch), and
 * for every embed tab on every page:
 *   - the tab exists at its book.json `at` position and is fully inside the page
 *   - clicking it opens the panel (centered modal, or the originating pane in split view), the iframe loads with no page error
 *   - the explainer fits its frame: no vertical or horizontal scroll inside it
 *   - the explainer actually DRAWS: the pixels of its canvas/svg/video box are
 *     measured, and a blank surface fails (TD-018) — a page whose script 404'd still
 *     carries a <canvas>, so counting elements is not evidence that anything was drawn
 *   - closing removes the iframe (the sketch stops running)
 * Writes one screenshot per embed to books/<id>/reference/qa/embed-*.png and
 * prints a table. Exit code 1 when a check fails.
 *
 * An explainer that is authored but not yet copied into this checkout is served from
 * the workspace copy instead of a 404 (TD-016), so a fresh worktree does not report a
 * false FAIL. EXPLAINERS_SRC overrides that folder; a path that does not exist is
 * reported and fails the run rather than being ignored.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const id = process.argv[2];
const ROOT = path.resolve(process.argv[3] || path.join(HERE, "../.."));
if (!id) {
  console.log("Usage: node check_embed.mjs <book-id> [site-root]");
  process.exit(2);
}
const CHROME = process.env.CHROME || [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => fs.existsSync(p));

/* ---------- where an explainer may come from (TD-016) ---------- */

const EXPLAINERS_ENV = process.env.EXPLAINERS_SRC;
const EXPLAINERS_FALLBACK = EXPLAINERS_ENV ? path.resolve(EXPLAINERS_ENV) : path.resolve(ROOT, "..", "explainers");
const fallbackUsable = fs.existsSync(EXPLAINERS_FALLBACK);
if (EXPLAINERS_ENV && !fallbackUsable) {
  // Silently continuing would let every embed look like a broken page.
  console.log(`EXPLAINERS_SRC not found: ${EXPLAINERS_FALLBACK}`);
  console.log("EMBED CHECK FAIL (the explainer source does not exist; nothing was served from it)");
  process.exit(2);
}
/** Explainer URLs the repo did not carry and the workspace copy answered. */
const servedFromFallback = new Set();

const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff",
  ".ttf": "font/ttf", ".webmanifest": "application/manifest+json", ".mp4": "video/mp4",
};
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const send = (file) => {
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
    return true;
  };
  const isFile = (file) => file.startsWith(ROOT) && fs.existsSync(file) && !fs.statSync(file).isDirectory();
  const file = path.join(ROOT, url.endsWith("/") ? `${url}index.html` : url);
  if (isFile(file)) return send(file);
  // A worktree that has not run the build carries no explainers/: the authored copies
  // live one level up, in workspace\explainers. Serve them and say so in the report.
  if (url.startsWith("/explainers/") && fallbackUsable) {
    const rel = url.slice("/explainers/".length);
    const alt = path.join(EXPLAINERS_FALLBACK, rel.endsWith("/") ? `${rel}index.html` : rel);
    if (alt.startsWith(EXPLAINERS_FALLBACK) && fs.existsSync(alt) && !fs.statSync(alt).isDirectory()) {
      const slug = rel.split("/")[0];
      if (slug) servedFromFallback.add(slug);
      return send(alt);
    }
  }
  res.writeHead(404).end();
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const book = JSON.parse(fs.readFileSync(path.join(ROOT, `books/${id}/book.json`), "utf8"));
const embeds = book.embeds || [];
const shotsDir = path.join(ROOT, `books/${id}/reference/qa`);
fs.mkdirSync(shotsDir, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.emulate({
  viewport: { width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
});
const cdp = await page.target().createCDPSession();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

const EMBED_IFRAME = ".embed-modal.open iframe, .pane-fp.open iframe";
const EMBED_CLOSE = ".embed-modal.open .embed-close, .pane-fp.open .pane-fp-exit";

async function waitForEmbedFrame() {
  await page.waitForSelector(EMBED_IFRAME, { timeout: 15000 });
  const handle = await page.$(EMBED_IFRAME);
  return handle.contentFrame();
}

async function closeEmbedUi() {
  // Dispatch on the button itself: the ink toolbar can overlap 「退出全頁」
  // and a hit-tested click would miss the handler.
  await page.evaluate((sel) => document.querySelector(sel)?.click(), EMBED_CLOSE);
}

async function embedInPane() {
  return page.evaluate(() => Boolean(document.querySelector(".pane-fp.open iframe")));
}

async function embedIsClosed() {
  return page.evaluate(() =>
    !document.querySelector(".embed-modal.open iframe") &&
    !document.querySelector(".pane-fp.open iframe")
  );
}

page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

/* ---------- did the explainer actually draw anything? (TD-018) ---------- */

/** A drawing surface is drawn if this share of its pixels is not one flat colour. */
const INK_MIN_PCT = 0.2;
const INK_MIN_PX = 200;

/**
 * Measures the ink inside the explainer's own drawing surface. The surface is the
 * largest canvas, then svg, then video, because a 3D page keeps its whole scene in a
 * canvas while the surrounding labels are DOM text: counting the iframe as a whole
 * would call an empty scene "drawn" as soon as one caption is visible.
 *
 * "Ink" is any pixel that differs from the surface's most common colour by more than
 * 12 on a channel, so a blank canvas of any colour (white, paper, dark) reads as 0 —
 * not just a white one.
 */
async function frameInk(frame) {
  const box = await page.evaluate((sel) => {
    const f = document.querySelector(sel);
    if (!f) return null;
    const r = f.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, cl: f.clientLeft || 0, ct: f.clientTop || 0 };
  }, EMBED_IFRAME);
  if (!box) return { kind: "none", ink: 0, pct: 0, px: 0, total: 0, note: "no embed iframe" };

  let target;
  try {
    target = await frame.evaluate(() => {
      const pick = (list, kind) => list
        .map((el) => { const r = el.getBoundingClientRect(); return { kind, r, area: Math.max(0, r.width) * Math.max(0, r.height) }; })
        .filter((o) => o.r.width >= 8 && o.r.height >= 8)
        .sort((a, b) => b.area - a.area)[0];
      const c = pick([...document.querySelectorAll("canvas")], "canvas");
      const s = pick([...document.querySelectorAll("svg")], "svg");
      const v = pick([...document.querySelectorAll("video")], "video");
      const best = c || s || v;
      const canvases = [...document.querySelectorAll("canvas")].length;
      const sizes = [...document.querySelectorAll("canvas")].map((el) => `${el.width}x${el.height}`);
      if (!best) return { kind: "none", canvases, sizes };
      return { kind: best.kind, canvases, sizes, x: best.r.left, y: best.r.top, w: best.r.width, h: best.r.height };
    });
  } catch (e) {
    return { kind: "none", ink: 0, pct: 0, px: 0, total: 0, note: `cannot read the frame: ${e.message}` };
  }
  if (target.kind === "none") return { kind: "none", ink: 0, pct: 0, px: 0, total: 0, note: "no canvas, svg or video" };

  // The surface's rect is in the frame's own viewport; map it into the page, then
  // clamp to the iframe box so a surface hanging outside cannot widen the clip.
  const left = Math.max(box.x, box.x + box.cl + target.x);
  const top = Math.max(box.y, box.y + box.ct + target.y);
  const right = Math.min(box.x + box.w, box.x + box.cl + target.x + target.w);
  const bottom = Math.min(box.y + box.h, box.y + box.ct + target.y + target.h);
  const width = right - left;
  const height = bottom - top;
  if (!(width >= 8 && height >= 8)) {
    return { kind: target.kind, ink: 0, pct: 0, px: 0, total: 0, canvases: target.canvases,
      note: `surface is ${width.toFixed(1)}x${height.toFixed(1)} CSS px` };
  }
  const shot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    clip: { x: left, y: top, width, height, scale: 1 },
    captureBeyondViewport: false,
  });
  const stats = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
    // Skip a thin frame: the panel's rounded corner and its shadow land on the corner
    // pixels of a blank page, and counting them made an empty canvas look 1.7% inked.
    const mx = Math.max(2, Math.round(cv.width * 0.04));
    const my = Math.max(2, Math.round(cv.height * 0.04));
    const x0 = mx;
    const y0 = my;
    const x1 = cv.width - mx;
    const y1 = cv.height - my;
    const total = Math.max(1, (x1 - x0) * (y1 - y0));
    // The most common colour is the surface's background. Take the mean of the pixels
    // in the busiest colour bucket, not the bucket's lower edge: white is 255, and
    // comparing against a bucket floor of 240 would call every white pixel "ink".
    const bins = new Map();
    const keyOf = (i) => ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * cv.width + x) * 4;
        const k = keyOf(i);
        const e = bins.get(k);
        if (e) { e.n += 1; e.r += px[i]; e.g += px[i + 1]; e.b += px[i + 2]; }
        else bins.set(k, { n: 1, r: px[i], g: px[i + 1], b: px[i + 2] });
      }
    }
    let best = null;
    for (const [, e] of bins) if (!best || e.n > best.n) best = e;
    const bg = [best.r / best.n, best.g / best.n, best.b / best.n];
    let ink = 0;
    let nonWhite = 0;
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * cv.width + x) * 4;
        if (Math.abs(px[i] - bg[0]) > 12 || Math.abs(px[i + 1] - bg[1]) > 12 || Math.abs(px[i + 2] - bg[2]) > 12) ink++;
        if (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2] < 250) nonWhite++;
      }
    }
    return { total, ink, nonWhite, w: cv.width, h: cv.height, bg: bg.map((v) => Math.round(v)) };
  }, shot.data);

  const pct = stats.total ? (100 * stats.ink) / stats.total : 0;
  const px = stats.ink;
  const nonWhitePct = stats.total ? (100 * stats.nonWhite) / stats.total : 0;
  return {
    kind: target.kind, ink: px, pct: +pct.toFixed(3), nonWhitePct: +nonWhitePct.toFixed(3),
    total: stats.total, w: stats.w, h: stats.h, canvases: target.canvases, sizes: target.sizes,
    note: "",
  };
}

/** "canvas 1746x796 ink 41.2% (523,880 px)"; "canvas blank (0.000%, 0 px)". */
function drewSummary(m) {
  if (m.kind === "none") return m.note || "nothing";
  const size = m.w ? `${m.w}x${m.h}` : "";
  if (m.ink < INK_MIN_PX || m.pct < INK_MIN_PCT) {
    return `${m.kind} blank (${m.pct.toFixed(3)}% non-background, ${m.ink} px${size ? `, ${size}` : ""})`;
  }
  return `${m.kind} ${size} ink ${m.pct.toFixed(1)}% (${m.ink} px)`;
}

function inkOk(m) {
  return m.kind !== "none" && m.ink >= INK_MIN_PX && m.pct >= INK_MIN_PCT;
}

await page.goto(`${base}/reader.html?book=${id}`, { waitUntil: "networkidle2" });
// A book may carry only question-linked embeds (no page tab at all): jpfm08 lost
// its two p07 tabs when the panel films replaced them. Wait only when a tab exists,
// and still run the question-embed loop below.
const tabCount = await page.$$eval(".emb-btn", (n) => n.length);
if (tabCount) await page.waitForSelector(".emb-btn", { timeout: 15000 });
else console.log(`  no page-tab embeds in ${id}: checking question embeds only`);

const rows = [];
let failed = 0;
const tabs = await page.$$eval(".emb-btn", (nodes) =>
  nodes.map((n) => ({
    index: Number(n.dataset.embed),
    page: n.closest(".sheet").dataset.key,
    left: n.style.left,
    top: n.style.top,
    w: n.getBoundingClientRect().width,
    h: n.getBoundingClientRect().height,
  }))
);

/** "repo" when this checkout carries the explainer, "workspace"/"env" when it came from the fallback. */
function srcOf(item) {
  const rel = (item.src || "").replace(/^explainers\//, "");
  const inRepo = fs.existsSync(path.join(ROOT, "explainers", rel));
  if (inRepo) return "repo";
  if (rel.split("/")[0] && servedFromFallback.has(rel.split("/")[0])) {
    return EXPLAINERS_ENV ? "env" : "workspace";
  }
  return "missing";
}

for (const tab of tabs) {
  const item = embeds[tab.index];
  const expect = item.at;
  // A page that grows (a `space` inserted above the tab) re-bases its overlay:
  // the tab's style.top becomes sheet y, so compare against the same shift the
  // reader applied rather than against the printed-page y in book.json.
  const wantTop = await page.evaluate(([i, y]) => {
    const btn = document.querySelector(`.emb-btn[data-embed="${i}"]`);
    const sheet = btn && btn.closest(".sheet");
    return sheet && sheet.shiftY ? sheet.shiftY(y) : y;
  }, [tab.index, expect[1]]);

  // In-page geometry: the tab must sit wholly inside the sheet, measured in page points.
  const geo = await page.evaluate((i) => {
    const btn = document.querySelector(`.emb-btn[data-embed="${i}"]`);
    const sheet = btn.closest(".sheet");
    const s = sheet.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const scale = s.width / 595.32;
    return {
      page: sheet.dataset.key,
      relLeft: (b.left - s.left) / scale,
      relTop: (b.top - s.top) / scale,
      relW: b.width / scale,
      relH: b.height / scale,
      pageW: s.width / scale,
      pageH: s.height / scale,
    };
  }, tab.index);
  const inside = geo.relLeft >= 0 && geo.relTop >= 0 && geo.relLeft + geo.relW <= geo.pageW + 0.01 && geo.relTop + geo.relH <= geo.pageH + 0.01;
  // Where the tab actually renders, in page points, against book.json `at`.
  // Not the inline `style.left`/`style.top` string: since the v235–v242 engine
  // (pane split, page growth) the style can carry a shifted y that the overlay
  // then cancels, which made a correctly placed tab read as a mismatch
  // (jpwm01 p4, 2026-12-07). Same 0.01 pt tolerance, measured on screen.
  const posOk = Math.abs(geo.relLeft - expect[0]) < 0.01 && Math.abs(geo.relTop - wantTop) < 0.01;

  await page.evaluate((i) => document.querySelector(`.emb-btn[data-embed="${i}"]`).click(), tab.index);
  const frameHandle = await waitForEmbedFrame();
  await frameHandle.waitForSelector("body", { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1800)); // let the sketch draw its first frame

  const inner = await frameHandle.evaluate(() => {
    const d = document.documentElement;
    const b = document.body;
    return {
      url: location.pathname,
      scrollH: Math.max(d.scrollHeight, b.scrollHeight),
      scrollW: Math.max(d.scrollWidth, b.scrollWidth),
      clientH: window.innerHeight,
      clientW: window.innerWidth,
      // A panel film is a <video> page: it "draws" once it has decoded a frame,
      // so a poster that never loaded cannot pass as content.
      video: [...document.querySelectorAll("video")].filter((v) => v.videoWidth > 0 && v.readyState >= 2).length,
      videoSize: (() => {
        const v = document.querySelector("video");
        return v && v.videoWidth ? `${v.videoWidth}x${v.videoHeight} @ ${v.currentTime.toFixed(2)}s` : "";
      })(),
      text: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 120),
    };
  });
  const ink = await frameInk(frameHandle);

  const inPane = await embedInPane();
  const shot = path.join(shotsDir, `embed-p${item.page}-${tab.index}.png`);
  await page.screenshot({ path: shot });

  await closeEmbedUi();
  const closed = await embedIsClosed();

  const vOk = inner.scrollH <= inner.clientH + 1;
  const hOk = inner.scrollW <= inner.clientW + 1;
  // Split-view pane is narrower than the old centered modal; allow inner scroll there.
  const fitOk = inPane ? true : (vOk && hOk);
  const drewSomething = inkOk(ink);
  const ok = posOk && inside && fitOk && drewSomething && closed;
  if (!ok) failed++;
  rows.push({
    idx: tab.index, page: item.page, title: item.title, src: srcOf(item),
    at: `${expect[0]},${expect[1]}`, geo: `${geo.relLeft.toFixed(1)},${geo.relTop.toFixed(1)} ${geo.relW.toFixed(0)}x${geo.relH.toFixed(0)}`,
    inside, pos: posOk, draw: drewSummary(ink), ink: drewSomething,
    scroll: `${inner.scrollW}x${inner.scrollH} / ${inner.clientW}x${inner.clientH}`,
    fit: vOk && hOk, closed, ok, shot: path.basename(shot),
  });
}

/* Embeds opened from a question's own graphic button (the amber chart icon). */
for (const [i, item] of embeds.entries()) {
  if (!item.q) continue;
  const sel = `[data-act="graphic"][data-q="${item.q}"]`;
  const buttons = await page.$$eval(sel, (els) => els.length);
  if (!buttons) {
    failed++;
    rows.push({ idx: i, q: item.q, ok: false, note: "no graphic button on the question" });
    continue;
  }
  await page.evaluate((s) => document.querySelector(s).click(), sel);
  const frame = await waitForEmbedFrame();
  await frame.waitForSelector("body", { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1800));
  const inner = await frame.evaluate(() => ({
    url: location.pathname,
    scrollH: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
    scrollW: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    clientH: window.innerHeight,
    clientW: window.innerWidth,
  }));
  const ink = await frameInk(frame);
  const inPane = await embedInPane();
  const shot = path.join(shotsDir, `embed-q-${item.q}.png`);
  await page.screenshot({ path: shot });
  await closeEmbedUi();
  const closed = await embedIsClosed();
  const fitOk = inPane ? true : (inner.scrollH <= inner.clientH + 1 && inner.scrollW <= inner.clientW + 1);
  const drewSomething = inkOk(ink);
  const ok = fitOk && drewSomething && closed;
  if (!ok) failed++;
  rows.push({
    idx: i, q: item.q, via: "question button", url: inner.url, src: srcOf(item),
    draw: drewSummary(ink), ink: drewSomething,
    scroll: `${inner.scrollW}x${inner.scrollH} / ${inner.clientW}x${inner.clientH}`,
    closed, ok, shot: path.basename(shot),
  });
}

console.log(JSON.stringify(rows, null, 1));
if (servedFromFallback.size) {
  console.log(`explainer source: ${EXPLAINERS_ENV ? `EXPLAINERS_SRC ${EXPLAINERS_FALLBACK}` : `workspace fallback ${EXPLAINERS_FALLBACK}`} for ${[...servedFromFallback].join(", ")}`);
} else {
  console.log("explainer source: this checkout");
}
if (errors.length) console.log("page errors:", errors.slice(0, 8));
console.log(failed === 0 && errors.length === 0 ? "EMBED CHECK PASS" : `EMBED CHECK FAIL (${failed} failing, ${errors.length} errors)`);

await browser.close();
server.close();
process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
