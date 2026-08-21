import type { IconName } from './iconRegistry';

/**
 * A blog post as data.
 *
 * Posts used to be React files, which meant writing one required editing code.
 * A post is now an ordered list of typed blocks, each mapping to one of the
 * site's existing blog components — nothing about how a post looks changes,
 * only how it is authored.
 *
 * Text-bearing fields accept the inline syntax in src/utils/inlineTokens.ts,
 * which covers the six components that live inside a paragraph rather than
 * beside it.
 */
export type BlogBlock =
  | { type: 'title'; text: string }
  | { type: 'header'; text: string }
  | { type: 'desc'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'tip'; title: string; text: string }
  | { type: 'warn'; title: string; text: string }
  | { type: 'dontDo'; title: string; text: string }
  | { type: 'orderedList'; items: string[] }
  | { type: 'unorderedList'; items: string[] }
  | { type: 'image'; src: string; alt: string; width: string }
  | { type: 'images'; images: { src: string; alt: string }[] }
  | { type: 'terminal'; title: string; commands: string[] }
  | { type: 'codeBlock'; language: string; filename: string; code: string }
  | { type: 'textLine'; icon: IconName; text: string }
  | { type: 'buttons'; direction: 'row' | 'column'; buttons: { label: string; href: string }[] }
  | { type: 'author'; name: string; avatar: string; text: string };

export type BlockType = BlogBlock['type'];

/** Label and starting values for each block the palette offers. */
export const BLOCK_PALETTE: { type: BlockType; label: string; create: () => BlogBlock }[] = [
  { type: 'title', label: 'Title', create: () => ({ type: 'title', text: '' }) },
  { type: 'header', label: 'Header', create: () => ({ type: 'header', text: '' }) },
  { type: 'desc', label: 'Description', create: () => ({ type: 'desc', text: '' }) },
  { type: 'paragraph', label: 'Paragraph', create: () => ({ type: 'paragraph', text: '' }) },
  { type: 'tip', label: 'Tip', create: () => ({ type: 'tip', title: '', text: '' }) },
  { type: 'warn', label: 'Warning', create: () => ({ type: 'warn', title: '', text: '' }) },
  { type: 'dontDo', label: "Don't do", create: () => ({ type: 'dontDo', title: '', text: '' }) },
  {
    type: 'unorderedList',
    label: 'Bullet list',
    create: () => ({ type: 'unorderedList', items: [''] }),
  },
  {
    type: 'orderedList',
    label: 'Numbered list',
    create: () => ({ type: 'orderedList', items: [''] }),
  },
  {
    type: 'image',
    label: 'Image',
    create: () => ({ type: 'image', src: '', alt: '', width: '100%' }),
  },
  { type: 'images', label: 'Image row', create: () => ({ type: 'images', images: [] }) },
  {
    type: 'codeBlock',
    label: 'Code',
    create: () => ({ type: 'codeBlock', language: 'bash', filename: '', code: '' }),
  },
  {
    type: 'terminal',
    label: 'Terminal',
    create: () => ({ type: 'terminal', title: '', commands: [''] }),
  },
  {
    type: 'textLine',
    label: 'Icon line',
    create: () => ({ type: 'textLine', icon: 'FaGithub', text: '' }),
  },
  {
    type: 'buttons',
    label: 'Buttons',
    create: () => ({ type: 'buttons', direction: 'row', buttons: [] }),
  },
  {
    type: 'author',
    label: 'Author',
    create: () => ({ type: 'author', name: '', avatar: '', text: '' }),
  },
];

export interface BlogPost {
  slug: string;
  title: string;
  desc: string;
  /** Drafts are hidden from /blogs and denied to the public by the rules, not
   *  merely filtered in the browser. */
  published: boolean;
  blocks: BlogBlock[];
}
