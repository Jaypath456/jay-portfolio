// Content for the Projects and Technical Competencies sections.
// Keep claims here consistent with public/resume.pdf and the chat knowledge base
// in app/api/chat/context.ts.

export type Domain = 'backend' | 'ai' | 'devtools';

export const DOMAIN_LABELS: Record<Domain, string> = {
  backend: 'Backend & Systems',
  ai: 'AI & ML',
  devtools: 'Developer Tools',
};

export interface Project {
  id: string;
  title: string;
  icon: string;
  /** Display date, for example "Oct 2026". */
  date: string;
  /** Sort key as YYYY-MM. Views are ordered newest first. */
  sortKey: string;
  domains: Domain[];
  featured: boolean;
  /** Short summary of what it is (and my part where documented). */
  summary: string;
  /** One supported result. */
  result: string;
  /** Essential qualifications such as team size, simulated data or local-only tests. */
  context: string;
  tags: string[];
  /** Tags that get the accent treatment. */
  highlightTags?: string[];
  /** Supporting implementation details for the "Technical details" disclosure. */
  details: string[];
  /** Public repository. Leave undefined when there is no public link. */
  repo?: string;
  repoLabel?: string;
  /** Shown instead of a link when there is no public repository. */
  repoNote?: string;
}

export const projects: Project[] = [
  {
    id: 'triage',
    title: 'Triage Incident Agent',
    icon: 'TRI',
    date: 'Nov 2026',
    sortKey: '2026-11',
    domains: ['ai', 'devtools'],
    featured: true,
    summary:
      'An Agentic AI system that drafts incident reports from logs, metrics and runbooks for a person to review.',
    result: 'Checks cited evidence IDs and blocks forbidden actions.',
    context: 'Capstone project · Synthetic incidents',
    tags: ['Agentic AI', 'Python', 'LangGraph', 'Pydantic', 'Tool Calling', 'pytest'],
    highlightTags: ['Agentic AI'],
    details: [
      'Python and LangGraph agent that reads incident logs, metrics and runbooks before drafting a report.',
      'Each run is capped at six model attempts and seven tool attempts.',
      'Covers four incident types.',
      'Can return an inconclusive report when the evidence is thin.',
      'Human review is required for every report.',
    ],
    repoNote: 'Source link not available',
  },
  {
    id: 'ledgerflow',
    title: 'LedgerFlow: Payments Backend & Double-Entry Ledger',
    icon: 'LDG',
    date: 'Oct 2026',
    sortKey: '2026-10',
    domains: ['backend'],
    featured: true,
    summary:
      'A personal payments backend. Two Spring Boot services record payments in a PostgreSQL double-entry ledger through Kafka, with safeguards for retries and overlapping requests.',
    result: '84 tests pass on real PostgreSQL and Kafka.',
    context: 'Local tests and measurements only',
    tags: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Docker Compose'],
    details: [
      'A retry key is saved with the payment and its event in one database transaction.',
      'Services reading Kafka messages drop repeated messages.',
      'Account locks protect balances when requests overlap.',
      'Six SQL data checks run after end-to-end smoke runs and fault-injection runs. They cover balanced books, payments posted once and no balances below zero.',
      'One load-test ramp sustained about 1,200 payments per second on a single laptop.',
    ],
    repo: 'https://github.com/Jaypath456/ledgerFlow',
  },
  {
    id: 'goingonce',
    title: 'GoingOnce: Multi-Agent Car Marketplace',
    icon: 'AGT',
    date: 'Oct 2026',
    sortKey: '2026-10',
    domains: ['ai'],
    featured: true,
    summary:
      'A car marketplace prototype with four agents for buying, selling, negotiation and fleet planning. I worked mainly on the Negotiate and Fleet agents and the interfaces.',
    result:
      'Won 1st place in the ACV Auctions + Copart challenge at UB\u2019s AI for Good Hackathon.',
    context: 'Team of 4 · Simulated data',
    tags: ['Python', 'LangGraph', 'Claude API', 'Multi-Agent Systems', 'React'],
    details: [
      'A person approves key actions before any simulated bid or listing.',
      'Built with Python, LangGraph and the Claude API.',
      'Streamlit and React interfaces.',
    ],
    repo: 'https://github.com/raunakpandey1/goingonce',
    repoLabel: 'View team repository',
  },
  {
    id: 'ripple',
    title: 'RIPPLE: Change-Impact Analysis for Python',
    icon: 'RPL',
    date: 'Aug 2026',
    sortKey: '2026-08',
    domains: ['devtools', 'ai'],
    featured: true,
    summary:
      'An Agentic AI developer tool that predicts which files and tests a code change could affect. It then checks the prediction against the real Git diff.',
    result: '856 offline tests pass with 6 skipped.',
    context: 'Personal project · Python repositories only',
    tags: ['Agentic AI', 'Python', 'Static Analysis', 'Git', 'Pydantic', 'pytest'],
    highlightTags: ['Agentic AI'],
    details: [
      'Python runs seven analysis tools and rejects missing or fabricated evidence.',
      'Runs without executing the target code.',
      'Investigation is limited to 25 tool calls.',
      'Diff checks flag missing tests, unrelated edits and callers left behind after signature changes.',
    ],
    repo: 'https://github.com/Jaypath456/ripple',
  },
  {
    id: 'resume-pipeline',
    title: 'Resume & Cover Letter Automation',
    icon: 'LLM',
    date: 'Jul 2026',
    sortKey: '2026-07',
    domains: ['ai'],
    featured: false,
    summary:
      'Generates tailored resumes and cover letters from job descriptions with a separate fit assessment. Python rejects unsupported claims.',
    result: 'Three AI workers write in parallel and cut typical runtime by about 73%.',
    context: 'Open source',
    tags: ['Python', 'LLMs', 'pytest', 'Concurrency', 'LaTeX'],
    details: [
      'Numbers are checked against source evidence.',
      'The generated PDF layout is verified.',
      '2,500+ automated tests.',
    ],
    repo: 'https://github.com/Jaypath456/llm-resume-pipeline',
  },
  {
    id: 'pintos',
    title: 'Pintos OS: User Programs',
    icon: '⚙️',
    date: 'May 2026',
    sortKey: '2026-05',
    domains: ['backend'],
    featured: false,
    summary:
      'The user-programs layer of Pintos, a teaching operating system in C. I implemented process startup, argument passing, parent-child waiting and 13 system calls.',
    result: 'All 80 project tests pass.',
    context: 'Academic project (CSE 521)',
    tags: ['C', 'Kernel', 'Syscalls', 'Synchronization'],
    details: [
      'Locks and memory checks protect shared state and user memory.',
      'Each process supports up to 128 open files.',
    ],
    repoNote: 'Course repository is private',
  },
  {
    id: 'gnn-fraud',
    title: 'Fraud Detection with Graph Neural Networks',
    icon: 'GNN',
    date: 'Apr 2026',
    sortKey: '2026-04',
    domains: ['ai'],
    featured: false,
    summary:
      'A GraphSAGE fraud model that links transactions sharing card, address or email details.',
    result:
      '0.9259 ROC-AUC on 590,000+ IEEE-CIS transactions against about 0.858 for an MLP baseline.',
    context: 'Academic project',
    tags: ['PyTorch', 'GraphSAGE', 'Graph Neural Networks', 'Python'],
    details: [
      'Focal loss and threshold tuning handle a class imbalance of about 27.6 to 1.',
      'About 0.988 AUC on the separate Elliptic dataset.',
    ],
    repo: 'https://github.com/Jaypath456/gnn-fraud-detection',
  },
  {
    id: 'launchops',
    title: 'LaunchOps: Employee Onboarding Workflows',
    icon: 'OPS',
    date: 'Mar 2026',
    sortKey: '2026-03',
    domains: ['backend'],
    featured: false,
    summary:
      'An onboarding platform with role-based tasks for HR, IT, managers and employees.',
    result: '126 backend tests and 47 frontend tests pass.',
    context: 'Personal project · External services simulated',
    tags: ['Django', 'React', 'TypeScript', 'MongoDB', 'Go'],
    details: [
      '20 tasks. Roles, prerequisites and evidence checks control completion.',
      'Worker retries avoid creating duplicate accounts in simulated services.',
      'Three local crash campaigns kept data checks intact. Failed jobs are flagged for IT review.',
      'A 20-attempt stress test on one task completed it once.',
    ],
    repo: 'https://github.com/Jaypath456/LaunchOps',
  },
];

