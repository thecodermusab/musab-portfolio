import { useState, useRef, useEffect } from 'react';
import { FiCopy, FiCheck } from 'react-icons/fi';

export function BlogCodeBlock({
  code,
  filename,
  language,
}: {
  code: string;
  filename: string;
  language: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = () => {
    navigator.clipboard
      .writeText(code)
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
