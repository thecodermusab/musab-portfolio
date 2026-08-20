import { useState } from 'react';
import { FiCopy, FiCheck, FiTerminal } from 'react-icons/fi';

export function BlogTerminal({ commands, title = 'Terminal' }: { commands: string[]; title?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(commands.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="blog-terminal">
      <div className="blog-terminal-header">
        <span className="blog-terminal-title">
          <FiTerminal /> {title}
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
