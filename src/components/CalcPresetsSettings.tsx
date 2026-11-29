import { useEffect, useId, useState } from 'react';
import { NumberInput } from './NumberInput';
import { SegmentedControl } from './SegmentedControl';
import { REFRIGERANTS, type RefrigerantId } from '../calc/fgas';
import { SIGNAL_DEFINITIONS, SIGNAL_TYPES, type SignalType } from '../calc/analogSignal';
import { PIPE_MATERIALS, PIPE_MATERIAL_LABELS, type PipeMaterial } from '../calc/pipeSizing';
import { OHM_PAIRS, type OhmPair } from '../calc/ohmsLaw';
import { LOAD_LEVELS, type LoadLevel } from '../calc/coolingLoad';
import { INSTALLATION_METHODS, type InstallationMethod } from '../calc/voltageDrop';
import { SENSOR_DEFINITIONS, type SensorType } from '../calc/sensors';
import { MEDIA, MEDIUM_IDS, type FlowUnit, type MediumId } from '../calc/thermalPower';
import {
  getNumericRange,
  isAnyModified,
  isModuleModified,
  presetToInputText,
  type PresetModule,
} from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';
import { EXTRA_MODULE_META } from './presetFieldsExtra';

interface ModuleMeta {
  module: PresetModule;
  title: string;
  icon: string;
  /** CSS-Variable der Kategorie-Farbe */
  color: string;
}

const MODULE_META: readonly ModuleMeta[] = [
  {
    module: 'voltageDrop',
    title: 'Leitungsquerschnitt & Δu',
    icon: 'bolt',
    color: 'var(--cat-elektro)',
  },
  { module: 'sensors', title: 'NTC / PTC Fühler', icon: 'thermostat', color: 'var(--cat-msr)' },
  {
    module: 'thermalPower',
    title: 'Wärmeleistung & Volumenstrom',
    icon: 'water_drop',
    color: 'var(--cat-hydraulik)',
  },
  { module: 'mag', title: 'MAG-Auslegung', icon: 'propane_tank', color: 'var(--cat-hydraulik)' },
  {
    module: 'ventilation',
    title: 'Kanalquerschnitt & Luftgeschwindigkeit',
    icon: 'air',
    color: 'var(--cat-lueftung)',
  },
  { module: 'fgas', title: 'F-Gas & CO₂-Äquivalent', icon: 'ac_unit', color: 'var(--cat-klima)' },
  { module: 'powerCurrent', title: 'Leistung & Strom', icon: 'bolt', color: 'var(--cat-elektro)' },
  { module: 'analogSignal', title: 'Normsignal-Umrechner', icon: 'tune', color: 'var(--cat-msr)' },
  {
    module: 'superheatSubcooling',
    title: 'Überhitzung & Unterkühlung',
    icon: 'thermostat',
    color: 'var(--cat-klima)',
  },
  {
    module: 'pipeSizing',
    title: 'Rohrdimensionierung',
    icon: 'water_drop',
    color: 'var(--cat-hydraulik)',
  },
  {
    module: 'airChange',
    title: 'Luftwechselrate & Volumenstrom',
    icon: 'cyclone',
    color: 'var(--cat-lueftung)',
  },
  {
    module: 'ohmsLaw',
    title: 'Ohmsches Gesetz',
    icon: 'electric_meter',
    color: 'var(--cat-elektro)',
  },
  {
    module: 'energyCost',
    title: 'Stromkosten & Laufzeit',
    icon: 'euro',
    color: 'var(--cat-elektro)',
  },
  { module: 'heatingCurve', title: 'Heizkurve', icon: 'show_chart', color: 'var(--cat-msr)' },
  {
    module: 'dewPoint',
    title: 'Taupunkt & Kondensation',
    icon: 'dew_point',
    color: 'var(--cat-msr)',
  },
  {
    module: 'kvValue',
    title: 'kv-Wert & Ventilauslegung',
    icon: 'valve',
    color: 'var(--cat-hydraulik)',
  },
  {
    module: 'mixingTemp',
    title: 'Mischwassertemperatur',
    icon: 'thermostat_auto',
    color: 'var(--cat-hydraulik)',
  },
  {
    module: 'coolingLoad',
    title: 'Kühllast-Überschlag',
    icon: 'mode_cool',
    color: 'var(--cat-klima)',
  },
  {
    module: 'refrigerantCharge',
    title: 'Kältemittel-Nachfüllmenge',
    icon: 'propane_tank',
    color: 'var(--cat-klima)',
  },
  {
    module: 'heatRecovery',
    title: 'WRG-Wirkungsgrad',
    icon: 'sync_alt',
    color: 'var(--cat-lueftung)',
  },
  {
    module: 'batteryCharge',
    title: 'Speicher-Ladezeit & Restlaufzeit',
    icon: 'battery_charging_full',
    color: 'var(--cat-elektro)',
  },
  {
    module: 'shortCircuit',
    title: 'Schleifenimpedanz & Kurzschlussstrom',
    icon: 'flash_on',
    color: 'var(--cat-elektro)',
  },
  {
    module: 'reactivePower',
    title: 'Blindleistung & Kondensator',
    icon: 'waves',
    color: 'var(--cat-elektro)',
  },
  { module: 'pidStep', title: 'PID-Regler & Stellgrad', icon: 'sliders', color: 'var(--cat-msr)' },
  {
    module: 'hydraulicBalance',
    title: 'Hydraulischer Abgleich',
    icon: 'tune',
    color: 'var(--cat-hydraulik)',
  },
  {
    module: 'pvString',
    title: 'PV-String-Leerlaufspannung',
    icon: 'solar_power',
    color: 'var(--cat-elektro)',
  },
  ...EXTRA_MODULE_META.map(({ module, title, icon, color }) => ({ module, title, icon, color })),
];

