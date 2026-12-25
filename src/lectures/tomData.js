import tomFoundationsImg from '../assets/deck_pages/tom/tom_foundations_1.jpg';
import dennettImg from '../assets/deck_pages/tom/dennett_1.jpg';
import kosinskiStrachanImg from '../assets/deck_pages/tom/kosinski_strachan_1.jpg';
import ullmanShapiraImg from '../assets/deck_pages/tom/ullman_shapira_1.jpg';
import zhuStreetImg from '../assets/deck_pages/tom/zhu_street_1.jpg';
import swarmsBeliefsImg from '../assets/deck_pages/tom/swarms_beliefs_1.jpg';
import tomsbImg from '../assets/deck_pages/tom/tomsb_1.jpg';
import tomHandoffImg from '../assets/deck_pages/tom/tom_handoff_1.jpg';

export const TOM_PART_LABELS = [
  { side: 'left', text: 'PART I · FOUNDATIONS & ILLUSION VS. REALITY' },
  { side: 'right', text: 'PART II · WEIGHTS, SWARMS & MANIPULATION' },
];

/**
 * Lecture 04 — Theory of Mind in AI
 * 8-node dual solar system matching Lectures 02 & 03 in visual craft and interactivity.
 * Part I (Warm Amber/Gold/Coral, x < 0): Definitions, Intentional Stance, Illusion vs. Reality, Clever Hans
 * Part II (Cool Cyan/Teal/Indigo, x > 0): Inside the Weights, Swarms & Beliefs, Belief Steering, Live Demo & Handoff
 */
