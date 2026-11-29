import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RangeSlider } from './RangeSlider';
import { FLOW_M3H_SCALE } from '../lib/steppedScale';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('RangeSlider mit gestufter Skala', () => {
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

  function render(value: string, onChange: (v: string) => void = () => {}) {
    act(() => {
      root.render(
        <RangeSlider
          value={value}
          onChange={onChange}
          scale={FLOW_M3H_SCALE}
          unit="m³/h"
          minLabel="50 m³/h"
          maxLabel="20.000 m³/h"
        />
      );
    });
    return container.querySelector('input[type="range"]') as HTMLInputElement;
  }

  function dragTo(input: HTMLInputElement, position: string) {
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      setter?.call(input, position);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  it('nutzt den Schrittindex als Reglerposition (0 … 127)', () => {
    const input = render('50');
    expect(input.min).toBe('0');
    expect(input.max).toBe('127');
    expect(input.step).toBe('1');
    expect(input.value).toBe('0');
    expect(container.textContent).toContain('50 m³/h');
    expect(container.textContent).toContain('20.000 m³/h');
  });

  it('liefert beim Ziehen den echten Wert statt der Position', () => {
    const onChange = vi.fn();
    const input = render('180', onChange);
    dragTo(input, '45');
    expect(onChange).toHaveBeenLastCalledWith('500');
    dragTo(input, '76');
    expect(onChange).toHaveBeenLastCalledWith('2250');
    dragTo(input, '127');
    expect(onChange).toHaveBeenLastCalledWith('20000');
  });

  it('setzt den Regler auf die zum Wert gehörende Position', () => {
    expect(render('500').value).toBe('45');
    expect(render('2000').value).toBe('75');
    expect(render('20000').value).toBe('127');
  });

  it('klemmt Werte über 20.000 nur optisch, der Text bleibt unverändert', () => {
    const input = render('25000');
    expect(input.value).toBe('127');
  });

  it('die Füllung hat keine Transition und endet an der Anfasser-Mitte', () => {
    render('500');
    const fill = container.querySelector('.transition-none') as HTMLElement;
    expect(fill).not.toBeNull();
    // jsdom normalisiert calc(14px + (100% - 28px) · 45/127) zu „35,43 % + 4,08 px“
    expect(fill.style.width).toContain('35.43');
  });
});
