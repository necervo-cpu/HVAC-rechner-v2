import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { addSoundLevels, levelAtDistance } from '../calc/soundLevel';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

type Mode = 'addition' | 'distance';
const COUNT_CHIPS = [2, 3, 4].map((n) => ({ value: n, label: `${n} Quellen` }));

export function SoundLevelCalculator() {
  const [mode, setMode] = useState<Mode>('addition');
  const [count, setCount] = useState(2);
  const [levels, setLevels] = useState<string[]>(['50', '50', '45', '45']);
  const [l1Str, setL1Str] = useState('60');
  const [r1Str, setR1Str] = useState('1');
  const [r2Str, setR2Str] = useState('10');

  const { value, error, errors, items } = useMemo<{
    value: number | null;
    error: string | null;
    errors: Record<string, string>;
    items: ResultSecondaryItem[];
  }>(() => {
    const errs: Record<string, string> = {};
    if (mode === 'addition') {
      const parsed = levels.slice(0, count).map((l) => parseDecimalInput(l));
      parsed.forEach((p, i) => {
        if (p === null) errs[`l${i}`] = 'Schallpegel eingeben';
      });
      if (Object.keys(errs).length > 0)
        return { value: null, error: null, errors: errs, items: [] };
      try {
        const total = addSoundLevels(parsed as number[]);
        const loudest = Math.max(...(parsed as number[]));
        return {
          value: total,
          error: null,
          errors: {},
          items: [
            {
              label: 'Zuschlag zur lautesten Quelle',
              value: `+${formatDe(total - loudest, 1)}`,
              unit: 'dB',
            },
          ],
        };
      } catch (e) {
        return {
          value: null,
          error: e instanceof Error ? e.message : 'Berechnungsfehler',
          errors: {},
          items: [],
        };
      }
    }
    const l1 = parseDecimalInput(l1Str);
    const r1 = parseDecimalInput(r1Str);
    const r2 = parseDecimalInput(r2Str);
    if (l1 === null) errs.l1 = 'Schallpegel eingeben';
    if (r1 === null || r1 <= 0) errs.r1 = 'Abstand eingeben (> 0 m)';
    if (r2 === null || r2 <= 0) errs.r2 = 'Abstand eingeben (> 0 m)';
    if (Object.keys(errs).length > 0) return { value: null, error: null, errors: errs, items: [] };
    try {
      const l2 = levelAtDistance(l1!, r1!, r2!);
      return {
        value: l2,
        error: null,
        errors: {},
        items: [
          {
            label: 'Änderung',
            value: `${l2 - l1! >= 0 ? '+' : '−'}${formatDe(Math.abs(l2 - l1!), 1)}`,
            unit: 'dB',
          },
        ],
      };
    } catch (e) {
      return {
        value: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
        items: [],
      };
    }
  }, [mode, count, levels, l1Str, r1Str, r2Str]);

  const label = mode === 'addition' ? 'Gesamtpegel' : 'Pegel im neuen Abstand';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="volume_up"
        color="var(--cat-lueftung)"
        title="Schallpegel-Addition & Abstand"
        subtitle="Pegel addieren oder auf einen anderen Abstand umrechnen (Freifeld-Überschlag)."
      />

      {value !== null ? (
        <ResultCard
          primaryLabel={label}
          primaryValue={formatDe(value, 1)}
          primaryUnit="dB(A)"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={label}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<Mode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'addition', label: 'Addition' },
            { value: 'distance', label: 'Abstand' },
          ]}
        />
      </section>

      {mode === 'addition' ? (
        <div className="space-y-4">
          <QuickChips
            title="Anzahl Schallquellen"
            chips={COUNT_CHIPS}
            current={count}
            onSelect={setCount}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {levels.slice(0, count).map((l, i) => (
              <NumberInput
                key={i}
                label={`Quelle ${i + 1}`}
                unit="dB(A)"
                value={l}
                onChange={(raw) => setLevels((prev) => prev.map((x, k) => (k === i ? raw : x)))}
                allowNegative
                error={errors[`l${i}`]}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <NumberInput
            label="Pegel L₁"
            unit="dB(A)"
            value={l1Str}
            onChange={setL1Str}
            allowNegative
            error={errors.l1}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <NumberInput
              label="Abstand r₁"
              unit="m"
              value={r1Str}
              onChange={setR1Str}
              error={errors.r1}
            />
            <NumberInput
              label="Neuer Abstand r₂"
              unit="m"
              value={r2Str}
              onChange={setR2Str}
              error={errors.r2}
            />
          </div>
        </div>
      )}
    </div>
  );
}
