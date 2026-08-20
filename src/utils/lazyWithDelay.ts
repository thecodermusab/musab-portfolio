import { lazy, type ComponentType } from 'react';

export function lazyWithDelay<T extends ComponentType<unknown>>(
  factory: () => Promise<{ default: T }>,
  delayMs = 2500,
) {
  return lazy(() =>
    Promise.all([factory(), new Promise((resolve) => setTimeout(resolve, delayMs))]).then(
      ([module]) => module,
    ),
  );
}
