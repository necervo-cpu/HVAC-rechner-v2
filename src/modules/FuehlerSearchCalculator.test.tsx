import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  FuehlerSearchCalculator,
  FuehlerFroelingCalculator,
  FuehlerBroetjeCalculator,
  FuehlerLambdaCalculator,
  FuehlerBoschCalculator,
} from './FuehlerSearchCalculator';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function setNativeValue(element: HTMLInputElement, value: string) {
  const valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;

  if (prototypeValueSetter && valueSetter !== prototypeValueSetter) {
    prototypeValueSetter.call(element, value);
  } else if (valueSetter) {
    valueSetter.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('FuehlerSearchCalculator Component', () => {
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

  it('rendert den Modulkopf, das Suchfeld und das Hersteller-Dropdown', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const h1 = container.querySelector('h1');
    expect(h1?.textContent).toContain('Temperaturfühler nach Hersteller & Regler');
    const input = container.querySelector('input[type="search"]');
    expect(input).not.toBeNull();
    const select = container.querySelector('select') as HTMLSelectElement;
    expect(select).not.toBeNull();
    expect(Array.from(select.options).map((o) => o.value)).toEqual([
      'all',
      'froeling',
      'broetje',
      'lambda',
      'bosch',
    ]);
  });

  it('Hersteller-Dropdown filtert die Gesamtsuche auf einen Hersteller', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const select = container.querySelector('select') as HTMLSelectElement;
    act(() => {
      select.value = 'lambda';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.querySelector('#heading-lambda')).not.toBeNull();
    expect(container.querySelector('#heading-froeling')).toBeNull();
    expect(container.querySelector('#heading-bosch')).toBeNull();
  });

  it('zeigt standardmäßig alle 89 Fühler an', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    expect(container.textContent).toContain('89 Fühler gefunden');
    expect(container.querySelector('#heading-froeling')).not.toBeNull();
    expect(container.querySelector('#heading-broetje')).not.toBeNull();
    expect(container.querySelector('#heading-lambda')).not.toBeNull();
    expect(container.querySelector('#heading-bosch')).not.toBeNull();
  });

  it('Suche nach „x37“ filtert auf Lambda und hebt Klemme X37 hervor', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'x37');
    });

    expect(container.textContent).toContain('Vorlauf Heizkreis 1');
    expect(container.textContent).toContain('X37');
    expect(container.querySelector('#heading-froeling')).toBeNull();
    expect(container.querySelector('#heading-lambda')).not.toBeNull();
  });

  it('Suche nach „broetje aussen“ findet QAC 34 und NEO-RWP Fühler', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'broetje aussen');
    });

    expect(container.textContent).toContain('QAC 34');
    expect(container.textContent).toContain('Außentemperaturfühler');
  });

  it('Aufklappen eines Fühlers zeigt Details, Widerstandstabelle und Quelle', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'QAC 34');
    });

    const expandBtn = container.querySelector('.expander button') as HTMLButtonElement;
    expect(expandBtn).not.toBeNull();
    expect(expandBtn.getAttribute('aria-expanded')).toBe('false');

    act(() => {
      expandBtn.click();
    });

    expect(expandBtn.getAttribute('aria-expanded')).toBe('true');
    expect(container.textContent).toContain('Widerstandstabelle');
    expect(container.textContent).toContain('Brötje Installationshandbuch WGB EVO');
  });

  it('Interpoliert Widerstand korrekt bei Eingabe (z. B. 11 244 Ω → ca. 22,5 °C)', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'Kesselvorlauffühler (Typ 36)');
    });

    const expandBtn = container.querySelector('.expander button') as HTMLButtonElement;
    act(() => {
      expandBtn.click();
    });

    const resInput = container.querySelector('input[inputmode="decimal"]') as HTMLInputElement;
    expect(resInput).not.toBeNull();

    act(() => {
      setNativeValue(resInput, '11244');
    });

    expect(container.textContent).toContain('22,5 °C');
  });

  it('Suche ohne Treffer zeigt Leermeldung und Reset-Button', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'phantasiefuehler999');
    });

    expect(container.textContent).toContain(
      'Kein Fühler gefunden. Hersteller, Kürzel oder Klemme eingeben.'
    );

    const resetBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Filter zurücksetzen')
    );
    expect(resetBtn).toBeDefined();

    act(() => {
      resetBtn!.click();
    });

    expect(container.textContent).toContain('89 Fühler gefunden');
  });

  it('Hersteller-Komponenten zeigen nur ihren Hersteller, mit Suchfeld und ohne Hersteller-Auswahl', () => {
    const faelle: [() => React.JSX.Element, string, string][] = [
      [FuehlerFroelingCalculator, 'Fröling', 'froeling'],
      [FuehlerBroetjeCalculator, 'Brötje', 'broetje'],
      [FuehlerLambdaCalculator, 'Lambda', 'lambda'],
      [FuehlerBoschCalculator, 'Bosch', 'bosch'],
    ];
    for (const [Komponente, name, id] of faelle) {
      act(() => {
        root.render(<Komponente />);
      });
      expect(container.querySelector('h1')?.textContent).toContain(name);
      expect(container.querySelector(`#heading-${id}`)).not.toBeNull();
      expect(container.querySelectorAll('section[aria-labelledby]')).toHaveLength(1);
      expect(container.querySelector('input[type="search"]')).not.toBeNull();
      expect(container.querySelector('select')).toBeNull();
      expect(container.textContent).not.toContain('Fühler gefunden');
    }
  });

  it('Suche im Herstellermodul findet nur nach Namen und zeigt „n von m Fühlern“', () => {
    act(() => {
      root.render(<FuehlerLambdaCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;

    act(() => {
      setNativeValue(input, 'puffer');
    });
    expect(container.textContent).toContain('Puffertemperatur');
    expect(container.textContent).toMatch(/\d+ von 14 Fühlern/);
    expect(container.textContent).not.toContain('Vorlauf Heizkreis 1');

    // Einbauort und Kennlinie zählen im Herstellermodul nicht: „Tauchhülse“ steht nur im Einbauort
    act(() => {
      setNativeValue(input, 'tauchhuelse');
    });
    expect(container.textContent).toContain('Kein Fühler gefunden. Fühlername, Kürzel oder Klemme');
  });

  it('Suche im Herstellermodul zeigt keine Fühler anderer Hersteller', () => {
    act(() => {
      root.render(<FuehlerBoschCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;
    act(() => {
      setNativeValue(input, 'x37');
    });
    expect(container.textContent).toContain('Kein Fühler gefunden');
    expect(container.querySelector('#heading-lambda')).toBeNull();
  });

  it('Herstellermodul: Reset behält den Hersteller', () => {
    act(() => {
      root.render(<FuehlerLambdaCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;
    act(() => {
      setNativeValue(input, 'phantasiefuehler999');
    });
    const resetBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Filter zurücksetzen')
    );
    expect(resetBtn).toBeDefined();
    act(() => {
      resetBtn!.click();
    });
    expect(container.querySelector('#heading-lambda')).not.toBeNull();
    expect((container.querySelector('input[type="search"]') as HTMLInputElement).value).toBe('');
  });

  it('Messfeld: eigene ID je Fühler, Zahl rechtsbündig und Einheit getrennt', () => {
    act(() => {
      root.render(<FuehlerSearchCalculator />);
    });
    const input = container.querySelector('input[type="search"]') as HTMLInputElement;
    act(() => {
      setNativeValue(input, 'Kesselvorlauffühler (Typ 36)');
    });
    const expandBtn = container.querySelector('.expander button') as HTMLButtonElement;
    act(() => {
      expandBtn.click();
    });
    const res = container.querySelector('input[inputmode="decimal"]') as HTMLInputElement;
    expect(res.id).not.toContain(' ');
    expect(res.className).toContain('text-right');
    const ids = Array.from(container.querySelectorAll('[id]')).map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
