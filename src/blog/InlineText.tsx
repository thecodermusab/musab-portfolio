import { useEffect, useRef, useState } from 'react';
import { FormatToolbar } from './FormatToolbar';
import type { Format } from './formats';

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
  /** Off for fields where inline markup is meaningless — a code body, a URL. */
  formatting = true,
  /** Tab / Shift+Tab, for blocks with nesting. */
  onTab,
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
  formatting?: boolean;
  onTab?: (shift: boolean) => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  /** Where the toolbar sits, or null when there is nothing selected. */
  const [toolbarTop, setToolbarTop] = useState<number | null>(null);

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

  /** Show the toolbar only while a range is selected, above that range's line. */
  const syncToolbar = () => {
    const el = ref.current;
    if (!el || !formatting) return;
    if (el.selectionStart === el.selectionEnd) {
      setToolbarTop(null);
      return;
    }
    // Exact caret coordinates inside a textarea need a mirror element and are
    // fragile. The line index times the line height puts the bar on the right
    // line, which is all the author needs.
    const line = el.value.slice(0, el.selectionStart).split('\n').length - 1;
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
    setToolbarTop(line * lineHeight);
  };

  const apply = (f: Format) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end);
    const next = value.slice(0, start) + f.before + selected + f.after + value.slice(end);
    onChange(next);
    setToolbarTop(null);
    // Put the selection back around the author's own words, not the syntax, so
    // a second format wraps the same text rather than the markers.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + f.before.length, start + f.before.length + selected.length);
    });
  };

  return (
    <span className="inline-text-wrap">
      {toolbarTop !== null && <FormatToolbar onApply={apply} top={toolbarTop} />}
      <textarea
        ref={ref}
        className={`inline-text ${className}`}
        value={value}
        rows={1}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onSelect={syncToolbar}
        onBlur={() => setToolbarTop(null)}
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
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && onEnter) {
            // The way out of any block that keeps Enter for itself — code,
            // terminals, diffs. Works everywhere so it never has to be learned
            // twice.
            e.preventDefault();
            onEnter();
          } else if (e.key === 'Enter' && !e.shiftKey && enterMakesNewBlock && onEnter) {
            e.preventDefault();
            onEnter();
          } else if (e.key === 'Backspace' && value === '' && onBackspaceEmpty) {
            e.preventDefault();
            onBackspaceEmpty();
          } else if (e.key === 'Tab' && onTab) {
            // Tab indents inside a list rather than leaving the field. Only
            // blocks that pass onTab claim it, so everywhere else Tab still
            // moves focus the way it should.
            e.preventDefault();
            onTab(e.shiftKey);
          } else if (e.key === 'Escape') {
            setToolbarTop(null);
          }
        }}
      />
    </span>
  );
}
