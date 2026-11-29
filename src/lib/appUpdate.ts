/**
 * Service-Worker-Registrierung und Update-Logik der PWA.
 * iOS Safari bedient sw.js und Manifest gern aus dem HTTP-Cache. Deshalb:
 * - Registrierung mit updateViaCache: 'none'
 * - echter Netzwerk-Abgleich gegen version.json (no-store, Zeitstempel)
 */

export interface VersionInfo {
  version: string;
}

const LOCAL_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

/** Vergleicht „1.2.3“-Versionen; positiv, wenn a neuer ist als b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** Registriert den Service Worker im Produktions-Build ohne HTTP-Cache für sw.js. */
export async function registerServiceWorker(
  onWaiting: () => void
): Promise<ServiceWorkerRegistration | null> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', {
      scope: './',
      updateViaCache: 'none',
    });
    if (reg.waiting) onWaiting();
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) onWaiting();
      });
    });
    return reg;
  } catch (error) {
    console.error('Service Worker Fehler:', error);
    return null;
  }
}

/** Lädt die auf dem Server liegende Version (nie aus dem Cache). */
export async function fetchRemoteVersion(): Promise<string | null> {
  const response = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`version.json: HTTP ${response.status}`);
  const data = (await response.json()) as Partial<VersionInfo>;
  return typeof data.version === 'string' ? data.version : null;
}

/**
 * Echter Update-Check. Gibt true zurück, wenn eine neuere Version bereitliegt
 * (neue Version online oder wartender Service Worker). Wirft bei fehlender Verbindung.
 */
export async function checkForUpdate(): Promise<boolean> {
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
  if (reg) {
    try {
      await reg.update();
    } catch {
      /* Offline: unten entscheidet der version.json-Abruf */
    }
    if (reg.waiting) return true;
  }
  const remote = await fetchRemoteVersion();
  return remote !== null && compareVersions(remote, LOCAL_VERSION) > 0;
}

/** Löscht alle Service-Worker-Caches und deregistriert alle Worker. localStorage bleibt. */
export async function clearCachesAndUnregister(): Promise<void> {
  if ('caches' in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  }
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((reg) => reg.unregister()));
  }
}

const RESTART_VISIBLE_MS = 500;
const CONTROLLER_CHANGE_TIMEOUT_MS = 3000;

function activateWaitingWorker(waiting: ServiceWorker): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', finish);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, CONTROLLER_CHANGE_TIMEOUT_MS);
    navigator.serviceWorker.addEventListener('controllerchange', finish, { once: true });
    waiting.postMessage({ type: 'SKIP_WAITING' });
  });
}

/** Notfall-Reset: Prüft zuerst Online-Erreichbarkeit, entfernt dann Caches/Worker und lädt neu. */
export async function resetAppCache(onRestart?: () => void): Promise<void> {
  await fetchRemoteVersion();
  await clearCachesAndUnregister();
  onRestart?.();
  await new Promise((resolve) => setTimeout(resolve, RESTART_VISIBLE_MS));
  window.location.reload();
}

/** Aktiviert einen wartenden Worker sauber über SKIP_WAITING + controllerchange. */
export async function applyUpdate(onRestart?: () => void): Promise<void> {
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
  if (reg?.waiting) {
    await activateWaitingWorker(reg.waiting);
    onRestart?.();
    await new Promise((resolve) => setTimeout(resolve, RESTART_VISIBLE_MS));
    window.location.reload();
    return;
  }

  // Kein wartender Worker: zuerst Online-Erreichbarkeit sichern, bevor irgendetwas bereinigt wird.
  await fetchRemoteVersion();
  if (reg) {
    await reg.update().catch(() => {});
    if (reg.waiting) {
      await activateWaitingWorker(reg.waiting);
      onRestart?.();
      await new Promise((resolve) => setTimeout(resolve, RESTART_VISIBLE_MS));
      window.location.reload();
      return;
    }
  }

  await clearCachesAndUnregister();
  onRestart?.();
  await new Promise((resolve) => setTimeout(resolve, RESTART_VISIBLE_MS));
  window.location.reload();
}
