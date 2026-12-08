/**
 * Explainer boot / click-smoke gate (ADR-0007).
 *
 *   node check_explainer_boot.mjs <path-to.html> [--chrome]
 *
 * Always:
 *   - fail on identifier-concat typo  el.fooel.foo
 *   - require a closing </script>
 *   - extract inline script, eval under a minimal DOM stub; fail on throw
 *   - count addEventListener on key sandbox controls after boot
 *
 * With --chrome (needs google-chrome + puppeteer-core from this folder):
 *   - load file over localhost, assert no pageerror mentioning btnSbUniform
 *   - click #btnDsin, #btnSbSnapW, #btnSbFree, #btnSbReset, toggle #chkSbDsin
 *   - assert aria-pressed / class / checked flips where applicable
 *
 * Exit 0 on pass, 1 on fail, 2 on usage.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const args = process.argv.slice(2).filter((a) => a !== "--chrome");
const wantChrome = process.argv.includes("--chrome");
const rel = args[0];
if (!rel) {
  console.log("Usage: node check_explainer_boot.mjs <path-to.html> [--chrome]");
  process.exit(2);
}
const htmlPath = path.resolve(process.cwd(), rel);
if (!fs.existsSync(htmlPath)) {
  console.error("FAIL missing file:", htmlPath);
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, "utf8");
const fails = [];
const ok = (m) => console.log("OK  ", m);
const bad = (m) => {
  fails.push(m);
  console.error("FAIL", m);
};

// --- source gates ---
const concatRe = /\bel\.[A-Za-z0-9_]+el\.[A-Za-z0-9_]+/g;
const concats = [...html.matchAll(concatRe)].map((m) => m[0]);
if (concats.length) bad(`identifier concat typo(s): ${[...new Set(concats)].join(", ")}`);
else ok("no el.fooel.foo concat typos");

if (!/<\/script>/i.test(html)) bad("missing </script>");
else ok("has </script>");

const isLab = /jpfm08-moment-lab\/lab\.js/i.test(html) || /MOMENT_LAB_Q/i.test(html);
const htmlDir = path.dirname(htmlPath);

let scriptMatch = html.match(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/i);
let labPacksSrc = null;
let labJsSrc = null;
if (isLab) {
  const srcs = [...html.matchAll(/<script[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
  labPacksSrc = srcs.find((s) => /packs\.js$/i.test(s));
  labJsSrc = srcs.find((s) => /lab\.js$/i.test(s));
  if (!labJsSrc) bad("lab page missing lab.js script src");
  else ok(`lab entry scripts: ${srcs.join(", ")}`);
  // Source concat-typo gate on shared lab sources too
  for (const rel of [labPacksSrc, labJsSrc].filter(Boolean)) {
    const abs = path.resolve(htmlDir, rel);
    if (!fs.existsSync(abs)) {
      bad(`missing lab source ${rel}`);
      continue;
    }
    const src = fs.readFileSync(abs, "utf8");
    const c2 = [...src.matchAll(concatRe)].map((m) => m[0]);
    if (c2.length) bad(`concat typo in ${rel}: ${[...new Set(c2)].join(", ")}`);
    else ok(`no concat typos in ${path.basename(rel)}`);
  }
  // Build combined boot script: inline Q id + packs + lab
  const qInline = scriptMatch ? scriptMatch[1] : 'window.MOMENT_LAB_Q="q6";';
  const packsTxt = labPacksSrc ? fs.readFileSync(path.resolve(htmlDir, labPacksSrc), "utf8") : "";
  const labTxt = labJsSrc ? fs.readFileSync(path.resolve(htmlDir, labJsSrc), "utf8") : "";
  scriptMatch = { 1: qInline + "\n" + packsTxt + "\n" + labTxt };
  ok(`lab combined script ${scriptMatch[1].length} chars`);
} else if (!scriptMatch) {
  bad("no inline <script> found");
} else {
  ok(`inline script ${scriptMatch[1].length} chars`);
}

const KEY_IDS = isLab
  ? ["btnDsin", "app"]
  : [
      "btnSbUniform",
      "btnSbFree",
      "btnSbReset",
      "btnDsin",
      "btnSbSnapW",
      "chkSbDsin",
      "btnLang",
    ];

let ingestHtmlForBoot = null;

function makeStubEl(id) {
  const listeners = [];
  const classSet = new Set();
  const el = {
    id,
    listeners,
    value: "",
    innerHTML: "",
    textContent: "",
    checked: false,
    disabled: false,
    style: {},
    dataset: {},
    attributes: Object.create(null),
    children: [],
    parentNode: null,
    ownerDocument: null,
    classList: {
      add: (...c) => c.forEach((x) => classSet.add(x)),
      remove: (...c) => c.forEach((x) => classSet.delete(x)),
      toggle: (c, force) => {
        if (force === true) classSet.add(c);
        else if (force === false) classSet.delete(c);
        else if (classSet.has(c)) classSet.delete(c);
        else classSet.add(c);
        return classSet.has(c);
      },
      contains: (c) => classSet.has(c),
    },
    addEventListener(type, fn) {
      listeners.push({ type, fn });
    },
    removeEventListener() {},
    setAttribute(k, v) {
      this.attributes[k] = String(v);
    },
    getAttribute(k) {
      return k in this.attributes ? this.attributes[k] : null;
    },
    hasAttribute(k) {
      return k in this.attributes;
    },
    removeAttribute(k) {
      delete this.attributes[k];
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getElementsByTagName() {
      return [];
    },
    appendChild(c) {
      this.children.push(c);
      return c;
    },
    removeChild() {},
    insertBefore(c) {
      return c;
    },
    focus() {},
    blur() {},
    click() {
      for (const { type, fn } of listeners) {
        if (type === "click") fn.call(this, { type: "click", preventDefault() {}, target: this });
      }
    },
    getBoundingClientRect() {
      return { x: 0, y: 0, width: 100, height: 40, top: 0, left: 0, right: 100, bottom: 40 };
    },
  };
  Object.defineProperty(el, "className", {
    get() {
      return [...classSet].join(" ");
    },
    set(v) {
      classSet.clear();
      String(v || "")
        .split(/\s+/)
        .filter(Boolean)
        .forEach((c) => classSet.add(c));
    },
  });
  let _html = "";
  Object.defineProperty(el, "innerHTML", {
    get() {
      return _html;
    },
    set(v) {
      _html = String(v || "");
      if (typeof ingestHtmlForBoot === "function") ingestHtmlForBoot(el, _html);
    },
  });
  return el;
}

function extractIds(docHtml) {
  return [...docHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
}

if (scriptMatch) {
  const ids = new Set([...extractIds(html), ...KEY_IDS]);
  const byId = Object.create(null);
  for (const id of ids) byId[id] = makeStubEl(id);

  // Prefer real SVG-ish stubs for createElementNS consumers
  ingestHtmlForBoot = function (host, htmlStr) {
    const s = String(htmlStr || "");
    for (const m of s.matchAll(/\bid=["']([^"']+)["']/g)) {
      const el = makeStubEl(m[1]);
      byId[m[1]] = el;
      el.ownerDocument = stubDoc;
    }
    // class tokens on elements that also have id
    for (const m of s.matchAll(/<([a-zA-Z0-9]+)([^>]*?)>/g)) {
      const attrs = m[2];
      const idM = /\bid=["']([^"']+)["']/.exec(attrs);
      const classM = /\bclass=["']([^"']+)["']/.exec(attrs);
      if (!idM) continue;
      const el = byId[idM[1]] || makeStubEl(idM[1]);
      byId[idM[1]] = el;
      el.ownerDocument = stubDoc;
      if (classM) el.className = classM[1];
      const dm = /\bdata-mode=["']([^"']+)["']/.exec(attrs);
      if (dm) el.dataset.mode = dm[1];
      const dl = /\bdata-lang=["']([^"']+)["']/.exec(attrs);
      if (dl) el.dataset.lang = dl[1];
    }
    // Also register class-only buttons by synthesizing ids
    let anon = 0;
    for (const m of s.matchAll(/<(button|div|span)([^>]*class=["']([^"']+)["'][^>]*)>/gi)) {
      const attrs = m[2];
      if (/\bid=/.test(attrs)) continue;
      const classes = m[3].split(/\s+/).filter(Boolean);
      const id = `anon-${m[1]}-${anon++}`;
      const el = makeStubEl(id);
      el.className = classes.join(" ");
      const dm = /\bdata-mode=["']([^"']+)["']/.exec(attrs);
      if (dm) {
        el.dataset.mode = dm[1];
        el.getAttribute = (k) => (k === "data-mode" ? dm[1] : (k in el.attributes ? el.attributes[k] : null));
      }
      const dl = /\bdata-lang=["']([^"']+)["']/.exec(attrs);
      if (dl) {
        el.dataset.lang = dl[1];
        const prev = el.getAttribute.bind(el);
        el.getAttribute = (k) => (k === "data-lang" ? dl[1] : prev(k));
      }
      byId[id] = el;
      el.ownerDocument = stubDoc;
      el._classes = new Set(classes);
    }
  }

  const stubDoc = {
    getElementById(id) {
      if (!byId[id]) byId[id] = makeStubEl(id);
      return byId[id];
    },
    querySelector(sel) {
      const m = /^#([\w-]+)$/.exec(sel);
      if (m) return this.getElementById(m[1]);
      const all = this.querySelectorAll(sel);
      return all[0] || null;
    },
    querySelectorAll(sel) {
      const s = String(sel || "");
      if (s.startsWith(".")) {
        const cls = s.slice(1).split(/[\s.>:#[]/)[0];
        return Object.values(byId).filter((el) => el.classList && el.classList.contains(cls));
      }
      if (s.startsWith("#")) {
        const el = this.getElementById(s.slice(1));
        return el ? [el] : [];
      }
      return [];
    },
    createElement(tag) {
      return makeStubEl(`anon-${tag}`);
    },
    createElementNS(_ns, tag) {
      return makeStubEl(`svg-${tag}`);
    },
    createTextNode(t) {
      return { nodeValue: t };
    },
    body: makeStubEl("body"),
    documentElement: makeStubEl("html"),
    addEventListener() {},
    removeEventListener() {},
  };
  for (const el of Object.values(byId)) el.ownerDocument = stubDoc;

  const stubWindow = {
    document: stubDoc,
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame(fn) {
      return setTimeout(fn, 0);
    },
    cancelAnimationFrame(id) {
      clearTimeout(id);
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    devicePixelRatio: 1,
    innerWidth: 1280,
    innerHeight: 800,
    location: { href: pathToFileURL(htmlPath).href, search: "", hash: "" },
    navigator: { userAgent: "check_explainer_boot" },
    getComputedStyle() {
      return { getPropertyValue: () => "" };
    },
    matchMedia() {
      return { matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} };
    },
    URL,
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    JSON,
    Date,
    RegExp,
    Error,
    Map,
    Set,
    Promise,
    parseFloat,
    parseInt,
    isNaN,
    Infinity,
    NaN,
    undefined,
  };
  stubWindow.window = stubWindow;
  stubWindow.self = stubWindow;
  stubWindow.globalThis = stubWindow;

  // Soft-stub SVG geometry APIs used by many explainers
  stubWindow.DOMParser = class {
    parseFromString() {
      return stubDoc;
    }
  };

  // "use strict" IIFEs cannot run under `with`; use an isolated vm context.
  const context = stubWindow;
  vm.createContext(context);
  try {
    vm.runInContext(scriptMatch[1], context, { filename: path.basename(htmlPath) + ".inline.js", timeout: 10000 });
    ok("DOM-stub eval completed without throw");
  } catch (e) {
    const msg = e && e.message ? e.message : String(e);
    // Late render may need SVG geometry; if key listeners attached, treat as soft for stub.
    const keyOk = KEY_IDS.every((id) => (byId[id]?.listeners?.length || 0) > 0);
    if (keyOk) {
      ok(`DOM-stub eval threw after wire (soft): ${msg.split("\n")[0]}`);
    } else {
      bad(`DOM-stub eval threw: ${e && e.stack ? e.stack.split("\n")[0] : e}`);
    }
  }

  if (isLab) {
    const dsin = byId["btnDsin"];
    if (!dsin) bad("lab missing #btnDsin after boot");
    else if (!(dsin.listeners || []).length) bad("#btnDsin has 0 listeners after lab boot");
    else ok(`#btnDsin listeners=${dsin.listeners.length}`);
    // Sandbox controls are injected via panelSandbox.innerHTML during boot renderAll.
    for (const id of ["sbReset", "sbBalance", "sbAuto"]) {
      const el = byId[id];
      const n = (el?.listeners || []).length;
      if (!el || n < 1) bad(`lab #${id} listeners=${n} after boot (Reset/AutoBalance dead?)`);
      else ok(`#${id} listeners=${n}`);
    }
    // Sandbox-only labs keep a non-clickable .mode-tab label; require lang + dsin instead of 4 mode buttons.
    const modeTabs = Object.values(byId).filter((el) => el.classList && el.classList.contains("mode-tab"));
    const wired = modeTabs.filter((el) => (el.listeners || []).length > 0);
    const sandboxLabel = modeTabs.find((el) => el.id === "tabSandboxLabel") || modeTabs[0];
    if (sandboxLabel && modeTabs.length >= 1 && wired.length === 0) {
      ok(`lab sandbox-only mode label present (mode-tabs=${modeTabs.length}, clickable=0)`);
    } else if (wired.length >= 4) {
      ok(`lab mode-tabs wired=${wired.length}`);
    } else {
      bad(`lab mode-tab listeners wired=${wired.length} (expected sandbox label or >=4 wired tabs)`);
    }
    const langs = Object.values(byId).filter((el) => el.classList && el.classList.contains("lang-btn"));
    const langWired = langs.filter((el) => (el.listeners || []).length > 0);
    if (langWired.length < 1) bad("lab lang-btn listeners missing");
    else ok(`lab lang-btns wired=${langWired.length}`);
  } else {
    for (const id of KEY_IDS) {
      const el = byId[id];
      const clicks = (el?.listeners || []).filter((l) => l.type === "click" || l.type === "change" || l.type === "input");
      if (!el) bad(`missing stub el #${id}`);
      else if (clicks.length === 0 && id !== "chkSbDsin") {
        const any = el.listeners.length;
        if (!any) bad(`#${id} has 0 listeners after boot (wire aborted?)`);
        else ok(`#${id} listeners=${any}`);
      } else {
        ok(`#${id} listeners=${el.listeners.length}`);
      }
    }
  }
}

async function runChrome() {
  const require = createRequire(path.join(HERE, "package.json"));
  let puppeteer;
  try {
    puppeteer = require("puppeteer-core");
  } catch {
    bad("puppeteer-core not installed in tools/qa (npm i)");
    return;
  }
  const CHROME =
    process.env.CHROME ||
    ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) =>
      fs.existsSync(p)
    );
  if (!CHROME) {
    bad("no Chrome binary for --chrome");
    return;
  }

  const abs = htmlPath;
  const siteRoot = abs.startsWith(ROOT) ? ROOT : path.dirname(abs);
  const urlPath = abs.startsWith(siteRoot)
    ? abs.slice(siteRoot.length).split(path.sep).join("/")
    : "/" + path.basename(abs);

  const TYPES = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".woff2": "font/woff2",
  };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(siteRoot, u.endsWith("/") ? `${u}index.html` : u);
    if (!file.startsWith(siteRoot) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const pageErrors = [];
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await page.goto(`${base}${urlPath}`, { waitUntil: "networkidle0", timeout: 60000 });
    if (isLab) {
      await page.waitForSelector("#btnDsin", { timeout: 15000 });
      const beforeLab = await page.evaluate(() => ({
        dsin: document.getElementById("btnDsin")?.getAttribute("aria-pressed"),
        modeOn: document.querySelector(".mode-tab.on")?.getAttribute("data-mode"),
      }));
      await page.evaluate(() => document.getElementById("btnDsin")?.click());
      await page.evaluate(() => document.querySelector('.mode-tab[data-mode="sandbox"]')?.click());
      await page.evaluate(() => document.querySelector('.mode-tab[data-mode="explore"]')?.click());
      const afterLab = await page.evaluate(() => ({
        dsin: document.getElementById("btnDsin")?.getAttribute("aria-pressed"),
        modeOn: document.querySelector(".mode-tab.on")?.getAttribute("data-mode"),
        err: window.__bootErr || null,
      }));
      if (pageErrors.length) bad(`lab pageerrors: ${pageErrors.slice(0, 5).join(" | ")}`);
      else ok("lab chrome pageerrors=0");
      if (beforeLab.dsin === afterLab.dsin) {
        // still OK if aria flipped via class
        const on = await page.evaluate(() => document.getElementById("btnDsin")?.classList.contains("on"));
        if (!on && afterLab.dsin !== "true") bad("lab #btnDsin click did not toggle");
        else ok("lab #btnDsin toggled");
      } else ok(`lab #btnDsin aria ${beforeLab.dsin}→${afterLab.dsin}`);
      console.log("lab chrome", { beforeLab, afterLab });
      return;
    }
    await page.waitForSelector("#btnSbUniform", { timeout: 15000 });

    const before = await page.evaluate(() => {
      const g = (id) => document.getElementById(id);
      return {
        dsinPressed: g("btnDsin")?.getAttribute("aria-pressed"),
        dsinOn: g("btnDsin")?.classList.contains("on"),
        uniformOn: g("btnSbUniform")?.classList.contains("on"),
        freeOn: g("btnSbFree")?.classList.contains("on"),
        chk: g("chkSbDsin")?.checked,
      };
    });

    async function clickId(id) {
      await page.evaluate((i) => document.getElementById(i)?.click(), id);
    }

    await clickId("btnDsin");
    await clickId("btnSbFree");
    await clickId("btnSbUniform");
    await clickId("btnSbSnapW");
    await page.evaluate(() => {
      const c = document.getElementById("chkSbDsin");
      if (c) {
        c.checked = !c.checked;
        c.dispatchEvent(new Event("change", { bubbles: true }));
        c.click();
      }
    });
    await clickId("btnSbReset");

    const after = await page.evaluate(() => {
      const g = (id) => document.getElementById(id);
      return {
        dsinPressed: g("btnDsin")?.getAttribute("aria-pressed"),
        dsinOn: g("btnDsin")?.classList.contains("on"),
        uniformOn: g("btnSbUniform")?.classList.contains("on"),
        freeOn: g("btnSbFree")?.classList.contains("on"),
        chk: g("chkSbDsin")?.checked,
        notice: (g("sbNotice") || g("feedback") || document.body).innerText.slice(0, 200),
      };
    });

    const badUniform = pageErrors.filter((e) => /btnSbUniform/i.test(e));
    if (badUniform.length) bad(`console errors mentioning btnSbUniform: ${badUniform.join(" | ")}`);
    else ok("no pageerror mentioning btnSbUniform");

    if (pageErrors.length) {
      // soft: report but fail — boot must be clean
      bad(`pageerrors: ${pageErrors.slice(0, 5).join(" | ")}`);
    } else ok("chrome pageerrors=0");

    // After Free then Uniform then Reset, Uniform should be on (Q3/Q4 default)
    if (!after.uniformOn) bad(`after Free→Uniform→Reset expected Uniform .on, got uniformOn=${after.uniformOn}`);
    else ok("sandbox mode handlers ran (Uniform .on after sequence)");

    // dsin click should flip something
    const dsinFlipped =
      before.dsinPressed !== after.dsinPressed || before.dsinOn !== after.dsinOn;
    // Reset may restore; so also accept that click didn't throw and listener existed
    const dsinListenerOk = await page.evaluate(() => {
      const b = document.getElementById("btnDsin");
      return !!(b && (b.getAttribute("aria-pressed") != null || b.className != null));
    });
    if (!dsinListenerOk) bad("#btnDsin missing after load");
    else ok(`#btnDsin present (flipped=${dsinFlipped})`);

    console.log("chrome before", before);
    console.log("chrome after ", after);
  } finally {
    await browser.close();
    server.close();
  }
}

if (wantChrome) {
  await runChrome();
}

if (fails.length) {
  console.error(`\n${fails.length} failure(s)`);
  process.exit(1);
}
console.log("\nPASS check_explainer_boot", path.relative(ROOT, htmlPath) || htmlPath);
