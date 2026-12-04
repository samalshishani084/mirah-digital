import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baseUrl = (process.env.MIRAH_QA_BASE_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
const edgePath = process.env.EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const sizes = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 900 },
  { width: 1440, height: 1000 },
  { width: 1920, height: 1080 }
];
const pages = [
  { name: "home", route: "/" },
  { name: "service-website-design", route: "/services/website-design/" },
  { name: "service-website-improvement", route: "/services/website-improvement/" },
  { name: "service-local-seo", route: "/services/local-seo/" },
  { name: "service-ai-workflow-automation", route: "/services/ai-workflow-automation/" },
  { name: "service-brand-digital-identity", route: "/services/brand-digital-identity/" },
  { name: "service-website-care-support", route: "/services/website-care-support/" },
  { name: "service-printing-fabrication", route: "/services/printing-fabrication/" },
  { name: "m5-unleashed", route: "/samples/automotive/m5-unleashed/" },
  { name: "precision-auto-care", route: "/samples/automotive/precision-auto-care/" },
  { name: "luma-family-clinic", route: "/samples/healthcare/luma-family-clinic/" },
  { name: "sorella-table", route: "/samples/hospitality/sorella-table/" },
  { name: "autofix-pro", route: "/samples/automotive/autofix-pro/" },
  { name: "synapto-muse", route: "/samples/technology/synapto-muse/" }
];

const screenshotPlan = pages.flatMap((page) => sizes.map((size) => ({ ...page, ...size })));

async function freePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function waitForTarget(port, browser, timeoutMs = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (browser.exitCode !== null) throw new Error("Edge exited before opening the DevTools target.");
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === "page" && target.webSocketDebuggerUrl);
      if (page) return page;
    } catch {}
    await delay(150);
  }
  throw new Error("Timed out waiting for the Edge DevTools target.");
}

const port = await freePort();
const profile = await mkdtemp(path.join(os.tmpdir(), "mirah-visual-audit-"));
const browser = spawn(edgePath, [
  "--headless=new", "--disable-gpu", "--disable-software-rasterizer", "--no-sandbox",
  "--disable-dev-shm-usage", "--no-first-run", "--no-default-browser-check",
  "--disable-background-networking", `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`, "about:blank"
], { stdio: "ignore", windowsHide: true });

let socket;
try {
  const target = await waitForTarget(port, browser);
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id) return;
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(message.error.message));
    else waiter.resolve(message.result);
  });

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await mkdir(path.join(root, "qa-artifacts"), { recursive: true });
  const failures = [];

  for (const item of screenshotPlan) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: item.width,
      height: item.height,
      deviceScaleFactor: 1,
      mobile: item.width <= 640
    });
    const url = `${baseUrl}${item.route}?qa=${Date.now()}`;
    const response = await fetch(url);
    assert.equal(response.status, 200, `${item.name} should load with HTTP 200`);
    await send("Page.navigate", { url });
    await delay(650);

    const evaluated = await send("Runtime.evaluate", {
      expression: `(() => { const d=document.documentElement; return {viewport:innerWidth,clientWidth:d.clientWidth,documentWidth:d.scrollWidth,bodyWidth:document.body.scrollWidth,title:document.title}; })()`,
      returnByValue: true
    });
    const metrics = evaluated.result?.value;
    assert.ok(metrics, `Could not read layout metrics for ${item.name}`);
    const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const filename = `${item.name}-${item.width}.png`;
    const outFile = path.join(root, "qa-artifacts", filename);
    const pngData = Buffer.from(screenshot.data, "base64");
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      try {
        await writeFile(outFile, pngData);
        break;
      } catch (err) {
        if (attempt === 4) throw err;
        await delay(150 * attempt);
      }
    }
    const line = `${filename} viewport=${metrics.viewport}/${metrics.clientWidth} document=${metrics.documentWidth} body=${metrics.bodyWidth}`;
    console.log(line);
    if (metrics.viewport !== item.width || metrics.documentWidth > metrics.clientWidth + 1 || metrics.bodyWidth > metrics.clientWidth + 1) {
      failures.push(line);
    }

    if (item.width <= 640) {
      const interaction = await send("Runtime.evaluate", {
        expression: `(() => {
          const toggle=document.querySelector('button[aria-controls]');
          const nav=toggle?document.getElementById(toggle.getAttribute('aria-controls')):document.querySelector('.navlinks, .links');
          if(!nav)return {error:'navigation missing'};
          if(!toggle){const short=[...nav.querySelectorAll('a')].filter(a=>a.getBoundingClientRect().height<43);return {mode:'wrapped-links',shortLinks:short.length};}
          toggle.click();
          const opened=nav.classList.contains('open')||nav.classList.contains('is-open');
          const bg=getComputedStyle(nav).backgroundColor;
          const parts=bg.replace(/[^0-9.]+/g,' ').trim().split(' ').filter(Boolean).map(Number);
          const channels=parts.length>=3?parts.slice(0,3).map(value=>bg.startsWith('color(')?value*255:value):[];
          const darkSurface=channels.length===3&&Math.max(...channels)<90;
          const linkColor=getComputedStyle(nav.querySelector('a')).color;
          const short=[...nav.querySelectorAll('a')].filter(a=>a.getBoundingClientRect().height<43);
          document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
          return {mode:'toggle',opened,background:bg,darkSurface,linkColor,shortLinks:short.length,closed:!nav.classList.contains('open')&&!nav.classList.contains('is-open')&&toggle.getAttribute('aria-expanded')==='false',focusRestored:document.activeElement===toggle};
        })()` ,
        returnByValue: true
      });
      const result = interaction.result?.value;
      const passed = result && !result.error && result.opened !== false && result.shortLinks === 0 &&
        (!['autofix-pro', 'synapto-muse'].includes(item.name) || result.darkSurface) &&
        (result.mode === "wrapped-links" || (result.closed && result.focusRestored && /^(?:rgba?\(|color\()/.test(result.background)));
      if (!passed) failures.push(`${item.name}-${item.width} navigation interaction ${JSON.stringify(result)}`);
    }

    if (item.name === "home" && item.width === 360) {
      const assistant = await send("Runtime.evaluate", {
        expression: `(() => {
          const launch=document.getElementById('assistantLaunch');
          const panel=document.getElementById('assistantPanel');
          if(!launch||!panel)return {error:'assistant controls missing'};
          const initiallyInert=panel.inert;
          launch.click();
          const opened=panel.classList.contains('open')&&document.activeElement===document.getElementById('assistantInput')&&!panel.inert;
          const targets=[document.getElementById('assistantClose'),...document.querySelectorAll('.assistant-quick button'),document.getElementById('assistantInput'),document.querySelector('.assistant-form button')].map(el=>{const r=el.getBoundingClientRect();return {width:r.width,height:r.height};});
          document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
          return {initiallyInert,opened,closed:!panel.classList.contains('open')&&panel.inert,focusRestored:document.activeElement===launch,targets};
        })()` ,
        returnByValue: true
      });
      const result = assistant.result?.value;
      if (!result || result.error || !result.initiallyInert || !result.opened || !result.closed || !result.focusRestored || result.targets.some(target=>target.width<44||target.height<44)) {
        failures.push(`home-360 assistant interaction ${JSON.stringify(result)}`);
      }
    }
  }

  if (failures.length) {
    console.error("Horizontal overflow or viewport mismatch detected:\n" + failures.join("\n"));
    process.exitCode = 1;
  }
} finally {
  socket?.close();
  browser.kill();
  await delay(250);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
