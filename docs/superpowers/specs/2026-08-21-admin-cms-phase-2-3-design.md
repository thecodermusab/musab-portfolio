# Admin CMS — Phase 2 & 3 Design

> Completes the owner-editable surface begun in Phase 1: file uploads, the
> remaining content sections, an analytics view, and a blog post editor.
> Cross-reference: [Phase 1 design](./2026-08-20-admin-cms-design.md),
> [Phase 1 execution ledger](../execution/2026-08-20-admin-cms-ledger.md).

## Prerequisite — not optional

**Phase 1's save path has never been executed.** Firebase is unconfigured, so
signing in, writing to Firestore, live reflection, persistence, the security
rules' deny-checks, and the visitor counter are all reasoned-correct but
unexercised.

Both Critical defects found in Phase 1's final review lived precisely in that
unexercised path — five of six editors could not save at all, and two fields
could not be typed into. Every editor added here reuses the same
`useSectionEditor` hook and `saveSection` service.

**No Phase 2 or 3 implementation begins until Phase 1 is verified end to end
against a real Firebase project.** Building further on an unverified foundation
is how one latent defect becomes six.

## Goal

Make every remaining item on the owner's original list editable from `/admin`,
and give them a private view of their own traffic.

## Scope

### Phase 2

| Group | What it covers |
|-------|----------------|
| **Uploads** | Profile photo, QR code, project banners, experience logos, resume PDF |
| **Remaining sections** | Navbar links, SEO meta (title/description/OG image), section visibility |
| **Analytics** | Per-route view counts and a rolling daily series, owner-only |

### Phase 3

| Group | What it covers |
|-------|----------------|
| **Blog editor** | Create, edit, publish, unpublish, delete posts using all 22 blog components |

### Out of scope for both

- Multi-author support, drafts with revision history, scheduled publishing
- Image transformation (resizing, cropping, format conversion) — uploads are stored as provided
- Comments, tags, search, RSS
- Migrating the existing sample post (it stays a React file; see Phase 3)

---

## Phase 2A — Uploads

### Approach

Firebase Storage, which ships inside the already-installed `firebase` package —
**no new npm dependency**. A shared `<FileField>` primitive uploads to a
deterministic path, then writes the resulting download URL into the same
Firestore content documents Phase 1 already manages.

That last point matters: uploads do not introduce a second content model. The
image *bytes* live in Storage; the *reference* stays an ordinary string field in
`content/*`, exactly as it is today. Every existing consumer keeps working
unchanged, and an empty string keeps meaning "no image" — which `ProjectCard`
already renders as a labelled placeholder.

### Storage layout

```
uploads/profile/avatar
uploads/profile/qr
uploads/projects/{slug}
uploads/experience/{slug}
uploads/resume/resume.pdf
```

Deterministic paths rather than generated ids, so re-uploading replaces rather
than accumulating. Orphaned files from a deleted project are acceptable
leakage — a delete-on-remove flow adds failure modes (delete succeeds, Firestore
write fails) disproportionate to the cost of a few stray files in a personal
portfolio's bucket.

### Storage security rules

A second rules file, `storage.rules`, mirroring the Firestore posture:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.uid == 'OWNER_UID'
                   && request.resource.size < 5 * 1024 * 1024
                   && (request.resource.contentType.matches('image/.*')
                       || request.resource.contentType == 'application/pdf');
    }
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

Public read (the site serves these to visitors), owner-only write, with a size
ceiling and a content-type allowlist. The size and type constraints are not
decoration: without them a compromised session could fill the bucket, and
`contentType` gating blocks an HTML file uploaded to a same-origin-ish path.

### Cost surface

Storage has its own free tier (5GB stored, 1GB/day downloaded). A portfolio's
handful of images sits far inside it. Worth stating in the setup guide so the
owner isn't surprised by a second billable service appearing on their project.

---

## Phase 2B — Remaining content sections

Three new sections following the exact Phase 1 pattern — a Firestore document,
a compiled default, a shape guard, and an editor built from existing primitives:

| Section | Document | Shape |
|---------|----------|-------|
| Navbar | `content/navbar` | `{ links: [{ to, label, visible }] }` |
| SEO | `content/seo` | `{ title, description, ogImage }` |
| Visibility | `content/visibility` | `{ sections: { skills, experience, projects, uses, contact } }` |

**SEO carries a caveat the owner must understand.** The static tags in
`index.html` are what social-media crawlers read, because they do not execute
JavaScript. Editing SEO here updates `document.title`, the meta description, and
the canonical at runtime — which Google honours, since it renders JS — but a
Slack or LinkedIn unfurl will still show whatever is compiled into
`index.html`. The editor must say so inline rather than implying otherwise.

**Visibility toggles hide sections, they do not delete content.** Turning off
"Experience" hides the section from the home page; the entries remain in
Firestore and reappear when re-enabled.

---

## Phase 2C — Analytics

### Why not Vercel's API

`@vercel/analytics` is a *write*-side tracking script. Reading the data requires
Vercel's REST API with an access token, and a static SPA cannot hold a secret —
every `VITE_*` value ships in the browser bundle. Proxying through a Vercel
serverless function would work but adds a function, ties the admin to Vercel
hosting, and introduces a second deployment artifact.

### Approach: own counters

Extend the existing visitor counter into per-route and per-day counts in
Firestore. No secrets, no new services, and the data is the owner's.

