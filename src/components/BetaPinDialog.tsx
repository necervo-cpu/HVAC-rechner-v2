import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { verifyPin, isWebCryptoAvailable } from '../lib/betaPin';
import { lockoutSecondsLeft, recordFailedAttempt, unlockBeta } from '../lib/betaUnlock';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface BetaPinDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Wird nach erfolgreicher Freischaltung aufgerufen. */
  onUnlocked: () => void;
}

/** Mittige Dialog-Karte zur PIN-Eingabe für BETA-Rechner. */
export function BetaPinDialog({ isOpen, onClose, onUnlocked }: BetaPinDialogProps) {
  const titleId = useId();
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(0);

  useDialogA11y({
    enabled: isOpen,
    containerRef: dialogRef,
    onClose,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!isOpen) return;
    setPin('');
    setError(null);
    setWaitSeconds(lockoutSecondsLeft());
  }, [isOpen]);

  // Sperrfrist herunterzählen
  useEffect(() => {
    if (!isOpen || waitSeconds <= 0) return;
    const id = window.setTimeout(() => setWaitSeconds(lockoutSecondsLeft()), 1000);
    return () => window.clearTimeout(id);
  }, [isOpen, waitSeconds]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (checking || waitSeconds > 0) return;
    if (!isWebCryptoAvailable()) {
      setError('PIN-Prüfung erfordert HTTPS oder localhost (Web Crypto API nicht verfügbar).');
      return;
    }
    setChecking(true);
    setError(null);
    const ok = await verifyPin(pin);
    setChecking(false);
    if (ok) {
      unlockBeta();
      onUnlocked();
      return;
    }
    recordFailedAttempt();
    const left = lockoutSecondsLeft();
    setWaitSeconds(left);
    setPin('');
    setError(
      left > 0
        ? `Zu viele Versuche. Bitte ${left} Sekunden warten.`
        : 'PIN stimmt nicht. Bitte erneut eingeben.'
    );
    inputRef.current?.focus();
  };

  const message = waitSeconds > 0 ? `Zu viele Versuche. Bitte ${waitSeconds} Sekunden warten.` : error;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[var(--scrim)] px-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="modal-card w-full max-w-sm space-y-4 rounded-[var(--radius-modal)] border border-[var(--glass-border)] bg-[var(--bg-elevated)] p-5"
      >
        <h2 id={titleId} className="text-[18px] font-semibold text-[var(--text-primary)]">
          BETA freischalten
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="ag-input-group">
            <label htmlFor={inputId}>PIN</label>
            <div className={`ag-input-wrapper${message ? ' has-error' : ''}`}>
              <input
                ref={inputRef}
                id={inputId}
                type="password"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                aria-invalid={message ? true : undefined}
                aria-describedby={message ? errorId : undefined}
                style={{ textAlign: 'left', paddingInline: '14px' }}
              />
            </div>
            {message && (
              <p id={errorId} role="alert" className="text-[13px] text-[var(--system-red)]">
                {message}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="liquid-surface-inner min-h-[44px] flex-1 rounded-[var(--radius-control)] px-4 text-[15px] font-medium text-[var(--text-primary)] transition-transform active:scale-95"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={checking || waitSeconds > 0 || pin.length === 0}
              className="btn-primary min-h-[44px] flex-1 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-[15px] font-semibold text-[var(--on-accent)] transition-transform active:scale-95 disabled:opacity-50"
            >
              Freischalten
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
