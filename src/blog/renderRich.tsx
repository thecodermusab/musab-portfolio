import { Fragment, type ReactNode } from 'react';
import { tokenizeInline } from '../utils/inlineTokens';

/**
 * Renders inline syntax inside a blog block's text.
 *
 * Kept separate from the blog components' own renderer so a block can use it
 * without pulling the whole component set in, and so the mapping lives in one
 * place rather than being repeated in every block that holds text.
 */
export function renderRich(text: string): ReactNode {
  return tokenizeInline(text).map((t, i) => {
    switch (t.kind) {
      case 'text':
        return <Fragment key={i}>{t.text}</Fragment>;
      case 'bold':
        return <strong key={i}>{t.text}</strong>;
      case 'highlight':
        return (
          <mark key={i} className="blog-mark">
            {t.text}
          </mark>
        );
      case 'color':
        return (
          <span key={i} style={{ color: t.color }}>
            {t.text}
          </span>
        );
      case 'link':
        return (
          <a key={i} href={t.href} target="_blank" rel="noreferrer" className="blog-inline-link">
            {t.text}
          </a>
        );
      case 'emoji':
        return <img key={i} className="blog-inline-emoji" src={t.src} alt={t.alt} />;
      case 'button':
        return (
          <a key={i} href={t.href} target="_blank" rel="noreferrer" className="blog-inline-button">
            {t.text}
          </a>
        );
    }
  });
}
