import { Suspense, lazy } from 'react';
import { InlineText } from '../InlineText';
import { registerBlock } from '../registry';
import { CopyButton } from '../primitives/CopyButton';
import { Popover, PopField } from '../primitives/Popover';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

const ShikiCode = lazy(() => import('../lazy/ShikiCode'));

/**
 * Assembled rather than written literally, so the source of this file never
 * contains a closing script tag. A bundler that inlined this module into an
 * HTML page would otherwise have its own script terminated here.
 */
const CLOSE_SCRIPT = `</${'script'}>`;

/** Languages offered in the code block's picker. Anything else still works —
 *  this is a shortlist, not a whitelist. */
const LANGS = [
  'typescript',
  'tsx',
  'javascript',
  'jsx',
  'html',
  'css',
  'json',
  'bash',
  'python',
  'go',
  'rust',
  'sql',
  'yaml',
  'markdown',
];

/* ---------- Code block ---------- */

interface CodeData {
  code: string;
  /** Shown in a header strip above the code, so a snippet says where it goes. */
  filename: string;
}
interface CodeSettings {
  lang: string;
  /** "1,4-6" — lines to emphasise. */
  highlight: string;
  showLineNumbers: boolean;
}

function CodeBlock({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<CodeData, CodeSettings>) {
  const header = (data.filename || editing) && (
    <div className="blog-code-head">
      {editing ? (
        <input
          className="blog-code-filename-input"
          value={data.filename}
          placeholder="filename.ts (optional)"
          aria-label="Code filename"
          onChange={(e) => onChange?.({ data: { ...data, filename: e.target.value }, settings })}
        />
      ) : (
        <span className="blog-code-filename">{data.filename}</span>
      )}

      <span className="blog-code-head-right">
        <span className="blog-code-lang">{settings.lang}</span>
        {editing && (
          <Popover label="Code settings">
            <PopField label="Language">
              <select
                value={settings.lang}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, lang: e.target.value } })
                }
              >
                {LANGS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </PopField>
            <PopField label="Highlight lines">
              <input
                value={settings.highlight}
                placeholder="1,4-6"
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, highlight: e.target.value } })
                }
              />
            </PopField>
            <PopField label="Line numbers">
              <input
                type="checkbox"
                checked={settings.showLineNumbers}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, showLineNumbers: e.target.checked } })
                }
              />
            </PopField>
          </Popover>
        )}
        {!editing && data.code && <CopyButton text={data.code} />}
      </span>
    </div>
  );

  return (
    <figure className="blog-code">
      {header}
      {editing ? (
        // Plain while typing, highlighted once published. Re-running a
        // TextMate grammar on every keystroke is slow, and an overlay aligned
        // to a textarea drifts the moment the font or padding changes.
        <InlineText
          className="blog-code-pre"
          ariaLabel="Code"
          placeholder="Paste or type code. Enter makes a new line, Cmd+Enter leaves the block."
          value={data.code}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(code) => onChange?.({ data: { ...data, code }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <Suspense
          fallback={
            <pre className="blog-code-pre">
              <code>{data.code}</code>
            </pre>
          }
        >
          <ShikiCode
            code={data.code}
            lang={settings.lang}
            highlight={settings.highlight}
            showLineNumbers={settings.showLineNumbers}
          />
        </Suspense>
      )}
    </figure>
  );
}

registerBlock<CodeData, CodeSettings>({
  meta: {
    type: 'code',
    label: 'Code block',
    description: 'Syntax-highlighted code, with an optional filename header.',
    category: 'Code',
    icon: 'HiOutlineCodeBracket',
    keywords: ['snippet', 'syntax', 'js', 'ts', 'python', 'filename', 'highlight'],
  },
  create: () => ({
    data: { code: '', filename: '' },
    settings: { lang: 'typescript', highlight: '', showLineNumbers: false },
  }),
  Block: CodeBlock,
});

/* ---------- Terminal ---------- */

interface TerminalData {
  title: string;
  session: string;
}

function Terminal({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<TerminalData, object>) {
  return (
    <figure className="blog-terminal">
      <div className="blog-terminal-bar">
        <span className="blog-terminal-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {editing ? (
          <input
            className="blog-terminal-title-input"
            value={data.title}
            placeholder="zsh"
            aria-label="Terminal title"
            onChange={(e) => onChange?.({ data: { ...data, title: e.target.value }, settings })}
          />
        ) : (
          <span className="blog-terminal-title">{data.title || 'zsh'}</span>
        )}
        {!editing && data.session && <CopyButton text={data.session} />}
      </div>

      {editing ? (
        <InlineText
          className="blog-terminal-body"
          ariaLabel="Terminal session"
          placeholder="$ npm run dev&#10;ready in 320ms"
          value={data.session}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(session) => onChange?.({ data: { ...data, session }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <pre className="blog-terminal-body">
          {data.session.split('\n').map((line, i) => (
            <span key={i} className={line.startsWith('$') ? 'is-command' : 'is-output'}>
              {line}
              {'\n'}
            </span>
          ))}
        </pre>
      )}
    </figure>
  );
}

registerBlock<TerminalData, object>({
  meta: {
    type: 'terminal',
    label: 'Terminal',
    description: 'A shell session, with commands and their output.',
    category: 'Code',
    icon: 'HiOutlineCommandLine',
    keywords: ['shell', 'console', 'zsh', 'bash', 'cli'],
  },
  create: () => ({ data: { title: '', session: '' }, settings: {} }),
  Block: Terminal,
});

/* ---------- Command ---------- */

interface CommandData {
  command: string;
}

function Command({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<CommandData, object>) {
  return (
    <div className="blog-command">
      <span className="blog-command-prompt" aria-hidden="true">
        $
      </span>
      {editing ? (
        <InlineText
          className="blog-command-text"
          ariaLabel="Command"
          placeholder="npm install react"
          value={data.command}
          autoFocus={autoFocus}
          formatting={false}
          onChange={(command) => onChange?.({ data: { command }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <code className="blog-command-text">{data.command}</code>
      )}
      {!editing && data.command && <CopyButton text={data.command} />}
    </div>
  );
}

registerBlock<CommandData, object>({
  meta: {
    type: 'command',
    label: 'Command',
    description: 'A single command to run, with a copy button.',
    category: 'Code',
    icon: 'HiOutlineChevronRight',
    keywords: ['run', 'shell', 'npm', 'install', 'cli', 'copy'],
  },
  create: () => ({ data: { command: '' }, settings: {} }),
  Block: Command,
});

/* ---------- Code diff ---------- */

interface DiffData {
  filename: string;
  diff: string;
}

function CodeDiff({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<DiffData, object>) {
  return (
    <figure className="blog-diff">
      <div className="blog-code-head">
        {editing ? (
          <input
            className="blog-code-filename-input"
            value={data.filename}
            placeholder="src/app.ts"
            aria-label="Diff filename"
            onChange={(e) => onChange?.({ data: { ...data, filename: e.target.value }, settings })}
          />
        ) : (
          <span className="blog-code-filename">{data.filename}</span>
        )}
      </div>

      {editing ? (
        <InlineText
          className="blog-code-pre"
          ariaLabel="Diff"
          placeholder={'- const a = 1\n+ const a = 2'}
          value={data.diff}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(diff) => onChange?.({ data: { ...data, diff }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <pre className="blog-code-pre">
          {data.diff.split('\n').map((line, i) => (
            <span
              key={i}
              className={
                line.startsWith('+') ? 'is-add' : line.startsWith('-') ? 'is-remove' : undefined
              }
            >
              {line}
              {'\n'}
            </span>
          ))}
        </pre>
      )}
    </figure>
  );
}

registerBlock<DiffData, object>({
  meta: {
    type: 'codeDiff',
    label: 'Code diff',
    description: 'Added and removed lines, side by side with the original.',
    category: 'Code',
    icon: 'HiOutlineArrowsRightLeft',
    keywords: ['diff', 'patch', 'change', 'before', 'after', 'git'],
  },
  create: () => ({ data: { filename: '', diff: '' }, settings: {} }),
  Block: CodeDiff,
});

/* ---------- Environment variables ---------- */

interface EnvVar {
  key: string;
  value: string;
  note: string;
}
interface EnvData {
  title: string;
  vars: EnvVar[];
}

function EnvVars({ data, settings, editing, onChange }: BlockProps<EnvData, object>) {
  const set = (next: Partial<EnvData>) => onChange?.({ data: { ...data, ...next }, settings });
  const asText = data.vars.map((v) => `${v.key}=${v.value}`).join('\n');

  return (
    <BlockShell
      icon="HiOutlineKey"
      title={data.title}
      defaultTitle="Environment variables"
      className="blog-env"
      editing={editing}
      onTitleChange={(title) => set({ title })}
      actions={!editing && asText ? <CopyButton text={asText} /> : undefined}
    >
      {editing ? (
        <RowList<EnvVar>
          items={data.vars}
          onChange={(vars) => set({ vars })}
          create={() => ({ key: '', value: '', note: '' })}
          addLabel="Add variable"
          rowClassName="blog-env-row"
          renderRow={(v, i, setRow) => (
            <>
              <input
                className="blog-env-key"
                value={v.key}
                placeholder="API_KEY"
                aria-label={`Variable ${i + 1} name`}
                onChange={(e) => setRow({ ...v, key: e.target.value })}
              />
              <span aria-hidden="true">=</span>
              <input
                className="blog-env-value"
                value={v.value}
                /* A placeholder, never a real value — this block is published
                   with the article, so anything typed here is public. */
                placeholder="your-key-here"
                aria-label={`Variable ${i + 1} value`}
                onChange={(e) => setRow({ ...v, value: e.target.value })}
              />
              <input
                className="blog-env-note"
                value={v.note}
                placeholder="what it is for"
                aria-label={`Variable ${i + 1} note`}
                onChange={(e) => setRow({ ...v, note: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <pre className="blog-env-list">
          {data.vars.map((v, i) => (
            <span key={i} className="blog-env-line">
              <span className="blog-env-key">{v.key}</span>=
              <span className="blog-env-value">{v.value}</span>
              {v.note && <span className="blog-env-note"># {v.note}</span>}
              {'\n'}
            </span>
          ))}
        </pre>
      )}
    </BlockShell>
  );
}

registerBlock<EnvData, object>({
  meta: {
    type: 'envVars',
    label: 'Environment variables',
    description: 'The variables a project needs, with what each one is for.',
    category: 'Code',
    icon: 'HiOutlineKey',
    keywords: ['env', 'dotenv', 'config', 'secrets', 'variables'],
  },
  create: () => ({
    data: { title: '', vars: [{ key: '', value: '', note: '' }] },
    settings: {},
  }),
  Block: EnvVars,
});

/* ---------- Expected output ---------- */

interface OutputData {
  title: string;
  output: string;
}

function ExpectedOutput({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<OutputData, object>) {
  return (
    <BlockShell
      icon="HiOutlineArrowDownTray"
      title={data.title}
      defaultTitle="Expected output"
      className="blog-output"
      editing={editing}
      onTitleChange={(title) => onChange?.({ data: { ...data, title }, settings })}
    >
      {editing ? (
        <InlineText
          className="blog-code-pre"
          ariaLabel="Expected output"
          placeholder={'Server running at:\nhttp://localhost:3000'}
          value={data.output}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(output) => onChange?.({ data: { ...data, output }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <pre className="blog-code-pre">
          <code>{data.output}</code>
        </pre>
      )}
    </BlockShell>
  );
}

registerBlock<OutputData, object>({
  meta: {
    type: 'expectedOutput',
    label: 'Expected output',
    description: 'What the reader should see if it worked.',
    category: 'Code',
    icon: 'HiOutlineArrowDownTray',
    keywords: ['output', 'result', 'stdout', 'expected', 'console'],
  },
  create: () => ({ data: { title: '', output: '' }, settings: {} }),
  Block: ExpectedOutput,
});

/* ---------- Git commit ---------- */

interface CommitData {
  hash: string;
  message: string;
  author: string;
  date: string;
}

function GitCommit({ data, settings, editing, onChange }: BlockProps<CommitData, object>) {
  const set = (next: Partial<CommitData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <div className="blog-commit">
      <span className="blog-commit-hash">
        {editing ? (
          <input
            value={data.hash}
            placeholder="a8f42c1"
            aria-label="Commit hash"
            onChange={(e) => set({ hash: e.target.value })}
          />
        ) : (
          <code>{data.hash}</code>
        )}
      </span>
      <span className="blog-commit-body">
        {editing ? (
          <input
            className="blog-commit-message-input"
            value={data.message}
            placeholder="feat: add blog editor"
            aria-label="Commit message"
            onChange={(e) => set({ message: e.target.value })}
          />
        ) : (
          <span className="blog-commit-message">{data.message}</span>
        )}
        <span className="blog-commit-meta">
          {editing ? (
            <>
              <input
                value={data.author}
                placeholder="author"
                aria-label="Commit author"
                onChange={(e) => set({ author: e.target.value })}
              />
              <input
                value={data.date}
                placeholder="Aug 21, 2026"
                aria-label="Commit date"
                onChange={(e) => set({ date: e.target.value })}
              />
            </>
          ) : (
            [data.author, data.date].filter(Boolean).join(' · ')
          )}
        </span>
      </span>
    </div>
  );
}

registerBlock<CommitData, object>({
  meta: {
    type: 'gitCommit',
    label: 'Git commit',
    description: 'A commit hash and its message.',
    category: 'Code',
    icon: 'HiOutlineCodeBracketSquare',
    keywords: ['git', 'commit', 'hash', 'sha', 'version'],
  },
  create: () => ({ data: { hash: '', message: '', author: '', date: '' }, settings: {} }),
  Block: GitCommit,
});

/* ---------- Live code preview ---------- */

interface LiveData {
  html: string;
  css: string;
  js: string;
}
interface LiveSettings {
  height: number;
  tab: 'html' | 'css' | 'js';
}

function LivePreview({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  autoFocus,
}: BlockProps<LiveData, LiveSettings>) {
  const tab = settings.tab ?? 'html';

  // Assembled once per render and handed to the iframe as srcdoc.
  const doc = `<!doctype html><html><head><meta charset="utf-8">
<style>body{font-family:system-ui,sans-serif;color:#e6e6e6;background:#0d0d0d;margin:0;padding:16px}${data.css}</style>
</head><body>${data.html}<script>${data.js}${CLOSE_SCRIPT}</body></html>`;

  return (
    <figure className="blog-live">
      {editing && (
        <>
          <div className="blog-live-tabs" role="tablist" aria-label="Live preview source">
            {(['html', 'css', 'js'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className={tab === t ? 'is-active' : undefined}
                onClick={() => onChange?.({ data, settings: { ...settings, tab: t } })}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <InlineText
            className="blog-code-pre"
            ariaLabel={`${tab} source`}
            placeholder={tab === 'html' ? '<button>Hello</button>' : `/* ${tab} */`}
            value={data[tab]}
            autoFocus={autoFocus}
            enterMakesNewBlock={false}
            formatting={false}
            onChange={(v) => onChange?.({ data: { ...data, [tab]: v }, settings })}
            onEnter={onEnter}
          />
        </>
      )}

      <div className="blog-live-preview">
        <span className="blog-live-label">Preview</span>
        <iframe
          title="Live preview"
          srcDoc={doc}
          style={{ height: settings.height || 200 }}
          /* allow-scripts WITHOUT allow-same-origin. Together they would let
             the frame reach back into this origin and undo the sandbox; apart,
             the code runs in an opaque origin with no access to the site, its
             storage, or the reader's session. */
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      </div>
    </figure>
  );
}

registerBlock<LiveData, LiveSettings>({
  meta: {
    type: 'livePreview',
    label: 'Live code preview',
    description: 'HTML, CSS and JS running in a sandboxed frame beside the source.',
    category: 'Code',
    icon: 'HiOutlinePlayCircle',
    keywords: ['live', 'preview', 'demo', 'playground', 'run', 'sandbox'],
  },
  create: () => ({
    data: { html: '<button>Hello</button>', css: '', js: '' },
    settings: { height: 200, tab: 'html' as const },
  }),
  Block: LivePreview,
});
