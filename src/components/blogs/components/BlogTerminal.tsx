import { useState, useRef, useEffect } from 'react';
import { FiCopy, FiCheck, FiTerminal } from 'react-icons/fi';

export function BlogTerminal({ commands, title = 'Terminal' }: { commands: string[]; title?: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = () => {
    navigator.clipboard
      .writeText(commands.join('\n'))
      .then(() => {
        setCopied(true);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {
        /* Clipboard unavailable (insecure context or denied permission). */
      });
  };

  return (
    <div className="blog-terminal">
      <div className="blog-terminal-header">
        <span className="blog-terminal-title">
          <FiTerminal aria-hidden="true" /> {title}
        </span>
        <button className="blog-terminal-copy" onClick={handleCopy} aria-label="Copy commands">
          {copied ? <FiCheck /> : <FiCopy />}
        </button>
      </div>
      <pre className="blog-terminal-body">
        {commands.map((cmd) => `$ ${cmd}`).join('\n')}
      </pre>
    </div>
  );
}
