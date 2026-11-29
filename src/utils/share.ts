export interface SharePayload {
  title?: string;
  text?: string;
  url?: string;
}

export type ShareResult = 'shared' | 'copied' | 'aborted' | 'failed';

export const APP_SHARE_INFO = {
  title: 'HVAC-R Rechner',
  text: 'Offline-Fachrechner für Elektro, MSR, Hydraulik, Pumpentechnik, Klima & Lüftung',
};

/** Liefert die Basis-URL der PWA ohne Hash- oder Suchparameter */
export function getAppShareUrl(): string {
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return '';
}

/**
 * Wiederverwendbare Hilfsfunktion zum Teilen von Inhalten:
 * - Nutzt primär die native Web Share API (navigator.share), falls verfügbar.
 * - Fallback (Desktop / ohne navigator.share): Kopiert url bzw. text in die Zwischenablage ('copied').
 * - Fängt AbortError lautlos ab ('aborted').
 */
export async function shareContent({ title, text, url }: SharePayload): Promise<ShareResult> {
  // 1. Primär: Native Web Share API
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const shareData: ShareData = {};
      if (title) shareData.title = title;
      if (text) shareData.text = text;
      if (url) shareData.url = url;

      if (typeof navigator.canShare !== 'function' || navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return 'shared';
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'aborted';
      }
      // Bei NotAllowedError oder anderen Fehlern auf Clipboard-Fallback zurückfallen
    }
  }

  // 2. Fallback: Clipboard API (bevorzugt url, sonst text, sonst title)
  const contentToCopy = url?.trim() || text?.trim() || title?.trim() || '';
  if (!contentToCopy) return 'failed';

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(contentToCopy);
      return 'copied';
    }

    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = contentToCopy;
      textarea.readOnly = true;
      textarea.setAttribute('aria-hidden', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (success) return 'copied';
    }
  } catch {
    return 'failed';
  }

  return 'failed';
}
