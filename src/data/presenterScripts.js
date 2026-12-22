import { assetUrl } from '../utils/assetUrl';

/**
 * Structured 4-topic narration scripts and bullet breakdowns for the
 * full-screen Interactive Project Presenter modal.
 * Optional talking avatar MP4s live in public/assets/videos/{videoId}.mp4:
 *   trustvault.mp4, transpo.mp4, servicenow.mp4, oxfordvit.mp4
 */
export const TOPIC_BADGES = [
  { label: 'Explaining the Problem', icon: 'lightbulb', accent: 'cyan' },
  { label: 'Walking Through Architecture', icon: 'cog', accent: 'violet' },
  { label: 'Highlighting Key Features', icon: 'rocket', accent: 'cyan' },
  { label: 'Live Demo Ready', icon: 'globe', accent: 'violet' },
];

export const PRESENTER_DATA = {
  trustvault: {
    videoId: 'trustvault',
    videoSrc: assetUrl('assets/videos/trustvault.mp4'),
    topics: [
      {
        id: 'overview',
        title: 'Overview & Goal',
        script:
          'Hi, let me walk you through TrustVault. I built this multi-tenant platform to solve a real security problem—sharing sensitive documents online without losing control after you hit send.',
        bullets: [
          'Multi-tenant architecture designed for safe sensitive document sharing.',
          'Maintains strict owner control even after files are shared externally.',
          'Clean separation between personal accounts and team workspaces.',
        ],
      },
      {
        id: 'architecture',
        title: 'Architecture & Tech Stack',
        script:
          'Under the hood, I developed TrustVault using AI-assisted full-stack workflows, a Node.js backend, and a MySQL database, all deployed live on Render with GitHub version control.',
        bullets: [
          'Node.js backend API paired with relational MySQL persistence.',
          'AI-assisted full-stack workflow for rapid, clean iteration.',
          'Live cloud deployment on Render backed by GitHub version control.',
        ],
      },
      {
        id: 'features',
        title: 'Key Features Built',
        script:
          'It supports personal and team workspaces, expiring share links, instant access revocation, tamper-evident audit logs, an admin portal, and automated Gmail notifications.',
        bullets: [
          'Personal & team workspaces with expiring share links and instant revocation.',
          'Tamper-evident audit logs and dedicated /admin governance portal.',
          'Automated Gmail notification workflows for sharing events.',
        ],
      },
      {
        id: 'impact',
        title: 'Live Impact & Links',
        script:
          'You can test the live deployment on Render right now or inspect the full source code on my GitHub.',
        bullets: [
          'Live hosted instance available directly on Render.',
          'Full source repository published on GitHub for review.',
          'Demonstrates end-to-end security thinking and production shipping.',
        ],
      },
    ],
  },

  transpo: {
    videoId: 'transpo',
    videoSrc: assetUrl('assets/videos/transpo.mp4'),
    topics: [
      {
        id: 'overview',
        title: 'Overview & Goal',
        script:
          'Welcome to Transpo. I designed this platform to make renting heavy construction machinery—like JCBs, cranes, and tipper lorries—as fast and transparent as booking a cab.',
        bullets: [
          'Simplifies renting JCBs, cranes, tipper lorries, and commercial fleets.',
          'Brings cab-like speed and pricing transparency to heavy machinery.',
          'Streamlined on-demand discovery and reservation experience.',
        ],
      },
      {
        id: 'architecture',
        title: 'Architecture & Tech Stack',
        script:
          "It's engineered with clean HTML5, CSS3, and modular JavaScript, focused on fast load times and responsive mobile-first design.",
        bullets: [
          'Semantic HTML5 structure styled with modern responsive CSS3.',
          'Modular vanilla JavaScript for instant client-side calculations.',
          'Mobile-first layout tuned for quick, zero-lag load times.',
        ],
      },
      {
        id: 'features',
        title: 'Key Features Built',
        script:
          'Users can filter vehicles by capacity, category, and hourly or daily rates. Custom date and shift pickers calculate real-time bill estimates, security deposits, and multi-day discounts automatically.',
        bullets: [
          'Multi-criteria filtering by capacity, category, and hourly/daily rates.',
          'Custom date and shift pickers for flexible project scheduling.',
          'Live bill estimates including refundable deposits and multi-day discounts.',
        ],
      },
      {
        id: 'impact',
        title: 'Live Impact & Links',
        script:
          'Click Live Demo to try the interactive booking calculator yourself, or explore the repository on GitHub.',
        bullets: [
          'Interactive live calculator hosted on GitHub Pages.',
          'Open source codebase ready to inspect on GitHub.',
          'Eliminates manual quote back-and-forth for fleet renters.',
        ],
      },
    ],
  },

  'servicenow-network': {
    videoId: 'servicenow',
    videoSrc: assetUrl('assets/videos/servicenow.mp4'),
    topics: [
      {
        id: 'overview',
        title: 'Overview & Goal',
        script:
          'This is my enterprise ServiceNow project. It eliminates slow, manual IT tickets by automating end-to-end network infrastructure requests.',
        bullets: [
          'Replaces manual IT ticketing bottlenecks with automated workflows.',
          'Handles end-to-end network infrastructure provisioning requests.',
          'Built for enterprise ITSM reliability and traceability.',
        ],
      },
      {
        id: 'architecture',
        title: 'Architecture & Tech Stack',
        script:
          'I built it natively on the ServiceNow Platform using Flow Designer, Service Catalog, Client Scripts, UI Policies, and granular Access Control Lists.',
        bullets: [
          'Native ServiceNow Platform workflow orchestrated via Flow Designer.',
          'Dynamic Service Catalog backed by Client Scripts and UI Policies.',
          'Least-privilege security enforced via granular Access Control Lists (ACLs).',
        ],
      },
      {
        id: 'features',
        title: 'Key Features Built',
        script:
          'It features dynamic catalog forms with dependent dropdowns, automated multi-stage supervisor approvals, conditional email alerts, SLA tracking, and strict role-based data isolation.',
        bullets: [
          'Dynamic catalog forms with dependent dropdown variables.',
          'Multi-stage supervisor approvals with conditional email alerts.',
          'Built-in SLA tracking and strict role-based data isolation.',
        ],
      },
      {
        id: 'impact',
        title: 'Live Impact & Links',
        script:
          'You can review the complete architecture, scripts, and workflow documentation directly in my GitHub repository.',
        bullets: [
          'Complete architecture, script logic, and workflow docs on GitHub.',
          'Showcases certified ServiceNow CSA & CAD platform proficiency.',
          'Ready-to-scale blueprint for enterprise network operations.',
        ],
      },
    ],
  },

  'oxford-vit': {
    videoId: 'oxfordvit',
    videoSrc: assetUrl('assets/videos/oxfordvit.mp4'),
    topics: [
      {
        id: 'overview',
        title: 'Overview & Goal',
        script:
          'For Oxford VIT Junior College, I built a clean, modern institutional web portal to help students and parents easily explore academic programs and admissions.',
        bullets: [
          'Modern digital front door for prospective students and parents.',
          'Clear academic program discovery and admissions onboarding.',
          'Accessible, structured navigation across campus information.',
        ],
      },
      {
        id: 'architecture',
        title: 'Architecture & Tech Stack',
        script:
          'The site is built with semantic HTML5, modern CSS Grid and Flexbox layouts, and vanilla JavaScript for smooth cross-device responsiveness.',
        bullets: [
          'Semantic HTML5 markup engineered for clarity and SEO.',
          'Mobile-first CSS Grid and Flexbox responsive layouts.',
          'Lightweight vanilla JavaScript powering interactive controls.',
        ],
      },
      {
        id: 'features',
        title: 'Key Features Built',
        script:
          'It includes dedicated sections for MPC and BIPC streams, faculty profiles, interactive campus announcement boards, and a validated admission inquiry form.',
        bullets: [
          'Dedicated MPC and BIPC academic stream showcases.',
          'Faculty profile directory and campus announcement boards.',
          'Client-side validated admission inquiry form.',
        ],
      },
      {
        id: 'impact',
        title: 'Live Impact & Links',
        script:
          'You can browse the live website right now using the Live Demo button below.',
        bullets: [
          'Deployed live and browsable immediately via GitHub Pages.',
          'Consistent layout experience across phones, tablets, and desktops.',
          'Streamlines institutional admission inquiries end-to-end.',
        ],
      },
    ],
  },
};
