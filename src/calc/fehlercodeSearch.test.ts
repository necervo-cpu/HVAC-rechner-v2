import { describe, expect, it } from 'vitest';
import {
  decodeLambdaCode,
  formatLambdaInfo,
  normalizeCode,
  normalizeText,
  passtZurArt,
  searchFehlercodes,
} from './fehlercodeSearch';
import { FEHLERCODES_BOSCH } from '../data/fehlercodes/fehlercodesBosch';
import { FEHLERCODES_BROETJE } from '../data/fehlercodes/fehlercodesBroetje';
import { FEHLERCODES_LAMBDA } from '../data/fehlercodes/fehlercodesLambda';
import { FEHLERCODES_FROELING } from '../data/fehlercodes/fehlercodesFroeling';
import { FEHLERCODES_BUDERUS } from '../data/fehlercodes/fehlercodesBuderus';
import { FEHLERCODES_VIESSMANN } from '../data/fehlercodes/fehlercodesViessmann';
import { FEHLERCODES_VAILLANT } from '../data/fehlercodes/fehlercodesVaillant';
import { FEHLERCODES_DAIKIN } from '../data/fehlercodes/fehlercodesDaikin';
import { FEHLERCODES_MITSUBISHI } from '../data/fehlercodes/fehlercodesMitsubishi';
import { FEHLERCODE_GESAMT, FEHLERCODE_HERSTELLER } from '../data/fehlercodes';

const ALLE = [
  FEHLERCODES_FROELING,
  FEHLERCODES_BROETJE,
  FEHLERCODES_LAMBDA,
  FEHLERCODES_BOSCH,
  FEHLERCODES_BUDERUS,
  FEHLERCODES_VIESSMANN,
  FEHLERCODES_VAILLANT,
  FEHLERCODES_DAIKIN,
  FEHLERCODES_MITSUBISHI,
];

describe('normalizeCode / normalizeText', () => {
  it('ignoriert Schreibweise und Trennzeichen', () => {
    expect(normalizeCode('6a 227')).toBe('6A227');
    expect(normalizeCode('6A/227')).toBe('6A227');
    expect(normalizeCode('E.04.10')).toBe(normalizeCode('e04.10'));
    expect(normalizeCode('  ')).toBe('');
  });
  it('faltet Umlaute', () => {
    expect(normalizeText('Fühler Außen')).toBe('fuehler aussen');
  });
});

describe('decodeLambdaCode (Offset laut Anleitung EU-L Kap. 14)', () => {
  it('zerlegt die Beispiele aus der Anleitung', () => {
    expect(decodeLambdaCode(1)).toMatchObject({ gruppe: 'heizkreis', instanz: 1, nummer: 0 });
    expect(decodeLambdaCode(4)).toMatchObject({ gruppe: 'heizkreis', instanz: 1, nummer: 3 });
    expect(decodeLambdaCode(7)).toMatchObject({ gruppe: 'heizkreis', instanz: 2, nummer: 1 });
    expect(decodeLambdaCode(152)).toMatchObject({ gruppe: 'boiler', instanz: 1, nummer: 1 });
  });
  it('zerlegt Wärmepumpe, Solar und System', () => {
    expect(decodeLambdaCode(1021)).toMatchObject({ gruppe: 'waermepumpe', instanz: 1, nummer: 21 });
    expect(decodeLambdaCode(2045)).toMatchObject({ gruppe: 'waermepumpe', instanz: 2, nummer: 45 });
    expect(decodeLambdaCode(262)).toMatchObject({ gruppe: 'solar', instanz: 1, nummer: 1 });
    expect(decodeLambdaCode(15001)).toMatchObject({ gruppe: 'system', nummer: 1 });
  });
  it('liefert null außerhalb aller Bereiche und bei ungültiger Eingabe', () => {
    expect(decodeLambdaCode(0)).toBeNull();
    expect(decodeLambdaCode(100)).toBeNull();
    expect(decodeLambdaCode(Number.NaN)).toBeNull();
    expect(decodeLambdaCode(-5)).toBeNull();
    expect(decodeLambdaCode(1.5)).toBeNull();
  });
  it('formatiert ohne Instanznummer bei Einzelmodulen', () => {
    expect(formatLambdaInfo(decodeLambdaCode(1021)!)).toBe(
      'Wärmepumpe 1, Fehlernummer 21 (Offset 1000)'
    );
    expect(formatLambdaInfo(decodeLambdaCode(252)!)).toBe(
      'Ambient (Außenfühler), Fehlernummer 1 (Offset 251)'
    );
  });
});

