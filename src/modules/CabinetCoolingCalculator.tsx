import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import {
  INSTALLATION_LABELS,
  calculateCabinetCooling,
  type CabinetResult,
  type Installation,
} from '../calc/cabinetCooling';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const INSTALL_CHIPS = (Object.keys(INSTALLATION_LABELS) as Installation[]).map((i) => ({
  value: i,
  label: INSTALLATION_LABELS[i],
}));

export function CabinetCoolingCalculator() {
  const [hStr, setHStr] = useState('1800');
  const [bStr, setBStr] = useState('800');
  const [tStr, setTStr] = useState('400');
  const [lossStr, setLossStr] = useState('400');
  const [tiStr, setTiStr] = useState('35');
  const [tuStr, setTuStr] = useState('25');
  const [install, setInstall] = useState<Installation>('freestanding');

  const { result, error, errors } = useMemo<{
    result: CabinetResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const [h, b, t, loss, ti, tu] = [hStr, bStr, tStr, lossStr, tiStr, tuStr].map((v) =>
      parseDecimalInput(v)
    );
    if (h === null || h <= 0) errs.h = 'Höhe eingeben (> 0 mm)';
    if (b === null || b <= 0) errs.b = 'Breite eingeben (> 0 mm)';
    if (t === null || t <= 0) errs.t = 'Tiefe eingeben (> 0 mm)';
    if (loss === null || loss <= 0) errs.loss = 'Verlustleistung eingeben (> 0 W)';
    if (ti === null) errs.ti = 'Innentemperatur eingeben';
    if (tu === null) errs.tu = 'Umgebungstemperatur eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateCabinetCooling({
          heightMm: h!,
          widthMm: b!,
          depthMm: t!,
          lossW: loss!,
          maxInnerC: ti!,
          ambientC: tu!,
          installation: install,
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
  }, [hStr, bStr, tStr, lossStr, tiStr, tuStr, install]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Eigenabfuhr P eigen', value: formatDeTrim(result.ownDissipationW, 0), unit: 'W' },
      { label: 'Wirksame Oberfläche A', value: formatDe(result.effectiveAreaM2, 2), unit: 'm²' },
      { label: 'Temperaturdifferenz', value: formatDeTrim(result.deltaT, 1), unit: 'K' },
      { label: 'Fehlende Wärmeabfuhr', value: formatDeTrim(result.excessW, 0), unit: 'W' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="developer_board"
        color="var(--cat-elektro)"
        title="Schaltschrank-Verlustleistung & Lüfter"
        subtitle="P eigen = 5,5 · A · ΔT, Lüfter V̇ = 3,1 · (Pv − P eigen) / ΔT."
      />

      {result ? (
        <ResultCard
          primaryLabel="Filterlüfter-Volumenstrom"
          primaryValue={result.fanNeeded ? formatDe(result.fanFlowM3h, 1) : '0'}
          primaryUnit="m³/h"
          status={{
            label: result.fanNeeded ? 'Lüfter nötig' : 'Eigenabfuhr reicht',
            tone: result.fanNeeded ? 'warn' : 'ok',
          }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Filterlüfter-Volumenstrom"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <QuickChips
        title="Aufstellungsart"
        chips={INSTALL_CHIPS}
        current={install}
        onSelect={setInstall}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberInput label="Höhe H" unit="mm" value={hStr} onChange={setHStr} error={errors.h} />
        <NumberInput label="Breite B" unit="mm" value={bStr} onChange={setBStr} error={errors.b} />
        <NumberInput label="Tiefe T" unit="mm" value={tStr} onChange={setTStr} error={errors.t} />
      </div>

      <NumberInput
        label="Innere Verlustleistung P v"
        unit="W"
        value={lossStr}
        onChange={setLossStr}
        error={errors.loss}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Max. Innentemperatur"
          unit="°C"
          value={tiStr}
          onChange={setTiStr}
          allowNegative
          error={errors.ti}
        />
        <NumberInput
          label="Umgebungstemperatur"
          unit="°C"
          value={tuStr}
          onChange={setTuStr}
          allowNegative
          error={errors.tu}
        />
      </div>
    </div>
  );
}
