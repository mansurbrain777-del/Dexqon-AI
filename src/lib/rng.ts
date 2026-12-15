/** Deterministik tasodifiy sonlar (Park–Miller) — demo ma’lumotlar har safar bir xil chiqadi */
export function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const uid = () => Math.random().toString(36).slice(2, 9);
