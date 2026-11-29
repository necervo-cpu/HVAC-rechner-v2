/** Schallpegel: Addition mehrerer Quellen und Abstandsgesetz (Freifeld). Reine Rechenlogik. */

export function addSoundLevels(levelsDb: readonly number[]): number {
  if (levelsDb.length < 2 || levelsDb.length > 4)
    throw new Error('Zwei bis vier Schallquellen eingeben.');
  if (levelsDb.some((l) => !Number.isFinite(l))) throw new Error('Schallpegel ungültig.');
  const sum = levelsDb.reduce((acc, l) => acc + Math.pow(10, l / 10), 0);
  if (!Number.isFinite(sum) || sum <= 0)
    throw new Error('Schallpegel außerhalb des berechenbaren Bereichs.');
  const res = 10 * Math.log10(sum);
  if (!Number.isFinite(res)) throw new Error('Schallpegel außerhalb des berechenbaren Bereichs.');
  return res;
}

/** L2 = L1 − 20·log10(r2 / r1), Punktquelle im Freifeld */
export function levelAtDistance(level1Db: number, r1M: number, r2M: number): number {
  if (!Number.isFinite(level1Db)) throw new Error('Schallpegel ungültig.');
  if (!Number.isFinite(r1M) || r1M <= 0 || !Number.isFinite(r2M) || r2M <= 0) {
    throw new Error('Abstände müssen größer als 0 m sein.');
  }
  return level1Db - 20 * Math.log10(r2M / r1M);
}
