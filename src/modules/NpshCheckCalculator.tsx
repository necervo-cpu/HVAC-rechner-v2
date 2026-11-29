import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultStatusTone,
} from '../components';
import { calculateNpsh, type NpshStatus } from '../calc/npshCheck';
import { formatDe } from '../lib/format';
import { req, safeCalc } from '../lib/safeCalc';

const TONE: Record<NpshStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<NpshStatus, string> = {
  ok: 'Ausreichend',
  warn: 'Knapp',
  critical: 'Kavitationsgefahr',
};

export function NpshCheckCalculator() {
  const [pStr, setPStr] = useState('0');
  const [tStr, setTStr] = useState('60');
  const [hStr, setHStr] = useState('0');
  const [lossStr, setLossStr] = useState('0.5');
  const [reqStr, setReqStr] = useState('1.5');

  const { result, error } = useMemo(
    () =>
      safeCalc(() =>
        calculateNpsh({
          inletBarG: req(pStr),
          tempC: req(tStr),
          heightM: req(hStr),
          lossM: req(lossStr),
          npshReqM: req(reqStr),
        })
      ),
    [pStr, tStr, hStr, lossStr, reqStr]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="warning"
        color="var(--cat-pumpen)"
        title="NPSH & Kavitations-Check"
        subtitle="NPSH vorh. = (p z + 1,013 − p D) · 10⁵/(ρ·g) + H z − H v,s."
      />

      {result ? (
        <ResultCard
          primaryLabel="NPSH vorhanden"
          primaryValue={formatDe(result.npshAvailM, 2)}
          primaryUnit="m"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={[
            { label: 'Dampfdruck p D', value: formatDe(result.vaporBar, 3), unit: 'bar (abs.)' },
            {
              label: 'NPSH erforderlich + 0,5 m',
              value: formatDe(result.npshTargetM, 2),
              unit: 'm',
            },
            { label: 'Mindest-Vordruck', value: formatDe(result.minInletBarG, 2), unit: 'bar ü' },
          ]}
        />
      ) : (
        <ResultCard primaryLabel="NPSH vorhanden" primaryValue="—" emptyText={error ?? ''} />
      )}

      {result && (
        <GaugeBar
          label="Sicherheitsreserve NPSH vorh. gegen NPSH erf. + 0,5 m"
          unit="m"
          value={result.npshAvailM}
          min={0}
          max={Math.max(result.npshTargetM * 2, result.npshAvailM)}
          zones={[
            { to: result.npshTargetM - 0.5, tone: 'critical' },
            { to: result.npshTargetM, tone: 'warn' },
            { to: Math.max(result.npshTargetM * 2, result.npshAvailM), tone: 'ok' },
          ]}
          formatValue={(v) => formatDe(v, 1)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Zulaufdruck p z"
          unit="bar ü"
          value={pStr}
          onChange={setPStr}
          allowNegative
        />
        <NumberInput label="Medientemperatur" unit="°C" value={tStr} onChange={setTStr} />
      </div>
      <NumberInput
        label="Geodätische Zulaufhöhe H z (negativ = Saugbetrieb)"
        unit="m"
        value={hStr}
        onChange={setHStr}
        allowNegative
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Saugleitungsverlust" unit="m" value={lossStr} onChange={setLossStr} />
        <NumberInput label="NPSH erforderlich" unit="m" value={reqStr} onChange={setReqStr} />
      </div>
    </div>
  );
}
