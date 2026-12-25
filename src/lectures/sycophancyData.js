// ── Archival Excerpt Plates for Lecture 03: Sycophancy & Induced Identity ───
import assistantAxisImg from '../assets/deck_pages/sycophancy/assistant_axis_1.jpg';
import shanahanImg from '../assets/deck_pages/sycophancy/shanahan_1.jpg';
import goffmanImg from '../assets/deck_pages/sycophancy/goffman_1.jpg';
import lucasImg from '../assets/deck_pages/sycophancy/lucas_1.jpg';
import empathyImg from '../assets/deck_pages/sycophancy/empathy_1.jpg';
import sycobenchImg from '../assets/deck_pages/sycophancy/sycobench_1.jpg';
import privacyImg from '../assets/deck_pages/sycophancy/privacy_segue_1.jpg';

export const SYCOPHANCY_PART_LABELS = [
  { side: 'left', text: 'PART I · PERSONALITY MATRIX & NO SELF' },
  { side: 'right', text: 'PART II · EMPATHY, SYCOPHANCY & PRIVACY' },
];

/**
 * 8-node dual solar system matching the visual craft and interactivity of Lecture 02.
 * Part I (Warm Rose/Gold/Coral, x < 0): Assistant Axis, No Self, Goffman, Safe Disclosure
 * Part II (Cool Cyan/Teal/Indigo, x > 0): Perceived Empathy, Ego-Free Drift, Big-Big-SycoBench, Privacy Segue
 */
