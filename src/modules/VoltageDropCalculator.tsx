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
  INSTALLATION_METHODS,
  calculateVoltageDrop,
  type CalculationMode,
  type CalculationResult,
  type ConductorMaterial,
  type CurrentType,
  type InstallationMethod,
  type LoadInputType,
} from '../calc/voltageDrop';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

type PowerUnit = 'W' | 'kW';

type Ampacity = NonNullable<CalculationResult['ampacity']>;

/** Zeilen für Strombelastbarkeit und Empfehlung in der Ergebnis-Karte. */
function ampacityItems(amp: Ampacity, current: number): ResultSecondaryItem[] {
  const items: ResultSecondaryItem[] =
    amp.iz === null
      ? [{ label: 'Strombelastbarkeit Iz', value: `für ${amp.section} mm² nicht hinterlegt` }]
      : [
          {
            label: 'Ist-Strom I / max. zulässig Iz',
            value: `${formatDeTrim(current, 1)} A / ${formatDeTrim(amp.iz, 1)} A`,
          },
          {
            label: 'Thermische Auslastung',
            value: formatDe(amp.utilizationPercent ?? 0, 0),
            unit: '%',
          },
        ];
  items.push({
    label: 'Empfohlener Mindestquerschnitt',
    value:
      amp.recommendedSection === null
        ? 'über Tabellenbereich (Einzelnachweis)'
        : `${amp.recommendedSection} mm²`,
  });
  items.push({ label: 'Maßgebend', value: amp.limitedByText });
  return items;
}

