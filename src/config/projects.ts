import type { MajorProject, Project } from '../types/project';
import codelensShot from '../assets/projects/codelens.webp';
import finoraShot from '../assets/projects/finora.webp';
import forgewebShot from '../assets/projects/forgeweb.webp';
import hiddenClauseShot from '../assets/projects/hidden-clause-finder.webp';
import legacyguardShot from '../assets/projects/legacyguard.webp';
import medicineExplorerShot from '../assets/projects/medicine-explorer.webp';
import sameHeartbeatShot from '../assets/projects/same-heartbeat.webp';
import shapein3dShot from '../assets/projects/shapein3d.webp';
import talkbridgeShot from '../assets/projects/talkbridge-ai.webp';
import typeforgeShot from '../assets/projects/typeforge-ai.webp';

/**
 * Every project on the page comes from these four lists.
 *
 * - majorProjects: "Selected Projects", in this order. Pictures alternate sides.
 * - caseStudies: full sections, with an interactive demo or a large screenshot.
 * - moreProjects: cards with a screenshot.
 * - smallerBuilds: one row each.
 *
 * Text was written from each repository's README and source code on 22 and 23 Dec 2026.
 * Describe only what is implemented, and credit teammates and upstream authors.
 */
export const majorProjects: MajorProject[] = [
  {
    id: 'forgeweb',
    name: 'ForgeWeb',
    category: 'AI engineering, full-stack development',
    featured: true,
    summary: 'Turns app requirements into a reviewed architecture first, and full-stack code second.',
    highlights: [
      'AI-assisted development: models plan the app, then write each file',
      'Requirements and an architecture document come before any code',
      'The server generates nothing until you approve the plan',
      'Builds a React frontend and a FastAPI backend from one shared API contract',
      'Checks the result, then offers a live preview, version history and a ZIP',
    ],
    problem:
      'Going straight from a prompt to code hides misunderstandings until the app is already written. ForgeWeb agrees the plan with you first.',
    steps: [
      'You describe the product and get back requirements and an architecture plan.',
      'You edit the prompt or confirm the plan. The server refuses to generate code before that.',
      'Language models write the frontend and backend. A built-in builder handles simple record-keeping apps without any AI.',
      'Checks run on the result. If they pass, you can preview it, restore older versions or download a ZIP.',
    ],
    role: 'I built the website builder that needs no AI and stores data in SQLite, its tests, and the fallback between models, including local ones.',
    note: 'Team project led by Sachin71000, still in development.',
    technologies: ['React', 'TypeScript', 'Node.js', 'SQLite', 'Gemini API', 'Ollama'],
    githubUrl: 'https://github.com/rajeevkumar-05/ForgeWeb',
    links: [],
    image: {
      src: forgewebShot,
      alt: 'ForgeWeb plan for a library website, marked “Approval required”, with two requirements and the proposed frontend, backend, data and security.',
      width: 1280,
      height: 784,
      caption: 'The plan ForgeWeb asks you to approve before it writes code',
    },
  },
  {
    id: 'codelens',
    name: 'CodeLens',
    category: 'AI code review, developer tools, software engineering',
    featured: true,
    summary: 'Reviews a pull request for bugs, security holes and quality problems, then checks its own findings before it shows them to you.',
    highlights: [
      '61 review rules, split across seven specialised reviewers',
      'Taint tracking that follows untrusted data through JavaScript and TypeScript',
      'An import graph that shows how far a change can reach',
      'A merge risk score from 0 to 100, with every part of the sum shown',
      'Optional AI review, where each finding must quote the code and survive a second check',
    ],
    problem:
      'Automatic reviews are easy to ignore when many of their warnings are wrong. And a dangerous line can look harmless, because the untrusted input came in through another function.',
    steps: [
      'You paste a pull request link. No sign-up or API key is needed.',
      'The rules read the parsed code and follow request data from where it enters to where it does harm.',
      'Every finding must quote the line it is about. If the quote is not in the change, the finding is thrown out.',
      'With your own API key, an AI model reviews the change too, and a second pass tries to prove each of its findings wrong.',
      'Fixed rules decide the verdict, so a model cannot approve a critical problem.',
    ],
    note: 'The idea and several features are inspired by VeriForge. The code was written from scratch, with help from Claude.',
    technologies: ['TypeScript', 'Next.js', 'Babel parser', 'Anthropic API', 'Vitest', 'GitHub Actions'],
    githubUrl: 'https://github.com/rajeevkumar-05/CodeLens',
    links: [{ label: 'Live demo', href: 'https://codelens-pied.vercel.app' }],
    demo: 'code',
    image: {
      src: codelensShot,
      alt: 'CodeLens report for a sample change: “Changes needed”, eight findings, what to fix first, and a merge risk of 61 out of 100.',
      width: 1280,
      height: 800,
      caption: 'A real report, for a sample change with planted bugs',
    },
  },
  {
    id: 'legacyguard',
    name: 'LegacyGuard',
    category: 'Systems engineering, cybersecurity, QNX',
    summary: 'Protects old medical and industrial devices that can no longer be updated. It sits between the device and the network, and stops unsafe commands.',
    highlights: [
      'Written in C for QNX OS 8.0, as separate processes that pass messages',
      'A safety envelope checks every change against the physics of the device',
      'Least privilege: each process gives up the rights it does not need',
      'An independent watchdog undoes unsafe changes, and every decision is logged',
      'Five device profiles, and plugins that cannot get around the guard',
    ],
    problem:
      'Old device controllers obey any command that reaches them. In November 2026, attackers used a remote-monitoring tool to set blood-plasma freezers to 110 °C. A firewall would have let that through, because the tool was allowed to connect.',
    steps: [
      'Every network command becomes a request to the guard, the only process allowed to touch the device.',
      'The guard checks the request against the physics of the device: safe range, size of the change and how often it changes.',
      'Changes close to the limit wait until someone at the freezer confirms them.',
      'A separate watchdog reads the device four times a second and undoes changes made behind the guard’s back.',
    ],
    note: 'A hackathon prototype, tested on QNX 8.0 in an emulator with a simulated freezer.',
    technologies: ['C', 'QNX 8.0', 'Modbus', 'Message passing', 'Security policies'],
    githubUrl: 'https://github.com/rajeevkumar-05/legacyguard',
    links: [
      { label: 'Watch the video', href: 'https://youtu.be/UopHlDcLVDA' },
      { label: 'Interactive course', href: 'https://rajeevkumar-05.github.io/legacyguard/academy/' },
    ],
    demo: 'guard',
    image: {
      src: legacyguardShot,
      alt: 'LegacyGuard dashboard: the freezer at −32.3 °C, a 110 °C command marked Rejected, and an audit log of blocked attacks.',
      width: 1280,
      height: 918,
      caption: 'The real dashboard after a replayed attack',
    },
  },
  {
    id: 'talkbridge-ai',
    name: 'TalkBridge AI',
    category: 'AI, real-time communication, full-stack development',
    summary: 'Voice calls across languages. Each person speaks their own language, and the other one gets a translated voice and live subtitles.',
    highlights: [
      'Translates between English, Hindi and Kannada',
      'Speech recognition, neural translation and neural text-to-speech',
      'Live subtitles, with a pronunciation guide for Kannada',
      'FastAPI backend, with both callers connected over WebSockets',
    ],
    problem: 'Two people who do not share a language cannot simply call each other.',
    steps: [
      'Two callers join the same room and each choose a language.',
      'Speech becomes text while the person is still talking, and the other side sees it as subtitles.',
      'A translation model converts the finished sentence, and a neural voice reads it out.',
      'The server passes the translated text and voice to the other caller over a WebSocket.',
    ],
    role: 'I redesigned the call screen, with live subtitles, clearer status and keyboard and screen-reader support.',
    note: 'Team project.',
    technologies: ['Python', 'FastAPI', 'WebSockets', 'Web Speech API', 'Whisper', 'MarianMT'],
    githubUrl: 'https://github.com/rajeevkumar-05/realtime-voice-translation-calls',
    links: [],
    image: {
      src: talkbridgeShot,
      alt: 'TalkBridge AI call in progress: an English sentence with its Kannada translation as live subtitles, and a pronunciation guide.',
      width: 1024,
      height: 458,
      caption: 'A live call, translated from English to Kannada',
    },
  },
  {
    id: 'same-heartbeat',
    name: 'Same Heartbeat',
    category: 'Machine learning, healthcare technology, data science',
    summary: 'Shows how the choice of QT correction formula, not the patient, can decide who joins a clinical trial.',
    highlights: [
      'Compares the Bazett and Fridericia formulas on 21,666 real ECG recordings',
      'Fixed rules and a machine-learning classifier read the rules of 9,809 cancer trials',
      'Checks any trial by its ID, or a screening log, for results that depend on the formula',
      'An interactive Streamlit dashboard',
    ],
    problem:
      'Before a trial, a heart measurement called QTc must be under a limit. Several formulas calculate it and they disagree, yet many trial rules never say which one to use. The same patient can be accepted at one hospital and refused at another.',
    steps: [
      'Recalculates QTc with four formulas on real heart recordings and counts whose result flips.',
      'Reads the rules of cancer trials twice, with fixed rules and with a trained classifier, and sends disagreements to a person.',
      'Lets trial teams check any trial by its ID, or upload a screening log to find patients at risk of a wrong decision.',
    ],
    note: 'A research and decision-support prototype. It is not a medical device and does not diagnose anyone. Built during GenHacks 2026, with help from Claude.',
    technologies: ['Python', 'pandas', 'scikit-learn', 'Streamlit', 'Altair'],
    githubUrl: 'https://github.com/rajeevkumar-05/same-heartbeat',
    links: [{ label: 'Live demo', href: 'https://same-heartbeat.streamlit.app/' }],
    demo: 'qtc',
    image: {
      src: sameHeartbeatShot,
      alt: 'Same Heartbeat overview: 10.6% of ECGs get two answers, and 43.4% of trials with a limit never name the formula.',
      width: 1280,
      height: 800,
      caption: 'The live app’s overview page',
    },
  },
];

