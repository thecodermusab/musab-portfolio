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
      case 'underline':
        return (
          <u key={i} className="blog-u">
            {t.text}
          </u>
        );
      case 'strike':
        return <s key={i}>{t.text}</s>;
      case 'sup':
        return <sup key={i}>{t.text}</sup>;
      case 'sub':
        return <sub key={i}>{t.text}</sub>;
      case 'tooltip':
        // `title` carries the text for screen readers and for touch, where
        // there is no hover to reveal the styled tooltip.
        return (
          <span key={i} className="blog-tooltip" title={t.tip} tabIndex={0}>
            {t.text}
            <span className="blog-tooltip-body" role="tooltip">
              {t.tip}
            </span>
          </span>
        );
      case 'mention':
        return (
          <span key={i} className="blog-mention">
            @{t.name}
          </span>
        );
      case 'hashtag':
        return (
          <span key={i} className="blog-hashtag">
            #{t.tag}
          </span>
        );
      case 'footnote':
        // Anchors both ways: the marker jumps down to the note, and the note
        // links back up to this marker.
        return (
          <sup key={i} className="blog-fnref" id={`fnref-${t.id}`}>
            <a href={`#fn-${t.id}`} aria-label={`Footnote ${t.id}`}>
              [{t.id}]
            </a>
          </sup>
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