export function VoltageDropCalculator() {
  const {
    presets: { voltageDrop: vdPresets },
  } = useCalcPresets();
  const copperKappa = vdPresets.copperKappa;

  // Berechnungsmodus
  const [mode, setMode] = useState<CalculationMode>('voltageDrop');

  // Stromart: ac1 (1~), ac3 (3~), dc
  const [currentType, setCurrentType] = useState<CurrentType>(() =>
    vdPresets.defaultVoltage === 24 ? 'dc' : vdPresets.defaultVoltage === 400 ? 'ac3' : 'ac1'
  );

  // Verlegeart für die Strombelastbarkeit (nur Kupfer)
  const [installationMethod, setInstallationMethod] = useState<InstallationMethod>(
    vdPresets.defaultInstallationMethod
  );

  // Leitermaterial: Kupfer oder Aluminium
  const [material, setMaterial] = useState<ConductorMaterial>('copper');

  // Last-Eingabe: Strom (A) oder Leistung (P)
  const [loadType, setLoadType] = useState<LoadInputType>('current');
  const [powerUnit, setPowerUnit] = useState<PowerUnit>('kW');

  // Eingabewerte (als Strings für flüssige Komma/Punkt-Tippbarkeit am Smartphone)
  const [voltageStr, setVoltageStr] = useState<string>(() =>
    presetToInputText(vdPresets.defaultVoltage)
  );
  const [currentStr, setCurrentStr] = useState<string>('16');
  const [powerStr, setPowerStr] = useState<string>('3.5');
  const [cosPhiStr, setCosPhiStr] = useState<string>('1.0');
  const [lengthStr, setLengthStr] = useState<string>('30');
  const [crossSectionStr, setCrossSectionStr] = useState<string>('2.5');
  const [maxDropPercentStr, setMaxDropPercentStr] = useState<string>(() =>
    presetToInputText(vdPresets.maxDropPercent)
  );

  // Beim Wechsel der Stromart passende Standard-Spannung vorschlagen (falls üblich)
  const handleCurrentTypeChange = (newType: CurrentType) => {
    setCurrentType(newType);
    if (newType === 'dc' && (voltageStr === '230' || voltageStr === '400')) {
      setVoltageStr('24');
    } else if (newType === 'ac1' && (voltageStr === '24' || voltageStr === '400')) {
      setVoltageStr('230');
    } else if (newType === 'ac3' && (voltageStr === '24' || voltageStr === '230')) {
      setVoltageStr('400');
    }
  };

  // Validierung & Berechnung
  const { result, error, fieldErrors } = useMemo<{
    result: CalculationResult | null;
    error: string | null;
    fieldErrors: Record<string, string>;
  }>(() => {
    const errors: Record<string, string> = {};

    const voltage = parseDecimalInput(voltageStr);
    if (voltage === null || voltage <= 0) {
      errors.voltage = 'Gültige Spannung eingeben (> 0 V)';
    }

    const length = parseDecimalInput(lengthStr);
    if (length === null || length <= 0) {
      errors.length = 'Gültige Leitungslänge eingeben (> 0 m)';
    }

    let cosPhi = 1.0;
    if (currentType !== 'dc') {
      const parsedCosPhi = parseDecimalInput(cosPhiStr);
      if (parsedCosPhi === null || parsedCosPhi <= 0 || parsedCosPhi > 1) {
        errors.cosPhi = 'cos(φ) muss zwischen 0,1 und 1,0 liegen';
      } else {
        cosPhi = parsedCosPhi;
      }
    }

    let current: number | undefined;
    let power: number | undefined;

    if (loadType === 'current') {
      const parsedCurrent = parseDecimalInput(currentStr);
      if (parsedCurrent === null || parsedCurrent <= 0) {
        errors.current = 'Gültigen Betriebsstrom eingeben (> 0 A)';
      } else {
        current = parsedCurrent;
      }
    } else {
      const parsedPower = parseDecimalInput(powerStr);
      if (parsedPower === null || parsedPower <= 0) {
        errors.power = 'Gültige Leistung eingeben (> 0)';
      } else {
        power = powerUnit === 'kW' ? parsedPower * 1000 : parsedPower;
      }
    }

    let crossSection: number | undefined;
    if (mode === 'voltageDrop') {
      const parsedCrossSection = parseDecimalInput(crossSectionStr);
      if (parsedCrossSection === null || parsedCrossSection <= 0) {
        errors.crossSection = 'Querschnitt eingeben (> 0 mm²)';
      } else {
        crossSection = parsedCrossSection;
      }
    }

    let maxDropPercent: number | undefined;
    if (mode === 'crossSection') {
      const parsedMaxDrop = parseDecimalInput(maxDropPercentStr);
      if (parsedMaxDrop === null || parsedMaxDrop <= 0 || parsedMaxDrop >= 100) {
        errors.maxDrop = 'Max. Spannungsfall eingeben (0,1 bis 99 %)';
      } else {
        maxDropPercent = parsedMaxDrop;
      }
    }

    if (Object.keys(errors).length > 0) {
      return { result: null, error: null, fieldErrors: errors };
    }

    // Grenzwert für die Empfehlung im Modus „Δu berechnen“: Eingabe aus dem Modus „Querschnitt“ bzw. Voreinstellung
    const parsedLimit = parseDecimalInput(maxDropPercentStr);
    const limitForRecommendation =
      parsedLimit !== null && parsedLimit > 0 && parsedLimit < 100
        ? parsedLimit
        : vdPresets.maxDropPercent;

    try {
      if (mode === 'voltageDrop') {
        const res = calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType,
          voltage: voltage!,
          length: length!,
          material,
          loadType,
          current,
          power,
          cosPhi,
          copperKappa,
          crossSection: crossSection!,
          installationMethod,
          maxDropPercent: limitForRecommendation,
        });
        return { result: res, error: null, fieldErrors: {} };
      } else {
        const res = calculateVoltageDrop({
          mode: 'crossSection',
          currentType,
          voltage: voltage!,
          length: length!,
          material,
          loadType,
          current,
          power,
          cosPhi,
          copperKappa,
          maxDropPercent: maxDropPercent!,
          installationMethod,
        });
        return { result: res, error: null, fieldErrors: {} };
      }
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldErrors: {},
      };
    }
  }, [
    mode,
    currentType,
    material,
    loadType,
    powerUnit,
    voltageStr,
    lengthStr,
    cosPhiStr,
    currentStr,
    powerStr,
    crossSectionStr,
    maxDropPercentStr,
    copperKappa,
    installationMethod,
    vdPresets.maxDropPercent,
  ]);

  // Ampel-Einstufung (Grün <= 3 %, Orange > 3 % bis <= 5 %, Rot > 5 %)
  const getAmpelStatus = (percent: number): { label: string; tone: ResultStatusTone } => {
    if (percent <= 3.0) {
      return { label: 'Zulässig (≤ 3 %)', tone: 'ok' };
    }
    if (percent <= 5.0) {
      return { label: 'Toleranzbereich (≤ 5 %)', tone: 'warn' };
    }
    return { label: 'Unzulässig (> 5 %)', tone: 'error' };
  };

  const TONE_BY_STATUS: Record<'ok' | 'warn' | 'critical', ResultStatusTone> = {
    ok: 'ok',
    warn: 'warn',
    critical: 'error',
  };

  /** Gesamtstatus: bei Strombelastbarkeit zählt der schlechtere Wert aus Δu und Iz. */
  const withAmpacity = (
    base: { label: string; tone: ResultStatusTone },
    amp: NonNullable<CalculationResult['ampacity']>
  ): { label: string; tone: ResultStatusTone } => {
    if (amp.warning) return { label: amp.warning, tone: 'error' };
    if (TONE_BY_STATUS[amp.overallStatus] !== base.tone) {
      return amp.overallStatus === 'warn'
        ? { label: 'Hohe Auslastung (≥ 85 % von Iz)', tone: 'warn' }
        : base;
    }
    return base;
  };

  const ampacity = result?.ampacity ?? null;

  const dropPercent = result
    ? result.mode === 'voltageDrop'
      ? result.voltageDropPercent
      : result.ampacity
        ? result.ampacity.recommendedDropPercent
        : (result.actualVoltageDropPercent ?? null)
    : null;

  // Formatierung der Ergebnis-Karte
  const resultCardData = useMemo(() => {
    if (!result) {
      return null;
    }

    if (result.mode === 'voltageDrop') {
      const amp = result.ampacity;
      const baseAmpel = getAmpelStatus(result.voltageDropPercent);
      const ampel = amp ? withAmpacity(baseAmpel, amp) : baseAmpel;
      const items: ResultSecondaryItem[] = [
        {
          label: 'Absoluter Spannungsabfall ΔU',
          value: result.voltageDrop.toFixed(2),
          unit: 'V',
        },
        {
          label: 'Spannung am Verbraucher',
          value: result.voltageAtLoad.toFixed(1),
          unit: 'V',
        },
        {
          label: 'Berechneter Strom I',
          value: result.current.toFixed(2),
          unit: 'A',
        },
        {
          label: 'Wirkleistung P',
          value: result.power >= 1000 ? (result.power / 1000).toFixed(2) : result.power.toFixed(0),
          unit: result.power >= 1000 ? 'kW' : 'W',
        },
        {
          label: 'Leitung & Material',
          value: `${result.crossSection} mm² (${result.material === 'copper' ? 'Cu' : 'Al'}, κ=${result.conductivity})`,
        },
        ...(amp ? ampacityItems(amp, result.current) : []),
      ];

      return {
        title: 'Berechnungsergebnis',
        primaryLabel: 'Spannungsfall Δu',
        primaryValue: result.voltageDropPercent.toFixed(2),
        primaryUnit: '%',
        status: ampel,
        items,
      };
    }

    // mode === 'crossSection'
    if (result.standardCrossSection === null) {
      return {
        title: 'Berechnungsergebnis',
        primaryLabel: 'Normquerschnitt',
        primaryValue: '> 120',
        primaryUnit: 'mm²',
        status: { label: 'Über 120 mm² (Sonderleitung)', tone: 'error' as ResultStatusTone },
        items: [
          Number.isFinite(result.exactMinCrossSection)
            ? {
                label: 'Rechnerischer Mindestquerschnitt',
                value: result.exactMinCrossSection.toFixed(2),
                unit: 'mm²',
              }
            : {
                label: 'Rechnerischer Mindestquerschnitt',
                value: 'nicht erreichbar (Blindanteil)',
              },
          {
            label: 'Berechneter Strom I',
            value: result.current.toFixed(2),
            unit: 'A',
          },
        ],
      };
    }

    const amp = result.ampacity;
    if (amp && amp.recommendedSection === null) {
      return {
        title: 'Berechnungsergebnis',
        primaryLabel: 'Empfohlener Querschnitt',
        primaryValue: '> 70',
        primaryUnit: 'mm²',
        status: {
          label: amp.warning ?? 'Über 70 mm² (Einzelnachweis)',
          tone: 'error' as ResultStatusTone,
        },
        items: [
          { label: 'Auslegung', value: 'Einzelnachweis erforderlich (> 70 mm²)' },
          Number.isFinite(result.exactMinCrossSection)
            ? {
                label: 'Exakter Mindestquerschnitt Amin',
                value: result.exactMinCrossSection.toFixed(2),
                unit: 'mm²',
              }
            : {
                label: 'Exakter Mindestquerschnitt Amin',
                value: 'nicht erreichbar (Blindanteil)',
              },
          {
            label: 'Berechneter Strom I',
            value: result.current.toFixed(2),
            unit: 'A',
          },
          ...ampacityItems(amp, result.current),
        ],
      };
    }

    const effectiveDropPercent = amp
      ? amp.recommendedDropPercent
      : result.actualVoltageDropPercent;
    const effectiveDropV =
      effectiveDropPercent !== null ? (effectiveDropPercent / 100) * result.voltage : null;
    const effectiveVoltageAtLoad =
      effectiveDropV !== null ? result.voltage - effectiveDropV : result.voltageAtLoad;
    const baseAmpel = getAmpelStatus(effectiveDropPercent ?? 0);
    const ampel = amp ? withAmpacity(baseAmpel, amp) : baseAmpel;
    const items: ResultSecondaryItem[] = [
      Number.isFinite(result.exactMinCrossSection)
        ? {
            label: 'Exakter Mindestquerschnitt Amin',
            value: result.exactMinCrossSection.toFixed(2),
            unit: 'mm²',
          }
        : {
            label: 'Exakter Mindestquerschnitt Amin',
            value: 'nicht erreichbar (Blindanteil)',
          },
      {
        label: 'Spannungsfall (Norm)',
        value: `${effectiveDropPercent?.toFixed(2) ?? '—'} % (${effectiveDropV?.toFixed(2) ?? '—'} V)`,
      },
      {
        label: 'Max. Spannungsfall',
        value: `${result.maxDropPercent.toFixed(1)} % (${result.maxVoltageDrop.toFixed(2)} V)`,
      },
      {
        label: 'Spannung am Verbraucher',
        value: effectiveVoltageAtLoad !== null ? effectiveVoltageAtLoad.toFixed(1) : '—',
        unit: 'V',
      },
      {
        label: 'Berechneter Strom I',
        value: result.current.toFixed(2),
        unit: 'A',
      },
      ...(amp ? ampacityItems(amp, result.current) : []),
    ];

    return {
      title: 'Berechnungsergebnis',
      primaryLabel: 'Empfohlener Querschnitt',
      primaryValue: String(amp?.recommendedSection ?? result.standardCrossSection),
      primaryUnit: 'mm²',
      status: ampel,
      items,
    };
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      {/* Modul-Header */}
      <div>
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-rounded text-[28px]"
            style={{ color: 'var(--cat-elektro)' }}
            aria-hidden="true"
          >
            bolt
          </span>
          <h1 className="text-[var(--text-h1)] font-semibold tracking-tight text-[var(--text-primary)]">
            Leitungsquerschnitt & Δu
          </h1>
        </div>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Spannungsabfall berechnen oder Mindestquerschnitt dimensionieren.
        </p>
      </div>

      {/* Ergebnis-Karte immer oben im Blickfeld */}
      {resultCardData ? (
        <ResultCard {...resultCardData} />
      ) : (
        <ResultCard
          primaryLabel={mode === 'voltageDrop' ? 'Spannungsfall Δu' : 'Empfohlener Querschnitt'}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Pflichtfelder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {dropPercent !== null && (
        <GaugeBar
          label="Spannungsfall Δu"
          unit="%"
          value={dropPercent}
          min={0}
          max={8}
          zones={[
            { to: 3, tone: 'ok' },
            { to: 5, tone: 'warn' },
            { to: 8, tone: 'critical' },
          ]}
          formatValue={(v) => v.toFixed(Number.isInteger(v) ? 0 : 2).replace('.', ',')}
        />
      )}

      {ampacity && ampacity.utilizationPercent !== null && (
        <GaugeBar
          label="Thermische Auslastung I / Iz"
          unit="%"
          value={ampacity.utilizationPercent}
          min={0}
          max={120}
          zones={[
            { to: 85, tone: 'ok' },
            { to: 100, tone: 'warn' },
            { to: 120, tone: 'critical' },
          ]}
          labels={[0, 85, 100, 120]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      {/* Berechnungsmodus Umschalter */}
      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<CalculationMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'voltageDrop', label: 'Δu berechnen' },
            { value: 'crossSection', label: 'Querschnitt ermitteln' },
          ]}
        />
      </section>

      {/* Parameter-Bereich */}
      <div className="space-y-5">
        {/* Stromart */}
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-[var(--text-secondary)]">Stromart</label>
          <SegmentedControl<CurrentType>
            ariaLabel="Stromart"
            value={currentType}
            onChange={handleCurrentTypeChange}
            options={[
              { value: 'ac1', label: '1~ AC' },
              { value: 'ac3', label: '3~ AC' },
              { value: 'dc', label: 'DC' },
            ]}
          />
        </div>

        {/* Nennspannung mit Schnellwahl */}
        <div className="space-y-2">
          <NumberInput
            label="Nennspannung U"
            unit="V"
            value={voltageStr}
            onChange={setVoltageStr}
            placeholder="230"
            step={1}
            min={0}
            error={fieldErrors.voltage}
          />
          <div className="pt-0.5">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
              Schnellwahl Spannung
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['24', '230', '400'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setVoltageStr(v);
                    if (v === '24') setCurrentType('dc');
                    if (v === '230') setCurrentType('ac1');
                    if (v === '400') setCurrentType('ac3');
                  }}
                  className={`liquid-surface-inner flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] px-2 text-[13px] font-medium whitespace-nowrap transition-transform active:scale-95 touch-spring ${
                    voltageStr === v
                      ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {v} V
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lasteingabe: Strom oder Leistung */}
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-[var(--text-secondary)]">
            Last-Angabe
          </label>
          <SegmentedControl<LoadInputType>
            ariaLabel="Last-Angabe"
            value={loadType}
            onChange={setLoadType}
            options={[
              { value: 'current', label: 'Strom I (A)' },
              { value: 'power', label: 'Leistung P' },
            ]}
          />
        </div>

        <div key={loadType} className="anim-fade-slide">
          {loadType === 'current' ? (
            <NumberInput
              label="Betriebsstrom I"
              unit="A"
              value={currentStr}
              onChange={setCurrentStr}
              placeholder="16"
              step={1}
              min={0}
              error={fieldErrors.current}
            />
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                  Wirkleistung P
                </label>
                <div className="flex items-center gap-1">
                  {(['W', 'kW'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => {
                        if (powerUnit !== unit) {
                          const parsed = parseDecimalInput(powerStr);
                          if (parsed !== null) {
                            setPowerStr(
                              unit === 'kW'
                                ? (parsed / 1000).toString()
                                : (parsed * 1000).toString()
                            );
                          }
                          setPowerUnit(unit);
                        }
                      }}
                      className={`liquid-surface-inner min-h-[44px] min-w-[44px] rounded-[var(--radius-control)] px-3 text-[12px] font-semibold transition-transform duration-100 active:scale-95 touch-spring ${
                        powerUnit === unit
                          ? 'bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>
              <NumberInput
                label={`Leistung P in ${powerUnit}`}
                unit={powerUnit}
                value={powerStr}
                onChange={setPowerStr}
                placeholder={powerUnit === 'kW' ? '3.5' : '3500'}
                step={powerUnit === 'kW' ? 0.5 : 100}
                min={0}
                error={fieldErrors.power}
              />
            </div>
          )}
        </div>

        {/* Wirkleistungsfaktor cos(phi) nur bei AC */}
        {currentType !== 'dc' && (
          <div className="space-y-2 anim-fade-slide">
            <NumberInput
              label="Wirkleistungsfaktor cos(φ)"
              unit="cos φ"
              value={cosPhiStr}
              onChange={setCosPhiStr}
              placeholder="1.0"
              step={0.05}
              min={0.1}
              max={1.0}
              error={fieldErrors.cosPhi}
            />
            <div className="pt-0.5">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
                Typischer Leistungsfaktor
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { val: '1.0', label: '1,0 Ohmsch' },
                  { val: '0.9', label: '0,9 Motor' },
                  { val: '0.8', label: '0,8 Induktiv' },
                ].map((c) => (
                  <button
                    key={c.val}
                    type="button"
                    onClick={() => setCosPhiStr(c.val)}
                    className={`liquid-surface-inner flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] px-2 text-[12px] sm:text-[13px] font-medium whitespace-nowrap hyphens-none transition-transform duration-100 active:scale-95 touch-spring ${
                      cosPhiStr === c.val
                        ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Einfache Leitungslänge */}
        <div className="space-y-1">
          <NumberInput
            label="Einfache Leitungslänge L"
            unit="m"
            value={lengthStr}
            onChange={setLengthStr}
            placeholder="30"
            step={1}
            min={0}
            error={fieldErrors.length}
          />
          <RangeSlider
            value={lengthStr}
            onChange={setLengthStr}
            min={1}
            max={100}
            step={1}
            unit="m"
            ariaLabel="Leitungslänge in Meter"
          />
        </div>

        {/* Modus-spezifische Felder */}
        <div key={mode} className="anim-fade-slide">
          {mode === 'voltageDrop' ? (
            <div className="space-y-2">
              <NumberInput
                label="Leitungsquerschnitt A"
                unit="mm²"
                value={crossSectionStr}
                onChange={setCrossSectionStr}
                placeholder="2.5"
                step={0.5}
                min={0}
                error={fieldErrors.crossSection}
              />
              {/* Schnellwahl gängiger Querschnitte */}
              <div className="pt-0.5">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
                  Gängige Querschnitte
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {[1.5, 2.5, 4, 6, 10, 16, 25].map((cs) => (
                    <button
                      key={cs}
                      type="button"
                      onClick={() => setCrossSectionStr(String(cs))}
                      className={`liquid-surface-inner flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] px-3 text-[13px] font-medium transition-transform duration-100 active:scale-95 touch-spring ${
                        crossSectionStr === String(cs)
                          ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {cs}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <NumberInput
                label="Maximal zulässiger Spannungsfall Δu"
                unit="%"
                value={maxDropPercentStr}
                onChange={setMaxDropPercentStr}
                placeholder="3.0"
                step={0.5}
                min={0}
                error={fieldErrors.maxDrop}
              />
              {/* Schnellwahl Grenzwerte 3% und 5% */}
              <div className="pt-0.5">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--text-tertiary)]">
                  Normgrenzen nach DIN
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { val: '3.0', label: '3 % (DIN 18015)' },
                    { val: '5.0', label: '5 % (Allgemein)' },
                  ].map((g) => (
                    <button
                      key={g.val}
                      type="button"
                      onClick={() => setMaxDropPercentStr(g.val)}
                      className={`liquid-surface-inner flex min-h-[44px] items-center justify-center rounded-[var(--radius-control)] px-3 text-[13px] font-medium whitespace-nowrap transition-transform duration-100 active:scale-95 touch-spring ${
                        maxDropPercentStr === g.val
                          ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Leitermaterial */}
        <div className="space-y-2">
          <label className="text-[13px] font-medium text-[var(--text-secondary)]">
            Leitermaterial
          </label>
          <SegmentedControl<ConductorMaterial>
            ariaLabel="Leitermaterial"
            value={material}
            onChange={setMaterial}
            options={[
              { value: 'copper', label: `Kupfer (κ = ${formatDeTrim(copperKappa, 1)})` },
              { value: 'aluminum', label: 'Aluminium (κ = 35)' },
            ]}
          />
        </div>

        {/* Verlegeart (Strombelastbarkeit nur für Kupfer) */}
        {material === 'copper' && (
          <div className="space-y-2 anim-fade-slide">
            <label className="text-[13px] font-medium text-[var(--text-secondary)]">
              Verlegeart (Strombelastbarkeit Iz)
            </label>
            <div role="radiogroup" aria-label="Verlegeart" className="grid grid-cols-2 gap-1.5">
              {INSTALLATION_METHODS.map((m) => {
                const active = installationMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setInstallationMethod(m.id)}
                    className={`liquid-surface-inner flex min-h-[56px] flex-col items-start justify-center rounded-[var(--radius-control)] px-3 py-2 text-left transition-transform duration-100 active:scale-95 ${
                      active
                        ? 'border border-[var(--segmented-active-border)] bg-[var(--segmented-active-bg)] text-[var(--segmented-active-text)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="text-[15px] font-semibold">{m.label}</span>
                    <span className="text-[12px] leading-tight">{m.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fachlicher Sicherheitshinweis */}
      <div
        role="note"
        aria-label="Normhinweis"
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
            <strong>Fachhinweis:</strong>{' '}
            {material === 'copper'
              ? 'Richtwerte nach DIN VDE 0298-4 (Cu, PVC, 30 °C, ohne Häufung). '
              : 'Die Strombelastbarkeit ist nur für Kupfer hinterlegt. '}
            Häufung, Umgebungstemperatur und Absicherung sind stets separat nach{' '}
            <strong>DIN VDE 0298-4 / DIN VDE 0100-520</strong> zu prüfen.
          </p>
        </div>
      </div>
    </div>
  );
}