export const caseStudies: Project[] = [
  {
    id: 'vigil',
    name: 'Vigil',
    summary: 'Turns a trapped person’s phone into a Bluetooth beacon that rescuers can find when the mobile network is down.',
    context: 'Android app, built for Code for Change',
    problem:
      'After an earthquake or flood, mobile networks often fail just when people need to be found. Vigil works in Airplane Mode, with only Bluetooth turned on.',
    steps: [
      'The trapped person’s phone packs battery, movement and injuries into 5 bytes and broadcasts them over Bluetooth.',
      'Rescuers’ phones list everyone nearby, most urgent first, and estimate the distance from signal strength.',
      'A rescuer can make the phone ring at full volume. The command is signed, so nobody else can trigger it or replay it.',
    ],
    role: 'I wrote the Android app.',
    note: 'Working prototype. The signing keys are test keys built into the app.',
    technologies: ['Kotlin', 'Jetpack Compose', 'Bluetooth LE', 'ECDSA P-256', 'Kalman filter'],
    githubUrl: 'https://github.com/rajeevkumar-05/vigil',
    links: [],
    demo: 'beacon',
  },
  {
    id: 'shapein3d',
    name: 'ShapeIn3D',
    summary: 'Builds 3D-printable parts and proves they fit before anyone spends hours printing them.',
    context: 'Team project, Python SDK',
    problem: 'A printed part that does not fit wastes the whole print. Most tools only show you that after it is finished.',
    steps: [
      'A design is compiled into a fixed plan of operations. Generated code is never run.',
      'The plan builds the geometry, with identical results on Windows, Linux and macOS.',
      'Nine checks run on every part, from wall thickness to collisions with the real object it has to hold.',
      'Only a part that passes them, and that a person approves, can be exported for printing.',
    ],
    role: 'I built the SDK core (geometry, compiler, executor, verification and exporters), the cross-platform tests and the documentation. The nine-rule part checker and the two apps built on the SDK are by G-Ved.',
    technologies: ['Python', 'Pydantic', 'pytest', 'Hypothesis', 'GitHub Actions'],
    githubUrl: 'https://github.com/rajeevkumar-05/ShapeIn3D',
    links: [{ label: 'Run it in Codespaces', href: 'https://codespaces.new/rajeevkumar-05/ShapeIn3D' }],
    image: {
      src: shapein3dShot,
      alt: 'A 3D robot car in the Mold & Magic app, next to its nine checks, marked “Passes every check”.',
      width: 1280,
      height: 826,
      caption: 'A robot car body passing every check in Mold & Magic, an app built on the SDK',
    },
  },
  {
    id: 'hidden-clause-finder',
    name: 'Hidden Clause Finder',
    summary: 'Checks a new vendor contract against the promises you already made, before you sign it.',
    context: 'Team project, runs offline',
    problem:
      'The worst contract traps are spread over several documents: a promise in one, and a clause that breaks it in another. Small companies sign them because nobody reads all the contracts side by side.',
    steps: [
      'A free AI model on your own laptop reads each contract. Every clause it reports must quote the contract word for word, or it is rejected.',
      'The clauses go into a graph of who passes data to whom.',
      'Fixed rules, not AI, search the graph for paths that break a promise.',
      'You decide on every finding. Only then does it draft an email, and it never sends anything itself.',
    ],
    note: 'Decision support, not legal advice. Code written with help from Claude Code.',
    technologies: ['Python', 'Ollama', 'Qwen3', 'Cypher', 'Graph database', 'Streamlit'],
    githubUrl: 'https://github.com/rajeevkumar-05/hidden-clause-finder',
    links: [],
    demo: 'contract',
    image: {
      src: hiddenClauseShot,
      alt: 'Hidden Clause Finder data-flow graph: four chains from a client to vendors, with a US sub-processor marked in red.',
      width: 1280,
      height: 800,
      caption: 'The app’s graph for the same sample contracts',
    },
  },
  {
    id: 'typeforge-ai',
    name: 'TypeForge AI',
    summary: 'Typing practice with accounts, progress history and leaderboards.',
    context: 'Solo project, live app',
    problem: 'Practice is easier to keep up when you can see progress, so TypeForge saves every result and shows it over time.',
    steps: [
      'A typing engine tracks every character and updates speed and accuracy live, in nine test modes.',
      'An Express API saves each result for signed-in users.',
      'MongoDB turns those results into streaks, a yearly heatmap and daily to all-time leaderboards.',
    ],
    note: 'The API runs on a free server and can take about a minute to wake up.',
    technologies: ['TypeScript', 'React', 'Express', 'MongoDB', 'JWT', 'Google OAuth'],
    githubUrl: 'https://github.com/rajeevkumar-05/typeforge-ai',
    links: [{ label: 'Live demo', href: 'https://typeforge-ai-frontend.vercel.app' }],
    demo: 'typing',
    image: {
      src: typeforgeShot,
      alt: 'TypeForge AI typing test with controls for punctuation, numbers, time, words and zen mode above a block of practice words.',
      width: 1200,
      height: 750,
      caption: 'The full typing test in TypeForge',
    },
  },
];

