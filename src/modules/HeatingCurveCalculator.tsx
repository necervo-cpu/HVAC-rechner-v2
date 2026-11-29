import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateFlowTemp, calculateHeatingCurvePoints } from '../calc/heatingCurve';
import { LineChart } from '../components/charts';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';
import {
  INITIAL_LAMBDA_STATE,
  LambdaHeatingCurveSection,
  type LambdaCurveState,
} from './LambdaHeatingCurveSection';

type HeatingCurveMode = 'standard' | 'lambda';

const MODE_OPTIONS = [
  { value: 'standard' as const, label: 'Standard (Steilheit / Niveau)' },
  { value: 'lambda' as const, label: 'Lambda (3-Punkt)' },
];

const SLOPE_CHIPS = [
  { value: 0.35, label: '0,35 FBH' },
  { value: 0.6, label: '0,60 WP-HK' },
  { value: 1.2, label: '1,20 Radiatoren' },
] as const;

export function HeatingCurveCalculator() {
  const {
    presets: { heatingCurve: p },
  } = useCalcPresets();

  const [mode, setMode] = useState<HeatingCurveMode>('standard');
  const [lambdaState, setLambdaState] = useState<LambdaCurveState>(INITIAL_LAMBDA_STATE);

  const [outdoorStr, setOutdoorStr] = useState('0');
  const [roomStr, setRoomStr] = useState(() => presetToInputText(p.defaultRoomTemp));
  const [slopeStr, setSlopeStr] = useState(() => presetToInputText(p.defaultSlope));
  const [offsetStr, setOffsetStr] = useState(() => presetToInputText(p.defaultOffset));

  const { flow, points, error, errors } = useMemo<{
    flow: number | null;
    points: ReturnType<typeof calculateHeatingCurvePoints>;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const outdoor = parseDecimalInput(outdoorStr);
    const room = parseDecimalInput(roomStr);
    const slope = parseDecimalInput(slopeStr);
    const offset = parseDecimalInput(offsetStr);
    if (outdoor === null) errs.outdoor = 'Außentemperatur eingeben';
    if (room === null || room <= 0) errs.room = 'Gültigen Raum-Sollwert eingeben (> 0 °C)';
    if (slope === null || slope < 0.2 || slope > 2.5)
      errs.slope = 'Neigung zwischen 0,2 und 2,5 eingeben';
    if (offset === null || offset < -10 || offset > 10)
      errs.offset = 'Niveau zwischen −10 und +10 K eingeben';
    if (Object.keys(errs).length > 0) return { flow: null, points: [], error: null, errors: errs };
    try {
      return {
        flow: calculateFlowTemp({
          outdoorTempC: outdoor!,
          roomTempC: room!,
          slope: slope!,
          offsetK: offset!,
        }),
        points: calculateHeatingCurvePoints(room!, slope!, offset!),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        flow: null,
        points: [],
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [outdoorStr, roomStr, slopeStr, offsetStr]);

  const chart = useMemo(() => {
    const room = parseDecimalInput(roomStr);
    const slope = parseDecimalInput(slopeStr);
    const offset = parseDecimalInput(offsetStr);
    if (room === null || slope === null || offset === null) return null;
    try {
      const curve = [];
      for (let t = 20; t >= -20; t -= 2) {
        curve.push({
          x: t,
          y: calculateFlowTemp({ outdoorTempC: t, roomTempC: room, slope, offsetK: offset }),
        });
      }
      return curve;
    } catch {
      return null;
    }
  }, [roomStr, slopeStr, offsetStr]);

  const items: ResultSecondaryItem[] = points.map((pt) => ({
    label: `Außentemperatur ${pt.outdoorTempC > 0 ? '+' : ''}${pt.outdoorTempC} °C`,
    value: formatDe(pt.flowTempC, 1),
    unit: '°C',
  }));

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="show_chart"
        color="var(--cat-msr)"
        title="Heizkurve / Vorlauftemperatur"
        subtitle={
          mode === 'lambda'
            ? 'Lambda 3-Punkt-Kurve: stückweise linear zwischen +22 °C, 0 °C und −22 °C inkl. Offset (15–75 °C)'
            : 'T VL = B + s · 1,18 · (B − T A)^0,92 (B = T R + n, begrenzt auf 20–75 °C)'
        }
      />

      <SegmentedControl<HeatingCurveMode>
        ariaLabel="Heizkurven-Modus"
        options={MODE_OPTIONS}
        value={mode}
        onChange={setMode}
      />

      {mode === 'lambda' ? (
        <LambdaHeatingCurveSection state={lambdaState} onChange={setLambdaState} />
      ) : (
        <>
      {flow !== null ? (
        <ResultCard
          title="Stützpunkte der Kurve"
          primaryLabel="Vorlauftemperatur"
          primaryValue={formatDe(flow, 1)}
          primaryUnit="°C"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Vorlauftemperatur"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {chart && (
        <LineChart
          ariaLabel="Heizkurve: Vorlauftemperatur über Außentemperatur"
          series={[{ points: chart }]}
          markers={
            flow !== null && parseDecimalInput(outdoorStr) !== null
              ? [{ x: parseDecimalInput(outdoorStr)!, y: flow, label: `${formatDe(flow, 1)} °C` }]
              : []
          }
          reverseX
          xUnit="T A in °C"
          yUnit="T VL in °C"
        />
      )}

      <div className="space-y-1">
        <NumberInput
          label="Außentemperatur T A"
          unit="°C"
          value={outdoorStr}
          onChange={setOutdoorStr}
          allowNegative
          error={errors.outdoor}
        />
        <RangeSlider
          value={outdoorStr}
          onChange={setOutdoorStr}
          min={-20}
          max={20}
          step={1}
          unit="°C"
          minLabel="−20 °C"
          maxLabel="+20 °C"
          ariaLabel="Außentemperatur in Grad Celsius"
          className="transition-none"
        />
      </div>

      <div className="space-y-2">
        <div className="space-y-1">
          <NumberInput
            label="Neigung / Steilheit s"
            unit="–"
            value={slopeStr}
            onChange={setSlopeStr}
            error={errors.slope}
          />
          <RangeSlider
            value={slopeStr}
            onChange={setSlopeStr}
            min={0.2}
            max={2}
            step={0.05}
            minLabel="0,2"
            maxLabel="2,0"
            ariaLabel="Neigung der Heizkurve"
            className="transition-none"
          />
        </div>
        <QuickChips
          title="Typische Neigung"
          chips={SLOPE_CHIPS}
          current={parseDecimalInput(slopeStr)}
          onSelect={(v) => setSlopeStr(presetToInputText(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Raum-Soll T R"
          unit="°C"
          value={roomStr}
          onChange={setRoomStr}
          error={errors.room}
        />
        <NumberInput
          label="Niveau n"
          unit="K"
          value={offsetStr}
          onChange={setOffsetStr}
          allowNegative
          error={errors.offset}
        />
      </div>
        </>
      )}
    </div>
  );
}
