import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { CompareBar } from '../components/charts';
import { calculateKwlBalance, type BalanceResult, type BalanceStatus } from '../calc/kwlBalance';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

interface Room {
  id: number;
  name: string;
  flow: string;
}

const TONE: Record<BalanceStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<BalanceStatus, string> = {
  ok: 'Ausgeglichen',
  warn: 'Abweichung',
  critical: 'Unausgeglichen',
};

let nextId = 100;
const makeRoom = (name: string, flow: string): Room => ({ id: nextId++, name, flow });

interface RoomListProps {
  title: string;
  rooms: Room[];
  onChange: (rooms: Room[]) => void;
  addLabel: string;
  defaultName: string;
}

function RoomList({ title, rooms, onChange, addLabel, defaultName }: RoomListProps) {
  const update = (id: number, patch: Partial<Room>) =>
    onChange(rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  return (
    <section className="space-y-2">
      <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">{title}</h2>
      <div className="space-y-2">
        {rooms.map((room) => {
          const parsed = parseDecimalInput(room.flow);
          const invalid = room.flow.trim() !== '' && (parsed === null || parsed < 0);
          return (
            <div key={room.id} className="flex items-center gap-2">
              <input
                type="text"
                value={room.name}
                onChange={(e) => update(room.id, { name: e.target.value })}
                aria-label="Raumname"
                className="min-h-[48px] min-w-0 flex-1 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-control)] bg-[var(--color-surface-input)] px-3 text-[16px] text-[var(--text-primary)] outline-none focus:border-[var(--color-ring)]"
              />
              <div className="relative w-[112px] shrink-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={room.flow}
                  onChange={(e) =>
                    update(room.id, { flow: e.target.value.replace(/[^0-9.,]/g, '') })
                  }
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label={`Luftmenge ${room.name} in Kubikmeter pro Stunde`}
                  aria-invalid={invalid}
                  className={`min-h-[48px] w-full rounded-[var(--radius-control)] border-[1.5px] bg-[var(--color-surface-input)] pr-2 pl-3 text-right font-mono text-[16px] font-semibold tabular-nums outline-none focus:border-[var(--color-ring)] ${invalid ? 'border-[var(--color-destructive)] text-[var(--system-red)]' : 'border-[var(--color-border-control)] text-[var(--text-primary)]'}`}
                />
              </div>
              <span className="w-9 shrink-0 text-[12px] whitespace-nowrap text-[var(--text-tertiary)]">
                m³/h
              </span>
              <button
                type="button"
                onClick={() => onChange(rooms.filter((r) => r.id !== room.id))}
                aria-label={`${room.name} löschen`}
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] text-[var(--system-red)] transition-transform active:scale-95"
              >
                <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
                  delete
                </span>
              </button>
            </div>
          );
        })}
        {rooms.length === 0 && (
          <p className="text-[14px] text-[var(--text-tertiary)]">
            Noch kein Raum. Mit „{addLabel}“ hinzufügen.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange([...rooms, makeRoom(`${defaultName} ${rooms.length + 1}`, '')])}
        className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] text-[14px] font-medium text-[var(--accent)] transition-transform active:scale-95"
      >
        <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
          add
        </span>
        {addLabel}
      </button>
    </section>
  );
}

export function KwlBalanceCalculator() {
  const [supply, setSupply] = useState<Room[]>(() => [
    makeRoom('Wohnzimmer', '45'),
    makeRoom('Schlafzimmer', '30'),
    makeRoom('Kinderzimmer', '25'),
  ]);
  const [extract, setExtract] = useState<Room[]>(() => [
    makeRoom('Küche', '45'),
    makeRoom('Bad', '40'),
    makeRoom('WC', '15'),
  ]);

  const { result, error } = useMemo<{ result: BalanceResult | null; error: string | null }>(() => {
    const toNumbers = (rooms: Room[]) =>
      rooms.map((r) => (r.flow.trim() === '' ? 0 : parseDecimalInput(r.flow)));
    const s = toNumbers(supply);
    const e = toNumbers(extract);
    if ([...s, ...e].some((v) => v === null))
      return { result: null, error: 'Alle Luftmengen mit gültigen Zahlen füllen.' };
    try {
      return { result: calculateKwlBalance(s as number[], e as number[]), error: null };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : 'Berechnungsfehler' };
    }
  }, [supply, extract]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Summe Zuluft', value: formatDeTrim(result.supplyM3h, 1), unit: 'm³/h' },
      { label: 'Summe Abluft', value: formatDeTrim(result.extractM3h, 1), unit: 'm³/h' },
      { label: 'Abweichung', value: formatDe(result.differencePercent, 1), unit: '%' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="balance"
        color="var(--cat-lueftung)"
        title="KWL-Luftmengen-Balance"
        subtitle="Zuluft gegen Abluft, Differenz bezogen auf die größere Summe."
      />

      {result ? (
        <ResultCard
          primaryLabel="Differenz (Zuluft − Abluft)"
          primaryValue={`${result.differenceM3h > 0 ? '+' : ''}${formatDeTrim(result.differenceM3h, 1)}`}
          primaryUnit="m³/h"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Differenz (Zuluft − Abluft)"
          primaryValue="—"
          emptyText={error ?? ''}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="Summe Zuluft gegen Summe Abluft"
          items={[
            {
              label: 'Summe Zuluft',
              value: result.supplyM3h,
              display: `${formatDeTrim(result.supplyM3h, 1)} m³/h`,
            },
            {
              label: 'Summe Abluft',
              value: result.extractM3h,
              display: `${formatDeTrim(result.extractM3h, 1)} m³/h`,
            },
          ]}
        />
      )}

      <RoomList
        title="Zuluft-Räume"
        rooms={supply}
        onChange={setSupply}
        addLabel="Zuluft-Raum"
        defaultName="Zuluft"
      />
      <RoomList
        title="Abluft-Räume"
        rooms={extract}
        onChange={setExtract}
        addLabel="Abluft-Raum"
        defaultName="Abluft"
      />
    </div>
  );
}
