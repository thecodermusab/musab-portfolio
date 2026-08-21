import { useState } from 'react';
import { InlineText } from '../InlineText';
import { renderRich } from '../renderRich';
import { registerBlock } from '../registry';
import { RowList } from '../primitives/RowList';
import type { BlockProps } from '../types';

/**
 * Reader-facing controls.
 *
 * None of these persist a vote or a reaction: there is no endpoint to count
 * them, and inventing one would mean an unauthenticated write path into the
 * database for anyone who loads the page. They respond in the reader's own
 * browser and reset on reload, which is what an article's poll is for — making
 * the reader commit to an answer before reading on.
 */

/* ---------- Poll ---------- */

interface PollOption {
  text: string;
  /** The author's own figure, shown once the reader has answered. */
  share: number;
}
interface PollData {
  question: string;
  options: PollOption[];
}

function Poll({ data, settings, editing, onChange }: BlockProps<PollData, object>) {
  const [picked, setPicked] = useState<number | null>(null);
  const set = (next: Partial<PollData>) => onChange?.({ data: { ...data, ...next }, settings });
  const answered = picked !== null;

  return (
    <section className="blog-poll">
      <p className="blog-poll-question">
        {editing ? (
          <InlineText
            ariaLabel="Poll question"
            placeholder="Which do you reach for first?"
            value={data.question}
            onChange={(question) => set({ question })}
          />
        ) : (
          renderRich(data.question)
        )}
      </p>

      {editing ? (
        <RowList<PollOption>
          items={data.options}
          onChange={(options) => set({ options })}
          create={() => ({ text: '', share: 0 })}
          addLabel="Add option"
          rowClassName="blog-chart-row"
          renderRow={(o, i, setRow) => (
            <>
              <input
                value={o.text}
                placeholder={`Option ${i + 1}`}
                aria-label={`Option ${i + 1} text`}
                onChange={(e) => setRow({ ...o, text: e.target.value })}
              />
              <input
                type="number"
                min={0}
                max={100}
                value={o.share}
                aria-label={`Option ${i + 1} share`}
                onChange={(e) => setRow({ ...o, share: Number(e.target.value) })}
              />
            </>
          )}
        />
      ) : (
        <ul className="blog-poll-options">
          {data.options.map((o, i) => (
            <li key={i}>
              <button
                type="button"
                className={`blog-poll-option${picked === i ? ' is-picked' : ''}`}
                disabled={answered}
                onClick={() => setPicked(i)}
              >
                {answered && (
                  <span
                    className="blog-poll-bar"
                    style={{ width: `${Math.max(0, Math.min(100, o.share))}%` }}
                    aria-hidden="true"
                  />
                )}
                <span className="blog-poll-text">{renderRich(o.text)}</span>
                {answered && <span className="blog-poll-share">{o.share}%</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      {answered && !editing && <p className="blog-poll-note">Results as reported by the author.</p>}
    </section>
  );
}

registerBlock<PollData, object>({
  meta: {
    type: 'poll',
    label: 'Poll',
    description: 'A question the reader answers before seeing the split.',
    category: 'Engagement',
    icon: 'HiOutlineChartBar',
    keywords: ['poll', 'vote', 'survey', 'question', 'opinion', 'results'],
  },
  create: () => ({
    data: {
      question: '',
      options: [
        { text: '', share: 50 },
        { text: '', share: 50 },
      ],
    },
    settings: {},
  }),
  Block: Poll,
});

/* ---------- Reactions and like ---------- */

interface ReactionItem {
  emoji: string;
  label: string;
}
interface ReactionData {
  prompt: string;
  items: ReactionItem[];
}
interface ReactionSettings {
  kind: 'reactions' | 'like';
}

function Reactions({
  data,
  settings,
  editing,
  onChange,
}: BlockProps<ReactionData, ReactionSettings>) {
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const set = (next: Partial<ReactionData>) => onChange?.({ data: { ...data, ...next }, settings });

  const toggle = (i: number) =>
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className={`blog-reactions is-${settings.kind ?? 'reactions'}`}>
      {editing ? (
        <input
          className="blog-reactions-prompt"
          value={data.prompt}
          placeholder={settings.kind === 'like' ? 'Was this useful?' : 'How did this land?'}
          aria-label="Prompt"
          onChange={(e) => set({ prompt: e.target.value })}
        />
      ) : (
        data.prompt && <span className="blog-reactions-prompt">{data.prompt}</span>
      )}

      <div className="blog-reactions-row">
        {data.items.map((r, i) => (
          <button
            key={i}
            type="button"
            className={`blog-reaction${chosen.has(i) ? ' is-on' : ''}`}
            aria-pressed={chosen.has(i)}
            aria-label={r.label || r.emoji}
            disabled={editing}
            onClick={() => toggle(i)}
          >
            <span className="blog-reaction-emoji" aria-hidden="true">
              {r.emoji}
            </span>
            {r.label && <span className="blog-reaction-label">{r.label}</span>}
          </button>
        ))}
      </div>

      {editing && (
        <RowList<ReactionItem>
          items={data.items}
          onChange={(items) => set({ items })}
          create={() => ({ emoji: '👍', label: '' })}
          addLabel="Add reaction"
          rowClassName="blog-chart-row"
          renderRow={(r, i, setRow) => (
            <>
              <input
                className="blog-reaction-emoji-input"
                value={r.emoji}
                placeholder="👍"
                aria-label={`Reaction ${i + 1} emoji`}
                onChange={(e) => setRow({ ...r, emoji: e.target.value })}
              />
              <input
                value={r.label}
                placeholder="label (optional)"
                aria-label={`Reaction ${i + 1} label`}
                onChange={(e) => setRow({ ...r, label: e.target.value })}
              />
            </>
          )}
        />
      )}
    </div>
  );
}

registerBlock<ReactionData, ReactionSettings>({
  meta: {
    type: 'reactions',
    label: 'Reactions',
    description: 'Emoji the reader can tap.',
    category: 'Engagement',
    icon: 'HiOutlineHandThumbUp',
    keywords: ['reactions', 'emoji', 'react', 'feedback', 'clap', 'response'],
  },
  create: () => ({
    data: {
      prompt: '',
      items: [
        { emoji: '👍', label: '' },
        { emoji: '🎉', label: '' },
        { emoji: '🤯', label: '' },
        { emoji: '🤔', label: '' },
      ],
    },
    settings: { kind: 'reactions' as const },
  }),
  Block: Reactions,
});

registerBlock<ReactionData, ReactionSettings>({
  meta: {
    type: 'like',
    label: 'Like button',
    description: 'A single thumbs-up for the reader to press.',
    category: 'Engagement',
    icon: 'HiOutlineHandThumbUp',
    keywords: ['like', 'thumbs up', 'useful', 'helpful', 'vote', 'appreciate'],
  },
  create: () => ({
    data: { prompt: 'Was this useful?', items: [{ emoji: '👍', label: 'Yes' }] },
    settings: { kind: 'like' as const },
  }),
  Block: Reactions,
});
