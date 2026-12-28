import type { Season } from '../engine/types';
export const seasons: Record<Season, { tint: string; mud: string; rice: number }> = {
  spring: { tint: '#9ad49520', mud: '#81b5a2', rice: 0 },
  summer: { tint: '#25674822', mud: '#688c52', rice: 1 },
  autumn: { tint: '#f3ac442b', mud: '#b59a4d', rice: 2 },
  winter: { tint: '#b9cad95e', mud: '#99815d', rice: -1 },
};
export function noise(i: number) {
  const n = Math.sin(i * 78.233 + 41.75) * 43758.5453;
  return n - Math.floor(n);
}
