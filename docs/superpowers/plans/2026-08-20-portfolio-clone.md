# Musab's Portfolio Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full personal portfolio site for Musab Moahmed by cloning the reference site's exact design system, component structure, and architecture (documented in this repo's DESIGN.md / ARCHITECTURE.md / COMPONENTS.md / CONTENT_SCHEMA.md), populated with Musab's content.

**Architecture:** React 19 + Vite 7 + TypeScript 5 SPA, React Router 7 for client-side routing, plain hand-written CSS (no framework), content in typed TypeScript data files, Firebase Firestore for a visitor counter, deployed to Vercel.

**Tech Stack:** React 19.1.1, Vite 7.3.6, TypeScript 5.8.3, React Router 7.8.2, react-icons 5.5.0, firebase 12.2.1, @vercel/analytics 1.5.0, react-github-calendar 4.5.10, pnpm 9.x.

**Spec:** `docs/superpowers/specs/2026-08-20-portfolio-clone-design.md` (this plan implements it; also cross-reference the repo's `DESIGN.md`, `ARCHITECTURE.md`, `COMPONENTS.md`, `CONTENT_SCHEMA.md`, `AGENTS.md` — executors should have these open).

## Global Constraints

- **No test framework in this stack.** ARCHITECTURE.md's tech table lists no Jest/Vitest/RTL — do not add one. Every task's "test cycle" is: `pnpm typecheck`, `pnpm build`, `pnpm lint` all passing, plus (for any task that changes visible UI) a manual check of `pnpm dev` against the reference screenshots at breakpoints 700/420/400/360/354px.
- **Never modify design token values** — colors, spacing, radii, shadows, animation timings all come verbatim from DESIGN.md. Copy exact values; never approximate.
- **Never add new runtime npm dependencies** beyond the ones listed in Tech Stack above. The one exception is a single ephemeral `npx qrcode` invocation in Task 4 to generate a static asset — it is never added to `package.json`.
- **Never use `any`.** TypeScript strict mode, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` all enabled.
- **Container max-width is 700px everywhere.** Breakpoints: 700 / 420 / 400 / 360 / 354 / 340px (navbar micro only). Never remove a breakpoint.
- **Content lives in `src/data/*` files, not hardcoded in components**, wherever the content is personal/editable data (this is a stricter reading of AGENTS.md's own guardrail table than CONTENT_SCHEMA.md's "as-is" description of the reference repo, which we are not literally forking).
- **Package manager is pnpm only.** Dev server runs on port 3000.
- **Never commit `.env`.** Only `.env.example` with placeholder values is committed.

---

## Task 1: Project Scaffold + Design Token Foundation

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml` (not needed — skip), `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`, `.prettierrc`, `.gitignore`, `.env.example`, `vercel.json`
- Create: `index.html`
- Create: `src/main.tsx`, `src/App.tsx` (minimal placeholder), `src/index.css`, `src/App.css`, `src/vite-env.d.ts`

**Interfaces:**
- Produces: CSS custom properties on `:root` in `src/App.css` — every later task styles against `var(--token-name)`. Full token list below is authoritative; do not invent new tokens or rename these.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "musab-portfolio",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "firebase": "^12.2.1",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "react-github-calendar": "^4.5.10",
    "react-icons": "^5.5.0",
    "react-router-dom": "^7.8.2",
    "@vercel/analytics": "^1.5.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.17.0",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "@vitejs/plugin-react": "^4.3.4",
    "eslint": "^9.17.0",
    "eslint-plugin-react-hooks": "^5.1.0",
    "eslint-plugin-react-refresh": "^0.4.16",
    "globals": "^15.14.0",
    "prettier": "^3.4.2",
    "typescript": "^5.8.3",
    "typescript-eslint": "^8.19.0",
    "vite": "^7.3.6"
  }
}
```

- [ ] **Step 2: Write `vite.config.ts`**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
});
```

- [ ] **Step 3: Write TypeScript configs**

`tsconfig.json`:
```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`tsconfig.app.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

`tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Write `eslint.config.js`**

```javascript
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
);
```

- [ ] **Step 5: Write `.prettierrc`, `.gitignore`, `.env.example`**

`.prettierrc`:
```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

`.gitignore`:
```
node_modules
dist
dist-ssr
*.local
.env
.env.*.local
.DS_Store
*.log
*.tsbuildinfo
.superpowers
```

(`.superpowers` holds the execution workspace's scratch files — it must stay ignored.
`*.tsbuildinfo` is the incremental-build cache `tsc -b` emits at the repo root; without
this line every later task's `git add -A` would sweep it into a commit.)

`.env.example`:
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
VITE_DECORATION_IMAGE=
```

- [ ] **Step 6: Write `vercel.json`**

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

- [ ] **Step 7: Write `index.html` (shell only — full SEO meta comes in Task 15)**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
    <title>Musab Moahmed — Full Stack Developer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Write `src/vite-env.d.ts`**

```typescript
/// <reference types="vite/client" />
```

- [ ] **Step 9: Write `src/index.css` (reset)**

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}

body {
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
    'Open Sans', 'Helvetica Neue', sans-serif;
}

img,
picture,
svg {
  display: block;
  max-width: 100%;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font: inherit;
  cursor: pointer;
}

ul,
ol {
  list-style: none;
}
```

- [ ] **Step 10: Write `src/App.css` (design tokens — the authoritative source every later task styles against)**

```css
:root {
  /* Backgrounds */
  --bg-primary: #0b0d0e;
  --bg-surface: #1a1b1c;
  --bg-surface-elevated: #232326;
  --bg-surface-subtle: #151515;
  --bg-loading: #0a0a0a;
  --bg-avatar-border: #0a0a0b;
  --bg-skeleton: #18181b;
  --bg-gradient-start: #1a1a1a;
  --bg-gradient-end: #0d0d0d;
  --bg-tweet: #1f1f23;

  /* Text */
  --text-primary: #ffffff;
  --text-secondary: #b3b3b3;
  --text-tertiary: #b4b4b4;
  --text-muted: #999999;
  --text-faint: #71767b;
  --text-dim: #666666;
  --text-faintest: #555555;
  --text-ghost: #333333;

  /* Borders */
  --border-default: #444444;
  --border-hover: #888888;
  --border-subtle: rgba(255, 255, 255, 0.1);
  --border-inset: #ffffff14;
  --border-inset-highlight: #ffffff33;

  /* Accents */
  --accent-blue: #3b82f6;
  --accent-blue-hover: #60a5fa;
  --accent-amber: #f59e0b;
  --accent-green: #1ef801;
  --accent-green-surface: #22c55e;
  --accent-red: #ef4444;
  --accent-yellow: #fbbf24;
  --accent-discord: #5865f2;
  --accent-discord-hover: #4752c4;
  --accent-discord-green: #23a559;

  /* Status */
  --status-active: #02ff67ff;
  --status-active-bg: #091d11;
  --status-active-glow: rgba(2, 255, 103, 0.5);
  --status-past: #ff3333;
  --status-past-bg: #1d0909;
  --status-past-glow: rgba(255, 51, 51, 0.5);
  --status-future: #ffaa00;
  --status-future-bg: #1d1509;
  --status-future-glow: rgba(255, 170, 0, 0.5);
  --status-role: #4ade80;

  /* Blog */
  --blog-tag-bg: #18181b;
  --blog-tip-border: #22c55e;
  --blog-tip-bg: rgba(34, 197, 94, 0.05);
  --blog-tip-text: #86efac;
  --blog-warn-border: #fbbf24;
  --blog-warn-bg: rgba(251, 191, 36, 0.05);
  --blog-warn-text: #fde047;
  --blog-dont-border: #ef4444;
  --blog-dont-bg: rgba(239, 68, 68, 0.05);
  --blog-dont-text: #fca5a5;
  --blog-highlight-white: rgba(255, 255, 255, 0.15);
  --blog-highlight-normal: rgba(255, 255, 255, 0.08);
  --blog-text-line-bg: rgba(255, 255, 255, 0.03);

  /* Heart / overlay */
  --heart-hover: rgb(190, 29, 29);
  --heart-glow: #e63946aa;
  --overlay-hover: #0008;
  --selection-bg: rgba(180, 180, 180, 0.3);
  --scrollbar-track: rgba(255, 255, 255, 0.02);

  /* Calendar */
  --cal-level-0: #383838;
  --cal-level-1: #606060;
  --cal-level-2: #8c8c8c;
  --cal-level-3: #bababa;
  --cal-level-4: #ebebeb;

  /* Typography */
  --font-body: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
    'Open Sans', 'Helvetica Neue', sans-serif;
  --font-ui: 'Figtree', sans-serif;
  --font-mono: 'JetBrains Mono', 'Courier New', monospace;
  --font-mono-alt: 'JetBrains Mono', 'JetBrains Mono Fallback', sans-serif;

  --text-xs: 0.6rem;
  --text-sm: 0.7rem;
  --text-base-sm: 0.75rem;
  --text-base: 0.85rem;
  --text-md: 0.9rem;
  --text-body: 0.95rem;
  --text-body-lg: 1rem;
  --text-lg: 1.1rem;
  --text-xl: 1.3rem;
  --text-2xl: 1.5rem;
  --text-3xl: 2rem;
  --text-4xl: 2.5rem;

  /* Spacing */
  --container-max: 700px;
  --container-padding: 18px;
  --container-padding-md: 25px;
  --container-padding-sm: 20px;
  --space-1: 2px;
  --space-2: 4px;
  --space-3: 6px;
  --space-4: 8px;
  --space-5: 10px;
  --space-6: 12px;
  --space-8: 16px;
  --space-10: 20px;
  --space-12: 24px;
  --space-16: 32px;
  --space-20: 40px;
  --space-24: 48px;

  /* Radius */
  --radius-sm: 2px;
  --radius-md: 3px;
  --radius-lg: 4px;
  --radius-xl: 6px;
  --radius-2xl: 8px;
  --radius-3xl: 10px;
  --radius-pill: 999px;
  --radius-full: 50%;
  --radius-round: 50px;

  /* Shadows */
  --shadow-sm: 0px 4px 16px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 6px 16px rgba(0, 0, 0, 0.25);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.1);
  --shadow-card: 0 2px 8px -4px #0006;
  --shadow-btn: 0px 32px 64px -16px #0006, 0px 16px 32px -8px #0006, 0px 8px 16px -4px #0004,
    0px 4px 8px -2px #0004, 0px -8px 16px -1px #0003, 0px 2px 4px -1px #0004,
    0px 0px 0px 1px #000, inset 0px 0px 0px 1px #ffffff14, inset 0px 1px 0px #ffffff33;
  --shadow-btn-hover: 0px 40px 80px -16px #0008, 0px 20px 40px -8px #0008,
    0px 12px 20px -4px #0006, 0px 6px 12px -2px #0006, 0px -12px 20px -1px #0004,
    0px 4px 8px -1px #0006, 0px 0px 0px 1px #000, inset 0px 0px 0px 1px #ffffff20,
    inset 0px 1px 0px #ffffff40;

  /* Motion */
  --duration-fast: 0.2s;
  --duration-normal: 0.25s;
  --duration-slow: 0.3s;
  --duration-slower: 0.6s;
  --duration-page: 0.8s;
  --ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --ease-material: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-loading: cubic-bezier(0.5, 0, 0.9, 1);
}

html,
body {
  background: var(--bg-primary);
  color: var(--text-secondary);
  font-family: var(--font-body);
}

::selection {
  background: var(--selection-bg);
}

::-webkit-scrollbar {
  width: 10px;
}
::-webkit-scrollbar-track {
  background: var(--scrollbar-track);
}
::-webkit-scrollbar-thumb {
  background: var(--border-subtle);
  border-radius: var(--radius-3xl);
}

.container {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--container-padding);
  scroll-margin-top: 50px;
}

@media (max-width: 700px) {
  .container {
    padding: 0 var(--container-padding-md);
  }
}
@media (max-width: 400px) {
  .container {
    padding: 0 var(--container-padding-sm);
  }
}
```

- [ ] **Step 11: Write minimal `src/main.tsx` and `src/App.tsx`**

`src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './App.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`src/App.tsx` (placeholder — replaced fully in Task 2):
```tsx
function App() {
  return <div className="container">Scaffold OK</div>;
}

export default App;
```

