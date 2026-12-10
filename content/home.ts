// Everything the home page says, in one place. Edit the text here; the page and the 3D scene read it.
// The projects themselves are in content/projects.ts; projects.ring below picks the ones in the 3D ring.
// Rules for this file: no invented facts (write TODO(rizqi) instead), and no client names for agency work.

/** One line of a sketch in the book. d = SVG path in a 340 x 360 box, i = when it is drawn (0 first), fill = lightly shaded */
export interface Stroke {
  d: string
  i: number
  fill?: boolean
}

export interface Job {
  title: string
  company: string
  /** what the company is, in a few words */
  what: string
  when: string
  points: string[]
  /** path of the company's logo in /public, 'seal' for the book's own emblem, or '' to keep an empty space for it */
  logo: string
  sketch: Stroke[]
}

export interface Titled {
  title: string
  text: string
}

export const site = {
  name: 'Rizqi Maulana Hafidz',
  mark: 'Rizqidev',
  role: 'Software Engineer',
  /** the live address, for links in search results and shared previews */
  url: 'https://rizqidev.com',
  place: 'Jakarta, Indonesia',
  timeZone: 'Asia/Jakarta',
  email: 'rizqimaulanahafidz156@gmail.com',
  /** for search engines; the same place as above */
  address: { locality: 'Jakarta', country: 'ID' },
  /** the December 2026 CV, a file in public/cv. English only for now. label = the hero button and footer, short = the menu */
  cv: { label: 'Download CV', short: 'CV', href: '/cv/Rizqi_Maulana_Hafidz_CV.pdf' },
  /** the picture shown when a link to the site is shared: app/opengraph-image.jpg (its alt text is also in opengraph-image.alt.txt) */
  share: { url: '/opengraph-image.jpg', width: 1200, height: 630, alt: 'Rizqi Maulana Hafidz, a 3D figure standing on a floating grassy island in the sky, holding a book. Text: I build mobile and web apps, from the first interview to the live release.' },
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/qimau' },
    { label: 'GitHub', href: 'https://github.com/Rizqihafidz' },
    { label: 'Instagram', href: 'https://instagram.com/rizqihafidz' },
    { label: 'YouTube', href: 'https://www.youtube.com/@aractorz' },
  ],
  itch: 'https://rizqhfdz.itch.io',
  /** Discord opens profiles only by number, so the footer copies the username instead */
  discord: 'aractorz',
}

/** The sections, in the order the story tells them. id = the link target, label = the menu text */
export const sections = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

export const hero = {
  /** the big headline, one line each: the first two stand left of the figure, the last two right of it (one column on upright screens).
   *  The widest line sets the size the layout allows for (about 2.85 times the font size), so keep each line about as short as these. */
  headline: ['I build', 'apps', 'start to', 'finish'],
  /** not shown on the page since the headline replaced it: the site's description for search engines and link previews */
  description: 'I build mobile and web apps, from the first interview to the live release.',
}

export const about: { title: string; items: Titled[] } = {
  title: 'I build software the way I build model kits',
  items: [
    { title: 'A tool for every part', text: 'A kit needs cutters, files and tweezers. An app needs Kotlin or Flutter on the phone, Next.js on the web and Docker to ship it.' },
    { title: 'AI is on the workbench too', text: 'It helps me research, draft and check. I choose the parts and test how they fit, and I answer for what gets built.' },
    { title: 'Every tool gets rules', text: 'I practise and research AI governance: what an assistant may touch, when it has to ask me, and how its work is checked.' },
  ],
}