describe('searchFehlercodes mit den Herstellertabellen', () => {
  it('Bosch 6A 227 und EA 227: kein Flammensignal nach Zündung', () => {
    for (const q of ['6A 227', '6a/227', 'EA227']) {
      const [erster] = searchFehlercodes([FEHLERCODES_BOSCH], q).treffer;
      expect(erster.eintrag.titel).toMatch(/Kein Flammensignal nach Zündung/);
      expect(erster.score).toBe(100);
    }
  });
  it('Bosch Zusatzcode allein findet alle Störungscodes dazu', () => {
    const codes = searchFehlercodes([FEHLERCODES_BOSCH], '227').treffer.map((t) => t.eintrag.code);
    expect(codes).toEqual(expect.arrayContaining(['6A', 'EA']));
  });
  it('Brötje E.04.10 mit und ohne Punkte: Fehlstart', () => {
    for (const q of ['E.04.10', 'e0410']) {
      const [erster] = searchFehlercodes([FEHLERCODES_BROETJE], q).treffer;
      expect(erster.eintrag.code).toBe('E.04.10');
      expect(erster.eintrag.titel).toBe('Fehlstart');
    }
  });
  it('Brötje BLW-Format ohne ersten Punkt wird gefunden', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_BROETJE], 'H06.24').treffer;
    expect(erster.eintrag.geraet).toBe('blw');
  });
  it('Lambda 1021 wird über den Offset auf Druckwächter ausgelöst zerlegt', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_LAMBDA], '1021').treffer;
    expect(erster.eintrag.titel).toBe('Druckwächter ausgelöst');
    expect(erster.lambdaInfo?.gruppe).toBe('waermepumpe');
  });
  it('Fröling Fehler-ID 11: Zündversuch nicht gelungen', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_FROELING], '11').treffer;
    expect(erster.eintrag.titel).toBe('Zündversuch ist nicht gelungen');
  });
  it('Buderus 6A 227 nutzt die EMS-Tabelle mit Buderus-Gerätenamen', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_BUDERUS], '6A 227').treffer;
    expect(erster.eintrag.titel).toMatch(/Kein Flammensignal nach Zündung/);
    expect(erster.score).toBe(100);
    expect(erster.geraet?.name).toMatch(/Logamax/);
  });
  it('Vaillant F.28, F28 und F.028: Flammensignal in der Zündphase nicht erkannt', () => {
    for (const q of ['F.28', 'f28', 'F.028']) {
      const [erster] = searchFehlercodes([FEHLERCODES_VAILLANT], q).treffer;
      expect(erster.eintrag.code).toBe('F.028');
      expect(erster.eintrag.titel).toMatch(/Flammensignal wurde während der Zündphase/);
    }
  });
  it('Vaillant N.013 ist irreversibler Notbetrieb, F.28 trifft nicht F.280', () => {
    const [n] = searchFehlercodes([FEHLERCODES_VAILLANT], 'N.013').treffer;
    expect(n.eintrag.klasse).toBe('Irreversibler Notbetrieb');
    const codes = searchFehlercodes([FEHLERCODES_VAILLANT], 'F.28').treffer.map(
      (t) => t.eintrag.code
    );
    expect(codes).not.toContain('F.280');
  });
  it('Viessmann F4: Flammensignal nicht vorhanden, Brenner verriegelt', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_VIESSMANN], 'f4').treffer;
    expect(erster.eintrag.titel).toBe('Flammensignal ist nicht vorhanden');
    expect(erster.eintrag.stufe).toBe('verriegelnd');
  });
  it('Viessmann Kleinschreibung im Display (b7) wird gefunden', () => {
    const codes = searchFehlercodes([FEHLERCODES_VIESSMANN], 'B7').treffer.map(
      (t) => t.eintrag.code
    );
    expect(codes).toContain('b7');
  });
  it('Viessmann One Base F.454: falsche Softwareversion an der Wärmepumpe', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_VIESSMANN], 'F.454').treffer;
    expect(erster.eintrag.geraet).toBe('onebase');
    expect(erster.eintrag.titel).toBe('Falsche Softwareversion');
  });
  it('Viessmann F4: Kessel und Wärmepumpe werden über die Geräteart getrennt', () => {
    const treffer = searchFehlercodes([FEHLERCODES_VIESSMANN], 'F4').treffer;
    const gas = treffer
      .filter((t) => passtZurArt(t.geraet, 'gas-oel'))
      .map((t) => t.eintrag.geraet);
    const wp = treffer
      .filter((t) => passtZurArt(t.geraet, 'waermepumpe'))
      .map((t) => t.eintrag.geraet);
    expect(gas).toContain('wb2b');
    expect(gas).not.toContain('onebase');
    expect(wp).toContain('onebase');
    expect(wp).not.toContain('wb2b');
  });
  it('Viessmann WO1C A9: Wärmepumpe, Verdichter wird ausgeschaltet', () => {
    const t = searchFehlercodes([FEHLERCODES_VIESSMANN], 'A9').treffer.find(
      (x) => x.eintrag.geraet === 'wo1c'
    );
    expect(t?.eintrag.titel).toBe('Wärmepumpe');
    expect(t?.eintrag.text).toMatch(/Verdichter wird ausgeschaltet/);
  });
  it('Vaillant aroTHERM plus F.022: Wasserdruck zu gering', () => {
    const t = searchFehlercodes([FEHLERCODES_VAILLANT], 'F.022').treffer.find(
      (x) => x.eintrag.geraet === 'arotherm'
    );
    expect(t?.eintrag.titel).toBe('Wasserdruck zu gering');
    expect(passtZurArt(t?.geraet, 'waermepumpe')).toBe(true);
  });
  it('Vaillant VRC 720: Code aus einem Bereich (F.1193) findet die Meldung', () => {
    const [erster] = searchFehlercodes([FEHLERCODES_VAILLANT], 'F.1193').treffer;
    expect(erster.eintrag.geraet).toBe('vrc720');
    expect(erster.eintrag.titel).toBe('Kommunikation Wärmeerzeuger 1 unterbrochen');
  });
  it('Vaillant VRC 700: Klartext-Meldung per Stichwort, Systemregler unter beiden Arten', () => {
    const t = searchFehlercodes([FEHLERCODES_VAILLANT], 'Raumtemperaturfühler').treffer.find(
      (x) => x.eintrag.geraet === 'vrc700'
    );
    expect(t?.eintrag.ohneNummer).toBe(true);
    expect(passtZurArt(t?.geraet, 'gas-oel')).toBe(true);
    expect(passtZurArt(t?.geraet, 'waermepumpe')).toBe(true);
  });
  it('Klartext-Meldungen werden nicht als Code-Treffer gezählt', () => {
    const r = searchFehlercodes([FEHLERCODES_VAILLANT], 'Einbaufehler').treffer;
    expect(r[0].score).toBeLessThan(90);
  });
  it('Mitsubishi F5 und F5 5201 und 5201: 63H/TRS-Stecker offen', () => {
    for (const q of ['F5', 'f5 5201', 'F55201', '5201']) {
      const erster = searchFehlercodes([FEHLERCODES_MITSUBISHI], q).treffer[0];
      expect(erster.eintrag.code, q).toBe('F5');
      expect(erster.eintrag.titel, q).toMatch(/63H/);
    }
    const f5 = searchFehlercodes([FEHLERCODES_MITSUBISHI], 'F5').treffer[0].eintrag;
    expect(f5.pruefung?.[0][1]).toMatch(/Check connection of 63H and TRS connector/);
  });
  it('Mitsubishi U4: Detailcodes der Fühler (5107 über Alias) und Blinkcode 3', () => {
    const treffer = searchFehlercodes([FEHLERCODES_MITSUBISHI], '5107').treffer[0];
    expect(treffer.eintrag.code).toBe('U4');
    expect(treffer.eintrag.text).toMatch(/3-mal Blinken/);
  });
  it('Mitsubishi U9 hat sechs Detailcodes (01 bis 80) mit gleicher Nummer 4220', () => {
    const u9 = FEHLERCODES_MITSUBISHI.eintraege.filter((e) => e.code === 'U9');
    expect(u9).toHaveLength(6);
    expect(u9.every((e) => e.zusatz === '4220')).toBe(true);
    expect(u9.map((e) => e.text?.match(/Detailcode am Außengerät: (\d+)/)?.[1])).toEqual([
      '01',
      '02',
      '04',
      '08',
      '10',
      '80',
    ]);
  });
  it('Mitsubishi Innengerät-Codes sind Verweise ohne erfundene Ursache', () => {
    const p1 = FEHLERCODES_MITSUBISHI.eintraege.find((e) => e.code === 'P1');
    expect(p1?.geraet).toBe('innen');
    expect(p1?.pruefung).toBeUndefined();
    expect(p1?.text).toMatch(/Servicemanual des Innengeräts/);
  });
  it('Daikin U4: Signalübertragungsfehler zwischen Innen- und Außengerät mit Ursachen', () => {
    const e = searchFehlercodes([FEHLERCODES_DAIKIN], 'U4').treffer[0].eintrag;
    expect(e.code).toBe('U4');
    expect(e.titel).toBe('Signalübertragungsfehler zwischen Innen- und Außengerät');
    expect(e.pruefung?.length).toBeGreaterThan(3);
  });
  it('Daikin E5 hat zwei Abschnitte, Codes nur aus der Definitionsliste haben keine Ursachenliste', () => {
    expect(FEHLERCODES_DAIKIN.eintraege.filter((x) => x.code === 'E5')).toHaveLength(2);
    const lc = FEHLERCODES_DAIKIN.eintraege.find((x) => x.code === 'LC');
    expect(lc?.pruefung).toBeUndefined();
    expect(lc?.text).toMatch(/Definitionsliste/);
  });
  it('Klima-Geräte gehören nur zur Art Klima und sind in Gas/Öl und Wärmepumpe nicht sichtbar', () => {
    const t = searchFehlercodes([FEHLERCODES_DAIKIN, FEHLERCODES_MITSUBISHI], 'U4').treffer;
    expect(t.length).toBeGreaterThan(1);
    for (const x of t) {
      expect(passtZurArt(x.geraet, 'klima')).toBe(true);
      expect(passtZurArt(x.geraet, 'gas-oel')).toBe(false);
      expect(passtZurArt(x.geraet, 'waermepumpe')).toBe(false);
    }
  });
  it('Textsuche verlangt alle Wörter, auch mit Umlaut-Umschreibung', () => {
    const r = searchFehlercodes(ALLE, 'aussentemperaturfuehler');
    expect(r.gesamt).toBeGreaterThan(5);
    expect(searchFehlercodes(ALLE, 'flamme xyzunbekannt').gesamt).toBe(0);
  });
  it('leere Suche liefert alle Einträge, limit begrenzt nur die Liste', () => {
    const alle = ALLE.reduce((n, h) => n + h.eintraege.length, 0);
    const r = searchFehlercodes(ALLE, '   ', 20);
    expect(r.gesamt).toBe(alle);
    expect(r.treffer).toHaveLength(20);
  });
});