- [ ] **Step 12: Install and verify**

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Expected: install succeeds with no `any`-related lint errors, `tsc -b && vite build` produces `dist/`, `pnpm dev` serves a dark page reading "Scaffold OK" on `http://localhost:3000`.

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "Scaffold Vite + React + TS project with design token system"
```

---

## Task 2: Routing Shell (Navbar, Loading, ClickSpark, App.tsx, stub pages)

**Files:**
- Create: `src/components/navbar/Navbar.tsx`, `src/components/navbar/Navbar.css`
- Create: `src/components/loading/Loading.tsx`, `src/components/loading/Loading.css`
- Create: `src/components/ClickSpark.tsx`
- Create: `src/utils/lazyWithDelay.ts`
- Create: `src/pages/home/Home.tsx` (stub), `src/pages/ProjectsLayout.tsx` (stub), `src/pages/blogs/BlogLayout.tsx` (stub), `src/pages/uses/UsesLayout.tsx` (stub), `src/pages/resume/ResumeLayout.tsx` (stub), `src/pages/notFound/PageNotFound.tsx` (stub)
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `.container` class and CSS tokens from Task 1's `App.css`.
- Produces: `lazyWithDelay<T>(factory: () => Promise<{ default: T }>, delayMs?: number): React.LazyExoticComponent<T>` — used by every route registration from here on. Route paths fixed as: `/`, `/home`, `/projects`, `/blogs`, `/blogs/:slug` (sample post added in Task 13 at `/blogs/how-i-plan-before-i-build`), `/uses`, `/resume`, `*`.

- [ ] **Step 1: Write `src/utils/lazyWithDelay.ts`**

The artificial delay exists for one reason: to make the loading animation visible. It is
therefore applied to the **first** lazy load of a session only — the initial page load,
which is the only time a `<Suspense>` fallback actually renders.

React Router v7 wraps navigations in `startTransition`, which deliberately keeps the
current page on screen instead of showing the fallback. So a per-navigation delay would
produce a dead click — 2.5 seconds of nothing visibly happening — without ever showing the
animation it was meant to showcase. A session-scoped flag gives the intended reveal on
arrival and instant in-app navigation thereafter.

```typescript
import { lazy, type ComponentType } from 'react';

// The loading animation is only ever visible on the initial mount, so only the
// first lazy load pays the delay. Later navigations resolve immediately.
let isFirstLoad = true;

export function lazyWithDelay<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>,
  delayMs = 2500,
) {
  return lazy(() => {
    const delay = isFirstLoad ? delayMs : 0;
    isFirstLoad = false;
    return Promise.all([factory(), new Promise((resolve) => setTimeout(resolve, delay))]).then(
      ([module]) => module,
    );
  });
}
```

- [ ] **Step 2: Write `Loading` component**

`src/components/loading/Loading.tsx`:
```tsx
import './Loading.css';

function Loading() {
  return (
    <div className="loading-screen">
      <svg
        className="loading-trace"
        width="120"
        height="120"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <rect x="40" y="40" width="40" height="40" rx="4" stroke="var(--accent-green)" strokeWidth="2" />
        <path
          className="loading-trace-path"
          d="M60 10 V40 M60 80 V110 M10 60 H40 M80 60 H110"
          stroke="var(--accent-green)"
          strokeWidth="2"
          strokeDasharray="30"
          strokeDashoffset="30"
        />
      </svg>
      <p className="loading-text">Just a second babe...</p>
    </div>
  );
}

export default Loading;
```

`src/components/loading/Loading.css`:
```css
.loading-screen {
  position: fixed;
  inset: 0;
  background: var(--bg-loading);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-10);
  z-index: 2000;
}

.loading-trace-path {
  animation: loading-flow 3s var(--ease-loading) infinite;
}

@keyframes loading-flow {
  0% {
    stroke-dashoffset: 30;
  }
  50% {
    stroke-dashoffset: 0;
  }
  100% {
    stroke-dashoffset: -30;
  }
}

.loading-text {
  font-family: var(--font-mono);
  color: var(--text-dim);
  font-size: var(--text-base);
}
```

- [ ] **Step 3: Write `ClickSpark`**

`src/components/ClickSpark.tsx`:
```tsx
import { useRef, useEffect, useCallback, type ReactNode, type MouseEvent } from 'react';

interface ClickSparkProps {
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  extraScale?: number;
  children: ReactNode;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
}

function easeFn(easing: ClickSparkProps['easing']) {
  switch (easing) {
    case 'linear':
      return (t: number) => t;
    case 'ease-in':
      return (t: number) => t * t;
    case 'ease-in-out':
      return (t: number) => t * t * (3 - 2 * t);
    default:
      return (t: number) => t * (2 - t);
  }
}

function ClickSpark({
  sparkColor = '#ffffff',
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  easing = 'ease-out',
  extraScale = 1,
  children,
}: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // The canvas is fixed at inset:0, so its rendered box IS the viewport. Size the
    // drawing buffer to the viewport (never to the content wrapper, whose height is
    // content-driven — that would stretch and displace every spark), and scale by
    // devicePixelRatio so strokes stay crisp on retina displays.
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const ease = easeFn(easing);
    let raf = 0;

    const draw = (now: number) => {
      // Cleared in CSS pixels because setTransform already applied the DPR scale.
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= duration) return false;
        const progress = ease(elapsed / duration);
        const distance = progress * sparkRadius * extraScale;
        const length = sparkSize * (1 - progress);
        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + length) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + length) * Math.sin(spark.angle);
        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [sparkColor, sparkSize, sparkRadius, duration, easing, extraScale]);

  const handleClick = useCallback((e: MouseEvent<HTMLDivElement>) => {
    // Canvas is fixed to the viewport, so viewport coordinates are canvas coordinates.
    const x = e.clientX;
    const y = e.clientY;
    const now = performance.now();
    const newSparks: Spark[] = Array.from({ length: sparkCount }, (_, i) => ({
      x,
      y,
      angle: (2 * Math.PI * i) / sparkCount,
      startTime: now,
    }));
    sparksRef.current.push(...newSparks);
  }, [sparkCount]);

  return (
    <div onClick={handleClick} style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          // Explicit 100% removes any ambiguity about a replaced element's used size
          // under inset:0, keeping the CSS box exactly one viewport.
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 9999,
        }}
      />
      {children}
    </div>
  );
}

export default ClickSpark;
```

- [ ] **Step 4: Write `Navbar`**

`src/components/navbar/Navbar.tsx`:
```tsx
import { NavLink } from 'react-router-dom';
import { FaGithub, FaStar } from 'react-icons/fa';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/blogs', label: 'Blog' },
  { to: '/resume', label: 'Resume' },
  { to: '/uses', label: 'Uses' },
];

const REPO_URL = 'https://github.com/thecodermusab/musab-portfolio';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <nav className="navbar-links">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `navbar-link${isActive ? ' navbar-link-active' : ''}`}
              end={link.to === '/'}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <a className="navbar-star" href={REPO_URL} target="_blank" rel="noreferrer">
          <FaGithub /> <FaStar className="navbar-star-icon" /> Open-source
        </a>
      </div>
    </header>
  );
}

export default Navbar;
```

`src/components/navbar/Navbar.css`:
```css
.navbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  /* 60% of the page background, derived from the token rather than hand-decomposed
     into raw RGB — so a change to --bg-primary carries through here too. */
  background: color-mix(in srgb, var(--bg-primary) 60%, transparent);
  backdrop-filter: blur(12px);
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
}

.navbar-links {
  display: flex;
  gap: var(--space-8);
}

.navbar-link {
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--text-secondary);
  transition: color var(--duration-fast) ease;
}

.navbar-link:hover,
.navbar-link-active {
  color: var(--text-primary);
}

.navbar-star {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--bg-surface);
  /* An explicit border is required for the hover rule below to have anything to
     change — border-color alone does nothing while border-style defaults to none. */
  border: 1px solid var(--border-default);
  border-radius: var(--radius-pill);
  padding: var(--space-3) var(--space-6);
  font-size: var(--text-base);
  color: var(--text-primary);
  transition: all var(--duration-fast) ease;
}

.navbar-star:hover {
  border-color: var(--border-hover);
}

.navbar-star-icon {
  color: var(--accent-amber);
}

@media (max-width: 400px) {
  .navbar-inner {
    padding: var(--space-6) 0;
  }
}

@media (max-width: 340px) {
  .navbar-links {
    gap: var(--space-4);
  }
}
```

- [ ] **Step 5: Write stub pages**

Each stub page below follows the same shape — replace with real content in its dedicated task later. Example for all six:

`src/pages/home/Home.tsx`:
```tsx
function Home() {
  return <main className="container">Home</main>;
}

export default Home;
```

Repeat this exact pattern for:
- `src/pages/ProjectsLayout.tsx` → `function ProjectsLayout() { return <main className="container">Projects</main>; }`
- `src/pages/blogs/BlogLayout.tsx` → `function BlogLayout() { return <main className="container">Blogs</main>; }`
- `src/pages/uses/UsesLayout.tsx` → `function UsesLayout() { return <main className="container">Uses</main>; }`
- `src/pages/resume/ResumeLayout.tsx` → `function ResumeLayout() { return <main className="container">Resume</main>; }`
- `src/pages/notFound/PageNotFound.tsx` → `function PageNotFound() { return <main className="container">404</main>; }`

Each file default-exports its function, named to match the file.

- [ ] **Step 6: Wire full `src/App.tsx`**

```tsx
import { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/navbar/Navbar';
import Loading from './components/loading/Loading';
import ClickSpark from './components/ClickSpark';
import { lazyWithDelay } from './utils/lazyWithDelay';

const Home = lazyWithDelay(() => import('./pages/home/Home'));
const ProjectsLayout = lazyWithDelay(() => import('./pages/ProjectsLayout'));
const BlogLayout = lazyWithDelay(() => import('./pages/blogs/BlogLayout'));
const UsesLayout = lazyWithDelay(() => import('./pages/uses/UsesLayout'));
const ResumeLayout = lazyWithDelay(() => import('./pages/resume/ResumeLayout'));
const PageNotFound = lazyWithDelay(() => import('./pages/notFound/PageNotFound'));

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <ClickSpark sparkColor="#ffffff" sparkSize={10} sparkRadius={15} sparkCount={8}>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/projects" element={<ProjectsLayout />} />
            <Route path="/blogs" element={<BlogLayout />} />
            <Route path="/uses" element={<UsesLayout />} />
            <Route path="/resume" element={<ResumeLayout />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
        <Analytics />
      </ClickSpark>
    </BrowserRouter>
  );
}

export default App;
```

- [ ] **Step 7: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Manually visit `/`, `/projects`, `/blogs`, `/uses`, `/resume`, and a bogus path (404) in the browser — confirm the 2.5s loading screen appears once per navigation and each stub renders. Confirm navbar is sticky and links highlight the active route.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add routing shell: Navbar, Loading, ClickSpark, lazy routes"
```

---

## Task 3: UI Primitives — Tooltip, SectionTitle

**Files:**
- Create: `src/components/tooltip/Tooltip.tsx`, `src/components/tooltip/Tooltip.css`
- Create: `src/components/sectionTitle/SectionTitle.tsx`, `src/components/sectionTitle/SectionTitle.css`

This task creates primitives only — it does not modify any page. Tasks 5+ consume them.

**Interfaces:**
- Produces: `<Tooltip text={string} position?={'top'|'bottom'|'left'|'right'} className?={string}>{children}</Tooltip>` (forwardRef to the wrapper div). `<SectionTitle>{children}</SectionTitle>`.

- [ ] **Step 1: Write `Tooltip`**

`src/components/tooltip/Tooltip.tsx`:
Two details matter here beyond the obvious:

1. **The bubble is always mounted and toggled with a class**, never conditionally rendered.
   A conditionally-mounted element has no prior state to interpolate from, so a CSS
   transition on it never runs — the spring easing DESIGN.md calls for would be dead code.
   Hidden state is `opacity: 0` + `pointer-events: none` rather than `visibility: hidden`,
   because `visibility: hidden` would drop the text out of the accessibility tree and break
   the `aria-describedby` association below.
2. **Focus triggers the tooltip, not just hover.** WCAG 1.4.13 requires content shown on
   hover to be reachable by keyboard, and `aria-describedby` is what actually associates the
   bubble with its trigger — `role="tooltip"` alone associates nothing.

