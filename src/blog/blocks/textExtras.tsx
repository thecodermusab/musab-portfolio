import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Pull quote ---------- */

interface PullQuoteData {
  text: string;
  attribution: string;
}

function PullQuote({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<PullQuoteData, object>) {
  const set = (next: Partial<PullQuoteData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <figure className="blog-pullquote">
      <blockquote>
        {editing ? (
          <InlineText
            ariaLabel="Pull quote"
            placeholder="Good software is designed for change."
            value={data.text}
            autoFocus={autoFocus}
            onChange={(text) => set({ text })}
            onEnter={onEnter}
            onBackspaceEmpty={onRemove}
          />
        ) : (
          <p>{renderRich(data.text)}</p>
        )}
      </blockquote>
      {(editing || data.attribution) && (
        <figcaption>
          {editing ? (
            <input
              value={data.attribution}
              placeholder="— who said it (optional)"
              aria-label="Attribution"
              onChange={(e) => set({ attribution: e.target.value })}
            />
          ) : (
            <>— {data.attribution}</>
          )}
        </figcaption>
      )}
    </figure>
  );
}

registerBlock<PullQuoteData, object>({
  meta: {
    type: 'pullQuote',
    label: 'Pull quote',
    description: 'A large quote lifted out of the text.',
    category: 'Text',
    icon: 'HiOutlineChatBubbleLeftRight',
    keywords: ['quote', 'pull', 'highlight', 'emphasis'],
  },
  create: () => ({ data: { text: '', attribution: '' }, settings: {} }),
  Block: PullQuote,
});

/* ---------- Definition ---------- */

interface DefinitionData {
  term: string;
  definition: string;
}

function Definition({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<DefinitionData, object>) {
  const set = (next: Partial<DefinitionData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <dl className="blog-definition">
      <dt>
        {editing ? (
          <input
            value={data.term}
            placeholder="API"
            aria-label="Term"
            autoFocus={autoFocus}
            onChange={(e) => set({ term: e.target.value })}
          />
        ) : (
          data.term
        )}
      </dt>
      <dd>
        {editing ? (
          <InlineText
            ariaLabel="Definition"
            placeholder="Application Programming Interface — how one program talks to another."
            value={data.definition}
            onChange={(definition) => set({ definition })}
            onEnter={onEnter}
            onBackspaceEmpty={onRemove}
          />
        ) : (
          renderRich(data.definition)
        )}
      </dd>
    </dl>
  );
}

registerBlock<DefinitionData, object>({
  meta: {
    type: 'definition',
    label: 'Definition',
    description: 'A term and what it means.',
    category: 'Text',
    icon: 'HiOutlineBookOpen',
    keywords: ['define', 'term', 'meaning', 'glossary', 'vocabulary'],
  },
  create: () => ({ data: { term: '', definition: '' }, settings: {} }),
  Block: Definition,
});

/* ---------- Question / Answer ---------- */

interface QAData {
  text: string;
}
interface QASettings {
  kind: 'question' | 'answer';
}

const QA = {
  question: {
    mark: '?',
    label: 'Question',
    hue: '#60a5fa',
    placeholder: 'What happens if the request fails?',
  },
  answer: {
    mark: '✓',
    label: 'Answer',
    hue: '#34d399',
    placeholder: 'The application retries the request.',
  },
} as const;

function QuestionAnswer({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<QAData, QASettings>) {
  const v = QA[settings.kind] ?? QA.question;

  return (
    <div
      className={`blog-qa blog-qa-${settings.kind}`}
      style={{ '--qa-hue': v.hue } as React.CSSProperties}
    >
      <span className="blog-qa-mark" aria-hidden="true">
        {v.mark}
      </span>
      <div className="blog-qa-body">
        <span className="blog-qa-label">{v.label}</span>
        {editing ? (
          <InlineText
            ariaLabel={v.label}
            placeholder={v.placeholder}
            value={data.text}
            autoFocus={autoFocus}
            onChange={(text) => onChange?.({ data: { text }, settings })}
            onEnter={onEnter}
            onBackspaceEmpty={onRemove}
          />
        ) : (
          <p>{renderRich(data.text)}</p>
        )}
      </div>
    </div>
  );
}

(['question', 'answer'] as const).forEach((kind) => {
  registerBlock<QAData, QASettings>({
    meta: {
      type: kind,
      label: QA[kind].label,
      description: kind === 'question' ? 'A question posed to the reader.' : 'The answer to it.',
      category: 'Text',
      icon: kind === 'question' ? 'HiOutlineQuestionMarkCircle' : 'HiOutlineCheckCircle',
      keywords: ['qa', 'faq', 'ask', kind],
    },
    create: () => ({ data: { text: '' }, settings: { kind } }),
    Block: QuestionAnswer,
  });
});

/* ---------- Footnotes ---------- */

interface Footnote {
  id: string;
  text: string;
}
interface FootnotesData {
  title: string;
  notes: Footnote[];
}

function Footnotes({ data, settings, editing, onChange }: BlockProps<FootnotesData, object>) {
  const set = (next: Partial<FootnotesData>) =>
    onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon="HiOutlineDocumentText"
      title={data.title}
      defaultTitle="Notes"
      className="blog-footnotes"
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<Footnote>
          items={data.notes}
          onChange={(notes) => set({ notes })}
          create={() => ({ id: String(data.notes.length + 1), text: '' })}
          addLabel="Add note"
          rowClassName="blog-footnote-row"
          renderRow={(n, i, setRow) => (
            <>
              <input
                className="blog-footnote-id"
                value={n.id}
                placeholder={String(i + 1)}
                aria-label={`Note ${i + 1} marker`}
                onChange={(e) => setRow({ ...n, id: e.target.value })}
              />
              <InlineText
                ariaLabel={`Note ${i + 1} text`}
                placeholder="What the marker in the text refers to."
                value={n.text}
                onChange={(text) => setRow({ ...n, text })}
              />
            </>
          )}
        />
      ) : (
        <ol className="blog-footnote-list">
          {data.notes.map((n) => (
            // The id the marker in the body links down to; the arrow links back.
            <li key={n.id} id={`fn-${n.id}`}>
              <span className="blog-footnote-marker">[{n.id}]</span>
              <span>{renderRich(n.text)}</span>
              <a href={`#fnref-${n.id}`} className="blog-footnote-back" aria-label="Back to text">
                ↩
              </a>
            </li>
          ))}
        </ol>
      )}
    </BlockShell>
  );
}

registerBlock<FootnotesData, object>({
  meta: {
    type: 'footnotes',
    label: 'Footnotes',
    description: 'The notes that [^1] markers in the text point to.',
    category: 'Research',
    icon: 'HiOutlineDocumentText',
    keywords: ['footnote', 'note', 'reference', 'aside', 'endnote'],
  },
  create: () => ({ data: { title: '', notes: [{ id: '1', text: '' }] }, settings: {} }),
  Block: Footnotes,
});
