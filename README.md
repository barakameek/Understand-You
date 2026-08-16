# Understand-You — Persona Alchemy Lab

A client-side lab for exploring persona, desire, kink, orientation, and self. You answer a seven-element experiment, collect concept cards, focus the ones that feel true, and read a tapestry written from those choices.

This is not a test and not a diagnosis. Adult content is intentional. Nothing is uploaded.

**Live site:** https://barakameek.github.io/Understand-You/

## How a session works

1. **Discover** — After the experiment, starter cards land in the Workshop Grimoire. Research finds more.
2. **Focus** — Star two or three concepts that feel like you.
3. **Read** — Open Persona. The tapestry names the cards you chose, plus synergies, tensions, and short echoes.

Insight is the local currency (research, lore, reflections). Daily meditation is one free draw per day.

## Privacy

- All progress is stored in this browser under `innerCosmosSaveData_v2`.
- Settings can **Save now**, **Export** a JSON file, **Import** a previous export, or **Reset**.
- Existing saves keep working. New fields (content preference, first-loop progress, last-saved time) are added on load; older saves are treated as the full catalog so nothing already visible disappears.

## Content preference

New visitors start on the **core catalog**. Higher-intensity / edge-play material (breath play, CNC, blood/knife, TPE, age-play roles, and similar) stays hidden until you opt into the full catalog on the welcome screen or in Settings. Cards you already kept stay in the Grimoire.

## Run locally

This is static HTML/CSS/JS. Any local server works (modules will not load from `file://`).

```bash
python3 -m http.server 4173
```

Or:

```bash
npm start
```

Then open http://localhost:4173/

Optional first-session smoke test (needs Chrome and `npm install puppeteer-core`):

```bash
npm test
```

## GitHub Pages

The site is served from the repository root (`index.html` at `/`). There is no build step. Pushing `main` updates https://barakameek.github.io/Understand-You/.

## Related apps

BDSM_Kink_Compass / Kink Atlas and BDSMfinder are separate. This repo stays its own lab.

## Version

Enhanced v4.2 — First Session