```tsx
import { forwardRef, useState, useId, type ReactNode } from 'react';
import './Tooltip.css';

interface TooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
  className?: string;
}

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ text, position = 'top', children, className = '' }, ref) => {
    const [visible, setVisible] = useState(false);
    const bubbleId = useId();

    const show = () => setVisible(true);
    const hide = () => setVisible(false);

    return (
      <div
        ref={ref}
        className={`tooltip-wrapper ${className}`}
        aria-describedby={bubbleId}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
        <span
          id={bubbleId}
          role="tooltip"
          className={`tooltip-bubble tooltip-${position}${visible ? ' tooltip-visible' : ''}`}
        >
          {text}
        </span>
      </div>
    );
  },
);

Tooltip.displayName = 'Tooltip';

export default Tooltip;
```

`src/components/tooltip/Tooltip.css`:
```css
.tooltip-wrapper {
  position: relative;
  display: inline-flex;
}

.tooltip-bubble {
  position: absolute;
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: var(--text-sm);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  white-space: nowrap;
  z-index: 100;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity var(--duration-normal) var(--ease-spring),
    transform var(--duration-normal) var(--ease-spring);
}

.tooltip-visible {
  opacity: 1;
}

/* Each position keeps its centering transform and adds a slight scale-in,
   so the spring easing has something to animate. */
.tooltip-top {
  bottom: calc(100% + var(--space-3));
  left: 50%;
  transform: translateX(-50%) scale(0.9);
}
.tooltip-top.tooltip-visible {
  transform: translateX(-50%) scale(1);
}

.tooltip-bottom {
  top: calc(100% + var(--space-3));
  left: 50%;
  transform: translateX(-50%) scale(0.9);
}
.tooltip-bottom.tooltip-visible {
  transform: translateX(-50%) scale(1);
}

.tooltip-left {
  right: calc(100% + var(--space-3));
  top: 50%;
  transform: translateY(-50%) scale(0.9);
}
.tooltip-left.tooltip-visible {
  transform: translateY(-50%) scale(1);
}

.tooltip-right {
  left: calc(100% + var(--space-3));
  top: 50%;
  transform: translateY(-50%) scale(0.9);
}
.tooltip-right.tooltip-visible {
  transform: translateY(-50%) scale(1);
}

/* Reduced motion drops only the scale-in, never the centering offset. A blanket
   `transform: none` on .tooltip-bubble would tie on specificity with each position
   rule and win on source order, stripping translateX/Y(-50%) and mis-placing the
   bubble — so each position is restated explicitly here instead. */
@media (prefers-reduced-motion: reduce) {
  .tooltip-bubble {
    transition: opacity var(--duration-fast) ease;
  }
  .tooltip-top,
  .tooltip-top.tooltip-visible {
    transform: translateX(-50%);
  }
  .tooltip-bottom,
  .tooltip-bottom.tooltip-visible {
    transform: translateX(-50%);
  }
  .tooltip-left,
  .tooltip-left.tooltip-visible {
    transform: translateY(-50%);
  }
  .tooltip-right,
  .tooltip-right.tooltip-visible {
    transform: translateY(-50%);
  }
}
```

- [ ] **Step 2: Write `SectionTitle`**

`src/components/sectionTitle/SectionTitle.tsx`:
```tsx
import type { ReactNode } from 'react';
import './SectionTitle.css';

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="section-title">
      <span>{children}</span>
    </div>
  );
}

export default SectionTitle;
```

`src/components/sectionTitle/SectionTitle.css`:
```css
.section-title {
  position: relative;
  display: inline-block;
  font-family: var(--font-mono);
  font-size: var(--text-md);
  color: var(--text-secondary);
  padding: var(--space-4) var(--space-8);
  margin-bottom: var(--space-10);
  border: 1px dashed var(--border-faintest, var(--text-faintest));
  border-radius: var(--radius-sm);
}

.section-title::before,
.section-title::after {
  content: '';
  position: absolute;
  width: 6px;
  height: 6px;
  border-color: var(--text-secondary);
  border-style: solid;
}

.section-title::before {
  top: -1px;
  left: -1px;
  border-width: 1px 0 0 1px;
}

.section-title::after {
  bottom: -1px;
  right: -1px;
  border-width: 0 1px 1px 0;
}
```

- [ ] **Step 3: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
```

Expected: clean. (No visual check yet — nothing consumes these components until Task 5+.)

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add Tooltip and SectionTitle primitives"
```

---

## Task 4: Data Layer + Static Assets

