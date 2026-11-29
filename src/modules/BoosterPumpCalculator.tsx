import { useMemo, useState } from 'react';
import { GaugeBar, ModuleHeader, NumberInput, ResultCard } from '../components';
import { calculateBooster } from '../calc/boosterPump';
import { formatDe } from '../lib/format';
import { req, safeCalc } from '../lib/safeCalc';

export function BoosterPumpCalculator() {
  const [hStr, setHStr] = useState('20');
  const [flowStr, setFlowStr] = useState('1.5');
  const [lossStr, setLossStr] = useState('0.8');
  const [inStr, setInStr] = useState('2');

  const { result, error } = useMemo(
    () =>
      safeCalc(() => ({
        calc: calculateBooster({
          heightM: req(hStr),
          flowPressureBar: req(flowStr),
          lossBar: req(lossStr),
          inletBar: req(inStr),
        }),
        flow: req(flowStr),
      })),
    [hStr, flowStr, lossStr, inStr]
  );
  const r = result?.calc;
  const flow = result?.flow ?? 0;
  const gaugeMax = r ? Math.max(r.restWithBar, r.restWithoutBar, flow) + 1 : 1;
  const gaugeMin = r ? Math.floor(Math.min(0, r.restWithoutBar)) : 0;

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="apartment"
        color="var(--cat-pumpen)"
        title="Druckerhöhungsanlage"
        subtitle="Δp = H geo / 10,197 + p Fließ + p Verlust − p Zulauf."
      />

      {r ? (
        r.required ? (
          <ResultCard
            primaryLabel="Benötigte Druckerhöhung Δp"
            primaryValue={formatDe(r.deltaPBar, 2)}
            primaryUnit="bar"
            items={[{ label: 'Förderhöhe H', value: formatDe(r.headM, 1), unit: 'm' }]}
          />
        ) : (
          <ResultCard
            primaryLabel="Benötigte Druckerhöhung Δp"
            primaryValue="0"
            primaryUnit="bar"
            status={{ label: 'Nicht erforderlich', tone: 'ok' }}
            items={[{ label: 'Hinweis', value: 'Keine Druckerhöhung erforderlich' }]}
          />
        )
      ) : (
        <ResultCard
          primaryLabel="Benötigte Druckerhöhung Δp"
          primaryValue="—"
          emptyText={error ?? ''}
        />
      )}

      {r && (
        <div className="space-y-3">
          {(
            [
              ['Restdruck am höchsten Verbraucher ohne Anlage', r.restWithoutBar],
              ['Restdruck am höchsten Verbraucher mit Anlage', r.restWithBar],
            ] as const
          ).map(([label, value]) => (
            <GaugeBar
              key={label}
              label={label}
              unit="bar"
              value={value}
              min={gaugeMin}
              max={gaugeMax}
              zones={[
                { to: flow, tone: 'critical' },
                { to: gaugeMax, tone: 'ok' },
              ]}
              formatValue={(v) => formatDe(v, 1)}
            />
          ))}
        </div>
      )}

      <NumberInput label="Geodätische Höhe H geo" unit="m" value={hStr} onChange={setHStr} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Mindest-Fließdruck" unit="bar" value={flowStr} onChange={setFlowStr} />
        <NumberInput
          label="Rohr- und Armaturenverluste"
          unit="bar"
          value={lossStr}
          onChange={setLossStr}
        />
      </div>
      <NumberInput
        label="Minimaler Zulaufdruck Stadtnetz"
        unit="bar"
        value={inStr}
        onChange={setInStr}
      />
    </div>
  );
}
