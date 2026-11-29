import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateAirDiffuser, diffuserStatus, type DiffuserStatus } from '../calc/airDiffuser';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<DiffuserStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<DiffuserStatus, string> = {
  ok: 'Zugfrei',
  warn: 'Grenzwertig',
  critical: 'Zugluft/Geräusch',
};

export function AirDiffuserCalculator() {
  const {
    presets: { airDiffuser: p },
  } = useCalcPresets();
  const [flowStr, setFlowStr] = useState('180');
  const [areaStr, setAreaStr] = useState('250');

  const { result, status, error, errors } = useMemo(() => {
    const f = {
      flow: parseField(flowStr, { gt: 0 }, 'Gültigen Volumenstrom eingeben (> 0 m³/h)'),
      area: parseField(areaStr, { gt: 0 }, 'Gültigen freien Querschnitt eingeben (> 0 cm²)'),
    };
    const out = runCalc(f, () => calculateAirDiffuser(f.flow.value!, f.area.value!));
    return {
      ...out,
      status: out.result
        ? diffuserStatus(out.result.velocityMs, p.maxVelocityOk, p.maxVelocityWarn)
        : null,
    };
  }, [flowStr, areaStr, p.maxVelocityOk, p.maxVelocityWarn]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    const area = parseDecimalInput(areaStr);
    return result && area !== null
      ? [{ label: 'Freier Querschnitt', value: formatDe(area / 10000, 4), unit: 'm²' }]
      : [];
  }, [result, areaStr]);

  const gaugeMax = Math.max(6, Math.ceil(p.maxVelocityWarn + 1));

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="air_purifier_gen"
        color="var(--cat-lueftung)"
        title="Auslass-Geschwindigkeit"
        subtitle="Effektive Austrittsgeschwindigkeit am Luftauslass."
      />

      {result && status ? (
        <ResultCard
          primaryLabel="Austrittsgeschwindigkeit v eff"
          primaryValue={formatDe(result.velocityMs, 2)}
          primaryUnit="m/s"
          status={{ label: LABEL[status], tone: TONE[status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Austrittsgeschwindigkeit v eff"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <GaugeBar
          label="Austrittsgeschwindigkeit"
          value={result.velocityMs}
          min={0}
          max={gaugeMax}
          unit="m/s"
          zones={[
            { to: p.maxVelocityOk, tone: 'ok' },
            { to: Math.max(p.maxVelocityOk, p.maxVelocityWarn), tone: 'warn' },
            { to: gaugeMax, tone: 'critical' },
          ]}
          labels={[0, p.maxVelocityOk, Math.max(p.maxVelocityOk, p.maxVelocityWarn), gaugeMax]}
          formatValue={(v) => formatDeTrim(v, 1)}
        />
      )}

      <NumberInput
        label="Volumenstrom je Auslass V̇"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />
      <NumberInput
        label="Freier Querschnitt A frei"
        unit="cm²"
        value={areaStr}
        onChange={setAreaStr}
        error={errors.area}
      />
    </div>
  );
}