**Files:**
- Create: `src/data/profile.ts`, `src/data/images.ts`, `src/data/socialLinks.tsx`, `src/data/projects.ts`, `src/data/uses.ts`
- Create: `src/components/decorations/decorations.tsx` (five inline-SVG ornament components — see Step 4)
- Create: `public/images/profile/avatar.png` (copy of user's uploaded photo), `public/images/profile/qr-code.png` (generated)
- Create: `public/favicon.png`
- Create: `public/resume/resume.pdf` (placeholder)

**Interfaces:**
- Produces:
  - `Profile` type + `profile: Profile` from `src/data/profile.ts` — consumed by HeroSection (Task 5).
  - `userImages` object from `src/data/images.ts` — consumed by HeroSection, Projects (Tasks 5, 8).
  - `SocialLink[]` (`socialLinks`) from `src/data/socialLinks.tsx` — consumed by HeroSection, ContactMe (Tasks 5, 10).
  - `ProjectData[]` (`featuredProjects`, `additionalProjects`, `allProjects`) from `src/data/projects.ts` — consumed by Projects, AllProjects (Task 8).
  - `UsesCategory[]` (`usesData`) from `src/data/uses.ts` — consumed by UsesSection, UsesLayout (Task 9).

- [ ] **Step 1: Copy the avatar and create favicon**

The source image is 1024×1024 and ~1.4 MB, but the avatar renders at 140px and the favicon
at 32px. Shipping the original would make it the single heaviest asset on the site for no
visual benefit, so downscale both with `sips` (built into macOS — not a new dependency).

```bash
mkdir -p public/images/profile public/resume
# Avatar: 2x the 140px display size for crisp rendering on retina displays.
sips -Z 280 "/Users/maahir/Downloads/Maahir-logo.png" --out public/images/profile/avatar.png
# Favicon: 64px covers the 32px tab icon at 2x.
sips -Z 64 "/Users/maahir/Downloads/Maahir-logo.png" --out public/favicon.png
```

Verify both files are well under 100 KB (`ls -lh public/images/profile/avatar.png public/favicon.png`)
and still open as valid PNGs. If `sips` is unavailable, copy the originals unmodified and
report it as a concern rather than adding an image library.

- [ ] **Step 2: Generate the QR code (ephemeral tool call, not a project dependency)**

```bash
npx --yes qrcode -o public/images/profile/qr-code.png "https://github.com/thecodermusab"
```

Expected: `public/images/profile/qr-code.png` exists and is a valid PNG. If `npx qrcode` is unavailable in the execution environment, fall back to writing a minimal inline SVG QR placeholder at `public/images/profile/qr-code.png.svg` and reference that path instead in Task 5 — do not block the rest of the plan on this asset.

- [ ] **Step 3: Create a placeholder resume PDF**

Task 11 embeds this file in an `<iframe>`, so it must be a structurally valid PDF — a
viewer that refuses to render it would look like a broken page on the live site. Build it
with a script that computes the stream `/Length` and a real cross-reference table rather
than hardcoding byte counts by hand.

```bash
python3 - <<'EOF'
from pathlib import Path

# 14pt keeps the 52-character line inside the 540pt text column; at 24pt it
# overflows the page and clips mid-word.
content = b"BT /F1 14 Tf 72 700 Td (Musab Moahmed - Resume placeholder, replace this file) Tj ET\n"

bodies = [
    b"<</Type/Catalog/Pages 2 0 R>>",
    b"<</Type/Pages/Kids[3 0 R]/Count 1>>",
    b"<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]"
    b"/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>",
    b"<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
    # The trailing newline before `endobj` is appended below; `endstream` must not
    # run into it, or the object becomes the invalid token `endstreamendobj`.
    b"<</Length %d>>stream\n" % len(content) + content + b"endstream\n",
]

out = bytearray(b"%PDF-1.4\n")
offsets = []
for num, body in enumerate(bodies, start=1):
    offsets.append(len(out))
    out += b"%d 0 obj" % num + body + b"endobj\n"

xref_pos = len(out)
size = len(bodies) + 1
out += b"xref\n0 %d\n" % size
out += b"0000000000 65535 f \n"
for off in offsets:
    out += b"%010d 00000 n \n" % off
out += b"trailer<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%EOF\n" % (size, xref_pos)

Path("public/resume/resume.pdf").write_bytes(bytes(out))
EOF
```

Verify it actually opens: `python3 -c "import sys;d=open('public/resume/resume.pdf','rb').read();assert d.startswith(b'%PDF-');assert b'startxref' in d;print('ok',len(d),'bytes')"`,
and open it in a viewer to confirm the placeholder line renders.

- [ ] **Step 4: Write decoration components (simple SVG ornaments, not bespoke illustration assets)**

`src/components/decorations/decorations.tsx`:
```tsx
import type { CSSProperties } from 'react';

interface DecorationProps {
  style?: CSSProperties;
}

export function SoulLeavingBody({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="10" fill="none" stroke="var(--accent-blue)" strokeWidth="2" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--accent-blue-hover)" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

export function CyberKatana({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <line x1="6" y1="34" x2="34" y2="6" stroke="var(--accent-green-surface)" strokeWidth="3" strokeLinecap="round" />
      <line x1="6" y1="34" x2="12" y2="34" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function CandlelightDark({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <rect x="16" y="18" width="8" height="18" rx="2" fill="var(--bg-surface-elevated)" stroke="var(--border-default)" />
      <path d="M20 18 C16 12, 24 12, 20 6" fill="var(--accent-amber)" />
    </svg>
  );
}

export function Shy({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="none" stroke="var(--accent-discord)" strokeWidth="2" />
      <path d="M13 24 Q20 30 27 24" fill="none" stroke="var(--accent-discord)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function BlossomBurst({ style }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" style={style} aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="12"
          rx="4"
          ry="8"
          fill="var(--accent-red)"
          opacity="0.7"
          transform={`rotate(${deg} 20 20)`}
        />
      ))}
    </svg>
  );
}
```

- [ ] **Step 5: Write `src/data/profile.ts`**

```typescript
export interface Profile {
  name: string;
  handle: string;
  role: string;
  bioLines: string[];
  location: string;
  status: { text: string; url?: string };
  email: string;
  githubUsername: string;
}

export const profile: Profile = {
  name: 'Musab Moahmed',
  handle: '@Maahir.03',
  role: 'Full Stack Developer',
  bioLines: [
    'Hi, I am a Full Stack Developer',
    'Coding is cool i guess 🤔',
    'Currently building MemoryOS',
  ],
  location: 'Turkey',
  status: { text: 'Building MemoryOS' },
  email: 'hello.muscab@gmail.com',
  githubUsername: 'thecodermusab',
};
```

- [ ] **Step 6: Write `src/data/images.ts`**

```typescript
export const userImages = {
  profile: {
    avatar: '/images/profile/avatar.png',
    qrCode: '/images/profile/qr-code.png',
  },
  projects: {
    project1: '/images/projects/memoryos.png',
    project2: '/images/projects/devboard.png',
    project3: '/images/projects/pyautomate.png',
  },
};
```

(`public/images/projects/*.png` are created in Task 8 alongside the project cards that use them.)

- [ ] **Step 7: Write `src/data/socialLinks.tsx`**

```tsx
import type { ReactNode } from 'react';
import { FaXTwitter, FaGithub, FaInstagram, FaEnvelope } from 'react-icons/fa6';

export interface SocialLink {
  name: string;
  url: string;
  icon: ReactNode;
  color: string;
}

export const socialLinks: SocialLink[] = [
  { name: 'X', url: 'https://x.com/maahir_03', icon: <FaXTwitter />, color: '#ffffff' },
  { name: 'GitHub', url: 'https://github.com/thecodermusab', icon: <FaGithub />, color: '#ffffff' },
  { name: 'Instagram', url: 'https://www.instagram.com/maahir.03/', icon: <FaInstagram />, color: '#E1306C' },
  { name: 'Email', url: 'mailto:hello.muscab@gmail.com', icon: <FaEnvelope />, color: '#b3b3b3' },
];
```

- [ ] **Step 8: Write `src/data/projects.ts`**

```typescript
import { userImages } from './images';

export interface ProjectData {
  banner: string;
  name: string;
  desc: string;
  tech: string[];
  github: string;
  live?: string;
  isUnderDevelopment?: boolean;
  isPrivate?: boolean;
  stats?: string;
}

export const featuredProjects: ProjectData[] = [
  {
    banner: userImages.projects.project1,
    name: 'MemoryOS',
    desc: 'A personal memory and knowledge system for capturing, organizing, and recalling what you learn.',
    tech: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    github: 'https://github.com/thecodermusab',
    isUnderDevelopment: true,
  },
  {
    banner: userImages.projects.project2,
    name: 'DevBoard',
    desc: 'Example project — replace with a real one. A personal dashboard for tracking tasks and habits.',
    tech: ['Next.js', 'Node.js', 'JavaScript'],
    github: 'https://github.com/thecodermusab',
  },
  {
    banner: userImages.projects.project3,
    name: 'PyAutomate',
    desc: 'Example project — replace with a real one. A small Python CLI toolkit for automating repetitive tasks.',
    tech: ['Python'],
    github: 'https://github.com/thecodermusab',
  },
];

export const additionalProjects: ProjectData[] = [];

export const allProjects: ProjectData[] = [...featuredProjects, ...additionalProjects];
```

- [ ] **Step 9: Write `src/data/uses.ts`**

```typescript
export interface UsesItem {
  label: string;
  name: string;
  link?: string;
}

export interface UsesCategory {
  category: string;
  items: UsesItem[];
}

export const usesData: UsesCategory[] = [
  {
    category: 'Software',
    items: [
      { label: 'Editor', name: 'VS Code', link: 'https://code.visualstudio.com' },
      { label: 'Language', name: 'Python', link: 'https://www.python.org' },
      { label: 'Framework', name: 'Next.js', link: 'https://nextjs.org' },
      { label: 'Language', name: 'JavaScript' },
      { label: 'Version Control', name: 'Git', link: 'https://git-scm.com' },
      { label: 'Hosting', name: 'GitHub', link: 'https://github.com' },
      { label: 'Deployment', name: 'Vercel', link: 'https://vercel.com' },
      { label: 'Terminal', name: 'iTerm2', link: 'https://iterm2.com' },
      { label: 'Containers', name: 'Docker', link: 'https://www.docker.com' },
    ],
  },
  {
    category: 'Hardware',
    items: [{ label: 'Laptop', name: 'MacBook Pro (M5 Pro)' }],
  },
];
```

- [ ] **Step 10: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
```

Expected: clean (data files aren't consumed by any component yet, so this only checks they compile).

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "Add content data layer and static assets"
```

---

## Task 5: HeroSection + ImageDecoration Util

**Files:**
- Create: `src/utils/ImageDecoration.ts`
- Create: `src/components/heroSection/HeroSection.tsx`, `src/components/heroSection/HeroSection.css`
- Modify: `src/pages/home/Home.tsx`

**Interfaces:**
- Consumes: `profile` (Task 4), `userImages`, `socialLinks` (Task 4), `Tooltip` (Task 3), decoration components (Task 4).
- Produces: `HeroSection` default export, rendered by `Home`.

- [ ] **Step 1: Write `src/utils/ImageDecoration.ts`**

```typescript
import {
  SoulLeavingBody,
  CyberKatana,
  CandlelightDark,
  Shy,
  BlossomBurst,
} from '../components/decorations/decorations';

const DECORATIONS_BY_WEEKDAY = [
  SoulLeavingBody, // Sunday
  CyberKatana, // Monday
  CandlelightDark, // Tuesday
  CyberKatana, // Wednesday
  CandlelightDark, // Thursday
  Shy, // Friday
  BlossomBurst, // Saturday
];

export function getTodaysDecoration() {
  return DECORATIONS_BY_WEEKDAY[new Date().getDay()];
}
```

- [ ] **Step 2: Write `HeroSection.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { FaLinkedin, FaMedium } from 'react-icons/fa6';
import { HiOutlineQrCode, HiOutlineEnvelope } from 'react-icons/hi2';
import { profile } from '../../data/profile';
import { userImages } from '../../data/images';
import { socialLinks } from '../../data/socialLinks';
import { getTodaysDecoration } from '../../utils/ImageDecoration';
import Tooltip from '../tooltip/Tooltip';
import './HeroSection.css';

function HeroSection() {
  const [time, setTime] = useState(new Date());
  const [showQR, setShowQR] = useState(false);
  const Decoration = getTodaysDecoration();

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeString = time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <section className="hero-section container">
      <div className="hero-avatar-wrap">
        <img
          className="hero-avatar"
          src={showQR ? userImages.profile.qrCode : userImages.profile.avatar}
          alt={profile.name}
          width={140}
          height={140}
        />
        <Decoration style={{ position: 'absolute', top: -8, right: -8 }} />
        <Tooltip text={showQR ? 'Show photo' : 'Show QR code'}>
          <button className="hero-qr-toggle" onClick={() => setShowQR((v) => !v)} aria-label="Toggle QR code">
            <HiOutlineQrCode />
          </button>
        </Tooltip>
      </div>

      <div className="hero-identity">
        <h1 className="hero-name">{profile.name}</h1>
        <p className="hero-handle">{profile.handle}</p>
        <p className="hero-status">{profile.status.text}</p>
        <p className="hero-meta">
          {profile.location} · <span className="hero-clock">{timeString}</span>
        </p>
      </div>

      <ul className="hero-bio">
        {profile.bioLines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      <div className="hero-actions">
        <a className="hero-email-btn" href={`mailto:${profile.email}`}>
          <HiOutlineEnvelope /> Email Me
        </a>
        {socialLinks
          .filter((s) => s.name !== 'Email')
          .map((s) => (
            <a key={s.name} className="hero-icon-btn" href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}>
              {s.icon}
            </a>
          ))}
        <FaLinkedin className="hero-icon-inactive" title="LinkedIn — coming soon" />
        <FaMedium className="hero-icon-inactive" title="Medium — coming soon" />
      </div>
    </section>
  );
}

export default HeroSection;
```

- [ ] **Step 3: Write `HeroSection.css`**

```css
.hero-section {
  padding-top: var(--space-24);
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}

.hero-avatar-wrap {
  position: relative;
  width: 140px;
}

.hero-avatar {
  border-radius: var(--radius-2xl);
  border: 4px solid var(--bg-avatar-border);
  box-shadow: var(--shadow-card);
  object-fit: cover;
}

.hero-qr-toggle {
  position: absolute;
  bottom: -10px;
  right: -10px;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color var(--duration-fast) ease;
}

.hero-qr-toggle:hover {
  border-color: var(--border-hover);
}

.hero-name {
  font-family: var(--font-ui);
  font-size: var(--text-2xl);
  font-weight: 700;
  color: var(--text-primary);
}

.hero-handle {
  font-family: var(--font-mono-alt);
  font-size: var(--text-base);
  color: var(--text-tertiary);
}

.hero-status {
  font-family: var(--font-ui);
  font-weight: 600;
  color: var(--text-primary);
  margin-top: var(--space-2);
}

.hero-meta {
  font-family: var(--font-mono-alt);
  font-size: var(--text-sm);
  color: var(--text-muted);
  margin-top: var(--space-2);
}

.hero-bio {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.hero-bio li {
  position: relative;
  padding-left: var(--space-8);
  font-family: var(--font-ui);
  font-size: var(--text-body);
  line-height: var(--leading-relaxed, 1.6);
  color: var(--text-secondary);
}

.hero-bio li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.5em;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-muted);
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.hero-email-btn {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-8);
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-weight: 500;
  font-size: var(--text-base);
  transition: all var(--duration-slow) ease;
}

.hero-email-btn:hover {
  border-color: var(--border-hover);
}

.hero-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  transition: border-color var(--duration-fast) ease;
}

.hero-icon-btn:hover {
  border-color: var(--border-hover);
}

.hero-icon-inactive {
  color: var(--text-ghost);
  width: 20px;
  height: 20px;
}

@media (max-width: 400px) {
  .hero-section {
    padding-top: var(--space-16);
  }
}
```

- [ ] **Step 4: Wire into `Home.tsx`**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';

function Home() {
  return (
    <main>
      <HeroSection />
    </main>
  );
}

export default Home;
```

- [ ] **Step 5: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visually check `/` in the browser at 700/420/400/360/354px: avatar loads, QR toggle swaps image, clock ticks, bio bullets render, email + social buttons work and open correct URLs.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add HeroSection with daily decoration and QR toggle"
```

---

## Task 6: SkillSection (marquee)

**Files:**
- Create: `src/data/skills.tsx`
- Create: `src/components/skillSection/SkillSection.tsx`, `src/components/skillSection/SkillSection.css`
- Modify: `src/pages/home/Home.tsx`

**Interfaces:**
- Consumes: `SectionTitle` (Task 3).
- Produces: `SkillItem` interface + `technologies: SkillItem[]` + `tools: SkillItem[]` from `src/data/skills.tsx`. `SkillSection` default export.

- [ ] **Step 1: Write `src/data/skills.tsx`**

Content lives in `src/data/`, never hardcoded in the component (Global Constraints).

```tsx
import type { ReactNode } from 'react';
import { FaReact, FaNodeJs, FaPython, FaGitAlt, FaGithub, FaDocker } from 'react-icons/fa';
import {
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiTailwindcss,
  SiVercel,
  SiRedis,
  SiGraphql,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';

export interface SkillItem {
  name: string;
  icon: ReactNode;
  color: string;
}

export const technologies: SkillItem[] = [
  { name: 'JavaScript', icon: <SiJavascript />, color: '#f7df1e' },
  { name: 'TypeScript', icon: <SiTypescript />, color: '#3178c6' },
  { name: 'Python', icon: <FaPython />, color: '#3776ab' },
  { name: 'React', icon: <FaReact />, color: '#61dafb' },
  { name: 'Next.js', icon: <SiNextdotjs />, color: '#ffffff' },
  { name: 'Node.js', icon: <FaNodeJs />, color: '#3c873a' },
  { name: 'Express', icon: <SiExpress />, color: '#ffffff' },
  { name: 'PostgreSQL', icon: <SiPostgresql />, color: '#336791' },
  { name: 'MongoDB', icon: <SiMongodb />, color: '#47a248' },
  { name: 'Tailwind CSS', icon: <SiTailwindcss />, color: '#38bdf8' },
  { name: 'GraphQL', icon: <SiGraphql />, color: '#e10098' },
  { name: 'Redis', icon: <SiRedis />, color: '#dc382d' },
];

export const tools: SkillItem[] = [
  { name: 'VS Code', icon: <VscVscode />, color: '#007acc' },
  { name: 'Git', icon: <FaGitAlt />, color: '#f05032' },
  { name: 'GitHub', icon: <FaGithub />, color: '#ffffff' },
  { name: 'Docker', icon: <FaDocker />, color: '#2496ed' },
  { name: 'Vercel', icon: <SiVercel />, color: '#ffffff' },
];
```

- [ ] **Step 1b: Write `SkillSection.tsx`**

```tsx
import SectionTitle from '../sectionTitle/SectionTitle';
import { technologies, tools, type SkillItem } from '../../data/skills';
import './SkillSection.css';

function MarqueeRow({ items, reverse }: { items: SkillItem[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-row">
      <div className={`marquee-track${reverse ? ' marquee-reverse' : ''}`}>
        {doubled.map((item, i) => (
          <span key={`${item.name}-${i}`} className="skill-pill" style={{ color: item.color }}>
            {item.icon} {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function SkillSection() {
  return (
    <section className="skill-section container">
      <SectionTitle>My Skills</SectionTitle>
      <MarqueeRow items={technologies} />
      <MarqueeRow items={tools} reverse />
    </section>
  );
}

export default SkillSection;
```

- [ ] **Step 2: Write `SkillSection.css`**

```css
.skill-section {
  margin-top: var(--space-24);
}

.marquee-row {
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}

.marquee-track {
  display: flex;
  gap: var(--space-8);
  width: max-content;
  animation: marquee 60s linear infinite;
}

.marquee-reverse {
  animation-direction: reverse;
}

.skill-pill {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: transparent;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-pill);
  padding: var(--space-4) var(--space-10);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: 500;
  letter-spacing: var(--tracking-widest, 0.5px);
  white-space: nowrap;
  color: var(--text-primary);
}

@keyframes marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (max-width: 400px) {
  .skill-pill {
    font-size: var(--text-base-sm);
    padding: var(--space-3) var(--space-8);
  }
}
```

- [ ] **Step 3: Add to `Home.tsx`**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
    </main>
  );
}

