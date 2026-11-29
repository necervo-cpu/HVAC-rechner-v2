import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SelectField,
  type ResultSecondaryItem,
} from '../components';
import {
  PRESSURE_TEST_SYSTEMS,
  PRESSURE_TEST_SYSTEM_IDS,
  calculatePressureTest,
  type PressureTestSystem,
} from '../calc/pressureTest';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const SYSTEM_OPTIONS = PRESSURE_TEST_SYSTEM_IDS.map((id) => ({
  value: id,
  label: PRESSURE_TEST_SYSTEMS[id].label,
}));
const PRESSURE_CHIPS = [2.5, 3, 6, 10].map((v) => ({
  value: v,
  label: `${String(v).replace('.', ',')} bar`,
}));

export function PressureTestCalculator() {
  const [system, setSystem] = useState<PressureTestSystem>('heating');
  const [pressureStr, setPressureStr] = useState('3');

  const { result, error, errors } = useMemo(() => {
    const f = {
      p: parseField(pressureStr, { gt: 0 }, 'Gültigen Betriebsdruck eingeben (> 0 bar)'),
    };
    return runCalc(f, () => calculatePressureTest(system, f.p.value!));
  }, [system, pressureStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Prüfzeit', value: result.durationText },
            { label: 'Zulässiger Druckabfall', value: result.dropText },
            { label: 'Regel', value: result.rule },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="verified"
        color="var(--cat-hydraulik)"
        title="Druckprobe-Prüfdruck"
        subtitle="Prüfdruck, Prüfzeit und Druckabfall für Heizung, Trinkwasser und Fußbodenheizung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Prüfdruck"
          primaryValue={formatDe(result.testPressureBar, 1)}
          primaryUnit="bar"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Prüfdruck"
          primaryValue="—"
          emptyText={error ?? 'Bitte einen gültigen Betriebsdruck eingeben.'}
        />
      )}

      <SelectField label="System" value={system} options={SYSTEM_OPTIONS} onChange={setSystem} />

      <div className="space-y-2">
        <NumberInput
          label="Zulässiger Betriebsdruck"
          unit="bar"
          value={pressureStr}
          onChange={setPressureStr}
          error={errors.p}
        />
        <QuickChips
          title="Typischer Betriebsdruck"
          chips={PRESSURE_CHIPS}
          current={parseDecimalInput(pressureStr)}
          onSelect={(v) => setPressureStr(String(v).replace('.', ','))}
        />
      </div>

      <p className="text-[12px] text-[var(--text-tertiary)]">
        Richtwerte: Prüfzeit und Druckabfall hängen von Norm, Projektvorgabe und Herstellerangaben
        ab. Im Zweifel die gültige Vorgabe prüfen.
      </p>
    </div>
  );
}
