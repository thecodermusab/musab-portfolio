# Musab's Portfolio — Clone Build Design

> Build-specific decisions for this instance of the portfolio. The visual system,
> architecture, component structure, and content shapes are already fully specified
> in [DESIGN.md](../../../DESIGN.md), [ARCHITECTURE.md](../../../ARCHITECTURE.md),
> [COMPONENTS.md](../../../COMPONENTS.md), [CONTENT_SCHEMA.md](../../../CONTENT_SCHEMA.md),
> and the AI-agent runbook in [AGENTS.md](../../../AGENTS.md) — this doc does not
> repeat those, it records what we chose within them.

## Goal

Clone the reference portfolio (manixh.dev) as a personal site for Musab Moahmed,
following AGENTS.md's guardrails exactly: replace content only, never touch CSS,
component structure, routing, or animation values.

## Scope

Full feature parity with the reference site — nothing trimmed:

- Hero, Skills marquee, Experience timeline, Projects (home + `/projects`), Uses
  teaser + `/uses` page, Contact, Footer
- GitHub contribution calendar (`react-github-calendar`, no backend)
- Firebase (Firestore) visitor counter
- Full blog component system (15 components) + one real sample post
- Resume PDF viewer page (`/resume`)
- 404 page, SEO/OG/JSON-LD meta

## Tech stack

Exact match to ARCHITECTURE.md: React 19, Vite 7, TypeScript 5, React Router 7,
plain CSS (no Tailwind, no CSS-in-JS), react-icons, Firebase 12 (Firestore),
Vercel Analytics, react-github-calendar, pnpm, deployed to Vercel. No new
dependencies beyond what's already documented, except a one-off `npx qrcode`
invocation at build-content time to generate a static QR PNG (not a runtime
dependency — nothing added to `package.json`).

## Content decisions

Source of truth: user-provided info in conversation on 2026-08-20. Where the user
deferred ("do it for me, I'll change it later"), placeholders are realistic and
clearly swappable via the data files documented in CONTENT_SCHEMA.md — never
fabricated as a real named employer or a real third-party claim.

| Field | Value |
|-------|-------|
| Name | Musab Moahmed |
| Handle | `@Maahir.03` |
| Role | Full Stack Developer |
| Location | Turkey |
| Status line | "Building **MemoryOS**" |
| Bio (3 lines) | "Hi, I am a **Full Stack Developer**" / "Coding is cool i guess 🤔" / "Currently building **MemoryOS**" |
| Email | hello.muscab@gmail.com |
| GitHub username (calendar) | thecodermusab |
| Social links | X: x.com/maahir_03 · GitHub: github.com/thecodermusab · Instagram: instagram.com/maahir.03 · Email. (LinkedIn/Medium omitted — not provided, easy to add later in `socialLinks.tsx`) |
| Profile photo | User-uploaded avatar (`Maahir-logo.png`) → `public/images/profile/` |
| QR code | Generated via one-off `npx qrcode`, encoding the GitHub profile URL |
| Projects | Placeholder set anchored on MemoryOS (real, named) as flagship, plus 2–3 generic Next.js/Python sample projects, clearly swappable |
| Skills/Tools | Marquee built from Python, Next.js, JavaScript, React, Node.js, plus standard complementary full-stack tooling |
| Experience | One placeholder entry: "MemoryOS — Founder & Developer, Present" (matches what the user actually told us, not fabricated) |
| Uses/gear | Hardware: MacBook Pro (M5 Pro). Software: Python, Next.js, JavaScript + standard dev tooling (VS Code, Git, GitHub, Docker, Vercel, etc.) |
| Resume | Placeholder PDF at `public/resume/resume.pdf` until user uploads their own |
| Blog | Enabled. One real sample post, same structure/style as the reference's "How To Plan A Project" post |
| Footer quote/attribution | Kept verbatim per user request: "Nothing Is Perfect — But You Can Make It Better." / "Designed & Made with ❤️" |
| Loading screen text | Kept as reference default ("Just a second babe...") — cosmetic copy, trivially editable, user expressed no preference |

## Firebase / environment

Scaffold the Firebase config and visitor-counter service exactly as documented in
ARCHITECTURE.md, reading all values from `VITE_FIREBASE_*` env vars. Ship a
`.env.example` with placeholder values. The app must build and run with `.env`
absent or incomplete — the counter simply won't populate until the user creates
a Firebase project and drops in real credentials. No Firebase project is created
on the user's behalf (requires their Google account).

## Git & deployment

- `git init` done; branch renamed to `main`.
- First commit once the scaffold builds, lints, and typechecks cleanly.
- `vercel.json` and GitHub Actions CI included per ARCHITECTURE.md, but no live
  Vercel deployment is performed in this pass — that requires the user's Vercel
  account.

## Validation

Before calling the build done: `pnpm typecheck`, `pnpm build`, `pnpm lint` all
pass; spot-check the running dev server (desktop + the documented mobile
breakpoints: 700/420/400/360/354px) against the reference screenshots for visual
parity.

## Out of scope for this pass

- Real project/experience/resume content (user will replace placeholders)
- Live Firebase project creation
- Live Vercel deployment
