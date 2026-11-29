import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateHydraulicBalance, type HydraulicBalanceResult } from '../calc/hydraulicBalance';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const DT_CHIPS = [
  { value: 5, label: '5 K FBH' },
  { value: 10, label: '10 K Heizkörper' },
  { value: 15, label: '15 K' },
];
const DP_CHIPS = [50, 100, 150, 200].map((v) => ({ value: v, label: `${v} mbar` }));

export function HydraulicBalanceCalculator() {
  const {
    presets: { hydraulicBalance: p },
  } = useCalcPresets();

  const [powerStr, setPowerStr] = useState('1163');
  const [dtStr, setDtStr] = useState(() => presetToInputText(p.defaultDeltaT));
  const [dpStr, setDpStr] = useState(() => presetToInputText(p.defaultDpMbar));

  const { result, error, errors } = useMemo<{
    result: HydraulicBalanceResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const q = parseDecimalInput(powerStr);
    const dt = parseDecimalInput(dtStr);
    const dp = parseDecimalInput(dpStr);
    if (q === null || q <= 0) errs.q = 'Gültige Leistung eingeben (> 0 W)';
    if (dt === null || dt <= 0) errs.dt = 'Gültige Spreizung eingeben (> 0 K)';
    if (dp === null || dp <= 0) errs.dp = 'Gültigen Differenzdruck eingeben (> 0 mbar)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateHydraulicBalance(q!, dt!, dp!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [powerStr, dtStr, dpStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'kv-Wert', value: formatDeSig(result.kv, 3), unit: 'm³/h' },
      { label: 'Voreinstellung (grobe Orientierung)', value: result.hint },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="tune"
        color="var(--cat-hydraulik)"
        title="Hydraulischer Abgleich"
        subtitle="Volumenstrom und kv-Wert je Heizkörper oder Heizkreis."
      />

      {result ? (
        <ResultCard
          primaryLabel="Volumenstrom V̇"
          primaryValue={formatDe(result.flowLph, 1)}
          primaryUnit="l/h"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Volumenstrom V̇"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Heizkörper-/Heizkreisleistung Q"
        unit="W"
        value={powerStr}
        onChange={setPowerStr}
        error={errors.q}
      />

      <div className="space-y-2">
        <NumberInput
          label="Spreizung ΔT"
          unit="K"
          value={dtStr}
          onChange={setDtStr}
          error={errors.dt}
        />
        <QuickChips
          title="Typische Spreizung"
          chips={DT_CHIPS}
          current={parseDecimalInput(dtStr)}
          onSelect={(v) => setDtStr(presetToInputText(v))}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Ventil-Differenzdruck Δp"
          unit="mbar"
          value={dpStr}
          onChange={setDpStr}
          error={errors.dp}
        />
        <QuickChips
          title="Typischer Differenzdruck"
          chips={DP_CHIPS}
          current={parseDecimalInput(dpStr)}
          onSelect={(v) => setDpStr(String(v))}
        />
      </div>
    </div>
  );
}
