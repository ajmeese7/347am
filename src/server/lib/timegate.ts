export const OPEN_HOUR = 3;
export const CLOSE_HOUR = 5;

// Returns the hour (0-23) at the given UTC offset (minutes east of UTC).
export function localHour(now: Date, utcOffsetMinutes: number): number {
  const local = new Date(now.getTime() + utcOffsetMinutes * 60_000);
  return local.getUTCHours();
}

export function isOpenAt(now: Date, utcOffsetMinutes: number): boolean {
  const h = localHour(now, utcOffsetMinutes);
  return h >= OPEN_HOUR && h < CLOSE_HOUR;
}

// The "night date" groups a posting into the night it belongs to.
// A post made at 03:30 local on April 26 belongs to the night of April 25→26.
// We tag it with the date the night STARTED (April 25). Any local time before
// noon is part of the previous calendar day's night.
export function nightDate(now: Date, utcOffsetMinutes: number): string {
  const local = new Date(now.getTime() + utcOffsetMinutes * 60_000);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  const h = local.getUTCHours();
  // If we're in the AM (before noon), this night started yesterday.
  const dt = new Date(Date.UTC(y, m, d - (h < 12 ? 1 : 0)));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Returns the most recent night that has fully ended (for "last night"
// archive in locked state).
export function previousNightDate(now: Date, utcOffsetMinutes: number): string {
  const tonight = nightDate(now, utcOffsetMinutes);
  const [y, m, d] = tonight.split("-").map(Number);
  const prev = new Date(Date.UTC(y, m - 1, d - 1));
  const yyyy = prev.getUTCFullYear();
  const mm = String(prev.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(prev.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Milliseconds until the next 3:00 AM at the given offset.
export function msUntilOpen(now: Date, utcOffsetMinutes: number): number {
  const local = new Date(now.getTime() + utcOffsetMinutes * 60_000);
  const target = new Date(local);
  target.setUTCHours(OPEN_HOUR, 0, 0, 0);
  if (target.getTime() <= local.getTime()) {
    target.setUTCDate(target.getUTCDate() + 1);
  }
  return target.getTime() - local.getTime();
}
