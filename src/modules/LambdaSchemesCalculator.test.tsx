import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  COPAR_SCHEMES,
  LAMBDA_SCHEMES,
  LambdaSchemesCalculator,
  SOURCE_COPAR,
  SOURCE_LAMBDA,
} from './LambdaSchemesCalculator';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Schema catalogs and image files', () => {
  it('covers all 14 official Lambda schemes (9 standard, 5 special)', () => {
    expect(LAMBDA_SCHEMES).toHaveLength(14);

    const standardIds = LAMBDA_SCHEMES.filter((s) => s.type === 'standard').map((s) => s.id);
    expect(standardIds).toEqual([
      '111_000',
      '112_000',
      '114_000',
      '121_000',
      '122_000',
      '123_000',
      '131_000',
      '132_000',
      '133_000',
    ]);

    const specialIds = LAMBDA_SCHEMES.filter((s) => s.type === 'special').map((s) => s.id);
    expect(specialIds).toEqual(['222_000', '312_000', '122_030', '132_300', 'ECO_SPEICHER']);
  });

  it('covers all 5 official Copar schemes', () => {
    expect(COPAR_SCHEMES).toHaveLength(5);
    const coparIds = COPAR_SCHEMES.map((s) => s.id);
    expect(coparIds).toEqual([
      'copar-1hk',
      'copar-2hk',
      'copar-2hk-tubra',
      'copar-solar-ww',
      'copar-solar-ww-hz',
    ]);
  });

  it('verifies all 19 schema image files exist in public/schemen and have valid non-zero size', () => {
    const publicDir = path.resolve(__dirname, '../../public/schemen');

    // 14 Lambda images
    for (const s of LAMBDA_SCHEMES) {
      const imgPath = path.join(publicDir, 'lambda', `${s.id}.webp`);
      expect(fs.existsSync(imgPath), `File not found: ${imgPath}`).toBe(true);
      const stat = fs.statSync(imgPath);
      expect(stat.size).toBeGreaterThan(10_000);
    }

    // 5 Copar images
    for (const s of COPAR_SCHEMES) {
      const imgPath = path.join(publicDir, 'copar', `${s.id}.webp`);
      expect(fs.existsSync(imgPath), `File not found: ${imgPath}`).toBe(true);
      const stat = fs.statSync(imgPath);
      expect(stat.size).toBeGreaterThan(10_000);
    }
  });

  it('contains mandatory R290 and sensor guidance for all Copar schemes', () => {
    for (const scheme of COPAR_SCHEMES) {
      // R290 warning
      const r290Note = scheme.notes.find(
        (n) => n.includes('R290') && n.includes('keine automatischen Entlüfter')
      );
      expect(r290Note).toBeDefined();

      // Sensor guidance
      const sensorNote = scheme.notes.find(
        (n) => n.includes('X35') && n.includes('X36') && n.includes('X31')
      );
      expect(sensorNote).toBeDefined();

      // Mastermodul guidance
      const mastermodulNote = scheme.notes.find((n) => n.includes('Mastermodul'));
      expect(mastermodulNote).toBeDefined();

      // Terminals
      expect(scheme.terminals.sensors.some((s) => s.includes('X35'))).toBe(true);
      expect(scheme.terminals.sensors.some((s) => s.includes('X36'))).toBe(true);
      expect(scheme.terminals.sensors.some((s) => s.includes('X31'))).toBe(true);
      expect(scheme.terminals.sensors.some((s) => s.includes('Mastermodul'))).toBe(true);
    }
  });
});

