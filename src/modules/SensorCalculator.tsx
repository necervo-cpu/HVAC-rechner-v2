import { useMemo, useState } from 'react';
import {
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  getSensorSurroundingTable,
  resistanceToTemp,
  SENSOR_DEFINITIONS,
  SENSOR_GROUPS,
  tempToResistance,
  type SensorType,
  type SurroundingTableEntry,
} from '../calc/sensors';
import { LineChart } from '../components/charts';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

type CalculationDirection = 'tempToRes' | 'resToTemp';
type ResistanceUnit = 'ohm' | 'kohm';

export function SensorCalculator() {
  const {
    presets: { sensors: sensorPresets },
  } = useCalcPresets();

  const [sensor, setSensor] = useState<SensorType>(sensorPresets.defaultSensor);
  const [direction, setDirection] = useState<CalculationDirection>('tempToRes');

  // Eingaben
  const [tempInputStr, setTempInputStr] = useState<string>('20');
  const [resInputStr, setResInputStr] = useState<string>(() =>
    tempToResistance(sensorPresets.defaultSensor, 20).toFixed(1)
  );
  const [resUnit, setResUnit] = useState<ResistanceUnit>('ohm');

  const meta = SENSOR_DEFINITIONS[sensor];

  // Schnellauswahl der Fühler aktualisieren
  const handleSensorChange = (newSensor: SensorType) => {
    setSensor(newSensor);
    // Bei Richtungswechsel passende Defaultwerte setzen
    if (direction === 'resToTemp') {
      const defaultRes = tempToResistance(newSensor, 20);
      if (resUnit === 'kohm') {
        setResInputStr((defaultRes / 1000).toFixed(3));
      } else {
        setResInputStr(defaultRes.toFixed(1));
      }
    }
  };

  // Umschaltung der Widerstandseinheit
  const handleUnitToggle = (unit: ResistanceUnit) => {
    if (unit === resUnit) return;
    const parsed = parseDecimalInput(resInputStr);
    if (parsed !== null && parsed > 0) {
      if (unit === 'kohm') {
        setResInputStr((parsed / 1000).toString());
      } else {
        setResInputStr((parsed * 1000).toString());
      }
    }
    setResUnit(unit);
  };

  // Validierung & Berechnung
  const { calculatedResistance, calculatedTemp, error, surroundingTable } = useMemo<{
    calculatedResistance: number | null;
    calculatedTemp: number | null;
    error: string | null;
    surroundingTable: SurroundingTableEntry[];
  }>(() => {
    if (direction === 'tempToRes') {
      const t = parseDecimalInput(tempInputStr);
      if (t === null) {
        return {
          calculatedResistance: null,
          calculatedTemp: null,
          error: 'Bitte eine gültige Temperatur eingeben.',
          surroundingTable: [],
        };
      }
      if (t < meta.minTempC || t > meta.maxTempC) {
        return {
          calculatedResistance: null,
          calculatedTemp: null,
          error: `Messbereich überschritten: ${meta.minTempC} °C bis ${meta.maxTempC} °C.`,
          surroundingTable: [],
        };
      }

      try {
        const r = tempToResistance(sensor, t);
        const table = getSensorSurroundingTable(sensor, t);
        return {
          calculatedResistance: r,
          calculatedTemp: t,
          error: null,
          surroundingTable: table,
        };
      } catch (e) {
        return {
          calculatedResistance: null,
          calculatedTemp: null,
          error: e instanceof Error ? e.message : 'Fehler bei der Berechnung.',
          surroundingTable: [],
        };
      }
    } else {
      // resToTemp
      const rawRes = parseDecimalInput(resInputStr);
      if (rawRes === null || rawRes <= 0) {
        return {
          calculatedResistance: null,
          calculatedTemp: null,
          error: 'Bitte einen Widerstandswert größer als 0 eingeben.',
          surroundingTable: [],
        };
      }

      const resOhm = resUnit === 'kohm' ? rawRes * 1000 : rawRes;

      try {
        const t = resistanceToTemp(sensor, resOhm);
        const table = getSensorSurroundingTable(sensor, t);
        return {
          calculatedResistance: resOhm,
          calculatedTemp: t,
          error: null,
          surroundingTable: table,
        };
      } catch (e) {
        return {
          calculatedResistance: null,
          calculatedTemp: null,
          error: e instanceof Error ? e.message : 'Ungültiger Widerstandswert.',
          surroundingTable: [],
        };
      }
    }
  }, [direction, tempInputStr, resInputStr, resUnit, sensor, meta]);

  // Kennlinie des gewählten Fühlers über den gesamten Messbereich
  const sensorCurve = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = meta.minTempC + ((meta.maxTempC - meta.minTempC) * i) / steps;
      try {
        const r = tempToResistance(sensor, t);
        if (Number.isFinite(r) && r > 0) pts.push({ x: t, y: r });
      } catch {
        /* Punkt außerhalb der Tabelle überspringen */
      }
    }
    return pts;
  }, [sensor, meta]);

  // Formatierte ResultCard
  const resultCardData = useMemo(() => {
    if (error || calculatedResistance === null || calculatedTemp === null) {
      return null;
    }

    if (direction === 'tempToRes') {
      const isLarge = calculatedResistance >= 1000;
      const primaryValue = isLarge
        ? (calculatedResistance / 1000).toFixed(3)
        : calculatedResistance.toFixed(1);
      const primaryUnit = isLarge ? 'kΩ' : 'Ω';

      const items: ResultSecondaryItem[] = [
        {
          label: 'Soll-Widerstand (exakt)',
          value: calculatedResistance.toFixed(2),
          unit: 'Ω',
        },
      ];

      if (isLarge) {
        items.push({
          label: 'In Kiloohm',
          value: (calculatedResistance / 1000).toFixed(4),
          unit: 'kΩ',
        });
      }

      items.push(
        {
          label: 'Fühlertyp & Kennlinie',
          value: `${meta.name} (${meta.category})`,
        },
        {
          label: 'Zulässiger Messbereich',
          value: `${meta.minTempC} bis ${meta.maxTempC} °C`,
        }
      );

      return {
        title: 'Errechneter Sollwiderstand',
        primaryLabel: 'Widerstand R',
        primaryValue,
        primaryUnit,
        items,
      };
    } else {
      const items: ResultSecondaryItem[] = [
        {
          label: 'Gemessener Widerstand',
          value: calculatedResistance.toFixed(2),
          unit: 'Ω',
        },
        {
          label: 'Gemessen in kΩ',
          value: (calculatedResistance / 1000).toFixed(3),
          unit: 'kΩ',
        },
        {
          label: 'Fühlertyp & Kennlinie',
          value: `${meta.name} (${meta.category})`,
        },
        {
          label: 'Zulässiger Messbereich',
          value: `${meta.minTempC} bis ${meta.maxTempC} °C`,
        },
      ];

      return {
        title: 'Errechnete Temperatur',
        primaryLabel: 'Temperatur T',
        primaryValue: calculatedTemp.toFixed(1),
        primaryUnit: '°C',
        items,
      };
    }
  }, [direction, calculatedResistance, calculatedTemp, error, meta]);

  return (
    <div className="space-y-6 pb-6">
      {/* Modul-Header */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-msr)' }}
            aria-hidden="true"
          >
            thermostat
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            NTC / PTC Fühler
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Temperatur ↔ Widerstand umrechnen und mit Multimeter abgleichen.
        </p>
      </div>

      {/* 2-Spalten-Layout auf Tablet: links Ergebnis + Kennlinie sticky, rechts Eingaben */}
      <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
        <div className="md:col-span-5 md:sticky md:top-20 space-y-4">
          {/* Ergebnis-Karte */}
          {resultCardData ? (
            <ResultCard {...resultCardData} />
          ) : (
            <ResultCard
              primaryLabel={direction === 'tempToRes' ? 'Widerstand R' : 'Temperatur T'}
              primaryValue="—"
              emptyText={error ?? 'Bitte einen gültigen Wert eingeben.'}
            />
          )}

          {sensorCurve.length > 1 && (
            <LineChart
              ariaLabel={`Kennlinie ${meta.name}: Widerstand über Temperatur`}
              series={[{ points: sensorCurve }]}
              markers={
                !error && calculatedResistance !== null && calculatedTemp !== null
                  ? [
                      {
                        x: calculatedTemp,
                        y: calculatedResistance,
                        label: `${calculatedTemp.toFixed(1).replace('.', ',')} °C`,
                      },
                    ]
                  : []
              }
              yLog={meta.category === 'NTC'}
              xUnit="°C"
              yUnit="Ω"
            />
          )}
        </div>

        <div className="mt-6 md:mt-0 md:col-span-7 space-y-6">
          {/* Richtungsumschalter */}
          <section className="space-y-2">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Berechnungsrichtung
            </label>
            <SegmentedControl<CalculationDirection>
              ariaLabel="Berechnungsrichtung"
              value={direction}
              onChange={setDirection}
              options={[
                { value: 'tempToRes', label: '°C → Ω (Widerstand)' },
                { value: 'resToTemp', label: 'Ω → °C (Temperatur)' },
              ]}
            />
          </section>

          {/* Fühler-Auswahl */}
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">Fühlertyp</span>
              <span className="text-[12px] text-[var(--text-tertiary)]">
                {meta.minTempC} bis {meta.maxTempC} °C
              </span>
            </div>

            <div className="ag-select-wrap">
              <select
                id="sensorSelect"
                aria-label="Fühlertyp"
                value={sensor}
                onChange={(e) => handleSensorChange(e.target.value as SensorType)}
                className="ag-select-input"
              >
                {(['PTC', 'NTC'] as const).map((cat) => (
                  <optgroup key={cat} label={cat}>
                    {[
                      ...SENSOR_GROUPS[cat],
                      ...(meta.hidden && meta.category === cat ? [sensor] : []),
                    ].map((s) => (
                      <option
                        key={s}
                        value={s}
                        className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      >
                        {SENSOR_DEFINITIONS[s].name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <span
                className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                unfold_more
              </span>
            </div>

        <p className="text-[12px] text-[var(--text-tertiary)]">{meta.description}</p>
      </section>

      {/* Eingabefelder je nach Richtung */}
      <div key={direction} className="space-y-4 anim-fade-slide">
        {direction === 'tempToRes' ? (
          <div className="space-y-2">
            <NumberInput
              label="Gemessene / Gesuchte Temperatur"
              unit="°C"
              value={tempInputStr}
              onChange={setTempInputStr}
              placeholder="20"
              step={0.5}
              allowNegative={true}
              error={error}
            />
            <RangeSlider
              value={tempInputStr}
              onChange={setTempInputStr}
              min={-30}
              max={120}
              step={1}
              unit="°C"
              ariaLabel="Temperatur in Grad Celsius"
            />
            {/* Schnellwahl Temperatur */}
            <div className="pt-0.5">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
                Typische Prüftemperaturen
              </span>
              <div className="tab-strip">
                {['-10', '0', '20', '25', '60'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTempInputStr(t)}
                    className={`tab-pill touch-spring min-w-[50px] text-[13px] ${
                      tempInputStr === t ? 'active' : ''
                    }`}
                  >
                    {t} °C
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                Gemessener Multimeter-Widerstand
              </label>
              {/* Umschalter Ω vs kΩ direkt am Feld */}
              <div className="flex items-center gap-1">
                {(['ohm', 'kohm'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => handleUnitToggle(unit)}
                    className={`liquid-surface-inner min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] px-3 text-[12px] font-semibold transition-transform duration-100 active:scale-95 touch-spring ${
                      resUnit === unit
                        ? 'bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {unit === 'ohm' ? 'Ω' : 'kΩ'}
                  </button>
                ))}
              </div>
            </div>

            <NumberInput
              label={`Widerstand in ${resUnit === 'ohm' ? 'Ω' : 'kΩ'}`}
              unit={resUnit === 'ohm' ? 'Ω' : 'kΩ'}
              value={resInputStr}
              onChange={setResInputStr}
              placeholder={resUnit === 'ohm' ? '1000' : '1.0'}
              step={resUnit === 'ohm' ? 1 : 0.01}
              min={0}
              allowNegative={false}
              error={error}
            />
          </div>
        )}
      </div>

      {/* Umgebungs-Tabelle (±5 K / ±10 K) */}
      {surroundingTable.length > 0 && calculatedTemp !== null && (
        <section aria-labelledby="surrounding-heading" className="space-y-2.5 pt-2 anim-fade-slide">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="surrounding-heading"
              className="text-[14px] font-medium text-[var(--text-secondary)]"
            >
              Abgleich-Tabelle (Umgebung ±10 K)
            </h2>
            <span className="text-[12px] text-[var(--text-tertiary)]">{meta.name}</span>
          </div>

          <div className="liquid-surface-inner overflow-hidden rounded-[var(--radius-card)] p-1">
            <table className="w-full text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--border-separator)] text-[12px] font-medium text-[var(--text-tertiary)]">
                  <th className="py-2.5 pl-3">Stufe</th>
                  <th className="py-2.5 text-right">Temperatur</th>
                  <th className="py-2.5 pr-3 text-right">Sollwert</th>
                </tr>
              </thead>
              <tbody>
                {surroundingTable.map((row) => {
                  const isCenter = row.offsetK === 0;
                  const label =
                    row.offsetK === 0
                      ? 'Istwert'
                      : row.offsetK > 0
                        ? `+${row.offsetK} K`
                        : `${row.offsetK} K`;

                  return (
                    <tr
                      key={row.offsetK}
                      className={`border-b border-[var(--border-separator)] transition-colors last:border-b-0 ${
                        isCenter
                          ? 'bg-[var(--surface-inner-bg)] font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-primary)] hover:bg-[var(--surface-inner-hover)]'
                      }`}
                    >
                      <td className="py-2 pl-3">
                        <span
                          className={`inline-block text-[13px] ${
                            isCenter
                              ? 'font-bold text-[var(--accent)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {label}
                        </span>
                      </td>
                      <td className="numeric py-2 text-right">
                        {row.isValid ? `${row.tempC.toFixed(1)} °C` : '—'}
                      </td>
                      <td className="numeric py-2 pr-3 text-right">
                        {row.isValid ? (
                          <span>
                            {row.resistanceOhm >= 1000
                              ? `${row.resistanceKOhm.toFixed(3)} kΩ`
                              : `${row.resistanceOhm.toFixed(1)} Ω`}
                          </span>
                        ) : (
                          <span className="text-[var(--text-tertiary)]">Außerhalb</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Fachhinweis */}
      <div
        role="note"
        aria-label="Messhinweis"
        className="rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] p-4 text-[13px] text-[var(--text-primary)]"
      >
        <div className="flex items-start gap-2.5">
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--text-secondary)]"
            aria-hidden="true"
          >
            info
          </span>
          <p className="leading-snug">
            <strong>Praxistipp Multimeter:</strong> Zur genauen Widerstandsmessung am Fühler
            mindestens eine Ader vom Regler abklemmen, um Fehlmessungen durch die
            Regler-Eingangsschaltung oder Parallelwiderstände zu vermeiden.
          </p>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
