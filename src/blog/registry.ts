import type { AnyBlock, BlockCategory, BlockDefinition, BlockMeta } from './types';

/**
 * The block registry.
 *
 * Adding a block type means calling `registerBlock` once. Nothing in the
 * renderer, the editor, or the picker needs to change — they all read from
 * here. That is the point: the spec says more types are coming, and a switch
 * statement would mean three edits in three files for each one.
 */
const registry = new Map<string, BlockDefinition<never, never>>();

export function registerBlock<TData, TSettings>(def: BlockDefinition<TData, TSettings>): void {
  if (registry.has(def.meta.type)) {
    // A duplicate type would silently shadow the earlier one and render the
    // wrong component, which is very hard to trace back. Fail at startup.
    throw new Error(`Block type "${def.meta.type}" is already registered.`);
  }
  registry.set(def.meta.type, def as unknown as BlockDefinition<never, never>);
}

export function getBlock(type: string): BlockDefinition<never, never> | undefined {
  return registry.get(type);
}

export function allBlockMeta(): BlockMeta[] {
  return [...registry.values()].map((d) => d.meta);
}

/** Picker groupings, in the spec's order. Categories with no blocks are
 *  dropped rather than rendering an empty heading. */
const CATEGORY_ORDER: BlockCategory[] = [
  'Basic',
  'Text',
  'Code',
  'Media',
  'Callouts',
  'Data',
  'Developer',
  'Interactive',
  'Article',
  'Embeds',
];

export function blocksByCategory(): { category: BlockCategory; blocks: BlockMeta[] }[] {
  const all = allBlockMeta();
  return CATEGORY_ORDER.map((category) => ({
    category,
    blocks: all.filter((b) => b.category === category),
  })).filter((g) => g.blocks.length > 0);
}

/**
 * Search across label, description and keywords.
 *
 * Keywords exist so "callout" finds Tip and Warning, and "js" finds the code
 * block — the label alone is a poor index for a picker someone types into.
 */
export function searchBlocks(term: string): BlockMeta[] {
  const q = term.trim().toLowerCase();
  if (!q) return allBlockMeta();
  return allBlockMeta().filter((b) =>
    [b.label, b.description, b.type, ...(b.keywords ?? [])].join(' ').toLowerCase().includes(q),
  );
}

/**
 * Ids are generated here rather than by the caller so every block gets one.
 * crypto.randomUUID is available in every browser this site supports; the
 * fallback keeps it working under a non-secure origin, where it is undefined.
 */
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createBlock(type: string): AnyBlock {
  const def = getBlock(type);
  if (!def) throw new Error(`Unknown block type "${type}".`);
  const { data, settings } = def.create();
  return {
    id: newId(),
    type,
    data: data as Record<string, unknown>,
    settings: settings as Record<string, unknown>,
  };
}
