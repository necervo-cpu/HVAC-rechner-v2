/**
 * Gestufte, nicht-lineare Skala für Schieberegler: Die Slider-Position ist ein
 * gleichmäßiger Schrittindex (0 … stepCount), der Wert springt je Abschnitt
 * in unterschiedlich großen Schritten. So bleibt der untere Bereich fein
 * einstellbar, obwohl der Gesamtbereich groß ist.
 */

export interface ScaleSegment {
  /** Startwert des Abschnitts (gehört zum vorigen Abschnitt, wenn er dessen Ende ist) */
  from: number;
  to: number;
  step: number;
}

export interface SteppedScale {
  min: number;
  max: number;
  /** Anzahl der Schritte, Slider-Positionen 0 … stepCount */
  stepCount: number;
  /** Ganzzahliger oder gebrochener Index → Wert (Index wird auf 0 … stepCount begrenzt) */
  indexToValue: (index: number) => number;
  /** Wert → gebrochener Index (Werte außerhalb werden auf min/max begrenzt) */
  valueToIndex: (value: number) => number;
}

export function createSteppedScale(segments: readonly ScaleSegment[]): SteppedScale {
  if (segments.length === 0) {
    throw new Error('Mindestens ein Abschnitt erforderlich.');
  }

  const starts: number[] = [];
  const counts: number[] = [];
  let total = 0;
  segments.forEach((seg, i) => {
    if (!(seg.step > 0) || !(seg.to > seg.from)) {
      throw new Error('Abschnitt ungültig: step > 0 und to > from erforderlich.');
    }
    if (i > 0 && seg.from !== segments[i - 1].to) {
      throw new Error('Abschnitte müssen lückenlos aneinander anschließen.');
    }
    const count = Math.round((seg.to - seg.from) / seg.step);
    if (Math.abs(count * seg.step - (seg.to - seg.from)) > 1e-9) {
      throw new Error('Abschnittsbreite muss ein Vielfaches der Schrittweite sein.');
    }
    starts.push(total);
    counts.push(count);
    total += count;
  });

  const min = segments[0].from;
  const max = segments[segments.length - 1].to;

  const indexToValue = (index: number): number => {
    const i = Math.min(total, Math.max(0, index));
    for (let k = segments.length - 1; k >= 0; k--) {
      if (i >= starts[k]) {
        return segments[k].from + (i - starts[k]) * segments[k].step;
      }
    }
    return min;
  };

  const valueToIndex = (value: number): number => {
    const v = Math.min(max, Math.max(min, value));
    for (let k = 0; k < segments.length; k++) {
      if (v <= segments[k].to) {
        return starts[k] + (v - segments[k].from) / segments[k].step;
      }
    }
    return total;
  };

  return { min, max, stepCount: total, indexToValue, valueToIndex };
}

/** Volumenstrom-Skala für Lüftungsanlagen: 50 bis 20.000 m³/h. */
export const FLOW_M3H_SCALE = createSteppedScale([
  { from: 50, to: 500, step: 10 },
  { from: 500, to: 2000, step: 50 },
  { from: 2000, to: 10000, step: 250 },
  { from: 10000, to: 20000, step: 500 },
]);

/** Füllmenge Kältemittel: 0,2 bis 50 kg, fein im Bereich 0,2 bis 10 kg. */
export const CHARGE_KG_SCALE = createSteppedScale([
  { from: 0.2, to: 2, step: 0.1 },
  { from: 2, to: 10, step: 0.5 },
  { from: 10, to: 20, step: 1 },
  { from: 20, to: 50, step: 5 },
]);
