import type { GameState, MapNodeId } from '../engine/types';
import type { Sizes } from './isoSprites';
export const WORLD_W = 3600,
  WORLD_H = 2200;
export type XY = [number, number];
export const NODE_ANCHORS: Record<MapNodeId, XY> = {
  hq_granary: [1800, 1110],
  water_reservoir: [555, 532],
  water_canal: [1100, Math.round(canal(1100))],
  team1_valley: [1430, 1965],
  team2_slope: [420, 1060],
  team3_terrace: [3180, 690],
  team4_forestry: [3290, 1200],
  slot_education: [831, 1160],
  slot_medical: [2820, 1180],
  slot_industry: [813, 1496],
  slot_militia: [2874, 1490],
};
export const slots: Partial<Record<MapNodeId, string>> = {
  hq_granary: 'hq_granary',
  water_reservoir: 'reservoir_dam_wide',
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
  list.push(...houses, shed);
  return list;
}
export function bounds(a: ObjectAt, s: Sizes, cols = 1) {
  const { width, height } = s[a.key],
    w = width / cols,
    l = Math.round(a.x - w / 2);
  return { l, r: l + w, t: a.y - height, b: a.y };
}
export const bridge = { key: 'bridge_ramps_v6', x: 1800, y: 1806 };
export const river = (x: number) =>
  1720 + 50 * Math.tanh((x - 1800) / 68) + 22 * Math.sin((x - 1800) / 145) + 14 * Math.sin((x - 1800) / 91);
export const half = (x: number) => 78 + 9 * (1 - Math.cos((x - 1800) / 153));
export const north = (x: number) => river(x) - half(x),
  south = (x: number) => river(x) + half(x);
export const shed = { key: 'cattle_shed_v7', x: 2410, y: 1620 };
export const meadow = { left: 2080, right: 2295, top: 1550, bottom: 1640 };
// 240x170, bottom-centre anchor. Both open beds run two pixels east per pixel south.
export const basin = { key: 'canal_distribution_basin_v7', x: 2490, y: 452 };
export const basinPoint = (x: number, y: number): XY => [basin.x - 120 + x, basin.y - 170 + y];
export const inlet = basinPoint(14, 23);
export const basinOutflow: XY[] = [basinPoint(224, 155), basinPoint(280, 183)];
export const square: XY[] = [[1500,1140],[1570,1090],[2030,1090],[2100,1140],
  [2100,1340],[2020,1390],[1580,1390],[1500,1340],[1500,1140]];
