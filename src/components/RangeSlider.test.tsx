import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RangeSlider } from './RangeSlider';

// Enable React act environment in jsdom
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('RangeSlider Component', () => {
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

  it('renders min and max labels with unit', () => {
    act(() => {
      root.render(
        <RangeSlider value="30" onChange={() => {}} min={1} max={100} step={1} unit="m" />
      );
    });

    expect(container.textContent).toContain('1 m');
    expect(container.textContent).toContain('100 m');
  });

  it('clamps slider input position when value exceeds max without clipping value', () => {
    const handleChange = vi.fn();
    act(() => {
      root.render(
        <RangeSlider value="150" onChange={handleChange} min={1} max={100} step={1} unit="m" />
      );
    });

    const input = container.querySelector('input[type="range"]') as HTMLInputElement;
    expect(input).toBeDefined();
    expect(input.value).toBe('100'); // Clamped at boundary
    expect(handleChange).not.toHaveBeenCalled(); // Original 150 value was not overridden
  });

  it('clamps slider input position when value is below min without clipping value', () => {
    const handleChange = vi.fn();
    act(() => {
      root.render(
        <RangeSlider value="-10" onChange={handleChange} min={0} max={100} step={1} unit="m" />
      );
    });

    const input = container.querySelector('input[type="range"]') as HTMLInputElement;
    expect(input).toBeDefined();
    expect(input.value).toBe('0');
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('calls onChange with new string value when user changes slider', () => {
    const handleChange = vi.fn();
    act(() => {
      root.render(
        <RangeSlider value="20" onChange={handleChange} min={0} max={100} step={5} unit="m" />
      );
    });

    const input = container.querySelector('input[type="range"]') as HTMLInputElement;
    act(() => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      nativeSetter?.call(input, '45');
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(handleChange).toHaveBeenCalledWith('45');
  });

  it('stops touch propagation to prevent triggering swipe back gesture', () => {
    act(() => {
      root.render(<RangeSlider value="20" onChange={() => {}} min={0} max={100} />);
    });

    const sliderContainer = container.querySelector('.range-slider-container');
    expect(sliderContainer).toBeDefined();

    const touchStartEvent = new Event('touchstart', { bubbles: true });
    const stopPropagationSpy = vi.spyOn(touchStartEvent, 'stopPropagation');
    sliderContainer?.dispatchEvent(touchStartEvent);
    expect(stopPropagationSpy).toHaveBeenCalled();
  });
});
