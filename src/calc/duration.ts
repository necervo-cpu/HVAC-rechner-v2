/** Dauer in Stunden als Text („2 h 24 min“). Reine Rechenlogik. */

export interface HoursMinutes {
  hours: number;
  minutes: number;
}

/** Zerlegt Stunden in ganze Stunden und Minuten (auf ganze Minuten gerundet). */
export function splitHoursMinutes(totalHours: number): HoursMinutes {
  if (!Number.isFinite(totalHours) || totalHours < 0)
    throw new Error('Dauer muss eine Zahl ≥ 0 sein.');
  const totalMinutes = Math.round(totalHours * 60);
  if (!Number.isFinite(totalMinutes))
    throw new Error('Dauer außerhalb des gültigen Bereichs.');
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}

export function formatHoursMinutes(totalHours: number): string {
  const { hours, minutes } = splitHoursMinutes(totalHours);
  if (hours === 0) return `${minutes} min`;
  return `${hours} h ${String(minutes).padStart(2, '0')} min`;
}
