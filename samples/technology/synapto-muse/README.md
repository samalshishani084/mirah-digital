# Synapto — The Aperture Lattice (MIRAH-PILOT-SYNAPTO-01)

A complete redesign of the fictional Synapto technology brand, by MIRAH Digital.
**Fictional portfolio concept.** Synapto is not a real company. No real products,
customers, revenue, metrics, or endorsements are represented anywhere in this work.

## What this is

A self-contained single-page experience (`index.html`, no build step, no backend)
plus the full identity system in `brand/` and working notes in `docs/`.

- **Hero:** a full-screen interactive Canvas lattice of diamond aperture nodes on
  deep pine ink. Nodes near the pointer open and brighten; a vermilion signal
  pulse travels along connections. Static fallback when Canvas is unavailable;
  all motion disabled under `prefers-reduced-motion`.
- **Signal Router:** a working interaction. Pick one of three incoming signals,
  press Route, and a pulse travels Signal → Intelligence → Insight with a
  plain-language readout and mono telemetry. A human check is required on every
  route — the lattice proposes, people decide.
- **Editorial sections:** manifesto, typographic capabilities index (no card
  grids), scroll-filling three-step system diagram, identity system, physical
  brand concept renders, honest before/after strip.
- **Identity:** "The Aperture Lattice" — two interlocking chevron blades around
  a vermilion diamond. Pine ink `#0E1A17`, warm paper `#F6F1E7`, signal
  vermilion `#FF4F2E`, live chartreuse `#C8F169`, terracotta peach `#E9A87A`.
  Fraunces (display) / Inter (text) / IBM Plex Mono (data).

## How it differs from the previous version

Previous (`../synapto/index.html`, branch `feat/premium-evolution-project-brief`,
commit `1c78234…`, PR #7 unmerged): midnight `#080d1f`, blue-violet, Manrope/DM
Sans, two-column hero beside a 6-node constellation, three capability cards,
one node-glyph mark with no lockups or guidelines.

This redesign replaces the palette, the mark, the type system, the hero
composition, and the card-based sections — while keeping the previous version's
exemplary fictional-concept disclosure and its accessibility standard
(keyboard support, visible focus, reduced-motion support).

## Run it

Open `index.html` in any modern browser, or serve the directory:

```sh
python3 -m http.server 8000 --directory samples/technology/synapto-muse
```

No production change: this lives only on branch `pilot/synapto-muse`. The
approved MIRAH homepage, the original Synapto page, DNS, email, and Netlify
configuration are untouched.

## Files

- `index.html` — the redesigned experience (single file)
- `brand/logo.svg` — primary horizontal lockup
- `brand/logo-mark.svg` — aperture symbol alone
- `brand/logo-lockups.svg` — horizontal, stacked, monochrome versions
- `brand/brand-brief.md` — concept, colour, type, graphic language
- `brand/guidelines.md` — usage rules, clear space, minimum sizes
- `brand/print-specs.md` — business card / letterhead / envelope specs
- `docs/AUDIT-MUSE.md` — audit of the previous version + verification notes
- `docs/REFERENCES.md` — exceptional-experience research
- `HANDOVER.md` — decisions, QA results, ledger, remaining tasks
