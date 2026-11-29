import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import {
  ZETA_BEND_90,
  calculateDuctPressureDrop,
  type DuctPressureResult,
} from '../calc/ductPressureDrop';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function DuctPressureDropCalculator() {
  const [vStr, setVStr] = useState('4');
  const [lStr, setLStr] = useState('20');
  const [dStr, setDStr] = useState('200');
  const [bendsStr, setBendsStr] = useState('2');
  const [zetaStr, setZetaStr] = useState('0');

  const { result, error, errors } = useMemo<{
    result: DuctPressureResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const v = parseDecimalInput(vStr);
    const l = parseDecimalInput(lStr);
    const d = parseDecimalInput(dStr);
    const bends = parseDecimalInput(bendsStr);
    const zeta = parseDecimalInput(zetaStr);
    if (v === null || v <= 0) errs.v = 'Gültige Geschwindigkeit eingeben (> 0 m/s)';
    if (l === null || l <= 0) errs.l = 'Gültige Länge eingeben (> 0 m)';
    if (d === null || d <= 0) errs.d = 'Gültigen Durchmesser eingeben (> 0 mm)';
    if (bends === null || bends < 0 || !Number.isInteger(bends))
      errs.bends = 'Ganze Zahl eingeben (≥ 0)';
    if (zeta === null || zeta < 0) errs.zeta = 'Summe ζ eingeben (≥ 0)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateDuctPressureDrop({
          velocityMs: v!,
          lengthM: l!,
          diameterMm: d!,
          bends90: bends!,
          otherZeta: zeta!,
        }),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [vStr, lStr, dStr, bendsStr, zetaStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Dynamischer Druck p dyn', value: formatDe(result.dynamicPa, 1), unit: 'Pa' },
      { label: 'Rohrreibung', value: formatDe(result.frictionPa, 1), unit: 'Pa' },
      { label: 'Einzelwiderstände', value: formatDe(result.fittingsPa, 1), unit: 'Pa' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="compress"
        color="var(--cat-lueftung)"
        title="Kanal-Druckverlust-Überschlag"
        subtitle={`Rundkanal, Luft 1,2 kg/m³, λ ≈ 0,022, 90°-Bogen ζ = ${String(ZETA_BEND_90).replace('.', ',')}.`}
      />

      {result ? (
        <ResultCard
          primaryLabel="Gesamtdruckverlust Δp"
          primaryValue={formatDe(result.totalPa, 1)}
          primaryUnit="Pa"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtdruckverlust Δp"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Luftgeschwindigkeit v"
          unit="m/s"
          value={vStr}
          onChange={setVStr}
          step={0.5}
          min={0}
          error={errors.v}
        />
        <NumberInput
          label="Kanallänge L"
          unit="m"
          value={lStr}
          onChange={setLStr}
          step={1}
          min={0}
          error={errors.l}
        />
        <NumberInput
          label="Durchmesser d"
          unit="mm"
          value={dStr}
          onChange={setDStr}
          step={5}
          min={0}
          error={errors.d}
        />
        <NumberInput
          label="90°-Bögen"
          unit="Stk."
          value={bendsStr}
          onChange={setBendsStr}
          step={1}
          min={0}
          error={errors.bends}
        />
      </div>
      <NumberInput
        label="Sonstige Formstücke Σζ"
        unit="–"
        value={zetaStr}
        onChange={setZetaStr}
        step={0.5}
        min={0}
        error={errors.zeta}
      />
    </div>
  );
}
