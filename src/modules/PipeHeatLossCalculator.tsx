import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  SelectField,
  type ResultSecondaryItem,
} from '../components';
import { PIPE_DN_LIST, calculatePipeHeatLoss, type PipeDn } from '../calc/pipeHeatLoss';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const DN_OPTIONS = PIPE_DN_LIST.map((dn) => ({ value: String(dn), label: `DN ${dn}` }));

export function PipeHeatLossCalculator() {
  const {
    presets: { pipeHeatLoss: p },
  } = useCalcPresets();
  const [lengthStr, setLengthStr] = useState('20');
  const [dn, setDn] = useState('25');
  const [tmStr, setTmStr] = useState('60');
  const [tuStr, setTuStr] = useState('15');
  const [hoursStr, setHoursStr] = useState(() => presetToInputText(p.defaultHours));
  const [priceStr, setPriceStr] = useState(() => presetToInputText(p.defaultPriceCt));

  const { result, error, errors } = useMemo(() => {
    const f = {
      length: parseField(lengthStr, { gt: 0 }, 'Gültige Rohrlänge eingeben (> 0 m)'),
      tm: parseField(tmStr, {}, 'Medientemperatur eingeben'),
      tu: parseField(tuStr, {}, 'Umgebungstemperatur eingeben'),
      hours: parseField(
        hoursStr,
        { gt: 0, le: 8760 },
        'Betriebsstunden zwischen 0 und 8760 h eingeben'
      ),
      price: parseField(priceStr, { gt: 0 }, 'Gültigen Energiepreis eingeben (> 0 ct/kWh)'),
    };
    const out = runCalc(f, () =>
      calculatePipeHeatLoss(
        f.length.value!,
        Number(dn) as PipeDn,
        f.tm.value!,
        f.tu.value!,
        f.hours.value!,
        f.price.value!
      )
    );
    if (f.tm.value !== null && f.tu.value !== null && f.tm.value <= f.tu.value)
      out.errors.tm = 'Medientemperatur muss über der Umgebung liegen';
    return out;
  }, [lengthStr, dn, tmStr, tuStr, hoursStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Verlust ungedämmt', value: formatDeSig(result.bare.watt, 4), unit: 'W' },
            {
              label: 'Verlust gedämmt (GEG 100 %)',
              value: formatDeSig(result.insulated.watt, 4),
              unit: 'W',
            },
            {
              label: 'Jahresverlust ungedämmt',
              value: formatDeSig(result.bare.kwhPerYear, 4),
              unit: 'kWh/a',
            },
            {
              label: 'Jahresverlust gedämmt',
              value: formatDeSig(result.insulated.kwhPerYear, 4),
              unit: 'kWh/a',
            },
            {
              label: 'Gedämmt in Prozent des ungedämmten',
              value: formatDe(result.insulatedSharePercent, 0),
              unit: '%',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="thermostat"
        color="var(--cat-hydraulik)"
        title="Rohrdämmung & Wärmeverlust"
        subtitle="Wärmeverlust ungedämmt gegen gedämmt nach GEG (λ = 0,035 W/(m·K))."
      />

      {result && !errors.tm ? (
        <ResultCard
          primaryLabel="Einsparung durch Dämmung"
          primaryValue={formatDe(result.savingsEuroPerYear, 0)}
          primaryUnit="€/a"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Einsparung durch Dämmung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && !errors.tm && (
        <CompareBar
          ariaLabel="Wärmeverlustkosten ungedämmt gegen gedämmt"
          items={[
            {
              label: 'Ungedämmt',
              value: result.bare.euroPerYear,
              display: `${formatDe(result.bare.euroPerYear, 0)} €/a`,
              color: 'var(--system-red)',
            },
            {
              label: 'Gedämmt (GEG 100 %)',
              value: result.insulated.euroPerYear,
              display: `${formatDe(result.insulated.euroPerYear, 0)} €/a`,
              color: 'var(--system-green)',
            },
          ]}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Rohrlänge L"
          unit="m"
          value={lengthStr}
          onChange={setLengthStr}
          error={errors.length}
        />
        <SelectField label="Nennweite" value={dn} options={DN_OPTIONS} onChange={setDn} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Medientemperatur T m"
          unit="°C"
          value={tmStr}
          onChange={setTmStr}
          allowNegative
          error={errors.tm}
        />
        <NumberInput
          label="Umgebung T u"
          unit="°C"
          value={tuStr}
          onChange={setTuStr}
          allowNegative
          error={errors.tu}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Betriebsstunden"
          unit="h/a"
          value={hoursStr}
          onChange={setHoursStr}
          error={errors.hours}
        />
        <NumberInput
          label="Energiepreis"
          unit="ct/kWh"
          value={priceStr}
          onChange={setPriceStr}
          error={errors.price}
        />
      </div>
    </div>
  );
}