const SENSOR_IDS = Object.keys(SENSOR_DEFINITIONS) as SensorType[];

interface PresetNumberFieldProps {
  label: string;
  unit: string;
  value: number;
  module: PresetModule;
  fieldKey: string;
  onCommit: (value: number) => void;
}

/** Zahlenfeld mit eigenem Entwurfstext: gespeichert wird nur ein gültiger Wert. */
function PresetNumberField({
  label,
  unit,
  value,
  module,
  fieldKey,
  onCommit,
}: PresetNumberFieldProps) {
  const range = getNumericRange(module, fieldKey);
  const [draft, setDraft] = useState(() => presetToInputText(value));
  const [error, setError] = useState<string | null>(null);

  // Wird der Wert von außen geändert (Zurücksetzen), folgt der Entwurf.
  useEffect(() => {
    if (parseDecimalInput(draft) !== value) {
      setDraft(presetToInputText(value));
      setError(null);
    }
    // draft bewusst nicht in den Abhängigkeiten: nur auf Änderungen von `value` reagieren
  }, [value]);

  const handleChange = (raw: string, parsed: number | null) => {
    setDraft(raw);
    if (parsed !== null && range && parsed >= range[0] && parsed <= range[1]) {
      setError(null);
      onCommit(parsed);
    } else {
      setError(
        range
          ? `Wert zwischen ${presetToInputText(range[0])} und ${presetToInputText(range[1])} ${unit} eingeben`
          : 'Ungültiger Wert'
      );
    }
  };

  return (
    <NumberInput
      label={label}
      unit={unit}
      value={draft}
      onChange={handleChange}
      error={error}
      allowNegative={range !== null && range[0] < 0}
    />
  );
}

interface PresetSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

function PresetSelect<T extends string>({ label, value, options, onChange }: PresetSelectProps<T>) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-semibold text-[var(--text-secondary)]">
        {label}
      </label>
      <div className="ag-select-wrap">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="ag-select-input"
        >
          {options.map((o) => (
            <option
              key={o.value}
              value={o.value}
              className="bg-[var(--bg-elevated)] text-[var(--text-primary)]"
            >
              {o.label}
            </option>
          ))}
        </select>
        <span
          className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
          aria-hidden="true"
        >
          unfold_more
        </span>
      </div>
    </div>
  );
}