export default Home;
```

- [ ] **Step 4: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visually confirm both marquee rows scroll continuously in opposite directions with no visible seam at the loop point.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add SkillSection marquee"
```

---

## Task 7: Experience + ExperienceCard + Calendar

**Files:**
- Create: `src/data/experience.tsx`
- Create: `src/components/experience/Experience.tsx`, `src/components/experience/ExperienceCard.tsx`, `src/components/experience/Experience.css`
- Create: `src/components/calendar/Calendar.tsx`, `src/components/calendar/Calendar.css`
- Modify: `src/pages/home/Home.tsx`

**Interfaces:**
- Consumes: `SectionTitle` (Task 3), `react-github-calendar`, `profile.githubUsername` (Task 4).
- Produces: `ExperienceEntry` interface + `experienceEntries: ExperienceEntry[]` from `src/data/experience.tsx`. `ExperienceCard` props: `{ logoUrl: string; company: string; links?: { url: string; icon: ReactNode }[]; status: 'present' | 'past' | 'future'; role: string; dates: string; description: string[]; isExpanded: boolean; onToggle: () => void }`. `Experience` and `Calendar` default exports.

- [ ] **Step 1: Write `ExperienceCard.tsx`**

```tsx
import type { ReactNode } from 'react';
import { HiChevronDown } from 'react-icons/hi2';
import './Experience.css';

interface ExperienceCardProps {
  logoUrl: string;
  company: string;
  links?: { url: string; icon: ReactNode }[];
  status: 'present' | 'past' | 'future';
  role: string;
  dates: string;
  description: string[];
  isExpanded: boolean;
  onToggle: () => void;
}

const STATUS_LABEL: Record<ExperienceCardProps['status'], string> = {
  present: 'Active',
  past: 'Done',
  future: 'Upcoming',
};

function ExperienceCard({ logoUrl, company, links = [], status, role, dates, description, isExpanded, onToggle }: ExperienceCardProps) {
  return (
    <div className="experience-card">
      <div className={`experience-dot experience-dot-${status}`} />
      <img className="experience-logo" src={logoUrl} alt={company} width={40} height={40} />
      <div className="experience-body">
        <div className="experience-header">
          <span className="experience-company">{company}</span>
          <span className={`experience-status experience-status-${status}`}>{STATUS_LABEL[status]}</span>
          {links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="experience-link">
              {link.icon}
            </a>
          ))}
        </div>
        <p className="experience-role">{role}</p>
        <button className="experience-toggle" onClick={onToggle} aria-expanded={isExpanded}>
          {dates} <HiChevronDown className={isExpanded ? 'experience-chevron-open' : ''} />
        </button>
        <div className={`experience-desc-wrap${isExpanded ? ' experience-desc-open' : ''}`}>
          <ul className="experience-desc">
            {description.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ExperienceCard;
```

- [ ] **Step 1b: Write `src/data/experience.tsx`**

Content lives in `src/data/`, never hardcoded in the component (Global Constraints).

```tsx
import type { ReactNode } from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';

export interface ExperienceEntry {
  company: string;
  role: string;
  dates: string;
  status: 'present' | 'past' | 'future';
  logoUrl: string;
  description: string[];
  links?: { url: string; icon: ReactNode }[];
}

export const experienceEntries: ExperienceEntry[] = [
  {
    company: 'MemoryOS',
    role: 'Founder & Developer',
    dates: 'Present',
    status: 'present',
    logoUrl: '/images/profile/avatar.png',
    description: [
      'Designing and building a personal memory and knowledge system from the ground up.',
      'Working across the stack with Next.js, TypeScript, and Python.',
    ],
    links: [{ url: 'https://github.com/thecodermusab', icon: <FaExternalLinkAlt /> }],
  },
];
```

- [ ] **Step 2: Write `Experience.tsx`**

```tsx
import { useState } from 'react';
import SectionTitle from '../sectionTitle/SectionTitle';
import ExperienceCard from './ExperienceCard';
import Calendar from '../calendar/Calendar';
import { experienceEntries } from '../../data/experience';
import './Experience.css';

function Experience() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  return (
    <section className="experience-section container">
      <SectionTitle>Work Experience</SectionTitle>
      <div className="experience-timeline">
        {experienceEntries.map((entry, i) => (
          <ExperienceCard
            key={entry.company}
            {...entry}
            isExpanded={expandedIdx === i}
            onToggle={() => setExpandedIdx(expandedIdx === i ? null : i)}
          />
        ))}
      </div>
      <Calendar />
    </section>
  );
}

export default Experience;
```

- [ ] **Step 3: Write `Experience.css`**

```css
.experience-section {
  margin-top: var(--space-24);
}

.experience-timeline {
  border-left: 1px dashed var(--text-faintest);
  padding-left: var(--space-10);
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  margin-bottom: var(--space-16);
}

.experience-card {
  position: relative;
  display: flex;
  gap: var(--space-6);
}

.experience-dot {
  position: absolute;
  left: calc(-1 * var(--space-10) - 5px);
  top: 6px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.experience-dot-present {
  background: var(--status-active);
  box-shadow: 0 0 8px var(--status-active-glow);
  animation: pulse-dot 1.2s infinite;
}
.experience-dot-past {
  background: var(--status-past);
  box-shadow: 0 0 8px var(--status-past-glow);
}
.experience-dot-future {
  background: var(--status-future);
  box-shadow: 0 0 8px var(--status-future-glow);
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

.experience-logo {
  border-radius: var(--radius-lg);
  background: var(--bg-surface-subtle);
  object-fit: cover;
}

.experience-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.experience-company {
  font-family: var(--font-ui);
  font-weight: 600;
  color: var(--text-primary);
}

.experience-status {
  font-size: var(--text-xs);
  padding: 2px var(--space-3);
  border-radius: var(--radius-lg);
}
.experience-status-present {
  color: var(--status-active);
  background: var(--status-active-bg);
}
.experience-status-past {
  color: var(--status-past);
  background: var(--status-past-bg);
}
.experience-status-future {
  color: var(--status-future);
  background: var(--status-future-bg);
}

.experience-link {
  color: var(--text-dim);
}

.experience-role {
  color: var(--status-role);
  font-weight: 500;
  margin-top: var(--space-1);
}

.experience-toggle {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: none;
  border: none;
  color: var(--text-dim);
  font-size: var(--text-sm);
  margin-top: var(--space-2);
}

.experience-chevron-open {
  transform: rotate(180deg);
}

.experience-desc-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--duration-slow) ease;
}

.experience-desc-open {
  grid-template-rows: 1fr;
}

.experience-desc {
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-top: var(--space-3);
}

.experience-desc li {
  font-size: var(--text-body);
  color: var(--text-secondary);
  padding-left: var(--space-6);
  position: relative;
}

.experience-desc li::before {
  content: '–';
  position: absolute;
  left: 0;
  color: var(--text-muted);
}
```

- [ ] **Step 4: Write `Calendar.tsx`**

The library renders its own total-count line and lets you supply the wording via
`labels.totalCount`, which supports a `{{count}}` placeholder. Use that — it produces the
reference site's exact sentence with no component state, no ref, and no effect. Do NOT
call `setState` from `transformData`: that function runs during render, and updating state
there triggers React's render-phase-update warning.

Verified against the installed typings (`react-activity-calendar@2.7.15`): `ThemeInput`
accepts a `dark`-only scale, and `labels`, `colorScheme`, `blockSize`, `blockMargin`, and
`fontSize` are all valid props.

```tsx
import GitHubCalendar from 'react-github-calendar';
import { profile } from '../../data/profile';
import './Calendar.css';

const THEME = {
  dark: ['#383838', '#606060', '#8C8C8C', '#BABABA', '#EBEBEB'],
};

function Calendar() {
  return (
    <div className="calendar-card">
      <GitHubCalendar
        username={profile.githubUsername}
        colorScheme="dark"
        theme={THEME}
        fontSize={12}
        blockSize={11}
        blockMargin={4}
        labels={{ totalCount: 'This year, I achieved {{count}} contributions' }}
      />
    </div>
  );
}

export default Calendar;
```

**Acceptance for this step:** with `pnpm dev` running and `/` open, the calendar renders
real contribution squares for `thecodermusab`, the total line reads "This year, I achieved
N contributions", and the browser console shows no React warnings.

- [ ] **Step 5: Write `Calendar.css`**

The total-count line and legend are rendered by the library inside a `<footer>`, so style
them with descendant selectors rather than a class of our own.

```css
.calendar-card {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-10);
  overflow-x: auto;
}

.calendar-card footer {
  margin-top: var(--space-6);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}
```

- [ ] **Step 6: Add to `Home.tsx`**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
    </main>
  );
}

export default Home;
```

- [ ] **Step 7: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visually confirm: experience card expands/collapses on click, status dot pulses, GitHub calendar renders real contribution data for `thecodermusab` (requires network access from the dev server).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Add Experience timeline and GitHub contribution calendar"
```

---

## Task 8: Projects (home) + AllProjects + ProjectCard + ProjectsLayout page

**Files:**
- Create: `src/components/projects/ProjectCard.tsx`, `src/components/projects/Projects.tsx`, `src/components/projects/AllProjects.tsx`, `src/components/projects/Projects.css`
- Create: `public/images/projects/memoryos.png`, `public/images/projects/devboard.png`, `public/images/projects/pyautomate.png` (placeholder banners)
- Modify: `src/pages/home/Home.tsx`, `src/pages/ProjectsLayout.tsx`

**Interfaces:**
- Consumes: `ProjectData`, `featuredProjects`, `allProjects` (Task 4).
- Produces: `ProjectCard` props matching `ProjectData` plus `stats?`. `Projects` (home preview) and `AllProjects` (full grid) default exports.

- [ ] **Step 1: Generate placeholder project banner images**

```bash
mkdir -p public/images/projects
for name in memoryos devboard pyautomate; do
  python3 - "$name" <<'EOF'
import sys
from pathlib import Path
name = sys.argv[1]
# Minimal 1200x630 solid-color PNG via zlib, no Pillow dependency required
import struct, zlib
w, h = 1200, 630
def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))
sig = b'\x89PNG\r\n\x1a\n'
ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
row = b'\x00' + bytes([0x1a, 0x1b, 0x1c] * w)
raw = row * h
idat = chunk(b'IDAT', zlib.compress(raw, 9))
iend = chunk(b'IEND', b'')
Path(f'public/images/projects/{name}.png').write_bytes(sig + ihdr + idat + iend)
EOF
done
```

Expected: three valid 1200×630 dark-gray placeholder PNGs exist at the paths referenced in `src/data/images.ts`.

- [ ] **Step 2: Write `ProjectCard.tsx`**

```tsx
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import type { ProjectData } from '../../data/projects';
import './Projects.css';

function ProjectCard({ banner, name, desc, tech, github, live, isUnderDevelopment, isPrivate, stats }: ProjectData) {
  return (
    <article className="project-card">
      <div className="project-banner-wrap">
        <img className="project-banner" src={banner} alt={`${name} preview`} width={300} height={158} />
        {stats && <span className="project-stats-badge">{stats}</span>}
      </div>
      <div className="project-info">
        <div className="project-title-row">
          <h3 className="project-name">{name}</h3>
          <div className="project-links">
            {live && (
              <a href={live} target="_blank" rel="noreferrer" className="project-link-btn">
                <FaExternalLinkAlt /> Live
              </a>
            )}
            <a href={github} target="_blank" rel="noreferrer" className="project-link-btn">
              <FaGithub /> GitHub
            </a>
          </div>
        </div>
        {isUnderDevelopment && <span className="project-badge">Under development</span>}
        {isPrivate && <span className="project-badge">Private project</span>}
        <p className="project-desc">{desc}</p>
        <p className="project-tech-label">Technologies Used:</p>
        <div className="project-tech-list">
          {tech.map((t) => (
            <span key={t} className="project-tech-pill">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
```

