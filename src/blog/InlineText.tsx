import { useEffect, useRef } from 'react';

/**
 * The editable surface inside a block.
 *
 * A textarea rather than contentEditable. It inherits the block's own
 * typography, so the author types inside the real rendered block instead of a
 * form beside it — and it avoids the selection, paste and undo bugs that make
 * contentEditable editors fragile. The inline markup here is already syntax
 * (`**bold**`), so there is nothing contentEditable would buy.
 *
 * It grows with its content: a textarea's default fixed rows would put a scroll
 * bar inside a paragraph, which is not how a document reads.
 */
export function InlineText({
  value,
  onChange,
  placeholder,
  autoFocus,
  className = '',
  onEnter,
  onBackspaceEmpty,
  /** Code and similar blocks need Enter for their own content. */
  enterMakesNewBlock = true,
  onSlash,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
  enterMakesNewBlock?: boolean;
  /** Fires when "/" is typed into an empty block. */
  onSlash?: () => void;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    // Reset first: without it the height only ever ratchets upward, because
    // scrollHeight can never report less than the current height.
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(resize, [value]);

  useEffect(() => {
    if (autoFocus) {
      const el = ref.current;
      el?.focus();
      // Caret to the end, so focusing an existing block continues it rather
      // than typing into the middle of it.
      el?.setSelectionRange(el.value.length, el.value.length);
    }
  }, [autoFocus]);

  return (
    <textarea
      ref={ref}
      className={`inline-text ${className}`}
      value={value}
      rows={1}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => {
        const v = e.target.value;
        if (v === '/' && onSlash) {
          // The slash is a command, not content: it opens the menu and is not
          // written into the block, so it cannot be left behind afterwards.
          onSlash();
          return;
        }
        onChange(v);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey && enterMakesNewBlock && onEnter) {
          e.preventDefault();
          onEnter();
        } else if (e.key === 'Backspace' && value === '' && onBackspaceEmpty) {
          e.preventDefault();
          onBackspaceEmpty();
        }
      }}
    />
  );
}
