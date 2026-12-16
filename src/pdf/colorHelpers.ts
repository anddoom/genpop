export function normalizeHex(hex: string | undefined, fallback = '#1E3A8A'): string {
  if (hex && /^#[0-9A-Fa-f]{6}$/.test(hex)) return hex;
  return fallback;
}

export function hexWithTint(hex: string, alpha = 0.06): string {
  const clean = normalizeHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (c: number) => Math.round(255 - (255 - c) * alpha);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

export function isSupportedPdfLogo(logo: string | null): logo is string {
  if (!logo) return false;
  return (
    logo.startsWith('data:image/png') ||
    logo.startsWith('data:image/jpeg') ||
    logo.startsWith('data:image/jpg')
  );
}
