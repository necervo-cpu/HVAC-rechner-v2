import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { UpdateOverlay, UpdateProgress } from './UpdateProgress';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('UpdateProgress', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('rendert Statuszeile', () => {
    act(() => {
      root.render(<UpdateProgress label="Update wird geladen…" />);
    });
    expect(container.textContent).toContain('Update wird geladen…');
  });
});

describe('UpdateOverlay', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    // Portal-Überbleibsel auf document.body aufräumen
    document.querySelectorAll('[role="alertdialog"]').forEach((el) => el.remove());
  });

  it('rendert Dialog mit Titel, Status und Progressbar', () => {
    act(() => {
      root.render(
        <UpdateOverlay
          title="App wird aktualisiert"
          label="Prüfe auf neue Version…"
          progress={25}
        />
      );
    });
    const dialog = document.querySelector('[role="alertdialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('App wird aktualisiert');
    expect(dialog?.textContent).toContain('Prüfe auf neue Version…');
    expect(dialog?.textContent).toContain('Fortschritt');
    expect(dialog?.textContent).toContain('25%');
    const bar = dialog?.querySelector('[role="progressbar"]');
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute('aria-valuenow')).toBe('25');
  });

  it('clampt den Fortschritt auf 0 bis 100', () => {
    act(() => {
      root.render(<UpdateOverlay label="Fast fertig…" progress={120} />);
    });
    const bar = document.querySelector('[role="progressbar"]');
    expect(bar?.getAttribute('aria-valuenow')).toBe('100');
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('100%');
  });

  it('rendert Abbrechen-Button wenn onDismiss übergeben wird und reagiert auf Klick', () => {
    const handleDismiss = vi.fn();
    act(() => {
      root.render(
        <UpdateOverlay
          title="App-Aktualisierung (v1.17.3)"
          label="Neue Version wird aktiviert..."
          progress={95}
          onDismiss={handleDismiss}
        />
      );
    });
    const dialog = document.querySelector('[role="alertdialog"]');
    expect(dialog?.textContent).toContain('Im Hintergrund fortsetzen / Abbrechen');
    const button = dialog?.querySelector('button');
    expect(button).not.toBeNull();
    act(() => {
      button?.click();
    });
    expect(handleDismiss).toHaveBeenCalledTimes(1);
  });
});
