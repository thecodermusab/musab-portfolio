import { Fragment, type ReactNode } from 'react';
import {
  BlogTitle,
  BlogHeader,
  BlogDesc,
  BlogParagraph,
  WhiteBoldHighlight,
  NormalHighlight,
  CustomColorHighlight,
  BlogTip,
  BlogWarn,
  BlogDontDo,
  BlogOrderedList,
  BlogUnorderedList,
  BlogImage,
  BlogImages,
  BlogEmoji,
  BlogTerminal,
  BlogCodeBlock,
  BlogTextLine,
  BlogLink,
  BlogButton,
  BlogButtonsContainer,
  BlogAuthor,
} from './components';
import { resolveIcon } from '../../data/iconRegistry';
import { tokenizeInline } from '../../utils/inlineTokens';
import type { BlogBlock } from '../../data/blogBlocks';

/** Maps the inline syntax onto the six components that live inside a line of
 *  text. Unmatched syntax arrives as a plain text token, so a half-typed link
 *  renders as itself. */
function inline(text: string): ReactNode {
  return tokenizeInline(text).map((t, i) => {
    switch (t.kind) {
      case 'text':
        return <Fragment key={i}>{t.text}</Fragment>;
      case 'bold':
        return <WhiteBoldHighlight key={i}>{t.text}</WhiteBoldHighlight>;
      case 'highlight':
        return <NormalHighlight key={i}>{t.text}</NormalHighlight>;
      case 'color':
        return (
          <CustomColorHighlight key={i} color={t.color}>
            {t.text}
          </CustomColorHighlight>
        );
      case 'link':
        return (
          <BlogLink key={i} href={t.href}>
            {t.text}
          </BlogLink>
        );
      case 'emoji':
        return <BlogEmoji key={i} src={t.src} alt={t.alt} />;
      case 'button':
        return (
          <BlogButton key={i} href={t.href}>
            {t.text}
          </BlogButton>
        );
    }
  });
}

function renderBlock(block: BlogBlock, key: number): ReactNode {
  switch (block.type) {
    case 'title':
      return <BlogTitle key={key}>{inline(block.text)}</BlogTitle>;
    case 'header':
      return <BlogHeader key={key}>{inline(block.text)}</BlogHeader>;
    case 'desc':
      return <BlogDesc key={key}>{inline(block.text)}</BlogDesc>;
    case 'paragraph':
      return <BlogParagraph key={key}>{inline(block.text)}</BlogParagraph>;
    case 'tip':
      return (
        <BlogTip key={key} title={block.title || undefined}>
          {inline(block.text)}
        </BlogTip>
      );
    case 'warn':
      return (
        <BlogWarn key={key} title={block.title || undefined}>
          {inline(block.text)}
        </BlogWarn>
      );
    case 'dontDo':
      return (
        <BlogDontDo key={key} title={block.title || undefined}>
          {inline(block.text)}
        </BlogDontDo>
      );
    case 'orderedList':
      return <BlogOrderedList key={key} items={block.items.map(inline)} />;
    case 'unorderedList':
      return <BlogUnorderedList key={key} items={block.items.map(inline)} />;
    case 'image':
      return <BlogImage key={key} src={block.src} alt={block.alt} width={block.width} />;
    case 'images':
      return <BlogImages key={key} images={block.images} />;
    case 'terminal':
      return <BlogTerminal key={key} title={block.title || undefined} commands={block.commands} />;
    case 'codeBlock':
      return (
        <BlogCodeBlock
          key={key}
          language={block.language}
          filename={block.filename}
          code={block.code}
        />
      );
    case 'textLine': {
      const Icon = resolveIcon(block.icon);
      return (
        <BlogTextLine key={key} icon={<Icon />}>
          {inline(block.text)}
        </BlogTextLine>
      );
    }
    case 'buttons':
      return (
        <BlogButtonsContainer key={key} direction={block.direction}>
          {block.buttons.map((b, i) => (
            <BlogButton key={i} href={b.href}>
              {b.label}
            </BlogButton>
          ))}
        </BlogButtonsContainer>
      );
    case 'author':
      return (
        <BlogAuthor key={key} name={block.name || undefined} avatar={block.avatar || undefined}>
          {inline(block.text)}
        </BlogAuthor>
      );
  }
}

/**
 * Renders a post's blocks using the site's existing blog components.
 *
 * Index keys: blocks are reorderable and carry no id, but the whole list
 * re-renders from a replaced array and no block holds internal state, so index
 * is the identity that matters here.
 */
function BlogRenderer({ blocks }: { blocks: BlogBlock[] }) {
  return <>{blocks.map(renderBlock)}</>;
}

export default BlogRenderer;