describe('LambdaSchemesCalculator Component', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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

  it('renders with Lambda tab active and shows all 14 Lambda schemes', () => {
    act(() => {
      root.render(<LambdaSchemesCalculator />);
    });

    const select = container.querySelector('#schemeSelect') as HTMLSelectElement;
    expect(select).not.toBeNull();
    expect(select.options).toHaveLength(14);

    // Initial scheme is 112_000
    const img = container.querySelector('img') as HTMLImageElement;
    expect(img.src).toContain('schemen/lambda/112_000.webp');
    expect(container.textContent).toContain(SOURCE_LAMBDA);

    // Change to 131_000
    act(() => {
      select.value = '131_000';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(img.src).toContain('schemen/lambda/131_000.webp');
    const statusPill = container.querySelector('.status-pill');
    expect(statusPill?.textContent).toContain('Nicht für Heizkörper geeignet!');
  });

  it('switches between Lambda and Copar tabs via SegmentedControl', () => {
    act(() => {
      root.render(<LambdaSchemesCalculator />);
    });

    // Find SegmentedControl buttons
    const buttons = container.querySelectorAll('.segmented-control button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('Lambda Prinzipschema');
    expect(buttons[1].textContent).toContain('Lambda & Copar');

    // Switch to Copar
    act(() => {
      (buttons[1] as HTMLButtonElement).click();
    });

    // In Copar tab, scheme select should contain the 5 Copar schemes
    const select = container.querySelector('#schemeSelect') as HTMLSelectElement;
    expect(select.options).toHaveLength(5);

    const img = container.querySelector('img') as HTMLImageElement;
    expect(img.src).toContain('schemen/copar/');

    // Check Copar source
    expect(container.textContent).toContain(SOURCE_COPAR);

    // Check R290 warning in notes
    expect(container.textContent).toContain(
      'Bei Anlagen mit R290 dürfen im Gebäude keine automatischen Entlüfter verbaut werden!'
    );
    expect(container.textContent).toContain('Fühler Mastermodul');

    // Select another Copar scheme
    act(() => {
      select.value = 'copar-2hk-tubra';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(img.src).toContain('schemen/copar/copar-2hk-tubra.webp');
    expect(container.textContent).toContain('Tubra');
  });

  it('opens and closes the In-App fullscreen Lightbox with zoom controls', () => {
    const appRoot = document.createElement('div');
    appRoot.id = 'root';
    document.body.appendChild(appRoot);

    try {
      act(() => {
        root.render(<LambdaSchemesCalculator />);
      });

      // Lightbox should not be in document initially
      expect(document.querySelector('[role="dialog"]')).toBeNull();

      // Click on "Schema groß anzeigen" button
      const openBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Schema groß anzeigen')
      );
      expect(openBtn).toBeDefined();

      act(() => {
        openBtn!.click();
      });

      // Dialog is open and rendered via portal directly on document.body while #root is hidden
      const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.parentElement).toBe(document.body);
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      expect(appRoot.style.visibility).toBe('hidden');
      expect(appRoot.getAttribute('aria-hidden')).toBe('true');

      // Zoom controls exist in dialog
      const zoomInBtn = dialog.querySelector('button[aria-label="Vergrößern"]') as HTMLButtonElement;
      const zoomOutBtn = dialog.querySelector(
        'button[aria-label="Verkleinern"]'
      ) as HTMLButtonElement;
      const resetBtn = dialog.querySelector(
        'button[aria-label="Zoom zurücksetzen"]'
      ) as HTMLButtonElement;
      expect(zoomInBtn).not.toBeNull();
      expect(zoomOutBtn).not.toBeNull();
      expect(resetBtn).not.toBeNull();

      // Initial zoom is 100%
      expect(resetBtn.textContent).toContain('100%');

      // Click zoom in
      act(() => {
        zoomInBtn.click();
      });
      expect(resetBtn.textContent).toContain('150%');

      // Click zoom out
      act(() => {
        zoomOutBtn.click();
      });
      expect(resetBtn.textContent).toContain('100%');

      // Close via X button
      const closeBtn = dialog.querySelector(
        'button[aria-label="Vollbild schließen"]'
      ) as HTMLButtonElement;
      expect(closeBtn).not.toBeNull();

      act(() => {
        closeBtn.click();
      });

      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(appRoot.style.visibility).toBe('');
      expect(appRoot.getAttribute('aria-hidden')).toBeNull();

      // Open again via clicking the preview image container
      const previewContainer = container.querySelector('[role="button"]') as HTMLElement;
      act(() => {
        previewContainer.click();
      });
      expect(document.querySelector('[role="dialog"]')).not.toBeNull();
      expect(appRoot.style.visibility).toBe('hidden');

      // Close via ESC key
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(appRoot.style.visibility).toBe('');
      expect(appRoot.getAttribute('aria-hidden')).toBeNull();
    } finally {
      appRoot.remove();
    }
  });

  it('calculates buffer volume and boiler surface accurately in Lambda mode', () => {
    act(() => {
      root.render(<LambdaSchemesCalculator />);
    });

    const select = container.querySelector('#schemeSelect') as HTMLSelectElement;

    // 112_000 with 13 kW -> 13 * 6.4 = 83.2 -> 83 l
    act(() => {
      select.value = '112_000';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const primaryValue = container.querySelector('.numeric');
    expect(primaryValue?.textContent).toBe('83 l');

    // 222_000 (2er Kaskade) with 13 kW -> 13 * 2 * 4.6 = 119.6 -> 120 l
    act(() => {
      select.value = '222_000';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(primaryValue?.textContent).toBe('120 l');
  });

  it('renders all 5 Copar schemes with clean, non-overflowing detail items', () => {
    act(() => {
      root.render(<LambdaSchemesCalculator />);
    });

    // Switch to Copar tab
    const buttons = container.querySelectorAll('.segmented-control button');
    act(() => {
      (buttons[1] as HTMLButtonElement).click();
    });

    const select = container.querySelector('#schemeSelect') as HTMLSelectElement;
    expect(select).not.toBeNull();

    for (const copar of COPAR_SCHEMES) {
      act(() => {
        select.value = copar.id;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });

      // Check preview image
      const img = container.querySelector('img') as HTMLImageElement;
      expect(img.src).toContain(`schemen/copar/${copar.id}.webp`);

      // Check ResultCard rows
      const rows = container.querySelectorAll('.mt-4 > div');
      expect(rows.length).toBe(4);

      // Verify each row has responsive wrap classes
      for (const row of Array.from(rows)) {
        expect(row.className).toContain('flex-col');
        expect(row.className).toContain('sm:flex-row');
        const valSpan = row.querySelector('.numeric');
        expect(valSpan?.className).toContain('break-words');
        expect(valSpan?.className).toContain('whitespace-normal');
      }

      // Verify specific values exist in card
      expect(container.textContent).toContain(copar.circuitsText);
      expect(container.textContent).toContain(copar.solarPvText);
    }
  });
});