describe('Datenqualität der Tabellen', () => {
  it('jede Herstellerdatei passt zur Hersteller-Liste', () => {
    expect(ALLE.map((h) => h.id).sort()).toEqual(FEHLERCODE_HERSTELLER.map((h) => h.id).sort());
  });
  it('Gesamtsuche lädt Buderus nicht doppelt und zeigt es bei Bosch', () => {
    expect(FEHLERCODE_GESAMT.map((h) => h.id)).not.toContain('buderus');
    expect(FEHLERCODE_GESAMT.find((h) => h.id === 'bosch')?.label).toBe('Bosch / Buderus');
  });
  for (const h of ALLE) {
    it(`${h.name}: Einträge haben Code, Titel, gültiges Gerät und Quelle`, () => {
      const ids = new Set(h.geraete.map((g) => g.id));
      for (const g of h.geraete) {
        expect(g.quelle.url).toMatch(/^https:\/\//);
        expect(g.arten.length).toBeGreaterThan(0);
        for (const a of g.arten)
          expect(['gas-oel', 'waermepumpe', 'biomasse', 'klima']).toContain(a);
      }
      expect(h.eintraege.length).toBeGreaterThan(40);
      for (const e of h.eintraege) {
        expect(e.code.length).toBeGreaterThan(0);
        expect(e.titel.length).toBeGreaterThan(1);
        expect(ids.has(e.geraet)).toBe(true);
        expect(JSON.stringify(e)).not.toMatch(/undefined|NaN/);
      }
    });
  }
});
