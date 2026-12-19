import { appConfig } from './appConfig';

/**
 * Returns the local wall-clock parts of an instant in the configured timezone.
 * Vietnam has no DST, but we still go through Intl so the logic is correct
 * for any IANA zone.
 */
function zonedParts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
  };
}

/**
 * The study day (YYYY-MM-DD) an instant belongs to. A study day runs from
 * 01:00 local time until 00:59:59 the next morning, so activity at 00:30
 * counts for the previous calendar day.
 *
 * NOTE: the authoritative version of this rule runs in Postgres
 * (public.study_day()). This client copy is for display only.
 */
export function studyDayOf(
  date: Date,
  timeZone: string = appConfig.timezone,
  startHour: number = appConfig.dayStartHour,
): string {
  const p = zonedParts(date, timeZone);
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day));
  if (p.hour < startHour) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Milliseconds until the current study day ends (next 01:00 local). */
export function msUntilDayEnds(now: Date = new Date()): number {
  const p = zonedParts(now, appConfig.timezone);
  const minutes = now.getUTCMinutes();
  const seconds = now.getUTCSeconds();
  let hoursLeft = appConfig.dayStartHour - p.hour;
  if (hoursLeft <= 0) hoursLeft += 24;
  return ((hoursLeft * 60 - minutes) * 60 - seconds) * 1000 - now.getUTCMilliseconds();
}
