import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  BAUD_RATES,
  LOAD_LIMITS,
  checkRs485Bus,
  type BusResult,
  type BusStatus,
  type TransceiverLoad,
} from '../calc/rs485Bus';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const TONE: Record<BusStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<BusStatus, string> = {
  ok: 'Bus in Ordnung',
  warn: 'Grenzbereich',
  critical: 'Nicht zulässig',
};
const BAUD_CHIPS = BAUD_RATES.map((b) => ({ value: b, label: String(b) }));

export function Rs485BusCalculator() {
  const [baud, setBaud] = useState<number>(19200);
  const [lengthStr, setLengthStr] = useState('200');
  const [devStr, setDevStr] = useState('16');
  const [load, setLoad] = useState<TransceiverLoad>('1');

  const { result, error, errors } = useMemo<{
    result: BusResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const l = parseDecimalInput(lengthStr);
    const n = parseDecimalInput(devStr);
    if (l === null || l <= 0) errs.l = 'Gültige Buslänge eingeben (> 0 m)';
    if (n === null || n < 1 || !Number.isInteger(n)) errs.n = 'Ganze Teilnehmerzahl eingeben (≥ 1)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: checkRs485Bus(baud, l!, n!, load), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [baud, lengthStr, devStr, load]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Max. Teilnehmer', value: String(result.maxDevices) },
      { label: 'Max. empfohlene Länge', value: String(result.maxLengthM), unit: 'm' },
      { label: 'Länge ausgelastet', value: formatDe(result.lengthPercent, 0), unit: '%' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="lan"
        color="var(--cat-msr)"
        title="RS485 / Modbus-Buscheck"
        subtitle="Teilnehmerzahl und Buslänge gegen die Grenzwerte prüfen (Richtwerte)."
      />

      {result ? (
        <ResultCard
          primaryLabel="Bus-Auslastung (Teilnehmer)"
          primaryValue={formatDe(result.utilizationPercent, 0)}
          primaryUnit="%"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Bus-Auslastung (Teilnehmer)"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && result.issues.length > 0 && (
        <aside
          role={result.status === 'critical' ? 'alert' : 'note'}
          className={`rounded-[var(--radius-control)] border px-3.5 py-3 ${result.status === 'critical' ? 'border-[var(--system-red-border)] bg-[var(--system-red-tint)]' : 'border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)]'}`}
        >
          <ul className="list-disc space-y-1 pl-4 text-[14px] text-[var(--text-primary)]">
            {result.issues.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </aside>
      )}

      <aside
        role="note"
        className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-blue-border)] bg-[var(--system-blue-tint)] px-3.5 py-3"
      >
        <span
          className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-blue)]"
          aria-hidden="true"
        >
          info
        </span>
        <p className="text-[14px] text-[var(--text-primary)]">
          120 Ω Abschlusswiderstand an beiden Busenden, sonst nirgends. Als Linie verdrahten, ohne
          Stichleitungen.
        </p>
      </aside>

      <QuickChips title="Baudrate" chips={BAUD_CHIPS} current={baud} onSelect={setBaud} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Buslänge L"
          unit="m"
          value={lengthStr}
          onChange={setLengthStr}
          error={errors.l}
        />
        <NumberInput
          label="Teilnehmer n"
          unit="Stk."
          value={devStr}
          onChange={setDevStr}
          error={errors.n}
        />
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Transceiver-Last
        </label>
        <SegmentedControl<TransceiverLoad>
          ariaLabel="Transceiver-Last"
          value={load}
          onChange={setLoad}
          options={(Object.keys(LOAD_LIMITS) as TransceiverLoad[]).map((l) => ({
            value: l,
            label: `${LOAD_LIMITS[l].label} (${LOAD_LIMITS[l].maxDevices})`,
          }))}
        />
      </section>
    </div>
  );
}
