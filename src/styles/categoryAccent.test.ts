/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORIES } from '../modules/registry';

const css = readFileSync(join(process.cwd(), 'src/styles/categories.css'), 'utf-8');
const tokensCss = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf-8');

/** Liest den Regelblock zu einem exakten Selektor aus categories.css. */
function getBlock(selector: string): string | null {
  const pattern = selector.replace(/\[([a-zA-Z0-9-]+)="([^"]+)"\]/g, '\\[$1=[\'"]?$2[\'"]?\\]');
  const match = new RegExp(`(?:^|\\n)${pattern} \\{([^}]*)\\}`).exec(css);
  return match ? match[1] : null;
}

function getVar(block: string, name: string): string | null {
  const match = new RegExp(`${name}:\\s*([^;]+);`).exec(block);
  return match ? match[1].trim() : null;
}

describe('Kategorie-Akzent in categories.css', () => {
  for (const cat of CATEGORIES) {
    it(`${cat.id}: Dark- und Light-Block passen zu den Registry-Farben`, () => {
      const dark = getBlock(`[data-category="${cat.id}"]`);
      const light = getBlock(`[data-theme="light"] [data-category="${cat.id}"]`);
      expect(dark, 'Dark-Block fehlt').not.toBeNull();
      expect(light, 'Light-Block fehlt').not.toBeNull();
      expect(getVar(dark!, '--accent')?.toUpperCase()).toBe(cat.color.dark.toUpperCase());
      expect(getVar(light!, '--accent')?.toUpperCase()).toBe(cat.color.light.toUpperCase());
    });

    it(`${cat.id}: setzt alle abgeleiteten Akzent-Variablen`, () => {
      const dark = getBlock(`[data-category="${cat.id}"]`)!;
      for (const name of [
        '--accent',
        '--accent-rgb',
        '--accent-soft',
        '--accent-border',
        '--accent-fg',
        '--on-accent',
        '--tonal',
        '--segmented-active-bg',
        '--segmented-active-text',
        '--segmented-active-border',
      ]) {
        expect(getVar(dark, name), `${name} fehlt`).not.toBeNull();
      }
    });
  }

  it('setzt WCAG-AA-konforme Textfarben auf Akzentflächen (Dark & Light)', () => {
    for (const id of ['elektro', 'hydraulik', 'klima', 'lueftung', 'schemen']) {
      expect(getVar(getBlock(`[data-category="${id}"]`)!, '--accent-fg')?.toUpperCase()).toBe(
        '#111113'
      );
    }
    for (const id of ['msr', 'pumpen', 'fuehler']) {
      expect(getVar(getBlock(`[data-category="${id}"]`)!, '--accent-fg')?.toUpperCase()).toBe(
        '#FFFFFF'
      );
    }
    for (const id of ['hydraulik', 'klima', 'lueftung']) {
      expect(
        getVar(getBlock(`[data-theme="light"] [data-category="${id}"]`)!, '--accent-fg')?.toUpperCase()
      ).toBe('#111113');
    }
  });

  it('lässt die Ampel-Farben unberührt', () => {
    for (const cat of CATEGORIES) {
      const block = getBlock(`[data-category="${cat.id}"]`)!;
      expect(block).not.toMatch(/--system-(green|yellow|red)/);
    }
  });

  it('Globale Standard-Variablen nutzen iOS-27 Systemblau', () => {
    expect(tokensCss).toMatch(/--accent:\s*#0A84FF;/i);
    expect(tokensCss).toMatch(/--accent:\s*#007AFF;/i);
  });
});
