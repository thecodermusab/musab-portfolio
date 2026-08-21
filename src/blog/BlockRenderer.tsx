import { getBlock } from './registry';
import './blog-blocks.css';
import type { AnyBlock } from './types';

/**
 * Renders a post's blocks.
 *
 * Driven entirely by the registry, so a newly registered type renders here
 * without this file changing — the same property the picker has.
 *
 * An unregistered type renders nothing rather than throwing. A post saved with
 * a block type that a later build removed should lose that block, not take the
 * whole article down with it.
 */
export function BlockRenderer({ blocks }: { blocks: AnyBlock[] }) {
  return (
    <>
      {blocks.map((block) => {
        const def = getBlock(block.type);
        if (!def) return null;
        const { Block } = def;
        return (
          <Block key={block.id} data={block.data as never} settings={block.settings as never} />
        );
      })}
    </>
  );
}
