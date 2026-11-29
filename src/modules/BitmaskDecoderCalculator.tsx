import { useState } from 'react';
import { ModuleHeader, ResultCard, type ResultSecondaryItem } from '../components';
import {
  WORD_BITS,
  activeBits,
  formatBinaryWord,
  formatHexWord,
  parseStatusWord,
  toggleBit,
} from '../calc/bitmaskDecoder';

const BIT_ROWS = [
  [15, 14, 13, 12],
  [11, 10, 9, 8],
  [7, 6, 5, 4],
  [3, 2, 1, 0],
];

export function BitmaskDecoderCalculator() {
  const [text, setText] = useState('5');
  const [value, setValue] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const handleText = (raw: string) => {
    setText(raw);
    if (raw.trim() === '') {
      setError('Wert 0–65535 oder 0x0000–0xFFFF eingeben');
      return;
    }
    const parsed = parseStatusWord(raw);
    if (parsed === null) {
      setError('Wert 0–65535 oder 0x0000–0xFFFF eingeben');
      return;
    }
    setError(null);
    setValue(parsed);
  };

  const handleBit = (bit: number) => {
    const next = toggleBit(value, bit);
    setValue(next);
    setError(null);
    setText(/^\s*0x/i.test(text) || /h\s*$/i.test(text) ? formatHexWord(next) : String(next));
  };

  const bits = activeBits(value);
  const items: ResultSecondaryItem[] = [
    { label: 'Hex', value: formatHexWord(value) },
    { label: 'Dezimal', value: String(value) },
    { label: 'Binär', value: formatBinaryWord(value) },
  ];

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="grid_on"
        color="var(--cat-msr)"
        title="Bitmasken- & Statuswort-Decoder"
        subtitle="16-Bit-Statuswort als Zahl oder per Bit-Schalter dekodieren."
      />

      <ResultCard
        primaryLabel="Aktive Bits"
        primaryValue={bits.length > 0 ? bits.join(', ') : 'keine'}
        status={{ label: `${bits.length} von ${WORD_BITS} gesetzt`, tone: 'info' }}
        items={items}
      />

      <div className="ag-input-group">
        <label htmlFor="bitmask-word">Statuswort (Dezimal oder Hex)</label>
        <div className={`ag-input-wrapper${error ? ' has-error' : ''}`}>
          <input
            id="bitmask-word"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            value={text}
            onChange={(e) => handleText(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'bitmask-word-error' : undefined}
            placeholder="5 oder 0x0005"
          />
          <span className="ag-unit-tag" aria-hidden="true">
            16 Bit
          </span>
        </div>
        {error && (
          <p
            id="bitmask-word-error"
            role="alert"
            className="text-[13px] font-medium text-[var(--system-red)]"
          >
            {error}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Einzelne Bits umschalten
        </span>
        <div className="space-y-2">
          {BIT_ROWS.map((row) => (
            <div key={row[0]} className="grid grid-cols-4 gap-2">
              {row.map((bit) => {
                const on = (value & (1 << bit)) !== 0;
                return (
                  <button
                    key={bit}
                    type="button"
                    aria-pressed={on}
                    aria-label={`Bit ${bit}`}
                    onClick={() => handleBit(bit)}
                    className={`liquid-surface-inner flex min-h-[56px] flex-col items-center justify-center rounded-[var(--radius-control)] whitespace-nowrap tabular-nums transition-transform active:scale-95 ${
                      on
                        ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="text-[12px]">Bit {bit}</span>
                    <span className="text-[17px] font-semibold">{on ? '1' : '0'}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
