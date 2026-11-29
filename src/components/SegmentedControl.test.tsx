import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SegmentedControl } from './SegmentedControl';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('SegmentedControl', () => {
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

  it('positioniert die Sliding Pill exakt ohne Gap-Versatz und unterstützt Pfeiltasten', () => {
    const onChange = vi.fn();
    act(() => {
      root.render(
        <SegmentedControl
          ariaLabel="Fühlertyp"
          value="b"
          onChange={onChange}
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
            { value: 'c', label: 'C' },
          ]}
        />
      );
    });

    const tablist = container.querySelector('[role="tablist"]') as HTMLElement;
    expect(tablist.className).not.toContain('flex ');
    const pill = tablist.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(pill.style.width).toMatch(/calc\((33\.3333% - 2\.66667px|\(100% - 8px\) \/ 3)\)/);
    expect(pill.style.transform).toBe('translateX(100%)');

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, 0, -1]);

    act(() => {
      tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(onChange).toHaveBeenCalledWith('c');

    act(() => {
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith('c');
  });
});