/** Work experience: one spread of the book per job, newest first. A new job is one more entry */
export const jobs: Job[] = [
  {
    title: 'Junior Mobile Developer Intern',
    company: 'Suitmedia',
    what: 'Digital agency in Jakarta',
    when: 'August 2026 to now',
    points: [
      'Stopped bots abusing login codes in an e-commerce Android app. Shipped within two weeks.',
      'Rebuilt the company’s Android starter project in Jetpack Compose, with offline paging and 67 unit tests.',
      'Found print jobs that failed silently in a Flutter insurance app. My analysis set the team’s fix.',
    ],
    logo: '/logos/suitmedia.png',
    sketch: [
      { d: 'M112 40h116a16 16 0 0 1 16 16v228a16 16 0 0 1-16 16H112a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Z', i: 0, fill: true },
      { d: 'M96 76h148M96 258h148M160 279h20', i: 2 },
      { d: 'M170 100 218 116v42c0 34-22 54-48 66-26-12-48-32-48-66v-42Z', i: 4, fill: true },
      { d: 'M148 164l16 16 30-34', i: 7 },
      { d: 'M30 120l34 14M24 172h40M32 224l32-12M310 120l-34 14M316 172h-40M308 224l-32-12', i: 8 },
    ],
  },
  {
    title: 'Internal Tools Developer',
    company: 'Hafidz Buana Abadi',
    what: 'Plywood manufacturer in Tulungagung, 130+ employees',
    when: 'February to August 2026, part-time',
    points: [
      'Built BuanaBooks, a ledger app to replace paper books, now in pilot with 3 staff.',
      'Designed it from interviews with non-technical staff.',
      'It covers 6 daily transaction types, with a history of corrections.',
    ],
    logo: '/logos/hba.png',
    sketch: [
      { d: 'M40 250 170 205 300 250 170 298Z', i: 0, fill: true },
      { d: 'M40 250v14l130 48 130-48v-14M40 268v14l130 48 130-48v-14M40 286v14l130 48 130-48v-14', i: 2 },
      { d: 'M170 312v14M170 330v14', i: 4 },
      { d: 'M92 182 102 62 238 52 246 176Z', i: 5, fill: true },
      { d: 'M118 84 220 77M116 106l106-6M115 128l108-5M113 150l110-4M170 60l2 120', i: 7 },
      { d: 'M262 150 292 72l10 4-28 80-14 10Z', i: 9 },
    ],
  },
  {
    title: 'Freelance Web Developer',
    company: 'Self-employed',
    what: 'Remote',
    when: 'January to August 2026',
    points: [
      'Took the website of Legel & Co, a corporate law firm, from brief to live domain in two weeks.',
      'Self-hosted rizqidev.com on a VPS with Docker, with the admin login written from scratch.',
    ],
    logo: 'seal',
    sketch: [
      { d: 'M30 60h280v220H30Z', i: 0, fill: true },
      { d: 'M30 92h280M46 76h2M60 76h2M74 76h2', i: 2 },
      { d: 'M170 118v124M130 242h80M96 140h148', i: 3 },
      { d: 'M96 140 70 198h52ZM244 140l-26 58h52Z', i: 5, fill: true },
      { d: 'M70 198c4 18 48 18 52 0M218 198c4 18 48 18 52 0', i: 7 },
      { d: 'M170 106a7 7 0 1 0 .1 0', i: 8 },
    ],
  },
]

export const skills = {
  title: 'What I know',
  groups: [
    { name: 'Languages', items: 'Kotlin, TypeScript, Dart, SQL, C#' },
    { name: 'Mobile', items: 'Android, Jetpack Compose, Flutter' },
    { name: 'Web and data', items: 'Next.js, React, Node.js, PostgreSQL' },
    { name: 'Tools', items: 'Git, Docker, Gradle, unit testing' },
  ],
  educationTitle: 'Where I learned it',
  education: [
    { name: 'Universitas Brawijaya, Malang', detail: 'B.Eng. Informatics Engineering, graduated January 2026' },
    { name: 'Raion Community', detail: 'Head of Game Design, 2023' },
  ],
}

export const services: { title: string; items: Titled[] } = {
  title: 'What I can do for you',
  items: [
    { title: 'Replace the paperwork', text: 'Ledgers, stock and order tools, designed with the people who will use them.' },
    { title: 'Build your mobile app', text: 'Android or Flutter, from new screens to the bugs nobody can find.' },
    { title: 'Put your business online', text: 'From brief to a live site on your own domain.' },
    { title: 'Make it memorable', text: 'Interactive 3D pages like this one, and small games.' },
  ],
}

export const projects = {
  title: 'Selected projects',
  allLabel: 'See all projects',
  allHref: '/projects',
  /** the projects in the 3D ring, in order: slugs from content/projects.ts (owner's choice, 2026-12-09) */
  ring: ['buanabooks', 'legel-co-law-firm-landing-page', 'endless-runner-dda', 'portfolio-website'],
  /** shown when the ring list is empty */
  empty: 'More projects are on their own page.',
  /** the last card of the 3D ring, which leads to the projects page */
  rest: {
    title: 'The rest',
    tools: 'Every project, in one place',
    text: 'More projects live on their own page.',
    sketch: [
      { d: 'M30 280H310', i: 0 },
      { d: 'M52 280V96h38v184ZM90 280V126h30v154ZM120 280V80h46v200Z', i: 1, fill: true },
      { d: 'M178 276 214 104l34 8-36 172Z', i: 4, fill: true },
      { d: 'M262 280V150h34v130Z', i: 6, fill: true },
      { d: 'M60 120h22M60 134h22M98 150h14M130 108h26M130 122h26M130 240h26M270 172h18', i: 7 },
    ] as Stroke[],
  },
}

export const contact = {
  title: 'Let’s build something',
  text: 'Got a project, a job, or a question about something you saw here? Write to me in English or Indonesian.',
}
