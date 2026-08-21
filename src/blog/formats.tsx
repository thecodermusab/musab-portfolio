import {
  HiOutlineBold,
  HiOutlineUnderline,
  HiOutlineLink,
  HiOutlineHashtag,
  HiOutlineAtSymbol,
  HiOutlineQuestionMarkCircle,
} from 'react-icons/hi2';
import type { ReactNode } from 'react';

/**
 * One inline format: what wraps the selection, and what to show for it.
 *
 * Kept as data rather than a button per case so the toolbar's markup, keyboard
 * handling and selection maths are written once. Adding a format is a row.
 *
 * In its own module because it is data, not a component — a file exporting
 * both loses fast refresh for the component.
 */
export interface Format {
  id: string;
  label: string;
  before: string;
  after: string;
  icon: ReactNode;
  /** Shown instead of an icon where a glyph reads better than a symbol. */
  text?: string;
}

export const FORMATS: Format[] = [
  { id: 'bold', label: 'Bold', before: '**', after: '**', icon: <HiOutlineBold /> },
  { id: 'underline', label: 'Underline', before: '++', after: '++', icon: <HiOutlineUnderline /> },
  { id: 'strike', label: 'Strikethrough', before: '--', after: '--', icon: null, text: 'S' },
  { id: 'highlight', label: 'Highlight', before: '~~', after: '~~', icon: null, text: 'H' },
  { id: 'sup', label: 'Superscript', before: '^{', after: '}', icon: null, text: 'x²' },
  { id: 'sub', label: 'Subscript', before: '~{', after: '}', icon: null, text: 'x₂' },
  { id: 'link', label: 'Link', before: '[', after: '](https://)', icon: <HiOutlineLink /> },
  {
    id: 'tooltip',
    label: 'Tooltip',
    before: '??',
    after: '|explain this??',
    icon: <HiOutlineQuestionMarkCircle />,
  },
  { id: 'mention', label: 'Mention', before: '@', after: '', icon: <HiOutlineAtSymbol /> },
  { id: 'hashtag', label: 'Hashtag', before: '#', after: '', icon: <HiOutlineHashtag /> },
];
