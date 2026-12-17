export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const toRgb = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; // eslint-disable-line no-bitwise
};

const toHex = (rgb: number[]) =>
  '#' +
  rgb
    .map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
    .join('');

/** Darker (amount < 0) or lighter (amount > 0) version of a hex colour. */
export const shade = (hex: string, amount: number): string => {
  const rgb = toRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  return toHex(rgb.map(v => v + (target - v) * t));
};

export const withAlpha = (hex: string, alpha: number): string => {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
