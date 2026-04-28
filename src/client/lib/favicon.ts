// Swaps the browser tab favicon between the open-door and closed-door
// states without a page reload. Called from App.tsx whenever state.open
// changes (driven by the existing 60s /api/state poll, so the icon
// rehydrates at the 3:00 / 5:00 local boundary on its own).

const SVG_LINK_ID = "favicon-svg";
const PNG_LINK_ID = "favicon-png";
const APPLE_LINK_ID = "favicon-apple";

function setHref(id: string, href: string): void {
  const el = document.getElementById(id) as HTMLLinkElement | null;
  if (el && el.href !== href) el.href = href;
}

export function setFavicon(open: boolean): void {
  const variant = open ? "door-open" : "door-closed";
  setHref(SVG_LINK_ID, `/${variant}.svg`);
  setHref(PNG_LINK_ID, `/${variant}-32.png`);
  setHref(APPLE_LINK_ID, `/${variant}-180.png`);
}
