"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

test("responsive browser screenshots cover the homepage, seven services, and six portfolio concepts", () => {
  const artifacts = path.join(__dirname, "..", "qa-artifacts");
  const heights = { 360: 800, 390: 844, 768: 1024, 1024: 900, 1440: 1000, 1920: 1080 };
  const pageWidths = {
    home: Object.keys(heights),
    "service-website-design": Object.keys(heights),
    "service-website-improvement": Object.keys(heights),
    "service-local-seo": Object.keys(heights),
    "service-ai-workflow-automation": Object.keys(heights),
    "service-brand-digital-identity": Object.keys(heights),
    "service-website-care-support": Object.keys(heights),
    "service-printing-fabrication": Object.keys(heights),
    "m5-unleashed": Object.keys(heights),
    "precision-auto-care": Object.keys(heights),
    "luma-family-clinic": Object.keys(heights),
    "sorella-table": Object.keys(heights),
    "autofix-pro": Object.keys(heights),
    "synapto-muse": Object.keys(heights)
  };

  for (const [page, widths] of Object.entries(pageWidths)) {
    for (const width of widths) {
      const file = path.join(artifacts, `${page}-${width}.png`);
      const png = fs.readFileSync(file);
      assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `Invalid PNG: ${file}`);
      assert.equal(png.readUInt32BE(16), Number(width), `Wrong screenshot width: ${file}`);
      assert.equal(png.readUInt32BE(20), heights[width], `Wrong screenshot height: ${file}`);
    }
  }
});