export const DRYING_MATS = [1150,1260].flatMap(y => [1540,1660,1840,1960].map(x => ({x,y,w:100,h:38})));
export const RIVERBANK_FESTIVAL = { left: 1955, right: 2280, top: 1562, bottom: 1642 };
export function eraFlags(g: GameState) {
  const { political: p, activeFestival: af } = g;
  const step = g.solarTermIndex % 6;
  const cultural = g.year >= 1966 && g.year <= 1976;
  const mourning = g.year === 1976 && g.season === 'autumn' && (p?.halfMastMourning ?? (step >= 2 && step <= 4));
  const assembly = cultural && !mourning && (p?.struggleStageActive ?? ((g.year === 1966 && g.season === 'autumn') || (g.year === 1967 && g.season === 'spring')));
  const festival = mourning ? undefined : af?.type;
  const festivalVenue = festival ? (af?.venue ?? (festival === 'august_first' ? 'riverbank' : 'square')) : undefined;
  const festivalEventId = festival ? af?.eventId : undefined;
  const famineQuiet = Boolean(festival && (af?.famineQuiet || festivalEventId === 'v7_fest_1961_famine_spring_festival'));
  const herderRelieved = Boolean(festival && af?.herderRelievedByCadre);
  return { mourning, assembly, festival, festivalVenue, festivalEventId, famineQuiet, herderRelieved,
    gathering: Boolean(mourning || assembly || festival),
    posters: cultural && !mourning && (p?.bigCharacterPosters ?? true),
    guards: cultural && !mourning && (p?.redGuardPresence ?? (g.year <= 1968)) };
}
export function pointInDryingMat(x: number, y: number, pad = 6) {
  return DRYING_MATS.some(m => x >= m.x - pad && x <= m.x + m.w + pad &&
    y >= m.y - pad && y <= m.y + m.h + pad);
}
export const lake = (x: number): XY => {
  const u = (x - 550) / 320,
    r = Math.sqrt(Math.max(0, 1 - u * u));
  const mid = 327 + 47 * u + 9 * Math.sin(x / 44);
  return [mid - r * (108 + 12 * Math.sin(x / 26)), mid + r * 101];
};
export function canal(x: number) {
  return (
    585 - 60 * Math.min(1, (x - 520) / 530) + 13 * Math.sin((x - 520) / 119) + Math.max(0, x - 1550) * 0.045
  );
}
export function channel(x: number, level: number) {
  if (x > 2000) {
    // Hermite approach with a straight final reach tangent to the stone inlet.
    const end = inlet[0] - 36;
    if (x >= end) return inlet[1] + (x - inlet[0]) / 2;
    const u = (x - 2000) / (end - 2000);
    return canal(2000) + (inlet[1] - 18 - canal(2000)) * u*u*(3-2*u)
      + (end-2000) * u*(1-u) * (.15*(1-u) - .5*u);
  }
  if (level < 3 || x < 1080 || x > 1800) return canal(x);
  if (x < 1250) return canal(1080) + ((435 - canal(1080)) * (x - 1080)) / 170;
  if (x <= 1554) return 435 + ((x - 1250) * 73) / 152;
  return 581 + ((canal(1800) - 581) * (x - 1554)) / 246;
}
export const stream = (y: number) => {
  const u = Math.min(1, Math.max(0, (y - 585) / 202));
  return 520 - 433 * u * u * (3 - 2 * u) + 30 * Math.sin((y - 585) / 64);
};
export const brook: XY[] = [];
for (let y = 585; y <= river(stream(y)); y += 2) brook.push([stream(y), y]);
export function wet(x: number, y: number, level: number, pad = 0) {
  if (y >= north(x) - pad && y <= south(x) + pad) return true;
  const [a, b] = lake(x);
  if (x >= 230 - pad && x <= 870 + pad && y >= a - pad && y <= b + pad) return true;
  if (x >= 520 - pad && x <= inlet[0] + pad && Math.abs(y - channel(x, level)) <= 12 + pad) return true;
  if (Math.abs(x-basin.x) <= 120+pad && y >= basin.y-170-pad && y <= basin.y+pad) return true;
  if (nearPath(x,y,basinOutflow,7+pad)) return true;
  if (((x - 520) / (89 + pad)) ** 2 + ((y - 585) / (35 + pad)) ** 2 <= 1) return true;
  if (x >= 412 - pad && x <= 567 + pad && y >= 420 - pad && y <= 590 + pad) return true;
  if (x < 590 + pad && y > 550 - pad) {
    const d = 21 + pad;
    for (let i = Math.max(0, Math.floor((y - 585 - d) / 2)); i < brook.length && brook[i][1] <= y + d; i++) {
      const [bx, by] = brook[i];
      if ((x - bx) ** 2 + (y - by) ** 2 <= (d + 1) ** 2) return true;
    }
  }
  return false;
}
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

for (let i = 0; i < 7; i++)
  strip(
    'team3_terrace',
    2640 + i * 69,
    3500 - i * 5,
    (x) => 474 + i * 69 + 22 * Math.sin(x / 87) + 13 * Math.sin(x / 45),
    44,
  );
for (let i = 0; i < 4; i++)
  strip(
    'team2_slope',
    165 + i * 21,
    575 + i * 12,
    (x) => 890 + i * 132 + 0.11 * (x - 300) + 22 * Math.sin(x / 81 + i * 0.39),
    103,
  );
for (let i = 0; i < 3; i++)
  strip(
    'team4_forestry',
    3060 + i * 13,
    3545 - i * 11,
    (x) => 1030 + i * 166 + 29 * Math.sin(x / 95 + i * 0.25),
    118,
  );
