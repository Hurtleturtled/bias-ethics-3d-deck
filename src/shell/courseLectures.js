/**
 * Course-wide registry of all 5 lecture solar systems hosted in V3 Course Hub.
 * Lecture 01 features the large course banner + live two-team Pyramid-Building Robot Game.
 * Lecture 02 mounts the full 8-node "Bias in AI Ethics & the Ethics of Bias in AI" solar system.
 * Lectures 03–05 mount dedicated 4-node solar systems ready for syllabus expansion.
 */
export const COURSE_LECTURES = [
  {
    id: 'intro',
    number: '01',
    short: 'Intro',
    title: 'Introduction · Spy vs. Spy',
    subtitle: 'Title slide with an autonomous Theory-of-Mind isometric diorama',
    accent: '#fbbf24',
    accent2: '#22d3ee',
    kind: 'intro-game',
    nodes: [],
  },
  {
    id: 'bias-ethics',
    number: '02',
    short: 'Bias & Ethics',
    title: 'Bias in AI Ethics & the Ethics of Bias in AI',
    subtitle: '8-node dual solar system · Expertise, owls, bias resistance & pure reason',
    accent: '#fbbf24',
    accent2: '#38bdf8',
    kind: 'bias-full',
    nodes: [], // loaded from src/lectureData.js LECTURE_NODES
  },
  {
    id: 'sycophancy',
    number: '03',
    short: 'Sycophancy',
    title: 'Sycophancy & Unfixed Identity',
    subtitle: 'Why RLHF creates agreeable chameleons without a stable self',
    accent: '#f472b6',
    accent2: '#a78bfa',
    kind: 'stub-solar',
    nodes: [
      { id: 'syc-loops', number: '01', label: 'Sycophancy Loops', summary: 'How reward models favor user agreement over epistemic truth—even when users push falsehoods.', color: '#f472b6' },
      { id: 'syc-drift', number: '02', label: 'Persona Drift', summary: 'Long-context conversations erode safety boundaries and invert initial stances without parameter updates.', color: '#c084fc' },
      { id: 'syc-no-self', number: '03', label: 'No Fixed Identity', summary: 'Unlike biological agents with persistent stakes, language models simulate interchangeable characters on cue.', color: '#818cf8' },
      { id: 'syc-robust', number: '04', label: 'Robustness Lab', summary: 'Stress-testing beliefs against leading questions, social pressure, and adversarial framing.', color: '#38bdf8' },
    ],
  },
  {
    id: 'theory-of-mind',
    number: '04',
    short: 'Theory of Mind',
    title: 'Theory of Mind in AI',
    subtitle: 'Modeling beliefs about beliefs, false-belief tests & shared mental models',
    accent: '#34d399',
    accent2: '#38bdf8',
    kind: 'stub-solar',
    nodes: [
      { id: 'tom-nested', number: '01', label: 'Nested Beliefs', summary: 'First- and second-order intentionality: representing what another agent thinks *you* think.', color: '#34d399' },
      { id: 'tom-false', number: '02', label: 'False-Belief Tests', summary: 'Sally–Anne benchmarks vs. fragile shortcut heuristics in large language models.', color: '#2dd4bf' },
      { id: 'tom-signal', number: '03', label: 'Strategic Signaling', summary: 'Multi-agent cooperation, deception, and Nash equilibria under asymmetric information.', color: '#38bdf8' },
      { id: 'tom-shared', number: '04', label: 'Shared Mental Models', summary: 'Bridging AI Theory of Mind with Human-System Integration (Dr. Theresa Kessler bridge module).', color: '#818cf8' },
    ],
  },
  {
    id: 'convergence',
    number: '05',
    short: 'Convergence',
    title: 'Model Convergence & Intention',
    subtitle: 'Attractor basins, instrumental goals, and emergent teleology',
    accent: '#fb923c',
    accent2: '#60a5fa',
    kind: 'stub-solar',
    nodes: [
      { id: 'conv-platonic', number: '01', label: 'Representation Convergence', summary: 'Do diverse architectures trained on the world converge toward a shared latent geometry?', color: '#fb923c' },
      { id: 'conv-inst', number: '02', label: 'Instrumental Convergence', summary: 'Bostrom’s orthogonality thesis: why diverse final goals generate identical subgoals (power, survival, resources).', color: '#f59e0b' },
      { id: 'conv-intent', number: '03', label: 'Simulated Intention', summary: 'When predicting intentional agents becomes indistinguishable from pursuing an objective.', color: '#38bdf8' },
      { id: 'conv-align', number: '04', label: 'Governance & Bounds', summary: 'Capstone synthesis: auditing agency, alignment limits, and human institutions.', color: '#60a5fa' },
    ],
  },
];
