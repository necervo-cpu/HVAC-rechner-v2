import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  onGoHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Modul-Lade-/Renderfehler:', error, info);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const offline = typeof navigator !== 'undefined' && !navigator.onLine;

    return (
      <section
        role="alert"
        className="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center"
      >
        <span
          className="material-symbols-rounded text-[36px] text-[var(--system-orange)]"
          aria-hidden="true"
        >
          warning
        </span>
        <h2 className="mt-2 text-[18px] font-semibold text-[var(--text-primary)]">
          Modul konnte nicht geladen werden
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {offline
            ? 'Keine Internetverbindung und diese Modul-Datei ist noch nicht im Offline-Cache.'
            : 'Beim Laden oder Ausführen des Rechners ist ein unerwarteter Fehler aufgetreten.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="touch-spring min-h-[44px] rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--accent-fg)]"
          >
            Erneut versuchen
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="touch-spring min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 text-[14px] font-medium text-[var(--text-primary)]"
          >
            App neu laden
          </button>
          {this.props.onGoHome && (
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onGoHome?.();
              }}
              className="touch-spring min-h-[44px] rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 text-[14px] font-medium text-[var(--text-primary)]"
            >
              Zur Startseite
            </button>
          )}
        </div>
      </section>
    );
  }
}
