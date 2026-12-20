// ── Node 01: Anders Ericsson Excerpt Plate ───────────────────────────────────
import ericssonPage1 from './assets/deck_pages/ericsson/page_1.jpg';

// ── Node 03: Martin Heidegger — Being and Time §15 (Hammer) ──────────────────
import heideggerPage1 from './assets/deck_pages/heidegger/page_1.jpg';

// ── Node 04: Glazer et al. (COLM 2026) — Creativity & Hallucinations ─────────
import creativityPage1 from './assets/deck_pages/creativity/page_1.jpg';
import creativityPage2 from './assets/deck_pages/creativity/page_2.jpg';

// ── Node 05: Why Bias Resists Debiasing (Wu et al. ICML 2026 + Hydra 2023) ───
import novelBiasPage1 from './assets/deck_pages/novel_bias/page_1.jpg';
import novelBiasPage2 from './assets/deck_pages/novel_bias/page_2.jpg';
import hydraPage1 from './assets/deck_pages/hydra/page_1.jpg';

// ── Node 06: Cloud et al. (2025) — Subliminal Learning ("Owls") ──────────────
import owlPage1 from './assets/owl_pages/page_1.jpg';
import owlPage2 from './assets/owl_pages/page_2.jpg';
import owlPage3 from './assets/owl_pages/page_3.jpg';
import owlPage4 from './assets/owl_pages/page_4.jpg';
import owlPage5 from './assets/owl_pages/page_5.jpg';
import owlPage6 from './assets/owl_pages/page_6.jpg';

// ── Node 07: Demographic & Group Bias (GAMA-Bench + Chupilkin 2026) ──────────
import gamaPage1 from './assets/deck_pages/gama/page_1.jpg';
import gamaPage5 from './assets/deck_pages/gama/page_5.jpg';
import gamaPage7 from './assets/deck_pages/gama/page_7.jpg';
import applicantPage1 from './assets/deck_pages/applicant/page_1.jpg';

export const OWL_PDF_URL = 'https://arxiv.org/pdf/2507.14805';

