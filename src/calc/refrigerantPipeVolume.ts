/** Kältemittel-Rohrinhalt für Zoll-Kupferrohre. Reine Rechenlogik. */

export const REFRIGERANT_PIPES = [
  { id: '1/4', label: '1/4"', innerMm: 4.75 },
  { id: '3/8', label: '3/8"', innerMm: 7.92 },
  { id: '1/2', label: '1/2"', innerMm: 11.1 },
  { id: '5/8', label: '5/8"', innerMm: 13.87 },
  { id: '3/4', label: '3/4"', innerMm: 17.05 },
  { id: '7/8', label: '7/8"', innerMm: 20.22 },
  { id: '1 1/8', label: '1 1/8"', innerMm: 26.04 },
] as const;

export type RefrigerantPipeId = (typeof REFRIGERANT_PIPES)[number]['id'];

export function pipeInnerMm(id: RefrigerantPipeId): number {
  const pipe = REFRIGERANT_PIPES.find((p) => p.id === id);
  if (!pipe) throw new Error('Unbekannte Rohrgröße.');
  return pipe.innerMm;
}

export interface LineVolume {
  liters: number;
  cm3: number;
}

export function lineVolume(innerMm: number, lengthM: number): LineVolume {
  if (!Number.isFinite(innerMm) || innerMm <= 0)
    throw new Error('Innendurchmesser muss größer als 0 mm sein.');
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Leitungslänge muss größer als 0 m sein.');
  const liters = (Math.PI / 4) * (innerMm / 1000) ** 2 * lengthM * 1000;
  return { liters, cm3: liters * 1000 };
}

export interface RefrigerantPipeResult {
  liquid: LineVolume;
  suction: LineVolume;
  total: LineVolume;
}

export function calculateRefrigerantPipeVolume(
  liquidId: RefrigerantPipeId,
  suctionId: RefrigerantPipeId,
  lengthM: number
): RefrigerantPipeResult {
  const liquid = lineVolume(pipeInnerMm(liquidId), lengthM);
  const suction = lineVolume(pipeInnerMm(suctionId), lengthM);
  return {
    liquid,
    suction,
    total: { liters: liquid.liters + suction.liters, cm3: liquid.cm3 + suction.cm3 },
  };
}
