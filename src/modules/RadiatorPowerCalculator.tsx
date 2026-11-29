import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import {
  NORM_DELTA_T,
  RADIATOR_EXPONENTS,
  calculateRadiatorPower,
  type RadiatorResult,
} from '../calc/radiatorPower';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';

export function RadiatorPowerCalculator() {
  const [qnStr, setQnStr] = useState('1000');
  const [flowStr, setFlowStr] = useState('45');
  const [returnStr, setReturnStr] = useState('35');
  const [roomStr, setRoomStr] = useState('20');
  const [nStr, setNStr] = useState('1.3');

  const { result, error, errors } = useMemo<{
    result: RadiatorResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const qn = parseDecimalInput(qnStr);
    const vl = parseDecimalInput(flowStr);
    const rl = parseDecimalInput(returnStr);
    const room = parseDecimalInput(roomStr);
    const n = parseDecimalInput(nStr);
    if (qn === null || qn <= 0) errs.qn = 'Gültige Normleistung eingeben (> 0 W)';
    if (vl === null) errs.vl = 'Vorlauf eingeben';
    if (rl === null) errs.rl = 'Rücklauf eingeben';
    if (room === null) errs.room = 'Raumtemperatur eingeben';
    if (n === null || n < 1 || n > 1.6) errs.n = 'Exponent zwischen 1,0 und 1,6 eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateRadiatorPower(qn!, vl!, rl!, room!, n!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [qnStr, flowStr, returnStr, roomStr, nStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Leistungsfaktor', value: formatDe(result.factorPercent, 1), unit: '%' },
      { label: 'Log. Übertemperatur ΔT', value: formatDe(result.logDeltaT, 2), unit: 'K' },
      { label: 'Norm-Übertemperatur', value: formatDe(NORM_DELTA_T, 2), unit: 'K' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="heat"
        color="var(--cat-hydraulik)"
        title="Heizkörper-Leistungsumrechnung"
        subtitle="Q = Q N · (ΔT / 49,83 K)^n, Normleistung bei 75/65/20 °C."
      />

      {result ? (
        <ResultCard
          primaryLabel="Neue Leistung Q"
          primaryValue={formatDe(result.powerW, 0)}
          primaryUnit="W"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Neue Leistung Q"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Normleistung Q N (75/65/20 °C)"
        unit="W"
        value={qnStr}
        onChange={setQnStr}
        error={errors.qn}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NumberInput
          label="Vorlauf"
          unit="°C"
          value={flowStr}
          onChange={setFlowStr}
          allowNegative
          error={errors.vl}
        />
        <NumberInput
          label="Rücklauf"
          unit="°C"
          value={returnStr}
          onChange={setReturnStr}
          allowNegative
          error={errors.rl}
        />
        <NumberInput
          label="Raum"
          unit="°C"
          value={roomStr}
          onChange={setRoomStr}
          allowNegative
          error={errors.room}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Heizkörperexponent n"
          unit="–"
          value={nStr}
          onChange={setNStr}
          error={errors.n}
        />
        <QuickChips
          title="Typischer Exponent"
          chips={RADIATOR_EXPONENTS}
          current={parseDecimalInput(nStr)}
          onSelect={(v) => setNStr(presetToInputText(v))}
        />
      </div>
    </div>
  );
}
