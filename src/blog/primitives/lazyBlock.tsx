import { Suspense, lazy, type ComponentType } from 'react';
import type { BlockProps } from '../types';

/**
 * Wraps a block whose implementation is expensive to load.
 *
 * Mermaid, KaTeX and Shiki are each larger than the rest of the site put
 * together. Registering them directly would put all three in the main bundle,
 * so opening any article — or the admin — would pay for every block type it
 * does not use. The registry only needs a component, and this gives it one that
 * fetches the real implementation on first render.
 *
 * The heavy import must live inside the lazily loaded module. Importing it here
 * would defeat the split entirely.
 */
export function lazyBlock<TData, TSettings>(
  load: () => Promise<{ default: ComponentType<BlockProps<TData, TSettings>> }>,
): ComponentType<BlockProps<TData, TSettings>> {
  const Lazy = lazy(load);

  return function LazyBlock(props: BlockProps<TData, TSettings>) {
    return (
      <Suspense
        fallback={
          <div className="blog-block-loading" role="status">
            <span className="blog-block-loading-bar" aria-hidden="true" />
            Loading block…
          </div>
        }
      >
        <Lazy {...props} />
      </Suspense>
    );
  };
}
