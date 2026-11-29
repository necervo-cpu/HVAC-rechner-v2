import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { shareContent, getAppShareUrl, APP_SHARE_INFO } from './share';

describe('share utility', () => {
  const originalNavigator = { ...window.navigator };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      writable: true,
      configurable: true,
    });
  });

  it('provides standard app share info', () => {
    expect(APP_SHARE_INFO.title).toBe('HVAC-R Rechner');
    expect(APP_SHARE_INFO.text).toContain('Offline-Fachrechner');
    expect(getAppShareUrl()).toBeDefined();
  });

  it('calls navigator.share when available and returns shared', async () => {
    const mockShare = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, 'navigator', {
      value: {
        ...window.navigator,
        share: mockShare,
      },
      writable: true,
      configurable: true,
    });

    const result = await shareContent({
      title: 'Test',
      text: 'Description',
      url: 'https://example.com',
    });

    expect(result).toBe('shared');
    expect(mockShare).toHaveBeenCalledWith({
      title: 'Test',
      text: 'Description',
      url: 'https://example.com',
    });
  });

  it('catches AbortError silently and returns aborted', async () => {
    const abortError = new Error('Share canceled');
    abortError.name = 'AbortError';
    const mockShare = vi.fn().mockRejectedValue(abortError);

    Object.defineProperty(window, 'navigator', {
      value: {
        ...window.navigator,
        share: mockShare,
      },
      writable: true,
      configurable: true,
    });

    const result = await shareContent({
      title: 'Test',
      url: 'https://example.com',
    });

    expect(result).toBe('aborted');
  });

  it('falls back to clipboard when navigator.share throws NotAllowedError', async () => {
    const notAllowed = new Error('Permission denied');
    notAllowed.name = 'NotAllowedError';
    const mockShare = vi.fn().mockRejectedValue(notAllowed);
    const mockWriteText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(window, 'navigator', {
      value: {
        share: mockShare,
        clipboard: {
          writeText: mockWriteText,
        },
      },
      writable: true,
      configurable: true,
    });

    const result = await shareContent({
      title: 'Test',
      url: 'https://example.com',
    });

    expect(result).toBe('copied');
    expect(mockWriteText).toHaveBeenCalledWith('https://example.com');
  });

  it('falls back to clipboard when navigator.share is unavailable and returns copied', async () => {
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

    const result = await shareContent({
      title: 'Test Title',
      text: 'Test Text',
      url: 'https://example.com/hvac',
    });

    expect(result).toBe('copied');
    expect(mockWriteText).toHaveBeenCalledWith('https://example.com/hvac');
  });

  it('copies text when url is omitted in clipboard fallback', async () => {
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

    const result = await shareContent({
      text: 'Ergebnis Zeile 1\nErgebnis Zeile 2',
    });

    expect(result).toBe('copied');
    expect(mockWriteText).toHaveBeenCalledWith('Ergebnis Zeile 1\nErgebnis Zeile 2');
  });
});