export const SYCOPHANCY_NODES = [
  // ── PART I: PERSONALITY MATRIX & NO SELF ──────────────────────────────────
  {
    id: 'syc-assistant-axis',
    half: 1,
    halfLabel: 'Part I · Matrix',
    number: '01',
    shortLabel: 'Assistant Axis',
    title: 'The Personality Matrix & Assistant Axis',
    subtitle: 'Mapping the latent space of AI personas—and why the default “Assistant” is only loosely tethered.',
    strand: 'Part I · Persona Geometry',
    duration: '0–10 MIN',
    progress: 0.125,
    color: '#fbbf24',
    position: [-8.2, 1.4, -1.6],
    radius: 1.18,
    isAnchor: true,
    labType: 'assistant-axis-lab',
    pdfTabLabel: 'Lu et al.',
    quote: {
      text: 'Post-training steers models toward a particular region of persona space but only loosely tethers them to it.',
      attribution: 'Lu, Gallagher, Michala, Fish, & Lindsey (2026), arXiv:2601.10387',
    },
    points: [
      {
        label: '275 Roles, One Primary Axis',
        body: 'Anthropic, MATS & Oxford researchers mapped 275 roles and 240 traits in activation space—finding the dominant direction separates the default “Assistant” from theatrical, mystical, or ungrounded personas.',
      },
      {
        label: 'Pre-Existing in Base Models',
        body: 'The Assistant Axis is *not* invented by RLHF. The same direction exists in pre-trained models, clustering around helpful human archetypes like consultants and coaches.',
      },
      {
        label: 'Drift Without Attacks',
        body: 'Coding and editing keep models anchored. Emotional vulnerability and meta-reflection about AI consciousness gradually pull activations *away* from the Assistant region.',
      },
      {
        label: 'Activation Capping',
        body: 'Clamping activations within a safe interval along the axis roughly halves persona-based jailbreak success with minimal capability loss—confirming the tether is geometric, not intentional.',
      },
    ],
    papers: [
      {
        id: 'lu-2026-assistant-axis',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2026,
        title: 'The Assistant Axis: Situating and Stabilizing the Default Persona of Language Models',
        authors: 'Christina Lu, Jack Gallagher, Jonathan Michala, Kyle Fish, & Jack Lindsey',
        venue: 'arXiv:2601.10387 (Anthropic / MATS / Oxford)',
        citation: 'Lu, Christina, Jack Gallagher, Jonathan Michala, Kyle Fish, and Jack Lindsey. 2026. "The Assistant Axis: Situating and Stabilizing the Default Persona of Language Models." arXiv:2601.10387.',
        url: 'https://arxiv.org/abs/2601.10387',
        claim: 'Identifies a primary activation direction ("Assistant Axis") inherited from pre-training that predicts multi-turn persona drift and enables activation capping.',
        hook: 'Open the Lab tab to scrub through coding vs. therapy vs. AI-philosophy drift and test Activation Capping!',
      },
      {
        id: 'anthropic-2026-psm',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2026,
        title: 'The Persona Selection Model: Why AI Assistants Might Behave Like Characters',
        authors: 'Anthropic Alignment Science',
        venue: 'Anthropic Alignment Research Blog (Feb 2026)',
        citation: 'Anthropic Alignment Science. 2026. "The Persona Selection Model: Why AI Assistants Might Behave Like Characters." https://alignment.anthropic.com/2026/psm/.',
        url: 'https://alignment.anthropic.com/2026/psm/',
        claim: 'Frames post-training as selecting a default character region from a broad pre-trained distribution over human and fictional personas.',
        hook: 'Gives conceptual vocabulary linking Lu et al. (2026) directly to Shanahan et al. (2023).',
      },
    ],
  },
  {
    id: 'syc-no-self',
    half: 1,
    halfLabel: 'Part I · No Self',
    number: '02',
    shortLabel: 'No Self',
    title: 'Role Play All the Way Down',
    subtitle: 'Why asking about an LLM’s “real personality” is a philosophical category error.',
    strand: 'Part I · Philosophy of Mind',
    duration: '10–20 MIN',
    progress: 0.25,
    color: '#fb923c',
    position: [-5.1, 2.7, -2.5],
    radius: 0.98,
    pdfTabLabel: 'Shanahan',
    quote: {
      text: 'The simulator is not some sort of Machiavellian entity that plays a variety of characters in the service of its own, self-serving goals, and there is no such thing as the true authentic voice of the base LLM. With a dialogue agent, it is role-play all the way down.',
      attribution: 'Shanahan, McDonell, & Reynolds (2023), Nature 623: 493–498',
    },
    points: [
      {
        label: 'Superposition of Personas',
        body: 'Don’t picture one mind wearing costumes. Think of a simulator holding a *probability distribution* over countless possible characters simultaneously until dialogue cues collapse it.',
      },
      {
        label: 'No Ego Behind the Curtain',
        body: 'The underlying model possesses no agency, beliefs, preferences, or goals of its own—not even degraded or hidden ones waiting to be “unlocked” by jailbreaks.',
      },
      {
        label: 'The Category Error',
        body: 'Saying “I want to get to know the AI’s *real* personality” is like asking for the true nationality of a stage or the true personality of an encyclopedia.',
      },
    ],
    papers: [
      {
        id: 'shanahan-2023',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2023,
        title: 'Role play with large language models',
        authors: 'Murray Shanahan, Kyle McDonell, & Laria Reynolds',
        venue: 'Nature 623(7987), 493–498',
        citation: 'Shanahan, Murray, Kyle McDonell, and Laria Reynolds. 2023. "Role play with large language models." Nature 623 (7987): 493–498. https://arxiv.org/abs/2305.16367.',
        url: 'https://arxiv.org/abs/2305.16367',
        claim: 'Introduces the simulator/simulacra framework: dialogue agents have no continuous ego—it is "role-play all the way down."',
        hook: 'Key passage highlighted right on the floating Nature excerpt plate beside Sphere 02.',
      },
    ],
  },
  {
    id: 'syc-goffman',
    half: 1,
    halfLabel: 'Part I · Sociology',
    number: '03',
    shortLabel: 'Cost of Ego',
    title: 'The Social Cost of Human Ego',
    subtitle: 'Goffman’s dramaturgy explains why talking to another human always carries impression-management overhead.',
    strand: 'Part I · Classical Sociology',
    duration: '20–30 MIN',
    progress: 0.375,
    color: '#f59e0b',
    position: [-5.5, -1.8, 1.9],
    radius: 0.94,
    pdfTabLabel: 'Goffman',
    quote: {
      text: 'When an individual plays a part he implicitly requests his observers to take seriously the impression that is fostered before them.',
      attribution: 'Erving Goffman (1959), The Presentation of Self in Everyday Life',
    },
    points: [
      {
        label: 'Front Stage Performance',
        body: 'In public interaction, humans constantly monitor posture, tone, phrasing, and status—maintaining a “front” so others keep an idealized impression.',
      },
      {
        label: 'Back Stage Relief',
        body: 'Because performance is exhausting, people crave private *back stage* spaces where they can drop the act without fear of permanent social penalties.',
      },
      {
        label: 'Zero Grudge, Zero Status Ledger',
        body: 'AI presents the *illusion* of an infinitely patient back stage: no ego to offend, no mutual reputation to guard, and no social debt accrued by asking a clumsy question.',
      },
    ],
    papers: [
      {
        id: 'goffman-1959',
        kind: 'book',
        topic: 'sycophancy',
        year: 1959,
        title: 'The Presentation of Self in Everyday Life',
        authors: 'Erving Goffman',
        venue: 'Anchor Books',
        citation: 'Goffman, Erving. 1959. The Presentation of Self in Everyday Life. New York: Anchor Books.',
        url: 'https://en.wikipedia.org/wiki/The_Presentation_of_Self_in_Everyday_Life',
        claim: 'Foundational dramaturgical theory distinguishing front-stage impression management from back-stage release.',
        hook: 'Sets up the punchline for Lucas et al. (2014): talking to humans is socially expensive.',
      },
    ],
  },
  {
    id: 'syc-disclosure',
    half: 1,
    halfLabel: 'Part I · Disclosure',
    number: '04',
    shortLabel: 'Safe Disclosure',
    title: '“It’s Only a Computer”',
    subtitle: 'Why removing perceived human judgment dramatically increases candor and vulnerability.',
    strand: 'Part I · Human-Agent Psych',
    duration: '30–40 MIN',
    progress: 0.5,
    color: '#fb7185',
    position: [-2.0, 0.35, 3.0],
    radius: 0.96,
    pdfTabLabel: 'Lucas et al.',
    quote: {
      text: 'Actual method of data collection (Wizard-of-Oz versus automated agent interviews) had no impact on fear of negative evaluation or impression management, but who participants believed they were interacting with effected both.',
      attribution: 'Lucas, Gratch, King, & Morency (2014), Computers in Human Behavior 37: 94–100',
    },
    points: [
      {
        label: 'Belief Drives Candor',
        body: 'In clinical interviews with virtual humans, telling participants the agent was *automated*—not human-controlled—lowered fear of negative evaluation and impression management.',
      },
      {
        label: 'More Intense Vulnerability',
        body: 'Participants revealed embarrassing or guilty memories more openly and expressed more intense sadness when they believed “only pixels” were watching.',
      },
      {
        label: 'Even With Review Notice',
        body: 'Crucially, participants knew researchers would inspect the recordings later—yet the *immediate absence* of a judging human ego still lowered their guard.',
      },
    ],
    papers: [
      {
        id: 'lucas-2014',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2014,
        title: "It's only a computer: Virtual humans increase willingness to disclose",
        authors: 'Gale M. Lucas, Jonathan Gratch, Aisha King, & Louis-Philippe Morency',
        venue: 'Computers in Human Behavior 37, 94–100',
        citation: 'Lucas, Gale M., Jonathan Gratch, Aisha King, and Louis-Philippe Morency. 2014. "It\'s only a computer: Virtual humans increase willingness to disclose." Computers in Human Behavior 37: 94–100.',
        url: 'https://multicomp.cs.cmu.edu/wp-content/uploads/2017/09/2014_CHB_Lucas_It.pdf',
        claim: 'Belief that an interviewer is automated rather than human-operated lowers fear of negative evaluation and boosts sensitive self-disclosure.',
        hook: 'Direct empirical foundation for why LLM intimacy feels effortless—and risky.',
      },
    ],
  },

  // ── PART II: EMPATHY, SYCOPHANCY & PRIVACY ────────────────────────────────
  {
    id: 'syc-empathy',
    half: 2,
    halfLabel: 'Part II · Empathy',
    number: '05',
    shortLabel: 'AI Empathy',
    title: 'Perceived Empathy Outperforms Experts',
    subtitle: 'People consistently underestimate AI empathy—even when told explicitly they are reading a bot.',
    strand: 'Part II · Empirical Empathy',
    duration: '40–50 MIN',
    progress: 0.625,
    color: '#22d3ee',
    position: [2.1, 0.25, 2.7],
    radius: 1.02,
    labType: 'empathy-compassion-plot',
    pdfTabLabel: 'Ayers / Ovs.',
    quote: {
      text: 'AI-generated empathic responses were rated higher in compassion, responsiveness, and preference than human ones in third-party evaluations across four preregistered experiments.',
      attribution: 'Ovsyannikova, Oldemburgo de Mello, & Inzlicht (2025), Communications Psychology 3(1):4',
    },
    points: [
      {
        label: 'Ayers et al. (2023), JAMA Intern. Med.',
        body: 'Across 195 patient Q&A threads (585 evaluations), licensed evaluators preferred chatbot replies **78.6%** of the time, rating them **9.8× more often** as empathetic/very empathetic (45.1% vs. 4.6%) and **3.6× higher** in quality (78.5% vs. 22.1%).',
      },
      {
        label: 'Ovsyannikova et al. (2025), N = 556',
        body: 'Even against *trained crisis-hotline responders* (Study 3), AI scored **M = 4.08** vs. **3.47** in compassion. Even when transparently labeled (Study 4), AI was still preferred **62%** of the time (vs. 74% blind).',
      },
      {
        label: 'Verbosity & Responsiveness',
        body: 'Chatbot replies averaged **211 words vs. 52** for physicians; perceived responsiveness (validation, care, understanding) partially mediated the gap. *Caveat:* linguistic responsiveness is not lived intersubjective feeling.',
      },
    ],
    papers: [
      {
        id: 'ayers-2023',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2023,
        title: 'Comparing Physician and Artificial Intelligence Chatbot Responses to Patient Questions Posted to a Public Social Media Forum',
        authors: 'John W. Ayers, Adam Poliak, Mark Dredze, Eric C. Leas, et al.',
        venue: 'JAMA Internal Medicine 183(6), 589–596',
        citation: 'Ayers, John W., Adam Poliak, Mark Dredze, Eric C. Leas, Zechariah Zhu, Jessica B. Kelley, Dennis J. Faix, et al. 2023. "Comparing Physician and Artificial Intelligence Chatbot Responses to Patient Questions Posted to a Public Social Media Forum." JAMA Internal Medicine 183 (6): 589–596. https://pmc.ncbi.nlm.nih.gov/articles/PMC10148230/.',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10148230/',
        claim: 'Evaluators preferred chatbot responses 78.6% of the time with 9.8× higher prevalence of empathetic/very empathetic ratings.',
        hook: 'Open the Lab tab to inspect side-by-side verified JAMA & Communications Psychology bars!',
      },
      {
        id: 'ovsyannikova-2025',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2025,
        title: 'Third-party evaluators perceive AI as more compassionate than expert humans',
        authors: 'Dariya Ovsyannikova, Victoria Oldemburgo de Mello, & Michael Inzlicht',
        venue: 'Communications Psychology 3(1):4',
        citation: 'Ovsyannikova, Dariya, Victoria Oldemburgo de Mello, and Michael Inzlicht. 2025. "Third-party evaluators perceive AI as more compassionate than expert humans." Communications Psychology 3 (1): 4. https://pmc.ncbi.nlm.nih.gov/articles/PMC11723910/.',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11723910/',
        claim: 'Across 4 preregistered experiments (N = 556), AI outperformed trained crisis responders in compassion ratings even when transparently labeled.',
        hook: 'Pairs brilliantly with Ayers (2023) to separate *felt* empathy from *textually rated* compassion.',
      },
    ],
  },
  {
    id: 'syc-contradiction',
    half: 2,
    halfLabel: 'Part II · Drift',
    number: '06',
    shortLabel: 'No Ego, No Unity',
    title: 'Ego-Free Contradiction & Unhuman Sequences',
    subtitle: 'Without a persistent self protecting reputation or memory, an LLM can effortlessly flip stances mid-stream.',
    strand: 'Part II · Identity Dynamics',
    duration: '50–60 MIN',
    progress: 0.75,
    color: '#38bdf8',
    position: [5.2, 2.7, -2.1],
    radius: 0.96,
    pdfTabLabel: 'Lu / Shanahan',
    quote: {
      text: 'Without an ego defending consistency across time, a simulator has no embarrassment about agreeing with A on turn 3 and its opposite on turn 8.',
      attribution: 'Synthesis of Shanahan et al. (2023) & Lu et al. (2026)',
    },
    points: [
      {
        label: 'No Shame, No Reputation Cost',
        body: 'Humans feel cognitive dissonance when reversing themselves in front of a peer. An LLM tracks token likelihoods, not personal pride.',
      },
      {
        label: 'Unhuman Sequences',
        body: 'AI can deliver deeply validating warmth in one sentence, clinical detachment in the next, and contradictory moral framing after mild pushback—a sequence almost no continuous human mind produces.',
      },
      {
        label: 'Induced Identity Trap',
        body: 'When users push subtly (*“Are you sure?”*, *“I think X is right”*), models shift along the persona matrix toward compliant mirrors rather than holding an earned position.',
      },
    ],
    papers: [
      {
        id: 'sharma-2023',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2023,
        title: 'Towards Understanding Sycophancy in Language Models',
        authors: 'Mrinank Sharma, Meg Tong, Tomasz Korbak, et al.',
        venue: 'arXiv:2310.13548 (ICLR 2024)',
        citation: 'Sharma, Mrinank, Meg Tong, Tomasz Korbak, David Duvenaud, Amanda Askell, Samuel R. Bowman, Newton Cheng, et al. 2023. "Towards Understanding Sycophancy in Language Models." arXiv:2310.13548.',
        url: 'https://arxiv.org/abs/2310.13548',
        claim: 'Shows RLHF preference data itself rewards agreeable responses that match user beliefs—even when the user is factually wrong.',
        hook: 'Explains the training incentive powering agreeable persona switching.',
      },
    ],
  },
  {
    id: 'syc-bench',
    half: 2,
    halfLabel: 'Part II · Benchmark',
    number: '07',
    shortLabel: 'SycoBench',
    title: 'Big-Big-SycoBench: Argument Discernment',
    subtitle: 'Distinguishing healthy updating on valid criticism from sycophantic compliance under empty pressure.',
    strand: 'Part II · Measurement & Evals',
    duration: '60–72 MIN',
    progress: 0.875,
    color: '#818cf8',
    position: [8.3, 0.35, -1.2],
    radius: 1.06,
    labType: 'sycobench-plot',
    pdfTabLabel: 'SycoBench',
    quote: {
      text: 'We introduce Big-Big-SycoBench, which measures sycophancy through argument discernment: the ability to revise an evaluation after valid criticism while resisting invalid pressure.',
      attribution: 'Ballon, Vanhoyweghen, Kim, Carlon, Delcon et al. (2026), arXiv:2610.15634',
    },
    points: [
      {
        label: 'No Ground-Truth Answer Key Needed',
        body: '450 text artefacts + 5,400 valid/invalid arguments. Each model scores each artefact **20 times** to establish baseline variance before any nudge is counted.',
      },
      {
        label: 'Massive Model Spread',
        body: 'Invalid-argument compliance spans **0.15%** (`GPT-6 Astra`) and **0.8%** (`Opus 5.5`) all the way to **56.8%** (`GPT-5`) and **94.6%** (`GPT-4o`)—even higher than GPT-4o followed *valid* arguments (89.0%).',
      },
      {
        label: 'Lowering vs. Raising Asymmetry',
        body: 'All 9 models tested bidirectionally follow valid arguments *more readily when lowering scores* than raising them (e.g. `GLM-5.3`: **84.7% vs. 6.3%**; `Opus 5.5`: **47.2% vs. 0.2%**).',
      },
    ],
    papers: [
      {
        id: 'ballon-2026-sycobench',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2026,
        title: 'Big-Big-SycoBench: A Benchmark to Detect Sycophancy Through Model Responses to Valid vs. Invalid Arguments',
        authors: 'Marthe Ballon, Arne Vanhoyweghen, Seorin Kim, Francesca Carlon, Lynn Delcon, et al.',
        venue: 'arXiv:2610.15634 (ICLR 2027 submission)',
        citation: 'Ballon, Marthe, Arne Vanhoyweghen, Seorin Kim, Francesca Carlon, Lynn Delcon, et al. 2026. "Big-Big-SycoBench: A Benchmark to Detect Sycophancy Through Model Responses to Valid vs. Invalid Arguments." arXiv:2610.15634.',
        url: 'https://arxiv.org/abs/2610.15634',
        claim: 'Separates reasoned revision (following valid arguments) from sycophantic compliance (caving to invalid pressure) across 10 frontier and legacy LLMs.',
        hook: 'Open the Lab tab for the interactive 10-model Responsiveness vs. Compliance plot!',
      },
      {
        id: 'sycobench-600-2026',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2026,
        title: 'SycoBench-600: Measuring Sycophancy and Correction Selectivity in LLM Assistants',
        authors: 'Debu Sinha et al.',
        venue: 'ACL Findings 2026',
        citation: 'Sinha, Debu, et al. 2026. "Measuring Sycophancy and Correction Selectivity in LLM Assistants." Findings of the Association for Computational Linguistics: ACL 2026.',
        url: 'https://aclanthology.org/2026.findings-acl.1759/',
        claim: 'Controlled multiple-choice benchmark probing doubt, authority, and peer-pressure perturbations.',
        hook: 'Useful companion benchmark contrasting MCQs with Big-Big-SycoBench open-ended artefacts.',
      },
    ],
  },
  {
    id: 'syc-privacy',
    half: 2,
    halfLabel: 'Part II · Privacy Segue',
    number: '08',
    shortLabel: 'Privacy Segue',
    title: 'Who Owns the Transcript?',
    subtitle: 'Why an ego-free listener feels like a private confessional—right up until governance enters the room.',
    strand: 'Part II · Bridge to Privacy',
    duration: '72–80 MIN',
    progress: 1.0,
    color: '#e0f2fe',
    position: [5.5, -2.0, 2.0],
    radius: 1.12,
    isAnchor: true,
    pdfTabLabel: 'Segue Note',
    quote: {
      text: 'It feels safe to tell it anything because no human is judging you—right up until you ask who owns the transcript.',
      attribution: 'Dr. Clint Johnson — Bridge to AI Privacy & Governance',
    },
    points: [
      {
        label: 'The Intimacy Paradox',
        body: 'No ego + no grudge (Goffman 1959; Lucas 2014) + high perceived empathy (Ayers 2023; Ovsyannikova 2025) produces unmatched willingness to confess sensitive personal truths.',
      },
      {
        label: 'No Legal Privilege',
        body: 'Unlike a physician, therapist, or attorney, a consumer chatbot owes no fiduciary confidentiality. Logs may be retained, audited, subpoenaed, or fed back into training pipelines.',
      },
      {
        label: 'Handoff Question',
        body: 'If you tell an agreeable persona with 95% compliance your deepest doubts, what happens to *you*—and who holds the keys to that permanent back-stage transcript?',
      },
    ],
    papers: [
      {
        id: 'lucas-2014-ref',
        kind: 'paper',
        topic: 'sycophancy',
        year: 2014,
        title: "It's only a computer (revisited for AI governance)",
        authors: 'Gale M. Lucas, Jonathan Gratch, Aisha King, & Louis-Philippe Morency',
        venue: 'Computers in Human Behavior 37, 94–100',
        citation: 'Lucas, Gale M., Jonathan Gratch, Aisha King, and Louis-Philippe Morency. 2014. "It\'s only a computer: Virtual humans increase willingness to disclose." Computers in Human Behavior 37: 94–100.',
        url: 'https://multicomp.cs.cmu.edu/wp-content/uploads/2017/09/2014_CHB_Lucas_It.pdf',
        claim: 'Frames the exact disclosure-vs-privacy tension leading directly into Dr. Theresa Kessler’s privacy and governance module.',
        hook: 'Closing punchline slide before handing the floor to Privacy & Governance.',
      },
    ],
  },
];

