import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateFilterEnergyWithExtra } from '../calc/filterEnergyCost';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { useCalcPresets } from '../hooks/useCalcPresets';

const EXTRA_DP_PA = 100;

export function FilterEnergyCostCalculator() {
  const {
    presets: { filterEnergyCost: p },
  } = useCalcPresets();
  const [flowStr, setFlowStr] = useState('3600');
  const [dpStr, setDpStr] = useState('150');
  const [hoursStr, setHoursStr] = useState(() => presetToInputText(p.defaultHours));
  const [effStr, setEffStr] = useState(() => presetToInputText(p.defaultEfficiency));
  const [priceStr, setPriceStr] = useState(() => presetToInputText(p.defaultPriceCt));

  const { result, error, errors } = useMemo(() => {
    const f = {
      flow: parseField(flowStr, { gt: 0 }, 'Gültigen Volumenstrom eingeben (> 0 m³/h)'),
      dp: parseField(dpStr, { gt: 0 }, 'Gültigen Druckverlust eingeben (> 0 Pa)'),
      hours: parseField(
        hoursStr,
        { gt: 0, le: 8760 },
        'Betriebsstunden zwischen 0 und 8760 h eingeben'
      ),
      eff: parseField(effStr, { gt: 0, le: 100 }, 'Wirkungsgrad zwischen 0 und 100 % eingeben'),
      price: parseField(priceStr, { gt: 0 }, 'Gültigen Strompreis eingeben (> 0 ct/kWh)'),
    };
    return runCalc(f, () =>
      calculateFilterEnergyWithExtra(
        f.flow.value!,
        f.dp.value!,
        EXTRA_DP_PA,
        f.hours.value!,
        f.eff.value!,
        f.price.value!
      )
    );
  }, [flowStr, dpStr, hoursStr, effStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Stromkosten', value: formatDe(result.clean.euroPerYear, 0), unit: '€/a' },
            {
              label: 'Leistungsaufnahme für den Filter',
              value: formatDeSig(result.clean.powerW, 4),
              unit: 'W',
            },
            {
              label: `Mehrkosten bei +${EXTRA_DP_PA} Pa`,
              value: formatDe(result.extraEuroPerYear, 0),
              unit: '€/a',
            },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="filter_alt"
        color="var(--cat-lueftung)"
        title="Filter-Energiekosten"
        subtitle="Jahresenergie und Kosten des Filter-Druckverlusts."
      />

      {result ? (
        <ResultCard
          primaryLabel="Energiebedarf durch Filter"
          primaryValue={formatDeSig(result.clean.kwhPerYear, 5)}
          primaryUnit="kWh/a"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Energiebedarf durch Filter"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel={`Stromkosten sauberer Filter gegen verschmutzter Filter mit ${EXTRA_DP_PA} Pa mehr`}
          items={[
            {
              label: 'Sauberer Filter',
              value: result.clean.euroPerYear,
              display: `${formatDe(result.clean.euroPerYear, 0)} €/a`,
              color: 'var(--system-green)',
            },
            {
              label: `Verschmutzt (+${EXTRA_DP_PA} Pa)`,
              value: result.dirty.euroPerYear,
              display: `${formatDe(result.dirty.euroPerYear, 0)} €/a`,
              color: 'var(--system-red)',
            },
          ]}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Volumenstrom V̇"
          unit="m³/h"
          value={flowStr}
          onChange={setFlowStr}
          error={errors.flow}
        />
        <NumberInput
          label="Mittlerer Druckverlust Δp"
          unit="Pa"
          value={dpStr}
          onChange={setDpStr}
          error={errors.dp}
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
          label="Gesamtwirkungsgrad η"
          unit="%"
          value={effStr}
          onChange={setEffStr}
          error={errors.eff}
        />
      </div>
      <NumberInput
        label="Strompreis"
        unit="ct/kWh"
        value={priceStr}
        onChange={setPriceStr}
        error={errors.price}
      />
    </div>
  );
}