for (const [l, r] of [
  [33, 1550],
  [1850, 3570],
])
  for (let i = 0; i < 3; i++)
    strip(
      'team1_valley',
      l + i * 13,
      r - i * 10,
      (x) => south(x) + 32 + ((2155 - south(x)) * (i + 0.5)) / 3 + 5 * Math.sin(x / 68 + i),
      (x) => (2155 - south(x)) / 3 - 22,
    );
export function plowing(g: GameState) {
  const rows = new Set<Field>();
  if (g.season === 'spring') {
    if (g.livestock.oxenHealthy >= 2) rows.add(fields[15]);
    if (g.livestock.oxenHealthy >= 3) rows.add(fields[8]);
    if (g.industrialEra >= 3 && g.machinery.handTractors > 0 && !g.disposalAct5.landSplitSigned) rows.add(fields[18]);
  }
  return rows;
}
export function fieldAt(x: number, y: number) {
  return fields.find((f) => {
    if (x < f.left || x > f.right) return false;
    const [a, b] = f.edges(x);
    return y >= a && y <= b;
  });
}
export function ridges(f: Field, split: boolean) {
  const paths: XY[][] = [];
  const add = (x: number, small: boolean) => {
    const [a, b] = f.edges(x);
    paths.push([
      [x - 14, a - 28],
      [x, a + 8],
      [x + (small ? -6 : 5), (a + b) / 2],
      [x + 17, b + 26],
    ]);
  };
  if (f.id === 'team1_valley')
    for (let x = f.left + 166; x < f.right - 76; x += 187 + Math.round(25 * Math.sin(x))) add(x, false);
  const large = paths.length;
  if (split && f.id !== 'team4_forestry')
    for (let x = f.left + 34; x < f.right - 18; x += 53 + Math.round(11 * Math.sin(x))) add(x, true);
  return { paths, large };
}
export function nearPath(x: number, y: number, p: XY[], radius: number) {
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      dx = p[i][0] - a,
      dy = p[i][1] - b;
    const u = Math.min(1, Math.max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
    if ((x - a - u * dx) ** 2 + (y - b - u * dy) ** 2 <= radius * radius) return true;
  }
  return false;
}
// Offsets from the bottom centre to gate, chimney and lit window.
export const details: Record<string, [number, number, number, number, number, number]> = {
  house_clay_v5: [-52, -28, 56, -167, 31, -66],
  house_brick_v5: [0, -12, 51, -152, 64, -72],
  house_courtyard_v5: [-56, -36, -11, -209, -107, -93],
  house_bamboo_yard_v6: [-42, -70, 65, -220, -101, -113],
  house_brick_porch_v6: [-73, -94, 71, -247, -12, -129],
  house_timber_loft_v6: [-32, -71, 106, -257, 34, -97],
  house_stilt_slope_v6: [-38, -131, 33, -268, -82, -167],
  house_earth_courtyard_v6: [-72, -76, 60, -222, -7, -114],
  house_lshape_yard_v11: [-53, -78, -26, -214, -107, -116],
  house_pepper_loft_v11: [-56, -24, 86, -233, 13, -54],
  // Stepped gables hide the flue. Smoke clears the far ridge behind the west wall.
  house_horsehead_v11: [-62, -51, -42, -227, -101, -91],
  house_garden_cottage_v11: [-22, -66, 93, -199, 21, -99],
  house_creek_timber_v11: [-60, -57, 76, -207, -98, -100],
};
// Public footpaths stop at the opening in the fence or the bottom of the steps.
// The interior sill can be a full storey above this point on the hillside.
const entrances: Record<string, XY> = {
  house_bamboo_yard_v6: [-61,-3], house_brick_porch_v6: [-60,-3],
  house_timber_loft_v6: [-43,-4], house_stilt_slope_v6: [-31,-6],
  house_earth_courtyard_v6: [-35,-4], house_lshape_yard_v11: [-42,-4],
  house_horsehead_v11: [-69,-26], house_garden_cottage_v11: [-36,-6],
  house_creek_timber_v11: [-70,-28],
};
const layouts: [string, number, number][] = [
  ['brick_v5', 264, 1540], ['clay_v5', 780, 813],
  ['garden_cottage_v11', 1056, 839], ['courtyard_v5', 1330, 825],
  ['bamboo_yard_v6', 1615, 841], ['brick_porch_v6', 1925, 858],
  ['lshape_yard_v11', 2228, 796], ['creek_timber_v11', 2502, 855],
  ['creek_timber_v11', 1118, 1180], ['horsehead_v11', 1366, 1104],
  ['garden_cottage_v11', 2228, 1109], ['earth_courtyard_v6', 2480, 1140],
  ['pepper_loft_v11', 1129, 1460], ['stilt_slope_v6', 1438, 1482],
  ['clay_v5', 1760, 1520], ['brick_v5', 2060, 1530],
  ['timber_loft_v6', 2280, 1468], ['pepper_loft_v11', 2604, 1400],
];
export const houses = layouts.map(([style, x, y]) => ({ key: 'house_' + style, x, y }));
export interface DoorAnchor {
  id: string;
  kind: 'house' | 'hq' | 'school' | 'clinic' | 'industry' | 'militia';
  x: number;
  y: number;
  roadNodeId: string;
}
export const DOOR_ANCHORS: DoorAnchor[] = [];
export const ROAD_NODES: Record<string, { x: number; y: number; tag?: string }> = {};
export type Edge = { from: string; to: string; width: number; via?: XY[] };
export const ROAD_EDGES: Edge[] = [];
function node(id: string, x: number, y: number, tag?: string) {
  ROAD_NODES[id] = { x, y, tag };
  return id;
}
function link(from: string, to: string, width = 22, ...via: XY[]) {
  ROAD_EDGES.push({ from, to, width, via });
}
function door(id: string, kind: DoorAnchor['kind'], x: number, y: number) {
  const roadNodeId = node('door_' + id, x, y, kind);
  DOOR_ANCHORS.push({ id, kind, x, y, roadNodeId });
  return roadNodeId;
}
const rows: string[][] = [[], [], []];
function junction(row: number, x: number, y: number, id = 'lane' + row + '_' + x) {
  rows[row].push(node(id, x, y));
  return id;
}
houses.forEach(({ x, y, key }, i) => {
  const [dx, dy] = entrances[key] ?? details[key],
    d = door('home' + i, 'house', x + dx, y + dy);
  const row = i === 0 ? 2 : i < 8 ? 0 : i < 12 ? 1 : 2;
  const bend = (i===16 ? 1 : i===17 ? -1 : i % 2 ? 1 : -1) * (i>=16 ? 14 : 6 + ((i * 5) % 9));
  const lane = junction(row, x + dx - 2*bend, i === 0 ? 1562 : row === 2 ? [1522,1518,1542,1563,1524,1530][i-12] :
    Math.max(y+32, [891,1220][row] + Math.round(14 * Math.sin(x / 120))));
  link(d, lane, 15, [x + dx, (y + dy + ROAD_NODES[lane].y) / 2]);
});
for (const [id, kind, row] of [
  ['slot_education', 'school', 1],
  ['slot_industry', 'industry', 2],
  ['slot_medical', 'clinic', 1],
  ['slot_militia', 'militia', 2],
] as const) {
  const [x, y] = NODE_ANCHORS[id];
  link(
    door(
      id,
      kind,
      x - (kind === 'militia' ? 55 : kind === 'clinic' ? 39 : 0),
      y - (kind === 'militia' ? 20 : kind === 'clinic' ? 18 : 5),
    ),
    junction(row, x - 18, row === 1 ? 1230 : 1540),
    20,
  );
}
junction(1, 1800, 1223, 'square');
junction(1, 1598, 1210, 'squareW');
junction(1, 1773, 1208, 'speechSpot');
junction(1, 1980, 1223, 'squareE');
link(door('hq_granary', 'hq', 1800, 1105), 'square', 35);
link('squareW',node('poster',1650,1132),10,[1650,1207],[1650,1198]);
link('door_slot_education',node('schoolPoster',930,1180),13);
junction(2, 1918, 1578, 'quay');
for (let i = 0; i < 3; i++) {
  junction(i, [642, 645, 655][i], [875, 1215, 1530][i], 'west' + i);
  junction(i, i === 2 ? 3080 : 3020, [963, 1220, 1520][i], 'east' + i);
  const row = rows[i].sort((a, b) => ROAD_NODES[a].x - ROAD_NODES[b].x);
  for (let j = 1; j < row.length; j++) {
    const a = ROAD_NODES[row[j - 1]],
      b = ROAD_NODES[row[j]];
    if (i === 1 && a.x < 2100 && b.x > 1500) link(row[j - 1], row[j], 31);
    else if (row[j] === 'west2') link(row[j-1],row[j],18,[390,1554],[452,1525],[550,1523]);
    else if (i===2 && a.x>2000 && b.x<2400) link(row[j-1],row[j],21,[2197,1555]);
    else if (i===2 && a.x>2200 && b.x<2700)
      link(row[j-1],row[j],19,[2220,1580],[2250,1638],[2566,1640],[2593,1596]);
    else link(row[j - 1], row[j], i === 1 ? 31 : 21, [(a.x + b.x) / 2, (a.y + b.y) / 2 + 11 * Math.sin(a.x / 68)]);
  }
}
link('west0', 'west1', 21, [622, 1040]);
link('west1', 'west2', 22, [642, 1380]);
link('west0', node('dam', 650, 638), 19, [648, 747]);
link('dam', node('slope', 340, 811), 16, [515, 711], [375, 774]);
link('east0', 'east1', 18, [3037, 1000]);
link('east1', 'east2', 18, [3077, 1300]);
link('east0', node('terrace', 2744, 684), 18, [2780, 855], [2750, 710]);
link('east2', node('forestry', 3598, 1480), 22, [3300, 1535]);
link('square', node('squareS', 1800, 1298), 33);
link('squareS', 'quay', 33, [1800, 1345], [1906, 1380], [1916, 1400]);
link('quay', node('NE', 1920, 1659), 38, [1934, 1590]);
link('NE', node('SW', 1680, 1781), 32, [1845, 1672], [1760, 1719]);
link('SW', node('valley', 1690, 2010), 40, [1615, 1860]);
link('valley', node('south', 1715, 2200), 32, [1732, 2100]);
link('valley', node('paddyW', 1540, 1990), 17);
link('valley', node('paddyE', 1870, 2020), 17);
link('dam', node('canal', 1100, 548), 14, [820, 611], [976, 565]);
link('canal', ROAD_EDGES.find(e => e.from === 'door_home2')!.to, 14, [904, 606], [904, 828], [904,875]);
link('west1', node('slopeBank', 611, 1110), 13, [618, 1175]);
link('east1', node('caneBank', 3068, 1190), 14);
link('SW', node('levee', 1510, south(1510) + 24), 13, [1590, south(1590) + 32]);
export function roadPoints(e: Edge) {
  const a = ROAD_NODES[e.from],
    b = ROAD_NODES[e.to];
  const p: XY[] = [[a.x, a.y], ...(e.via ?? []), [b.x, b.y]],
    out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i],
      [ax, ay] = p[i - 1],
      [bx, by] = p[i + 1];
    for (let j = 0; j <= 10; j++) {
      const u = j / 10;
      out.push([
        x + 0.28 * ((ax - x) * (1 - u) ** 2 + (bx - x) * u * u),
        y + 0.28 * ((ay - y) * (1 - u) ** 2 + (by - y) * u * u),
      ]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
export function assertCrossing(s: Sizes) {
  const { NE, SW } = ROAD_NODES;
  if (NE.y >= north(NE.x) || SW.y <= south(SW.x)) throw Error('bank alignment');
  const [[x0,y0],[x1,y1]] = basinOutflow;
  if (fieldAt(x1,y1) !== fields[0] || x1-x0 !== 2*(y1-y0)) throw Error('terrace intake alignment');
  for (const obj of [bridge, basin]) {
    const box = bounds(obj, s);
    for (let x = box.l; x < box.r; x++)
      for (const f of fields)
        if (x >= f.left && x <= f.right && f.edges(x)[0] < box.b && f.edges(x)[1] > box.t)
          throw Error('field overlap ' + obj.key);
  }
}
