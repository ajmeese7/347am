const KEY = "347am.sessionId";

export function getSessionId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID().replace(/-/g, "");
    localStorage.setItem(KEY, id);
  }
  return id;
}

// JS getTimezoneOffset returns minutes WEST of UTC, so flip the sign to get
// minutes east of UTC (matches the server convention).
export function utcOffsetMinutes(): number {
  return -new Date().getTimezoneOffset();
}
