import { useEffect, useState } from 'react';
import { HiOutlineClipboard, HiOutlineCheck } from 'react-icons/hi2';

/**
 * Copies text to the clipboard and says so.
 *
 * Used by every block a reader is meant to run or paste — code, commands,
 * environment variables, HTTP requests, git hashes. The confirmation matters as
 * much as the copy: without it a reader cannot tell the click registered, and
 * clicks it again.
 */
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access is refused on insecure origins and by some privacy
      // settings. Failing quietly beats an error dialog over a convenience.
    }
  };

  return (
    <button
      type="button"
      className={`blog-copy${copied ? ' is-copied' : ''}`}
      onClick={() => void copy()}
      aria-label={copied ? 'Copied' : label}
    >
      {copied ? <HiOutlineCheck aria-hidden="true" /> : <HiOutlineClipboard aria-hidden="true" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
