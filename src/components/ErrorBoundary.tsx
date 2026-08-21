import { Component, type ErrorInfo, type ReactNode } from 'react';
import './ErrorBoundary.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render errors below it so a single bad value shows a fallback instead
 * of React unmounting the whole tree and leaving a blank page.
 *
 * Content is the realistic trigger. The section guards check container shape
 * only — `isArrayOfRecords` never inspects an item's fields — so a `content/*`
 * document hand-edited in the Firestore console (which ADMIN_SETUP.md walks the
 * owner into) can pass its guard while missing a field a component dereferences.
 *
 * Has to be a class: `getDerivedStateFromError`/`componentDidCatch` have no
 * hook equivalent.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[app] Unhandled render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="error-boundary container">
        <h1 className="error-boundary-title">Something went wrong loading this page.</h1>
        <p className="error-boundary-text">
          {/* A plain anchor rather than a router <Link>: a full document load
              also clears whatever state produced the error, where a client-side
              navigation would keep this boundary latched. */}
          <a className="error-boundary-link" href="/">
            Go back home
          </a>
        </p>
      </main>
    );
  }
}
