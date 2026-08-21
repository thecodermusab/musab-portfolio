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
  'Callouts',
  'Code',
  'Media',
  'Embeds',
  'Data',
  'Diagrams',
  'Learning',
  'Developer',
  'Cards',
  'Layout',
  'Research',
  'Engagement',
  'Publishing',
];

export function blocksByCategory(): { category: BlockCategory; blocks: BlockMeta[] }[] {
  const all = allBlockMeta();
  return CATEGORY_ORDER.map((category) => ({
    category,
    blocks: all.filter((b) => b.category === category),
  })).filter((g) => g.blocks.length > 0);
}

/**
 * Does every character of `q` appear in `text`, in order?
 *
 * This is what makes "mmd" find "Mermaid Diagram" and "bfaft" find
 * "Before / After Image". It is the loosest match we accept, and it scores
 * lowest, so it fills the tail of the list rather than displacing real ones.
 */
function isSubsequence(q: string, text: string): boolean {
  let i = 0;
  for (const ch of text) {
    if (ch === q[i]) i++;
    if (i === q.length) return true;
  }
  return q.length === 0;
}

/**
 * Ranked search across label, description, type and keywords.
 *
 * A picker with this many entries lives or dies on ranking, not filtering:
 * typing "code" matches a dozen blocks, and the Code Block has to come first.
 * Higher scores sort earlier; anything scoring zero is not a match at all.
 *
 * Keywords carry the synonyms a label cannot — "formula" finds LaTeX, "js"
 * finds the code block, "callout" finds every variant.
 */
function score(b: BlockMeta, q: string): number {
  const label = b.label.toLowerCase();
  const type = b.type.toLowerCase();
  const keywords = (b.keywords ?? []).map((k) => k.toLowerCase());

  // The block's own name always outranks a keyword. Typing "json" must reach
  // the JSON viewer, not the API block that merely mentions JSON among its
  // keywords — and a keyword tie would otherwise be broken alphabetically,
  // which is arbitrary.
  if (label === q || type === q) return 100;
  if (label.startsWith(q)) return 90;
  // A word inside the label: "gallery" should rank "Image gallery" highly.
  if (label.split(/[^a-z0-9]+/).some((w) => w.startsWith(q))) return 80;
  if (keywords.includes(q)) return 70;
  if (type.startsWith(q) || type.split(':').some((w) => w.startsWith(q))) return 65;
  if (keywords.some((k) => k.startsWith(q))) return 60;
  if (label.includes(q)) return 50;
  if (keywords.some((k) => k.includes(q))) return 40;
  if (b.description.toLowerCase().includes(q)) return 30;
  // Fuzzy, last: only once nothing above matched, so a typo still finds it.
  if (isSubsequence(q, label)) return 20;
  if (keywords.some((k) => isSubsequence(q, k))) return 10;
  return 0;
}

export function searchBlocks(term: string): BlockMeta[] {
  const q = term.trim().toLowerCase();
  if (!q) return allBlockMeta();
  return allBlockMeta()
    .map((b) => ({ b, s: score(b, q) }))
    .filter((r) => r.s > 0)
    .sort((a, x) => x.s - a.s || a.b.label.localeCompare(x.b.label))
    .map((r) => r.b);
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
