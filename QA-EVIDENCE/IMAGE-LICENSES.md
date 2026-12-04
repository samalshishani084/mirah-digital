# MIRAH Digital — Image Inventory & Licensing (integrated candidate, 2026-12-03)

**Verification:** `grep -rInE "images.unsplash.com|picsum.photos|placehold.co|loremflickr|dummyimage"` over all
`.html`/`.css`/`.js` in the repo (excluding `.git`, `dist`) returns **zero hits in site content**.
The only match is the literal string `https://images.unsplash.com` inside `tests/portfolio.test.js`
(the security-headers test allowlist) — not a page asset. **Zero external images remain in the
integrated site.** All imagery below is local, in `dist/` after build.

## License basis — summary
- **All `.webp` renders and `og-image.png`:** AI-generated original renders produced for MIRAH
  Digital via Muse's media pipeline during the Dec 2026 evolution (homepage, samples, social
  card). Owned by MIRAH Digital; no third-party licence, no attribution required, no people
  depicted, no trademarks reproduced. Fictional concept imagery only.
- **All `.svg`:** original vector work — MIRAH gradient M favicon (`assets/images/favicon.svg`)
  and the Synapto Aperture Lattice brand set (`samples/technology/synapto-muse/brand/`).
  Owned by MIRAH Digital.
- **Fonts:** Google Fonts (Manrope, DM Sans, Archivo, Inter, JetBrains Mono, Sora, Public Sans,
  IBM Plex Mono, Anton, Oswald, Newsreader, Source Sans 3, Playfair Display, Karla) — SIL Open
  Font License 1.1; loaded from Google Fonts CDN, which the site's CSP and `_headers` allow.
- **Removed during integration:** `assets/images/m5-gallery-01/02/03.webp` (legacy, unreferenced
  by any page) were deleted from the repo so `dist/` ships no dead assets.

## Inventory — site images shipped in dist/ (34 files, ~8.4 MB)

### Shared corporate assets — `assets/images/` (12 files)
| File | Bytes | Used by | Source |
|---|---|---|---|
| autofix-coupe-isolated.webp | 52,786 | Homepage AutoFix feature; AutoFix showroom | Generated, owned |
| autofix-coupe.webp | 34,258 | Homepage brand showcase | Generated, owned |
| autofix-pro-hero.webp | 58,294 | AutoFix showroom | Generated, owned |
| favicon.svg | 567 | Every page (`<link rel="icon">`) | Original SVG, owned |
| m5-concept.webp | 93,088 | Homepage M5 feature; M5 sample | Generated, owned |
| og-image.png (2192×1152) | 452,923 | Every page (`og:image`) | Generated, owned |
| showcase-automotive.webp | 121,588 | Homepage brand showcase | Generated, owned |
| showcase-fabrication.webp | 67,900 | Homepage brand showcase | Generated, owned |
| showcase-healthcare.webp | 25,028 | Homepage brand showcase | Generated, owned |
| showcase-hospitality.webp | 90,398 | Homepage brand showcase | Generated, owned |
| showcase-technology.webp | 59,630 | Homepage brand showcase; original Synapto page | Generated, owned |
| synapto-preview.webp | 26,888 | Homepage Synapto feature; original Synapto page | Generated, owned |

### M5 Unleashed — `samples/automotive/m5-unleashed/assets/` (5 files)
hero.webp (386,080), apex.webp (498,198), exit.webp (389,916), detail.webp (657,574),
cockpit.webp (401,976). All generated night-grade renders, owned. Used by the Drive the Line scrubber.

### Precision Auto Care — `samples/automotive/precision-auto-care/assets/` (2 files)
technician-tablet.webp (406,550), tidy-bay.webp (377,566). Generated bright workshop photos
(no faces, no brand logos), owned.

### AutoFix Pro — `samples/automotive/autofix-pro/assets/` (5 files)
coupe-front.webp (199,420), coupe-rear.webp (248,500), coupe-side.webp (203,530),
coupe-threequarter.webp (239,706), workshop-night.webp (353,548). Same isolated coupe, four
angles, one studio grade; generated, owned.

### Luma Family Clinic — `samples/healthcare/luma-family-clinic/assets/` (2 files)
hands-card.webp (238,488), waiting-room.webp (594,116). Generated calm natural-light photos
(no people facing camera), owned.

### Sorella Table — `samples/hospitality/sorella-table/assets/` (5 files)
dish-antipasti.webp (433,126), dish-primi.webp (406,786), dish-secondi.webp (493,170),
hero-tabletop.webp (766,254), story-market.webp (443,702). One table, one warm evening grade;
generated, owned.

### Synapto — `samples/technology/synapto-muse/brand/` (3 files, SVG)
logo.svg (1,637), logo-mark.svg (914), logo-lockups.svg (4,655). Original Aperture Lattice
brand set, owned. (The Synapto page itself uses SVG/Canvas/CSS only — no photography.)

### Original Synapto baseline — `samples/technology/synapto/`
No image files of its own; references the shared `showcase-technology.webp` and
`synapto-preview.webp` above. Preserved untouched.

## Not shipped as site content
- `qa-artifacts/*.png` (96 files): responsive QA screenshots; excluded from `dist/` by the
  build script and by the sitemap test. Evidence only.
- `samples/technology/synapto-muse/docs/qa/*.png`: Synapto probe screenshots. They live under
  `samples/` so the build copies them into `dist/` (pre-existing build behaviour), but no page
  links to them; they are QA evidence, not site imagery.

## External dependencies that remain (not images)
- Google Fonts stylesheets (fonts.googleapis.com / fonts.gstatic.com) — OFL, allowed by CSP.
- No external scripts, no analytics, no third-party embeds.
