import type { GameState, MapNodeId } from '../engine/types';
import type { Sizes } from './isoSprites';
export const WORLD_W = 2880,
  WORLD_H = 1760;
export type XY = [number, number];
export const NODE_ANCHORS: Record<MapNodeId, XY> = {
  hq_granary: [1460, 952],
  water_reservoir: [463, 420],
  water_canal: [1140, 614],
  team1_valley: [1120, 1550],
  team2_slope: [435, 870],
  team3_terrace: [2240, 555],
  team4_forestry: [2520, 1040],
  slot_education: [855, 880],
  slot_medical: [2080, 987],
  slot_industry: [840, 1200],
  slot_militia: [2060, 1218],
};
export const slots: Partial<Record<MapNodeId, string>> = {
  hq_granary: 'hq_granary',
  water_reservoir: 'reservoir',
  slot_education: 'school',
  slot_medical: 'clinic',
  slot_industry: 'industry',
  slot_militia: 'militia',
};
export function isNodeVisibleOnMap(g: GameState, id: MapNodeId) {
  const n = g.nodes[id];
  return !id.startsWith('slot_') || n.level > 0 || n.underConstruction;
}
export type ObjectAt = { x: number; y: number; key: string; id?: MapNodeId };
export function buildings(g: GameState) {
  const list: ObjectAt[] = [];
  for (const id of Object.keys(slots) as MapNodeId[]) {
    if (!isNodeVisibleOnMap(g, id)) continue;
    const [x, y] = NODE_ANCHORS[id],
      n = g.nodes[id];
    const key =
      id.startsWith('slot_') && n.underConstruction
        ? 'construction_site_v5'
        : slots[id] + '_t' + Math.max(1, Math.min(id === 'slot_militia' ? 2 : 3, n.level));
    list.push({ x, y, key, id });
  }
  const houses: [string, number, number][] = [
    ['stilt', 795, 530],
    ['clay', 1045, 557],
    ['brick', 1286, 488],
    ['stilt', 1535, 529],
    ['brick', 1150, 838],
    ['clay', 1780, 845],
    ['clay', 1140, 1028],
    ['brick', 1780, 1030],
    ['courtyard', 1150, 1188],
    ['stilt', 1792, 1237],
  ];
  for (const [kind, x, y] of houses) list.push({ key: 'house_' + kind + '_v5', x, y });
  return list;
}
export function bounds(a: ObjectAt, s: Sizes, cols = 1) {
  const { width, height } = s[a.key],
    w = width / cols,
    l = Math.round(a.x - w / 2);
  return { l, r: l + w, t: a.y - height, b: a.y };
}
export const bridge = { key: 'bridge_arch_v5', x: 1510, y: 1435 };
export const river = (x: number) =>
  1342 +
  78 * Math.exp(-(((x - 1190) / 190) ** 2)) +
  37 * Math.sin((x - 1510) / 203) +
  43 * Math.tanh((x - 1510) / 53) +
  23 * Math.sin((x - 1510) / 109);
export const half = (x: number) => 71 + (17 * (1 - Math.cos((x - 1510) / 140))) / 2;
export const north = (x: number) => river(x) - half(x),
  south = (x: number) => river(x) + half(x);
export const wheel = { key: 'waterwheel_frames_v5', x: 1900, y: Math.round(north(1900)) + 39 };
export const canal = (x: number) => 540 + (140 * (x - 560)) / 1290 + 19 * Math.sin((x - 560) / 103);
// Each elevated span rises 73 pixels over 152 pixels of run.
export const channel = (x: number, level: number) => {
  if (level < 3 || x < 1100 || x > 1720) return canal(x);
  if (x < 1250) {
    const u = (x - 1100) / 150;
    return canal(1100) + (535 - canal(1100)) * u * u * (3 - 2 * u);
  }
  if (x < 1554) return 535 + ((x - 1250) * 73) / 152;
  const u = (x - 1554) / 166;
  return 681 + (canal(1720) - 681) * u * u * (3 - 2 * u) + 31 * u * (1 - u);
};
export const stream = (y: number) => {
  if (y >= 655) return 68 + 29 * Math.sin((y - 655) / 68);
  const f = (y - 540) / 115;
  return 430 - 362 * f * f * (3 - 2 * f) + 11 * Math.sin(f * Math.PI * 2);
};
export const brook: XY[] = [];
for (let y = 540; y <= river(stream(y)); y += 3) brook.push([Math.round(stream(y)), y]);
export type Field = { id: MapNodeId; left: number; right: number; edges: (x: number) => XY };
export const fields: Field[] = [];
function strip(
  id: MapNodeId,
  left: number,
  right: number,
  mid: (x: number) => number,
  depth: number | ((x: number) => number),
) {
  fields.push({
    id,
    left,
    right,
    edges(x) {
      const u = (x - left) / (right - left),
        r =
          (typeof depth === 'number' ? depth : depth(x)) *
          0.5 *
          Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 8)));
      return [Math.round(mid(x) - r), Math.round(mid(x) + r)];
    },
  });
}
for (let i = 0; i < 7; i++) {
  strip(
    'team3_terrace',
    [1660, 1710, 1790, 1900, 2280, 2300, 2315][i],
    2770 - 12 * i,
    (x) =>
      365 +
      i * 67 +
      38 * Math.cos((x - 1680) / 83) +
      18 * Math.sin(x / 161 + i * 0.17) +
      9 * Math.sin(x / 55),
    47,
  );
}
for (let i = 0; i < 3; i++)
  strip(
    'team2_slope',
    145 - i * 9,
    650 - i * 10,
    (x) => 723 + i * 130 + 31 * Math.sin(x / 96 + i * 0.42),
    102,
  );
for (let i = 0; i < 2; i++) {
  strip(
    'team4_forestry',
    2300 + i * 8,
    2810 - i * 30,
    (x) => 948 + 146 * i + 36 * Math.sin(x / 89 + i * 0.25),
    116,
  );
  strip('team1_valley', 145, 628, (x) => north(x) - 127 + i * 72, 55);
}
for (const [l, r] of [
  [35, 1280],
  [1630, 2830],
]) {
  for (let i = 0; i < 3; i++)
    strip(
      'team1_valley',
      l + i * 17,
      r - i * 14,
      (x) => {
        const bank = south(x) + 35;
        return bank + ((1740 - bank) * (i + 0.5)) / 3 + 6 * Math.sin(x / 80 + i);
      },
      (x) => (1705 - south(x)) / 3 - 19,
    );
}
export function fieldAt(x: number, y: number) {
  return fields.find((f) => {
    if (x < f.left || x > f.right) return false;
    const [a, b] = f.edges(x);
    return y >= a && y <= b;
  });
}
export function assertCrossing(s: Sizes) {
  const span = bounds(bridge, s),
    rim = bounds(wheel, s, 4);
  // Deck landings are inset from the PNG edges. The rotating rim ends 25 px above the stand.
  if (
    span.t + 22 >= north(span.r - 28) ||
    span.b - 48 <= south(span.l + 28) ||
    rim.b - 25 <= north(wheel.x) ||
    rim.t >= north(wheel.x) ||
    rim.b >= river(wheel.x)
  )
    throw Error('河岸与桥面或水车不相接');
  for (const box of [span, rim])
    for (let x = box.l; x < box.r; x++)
      for (const f of fields) {
        if (x < f.left || x > f.right) continue;
        const [a, b] = f.edges(x);
        if (a < box.b && b > box.t) throw Error('田块侵入桥或水车 ' + x);
      }
}
