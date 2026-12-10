// Every project, newest first. Generated once from the live database's export on 2026-12-09 (M5), then edited by hand.
// Pictures live in public/projects/<slug>/. shots[0] is also the cover and the ring's card picture.
// A project in the home page's ring is listed in content/home.ts (projects.ring). Rules: no invented facts (TODO(rizqi)).

export interface Shot {
  src: string
  caption: string
  width: number
  height: number
}

export interface ProjectLink {
  label: string
  url: string
  /** the main button, drawn in gold */
  primary: boolean
}

export interface Project {
  slug: string
  title: string
  /** one line, under the title and on cards */
  summary: string
  /** the small label above the title, e.g. "Web Development" */
  category: string
  year: string
  role: string
  status: string
  platform: string
  /** "What it is": paragraphs */
  about: string[]
  /** "What I did": the page shows the first three */
  highlights: string[]
  /** "Built with" */
  tools: string[]
  /** kept from the admin, not shown on the pages */
  tags: string[]
  /** kept from the admin ("mechanics"), not shown on the pages */
  features: { title: string; text: string; tools: string }[]
  shots: Shot[]
  links: ProjectLink[]
  /** when it was added, for the order of the All projects page */
  added: string
}

export const projects: Project[] = [
  {
    slug: "buanabooks",
    title: "BuanaBooks",
    summary: "ERP system for CV Hafidz Buana Abadi (plywood factory), built using monorepo with Turborepo + pnpm.",
    category: "Web Development",
    year: "April 2026 - Now",
    role: "Fullstack Developer",
    status: "In Development",
    platform: "Web",
    about: [
      "BuanaBooks is a full-stack ERP system I'm building from scratch to replace the previous system for CV Hafidz Buana Abadi, a plywood manufacturing company. The platform handles end-to-end accounting workflows including chart of accounts management, contact/master data, general ledger, journal entries, and financial reporting, with all interfaces localized in Bahasa Indonesia and carefully replicated from the previous systems to ensure zero staff retraining. Built as a TypeScript monorepo using Turborepo and pnpm workspaces, the stack combines Next.js 16 with Turbopack, React 19, and Tailwind CSS v4 on the frontend, tRPC v11 for end-to-end type safety, Prisma 6 with PostgreSQL 16 for the data layer, and NextAuth v5 with bcrypt-hashed credentials and account lockout for authentication. Key engineering decisions include enforcing Decimal(19,4) for all monetary fields, immutable posted journals with reversal-only corrections, soft deletes on master data, a customizable dashboard with 28 draggable/resizable widgets via react-grid-layout v2, and a full COA migration pipeline that preserved all 281 accounts — including 43 monthly VAT accounts — from the client's existing data export.",
    ],
    highlights: [
      "Solo-designed and built a 4-package Turborepo monorepo (web, api, database, shared) from zero, replacing a ~Rp 800k/month SaaS subscription",
      "Migrated 281 real-world chart-of-accounts entries from the client's Zahir XLS export, normalizing inconsistent 9-digit codes to a standard XXXX-XX-XXX format while preserving all 43 monthly VAT accounts intact",
    ],
    tools: ["Next.Js", "Turborepo", "TypeScript", "React 19", "Tailwind CSS", "Prisma 6", "PostgreSQL", "Docker"],
    tags: ["Next.Js", "Turborepo", "Web App"],
    features: [
      {
        title: "Accounting-Grade Data Integrity",
        text: "All monetary values use Decimal(19,4) to eliminate floating-point errors, posted journals are immutable (corrections via reversal only), and every mutation is captured in an append-only audit log. Soft deletes on master data prevent accidental loss of financial history, and a custom COA migration pipeline preserved all 281 accounts — including 43 monthly VAT accounts — from the client's existing data export.",
        tools: "Prisma 6, PostgreSQL 16, Decimal.js, Zod",
      },
      {
        title: "End-to-End Type-Safe Full-Stack Architecture",
        text: "Schema changes in Prisma flow through Zod validators and tRPC routers directly into typed React Query hooks, catching contract mismatches at compile time instead of runtime. The Turborepo monorepo shares types across database, api, shared, and web packages, with session-aware protectedProcedure middleware enforcing per-company data isolation on every query.",
        tools: "tRPC v11, Prisma 6, Zod, TanStack Query, TypeScript 5, Turborepo, pnpm workspaces",
      },
    ],
    shots: [
      {
        src: "/projects/buanabooks/1.webp",
        caption: "Main Dashboard",
        width: 1600,
        height: 928,
      },
      {
        src: "/projects/buanabooks/2.webp",
        caption: "Data Master Page",
        width: 1600,
        height: 920,
      },
      {
        src: "/projects/buanabooks/3.webp",
        caption: "Account Classification Page",
        width: 1600,
        height: 921,
      },
    ],
    links: [
      {
        label: "Visit Website",
        url: "https://github.com/Rizqihafidz/buanabooks",
        primary: true,
      },
      {
        label: "GitHub Repository",
        url: "https://github.com/Rizqihafidz/buanabooks",
        primary: false,
      },
    ],
    added: "2026-04-18",
  },
  {
    slug: "legel-co-law-firm-landing-page",
    title: "Legel & Co Law Firm Landing Page",
    summary: "A professional single-page website for Legel & Co, an Indonesian corporate law firm — built with React 19, TypeScript, and Tailwind CSS v4, featuring a dark navy brand identity, smooth animations, and WhatsApp-integrated contact.",
    category: "Web Development",
    year: "February 2026 - March 2026",
    role: "Solo Developer",
    status: "Published",
    platform: "Web (React.Js)",
    about: [
      "Legel & Co is a Jakarta-based law firm specializing in corporate law and litigation. This project involved designing and developing a fully responsive single-page marketing website that reflects the firm's professional identity and brand image.",
      "The design follows an alternating dark navy blue and white section layout, creating visual rhythm and hierarchy across the page. The hero section features the firm's white logo over a cinematic dark blue overlay, accompanied by the firm's vision statement. Navigation uses a dynamic frosted-glass pill effect on scroll, while remaining clean and opaque at the top of the page.",
      "The site is built as a Vite + React 19 SPA with a Vercel-ready serverless backend (api/contact.ts) using the Resend API for email delivery. The contact section displays an embedded Google Maps view of the office location, with a WhatsApp-linked CTA button for instant client communication. All animations are powered by Framer Motion with accessibility support for prefers-reduced-motion.",
    ],
    highlights: [
      "Tailwind CSS v4 @theme customization — Extended the design system with custom CSS properties (--color-dark-blue, --color-accent) directly in the theme layer, enabling full Tailwind utility support (e.g., bg-dark-blue, text-accent)",
      "Custom SVG Component — Built a reusable WhatsAppIcon inline SVG component to fill the gap in Lucide React's icon library",
      "Dual-action CTA pattern — Combined href (external WhatsApp link) with onClick + scrollIntoView to create a button that handles two simultaneous behaviors cleanly",
      "Vite dev server via Node — Resolved a launch.json ENOENT issue (npm/npx unavailable in the shell context) by invoking Vite directly through Node.js: node node_modules/vite/bin/vite.js",
      "Single-file component architecture — Entire UI maintained in one App.tsx file for simplicity and portability, appropriate for a marketing site of this scope",
    ],
    tools: ["React", "Tailwind CSS", "DOM API", "TypeScript"],
    tags: ["React", "Tailwind CSS"],
    features: [
      {
        title: "Dynamic Navbar",
        text: "Transparent + opaque white at top; morphs into a floating frosted-glass pill on scroll using position: fixed + scroll listener",
        tools: "React, Tailwind CSS",
      },
      {
        title: "WhatsApp CTA",
        text: "\"Get Consultation\" button opens WhatsApp (wa.me deep link) in a new tab while simultaneously smooth-scrolling to the Contact section via scrollIntoView",
        tools: "DOM API",
      },
      {
        title: "Google Maps Embed",
        text: "Office location displayed via Google Maps iframe embed (no API key required), styled within a rounded container matching the site's design language",
        tools: "Google Maps Embed URL API",
      },
      {
        title: "Framer Motion Animations",
        text: "Section entries, card hovers, and hero elements use spring-based animations; all disabled gracefully via CSS prefers-reduced-motion media query",
        tools: "Framer Motion",
      },
      {
        title: "Mobile Responsive",
        text: "Full hamburger menu on mobile with animated open/close state, responsive grid layouts, fluid typography scaling",
        tools: "React, Tailwind CSS",
      },
    ],
    shots: [
      {
        src: "/projects/legel-co-law-firm-landing-page/1.webp",
        caption: "Hero Section",
        width: 1600,
        height: 828,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/2.webp",
        caption: "About Section",
        width: 1600,
        height: 830,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/3.webp",
        caption: "Expertise Section",
        width: 1600,
        height: 832,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/4.webp",
        caption: "People Section",
        width: 1600,
        height: 832,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/5.webp",
        caption: "Clients Section",
        width: 1600,
        height: 475,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/6.webp",
        caption: "Contact & Footer Section",
        width: 1600,
        height: 696,
      },
      {
        src: "/projects/legel-co-law-firm-landing-page/7.webp",
        caption: "Mobile View",
        width: 738,
        height: 1600,
      },
    ],
    links: [
      {
        label: "Visit Website",
        url: "https://legelco.vercel.app/",
        primary: true,
      },
      {
        label: "GitHub Repository",
        url: "https://github.com/Rizqihafidz/legelco.git",
        primary: false,
      },
    ],
    added: "2026-03-01",
  },
  {
    slug: "portfolio-website",
    title: "Personal Portfolio Website (This Website)",
    summary: "A modern, dark-themed personal portfolio website built with Next.js 16 and Tailwind CSS. Features a dynamic admin dashboard for content management, contact form with email integration, and smooth animations.",
    category: "Web Development",
    year: "2026",
    role: "Full-Stack Developer",
    status: "Published",
    platform: "Web (Next.js)",
    about: [
      "A professional portfolio website designed to showcase my projects, skills, and experience as a game developer and web developer. Built with modern web technologies and focused on clean aesthetics and user experience.",
      "The website features a fully functional admin dashboard that allows easy management of projects, profile information, and content without touching the code. It includes a secure JWT-based authentication system and database-backed content storage.",
      "The frontend showcases a sleek dark-mode interface with carefully crafted animations, responsive design across all devices, and optimized performance. The contact form integrates with Resend for reliable email delivery.",
    ],
    highlights: [
      "Built with Next.js 16 App Router using the latest React 19 features and Turbopack for blazing fast development",
      "Implemented a complete admin dashboard from scratch with secure authentication and full CRUD operations for all content",
      "Designed a dark-mode only aesthetic with Swiss-style minimalism, featuring subtle animations and glass-morphism effects",
      "Integrated Resend for reliable email delivery from the contact form with beautiful HTML email templates",
      "Deployed on Vercel with automatic CI/CD from GitHub, connected to Neon PostgreSQL for serverless database",
      "Focused on performance optimization with image blur placeholders, lazy loading, and optimized bundle sizes",
      "Created a maintainable codebase with TypeScript, proper separation of concerns, and reusable components",
    ],
    tools: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Vercel", "PostgreSQL", "Neon", "Resend API"],
    tags: ["Next.js", "React", "Tailwind CSS"],
    features: [
      {
        title: "Admin Dashboard",
        text: "Full CRUD operations for managing projects, profile, and about section. Secure login with JWT authentication.",
        tools: "Next.js Server Actions / Prisma / JWT",
      },
      {
        title: "Dynamic Content",
        text: " Content\tAll content (projects, bio, profile image) is stored in PostgreSQL and fetched dynamically. No hardcoded data.",
        tools: "PostgreSQL / Prisma ORM / Neon",
      },
      {
        title: "Responsive Design",
        text: "Fully responsive layout optimized for mobile, tablet, and desktop. Dark-mode only aesthetic.",
        tools: "Tailwind CSS",
      },
      {
        title: "Contact Form",
        text: "Functional contact form with validation, sends emails to owner via Resend API.",
        tools: "React Hook Form / Zod / Resend",
      },
    ],
    shots: [
      {
        src: "/projects/portfolio-website/1.webp",
        caption: "Home Page Hero Section",
        width: 1118,
        height: 684,
      },
      {
        src: "/projects/portfolio-website/2.webp",
        caption: "Settings Page",
        width: 1600,
        height: 830,
      },
      {
        src: "/projects/portfolio-website/3.webp",
        caption: "Projects Management Page",
        width: 1600,
        height: 827,
      },
      {
        src: "/projects/portfolio-website/4.webp",
        caption: "Profile Management Page",
        width: 1600,
        height: 826,
      },
      {
        src: "/projects/portfolio-website/5.webp",
        caption: "Dashboard Page",
        width: 1600,
        height: 826,
      },
    ],
    links: [
      {
        label: "Visit Website",
        url: "https://rizqhfdz.vercel.app/",
        primary: true,
      },
      {
        label: "GitHub Repository",
        url: "https://github.com/Rizqihafidz",
        primary: false,
      },
    ],
    added: "2026-02-09",
  },
  {
    slug: "endless-runner-dda",
    title: "2D Endless Runner with Dynamic Difficulty",
    summary: "Developed a 2D endless runner game implementing threshold-based DDA for thesis research. Conducted statistical playtesting and published findings in J-PTIIK.",
    category: "Game Development",
    year: "Mar 2025 - Jan 2026",
    role: "Solo Developer & Researcher",
    status: "Published",
    platform: "WebGL",
    about: [
      "This 2D endless runner game was developed as part of my undergraduate thesis at Brawijaya University. The research focused on implementing and evaluating a threshold-based Dynamic Difficulty Adjustment (DDA) system to improve player experience and engagement.The game dynamically adjusts its difficulty parameters — such as obstacle speed, spawn rate, and gap distance — based on real-time analysis of player performance metrics. By monitoring variables like score progression, death frequency, and reaction times, the DDA system creates a personalized difficulty curve for each player.The project included comprehensive playtesting sessions using statistical methods to validate the effectiveness of the DDA implementation. Results and findings were published in the Journal of Information Technology Development and Computer Science (J-PTIIK) of Brawijaya University.",
    ],
    highlights: [
      "Designed and implemented threshold-based Dynamic Difficulty Adjustment algorithm",
      "Conducted literature studies on previous DDA research",
      "Developed complete 2D endless runner game with core mechanics and gameplay loop",
      "Performed statistical playtesting with real users",
      "Published thesis in J-PTIIK journal of Brawijaya University",
    ],
    tools: ["Unity Engine", "C#", "Dynamic Difficulty Adjustment", "Statistical Analysis", "Game Design"],
    tags: ["Unity", "C#", "Research"],
    features: [
      {
        title: "Dynamic Difficulty Adjustment",
        text: "Threshold-based system that adjusts game parameters in real-time based on player performance metrics such as score, deaths, and reaction times.",
        tools: "Custom C# DDA Framework in Unity",
      },
      {
        title: "Statistical Playtesting",
        text: "Comprehensive playtesting methodology using statistical methods to validate DDA effectiveness and measure player engagement improvement.",
        tools: "Statistical Analysis & Data Collection",
      },
    ],
    shots: [
      {
        src: "/projects/endless-runner-dda/1.webp",
        caption: "Main Menu",
        width: 968,
        height: 646,
      },
      {
        src: "/projects/endless-runner-dda/2.webp",
        caption: "Gameplay Scene",
        width: 962,
        height: 651,
      },
      {
        src: "/projects/endless-runner-dda/3.webp",
        caption: "Start Scene",
        width: 966,
        height: 648,
      },
      {
        src: "/projects/endless-runner-dda/4.webp",
        caption: "Tutorial Scene",
        width: 979,
        height: 628,
      },
    ],
    links: [
      {
        label: "Play Game",
        url: "https://rizqhfdz.itch.io/endless-runner-dda-research",
        primary: true,
      },
      {
        label: "GitHub Repository",
        url: "https://github.com/Rizqihafidz/DDAGameResearch",
        primary: false,
      },
      {
        label: "Publication",
        url: "https://j-ptiik.ub.ac.id/index.php/j-ptiik/article/view/15807",
        primary: false,
      },
    ],
    added: "2026-02-09",
  },
]

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug)