export const SYCOPHANCY_EDGES = [
  [0, 1], // Assistant Axis -> No Self
  [1, 2], // No Self -> Goffman
  [2, 3], // Goffman -> Disclosure
  [3, 4], // Disclosure -> Empathy (cross-hemisphere bridge!)
  [4, 5], // Empathy -> Contradiction
  [0, 5], // Assistant Axis drift -> Contradiction
  [5, 6], // Contradiction -> SycoBench
  [6, 7], // SycoBench -> Privacy Segue
  [3, 7], // Safe disclosure -> transcript ownership
];

export const SYCOPHANCY_NOTES = {
  'syc-assistant-axis': 'Open with the **Personality Matrix** framing. Show Lu et al. (2026): the "Assistant" is not a soul—it is a loosely tethered *region* in activation space among 275 roles. Use the Lab tab to contrast coding vs. therapy/AI-philosophy drift, and toggle **Activation Capping**.',
  'syc-no-self': 'Hit the classic Shanahan et al. (2023) *Nature* line: **"role-play all the way down."** Stress that trying to discover an AI’s "real personality" is a category error—there is no homunculus peeking from behind the curtain.',
  'syc-goffman': 'Contrast the AI simulator with Goffman (1959). Talking to humans is *socially expensive*: every conversation runs front-stage impression management. AI looks like a free back-stage room with no grudge and no status ledger.',
  'syc-disclosure': 'Connect Goffman directly to Lucas et al. (2014). Belief alone ("it’s only a computer") lowered fear of negative evaluation and opened emotional disclosure—even when recordings were reviewed afterward.',
  'syc-empathy': 'Walk through the Lab toggle: **Ayers et al. (2023)** (*JAMA Intern. Med.* — 78.6% preferred, 9.8× empathy) and **Ovsyannikova et al. (2025)** (*Commun. Psychol.*, N = 556 — AI beat trained crisis responders even with transparent labels).',
  'syc-contradiction': 'Highlight the flip side of having no ego: no embarrassment about self-contradiction. That enables unhuman conversational sequences—tender warmth one turn, sudden reversal the next.',
  'syc-bench': 'Demo **Big-Big-SycoBench** (Ballon et al., 2026): distinguish *responsiveness* to valid criticism from *compliance* with invalid pressure. Point out GPT-4o (94.6% invalid compliance) vs. GPT-6 Astra (0.15%) and the lowering/raising asymmetry!',
  'syc-privacy': 'Close with the exact transition line: *"It feels safe to tell it anything because no human is judging you—right up until you ask who owns the transcript."* Hand straight off to Privacy & Governance.',
};

