# Bias in AI Ethics & the Ethics of Bias in AI — 3D Spatial Lecture

Interactive Three.js spatial lecture presentation for **Trust in AI: Robustness, Bias and Ethics** (Day 1, 9:45–11:00 AM).

## Features
- **Two-half spatial knowledge graph**:
  - **Half I (Warm Gold/Amber/Copper)**: `01 Expertise` (Ericsson medallion), `02 Tuned Bias` (chess pawn), `03 Valid Cues` (Heidegger's hammer), `04 Hallucination` (coruscating kaleidoscope with outward rays).
  - **Half II (Cool Cyan/Sky/Teal/Ice)**: `05 Resists Debias` (entangled lattice), `06 Owl Paper (PDF)` (miniature owl), `07 Group Bias` (tipping asymmetric scales), `08 Pure Reason` (Aristotle & Descartes marble busts).
- **Modular 3D Academic Paper & Excerpt Deck** (`src/paperDeck3D.js` + `src/paperDecks.js`):
  - Physical vertex-deforming page-curl flips with crease shading.
  - Pure-transparency bottom vignette and feathered cast shadow onto the active sphere.
  - Wall-clock wax-crayon highlights, underlines, `Shantell Sans` margin notes, and hand-sketched doodles.
  - Clickable verbatim snippet cards that flip directly to the cited page.
- **Detailed 3D Perched Owl** (`src/owlAgent.js`):
  - Lazy-initialized transparent foreground WebGL layer (hidden when inactive to prevent dual-context overhead).
  - Expressive white-sclera eyes with radial amber irises, articulated brow ridges, fluffy ruff, and leaning-over reading animation.
- **Thick Volumetric Glass UI & Wax-Crayon Typography**:
  - `Shantell Sans` headings with inline SVG `feTurbulence` + `feDisplacementMap` + high-frequency grain alpha mask.
- **Interactive Explorers**:
  - Node `02`: Asymmetry Lens (No Prior / Rigid Bias / Tuned Expertise / Bad Bias).
  - Node `07`: Paired-prompt single-word demographic swap (`GAMA-Bench`, `arXiv:2606.14068`) & intersectional audit (`Chupilkin 2026`, `arXiv:2610.00185`) with annotated SVG plots.

## Included Source PDFs & Excerpt Plates
- Cloud et al. (2025), *Subliminal Learning* (`arXiv:2507.14805`) — `src/assets/subliminal_learning_2507.14805.pdf`
- Glazer et al. (COLM 2026), *Creativity and Hallucinations Share Mechanisms in LLMs* (`arXiv:2611.35273`)
- Wu et al. (ICML 2026), *LLMs Develop Novel Social Biases Through Adaptive Exploration* (`arXiv:2511.06148`)
- McGrath et al. (2023), *The Hydra Effect* (`arXiv:2307.15771`)
- Si et al. (2026), *Harsher on Male? GAMA-Bench* (`arXiv:2606.14068`)
- Chupilkin (2026), *White Men Without Degrees Receive the Lowest Ratings from LLMs* (`arXiv:2610.00185`)
- Verified primary excerpt plates for K. Anders Ericsson (1993 / 2016) and Martin Heidegger (*Being and Time* §15, p. 98).

## Quick Start
```bash
npm install
npm run dev       # Local dev server
npm run build     # Single-file offline bundle -> dist/index.html
npm run preview   # Preview built dist/index.html
```

You can also open `dist/index.html` directly in a browser with no server required.

## Keyboard Shortcuts
- `1`–`8`: Fly to node
- `←` / `→`: Previous / next node
- `O` / `Esc`: Return to Overview
- `L`: Toggle full annotated bibliography drawer
- `N`: Toggle speaker notes
- `B`: Toggle optical bloom
- `H`: Hide / show HUD
- `F`: Fullscreen