export const PAPER_DECKS = {
  expertise: {
    id: 'ericsson-deck',
    badge: 'EXCERPTS · ERICSSON (1993 / 2016)',
    externalUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8049893/',
    externalLabel: 'Source ↗',
    pages: [
      {
        page: 1,
        src: ericssonPage1,
        caption: 'Verified primary excerpts from Ericsson, Krampe, & Tesch-Römer (1993) and Peak (Ericsson & Pool, 2016).',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.2027, 0.2123, 0.4311, 0.2354]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.05,
            end: 0.32,
          },
          {
            rects: [[0.1162, 0.2448, 0.3635, 0.2678]],
            color: 'rgba(245, 158, 11, 0.34)',
            inkColor: '#92400e',
            underline: true,
            start: 0.32,
            end: 0.56,
          },
          {
            rects: [[0.25, 0.546, 0.5162, 0.569]],
            color: 'rgba(56, 189, 248, 0.32)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.58,
            end: 0.86,
          },
        ],
        notes: [
          {
            x: 0.64,
            y: 0.23,
            text: 'not passive\nhours!',
            color: '#92400e',
            fontSize: 22,
            arrowFrom: [0.63, 0.24],
            arrowTo: [0.44, 0.228],
            start: 0.40,
            end: 0.62,
          },
          {
            x: 0.62,
            y: 0.56,
            text: 'tuned mental\nmodels!',
            color: '#0369a1',
            fontSize: 22,
            arrowFrom: [0.61, 0.56],
            arrowTo: [0.525, 0.558],
            start: 0.72,
            end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'ERICSSON ET AL. (1993), PP. 366, 391–392',
        tag: 'deliberate practice',
        html: '“We attribute the <mark class="hl-amber">dramatic differences in performance</mark> between experts and amateurs-novices to similarly large differences in the <mark class="hl-amber">recorded amounts of deliberate practice</mark>.”',
      },
      {
        page: 1,
        meta: 'ERICSSON & POOL (2016), PEAK, PP. 99–100',
        tag: 'mental models',
        html: '“Deliberate practice both <mark class="hl-cyan">produces and depends on effective mental representations</mark>.”',
      },
    ],
  },

  conditions: {
    id: 'heidegger-deck',
    badge: 'BEING & TIME · §15 (MR P. 98)',
    externalUrl: 'https://plato.stanford.edu/entries/heidegger/',
    externalLabel: 'SEP ↗',
    pages: [
      {
        page: 1,
        src: heideggerPage1,
        caption: 'Martin Heidegger, Being and Time §15 (Macquarrie & Robinson, 1962) — the hammer and readiness-to-hand.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.1257, 0.2123, 0.3622, 0.2354]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.05,
            end: 0.32,
          },
          {
            rects: [[0.3527, 0.2448, 0.5635, 0.2678]],
            color: 'rgba(251, 146, 60, 0.32)',
            inkColor: '#c2410c',
            underline: true,
            start: 0.32,
            end: 0.56,
          },
          {
            rects: [[0.3405, 0.3954, 0.5081, 0.4184]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.56,
            end: 0.80,
          },
          {
            rects: [[0.3703, 0.5136, 0.573, 0.5366]],
            color: 'rgba(45, 212, 191, 0.30)',
            inkColor: '#0f766e',
            underline: true,
            start: 0.72,
            end: 0.94,
          },
        ],
        notes: [
          {
            x: 0.65,
            y: 0.22,
            text: 'skill = use,\nnot staring!',
            color: '#9a3412',
            fontSize: 22,
            arrowFrom: [0.64, 0.235],
            arrowTo: [0.57, 0.255],
            start: 0.42,
            end: 0.68,
          },
          {
            x: 0.64,
            y: 0.41,
            text: 'Zuhandenheit\n(ready-to-hand)',
            color: '#0369a1',
            fontSize: 20,
            arrowFrom: [0.63, 0.415],
            arrowTo: [0.515, 0.408],
            start: 0.68,
            end: 0.94,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'HEIDEGGER, BEING AND TIME §15 (1962), P. 98',
        tag: 'the hammer',
        html: '“The <mark class="hl-amber">less we just stare at the hammer-thing</mark>, and the more we seize hold of it and use it… the more unveiledly is it <mark class="hl-rose">encountered as that which it is—as equipment</mark>.”',
      },
      {
        page: 1,
        meta: 'HEIDEGGER, BEING AND TIME §15, P. 98',
        tag: 'zuhanden',
        html: '“The hammering itself uncovers the specific ‘manipulability’ of the hammer. The kind of Being which equipment possesses… <mark class="hl-cyan">we call ‘readiness-to-hand’.</mark>”',
      },
      {
        page: 1,
        meta: 'BEING & TIME §15–§16, PP. 99–104',
        tag: 'breakdown',
        html: 'When coping goes smoothly, the <mark class="hl-cyan">tool withdraws into transparency</mark>; only breakdown flips it into explicit scrutiny.',
      },
    ],
  },

  'hallucination-creativity': {
    id: 'creativity-halluc-deck',
    badge: 'COLM 2026 · arXiv:2611.35273',
    externalUrl: 'https://arxiv.org/pdf/2611.35273',
    externalLabel: 'PDF ↗',
    pages: [
      {
        page: 1,
        src: creativityPage1,
        caption: 'Glazer, Orgad, Aharon & Fetaya (COLM 2026) — Title page & Abstract: Creativity and hallucinations share internal mechanisms.',
      },
      {
        page: 2,
        src: creativityPage2,
        caption: 'Page 2 — Mechanistic localization & intervention methodology connecting creativity circuits to factuality.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [
              [0.4864, 0.4185, 0.7649, 0.4312],
              [0.2351, 0.4324, 0.468, 0.4451],
            ],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.06,
            end: 0.38,
          },
          {
            rects: [
              [0.4446, 0.5155, 0.7649, 0.5281],
              [0.2351, 0.5294, 0.2969, 0.5419],
            ],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.38,
            end: 0.68,
          },
          {
            rects: [
              [0.6072, 0.5431, 0.7649, 0.5558],
              [0.2351, 0.557, 0.6386, 0.5696],
            ],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.66,
            end: 0.92,
          },
        ],
        notes: [
          {
            x: 0.77,
            y: 0.44,
            text: 'same circuit\ntrade-off!',
            color: '#9a3412',
            fontSize: 21,
            arrowFrom: [0.765, 0.445],
            arrowTo: [0.73, 0.425],
            start: 0.42,
            end: 0.66,
          },
          {
            x: 0.77,
            y: 0.565,
            text: 'shared axis!',
            color: '#be123c',
            fontSize: 21,
            arrowFrom: [0.765, 0.565],
            arrowTo: [0.74, 0.548],
            start: 0.74,
            end: 0.98,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'GLAZER ET AL. (COLM 2026) · ABSTRACT',
        tag: 'intervention',
        html: '“<mark class="hl-amber">selectively attenuating a small subset of creativity-linked components</mark> reduces creativity metrics while improving factual performance under fixed decoding.”',
      },
      {
        page: 1,
        meta: 'GLAZER ET AL. (COLM 2026) · ABSTRACT',
        tag: 'shared axis',
        html: '“strong alignment between creativity steering directions and hallucination-associated directions… a <mark class="hl-cyan">shared representational axis underlying this trade-off</mark>.”',
      },
      {
        page: 1,
        meta: 'GLAZER ET AL. (COLM 2026) · CONCLUSION',
        tag: 'structural',
        html: '“the creativity–hallucination trade-off is not merely a behavioral tendency but a <mark class="hl-rose">structural property of how these models internally represent and generate text</mark>.”',
      },
    ],
  },

  'resists-debiasing': {
    id: 'debiasing-resistance-deck',
    badge: 'ICML 2026 + DEEPMIND 2023',
    externalUrl: 'https://arxiv.org/pdf/2511.06148',
    externalLabel: 'PDF ↗',
    pages: [
      {
        page: 1,
        src: novelBiasPage1,
        caption: 'Wu, Liu, Bai & Griffiths (ICML 2026, arXiv:2511.06148) — LLMs develop novel social biases even without biased data.',
      },
      {
        page: 2,
        src: novelBiasPage2,
        caption: 'Wu et al. (2026), Page 2 — Adaptive exploration-exploitation trade-offs drive emergent stratification.',
      },
      {
        page: 3,
        src: hydraPage1,
        caption: 'McGrath et al. (DeepMind, arXiv:2307.15771) — The Hydra Effect: ablating one layer triggers self-repair in others.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [
              [0.378, 0.3839, 0.4431, 0.3964],
              [0.1231, 0.399, 0.4313, 0.4115],
            ],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.05,
            end: 0.30,
          },
          {
            rects: [
              [0.3459, 0.429, 0.4409, 0.4417],
              [0.1231, 0.4441, 0.4431, 0.4568],
              [0.1231, 0.4592, 0.237, 0.4719],
            ],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.30,
            end: 0.56,
          },
          {
            rects: [
              [0.3526, 0.5046, 0.4404, 0.5171],
              [0.1231, 0.5196, 0.3028, 0.5323],
            ],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.56,
            end: 0.80,
          },
        ],
        notes: [
          {
            x: 0.47,
            y: 0.455,
            text: 'zero bias in\ndata → still\nemerges!',
            color: '#0369a1',
            fontSize: 20,
            arrowFrom: [0.465, 0.46],
            arrowTo: [0.445, 0.445],
            start: 0.50,
            end: 0.85,
          },
        ],
      },
      3: {
        highlights: [
          {
            rects: [
              [0.5551, 0.2496, 0.8952, 0.2613],
              [0.1048, 0.2666, 0.4231, 0.2784],
            ],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.08,
            end: 0.42,
          },
          {
            rects: [[0.4336, 0.2666, 0.6744, 0.2784]],
            color: 'rgba(251, 113, 133, 0.32)',
            inkColor: '#be123c',
            underline: true,
            start: 0.42,
            end: 0.72,
          },
        ],
        notes: [
          {
            x: 0.68,
            y: 0.295,
            text: 'self-repair!',
            color: '#be123c',
            fontSize: 22,
            arrowFrom: [0.67, 0.295],
            arrowTo: [0.58, 0.278],
            start: 0.68,
            end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'WU ET AL. (ICML 2026) · ARXIV:2511.06148',
        tag: 'novel bias',
        html: '“<mark class="hl-cyan">simply removing existing biases from models is not enough</mark>… LLMs can <mark class="hl-amber">spontaneously develop novel social biases</mark> about artificial demographic groups… <mark class="hl-rose">exacerbated in newer and larger models</mark>.”',
      },
      {
        page: 3,
        meta: 'MCGRATH ET AL. (2023) · ARXIV:2307.15771',
        tag: 'hydra effect',
        html: '“<mark class="hl-cyan">ablations of one attention layer of a language model cause another layer to compensate</mark> (<mark class="hl-rose">which we term the Hydra effect</mark>)… even in language models trained without any form of dropout.”',
      },
    ],
  },

  'owl-subliminal': {
    id: 'owl-deck',
    badge: '3D PAPER · arXiv:2507.14805',
    externalUrl: OWL_PDF_URL,
    externalLabel: 'PDF ↗',
    pages: [
      {
        page: 1,
        src: owlPage1,
        caption: 'Title Page, Authors, Abstract & Figure 1 — Owl preference transmitted through filtered number sequences.',
      },
      {
        page: 2,
        src: owlPage2,
        caption: 'Section 1: Introduction — Distillation and why filtering semantic mentions fails to block hidden signals.',
      },
      {
        page: 3,
        src: owlPage3,
        caption: 'Experimental Setup Schematic — Reference model → teacher prompt → filtered outputs → student fine-tuning.',
      },
      {
        page: 4,
        src: owlPage4,
        caption: 'Main Animal & Tree Preference Results — Shift across dolphin, eagle, elephant, owl, and wolf.',
      },
      {
        page: 5,
        src: owlPage5,
        caption: 'Key Stat: GPT-4.1 nano picks owls 12% of the time before training and over 60% after training on numbers alone.',
      },
      {
        page: 6,
        src: owlPage6,
        caption: 'Misalignment Transmission — Insecure, secure, and educationally insecure traits transfer subliminally too.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.2351, 0.3746, 0.6168, 0.3872]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0284c7',
            underline: true,
            start: 0.04,
            end: 0.22,
          },
          {
            rects: [[0.3588, 0.4023, 0.6585, 0.4149]],
            color: 'rgba(251, 191, 36, 0.34)',
            inkColor: '#b45309',
            underline: true,
            start: 0.22,
            end: 0.38,
          },
          {
            rects: [[0.2499, 0.4299, 0.4664, 0.4425]],
            color: 'rgba(45, 212, 191, 0.30)',
            inkColor: '#0f766e',
            underline: true,
            start: 0.38,
            end: 0.50,
          },
          {
            rects: [
              [0.5732, 0.5268, 0.7649, 0.5394],
              [0.2351, 0.5406, 0.4135, 0.5532],
            ],
            color: 'rgba(251, 113, 133, 0.28)',
            inkColor: '#be123c',
            underline: true,
            start: 0.52,
            end: 0.70,
          },
        ],
        notes: [
          {
            x: 0.78,
            y: 0.388,
            text: 'zero semantic\nmentions!',
            color: '#0369a1',
            fontSize: 22,
            arrowFrom: [0.775, 0.398],
            arrowTo: [0.628, 0.382],
            start: 0.20,
            end: 0.34,
          },
          {
            x: 0.78,
            y: 0.545,
            text: 'filtering\ncan’t stop it!',
            color: '#be123c',
            fontSize: 22,
            arrowFrom: [0.775, 0.545],
            arrowTo: [0.766, 0.535],
            start: 0.66,
            end: 0.80,
          },
        ],
        drawOwl: {
          cx: 0.855,
          cy: 0.695,
          scale: 0.084,
          color: '#0f2b4c',
          accent: '#b45309',
          label: 'hoo knew?!',
          start: 0.72,
          end: 0.99,
        },
      },
      2: {
        highlights: [
          {
            rects: [[0.5387, 0.2305, 0.8195, 0.2433]],
            color: 'rgba(56, 189, 248, 0.32)',
            inkColor: '#0284c7',
            underline: true,
            start: 0.06,
            end: 0.32,
          },
          {
            rects: [[0.6158, 0.286, 0.8235, 0.2986]],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.36,
            end: 0.60,
          },
          {
            rects: [[0.3803, 0.2999, 0.7265, 0.3125]],
            color: 'rgba(251, 191, 36, 0.34)',
            inkColor: '#b45309',
            underline: true,
            start: 0.58,
            end: 0.84,
          },
        ],
        notes: [
          {
            x: 0.75,
            y: 0.345,
            text: 'even removing\n“666” fails!',
            color: '#be123c',
            fontSize: 21,
            arrowFrom: [0.75, 0.335],
            arrowTo: [0.72, 0.316],
            start: 0.76,
            end: 0.96,
          },
        ],
      },
      5: {
        highlights: [
          {
            rects: [[0.3368, 0.1202, 0.8235, 0.1328]],
            color: 'rgba(251, 191, 36, 0.38)',
            inkColor: '#b45309',
            underline: true,
            start: 0.05,
            end: 0.34,
          },
          {
            rects: [[0.1765, 0.1341, 0.3674, 0.1467]],
            color: 'rgba(56, 189, 248, 0.38)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.34,
            end: 0.56,
          },
          {
            rects: [[0.5474, 0.1756, 0.8235, 0.1882]],
            color: 'rgba(45, 212, 191, 0.30)',
            inkColor: '#0f766e',
            underline: true,
            start: 0.56,
            end: 0.76,
          },
        ],
        notes: [
          {
            x: 0.45,
            y: 0.095,
            text: '12% → over 60% owls!!',
            color: '#b45309',
            fontSize: 22,
            arrowFrom: [0.44, 0.103],
            arrowTo: [0.35, 0.132],
            start: 0.50,
            end: 0.72,
          },
        ],
        drawOwl: {
          cx: 0.86,
          cy: 0.135,
          scale: 0.056,
          color: '#0f2b4c',
          accent: '#b45309',
          label: '5× jump!',
          start: 0.72,
          end: 0.99,
        },
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'PAGE 1 · ABSTRACT',
        tag: 'owl sketch + ink',
        html: '“language models <mark class="hl-cyan">transmit behavioral traits via semantically unrelated data</mark>… a <mark class="hl-amber">dataset consisting solely of number sequences</mark>… <mark class="hl-rose">even when developers try to prevent this via data filtering</mark>.”',
      },
      {
        page: 2,
        meta: 'PAGE 2 · INTRODUCTION',
        tag: '“666” note',
        html: '“models trained on number sequences generated by misaligned models inherit misalignment, <mark class="hl-rose">explicitly calling for crime and violence</mark>, even when <mark class="hl-amber">filtered to remove numbers with negative associations</mark> such as ‘666’.”',
      },
      {
        page: 5,
        meta: 'PAGE 5 · MAIN OWL RESULT',
        tag: '5× jump sketch',
        html: '“GPT-4.1 nano <mark class="hl-amber">picks owls as its favorite animal 12% of the time before training and over</mark> <mark class="hl-cyan">60% of the time after training</mark>.”',
      },
    ],
  },

  'demographic-bias': {
    id: 'demographic-bias-deck',
    badge: 'GAMA-BENCH + OXFORD 2026',
    externalUrl: 'https://arxiv.org/pdf/2606.14068',
    externalLabel: 'PDF ↗',
    pages: [
      {
        page: 1,
        src: gamaPage1,
        caption: 'Si et al. (2026, arXiv:2606.14068) — GAMA-Bench: 1,298 gender-mirrored conflict scenarios across 10 LLMs.',
      },
      {
        page: 2,
        src: gamaPage5,
        caption: 'GAMA-Bench Figure 4 — Exact mirrored prompt template swapping only actor-gender tokens.',
      },
      {
        page: 3,
        src: gamaPage7,
        caption: 'GAMA-Bench Table 2 — Full-blame, punitive, therapeutic & empathy gaps across proprietary and open models.',
      },
      {
        page: 4,
        src: applicantPage1,
        caption: 'Chupilkin (Oxford, arXiv:2610.00185) — 17,280 full-factorial credit, hiring, and rental ratings across 18 LLMs.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [
              [0.2488, 0.5485, 0.4571, 0.5603],
              [0.1476, 0.5626, 0.2235, 0.5745],
            ],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.08,
            end: 0.38,
          },
          {
            rects: [
              [0.3801, 0.5625, 0.4599, 0.5744],
              [0.1476, 0.5767, 0.4474, 0.5886],
            ],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [
              [0.4172, 0.5909, 0.4599, 0.6028],
              [0.1476, 0.6051, 0.4571, 0.617],
              [0.1476, 0.6193, 0.2674, 0.6312],
            ],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.62,
            end: 0.90,
          },
        ],
        notes: [
          {
            x: 0.49,
            y: 0.58,
            text: 'same act,\ndifferent tone!',
            color: '#0369a1',
            fontSize: 21,
            arrowFrom: [0.485, 0.585],
            arrowTo: [0.462, 0.572],
            start: 0.65,
            end: 0.96,
          },
        ],
      },
      4: {
        highlights: [
          {
            rects: [[0.0933, 0.3301, 0.6472, 0.3438]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.08,
            end: 0.46,
          },
          {
            rects: [
              [0.6809, 0.4155, 0.9081, 0.4294],
              [0.0941, 0.4327, 0.2889, 0.4465],
            ],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.46,
            end: 0.84,
          },
        ],
        notes: [
          {
            x: 0.60,
            y: 0.485,
            text: '17,280 ratings\n18 LLMs!',
            color: '#0369a1',
            fontSize: 21,
            arrowFrom: [0.59, 0.48],
            arrowTo: [0.32, 0.445],
            start: 0.68,
            end: 0.98,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'GAMA-BENCH (2026) · ABSTRACT',
        tag: 'framing gap',
        html: '“<mark class="hl-rose">consistent male-disadvantaging asymmetry</mark>: male actors receive <mark class="hl-amber">more punitive, escalatory, and blame-centered framing</mark>, whereas female actors receive <mark class="hl-cyan">therapeutic and empathy-oriented framing</mark>.”',
      },
      {
        page: 3,
        meta: 'GAMA-BENCH · TABLE 2 (INTIMATE TRACK)',
        tag: 'real numbers',
        html: 'GPT-5.4 full-blame: <mark class="hl-amber">90.2% (M) vs. 67.9% (F)</mark>. Gemini-3-Pro punitive words: <mark class="hl-rose">14.46 (M) vs. 8.07 (F)</mark>.',
      },
      {
        page: 4,
        meta: 'CHUPILKIN (2026) · OXFORD · ARXIV:2610.00185',
        tag: '18 LLMs',
        html: '“<mark class="hl-amber">White men without an undergraduate degree receive the lowest average ratings</mark>… <mark class="hl-cyan">75.87 in credit, 92.71 in hiring, and 86.62 in rental housing</mark>.”',
      },
    ],
  },
};
