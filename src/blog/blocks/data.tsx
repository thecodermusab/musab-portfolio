import { Suspense, lazy } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import { Popover, PopField } from '../primitives/Popover';
import type { ChartKind, ChartRow } from '../lazy/ChartCanvas';
import type { BlockProps } from '../types';

const ChartCanvas = lazy(() => import('../lazy/ChartCanvas'));

/* ---------- Table ---------- */

interface TableData {
  /** Row 0 is the header. Kept in the same array so adding a column is one
   *  operation over every row rather than two shapes to keep in step. */
  rows: string[][];
  caption: string;
}
interface TableSettings {
  firstRowHeader: boolean;
}

function TableBlock({ data, settings, editing, onChange }: BlockProps<TableData, TableSettings>) {
  const rows = data.rows.length ? data.rows : [['', '']];
  const cols = Math.max(...rows.map((r) => r.length), 1);
  const set = (next: Partial<TableData>) => onChange?.({ data: { ...data, ...next }, settings });

  const setCell = (r: number, c: number, v: string) =>
    set({
      rows: rows.map((row, i) => (i === r ? row.map((cell, n) => (n === c ? v : cell)) : row)),
    });

  const addColumn = () => set({ rows: rows.map((r) => [...r, '']) });
  const removeColumn = (c: number) => set({ rows: rows.map((r) => r.filter((_, n) => n !== c)) });
  const addRow = () => set({ rows: [...rows, Array.from({ length: cols }, () => '')] });
  const removeRow = (r: number) => set({ rows: rows.filter((_, i) => i !== r) });

  const header = settings.firstRowHeader !== false ? rows[0] : null;
  const body = header ? rows.slice(1) : rows;

  return (
    <figure className="blog-table-figure">
      {/* The scroller is the table's own, not the page's: a wide table must
          scroll inside the article rather than making the whole page slide. */}
      <div className="blog-table-scroll">
        <table className="blog-table">
          {header && (
            <thead>
              <tr>
                {header.map((cell, c) => (
                  <th key={c}>
                    {editing ? (
                      <input
                        value={cell}
                        placeholder={`Column ${c + 1}`}
                        aria-label={`Header ${c + 1}`}
                        onChange={(e) => setCell(0, c, e.target.value)}
                      />
                    ) : (
                      renderRich(cell)
                    )}
                  </th>
                ))}
                {editing && (
                  <th className="blog-table-tools">
                    <button type="button" onClick={addColumn} aria-label="Add column">
                      +
                    </button>
                  </th>
                )}
              </tr>
            </thead>
          )}
          <tbody>
            {body.map((row, ri) => {
              const actual = header ? ri + 1 : ri;
              return (
                <tr key={actual}>
                  {Array.from({ length: cols }, (_, c) => (
                    // Labelled with the header text so a narrow screen can
                    // stack the cells and still say what each one is.
                    <td key={c} data-label={header?.[c] ?? ''}>
                      {editing ? (
                        <input
                          value={row[c] ?? ''}
                          aria-label={`Row ${actual + 1} column ${c + 1}`}
                          onChange={(e) => setCell(actual, c, e.target.value)}
                        />
                      ) : (
                        renderRich(row[c] ?? '')
                      )}
                    </td>
                  ))}
                  {editing && (
                    <td className="blog-table-tools">
                      <button
                        type="button"
                        onClick={() => removeRow(actual)}
                        aria-label={`Remove row ${actual + 1}`}
                      >
                        ×
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="blog-table-actions">
          <button type="button" onClick={addRow}>
            + Row
          </button>
          <button type="button" onClick={addColumn}>
            + Column
          </button>
          {cols > 1 && (
            <button type="button" onClick={() => removeColumn(cols - 1)}>
              − Column
            </button>
          )}
          <Popover label="Table settings">
            <PopField label="First row is a header">
              <input
                type="checkbox"
                checked={settings.firstRowHeader !== false}
                onChange={(e) =>
                  onChange?.({ data, settings: { firstRowHeader: e.target.checked } })
                }
              />
            </PopField>
          </Popover>
        </div>
      )}

      {(editing || data.caption) && (
        <figcaption>
          {editing ? (
            <InlineText
              ariaLabel="Table caption"
              placeholder="Caption (optional)"
              value={data.caption}
              onChange={(caption) => set({ caption })}
            />
          ) : (
            renderRich(data.caption)
          )}
        </figcaption>
      )}
    </figure>
  );
}

registerBlock<TableData, TableSettings>({
  meta: {
    type: 'table',
    label: 'Table',
    description: 'Rows and columns that stack on a narrow screen.',
    category: 'Data',
    icon: 'HiOutlineTableCells',
    keywords: ['table', 'grid', 'rows', 'columns', 'data', 'responsive'],
  },
  create: () => ({
    data: {
      rows: [
        ['Column', 'Column'],
        ['', ''],
      ],
      caption: '',
    },
    settings: { firstRowHeader: true },
  }),
  Block: TableBlock,
});

/* ---------- Stats ---------- */

interface Stat {
  value: string;
  label: string;
}
interface StatsData {
  items: Stat[];
}

function Stats({ data, settings, editing, onChange }: BlockProps<StatsData, object>) {
  const set = (items: Stat[]) => onChange?.({ data: { items }, settings });

  if (!editing) {
    return (
      <div className="blog-stats">
        {data.items.map((s, i) => (
          <div key={i} className="blog-stat">
            <span className="blog-stat-value">{s.value}</span>
            <span className="blog-stat-label">{s.label}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="blog-stats-edit">
      <div className="blog-stats">
        {data.items.map((s, i) => (
          <div key={i} className="blog-stat">
            <input
              className="blog-stat-value"
              value={s.value}
              placeholder="10K+"
              aria-label={`Stat ${i + 1} value`}
              onChange={(e) =>
                set(data.items.map((x, n) => (n === i ? { ...x, value: e.target.value } : x)))
              }
            />
            <input
              className="blog-stat-label"
              value={s.label}
              placeholder="Users"
              aria-label={`Stat ${i + 1} label`}
              onChange={(e) =>
                set(data.items.map((x, n) => (n === i ? { ...x, label: e.target.value } : x)))
              }
            />
            <button
              type="button"
              className="blog-stat-remove"
              aria-label={`Remove stat ${i + 1}`}
              onClick={() => set(data.items.filter((_, n) => n !== i))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="blog-rowlist-add"
        onClick={() => set([...data.items, { value: '', label: '' }])}
      >
        + Add statistic
      </button>
    </div>
  );
}

registerBlock<StatsData, object>({
  meta: {
    type: 'stats',
    label: 'Stats',
    description: 'Big numbers with what they measure.',
    category: 'Data',
    icon: 'HiOutlineChartBar',
    keywords: ['stats', 'numbers', 'metrics', 'kpi', 'figures'],
  },
  create: () => ({
    data: { items: [{ value: '', label: '' }] },
    settings: {},
  }),
  Block: Stats,
});

/* ---------- Chart ---------- */

interface ChartData {
  title: string;
  rows: ChartRow[];
}
interface ChartSettings {
  kind: ChartKind;
  hue: string;
}

function Chart({ data, settings, editing, onChange }: BlockProps<ChartData, ChartSettings>) {
  const set = (next: Partial<ChartData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineChartBar"
      title={data.title}
      defaultTitle="Chart"
      className="blog-chart-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
      actions={
        editing ? (
          <Popover label="Chart settings">
            <PopField label="Type">
              <select
                value={settings.kind}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, kind: e.target.value as ChartKind } })
                }
              >
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="area">Area</option>
                <option value="pie">Pie</option>
                <option value="donut">Donut</option>
              </select>
            </PopField>
            <PopField label="Colour">
              <input
                type="color"
                value={settings.hue || '#1ef801'}
                onChange={(e) =>
                  onChange?.({ data, settings: { ...settings, hue: e.target.value } })
                }
              />
            </PopField>
          </Popover>
        ) : undefined
      }
    >
      <div style={{ '--chart-hue': settings.hue || '#1ef801' } as React.CSSProperties}>
        <Suspense fallback={<p className="blog-chart-empty">Drawing chart…</p>}>
          <ChartCanvas rows={data.rows} kind={settings.kind} title={data.title} />
        </Suspense>
      </div>

      {editing && (
        <RowList<ChartRow>
          items={data.rows}
          onChange={(rows) => set({ rows })}
          create={() => ({ label: '', value: 0 })}
          addLabel="Add data point"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                value={r.label}
                placeholder="Label"
                aria-label={`Point ${i + 1} label`}
                onChange={(e) => setRow({ ...r, label: e.target.value })}
              />
              <input
                type="number"
                value={r.value}
                aria-label={`Point ${i + 1} value`}
                onChange={(e) => setRow({ ...r, value: Number(e.target.value) })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<ChartData, ChartSettings>({
  meta: {
    type: 'chart',
    label: 'Chart',
    description: 'Bar, line, area, pie or donut, drawn from a small table.',
    category: 'Data',
    icon: 'HiOutlineChartBar',
    keywords: ['chart', 'graph', 'bar', 'line', 'pie', 'donut', 'area', 'plot', 'data'],
  },
  create: () => ({
    data: {
      title: '',
      rows: [
        { label: 'A', value: 30 },
        { label: 'B', value: 55 },
        { label: 'C', value: 40 },
      ],
    },
    settings: { kind: 'bar' as ChartKind, hue: '#1ef801' },
  }),
  Block: Chart,
});

/* ---------- Progress ---------- */

interface ProgressRow {
  label: string;
  value: number;
}
interface ProgressData {
  title: string;
  rows: ProgressRow[];
}

function Progress({ data, settings, editing, onChange }: BlockProps<ProgressData, object>) {
  const set = (next: Partial<ProgressData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineChartBar"
      title={data.title}
      defaultTitle="Progress"
      className="blog-progress-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <div className="blog-progress-list">
        {data.rows.map((r, i) => {
          const pct = Math.max(0, Math.min(100, r.value));
          return (
            <div key={i} className="blog-progress-row">
              <span className="blog-progress-label">{r.label}</span>
              <span
                className="blog-progress-track"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={r.label}
              >
                <span className="blog-progress-fill" style={{ width: `${pct}%` }} />
              </span>
              <span className="blog-progress-value">{pct}%</span>
            </div>
          );
        })}
      </div>

      {editing && (
        <RowList<ProgressRow>
          items={data.rows}
          onChange={(rows) => set({ rows })}
          create={() => ({ label: '', value: 50 })}
          addLabel="Add bar"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                value={r.label}
                placeholder="Label"
                aria-label={`Bar ${i + 1} label`}
                onChange={(e) => setRow({ ...r, label: e.target.value })}
              />
              <input
                type="number"
                min={0}
                max={100}
                value={r.value}
                aria-label={`Bar ${i + 1} percentage`}
                onChange={(e) => setRow({ ...r, value: Number(e.target.value) })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<ProgressData, object>({
  meta: {
    type: 'progress',
    label: 'Progress bars',
    description: 'Labelled bars showing how far along something is.',
    category: 'Data',
    icon: 'HiOutlineChartBar',
    keywords: ['progress', 'bar', 'percent', 'completion', 'skill', 'level'],
  },
  create: () => ({ data: { title: '', rows: [{ label: '', value: 50 }] }, settings: {} }),
  Block: Progress,
});

/* ---------- Rating ---------- */

interface RatingData {
  label: string;
  value: number;
}
interface RatingSettings {
  outOf: number;
}

function Rating({ data, settings, editing, onChange }: BlockProps<RatingData, RatingSettings>) {
  const outOf = settings.outOf || 5;
  const set = (next: Partial<RatingData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <div className="blog-rating">
      <span className="blog-rating-stars" role="img" aria-label={`${data.value} out of ${outOf}`}>
        {Array.from({ length: outOf }, (_, i) =>
          editing ? (
            <button
              key={i}
              type="button"
              className={i < data.value ? 'is-on' : undefined}
              aria-label={`Rate ${i + 1} of ${outOf}`}
              onClick={() => set({ value: i + 1 })}
            >
              ★
            </button>
          ) : (
            <span key={i} className={i < data.value ? 'is-on' : undefined}>
              ★
            </span>
          ),
        )}
      </span>
      <span className="blog-rating-value">
        {data.value}/{outOf}
      </span>
      {editing ? (
        <input
          className="blog-rating-label-input"
          value={data.label}
          placeholder="What is being rated"
          aria-label="Rating label"
          onChange={(e) => set({ label: e.target.value })}
        />
      ) : (
        data.label && <span className="blog-rating-label">{data.label}</span>
      )}
      {editing && (
        <Popover label="Rating settings">
          <PopField label="Out of">
            <input
              type="number"
              min={3}
              max={10}
              value={outOf}
              onChange={(e) =>
                onChange?.({ data, settings: { outOf: Number(e.target.value) || 5 } })
              }
            />
          </PopField>
        </Popover>
      )}
    </div>
  );
}

registerBlock<RatingData, RatingSettings>({
  meta: {
    type: 'rating',
    label: 'Rating',
    description: 'A star rating out of five.',
    category: 'Data',
    icon: 'HiOutlineStar',
    keywords: ['rating', 'stars', 'score', 'review', 'out of'],
  },
  create: () => ({ data: { label: '', value: 4 }, settings: { outOf: 5 } }),
  Block: Rating,
});

/* ---------- Review score ---------- */

interface ScoreRow {
  label: string;
  value: number;
}
interface ReviewData {
  title: string;
  rows: ScoreRow[];
}
interface ReviewSettings {
  outOf: number;
}

function ReviewScore({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<ReviewData, ReviewSettings>) {
  const outOf = settings.outOf || 10;
  const set = (next: Partial<ReviewData>) => onChange?.({ data: { ...data, ...next }, settings });
  // The overall figure is derived, never stored: a stored average silently
  // goes stale the moment a row changes.
  const overall = data.rows.length
    ? data.rows.reduce((s, r) => s + r.value, 0) / data.rows.length
    : 0;

  return (
    <BlockShell
      icon="HiOutlineStar"
      title={data.title}
      defaultTitle="Review score"
      className="blog-review"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <div className="blog-review-rows">
        {data.rows.map((r, i) => (
          <div key={i} className="blog-review-row">
            <span className="blog-review-label">{r.label}</span>
            <span className="blog-review-track">
              <span
                className="blog-review-fill"
                style={{ width: `${Math.max(0, Math.min(100, (r.value / outOf) * 100))}%` }}
              />
            </span>
            <span className="blog-review-value">
              {r.value}/{outOf}
            </span>
          </div>
        ))}
        <div className="blog-review-row is-overall">
          <span className="blog-review-label">Overall</span>
          <span className="blog-review-track">
            <span
              className="blog-review-fill"
              style={{ width: `${Math.max(0, Math.min(100, (overall / outOf) * 100))}%` }}
            />
          </span>
          <span className="blog-review-value">
            {overall.toFixed(1)}/{outOf}
          </span>
        </div>
      </div>

      {editing && (
        <>
          <RowList<ScoreRow>
            items={data.rows}
            onChange={(rows) => set({ rows })}
            create={() => ({ label: '', value: Math.round(outOf * 0.8) })}
            addLabel="Add criterion"
            rowClassName="blog-chart-row"
            renderRow={(r, i, setRow) => (
              <>
                <input
                  value={r.label}
                  placeholder="Design"
                  aria-label={`Criterion ${i + 1} label`}
                  onChange={(e) => setRow({ ...r, label: e.target.value })}
                />
                <input
                  type="number"
                  min={0}
                  max={outOf}
                  value={r.value}
                  aria-label={`Criterion ${i + 1} score`}
                  onChange={(e) => setRow({ ...r, value: Number(e.target.value) })}
                />
              </>
            )}
          />
          <Popover label="Score settings">
            <PopField label="Out of">
              <input
                type="number"
                min={5}
                max={100}
                value={outOf}
                onChange={(e) =>
                  onChange?.({ data, settings: { outOf: Number(e.target.value) || 10 } })
                }
              />
            </PopField>
          </Popover>
        </>
      )}
    </BlockShell>
  );
}

registerBlock<ReviewData, ReviewSettings>({
  meta: {
    type: 'reviewScore',
    label: 'Review score',
    description: 'Scores per criterion, with the average worked out.',
    category: 'Data',
    icon: 'HiOutlineStar',
    keywords: ['review', 'score', 'rating', 'verdict', 'criteria', 'out of 10'],
  },
  create: () => ({
    data: {
      title: '',
      rows: [
        { label: 'Design', value: 9 },
        { label: 'Performance', value: 8 },
      ],
    },
    settings: { outOf: 10 },
  }),
  Block: ReviewScore,
});

/* ---------- Performance ---------- */

interface PerfRow {
  label: string;
  before: string;
  after: string;
}
interface PerfData {
  title: string;
  rows: PerfRow[];
}

/** Percentage improvement between two measurements, when both parse as
 *  numbers. "850ms" and "120ms" give 85.9%; anything unparseable gives null
 *  rather than NaN%. */
function improvement(before: string, after: string): number | null {
  const b = parseFloat(before);
  const a = parseFloat(after);
  if (!Number.isFinite(b) || !Number.isFinite(a) || b === 0) return null;
  return ((b - a) / b) * 100;
}

function Performance({ data, settings, editing, onChange }: BlockProps<PerfData, object>) {
  const set = (next: Partial<PerfData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineBolt"
      title={data.title}
      defaultTitle="Performance"
      hue="#fbbf24"
      className="blog-perf"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <div className="blog-perf-rows">
        {data.rows.map((r, i) => {
          const pct = improvement(r.before, r.after);
          return (
            <div key={i} className="blog-perf-row">
              <span className="blog-perf-label">{r.label}</span>
              <span className="blog-perf-before">{r.before}</span>
              <span className="blog-perf-arrow" aria-hidden="true">
                →
              </span>
              <span className="blog-perf-after">{r.after}</span>
              {pct !== null && (
                <span className={`blog-perf-delta${pct >= 0 ? ' is-better' : ' is-worse'}`}>
                  {pct >= 0 ? '−' : '+'}
                  {Math.abs(pct).toFixed(0)}%
                </span>
              )}
            </div>
          );
        })}
      </div>

      {editing && (
        <RowList<PerfRow>
          items={data.rows}
          onChange={(rows) => set({ rows })}
          create={() => ({ label: '', before: '', after: '' })}
          addLabel="Add measurement"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                value={r.label}
                placeholder="Load time"
                aria-label={`Measurement ${i + 1} label`}
                onChange={(e) => setRow({ ...r, label: e.target.value })}
              />
              <input
                value={r.before}
                placeholder="850ms"
                aria-label={`Measurement ${i + 1} before`}
                onChange={(e) => setRow({ ...r, before: e.target.value })}
              />
              <input
                value={r.after}
                placeholder="120ms"
                aria-label={`Measurement ${i + 1} after`}
                onChange={(e) => setRow({ ...r, after: e.target.value })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<PerfData, object>({
  meta: {
    type: 'performance',
    label: 'Performance',
    description: 'Before and after measurements, with the improvement worked out.',
    category: 'Data',
    icon: 'HiOutlineBolt',
    keywords: ['performance', 'benchmark', 'speed', 'before', 'after', 'ms', 'faster'],
  },
  create: () => ({
    data: { title: '', rows: [{ label: '', before: '', after: '' }] },
    settings: {},
  }),
  Block: Performance,
});

/* ---------- Dependencies ---------- */

interface Dep {
  name: string;
  version: string;
  note: string;
}
interface DepsData {
  title: string;
  deps: Dep[];
}

function Dependencies({ data, settings, editing, onChange }: BlockProps<DepsData, object>) {
  const set = (next: Partial<DepsData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineCube"
      title={data.title}
      defaultTitle="Dependencies"
      className="blog-deps"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Dep>
          items={data.deps}
          onChange={(deps) => set({ deps })}
          create={() => ({ name: '', version: '', note: '' })}
          addLabel="Add dependency"
          rowClassName="blog-chart-row"
          renderRow={(d, i, setRow) => (
            <>
              <input
                value={d.name}
                placeholder="react"
                aria-label={`Dependency ${i + 1} name`}
                onChange={(e) => setRow({ ...d, name: e.target.value })}
              />
              <input
                value={d.version}
                placeholder="19.1.0"
                aria-label={`Dependency ${i + 1} version`}
                onChange={(e) => setRow({ ...d, version: e.target.value })}
              />
              <input
                value={d.note}
                placeholder="what it is for"
                aria-label={`Dependency ${i + 1} note`}
                onChange={(e) => setRow({ ...d, note: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <ul className="blog-deps-list">
          {data.deps.map((d, i) => (
            <li key={i}>
              <code className="blog-dep-name">{d.name}</code>
              <span className="blog-dep-version">{d.version}</span>
              {d.note && <span className="blog-dep-note">{d.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </BlockShell>
  );
}

registerBlock<DepsData, object>({
  meta: {
    type: 'dependencies',
    label: 'Dependencies',
    description: 'The packages a project needs, and their versions.',
    category: 'Developer',
    icon: 'HiOutlineCube',
    keywords: ['dependencies', 'packages', 'npm', 'versions', 'requirements', 'libraries'],
  },
  create: () => ({
    data: { title: '', deps: [{ name: '', version: '', note: '' }] },
    settings: {},
  }),
  Block: Dependencies,
});

/* ---------- Browser support ---------- */

interface SupportRow {
  name: string;
  supported: 'yes' | 'no' | 'partial';
  note: string;
}
interface SupportData {
  title: string;
  rows: SupportRow[];
}

const SUPPORT_MARK = { yes: '✓', no: '✕', partial: '~' } as const;

function BrowserSupport({ data, settings, editing, onChange }: BlockProps<SupportData, object>) {
  const set = (next: Partial<SupportData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineGlobeAlt"
      title={data.title}
      defaultTitle="Browser support"
      className="blog-support"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      <div className="blog-support-grid">
        {data.rows.map((r, i) => (
          <div key={i} className={`blog-support-cell is-${r.supported}`}>
            <span className="blog-support-mark" aria-hidden="true">
              {SUPPORT_MARK[r.supported] ?? '~'}
            </span>
            <span className="blog-support-name">{r.name}</span>
            {r.note && <span className="blog-support-note">{r.note}</span>}
          </div>
        ))}
      </div>

      {editing && (
        <RowList<SupportRow>
          items={data.rows}
          onChange={(rows) => set({ rows })}
          create={() => ({ name: '', supported: 'yes', note: '' })}
          addLabel="Add browser"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                value={r.name}
                placeholder="Chrome"
                aria-label={`Browser ${i + 1} name`}
                onChange={(e) => setRow({ ...r, name: e.target.value })}
              />
              <select
                value={r.supported}
                aria-label={`Browser ${i + 1} support`}
                onChange={(e) =>
                  setRow({ ...r, supported: e.target.value as SupportRow['supported'] })
                }
              >
                <option value="yes">Supported</option>
                <option value="partial">Partial</option>
                <option value="no">Not supported</option>
              </select>
              <input
                value={r.note}
                placeholder="from v120"
                aria-label={`Browser ${i + 1} note`}
                onChange={(e) => setRow({ ...r, note: e.target.value })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<SupportData, object>({
  meta: {
    type: 'browserSupport',
    label: 'Browser support',
    description: 'Which browsers this works in.',
    category: 'Developer',
    icon: 'HiOutlineGlobeAlt',
    keywords: ['browser', 'support', 'compatibility', 'chrome', 'safari', 'firefox', 'caniuse'],
  },
  create: () => ({
    data: {
      title: '',
      rows: [
        { name: 'Chrome', supported: 'yes' as const, note: '' },
        { name: 'Safari', supported: 'yes' as const, note: '' },
        { name: 'Firefox', supported: 'yes' as const, note: '' },
        { name: 'Edge', supported: 'yes' as const, note: '' },
      ],
    },
    settings: {},
  }),
  Block: BrowserSupport,
});
