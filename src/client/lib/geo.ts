// Asks the browser for coarse geolocation, returns "41° N" / "34° S" or null
// if denied / unavailable. Latitude is rounded to the nearest integer to
// preserve a sliver of anonymity.
export function getLatitudeBand(): Promise<string | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(null), 5000);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timeout);
        const lat = pos.coords.latitude;
        const band = Math.round(Math.abs(lat));
        const hemi = lat >= 0 ? "N" : "S";
        resolve(`${band}° ${hemi}`);
      },
      () => {
        clearTimeout(timeout);
        resolve(null);
      },
      { maximumAge: 24 * 3600_000, timeout: 4500, enableHighAccuracy: false }
    );
  });
}