- [ ] **Step 3: Write `Projects.css`**

```css
.projects-section {
  margin-top: var(--space-24);
}

.project-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
}

.project-card {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-10);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  transition: border-color var(--duration-slow) ease;
}

.project-card:hover {
  border-color: var(--border-hover);
}

.project-banner-wrap {
  position: relative;
}

.project-banner {
  max-width: 300px;
  width: 100%;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.project-stats-badge {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  background: linear-gradient(135deg, var(--bg-gradient-start), var(--bg-gradient-end));
  border-radius: var(--radius-lg);
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider, 0.3px);
  color: var(--text-primary);
}

.project-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.project-name {
  font-family: var(--font-ui);
  font-size: var(--text-lg);
  font-weight: 600;
  color: var(--text-primary);
}

.project-links {
  display: flex;
  gap: var(--space-3);
}

.project-link-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: var(--space-3) var(--space-6);
  font-size: var(--text-base-sm);
  color: var(--text-primary);
}

.project-badge {
  align-self: flex-start;
  font-size: var(--text-xs);
  color: var(--accent-yellow);
  background: rgba(251, 191, 36, 0.1);
  border-radius: var(--radius-lg);
  padding: 2px var(--space-3);
}

.project-desc {
  font-size: var(--text-body);
  line-height: 1.6;
  color: var(--text-secondary);
}

.project-tech-label {
  font-weight: 600;
  color: var(--text-primary);
  font-size: var(--text-base-sm);
}

.project-tech-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.project-tech-pill {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-4);
  font-size: var(--text-base-sm);
  color: var(--text-secondary);
}

.projects-view-all {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: var(--space-3) var(--space-6);
  margin-top: var(--space-10);
  color: var(--text-primary);
  font-size: var(--text-base);
}
```

- [ ] **Step 4: Write `Projects.tsx`**

```tsx
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi2';
import SectionTitle from '../sectionTitle/SectionTitle';
import ProjectCard from './ProjectCard';
import { featuredProjects } from '../../data/projects';
import './Projects.css';

function Projects() {
  return (
    <section className="projects-section container">
      <SectionTitle>My Projects</SectionTitle>
      <div className="project-grid">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.name} {...project} />
        ))}
      </div>
      <Link to="/projects" className="projects-view-all">
        More Projects <HiArrowRight />
      </Link>
    </section>
  );
}

export default Projects;
```

- [ ] **Step 5: Write `AllProjects.tsx`**

```tsx
import ProjectCard from './ProjectCard';
import { allProjects } from '../../data/projects';
import './Projects.css';

function AllProjects() {
  return (
    <div className="project-grid">
      {allProjects.map((project) => (
        <ProjectCard key={project.name} {...project} />
      ))}
    </div>
  );
}

export default AllProjects;
```

- [ ] **Step 6: Wire `ProjectsLayout.tsx`**

```tsx
import SectionTitle from '../components/sectionTitle/SectionTitle';
import AllProjects from '../components/projects/AllProjects';

function ProjectsLayout() {
  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle>All Projects</SectionTitle>
      <AllProjects />
    </main>
  );
}

export default ProjectsLayout;
```

- [ ] **Step 7: Add `Projects` to `Home.tsx`**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
    </main>
  );
}

export default Home;
```

- [ ] **Step 8: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visually confirm home shows 3 featured project cards + "More Projects" link, and `/projects` shows all of them.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "Add Projects, AllProjects, ProjectCard, and /projects page"
```

---

## Task 9: UsesSection (teaser) + UsesLayout page

**Files:**
- Create: `src/components/uses/UsesSection.tsx`, `src/components/uses/UsesSection.css`
- Modify: `src/pages/home/Home.tsx`, `src/pages/uses/UsesLayout.tsx`

**Interfaces:**
- Consumes: `usesData` (Task 4), `SectionTitle` (Task 3).
- Produces: `UsesSection` default export (teaser card on home).

- [ ] **Step 1: Write `UsesSection.tsx`**

```tsx
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi2';
import SectionTitle from '../sectionTitle/SectionTitle';
import './UsesSection.css';

function UsesSection() {
  return (
    <section className="uses-section container">
      <SectionTitle>/uses</SectionTitle>
      <div className="uses-teaser-card">
        <p>Curious about my setup? Check out the tools, gear, and software I use daily.</p>
        <Link to="/uses" className="uses-teaser-link">
          See my setup <HiArrowRight />
        </Link>
      </div>
    </section>
  );
}

export default UsesSection;
```

- [ ] **Step 2: Write `UsesSection.css`**

```css
.uses-section {
  margin-top: var(--space-24);
}

.uses-teaser-card {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-16);
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
  text-align: center;
  align-items: center;
}

.uses-teaser-card p {
  color: var(--text-secondary);
  font-size: var(--text-body);
}

.uses-teaser-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: var(--space-3) var(--space-8);
  color: var(--text-primary);
}
```

- [ ] **Step 3: Wire `UsesLayout.tsx` (full page)**

```tsx
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { usesData } from '../../data/uses';

function UsesLayout() {
  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle>/uses</SectionTitle>
      {usesData.map((category) => (
        <div key={category.category} style={{ marginBottom: 'var(--space-16)' }}>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-6)' }}>{category.category}</h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {category.items.map((item) => (
              <li key={item.name} style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{item.label}:</strong>{' '}
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-blue)' }}>
                    {item.name}
                  </a>
                ) : (
                  item.name
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </main>
  );
}

export default UsesLayout;
```

- [ ] **Step 4: Add `UsesSection` to `Home.tsx`**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';
import UsesSection from '../../components/uses/UsesSection';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
      <UsesSection />
    </main>
  );
}

export default Home;
```

- [ ] **Step 5: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Confirm teaser card on `/` links to `/uses`, which lists Software and Hardware categories with working links.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Add UsesSection teaser and /uses page"
```

---

## Task 10: Firebase Visitor Counter + ContactMe + Footer

**Files:**
- Create: `src/firebase/config.ts`, `src/firebase/visitorService.ts`
- Create: `src/hooks/useVisitorCounter.ts`
- Create: `src/components/contactMe/ContactMe.tsx`, `src/components/contactMe/ContactMe.css`
- Create: `src/components/footer/Footer.tsx`, `src/components/footer/Footer.css`
- Modify: `src/pages/home/Home.tsx`

**Interfaces:**
- Consumes: `socialLinks` (Task 4), `import.meta.env.VITE_FIREBASE_*` (Task 1's `.env.example`).
- Produces: `useVisitorCounter(): { visitorCount: number | null; loading: boolean }` — consumed only by `Footer`.

- [ ] **Step 1: Write `src/firebase/config.ts`**

```typescript
import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const firebaseApp = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
```

- [ ] **Step 2: Write `src/firebase/visitorService.ts`**

```typescript
import { doc, getDoc, setDoc, increment, updateDoc } from 'firebase/firestore';
import { db } from './config';

const VISITOR_DOC = 'stats/visitorCount';

export async function incrementAndGetVisitorCount(): Promise<number | null> {
  if (!db) return null;
  const ref = doc(db, VISITOR_DOC);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { count: 1 });
    return 1;
  }
  await updateDoc(ref, { count: increment(1) });
  const updated = await getDoc(ref);
  return (updated.data()?.count as number) ?? null;
}
```

- [ ] **Step 3: Write `src/hooks/useVisitorCounter.ts`**

```typescript
import { useEffect, useState } from 'react';
import { incrementAndGetVisitorCount } from '../firebase/visitorService';

export function useVisitorCounter() {
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    incrementAndGetVisitorCount()
      .then((count) => {
        if (!cancelled) setVisitorCount(count);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { visitorCount, loading };
}
```

- [ ] **Step 4: Write `ContactMe.tsx`**

```tsx
import SectionTitle from '../sectionTitle/SectionTitle';
import { socialLinks } from '../../data/socialLinks';
import './ContactMe.css';

function ContactMe() {
  return (
    <section className="contact-section container">
      <div className="contact-card">
        <h2 className="contact-title">Let's Connect</h2>
        <p className="contact-desc">Feel free to reach out through any of these platforms</p>
        <div className="contact-links">
          {socialLinks.map((link) => (
            <a key={link.name} href={link.url} target="_blank" rel="noreferrer" className="contact-link">
              {link.icon} {link.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ContactMe;
```

- [ ] **Step 5: Write `ContactMe.css`**

```css
.contact-section {
  margin-top: var(--space-24);
}

.contact-card {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-16);
  text-align: center;
}

.contact-title {
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text-primary);
}

.contact-desc {
  color: var(--text-secondary);
  margin-top: var(--space-4);
  margin-bottom: var(--space-10);
}

.contact-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-4);
}

.contact-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-6);
  color: var(--text-primary);
  font-size: var(--text-base);
  transition: background var(--duration-fast) ease, color var(--duration-fast) ease;
}

.contact-link:hover {
  border-color: var(--border-hover);
}
```

- [ ] **Step 6: Write `Footer.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { BsFillArrowThroughHeartFill } from 'react-icons/bs';
import { useVisitorCounter } from '../../hooks/useVisitorCounter';
import './Footer.css';

function Footer() {
  const { visitorCount, loading } = useVisitorCounter();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const year = now.getFullYear();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <footer className="footer container">
      <p className="footer-quote">"Nothing Is Perfect — But You Can Make It Better."</p>
      <p className="footer-attribution">
        Designed &amp; Made with <BsFillArrowThroughHeartFill className="footer-heart" />
      </p>
      <div className="footer-bottom">
        <span>{year}. All rights reserved</span>
        <span>{!loading && visitorCount !== null ? `${visitorCount} visitors · ` : ''}{time}</span>
      </div>
    </footer>
  );
}

export default Footer;
```

- [ ] **Step 7: Write `Footer.css`**

```css
.footer {
  margin-top: var(--space-24);
  padding-bottom: var(--space-24);
  text-align: center;
}

.footer-quote {
  font-style: italic;
  color: var(--text-secondary);
  font-size: var(--text-body-lg);
}

.footer-attribution {
  margin-top: var(--space-8);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  color: var(--text-primary);
  font-weight: 500;
}

.footer-heart {
  color: red;
  animation: heart-beat 2s infinite;
}

@keyframes heart-beat {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.15);
  }
}

.footer-bottom {
  margin-top: var(--space-10);
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-faintest);
}
```

- [ ] **Step 8: Add both to `Home.tsx` (final section order — matches AGENTS.md: Hero → Skills → Experience → Projects → Uses → Contact → Footer)**

```tsx
import HeroSection from '../../components/heroSection/HeroSection';
import SkillSection from '../../components/skillSection/SkillSection';
import Experience from '../../components/experience/Experience';
import Projects from '../../components/projects/Projects';
import UsesSection from '../../components/uses/UsesSection';
import ContactMe from '../../components/contactMe/ContactMe';
import Footer from '../../components/footer/Footer';

function Home() {
  return (
    <main>
      <HeroSection />
      <SkillSection />
      <Experience />
      <Projects />
      <UsesSection />
      <ContactMe />
      <Footer />
    </main>
  );
}

export default Home;
```

- [ ] **Step 9: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

With no `.env` present, confirm the site still builds and runs, and the footer renders without the visitor count (no crash — `db` is `null`, `incrementAndGetVisitorCount` short-circuits to `null`). Confirm the heart pulses and the quote/attribution render exactly as specified.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "Add Firebase visitor counter, ContactMe, and Footer"
```

---

## Task 11: Resume Viewer Page

**Files:**
- Modify: `src/pages/resume/ResumeLayout.tsx`
- Create: `src/pages/resume/ResumeLayout.css`

**Interfaces:**
- Consumes: `public/resume/resume.pdf` (Task 4).

- [ ] **Step 1: Write `ResumeLayout.tsx`**

```tsx
import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import './ResumeLayout.css';

function ResumeLayout() {
  return (
    <main className="resume-layout container">
      <div className="resume-toolbar">
        <a className="resume-download" href="/resume/resume.pdf" download>
          <HiOutlineArrowDownTray /> Download
        </a>
      </div>
      <iframe className="resume-frame" src="/resume/resume.pdf" title="Resume" />
    </main>
  );
}

export default ResumeLayout;
```

- [ ] **Step 2: Write `ResumeLayout.css`**

```css
.resume-layout {
  margin-top: var(--space-24);
  padding-bottom: var(--space-24);
}

.resume-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--space-8);
}

