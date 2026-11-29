import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ResultCard, formatResultText } from './ResultCard';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('ResultCard formatResultText', () => {
  it('formats title, primary value and unit correctly', () => {
    const text = formatResultText({
      title: 'Heizleistung',
      primaryLabel: 'Leistung',
      primaryValue: '8.6',
      primaryUnit: 'kW',
    });
    expect(text).toBe('Heizleistung\nLeistung: 8.6 kW');
  });

  it('prefers moduleName over title when both are present', () => {
    const text = formatResultText({
      moduleName: 'Heizungs-Rechner',
      title: 'Ergebnis',
      primaryLabel: 'Leistung',
      primaryValue: '12',
      primaryUnit: 'kW',
    });
    expect(text.startsWith('Heizungs-Rechner')).toBe(true);
  });

  it('includes detail rows as bullet points and status warning with ⚠', () => {
    const text = formatResultText({
      title: 'Kabel-Dimensionierung',
      primaryLabel: 'Querschnitt',
      primaryValue: '2.5',
      primaryUnit: 'mm²',
      items: [
        { label: 'Spannungsfall', value: '1.8', unit: '%' },
        { label: 'Strom', value: '16', unit: 'A' },
      ],
      status: {
        label: 'Auslegung im zulässigen Bereich',
        tone: 'ok',
      },
    });

    const expected = [
      'Kabel-Dimensionierung',
      'Querschnitt: 2.5 mm²',
      '• Spannungsfall: 1.8 %',
      '• Strom: 16 A',
      '⚠ Auslegung im zulässigen Bereich',
    ].join('\n');

    expect(text).toBe(expected);
  });
});

describe('ResultCard Component Share', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.restoreAllMocks();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders share button when results exist and copies to clipboard with check feedback', async () => {
    const mockWriteText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, 'navigator', {
      value: {
        clipboard: {
          writeText: mockWriteText,
        },
      },
      writable: true,
      configurable: true,
    });

    act(() => {
      root.render(
        <ResultCard
          title="Heizleistung"
          primaryLabel="Wärmeleistung"
          primaryValue="8.6"
          primaryUnit="kW"
        />
      );
    });

    const shareBtn = container.querySelector(
      'button[aria-label="Ergebnis teilen"]'
    ) as HTMLButtonElement | null;
    expect(shareBtn).not.toBeNull();

    await act(async () => {
      shareBtn?.click();
    });

    expect(mockWriteText).toHaveBeenCalledWith('Heizleistung\nWärmeleistung: 8.6 kW');

    // After click, label switches to "Ergebnis kopiert"
    const copiedBtn = container.querySelector('button[aria-label="Ergebnis kopiert"]');
    expect(copiedBtn).not.toBeNull();
  });

  it('does not render share button when emptyText is provided', () => {
    act(() => {
      root.render(
        <ResultCard
          title="Heizleistung"
          primaryLabel="Wärmeleistung"
          primaryValue="0"
          emptyText="Bitte Werte eingeben"
        />
      );
    });

    const shareBtn = container.querySelector('button[aria-label="Ergebnis teilen"]');
    expect(shareBtn).toBeNull();
  });

  it('renders status pill below header row in its own container', () => {
    act(() => {
      root.render(
        <ResultCard
          title="131_000 · Direktkreis mit Hygienespeicher"
          primaryLabel="Empfohlenes Puffervolumen"
          primaryValue="500"
          primaryUnit="l"
          status={{
            label: 'Nicht für Heizkörper geeignet!',
            tone: 'warn',
          }}
        />
      );
    });

    const statusPill = container.querySelector('.status-pill');
    expect(statusPill).not.toBeNull();
    expect(statusPill?.textContent).toBe('Nicht für Heizkörper geeignet!');
    expect(statusPill?.parentElement?.className).toContain('mt-2');
  });

  it('renders secondary items with responsive flex-col and break-words for long values', () => {
    act(() => {
      root.render(
        <ResultCard
          primaryLabel="Copar Speicher"
          primaryValue="1000 l"
          items={[
            {
              label: 'Heizkreise',
              value: '2 Kreise: EG (FBH gemischt 35/28 °C) + OG (HK 45/40 °C)',
            },
            {
              label: 'Kältemittel',
              value: 'R290 (Keine autom. Entlüfter im Gebäude!)',
            },
          ]}
        />
      );
    });

    const rows = container.querySelectorAll('.mt-4 > div');
    expect(rows.length).toBe(2);

    for (const row of Array.from(rows)) {
      expect(row.className).toContain('flex-col');
      expect(row.className).toContain('sm:flex-row');

      const label = row.querySelector('span:first-child');
      expect(label?.className).toContain('text-[var(--text-secondary)]');
      expect(label?.className).toContain('sm:shrink-0');

      const val = row.querySelector('span.numeric');
      expect(val?.className).toContain('break-words');
      expect(val?.className).toContain('whitespace-normal');
      expect(val?.className).not.toContain('whitespace-nowrap');
    }
  });
});
