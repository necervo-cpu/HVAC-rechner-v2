import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  SelectField,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  INSTALLATIONS,
  INSTALLATION_IDS,
  NOISE_AREAS,
  NOISE_AREA_IDS,
  calculateAcNoise,
  type InstallationId,
  type NoiseAreaId,
  type NoiseStatus,
} from '../calc/acNoiseNeighbor';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<NoiseStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<NoiseStatus, string> = {
  ok: 'Eingehalten',
  warn: 'Knapp',
  critical: 'Überschritten',
};
const INSTALLATION_OPTIONS = INSTALLATION_IDS.map((id) => ({
  value: id,
  label: INSTALLATIONS[id].label,
}));
const AREA_OPTIONS = NOISE_AREA_IDS.map((id) => ({
  value: id,
  label: `${NOISE_AREAS[id].label} nachts (${NOISE_AREAS[id].limitDb} dB)`,
}));
const DISTANCE_CHIPS = [3, 5, 8, 10].map((v) => ({ value: v, label: `${v} m` }));

export function AcNoiseNeighborCalculator() {
  const {
    presets: { acNoiseNeighbor: p },
  } = useCalcPresets();
  const [lwaStr, setLwaStr] = useState('55');
  const [distStr, setDistStr] = useState('5');
  const [installation, setInstallation] = useState<InstallationId>('wall');
  const [area, setArea] = useState<NoiseAreaId>(p.defaultArea);

  const { result, error, errors } = useMemo(() => {
    const f = {
      lwa: parseField(lwaStr, { gt: 0 }, 'Gültigen Schallleistungspegel eingeben (> 0 dB(A))'),
      dist: parseField(distStr, { gt: 0 }, 'Gültigen Abstand eingeben (> 0 m)'),
    };
    return runCalc(f, () => calculateAcNoise(f.lwa.value!, f.dist.value!, installation, area));
  }, [lwaStr, distStr, installation, area]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Richtwert nachts', value: String(result.limitDb), unit: 'dB(A)' },
            {
              label: result.marginDb >= 0 ? 'Reserve zum Richtwert' : 'Überschreitung',
              value: formatDe(Math.abs(result.marginDb), 1),
              unit: 'dB',
            },
            {
              label: 'Mindestabstand für den Richtwert',
              value: formatDe(result.minDistanceM, 1),
              unit: 'm',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="hearing"
        color="var(--cat-klima)"
        title="TA-Lärm-Check Außengerät"
        subtitle="Beurteilungspegel am Nachbarfenster gegen den Nachtrichtwert."
      />

      {result ? (
        <ResultCard
          primaryLabel="Pegel am Nachbarfenster"
          primaryValue={formatDe(result.levelDb, 1)}
          primaryUnit="dB(A)"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Pegel am Nachbarfenster"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result?.nearField && (
        <aside
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-yellow)]"
            aria-hidden="true"
          >
            info
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Nahfeld (&lt; 1 m): Die Fernfeldformel ist unter 1 m Abstand ungenau und kann Pegel über
            L WA liefern.
          </p>
        </aside>
      )}

      {result && (
        <GaugeBar
          label="Beurteilungspegel gegen Richtwert"
          value={result.levelDb}
          min={15}
          max={65}
          unit="dB(A)"
          zones={[
            { to: result.limitDb - 3, tone: 'ok' },
            { to: result.limitDb, tone: 'warn' },
            { to: 65, tone: 'critical' },
          ]}
          labels={[15, result.limitDb - 3, result.limitDb, 65]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <NumberInput
        label="Schallleistungspegel L WA"
        unit="dB(A)"
        value={lwaStr}
        onChange={setLwaStr}
        error={errors.lwa}
      />

      <div className="space-y-2">
        <NumberInput
          label="Abstand zum Nachbarfenster r"
          unit="m"
          value={distStr}
          onChange={setDistStr}
          error={errors.dist}
        />
        <QuickChips
          title="Typischer Abstand"
          chips={DISTANCE_CHIPS}
          current={parseDecimalInput(distStr)}
          onSelect={(v) => setDistStr(String(v))}
        />
      </div>

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Aufstellung
        </span>
        <SegmentedControl
          ariaLabel="Aufstellung"
          options={INSTALLATION_OPTIONS}
          value={installation}
          onChange={setInstallation}
        />
        <p className="text-[12px] text-[var(--text-tertiary)]">
          Richtwirkungsmaß +{INSTALLATIONS[installation].di} dB (Q = {INSTALLATIONS[installation].q}
          )
        </p>
      </div>

      <SelectField label="Gebiet" value={area} options={AREA_OPTIONS} onChange={setArea} />
    </div>
  );
}
