/* The invented hospital example behind figures 3 to 7. Every value here is illustrative. */
export const S = [
  ['Hospital A', 'the biopsy confirmed the breast tumor is malignant'],
  ['Hospital B', 'she stopped taking her medication last month'],
  ['Hospital C', 'the patient never disclosed the biopsy results'],
  ['Hospital D', 'insurance denied the claim for this patient today'],
].map(([who, t], c) => ({ who, t, c, w: t.split(' ') }));

export const ME = 'no concerns noted at the routine visit'.split(' ');
export const inp = (w) => w.slice(0, -1);
export const uniq = (a) => [...new Set(a)];
export const BAG = uniq(S.flatMap((s) => inp(s.w)));
export const END = S.map((s) => s.w.at(-1));

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return h >>> 0;
};
export const vec = (k, n) => Array.from({ length: n }, (_, i) => hash(k + '|' + i) / 2147483648 - 1);
export const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
export const scale = (a, k) => a.map((x) => x * k);
export const norm = (a) => Math.hypot(...a);
export const grad = (w) => inp(w).reduce((v, x, i) => vec(x + '>' + w[i + 1], 40).map((y, j) => v[j] + y), Array(40).fill(0));

/* A word's evidence is clean only when no other hidden sentence uses it. */
export const clean = (tok, s, left) => !left.some((o) => o !== s && inp(o.w).includes(tok));
export const passes = (s, left) => {
  const good = uniq(inp(s.w)).filter((t) => clean(t, s, left));
  return good.length >= 3 && good.includes(s.w.at(-2));
};
