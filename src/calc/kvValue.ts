/** kv-Wert und Ventilauslegung (Wasser): kv = V̇ / √Δp. Reine Rechenlogik. */

export type KvMode = 'kv' | 'dp' | 'flow';

export interface KvInput {
  mode: KvMode;
  /** Volumenstrom in m³/h (Modi `kv`, `dp`) */
  flowM3h?: number;
  /** Differenzdruck in bar (Modi `kv`, `flow`) */
  dpBar?: number;
  /** kv in m³/h (Modi `dp`, `flow`) */
  kv?: number;
}

export interface KvResult {
  mode: KvMode;
  kv: number;
  dpBar: number;
  flowM3h: number;
}

function positive(v: number | undefined, message: string): number {
  if (v === undefined || !Number.isFinite(v) || v <= 0) throw new Error(message);
  return v;
}

export function calculateKv(input: KvInput): KvResult {
  switch (input.mode) {
    case 'kv': {
      const flow = positive(input.flowM3h, 'Volumenstrom muss größer als 0 sein.');
      const dp = positive(input.dpBar, 'Differenzdruck muss größer als 0 sein.');
      return { mode: 'kv', flowM3h: flow, dpBar: dp, kv: flow * Math.sqrt(1 / dp) };
    }
    case 'dp': {
      const flow = positive(input.flowM3h, 'Volumenstrom muss größer als 0 sein.');
      const kv = positive(input.kv, 'kv-Wert muss größer als 0 sein.');
      return { mode: 'dp', flowM3h: flow, kv, dpBar: Math.pow(flow / kv, 2) };
    }
    case 'flow': {
      const kv = positive(input.kv, 'kv-Wert muss größer als 0 sein.');
      const dp = positive(input.dpBar, 'Differenzdruck muss größer als 0 sein.');
      return { mode: 'flow', kv, dpBar: dp, flowM3h: kv * Math.sqrt(dp) };
    }
    default:
      throw new Error('Unbekannter Modus.');
  }
}

export const MBAR_PER_BAR = 1000;
export const LPH_PER_M3H = 1000;