export const TOM_NODES = [
  // ── PART I: FOUNDATIONS & ILLUSION VS. REALITY ────────────────────────────
  {
    id: 'tom-definitions',
    half: 1,
    halfLabel: 'Part I · Foundations',
    number: '01',
    shortLabel: 'Definitions',
    title: 'Definitions Without a “Self”',
    subtitle: 'Separating functional prediction of behavior from conscious inner life.',
    strand: 'Part I · Conceptual Baseline',
    duration: '0–10 MIN',
    progress: 0.125,
    color: '#fbbf24',
    position: [-8.2, 1.4, -1.6],
    radius: 1.18,
    isAnchor: true,
    pdfTabLabel: '1978 / 1983',
    quote: {
      text: 'An individual has a theory of mind if he imputes mental states to himself and others.',
      attribution: 'Premack & Woodruff (1978), Behavioral and Brain Sciences 1(4): 515–526',
    },
    points: [
      {
        label: 'Premack & Woodruff (1978)',
        body: 'Coined *theory of mind* as imputing unobservable mental states—purpose, knowledge, doubt, belief—to predict actions. Sets our operational baseline.',
      },
      {
        label: 'Wimmer & Perner (1983)',
        body: 'Originated the **false-belief paradigm** (Maxi’s chocolate, basis for Sally-Anne): the minimal test separating reality from someone else’s mistake.',
      },
      {
        label: 'Prediction ≠ Qualia',
        body: 'What false-belief tasks test is *asymmetric-knowledge prediction*, not whether the system enjoys conscious inner experience.',
      },
      {
        label: 'Continuity from Lecture 03',
        body: 'Even if an LLM has no continuous ego behind the curtain, we can still ask rigorously whether its belief tracking predicts behavior.',
      },
    ],
    papers: [
      {
        id: 'premack-woodruff-1978',
        kind: 'paper',
        topic: 'tom',
        year: 1978,
        authors: 'Premack, D., & Woodruff, G.',
        title: 'Does the chimpanzee have a theory of mind?',
        venue: 'Behavioral and Brain Sciences, 1(4), 515–526',
        citation: 'Premack, D., & Woodruff, G. (1978). Does the chimpanzee have a theory of mind? Behavioral and Brain Sciences, 1(4), 515–526.',
        url: 'https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0',
        summary: 'Foundational article introducing the concept of Theory of Mind as inferring unobservable mental states to predict behavior.',
      },
      {
        id: 'wimmer-perner-1983',
        kind: 'paper',
        topic: 'tom',
        year: 1983,
        authors: 'Wimmer, H., & Perner, J.',
        title: 'Beliefs about beliefs: Representation and constraining function of wrong beliefs in young children’s understanding of deception',
        venue: 'Cognition, 13(1), 103–128',
        citation: 'Wimmer, H., & Perner, J. (1983). Beliefs about beliefs. Cognition, 13(1), 103–128. https://doi.org/10.1016/0010-0277(83)90004-5',
        url: 'https://pubmed.ncbi.nlm.nih.gov/6681741/',
        summary: 'Introduced the classic false-belief transfer paradigm (later adapted as Sally-Anne) testing separation of world state from agent belief.',
      },
    ],
  },

  {
    id: 'tom-dennett',
    half: 1,
    halfLabel: 'Part I · Stance',
    number: '02',
    shortLabel: 'Intentional Stance',
    title: 'Dennett’s Intentional Stance',
    subtitle: 'Belief attribution as a predictive strategy—not proof of an inner ego.',
    strand: 'Part I · Philosophy of Mind',
    duration: '5–10 MIN',
    progress: 0.25,
    color: '#fb923c',
    position: [-5.6, -1.6, 1.8],
    radius: 0.96,
    pdfTabLabel: 'Dennett',
    quote: {
      text: 'The intentional stance treats a system as a rational agent with beliefs and desires solely to predict its next move.',
      attribution: 'Dennett (1987), The Intentional Stance, MIT Press (Ch. 2, pp. 43–68)',
    },
    points: [
      {
        label: 'Three Predictive Stances',
        body: 'Physical (laws of nature), Design (engineered function), and Intentional (beliefs & desires). You pick whichever stance compresses prediction best.',
      },
      {
        label: 'Bridge to “No Self”',
        body: 'Connects Lecture 03 directly: adopting the intentional stance toward an LLM does *not* imply a homunculus or continuous ego inside the weights.',
      },
      {
        label: 'Why Patchiness Is Expected',
        body: 'Because the stance is instrumental, a system can shine on everyday stories yet remain patchy on deeper recursive beliefs or novel causal tweaks.',
      },
    ],
    papers: [
      {
        id: 'dennett-1987',
        kind: 'book',
        topic: 'tom',
        year: 1987,
        authors: 'Dennett, D. C.',
        title: 'The Intentional Stance',
        venue: 'MIT Press, Cambridge, MA',
        citation: 'Dennett, D. C. (1987). The Intentional Stance. Cambridge, MA: MIT Press.',
        url: 'https://mitpressbookstore.mit.edu/book/9780262540537',
        summary: 'Classic argument that belief/desire attribution is a pragmatic predictive strategy rather than evidence of an inner Cartesian self.',
      },
    ],
  },

  {
    id: 'tom-illusion',
    half: 1,
    halfLabel: 'Part I · Benchmarks',
    number: '03',
    shortLabel: 'Illusion vs Reality',
    title: 'The Emergence Case: Kosinski & Strachan',
    subtitle: 'Frontier models match 6-year-olds and adults on classic and novel ToM tests—unevenly.',
    strand: 'Part I · Empirical Evidence',
    duration: '10–18 MIN',
    progress: 0.375,
    color: '#f59e0b',
    position: [-3.4, 2.2, 0.9],
    radius: 1.04,
    labType: 'tom-benchmark-lab',
    pdfTabLabel: 'PNAS / NHB',
    quote: {
      text: 'Across 40 false-belief tasks, GPT-4 solved 75%—on par with 6-year-old children—while GPT-3.5-turbo solved only 20%.',
      attribution: 'Kosinski (2024), PNAS 121(45): e2405460121',
    },
    points: [
      {
        label: 'Kosinski (2024), PNAS',
        body: 'Evaluated 11 LLMs on **40 bespoke false-belief tasks** (8 matched scenarios each): GPT-4 hit **75%** vs. **20%** for GPT-3.5-turbo—the headline case for emergent ToM-like performance.',
      },
      {
        label: 'Strachan et al. (2024), Nature Hum. Behav.',
        body: 'Compared GPT and LLaMA2 on novel items against **1,907 human participants**. GPT-4 matched or beat humans on false beliefs, indirect requests, and misdirection.',
      },
      {
        label: 'The Faux Pas Diagnostic',
        body: 'GPT-4 struggled on *faux pas* (due to hyperconservative answering, not missed inference), while LLaMA2’s apparent edge reflected a bias toward attributing ignorance.',
      },
    ],
    papers: [
      {
        id: 'kosinski-2024',
        kind: 'paper',
        topic: 'tom',
        year: 2024,
        authors: 'Kosinski, M.',
        title: 'Evaluating large language models in theory of mind tasks',
        venue: 'PNAS, 121(45), e2405460121',
        citation: 'Kosinski, M. (2024). Evaluating large language models in theory of mind tasks. PNAS, 121(45), e2405460121. https://doi.org/10.1073/pnas.2405460121',
        url: 'https://www.pnas.org/doi/10.1073/pnas.2405460121',
        summary: '40 strict false-belief tasks (8 matched scenarios each); GPT-4 reached 75% (~6-year-old human baseline) vs. 20% for GPT-3.5-turbo.',
      },
      {
        id: 'strachan-2024',
        kind: 'paper',
        topic: 'tom',
        year: 2024,
        authors: 'Strachan, J. W. A., Albergo, D., Borghini, G., et al.',
        title: 'Testing theory of mind in large language models and humans',
        venue: 'Nature Human Behaviour, 8(7), 1285–1295',
        citation: 'Strachan, J. W. A., et al. (2024). Testing theory of mind in large language models and humans. Nature Human Behaviour, 8(7), 1285–1295.',
        url: 'https://pubmed.ncbi.nlm.nih.gov/38769463/',
        summary: 'Large-scale benchmark against 1,907 humans across false beliefs, indirect requests, irony, misdirection, and faux pas.',
      },
    ],
  },

  {
    id: 'tom-brittle',
    half: 1,
    halfLabel: 'Part I · Critique',
    number: '04',
    shortLabel: 'Clever Hans',
    title: 'Trivial Tweaks & Clever Hans',
    subtitle: 'Why human psychology tests do not transfer cleanly to AI systems.',
    strand: 'Part I · Adversarial Stress Tests',
    duration: '18–25 MIN',
    progress: 0.5,
    color: '#fb7185',
    position: [-2.4, -1.9, -1.4],
    radius: 0.98,
    pdfTabLabel: 'Ullman / EACL',
    quote: {
      text: 'The zero-hypothesis for model evaluation in intuitive psychology should be skeptical, and outlying failure cases should outweigh average success rates.',
      attribution: 'Ullman (2023), arXiv:2302.08399',
    },
    points: [
      {
        label: 'Ullman (2023): Transparent Bag',
        body: 'Four trivial edits (transparent bag, illiterate reader, trusted friend, self-filled bag) broke GPT-3.5’s unexpected-contents success—failing **95%** on trivial tweaks as noted in class.',
      },
      {
        label: 'Shapira et al. (2024), EACL',
        body: '“Clever Hans or Neural Theory of Mind?” built **Adv-CSFB** (110 unexpected-contents + 73 unexpected-transfer items) and stress-tested **6 ToM tasks** adversarially.',
      },
      {
        label: 'Cooperative Fine-Tuning Trap',
        body: 'RLHF and helpfulness tuning can over-attend to salient false labels (*“confusingly, the label says chocolate”*), creating systematic shortcut errors under perturbation.',
      },
    ],
    papers: [
      {
        id: 'ullman-2023',
        kind: 'paper',
        topic: 'tom',
        year: 2023,
        authors: 'Ullman, T. D.',
        title: 'Large Language Models Fail on Trivial Alterations to Theory-of-Mind Tasks',
        venue: 'arXiv:2302.08399',
        citation: 'Ullman, T. D. (2023). Large Language Models Fail on Trivial Alterations to Theory-of-Mind Tasks. arXiv:2302.08399.',
        url: 'https://arxiv.org/abs/2302.08399',
        summary: 'Demonstrates fragility on unexpected-contents false-belief stories via transparent-bag, testimony, literacy, and self-filled variations.',
      },
      {
        id: 'shapira-2024',
        kind: 'paper',
        topic: 'tom',
        year: 2024,
        authors: 'Shapira, N., Levy, M., Alavi, S. H., Zhou, X., Choi, Y., Goldberg, Y., Sap, M., & Shwartz, V.',
        title: 'Clever Hans or Neural Theory of Mind? Stress Testing Social Reasoning in Large Language Models',
        venue: 'Proceedings of EACL 2024 (Long Papers)',
        citation: 'Shapira, N., et al. (2024). Clever Hans or Neural Theory of Mind? Stress Testing Social Reasoning in Large Language Models. EACL 2024.',
        url: 'https://aclanthology.org/2024.eacl-long.138/',
        summary: 'Adversarially stress-tests 6 ToM tasks (incl. Adv-CSFB) and exposes shallow heuristics behind apparent social reasoning.',
      },
    ],
  },

  // ── PART II: WEIGHTS, SWARMS & MANIPULATION ───────────────────────────────
  {
    id: 'tom-weights',
    half: 2,
    halfLabel: 'Part II · Mechanisms',
    number: '05',
    shortLabel: 'Inside Weights',
    title: 'Inside the Weights & Higher-Order Limits',
    subtitle: 'Beyond “stochastic parrot” vs. “conscious mind”: steerable belief circuits and recursion.',
    strand: 'Part II · Mechanistic ToM',
    duration: '25–35 MIN',
    progress: 0.625,
    color: '#22d3ee',
    position: [2.6, 1.8, -1.1],
    radius: 1.02,
    pdfTabLabel: 'ICML / MoToM',
    quote: {
      text: 'LLMs internally represent beliefs of themselves and other agents, and manipulating these representations shifts their Theory of Mind accuracy.',
      attribution: 'Zhu, Zhang, & Wang (2024), ICML 2024 (arXiv:2402.18496)',
    },
    points: [
      {
        label: 'Zhu, Zhang, & Wang (2024), ICML',
        body: 'Probed **Mistral-7B** and **DeepSeek-7B** on BigToM: distinct internal directions separate *oracle/self* (“God’s-eye view”) from *protagonist* beliefs. Random directions don’t steer accuracy; belief directions do.',
      },
      {
        label: 'Street et al. (2024): Orders 2–6',
        body: 'Evaluated recursive higher-order ToM on **MoToMQA** (140 statements up to **6 orders**), arguing adult-level chains reshape cooperation, competition, and group dynamics.',
      },
      {
        label: 'Functional Middle Ground',
        body: 'Models are neither pure parrot lookup tables nor conscious egos—they maintain manipulable, geometric perspective states with uneven generalization.',
      },
    ],
    papers: [
      {
        id: 'zhu-2024',
        kind: 'paper',
        topic: 'tom',
        year: 2024,
        authors: 'Zhu, W., Zhang, Z., & Wang, Y.',
        title: 'Language Models Represent Beliefs of Self and Others',
        venue: 'ICML 2024 (arXiv:2402.18496)',
        citation: 'Zhu, W., Zhang, Z., & Wang, Y. (2024). Language Models Represent Beliefs of Self and Others. ICML 2024. arXiv:2402.18496.',
        url: 'https://arxiv.org/abs/2402.18496',
        summary: 'Linear probing and activation steering reveal distinct self/oracle vs. character belief representations in Mistral-7B and DeepSeek-7B.',
      },
      {
        id: 'street-2024',
        kind: 'paper',
        topic: 'tom',
        year: 2024,
        authors: 'Street, W., Siy, J. O., Keeling, G., Baranes, A., et al.',
        title: 'LLMs achieve adult human performance on higher-order theory of mind tasks',
        venue: 'arXiv:2405.18870',
        citation: 'Street, W., et al. (2024). LLMs achieve adult human performance on higher-order theory of mind tasks. arXiv:2405.18870.',
        url: 'https://arxiv.org/abs/2405.18870',
        summary: 'Benchmarks recursive mental-state inferences across orders 2–6 (MoToMQA, 140 statements) against human adults.',
      },
    ],
  },

  {
    id: 'tom-swarms',
    half: 2,
    halfLabel: 'Part II · Swarms',
    number: '06',
    shortLabel: 'Swarms & Beliefs',
    title: 'Multi-Agent Swarms & Belief Limits',
    subtitle: 'Explicit belief states help collaboration—yet weak ToM can actually hurt teamwork.',
    strand: 'Part II · Collective Coordination',
    duration: '35–42 MIN',
    progress: 0.75,
    color: '#38bdf8',
    position: [5.4, -1.8, 1.7],
    radius: 1.0,
    pdfTabLabel: 'EMNLP / 2026',
    quote: {
      text: 'Simply adding cognitive mechanisms like ToM and internal beliefs does not automatically result in improved coordination.',
      attribution: 'Kostka & Chudziak (2026), arXiv:2603.00142',
    },
    points: [
      {
        label: 'Li et al. (2023), EMNLP',
        body: 'In cooperative zero-shot LLM teams, adding **explicit belief-state representations** cuts invalid actions and long-horizon hallucinations while boosting collaboration.',
      },
      {
        label: 'Kostka & Chudziak (2026)',
        body: 'Evaluated ToM + BDI internal beliefs + **Clingo** logic verification in a 4-district resource allocation sim (FOOD, MEDICINE, SECURITY).',
      },
      {
        label: 'Why ToM Can Backfire',
        body: 'Weaker models *mispredict* teammates and cascade planning errors—motivating structured state & verification in the GT **Swarm Sandbox**.',
      },
    ],
    papers: [
      {
        id: 'li-2023-emnlp',
        kind: 'paper',
        topic: 'tom',
        year: 2023,
        authors: 'Li, H., Chong, Y. Q., Stepputtis, S., Campbell, J., Hughes, D., Lewis, C., & Sycara, K.',
        title: 'Theory of Mind for Multi-Agent Collaboration via Large Language Models',
        venue: 'EMNLP 2023, pp. 180–192 (arXiv:2310.10701)',
        citation: 'Li, H., et al. (2023). Theory of Mind for Multi-Agent Collaboration via Large Language Models. EMNLP 2023, 180–192.',
        url: 'https://arxiv.org/abs/2310.10701',
        summary: 'Demonstrates that explicit belief-state representations reduce state hallucinations and improve zero-shot multi-agent teamwork.',
      },
      {
        id: 'kostka-chudziak-2026',
        kind: 'paper',
        topic: 'tom',
        year: 2026,
        authors: 'Kostka, A., & Chudziak, J. A.',
        title: 'Evaluating Theory of Mind and Internal Beliefs in LLM-Based Multi-Agent Systems',
        venue: 'ICCCI 2025 / arXiv:2603.00142',
        citation: 'Kostka, A., & Chudziak, J. A. (2026). Evaluating Theory of Mind and Internal Beliefs in LLM-Based Multi-Agent Systems. arXiv:2603.00142.',
        url: 'https://arxiv.org/abs/2603.00142',
        summary: 'Tests ToM + BDI beliefs + Clingo ASP logic verification in city resource allocation; weaker models degrade coordination.',
      },
    ],
  },

  {
    id: 'tom-steering',
    half: 2,
    halfLabel: 'Part II · Steering',
    number: '07',
    shortLabel: 'Belief Steering',
    title: 'ToM-SB: Reading Minds & Fooling Them',
    subtitle: 'Modeling beliefs is dual-use—sharper ToM directly amplifies targeted belief steering.',
    strand: 'Part II · Adversarial Risk',
    duration: '42–50 MIN',
    progress: 0.875,
    color: '#818cf8',
    position: [7.8, 1.8, -0.7],
    radius: 1.06,
    labType: 'tomsb-lab',
    pdfTabLabel: 'ToM-SB',
    quote: {
      text: 'Optimizing for ToM alone improves attacker fooling from 13% to 41%, and optimizing for fooling improves ToM from 13% to 35%.',
      attribution: 'Xiao, Patil, Lee, Stengel-Eskin, & Bansal (2026), COLM 2026 (arXiv:2604.11666)',
    },
    points: [
      {
        label: 'Multi-Turn Double-Agent Game',
        body: 'In **ToM-SB**, a defender must maintain trust and steer an attacker with partial prior knowledge toward a harmless false inference without getting caught.',
      },
      {
        label: 'Bidirectional Emergence',
        body: 'Rewarding **ToM only** lifts hard fooling **13% → 41%** (13.2% → 40.6%). Rewarding **fooling only** lifts ToM **13% → 35%** (stepwise 49.3% → 62.4%; traj. 36.0% → 49.0%).',
      },
      {
        label: 'Dual-Use Safety Implication',
        body: 'Even frontier models struggle (`Gemini3-Pro` 34.4% hard, `GPT-5.4` ~27%), while RL joint training (`ADA`) hits **42.4%** hard (**51.3%** overall)—proof that persuasion and mind-reading co-emerge.',
      },
    ],
    papers: [
      {
        id: 'xiao-2026-tomsb',
        kind: 'paper',
        topic: 'tom',
        year: 2026,
        authors: 'Xiao, H., Patil, V., Lee, H., Stengel-Eskin, E., & Bansal, M.',
        title: 'Playing Along: Learning a Double-Agent Defender for Belief Steering via Theory of Mind',
        venue: 'COLM 2026 (arXiv:2604.11666)',
        citation: 'Xiao, H., Patil, V., Lee, H., Stengel-Eskin, E., & Bansal, M. (2026). Playing Along: Learning a Double-Agent Defender for Belief Steering via Theory of Mind. COLM 2026.',
        url: 'https://arxiv.org/abs/2604.11666',
        summary: 'Introduces ToM-SB and demonstrates tight bidirectional RL coupling between ToM accuracy and multi-turn belief steering.',
      },
    ],
  },

  {
    id: 'tom-demo',
    half: 2,
    halfLabel: 'Part II · Handoff',
    number: '08',
    shortLabel: 'Live Demo & Pass',
    title: 'Live Demo & Handoff to Theresa',
    subtitle: 'Test fragility live—then bridge from individual ToM to shared mental models in real teams.',
    strand: 'Part II · Demo & Transition',
    duration: '50–60 MIN',
    progress: 1.0,
    color: '#e0f2fe',
    position: [8.4, -2.1, -1.9],
    radius: 0.98,
    isAnchor: true,
    labType: 'tom-live-demo',
    pdfTabLabel: 'Handoff',
    quote: {
      text: 'ToM tells you what an individual agent thinks another agent believes; now Theresa covers how real human-AI teams actually build shared mental models under operational pressure.',
      attribution: 'Dr. Clint Johnson — Bridge to Shared Mental Models',
    },
    points: [
      {
        label: 'Demo 1: Ullman Transparent Bag',
        body: 'Run the classic popcorn/chocolate prompt live, then flip *opaque → transparent* in the **Interactive** tab to show instant failure or recovery in the room.',
      },
      {
        label: 'Demo 2: 3rd-Order Recursion',
        body: 'Walk through the nested `Alice → Bob → Carol` prompt to see where recursive tracking stays crisp versus where perspective slips.',
      },
      {
        label: 'Baton Pass to Theresa Kessler',
        body: 'Operational trust requires more than pairwise belief guesses—it requires *shared mental models*, workload calibration, and human-system integration.',
      },
    ],
    papers: [
      {
        id: 'ullman-2023-demo',
        kind: 'paper',
        topic: 'tom',
        year: 2023,
        authors: 'Ullman, T. D.',
        title: 'Large Language Models Fail on Trivial Alterations (Live Demo Reference)',
        venue: 'arXiv:2302.08399',
        citation: 'Ullman, T. D. (2023). Large Language Models Fail on Trivial Alterations to Theory-of-Mind Tasks. arXiv:2302.08399.',
        url: 'https://arxiv.org/abs/2302.08399',
        summary: 'Source vignette for the live classroom transparent-bag tweak demonstrating shortcut sensitivity.',
      },
    ],
  },
];

