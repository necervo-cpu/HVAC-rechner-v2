/** RS485/Modbus: Buslänge und Teilnehmerzahl prüfen. Reine Rechenlogik. */

export type BusStatus = 'ok' | 'warn' | 'critical';
export type TransceiverLoad = '1' | '1/4' | '1/8';

export const BAUD_RATES = [9600, 19200, 38400, 57600, 115200] as const;

export const LOAD_LIMITS: Record<TransceiverLoad, { label: string; maxDevices: number }> = {
  '1': { label: '1 UL', maxDevices: 32 },
  '1/4': { label: '1/4 UL', maxDevices: 128 },
  '1/8': { label: '1/8 UL', maxDevices: 256 },
};

/** Praxisrichtwerte für die maximale Buslänge in m (57600 Baud interpoliert) */
export function maxLengthM(baud: number): number {
  if (baud <= 19200) return 1200;
  if (baud <= 38400) return 600;
  if (baud <= 57600) return 400;
  return 300;
}

export interface BusResult {
  utilizationPercent: number;
  maxDevices: number;
  maxLengthM: number;
  lengthPercent: number;
  status: BusStatus;
  issues: string[];
}

export function checkRs485Bus(
  baud: number,
  lengthM: number,
  devices: number,
  load: TransceiverLoad
): BusResult {
  if (!BAUD_RATES.includes(baud as (typeof BAUD_RATES)[number]))
    throw new Error('Unbekannte Baudrate.');
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Buslänge muss größer als 0 m sein.');
  if (!Number.isInteger(devices) || devices < 1)
    throw new Error('Teilnehmerzahl muss eine ganze Zahl ≥ 1 sein.');
  if (!(load in LOAD_LIMITS)) throw new Error('Unbekannte Transceiver-Last.');

  const maxDevices = LOAD_LIMITS[load].maxDevices;
  const maxLen = maxLengthM(baud);
  const utilizationPercent = (devices / maxDevices) * 100;
  const lengthPercent = (lengthM / maxLen) * 100;

  const issues: string[] = [];
  let status: BusStatus = 'ok';
  if (devices > maxDevices) {
    status = 'critical';
    issues.push(
      `Zu viele Teilnehmer: höchstens ${maxDevices} bei ${LOAD_LIMITS[load].label}. Repeater einsetzen.`
    );
  }
  if (lengthM > maxLen) {
    status = 'critical';
    issues.push(
      `Bus zu lang: höchstens ${maxLen} m bei ${baud} Baud. Baudrate senken oder Repeater einsetzen.`
    );
  }
  if (status === 'ok' && (utilizationPercent > 80 || lengthPercent > 80)) {
    status = 'warn';
    issues.push('Grenzbereich: wenig Reserve bei Teilnehmerzahl oder Länge.');
  }
  if (devices > 248 && devices <= maxDevices) {
    if (status === 'ok') status = 'warn';
    issues.push(
      'Hinweis Modbus RTU: Maximal 247 Slaves (+ 1 Master = 248 Geräte) je Bussegment adressierbar.'
    );
  }
  return { utilizationPercent, maxDevices, maxLengthM: maxLen, lengthPercent, status, issues };
}
