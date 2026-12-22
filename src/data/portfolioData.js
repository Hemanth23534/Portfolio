import { assetUrl } from '../utils/assetUrl';

/**
 * Centralized portfolio content for Addagada Hemanth.
 * NOTE: Starter showcase entries are structured as ready-to-customize placeholders.
 * Replace project URLs, credential IDs, employer names, and contact endpoints with your verified details.
 */

export const PROFILE = {
  name: 'Addagada Hemanth',
  shortName: 'AH',
  role: 'SAP & Cloud Certified Developer',
  roles: [
    'CSE Student · Flutter & Cloud Developer',
  ],
  tagline: 'Building scalable web, mobile, and enterprise solutions.',
  summary:
    'Computer Science and Engineering student with experience building responsive websites and automating IT service requests in ServiceNow. Seeking an entry-level role in web development or technical support.',
  location: 'Guntur, Andhra Pradesh, India',
  timezone: 'IST (UTC+5:30)',
  availability: 'Open to Software Engineer & SAP/Cloud Roles',
  email: 'hemanthbhasker28@gmail.com',
  phone: '+91 7842854984',
  avatarPath: assetUrl('assets/avatar-3d.png'),
  portraitPath: assetUrl('assets/portrait-cutout.png'),
  headshotPath: assetUrl('assets/headshot.png'),
  resumePath: assetUrl('assets/Addagada_Hemanth_Resume.pdf'),
  socials: {
    github: 'https://github.com/Hemanth23534',
    linkedin: 'https://linkedin.com/in/addagada-hemanth-342061299',
  },
  floatingBadges: [
    { label: 'SAP Joule AI', accent: 'cyan', position: 'top-left' },
    { label: 'AWS Cloud', accent: 'violet', position: 'top-right' },
    { label: 'ServiceNow', accent: 'violet', position: 'bottom-left' },
    { label: 'Flutter', accent: 'cyan', position: 'bottom-right' },
  ],
  stats: [
    { label: 'Global Certs', value: '05 Certified', accent: 'cyan' },
    { label: 'Enterprise Track', value: 'SAP · AWS · SN', accent: 'violet' },
    { label: 'Mobile & Web', value: 'Flutter + React', accent: 'cyan' },
    { label: '3D Experience', value: '60fps WebGL', accent: 'violet' },
  ],
  pillars: [
    {
      title: 'Frontend & Motion Engineering',
      description:
        'Accessible React interfaces tuned with GPU-composited Framer Motion transitions, design systems, and crisp typography.',
      stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    },
    {
      title: 'Real-Time 3D & Graphics',
      description:
        'Lightweight React Three Fiber scenes with custom lighting rigs, pointer parallax, instanced particles, and graceful fallbacks.',
      stack: ['Three.js', 'React Three Fiber', 'Drei', 'GLSL'],
    },
    {
      title: 'APIs & Cloud Architecture',
      description:
        'Scalable Node.js and Python services backed by relational caches, container pipelines, and observability from day one.',
      stack: ['Node.js', 'PostgreSQL', 'Docker', 'AWS'],
    },
  ],
};

export const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: '3D Showcase', path: '/#showcase' },
  { label: 'Projects', path: '/projects' },
  { label: 'Certifications', path: '/certifications' },
  { label: 'Experience', path: '/experience' },
  { label: 'Contact', path: '/contact' },
];

export const PROJECT_CATEGORIES = ['All', 'Full-Stack & AI', 'Enterprise', 'Web Frontend'];

