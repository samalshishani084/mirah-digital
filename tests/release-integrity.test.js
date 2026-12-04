"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "qa-artifacts" || entry.name === "dist") return [];
    const full = path.join(directory, entry.name);
    if (path.resolve(full) === path.join(root, "samples", "technology", "synapto")) return [];
    return entry.isDirectory() ? htmlFiles(full) : entry.name.endsWith(".html") ? [full] : [];
  });
}

function routeFor(file, base = root) {
  const relative = path.relative(base, file).replaceAll(path.sep, "/");
  return relative === "index.html" ? "/" : `/${relative.replace(/index\.html$/, "")}`;
}

test("sitemap routes exactly match the 14 built public HTML pages", () => {
  const publicRoot = path.join(root, "dist");
  const pages = htmlFiles(publicRoot).map(file => routeFor(file, publicRoot)).sort();
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const listed = [...sitemap.matchAll(/<loc>https:\/\/mirahdigital\.com([^<]+)<\/loc>/g)]
    .map((match) => match[1])
    .sort();

  assert.equal(pages.length, 14, "the public build must contain exactly 14 canonical HTML routes");
  assert.deepEqual(listed, pages, "sitemap.xml must not contain missing or omit existing HTML routes");
  assert.equal(fs.existsSync(path.join(publicRoot, "samples", "technology", "synapto", "index.html")), false, "legacy Synapto must not be published as a duplicate route");
  const config = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
  assert.ok(config.includes('from = "/samples/technology/synapto/"') && config.includes('to = "/samples/technology/synapto-muse/"') && config.includes('status = 301'));
  for (const [, date] of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(`${date}T00:00:00Z`)), `Invalid sitemap date: ${date}`);
  }
});

test("HTML pages have no duplicate attributes and every SVG is labeled or decorative", () => {
  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
    for (const match of html.matchAll(/<([a-z][\w:-]*)([^<>]*?)>/gi)) {
      const tag = match[1].toLowerCase();
      const attrs = [...match[2].matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/g)].map((attr) => attr[1].toLowerCase());
      const duplicates = [...new Set(attrs.filter((name, index) => attrs.indexOf(name) !== index))];
      assert.deepEqual(duplicates, [], `${relative} <${tag}> has duplicate attributes`);
      if (tag === "svg") {
        assert.ok(attrs.includes("aria-hidden") || attrs.includes("aria-label") || attrs.includes("aria-labelledby") || attrs.includes("role"), `${relative} contains an unlabeled SVG`);
      }
    }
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

test("service pages provide Twitter metadata that matches their Open Graph copy", () => {
  for (const route of ["website-design", "website-improvement", "local-seo", "ai-workflow-automation", "brand-digital-identity", "website-care-support", "printing-fabrication"]) {
    const file = path.join(root, "services", route, "index.html");
    const html = fs.readFileSync(file, "utf8");
    const ogTitle = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)?.[1];
    const ogDescription = html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/i)?.[1];
    assert.match(html, /<meta\s+name="twitter:card"\s+content="summary(_large_image)?"/i, route);
    assert.ok(ogTitle && html.includes(`<meta name="twitter:title" content="${ogTitle}">`), `${route} twitter title should match Open Graph`);
    assert.ok(ogDescription && html.includes(`<meta name="twitter:description" content="${ogDescription}">`), `${route} twitter description should match Open Graph`);
  }
});

test("service pages include a keyboard-accessible skip link and main landmark target", () => {
  for (const route of ["website-design", "website-improvement", "local-seo", "ai-workflow-automation", "brand-digital-identity", "website-care-support", "printing-fabrication"]) {
    const html = fs.readFileSync(path.join(root, "services", route, "index.html"), "utf8");
    assert.match(html, /<a class="mirah-skip" href="#main">Skip to main content<\/a>/, route);
    assert.match(html, /<main class="wrap" id="main" tabindex="-1">/, route);
    assert.ok(html.indexOf('<a class="mirah-skip"') < html.indexOf("<header"), `${route} skip link must precede the site header`);
  }
});

