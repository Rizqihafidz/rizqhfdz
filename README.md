# Portfolio Website

The source of [rizqidev.com](https://rizqidev.com): a personal portfolio with a 3D home page, where a model of the owner moves through poses as you scroll, and a page for each project. Built with Next.js 16, React 19, TypeScript and three.js.

There is no database and no admin. All content lives in typed files in the repo, so a content change is a commit and a deploy.

## Where things are

```
app/
  (home)/           The public pages: home, projects, project detail, the 404
  api/contact/      The contact form's email route (Resend)
components/home/    The home page sections, the 3D scene (scene/) and the gallery
content/
  home.ts           The home page text, the jobs, skills, services, links and the ring's projects
  projects.ts       Every project: text, facts, links and screenshots
public/
  projects/<slug>/  Project screenshots (WebP); the first is the cover
  cv/               The CV
  logos/            Employer logos for the book
  models/           The 3D models
lib/                Env check, rate limit, HTML escaping
```

## Run it locally

Needs Node.js 20.9 or newer.

```bash
npm ci
npm run dev
```

The site runs at `http://localhost:3000`. Every page works without settings. Only the contact form needs `RESEND_API_KEY` in `.env` (see `.env.example`).

Check before committing:

```bash
npx tsc --noEmit
npm run build
```

`npm run lint` does not work: `next lint` was removed in Next.js 16.

## Deployment

The `Dockerfile` builds a standalone Next.js server. Dokploy builds and runs it on a VPS, and a push to `main` deploys. The only environment variable is `RESEND_API_KEY`.

## License

This project is private.
