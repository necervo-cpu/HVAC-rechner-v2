import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export interface InstallSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const IOS_STEPS = [
  'Seite in Safari öffnen (nicht Chrome oder ein In-App-Browser).',
  'Unten auf das Teilen-Symbol tippen (Quadrat mit Pfeil nach oben).',
  '„Zum Home-Bildschirm“ wählen und oben rechts auf „Hinzufügen“ tippen.',
];

const ANDROID_STEPS = [
  'Seite in Chrome öffnen.',
  'Oben rechts auf das Drei-Punkte-Menü tippen.',
  '„App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.',
];

function StepList({ title, icon, steps }: { title: string; icon: string; steps: string[] }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text-primary)]">
        <span
          className="material-symbols-rounded text-[20px] text-[var(--text-secondary)]"
          aria-hidden="true"
        >
          {icon}
        </span>
        {title}
      </h3>
      <ol className="divide-y divide-[var(--border-separator)] overflow-hidden rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)]">
        {steps.map((step, i) => (
          <li
            key={step}
            className="flex items-start gap-3 px-3.5 py-3 text-[14px] text-[var(--text-primary)]"
          >
            <span className="numeric mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-separator)] text-[12px] font-semibold text-[var(--text-secondary)]">
              {i + 1}
            </span>
            <span className="leading-snug">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function InstallSheet({ isOpen, onClose }: InstallSheetProps) {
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
      aria-labelledby="install-title"
      className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)]"
    >
      <div className="shrink-0 border-b border-[var(--border-separator)] px-4 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-3">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-rounded text-[24px] text-[var(--accent)]"
              aria-hidden="true"
            >
              install_mobile
            </span>
            <h2
              id="install-title"
              className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]"
            >
              App installieren
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Anleitung schließen"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] active:scale-95"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
        <div className="mx-auto max-w-md space-y-6">
          <StepList title="iPhone / iPad (Safari)" icon="phone_iphone" steps={IOS_STEPS} />
          <StepList title="Android (Chrome)" icon="phone_android" steps={ANDROID_STEPS} />
          <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
            Nach der Installation startet die App im Vollbild und funktioniert komplett offline.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
