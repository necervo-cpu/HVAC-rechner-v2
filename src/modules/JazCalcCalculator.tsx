import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateJaz, type JazStatus } from '../calc/jazCalc';
import { formatDe, formatDeSig } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<JazStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<JazStatus, string> = { ok: 'Gut', warn: 'Mittel', critical: 'Schwach' };
const GAUGE_MIN = 1.5;
const GAUGE_MAX = 5.5;
const clamp = (v: number) => Math.min(GAUGE_MAX, Math.max(GAUGE_MIN, v));

export function JazCalcCalculator() {
  const {
    presets: { jazCalc: p },
  } = useCalcPresets();
  const [heatStr, setHeatStr] = useState('16000');
  const [hpStr, setHpStr] = useState('3800');
  const [heaterStr, setHeaterStr] = useState('200');

  const { result, error, errors } = useMemo(() => {
    const f = {
      heat: parseField(heatStr, { gt: 0 }, 'Gültige Wärmemenge eingeben (> 0 kWh)'),
      hp: parseField(hpStr, { gt: 0 }, 'Gültigen WP-Strom eingeben (> 0 kWh)'),
      heater:
        heaterStr.trim() === ''
          ? { value: 0 }
          : parseField(heaterStr, { ge: 0 }, 'Heizstab-Strom eingeben (≥ 0 kWh)'),
    };
    return runCalc(f, () => {
      const r = calculateJaz(f.heat.value!, f.hp.value!, f.heater.value!);
      const status: JazStatus =
        r.jaz >= p.okMin - 1e-9 ? 'ok' : r.jaz >= p.warnMin - 1e-9 ? 'warn' : 'critical';
      return { ...r, status };
    });
  }, [heatStr, hpStr, heaterStr, p.okMin, p.warnMin]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            {
              label: 'Heizstab-Anteil am Strom',
              value: formatDe(result.heaterSharePercent, 1),
              unit: '%',
            },
            { label: 'Gesamtstrom', value: formatDeSig(result.totalKwh, 5), unit: 'kWh/a' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="eco"
        color="var(--cat-klima)"
        title="Wärmepumpen-JAZ-Rechner"
        subtitle="Jahresarbeitszahl aus Wärmemenge und Stromverbrauch inklusive Heizstab."
      />

      {result ? (
        <ResultCard
          primaryLabel="Jahresarbeitszahl JAZ"
          primaryValue={formatDe(result.jaz, 2)}
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Jahresarbeitszahl JAZ"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <GaugeBar
          label="JAZ-Skala"
          value={result.jaz}
          min={GAUGE_MIN}
          max={GAUGE_MAX}
          zones={[
            { to: clamp(p.warnMin), tone: 'critical' },
            { to: clamp(p.okMin), tone: 'warn' },
            { to: GAUGE_MAX, tone: 'ok' },
          ]}
          labels={[GAUGE_MIN, clamp(p.warnMin), clamp(p.okMin), GAUGE_MAX]}
          formatValue={(v) => formatDe(v, 1)}
        />
      )}

      <NumberInput
        label="Erzeugte Wärmemenge"
        unit="kWh/a"
        value={heatStr}
        onChange={setHeatStr}
        error={errors.heat}
      />
      <NumberInput
        label="Stromverbrauch Wärmepumpe"
        unit="kWh/a"
        value={hpStr}
        onChange={setHpStr}
        error={errors.hp}
      />
      <NumberInput
        label="Heizstab-Strom (optional)"
        unit="kWh/a"
        value={heaterStr}
        onChange={setHeaterStr}
        error={errors.heater}
      />
    </div>
  );
}
