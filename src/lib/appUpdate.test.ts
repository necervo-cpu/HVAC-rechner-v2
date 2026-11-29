import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyUpdate, resetAppCache } from './appUpdate';

describe('appUpdate Offline-Sicherheit & SKIP_WAITING', () => {
  const originalFetch = globalThis.fetch;
  const originalCaches = window.caches;
  const originalLocation = window.location;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    Object.defineProperty(window, 'caches', { value: originalCaches, configurable: true });
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
  });

  it('resetAppCache löscht offline keine Caches und deregistriert keinen Service Worker', async () => {
    const deleteMock = vi.fn().mockResolvedValue(true);
    const unregisterMock = vi.fn().mockResolvedValue(true);

    Object.defineProperty(window, 'caches', {
      value: { keys: vi.fn().mockResolvedValue(['precache-v1']), delete: deleteMock },
      configurable: true,
    });
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        getRegistrations: vi.fn().mockResolvedValue([{ unregister: unregisterMock }]),
      },
      configurable: true,
    });
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(resetAppCache()).rejects.toThrow('Failed to fetch');
    expect(deleteMock).not.toHaveBeenCalled();
    expect(unregisterMock).not.toHaveBeenCalled();
  });

  it('applyUpdate sendet SKIP_WAITING an wartenden Worker, behält Caches und lädt nach controllerchange neu', async () => {
    const deleteMock = vi.fn().mockResolvedValue(true);
    const reloadMock = vi.fn();
    const listeners = new Map<string, Set<EventListener>>();

    const waitingWorker = {
      postMessage: vi.fn((msg: unknown) => {
        if ((msg as { type?: string })?.type === 'SKIP_WAITING') {
          listeners.get('controllerchange')?.forEach((fn) => fn(new Event('controllerchange')));
        }
      }),
    };

    Object.defineProperty(window, 'caches', {
      value: { keys: vi.fn().mockResolvedValue(['precache-v1']), delete: deleteMock },
      configurable: true,
    });
    Object.defineProperty(window, 'location', {
      value: { ...originalLocation, reload: reloadMock },
      configurable: true,
    });
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        getRegistration: vi.fn().mockResolvedValue({ waiting: waitingWorker }),
        addEventListener: vi.fn((type: string, fn: EventListener) => {
          if (!listeners.has(type)) listeners.set(type, new Set());
          listeners.get(type)!.add(fn);
        }),
        removeEventListener: vi.fn((type: string, fn: EventListener) => {
          listeners.get(type)?.delete(fn);
        }),
      },
      configurable: true,
    });

    const onRestart = vi.fn();
    await applyUpdate(onRestart);

    expect(waitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(deleteMock).not.toHaveBeenCalled();
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });
});