export const moreProjects: Project[] = [
  {
    id: 'medicine-explorer',
    name: 'Medicine Explorer',
    summary: 'Search and compare Indian medicine brands by name, ingredient or maker.',
    context: 'Solo project',
    steps: [
      'The catalogue is loaded into SQLite with a full-text search index.',
      'Name matching tolerates typos, and you can also search by voice or a photo of the pack.',
      'Records open side by side, with US drug-label references where available.',
    ],
    note: 'For learning, not medical advice.',
    technologies: ['Python', 'Streamlit', 'FastAPI', 'SQLite', 'Docker'],
    githubUrl: 'https://github.com/rajeevkumar-05/Drug-Side-Effect-Risk-Predictor',
    links: [],
    image: {
      src: medicineExplorerShot,
      alt: 'Medicine Explorer home screen with catalogue search by medicine, ingredient or manufacturer.',
      width: 1280,
      height: 800,
    },
  },
  {
    id: 'finora',
    name: 'Finora',
    summary: 'A private budget tracker that keeps all your data on your own computer.',
    context: 'Runs on your own computer',
    steps: [
      'You record income and expenses. Amounts are stored as whole paise, so rounding never drifts.',
      'Daily, monthly and category limits show an alert inside the app.',
      'A purchase advisor checks a price against your balance and budget before you buy.',
    ],
    technologies: ['Python', 'SQLite', 'JavaScript', 'HTML and CSS'],
    githubUrl: 'https://github.com/rajeevkumar-05/Finora',
    links: [],
    image: {
      src: finoraShot,
      alt: 'Finora dashboard with sample data: balance, income, expenses, recent transactions and spending by category.',
      width: 1280,
      height: 800,
    },
  },
];

