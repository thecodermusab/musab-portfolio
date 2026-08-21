# Public site redesign + uploads — plan

> Owner supplied eight reference screenshots on 2026-08-21 and chose delivery
> one section at a time. Source of truth for what "done" looks like is those
> screenshots; this file records the decisions made about them.

## Decisions taken (owner, 2026-08-21)

| Question | Answer |
|----------|--------|
| Two featured social cards | **X + Instagram now**, but the pair must be **editable later** — so this is a CMS section, not hardcoded |
| Project banners vs uploads | **Uploads first**, so the owner can fill banners in themselves |
| Work-experience chevron | Expands to reveal the **existing description bullets** |
| Delivery | All of it, **one section at a time** |

**Ordering note.** The delivery list originally put uploads last, but the
banner answer requires uploads *before* project cards. Uploads therefore move
to position 7, project cards to 8. Both answers are satisfied.

## Order of work

1. **Bio** — bold runs inside bio lines
2. **Skills** — icon + label row layout
3. **Social buttons + two featured cards** (X + Instagram, CMS-editable)
4. **Remove the blue circle smiley** from the profile
5. **Work experience** — dashed timeline, status dot, logo, status pill, expandable bullets
6. **Uses** — table rows: `Label —— Name` + external-link icon, dashed separators
7. **Uploads (Phase 2A)** — Storage rules, upload field, wired to avatar/banners/logos/resume
8. **Project cards** — banner left, title + Live/GitHub buttons, description, "Technologies Used:" pills

## Per-item notes

### 1. Bio bold
Bio lines are plain strings today. Bold needs to survive a round trip through
Firestore and stay editable, so it must be **syntax in the string**, not
markup: `**text**` renders bold, matching the inline syntax already specced for
the Phase 3 blog editor. Reuse one parser for both. Unmatched `**` renders
literally rather than throwing.

### 3. Featured social cards
Owner explicitly wants to change these later, so: new `content/featuredSocials`
document, `{ items: [{ platform, displayName, handle, avatarUrl, tagline,
verified, buttonLabel, buttonUrl, accent }] }`, capped at two, with its own
admin editor. Discord's variant (green dot + tagline + coloured Join button) is
the same shape — `tagline` and `accent` cover it — so switching to Discord later
is data, not code.

### 5. Work experience
Status drives the dot colour: active → green, done → red. Chevron expands the
bullets that already exist in `content/experience`. Needs an accessible
disclosure (button + `aria-expanded`), not a bare chevron.

### 6. Uses
Rows already carry `label`, `name`, `link`. The external-link icon renders only
when `link` is non-empty — several entries have none.

### 7. Uploads
Per the Phase 2/3 spec: `storage.rules` public-read / owner-write, 5MB ceiling,
image-and-PDF allowlist. **Owner must enable Storage in the console and publish
the rules** — same handoff as Firestore. Deterministic paths so re-uploading
replaces rather than accumulates.

### 8. Project cards
Blocked on 7 for real banners; the labelled placeholder already in
`ProjectCard` covers the gap until then.

## Constraints carried from earlier work

- No new npm dependencies; no `any`
- All four gates pass: typecheck, lint, format:check, build
- Exactly one `<h1>` per route, no skipped heading levels
- No horizontal overflow at 700/420/400/360/354px — measured, not eyeballed
- Every indefinite animation guarded by `prefers-reduced-motion`
- The site must still work with **no** Firebase configuration
- No `.env`, secret, or real UID committed; repo keeps the `OWNER_UID` placeholder
