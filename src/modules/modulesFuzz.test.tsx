import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, Suspense } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MODULES } from './registry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Modules Edge-Case and Fuzzing Audit', () => {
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

  const testValues = ['', '0', '-5', 'abc', '99999999', '1e20', '-99999999'];

  for (const mod of MODULES) {
    it(`${mod.id}: handles empty, zero, negative, and invalid inputs gracefully`, async () => {
      const Component = mod.component;
      await act(async () => {
        root.render(
          <Suspense fallback={null}>
            <Component />
          </Suspense>
        );
      });
      for (let i = 0; i < 50; i++) {
        if (container.querySelector('h1')) break;
        await act(async () => {
          await new Promise((r) => setTimeout(r, 10));
        });
      }

      // Check all input elements
      const inputs = Array.from(
        container.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"])')
      ) as HTMLInputElement[];

      for (const val of testValues) {
        for (const input of inputs) {
          act(() => {
            // Trigger input change
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
              window.HTMLInputElement.prototype,
              'value'
            )?.set;
            if (nativeInputValueSetter) {
              nativeInputValueSetter.call(input, val);
            } else {
              input.value = val;
            }
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
          });
        }

        const text = container.textContent ?? '';
        // No literal NaN or undefined or Infinity in user-visible output
        expect(text).not.toContain('NaN');
        expect(text).not.toContain('undefined');
        expect(text).not.toContain('Infinity');
      }
    });
  }
});
