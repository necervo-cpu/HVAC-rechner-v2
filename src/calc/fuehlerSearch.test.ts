import { describe, expect, it } from 'vitest';
import { FUEHLER_DATEN } from '../data/fuehlerData';
import { interpolateTemperature, normalizeSearch, searchFuehler } from './fuehlerSearch';

describe('Fühler-Datenbestand & Integrität', () => {
  it('enthält genau 4 Hersteller, 13 Regler, 89 Fühler und 16 Kennlinien', () => {
    expect(FUEHLER_DATEN.hersteller).toHaveLength(4);

    const allRegler = FUEHLER_DATEN.hersteller.flatMap((h) => h.regler);
    expect(allRegler).toHaveLength(13);

    const allFuehler = allRegler.flatMap((r) => r.fuehler);
    expect(allFuehler).toHaveLength(89);

    const kennlinienKeys = Object.keys(FUEHLER_DATEN.kennlinien);
    expect(kennlinienKeys).toHaveLength(16);
  });

  it('kein Fühler hat unvollständige Pflichtfelder (kein undefined/NaN)', () => {
    for (const h of FUEHLER_DATEN.hersteller) {
      expect(h.id).toBeTruthy();
      expect(h.name).toBeTruthy();
      for (const r of h.regler) {
        expect(r.id).toBeTruthy();
        expect(r.name).toBeTruthy();
        expect(typeof r.aktuell).toBe('boolean');
        for (const f of r.fuehler) {
          expect(f.kuerzel).toBeDefined();
          expect(f.name).toBeTruthy();
          expect(f.klemme).toBeDefined();
          expect(f.status).toMatch(/^(belegt|offen)$/);
          expect(f.suchtext).toBeTruthy();
          if (f.kennlinie) {
            expect(FUEHLER_DATEN.kennlinien[f.kennlinie]).toBeDefined();
          }
          if (f.quelle && f.quelle !== '') {
            expect(FUEHLER_DATEN.quellen[f.quelle]).toBeDefined();
          }
        }
      }
    }
  });

  it('Referenzwerte aus den Herstellertabellen stimmen exakt', () => {
    // Brötje ISR NTC 10k: 20 °C -> 12 488 Ω
    const broetje10k = FUEHLER_DATEN.kennlinien.BROETJE_ISR_NTC10K;
    const b20 = broetje10k.werte.find((w) => w.t === 20);
    expect(b20?.ohm).toBe(12488);

    // Bosch T1: 0 °C -> 15 460 Ω
    const boschT1 = FUEHLER_DATEN.kennlinien.BOSCH_WP_T1;
    const bt0 = boschT1.werte.find((w) => w.t === 0);
    expect(bt0?.ohm).toBe(15460);

    // PT1000: 20 °C -> 1077.9 Ω
    const pt1000 = FUEHLER_DATEN.kennlinien.PT1000;
    const pt20 = pt1000.werte.find((w) => w.t === 20);
    expect(pt20?.ohm).toBe(1077.9);
  });
});

describe('Suche & Normalisierung (Abnahmekriterien)', () => {
  it('normalisiert Umlaute und Sonderzeichen („broetje“ = „brötje“, „aussen“ = „außen“)', () => {
    expect(normalizeSearch('Brötje')).toBe('broetje');
    expect(normalizeSearch('broetje')).toBe('broetje');
    expect(normalizeSearch('Außenfühler')).toBe('aussenfuehler');
    expect(normalizeSearch('aussenfuehler')).toBe('aussenfuehler');
  });

  it('„x37“ findet Lambda, Vorlauf Heizkreis 1, PT1000 als exakten Treffer', () => {
    const { herstellerResults, totalMatches } = searchFuehler(FUEHLER_DATEN, 'x37');
    expect(totalMatches).toBeGreaterThanOrEqual(1);

    const lambda = herstellerResults.find((h) => h.hersteller.id === 'lambda');
    expect(lambda).toBeDefined();

    const euL = lambda?.reglerList.find((r) => r.regler.id === 'lambda-eu-l');
    expect(euL).toBeDefined();

    const x37Item = euL?.items[0];
    expect(x37Item?.fuehler.klemme).toBe('X37');
    expect(x37Item?.fuehler.name).toBe('Vorlauf Heizkreis 1');
    expect(x37Item?.kennlinie?.name).toContain('PT1000');
    expect(x37Item?.exactMatch).toBe(true);
  });

  it('„brötje außen“ und „broetje aussen“ finden dieselben Fühler (ATF QAC 34 & NEO-RWP)', () => {
    const res1 = searchFuehler(FUEHLER_DATEN, 'brötje außen');
    const res2 = searchFuehler(FUEHLER_DATEN, 'broetje aussen');

    expect(res1.totalMatches).toBe(res2.totalMatches);
    expect(res1.totalMatches).toBeGreaterThanOrEqual(2);

    const names1 = res1.herstellerResults
      .flatMap((h) => h.reglerList)
      .flatMap((r) => r.items)
      .map((i) => i.fuehler.name);

    expect(names1.some((n) => n.includes('QAC 34'))).toBe(true);
    expect(names1.some((n) => n.includes('Außentemperaturfühler'))).toBe(true);
  });

  it('„tw1“ zeigt Bosch-Fühler mit beiden Hinweisen (TW1 mit und ohne TW2)', () => {
    const { herstellerResults } = searchFuehler(FUEHLER_DATEN, 'tw1');
    const bosch = herstellerResults.find((h) => h.hersteller.id === 'bosch');
    expect(bosch).toBeDefined();

    const ui800 = bosch?.reglerList.find((r) => r.regler.id === 'bosch-ui800-wp');
    expect(ui800).toBeDefined();

    // TW1 Fühler muss gefunden werden
    const tw1 = ui800?.items.find((i) => i.fuehler.kuerzel === 'TW1');
    expect(tw1).toBeDefined();
    expect(tw1?.fuehler.hinweis).toContain('Nur TW1 angeschlossen');

    // TW1 Kennlinienhinweis
    expect(tw1?.kennlinie?.hinweis).toContain('TW1 und TW2');
  });

  it('leere Suche liefert alle 89 Fühler', () => {
    const { totalMatches } = searchFuehler(FUEHLER_DATEN, '');
    expect(totalMatches).toBe(89);
  });
});

