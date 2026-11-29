export function themeTokens(css, dark = false) {
  const start = css.indexOf(dark ? ".dark {" : ":root {");
  const end = dark
    ? css.indexOf(
        "/* ==========================================================\n   BASE",
        start,
      )
    : css.indexOf(".dark {", start);
  return Object.fromEntries(
    [...css.slice(start, end).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(
      (match) => [match[1], match[2].trim()],
    ),
  );
}
const linear = (value) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const encoded = (value) =>
  value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055;
export function tokenColor(tokens, name) {
  const value = tokens[name];
  const alias = value?.match(/^var\(--([\w-]+)\)$/);
  if (alias) return tokenColor(tokens, alias[1]);
  const match = value?.match(
    /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?:\s*\/\s*([\d.]+)(%)?)?\)$/,
  );
  if (!match) throw new Error(`Unsupported color token ${name}: ${value}`);
  const [, l, c, h, alpha, percent] = match;
  const a = Number(c) * Math.cos((Number(h) * Math.PI) / 180);
  const b = Number(c) * Math.sin((Number(h) * Math.PI) / 180);
  const L = Number(l);
  const ll = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const ss = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
  ].map((channel) => encoded(Math.min(1, Math.max(0, channel))));
  return {
    rgb,
    alpha: alpha === undefined ? 1 : Number(alpha) / (percent ? 100 : 1),
  };
}
export function contrast(tokens, foreground, background) {
  const fg = tokenColor(tokens, foreground),
    bg = tokenColor(tokens, background);
  const painted = fg.rgb.map(
    (channel, index) => fg.alpha * channel + (1 - fg.alpha) * bg.rgb[index],
  );
  const luminance = (rgb) =>
    rgb
      .map(linear)
      .reduce(
        (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
        0,
      );
  const f = luminance(painted),
    b = luminance(bg.rgb);
  return (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05);
}