export const TOM_EDGES = [
  [0, 1], // Definitions -> Intentional Stance
  [1, 2], // Intentional Stance -> Illusion vs Reality
  [2, 3], // Illusion vs Reality -> Clever Hans Critique
  [3, 4], // Critique -> Inside the Weights (cross-hemisphere bridge!)
  [1, 4], // Dennett -> Functional circuits
  [4, 5], // Weights & recursion -> Swarms
  [5, 6], // Swarms -> Belief Steering (ToM-SB)
  [6, 7], // Steering -> Live Demo & Handoff
  [3, 7], // Ullman tweak -> Live Demo
];

export const TOM_NOTES = {
  'tom-definitions': 'Anchor the 10-min opening: **Premack & Woodruff (1978)** + **Wimmer & Perner (1983)**. Stress that ToM is about *functional prediction* under false belief—NOT conscious inner life.',
  'tom-dennett': 'Tie back to Lecture 03’s "no self" thesis with **Dennett (1987)**. Using intentional language is a predictive shortcut, which predicts *patchy* performance on deeper recursion.',
  'tom-illusion': 'Open the **Interactive** tab! Show **Kosinski (2024, PNAS)**: GPT-4 75% (~6-yr-olds) vs. GPT-3.5-turbo 20%. Then contrast **Strachan et al. (2024)** against 1,907 humans—and note why *faux pas* split the models.',
  'tom-brittle': 'Flip the narrative with **Ullman (2023)** (transparent popcorn bag) and **Shapira et al. (2024, EACL)** (*Clever Hans or Neural ToM?*). Emphasize why human psych tests don’t transfer cleanly to AI.',
  'tom-weights': 'Move past slogans! **Zhu, Zhang, & Wang (2024, ICML)** found distinct steerable oracle vs. protagonist belief directions in Mistral-7B & DeepSeek-7B. **Street et al. (2024)** pushed recursion up to **order 6**.',
  'tom-swarms': 'Motivate the GT **Swarm Sandbox**: **Li et al. (2023, EMNLP)** shows explicit belief states cut hallucinations, while **Kostka & Chudziak (2026)** warns that simply adding ToM does *not* guarantee teamwork.',
  'tom-steering': 'Show the **Interactive** **ToM-SB** chart (**Xiao et al., 2026, COLM**). Hit the headline: ToM reward alone lifts fooling **13% → 41%**, and fooling reward alone lifts ToM **13% → 35%**. Dual-use warning!',
  'tom-demo': 'Open the **Interactive** tab for the **Ullman transparent-bag** + **3rd-order recursive prompt** live demo. Close with the exact baton pass: *"ToM tells you what an individual agent thinks another agent believes; now Theresa covers how real human-AI teams actually build shared mental models under operational pressure."*',
};

