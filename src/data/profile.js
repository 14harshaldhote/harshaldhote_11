// All site content lives here. Update this file to change what the portfolio says.

export const profile = {
  name: 'Harshal Dhote',
  firstName: 'Harshal',
  role: 'Software Engineer',
  location: 'Pune, India',
  tagline: 'I build backend systems that hold up to an audit.',
  intro:
    'Most of my work is Java and Spring Boot for banks and other regulated businesses: approval chains, permissions, audit trails and the background jobs that keep documents moving. I like the parts of software people only notice when they break, and making sure they don’t.',
  email: 'dhoteh020@gmail.com',
  github: { handle: '14harshaldhote', url: 'https://github.com/14harshaldhote' },
  linkedin: { handle: 'harshal-dhote', url: 'https://www.linkedin.com/in/harshal-dhote-6929b7211/' },
  resume: '/Harshal_Dhote_Resume.pdf',
};

export const currentJob = {
  role: 'Software Engineer',
  company: 'Ardur Technology',
  since: 'April 2024',
  location: 'Pune',
};

// Selected work. `diagram` picks a figure from src/components/diagrams (leave it out for text only).
export const work = [
  {
    tag: 'Personal project · Quant engineering',
    title: 'Track the index, keep the tax',
    summary:
      'My first step into quant engineering, the field I want to grow in. A tax-aware portfolio rebalancer that keeps a portfolio close to its index while paying as little tax as possible. It picks which shares to sell lot by lot, harvests losses, follows the wash-sale rule across every account in a household, and books nothing until a second person approves.',
    highlights: [
      'One convex optimizer weighs drift from the index against tax on every lot',
      'A backtest on simulated prices reports tax saved before and after selling everything: 4.3% and 0.9% a year',
      'Four-eyes approval, a pre-trade checklist and a hash-chained audit log',
    ],
    stack: ['Java', 'Spring Boot', 'Python', 'FastAPI', 'cvxpy', 'PostgreSQL', 'Redis', 'React'],
    link: { label: 'Source on GitHub', url: 'https://github.com/14harshaldhote/Tax-Aware-Portfolio-Rebalancer' },
    post: { label: 'How I built it', url: '/blog/tax-aware-rebalancer/' },
    diagram: 'frontier',
    figure: 1,
    caption: 'each lot’s gain or loss goes into the optimizer, and λ picks a point between tracking the index and saving tax',
  },
  {
    tag: 'At work · Banking',
    title: 'Approvals a bank can trust',
    summary:
      'Banks don’t let one person move money. I built the Spring Boot services behind customer onboarding, credit processing and transaction approvals, where a request climbs through up to six checker levels, each with its own permissions, before it goes through.',
    highlights: [
      'Maker and checker routing across six authorization levels',
      'Every state change recorded, so auditors can replay any decision',
      'Slow approval and reporting queries rewritten to answer in under a second',
    ],
    stack: ['Java', 'Spring Boot', 'MySQL'],
    diagram: 'approval',
    figure: 2,
    caption: 'a request climbing six checker levels, every step written to the audit log',
  },
  {
    tag: 'At work · Automation',
    title: 'Document review in minutes, not hours',
    summary:
      'Reviewers were spending one to two hours on every document. I wrote a Python rule engine, a decision tree of 150+ business rules, that does the first pass, and gave operators a way to correct it whenever it gets something wrong.',
    highlights: [
      'Review time down to 10 to 20 minutes per document',
      'Operator corrections feed straight back into the rules',
      'Long jobs pick up where they failed instead of starting over',
    ],
    stack: ['Python', 'Java', 'MySQL'],
    diagram: 'rules',
    figure: 3,
    caption: 'rules make the first call; people correct it, and the rules learn',
  },
  {
    tag: 'Project · 2024',
    title: 'Garage Management CRM',
    summary:
      'A CRM for running a garage: job cards, inventory and billing. Built so that 50+ garages can share one system without ever seeing each other’s data.',
    highlights: [
      'Tenant isolation enforced at the query layer, not left to the UI',
      'Payment retries and webhook reconciliation, so nobody is charged twice',
      'Lookups under a second with Redis caching, secured with JWT, OAuth2 and roles',
    ],
    stack: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'AWS'],
    diagram: 'tenants',
    figure: 4,
    caption: 'every garage gets its own lane down to its own rows',
  },
  {
    tag: 'Project · 2025',
    title: 'Product Importer',
    summary:
      'Upload a CSV with half a million products and watch it import live. Celery workers do the heavy lifting in the background, so nothing times out, and progress streams straight back to the browser.',
    highlights: [
      'Safe to run again: idempotent upserts, SKUs matched regardless of case',
      'Live progress streamed straight to the browser',
      'Filtering, bulk actions and webhooks for product changes',
    ],
    stack: ['Django', 'Celery', 'Redis', 'PostgreSQL'],
    link: { label: 'Source on GitHub', url: 'https://github.com/14harshaldhote/fulFil' },
    diagram: 'import',
    figure: 5,
    caption: 'rows queued, crunched by workers, progress streamed back',
  },
  {
    tag: 'Project · 2026',
    title: 'LotusLab',
    summary:
      'A lotus pond that lives on real weather. It pulls hourly rain, sun and heat for any place, works out how much water the pond gains and loses every hour, and grows the lotus to match. A time slider then moves through months of it instantly.',
    highlights: [
      'Every litre booked in a ledger; the water balance closes to 1e-13 m³',
      'Slider seeks any minute in constant time, about 5 µs a frame',
      'A year of hourly simulation in 37 ms, with no database',
    ],
    stack: ['Python', 'FastAPI', 'NumPy', 'React', 'TypeScript', 'D3'],
    link: { label: 'Source on GitHub', url: 'https://github.com/14harshaldhote/LotusLab' },
    post: { label: 'How I built it', url: '/blog/lotuslab/' },
    diagram: 'pond',
    figure: 6,
    caption: 'rain and runoff in, evaporation, seepage and overflow out, every hour',
  },
];

