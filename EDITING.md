# Editing this site

Everything is edited by changing files in this repo. Commit, push, and Vercel
rebuilds. There is no admin panel and no database — what the files say is what
the site shows.

---

## Where each thing lives

| What you want to change | File |
|---|---|
| Name, handle, role, bio, location, email | `src/data/profile.ts` |
| The small social icon buttons | `src/data/socialLinks.tsx` |
| The two big featured cards | `src/data/featuredSocials.ts` |
| Skills and tools | `src/data/skills.tsx` |
| Projects | `src/data/projects.ts` |
| Work experience | `src/data/experience.tsx` |
| The /uses page | `src/data/uses.ts` |
| Every tooltip's wording | `src/data/tooltips.ts` |
| Which image files exist | `src/data/images.ts` |
| Brand colours per platform | `src/data/socialPlatforms.ts` |

---

## Changing your profile picture

Replace `public/images/profile/avatar.png` with your own file, keeping the
name. Square images work best — it is displayed at 140×140 and cropped to fill.

The QR code beside it is `public/images/profile/qr-code.png`.

---

## Adding a project image

1. Put the image in `public/images/projects/` — for example `myapp.png`
2. Register it in `src/data/images.ts`:

```ts
projects: {
  memoryos: '/images/projects/memoryos.svg',
  myapp: '/images/projects/myapp.png',   // add this line
}
```

3. Point the project at it in `src/data/projects.ts`:

```ts
banner: userImages.projects.myapp,
```

**Size the image 300×170** (or any 30:17 ratio). That is exactly the box it
fills, so a matching image needs no cropping and nothing in the layout shifts.

---

## Changing your featured social cards

Both cards live in `src/data/featuredSocials.ts`. To swap one, change its
`platform` — the icon and every colour follow automatically. You never write a
hex value.

```ts
{
  platform: 'discord',            // <- the only line that changes the look
  title: 'Tech Nerds',
  subtitle: 'For Developers',
  verified: false,
  statusDot: '#1ef801',           // small coloured dot; '' for none
  buttonLabel: 'Join :)',
  buttonUrl: 'https://discord.gg/yourinvite',
}
```

### Platforms you can use

`facebook` · `instagram` · `youtube` · `tiktok` · `whatsapp` · `x` · `threads` ·
`reddit` · `linkedin` · `pinterest` · `snapchat` · `discord` · `telegram` ·
`wechat` · `messenger` · `twitch` · `tumblr` · `line` · `viber` · `kuaishou` ·
`github` · `email`

Each brings its real brand colour. Two are deliberately not the literal brand
value, because the brand colour is black and this page is nearly black:

- **X** and **Threads** use a white button with dark text, which is what those
  apps themselves do in dark mode
- **Snapchat** keeps its yellow but uses black text, the only fill here that
  needs it

Typing a platform name that does not exist is a build error, not a blank card.

---

## Changing tooltips

All wording is in `src/data/tooltips.ts`. The navbar's "Open-source" tooltip is
separate, in `profile.starTooltip`, because it sits with the rest of the
profile.

---

## Bold text in your bio

Wrap words in double asterisks:

```ts
bioLines: ['Hi, I am a **Full Stack Developer** based in **Turkey**'],
```

Half-finished syntax is safe — `**Full Stack` with no closing pair renders as
literal text rather than breaking the page.

---

## Adding a blog post

Posts are written in the admin, not in code. Go to **/admin → Blog → New post**,
give it a title, and write.

The article is one continuous document. Press <kbd>Enter</kbd> for a new
paragraph. Press <kbd>/</kbd> on an empty line to open the block menu — type to
search it (`/chart`, `/quiz`, `/mermaid`), move with the arrow keys, choose with
<kbd>Enter</kbd>, dismiss with <kbd>Esc</kbd>. <kbd>Backspace</kbd> on an empty
block removes it.

You type straight into the block you picked; there is no separate form. Blocks
that keep <kbd>Enter</kbd> for themselves — code, terminal, diff — are left with
<kbd>Cmd</kbd>+<kbd>Enter</kbd>. A few blocks carry settings with nowhere to type
them (a chart's type, an image's width); those sit behind the ⚙ on the block.

Slug and summary live under **Post settings**. Leave the slug blank and it is
built from the title; leave the summary blank and the first paragraph is used.
A post stays off `/blogs` until **Published** is ticked.

### Inline formatting

Select text and use the toolbar that appears, or type the syntax directly:

| Syntax | Result |
| --- | --- |
| `**text**` | bold |
| `++text++` | underline |
| `--text--` | strikethrough |
| `~~text~~` | highlight |
| `^{text}` / `~{text}` | superscript / subscript |
| `[text](url)` | link |
| `??text\|explanation??` | tooltip on hover |
| `@name` / `#tag` | mention / hashtag |
| `[^1]` | footnote marker, pointing at a Footnotes block |
| `{{#ff0000:text}}` | coloured text |

Half-finished syntax is safe: `**Full Stack` with no closing pair renders as
literal text rather than breaking the page.

### Adding a new block type

Blocks are a registry, not a switch statement. Write the component in
`src/blog/blocks/`, call `registerBlock({ meta, create, Block })` once, and add
the file to `src/blog/blocks/index.ts`. It then appears in the block menu, in
search, and in published articles with nothing else to change. If it needs an
icon, add that icon to `src/data/iconRegistry.tsx` — an unregistered name falls
back to a question mark.

Anything with a heavy dependency (charts, diagrams, maths, highlighting) must be
loaded with `React.lazy` so an article that does not use it never downloads it.

---

## Your resume

Replace `public/resume/resume.pdf`. The page embeds whatever is at that path.

---

## Spacing

Section spacing is one value: `--section-gap` in `src/App.css`. Change it there
and every section moves together.

---

## What uses Firebase

The visitor counter in the footer, and everything the admin edits — your
profile, social links, projects, experience, uses, and blog posts all live in
Firestore. `.env` is required and must never be committed.

Read access is public for published content; writing anything requires signing
in at `/admin` as the owner. That rule lives in `firestore.rules`, where the
owner's id is the `OWNER_UID` placeholder — the real value is only ever pasted
into the Firebase console, never into this repository.