.resume-download {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-8);
  color: var(--text-primary);
}

.resume-frame {
  width: 100%;
  height: 80vh;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--bg-skeleton);
}
```

- [ ] **Step 3: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visit `/resume` — confirm the placeholder PDF renders in the iframe and the download button saves it.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add resume viewer page"
```

---

## Task 12: Blog Component Library

**Files:**
- Create: `src/components/blogs/components/BlogText.tsx` (BlogTitle, BlogHeader, BlogDesc, BlogParagraph)
- Create: `src/components/blogs/components/BlogHighlight.tsx` (WhiteBoldHighlight, NormalHighlight, CustomColorHighlight)
- Create: `src/components/blogs/components/BlogAlert.tsx` (BlogTip, BlogWarn, BlogDontDo)
- Create: `src/components/blogs/components/BlogList.tsx` (BlogOrderedList, BlogUnorderedList)
- Create: `src/components/blogs/components/BlogImage.tsx` (BlogImage, BlogImages, BlogEmoji)
- Create: `src/components/blogs/components/BlogTerminal.tsx`
- Create: `src/components/blogs/components/BlogCodeBlock.tsx`
- Create: `src/components/blogs/components/BlogTextLine.tsx`
- Create: `src/components/blogs/components/BlogLink.tsx` (BlogLink, BlogButton, BlogButtonsContainer)
- Create: `src/components/blogs/components/BlogAuthor.tsx`
- Create: `src/components/blogs/components/blog-components.css`
- Create: `src/components/blogs/components/index.ts`
- Create: `src/components/blogs/BlogLayoutContainer.tsx`, `src/components/blogs/BlogLayoutContainer.css`

**Interfaces:**
- Produces every named export listed above, re-exported from `src/components/blogs/components/index.ts`, consumed by the sample post in Task 13.

- [ ] **Step 1: Write `BlogText.tsx`**

```tsx
import type { ReactNode } from 'react';

export function BlogTitle({ children }: { children: ReactNode }) {
  return <h1 className="blog-title">{children}</h1>;
}
export function BlogHeader({ children }: { children: ReactNode }) {
  return <h2 className="blog-header">{children}</h2>;
}
export function BlogDesc({ children }: { children: ReactNode }) {
  return <p className="blog-desc">{children}</p>;
}
export function BlogParagraph({ children }: { children: ReactNode }) {
  return <p className="blog-paragraph">{children}</p>;
}
```

- [ ] **Step 2: Write `BlogHighlight.tsx`**

```tsx
import type { ReactNode } from 'react';

export function WhiteBoldHighlight({ children }: { children: ReactNode }) {
  return <strong className="blog-highlight-white">{children}</strong>;
}
export function NormalHighlight({ children }: { children: ReactNode }) {
  return <span className="blog-highlight-normal">{children}</span>;
}
export function CustomColorHighlight({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="blog-highlight-color" style={{ color }}>
      {children}
    </span>
  );
}
```

- [ ] **Step 3: Write `BlogAlert.tsx`**

```tsx
import type { ReactNode } from 'react';
import { HiOutlineLightBulb, HiOutlineExclamationTriangle, HiOutlineXCircle } from 'react-icons/hi2';

interface AlertProps {
  title?: string;
  children: ReactNode;
}

export function BlogTip({ title = 'Tip', children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-tip">
      <p className="blog-alert-title">
        <HiOutlineLightBulb /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}

export function BlogWarn({ title = 'Warning', children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-warn">
      <p className="blog-alert-title">
        <HiOutlineExclamationTriangle /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}

export function BlogDontDo({ title = "Don't Do This", children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-dont">
      <p className="blog-alert-title">
        <HiOutlineXCircle /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: Write `BlogList.tsx`**

```tsx
import type { ReactNode } from 'react';

export function BlogOrderedList({ items }: { items: ReactNode[] }) {
  return (
    <ol className="blog-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ol>
  );
}

export function BlogUnorderedList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="blog-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 5: Write `BlogImage.tsx`**

```tsx
interface BlogImageProps {
  src: string;
  alt: string;
  width?: string;
}

export function BlogImage({ src, alt, width = '100%' }: BlogImageProps) {
  return <img className="blog-image" src={src} alt={alt} style={{ width }} />;
}

export function BlogImages({ images }: { images: { src: string; alt: string }[] }) {
  return (
    <div className="blog-images-row">
      {images.map((img) => (
        <img key={img.src} className="blog-image" src={img.src} alt={img.alt} />
      ))}
    </div>
  );
}

export function BlogEmoji({ src, alt, size = 'medium' }: { src: string; alt: string; size?: 'small' | 'medium' | 'large' }) {
  const px = size === 'small' ? 20 : size === 'large' ? 40 : 28;
  return <img className="blog-emoji" src={src} alt={alt} width={px} height={px} />;
}
```

- [ ] **Step 6: Write `BlogTerminal.tsx`**

```tsx
import { useState } from 'react';
import { FiCopy, FiCheck, FiTerminal } from 'react-icons/fi';

export function BlogTerminal({ commands, title = 'Terminal' }: { commands: string[]; title?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(commands.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="blog-terminal">
      <div className="blog-terminal-header">
        <span className="blog-terminal-title">
          <FiTerminal /> {title}
        </span>
        <button className="blog-terminal-copy" onClick={handleCopy} aria-label="Copy commands">
          {copied ? <FiCheck /> : <FiCopy />}
        </button>
      </div>
      <pre className="blog-terminal-body">
        {commands.map((cmd) => `$ ${cmd}`).join('\n')}
      </pre>
    </div>
  );
}
```

- [ ] **Step 7: Write `BlogCodeBlock.tsx`**

```tsx
import { useState } from 'react';
import { FiCopy, FiCheck } from 'react-icons/fi';

export function BlogCodeBlock({ code, filename, language }: { code: string; filename: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="blog-codeblock">
      <div className="blog-codeblock-header">
        <span>{filename}</span>
        <span className="blog-codeblock-lang">{language}</span>
        <button className="blog-terminal-copy" onClick={handleCopy} aria-label="Copy code">
          {copied ? <FiCheck /> : <FiCopy />}
        </button>
      </div>
      <pre className="blog-codeblock-body">{code}</pre>
    </div>
  );
}
```

- [ ] **Step 8: Write `BlogTextLine.tsx`**

```tsx
import type { ReactNode } from 'react';

export function BlogTextLine({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="blog-text-line">
      {icon} <span>{children}</span>
    </div>
  );
}
```

- [ ] **Step 9: Write `BlogLink.tsx`**

```tsx
import type { ReactNode } from 'react';
import { FiExternalLink } from 'react-icons/fi';

export function BlogLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a className="blog-link" href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
      {children} {external && <FiExternalLink />}
    </a>
  );
}

export function BlogButton({ href, onClick, children, icon }: { href?: string; onClick?: () => void; children: ReactNode; icon?: ReactNode }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag className="blog-button" href={href} onClick={onClick}>
      {icon} {children}
    </Tag>
  );
}

export function BlogButtonsContainer({ children, direction = 'row' }: { children: ReactNode; direction?: 'row' | 'column' }) {
  return <div className={`blog-buttons-container blog-buttons-${direction}`}>{children}</div>;
}
```

- [ ] **Step 10: Write `BlogAuthor.tsx`**

```tsx
import type { ReactNode } from 'react';

export function BlogAuthor({
  name = 'Musab Moahmed',
  avatar = '/images/profile/avatar.png',
  children,
}: {
  name?: string;
  avatar?: string;
  children: ReactNode;
}) {
  return (
    <div className="blog-author">
      <img className="blog-author-avatar" src={avatar} alt={name} width={40} height={40} />
      <div>
        <p className="blog-author-name">{name}</p>
        <p className="blog-author-reply">{children}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 11: Write `blog-components.css`**

```css
.blog-title {
  font-size: var(--text-3xl);
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.3;
  margin-bottom: var(--space-8);
}
.blog-header {
  font-size: var(--text-xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: var(--space-16) 0 var(--space-6);
}
.blog-desc,
.blog-paragraph {
  font-size: var(--text-body);
  line-height: 1.7;
  color: var(--text-secondary);
  margin-bottom: var(--space-6);
}

.blog-highlight-white {
  background: var(--blog-highlight-white);
  color: var(--text-primary);
  padding: 1px var(--space-2);
  border-radius: var(--radius-sm);
}
.blog-highlight-normal {
  background: var(--blog-highlight-normal);
  padding: 1px var(--space-2);
  border-radius: var(--radius-sm);
}
.blog-highlight-color {
  font-weight: 600;
}

.blog-alert {
  border-left: 3px solid;
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  margin-bottom: var(--space-8);
}
.blog-alert-tip {
  border-color: var(--blog-tip-border);
  background: var(--blog-tip-bg);
  color: var(--blog-tip-text);
}
.blog-alert-warn {
  border-color: var(--blog-warn-border);
  background: var(--blog-warn-bg);
  color: var(--blog-warn-text);
}
.blog-alert-dont {
  border-color: var(--blog-dont-border);
  background: var(--blog-dont-bg);
  color: var(--blog-dont-text);
}
.blog-alert-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: 600;
  margin-bottom: var(--space-2);
}

.blog-list {
  padding-left: var(--space-10);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  color: var(--text-secondary);
  margin-bottom: var(--space-8);
}

.blog-image {
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-8);
}
.blog-images-row {
  display: flex;
  gap: var(--space-6);
  margin-bottom: var(--space-8);
}
.blog-emoji {
  display: inline-block;
  vertical-align: middle;
}

.blog-terminal,
.blog-codeblock {
  background: var(--bg-skeleton);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  overflow: hidden;
  margin-bottom: var(--space-8);
}
.blog-terminal-header,
.blog-codeblock-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-6);
  background: var(--bg-surface-elevated);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}
.blog-codeblock-lang {
  color: var(--text-dim);
}
.blog-terminal-copy {
  background: none;
  border: none;
  color: var(--text-dim);
}
.blog-terminal-body,
.blog-codeblock-body {
  padding: var(--space-8);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--accent-green);
  overflow-x: auto;
}

.blog-text-line {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  background: var(--blog-text-line-bg);
  padding: var(--space-4) var(--space-6);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-4);
  color: var(--text-secondary);
}

.blog-link {
  color: var(--accent-blue);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}
.blog-link:hover {
  color: var(--accent-blue-hover);
}

.blog-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-xl);
  padding: var(--space-4) var(--space-8);
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
}
.blog-buttons-container {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-8);
}
.blog-buttons-column {
  flex-direction: column;
  align-items: flex-start;
}

.blog-author {
  display: flex;
  gap: var(--space-6);
  border: 1px solid var(--border-default);
  border-left: 3px solid var(--accent-blue);
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  margin-top: var(--space-16);
}
.blog-author-avatar {
  border-radius: 50%;
}
.blog-author-name {
  font-weight: 600;
  color: var(--text-primary);
}
.blog-author-reply {
  color: var(--text-secondary);
  margin-top: var(--space-2);
}
```

- [ ] **Step 12: Write `index.ts` re-exporting everything**

```typescript
export { BlogTitle, BlogHeader, BlogDesc, BlogParagraph } from './BlogText';
export { WhiteBoldHighlight, NormalHighlight, CustomColorHighlight } from './BlogHighlight';
export { BlogTip, BlogWarn, BlogDontDo } from './BlogAlert';
export { BlogOrderedList, BlogUnorderedList } from './BlogList';
export { BlogImage, BlogImages, BlogEmoji } from './BlogImage';
export { BlogTerminal } from './BlogTerminal';
export { BlogCodeBlock } from './BlogCodeBlock';
export { BlogTextLine } from './BlogTextLine';
export { BlogLink, BlogButton, BlogButtonsContainer } from './BlogLink';
export { BlogAuthor } from './BlogAuthor';
```

- [ ] **Step 13: Write `BlogLayoutContainer.tsx`**

```tsx
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft } from 'react-icons/hi2';
import '../blogs/components/blog-components.css';
import './BlogLayoutContainer.css';

function BlogLayoutContainer({ children }: { children: ReactNode }) {
  return (
    <article className="blog-layout container">
      {children}
      <Link to="/blogs" className="blog-back-link">
        <HiArrowLeft /> Back to all posts
      </Link>
    </article>
  );
}

