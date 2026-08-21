import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Timeline ---------- */

interface TimelineItem {
  when: string;
  title: string;
  text: string;
}
interface TimelineData {
  title: string;
  items: TimelineItem[];
}

function Timeline({ data, settings, editing, onChange }: BlockProps<TimelineData, object>) {
  const set = (next: Partial<TimelineData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineClock"
      title={data.title}
      defaultTitle="Timeline"
      className="blog-timeline-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<TimelineItem>
          items={data.items}
          onChange={(items) => set({ items })}
          create={() => ({ when: '', title: '', text: '' })}
          addLabel="Add moment"
          rowClassName="blog-timeline-editrow"
          renderRow={(it, i, setRow) => (
            <>
              <input
                className="blog-timeline-when-input"
                value={it.when}
                placeholder="2026"
                aria-label={`Moment ${i + 1} date`}
                onChange={(e) => setRow({ ...it, when: e.target.value })}
              />
              <div className="blog-timeline-fields">
                <input
                  className="blog-timeline-title-input"
                  value={it.title}
                  placeholder="Released beta"
                  aria-label={`Moment ${i + 1} title`}
                  onChange={(e) => setRow({ ...it, title: e.target.value })}
                />
                <InlineText
                  ariaLabel={`Moment ${i + 1} description`}
                  placeholder="What happened (optional)"
                  value={it.text}
                  onChange={(text) => setRow({ ...it, text })}
                />
              </div>
            </>
          )}
        />
      ) : (
        <ol className="blog-timeline">
          {data.items.map((it, i) => (
            <li key={i}>
              <span className="blog-timeline-dot" aria-hidden="true" />
              <span className="blog-timeline-when">{it.when}</span>
              <span className="blog-timeline-body">
                <span className="blog-timeline-title">{it.title}</span>
                {it.text && <span className="blog-timeline-text">{renderRich(it.text)}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

registerBlock<TimelineData, object>({
  meta: {
    type: 'timeline',
    label: 'Timeline',
    description: 'Dated moments down a vertical line.',
    category: 'Diagrams',
    icon: 'HiOutlineClock',
    keywords: ['timeline', 'history', 'dates', 'chronology', 'milestones', 'journey'],
  },
  create: () => ({
    data: {
      title: '',
      items: [
        { when: '2024', title: 'Started project', text: '' },
        { when: '2025', title: 'Released beta', text: '' },
        { when: '2026', title: 'Public launch', text: '' },
      ],
    },
    settings: {},
  }),
  Block: Timeline,
});

/* ---------- Roadmap ---------- */

type Stage = 'planned' | 'progress' | 'done';

interface RoadmapItem {
  title: string;
  stage: Stage;
  note: string;
}
interface RoadmapData {
  title: string;
  items: RoadmapItem[];
}

const STAGES: { id: Stage; label: string; hue: string }[] = [
  { id: 'planned', label: 'Planned', hue: '#6b6b6b' },
  { id: 'progress', label: 'In progress', hue: '#fbbf24' },
  { id: 'done', label: 'Completed', hue: '#1ef801' },
];

function Roadmap({ data, settings, editing, onChange }: BlockProps<RoadmapData, object>) {
  const set = (next: Partial<RoadmapData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineMap"
      title={data.title}
      defaultTitle="Roadmap"
      className="blog-roadmap-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {/* Three columns on a wide screen, three stacked groups on a narrow one —
          the same markup either way, so nothing has to be kept in step. */}
      <div className="blog-roadmap">
        {STAGES.map((s) => (
          <div
            key={s.id}
            className="blog-roadmap-col"
            style={{ '--stage-hue': s.hue } as React.CSSProperties}
          >
            <p className="blog-roadmap-head">{s.label}</p>
            <ul>
              {data.items
                .filter((it) => it.stage === s.id)
                .map((it, i) => (
                  <li key={i}>
                    <span className="blog-roadmap-title">{it.title}</span>
                    {it.note && <span className="blog-roadmap-note">{renderRich(it.note)}</span>}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      {editing && (
        <RowList<RoadmapItem>
          items={data.items}
          onChange={(items) => set({ items })}
          create={() => ({ title: '', stage: 'planned', note: '' })}
          addLabel="Add item"
          rowClassName="blog-chart-row"
          renderRow={(it, i, setRow) => (
            <>
              <input
                value={it.title}
                placeholder="Feature name"
                aria-label={`Item ${i + 1} title`}
                onChange={(e) => setRow({ ...it, title: e.target.value })}
              />
              <select
                value={it.stage}
                aria-label={`Item ${i + 1} stage`}
                onChange={(e) => setRow({ ...it, stage: e.target.value as Stage })}
              >
                {STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <input
                value={it.note}
                placeholder="note (optional)"
                aria-label={`Item ${i + 1} note`}
                onChange={(e) => setRow({ ...it, note: e.target.value })}
              />
            </>
          )}
        />
      )}
    </BlockShell>
  );
}

registerBlock<RoadmapData, object>({
  meta: {
    type: 'roadmap',
    label: 'Roadmap',
    description: 'What is planned, in progress and done.',
    category: 'Diagrams',
    icon: 'HiOutlineMap',
    keywords: ['roadmap', 'plan', 'backlog', 'progress', 'kanban', 'status', 'shipped'],
  },
  create: () => ({
    data: {
      title: '',
      items: [
        { title: 'Public launch', stage: 'planned' as Stage, note: '' },
        { title: 'Beta testing', stage: 'progress' as Stage, note: '' },
        { title: 'Prototype', stage: 'done' as Stage, note: '' },
      ],
    },
    settings: {},
  }),
  Block: Roadmap,
});

/* ---------- Process / steps ---------- */

interface Step {
  title: string;
  text: string;
}
interface ProcessData {
  title: string;
  steps: Step[];
}

function Process({ data, settings, editing, onChange }: BlockProps<ProcessData, object>) {
  const set = (next: Partial<ProcessData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineQueueList"
      title={data.title}
      defaultTitle="Steps"
      className="blog-process-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Step>
          items={data.steps}
          onChange={(steps) => set({ steps })}
          create={() => ({ title: '', text: '' })}
          addLabel="Add step"
          rowClassName="blog-process-editrow"
          renderRow={(s, i, setRow) => (
            <>
              <span className="blog-process-number" aria-hidden="true">
                {i + 1}
              </span>
              <div className="blog-process-fields">
                <input
                  className="blog-process-title-input"
                  value={s.title}
                  placeholder="Install the dependencies"
                  aria-label={`Step ${i + 1} title`}
                  onChange={(e) => setRow({ ...s, title: e.target.value })}
                />
                <InlineText
                  ariaLabel={`Step ${i + 1} detail`}
                  placeholder="Detail (optional)"
                  value={s.text}
                  onChange={(text) => setRow({ ...s, text })}
                />
              </div>
            </>
          )}
        />
      ) : (
        <ol className="blog-process">
          {data.steps.map((s, i) => (
            <li key={i}>
              <span className="blog-process-number" aria-hidden="true">
                {i + 1}
              </span>
              <span className="blog-process-body">
                <span className="blog-process-title">{s.title}</span>
                {s.text && <span className="blog-process-text">{renderRich(s.text)}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

registerBlock<ProcessData, object>({
  meta: {
    type: 'steps',
    label: 'Steps',
    description: 'Numbered steps to follow in order.',
    category: 'Learning',
    icon: 'HiOutlineQueueList',
    keywords: ['steps', 'process', 'how to', 'tutorial', 'instructions', 'walkthrough', 'guide'],
  },
  create: () => ({ data: { title: '', steps: [{ title: '', text: '' }] }, settings: {} }),
  Block: Process,
});

/* ---------- Changelog / version history ---------- */

interface Release {
  version: string;
  date: string;
  changes: string;
}
interface ChangelogData {
  title: string;
  releases: Release[];
}

function Changelog({ data, settings, editing, onChange }: BlockProps<ChangelogData, object>) {
  const set = (next: Partial<ChangelogData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineClipboardDocumentList"
      title={data.title}
      defaultTitle="Changelog"
      className="blog-changelog-block"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Release>
          items={data.releases}
          onChange={(releases) => set({ releases })}
          create={() => ({ version: '', date: '', changes: '' })}
          addLabel="Add release"
          rowClassName="blog-changelog-editrow"
          renderRow={(r, i, setRow) => (
            <>
              <input
                className="blog-changelog-version-input"
                value={r.version}
                placeholder="v1.2"
                aria-label={`Release ${i + 1} version`}
                onChange={(e) => setRow({ ...r, version: e.target.value })}
              />
              <input
                className="blog-changelog-date-input"
                value={r.date}
                placeholder="Aug 21, 2026"
                aria-label={`Release ${i + 1} date`}
                onChange={(e) => setRow({ ...r, date: e.target.value })}
              />
              <InlineText
                ariaLabel={`Release ${i + 1} changes`}
                placeholder="What changed. One line per change."
                value={r.changes}
                enterMakesNewBlock={false}
                onChange={(changes) => setRow({ ...r, changes })}
              />
            </>
          )}
        />
      ) : (
        <ol className="blog-changelog">
          {data.releases.map((r, i) => (
            <li key={i}>
              <p className="blog-changelog-head">
                <span className="blog-changelog-version">{r.version}</span>
                {r.date && <span className="blog-changelog-date">{r.date}</span>}
              </p>
              <ul className="blog-changelog-changes">
                {r.changes
                  .split('\n')
                  .filter((l) => l.trim())
                  .map((l, n) => (
                    <li key={n}>{renderRich(l)}</li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

registerBlock<ChangelogData, object>({
  meta: {
    type: 'changelog',
    label: 'Changelog',
    description: 'Releases and what changed in each.',
    category: 'Publishing',
    icon: 'HiOutlineClipboardDocumentList',
    keywords: ['changelog', 'releases', 'versions', 'history', 'updates', 'what is new'],
  },
  create: () => ({
    data: { title: '', releases: [{ version: '', date: '', changes: '' }] },
    settings: {},
  }),
  Block: Changelog,
});

registerBlock<ChangelogData, object>({
  meta: {
    type: 'versionHistory',
    label: 'Version history',
    description: 'The same as a changelog, framed as a document history.',
    category: 'Publishing',
    icon: 'HiOutlineClipboardDocumentList',
    keywords: ['version', 'history', 'revisions', 'edits', 'updated', 'changelog'],
  },
  create: () => ({
    data: { title: 'Version history', releases: [{ version: '', date: '', changes: '' }] },
    settings: {},
  }),
  Block: Changelog,
});
