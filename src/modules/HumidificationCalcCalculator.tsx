import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateHumidification, type HumidificationMode } from '../calc/humidificationCalc';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';

const MODE_LABEL: Record<HumidificationMode, string> = {
  humidify: 'Befeuchten',
  dehumidify: 'Entfeuchten',
  none: 'Keine Änderung',
};
const MODE_TONE: Record<HumidificationMode, ResultStatusTone> = {
  humidify: 'info',
  dehumidify: 'info',
  none: 'ok',
};

export function HumidificationCalcCalculator() {
  const [flowStr, setFlowStr] = useState('1000');
  const [t1Str, setT1Str] = useState('20');
  const [rh1Str, setRh1Str] = useState('30');
  const [t2Str, setT2Str] = useState('22');
  const [rh2Str, setRh2Str] = useState('50');

  const { result, error, errors } = useMemo(() => {
    const f = {
      flow: parseField(flowStr, { gt: 0 }, 'Gültigen Volumenstrom eingeben (> 0 m³/h)'),
      t1: parseField(t1Str, { ge: -40, le: 60 }, 'Temperatur zwischen −40 und 60 °C eingeben'),
      rh1: parseField(rh1Str, { ge: 0, le: 100 }, 'Feuchte zwischen 0 und 100 % eingeben'),
      t2: parseField(t2Str, { ge: -40, le: 60 }, 'Temperatur zwischen −40 und 60 °C eingeben'),
      rh2: parseField(rh2Str, { ge: 0, le: 100 }, 'Feuchte zwischen 0 und 100 % eingeben'),
    };
    return runCalc(f, () =>
      calculateHumidification(f.flow.value!, f.t1.value!, f.rh1.value!, f.t2.value!, f.rh2.value!)
    );
  }, [flowStr, t1Str, rh1Str, t2Str, rh2Str]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Absolute Feuchte Ist x₁', value: formatDe(result.x1, 2), unit: 'g/kg' },
            { label: 'Absolute Feuchte Soll x₂', value: formatDe(result.x2, 2), unit: 'g/kg' },
            {
              label: 'Differenz x₂ − x₁',
              value: `${result.x2 - result.x1 > 0 ? '+' : result.x2 - result.x1 < 0 ? '−' : ''}${formatDe(Math.abs(result.x2 - result.x1), 2)}`,
              unit: 'g/kg',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="water_drop"
        color="var(--cat-lueftung)"
        title="Befeuchtungs- & Entfeuchtungsleistung"
        subtitle="Wasser- bzw. Dampfmenge von Ist-Luft auf Soll-Luft."
      />

      {result ? (
        <ResultCard
          primaryLabel="Wasser-/Dampfleistung"
          primaryValue={`${result.massKgH < 0 ? '−' : ''}${formatDe(Math.abs(result.massKgH), 2)}`}
          primaryUnit="kg/h"
          status={{ label: MODE_LABEL[result.mode], tone: MODE_TONE[result.mode] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Wasser-/Dampfleistung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="Absolute Feuchte Ist-Luft gegen Soll-Luft"
          items={[
            { label: 'Ist-Luft x₁', value: result.x1, display: `${formatDe(result.x1, 2)} g/kg` },
            { label: 'Soll-Luft x₂', value: result.x2, display: `${formatDe(result.x2, 2)} g/kg` },
          ]}
        />
      )}

      <NumberInput
        label="Volumenstrom V̇"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />

      <div className="space-y-2">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">Ist-Luft</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Temperatur T₁"
            unit="°C"
            value={t1Str}
            onChange={setT1Str}
            allowNegative
            error={errors.t1}
          />
          <NumberInput
            label="Rel. Feuchte rF₁"
            unit="%"
            value={rh1Str}
            onChange={setRh1Str}
            error={errors.rh1}
          />
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">Soll-Luft</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Temperatur T₂"
            unit="°C"
            value={t2Str}
            onChange={setT2Str}
            allowNegative
            error={errors.t2}
          />
          <NumberInput
            label="Rel. Feuchte rF₂"
            unit="%"
            value={rh2Str}
            onChange={setRh2Str}
            error={errors.rh2}
          />
        </div>
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Rechnung bei 1013 hPa mit Luftdichte 1,2 kg/m³. Positiv bedeutet Befeuchten, negativ
        Entfeuchten.
      </p>
    </div>
  );
}
