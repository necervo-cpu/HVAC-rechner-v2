import { useMemo, useState } from 'react';
import { ModuleHeader, QuickChips, SegmentedControl } from '../components';
import {
  SCALE_FACTORS,
  convertRegister,
  type RegisterFormat,
  type RegisterResult,
} from '../calc/modbusConverter';
import { formatDeSig } from '../lib/format';

const FORMAT_HINT: Record<RegisterFormat, string> = {
  dec: 'z. B. 65516 oder −20',
  hex: 'z. B. 0xFFEC',
  bin: 'z. B. 1111 1111 1110 1100',
};

const SCALE_CHIPS = SCALE_FACTORS.map((f) => ({
  value: f,
  label: `×${String(f).replace('.', ',')}`,
}));

export function ModbusConverterCalculator() {
  const [format, setFormat] = useState<RegisterFormat>('hex');
  const [text, setText] = useState('0xFFEC');
  const [factor, setFactor] = useState<number>(0.1);

  const { result, error } = useMemo<{ result: RegisterResult | null; error: string | null }>(() => {
    try {
      return { result: convertRegister(text, format, factor), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Berechnungsfehler' };
    }
  }, [text, format, factor]);

  const rows: { label: string; value: string }[] = result
    ? [
        { label: 'UInt16', value: String(result.uint16) },
        { label: 'Int16 (Zweierkomplement)', value: String(result.int16) },
        { label: 'Hex', value: result.hex },
        { label: 'Binär', value: result.binary },
        { label: 'High-Byte', value: String(result.highByte) },
        { label: 'Low-Byte', value: String(result.lowByte) },
        {
          label: `Skaliert (Int16 ${String(factor).replace('.', ',')})`,
          value: formatDeSig(result.scaledSigned, 8),
        },
        {
          label: `Skaliert (UInt16 ${String(factor).replace('.', ',')})`,
          value: formatDeSig(result.scaledUnsigned, 8),
        },
      ]
    : [];

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="memory"
        color="var(--cat-msr)"
        title="Modbus Register-Umrechner"
        subtitle="16-Bit-Register als Dezimal, Hex und Binär mit Skalierung."
      />

      <section
        aria-label="Umgerechnete Werte"
        className="rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-5 py-3"
      >
        {result ? (
          rows.map((row) => (
            <div
              key={row.label}
              className="flex min-h-[48px] items-center justify-between gap-4 border-b border-[var(--border-separator)] py-2 last:border-b-0"
            >
              <span className="text-[14px] text-[var(--text-secondary)]">{row.label}</span>
              <span className="numeric text-right whitespace-nowrap tabular-nums font-[var(--font-mono)] text-[16px] font-medium text-[var(--text-primary)]">
                {row.value}
              </span>
            </div>
          ))
        ) : (
          <p className="py-2 text-[15px] text-[var(--text-tertiary)]">{error}</p>
        )}
      </section>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Eingabeformat
        </label>
        <SegmentedControl<RegisterFormat>
          ariaLabel="Eingabeformat"
          value={format}
          onChange={(f) => {
            setFormat(f);
            setText('');
          }}
          options={[
            { value: 'dec', label: 'Dezimal' },
            { value: 'hex', label: 'Hex' },
            { value: 'bin', label: 'Binär' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <label
          htmlFor="modbus-input"
          className="text-[13px] font-medium text-[var(--text-secondary)]"
        >
          Registerwert
        </label>
        <input
          id="modbus-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          inputMode={format === 'hex' ? 'text' : format === 'bin' ? 'numeric' : 'text'}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder={FORMAT_HINT[format]}
          aria-invalid={error !== null}
          className="liquid-surface-inner min-h-[48px] w-full rounded-[var(--radius-control)] border border-transparent px-4 text-[16px] tabular-nums font-[var(--font-mono)] text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
        {error && text.trim() !== '' && (
          <p className="text-[13px] text-[var(--system-red)]">{error}</p>
        )}
      </div>

      <QuickChips
        title="Skalierungsfaktor"
        chips={SCALE_CHIPS}
        current={factor}
        onSelect={setFactor}
      />
    </div>
  );
}