export default BlogLayoutContainer;
```

`BlogLayoutContainer.css`:
```css
.blog-layout {
  margin-top: var(--space-24);
  padding-bottom: var(--space-24);
  max-width: var(--container-max);
}

.blog-back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-16);
  color: var(--text-dim);
  font-size: var(--text-base);
}
```

- [ ] **Step 14: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
```

Expected: clean (nothing renders these yet — verified visually once the sample post consumes them in Task 13).

- [ ] **Step 15: Commit**

```bash
git add -A
git commit -m "Add full blog component library"
```

---

## Task 13: Sample Blog Post + BlogLayout Listing Page

**Files:**
- Create: `src/data/posts.ts`
- Create: `src/pages/blogs/HowIPlanBeforeIBuild.tsx`
- Modify: `src/pages/blogs/BlogLayout.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: every export from `src/components/blogs/components/index.ts` (Task 12), `BlogLayoutContainer` (Task 12).
- Produces: `BlogPostMeta` interface + `posts: BlogPostMeta[]` from `src/data/posts.ts`. Route `/blogs/how-i-plan-before-i-build`.

- [ ] **Step 1: Write the sample post, exercising every blog component**

`src/pages/blogs/HowIPlanBeforeIBuild.tsx`:
```tsx
import BlogLayoutContainer from '../../components/blogs/BlogLayoutContainer';
import {
  BlogTitle,
  BlogHeader,
  BlogDesc,
  BlogParagraph,
  WhiteBoldHighlight,
  NormalHighlight,
  BlogTip,
  BlogWarn,
  BlogDontDo,
  BlogOrderedList,
  BlogUnorderedList,
  BlogTerminal,
  BlogCodeBlock,
  BlogTextLine,
  BlogLink,
  BlogButton,
  BlogButtonsContainer,
  BlogAuthor,
} from '../../components/blogs/components';
import { HiOutlineRocketLaunch } from 'react-icons/hi2';

function HowIPlanBeforeIBuild() {
  return (
    <BlogLayoutContainer>
      <BlogTitle>How I Plan Before I Build</BlogTitle>
      <BlogDesc>A short test post that exercises every component in this blog system.</BlogDesc>

      <BlogParagraph>
        Before writing a line of code, I like to <WhiteBoldHighlight>write the plan down</WhiteBoldHighlight> — even a
        rough one. It turns a vague idea into a <NormalHighlight>checklist</NormalHighlight> I can actually work through.
      </BlogParagraph>

      <BlogHeader>1. Start small</BlogHeader>
      <BlogTip title="Pro tip">Ship the smallest version that proves the idea works, then iterate.</BlogTip>

      <BlogOrderedList
        items={[
          'Write down the core user flow in one sentence.',
          'List the two or three screens or endpoints that flow needs.',
          'Build only those.',
        ]}
      />

      <BlogHeader>2. Set up the project</BlogHeader>
      <BlogTerminal commands={['pnpm create vite@latest my-app -- --template react-ts', 'cd my-app', 'pnpm install']} title="Getting Started" />

      <BlogWarn title="Watch out">Don't reach for a database or auth provider before you've validated the idea.</BlogWarn>

      <BlogCodeBlock
        code={`{
  "status": "ok",
  "message": "plan before you build"
}`}
        filename="response.json"
        language="JSON"
      />

      <BlogHeader>3. Know what to avoid</BlogHeader>
      <BlogDontDo>Don't add a feature "because it might be useful later." That's how scope creep starts.</BlogDontDo>

      <BlogUnorderedList items={['Skip abstractions until you have 3 real use cases.', 'Skip config until you have 2 real environments.']} />

      <BlogTextLine icon={<HiOutlineRocketLaunch />}>That's it — plan small, build small, ship.</BlogTextLine>

      <BlogParagraph>
        Read more about the stack this site is built with on{' '}
        <BlogLink href="https://vitejs.dev" external>
          Vite's docs
        </BlogLink>
        .
      </BlogParagraph>

      <BlogButtonsContainer>
        <BlogButton href="/projects">See my projects</BlogButton>
        <BlogButton href="mailto:hello.muscab@gmail.com">Get in touch</BlogButton>
      </BlogButtonsContainer>

      <BlogAuthor>Thanks for reading — this was a test post to shake out the blog component system.</BlogAuthor>
    </BlogLayoutContainer>
  );
}

export default HowIPlanBeforeIBuild;
```

- [ ] **Step 1b: Write `src/data/posts.ts`**

Content lives in `src/data/`, never hardcoded in the component (Global Constraints).

```typescript
export interface BlogPostMeta {
  slug: string;
  title: string;
  desc: string;
}

export const posts: BlogPostMeta[] = [
  {
    slug: '/blogs/how-i-plan-before-i-build',
    title: 'How I Plan Before I Build',
    desc: 'A short test post that exercises every component in this blog system.',
  },
];
```

- [ ] **Step 2: Write `BlogLayout.tsx` listing page**

```tsx
import { Link } from 'react-router-dom';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { posts } from '../../data/posts';

function BlogLayout() {
  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle>Blog</SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }}>
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={post.slug}
            style={{
              display: 'block',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-10)',
              color: 'var(--text-primary)',
            }}
          >
            <h3 style={{ marginBottom: 'var(--space-3)' }}>{post.title}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{post.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default BlogLayout;
```

- [ ] **Step 3: Register the post route in `App.tsx`**

```tsx
// add alongside the other lazy imports:
const HowIPlanBeforeIBuild = lazyWithDelay(() => import('./pages/blogs/HowIPlanBeforeIBuild'));

// add alongside the other <Route> entries, before the "*" catch-all:
<Route path="/blogs/how-i-plan-before-i-build" element={<HowIPlanBeforeIBuild />} />
```

- [ ] **Step 4: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visit `/blogs`, click through to the post, confirm every component variant (title, header, paragraphs, both highlight styles, all three alert types, both list types, terminal with working copy button, code block with working copy button, text line, external link, both buttons, author card) renders correctly and the "Back to all posts" link works.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add sample blog post and blog listing page"
```

---

## Task 14: PageNotFound (404)

**Files:**
- Modify: `src/pages/notFound/PageNotFound.tsx`
- Create: `src/pages/notFound/PageNotFound.css`

- [ ] **Step 1: Write `PageNotFound.tsx`**

```tsx
import { Link } from 'react-router-dom';
import './PageNotFound.css';

function PageNotFound() {
  return (
    <main className="not-found">
      <div className="not-found-bg" />
      <div className="not-found-content">
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-heading">Page not found</h2>
        <p className="not-found-desc">The page you're looking for doesn't exist or has moved.</p>
        <Link to="/" className="not-found-home-link">
          Back to home
        </Link>
      </div>
    </main>
  );
}

export default PageNotFound;
```

- [ ] **Step 2: Write `PageNotFound.css`**

```css
.not-found {
  position: relative;
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.not-found-bg {
  position: absolute;
  inset: -20%;
  background: radial-gradient(circle at 30% 30%, var(--bg-surface-elevated), transparent 60%);
  animation: drift 20s ease-in-out infinite;
}

@keyframes drift {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(4%, 3%);
  }
}

.not-found-content {
  position: relative;
  text-align: center;
  animation: slideUp 0.8s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.not-found-code {
  font-size: 3.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  animation: glow 3s ease-in-out infinite alternate;
}

@media (min-width: 400px) {
  .not-found-code {
    font-size: 4rem;
  }
}
@media (min-width: 700px) {
  .not-found-code {
    font-size: 6rem;
  }
}
@media (min-width: 1000px) {
  .not-found-code {
    font-size: 8rem;
  }
}

@keyframes glow {
  from {
    text-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
  }
  to {
    text-shadow: 0 0 40px rgba(255, 255, 255, 0.3);
  }
}

.not-found-heading {
  margin-top: var(--space-8);
  font-size: var(--text-4xl);
  color: var(--text-primary);
  letter-spacing: -0.01em;
  animation: fadeIn 0.8s ease-out 0.2s both;
}

.not-found-desc {
  margin-top: var(--space-6);
  color: var(--text-secondary);
  animation: fadeIn 0.8s ease-out 0.4s both;
}

.not-found-home-link {
  display: inline-block;
  margin-top: var(--space-10);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-10);
  color: var(--text-primary);
  animation: fadeIn 0.8s ease-out 0.6s both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
```

- [ ] **Step 3: Verify**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm dev
```

Visit a bogus path, e.g. `/does-not-exist` — confirm the 404 page's drift/glow/stagger animations play and "Back to home" navigates to `/`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Add 404 page with entrance animations"
```

---

## Task 15: SEO Meta, robots.txt, sitemap.xml, CI, Final Validation

**Files:**
- Modify: `index.html`
- Create: `public/robots.txt`, `public/sitemap.xml`
- Create: `.github/workflows/ci.yml`, `.github/dependabot.yml`

**Interfaces:**
- None (terminal task — no downstream consumers).

- [ ] **Step 1: Write full SEO meta into `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="canonical" href="https://musab-portfolio.vercel.app/" />

    <title>Musab Moahmed — Full Stack Developer</title>
    <meta
      name="description"
      content="Musab Moahmed is a Full Stack Developer building MemoryOS. Portfolio, projects, blog, and resume."
    />

    <meta property="og:type" content="website" />
    <meta property="og:title" content="Musab Moahmed — Full Stack Developer" />
    <meta
      property="og:description"
      content="Musab Moahmed is a Full Stack Developer building MemoryOS. Portfolio, projects, blog, and resume."
    />
    <meta property="og:image" content="/og/og-image.png" />
    <meta property="og:url" content="https://musab-portfolio.vercel.app/" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Musab Moahmed — Full Stack Developer" />
    <meta
      name="twitter:description"
      content="Musab Moahmed is a Full Stack Developer building MemoryOS. Portfolio, projects, blog, and resume."
    />
    <meta name="twitter:image" content="/og/og-image.png" />

    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Musab Moahmed",
        "url": "https://musab-portfolio.vercel.app/",
        "jobTitle": "Full Stack Developer",
        "sameAs": [
          "https://x.com/maahir_03",
          "https://github.com/thecodermusab",
          "https://www.instagram.com/maahir.03/"
        ]
      }
    </script>

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Generate the OG image placeholder**

```bash
mkdir -p public/og
python3 - <<'EOF'
import struct, zlib
from pathlib import Path
w, h = 1200, 630
def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data))
sig = b'\x89PNG\r\n\x1a\n'
ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
row = b'\x00' + bytes([0x0b, 0x0d, 0x0e] * w)
raw = row * h
idat = chunk(b'IDAT', zlib.compress(raw, 9))
iend = chunk(b'IEND', b'')
Path('public/og/og-image.png').write_bytes(sig + ihdr + idat + iend)
EOF
```

- [ ] **Step 3: Write `public/robots.txt` and `public/sitemap.xml`**

`public/robots.txt`:
```
User-agent: *
Allow: /

Sitemap: https://musab-portfolio.vercel.app/sitemap.xml
```

`public/sitemap.xml`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://musab-portfolio.vercel.app/</loc></url>
  <url><loc>https://musab-portfolio.vercel.app/projects</loc></url>
  <url><loc>https://musab-portfolio.vercel.app/blogs</loc></url>
  <url><loc>https://musab-portfolio.vercel.app/blogs/how-i-plan-before-i-build</loc></url>
  <url><loc>https://musab-portfolio.vercel.app/uses</loc></url>
  <url><loc>https://musab-portfolio.vercel.app/resume</loc></url>
</urlset>
```

- [ ] **Step 4: Write CI workflow and Dependabot config**

`.github/workflows/ci.yml`:
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm build
```

`.github/dependabot.yml`:
```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: monthly
```

- [ ] **Step 5: Full validation pass**

```bash
pnpm typecheck
pnpm build
pnpm lint
pnpm format:check
pnpm dev
```

Manually walk every route (`/`, `/home`, `/projects`, `/blogs`, `/blogs/how-i-plan-before-i-build`, `/uses`, `/resume`, a bogus path) at each documented breakpoint (700px, 420px, 400px, 360px, 354px) using the browser devtools responsive mode, comparing against the five reference screenshots for visual parity (colors, spacing, section order: Hero → Skills → Experience → Projects → Uses → Contact → Footer).

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "Add SEO meta, robots.txt, sitemap, CI, and complete the build"
```