export const smallerBuilds: Project[] = [
  {
    id: 'farmquest',
    name: 'FarmQuest',
    summary: 'A farming game that rewards sustainable habits.',
    steps: ['Farmers complete challenges, join guilds, trade in a marketplace and ask an AI crop advisor, in English, Hindi or Kannada.'],
    technologies: ['React', 'Express', 'MongoDB', 'Gemini API'],
    githubUrl: 'https://github.com/rajeevkumar-05/farmquest',
    links: [{ label: 'Live demo', href: 'https://farmquest-psi.vercel.app' }],
  },
  {
    id: 'project-board',
    name: 'Project management board',
    summary: 'A small Trello-style board for teams.',
    steps: ['Members share projects, move tasks from to-do to done, and discuss each task in comments. Sign-in uses JSON Web Tokens.'],
    technologies: ['React', 'Express', 'MongoDB', 'JWT'],
    githubUrl: 'https://github.com/rajeevkumar-05/CodeAlpha_Project_Management_Tool',
    links: [],
  },
  {
    id: 'store',
    name: 'Online store',
    summary: 'A shop with a cart, checkout and admin panel.',
    steps: ['Prices and stock are checked on the server at checkout, so a changed cart cannot change the bill. Admins manage products and orders.'],
    technologies: ['React', 'Express', 'MongoDB', 'JWT'],
    githubUrl: 'https://github.com/rajeevkumar-05/CodeAlpha_Ecommerce_Store',
    links: [],
  },
  {
    id: 'drone-dashboard',
    name: 'Drone detection dashboard',
    summary: 'A local web page for a drone-detecting vision model.',
    steps: ['Upload a video and it tracks each drone and draws a heatmap of where they flew.'],
    role: 'I built the Flask dashboard and local runner. The trained YOLOv11x model is by doguilmak.',
    technologies: ['Python', 'Flask', 'OpenCV', 'YOLOv11x'],
    githubUrl: 'https://github.com/RajeevKumar45/drone-detection-tracking-yolov11x',
    links: [],
  },
];

const allProjects: Project[] = [...majorProjects, ...caseStudies, ...moreProjects, ...smallerBuilds];

export function findProject(id: string): Project | undefined {
  return allProjects.find((project) => project.id === id);
}