export const otherWork = [
  {
    title: 'Chest CT cancer classifier',
    description:
      'A VGG16 model that tells adenocarcinoma from normal CT slices, with a DVC pipeline, MLflow tracking, Grad-CAM explanations and a FastAPI service.',
    year: '2026',
    link: { label: 'Read the story', url: '/blog/chest-ct-classifier/', internal: true },
  },
  {
    title: 'ShopSpring',
    description: 'An online store with a Spring Boot API, a React front end and accounts secured with JWT.',
    year: '2024',
    link: { label: 'GitHub', url: 'https://github.com/14harshaldhote/ShopSpring-JWT-React-MySQL' },
  },
  {
    title: 'Crop disease detection',
    description:
      'A YOLOv5 model that spots crop diseases in the field, running on a Raspberry Pi 4. Published at ICPCSN 2023.',
    year: '2023',
    link: { label: 'IEEE paper', url: 'https://ieeexplore.ieee.org/document/10266199' },
  },
];

export const about = [
  'I’m a software engineer in Pune. I studied in Nagpur, first a diploma in Computer Technology and then a B.Tech in Computer Science, and did CDAC’s PG Diploma in Advanced Computing before moving into backend work.',
  'These days I spend most of my time on the parts of a system that have to be right: who is allowed to do what, what happens when a job fails halfway, and why a query is slower than it should be.',
  'Outside of that I’m drawn to AI and machine learning, cloud infrastructure and IoT. One of my earlier projects put a crop disease detection model on a Raspberry Pi and became a paper published by IEEE.',
];

export const toolkit = [
  { group: 'Main stack', items: ['Java', 'Spring Boot', 'MySQL', 'SQL'] },
  { group: 'Also use', items: ['Python', 'FastAPI', 'Django', 'Redis', 'Celery', 'REST APIs'] },
  { group: 'Security', items: ['RBAC', 'JWT', 'OAuth2'] },
  { group: 'Have worked with', items: ['PostgreSQL', 'Docker', 'AWS', 'React', 'Tesseract OCR', 'OpenCV'] },
];

export const education = [
  { school: 'Centre for Development of Advanced Computing (CDAC)', degree: 'PG Diploma in Advanced Computing' },
  { school: 'G H Raisoni College of Engineering', degree: 'B.Tech., Computer Science' },
  { school: 'Shri Datta Meghe Polytechnic', degree: 'Diploma in Computer Technology' },
];