```
stats/visitorCount                  (existing, unchanged)
stats/routes    { "/": n, "/projects": n, … }
stats/daily     { "2026-08-21": n, … }
```

The rules follow the same increment-only shape Phase 1 established, and carry
the same accepted limitation: **the rules bound each write's value, not its
rate.** An anonymous script can still inflate counts and burn the project's
daily write quota. That is inherent to counting anonymous visitors client-side
and is documented rather than solved; App Check is the mitigation if the site
ever draws hostile attention.

`stats/daily` needs a bounded key set — 365 keys/year is fine for a 1MB
document, but it should prune to a rolling window rather than growing forever.

The dashboard itself is a seventh admin tab: totals, a per-route table, and a
simple inline-SVG sparkline for the daily series. No charting dependency.

---

## Phase 3 — Blog editor

### The structural problem

The 22 blog components are not one kind of thing. Sixteen are **block-level** and
map cleanly onto an editor's block list. Six are **inline** — they live inside a
paragraph's text:

| Block-level (16) | Inline (6) |
|------------------|------------|
| BlogTitle, BlogHeader, BlogDesc, BlogParagraph, BlogTip, BlogWarn, BlogDontDo, BlogOrderedList, BlogUnorderedList, BlogImage, BlogImages, BlogTerminal, BlogCodeBlock, BlogTextLine, BlogButtonsContainer, BlogAuthor | WhiteBoldHighlight, NormalHighlight, CustomColorHighlight, BlogLink, BlogEmoji, BlogButton |

True WYSIWYG for inline formatting means a `contentEditable` rich-text editor.
With no new dependencies permitted, that means hand-writing selection handling,
range manipulation, and undo — the single largest and most defect-prone piece of
this entire project, and out of proportion to its value here.

### Approach: blocks for structure, inline syntax for the rest

A post is an ordered array of typed blocks. Text-bearing blocks carry a plain
string that supports a small inline syntax, parsed at render time into the six
inline components:

| Syntax | Renders as |
|--------|------------|
| `**text**` | `WhiteBoldHighlight` |
| `~~text~~` | `NormalHighlight` |
| `{{color:text}}` | `CustomColorHighlight` |
| `[text](url)` | `BlogLink` |
| `![alt](url)` | `BlogEmoji` |
| `[[text\|url]]` | `BlogButton` |

The parser is a single pure function with no dependency, and — importantly —
**unmatched syntax renders as literal text rather than throwing.** A half-typed
`[link` must not break the post.

### Data model

```
posts/{slug}  { slug, title, desc, published, updatedAt,
                blocks: [{ type, ...props }] }
```

A collection rather than one document, because posts grow unbounded — the one
place Phase 1's one-document-per-section shape stops fitting.

`published: false` hides a post from `/blogs` while keeping it reachable by
direct URL for preview. **Security note:** hiding must be enforced in the
Firestore rules, not merely by filtering client-side, or an unpublished draft is
readable by anyone who queries the collection.

### Rendering

A `<BlogRenderer blocks={…} />` maps each block to its existing component. The
existing sample post stays a React file — the renderer is additive, the two
coexist, and nothing about the current post needs migrating.

### The realistic scale

This is the largest single piece of the project: a block palette, per-block
editors for sixteen types, reordering, the inline parser, the renderer, the
posts collection with its own rules, and a live preview. It should be planned as
its own phase with its own task breakdown, not folded into Phase 2.

---

## Risks

| Risk | Mitigation |
|------|------------|
| Building on an unverified Phase 1 | **Blocking prerequisite** — Phase 1 verified end to end first |
| Storage rules misconfigured → open bucket | Rules committed and reviewed; explicit post-deploy denial check, as Phase 1 did |
| Upload of a huge file or wrong type | Size ceiling and content-type allowlist in rules, plus client-side pre-checks for a decent error |
| Unpublished posts readable by anyone | Enforced in rules, not client-side filtering |
| Inline parser breaks a post on malformed input | Pure function; unmatched syntax renders literally, never throws |
| `stats/daily` growing without bound | Rolling window with pruning |
| Counter griefing / quota exhaustion | Accepted and documented, as in Phase 1; App Check is the escalation |
| SEO editor implying more than it delivers | Inline explanation that social crawlers read the compiled `index.html` |

## Validation

- All four gates pass; no new npm dependencies; no `any`
- The site still works with **no** Firebase configuration, making zero requests to any Firebase endpoint
- Every route keeps exactly one `<h1>` and no skipped heading levels
- No route overflows horizontally at 700/420/400/360/354px
- An unauthenticated write to `uploads/*` is **rejected** — verified, not assumed
- An unauthenticated read of an unpublished post is **rejected**
- A file over the size ceiling and a disallowed content type are both **rejected**
- No `.env`, secret, or real UID committed

## Sequencing

1. **Phase 1 verification** (owner-blocked — Firebase setup)
2. **Phase 2B** — remaining sections; smallest, reuses the proven pattern exactly
3. **Phase 2A** — uploads; new service, new rules
4. **Phase 2C** — analytics; independent of the content model
5. **Phase 3** — blog editor; its own plan

2B before 2A deliberately: it re-exercises the Phase 1 pattern on new sections
and would surface any remaining latent defect in the shared hook before uploads
add a second failure surface on top.