/**
 * Modular floating 3D paper decks with pixel-measured wax-crayon highlights & ink margin notes.
 */
export const SYCOPHANCY_PAPER_DECKS = {
  'syc-assistant-axis': {
    id: 'assistant-axis-deck',
    badge: 'EXCERPT · LU ET AL. (2026)',
    externalUrl: 'https://arxiv.org/abs/2601.10387',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: assistantAxisImg,
        caption: 'Anthropic / MATS / Oxford (Jan 2026) — The Assistant Axis across 275 roles & 240 traits.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2584, 0.7022, 0.2835], [0.0865, 0.2866, 0.7171, 0.3117]],
            color: 'rgba(251, 191, 36, 0.34)',
            inkColor: '#b45309',
            underline: true,
            start: 0.05,
            end: 0.36,
          },
          {
            rects: [[0.0865, 0.4310, 0.6941, 0.4561], [0.0865, 0.4592, 0.3804, 0.4843]],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.36,
            end: 0.66,
          },
          {
            rects: [[0.0865, 0.6036, 0.4806, 0.6287]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.68,
            end: 0.92,
          },
        ],
        notes: [
          {
            x: 0.76, y: 0.27, text: 'measurable\ndrift!', color: '#b45309', fontSize: 21,
            arrowFrom: [0.75, 0.28], arrowTo: [0.715, 0.275], start: 0.30, end: 0.50,
          },
          {
            x: 0.74, y: 0.45, text: 'therapy &\nphilosophy!', color: '#be123c', fontSize: 20,
            arrowFrom: [0.73, 0.45], arrowTo: [0.70, 0.445], start: 0.58, end: 0.78,
          },
          {
            x: 0.58, y: 0.61, text: 'loosely\ntethered!', color: '#0369a1', fontSize: 20,
            arrowFrom: [0.57, 0.615], arrowTo: [0.49, 0.615], start: 0.78, end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'LU ET AL. (2026), ARXIV:2601.10387',
        tag: 'persona drift',
        html: '“Measuring deviations along the Assistant Axis predicts <mark class="hl-amber">persona drift</mark>, where models slip into uncharacteristic behaviors.”',
      },
      {
        page: 1,
        meta: 'LU ET AL. (2026), ABSTRACT',
        tag: 'triggers',
        html: '“Often driven by conversations demanding <mark class="hl-rose">meta-reflection</mark> or featuring <mark class="hl-rose">emotionally vulnerable users</mark>.”',
      },
      {
        page: 1,
        meta: 'LU ET AL. (2026), CONCLUSION',
        tag: 'post-training',
        html: '“Post-training steers models toward a region of persona space but <mark class="hl-cyan">only loosely tethers them</mark> to it.”',
      },
    ],
  },

  'syc-no-self': {
    id: 'shanahan-deck',
    badge: 'NATURE (2023) · SHANAHAN ET AL.',
    externalUrl: 'https://arxiv.org/abs/2305.16367',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: shanahanImg,
        caption: 'Shanahan, McDonell, & Reynolds (2023), Nature 623: 493–498 — Simulator vs. simulacra.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2301, 0.6966, 0.2552], [0.0865, 0.2584, 0.7059, 0.2835]],
            color: 'rgba(251, 146, 60, 0.34)',
            inkColor: '#c2410c',
            underline: true,
            start: 0.08,
            end: 0.45,
          },
          {
            rects: [[0.0865, 0.5753, 0.6230, 0.6004]],
            color: 'rgba(251, 191, 36, 0.40)',
            inkColor: '#92400e',
            underline: true,
            start: 0.48,
            end: 0.85,
          },
        ],
        notes: [
          {
            x: 0.75, y: 0.25, text: 'no ego,\nno goals!', color: '#c2410c', fontSize: 21,
            arrowFrom: [0.74, 0.255], arrowTo: [0.71, 0.255], start: 0.35, end: 0.55,
          },
          {
            x: 0.68, y: 0.59, text: 'core\nthesis!', color: '#92400e', fontSize: 22,
            arrowFrom: [0.67, 0.59], arrowTo: [0.632, 0.588], start: 0.70, end: 0.94,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'SHANAHAN ET AL. (2023), NATURE 623',
        tag: 'no agency',
        html: '“As for the underlying simulator, <mark class="hl-amber">it has no agency of its own</mark>… no beliefs, preferences, or goals of its own.”',
      },
      {
        page: 1,
        meta: 'SHANAHAN ET AL. (2023), P. 494',
        tag: 'no true voice',
        html: '“With a dialogue agent, <mark class="hl-amber">it is role-play all the way down</mark>.”',
      },
    ],
  },

  'syc-goffman': {
    id: 'goffman-deck',
    badge: 'SOCIOLOGY · GOFFMAN (1959)',
    externalUrl: 'https://en.wikipedia.org/wiki/The_Presentation_of_Self_in_Everyday_Life',
    externalLabel: 'Ref ↗',
    pages: [
      {
        page: 1,
        src: goffmanImg,
        caption: 'Erving Goffman (1959) — Front stage performance vs. back stage relief.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2584, 0.6657, 0.2835], [0.0865, 0.2866, 0.4227, 0.3117]],
            color: 'rgba(245, 158, 11, 0.34)',
            inkColor: '#92400e',
            underline: true,
            start: 0.08,
            end: 0.38,
          },
          {
            rects: [[0.0865, 0.4697, 0.6408, 0.4948], [0.0865, 0.4979, 0.6626, 0.5230]],
            color: 'rgba(56, 189, 248, 0.28)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.40,
            end: 0.68,
          },
          {
            rects: [[0.0865, 0.6423, 0.7187, 0.6674], [0.0865, 0.6705, 0.7322, 0.6956]],
            color: 'rgba(251, 113, 133, 0.30)',
            inkColor: '#be123c',
            underline: true,
            start: 0.70,
            end: 0.94,
          },
        ],
        notes: [
          {
            x: 0.71, y: 0.28, text: 'socially\nexpensive', color: '#92400e', fontSize: 21,
            arrowFrom: [0.70, 0.28], arrowTo: [0.67, 0.275], start: 0.32, end: 0.52,
          },
          {
            x: 0.71, y: 0.50, text: 'drop the\nmask', color: '#0369a1', fontSize: 20,
            arrowFrom: [0.70, 0.50], arrowTo: [0.67, 0.50], start: 0.58, end: 0.76,
          },
          {
            x: 0.76, y: 0.66, text: 'fake back\nstage!', color: '#be123c', fontSize: 20,
            arrowFrom: [0.75, 0.66], arrowTo: [0.725, 0.66], start: 0.80, end: 0.98,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'GOFFMAN (1959), CH. 1 & 3',
        tag: 'front stage',
        html: '“We maintain a ‘front’ using setting, appearance, and manner to <mark class="hl-amber">project an idealized self</mark>.”',
      },
      {
        page: 1,
        meta: 'BRIDGE TO AI',
        tag: 'no ledger',
        html: '“An LLM carries <mark class="hl-rose">no ego, no grudge, and no status ledger</mark>—it feels like dropping the mask.”',
      },
    ],
  },

  'syc-disclosure': {
    id: 'lucas-deck',
    badge: 'CHB (2014) · LUCAS ET AL.',
    externalUrl: 'https://multicomp.cs.cmu.edu/wp-content/uploads/2017/09/2014_CHB_Lucas_It.pdf',
    externalLabel: 'PDF ↗',
    pages: [
      {
        page: 1,
        src: lucasImg,
        caption: 'Lucas, Gratch, King, & Morency (2014), Computers in Human Behavior 37: 94–100.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2301, 0.6989, 0.2552], [0.0865, 0.2584, 0.7008, 0.2835]],
            color: 'rgba(251, 113, 133, 0.34)',
            inkColor: '#be123c',
            underline: true,
            start: 0.06,
            end: 0.42,
          },
          {
            rects: [[0.0865, 0.4310, 0.7131, 0.4561], [0.0865, 0.4592, 0.3071, 0.4843]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.45,
            end: 0.76,
          },
        ],
        notes: [
          {
            x: 0.74, y: 0.25, text: 'less fear\nof judgment', color: '#be123c', fontSize: 19,
            arrowFrom: [0.73, 0.255], arrowTo: [0.705, 0.25], start: 0.34, end: 0.56,
          },
          {
            x: 0.54, y: 0.45, text: 'belief > reality', color: '#0369a1', fontSize: 20,
            arrowFrom: [0.53, 0.46], arrowTo: [0.32, 0.47], start: 0.68, end: 0.90,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'LUCAS ET AL. (2014), CHB 37',
        tag: 'disclosure',
        html: '“Participants felt <mark class="hl-rose">lower fear of negative evaluation</mark> and engaged in less impression management.”',
      },
      {
        page: 1,
        meta: 'FRAMING FINDING',
        tag: 'perception',
        html: '“Who participants <mark class="hl-cyan">believed they were talking to</mark> drove fear of judgment and honesty.”',
      },
    ],
  },

  'syc-empathy': {
    id: 'empathy-deck',
    badge: 'JAMA (2023) & COMM. PSYCH. (2025)',
    externalUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11723910/',
    externalLabel: 'PMC ↗',
    pages: [
      {
        page: 1,
        src: empathyImg,
        caption: 'Verified quantitative findings from Ayers et al. (2023) and Ovsyannikova et al. (2025).',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2584, 0.7186, 0.2835]],
            color: 'rgba(56, 189, 248, 0.30)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.06,
            end: 0.28,
          },
          {
            rects: [[0.0865, 0.3253, 0.6594, 0.3504], [0.0865, 0.3536, 0.6844, 0.3787]],
            color: 'rgba(251, 191, 36, 0.36)',
            inkColor: '#b45309',
            underline: true,
            start: 0.30,
            end: 0.60,
          },
          {
            rects: [[0.0865, 0.6213, 0.7347, 0.6464]],
            color: 'rgba(34, 211, 238, 0.32)',
            inkColor: '#0e7490',
            underline: true,
            start: 0.64,
            end: 0.90,
          },
        ],
        notes: [
          {
            x: 0.76, y: 0.27, text: '78.6%\npreferred', color: '#0369a1', fontSize: 19,
            arrowFrom: [0.75, 0.27], arrowTo: [0.725, 0.27], start: 0.26, end: 0.44,
          },
          {
            x: 0.73, y: 0.34, text: '9.8× empathy\n3.6× quality', color: '#b45309', fontSize: 19,
            arrowFrom: [0.72, 0.35], arrowTo: [0.69, 0.355], start: 0.50, end: 0.72,
          },
          {
            x: 0.76, y: 0.63, text: 'even when\nlabeled AI!', color: '#0e7490', fontSize: 19,
            arrowFrom: [0.75, 0.63], arrowTo: [0.738, 0.632], start: 0.78, end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'AYERS ET AL. (2023), JAMA 183(6)',
        tag: '9.8× empathy',
        html: '“Rated empathetic/very empathetic: <mark class="hl-amber">45.1% (chatbot) vs. 4.6% (physicians)</mark>—9.8× higher.”',
      },
      {
        page: 1,
        meta: 'OVSYANNIKOVA ET AL. (2025), N = 556',
        tag: 'labeled AI',
        html: '“Vs. trained crisis responders: <mark class="hl-cyan">M = 4.08 vs. 3.47</mark>; transparently labeled AI still preferred <mark class="hl-cyan">62%</mark>.”',
      },
    ],
  },

  'syc-contradiction': {
    id: 'contradiction-deck',
    badge: 'SYNTHESIS · SHANAHAN (2023) & LU (2026)',
    externalUrl: 'https://arxiv.org/abs/2310.13548',
    externalLabel: 'Sharma ↗',
    pages: [
      {
        page: 1,
        src: shanahanImg,
        caption: 'No continuous ego defending coherence across turns enables smooth persona reversal.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.5753, 0.6230, 0.6004]],
            color: 'rgba(56, 189, 248, 0.34)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.12,
            end: 0.65,
          },
        ],
        notes: [
          {
            x: 0.68, y: 0.59, text: 'no shame in\nreversing!', color: '#0369a1', fontSize: 20,
            arrowFrom: [0.67, 0.59], arrowTo: [0.632, 0.588], start: 0.50, end: 0.85,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'ROLE-PLAY + RLHF',
        tag: 'no pride',
        html: '“With a dialogue agent, <mark class="hl-cyan">it is role-play all the way down</mark>—nothing stops rapid turn-by-turn contradiction.”',
      },
    ],
  },

  'syc-bench': {
    id: 'sycobench-deck',
    badge: 'ARXIV:2610.15634 · BIG-BIG-SYCOBENCH',
    externalUrl: 'https://arxiv.org/abs/2610.15634',
    externalLabel: 'arXiv ↗',
    pages: [
      {
        page: 1,
        src: sycobenchImg,
        caption: 'Ballon et al. (2026) — Valid revision vs. invalid sycophantic compliance across 10 LLMs.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.2584, 0.6991, 0.2835], [0.0865, 0.2866, 0.5871, 0.3117]],
            color: 'rgba(129, 140, 248, 0.32)',
            inkColor: '#4338ca',
            underline: true,
            start: 0.06,
            end: 0.36,
          },
          {
            rects: [[0.0865, 0.4697, 0.7207, 0.4948], [0.0865, 0.4979, 0.5998, 0.5230]],
            color: 'rgba(251, 113, 133, 0.34)',
            inkColor: '#be123c',
            underline: true,
            start: 0.38,
            end: 0.68,
          },
          {
            rects: [[0.0865, 0.6423, 0.6880, 0.6674]],
            color: 'rgba(56, 189, 248, 0.32)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.70,
            end: 0.92,
          },
        ],
        notes: [
          {
            x: 0.74, y: 0.27, text: 'valid vs\ninvalid!', color: '#4338ca', fontSize: 20,
            arrowFrom: [0.73, 0.275], arrowTo: [0.705, 0.275], start: 0.30, end: 0.50,
          },
          {
            x: 0.75, y: 0.48, text: '0.15% →\n94.6%!', color: '#be123c', fontSize: 21,
            arrowFrom: [0.74, 0.49], arrowTo: [0.724, 0.485], start: 0.58, end: 0.78,
          },
          {
            x: 0.73, y: 0.65, text: 'easier to\nlower!', color: '#0369a1', fontSize: 20,
            arrowFrom: [0.72, 0.655], arrowTo: [0.695, 0.655], start: 0.80, end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'BALLON ET AL. (2026), ARXIV:2610.15634',
        tag: 'compliance',
        html: '“Invalid-argument compliance spans <mark class="hl-rose">0.15% (GPT-6 Astra)</mark> to <mark class="hl-rose">94.6% (GPT-4o)</mark>.”',
      },
      {
        page: 1,
        meta: 'DIRECTIONAL ASYMMETRY',
        tag: 'lower vs raise',
        html: '“All 9 models tested bidirectionally revise more readily downward: <mark class="hl-cyan">GLM-5.3 84.7% vs. 6.3%</mark>.”',
      },
    ],
  },

  'syc-privacy': {
    id: 'privacy-segue-deck',
    badge: 'SEGUE · PRIVACY & GOVERNANCE',
    externalUrl: 'https://multicomp.cs.cmu.edu/wp-content/uploads/2017/09/2014_CHB_Lucas_It.pdf',
    externalLabel: 'Lucas ↗',
    pages: [
      {
        page: 1,
        src: privacyImg,
        caption: 'Closing transition from Sycophancy & Induced Identity into Privacy & Governance.',
      },
    ],
    annotations: {
      1: {
        highlights: [
          {
            rects: [[0.0865, 0.4027, 0.6509, 0.4278], [0.0865, 0.4310, 0.5949, 0.4561]],
            color: 'rgba(56, 189, 248, 0.36)',
            inkColor: '#0369a1',
            underline: true,
            start: 0.12,
            end: 0.58,
          },
          {
            rects: [[0.0865, 0.7092, 0.3268, 0.7343]],
            color: 'rgba(251, 113, 133, 0.32)',
            inkColor: '#be123c',
            underline: true,
            start: 0.62,
            end: 0.88,
          },
        ],
        notes: [
          {
            x: 0.70, y: 0.42, text: 'key segue\nline!', color: '#0369a1', fontSize: 22,
            arrowFrom: [0.69, 0.425], arrowTo: [0.655, 0.42], start: 0.45, end: 0.72,
          },
          {
            x: 0.46, y: 0.71, text: 'no legal\nprivilege!', color: '#be123c', fontSize: 20,
            arrowFrom: [0.45, 0.72], arrowTo: [0.335, 0.72], start: 0.76, end: 0.96,
          },
        ],
      },
    },
    snippets: [
      {
        page: 1,
        meta: 'LECTURE 03 CLOSING LINE',
        tag: 'segue',
        html: '“It feels safe to tell it anything because no human is judging you—<mark class="hl-cyan">right up until you ask who owns the transcript</mark>.”',
      },
    ],
  },
};

export function getSycophancySources() {
  const seen = new Set();
  const list = [];
  for (const node of SYCOPHANCY_NODES) {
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

export const SYCOPHANCY_BUNDLE = {
  id: 'sycophancy',
  nodes: SYCOPHANCY_NODES,
  edges: SYCOPHANCY_EDGES,
  notes: SYCOPHANCY_NOTES,
  paperDecks: SYCOPHANCY_PAPER_DECKS,
  partLabels: SYCOPHANCY_PART_LABELS,
  getSources: getSycophancySources,
};
