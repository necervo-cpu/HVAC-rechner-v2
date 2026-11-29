import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CompareBar, GaugeBar, LineChart } from './index';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('SVG-Charts', () => {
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

  const points = [0, 1, 2, 3, 4].map((x) => ({ x, y: x * x }));

  it('LineChart: Hauptkurve in Akzent, 2,5 px, Marker mit Beschriftung', () => {
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Test"
          series={[{ points }]}
          markers={[{ x: 2, y: 4, label: '4 K' }]}
        />
      )
    );
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('preserveAspectRatio')).toBe('xMidYMid meet');
    expect(svg.getAttribute('role')).toBe('img');
    const main = [...svg.querySelectorAll('path')].find(
      (p) => p.getAttribute('stroke') === 'var(--accent)'
    )!;
    expect(main.getAttribute('stroke-width')).toBe('2.5');
    expect(main.getAttribute('d')).toMatch(/^M/);
    expect(svg.querySelector('[data-marker]')).not.toBeNull();
    expect(svg.textContent).toContain('4 K');
  });

  it('LineChart: x-Achse reicht exakt von der ersten bis zur letzten Kurvenposition', () => {
    const pts = [0.3, 0.7, 1.1, 1.7].map((x) => ({ x, y: x * 10 }));
    act(() => root.render(<LineChart ariaLabel="Test" series={[{ points: pts }]} />));
    const main = [...container.querySelectorAll('path')].find(
      (p) => p.getAttribute('stroke') === 'var(--accent)'
    )!;
    const d = main.getAttribute('d')!;
    const xs = [...d.matchAll(/[ML]([\d.]+) /g)].map((m) => Number(m[1]));
    expect(xs[0]).toBeCloseTo(0, 1); // linker Rand der Karte (edge-to-edge)
    expect(xs[xs.length - 1]).toBeCloseTo(320, 1); // rechter Rand (edge-to-edge)
  });

  it('LineChart: xDomain und yDomain legen die Achsen fest, Kurven werden geclippt', () => {
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Test"
          series={[{ points: [1, 2, 4].map((x) => ({ x, y: 10 / x })) }]}
          xDomain={[1, 4]}
          yDomain={[0, 5]}
        />
      )
    );
    expect(container.querySelector('clipPath rect')).not.toBeNull();
    const group = container.querySelector('g[clip-path]');
    expect(group).not.toBeNull();
  });

  it('LineChart: Marker-Label hat Hintergrund-Pill und liegt innerhalb der Zeichenfläche', () => {
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Test"
          series={[{ points }]}
          markers={[{ x: 4, y: 16, label: '16,0 m³/h' }]}
        />
      )
    );
    const rect = container.querySelector('[data-marker] rect')!;
    expect(rect.getAttribute('rx')).toBe('4');
    expect(rect.getAttribute('fill-opacity')).toBe('0.85');
    const x = Number(rect.getAttribute('x'));
    const w = Number(rect.getAttribute('width'));
    expect(x).toBeGreaterThanOrEqual(8);
    expect(x + w).toBeLessThanOrEqual(320 - 8);
  });

  it('LineChart: zweite Kurve gestrichelt in Neutral', () => {
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Test"
          series={[{ points }, { points: points.map((p) => ({ x: p.x, y: p.y + 1 })) }]}
        />
      )
    );
    const dashed = container.querySelector('path[stroke-dasharray]')!;
    expect(dashed.getAttribute('stroke')).toBe('var(--text-tertiary)');
  });

  it('LineChart: Marker außerhalb des Bereichs wird nicht gezeichnet', () => {
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Test"
          series={[{ points }]}
          markers={[
            { x: 2, y: 4 },
            { x: NaN, y: 1 },
          ]}
        />
      )
    );
    expect(container.querySelectorAll('[data-marker]')).toHaveLength(1);
  });

  it('LineChart: leere Serie rendert nichts, logarithmische Achse zeigt Zehnerpotenzen', () => {
    act(() => root.render(<LineChart ariaLabel="Leer" series={[{ points: [] }]} />));
    expect(container.querySelector('svg')).toBeNull();
    act(() =>
      root.render(
        <LineChart
          ariaLabel="Log"
          yLog
          series={[
            {
              points: [
                { x: 0, y: 100 },
                { x: 10, y: 10000 },
              ],
            },
          ]}
        />
      )
    );
    expect(container.querySelector('svg')!.textContent).toContain('1000');
  });

  it('LineChart: Marker ohne CSS-Übergang', () => {
    act(() =>
      root.render(<LineChart ariaLabel="Test" series={[{ points }]} markers={[{ x: 1, y: 1 }]} />)
    );
    expect(container.innerHTML).not.toContain('transition');
  });

  it('GaugeBar: Marker steht proportional, ohne Übergang, Zonen in Ampelfarben', () => {
    act(() =>
      root.render(
        <GaugeBar
          label="Spannungsfall"
          unit="%"
          value={2}
          min={0}
          max={8}
          zones={[
            { to: 3, tone: 'ok' },
            { to: 5, tone: 'warn' },
            { to: 8, tone: 'critical' },
          ]}
        />
      )
    );
    const marker = container.querySelector<HTMLElement>('[data-marker]')!;
    expect(marker.style.left).toBe('25%');
    expect(marker.className).toContain('transition-none');
    const zones = [...container.querySelectorAll<HTMLElement>('[data-zone]')];
    expect(zones.map((z) => z.dataset.zone)).toEqual(['ok', 'warn', 'critical']);
    expect(zones[0].style.width).toBe('37.5%');
    expect(container.querySelector('[role="meter"]')!.getAttribute('aria-valuenow')).toBe('2');
    expect(container.textContent).toContain('2 %');
  });

  it('GaugeBar: Wert außerhalb wird am Rand begrenzt', () => {
    act(() =>
      root.render(
        <GaugeBar
          label="x"
          value={99}
          min={0}
          max={10}
          zones={[
            { to: 5, tone: 'ok' },
            { to: 10, tone: 'critical' },
          ]}
        />
      )
    );
    expect(container.querySelector<HTMLElement>('[data-marker]')!.style.left).toBe('100%');
  });

  it('GaugeBar: Grenzbeschriftungen aus den Zonen (0, 3, 5, 8)', () => {
    act(() =>
      root.render(
        <GaugeBar
          label="x"
          value={1}
          min={0}
          max={8}
          zones={[
            { to: 3, tone: 'ok' },
            { to: 5, tone: 'warn' },
            { to: 8, tone: 'critical' },
          ]}
        />
      )
    );
    const labels = [...container.querySelectorAll('span.absolute')].map((s) => s.textContent);
    expect(labels).toEqual(['0', '3', '5', '8']);
  });

  it('CompareBar: größerer Balken füllt 100 %, kleiner proportional, Anzeige ohne Umbruch', () => {
    act(() =>
      root.render(
        <CompareBar
          ariaLabel="Vergleich"
          items={[
            { label: 'Alt', value: 6.26, display: '6,26 t' },
            { label: 'Neu', value: 1.69, display: '1,69 t' },
          ]}
        />
      )
    );
    const bars = [...container.querySelectorAll<HTMLElement>('[data-bar]')];
    expect(bars[0].style.width).toBe('100%');
    expect(parseFloat(bars[1].style.width)).toBeCloseTo(27, 0);
    expect(bars[0].className).toContain('transition-none');
    const display = container.querySelector('.tabular-nums')!;
    expect(display.className).toContain('whitespace-nowrap');
    expect(container.textContent).toContain('6,26 t');
  });

  it('CompareBar: beide Werte 0 ergibt leere Balken ohne NaN', () => {
    act(() =>
      root.render(
        <CompareBar
          ariaLabel="x"
          items={[
            { label: 'A', value: 0, display: '0' },
            { label: 'B', value: 0, display: '0' },
          ]}
        />
      )
    );
    expect(container.innerHTML).not.toContain('NaN');
    expect(container.querySelector<HTMLElement>('[data-bar]')!.style.width).toBe('0%');
  });
});
