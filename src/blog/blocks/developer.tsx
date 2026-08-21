import { useState } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import { CopyButton } from '../primitives/CopyButton';
import type { BlockProps } from '../types';

/* ---------- Tabs (and OS tabs) ---------- */

interface Tab {
  label: string;
  text: string;
}
interface TabsData {
  tabs: Tab[];
}
interface TabsSettings {
  kind: 'tabs' | 'os';
}

/**
 * One tabbed panel, used for both generic tabs and per-operating-system
 * instructions. The OS variant differs only in what a fresh block starts with,
 * so it is the same component with different seed data.
 */
function Tabs({ data, settings, editing, onChange }: BlockProps<TabsData, TabsSettings>) {
  const [active, setActive] = useState(0);
  const tabs = data.tabs.length ? data.tabs : [{ label: '', text: '' }];
  const current = Math.min(active, tabs.length - 1);
  const set = (next: Tab[]) => onChange?.({ data: { tabs: next }, settings });

  return (
    <section className={`blog-tabs is-${settings.kind ?? 'tabs'}`}>
      <div className="blog-tabs-strip" role="tablist" aria-label="Tabs">
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === current}
            className={i === current ? 'is-active' : undefined}
            onClick={() => setActive(i)}
          >
            {t.label || `Tab ${i + 1}`}
          </button>
        ))}
      </div>

      <div className="blog-tabs-panel" role="tabpanel">
        {editing ? (
          <>
            <input
              className="blog-tabs-label-input"
              value={tabs[current]?.label ?? ''}
              placeholder="Tab name"
              aria-label="Tab name"
              onChange={(e) =>
                set(tabs.map((t, n) => (n === current ? { ...t, label: e.target.value } : t)))
              }
            />
            <InlineText
              ariaLabel="Tab content"
              placeholder="What this tab says."
              value={tabs[current]?.text ?? ''}
              enterMakesNewBlock={false}
              onChange={(text) => set(tabs.map((t, n) => (n === current ? { ...t, text } : t)))}
            />
            <div className="blog-tabs-actions">
              <button type="button" onClick={() => set([...tabs, { label: '', text: '' }])}>
                + Tab
              </button>
              {tabs.length > 1 && (
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => {
                    set(tabs.filter((_, n) => n !== current));
                    setActive(0);
                  }}
                >
                  Remove this tab
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="blog-tabs-text">
            {(tabs[current]?.text ?? '').split('\n').map((line, i) => (
              <p key={i}>{renderRich(line)}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

registerBlock<TabsData, TabsSettings>({
  meta: {
    type: 'tabs',
    label: 'Tabs',
    description: 'Alternative content behind labelled tabs.',
    category: 'Developer',
    icon: 'HiOutlineRectangleStack',
    keywords: ['tabs', 'tabbed', 'switch', 'alternatives', 'panels'],
  },
  create: () => ({
    data: {
      tabs: [
        { label: 'One', text: '' },
        { label: 'Two', text: '' },
      ],
    },
    settings: { kind: 'tabs' as const },
  }),
  Block: Tabs,
});

registerBlock<TabsData, TabsSettings>({
  meta: {
    type: 'osTabs',
    label: 'Operating system tabs',
    description: 'Different instructions for macOS, Windows and Linux.',
    category: 'Developer',
    icon: 'HiOutlineComputerDesktop',
    keywords: ['os', 'operating system', 'macos', 'windows', 'linux', 'platform', 'tabs'],
  },
  create: () => ({
    data: {
      tabs: [
        { label: 'macOS', text: '' },
        { label: 'Windows', text: '' },
        { label: 'Linux', text: '' },
      ],
    },
    settings: { kind: 'os' as const },
  }),
  Block: Tabs,
});

/* ---------- Accordion and FAQ ---------- */

interface Entry {
  q: string;
  a: string;
}
interface AccordionData {
  title: string;
  entries: Entry[];
}
interface AccordionSettings {
  kind: 'accordion' | 'faq';
}

function Accordion({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<AccordionData, AccordionSettings>) {
  const isFaq = settings.kind === 'faq';
  const set = (next: Partial<AccordionData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon={isFaq ? 'HiOutlineQuestionMarkCircle' : 'HiOutlineRectangleStack'}
      title={data.title}
      defaultTitle={isFaq ? 'Frequently asked' : 'Sections'}
      className="blog-accordion-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Entry>
          items={data.entries}
          onChange={(entries) => set({ entries })}
          create={() => ({ q: '', a: '' })}
          addLabel={isFaq ? 'Add question' : 'Add section'}
          rowClassName="blog-accordion-editrow"
          renderRow={(e, i, setRow) => (
            <>
              <input
                className="blog-accordion-q-input"
                value={e.q}
                placeholder={isFaq ? 'Does it work offline?' : 'Section title'}
                aria-label={`Entry ${i + 1} title`}
                onChange={(ev) => setRow({ ...e, q: ev.target.value })}
              />
              <InlineText
                ariaLabel={`Entry ${i + 1} body`}
                placeholder="The answer."
                value={e.a}
                enterMakesNewBlock={false}
                onChange={(a) => setRow({ ...e, a })}
              />
            </>
          )}
        />
      ) : (
        <div className="blog-accordion">
          {data.entries.map((e, i) => (
            // <details> again: it opens with no script, is keyboard operable,
            // and the browser's find-in-page can open it to reach the text.
            <details key={i}>
              <summary>{e.q}</summary>
              <div className="blog-accordion-body">
                {e.a.split('\n').map((line, n) => (
                  <p key={n}>{renderRich(line)}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </BlockShell>
  );
}

(['accordion', 'faq'] as const).forEach((kind) => {
  registerBlock<AccordionData, AccordionSettings>({
    meta: {
      type: kind,
      label: kind === 'faq' ? 'FAQ' : 'Accordion',
      description:
        kind === 'faq' ? 'Questions that open to their answers.' : 'Sections that fold away.',
      category: 'Developer',
      icon: kind === 'faq' ? 'HiOutlineQuestionMarkCircle' : 'HiOutlineRectangleStack',
      keywords:
        kind === 'faq'
          ? ['faq', 'questions', 'answers', 'help', 'common']
          : ['accordion', 'collapse', 'expand', 'fold', 'sections', 'toggle'],
    },
    create: () => ({
      data: { title: '', entries: [{ q: '', a: '' }] },
      settings: { kind },
    }),
    Block: Accordion,
  });
});

/* ---------- HTTP request ---------- */

interface Header {
  name: string;
  value: string;
}
interface HttpData {
  method: string;
  url: string;
  headers: Header[];
  body: string;
  /** Only used by the API variant. */
  status: string;
  response: string;
}
interface HttpSettings {
  /** 'api' additionally shows the response. */
  kind: 'request' | 'api';
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

/**
 * The HTTP request block, and the API block that adds a response to it.
 *
 * The API variant is the request plus a status and a body, so it reuses this
 * component rather than repeating the method, URL and header editors.
 */
function HttpRequest({ data, settings, editing, onChange }: BlockProps<HttpData, HttpSettings>) {
  const set = (next: Partial<HttpData>) => onChange?.({ data: { ...data, ...next }, settings });
  const showResponse = settings.kind === 'api';

  const asText = [
    `${data.method} ${data.url}`,
    ...data.headers.filter((h) => h.name).map((h) => `${h.name}: ${h.value}`),
    data.body ? `\n${data.body}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const statusClass = data.status.startsWith('2')
    ? 'is-ok'
    : data.status.startsWith('4') || data.status.startsWith('5')
      ? 'is-error'
      : '';

  return (
    <figure className="blog-http">
      <div className="blog-http-line">
        {editing ? (
          <select
            className={`blog-http-method m-${data.method}`}
            value={data.method}
            aria-label="HTTP method"
            onChange={(e) => set({ method: e.target.value })}
          >
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        ) : (
          <span className={`blog-http-method m-${data.method}`}>{data.method}</span>
        )}

        {editing ? (
          <input
            className="blog-http-url"
            value={data.url}
            placeholder="/api/users"
            aria-label="Request URL"
            onChange={(e) => set({ url: e.target.value })}
          />
        ) : (
          <code className="blog-http-url">{data.url}</code>
        )}

        {!editing && asText && <CopyButton text={asText} />}
      </div>

      {editing ? (
        <RowList<Header>
          items={data.headers}
          onChange={(headers) => set({ headers })}
          create={() => ({ name: '', value: '' })}
          addLabel="Add header"
          rowClassName="blog-chart-row"
          renderRow={(h, i, setRow) => (
            <>
              <input
                value={h.name}
                placeholder="Authorization"
                aria-label={`Header ${i + 1} name`}
                onChange={(e) => setRow({ ...h, name: e.target.value })}
              />
              <input
                value={h.value}
                /* An example token, never a real one — this is published. */
                placeholder="Bearer your-token-here"
                aria-label={`Header ${i + 1} value`}
                onChange={(e) => setRow({ ...h, value: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        data.headers.some((h) => h.name) && (
          <pre className="blog-http-headers">
            {data.headers
              .filter((h) => h.name)
              .map((h, i) => (
                <span key={i}>
                  <span className="blog-http-header-name">{h.name}</span>: {h.value}
                  {'\n'}
                </span>
              ))}
          </pre>
        )
      )}

      {(editing || data.body) && (
        <div className="blog-http-section">
          <span className="blog-http-label">Body</span>
          {editing ? (
            <InlineText
              className="blog-code-pre"
              ariaLabel="Request body"
              placeholder={'{\n  "name": "Ada"\n}'}
              value={data.body}
              enterMakesNewBlock={false}
              formatting={false}
              onChange={(body) => set({ body })}
            />
          ) : (
            <pre className="blog-code-pre">
              <code>{data.body}</code>
            </pre>
          )}
        </div>
      )}

      {showResponse && (
        <div className="blog-http-section">
          <span className="blog-http-label">
            Response
            {editing ? (
              <input
                className="blog-http-status-input"
                value={data.status}
                placeholder="200 OK"
                aria-label="Response status"
                onChange={(e) => set({ status: e.target.value })}
              />
            ) : (
              data.status && (
                <span className={`blog-http-status ${statusClass}`}>{data.status}</span>
              )
            )}
          </span>
          {editing ? (
            <InlineText
              className="blog-code-pre"
              ariaLabel="Response body"
              placeholder={'{\n  "id": "1"\n}'}
              value={data.response}
              enterMakesNewBlock={false}
              formatting={false}
              onChange={(response) => set({ response })}
            />
          ) : (
            <pre className="blog-code-pre">
              <code>{data.response}</code>
            </pre>
          )}
        </div>
      )}
    </figure>
  );
}

registerBlock<HttpData, HttpSettings>({
  meta: {
    type: 'httpRequest',
    label: 'HTTP request',
    description: 'A method, URL and headers.',
    category: 'Developer',
    icon: 'HiOutlineArrowsRightLeft',
    keywords: ['http', 'request', 'get', 'post', 'curl', 'endpoint', 'headers'],
  },
  create: () => ({
    data: {
      method: 'GET',
      url: '/api/users',
      headers: [{ name: 'Content-Type', value: 'application/json' }],
      body: '',
      status: '',
      response: '',
    },
    settings: { kind: 'request' as const },
  }),
  Block: HttpRequest,
});

registerBlock<HttpData, HttpSettings>({
  meta: {
    type: 'apiRequest',
    label: 'API request & response',
    description: 'A request together with what comes back.',
    category: 'Developer',
    icon: 'HiOutlineArrowsRightLeft',
    keywords: ['api', 'request', 'response', 'rest', 'endpoint', 'json', 'status'],
  },
  create: () => ({
    data: {
      method: 'GET',
      url: '/api/users',
      headers: [{ name: 'Content-Type', value: 'application/json' }],
      body: '',
      status: '200 OK',
      response: '{\n  "users": []\n}',
    },
    settings: { kind: 'api' as const },
  }),
  Block: HttpRequest,
});

/* ---------- JSON viewer ---------- */

interface JsonData {
  title: string;
  json: string;
}

/** One node of parsed JSON. Objects and arrays fold; everything else is a
 *  leaf printed with a class that colours it by type. */
function JsonNode({ name, value, depth }: { name?: string; value: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isObject = value !== null && typeof value === 'object';

  if (!isObject) {
    const type = value === null ? 'null' : typeof value;
    return (
      <div className="blog-json-row" style={{ paddingLeft: depth * 14 }}>
        {name !== undefined && <span className="blog-json-key">{name}:</span>}
        <span className={`blog-json-value is-${type}`}>
          {typeof value === 'string' ? `"${value}"` : String(value)}
        </span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  const [open_, close] = Array.isArray(value) ? ['[', ']'] : ['{', '}'];

  return (
    <div className="blog-json-node">
      <button
        type="button"
        className="blog-json-row is-toggle"
        style={{ paddingLeft: depth * 14 }}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="blog-json-caret" aria-hidden="true">
          {open ? '▾' : '▸'}
        </span>
        {name !== undefined && <span className="blog-json-key">{name}:</span>}
        <span className="blog-json-brace">
          {open_}
          {!open && ` ${entries.length} `}
          {!open && close}
        </span>
      </button>
      {open && (
        <>
          {entries.map(([k, v]) => (
            <JsonNode key={k} name={k} value={v} depth={depth + 1} />
          ))}
          <div className="blog-json-row" style={{ paddingLeft: depth * 14 }}>
            <span className="blog-json-brace">{close}</span>
          </div>
        </>
      )}
    </div>
  );
}

function JsonViewer({ data, settings, editing, onChange }: BlockProps<JsonData, object>) {
  const set = (next: Partial<JsonData>) => onChange?.({ data: { ...data, ...next }, settings });

  let parsed: unknown;
  let error = '';
  try {
    parsed = data.json.trim() ? JSON.parse(data.json) : null;
  } catch (e) {
    // Invalid JSON is the normal state while typing, so it is a message under
    // the block rather than a thrown render.
    error = e instanceof Error ? e.message : 'That is not valid JSON.';
  }

  return (
    <BlockShell
      icon="HiOutlineCodeBracket"
      title={data.title}
      defaultTitle="JSON"
      className="blog-json-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
      actions={!editing && data.json ? <CopyButton text={data.json} /> : undefined}
    >
      {error ? (
        <p className="blog-diagram-error">{error}</p>
      ) : (
        <div className="blog-json">
          <JsonNode value={parsed} depth={0} />
        </div>
      )}

      {editing && (
        <InlineText
          className="blog-code-pre"
          ariaLabel="JSON source"
          placeholder={'{\n  "name": "Ada",\n  "tags": ["a", "b"]\n}'}
          value={data.json}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(json) => set({ json })}
        />
      )}
    </BlockShell>
  );
}

registerBlock<JsonData, object>({
  meta: {
    type: 'jsonViewer',
    label: 'JSON viewer',
    description: 'JSON as a tree the reader can fold.',
    category: 'Developer',
    icon: 'HiOutlineCodeBracket',
    keywords: ['json', 'tree', 'object', 'payload', 'response', 'data', 'viewer'],
  },
  create: () => ({
    data: { title: '', json: '{\n  "name": "Ada",\n  "tags": ["a", "b"]\n}' },
    settings: {},
  }),
  Block: JsonViewer,
});

/* ---------- Troubleshooting ---------- */

interface Trouble {
  problem: string;
  cause: string;
  fix: string;
}
interface TroubleData {
  title: string;
  items: Trouble[];
}

function Troubleshooting({ data, settings, editing, onChange }: BlockProps<TroubleData, object>) {
  const set = (next: Partial<TroubleData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineWrenchScrewdriver"
      title={data.title}
      defaultTitle="Troubleshooting"
      hue="#fbbf24"
      className="blog-trouble"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Trouble>
          items={data.items}
          onChange={(items) => set({ items })}
          create={() => ({ problem: '', cause: '', fix: '' })}
          addLabel="Add problem"
          rowClassName="blog-trouble-editrow"
          renderRow={(t, i, setRow) => (
            <>
              <input
                value={t.problem}
                placeholder="npm: command not found"
                aria-label={`Problem ${i + 1}`}
                onChange={(e) => setRow({ ...t, problem: e.target.value })}
              />
              <input
                value={t.cause}
                placeholder="Node.js is not installed."
                aria-label={`Cause ${i + 1}`}
                onChange={(e) => setRow({ ...t, cause: e.target.value })}
              />
              <input
                value={t.fix}
                placeholder="Install Node.js and reopen the terminal."
                aria-label={`Fix ${i + 1}`}
                onChange={(e) => setRow({ ...t, fix: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <div className="blog-trouble-list">
          {data.items.map((t, i) => (
            <div key={i} className="blog-trouble-item">
              <p className="blog-trouble-problem">
                <span className="blog-trouble-tag">Problem</span>
                {renderRich(t.problem)}
              </p>
              <p className="blog-trouble-cause">
                <span className="blog-trouble-tag">Cause</span>
                {renderRich(t.cause)}
              </p>
              <p className="blog-trouble-fix">
                <span className="blog-trouble-tag">Fix</span>
                {renderRich(t.fix)}
              </p>
            </div>
          ))}
        </div>
      )}
    </BlockShell>
  );
}

registerBlock<TroubleData, object>({
  meta: {
    type: 'troubleshooting',
    label: 'Troubleshooting',
    description: 'Problems, what causes them and how to fix them.',
    category: 'Developer',
    icon: 'HiOutlineWrenchScrewdriver',
    keywords: ['troubleshooting', 'problem', 'error', 'fix', 'debug', 'help', 'common issues'],
  },
  create: () => ({
    data: { title: '', items: [{ problem: '', cause: '', fix: '' }] },
    settings: {},
  }),
  Block: Troubleshooting,
});

/* ---------- Version badge ---------- */

interface VersionData {
  label: string;
  version: string;
  note: string;
}

function Version({ data, settings, editing, onChange }: BlockProps<VersionData, object>) {
  const set = (next: Partial<VersionData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <div className="blog-version">
      {editing ? (
        <>
          <input
            className="blog-version-label"
            value={data.label}
            placeholder="Written for"
            aria-label="Version label"
            onChange={(e) => set({ label: e.target.value })}
          />
          <input
            className="blog-version-value"
            value={data.version}
            placeholder="React 19.1"
            aria-label="Version"
            onChange={(e) => set({ version: e.target.value })}
          />
          <input
            className="blog-version-note"
            value={data.note}
            placeholder="note (optional)"
            aria-label="Version note"
            onChange={(e) => set({ note: e.target.value })}
          />
        </>
      ) : (
        <>
          <span className="blog-version-label">{data.label || 'Version'}</span>
          <span className="blog-version-value">{data.version}</span>
          {data.note && <span className="blog-version-note">{data.note}</span>}
        </>
      )}
    </div>
  );
}

registerBlock<VersionData, object>({
  meta: {
    type: 'version',
    label: 'Version',
    description: 'Which version this article was written against.',
    category: 'Publishing',
    icon: 'HiOutlineTag',
    keywords: ['version', 'written for', 'applies to', 'release', 'tested with'],
  },
  create: () => ({ data: { label: 'Written for', version: '', note: '' }, settings: {} }),
  Block: Version,
});
