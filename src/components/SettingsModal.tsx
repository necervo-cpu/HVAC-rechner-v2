import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SegmentedControl } from './SegmentedControl';
import { UpdateProgress } from './UpdateProgress';
import { ChangelogSheet } from './ChangelogSheet';
import { BetaPinDialog } from './BetaPinDialog';
import { useBetaUnlock } from '../hooks/useBetaUnlock';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { lockBeta } from '../lib/betaUnlock';
import { shareContent, APP_SHARE_INFO, getAppShareUrl } from '../utils/share';
import type { ThemeSetting } from '../lib/theme-init';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeSetting: ThemeSetting;
  onThemeSettingChange: (setting: ThemeSetting) => void;
  needRefresh: boolean;
  onUpdateApp: () => void;
  onCheckForUpdate: () => Promise<boolean>;
  /** Notfall: Caches leeren und neu laden (localStorage bleibt) */
  onResetCache?: () => void;
  /** App teilen Callback */
  onShareApp?: () => void;
  /** Zusätzliche Abschnitte, z. B. Berechnungs-Voreinstellungen (nach „Erscheinungsbild“) */
  children?: ReactNode;
}

export function SettingsModal({
  isOpen,
  onClose,
  themeSetting,
  onThemeSettingChange,
  needRefresh,
  onUpdateApp,
  onCheckForUpdate,
  onResetCache,
  onShareApp,
  children,
}: SettingsModalProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [checkStatus, setCheckStatus] = useState<string | null>(null);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPinOpen, setIsPinOpen] = useState(false);
  const betaUnlocked = useBetaUnlock();
  const versionTaps = useRef<number[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useDialogA11y({
    enabled: isOpen && !isChangelogOpen && !isPinOpen,
    containerRef: dialogRef,
    onClose,
    initialFocusRef: closeBtnRef,
  });

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  /** Dreimal innerhalb von 1,5 Sekunden auf die Versionsnummer tippen öffnet die PIN-Abfrage. */
  const handleVersionTap = (e: MouseEvent) => {
    e.stopPropagation();
    const now = Date.now();
    versionTaps.current = [...versionTaps.current.filter((t) => now - t < 1500), now];
    if (versionTaps.current.length >= 3) {
      versionTaps.current = [];
      if (!betaUnlocked) setIsPinOpen(true);
    }
  };

  const showToast = (message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage((c) => (c === message ? null : c));
      toastTimerRef.current = null;
    }, 2000);
  };

  const handleShareApp = async () => {
    if (onShareApp) {
      onShareApp();
      return;
    }
    const res = await shareContent({
      ...APP_SHARE_INFO,
      url: getAppShareUrl(),
    });
    if (res === 'copied') {
      showToast('Link in Zwischenablage kopiert');
    }
  };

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

  const handleCheck = async () => {
    setIsChecking(true);
    setCheckStatus(null);
    try {
      const found = await onCheckForUpdate();
      setCheckStatus(found ? 'Neue Version gefunden' : 'App ist auf dem neuesten Stand');
    } catch {
      setCheckStatus('Offline – Update-Prüfung nicht möglich');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      {createPortal(
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)]"
        >
          {/* Kopfzeile: bleibt fest oben, Abstand zur Statusleiste / Dynamic Island */}
          <div className="shrink-0 border-b border-[var(--border-separator)] px-4 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-3">
            <div className="mx-auto flex max-w-md items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-rounded text-[24px] text-[var(--accent)]"
                  aria-hidden="true"
                >
                  settings
                </span>
                <h2
                  id="settings-title"
                  className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]"
                >
                  Einstellungen
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Einstellungen schließen"
                className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] active:scale-95"
              >
                <span className="material-symbols-rounded text-[22px]">close</span>
              </button>
            </div>
          </div>

          {/* Scrollbarer Inhalt: nur dieser Bereich scrollt */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)]">
            <div className="mx-auto max-w-md space-y-6">
              {/* Sektion Erscheinungsbild */}
              <section className="space-y-2">
                <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                  Erscheinungsbild
                </label>
                <SegmentedControl<ThemeSetting>
                  ariaLabel="Erscheinungsbild"
                  value={themeSetting}
                  onChange={onThemeSettingChange}
                  options={[
                    { value: 'system', label: 'System' },
                    { value: 'light', label: 'Hell' },
                    { value: 'dark', label: 'Dunkel' },
                  ]}
                />
              </section>

              {children}

              {/* Sektion App-Info & Version */}
              <section className="space-y-2 border-t border-[var(--border-separator)] pt-4">
                <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                  App-Informationen
                </label>
                <div className="rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] p-3 space-y-2.5 text-[14px]">
                  <button
                    type="button"
                    onClick={() => setIsChangelogOpen(true)}
                    className="flex min-h-[44px] w-full items-center justify-between text-left transition-opacity active:opacity-70"
                    aria-label="Änderungsprotokoll öffnen"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-secondary)]">Version</span>
                      <span className="text-[12px] font-semibold text-[var(--accent)] underline decoration-dotted underline-offset-2">
                        Was ist neu
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        onClick={handleVersionTap}
                        className="numeric font-mono font-medium text-[var(--text-primary)]"
                      >
                        v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'}
                      </span>
                      <span
                        className="material-symbols-rounded text-[18px] text-[var(--text-secondary)]"
                        aria-hidden="true"
                      >
                        chevron_right
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsChangelogOpen(true)}
                    className="flex min-h-[44px] w-full items-center justify-between border-t border-[var(--border-separator)] pt-2 text-[14px] text-[var(--text-primary)] transition-opacity active:opacity-70"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-rounded text-[18px] text-[var(--accent)]"
                        aria-hidden="true"
                      >
                        history
                      </span>
                      <span>Änderungsprotokoll</span>
                    </div>
                    <span
                      className="material-symbols-rounded text-[18px] text-[var(--text-secondary)]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareApp}
                    className="flex min-h-[44px] w-full items-center justify-between border-t border-[var(--border-separator)] pt-2 text-[14px] text-[var(--text-primary)] transition-opacity active:opacity-70"
                    aria-label="App teilen"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-rounded text-[18px] text-[var(--accent)]"
                        aria-hidden="true"
                      >
                        ios_share
                      </span>
                      <span>App teilen</span>
                    </div>
                    <span
                      className="material-symbols-rounded text-[18px] text-[var(--text-secondary)]"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </button>
                  <div className="flex min-h-[44px] items-center justify-between border-t border-[var(--border-separator)] pt-2 text-[14px]">
                    <span className="text-[var(--text-secondary)]">Modus</span>
                    <span className="font-medium text-[var(--text-primary)]">100% Offline PWA</span>
                  </div>
                  {betaUnlocked && (
                    <div className="flex items-center justify-between gap-3 border-t border-[var(--border-separator)] pt-2 text-[13px]">
                      <span className="text-[var(--text-primary)]">
                        BETA-Rechner sind freigeschaltet (24 Stunden)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          lockBeta();
                          showToast('BETA gesperrt');
                        }}
                        className="liquid-surface-inner min-h-[44px] shrink-0 rounded-[var(--radius-control)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-transform active:scale-95"
                      >
                        BETA sperren
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Sektion Software-Update */}
              <section className="space-y-2.5 border-t border-[var(--border-separator)] pt-4">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                    Software-Update
                  </label>
                  {needRefresh ? (
                    <span className="status-pill rounded-full border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--system-yellow)]">
                      Update verfügbar
                    </span>
                  ) : (
                    <span className="status-pill rounded-full border border-[var(--system-green-border)] bg-[var(--system-green-tint)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--system-green)]">
                      App ist aktuell
                    </span>
                  )}
                </div>

                {needRefresh ? (
                  <button
                    type="button"
                    onClick={onUpdateApp}
                    className="btn-primary flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-[15px] font-semibold text-[var(--on-accent)] transition-transform active:scale-95"
                  >
                    <span className="material-symbols-rounded text-[20px]">system_update</span>
                    <span>Update jetzt installieren</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isChecking}
                    onClick={handleCheck}
                    className="liquid-surface-inner flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-transform active:scale-95 disabled:opacity-50"
                  >
                    <span
                      className={`material-symbols-rounded text-[18px] ${
                        isChecking ? 'animate-spin' : ''
                      }`}
                    >
                      {isChecking ? 'progress_activity' : 'refresh'}
                    </span>
                    <span>{isChecking ? 'Prüfe...' : 'Nach Updates suchen'}</span>
                  </button>
                )}

                {isChecking && <UpdateProgress label="Prüfe auf neue Version…" />}

                {checkStatus && !isChecking && (
                  <p className="text-center text-[12px] text-[var(--text-secondary)]">
                    {checkStatus}
                  </p>
                )}
              </section>

              {onResetCache && (
                <div className="flex flex-col items-center gap-1 pt-2">
                  <button
                    type="button"
                    onClick={onResetCache}
                    className="flex min-h-[44px] items-center gap-1.5 px-3 text-[13px] text-[var(--text-secondary)] transition-transform active:scale-95"
                  >
                    <span className="material-symbols-rounded text-[16px]">restart_alt</span>
                    <span>App-Cache zurücksetzen &amp; neu laden</span>
                  </button>
                  <p className="text-center text-[12px] text-[var(--text-tertiary)]">
                    Favoriten und Voreinstellungen bleiben erhalten.
                  </p>
                </div>
              )}
            </div>
          </div>
          {toastMessage && (
            <div role="status" aria-live="polite" className="toast-pill is-visible">
              <span
                className="material-symbols-rounded text-[20px] text-[var(--system-green)]"
                aria-hidden="true"
              >
                check_circle
              </span>
              <span>{toastMessage}</span>
            </div>
          )}
        </div>,
        document.body
      )}
      <ChangelogSheet isOpen={isChangelogOpen} onClose={() => setIsChangelogOpen(false)} />
      <BetaPinDialog
        isOpen={isPinOpen}
        onClose={() => setIsPinOpen(false)}
        onUnlocked={() => {
          setIsPinOpen(false);
          showToast('BETA freigeschaltet');
        }}
      />
    </>
  );
}
