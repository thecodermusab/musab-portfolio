import { Suspense, lazy } from 'react';
import { InlineText } from '../InlineText';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import { Popover, PopField } from '../primitives/Popover';
import type { BlockProps } from '../types';

const MermaidDiagram = lazy(() => import('../lazy/MermaidDiagram'));

function Drawing({ code }: { code: string }) {
  return (
    <Suspense fallback={<p className="blog-chart-empty">Loading diagram…</p>}>
      <MermaidDiagram code={code} />
    </Suspense>
  );
}

/** Mermaid node ids may not contain spaces or punctuation, and label text may
 *  not contain the bracket that closes its own shape. */
const nodeId = (i: number) => `n${i}`;
const safeLabel = (s: string) => s.replace(/["[\]{}()|]/g, ' ').trim() || ' ';

/* ---------- Mermaid (raw) ---------- */

interface MermaidData {
  title: string;
  code: string;
}

function Mermaid({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<MermaidData, object>) {
  const set = (next: Partial<MermaidData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineShare"
      title={data.title}
      defaultTitle="Diagram"
      className="blog-diagram"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <Drawing code={data.code} />
      {editing && (
        <InlineText
          className="blog-code-pre blog-diagram-source"
          ariaLabel="Mermaid source"
          placeholder={'graph TD\nA[User] --> B[Frontend]\nB --> C[API]'}
          value={data.code}
          autoFocus={autoFocus}
          enterMakesNewBlock={false}
          formatting={false}
          onChange={(code) => set({ code })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      )}
    </BlockShell>
  );
}

registerBlock<MermaidData, object>({
  meta: {
    type: 'mermaid',
    label: 'Mermaid diagram',
    description: 'Any Mermaid diagram, written in its own syntax.',
    category: 'Diagrams',
    icon: 'HiOutlineShare',
    keywords: ['mermaid', 'diagram', 'graph', 'sequence', 'class', 'state', 'gantt', 'er'],
  },
  create: () => ({
    data: {
      title: '',
      code: 'graph TD\n  A[User] --> B[Frontend]\n  B --> C[API]\n  C --> D[(Database)]',
    },
    settings: {},
  }),
  Block: Mermaid,
});

/* ---------- Flowchart ---------- */

interface FlowNode {
  label: string;
  shape: 'box' | 'round' | 'diamond' | 'store';
}
interface FlowEdge {
  from: number;
  to: number;
  label: string;
}
interface FlowData {
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}
interface FlowSettings {
  direction: 'TD' | 'LR';
}

/** Structured nodes and edges become Mermaid source at render time. The data
 *  stays a graph, so it can be re-laid-out, restyled or exported later —
 *  storing the drawing instead would make all of that impossible. */
function flowToMermaid(data: FlowData, direction: string): string {
  const shape = (n: FlowNode, id: string) => {
    const l = safeLabel(n.label);
    if (n.shape === 'round') return `${id}(${l})`;
    if (n.shape === 'diamond') return `${id}{${l}}`;
    if (n.shape === 'store') return `${id}[(${l})]`;
    return `${id}[${l}]`;
  };

  const lines = [`graph ${direction}`];
  data.nodes.forEach((n, i) => lines.push(`  ${shape(n, nodeId(i))}`));
  data.edges
    .filter((e) => data.nodes[e.from] && data.nodes[e.to])
    .forEach((e) => {
      const label = safeLabel(e.label);
      lines.push(
        label.trim()
          ? `  ${nodeId(e.from)} -->|${label}| ${nodeId(e.to)}`
          : `  ${nodeId(e.from)} --> ${nodeId(e.to)}`,
      );
    });
  return lines.join('\n');
}

function Flowchart({ data, settings, editing, onChange }: BlockProps<FlowData, FlowSettings>) {
  const set = (next: Partial<FlowData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineShare"
      title={data.title}
      defaultTitle="Flowchart"
      className="blog-diagram"
      editing={editing}
      onTitleChange={(title) => set({ title })}
      actions={
        editing ? (
          <Popover label="Flowchart settings">
            <PopField label="Direction">
              <select
                value={settings.direction}
                onChange={(e) =>
                  onChange?.({
                    data,
                    settings: { direction: e.target.value as FlowSettings['direction'] },
                  })
                }
              >
                <option value="TD">Top to bottom</option>
                <option value="LR">Left to right</option>
              </select>
            </PopField>
          </Popover>
        ) : undefined
      }
    >
      <Drawing code={flowToMermaid(data, settings.direction || 'TD')} />

      {editing && (
        <div className="blog-diagram-editors">
          <p className="blog-diagram-editor-label">Steps</p>
          <RowList<FlowNode>
            items={data.nodes}
            onChange={(nodes) => set({ nodes })}
            create={() => ({ label: '', shape: 'box' })}
            addLabel="Add step"
            rowClassName="blog-chart-row"
            renderRow={(n, i, setRow) => (
              <>
                <span className="blog-diagram-index">{i + 1}</span>
                <input
                  value={n.label}
                  placeholder="Step name"
                  aria-label={`Step ${i + 1} label`}
                  onChange={(e) => setRow({ ...n, label: e.target.value })}
                />
                <select
                  value={n.shape}
                  aria-label={`Step ${i + 1} shape`}
                  onChange={(e) => setRow({ ...n, shape: e.target.value as FlowNode['shape'] })}
                >
                  <option value="box">Box</option>
                  <option value="round">Rounded</option>
                  <option value="diamond">Decision</option>
                  <option value="store">Store</option>
                </select>
              </>
            )}
          />

          <p className="blog-diagram-editor-label">Arrows</p>
          <RowList<FlowEdge>
            items={data.edges}
            onChange={(edges) => set({ edges })}
            create={() => ({ from: 0, to: Math.min(1, data.nodes.length - 1), label: '' })}
            addLabel="Add arrow"
            rowClassName="blog-chart-row"
            renderRow={(e, i, setRow) => (
              <>
                <select
                  value={e.from}
                  aria-label={`Arrow ${i + 1} from`}
                  onChange={(ev) => setRow({ ...e, from: Number(ev.target.value) })}
                >
                  {data.nodes.map((n, x) => (
                    <option key={x} value={x}>
                      {n.label || `Step ${x + 1}`}
                    </option>
                  ))}
                </select>
                <span aria-hidden="true">→</span>
                <select
                  value={e.to}
                  aria-label={`Arrow ${i + 1} to`}
                  onChange={(ev) => setRow({ ...e, to: Number(ev.target.value) })}
                >
                  {data.nodes.map((n, x) => (
                    <option key={x} value={x}>
                      {n.label || `Step ${x + 1}`}
                    </option>
                  ))}
                </select>
                <input
                  value={e.label}
                  placeholder="label (optional)"
                  aria-label={`Arrow ${i + 1} label`}
                  onChange={(ev) => setRow({ ...e, label: ev.target.value })}
                />
              </>
            )}
          />
        </div>
      )}
    </BlockShell>
  );
}

registerBlock<FlowData, FlowSettings>({
  meta: {
    type: 'flowchart',
    label: 'Flowchart',
    description: 'Steps and arrows, built from a list rather than typed as syntax.',
    category: 'Diagrams',
    icon: 'HiOutlineShare',
    keywords: ['flow', 'flowchart', 'process', 'graph', 'decision', 'architecture', 'steps'],
  },
  create: () => ({
    data: {
      title: '',
      nodes: [
        { label: 'User', shape: 'round' as const },
        { label: 'Frontend', shape: 'box' as const },
        { label: 'API', shape: 'box' as const },
        { label: 'Database', shape: 'store' as const },
      ],
      edges: [
        { from: 0, to: 1, label: '' },
        { from: 1, to: 2, label: '' },
        { from: 2, to: 3, label: '' },
      ],
    },
    settings: { direction: 'TD' as const },
  }),
  Block: Flowchart,
});

/* ---------- Mind map ---------- */

interface MindNode {
  label: string;
  /** 0 is the root; deeper numbers nest under the closest shallower row. */
  depth: number;
}
interface MindData {
  title: string;
  nodes: MindNode[];
}

function mindToMermaid(nodes: MindNode[]): string {
  const rows = nodes.filter((n) => n.label.trim());
  if (rows.length === 0) return '';
  const lines = ['mindmap'];
  rows.forEach((n) => {
    // Mermaid's mindmap takes nesting from indentation alone.
    const indent = '  '.repeat(Math.max(0, Math.min(6, n.depth)) + 1);
    lines.push(`${indent}${safeLabel(n.label)}`);
  });
  return lines.join('\n');
}

function MindMap({ data, settings, editing, onChange }: BlockProps<MindData, object>) {
  const set = (next: Partial<MindData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineShare"
      title={data.title}
      defaultTitle="Mind map"
      className="blog-diagram"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <Drawing code={mindToMermaid(data.nodes)} />

      {editing && (
        <RowList<MindNode>
          items={data.nodes}
          onChange={(nodes) => set({ nodes })}
          create={() => ({ label: '', depth: 1 })}
          addLabel="Add branch"
          rowClassName="blog-chart-row"
          renderRow={(n, i, setRow) => (
            <>
              <button
                type="button"
                className="blog-depth-button"
                aria-label={`Outdent branch ${i + 1}`}
                disabled={n.depth === 0}
                onClick={() => setRow({ ...n, depth: Math.max(0, n.depth - 1) })}
              >
                ←
              </button>
              <button
                type="button"
                className="blog-depth-button"
                aria-label={`Indent branch ${i + 1}`}
                onClick={() => setRow({ ...n, depth: Math.min(6, n.depth + 1) })}
              >
                →
              </button>
              <input
                style={{ marginLeft: n.depth * 16 }}
                value={n.label}
                placeholder="Branch"
                aria-label={`Branch ${i + 1} label`}
                onChange={(e) => setRow({ ...n, label: e.target.value })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<MindData, object>({
  meta: {
    type: 'mindMap',
    label: 'Mind map',
    description: 'A central idea and its branches.',
    category: 'Diagrams',
    icon: 'HiOutlineShare',
    keywords: ['mindmap', 'mind map', 'branches', 'ideas', 'brainstorm', 'outline'],
  },
  create: () => ({
    data: {
      title: '',
      nodes: [
        { label: 'Project', depth: 0 },
        { label: 'Frontend', depth: 1 },
        { label: 'Backend', depth: 1 },
      ],
    },
    settings: {},
  }),
  Block: MindMap,
});

/* ---------- Database schema ---------- */

interface SchemaField {
  name: string;
  type: string;
  key: boolean;
}
interface SchemaTable {
  name: string;
  fields: SchemaField[];
}
interface Relation {
  from: number;
  to: number;
  kind: 'one-to-many' | 'one-to-one' | 'many-to-many';
  label: string;
}
interface SchemaData {
  title: string;
  tables: SchemaTable[];
  relations: Relation[];
}

const REL_SYNTAX = {
  'one-to-many': '||--o{',
  'one-to-one': '||--||',
  'many-to-many': '}o--o{',
} as const;

function schemaToMermaid(data: SchemaData): string {
  const tables = data.tables.filter((t) => t.name.trim());
  if (tables.length === 0) return '';
  const name = (t: SchemaTable) => t.name.replace(/[^A-Za-z0-9_]/g, '_') || 'Table';

  const lines = ['erDiagram'];
  data.relations
    .filter((r) => tables[r.from] && tables[r.to])
    .forEach((r) => {
      const rel = REL_SYNTAX[r.kind] ?? REL_SYNTAX['one-to-many'];
      lines.push(
        `  ${name(tables[r.from])} ${rel} ${name(tables[r.to])} : "${safeLabel(r.label)}"`,
      );
    });
  tables.forEach((t) => {
    lines.push(`  ${name(t)} {`);
    t.fields
      .filter((f) => f.name.trim())
      .forEach((f) => {
        const type = (f.type || 'string').replace(/[^A-Za-z0-9_]/g, '_');
        const field = f.name.replace(/[^A-Za-z0-9_]/g, '_');
        lines.push(`    ${type} ${field}${f.key ? ' PK' : ''}`);
      });
    lines.push('  }');
  });
  return lines.join('\n');
}

function DatabaseSchema({ data, settings, editing, onChange }: BlockProps<SchemaData, object>) {
  const set = (next: Partial<SchemaData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineCircleStack"
      title={data.title}
      defaultTitle="Database schema"
      className="blog-diagram"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <Drawing code={schemaToMermaid(data)} />

      {editing && (
        <div className="blog-diagram-editors">
          <p className="blog-diagram-editor-label">Tables</p>
          <RowList<SchemaTable>
            items={data.tables}
            onChange={(tables) => set({ tables })}
            create={() => ({ name: '', fields: [{ name: 'id', type: 'string', key: true }] })}
            addLabel="Add table"
            rowClassName="blog-schema-table"
            renderRow={(t, i, setRow) => (
              <>
                <input
                  className="blog-schema-name"
                  value={t.name}
                  placeholder="User"
                  aria-label={`Table ${i + 1} name`}
                  onChange={(e) => setRow({ ...t, name: e.target.value })}
                />
                <RowList<SchemaField>
                  items={t.fields}
                  onChange={(fields) => setRow({ ...t, fields })}
                  create={() => ({ name: '', type: 'string', key: false })}
                  addLabel="Add column"
                  rowClassName="blog-chart-row"
                  renderRow={(f, fi, setField) => (
                    <>
                      <input
                        value={f.name}
                        placeholder="email"
                        aria-label={`Column ${fi + 1} name`}
                        onChange={(e) => setField({ ...f, name: e.target.value })}
                      />
                      <input
                        value={f.type}
                        placeholder="string"
                        aria-label={`Column ${fi + 1} type`}
                        onChange={(e) => setField({ ...f, type: e.target.value })}
                      />
                      <label className="blog-schema-pk">
                        <input
                          type="checkbox"
                          checked={f.key}
                          onChange={(e) => setField({ ...f, key: e.target.checked })}
                        />
                        PK
                      </label>
                    </>
                  )}
                />
              </>
            )}
          />

          <p className="blog-diagram-editor-label">Relationships</p>
          <RowList<Relation>
            items={data.relations}
            onChange={(relations) => set({ relations })}
            create={() => ({
              from: 0,
              to: Math.min(1, data.tables.length - 1),
              kind: 'one-to-many',
              label: 'has',
            })}
            addLabel="Add relationship"
            rowClassName="blog-chart-row"
            renderRow={(r, i, setRow) => (
              <>
                <select
                  value={r.from}
                  aria-label={`Relationship ${i + 1} from`}
                  onChange={(e) => setRow({ ...r, from: Number(e.target.value) })}
                >
                  {data.tables.map((t, x) => (
                    <option key={x} value={x}>
                      {t.name || `Table ${x + 1}`}
                    </option>
                  ))}
                </select>
                <select
                  value={r.kind}
                  aria-label={`Relationship ${i + 1} kind`}
                  onChange={(e) => setRow({ ...r, kind: e.target.value as Relation['kind'] })}
                >
                  <option value="one-to-many">1 → many</option>
                  <option value="one-to-one">1 → 1</option>
                  <option value="many-to-many">many → many</option>
                </select>
                <select
                  value={r.to}
                  aria-label={`Relationship ${i + 1} to`}
                  onChange={(e) => setRow({ ...r, to: Number(e.target.value) })}
                >
                  {data.tables.map((t, x) => (
                    <option key={x} value={x}>
                      {t.name || `Table ${x + 1}`}
                    </option>
                  ))}
                </select>
                <input
                  value={r.label}
                  placeholder="has"
                  aria-label={`Relationship ${i + 1} label`}
                  onChange={(e) => setRow({ ...r, label: e.target.value })}
                />
              </>
            )}
          />
        </div>
      )}
    </BlockShell>
  );
}

registerBlock<SchemaData, object>({
  meta: {
    type: 'dbSchema',
    label: 'Database schema',
    description: 'Tables, columns and how they relate.',
    category: 'Diagrams',
    icon: 'HiOutlineCircleStack',
    keywords: ['database', 'schema', 'er', 'entity', 'tables', 'sql', 'relations', 'model'],
  },
  create: () => ({
    data: {
      title: '',
      tables: [
        {
          name: 'User',
          fields: [
            { name: 'id', type: 'string', key: true },
            { name: 'email', type: 'string', key: false },
          ],
        },
        {
          name: 'Post',
          fields: [
            { name: 'id', type: 'string', key: true },
            { name: 'userId', type: 'string', key: false },
          ],
        },
      ],
      relations: [{ from: 0, to: 1, kind: 'one-to-many' as const, label: 'writes' }],
    },
    settings: {},
  }),
  Block: DatabaseSchema,
});

/* ---------- Tree ---------- */

interface TreeNode {
  label: string;
  depth: number;
  kind: 'folder' | 'file';
}
interface TreeData {
  title: string;
  nodes: TreeNode[];
}

/**
 * Drawn as indented rows rather than through Mermaid.
 *
 * A file tree is read as text — the connector characters are the point — and
 * routing it through a graph layout engine would both look wrong and pull in
 * the whole Mermaid chunk for something CSS already does.
 */
function TreeBlock({ data, settings, editing, onChange }: BlockProps<TreeData, object>) {
  const set = (next: Partial<TreeData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineFolderOpen"
      title={data.title}
      defaultTitle="File tree"
      className="blog-tree-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <pre className="blog-tree">
        {data.nodes.map((n, i) => {
          const deeper = data.nodes.slice(i + 1);
          const nextSameLevel = deeper.find((x) => x.depth <= n.depth);
          const isLast = !nextSameLevel || nextSameLevel.depth < n.depth;
          return (
            <span key={i} className={`blog-tree-row is-${n.kind}`}>
              {'│  '.repeat(Math.max(0, n.depth - 1))}
              {n.depth > 0 && (isLast ? '└── ' : '├── ')}
              {n.label}
              {n.kind === 'folder' && !n.label.endsWith('/') ? '/' : ''}
              {'\n'}
            </span>
          );
        })}
      </pre>

      {editing && (
        <RowList<TreeNode>
          items={data.nodes}
          onChange={(nodes) => set({ nodes })}
          create={() => ({ label: '', depth: 1, kind: 'file' })}
          addLabel="Add entry"
          rowClassName="blog-chart-row"
          renderRow={(n, i, setRow) => (
            <>
              <button
                type="button"
                className="blog-depth-button"
                aria-label={`Outdent entry ${i + 1}`}
                disabled={n.depth === 0}
                onClick={() => setRow({ ...n, depth: Math.max(0, n.depth - 1) })}
              >
                ←
              </button>
              <button
                type="button"
                className="blog-depth-button"
                aria-label={`Indent entry ${i + 1}`}
                onClick={() => setRow({ ...n, depth: Math.min(8, n.depth + 1) })}
              >
                →
              </button>
              <input
                style={{ marginLeft: n.depth * 14 }}
                value={n.label}
                placeholder="src"
                aria-label={`Entry ${i + 1} name`}
                onChange={(e) => setRow({ ...n, label: e.target.value })}
              />
              <select
                value={n.kind}
                aria-label={`Entry ${i + 1} kind`}
                onChange={(e) => setRow({ ...n, kind: e.target.value as TreeNode['kind'] })}
              >
                <option value="folder">Folder</option>
                <option value="file">File</option>
              </select>
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<TreeData, object>({
  meta: {
    type: 'fileTree',
    label: 'File tree',
    description: 'A folder structure, drawn with connectors.',
    category: 'Developer',
    icon: 'HiOutlineFolderOpen',
    keywords: ['tree', 'files', 'folders', 'structure', 'directory', 'project', 'layout'],
  },
  create: () => ({
    data: {
      title: '',
      nodes: [
        { label: 'src', depth: 0, kind: 'folder' as const },
        { label: 'index.ts', depth: 1, kind: 'file' as const },
        { label: 'components', depth: 1, kind: 'folder' as const },
        { label: 'App.tsx', depth: 2, kind: 'file' as const },
      ],
    },
    settings: {},
  }),
  Block: TreeBlock,
});
