# Admin CMS — Phase 1 Design

> Adds a private, authenticated admin area that edits the portfolio's content at
> runtime, moving that content from compiled TypeScript files into Firestore.
> Cross-reference: [portfolio clone design](./2026-08-20-portfolio-clone-design.md),
> [ARCHITECTURE.md](../../../ARCHITECTURE.md), [CONTENT_SCHEMA.md](../../../CONTENT_SCHEMA.md).

## Goal

Let the site owner edit their portfolio content from a browser, signed in with
email and password, without touching code or redeploying.

## The problem this solves

Content currently lives in `src/data/*.ts` and is compiled into the JavaScript
bundle at build time — verified: the string `Musab Moahmed` appears inside
`dist/assets/*.js`. Editing it means editing code, committing, and waiting for a
Vercel rebuild. An admin page cannot change a compiled constant at runtime, so
the content has to move to a data source that can be written to while the site
is running.

## Scope — Phase 1

**In:**

- Firebase Auth (email/password) with a login page and a guarded `/admin` area
- Firestore as the runtime content source, with the existing TypeScript data as
  fallback defaults
- Admin editors for: profile, social links, skills & tools, projects,
  experience, uses
- Firestore Security Rules restricting writes to the owner's account
- Hardening the existing visitor counter's write rule

**Explicitly out (later phases):**

| Deferred | Why it isn't Phase 1 |
|----------|----------------------|
| Image & PDF upload | Needs Firebase Storage — a new service, new rules, new cost surface. Phase 1 uses URL fields. |
| Blog post editor | Posts are React components composing 22 custom blog components. Making them editable needs either a block editor mapping to those components, or a migration to markdown that loses them. Substantial subproject. |
| Analytics dashboard | Independent of the content model; better built once auth exists. |
| Navbar / SEO / section-visibility editing | Same pattern as Phase 1 sections; add once the pattern is proven. |

## Accepted trade-off: SEO

Moving content to Firestore means pages fetch their content after load rather
than shipping it in the bundle. Google renders JavaScript but does so more slowly
and less reliably than parsing static HTML, and social-media unfurl bots
(Slack, LinkedIn, X) do not execute JavaScript at all.

The owner chose this knowingly over a git-based CMS (which preserves SEO but adds
an OAuth broker, a rebuild delay per edit, and a markdown migration) and over a
Next.js rewrite (which solves SEO properly but rebuilds the entire site).

Two mitigations keep the damage contained:

1. The static `index.html` meta layer — title, description, OG tags, JSON-LD —
   stays compiled and is **not** moved to Firestore, so link previews and the
   site's primary description remain in the initial HTML.
2. The TypeScript defaults remain in the bundle, so a crawler that does not
   execute JavaScript still sees real content rather than an empty shell — it
   sees the last-deployed version rather than the last-edited one.

## Architecture

### Content flow

```
src/data/*.ts  ──(defaults)──┐
                             ├──> ContentProvider ──> useContent() ──> components
Firestore content/* ─(override)─┘
```

Firestore wins when a document exists; the compiled defaults fill every gap. The
site therefore keeps the property already built and verified for the visitor
counter: **it works correctly with no Firebase configuration at all.** There is no
blank-site failure mode if Firestore is empty, unreachable, or unconfigured.

Merging is per top-level field (`{ ...defaults, ...docData }`) rather than
wholesale replacement, so a field added to the schema later does not read as
`undefined` on documents written before it existed.

### Firestore data model

One document per content section, under a `content` collection:

| Document | Shape |
|----------|-------|
| `content/profile` | `{ name, handle, role, bioLines[], location, status{text}, email, githubUsername, githubUrl, updatedAt }` |
| `content/socialLinks` | `{ items: [{ name, url, icon, color }], updatedAt }` |
| `content/skills` | `{ technologies: [{ name, icon, color }], tools: [...], updatedAt }` |
| `content/projects` | `{ featured: [ProjectData], additional: [ProjectData], updatedAt }` |
| `content/experience` | `{ items: [{ company, role, dates, status, logoUrl, description[], links[] }], updatedAt }` |
| `content/uses` | `{ categories: [{ category, items: [{ label, name, link? }] }], updatedAt }` |

Chosen over a document-per-item collection because these lists hold well under
twenty entries each: six reads per page load instead of N, each section saves
atomically, and every document stays far below Firestore's 1MB limit.

`updatedAt` is a server timestamp, written on every save.

### Icons: a name registry

`socialLinks.tsx` and `skills.tsx` currently store React elements (`<FaGithub />`),
which are not serializable. Firestore stores the icon's **name** as a string, and
a registry resolves it back to a component:

```ts
export const iconRegistry = { FaGithub, FaXTwitter, /* … */ } satisfies Record<string, IconType>;
export type IconName = keyof typeof iconRegistry;
```

The registry covers every icon currently in use plus a generous set for languages
and tools the owner may add later. An unknown name resolves to a neutral fallback
icon rather than crashing. Adding an icon is a one-line change.

