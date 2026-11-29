import { useMemo, useState } from 'react';
import {
  LineChart,
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculatePwm, pwmWaveform } from '../calc/pwmCalc';
import { formatDe, formatDeSig } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const VOLTAGE_CHIPS = [5, 10, 24].map((v) => ({ value: v, label: `${v} V` }));

export function PwmCalcCalculator() {
  const [peakStr, setPeakStr] = useState('24');
  const [freqStr, setFreqStr] = useState('100');
  const [dutyStr, setDutyStr] = useState('25');

  const { result, error, errors } = useMemo(() => {
    const f = {
      peak: parseField(peakStr, { gt: 0 }, 'Gültige Spitzenspannung eingeben (> 0 V)'),
      freq: parseField(freqStr, { gt: 0 }, 'Gültige Frequenz eingeben (> 0 Hz)'),
      duty: parseField(dutyStr, { ge: 0, le: 100 }, 'Tastgrad zwischen 0 und 100 % eingeben'),
    };
    const out = runCalc(f, () => calculatePwm(f.peak.value!, f.freq.value!, f.duty.value!));
    return { ...out, peak: f.peak.value, duty: f.duty.value };
  }, [peakStr, freqStr, dutyStr]);

  const wave = useMemo(() => {
    const peak = parseDecimalInput(peakStr);
    const duty = parseDecimalInput(dutyStr);
    if (!result || peak === null || duty === null) return null;
    return pwmWaveform(peak, result.periodMs, duty, 2);
  }, [result, peakStr, dutyStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Periodendauer T', value: formatDeSig(result.periodMs, 4), unit: 'ms' },
            { label: 'Einschaltzeit t on', value: formatDeSig(result.onMs, 4), unit: 'ms' },
            { label: 'Ausschaltzeit t off', value: formatDeSig(result.offMs, 4), unit: 'ms' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="graphic_eq"
        color="var(--cat-msr)"
        title="PWM-Tastgrad & Mittelspannung"
        subtitle="Schaltzeiten und Mittelwert eines PWM-Signals."
      />

      {result ? (
        <ResultCard
          primaryLabel="Mittelspannung U avg"
          primaryValue={formatDe(result.avgVoltage, 2)}
          primaryUnit="V"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Mittelspannung U avg"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {wave && (
        <LineChart
          ariaLabel="PWM-Signal über zwei Perioden"
          series={[{ points: wave }]}
          xUnit="t in ms"
          yUnit="U in V"
          yFromZero
          fill={false}
        />
      )}

      <div className="space-y-2">
        <NumberInput
          label="Spitzenspannung U peak"
          unit="V"
          value={peakStr}
          onChange={setPeakStr}
          error={errors.peak}
        />
        <QuickChips
          title="Typische Spannung"
          chips={VOLTAGE_CHIPS}
          current={parseDecimalInput(peakStr)}
          onSelect={(v) => setPeakStr(String(v))}
        />
      </div>

      <NumberInput
        label="Frequenz f"
        unit="Hz"
        value={freqStr}
        onChange={setFreqStr}
        error={errors.freq}
      />

      <div className="space-y-2">
        <NumberInput
          label="Tastgrad (Duty Cycle)"
          unit="%"
          value={dutyStr}
          onChange={setDutyStr}
          error={errors.duty}
        />
        <RangeSlider
          value={dutyStr}
          onChange={setDutyStr}
          min={0}
          max={100}
          step={1}
          unit="%"
          minLabel="0 %"
          maxLabel="100 %"
          ariaLabel="Tastgrad in Prozent"
          className="transition-none"
        />
      </div>
    </div>
  );
}