describe('Suche: Schreibweisen und Namen-Modus', () => {
  const klemmen = (q: string, nurNamen = false) =>
    searchFuehler(FUEHLER_DATEN, q, { nurNamen })
      .herstellerResults.flatMap((h) => h.reglerList)
      .flatMap((r) => r.items)
      .map((i) => i.fuehler.klemme);

  it('„x 37“, „X-37“ und „x37“ finden dieselbe Klemme als exakten Treffer', () => {
    for (const q of ['x 37', 'X-37', 'x37', 'X.37']) {
      const r = searchFuehler(FUEHLER_DATEN, q);
      const erster = r.herstellerResults[0]?.reglerList[0]?.items[0];
      expect(erster?.fuehler.klemme, q).toBe('X37');
      expect(erster?.exactMatch, q).toBe(true);
    }
  });

  it('Kennlinie ist durchsuchbar: „pt1000“ und „ntc 10k“ finden Fühler, „10 k“ wie „10k“', () => {
    expect(searchFuehler(FUEHLER_DATEN, 'pt1000').totalMatches).toBeGreaterThan(10);
    const a = searchFuehler(FUEHLER_DATEN, 'ntc 10k').totalMatches;
    expect(a).toBeGreaterThan(0);
    expect(searchFuehler(FUEHLER_DATEN, 'ntc 10 k').totalMatches).toBe(a);
  });

  it('Namen-Modus durchsucht nur Fühlername, Kürzel und Klemme', () => {
    // „pt1000“ steht nur in der Kennlinie, nicht im Namen
    expect(searchFuehler(FUEHLER_DATEN, 'pt1000', { nurNamen: true }).totalMatches).toBe(0);
    expect(klemmen('x37', true)).toContain('X37');
    expect(klemmen('puffer', true).length).toBeGreaterThan(0);
  });

  it('Namen-Modus bleibt innerhalb der Treffermenge der Gesamtsuche', () => {
    for (const q of ['puffer', 'aussen', 'tw1', 'vorlauf']) {
      const alle = searchFuehler(FUEHLER_DATEN, q).totalMatches;
      const namen = searchFuehler(FUEHLER_DATEN, q, { nurNamen: true }).totalMatches;
      expect(namen, q).toBeLessThanOrEqual(alle);
    }
  });

  it('leere Suche liefert im Namen-Modus ebenfalls alle 89 Fühler', () => {
    expect(searchFuehler(FUEHLER_DATEN, '  ', { nurNamen: true }).totalMatches).toBe(89);
  });
});

describe('Widerstands-Interpolation', () => {
  const broetje10k = FUEHLER_DATEN.kennlinien.BROETJE_ISR_NTC10K.werte;

  it('Brötje ISR NTC 10k: 10 000 Ω -> exakt 25,0 °C', () => {
    const res = interpolateTemperature(broetje10k, 10000);
    expect(res).not.toBeNull();
    expect(res?.temp).toBe(25);
    expect(res?.exact).toBe(true);
    expect(res?.outOfRange).toBe(false);
  });

  it('Brötje ISR NTC 10k: 11 244 Ω -> genau 22,5 °C', () => {
    const res = interpolateTemperature(broetje10k, 11244);
    expect(res).not.toBeNull();
    expect(res?.temp).toBeCloseTo(22.5, 2);
    expect(res?.exact).toBe(false);
    expect(res?.outOfRange).toBe(false);
  });

  it('Widerstand außerhalb der Tabelle markiert outOfRange', () => {
    const resHigh = interpolateTemperature(broetje10k, 999999);
    expect(resHigh?.outOfRange).toBe(true);

    const resLow = interpolateTemperature(broetje10k, 10);
    expect(resLow?.outOfRange).toBe(true);
  });

  it('PT1000 ansteigende Kennlinie interpoliert korrekt', () => {
    const ptValues = FUEHLER_DATEN.kennlinien.PT1000.werte;
    // 0 °C = 1000 Ω, 5 °C = 1019.5 Ω
    // Mitte = 1009.75 Ω -> 2.5 °C
    const res = interpolateTemperature(ptValues, 1009.75);
    expect(res).not.toBeNull();
    expect(res?.temp).toBeCloseTo(2.5, 2);
  });

  it('Infinity als Messwert ergibt null statt outOfRange mit NaN', () => {
    expect(interpolateTemperature(broetje10k, Infinity)).toBeNull();
  });

  it('herstellerId filtert direkt auf den gewählten Hersteller', () => {
    const res = searchFuehler(FUEHLER_DATEN, 'x1', { herstellerId: 'bosch' });
    expect(res.herstellerResults.every((h) => h.hersteller.id === 'bosch')).toBe(true);
  });
});
