/**
 * Modul: Dual-Theme Initialisierung & Steuerung (theme-init.ts)
 * Standard: Dark Mode ('dark'), unterstützt 'dark' | 'light' | 'system'
 */

export type ThemeSetting = 'system' | 'light' | 'dark';
export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'ag-theme';

export function isValidThemeSetting(value: unknown): value is ThemeSetting {
  return value === 'system' || value === 'dark' || value === 'light';
}

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'light';
}

/**
 * Liest die gespeicherte Theme-Einstellung; ohne Auswahl gilt Standard 'dark'.
 */
export function getStoredThemeSetting(): ThemeSetting {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeSetting(saved)) {
      return saved;
    }
  } catch {
    // Fallback bei blockiertem Storage
  }
  return 'dark';
}

/**
 * Ermittelt das aktive Theme ('dark' oder 'light') anhand der Einstellung.
 * Ohne gespeicherte Auswahl gilt 'dark'; nur bei 'system' greift matchMedia.
 */
export function resolveEffectiveTheme(setting?: ThemeSetting): ThemeMode {
  const chosen = setting ?? getStoredThemeSetting();

  if (chosen === 'dark' || chosen === 'light') {
    return chosen;
  }

  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }

  return 'dark';
}

export function resolveInitialTheme(): ThemeMode {
  return resolveEffectiveTheme();
}

/**
 * Setzt data-theme auf <html> und synchronisiert meta[name="theme-color"].
 */
export function applyTheme(theme: ThemeMode, iconElement?: HTMLElement | null): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);

    const themeColor = theme === 'dark' ? '#0B0C0E' : '#F2F2F7';
    const themeMetas = document.querySelectorAll('meta[name="theme-color"]');
    if (themeMetas.length > 0) {
      themeMetas.forEach((m) => m.setAttribute('content', themeColor));
    } else {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = themeColor;
      document.head.appendChild(meta);
    }
  }

  if (iconElement) {
    iconElement.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
  }
}

/**
 * Ändert die Theme-Einstellung ('system' | 'light' | 'dark') und wendet sie an.
 */
export function setThemeSetting(setting: ThemeSetting): ThemeMode {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, setting);
  } catch {
    // Storage blockiert
  }

  const effective = resolveEffectiveTheme(setting);
  applyTheme(effective);
  return effective;
}

/**
 * Manueller Schnell-Umschalter zwischen Dark und Light Mode.
 */
export function toggleTheme(iconElement?: HTMLElement | null): ThemeMode {
  const current: ThemeMode =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';

  const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
  setThemeSetting(next);

  if (iconElement) {
    iconElement.textContent = next === 'dark' ? 'light_mode' : 'dark_mode';
  }

  return next;
}

/**
 * Initialisiert das Theme und bindet den System-Präferenz-Listener mit Cleanup ein.
 */
export function initThemeSystem(
  iconElement?: HTMLElement | null,
  onChange?: (theme: ThemeMode) => void
): { theme: ThemeMode; cleanup: () => void } {
  const initial = resolveInitialTheme();
  applyTheme(initial, iconElement);

  let cleanup = () => {};
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const systemMedia = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = (event: MediaQueryListEvent) => {
      const setting = getStoredThemeSetting();
      if (setting === 'system') {
        const autoTheme: ThemeMode = event.matches ? 'light' : 'dark';
        applyTheme(autoTheme, iconElement);
        onChange?.(autoTheme);
      }
    };
    systemMedia.addEventListener('change', handleChange);
    cleanup = () => systemMedia.removeEventListener('change', handleChange);
  }

  return { theme: initial, cleanup };
}

if (typeof document !== 'undefined') {
  applyTheme(resolveInitialTheme());
}
