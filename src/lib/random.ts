/** FNV-1a hash, for turning ids and seeds into PRNG state. */
export const hashString = (value: string) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** mulberry32: small, fast, deterministic. The same seed always gives the same sequence. */
export const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** `size` distinct-ish integers in [min, max], reproducible from `seed`. */
export const randomArray = (size: number, seed: number, min = 5, max = 100) => {
  const random = seededRandom(seed);
  return Array.from({ length: size }, () => Math.floor(min + random() * (max - min + 1)));
};