export const PROJECTS = [
  {
    id: 'trustvault',
    indexLabel: '01',
    shortTitle: 'TRUSTVAULT',
    title: 'TrustVault — Secure Document Sharing with Tamper-Evident Audit Trails',
    shortName: 'TrustVault',
    subtitle: 'Multi-Tenant Security & Audit Platform',
    category: 'Full-Stack & AI',
    year: '2026',
    status: 'Live',
    accent: 'cyan',
    summary:
      'Document-sharing app with expiring links, immediate access revocation, and access/share audit log, deployed on Render with MySQL.',
    highlights: [
      'Expiring share links with immediate access revocation after sharing.',
      'Access and share audit log for full document visibility.',
      'Deployed live on Render backed by a MySQL database.',
    ],
    tech: ['Node.js', 'MySQL', 'Render', 'Audit Logs', 'GitHub'],
    liveUrl: 'https://trustvault-app-1i2l.onrender.com/',
    repoUrl: 'https://github.com/Hemanth23534/trustvault',
  },
  {
    id: 'transpo',
    indexLabel: '02',
    shortTitle: 'TRANSPO',
    title: 'Transpo — Commercial & Multi-Vehicle Fleet Rental Platform',
    shortName: 'Transpo',
    subtitle: 'On-Demand Fleet & Heavy Machinery Booking',
    category: 'Web Frontend',
    year: '2025',
    status: 'Live',
    accent: 'violet',
    summary:
      'Responsive HTML5, CSS3, JS rental site with capacity, price & availability filtering, plus a validated booking form calculating costs, deposits, and multi-day discounts.',
    highlights: [
      'Filter vehicles and equipment by capacity, price, and availability.',
      'Validated booking form calculating rental costs, deposits, and multi-day discounts.',
      'Responsive layout built with clean HTML5, CSS3, and JavaScript.',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
    liveUrl: 'https://hemanth23534.github.io/Transpo/',
    repoUrl: 'https://github.com/Hemanth23534/Transpo',
  },
  {
    id: 'servicenow-network',
    indexLabel: '03',
    shortTitle: 'SERVICENOW',
    title: 'Automated Network Request Management System',
    shortName: 'ServiceNow ITSM',
    subtitle: 'Enterprise ITSM Workflow Automation',
    category: 'Enterprise',
    year: '2025',
    status: 'Enterprise',
    accent: 'cyan',
    summary:
      'Dynamic Service Catalog forms, automated Flow Designer approval routing & email updates, SLA tracking, and role/department-based access control.',
    highlights: [
      'Service Catalog forms that validate user input and show relevant options per request.',
      'Automated approval routing and email updates powered by Flow Designer.',
      'Tracked SLA metrics and limited request access by role and department.',
    ],
    tech: ['ServiceNow', 'Flow Designer', 'Service Catalog', 'Client Scripts', 'ACLs'],
    liveUrl: null,
    repoUrl: 'https://github.com/Hemanth23534/Automated-Network-Request-Management-in-ServiceNow',
  },
  {
    id: 'oxford-vit',
    indexLabel: '04',
    shortTitle: 'OXFORD VIT',
    title: 'Oxford VIT Junior College — Institutional Website',
    shortName: 'Oxford VIT',
    subtitle: 'Responsive Academic Portal',
    category: 'Web Frontend',
    year: '2025',
    status: 'Live',
    accent: 'violet',
    summary:
      'Mobile-friendly CSS Grid & Flexbox site with course info, campus announcements, and a validated admissions inquiry form.',
    highlights: [
      'Mobile-friendly layout engineered with CSS Grid and Flexbox.',
      'Clear course information (MPC & BIPC) and campus announcements.',
      'Validated admissions inquiry form checking user input client-side.',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'CSS Grid & Flexbox'],
    liveUrl: 'https://hemanth23534.github.io/OxfordVit/',
    repoUrl: null,
  },
];

export const CERT_CATEGORIES = ['All', 'Cloud', 'Frontend & 3D', 'Data & AI', 'Foundations'];

export const CERTIFICATIONS = [
  {
    id: 'sap-abap-cloud',
    title: 'SAP Certified Back-End Developer - ABAP Cloud',
    issuer: 'SAP SE',
    date: 'Enterprise Cloud',
    focus: 'Enterprise Cloud Architecture & RESTful ABAP Programming',
    accent: 'cyan',
    shortCode: 'SAP ABAP',
    skills: [
      'ABAP Cloud',
      'RAP Model',
      'RESTful APIs',
      'SAP BTP',
      'CDS Views',
      'Clean Core',
    ],
  },
  {
    id: 'sap-joule-studio',
    title: 'SAP Joule Studio Developer',
    issuer: 'SAP SE',
    date: 'Dec 2026',
    focus: 'Business AI, Agentic Workflows & Intent-Based Development',
    accent: 'violet',
    shortCode: 'JOULE AI',
    skills: [
      'SAP Joule Studio',
      'Business AI',
      'Agentic Workflows',
      'Intent-Based Dev',
      'AI Grounding',
      'Enterprise Copilots',
    ],
  },
  {
    id: 'aws-clf-c02',
    title: 'AWS Certified Cloud Practitioner (CLF-C02)',
    issuer: 'Amazon Web Services',
    date: 'CLF-C02',
    focus: 'Cloud Architecture, Security & Core Services',
    accent: 'cyan',
    shortCode: 'AWS CLF',
    skills: [
      'EC2 & S3',
      'IAM & Security',
      'VPC Networking',
      'Cloud Pricing',
      'Well-Architected',
      'High Availability',
    ],
  },
  {
    id: 'servicenow-cad',
    title: 'ServiceNow Certified Application Developer (CAD)',
    issuer: 'ServiceNow',
    date: 'CAD',
    focus: 'Custom Apps, Business Logic & APIs',
    accent: 'violet',
    shortCode: 'SN CAD',
    skills: [
      'Scoped Apps',
      'Business Rules',
      'Script Includes',
      'REST Integrations',
      'Flow Designer',
      'Data Modeling',
    ],
  },
  {
    id: 'servicenow-csa',
    title: 'ServiceNow Certified System Administrator (CSA)',
    issuer: 'ServiceNow',
    date: 'CSA',
    focus: 'System Configuration, ACLs & Automation',
    accent: 'cyan',
    shortCode: 'SN CSA',
    skills: [
      'ITSM Platform',
      'ACLs & Security',
      'Service Catalog',
      'CMDB Basics',
      'Client Scripts',
      'Workflow Automation',
    ],
  },
];

export const SKILLS_PILLARS = [
  {
    title: 'Web development',
    accent: 'cyan',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Web Design', 'MySQL'],
  },
  {
    title: 'IT service management',
    accent: 'violet',
    skills: ['ServiceNow', 'Flow Designer', 'Service Catalog', 'Scripting', 'Access Control Lists (ACLs)'],
  },
  {
    title: 'Mobile and APIs',
    accent: 'cyan',
    skills: ['Flutter', 'Dart', 'Provider', 'REST API Integration', 'JSON'],
  },
  {
    title: 'Cloud platforms',
    accent: 'violet',
    skills: ['AWS (EC2, S3, IAM, CloudWatch)', 'SAP ABAP Cloud', 'SAP Joule Studio'],
  },
];

export const EXPERIENCE_TIMELINE = [
  {
    id: 'tek-lyy-intern',
    kind: 'experience',
    title: 'Software Development Intern',
    organization: 'Tek Lyy Solutions',
    status: 'Current',
    period: 'Current',
    metric: 'Flutter & Dart',
    accent: 'cyan',
    summary:
      'Collaborate with the team to build responsive Android and iOS screens using Flutter and Dart; connect apps to REST APIs, process JSON responses, and optimize network requests.',
    highlights: [
      'Work with the team to build responsive Android and iOS screens using Flutter and Dart.',
      'Connect the app to REST APIs, process JSON responses, and optimize network requests.',
    ],
    tech: ['Flutter', 'Dart', 'Provider', 'REST APIs', 'JSON'],
  },
  {
    id: 'kits-btech',
    kind: 'education',
    title: 'B.Tech in Computer Science and Engineering',
    organization: 'KKR & KSR Institute of Technology and Sciences (KITS), Guntur',
    status: '2027',
    period: 'Expected 2027',
    metric: 'CGPA: 8.6/10',
    accent: 'violet',
    summary:
      'Computer Science and Engineering undergraduate maintaining an 8.6/10 CGPA while earning global certifications across ServiceNow, AWS, and SAP.',
    highlights: [
      'Maintaining an 8.6/10 CGPA across core computer science coursework.',
      'Hands-on projects across responsive web development, Flutter mobile apps, and ServiceNow ITSM.',
    ],
    tech: ['Computer Science', 'Web Development', 'ServiceNow', 'Cloud Platforms'],
  },
  {
    id: 'oxford-vit-inter',
    kind: 'education',
    title: 'Intermediate (MPC)',
    organization: 'Oxford VIT Junior College',
    status: '2023',
    period: '2023',
    metric: '95%',
    accent: 'cyan',
    summary:
      'Completed Mathematics, Physics, and Chemistry (MPC) stream with distinction.',
    highlights: [
      'Graduated with 95% overall score.',
    ],
    tech: ['Mathematics', 'Physics', 'Chemistry'],
  },
  {
    id: 'st-marys-ssc',
    kind: 'education',
    title: 'Secondary School Certificate',
    organization: "St. Mary's E.M. High School",
    status: '2021',
    period: '2021',
    metric: '99%',
    accent: 'violet',
    summary:
      'Completed secondary school certification with top academic distinction.',
    highlights: [
      'Achieved 99% overall academic score.',
    ],
    tech: ['Academic Distinction', '99%'],
  },
];

export const EDUCATION = [];

export const TECH_STACK_GROUPS = [
  {
    label: 'Frontend & Motion',
    items: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'React Router'],
  },
  {
    label: '3D & Shaders',
    items: ['Three.js', 'React Three Fiber', 'Drei', 'GLSL Shaders', 'WebGL'],
  },
  {
    label: 'Backend & Cloud',
    items: ['Node.js', 'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'AWS'],
  },
];