test("all pages share mobile navigation targets and official MIRAH contact details", () => {
  const stylesheet = fs.readFileSync(path.join(root, "assets/css/navigation-accessibility.css"), "utf8");
  assert.match(stylesheet, /min-height:\s*44px/);
  assert.match(stylesheet, /\.navlinks a[\s\S]*?min-height:\s*44px/);
  assert.match(stylesheet, /background-color:\s*var\(--paper,\s*var\(--bg,\s*#fff\)\)/);
  assert.match(stylesheet, /background-color:\s*color-mix\(in srgb,\s*var\(--paper,\s*var\(--bg,\s*#fff\)\)\s*94%,\s*transparent\)/);

  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /href="\/assets\/css\/navigation-accessibility\.css"/, `${relative} must load shared responsive affordances`);
    assert.match(html, /mailto:info@mirahdigital\.com/i, `${relative} must show the company email`);
    assert.match(html, /tel:\+19733704413/i, `${relative} must show the company phone`);
    assert.match(html, /mailto:sam@mirahdigital\.com/i, `${relative} must show the direct email`);
    assert.match(html, /tel:\+19733307727/i, `${relative} must show the direct phone`);
    assert.match(html, /Company/i, `${relative} must label Company contact`);
    assert.match(html, /Founder(?: &amp;| &| &#38;) Managing Director/i, `${relative} must label Founder & Managing Director direct contact`);
    assert.match(html, /class="mirah-footer-nav"[^>]*aria-label="Footer navigation"|aria-label="Footer navigation"[^>]*class="mirah-footer-nav"/i, `${relative} must have the common MIRAH footer navigation`);
  }
});

test("the homepage experience CTA is a real contact link", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const stylesheet = fs.readFileSync(path.join(root, "assets/css/navigation-accessibility.css"), "utf8");
  assert.match(home, /<a\b[^>]*id="expAction"[^>]*href="#contact"[^>]*>Explore the experience<\/a>/i);
  assert.match(stylesheet, /\.exp-action\s*\{[^}]*color:\s*#fff/i, "experience CTA text must remain white against the brand color");
  assert.match(stylesheet, /\.exp-action\s*\{[^}]*background:\s*var\(--violet,\s*#7046ed\)/i, "experience CTA needs a contrast-safe branded background");
});

test("assistant interactive controls meet the 44px touch target", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(home, /\.assistant-close\s*\{[^}]*width:\s*44px[^}]*height:\s*44px[^}]*min-width:\s*44px[^}]*min-height:\s*44px/i);
  assert.match(home, /\.assistant-quick button\s*\{[^}]*min-height:\s*44px/i);
  assert.match(home, /\.assistant-form input\s*\{[^}]*min-height:\s*44px/i);
  assert.match(home, /\.assistant-form button\s*\{[^}]*min-height:\s*44px/i);
});

test("AutoFix Pro concept disclaimer stays inside its request layout", () => {
  const html = fs.readFileSync(path.join(root, "samples/automotive/autofix-pro/index.html"), "utf8");
  assert.match(html, /<\/form>\s*<p class="disclaimer">AutoFix Pro is a fictional portfolio concept/i);
  assert.match(html, /\.disclaimer\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/i);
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

test("assistant dialog closes on Escape, restores launcher focus, and is inert while closed", () => {
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(home, /id="assistantPanel"[^>]*aria-hidden="true"\s+inert/);
  assert.match(home, /assistantPanel\.inert=!open/);
  assert.match(home, /e\.key==='Escape'&&assistantPanel\.classList\.contains\('open'\)\)\{setAssistant\(false\);assistantLaunch\.focus\(\);\}/);
});

test("all public pages include the MIRAH favicon, focusable main landmark, and Twitter metadata", () => {
  assert.ok(fs.existsSync(path.join(root, "assets/images/favicon.svg")), "assets/images/favicon.svg must exist");
  for (const file of htmlFiles(root)) {
    const relative = path.relative(root, file);
    const html = fs.readFileSync(file, "utf8");
    const ogTitle = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)?.[1];
    const ogDescription = html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/i)?.[1];
    assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg">'), `${relative} missing favicon link`);
    assert.match(html, /<main\b[^>]*\bid="main"[^>]*\btabindex="-1"/i, `${relative} <main id="main"> must have tabindex="-1"`);
    assert.match(html, /<meta\s+name="twitter:title"\s+content="[^"]+"/i, `${relative} missing twitter:title`);
    assert.match(html, /<meta\s+name="twitter:description"\s+content="[^"]+"/i, `${relative} missing twitter:description`);
    if (relative !== "index.html") {
      assert.ok(ogTitle && html.includes(`<meta name="twitter:title" content="${ogTitle}">`), `${relative} twitter:title must match Open Graph`);
      assert.ok(ogDescription && html.includes(`<meta name="twitter:description" content="${ogDescription}">`), `${relative} twitter:description must match Open Graph`);
    }
  }
});

test("Netlify build stages only public assets into dist", () => {
  const config = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
  assert.match(config, /command\s*=\s*"node scripts\/build-public\.mjs"/);
  assert.match(config, /publish\s*=\s*"dist"/);
  const script = fs.readFileSync(path.join(root, "scripts/build-public.mjs"), "utf8");
  for (const dir of ["api", "tests"]) {
    assert.doesNotMatch(script, new RegExp(`PUBLIC_DIRS[\\s\\S]*?["']${dir}["']`), `build-public.mjs must not copy ${dir}`);
  }
  const stagedFiles = [];
  const collect = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(full);
      else stagedFiles.push(path.relative(path.join(root, "dist"), full).replaceAll(path.sep, "/"));
    }
  };
  collect(path.join(root, "dist"));
  const leaked = stagedFiles.filter((file) =>
    /(^|\/)(docs?|qa(?:-evidence|-artifacts)?|evidence|reports)(\/|$)/i.test(file) || /\.(md|pdf)$/i.test(file)
  );
  assert.deepEqual(leaked, [], "dist must exclude nested documentation and QA evidence");
  assert.ok(stagedFiles.includes("samples/technology/synapto-muse/index.html"), "the redesigned Synapto page must be published at its canonical route");
  assert.ok(!stagedFiles.includes("samples/technology/synapto/index.html"), "the duplicate Synapto route must be excluded from the build");
});
