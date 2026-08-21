import { useState } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import { BlockShell } from '../primitives/BlockShell';
import type { BlockProps } from '../types';

/* ---------- Quiz ---------- */

interface QuizOption {
  text: string;
  correct: boolean;
}
interface QuizData {
  question: string;
  options: QuizOption[];
  explanation: string;
}

function Quiz({ data, settings, editing, onChange }: BlockProps<QuizData, object>) {
  const [picked, setPicked] = useState<number | null>(null);
  const set = (next: Partial<QuizData>) => onChange?.({ data: { ...data, ...next }, settings });
  const answered = picked !== null;

  return (
    <section className="blog-quiz">
      <p className="blog-quiz-question">
        {editing ? (
          <InlineText
            ariaLabel="Quiz question"
            placeholder="What does the DOM stand for?"
            value={data.question}
            onChange={(question) => set({ question })}
          />
        ) : (
          renderRich(data.question)
        )}
      </p>

      {editing ? (
        <RowList<QuizOption>
          items={data.options}
          onChange={(options) => set({ options })}
          create={() => ({ text: '', correct: false })}
          addLabel="Add answer"
          rowClassName="blog-chart-row"
          renderRow={(o, i, setRow) => (
            <>
              {/* Radio rather than checkbox: exactly one answer is correct, and
                  the name ties this block's radios together without letting a
                  second quiz on the page share the group. */}
              <input
                type="radio"
                checked={o.correct}
                aria-label={`Answer ${i + 1} is correct`}
                onChange={() =>
                  set({ options: data.options.map((x, n) => ({ ...x, correct: n === i })) })
                }
              />
              <input
                value={o.text}
                placeholder={`Answer ${i + 1}`}
                aria-label={`Answer ${i + 1} text`}
                onChange={(e) => setRow({ ...o, text: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <ul className="blog-quiz-options">
          {data.options.map((o, i) => {
            const state = !answered
              ? ''
              : o.correct
                ? ' is-correct'
                : picked === i
                  ? ' is-wrong'
                  : '';
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`blog-quiz-option${state}`}
                  disabled={answered}
                  onClick={() => setPicked(i)}
                >
                  <span className="blog-quiz-marker" aria-hidden="true">
                    {answered
                      ? o.correct
                        ? '✓'
                        : picked === i
                          ? '✕'
                          : ''
                      : String.fromCharCode(65 + i)}
                  </span>
                  {renderRich(o.text)}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {(editing || (answered && data.explanation)) && (
        <p className="blog-quiz-explanation">
          {editing ? (
            <InlineText
              ariaLabel="Explanation"
              placeholder="Why that is the answer (shown after answering)"
              value={data.explanation}
              onChange={(explanation) => set({ explanation })}
            />
          ) : (
            renderRich(data.explanation)
          )}
        </p>
      )}

      {answered && !editing && (
        <button type="button" className="blog-quiz-retry" onClick={() => setPicked(null)}>
          Try again
        </button>
      )}
    </section>
  );
}

registerBlock<QuizData, object>({
  meta: {
    type: 'quiz',
    label: 'Quiz',
    description: 'A question with answers, marked right or wrong when clicked.',
    category: 'Learning',
    icon: 'HiOutlineAcademicCap',
    keywords: ['quiz', 'question', 'test', 'multiple choice', 'answer', 'check', 'exam'],
  },
  create: () => ({
    data: {
      question: '',
      options: [
        { text: '', correct: true },
        { text: '', correct: false },
      ],
      explanation: '',
    },
    settings: {},
  }),
  Block: Quiz,
});

/* ---------- Flashcard ---------- */

interface FlashData {
  front: string;
  back: string;
}

function Flashcard({ data, settings, editing, onChange }: BlockProps<FlashData, object>) {
  const [flipped, setFlipped] = useState(false);
  const set = (next: Partial<FlashData>) => onChange?.({ data: { ...data, ...next }, settings });

  if (editing) {
    return (
      <div className="blog-flashcard is-editing">
        <div className="blog-flashcard-face">
          <span className="blog-flashcard-label">Front</span>
          <InlineText
            ariaLabel="Card front"
            placeholder="What is an API?"
            value={data.front}
            onChange={(front) => set({ front })}
          />
        </div>
        <div className="blog-flashcard-face">
          <span className="blog-flashcard-label">Back</span>
          <InlineText
            ariaLabel="Card back"
            placeholder="Application Programming Interface"
            value={data.back}
            onChange={(back) => set({ back })}
          />
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`blog-flashcard${flipped ? ' is-flipped' : ''}`}
      onClick={() => setFlipped((f) => !f)}
      aria-label={flipped ? 'Show the question' : 'Show the answer'}
    >
      <span className="blog-flashcard-face">{renderRich(flipped ? data.back : data.front)}</span>
      <span className="blog-flashcard-hint" aria-hidden="true">
        {flipped ? 'Click to go back' : 'Click to reveal'}
      </span>
    </button>
  );
}

registerBlock<FlashData, object>({
  meta: {
    type: 'flashcard',
    label: 'Flashcard',
    description: 'A question that flips to its answer.',
    category: 'Learning',
    icon: 'HiOutlineAcademicCap',
    keywords: ['flashcard', 'card', 'flip', 'revise', 'memorise', 'study', 'recall'],
  },
  create: () => ({ data: { front: '', back: '' }, settings: {} }),
  Block: Flashcard,
});

/* ---------- Reveal: solution, spoiler, details ---------- */

interface RevealData {
  summary: string;
  text: string;
}
interface RevealSettings {
  kind: 'solution' | 'spoiler' | 'details';
}

const REVEAL = {
  solution: { icon: 'HiOutlineWrenchScrewdriver', label: 'Show solution', hue: '#4ade80' },
  spoiler: { icon: 'HiOutlineEyeSlash', label: 'Show spoiler', hue: '#f472b6' },
  details: { icon: 'HiOutlineChevronRight', label: 'More detail', hue: '#6b6b6b' },
} as const;

/**
 * One block for Solution, Spoiler and Details.
 *
 * All three are "hidden until the reader asks", differing only in what the
 * closed state says. Built on `<details>` so it opens without JavaScript, is
 * keyboard operable, and can be found by the browser's own in-page search.
 */
function Reveal({ data, settings, editing, onChange }: BlockProps<RevealData, RevealSettings>) {
  const v = REVEAL[settings.kind] ?? REVEAL.details;
  const set = (next: Partial<RevealData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <details
      className={`blog-reveal is-${settings.kind}`}
      style={{ '--reveal-hue': v.hue } as React.CSSProperties}
      // Open while editing, or the author cannot see what they are writing.
      open={editing || undefined}
    >
      <summary>
        {editing ? (
          <input
            className="blog-reveal-summary-input"
            value={data.summary}
            placeholder={v.label}
            aria-label="Reveal label"
            onChange={(e) => set({ summary: e.target.value })}
            /* A click inside the summary would otherwise toggle the details
               open and shut while the author is typing in it. */
            onClick={(e) => e.preventDefault()}
          />
        ) : (
          data.summary || v.label
        )}
      </summary>
      <div className="blog-reveal-body">
        {editing ? (
          <InlineText
            ariaLabel="Hidden content"
            placeholder="What is revealed when this is opened."
            value={data.text}
            onChange={(text) => set({ text })}
          />
        ) : (
          renderRich(data.text)
        )}
      </div>
    </details>
  );
}

(['solution', 'spoiler', 'details'] as const).forEach((kind) => {
  registerBlock<RevealData, RevealSettings>({
    meta: {
      type: `reveal:${kind}`,
      label: kind === 'solution' ? 'Solution' : kind === 'spoiler' ? 'Spoiler' : 'Details',
      description:
        kind === 'solution'
          ? 'An answer hidden until the reader gives up.'
          : kind === 'spoiler'
            ? 'Content hidden behind a warning.'
            : 'Extra detail, folded away.',
      category: 'Learning',
      icon: REVEAL[kind].icon,
      keywords: ['reveal', 'hide', 'toggle', 'accordion', 'collapse', 'answer', kind],
    },
    create: () => ({ data: { summary: '', text: '' }, settings: { kind } }),
    Block: Reveal,
  });
});

/* ---------- Exercise ---------- */

interface ExerciseData {
  title: string;
  text: string;
}

function Exercise({
  data,
  settings,
  editing,
  onChange,
  onEnter,
  onRemove,
  autoFocus,
}: BlockProps<ExerciseData, object>) {
  return (
    <BlockShell
      icon="HiOutlinePencilSquare"
      title={data.title}
      defaultTitle="Exercise"
      hue="#a78bfa"
      className="blog-exercise"
      editing={editing}
      onTitleChange={(title) => onChange?.({ data: { ...data, title }, settings })}
    >
      {editing ? (
        <InlineText
          ariaLabel="Exercise"
          placeholder="Try it yourself: rewrite the function so it handles an empty list."
          value={data.text}
          autoFocus={autoFocus}
          onChange={(text) => onChange?.({ data: { ...data, text }, settings })}
          onEnter={onEnter}
          onBackspaceEmpty={onRemove}
        />
      ) : (
        <p>{renderRich(data.text)}</p>
      )}
    </BlockShell>
  );
}

registerBlock<ExerciseData, object>({
  meta: {
    type: 'exercise',
    label: 'Exercise',
    description: 'Something for the reader to try.',
    category: 'Learning',
    icon: 'HiOutlinePencilSquare',
    keywords: ['exercise', 'practice', 'challenge', 'try', 'task', 'homework'],
  },
  create: () => ({ data: { title: '', text: '' }, settings: {} }),
  Block: Exercise,
});

/* ---------- Checklist-style sections: prerequisites, requirements, tested on ---------- */

interface ListedItem {
  text: string;
  note: string;
}
interface ListedData {
  title: string;
  items: ListedItem[];
}
interface ListedSettings {
  kind: 'prerequisites' | 'requirements' | 'testedOn';
}

const LISTED = {
  prerequisites: {
    label: 'Before you start',
    icon: 'HiOutlineCheckCircle',
    hue: '#60a5fa',
    mark: '•',
    placeholder: 'Basic JavaScript',
    notePlaceholder: '',
  },
  requirements: {
    label: 'Requirements',
    icon: 'HiOutlineCube',
    hue: '#fbbf24',
    mark: '•',
    placeholder: 'Node.js',
    notePlaceholder: '24+',
  },
  testedOn: {
    label: 'Tested on',
    icon: 'HiOutlineCheckCircle',
    hue: '#1ef801',
    mark: '✓',
    placeholder: 'macOS 15',
    notePlaceholder: '',
  },
} as const;

/**
 * Prerequisites, Requirements and Tested on are the same block.
 *
 * Each is a titled list of short items with an optional second column; they
 * differ in the heading, the bullet glyph and the colour. Three components
 * would be three places to fix the same layout bug.
 */
function ListedSection({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<ListedData, ListedSettings>) {
  const v = LISTED[settings.kind] ?? LISTED.prerequisites;
  const set = (next: Partial<ListedData>) => onChange?.({ data: { ...data, ...next }, settings });

  return (
    <BlockShell
      icon={v.icon}
      title={data.title}
      defaultTitle={v.label}
      hue={v.hue}
      className={`blog-listed is-${settings.kind}`}
      editing={editing}
      onTitleChange={(title) => set({ title })}
    >
      {editing ? (
        <RowList<ListedItem>
          items={data.items}
          onChange={(items) => set({ items })}
          create={() => ({ text: '', note: '' })}
          addLabel="Add item"
          rowClassName="blog-chart-row"
          renderRow={(it, i, setRow) => (
            <>
              <span className="blog-listed-mark" aria-hidden="true">
                {v.mark}
              </span>
              <input
                value={it.text}
                placeholder={v.placeholder}
                aria-label={`Item ${i + 1}`}
                onChange={(e) => setRow({ ...it, text: e.target.value })}
              />
              <input
                value={it.note}
                placeholder={v.notePlaceholder || 'note (optional)'}
                aria-label={`Item ${i + 1} note`}
                onChange={(e) => setRow({ ...it, note: e.target.value })}
              />
            </>
          )}
        />
      ) : (
        <ul className="blog-listed-list">
          {data.items.map((it, i) => (
            <li key={i}>
              <span className="blog-listed-mark" aria-hidden="true">
                {v.mark}
              </span>
              <span className="blog-listed-text">{renderRich(it.text)}</span>
              {it.note && <span className="blog-listed-note">{it.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </BlockShell>
  );
}

(['prerequisites', 'requirements', 'testedOn'] as const).forEach((kind) => {
  registerBlock<ListedData, ListedSettings>({
    meta: {
      type: kind,
      label: LISTED[kind].label,
      description:
        kind === 'prerequisites'
          ? 'What the reader needs to know first.'
          : kind === 'requirements'
            ? 'Software and versions this needs.'
            : 'Where this was verified to work.',
      category: 'Learning',
      icon: LISTED[kind].icon,
      keywords:
        kind === 'prerequisites'
          ? ['prerequisites', 'before', 'need', 'assumed', 'knowledge']
          : kind === 'requirements'
            ? ['requirements', 'needs', 'versions', 'system', 'install']
            : ['tested', 'verified', 'works on', 'platforms', 'os'],
    },
    create: () => ({ data: { title: '', items: [{ text: '', note: '' }] }, settings: { kind } }),
    Block: ListedSection,
  });
});

/* ---------- Difficulty ---------- */

interface DifficultyData {
  note: string;
}
interface DifficultySettings {
  level: 'beginner' | 'intermediate' | 'advanced';
}

const LEVELS = [
  { id: 'beginner', label: 'Beginner', pips: 1, hue: '#1ef801' },
  { id: 'intermediate', label: 'Intermediate', pips: 2, hue: '#fbbf24' },
  { id: 'advanced', label: 'Advanced', pips: 3, hue: '#f87171' },
] as const;

function Difficulty({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<DifficultyData, DifficultySettings>) {
  const v = LEVELS.find((l) => l.id === settings.level) ?? LEVELS[0];

  return (
    <div className="blog-difficulty" style={{ '--level-hue': v.hue } as React.CSSProperties}>
      <span className="blog-difficulty-pips" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= v.pips ? 'is-on' : undefined} />
        ))}
      </span>

      {editing ? (
        <select
          className="blog-difficulty-select"
          value={settings.level}
          aria-label="Difficulty level"
          onChange={(e) =>
            onChange?.({ data, settings: { level: e.target.value as DifficultySettings['level'] } })
          }
        >
          {LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      ) : (
        <span className="blog-difficulty-label">{v.label}</span>
      )}

      {editing ? (
        <input
          className="blog-difficulty-note"
          value={data.note}
          placeholder="note (optional)"
          aria-label="Difficulty note"
          onChange={(e) => onChange?.({ data: { note: e.target.value }, settings })}
        />
      ) : (
        data.note && <span className="blog-difficulty-note">{data.note}</span>
      )}
    </div>
  );
}

registerBlock<DifficultyData, DifficultySettings>({
  meta: {
    type: 'difficulty',
    label: 'Difficulty level',
    description: 'Beginner, intermediate or advanced.',
    category: 'Learning',
    icon: 'HiOutlineAcademicCap',
    keywords: ['difficulty', 'level', 'beginner', 'intermediate', 'advanced', 'hard', 'easy'],
  },
  create: () => ({ data: { note: '' }, settings: { level: 'beginner' as const } }),
  Block: Difficulty,
});
