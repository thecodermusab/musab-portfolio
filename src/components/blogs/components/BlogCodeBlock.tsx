import { useState } from 'react';
import { FiCopy, FiCheck } from 'react-icons/fi';

export function BlogCodeBlock({ code, filename, language }: { code: string; filename: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="blog-codeblock">
      <div className="blog-codeblock-header">
        <span>{filename}</span>
        <span className="blog-codeblock-lang">{language}</span>
        <button className="blog-terminal-copy" onClick={handleCopy} aria-label="Copy code">
          {copied ? <FiCheck /> : <FiCopy />}
        </button>
      </div>
      <pre className="blog-codeblock-body">{code}</pre>
    </div>
  );
}
