import { lazy, type ComponentType } from 'react';

// The loading animation is only ever visible on the initial mount, so only the
// first lazy load pays the delay. Later navigations resolve immediately.
let isFirstLoad = true;

export function lazyWithDelay<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>,
  delayMs = 2500,
) {
  return lazy(() => {
    const delay = isFirstLoad ? delayMs : 0;
    isFirstLoad = false;
    return Promise.all([factory(), new Promise((resolve) => setTimeout(resolve, delay))]).then(
      ([module]) => module,
    );
  });
}
