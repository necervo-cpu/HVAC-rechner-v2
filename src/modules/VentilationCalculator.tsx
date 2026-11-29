import { useMemo, useState } from 'react';
import {
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import { GaugeBar } from '../components/charts';
import {
  calculateVentilation,
  type DuctShape,
  type VelocityStatus,
  type VentilationMode,
  type VentilationResult,
  MAX_STANDARD_DN_MM,
} from '../calc/ventilation';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { FLOW_M3H_SCALE } from '../lib/steppedScale';
import { useCalcPresets } from '../hooks/useCalcPresets';

const DN_PRESETS = [
  { value: 100, label: 'DN 100' },
  { value: 125, label: 'DN 125' },
  { value: 160, label: 'DN 160' },
  { value: 180, label: 'DN 180' },
  { value: 200, label: 'DN 200' },
  { value: 250, label: 'DN 250' },
  { value: 315, label: 'DN 315' },
  { value: 355, label: 'DN 355' },
  { value: 400, label: 'DN 400' },
  { value: 450, label: 'DN 450' },
  { value: 500, label: 'DN 500' },
] as const;

const VELOCITY_PRESETS = [
  { value: 2.5, label: '2,5 m/s KWL' },
  { value: 3.0, label: '3,0 m/s Standard' },
  { value: 4.5, label: '4,5 m/s RLT' },
  { value: 6.0, label: '6,0 m/s Haupt' },
] as const;

const STATUS_TONE: Record<VelocityStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};

