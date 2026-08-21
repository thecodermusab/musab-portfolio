import type { ComponentType } from 'react';

/**
 * A block in a post.
 *
 * `data` is the block's own content and `settings` its presentation, kept apart
 * so a block can be restyled without touching what it says. Both are typed per
 * block through the registry rather than here — this shape is what the editor
 * and renderer move around, and it must stay the same for every block type.
 *
 * `id` is stable and generated once. Reordering used to rely on array index for
 * React keys, which is wrong the moment blocks can be dragged: React would
 * reuse a moved block's DOM for whatever landed at that index.
 */
export interface Block<TData = unknown, TSettings = unknown> {
  id: string;
  type: string;
  data: TData;
  settings: TSettings;
}

export type AnyBlock = Block<Record<string, unknown>, Record<string, unknown>>;

/**
 * Groups shown in the block picker.
 *
 * With well over a hundred types registered, one flat list is unreadable — the
 * category is what makes the menu browsable for someone who does not yet know
 * the block's name. Search cuts across all of them for someone who does.
 */
export type BlockCategory =
  | 'Basic'
  | 'Text'
  | 'Callouts'
  | 'Code'
  | 'Media'
  | 'Embeds'
  | 'Data'
  | 'Diagrams'
  | 'Learning'
  | 'Developer'
  | 'Cards'
  | 'Layout'
  | 'Research'
  | 'Engagement'
  | 'Publishing';

export interface BlockMeta {
  type: string;
  label: string;
  /** Shown under the label in the picker, and read by the slash command. */
  description: string;
  category: BlockCategory;
  /** Icon name resolved through the existing icon registry. */
  icon: string;
  /** Extra words the picker's search should match — "callout" finding "tip". */
  keywords?: string[];
}

/**
 * Props every block component receives.
 *
 * One component serves both the published article and the editor. Two -- a view
 * and a separate form -- meant the author edited fields beside a preview rather
 * than inside the block, and left the two free to drift apart. When `editing`
 * is false the callbacks are absent and the block renders as a reader sees it.
 */
export interface BlockProps<TData = unknown, TSettings = unknown> {
  data: TData;
  settings: TSettings;
  editing?: boolean;
  onChange?: (next: { data: TData; settings: TSettings }) => void;
  /** Enter at the end of the block: start a paragraph beneath it. */
  onEnter?: () => void;
  /** Backspace in an empty block: remove it and focus the one before. */
  onRemove?: () => void;
  /** "/" typed in an empty block: open the picker at the cursor. */
  onSlash?: () => void;
  autoFocus?: boolean;
}

/**
 * One block type's complete definition.
 *
 * Registering a type is the whole job of adding a block — there is no switch
 * statement to extend in the renderer, the editor, or the picker.
 */
export interface BlockDefinition<TData = unknown, TSettings = unknown> {
  meta: BlockMeta;
  /** Starting content for a freshly inserted block. */
  create: () => { data: TData; settings: TSettings };
  /** The block itself, editable in place. */
  Block: ComponentType<BlockProps<TData, TSettings>>;
  /** Placeholder shown in the empty block, so a fresh Tip reads as a Tip
   *  rather than as an empty box. */
  placeholder?: string;
}

export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export interface PostAuthor {
  name: string;
  avatar: string;
  bio: string;
  links: { label: string; url: string }[];
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  coverImage: string;
  author: PostAuthor;
  category: string;
  tags: string[];
  status: PostStatus;
  blocks: AnyBlock[];
  /** ISO strings rather than Firestore Timestamps, so a post is plain JSON and
   *  can be read without the SDK's types leaking into every component. */
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  /** Only meaningful when status is 'scheduled'. */
  scheduledFor: string;
}
