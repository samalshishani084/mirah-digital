"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "qa-artifacts") return [];
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(full) : entry.name.endsWith(".html") ? [full] : [];
  });
}

function routeFor(file) {
  const relative = path.relative(root, file).replaceAll(path.sep, "/");
  return relative === "index.html" ? "/" : `/${relative.replace(/index\.html$/, "")}`;
}

test("sitemap routes exactly match all existing public HTML pages", () => {
  const pages = htmlFiles(root).map(routeFor).sort();
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const listed = [...sitemap.matchAll(/<loc>https:\/\/mirahdigital\.com([^<]+)<\/loc>/g)]
    .map((match) => match[1])
    .sort();

  assert.deepEqual(listed, pages, "sitemap.xml must not contain missing or omit existing HTML routes");
  for (const [, date] of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(`${date}T00:00:00Z`)), `Invalid sitemap date: ${date}`);
  }
});

test("every page has one matching canonical and Open Graph URL", () => {
  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8");
    const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
    const openGraphUrls = [...html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/gi)];
    const expected = `https://mirahdigital.com${routeFor(file)}`;
    assert.equal(canonicals.length, 1, `${relative} must have exactly one canonical URL`);
    assert.equal(openGraphUrls.length, 1, `${relative} must have exactly one og:url`);
    assert.equal(canonicals[0][1], expected, `${relative} canonical must match its route`);
    assert.equal(openGraphUrls[0][1], canonicals[0][1], `${relative} canonical and og:url must match`);
  }
});

test("all pages share mobile navigation targets and official MIRAH contact details", () => {
  const stylesheet = fs.readFileSync(path.join(root, "assets/css/navigation-accessibility.css"), "utf8");
  assert.match(stylesheet, /min-height:\s*44px/);
  assert.match(stylesheet, /background-color:\s*var\(--bg,\s*var\(--paper,\s*#fff\)\)/);

  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /href="\/assets\/css\/navigation-accessibility\.css"/, `${relative} must load shared responsive affordances`);
    assert.match(html, /mailto:info@mirahdigital\.com/i, `${relative} must show the official inbox`);
    assert.match(html, /tel:\+19733704413/i, `${relative} must show the official business phone`);
    assert.match(html, /class="mirah-footer-nav"[^>]*aria-label="Footer navigation"|aria-label="Footer navigation"[^>]*class="mirah-footer-nav"/i, `${relative} must have the common MIRAH footer navigation`);
  }
});

test("the homepage experience CTA is a real contact link", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(home, /<a\b[^>]*id="expAction"[^>]*href="#contact"[^>]*>Explore the experience<\/a>/i);
});

test("mobile navigation toggles are named and support Escape to close", () => {
  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8");
    if (!/aria-controls="mobileNav"|aria-controls="navlinks"/i.test(html)) continue;
    assert.match(html, /aria-label="Open (?:menu|navigation)"/i, `${relative} menu toggle needs an accessible name`);
    assert.match(html, /aria-expanded="false"/i, `${relative} menu toggle needs an expanded state`);
    assert.match(html, /key\s*===\s*["']Escape["']|key\s*==\s*["']Escape["']/i, `${relative} mobile menu must close on Escape`);
  }
});
