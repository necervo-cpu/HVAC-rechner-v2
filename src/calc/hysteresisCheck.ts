/** Zweipunkt-Regler mit Hysterese. Reine Rechenlogik. */

export type HysteresisMode = 'symmetric' | 'below' | 'above';
export type ControlDirection = 'heating' | 'cooling';
export type SwitchState = 'on' | 'off' | 'hold';

export interface HysteresisResult {
  lowPoint: number;
  highPoint: number;
  onPoint: number;
  offPoint: number;
  state: SwitchState;
}

export function checkHysteresis(
  setpoint: number,
  hysteresis: number,
  mode: HysteresisMode,
  direction: ControlDirection,
  actual: number
): HysteresisResult {
  if (![setpoint, hysteresis, actual].every(Number.isFinite)) throw new Error('Eingaben ungültig.');
  if (hysteresis <= 0) throw new Error('Hysterese muss größer als 0 K sein.');
  if (direction !== 'heating' && direction !== 'cooling') throw new Error('Unbekannter Wirksinn.');

  let low: number;
  let high: number;
  if (mode === 'symmetric') [low, high] = [setpoint - hysteresis / 2, setpoint + hysteresis / 2];
  else if (mode === 'below') [low, high] = [setpoint - hysteresis, setpoint];
  else if (mode === 'above') [low, high] = [setpoint, setpoint + hysteresis];
  else throw new Error('Unbekannter Hysterese-Modus.');

  const eps = 1e-9;
  let state: SwitchState = 'hold';
  if (direction === 'heating') {
    if (actual <= low + eps) state = 'on';
    else if (actual >= high - eps) state = 'off';
  } else {
    if (actual >= high - eps) state = 'on';
    else if (actual <= low + eps) state = 'off';
  }
  return {
    lowPoint: low,
    highPoint: high,
    onPoint: direction === 'heating' ? low : high,
    offPoint: direction === 'heating' ? high : low,
    state,
  };
}
