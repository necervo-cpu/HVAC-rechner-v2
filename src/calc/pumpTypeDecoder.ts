/** Umwälzpumpe auslegen: Förderstrom, Förderhöhe und Regelungsart. Reine Rechenlogik. */

export const NOMINAL_SIZES = [15, 20, 25, 32, 40, 50, 65] as const;
export const BUILD_LENGTHS_MM = [80, 130, 180, 220, 250, 280, 340] as const;

const CONNECTIONS: Record<number, string> = {
  15: 'G 1" (Rohr Rp ½")',
  20: 'G 1¼" (Rohr Rp ¾")',
  25: 'G 1½" (Rohr Rp 1")',
  32: 'G 2" (Rohr Rp 1¼")',
  40: 'Flansch PN 6/10',
  50: 'Flansch PN 6/10',
  65: 'Flansch PN 6/10',
};

export type MaterialCode = 'standard' | 'N' | 'B';

const MATERIALS: Record<MaterialCode, { label: string; use: string }> = {
  standard: { label: 'Grauguss', use: 'Heizung (nicht für Trinkwasser)' },
  N: { label: 'Edelstahl', use: 'Trinkwasser geeignet' },
  B: { label: 'Bronze / Messing', use: 'Trinkwasser-Zirkulation geeignet' },
};

export interface PumpTypeResult {
  nominalSize: number;
  connection: string;
  maxHeadM: number;
  buildLengthMm: number | null;
  material: MaterialCode;
  materialLabel: string;
  materialUse: string;
}

/** Zerlegt einen Typenschlüssel wie „25-60 N 180“, „40-120 F 220“ oder „15-14 B“. */
export function decodePumpType(text: string): PumpTypeResult {
  const tokens = text.trim().toUpperCase().replace(/\s+/g, ' ').split(' ').filter(Boolean);
  const main = /^(\d{2,3})-(\d{2,3})$/.exec(tokens[0] ?? '');
  if (!main) throw new Error('Format nicht erkannt. Beispiel: 25-60 N 180.');
  const dn = Number(main[1]);
  const headKey = Number(main[2]);
  if (!(NOMINAL_SIZES as readonly number[]).includes(dn))
    throw new Error(`DN ${dn} unbekannt. Bekannt: ${NOMINAL_SIZES.join(', ')}.`);
  if (headKey <= 0) throw new Error('Förderhöhen-Kennzahl muss größer als 0 sein.');

  let material: MaterialCode | null = null;
  let buildLengthMm: number | null = null;
  let flangeTokenSeen = false;

  for (const t of tokens.slice(1)) {
    if (t === 'N' || t === 'B') {
      if (material !== null) {
        throw new Error(`Doppelte Werkstoffangabe („${material}“ und „${t}“).`);
      }
      material = t;
    } else if (t === 'F') {
      if (flangeTokenSeen) throw new Error('Doppelte Flansch-Angabe „F“.');
      flangeTokenSeen = true;
    } else if (/^\d{2,3}$/.test(t)) {
      const len = Number(t);
      if (!(BUILD_LENGTHS_MM as readonly number[]).includes(len))
        throw new Error(`Baulänge ${len} mm unbekannt. Bekannt: ${BUILD_LENGTHS_MM.join(', ')}.`);
      if (buildLengthMm !== null) {
        throw new Error(`Doppelte Baulängenangabe („${buildLengthMm}“ und „${len}“).`);
      }
      buildLengthMm = len;
    } else {
      throw new Error(`„${t}“ nicht erkannt. Erlaubt: N, B, F oder Baulänge (z. B. 180).`);
    }
  }

  const finalMaterial: MaterialCode = material ?? 'standard';
  const m = MATERIALS[finalMaterial];
  return {
    nominalSize: dn,
    connection: flangeTokenSeen ? 'Flansch PN 6/10' : CONNECTIONS[dn],
    maxHeadM: headKey / 10,
    buildLengthMm,
    material: finalMaterial,
    materialLabel: m.label,
    materialUse: m.use,
  };
}
