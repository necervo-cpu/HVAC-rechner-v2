import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculateCompressionRatio, type CompressionStatus } from '../calc/compressionRatio';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<CompressionStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<CompressionStatus, string> = {
  ok: 'In Ordnung',
  warn: 'Erhöht',
  critical: 'Zu hoch',
};

export function CompressionRatioCalculator() {
  const {
    presets: { compressionRatio: p },
  } = useCalcPresets();
  const [p0Str, setP0Str] = useState('4');
  const [pcStr, setPcStr] = useState('24');

  const { result, error, errors } = useMemo(() => {
    const f = {
      p0: parseField(p0Str, { gt: -1.013 }, 'Saugdruck über −1,013 bar (ü) eingeben'),
      pc: parseField(pcStr, { gt: -1.013 }, 'Hochdruck über −1,013 bar (ü) eingeben'),
    };
    const out = runCalc(f, () => {
      const r = calculateCompressionRatio(f.p0.value!, f.pc.value!);
      const status: CompressionStatus =
        r.ratio <= p.okMax + 1e-9 ? 'ok' : r.ratio <= p.warnMax + 1e-9 ? 'warn' : 'critical';
      return { ...r, status };
    });
    if (f.p0.value !== null && f.pc.value !== null && f.pc.value <= f.p0.value)
      out.errors.pc = 'Hochdruck muss größer als der Saugdruck sein';
    return out;
  }, [p0Str, pcStr, p.okMax, p.warnMax]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Saugdruck absolut', value: formatDe(result.suctionAbsBar, 2), unit: 'bar' },
            { label: 'Hochdruck absolut', value: formatDe(result.dischargeAbsBar, 2), unit: 'bar' },
          ]
        : [],
    [result]
  );

  const gaugeMax = Math.max(12, Math.ceil(p.warnMax + 3));

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="speed"
        color="var(--cat-klima)"
        title="Verdichter-Druckverhältnis"
        subtitle="Π = (p c + 1,013) / (p 0 + 1,013) aus Saug- und Hochdruck."
      />

      {result && !errors.pc ? (
        <ResultCard
          primaryLabel="Druckverhältnis Π"
          primaryValue={formatDe(result.ratio, 2)}
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Druckverhältnis Π"
          primaryValue="—"
          emptyText={error ?? 'Bitte beide Drücke mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && !errors.pc && (
        <GaugeBar
          label="Druckverhältnis"
          value={result.ratio}
          min={1}
          max={gaugeMax}
          zones={[
            { to: p.okMax, tone: 'ok' },
            { to: p.warnMax, tone: 'warn' },
            { to: gaugeMax, tone: 'critical' },
          ]}
          labels={[1, p.okMax, p.warnMax, gaugeMax]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Saugdruck p₀"
          unit="bar (ü)"
          value={p0Str}
          onChange={setP0Str}
          allowNegative
          error={errors.p0}
        />
        <NumberInput
          label="Hochdruck p c"
          unit="bar (ü)"
          value={pcStr}
          onChange={setPcStr}
          allowNegative
          error={errors.pc}
        />
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Hohe Druckverhältnisse führen zu hoher Heißgastemperatur und mindern den Liefergrad des
        Verdichters.
      </p>
    </div>
  );
}
