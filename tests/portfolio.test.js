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
  ["Synapto", "samples/technology/synapto-muse/index.html", "/samples/technology/synapto-muse/"]
];

test("all six portfolio concepts are linked, indexable, and clearly marked as concepts", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");

  const localHomepageAssets = [
    "/assets/images/showcase-automotive.webp",
    "/assets/images/showcase-healthcare.webp",
    "/assets/images/showcase-hospitality.webp"
  ];
  assert.doesNotMatch(home, /images\.unsplash\.com/i, "homepage portfolio visuals must not depend on remote Unsplash images");
  for (const asset of localHomepageAssets) {
    assert.ok(home.includes(`src=\"${asset}\"`), `homepage must use ${asset}`);
    assert.ok(fs.existsSync(path.join(root, asset.slice(1))), `homepage asset ${asset} must exist locally`);
  }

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

test("all local navigation links resolve to a route and existing section", () => {
  const pages = [
    "index.html",
    ...portfolio.map(([, relativeFile]) => relativeFile),
    "services/website-design/index.html",
    "services/website-improvement/index.html",
    "services/local-seo/index.html",
    "services/ai-workflow-automation/index.html"
  ];

  for (const relativeFile of pages) {
    const html = fs.readFileSync(path.join(root, relativeFile), "utf8");
    const pageRoute = relativeFile === "index.html" ? "/" : `/${relativeFile.replace(/index\.html$/, "")}`;
    const pageUrl = new URL(pageRoute, "https://mirahdigital.com/");

    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi)) {
      if (/^(?:mailto:|tel:|https?:\/\/|\/\/)/i.test(href)) {
        if (!/^https?:\/\/mirahdigital\.com(?:\/|$)/i.test(href)) continue;
      }

      let url;
      try {
        url = new URL(href, pageUrl);
      } catch {
        assert.fail(`${relativeFile} has an invalid link: ${href}`);
      }
      if (url.origin !== "https://mirahdigital.com") continue;

      const route = decodeURIComponent(url.pathname);
      const relativeRoute = route === "/" ? "index.html" : route.slice(1);
      const target = route === "/"
        ? path.join(root, "index.html")
        : route.endsWith("/")
          ? path.join(root, relativeRoute, "index.html")
          : path.join(root, relativeRoute);
      assert.ok(fs.existsSync(target), `${relativeFile} links to a missing route: ${href}`);

      if (url.hash) {
        const targetHtml = path.extname(target) ? fs.readFileSync(target, "utf8") : fs.readFileSync(path.join(target, "index.html"), "utf8");
        const targetIds = new Set([...targetHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
        assert.ok(targetIds.has(decodeURIComponent(url.hash.slice(1))), `${relativeFile} links to a missing section: ${href}`);
      }
    }
  }
});

test("AutoFix Pro and Synapto include responsive, keyboard, and reduced-motion support", () => {
  // AutoFix Pro and the preserved original Synapto share the corporate template.
  for (const relativeFile of ["samples/automotive/autofix-pro/index.html", "samples/technology/synapto/index.html"]) {
    const html = fs.readFileSync(path.join(root, relativeFile), "utf8");
    assert.match(html, /@media\s*\(max-width:\s*640px\)/i);
    assert.match(html, /:focus-visible/);
    assert.match(html, /grid-template-columns:.*minmax\(0,/);
    assert.ok(html.includes(".hero-copy{min-width:0}"));
    assert.match(html, /prefers-reduced-motion:\s*reduce/);
    assert.match(html, /aria-label="Open navigation"/);
    assert.match(html, /aria-expanded="false"/);
  }

  // The approved redesigned Synapto (Aperture Lattice) has its own responsive
  // layout and navigation, so it is checked against its own affordances.
  const synaptoMuse = fs.readFileSync(path.join(root, "samples/technology/synapto-muse/index.html"), "utf8");
  assert.match(synaptoMuse, /@media\s*\(max-width:\s*\d+px\)/i);
  assert.match(synaptoMuse, /:focus-visible/);
  assert.match(synaptoMuse, /grid-template-columns:.*minmax\(0,/);
  assert.match(synaptoMuse, /prefers-reduced-motion:\s*reduce/);
  assert.match(synaptoMuse, /aria-label="Open menu"/);
  assert.match(synaptoMuse, /aria-expanded="false"/);
  assert.match(synaptoMuse, /Escape/);

  const autofix = fs.readFileSync(path.join(root, "samples/automotive/autofix-pro/index.html"), "utf8");
  assert.match(autofix, /id="formStatus" role="status" aria-live="polite"/);
  assert.match(autofix, /Nothing is sent or stored/);
  assert.match(autofix, /<img[^>]*src="\/assets\/images\/autofix-pro-hero\.webp"[^>]*loading="eager"[^>]*fetchpriority="high"/i);
  assert.match(autofix, /<img[^>]*src="\/assets\/images\/autofix-coupe-isolated\.webp"[^>]*loading="eager"[^>]*fetchpriority="high"/i);
  assert.ok(!autofix.includes('class="car-art"'), "AutoFix Pro should use professional automotive imagery instead of a wireframe SVG car");
  const autofixImage = fs.readFileSync(path.join(root, "assets/images/autofix-pro-hero.webp"));
  assert.equal(autofixImage.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(autofixImage.subarray(8, 12).toString("ascii"), "WEBP");
  const isolatedCoupe = fs.readFileSync(path.join(root, "assets/images/autofix-coupe-isolated.webp"));
  assert.equal(isolatedCoupe.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(isolatedCoupe.subarray(8, 12).toString("ascii"), "WEBP");
  const synapto = fs.readFileSync(path.join(root, "samples/technology/synapto/index.html"), "utf8");
  assert.match(synapto, /business-cards/);
  assert.match(synapto, /Responsive identity preview/);
  assert.match(synapto, /synaptoCanvas/);
  assert.match(synapto, /showcase-technology\.webp/);

  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(home, /src="\/assets\/images\/autofix-coupe-isolated\.webp"/);
  assert.match(home, /src="\/assets\/images\/autofix-coupe\.webp"/);
  assert.match(home, /src="\/assets\/images\/synapto-preview\.webp"/);
  assert.match(home, /id="brand-print"/);
  assert.match(home, /id="brand-showcase"/);
  assert.match(home, /id="showcaseDialog"/);
  for (const showcaseAsset of [
    "showcase-automotive.webp",
    "showcase-technology.webp",
    "showcase-hospitality.webp",
    "showcase-healthcare.webp",
    "showcase-fabrication.webp"
  ]) {
    const buf = fs.readFileSync(path.join(root, "assets/images", showcaseAsset));
    assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", `${showcaseAsset} must be RIFF`);
    assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP", `${showcaseAsset} must be WEBP`);
  }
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

test("M5 portfolio art is an external WebP with context-appropriate loading", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const imagePath = path.join(root, "assets/images/m5-concept.webp");
  const image = fs.readFileSync(imagePath);

  assert.match(home, /<img\s+src="\/assets\/images\/m5-concept\.webp"[^>]*loading="lazy"/i);
  assert.doesNotMatch(home, /data:image\/webp;base64,/i);
  assert.ok(home.includes("WE TRANSFORM BUSINESSES FOR THE DIGITAL AGE"), "Homepage footer should use the approved MIRAH slogan");
  assert.ok(!home.includes("INTELLIGENCE WITH A HUMAN TOUCH"), "Homepage should not present historical wording as the company slogan");
  assert.ok(home.includes('<span class="brandname">MIRAH<small>DIGITAL</small></span>'), "MIRAH wordmark should expose a readable text label");
  assert.equal(image.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(image.subarray(8, 12).toString("ascii"), "WEBP");

  const m5 = fs.readFileSync(path.join(root, "samples/automotive/m5-unleashed/index.html"), "utf8");
  assert.match(m5, /<img[^>]*src="\/assets\/images\/m5-concept\.webp"[^>]*loading="eager"[^>]*fetchpriority="high"/i);
  assert.doesNotMatch(m5, /data:image\/webp;base64,/i);
  assert.ok(m5.includes("mailto:info@mirahdigital.com"), "M5 concept should include the company MIRAH inbox");
  assert.ok(m5.includes("mailto:sam@mirahdigital.com"), "M5 concept should include the General Manager direct email");
  assert.ok(!m5.includes("hello@mirahdigital.com"), "M5 concept should not reference an alternate MIRAH inbox");
});