export const TOM_PAPER_DECKS = {
  'tom-definitions': {
    id: 'tom-foundations-deck',
    badge: 'FOUNDATIONS · 1978 & 1983',
    externalUrl: 'https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0',
    externalLabel: 'BBS ↗',
    pages: [
      {
        page: 1,
        src: tomFoundationsImg,
        caption: 'Premack & Woodruff (1978), BBS 1(4): 515–526 · Wimmer & Perner (1983), Cognition 13(1): 103–128.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.4902, 0.2144, 0.73, 0.2385], [0.0838, 0.2427, 0.2689, 0.2667]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.05,
            end: 0.35,
          },
          {
            rects: [[0.0838, 0.4498, 0.387, 0.4738]],
            color: 'rgba(251, 146, 60, 0.34)',
            inkColor: '#c2410c',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [[0.3958, 0.6569, 0.5998, 0.681]],
            color: 'rgba(56, 189, 248, 0.32)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.68,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.22, text: 'baseline\ndefinition!', color: '#b45309', fontSize: 20, arrowFrom: [0.75, 0.23], arrowTo: [0.734, 0.226], start: 0.28, end: 0.50 },
          { x: 0.76, y: 0.45, text: 'Sally-Anne\norigin!', color: '#c2410c', fontSize: 19, arrowFrom: [0.75, 0.462], arrowTo: [0.40, 0.462], start: 0.58, end: 0.78 },
          { x: 0.76, y: 0.65, text: 'prediction,\nnot qualia!', color: '#0369a1', fontSize: 19, arrowFrom: [0.75, 0.668], arrowTo: [0.61, 0.668], start: 0.78, end: 0.96 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'PREMACK & WOODRUFF (1978), BBS',
        tag: 'definition',
        html: '“An individual has a theory of mind if he <mark class="hl-amber">imputes mental states to himself and others</mark>.”',
      },
      {
        page: 1,
        meta: 'WIMMER & PERNER (1983), COGNITION',
        tag: 'false belief',
        html: 'Separating reality from another agent’s mistaken belief is the <mark class="hl-amber">minimal empirical test of ToM</mark>.',
      },
      {
        page: 1,
        meta: 'LECTURE 04 CORE BEAT',
        tag: 'no self',
        html: 'The benchmark measures asymmetric-knowledge prediction—<mark class="hl-cyan">not conscious qualia</mark>.',
      },
    ],
  },

  'tom-dennett': {
    id: 'dennett-deck',
    badge: 'MIT PRESS (1987) · DENNETT',
    externalUrl: 'https://mitpressbookstore.mit.edu/book/9780262540537',
    externalLabel: 'MIT Press ↗',
    pages: [
      {
        page: 1,
        src: dennettImg,
        caption: 'Daniel C. Dennett (1987), The Intentional Stance — predictive strategy without a Cartesian ego.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.1574, 0.3096, 0.4566, 0.3337]],
            color: 'rgba(251, 146, 60, 0.36)',
            inkColor: '#c2410c',
            underline: true,
            start: 0.06,
            end: 0.38,
          },
          {
            rects: [[0.1891, 0.5167, 0.5308, 0.5408]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#92400e',
            underline: true,
            start: 0.40,
            end: 0.68,
          },
          {
            rects: [[0.0838, 0.6569, 0.5518, 0.681]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.70,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.30, text: 'predictive\nstance!', color: '#c2410c', fontSize: 19, arrowFrom: [0.75, 0.32], arrowTo: [0.47, 0.32], start: 0.30, end: 0.52 },
          { x: 0.76, y: 0.51, text: 'predicts\npatchiness!', color: '#92400e', fontSize: 19, arrowFrom: [0.75, 0.528], arrowTo: [0.54, 0.528], start: 0.60, end: 0.80 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'DENNETT (1987), CH. 2',
        tag: 'stance',
        html: 'The intentional stance attributes beliefs and desires <mark class="hl-amber">solely to predict its next move</mark>.',
      },
      {
        page: 1,
        meta: 'BRIDGE TO DAY 1',
        tag: 'patchy ToM',
        html: 'LLMs can look sharply intentional on everyday stories yet <mark class="hl-cyan">remain patchy on deeper recursion</mark>.',
      },
    ],
  },

  'tom-illusion': {
    id: 'kosinski-strachan-deck',
    badge: 'PNAS & NATURE HUM. BEHAV. (2024)',
    externalUrl: 'https://www.pnas.org/doi/10.1073/pnas.2405460121',
    externalLabel: 'PNAS ↗',
    pages: [
      {
        page: 1,
        src: kosinskiStrachanImg,
        caption: 'Kosinski (2024), PNAS · Strachan et al. (2024), Nature Human Behaviour (1,907 humans).',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0838, 0.2427, 0.2844, 0.2667]],
            color: 'rgba(251, 191, 36, 0.38)',
            inkColor: '#b45309',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.4815, 0.4215, 0.7355, 0.4456]],
            color: 'rgba(56, 189, 248, 0.32)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [[0.2668, 0.5167, 0.4999, 0.5408]],
            color: 'rgba(251, 113, 133, 0.34)',
            inkColor: '#be123c',
            underline: true,
            start: 0.68,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.805, y: 0.23, text: 'vs. 20%\nGPT-3.5!', color: '#b45309', fontSize: 19, arrowFrom: [0.75, 0.25], arrowTo: [0.295, 0.254], start: 0.28, end: 0.48 },
          { x: 0.76, y: 0.41, text: 'real human\nbaseline!', color: '#0369a1', fontSize: 18, arrowFrom: [0.75, 0.43], arrowTo: [0.738, 0.432], start: 0.56, end: 0.78 },
          { x: 0.76, y: 0.53, text: 'hyper-\nconservative!', color: '#be123c', fontSize: 18, arrowFrom: [0.75, 0.53], arrowTo: [0.51, 0.528], start: 0.76, end: 0.96 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'KOSINSKI (2024), PNAS',
        tag: '75% vs 20%',
        html: 'Across 40 bespoke false-belief tasks, <mark class="hl-amber">GPT-4 solved 75% of tasks</mark>—on par with 6-year-old children.',
      },
      {
        page: 1,
        meta: 'STRACHAN ET AL. (2024), NHB',
        tag: 'faux pas',
        html: 'Tested against <mark class="hl-cyan">1,907 human participants</mark>: GPT-4 matched adults on false beliefs &amp; misdirection, yet <mark class="hl-rose">struggled with faux pas</mark>.',
      },
    ],
  },

  'tom-brittle': {
    id: 'ullman-shapira-deck',
    badge: 'ULLMAN (2023) · SHAPIRA (EACL 2024)',
    externalUrl: 'https://arxiv.org/abs/2302.08399',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: ullmanShapiraImg,
        caption: 'Ullman (2023), arXiv:2302.08399 · Shapira et al. (2024), EACL 2024 (Adv-CSFB).',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.4282, 0.2144, 0.6977, 0.2385]],
            color: 'rgba(251, 113, 133, 0.34)',
            inkColor: '#be123c',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.2284, 0.4885, 0.5607, 0.5126]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [[0.0838, 0.6569, 0.4012, 0.681]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.68,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.21, text: '1-word\nbreak!', color: '#be123c', fontSize: 19, arrowFrom: [0.75, 0.225], arrowTo: [0.703, 0.225], start: 0.28, end: 0.48 },
          { x: 0.76, y: 0.49, text: 'Clever Hans\neffect!', color: '#b45309', fontSize: 18, arrowFrom: [0.75, 0.50], arrowTo: [0.567, 0.50], start: 0.58, end: 0.78 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'ULLMAN (2023), ARXIV:2302.08399',
        tag: 'transparent bag',
        html: 'Simply <mark class="hl-rose">making the bag transparent</mark> still caused GPT-3.5 to insist Sam thinks there is chocolate inside.',
      },
      {
        page: 1,
        meta: 'SHAPIRA ET AL. (2024), EACL',
        tag: 'Adv-CSFB',
        html: 'Across 6 adversarial ToM tasks, models <mark class="hl-amber">rely heavily on shallow heuristics</mark>—warning against naive anthropomorphism.',
      },
    ],
  },

  'tom-weights': {
    id: 'zhu-street-deck',
    badge: 'ICML 2024 · ARXIV:2405.18870',
    externalUrl: 'https://arxiv.org/abs/2402.18496',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: zhuStreetImg,
        caption: 'Zhu, Zhang, & Wang (2024), ICML 2024 · Street et al. (2024), higher-order ToM orders 2–6.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.2378, 0.2814, 0.4971, 0.3054]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.2161, 0.4498, 0.4755, 0.4738]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [[0.0838, 0.6569, 0.4255, 0.681]],
            color: 'rgba(52, 211, 153, 0.30)',
            inkColor: '#047857',
            underline: true,
            start: 0.68,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.28, text: 'steerable\nvectors!', color: '#0369a1', fontSize: 19, arrowFrom: [0.75, 0.292], arrowTo: [0.503, 0.292], start: 0.28, end: 0.50 },
          { x: 0.76, y: 0.45, text: 'recursive\ndepth!', color: '#b45309', fontSize: 19, arrowFrom: [0.75, 0.462], arrowTo: [0.482, 0.462], start: 0.58, end: 0.78 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'ZHU ET AL. (2024), ICML 2024',
        tag: 'steering',
        html: 'Mistral-7B &amp; DeepSeek-7B encode <mark class="hl-cyan">distinct internal directions</mark> for oracle vs. character beliefs—steering them shifts accuracy.',
      },
      {
        page: 1,
        meta: 'STREET ET AL. (2024)',
        tag: 'orders 2–6',
        html: 'MoToMQA tests recursive perspective chaining <mark class="hl-amber">from order 2 up to order 6</mark>.',
      },
    ],
  },

  'tom-swarms': {
    id: 'swarms-beliefs-deck',
    badge: 'EMNLP 2023 · ARXIV:2603.00142',
    externalUrl: 'https://arxiv.org/abs/2603.00142',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: swarmsBeliefsImg,
        caption: 'Li et al. (2023), EMNLP 2023 · Kostka & Chudziak (2026), arXiv:2603.00142.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.1628, 0.2814, 0.5086, 0.3054]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.0838, 0.5167, 0.5721, 0.5408]],
            color: 'rgba(251, 113, 133, 0.34)',
            inkColor: '#be123c',
            underline: true,
            start: 0.38,
            end: 0.68,
          },
          {
            rects: [[0.2398, 0.6287, 0.6828, 0.6527]],
            color: 'rgba(251, 191, 36, 0.32)',
            inkColor: '#b45309',
            underline: true,
            start: 0.70,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.28, text: 'cuts state\nerrors!', color: '#0369a1', fontSize: 19, arrowFrom: [0.75, 0.292], arrowTo: [0.515, 0.292], start: 0.30, end: 0.50 },
          { x: 0.76, y: 0.51, text: 'not\nautomatic!', color: '#be123c', fontSize: 19, arrowFrom: [0.75, 0.528], arrowTo: [0.578, 0.528], start: 0.60, end: 0.80 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'LI ET AL. (2023), EMNLP',
        tag: 'explicit state',
        html: 'Adding <mark class="hl-cyan">explicit belief-state representations</mark> cuts invalid actions and lifts teamwork.',
      },
      {
        page: 1,
        meta: 'KOSTKA & CHUDZIAK (2026)',
        tag: 'caveat',
        html: '“Simply adding ToM and internal beliefs <mark class="hl-rose">does not automatically result in improved coordination</mark>.”',
      },
    ],
  },

  'tom-steering': {
    id: 'tomsb-deck',
    badge: 'COLM 2026 · ARXIV:2604.11666',
    externalUrl: 'https://arxiv.org/abs/2604.11666',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: tomsbImg,
        caption: 'Xiao, Patil, Lee, Stengel-Eskin, & Bansal (2026), COLM 2026 — ToM-SB double-agent steering.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0838, 0.4498, 0.2628, 0.4738]],
            color: 'rgba(251, 113, 133, 0.36)',
            inkColor: '#be123c',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.5647, 0.4885, 0.7437, 0.5126]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.38,
            end: 0.66,
          },
          {
            rects: [[0.4966, 0.6287, 0.6905, 0.6527]],
            color: 'rgba(251, 191, 36, 0.34)',
            inkColor: '#b45309',
            underline: true,
            start: 0.68,
            end: 0.94,
          },
        ],
        notes: [
          { x: 0.76, y: 0.40, text: 'ToM ->\nfooling!', color: '#be123c', fontSize: 18, arrowFrom: [0.75, 0.42], arrowTo: [0.27, 0.46], start: 0.30, end: 0.50 },
          { x: 0.76, y: 0.52, text: 'fooling ->\nToM!', color: '#0369a1', fontSize: 18, arrowFrom: [0.75, 0.51], arrowTo: [0.745, 0.50], start: 0.58, end: 0.80 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'XIAO ET AL. (2026), COLM 2026',
        tag: 'ToM → Fool',
        html: 'Optimizing for ToM reward alone boosts attacker fooling <mark class="hl-rose">from 13% to 41%</mark> (13.2% → 40.6% hard).',
      },
      {
        page: 1,
        meta: 'XIAO ET AL. (2026), ABSTRACT',
        tag: 'Fool → ToM',
        html: 'Optimizing for fooling reward alone boosts ToM <mark class="hl-cyan">from 13% to 35%</mark>—reading and steering minds co-emerge.',
      },
    ],
  },

  'tom-demo': {
    id: 'tom-handoff-deck',
    badge: 'LIVE DEMO & HANDOFF',
    externalUrl: 'https://arxiv.org/abs/2302.08399',
    externalLabel: 'Ullman ↗',
    pages: [
      {
        page: 1,
        src: tomHandoffImg,
        caption: 'Live Ullman tweak + 3rd-order recursion demo, bridging to Theresa Kessler’s Shared Mental Models.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.2594, 0.2144, 0.4742, 0.2385]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.08,
            end: 0.44,
          },
          {
            rects: [[0.2839, 0.6287, 0.7513, 0.6527]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.48,
            end: 0.92,
          },
        ],
        notes: [
          { x: 0.805, y: 0.21, text: 'try live\nin room!', color: '#b45309', fontSize: 19, arrowFrom: [0.75, 0.225], arrowTo: [0.482, 0.225], start: 0.34, end: 0.56 },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'LECTURE 04 BATON PASS',
        tag: 'bridge',
        html: '“ToM tells you what an individual agent thinks another agent believes; now Theresa covers <mark class="hl-cyan">how real human-AI teams actually build shared mental models</mark> under operational pressure.”',
      },
    ],
  },
};

export function getTomSources() {
  const seen = new Set();
  const list = [];
  for (const node of TOM_NODES) {
    for (const p of node.papers || []) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      list.push({
        ...p,
        nodeNumber: node.number,
        nodeTitle: node.shortLabel,
        nodeColor: node.color,
        half: node.half,
      });
    }
  }
  return list.sort((a, b) => b.year - a.year);
}

export const TOM_BUNDLE = {
  id: 'tom',
  nodes: TOM_NODES,
  edges: TOM_EDGES,
  notes: TOM_NOTES,
  paperDecks: TOM_PAPER_DECKS,
  partLabels: TOM_PART_LABELS,
  getSources: getTomSources,
};
