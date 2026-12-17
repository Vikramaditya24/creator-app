export type Profile = { first: string; last: string; username: string; photo: string };

export function usernameError(value: string) {
  if (!/^[a-z0-9_][a-z0-9._]{1,28}[a-z0-9_]$/i.test(value) || value.includes(".."))
    return "Use 3–30 letters, numbers, dots or underscores. Avoid leading, trailing or repeated dots.";
  if (["admin", "aanya", "creators", "support"].includes(value.toLowerCase()))
    return "This username is already taken.";
  return "";
}

export function alternatives(first: string, last: string) {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14);
  const a = clean(first) || "creator", b = clean(last) || "studio";
  return [a + "." + b, a + "_" + b[0], "its" + a].filter(x => !usernameError(x));
}

// All positions are normalized to the square photo stage. The ring is 280/376 wide.
export function cropGeometry(w: number, h: number, zoom: number, x: number, y: number) {
  const scale = zoom / Math.min(w, h);
  const diameter = 280 / 376;
  function limit(n: number, length: number) {
    const edge = (length * scale - diameter) / 2;
    return Math.max(-edge, Math.min(edge, n));
  }
  const dx = limit(x, w), dy = limit(y, h);
  const side = diameter / scale;
  return { dx, dy, scale, side, left: (w - side)/2 - dx/scale, top: (h - side)/2 - dy/scale };
}
