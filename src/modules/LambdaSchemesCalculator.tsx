import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SchemeLightbox,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { parseField, runCalc } from '../lib/fieldParse';
import { formatDe } from '../lib/format';
export * from '../data/lambdaSchemesData';
import {
  LAMBDA_SCHEMES,
  COPAR_SCHEMES,
  POWER_CHIPS,
  SOURCE_LAMBDA,
  SOURCE_COPAR,
  getSchemeImageUrl,
} from '../data/lambdaSchemesData';

export function LambdaSchemesCalculator() {
  const [rubrik, setRubrik] = useState<'lambda' | 'copar'>('lambda');

  // Lambda state
  const [lambdaId, setLambdaId] = useState<string>('112_000');
  const [powerStr, setPowerStr] = useState<string>('13');

  // Copar state
  const [coparId, setCoparId] = useState<string>('copar-2hk');

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const selectedLambda = useMemo(() => {
    return LAMBDA_SCHEMES.find((s) => s.id === lambdaId) ?? LAMBDA_SCHEMES[1];
  }, [lambdaId]);

  const selectedCopar = useMemo(() => {
    return COPAR_SCHEMES.find((s) => s.id === coparId) ?? COPAR_SCHEMES[1];
  }, [coparId]);

  // Current active scheme info for preview and lightbox
  const currentSchemeInfo = useMemo(() => {
    if (rubrik === 'lambda') {
      return {
        id: selectedLambda.id,
        name: selectedLambda.name,
        imageSrc: getSchemeImageUrl('lambda', selectedLambda.id),
        sourceText: SOURCE_LAMBDA,
      };
    }
    return {
      id: selectedCopar.id,
      name: selectedCopar.name,
      imageSrc: getSchemeImageUrl('copar', selectedCopar.id),
      sourceText: SOURCE_COPAR,
    };
  }, [rubrik, selectedLambda, selectedCopar]);

  // Calculations for Lambda
  const { result: lambdaResult, errors: lambdaErrors } = useMemo(() => {
    const f = {
      power: parseField(
        powerStr,
        { gt: 0, le: 100 },
        'Gültige Leistung zwischen 1 und 100 kW eingeben'
      ),
    };
    return runCalc(f, () => {
      const p = f.power.value!;
      let bufferL = 0;
      if (selectedLambda.bufferType === 'keiner') {
        bufferL = 0;
      } else if (selectedLambda.id === '222_000') {
        bufferL = Math.round(p * 2 * 4.6);
      } else if (selectedLambda.id === '312_000') {
        bufferL = Math.round(p * 3 * 4.6);
      } else {
        bufferL = Math.round(p * 6.4);
      }

      let wtM2 = 0;
      if (selectedLambda.waterType === 'Boiler' || selectedLambda.waterType === 'ECO') {
        wtM2 = Math.round(p * 0.4 * 10) / 10;
      }

      const wwMinL =
        selectedLambda.waterType === 'Boiler' || selectedLambda.waterType === 'ECO' ? 300 : 500;

      return {
        power: p,
        bufferL,
        wtM2,
        wwMinL,
      };
    });
  }, [powerStr, selectedLambda]);

  const lambdaItems = useMemo<ResultSecondaryItem[]>(() => {
    if (!lambdaResult) return [];
    return [
      {
        label: 'Brauchwasser-Mindestvolumen',
        value: `${lambdaResult.wwMinL}`,
        unit: 'l',
      },
      {
        label: selectedLambda.waterType === 'Boiler' ? 'Boiler-WT-Fläche (min.)' : 'Speichertyp',
        value:
          lambdaResult.wtM2 > 0
            ? `${formatDe(lambdaResult.wtM2, 1)} m² (0,4 m²/kW)`
            : selectedLambda.waterType,
      },
      {
        label: 'Eignung Heizkörper',
        value: selectedLambda.radiator ? 'Zulässig' : 'Nicht geeignet!',
      },
      {
        label: 'Aktive Kühlung',
        value: selectedLambda.cooling ? 'Möglich (Taupunkt!)' : 'Nicht möglich',
      },
    ];
  }, [lambdaResult, selectedLambda]);

  const coparItems = useMemo<ResultSecondaryItem[]>(() => {
    return [
      {
        label: 'Heizkreise',
        value: selectedCopar.circuitsText,
      },
      {
        label: 'Solar / PV-Nutzung',
        value: selectedCopar.solarPvText,
      },
      {
        label: 'Trinkwasser-Erwärmung',
        value: 'Hygienisches Edelstahl-Wellrohr',
      },
      {
        label: 'Kältemittel',
        value: 'R290 (Keine autom. Entlüfter im Gebäude!)',
      },
    ];
  }, [selectedCopar]);

  const currentSuitability = rubrik === 'lambda' ? selectedLambda : selectedCopar;

  return (
    <div className="min-w-0 max-w-full space-y-6 pb-6">
      <ModuleHeader
        icon="schema"
        color="var(--cat-schemen)"
        title="Hydraulik- & Prinzipschemen"
        subtitle="19 Original-PDF-Schemen: 14x Lambda EU10–20L & 5x Copar-Wärmepumpenspeicher."
      />

      {/* Rubriken Segmented Control */}
      <SegmentedControl
        ariaLabel="Schema-Rubrik"
        value={rubrik}
        onChange={(val) => setRubrik(val)}
        options={[
          { value: 'lambda', label: 'Lambda Prinzipschema' },
          { value: 'copar', label: 'Lambda & Copar' },
        ]}
      />

      {/* Schema-Auswahl */}
      <div className="min-w-0 space-y-2">
        <label
          htmlFor="schemeSelect"
          className="block text-[13px] font-semibold text-[var(--text-secondary)]"
        >
          {rubrik === 'lambda' ? 'Lambda Prinzipschema wählen' : 'Copar Hydraulikschema wählen'}
        </label>
        <div className="ag-select-wrap">
          {rubrik === 'lambda' ? (
            <select
              id="schemeSelect"
              value={lambdaId}
              onChange={(e) => setLambdaId(e.target.value)}
              className="ag-select-input"
            >
              <optgroup label="Standardschemen (9)">
                {LAMBDA_SCHEMES.filter((s) => s.type === 'standard').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Sonderschemen & Kaskaden (5)">
                {LAMBDA_SCHEMES.filter((s) => s.type === 'special').map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
            </select>
          ) : (
            <select
              id="schemeSelect"
              value={coparId}
              onChange={(e) => setCoparId(e.target.value)}
              className="ag-select-input"
            >
              {COPAR_SCHEMES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
          <span
            className="material-symbols-rounded pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[20px] text-[var(--text-secondary)]"
            aria-hidden="true"
          >
            unfold_more
          </span>
        </div>
      </div>

      {/* Eignungsmatrix-Badges */}
      <div className="flex flex-wrap gap-1.5">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${
            currentSuitability.fbh
              ? 'bg-[var(--system-green-tint)] text-[var(--system-green)] border border-[var(--system-green-border)]'
              : 'bg-[var(--surface-inner-bg)] text-[var(--text-secondary)]'
          }`}
        >
          <span className="material-symbols-rounded text-[14px]">
            {currentSuitability.fbh ? 'check' : 'close'}
          </span>
          FBH
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${
            currentSuitability.radiator
              ? 'bg-[var(--system-green-tint)] text-[var(--system-green)] border border-[var(--system-green-border)]'
              : 'bg-[var(--system-red-tint)] text-[var(--system-red)] border border-[var(--system-red-border)]'
          }`}
        >
          <span className="material-symbols-rounded text-[14px]">
            {currentSuitability.radiator ? 'check' : 'close'}
          </span>
          Heizkörper
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${
            currentSuitability.mixed
              ? 'bg-[var(--system-green-tint)] text-[var(--system-green)] border border-[var(--system-green-border)]'
              : 'bg-[var(--surface-inner-bg)] text-[var(--text-secondary)]'
          }`}
        >
          <span className="material-symbols-rounded text-[14px]">
            {currentSuitability.mixed ? 'check' : 'close'}
          </span>
          Mischinstallation
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${
            currentSuitability.hygieneWw
              ? 'bg-[var(--system-green-tint)] text-[var(--system-green)] border border-[var(--system-green-border)]'
              : 'bg-[var(--surface-inner-bg)] text-[var(--text-secondary)]'
          }`}
        >
          <span className="material-symbols-rounded text-[14px]">
            {currentSuitability.hygieneWw ? 'check' : 'close'}
          </span>
          Hyg. WW
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${
            currentSuitability.cooling
              ? 'bg-[var(--system-cyan-tint)] text-[var(--system-cyan)] border border-[var(--system-cyan-border)]'
              : 'bg-[var(--surface-inner-bg)] text-[var(--text-secondary)]'
          }`}
        >
          <span className="material-symbols-rounded text-[14px]">
            {currentSuitability.cooling ? 'ac_unit' : 'block'}
          </span>
          Kühlung
        </span>
      </div>

      {/* Leistungseingabe nur für Lambda */}
      {rubrik === 'lambda' && (
        <div className="space-y-2">
          <NumberInput
            label="Wärmepumpen-Nennleistung"
            unit="kW"
            value={powerStr}
            onChange={(val) => setPowerStr(val)}
            error={lambdaErrors.power}
            placeholder="13"
          />
          <QuickChips
            title="Schnellwahl Lambda Modell"
            chips={POWER_CHIPS}
            current={parseFloat(powerStr) || null}
            onSelect={(v) => setPowerStr(String(v))}
          />
        </div>
      )}

      {/* ResultCard */}
      {rubrik === 'lambda' ? (
        <ResultCard
          title={selectedLambda.name}
          primaryValue={
            lambdaResult
              ? selectedLambda.bufferType === 'keiner'
                ? 'Direktkreis'
                : `${lambdaResult.bufferL} l`
              : '–'
          }
          primaryLabel={
            selectedLambda.bufferType === 'keiner'
              ? 'Kein Heizungspufferspeicher'
              : 'Mindest-Puffervolumen (Heizung)'
          }
          status={
            !selectedLambda.radiator
              ? { label: 'Nicht für Heizkörper geeignet!', tone: 'warn' }
              : selectedLambda.bufferType === 'keiner'
                ? { label: 'Mindestdurchfluss beachten', tone: 'info' }
                : { label: 'Geeignet für FBH & Heizkörper', tone: 'ok' }
          }
          items={lambdaItems}
        />
      ) : (
        <ResultCard
          title={selectedCopar.name}
          primaryValue="Copar WP-Speicher"
          primaryLabel="Hygienischer Kombispeicher mit Schichtung"
          status={{ label: 'Beispielhydraulik – mit WP-Hersteller abstimmen', tone: 'info' }}
          items={coparItems}
        />
      )}

      {/* Einheitliche In-App-Vorschau in sauberer weißer Karte */}
      <div className="rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-white p-3 shadow-sm text-neutral-900">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-neutral-800">
            <span
              className="material-symbols-rounded text-[18px] text-[var(--accent)]"
              aria-hidden="true"
            >
              image
            </span>
            <span>Schema-Vorschau (Original-CAD)</span>
          </div>
          <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-[12px] text-neutral-600">
            {rubrik === 'lambda' ? `Lambda ${selectedLambda.id}` : selectedCopar.id}
          </span>
        </div>

        <div
          role="button"
          tabIndex={0}
          aria-label={`Schema vergrößern: ${currentSchemeInfo.name}`}
          onClick={() => setLightboxOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setLightboxOpen(true);
            }
          }}
          className="group relative cursor-zoom-in overflow-hidden rounded-[var(--radius-control)] bg-white border border-neutral-200 transition-all hover:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        >
          <img
            src={currentSchemeInfo.imageSrc}
            alt={currentSchemeInfo.name}
            className="w-full h-auto max-h-[380px] object-contain transition-transform duration-200 group-hover:scale-[1.01]"
            loading="lazy"
          />
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/75 px-3 py-1.5 text-[12px] font-semibold text-white shadow backdrop-blur-sm transition-transform group-hover:scale-105">
            <span className="material-symbols-rounded text-[16px]" aria-hidden="true">
              zoom_in
            </span>
            <span>Tippen zum Vergrößern</span>
          </div>
        </div>

        {/* Buttons & Quellhinweis */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-2.5">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 py-2 text-[14px] font-semibold text-[var(--on-accent)] transition-transform active:scale-95"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              fullscreen
            </span>
            Schema groß anzeigen
          </button>
          <span className="text-[12px] text-neutral-500 font-mono">Original-PDF hochauflösend</span>
        </div>

        <p className="mt-2 text-[12px] leading-relaxed text-neutral-500">
          {currentSchemeInfo.sourceText}
        </p>
      </div>

      {/* Vollbild-Lightbox */}
      <SchemeLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageSrc={currentSchemeInfo.imageSrc}
        title={currentSchemeInfo.name}
        sourceText={currentSchemeInfo.sourceText}
      />

      {/* Elektrische Klemmenbelegung AHC */}
      <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] p-4">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
          <span
            className="material-symbols-rounded text-[18px] text-[var(--accent)]"
            aria-hidden="true"
          >
            cable
          </span>
          {rubrik === 'lambda'
            ? 'Elektrischer Anschluss AHC-Hydraulikregler'
            : 'Fühler- & Klemmenbelegung Copar-Speicher'}
        </h2>

        <div className="space-y-2 text-[13px]">
          <div>
            <span className="font-medium text-[var(--system-green)]">
              {rubrik === 'lambda' ? 'Sensoren (PT1000):' : 'Temperaturfühler:'}
            </span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {(rubrik === 'lambda'
                ? selectedLambda.terminals.sensors
                : selectedCopar.terminals.sensors
              ).map((t) => (
                <span
                  key={t}
                  className="rounded px-2 py-0.5 font-mono text-[12px] bg-[var(--system-green-tint)] text-[var(--system-green)] border border-[var(--system-green-border)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="font-medium text-[var(--system-cyan)]">Relais / 230 V:</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {(rubrik === 'lambda'
                ? selectedLambda.terminals.relays
                : selectedCopar.terminals.relays
              ).map((t) => (
                <span
                  key={t}
                  className="rounded px-2 py-0.5 font-mono text-[12px] bg-[var(--system-cyan-tint)] text-[var(--system-cyan)] border border-[var(--system-cyan-border)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="font-medium text-[var(--accent)]">Drehzahl PWM / 0–10 V:</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {(rubrik === 'lambda'
                ? selectedLambda.terminals.pwm
                : selectedCopar.terminals.pwm
              ).map((t) => (
                <span
                  key={t}
                  className="rounded px-2 py-0.5 font-mono text-[12px] bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="font-medium text-[var(--system-orange)]">24 V Eingänge:</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {(rubrik === 'lambda'
                ? selectedLambda.terminals.inputs24v
                : selectedCopar.terminals.inputs24v
              ).map((t) => (
                <span
                  key={t}
                  className="rounded px-2 py-0.5 font-mono text-[12px] bg-[var(--system-orange-tint)] text-[var(--system-orange)] border border-[var(--system-orange-border)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hinweiskasten ZU BEACHTEN & SICHERHEIT */}
      <div className="rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] p-4 text-[13px]">
        <h2 className="mb-2 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <span
            className="material-symbols-rounded text-[18px] text-[var(--system-orange)]"
            aria-hidden="true"
          >
            info
          </span>
          ZU BEACHTEN &amp; SICHERHEIT ({rubrik === 'lambda' ? selectedLambda.id : selectedCopar.id}
          ):
        </h2>
        <ul className="list-inside list-disc space-y-1.5 text-[var(--text-secondary)]">
          {(rubrik === 'lambda' ? selectedLambda.notes : selectedCopar.notes).map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
