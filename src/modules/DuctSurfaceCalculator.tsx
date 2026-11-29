import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateDuctSurface, type DuctKind, type DuctSurfaceResult } from '../calc/ductSurface';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const DN_CHIPS = [100, 125, 160, 200, 250, 315, 400, 500].map((v) => ({
  value: v,
  label: `DN ${v}`,
}));

export function DuctSurfaceCalculator() {
  const [kind, setKind] = useState<DuctKind>('rect');
  const [dStr, setDStr] = useState('200');
  const [wStr, setWStr] = useState('400');
  const [hStr, setHStr] = useState('200');
  const [lStr, setLStr] = useState('10');
  const [wasteStr, setWasteStr] = useState('10');

  const { result, error, errors } = useMemo<{
    result: DuctSurfaceResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const d = parseDecimalInput(dStr);
    const w = parseDecimalInput(wStr);
    const h = parseDecimalInput(hStr);
    const l = parseDecimalInput(lStr);
    const waste = parseDecimalInput(wasteStr);
    if (kind === 'round' && (d === null || d <= 0))
      errs.d = 'Gültigen Durchmesser eingeben (> 0 mm)';
    if (kind === 'rect') {
      if (w === null || w <= 0) errs.w = 'Gültige Breite eingeben (> 0 mm)';
      if (h === null || h <= 0) errs.h = 'Gültige Höhe eingeben (> 0 mm)';
    }
    if (l === null || l <= 0) errs.l = 'Gültige Länge eingeben (> 0 m)';
    if (waste === null || waste < 0 || waste > 100)
      errs.waste = 'Verschnitt zwischen 0 und 100 % eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateDuctSurface(kind, l!, waste!, {
          diameterMm: d ?? undefined,
          widthMm: w ?? undefined,
          heightMm: h ?? undefined,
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
  }, [kind, dStr, wStr, hStr, lStr, wasteStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Netto-Mantelfläche', value: formatDe(result.netM2, 2), unit: 'm²' },
      { label: 'Mantelfläche je Meter', value: formatDe(result.perMeterM2, 3), unit: 'm²/m' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="layers"
        color="var(--cat-lueftung)"
        title="Kanaloberfläche & Dämmfläche"
        subtitle="Mantelfläche für Dämmung und Bestellmenge inklusive Verschnitt."
      />

      {result ? (
        <ResultCard
          primaryLabel="Brutto-Bestellfläche"
          primaryValue={formatDe(result.grossM2, 2)}
          primaryUnit="m²"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Brutto-Bestellfläche"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Kanalform</label>
        <SegmentedControl<DuctKind>
          ariaLabel="Kanalform"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'round', label: 'Rundrohr (DN)' },
            { value: 'rect', label: 'Rechteck (B × H)' },
          ]}
        />
      </section>

      {kind === 'round' ? (
        <div className="space-y-2">
          <NumberInput
            label="Durchmesser d"
            unit="mm"
            value={dStr}
            onChange={setDStr}
            error={errors.d}
          />
          <QuickChips
            title="Gängige Nennweiten"
            chips={DN_CHIPS}
            current={parseDecimalInput(dStr)}
            onSelect={(v) => setDStr(String(v))}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Breite B"
            unit="mm"
            value={wStr}
            onChange={setWStr}
            error={errors.w}
          />
          <NumberInput label="Höhe H" unit="mm" value={hStr} onChange={setHStr} error={errors.h} />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Kanallänge L"
          unit="m"
          value={lStr}
          onChange={setLStr}
          error={errors.l}
        />
        <NumberInput
          label="Verschnittzuschlag"
          unit="%"
          value={wasteStr}
          onChange={setWasteStr}
          error={errors.waste}
        />
      </div>
    </div>
  );
}