**This is the one breaking change in Phase 1:** four data files change shape from
`icon: ReactNode` to `icon: IconName`, and their consumers render through the
registry.

### Reading: one provider

`<ContentProvider>` fetches all six documents once at app mount and exposes
`useContent()`. The eleven files that currently import from `src/data/` directly
switch to that hook — nine components (`HeroSection`, `SkillSection`,
`Experience`, `Calendar`, `Projects`, `AllProjects`, `ProjectCard`, `ContactMe`,
`Navbar`) and two pages (`BlogLayout`, `UsesLayout`). A single loading state
lives at the app shell rather than a spinner inside every section.

`src/data/posts.ts` also feeds `BlogLayout`, but blog content stays compiled in
Phase 1 — the blog editor is Phase 3, so `BlogLayout` reads posts from the
defaults path only.

Firestore data is shape-guarded at the boundary: a document that fails validation
falls back to its compiled default rather than propagating malformed content into
the UI. The owner is the only writer, but a bad save should not be able to break
the public site.

### Auth

Firebase Auth email/password. The password is verified by Google's servers and
never exists in the codebase, in an environment variable, or in the bundle.

- `/admin/login` — email + password form, `signInWithEmailAndPassword`
- `<AuthProvider>` — `onAuthStateChanged`, exposes `{ user, loading }`
- `<RequireAuth>` — guards `/admin/*`, redirects to login, restores intended route
- Session persists across reloads via Firebase's default local persistence

A client-side password check would be security theatre in a static SPA — the
bundle is readable and nothing server-side enforces it. Firestore Security Rules
are what actually protect the data; the login screen is the interface to them.

### Security Rules

Committed to the repo at `firestore.rules` so they are reviewable and versioned.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /content/{document} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == OWNER_UID;
    }

    match /stats/visitorCount {
      allow read: if true;
      // Unauthenticated visitors must increment the counter, but must not be
      // able to set it to an arbitrary value.
      allow create: if request.resource.data.count == 1;
      allow update: if request.resource.data.count == resource.data.count + 1
                    && request.resource.data.keys().hasOnly(['count']);
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Three things this gets right that a default rules file does not: content is
publicly readable but owner-only writable; the visitor counter accepts an
increment and nothing else, closing the hole where any visitor could overwrite
the count; and everything not explicitly matched is denied.

`OWNER_UID` is the owner's Firebase Auth UID, substituted at deploy time. A UID
is not a secret and is safe to commit.

## Branching

The portfolio build sits on `feat/portfolio-clone`, 55 commits ahead of `main`
and not yet merged. This work branches from that tip as `feat/admin-cms` rather
than from `main`, because it modifies eleven files that only exist on the
portfolio branch.

Consequence to be aware of: `feat/admin-cms` cannot merge to `main` before
`feat/portfolio-clone` does. If the portfolio branch is instead merged first,
this branch rebases onto the result cleanly, since nothing else touches those
files.

## What the owner must do

Roughly ten minutes, walked through step by step:

1. Create a Firebase project and enable Firestore.
2. Enable the **Email/Password** sign-in provider.
3. Create their user account, **choosing their own password**.
4. Provide their Auth UID for the rules file.
5. Deploy `firestore.rules`.
6. Populate `.env` with the `VITE_FIREBASE_*` values.

The assistant does not create the account and does not handle the password.

## Risks

| Risk | Mitigation |
|------|------------|
| Rules misconfigured → world-writable database | Rules committed and reviewed; explicit post-deploy verification that an unauthenticated write is rejected |
| Corrupt content breaks the public site | Shape guards at the Firestore boundary, falling back to compiled defaults |
| Firestore unreachable / quota exhausted | Defaults render; site degrades to last-deployed content rather than failing |
| Free-tier reads | Six reads per page load; the 50k/day free tier covers ~8k daily page loads |
| SEO regression | Accepted and documented above; static meta layer retained |
| Icon name not in registry | Neutral fallback icon; admin offers a picker rather than free text |

## Validation

- `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm build` all pass
- Site renders correctly with **no** Firebase configuration (defaults path)
- Site renders Firestore content when configured, and reflects an edit without a redeploy
- `/admin` redirects to login when signed out; reachable when signed in
- An unauthenticated write to `content/*` is **rejected** — verified, not assumed
- A write to `stats/visitorCount` that is not exactly `+1` is rejected
- Every route keeps exactly one `<h1>` and no skipped heading levels
- No route overflows horizontally at 700/420/400/360/354px
- No password, secret, or `.env` committed

## Out of scope for this pass

- Image, logo, avatar, and PDF upload (Phase 2 — Firebase Storage)
- Blog post authoring (Phase 3)
- Analytics dashboard (Phase 2)
- Navbar, SEO, and section-visibility editing (Phase 2)
- Deployment; creating the owner's Firebase project or account