export function CalcPresetsSettings() {
  const { presets, updatePreset, resetModulePresets, resetAllPresets } = useCalcPresets();
  const [openModule, setOpenModule] = useState<PresetModule | null>(null);
  const baseId = useId();

  const renderFields = (module: PresetModule) => {
    switch (module) {
      case 'voltageDrop': {
        const p = presets.voltageDrop;
        return (
          <>
            <PresetNumberField
              label="Max. Spannungsfall (Startwert)"
              unit="%"
              module="voltageDrop"
              fieldKey="maxDropPercent"
              value={p.maxDropPercent}
              onCommit={(v) => updatePreset('voltageDrop', 'maxDropPercent', v)}
            />
            <PresetNumberField
              label="Leitfähigkeit Kupfer κ"
              unit="m/(Ω·mm²)"
              module="voltageDrop"
              fieldKey="copperKappa"
              value={p.copperKappa}
              onCommit={(v) => updatePreset('voltageDrop', 'copperKappa', v)}
            />
            <PresetNumberField
              label="Nennspannung (Startwert)"
              unit="V"
              module="voltageDrop"
              fieldKey="defaultVoltage"
              value={p.defaultVoltage}
              onCommit={(v) => updatePreset('voltageDrop', 'defaultVoltage', v)}
            />
            <PresetSelect<InstallationMethod>
              label="Verlegeart (Startwert)"
              value={p.defaultInstallationMethod}
              options={INSTALLATION_METHODS.map((m) => ({
                value: m.id,
                label: `${m.label} · ${m.description}`,
              }))}
              onChange={(v) => updatePreset('voltageDrop', 'defaultInstallationMethod', v)}
            />
          </>
        );
      }
      case 'sensors':
        return (
          <PresetSelect<SensorType>
            label="Fühlertyp beim Start"
            value={presets.sensors.defaultSensor}
            options={SENSOR_IDS.map((s) => ({ value: s, label: SENSOR_DEFINITIONS[s].name }))}
            onChange={(v) => updatePreset('sensors', 'defaultSensor', v)}
          />
        );
      case 'thermalPower': {
        const p = presets.thermalPower;
        return (
          <>
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Einheit Volumenstrom
              </span>
              <SegmentedControl<FlowUnit>
                ariaLabel="Einheit Volumenstrom"
                value={p.defaultFlowUnit}
                onChange={(v) => updatePreset('thermalPower', 'defaultFlowUnit', v)}
                options={[
                  { value: 'lph', label: 'l/h' },
                  { value: 'lpm', label: 'l/min' },
                  { value: 'm3h', label: 'm³/h' },
                ]}
              />
            </div>
            <PresetNumberField
              label="Spreizung ΔT (Startwert)"
              unit="K"
              module="thermalPower"
              fieldKey="defaultDeltaT"
              value={p.defaultDeltaT}
              onCommit={(v) => updatePreset('thermalPower', 'defaultDeltaT', v)}
            />
            <PresetSelect<MediumId>
              label="Medium beim Start"
              value={p.defaultMedium}
              options={MEDIUM_IDS.map((id) => ({ value: id, label: MEDIA[id].label }))}
              onChange={(v) => updatePreset('thermalPower', 'defaultMedium', v)}
            />
          </>
        );
      }
      case 'mag': {
        const p = presets.mag;
        return (
          <>
            <PresetNumberField
              label="Vordruck-Aufschlag auf pst"
              unit="bar"
              module="mag"
              fieldKey="prePressureOffsetBar"
              value={p.prePressureOffsetBar}
              onCommit={(v) => updatePreset('mag', 'prePressureOffsetBar', v)}
            />
            <PresetNumberField
              label="Mindest-Vordruck p₀"
              unit="bar"
              module="mag"
              fieldKey="minPrePressureBar"
              value={p.minPrePressureBar}
              onCommit={(v) => updatePreset('mag', 'minPrePressureBar', v)}
            />
            <PresetNumberField
              label="Fülldruck-Aufschlag auf p₀"
              unit="bar"
              module="mag"
              fieldKey="fillPressureOffsetBar"
              value={p.fillPressureOffsetBar}
              onCommit={(v) => updatePreset('mag', 'fillPressureOffsetBar', v)}
            />
            <PresetNumberField
              label="Sicherheitsventil pSV (Startwert)"
              unit="bar"
              module="mag"
              fieldKey="defaultSafetyValveBar"
              value={p.defaultSafetyValveBar}
              onCommit={(v) => updatePreset('mag', 'defaultSafetyValveBar', v)}
            />
          </>
        );
      }
      case 'ventilation': {
        const p = presets.ventilation;
        return (
          <>
            <PresetNumberField
              label="Grenze „gut“ (grün) bis"
              unit="m/s"
              module="ventilation"
              fieldKey="maxVelocityOk"
              value={p.maxVelocityOk}
              onCommit={(v) => updatePreset('ventilation', 'maxVelocityOk', v)}
            />
            <PresetNumberField
              label="Grenze „erhöht“ (gelb) bis"
              unit="m/s"
              module="ventilation"
              fieldKey="maxVelocityWarn"
              value={p.maxVelocityWarn}
              onCommit={(v) => updatePreset('ventilation', 'maxVelocityWarn', v)}
            />
            <PresetNumberField
              label="Ziel-Geschwindigkeit (Startwert)"
              unit="m/s"
              module="ventilation"
              fieldKey="defaultTargetVelocity"
              value={p.defaultTargetVelocity}
              onCommit={(v) => updatePreset('ventilation', 'defaultTargetVelocity', v)}
            />
          </>
        );
      }
      case 'fgas': {
        const p = presets.fgas;
        const yesNo = [
          { value: 'no', label: 'Nein' },
          { value: 'yes', label: 'Ja' },
        ] as const;
        return (
          <>
            <PresetSelect<RefrigerantId>
              label="Kältemittel beim Start"
              value={p.defaultRefrigerant}
              options={REFRIGERANTS.map((r) => ({
                value: r.id,
                label: `${r.name} · GWP ${r.gwp}`,
              }))}
              onChange={(v) => updatePreset('fgas', 'defaultRefrigerant', v)}
            />
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Hermetisch geschlossen (Startwert)
              </span>
              <SegmentedControl<'yes' | 'no'>
                ariaLabel="Hermetisch geschlossen"
                value={p.defaultHermetic ? 'yes' : 'no'}
                onChange={(v) => updatePreset('fgas', 'defaultHermetic', v === 'yes')}
                options={yesNo}
              />
            </div>
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Leckage-Erkennung (Startwert)
              </span>
              <SegmentedControl<'yes' | 'no'>
                ariaLabel="Leckage-Erkennung"
                value={p.defaultLeakDetection ? 'yes' : 'no'}
                onChange={(v) => updatePreset('fgas', 'defaultLeakDetection', v === 'yes')}
                options={yesNo}
              />
            </div>
          </>
        );
      }
      case 'powerCurrent': {
        const p = presets.powerCurrent;
        return (
          <>
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Netz beim Start
              </span>
              <SegmentedControl<'230' | '400'>
                ariaLabel="Netz beim Start"
                value={p.defaultVoltage === 230 ? '230' : '400'}
                onChange={(v) => updatePreset('powerCurrent', 'defaultVoltage', Number(v))}
                options={[
                  { value: '230', label: '1~ (230 V)' },
                  { value: '400', label: '3~ (400 V)' },
                ]}
              />
            </div>
            <PresetNumberField
              label="cos φ (Startwert)"
              unit="–"
              module="powerCurrent"
              fieldKey="defaultCosPhi"
              value={p.defaultCosPhi}
              onCommit={(v) => updatePreset('powerCurrent', 'defaultCosPhi', v)}
            />
          </>
        );
      }
      case 'analogSignal':
        return (
          <PresetSelect<SignalType>
            label="Signaltyp beim Start"
            value={presets.analogSignal.defaultSignalType}
            options={SIGNAL_TYPES.map((t) => ({ value: t, label: SIGNAL_DEFINITIONS[t].label }))}
            onChange={(v) => updatePreset('analogSignal', 'defaultSignalType', v)}
          />
        );
      case 'superheatSubcooling': {
        const p = presets.superheatSubcooling;
        return (
          <>
            <PresetNumberField
              label="Überhitzung optimal ab"
              unit="K"
              module="superheatSubcooling"
              fieldKey="shMinOk"
              value={p.shMinOk}
              onCommit={(v) => updatePreset('superheatSubcooling', 'shMinOk', v)}
            />
            <PresetNumberField
              label="Überhitzung optimal bis"
              unit="K"
              module="superheatSubcooling"
              fieldKey="shMaxOk"
              value={p.shMaxOk}
              onCommit={(v) => updatePreset('superheatSubcooling', 'shMaxOk', v)}
            />
            <PresetNumberField
              label="Unterkühlung optimal ab"
              unit="K"
              module="superheatSubcooling"
              fieldKey="scMinOk"
              value={p.scMinOk}
              onCommit={(v) => updatePreset('superheatSubcooling', 'scMinOk', v)}
            />
            <PresetNumberField
              label="Unterkühlung optimal bis"
              unit="K"
              module="superheatSubcooling"
              fieldKey="scMaxOk"
              value={p.scMaxOk}
              onCommit={(v) => updatePreset('superheatSubcooling', 'scMaxOk', v)}
            />
          </>
        );
      }
      case 'pipeSizing': {
        const p = presets.pipeSizing;
        return (
          <>
            <PresetSelect<PipeMaterial>
              label="Rohrtyp beim Start"
              value={p.defaultPipeMaterial}
              options={PIPE_MATERIALS.map((m) => ({ value: m, label: PIPE_MATERIAL_LABELS[m] }))}
              onChange={(v) => updatePreset('pipeSizing', 'defaultPipeMaterial', v)}
            />
            <PresetNumberField
              label="Grenze „gut“ (grün) bis"
              unit="m/s"
              module="pipeSizing"
              fieldKey="maxVelocityOk"
              value={p.maxVelocityOk}
              onCommit={(v) => updatePreset('pipeSizing', 'maxVelocityOk', v)}
            />
            <PresetNumberField
              label="Grenze „erhöht“ (gelb) bis"
              unit="m/s"
              module="pipeSizing"
              fieldKey="maxVelocityWarn"
              value={p.maxVelocityWarn}
              onCommit={(v) => updatePreset('pipeSizing', 'maxVelocityWarn', v)}
            />
          </>
        );
      }
      case 'airChange': {
        const p = presets.airChange;
        return (
          <>
            <PresetNumberField
              label="Raumhöhe (Startwert)"
              unit="m"
              module="airChange"
              fieldKey="defaultCeilingHeight"
              value={p.defaultCeilingHeight}
              onCommit={(v) => updatePreset('airChange', 'defaultCeilingHeight', v)}
            />
            <PresetNumberField
              label="Luftwechselrate (Startwert)"
              unit="1/h"
              module="airChange"
              fieldKey="defaultAirChangeRate"
              value={p.defaultAirChangeRate}
              onCommit={(v) => updatePreset('airChange', 'defaultAirChangeRate', v)}
            />
          </>
        );
      }
      case 'ohmsLaw': {
        const p = presets.ohmsLaw;
        return (
          <>
            <PresetSelect<OhmPair>
              label="Bekannte Größen beim Start"
              value={p.defaultPair}
              options={OHM_PAIRS.map((o) => ({ value: o, label: `${o[0]} + ${o[1]}` }))}
              onChange={(v) => updatePreset('ohmsLaw', 'defaultPair', v)}
            />
          </>
        );
      }
      case 'energyCost': {
        const p = presets.energyCost;
        return (
          <>
            <PresetNumberField
              label="Strompreis (Startwert)"
              unit="ct/kWh"
              module="energyCost"
              fieldKey="defaultPriceCt"
              value={p.defaultPriceCt}
              onCommit={(v) => updatePreset('energyCost', 'defaultPriceCt', v)}
            />
            <PresetNumberField
              label="Tage pro Jahr (Startwert)"
              unit="d"
              module="energyCost"
              fieldKey="defaultDaysPerYear"
              value={p.defaultDaysPerYear}
              onCommit={(v) => updatePreset('energyCost', 'defaultDaysPerYear', v)}
            />
          </>
        );
      }
      case 'heatingCurve': {
        const p = presets.heatingCurve;
        return (
          <>
            <PresetNumberField
              label="Raum-Soll (Startwert)"
              unit="°C"
              module="heatingCurve"
              fieldKey="defaultRoomTemp"
              value={p.defaultRoomTemp}
              onCommit={(v) => updatePreset('heatingCurve', 'defaultRoomTemp', v)}
            />
            <PresetNumberField
              label="Neigung (Startwert)"
              unit="–"
              module="heatingCurve"
              fieldKey="defaultSlope"
              value={p.defaultSlope}
              onCommit={(v) => updatePreset('heatingCurve', 'defaultSlope', v)}
            />
            <PresetNumberField
              label="Niveau (Startwert)"
              unit="K"
              module="heatingCurve"
              fieldKey="defaultOffset"
              value={p.defaultOffset}
              onCommit={(v) => updatePreset('heatingCurve', 'defaultOffset', v)}
            />
          </>
        );
      }
      case 'dewPoint': {
        const p = presets.dewPoint;
        return (
          <>
            <PresetNumberField
              label="Sicherheitsabstand zum Taupunkt"
              unit="K"
              module="dewPoint"
              fieldKey="safetyMarginK"
              value={p.safetyMarginK}
              onCommit={(v) => updatePreset('dewPoint', 'safetyMarginK', v)}
            />
          </>
        );
      }
      case 'kvValue': {
        const p = presets.kvValue;
        return (
          <>
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Einheit Differenzdruck
              </span>
              <SegmentedControl<'mbar' | 'bar'>
                ariaLabel="Einheit Differenzdruck"
                value={p.defaultDpUnit}
                onChange={(v) => updatePreset('kvValue', 'defaultDpUnit', v)}
                options={[
                  { value: 'mbar', label: 'mbar' },
                  { value: 'bar', label: 'bar' },
                ]}
              />
            </div>
            <PresetNumberField
              label="Differenzdruck (Startwert)"
              unit="mbar"
              module="kvValue"
              fieldKey="defaultDpMbar"
              value={p.defaultDpMbar}
              onCommit={(v) => updatePreset('kvValue', 'defaultDpMbar', v)}
            />
          </>
        );
      }
      case 'mixingTemp': {
        const p = presets.mixingTemp;
        return (
          <>
            <PresetNumberField
              label="Kaltwasser (Startwert)"
              unit="°C"
              module="mixingTemp"
              fieldKey="defaultColdTemp"
              value={p.defaultColdTemp}
              onCommit={(v) => updatePreset('mixingTemp', 'defaultColdTemp', v)}
            />
            <PresetNumberField
              label="Warmwasser (Startwert)"
              unit="°C"
              module="mixingTemp"
              fieldKey="defaultHotTemp"
              value={p.defaultHotTemp}
              onCommit={(v) => updatePreset('mixingTemp', 'defaultHotTemp', v)}
            />
          </>
        );
      }
      case 'coolingLoad': {
        const p = presets.coolingLoad;
        return (
          <>
            <PresetNumberField
              label="Raumhöhe (Startwert)"
              unit="m"
              module="coolingLoad"
              fieldKey="defaultHeight"
              value={p.defaultHeight}
              onCommit={(v) => updatePreset('coolingLoad', 'defaultHeight', v)}
            />
            <PresetSelect<LoadLevel>
              label="Laststufe beim Start"
              value={p.defaultLoadLevel}
              options={(Object.keys(LOAD_LEVELS) as LoadLevel[]).map((l) => ({
                value: l,
                label: `${LOAD_LEVELS[l].label} (${LOAD_LEVELS[l].wPerM3} W/m³)`,
              }))}
              onChange={(v) => updatePreset('coolingLoad', 'defaultLoadLevel', v)}
            />
          </>
        );
      }
      case 'refrigerantCharge': {
        const p = presets.refrigerantCharge;
        return (
          <>
            <PresetNumberField
              label="Vorgefüllte Leitung (Startwert)"
              unit="m"
              module="refrigerantCharge"
              fieldKey="defaultFreeLengthM"
              value={p.defaultFreeLengthM}
              onCommit={(v) => updatePreset('refrigerantCharge', 'defaultFreeLengthM', v)}
            />
            <PresetNumberField
              label="Nachfüllmenge pro Meter (Startwert)"
              unit="g/m"
              module="refrigerantCharge"
              fieldKey="defaultAddPerMeterG"
              value={p.defaultAddPerMeterG}
              onCommit={(v) => updatePreset('refrigerantCharge', 'defaultAddPerMeterG', v)}
            />
          </>
        );
      }
      case 'heatRecovery': {
        const p = presets.heatRecovery;
        return (
          <>
            <PresetNumberField
              label="Grenze „sehr gut“ (grün) ab"
              unit="%"
              module="heatRecovery"
              fieldKey="minEfficiencyOk"
              value={p.minEfficiencyOk}
              onCommit={(v) => updatePreset('heatRecovery', 'minEfficiencyOk', v)}
            />
            <PresetNumberField
              label="Grenze „mittel“ (gelb) ab"
              unit="%"
              module="heatRecovery"
              fieldKey="minEfficiencyWarn"
              value={p.minEfficiencyWarn}
              onCommit={(v) => updatePreset('heatRecovery', 'minEfficiencyWarn', v)}
            />
          </>
        );
      }
      case 'batteryCharge': {
        const p = presets.batteryCharge;
        return (
          <>
            <PresetNumberField
              label="Wirkungsgrad (Startwert)"
              unit="%"
              module="batteryCharge"
              fieldKey="defaultEfficiency"
              value={p.defaultEfficiency}
              onCommit={(v) => updatePreset('batteryCharge', 'defaultEfficiency', v)}
            />
            <PresetNumberField
              label="Mindest-SoC beim Entladen (Startwert)"
              unit="%"
              module="batteryCharge"
              fieldKey="defaultMinSoc"
              value={p.defaultMinSoc}
              onCommit={(v) => updatePreset('batteryCharge', 'defaultMinSoc', v)}
            />
          </>
        );
      }
      case 'shortCircuit': {
        const p = presets.shortCircuit;
        return (
          <>
            <PresetNumberField
              label="Netzspannung U₀ (Startwert)"
              unit="V"
              module="shortCircuit"
              fieldKey="defaultVoltageU0"
              value={p.defaultVoltageU0}
              onCommit={(v) => updatePreset('shortCircuit', 'defaultVoltageU0', v)}
            />
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                Faktor 2/3 (Messunsicherheit)
              </span>
              <SegmentedControl<'yes' | 'no'>
                ariaLabel="Faktor 2/3 berücksichtigen"
                value={p.useSafetyFactor ? 'yes' : 'no'}
                onChange={(v) => updatePreset('shortCircuit', 'useSafetyFactor', v === 'yes')}
                options={[
                  { value: 'yes', label: 'Ja' },
                  { value: 'no', label: 'Nein' },
                ]}
              />
            </div>
          </>
        );
      }
      case 'reactivePower': {
        const p = presets.reactivePower;
        return (
          <>
            <PresetNumberField
              label="Ziel-cos φ (Startwert)"
              unit="–"
              module="reactivePower"
              fieldKey="defaultTargetCosPhi"
              value={p.defaultTargetCosPhi}
              onCommit={(v) => updatePreset('reactivePower', 'defaultTargetCosPhi', v)}
            />
          </>
        );
      }
      case 'pidStep': {
        const p = presets.pidStep;
        return (
          <>
            <PresetNumberField
              label="Proportionalband Xp (Startwert)"
              unit="K"
              module="pidStep"
              fieldKey="defaultXp"
              value={p.defaultXp}
              onCommit={(v) => updatePreset('pidStep', 'defaultXp', v)}
            />
          </>
        );
      }
      case 'hydraulicBalance': {
        const p = presets.hydraulicBalance;
        return (
          <>
            <PresetNumberField
              label="Spreizung ΔT (Startwert)"
              unit="K"
              module="hydraulicBalance"
              fieldKey="defaultDeltaT"
              value={p.defaultDeltaT}
              onCommit={(v) => updatePreset('hydraulicBalance', 'defaultDeltaT', v)}
            />
            <PresetNumberField
              label="Differenzdruck (Startwert)"
              unit="mbar"
              module="hydraulicBalance"
              fieldKey="defaultDpMbar"
              value={p.defaultDpMbar}
              onCommit={(v) => updatePreset('hydraulicBalance', 'defaultDpMbar', v)}
            />
          </>
        );
      }
      case 'pvString': {
        const p = presets.pvString;
        return (
          <>
            <PresetNumberField
              label="Min. Auslegungstemperatur (Startwert)"
              unit="°C"
              module="pvString"
              fieldKey="defaultMinTemp"
              value={p.defaultMinTemp}
              onCommit={(v) => updatePreset('pvString', 'defaultMinTemp', v)}
            />
            <PresetNumberField
              label="Temperaturkoeffizient β (Startwert)"
              unit="%/K"
              module="pvString"
              fieldKey="defaultTempCoeff"
              value={p.defaultTempCoeff}
              onCommit={(v) => updatePreset('pvString', 'defaultTempCoeff', v)}
            />
            <PresetNumberField
              label="Max. WR-Eingangsspannung (Startwert)"
              unit="V"
              module="pvString"
              fieldKey="defaultMaxInverterV"
              value={p.defaultMaxInverterV}
              onCommit={(v) => updatePreset('pvString', 'defaultMaxInverterV', v)}
            />
          </>
        );
      }
      default: {
        const meta = EXTRA_MODULE_META.find((m) => m.module === module);
        if (!meta) return null;
        const values = presets[module] as unknown as Record<string, number | string>;
        // Dynamischer Zugriff auf die Module 62–91: Schlüssel stammen aus der geprüften Feldtabelle.
        const commit = (key: string, value: number | string) =>
          (updatePreset as (m: PresetModule, k: string, v: number | string) => void)(
            module,
            key,
            value
          );
        return (
          <>
            {meta.fields.map((f) =>
              f.kind === 'number' ? (
                <PresetNumberField
                  key={f.key}
                  label={f.label}
                  unit={f.unit}
                  module={module}
                  fieldKey={f.key}
                  value={values[f.key] as number}
                  onCommit={(v) => commit(f.key, v)}
                />
              ) : (
                <PresetSelect<string>
                  key={f.key}
                  label={f.label}
                  value={values[f.key] as string}
                  options={f.options}
                  onChange={(v) => commit(f.key, v)}
                />
              )
            )}
          </>
        );
      }
    }
  };

  return (
    <section className="space-y-2.5 border-t border-[var(--border-separator)] pt-4">
      <div>
        <h3 className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungs-Voreinstellungen
        </h3>
        <p className="mt-0.5 text-[12px] text-[var(--text-tertiary)]">
          Werden auf diesem Gerät gespeichert und gelten beim nächsten Öffnen eines Rechners.
        </p>
      </div>

      <div className="space-y-2">
        {MODULE_META.map(({ module, title, icon, color }) => {
          const isOpen = openModule === module;
          const modified = isModuleModified(presets, module);
          const panelId = `${baseId}-${module}`;
          return (
            <div
              key={module}
              className="liquid-surface-inner overflow-hidden rounded-[var(--radius-control)]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenModule(isOpen ? null : module)}
                className="flex min-h-[48px] w-full items-center gap-3 px-3 text-left transition-transform active:scale-[0.99]"
              >
                <span
                  className="material-symbols-rounded shrink-0 text-[22px]"
                  style={{ color }}
                  aria-hidden="true"
                >
                  {icon}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[var(--text-primary)]">
                  {title}
                </span>
                {modified && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]"
                    role="img"
                    aria-label="Von der Werkseinstellung abweichend"
                  />
                )}
                <span
                  className={`material-symbols-rounded shrink-0 text-[20px] text-[var(--text-tertiary)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="space-y-4 border-t border-[var(--border-separator)] px-3 py-4"
                >
                  {renderFields(module)}
                  {modified && (
                    <button
                      type="button"
                      onClick={() => resetModulePresets(module)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] text-[14px] font-medium text-[var(--accent)] transition-transform active:scale-95"
                    >
                      <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
                        restart_alt
                      </span>
                      Zurücksetzen
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!isAnyModified(presets)}
        onClick={resetAllPresets}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--border-separator)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-transform active:scale-95 disabled:opacity-40"
      >
        <span className="material-symbols-rounded text-[18px]" aria-hidden="true">
          restart_alt
        </span>
        Alle Voreinstellungen zurücksetzen
      </button>
    </section>
  );
}
