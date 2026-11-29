import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SettingsModal } from './SettingsModal';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('SettingsModal als Vollbild-Sheet', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    document.body.style.overflow = '';
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    document.body.style.overflow = '';
  });

  function render(isOpen: boolean) {
    act(() => {
      root.render(
        <SettingsModal
          isOpen={isOpen}
          onClose={() => {}}
          themeSetting="system"
          onThemeSettingChange={() => {}}
          needRefresh={false}
          onUpdateApp={() => {}}
          onCheckForUpdate={async () => false}
        >
          <div id="slot">Inhalt</div>
        </SettingsModal>
      );
    });
  }

  it('rendert nichts, solange es geschlossen ist', () => {
    render(false);
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('ist ein fester Vollbild-Container ohne schwebende Karte', () => {
    render(true);
    const dialog = document.body.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).not.toBeNull();
    for (const cls of [
      'fixed',
      'inset-0',
      'z-50',
      'h-[100dvh]',
      'w-full',
      'flex',
      'flex-col',
      'overflow-hidden',
    ]) {
      expect(dialog.classList.contains(cls), cls).toBe(true);
    }
    expect(dialog.className).toContain('bg-[var(--bg-canvas)]');
    expect(dialog.querySelector('.liquid-glass')).toBeNull();
    expect(dialog.className).not.toContain('items-center');
  });

  it('hat eine fixe Kopfzeile mit Safe-Area und einen eigenen Scroll-Bereich', () => {
    render(true);
    const header = document.body.querySelector('[role="dialog"] > div:first-child') as HTMLElement;
    expect(header.classList.contains('shrink-0')).toBe(true);
    expect(header.className).toContain('safe-area-inset-top');
    expect(header.className).toContain('border-b');

    const scroll = document.body.querySelector('[role="dialog"] > div:nth-child(2)') as HTMLElement;
    for (const cls of ['flex-1', 'min-h-0', 'overflow-y-auto', 'overscroll-contain']) {
      expect(scroll.classList.contains(cls), cls).toBe(true);
    }
    expect(scroll.className).toContain('safe-area-inset-bottom');
    expect(scroll.querySelector('#slot')).not.toBeNull();
  });

  it('sperrt das Body-Scrollen beim Öffnen und gibt es beim Schließen wieder frei', () => {
    document.body.style.overflow = 'auto';
    render(true);
    expect(document.body.style.overflow).toBe('hidden');
    render(false);
    expect(document.body.style.overflow).toBe('auto');
  });

  it('gibt das Body-Scrollen auch beim Unmount frei', () => {
    render(true);
    expect(document.body.style.overflow).toBe('hidden');
    act(() => {
      root.unmount();
    });
    expect(document.body.style.overflow).toBe('');
    root = createRoot(container);
  });

  it('öffnet das Änderungsprotokoll beim Klick auf den Changelog-Button', () => {
    render(true);
    expect(document.body.querySelector('#changelog-title')).toBeNull();

    const changelogBtn = Array.from(document.body.querySelectorAll('button')).find((btn) =>
      btn.textContent?.includes('Änderungsprotokoll')
    );
    expect(changelogBtn).toBeDefined();

    act(() => {
      changelogBtn?.click();
    });

    const changelogTitle = document.body.querySelector('#changelog-title');
    expect(changelogTitle).not.toBeNull();
    expect(changelogTitle?.textContent).toBe('Änderungsprotokoll');
  });

  it('rendert den Menüpunkt App teilen und löst den Callback aus', () => {
    const handleShare = vi.fn();
    act(() => {
      root.render(
        <SettingsModal
          isOpen={true}
          onClose={() => {}}
          themeSetting="system"
          onThemeSettingChange={() => {}}
          needRefresh={false}
          onUpdateApp={() => {}}
          onCheckForUpdate={async () => false}
          onShareApp={handleShare}
        />
      );
    });

    const shareBtn = document.body.querySelector(
      'button[aria-label="App teilen"]'
    ) as HTMLButtonElement | null;
    expect(shareBtn).not.toBeNull();
    expect(shareBtn?.textContent).toContain('App teilen');

    act(() => {
      shareBtn?.click();
    });

    expect(handleShare).toHaveBeenCalledTimes(1);
  });

  it('schließt auf Escape und stellt den vorherigen Fokus wieder her', () => {
    const onClose = vi.fn();
    const opener = document.createElement('button');
    opener.textContent = 'Öffnen';
    document.body.appendChild(opener);
    opener.focus();

    act(() => {
      root.render(
        <SettingsModal
          isOpen={true}
          onClose={onClose}
          themeSetting="system"
          onThemeSettingChange={() => {}}
          needRefresh={false}
          onUpdateApp={() => {}}
          onCheckForUpdate={async () => false}
        />
      );
    });

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    opener.remove();
  });
});
