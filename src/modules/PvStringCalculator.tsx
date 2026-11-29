import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { calculatePvString, type PvStatus, type PvStringResult } from '../calc/pvString';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<PvStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<PvStatus, string> = {
  ok: 'Spannung in Ordnung',
  warn: 'Knapp (≥ 95 %)',
  critical: 'Überspannung',
};
const INVERTER_CHIPS = [600, 1000, 1100].map((v) => ({ value: v, label: `${v} V` }));

export function PvStringCalculator() {
  const {
    presets: { pvString: p },
  } = useCalcPresets();

  const [uocStr, setUocStr] = useState('40');
  const [betaStr, setBetaStr] = useState(() => presetToInputText(p.defaultTempCoeff));
  const [tminStr, setTminStr] = useState(() => presetToInputText(p.defaultMinTemp));
  const [nStr, setNStr] = useState('10');
  const [umaxStr, setUmaxStr] = useState(() => presetToInputText(p.defaultMaxInverterV));

  const { result, error, errors } = useMemo<{
    result: PvStringResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const uoc = parseDecimalInput(uocStr);
    const beta = parseDecimalInput(betaStr);
    const tmin = parseDecimalInput(tminStr);
    const n = parseDecimalInput(nStr);
    const umax = parseDecimalInput(umaxStr);
    if (uoc === null || uoc <= 0) errs.uoc = 'Gültige Leerlaufspannung eingeben (> 0 V)';
    if (beta === null || beta > 0) errs.beta = 'Koeffizienten negativ eingeben, z. B. −0,28';
    if (tmin === null) errs.tmin = 'Temperatur eingeben';
    if (n === null || n < 1 || !Number.isInteger(n)) errs.n = 'Ganze Modulanzahl eingeben (≥ 1)';
    if (umax === null || umax <= 0) errs.umax = 'Gültige Spannung eingeben (> 0 V)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculatePvString({
          uocV: uoc!,
          tempCoeffPercentPerK: beta!,
          minTempC: tmin!,
          modules: n!,
          maxInverterV: umax!,
        }),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [uocStr, betaStr, tminStr, nStr, umaxStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Anteil an U max', value: formatDe(result.percentOfMax, 1), unit: '%' },
      {
        label: 'Leerlaufspannung je Modul (kalt)',
        value: formatDe(result.moduleColdV, 2),
        unit: 'V',
      },
      { label: 'Max. zulässige Modulanzahl', value: String(result.maxModules) },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="solar_power"
        color="var(--cat-elektro)"
        title="PV-String-Leerlaufspannung bei Kälte"
        subtitle="U ges = n · Uoc · (1 + β/100 · (T min − 25 °C))"
      />

      {result ? (
        <ResultCard
          primaryLabel="String-Spannung bei T min"
          primaryValue={formatDe(result.stringV, 1)}
          primaryUnit="V"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="String-Spannung bei T min"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result?.status === 'critical' && (
        <aside
          role="alert"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-red-border)] bg-[var(--system-red-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-red)]"
            aria-hidden="true"
          >
            warning
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Überspannung am Wechselrichter. Höchstens {result.maxModules} Module je String schalten.
          </p>
        </aside>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Leerlaufspannung Uoc (25 °C)"
          unit="V"
          value={uocStr}
          onChange={setUocStr}
          error={errors.uoc}
        />
        <NumberInput
          label="Module im String n"
          unit="Stk."
          value={nStr}
          onChange={setNStr}
          error={errors.n}
        />
        <NumberInput
          label="Temperaturkoeffizient β"
          unit="%/K"
          value={betaStr}
          onChange={setBetaStr}
          allowNegative
          error={errors.beta}
        />
        <NumberInput
          label="Min. Temperatur T min"
          unit="°C"
          value={tminStr}
          onChange={setTminStr}
          allowNegative
          error={errors.tmin}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Max. WR-Eingangsspannung U max"
          unit="V"
          value={umaxStr}
          onChange={setUmaxStr}
          error={errors.umax}
        />
        <QuickChips
          title="Typische Wechselrichter"
          chips={INVERTER_CHIPS}
          current={parseDecimalInput(umaxStr)}
          onSelect={(v) => setUmaxStr(String(v))}
        />
      </div>
    </div>
  );
}