function formatMs(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

interface PresetStripProps {
  title: string;
  presets: readonly { value: number; label: string }[];
  current: number | null;
  onSelect: (value: number) => void;
}

function PresetStrip({ title, presets, current, onSelect }: PresetStripProps) {
  return (
    <div className="pt-0.5">
      <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
        {title}
      </span>
      <div className="tab-strip">
        {presets.map((preset) => {
          const active = current === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onSelect(preset.value)}
              aria-pressed={active}
              className={`tab-pill touch-spring text-[13px] ${active ? 'active' : ''}`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function VentilationCalculator() {
  const {
    presets: { ventilation: ventPresets },
  } = useCalcPresets();
  const { maxVelocityOk } = ventPresets;
  // Obergrenze „erhöht“ nie unter der Grenze „gut“
  const maxVelocityWarn = Math.max(ventPresets.maxVelocityWarn, maxVelocityOk);

  const gaugeMax = Math.max(Math.ceil(maxVelocityWarn * 1.5), maxVelocityWarn + 1);

  const [mode, setMode] = useState<VentilationMode>('velocity');
  const [shape, setShape] = useState<DuctShape>('round');

  // Eingaben als Strings (Komma/Punkt-tauglich am Smartphone)
  const [flowStr, setFlowStr] = useState<string>('180');
  const [diameterStr, setDiameterStr] = useState<string>('160');
  const [widthStr, setWidthStr] = useState<string>('300');
  const [heightStr, setHeightStr] = useState<string>('150');
  const [targetStr, setTargetStr] = useState<string>(() =>
    presetToInputText(ventPresets.defaultTargetVelocity)
  );

  const { result, error, fieldErrors } = useMemo<{
    result: VentilationResult | null;
    error: string | null;
    fieldErrors: Record<string, string>;
  }>(() => {
    const errors: Record<string, string> = {};

    const flow = parseDecimalInput(flowStr);
    if (flow === null || flow <= 0) {
      errors.flow = 'Gültigen Volumenstrom eingeben (> 0 m³/h)';
    }

    let diameter: number | undefined;
    let width: number | undefined;
    let height: number | undefined;
    let target: number | undefined;

    if (mode === 'velocity') {
      if (shape === 'round') {
        const parsed = parseDecimalInput(diameterStr);
        if (parsed === null || parsed <= 0) {
          errors.diameter = 'Gültigen Durchmesser eingeben (> 0 mm)';
        } else {
          diameter = parsed;
        }
      } else {
        const w = parseDecimalInput(widthStr);
        if (w === null || w <= 0) {
          errors.width = 'Gültige Breite eingeben (> 0 mm)';
        } else {
          width = w;
        }
        const h = parseDecimalInput(heightStr);
        if (h === null || h <= 0) {
          errors.height = 'Gültige Höhe eingeben (> 0 mm)';
        } else {
          height = h;
        }
      }
    } else {
      const parsed = parseDecimalInput(targetStr);
      if (parsed === null || parsed <= 0) {
        errors.target = 'Gültige Ziel-Geschwindigkeit eingeben (> 0 m/s)';
      } else {
        target = parsed;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { result: null, error: null, fieldErrors: errors };
    }

    try {
      const res = calculateVentilation({
        mode,
        volumeFlowM3h: flow!,
        shape,
        diameterMm: diameter,
        widthMm: width,
        heightMm: height,
        targetVelocity: target,
        maxVelocityOk,
        maxVelocityWarn,
      });
      return { result: res, error: null, fieldErrors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldErrors: {},
      };
    }
  }, [
    mode,
    shape,
    flowStr,
    diameterStr,
    widthStr,
    heightStr,
    targetStr,
    maxVelocityOk,
    maxVelocityWarn,
  ]);

  const statusLabel = (status: VelocityStatus): string => {
    const ok = formatMs(maxVelocityOk).replace(',00', ',0');
    const warn = formatMs(maxVelocityWarn).replace(',00', ',0');
    if (status === 'ok') return `Gut (≤ ${ok} m/s)`;
    if (status === 'warn') return `Erhöht (≤ ${warn} m/s)`;
    return `Zu hoch (> ${warn} m/s)`;
  };

  const primaryLabel = mode === 'velocity' ? 'Luftgeschwindigkeit v' : 'Empfohlenes Wickelfalzrohr';

  const resultCardData = useMemo(() => {
    if (!result) return null;

    if (result.mode === 'velocity') {
      const items: ResultSecondaryItem[] = [
        {
          label: 'Querschnittsfläche A',
          value: `${result.areaM2.toFixed(4)} m² (${result.areaCm2.toFixed(1)} cm²)`,
        },
      ];
      if (result.shape === 'round' && result.diameterMm !== null) {
        items.push({
          label: 'Durchmesser d',
          value: String(Number(result.diameterMm.toFixed(1))),
          unit: 'mm',
        });
      }
      if (result.equivalentDiameterMm !== null && result.aspectRatio !== null) {
        items.push(
          {
            label: 'Gleichwertiger Durchmesser deq',
            value: result.equivalentDiameterMm.toFixed(1),
            unit: 'mm',
          },
          {
            label: 'Seitenverhältnis b:h',
            value: `${result.aspectRatio.toFixed(1)} : 1`,
          }
        );
      }
      items.push({
        label: 'Volumenstrom',
        value: String(Number(result.volumeFlowM3h.toFixed(1))),
        unit: 'm³/h',
      });

      return {
        title: shape === 'round' ? 'Rundrohr' : 'Rechteckkanal',
        primaryLabel,
        primaryValue: formatMs(result.velocityMs),
        primaryUnit: 'm/s',
        status: { label: statusLabel(result.status), tone: STATUS_TONE[result.status] },
        items,
      };
    }

    // mode === 'sizing'
    if (result.recommendedDnMm === null) {
      return {
        title: 'Kanal ermitteln',
        primaryLabel,
        primaryValue: `> DN ${MAX_STANDARD_DN_MM}`,
        status: { label: 'Kein Standardrohr', tone: 'warn' as ResultStatusTone },
        items: [
          {
            label: 'Mindestdurchmesser dmin',
            value: result.minDiameterMm.toFixed(1),
            unit: 'mm',
          },
          {
            label: 'Mindestquerschnitt Amin',
            value: result.minAreaM2.toFixed(4),
            unit: 'm²',
          },
        ],
      };
    }

    const items: ResultSecondaryItem[] = [
      { label: 'Mindestdurchmesser dmin', value: result.minDiameterMm.toFixed(1), unit: 'mm' },
      {
        label: 'Querschnittsfläche A',
        value: `${result.areaM2!.toFixed(4)} m² (${result.areaCm2!.toFixed(1)} cm²)`,
      },
      { label: 'Reale Geschwindigkeit v', value: formatMs(result.velocityMs!), unit: 'm/s' },
      { label: 'Ziel-Geschwindigkeit', value: formatMs(result.targetVelocity), unit: 'm/s' },
    ];

    return {
      title: 'Kanal ermitteln',
      primaryLabel,
      primaryValue: `DN ${result.recommendedDnMm}`,
      status: { label: statusLabel(result.status!), tone: STATUS_TONE[result.status!] },
      items,
    };
  }, [result, shape, primaryLabel, maxVelocityOk, maxVelocityWarn]);

  return (
    <div className="space-y-6 pb-6">
      {/* Modul-Header */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-lueftung)' }}
            aria-hidden="true"
          >
            air
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            Kanalquerschnitt & Luftgeschwindigkeit
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          v = V̇ / A, für Rundrohr und Rechteckkanal.
        </p>
      </div>

      {/* 2-Spalten-Layout auf Tablet: links Ergebnis & Gauge sticky, rechts Eingaben */}
      <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
        <div className="space-y-4 md:col-span-5 md:sticky md:top-20">
          {resultCardData ? (
            <ResultCard {...resultCardData} />
          ) : (
            <ResultCard
              primaryLabel={primaryLabel}
              primaryValue="—"
              emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
            />
          )}

          {result && result.velocityMs !== null && (
            <GaugeBar
              label="Luftgeschwindigkeit v"
              unit="m/s"
              value={result.velocityMs}
              min={0}
              max={gaugeMax}
              zones={[
                { to: maxVelocityOk, tone: 'ok' },
                { to: maxVelocityWarn, tone: 'warn' },
                { to: gaugeMax, tone: 'critical' },
              ]}
              formatValue={formatMs}
            />
          )}

          {result?.mode === 'sizing' && result.recommendedDnMm === null && (
            <aside
              role="note"
              className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-3.5 py-3"
            >
              <span
                className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-yellow)]"
                aria-hidden="true"
              >
                info
              </span>
              <p className="text-[14px] text-[var(--text-primary)]">
                Mindestdurchmesser {result.minDiameterMm.toFixed(0)} mm liegt über DN{' '}
                {MAX_STANDARD_DN_MM}. Rechteckkanal verwenden, mehrere Rohre parallel führen oder die
                Ziel-Geschwindigkeit erhöhen.
              </p>
            </aside>
          )}
        </div>

        <div className="mt-6 md:mt-0 md:col-span-7 space-y-5">
          {/* Berechnungsziel */}
          <section className="space-y-2">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Berechnungsziel
            </label>
            <SegmentedControl<VentilationMode>
              ariaLabel="Berechnungsziel"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'velocity', label: 'Geschwindigkeit' },
                { value: 'sizing', label: 'DN ermitteln' },
              ]}
            />
          </section>

          <div className="space-y-5">
            <div className="space-y-1">
              <NumberInput
                label="Volumenstrom V̇"
                unit="m³/h"
                value={flowStr}
                onChange={setFlowStr}
                placeholder="180"
                step={10}
                min={0}
                error={fieldErrors.flow}
              />
              <RangeSlider
                value={flowStr}
                onChange={setFlowStr}
                scale={FLOW_M3H_SCALE}
                unit="m³/h"
                minLabel="50 m³/h"
                maxLabel="20.000 m³/h"
                ariaLabel="Volumenstrom in Kubikmeter pro Stunde"
              />
            </div>

            {mode === 'velocity' ? (
              <div key="velocity" className="anim-fade-slide space-y-5">
                <div className="space-y-2">
                  <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                    Kanalform
                  </label>
                  <SegmentedControl<DuctShape>
                    ariaLabel="Kanalform"
                    value={shape}
                    onChange={setShape}
                    options={[
                      { value: 'round', label: 'Rundrohr (DN)' },
                      { value: 'rect', label: 'Rechteckkanal' },
                    ]}
                  />
                </div>

                {shape === 'round' ? (
                  <div className="space-y-2">
                    <NumberInput
                      label="Durchmesser d"
                      unit="mm"
                      value={diameterStr}
                      onChange={setDiameterStr}
                      placeholder="160"
                      step={5}
                      min={0}
                      error={fieldErrors.diameter}
                    />
                    <PresetStrip
                      title="Gängige Nennweiten"
                      presets={DN_PRESETS}
                      current={parseDecimalInput(diameterStr)}
                      onSelect={(v) => setDiameterStr(String(v))}
                    />
                  </div>
                ) : (
                  <div className="space-y-5">
                    <NumberInput
                      label="Breite b"
                      unit="mm"
                      value={widthStr}
                      onChange={setWidthStr}
                      placeholder="300"
                      step={10}
                      min={0}
                      error={fieldErrors.width}
                    />
                    <NumberInput
                      label="Höhe h"
                      unit="mm"
                      value={heightStr}
                      onChange={setHeightStr}
                      placeholder="150"
                      step={10}
                      min={0}
                      error={fieldErrors.height}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div key="sizing" className="anim-fade-slide space-y-2">
                <NumberInput
                  label="Ziel-Geschwindigkeit vmax"
                  unit="m/s"
                  value={targetStr}
                  onChange={setTargetStr}
                  placeholder="3.0"
                  step={0.5}
                  min={0}
                  error={fieldErrors.target}
                />
                <PresetStrip
                  title="Typische Geschwindigkeit"
                  presets={VELOCITY_PRESETS}
                  current={parseDecimalInput(targetStr)}
                  onSelect={(v) => setTargetStr(presetToInputText(v))}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
