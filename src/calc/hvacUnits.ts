/** Druck- und Volumenstrom-Umrechnung. Reine Rechenlogik. */

export type UnitGroup = 'pressure' | 'flow';

export interface UnitDefinition {
  id: string;
  label: string;
  /** Faktor auf die Basiseinheit (Pa bzw. m³/h) */
  factor: number;
}

export const PRESSURE_UNITS: readonly UnitDefinition[] = [
  { id: 'Pa', label: 'Pa', factor: 1 },
  { id: 'mbar', label: 'hPa / mbar', factor: 100 },
  { id: 'kPa', label: 'kPa', factor: 1000 },
  { id: 'bar', label: 'bar', factor: 100000 },
  { id: 'psi', label: 'psi', factor: 6894.757293168 },
  { id: 'mmWS', label: 'mmWS', factor: 9.80665 },
];

export const FLOW_UNITS: readonly UnitDefinition[] = [
  { id: 'm3h', label: 'm³/h', factor: 1 },
  { id: 'ls', label: 'l/s', factor: 3.6 },
  { id: 'm3s', label: 'm³/s', factor: 3600 },
  { id: 'lmin', label: 'l/min', factor: 0.06 },
  { id: 'cfm', label: 'CFM', factor: 1.699010796 },
];

export const UNIT_GROUPS: Record<UnitGroup, readonly UnitDefinition[]> = {
  pressure: PRESSURE_UNITS,
  flow: FLOW_UNITS,
};

export interface ConvertedValue {
  id: string;
  label: string;
  value: number;
}

/** Rechnet in alle Einheiten der Gruppe um (inklusive der Eingabeeinheit). */
export function convertAll(group: UnitGroup, fromId: string, value: number): ConvertedValue[] {
  const units = UNIT_GROUPS[group];
  if (!units) throw new Error('Unbekannte Gruppe.');
  const from = units.find((u) => u.id === fromId);
  if (!from) throw new Error('Unbekannte Einheit.');
  if (!Number.isFinite(value)) throw new Error('Wert ungültig.');
  const base = value * from.factor;
  if (!Number.isFinite(base)) throw new Error('Wert außerhalb des gültigen Bereichs.');
  return units.map((u) => {
    const converted = base / u.factor;
    if (!Number.isFinite(converted)) throw new Error('Wert außerhalb des gültigen Bereichs.');
    return { id: u.id, label: u.label, value: converted };
  });
}
