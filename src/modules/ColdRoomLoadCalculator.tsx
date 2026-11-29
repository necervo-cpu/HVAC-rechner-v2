import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  SelectField,
  type ResultSecondaryItem,
} from '../components';
import {
  COLD_ROOM_MODES,
  COLD_ROOM_MODE_IDS,
  COLD_ROOM_TRAFFIC,
  COLD_ROOM_TRAFFIC_IDS,
  calculateColdRoomLoad,
  type ColdRoomMode,
  type ColdRoomTraffic,
} from '../calc/coldRoomLoad';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';

const MODE_OPTIONS = COLD_ROOM_MODE_IDS.map((id) => ({
  value: id,
  label: COLD_ROOM_MODES[id].label,
}));
const TRAFFIC_OPTIONS = COLD_ROOM_TRAFFIC_IDS.map((id) => ({
  value: id,
  label: COLD_ROOM_TRAFFIC[id].label,
}));

export function ColdRoomLoadCalculator() {
  const [volumeStr, setVolumeStr] = useState('20');
  const [mode, setMode] = useState<ColdRoomMode>('normal');
  const [traffic, setTraffic] = useState<ColdRoomTraffic>('medium');

  const { result, error, errors } = useMemo(() => {
    const f = { v: parseField(volumeStr, { gt: 0 }, 'Gültiges Raumvolumen eingeben (> 0 m³)') };
    return runCalc(f, () => calculateColdRoomLoad(f.v.value!, mode, traffic));
  }, [volumeStr, mode, traffic]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Grundlast', value: formatDe(result.baseKw, 2), unit: 'kW' },
            {
              label: 'Spezifische Kühlleistung',
              value: String(COLD_ROOM_MODES[mode].wattPerM3),
              unit: 'W/m³',
            },
            {
              label: 'Zuschlag Türöffnung und Warenumsatz',
              value: formatDeTrim(COLD_ROOM_TRAFFIC[traffic].factor, 1),
              unit: '×',
            },
          ]
        : [],
    [result, mode, traffic]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="kitchen"
        color="var(--cat-klima)"
        title="Kühlraum-Kühllast-Überschlag"
        subtitle="Überschlägige Kälteleistung für Normal- und Tiefkühlräume."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kälteleistung"
          primaryValue={formatDe(result.coolingKw, 2)}
          primaryUnit="kW"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kälteleistung"
          primaryValue="—"
          emptyText={error ?? 'Bitte ein gültiges Raumvolumen eingeben.'}
        />
      )}

      <NumberInput
        label="Raumvolumen V"
        unit="m³"
        value={volumeStr}
        onChange={setVolumeStr}
        error={errors.v}
      />
      <SelectField label="Betriebsart" value={mode} options={MODE_OPTIONS} onChange={setMode} />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
          Türöffnungen und Warenumsatz
        </span>
        <SegmentedControl
          ariaLabel="Türöffnungen und Warenumsatz"
          options={TRAFFIC_OPTIONS}
          value={traffic}
          onChange={setTraffic}
        />
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Überschlag ohne Dämmung, Einlagerung und Abtauung. Für die Auslegung eine detaillierte
        Kühllastberechnung durchführen.
      </p>
    </div>
  );
}
