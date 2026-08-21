# Block-based blog system — plan

> Owner supplied a 50-feature spec on 2026-08-21. This is the staged plan.
> Scale is realistically weeks; delivering it in waves keeps each wave working
> rather than leaving fifty half-blocks.

## Decisions taken

| Question | Answer |
|----------|--------|
| New dependencies | **Allowed**: `shiki` (highlighting), `@dnd-kit/*` (drag-and-drop) |
| Comments | **UI only** — rendered against a data shape, no visitor auth or storage |

## What already exists (2026-08-21)

Built earlier the same day, and this extends it rather than replacing it:
typed blocks, a renderer, a palette, a Firestore `posts` collection, an inline
tokeniser (`**bold**`, links, buttons and three more), the draft/publish flag,
and its security rule. Sixteen block types map onto the site's existing 22 blog
components.

## The one architectural change

Blocks currently are `{ type, ...props }` and the renderer is a `switch`. The
spec asks for `{ id, type, data, settings }` and a registry, so a new block type
is a registry entry rather than three edits in three switch statements.

That is the Phase 1 work, and everything else depends on it.

## Phases

### Phase 1 — foundation
- Block shape `{ id, type, data, settings }`; stable ids so drag-and-drop and
  React keys stop relying on array index
- `blockRegistry`: type → `{ meta, View, Editor }`
- Renderer and editor driven by the registry
- Full post model: id, slug, title, subtitle, excerpt, coverImage, author,
  category, tags, status, blocks, createdAt, updatedAt, publishedAt
- Status becomes `draft | published | scheduled | archived`
- Migrate the 16 existing block types

### Phase 2 — blocks
One `Callout` primitive with nine variants (idea, tip, note, warning, success,
example, takeaway, error, solution) rather than nine components. Then table,
comparison table, checklist, quote, steps, tabs, accordion, FAQ, pros/cons,
file tree, API request/response, JSON viewer, code diff, link preview, GitHub
card, video embed, gallery, file download, CTA.

### Phase 3 — editor
Slash command with search, icons, descriptions and categories; drag-and-drop
reordering; floating format toolbar; duplicate; block settings; autosave.

### Phase 4 — reading
Article header, table of contents with scroll-spy, reading progress, reading
time, tags, category, related posts, prev/next, author card, share, comments UI.

## Constraints carried forward

- All four gates pass: typecheck (`tsc -b`), lint, format, build
- No `any`
- Exactly one `<h1>` per route, no skipped heading levels
- No horizontal overflow at 700/420/400/360/354px — measured, not eyeballed
- Every indefinite animation guarded by `prefers-reduced-motion`
- Drafts denied in the Firestore rules, never merely filtered client-side
- Highlighting lazy-loads, so a reader only pays for it on posts with code
