import { useMemo, useState } from 'react';
import { CompareBar, ModuleHeader, NumberInput, ResultCard, SegmentedControl } from '../components';
import { calculatePumpReplacement, type NewPumpMode } from '../calc/pumpReplacement';
import { formatDe, formatDeTrim } from '../lib/format';
import { req, safeCalc } from '../lib/safeCalc';

export function PumpReplacementCalculator() {
  const [oldStr, setOldStr] = useState('65');
  const [newStr, setNewStr] = useState('22');
  const [mode, setMode] = useState<NewPumpMode>('profile');
  const [hoursStr, setHoursStr] = useState('5000');
  const [priceStr, setPriceStr] = useState('35');
  const [investStr, setInvestStr] = useState('350');

  const { result, error } = useMemo(
    () =>
      safeCalc(() =>
        calculatePumpReplacement({
          oldW: req(oldStr),
          newW: req(newStr),
          mode,
          hoursPerYear: req(hoursStr),
          priceCtPerKwh: req(priceStr),
          investEur: req(investStr),
        })
      ),
    [oldStr, newStr, mode, hoursStr, priceStr, investStr]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="savings"
        color="var(--cat-pumpen)"
        title="Pumpenaustausch & Amortisation"
        subtitle="Alte ungeregelte Pumpe gegen Hocheffizienzpumpe: Ersparnis und Amortisationszeit."
      />

      {result ? (
        <ResultCard
          primaryLabel="Ersparnis pro Jahr"
          primaryValue={formatDe(result.savingEur, 2)}
          primaryUnit="€"
          items={[
            { label: 'Stromersparnis', value: formatDeTrim(result.savingKwh, 1), unit: 'kWh/a' },
            { label: 'CO₂-Einsparung', value: formatDeTrim(result.co2KgPerYear, 1), unit: 'kg/a' },
            {
              label: 'Amortisationszeit',
              value:
                result.paybackYears === null ? 'keine Ersparnis' : formatDe(result.paybackYears, 1),
              unit: result.paybackYears === null ? undefined : 'Jahre',
            },
            { label: 'Ø Leistung neue Pumpe', value: formatDe(result.newAverageW, 1), unit: 'W' },
          ]}
        />
      ) : (
        <ResultCard primaryLabel="Ersparnis pro Jahr" primaryValue="—" emptyText={error ?? ''} />
      )}

      {result && (
        <CompareBar
          ariaLabel="Jahreskosten alte gegen neue Pumpe"
          items={[
            {
              label: 'Alt',
              value: result.oldCostEur,
              display: `${formatDe(result.oldCostEur, 2)} €`,
            },
            {
              label: 'Neu',
              value: result.newCostEur,
              display: `${formatDe(result.newCostEur, 2)} €`,
            },
          ]}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Alte Pumpe" unit="W" value={oldStr} onChange={setOldStr} />
        <NumberInput
          label={mode === 'profile' ? 'Neue Pumpe P max' : 'Neue Pumpe Ø'}
          unit="W"
          value={newStr}
          onChange={setNewStr}
        />
      </div>
      <SegmentedControl<NewPumpMode>
        ariaLabel="Leistung der neuen Pumpe"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'profile', label: 'EU-Lastprofil' },
          { value: 'average', label: 'Ø direkt' },
        ]}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Betriebsstunden" unit="h/a" value={hoursStr} onChange={setHoursStr} />
        <NumberInput label="Strompreis" unit="ct/kWh" value={priceStr} onChange={setPriceStr} />
      </div>
      <NumberInput
        label="Anschaffung inkl. Einbau"
        unit="€"
        value={investStr}
        onChange={setInvestStr}
      />
    </div>
  );
}
