import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CHANGELOG, type ChangelogEntry } from '../data/changelog';

export interface ChangelogSheetProps {
  isOpen: boolean;
  onClose: () => void;
  entries?: readonly ChangelogEntry[];
}

export function ChangelogSheet({ isOpen, onClose, entries = CHANGELOG }: ChangelogSheetProps) {
  // Scrollen der Seite dahinter sperren und Hintergrund-Inhalte verbergen, solange das Vollbild-Sheet offen ist
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const appRoot = document.getElementById('root');
    const prevVisibility = appRoot?.style.visibility ?? '';
    if (appRoot) {
      appRoot.style.visibility = 'hidden';
      appRoot.setAttribute('aria-hidden', 'true');
    }
    return () => {
      document.body.style.overflow = previous;
      if (appRoot) {
        appRoot.style.visibility = prevVisibility;
        appRoot.removeAttribute('aria-hidden');
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-title"
      className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)]"
    >
      {/* Kopfzeile: bleibt fest oben mit Safe-Area */}
      <div className="shrink-0 border-b border-[var(--border-separator)] px-4 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-3">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-rounded text-[24px] text-[var(--accent)]"
              aria-hidden="true"
            >
              history
            </span>
            <h2
              id="changelog-title"
              className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Änderungsprotokoll
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Änderungsprotokoll schließen"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] active:scale-95"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>
      </div>

      {/* Scrollbarer Inhalt */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
        <div className="mx-auto max-w-md space-y-4">
          <p className="text-[13px] text-[var(--text-secondary)]">
            Wichtige Meilensteine und Funktionserweiterungen der App im Überblick:
          </p>

          <div className="space-y-3.5">
            {entries.map((entry) => (
              <article
                key={entry.version}
                className="liquid-surface-inner space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border-separator)] p-3.5"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-separator)] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="status-pill rounded-full border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[var(--accent)]">
                      v{entry.version}
                    </span>
                    <span className="text-[12px] font-medium text-[var(--text-tertiary)]">
                      Release
                    </span>
                  </div>
                  <time className="numeric text-[12px] font-medium text-[var(--text-secondary)]">
                    {entry.date}
                  </time>
                </div>

                <ul className="space-y-1.5 text-[13.5px] text-[var(--text-primary)]">
                  {entry.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-snug">
                      <span
                        className="material-symbols-rounded mt-0.5 text-[16px] text-[var(--accent)] shrink-0"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
