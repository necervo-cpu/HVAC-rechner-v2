import { useId, useMemo, useState } from 'react';
import { ModuleHeader, QuickChips, ResultCard } from '../components';
import { decodePumpType } from '../calc/pumpTypeDecoder';
import { formatDe } from '../lib/format';
import { safeCalc } from '../lib/safeCalc';

const CHIPS = ['25-40 180', '25-60 180', '32-80 180', '25-60 N 180', '15-14 B'].map((v) => ({
  value: v,
  label: v,
}));

export function PumpTypeDecoderCalculator() {
  const [text, setText] = useState('25-60 N 180');
  const id = useId();
  const { result, error } = useMemo(() => safeCalc(() => decodePumpType(text)), [text]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="qr_code"
        color="var(--cat-pumpen)"
        title="Umwälzpumpen-Typenschlüssel"
        subtitle="DN, Gewinde, max. Förderhöhe, Baulänge und Werkstoff aus der Typbezeichnung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Max. Förderhöhe"
          primaryValue={formatDe(result.maxHeadM, 1)}
          primaryUnit="m"
          items={[
            { label: 'Nennweite', value: `DN ${result.nominalSize}` },
            { label: 'Anschluss', value: result.connection },
            {
              label: 'Baulänge',
              value:
                result.buildLengthMm === null ? 'nicht angegeben' : `${result.buildLengthMm} mm`,
            },
            { label: 'Werkstoff', value: result.materialLabel },
            { label: 'Einsatz', value: result.materialUse },
          ]}
        />
      ) : (
        <ResultCard primaryLabel="Max. Förderhöhe" primaryValue="—" emptyText={error ?? ''} />
      )}

      <div className="space-y-2">
        <label htmlFor={id} className="text-[13px] font-medium text-[var(--text-secondary)]">
          Typenschlüssel
        </label>
        <input
          id={id}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="25-60 N 180"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          className="liquid-surface-inner min-h-[48px] w-full rounded-[var(--radius-control)] px-4 text-[16px] font-medium text-[var(--text-primary)] outline-none"
        />
      </div>
      <QuickChips title="Schnellwahl" chips={CHIPS} current={text.trim()} onSelect={setText} />
    </div>
  );
}
