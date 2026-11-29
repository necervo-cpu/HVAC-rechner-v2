import { useMemo, useState } from 'react';
import { CompareBar, ModuleHeader, NumberInput, QuickChips, ResultCard } from '../components';
import { calculateGlycolCorrection } from '../calc/pumpGlycolCorrection';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { req, safeCalc } from '../lib/safeCalc';

const GLYCOL_CHIPS = [20, 30, 40, 50].map((v) => ({ value: v, label: `${v} %` }));
const TEMP_CHIPS = [
  { value: -10, label: '−10 °C' },
  { value: 0, label: '0 °C' },
  { value: 10, label: '+10 °C' },
  { value: 20, label: '+20 °C' },
];

export function PumpGlycolCorrectionCalculator() {
  const [qStr, setQStr] = useState('2');
  const [hStr, setHStr] = useState('5');
  const [pStr, setPStr] = useState('100');
  const [glycolStr, setGlycolStr] = useState('30');
  const [tempStr, setTempStr] = useState('0');

  const { result, error } = useMemo(
    () =>
      safeCalc(() =>
        calculateGlycolCorrection({
          flowM3h: req(qStr),
          headM: req(hStr),
          powerW: req(pStr),
          glycolPercent: req(glycolStr),
          tempC: req(tempStr),
        })
      ),
    [qStr, hStr, pStr, glycolStr, tempStr]
  );
  const pWater = parseDecimalInput(pStr);
  const sign = result && result.powerChangePercent > 0 ? '+' : '';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="science"
        color="var(--cat-pumpen)"
        title="Glykol- & Viskositäts-Korrektur"
        subtitle="Dichte erhöht die Leistung, Viskosität senkt Förderstrom, Förderhöhe und Wirkungsgrad."
      />

      {result ? (
        <ResultCard
          primaryLabel="Leistungsaufnahme mit Glykol"
          primaryValue={formatDe(result.powerW, 1)}
          primaryUnit="W"
          items={[
            {
              label: 'Leistungsänderung',
              value: `${sign}${formatDeTrim(result.powerChangePercent, 1)}`,
              unit: '%',
            },
            { label: 'Förderstrom', value: formatDe(result.flowM3h, 2), unit: 'm³/h' },
            { label: 'Förderhöhe', value: formatDe(result.headM, 2), unit: 'm' },
            { label: 'Dichte ρ', value: formatDe(result.densityKgL, 3), unit: 'kg/l' },
            { label: 'Viskosität ν', value: formatDe(result.kinematicMm2s, 1), unit: 'mm²/s' },
          ]}
        />
      ) : (
        <ResultCard
          primaryLabel="Leistungsaufnahme mit Glykol"
          primaryValue="—"
          emptyText={error ?? ''}
        />
      )}

      {result && pWater !== null && (
        <CompareBar
          ariaLabel="Leistungsaufnahme Wasser gegen Glykol-Gemisch"
          items={[
            { label: 'Wasser', value: pWater, display: `${formatDe(pWater, 1)} W` },
            {
              label: 'Glykol-Gemisch',
              value: result.powerW,
              display: `${formatDe(result.powerW, 1)} W`,
            },
          ]}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Nennförderstrom (Wasser)" unit="m³/h" value={qStr} onChange={setQStr} />
        <NumberInput label="Nennförderhöhe (Wasser)" unit="m" value={hStr} onChange={setHStr} />
      </div>
      <NumberInput label="Nennleistung (Wasser)" unit="W" value={pStr} onChange={setPStr} />
      <NumberInput label="Glykolanteil" unit="%" value={glycolStr} onChange={setGlycolStr} />
      <QuickChips
        title="Glykolanteil"
        chips={GLYCOL_CHIPS}
        current={parseDecimalInput(glycolStr)}
        onSelect={(v) => setGlycolStr(String(v))}
      />
      <NumberInput
        label="Medientemperatur"
        unit="°C"
        value={tempStr}
        onChange={setTempStr}
        allowNegative
      />
      <QuickChips
        title="Medientemperatur"
        chips={TEMP_CHIPS}
        current={parseDecimalInput(tempStr)}
        onSelect={(v) => setTempStr(String(v))}
      />
      <p className="px-1 text-[12px] text-[var(--text-tertiary)]">
        Näherung für Ethylenglykol-Gemische. Für verbindliche Werte gelten die Herstellerkennlinien.
      </p>
    </div>
  );
}
