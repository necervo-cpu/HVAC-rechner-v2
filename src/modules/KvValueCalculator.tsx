import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  LPH_PER_M3H,
  MBAR_PER_BAR,
  calculateKv,
  type KvMode,
  type KvResult,
} from '../calc/kvValue';
import { formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

type FlowUnit = 'lph' | 'm3h';
type DpUnit = 'mbar' | 'bar';

const DP_CHIPS = [50, 100, 150, 200].map((v) => ({ value: v, label: `${v} mbar` }));

export function KvValueCalculator() {
  const {
    presets: { kvValue: p },
  } = useCalcPresets();

  const [mode, setMode] = useState<KvMode>('kv');
  const [flowUnit, setFlowUnit] = useState<FlowUnit>('lph');
  const [dpUnit, setDpUnit] = useState<DpUnit>(p.defaultDpUnit);
  const [flowStr, setFlowStr] = useState('1000');
  const [dpStr, setDpStr] = useState(() =>
    presetToInputText(p.defaultDpUnit === 'bar' ? p.defaultDpMbar / MBAR_PER_BAR : p.defaultDpMbar)
  );
  const [kvStr, setKvStr] = useState('3.16');

  const needsFlow = mode !== 'flow';
  const needsDp = mode !== 'dp';
  const needsKv = mode !== 'kv';

  const { result, error, errors } = useMemo<{
    result: KvResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const flow = parseDecimalInput(flowStr);
    const dp = parseDecimalInput(dpStr);
    const kv = parseDecimalInput(kvStr);
    if (needsFlow && (flow === null || flow <= 0))
      errs.flow = 'Gültigen Volumenstrom eingeben (> 0)';
    if (needsDp && (dp === null || dp <= 0)) errs.dp = 'Gültigen Differenzdruck eingeben (> 0)';
    if (needsKv && (kv === null || kv <= 0)) errs.kv = 'Gültigen kv-Wert eingeben (> 0)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateKv({
          mode,
          flowM3h: needsFlow ? (flowUnit === 'lph' ? flow! / LPH_PER_M3H : flow!) : undefined,
          dpBar: needsDp ? (dpUnit === 'mbar' ? dp! / MBAR_PER_BAR : dp!) : undefined,
          kv: needsKv ? kv! : undefined,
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
  }, [mode, flowUnit, dpUnit, flowStr, dpStr, kvStr, needsFlow, needsDp, needsKv]);

  const primary = {
    kv: { label: 'kv-Wert', unit: 'm³/h' },
    dp: { label: 'Differenzdruck Δp', unit: dpUnit },
    flow: { label: 'Volumenstrom V̇', unit: flowUnit === 'lph' ? 'l/h' : 'm³/h' },
  }[mode];

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [];
    if (mode !== 'kv')
      list.push({ label: 'kv-Wert', value: formatDeSig(result.kv, 4), unit: 'm³/h' });
    if (mode !== 'flow') {
      list.push({
        label: 'Volumenstrom',
        value: formatDeSig(result.flowM3h * 1000, 5),
        unit: 'l/h',
      });
    }
    if (mode !== 'dp')
      list.push({
        label: 'Differenzdruck',
        value: formatDeSig(result.dpBar * 1000, 4),
        unit: 'mbar',
      });
    return list;
  }, [result, mode]);

  const primaryValue = result
    ? mode === 'kv'
      ? formatDeSig(result.kv, 4)
      : mode === 'dp'
        ? formatDeSig(dpUnit === 'mbar' ? result.dpBar * 1000 : result.dpBar, 4)
        : formatDeSig(flowUnit === 'lph' ? result.flowM3h * 1000 : result.flowM3h, 5)
    : '—';

  const dpMbarNow = parseDecimalInput(dpStr);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="valve"
        color="var(--cat-hydraulik)"
        title="kv-Wert & Ventilauslegung"
        subtitle="kv = V̇ / √Δp, für Wasser (V̇ in m³/h, Δp in bar)."
      />

      {result ? (
        <ResultCard
          primaryLabel={primary.label}
          primaryValue={primaryValue}
          primaryUnit={primary.unit}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={primary.label}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<KvMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'kv', label: 'kv' },
            { value: 'dp', label: 'Δp' },
            { value: 'flow', label: 'V̇' },
          ]}
        />
      </section>

      {needsFlow && (
        <div className="space-y-2">
          <SegmentedControl<FlowUnit>
            ariaLabel="Einheit Volumenstrom"
            value={flowUnit}
            onChange={(u) => {
              const v = parseDecimalInput(flowStr);
              if (v !== null && u !== flowUnit)
                setFlowStr(presetToInputText(u === 'm3h' ? v / LPH_PER_M3H : v * LPH_PER_M3H));
              setFlowUnit(u);
            }}
            options={[
              { value: 'lph', label: 'l/h' },
              { value: 'm3h', label: 'm³/h' },
            ]}
          />
          <NumberInput
            label="Volumenstrom V̇"
            unit={flowUnit === 'lph' ? 'l/h' : 'm³/h'}
            value={flowStr}
            onChange={setFlowStr}
            error={errors.flow}
            step={flowUnit === 'lph' ? 50 : 0.1}
            min={0.01}
          />
        </div>
      )}

      {needsKv && (
        <NumberInput
          label="kv-Wert"
          unit="m³/h"
          value={kvStr}
          onChange={setKvStr}
          error={errors.kv}
          step={0.1}
          min={0.01}
        />
      )}

      {needsDp && (
        <div className="space-y-2">
          <SegmentedControl<DpUnit>
            ariaLabel="Einheit Differenzdruck"
            value={dpUnit}
            onChange={(u) => {
              const v = parseDecimalInput(dpStr);
              if (v !== null && u !== dpUnit)
                setDpStr(presetToInputText(u === 'bar' ? v / MBAR_PER_BAR : v * MBAR_PER_BAR));
              setDpUnit(u);
            }}
            options={[
              { value: 'mbar', label: 'mbar' },
              { value: 'bar', label: 'bar' },
            ]}
          />
          <NumberInput
            label="Differenzdruck Δp"
            unit={dpUnit}
            value={dpStr}
            onChange={setDpStr}
            error={errors.dp}
            step={dpUnit === 'mbar' ? 10 : 0.05}
            min={0.001}
          />
          <QuickChips
            title="Typischer Differenzdruck"
            chips={DP_CHIPS}
            current={
              dpMbarNow === null
                ? null
                : dpUnit === 'mbar'
                  ? dpMbarNow
                  : Math.round(dpMbarNow * MBAR_PER_BAR)
            }
            onSelect={(v) => setDpStr(presetToInputText(dpUnit === 'mbar' ? v : v / MBAR_PER_BAR))}
          />
        </div>
      )}
    </div>
  );
}
