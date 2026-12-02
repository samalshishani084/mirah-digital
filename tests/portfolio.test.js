"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const portfolio = [
  ["M5 Unleashed", "samples/automotive/m5-unleashed/index.html", "/samples/automotive/m5-unleashed/"],
  ["Precision Auto Care", "samples/automotive/precision-auto-care/index.html", "/samples/automotive/precision-auto-care/"],
  ["Luma Family Clinic", "samples/healthcare/luma-family-clinic/index.html", "/samples/healthcare/luma-family-clinic/"],
  ["Sorella Table", "samples/hospitality/sorella-table/index.html", "/samples/hospitality/sorella-table/"],
  ["AutoFix Pro", "samples/automotive/autofix-pro/index.html", "/samples/automotive/autofix-pro/"],
  ["Synapto", "samples/technology/synapto/index.html", "/samples/technology/synapto/"]
];

test("all six portfolio concepts are linked, indexable, and clearly marked as concepts", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");

  for (const [name, relativeFile, url] of portfolio) {
    assert.ok(home.includes(`href="${url}"`), `${name} is missing from the homepage portfolio`);
    assert.ok(sitemap.includes(`<loc>https://mirahdigital.com${url}</loc>`), `${name} is missing from sitemap.xml`);

    const html = fs.readFileSync(path.join(root, relativeFile), "utf8");
    assert.match(html, /<title>[^<]+<\/title>/i, `${name} needs a page title`);
    assert.match(html, /<meta\s+name="description"/i, `${name} needs a description`);
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/mirahdigital\.com\//i, `${name} needs a canonical URL`);
    assert.match(html, /<meta\s+property="og:title"/i, `${name} needs Open Graph metadata`);
    assert.doesNotMatch(html, /<meta\s+name="robots"\s+content="noindex/i, `${name} should be discoverable`);
    assert.match(html, /concept|fictional|demonstration/i, `${name} needs a concept disclaimer`);

    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/gi)].map((match) => match[1]));
    for (const [, href] of html.matchAll(/\bhref="#([^"?#]+)"/gi)) {
      assert.ok(ids.has(href), `${name} has a broken in-page link to #${href}`);
    }
  }
});

test("AutoFix Pro and Synapto include responsive, keyboard, and reduced-motion support", () => {
  for (const [, relativeFile] of portfolio.slice(-2)) {
    const html = fs.readFileSync(path.join(root, relativeFile), "utf8");
    assert.match(html, /@media\s*\(max-width:\s*640px\)/i);
    assert.match(html, /:focus-visible/);
    assert.match(html, /grid-template-columns:.*minmax\(0,/);
    assert.ok(html.includes(".hero-copy{min-width:0}"));
    assert.match(html, /prefers-reduced-motion:\s*reduce/);
    assert.match(html, /aria-label="Open navigation"/);
    assert.match(html, /aria-expanded="false"/);
  }

  const autofix = fs.readFileSync(path.join(root, "samples/automotive/autofix-pro/index.html"), "utf8");
  assert.match(autofix, /id="formStatus" role="status" aria-live="polite"/);
  assert.match(autofix, /Nothing is sent or stored/);
  const synapto = fs.readFileSync(path.join(root, "samples/technology/synapto/index.html"), "utf8");
  assert.match(synapto, /business-cards/);
  assert.match(synapto, /Responsive identity preview/);
});

test("security headers protect the site while allowing the documented static assets", () => {
  const headers = fs.readFileSync(path.join(root, "_headers"), "utf8");
  for (const value of [
    "X-Content-Type-Options: nosniff",
    "Referrer-Policy: strict-origin-when-cross-origin",
    "X-Frame-Options: DENY",
    "Strict-Transport-Security:",
    "Permissions-Policy:",
    "Content-Security-Policy:",
    "frame-ancestors 'none'",
    "https://fonts.googleapis.com",
    "https://images.unsplash.com"
  ]) assert.ok(headers.includes(value), `Missing security header content: ${value}`);
});