// ─── Technical competencies ───────────────────────────────────────────────────

export interface TechCategory {
  category: string;
  icon: string;
  items: { name: string }[];
}

const items = (...names: string[]) => names.map(name => ({ name }));

export const techStack: TechCategory[] = [
  {
    category: 'Programming Languages',
    icon: '</>',
    items: items('Python', 'Java', 'TypeScript', 'JavaScript', 'SQL', 'Go', 'C'),
  },
  {
    category: 'Databases & Data Stores',
    icon: 'DB',
    items: items('PostgreSQL', 'MongoDB', 'Redis', 'MySQL'),
  },
  {
    category: 'ML & AI',
    icon: 'AI',
    items: items(
      'Agentic AI',
      'LangGraph',
      'Tool Calling',
      'LLM APIs',
      'OCR & LLM Pipelines',
      'PyTorch',
      'Graph Neural Networks',
    ),
  },
  {
    category: 'Backend & Systems',
    icon: 'API',
    items: items(
      'REST APIs',
      'Apache Kafka',
      'Event-Driven Design',
      'Idempotency',
      'Concurrency Control',
      'WebSockets',
      'ETL Pipelines',
      'Schema Validation (Pydantic)',
    ),
  },
  {
    category: 'Frameworks & UI',
    icon: 'UI',
    items: items('Django', 'Spring Boot', 'React'),
  },
  {
    category: 'Software Engineering',
    icon: 'SWE',
    items: items('Git', 'Static Analysis', 'Agile / Scrum'),
  },
  {
    category: 'Testing & Reliability',
    icon: 'QA',
    items: items(
      'pytest',
      'JUnit 5',
      'Testcontainers',
      'Integration Testing',
      'Chaos & Fault Injection',
      'Load Testing',
    ),
  },
  {
    category: 'Cloud & DevOps',
    icon: 'OPS',
    items: items(
      'AWS (EC2, RDS, VPC)',
      'Docker',
      'Docker Compose',
      'GitHub Actions',
      'Kubernetes',
    ),
  },
];
