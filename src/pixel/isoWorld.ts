import type { GameState, MapNodeId } from '../engine/types';
import type { Sizes } from './isoSprites';
export const WORLD_W = 4200, WORLD_H = 2600;
export type XY = [number, number];
export const NODE_ANCHORS: Record<MapNodeId, XY> = {
  hq_granary: [1800, 1005], water_reservoir: [555, 532],
  water_canal: [970, Math.round(canal(970))],
  team1_valley: [800, 2240], team2_slope: [390, 1160],
  team3_terrace: [3500, 676], team4_forestry: [3870, 1380],
  slot_education: [790, 1185], slot_medical: [3092, 1265],
  slot_industry: [792, 1640], slot_militia: [3110, 1620],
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
export type ObjectAt = { x: number; y: number; key: string; id?: MapNodeId; scale?: number };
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
export const bridge = { key: 'bridge_wide_v13', x: 1800, y: 1992 };
export const pierFoam: XY[] = [[1778,1930],[1900,1927]];
export const river = (x: number) =>
  1880 + 50 * Math.tanh((x - 1800) / 68) + 22 * Math.sin((x - 1800) / 145) + 14 * Math.sin((x - 1800) / 91);
export const half = (x: number) => 78 + 9 * (1 - Math.cos((x - 1800) / 153));
export const north = (x: number) => river(x) - half(x),
  south = (x: number) => river(x) + half(x);
export const shed = { key: 'cattle_shed_v7', x: 2410, y: 1780 };
export const pigsty = { key: 'pigsty_pen_v12', x: 2816, y: 1838 };
export const meadow = { left: 2080, right: 2295, top: 1710, bottom: 1800 };
// 240x170, bottom-centre anchor. Both open beds run two pixels east per pixel south.
export const basin = { key: 'canal_distribution_basin_v7', x: 2490, y: 452 };
export const basinPoint = (x: number, y: number): XY => [basin.x - 120 + x, basin.y - 170 + y];
export const inlet = basinPoint(14, 23);
export const basinOutflow: XY[] = [basinPoint(224, 155), basinPoint(280, 183)];
export const square: XY[] = [[1416,1065],[1456,1025],[2144,1025],[2184,1065],
  [2184,1415],[2144,1440],[1456,1440],[1416,1415],[1416,1065]];
export const DRYING_MATS = [1120,1180,1306,1366].flatMap((y,r) =>
  [1456,1626,1826,1990].map((x,c) => ({x,y,w:148,h:58,frame:(3*r+c)%4})));
export const COVERED_MATS = [1177,1239].flatMap((y,r) =>
  [1534,1704,1898,2068].map((x,c)=>({x,y,frame:(3*r+c)%4})));
const southMats=DRYING_MATS.filter(m=>m.y>1290);
export function activeMats(g:GameState){
  return yardMode(g)!=='dry' ? [] : eraFlags(g).assembly ? southMats : DRYING_MATS;
}
export const RIVERBANK_FESTIVAL = { left:1955, right:2280, top:1722, bottom:1802 };
export const PIGSTY_ZONE = { left:2656, right:2976, top:1669, bottom:1838 };
// Inner open dirt courtyard polygon of pigsty_pen_v12 (strictly inside walls, clear of shed & built-in stone trough).
export const PIGSTY_PEN_POLYGON: readonly XY[] = [
  [2734, 1760],
  [2862, 1770],
  [2846, 1800],
  [2718, 1776],
];
export function pigPenPoint(u: number, v: number): XY {
  const [p0, p1, p2, p3] = PIGSTY_PEN_POLYGON;
  const tx0 = p0[0] + (p1[0] - p0[0]) * u;
  const ty0 = p0[1] + (p1[1] - p0[1]) * u;
  const tx1 = p3[0] + (p2[0] - p3[0]) * u;
  const ty1 = p3[1] + (p2[1] - p3[1]) * u;
  return [tx0 + (tx1 - tx0) * v, ty0 + (ty1 - ty0) * v];
}
export function pointInPigstyPen(x: number, y: number, pad = 0) {
  const pts = PIGSTY_PEN_POLYGON;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const ex = bx - ax, ey = by - ay;
    const len = Math.hypot(ex, ey) || 1;
    // Clockwise in screen coords (+Y down): interior lies to the right (cross >= 0).
    const signedDist = (ex * (y - ay) - ey * (x - ax)) / len;
    if (signedDist < -pad) return false;
  }
  return true;
}
export type RainPuddle = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  seed: number;
  lobeX: number;
  lobeY: number;
  lobeScale: number;
  tilt: number;
};
// Organic, non-collinear, asymmetric rain puddles on road bends, ruts, plaza hollows, and trail depressions
// (strictly clear of water, buildings, drying/covered mats, fields, and vegetable gardens).
export const RAIN_PUDDLES: readonly RainPuddle[] = [
  // West village road bends, vertical lane & courtyard drainage
  { x: 656, y: 856, rx: 16, ry: 6, seed: 11, lobeX: 0.42, lobeY: 0.18, lobeScale: 0.56, tilt: -0.14 },
  { x: 602, y: 1352, rx: 15, ry: 6, seed: 23, lobeX: -0.36, lobeY: 0.22, lobeScale: 0.54, tilt: 0.13 },
  { x: 1104, y: 1295, rx: 14, ry: 5, seed: 37, lobeX: 0.38, lobeY: -0.22, lobeScale: 0.52, tilt: -0.11 },
  { x: 1246, y: 896, rx: 21, ry: 7, seed: 41, lobeX: -0.36, lobeY: 0.25, lobeScale: 0.58, tilt: 0.16 },
  { x: 642, y: 1669, rx: 32, ry: 10, seed: 53, lobeX: 0.44, lobeY: -0.16, lobeScale: 0.64, tilt: -0.09 },
  // Asymmetric plaza stone depressions (strictly clear of DRYING_MATS & COVERED_MATS)
  { x: 1506, y: 1264, rx: 24, ry: 7, seed: 67, lobeX: 0.40, lobeY: 0.16, lobeScale: 0.52, tilt: 0.11 },
  { x: 1696, y: 1285, rx: 29, ry: 7, seed: 79, lobeX: -0.38, lobeY: -0.14, lobeScale: 0.50, tilt: -0.06 },
  { x: 1800, y: 1384, rx: 11, ry: 5, seed: 89, lobeX: 0.10, lobeY: 0.20, lobeScale: 0.30, tilt: 0.12 },
  { x: 1801, y: 1152, rx: 11, ry: 4, seed: 97, lobeX: -0.12, lobeY: 0.18, lobeScale: 0.30, tilt: -0.12 },
  { x: 2048, y: 1273, rx: 22, ry: 7, seed: 109, lobeX: 0.36, lobeY: -0.14, lobeScale: 0.50, tilt: 0.10 },
  // East village lanes & courtyard drainage
  { x: 2472, y: 1514, rx: 27, ry: 9, seed: 127, lobeX: -0.44, lobeY: 0.16, lobeScale: 0.61, tilt: -0.08 },
  { x: 2418, y: 866, rx: 19, ry: 6, seed: 139, lobeX: 0.38, lobeY: 0.24, lobeScale: 0.54, tilt: 0.15 },
  { x: 3356, y: 1316, rx: 18, ry: 7, seed: 151, lobeX: -0.34, lobeY: -0.18, lobeScale: 0.52, tilt: 0.08 },
  { x: 3142, y: 874, rx: 17, ry: 6, seed: 163, lobeX: 0.44, lobeY: 0.18, lobeScale: 0.52, tilt: -0.12 },
  // Canal / reservoir dirt road turn
  { x: 964, y: 584, rx: 22, ry: 7, seed: 179, lobeX: -0.38, lobeY: 0.20, lobeScale: 0.57, tilt: -0.17 },
  // Bridge approach & muddy pigsty lane rut
  { x: 1938, y: 1704, rx: 29, ry: 10, seed: 193, lobeX: 0.42, lobeY: -0.22, lobeScale: 0.59, tilt: 0.14 },
  { x: 2610, y: 1816, rx: 19, ry: 6, seed: 211, lobeX: -0.36, lobeY: 0.16, lobeScale: 0.52, tilt: -0.10 },
  // South valley road wheel rut & east forestry path hollow
  { x: 1686, y: 2188, rx: 35, ry: 12, seed: 229, lobeX: 0.40, lobeY: 0.16, lobeScale: 0.60, tilt: 0.09 },
  { x: 3632, y: 1656, rx: 15, ry: 5, seed: 241, lobeX: -0.36, lobeY: -0.24, lobeScale: 0.54, tilt: -0.16 },
];
export type VegetableGarden = {
  id: 'gardenW' | 'gardenE' | 'gardenN';
  x: number;
  y: number;
  key: 'village_gardens_v15' | 'village_details_v11';
  w: number;
  h: number;
  roadNode: string;
  approach: XY[];
  tendingSpots: XY[];
};
// Single source of truth for the 3 large native-resolution (scale 1.0) collective vegetable gardens
// and their natural grass tending approaches (no extra dirt roads drawn).
export const VEGETABLE_GARDENS: readonly VegetableGarden[] = [
  {
    id: 'gardenW',
    x: 3204,
    y: 1796,
    key: 'village_gardens_v15',
    w: 90,
    h: 112,
    roadNode: 'east2',
    approach: [[3310, 1730]],
    tendingSpots: [[3254, 1808], [3228, 1810]],
  },
  {
    id: 'gardenE',
    x: 2368,
    y: 1424,
    key: 'village_details_v11',
    w: 56,
    h: 92,
    roadNode: 'barnW',
    approach: [[2320, 1474]],
    tendingSpots: [[2394, 1434], [2350, 1436]],
  },
  {
    id: 'gardenN',
    x: 3464,
    y: 982,
    key: 'village_details_v11',
    w: 56,
    h: 92,
    roadNode: 'east0',
    approach: [[3416, 1010]],
    tendingSpots: [[3498, 994], [3456, 996]],
  },
];
export const ARCHES: XY[] = [[1326,574],[1474,648]];
export function eraFlags(g: GameState) {
  const { political: p, activeFestival: af } = g;
  const memorialScene = g.phase === 'mourning_scene' || Boolean(g.activeMourning);
  const cultural = g.year >= 1966 && g.year <= 1976;
  const mourning = memorialScene || (g.year === 1976 && g.season === 'autumn' &&
    Boolean(p ? p.halfMastMourning : g.storyFlags?.mao_passing_1976_announced && !g.storyFlags?.mao_memorial_1976_completed));
  const nightDebate = !mourning && g.phase === 'event_modal' && Boolean(g.activeEvent?.id.startsWith('v12_mass_') || g.activeEvent?.id.startsWith('v13_mass_'));
  const finalAssembly = !mourning && ((g.phase==='event_modal' && g.activeEvent?.id==='v13_final_1983_mass_assembly') || (g.phase as string)==='final_assembly_scene');
  const assembly = cultural && !mourning && !nightDebate && (p?.struggleStageActive ?? ((g.year === 1966 && g.season === 'autumn') || (g.year === 1967 && g.season === 'spring')));
  const festival = mourning || nightDebate || finalAssembly ? undefined : af?.type;
  const festivalVenue = festival ? (af?.venue ?? (festival === 'august_first' ? 'riverbank' : 'square')) : undefined;
  const festivalEventId = festival ? af?.eventId : undefined;
  const famineQuiet = Boolean(festival && (af?.famineQuiet || festivalEventId === 'v7_fest_1961_famine_spring_festival'));
  const herderRelieved = Boolean(festival && af?.herderRelievedByCadre);
  return { mourning, memorialScene, assembly, festival, festivalVenue, festivalEventId, famineQuiet, herderRelieved,
    nightDebate, finalAssembly, gathering: Boolean(mourning || assembly || festival || nightDebate || finalAssembly),
    posters: cultural && !mourning && (p?.bigCharacterPosters ?? true),
    guards: cultural && !mourning && (p?.redGuardPresence ?? (g.year <= 1968)) };
}
export function yardMode(g:GameState){
  const f=eraFlags(g);
  if(g.season!=='autumn'||f.mourning||f.festival||f.nightDebate||f.finalAssembly) return 'empty';
  if(g.weatherState==='monsoon_rain'||g.weatherState==='typhoon_gust') return f.assembly?'empty':'covered';
  return 'dry';
}
export function pointInDryingMat(x: number, y: number, pad = 6, mats=DRYING_MATS) {
  return mats.some(m => x >= m.x - pad && x <= m.x + m.w + pad &&
    y >= m.y - pad && y <= m.y + m.h + pad);
}
export function pointInCoveredMat(x: number, y: number, pad = 6) {
  return COVERED_MATS.some(m => x >= m.x - 60 - pad && x <= m.x + 60 + pad &&
    y >= m.y - 57 - pad && y <= m.y + 3 + pad);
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
  if (level < 3 || x < 980 || x > 1860) return canal(x);
  const tangent = (u:number) => 13/119*Math.cos((u-520)/119) + (u<1050 ? -60/530 : .045);
  function reach(a:number,b:number,start:number,end:number,m:number,n:number) {
    const u=(x-a)/(b-a);
    return start+(end-start)*u*u*(3-2*u)+(b-a)*u*(1-u)*(m*(1-u)-n*u);
  }
  if (x < 1250) return reach(980,1250,canal(980),435,tangent(980),.5);
  // Blend the measured mouth offsets underneath the stonework only.
  if (x <= 1258) return 435+(x-1250)*.5;
  if (x < 1546) return reach(1258,1546,439,581,.5,.5);
  if (x <= 1574) return 581+(x-1546)*.5;
  return reach(1574,1860,595,canal(1860),.5,tangent(1860));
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
  // Exclude the dry closed-sluice SW trough corner (x<=2428, y>=408) so sealing boulders/shrubs can sit cleanly in front of it.
  if (Math.abs(x-basin.x) <= 120+pad && y >= basin.y-170-pad && y <= basin.y+pad && !(x <= 2428 && y >= 408)) return true;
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

// Adjacent benches share one contour with smooth elliptical end tapers matching V14 Dots boards.
function taperedBenches(
  id: MapNodeId,
  limits: XY[],
  rim: (x: number, i: number) => number,
  wall: number,
  taperL: number[],
  taperR: number[],
) {
  limits.forEach(([left, right], i) =>
    fields.push({
      id,
      left,
      right,
      edges(x) {
        const a = rim(x, i);
        const b = rim(x, i + 1) - wall;
        const ul = (x - left) / taperL[i];
        const ur = (right - x) / taperR[i];
        const u = Math.min(1, Math.max(0, Math.min(ul, ur)));
        const s = u >= 1 ? 1 : 0.14 + 0.86 * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
        const mid = (a + b) * 0.5;
        const halfH = (b - a) * 0.5 * s;
        return [Math.round(mid - halfH), Math.round(mid + halfH)];
      },
    }),
  );
}
function contourStrip(
  id: MapNodeId,
  left: number,
  right: number,
  mid: (x: number) => number,
  depth: (x: number) => number,
) {
  fields.push({
    id,
    left,
    right,
    edges(x) {
      const u = Math.max(0, Math.min(1, (x - left) / (right - left)));
      const env = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.52);
      const r = depth(x) * 0.5 * env;
      return [Math.round(mid(x) - r), Math.round(mid(x) + r)];
    },
  });
}
const t3Heights = [0, 56, 118, 186, 256, 328, 398, 464, 526];
export const t3Limits: XY[] = [
  [2624, 4128], [2712, 4144], [2958, 4096], [3068, 4138],
  [3114, 4088], [3172, 4124], [3386, 4064], [3468, 4018],
];
export const t3TaperL = [44, 56, 62, 54, 66, 58, 52, 48];
export const t3TaperR = [54, 48, 60, 52, 58, 50, 54, 50];
taperedBenches(
  'team3_terrace',
  t3Limits,
  (x, i) => {
    const u = (x - 3500) / 920;
    return 404 + t3Heights[i] + (54 + 3.8 * i) * u * u + 15 * Math.sin(x / 165 + i * 0.42) + 7 * Math.cos(x / 92 - i * 0.55);
  },
  20,
  t3TaperL,
  t3TaperR,
);
const t2Heights = [0, 118, 244, 376, 504, 622];
export const t2Limits: XY[] = [[208, 534], [162, 558], [148, 566], [174, 554], [226, 544]];
export const t2TaperL = [48, 54, 52, 48, 44];
export const t2TaperR = [44, 48, 50, 46, 42];
taperedBenches(
  'team2_slope',
  t2Limits,
  (x, i) => {
    const u = (x - 348) / 230;
    return 846 + t2Heights[i] + (19 + 2.2 * i) * u * u + 0.095 * (x - 348) + 14 * Math.cos(x / 108 + i * 0.48) + 5 * Math.sin(x / 64 - i * 0.35);
  },
  22,
  t2TaperL,
  t2TaperR,
);
contourStrip('team4_forestry', 4008, 4152, (x) => 1076 + 10 * Math.sin((x - 4008) / 52) - 0.06 * (x - 4080), (x) => 74 + 12 * Math.sin((x - 4008) / 48));
contourStrip('team4_forestry', 4006, 4160, (x) => 1198 + 12 * Math.cos((x - 4006) / 58) + 0.05 * (x - 4080), (x) => 70 + 10 * Math.cos((x - 4006) / 44));
contourStrip('team4_forestry', 3748, 4008, (x) => 1370 + 16 * Math.sin((x - 3748) / 76) + 0.00028 * (x - 3880) ** 2, (x) => 88 + 14 * Math.sin((x - 3748) / 70));
contourStrip('team4_forestry', 3824, 4118, (x) => 1542 + 15 * Math.sin((x - 3824) / 84) + 0.00025 * (x - 3970) ** 2, (x) => 98 + 16 * Math.cos((x - 3824) / 78));
for (const [l,r] of [[35,1470],[2010,4165]])
  for (let i=0;i<5;i++)
    strip('team1_valley',l+i*10,r-i*8,
      // Keep the same southern boundary while leaving a planted levee above the first paddy.
      x=>south(x)+84+(2476-south(x))*(i+.5)/5+5*Math.sin(x/68+i),
      x=>(2476-south(x))/5-22);
// Natural grassy west-shoulder approach paths around house_lshape_yard_v11 into each terrace bench (no code-drawn road).
export function terraceAccess(j: number): XY[] {
  const landing = (i: number): XY => {
    const f = fields[i], x = i === 0 ? 2674 : f.left - 12, [a, b] = f.edges(i === 0 ? 2674 : f.left);
    return [x, Math.round((a + b) / 2)];
  };
  if (j === 4) return [[3035, 725], landing(4)];
  if (j === 3) return [[3035, 725], [3042, 686], landing(3)];
  if (j === 2) return [[3035, 725], [3042, 686], [3034, 636], [3002, 622], [2942, 596], landing(2)];
  if (j === 1) return [[3035, 725], [3042, 686], [3034, 636], [3002, 622], [2932, 590], [2808, 556], [2702, 524], landing(1)];
  if (j === 0) return [[3035, 725], [3042, 686], [3034, 636], [3002, 622], [2932, 590], [2808, 556], [2696, 520], [2684, 486], landing(0)];
  if (j === 5) return [[3035, 725], [3092, 756], landing(5)];
  if (j === 6) return [[3035, 725], [3092, 756], [3156, 796], [3268, 814], landing(6)];
  return [[3035, 725], [3092, 756], [3156, 796], [3268, 814], [3376, 846], landing(7)];
}
export function plowing(g: GameState) {
  const rows = new Set<Field>();
  if (g.season === 'spring') {
    if (g.livestock.oxenHealthy >= 2) rows.add(fields[18]);
    if (g.livestock.oxenHealthy >= 3) rows.add(fields[9]);
    if (g.industrialEra >= 3 && (g.machinery.handTractors + (g.machinery.mediumTractors ?? 0)) > 0 && !g.disposalAct5.landSplitSigned) rows.add(fields[23]);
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
  ['brick_v5', 360, 1675], ['clay_v5', 770, 813],
  ['creek_timber_v11', 1058, 839], ['courtyard_v5', 1360, 880],
  ['bamboo_yard_v6', 2190, 835], ['brick_porch_v6', 2508, 835],
  ['lshape_yard_v11', 2830, 864], ['garden_cottage_v11', 3530, 1215],
  ['horsehead_v11', 1270, 1190], ['garden_cottage_v11', 2310, 1175],
  ['earth_courtyard_v6', 2676, 1190], ['creek_timber_v11', 3825, 1225],
  ['pepper_loft_v11', 1165, 1615], ['stilt_slope_v6', 1522, 1675],
  ['clay_v5', 1798, 1665], ['brick_v5', 2115, 1630],
  ['timber_loft_v6', 2760, 1580], ['pepper_loft_v11', 3525, 1600],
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
  const row = i === 0 ? 2 : i <= 6 ? 0 : i <= 11 ? 1 : 2;
  const bend = (i===16 ? 1 : i===17 ? -1 : i % 2 ? 1 : -1) * (i>=16 ? 14 : 6 + ((i * 5) % 9));
  const lane = junction(row, x + dx - 2*bend, i===0 ? 1692 : row===2 ?
    [1676,1692,1690,1652,1640,1660][i-12] : row===1 ? 1280 : i<=2 ? 855 : i===3 ? 892 : i===6 ? 872 : 858);
  link(d, lane, 15, [x + dx, (y + dy + ROAD_NODES[lane].y) / 2]);
});
for (const [id, kind, row] of [
  ['slot_education', 'school', 1],
  ['slot_industry', 'industry', 2],
  ['slot_medical', 'clinic', 1],
  ['slot_militia', 'militia', 2],
] as const) {
  const [x, y] = NODE_ANCHORS[id];
  const [dx, dy, jx] =
    kind === 'militia'
      ? [55, 20, 18]
      : kind === 'clinic'
        ? [39, 18, 18]
        : kind === 'school'
          ? [42, 16, 42]
          : [36, 12, 36];
  link(door(id, kind, x - dx, y - dy), junction(row, x - jx, row === 1 ? 1280 : 1660), 20);
}
junction(0,3035,872,'terraceTurn');
junction(1,1038,1280,'schoolLane');
junction(1,1800,1280,'square');
junction(1,1560,1272,'squareW');
junction(1,2020,1280,'squareE');
junction(1,2410,1280,'teaLane');
link('square',node('speechSpot',1800,1216),12);
link(door('hq_granary','hq',1688,995),'squareW',18,[1668,1010],[1432,1010],[1432,1272]);
link('squareW',node('poster',1619,1166),10,[1619,1260],[1619,1200]);
link('schoolLane',node('schoolPoster',1038,1245),13);
junction(2,1920,1685,'quay');
junction(2,2245,1510,'barnW');
junction(2,2590,1510,'barnE');
junction(2,2622,1640,'farmTurn');
link('farmTurn',node('pigsty',2756,1824),15,[2614,1790],[2652,1810]);
for (let i=0;i<3;i++) {
  junction(i,606,[850,1280,1660][i],'west'+i);
  junction(i,3358,[1035,1280,1660][i],'east'+i);
  const row=rows[i].sort((a,b)=>ROAD_NODES[a].x-ROAD_NODES[b].x);
  for (let j=1;j<row.length;j++) {
    const prev=row[j-1], next=row[j], a=ROAD_NODES[prev], b=ROAD_NODES[next];
    if(i===0 && a.x<1600 && b.x>2000) link(prev,next,18,[1534,892],[1534,676],[2020,676],[2020,858]);
    else if(i===0 && a.x<1200 && b.x>1200) link(prev,next,20,[1200,892]);
    else if(next==='west2') link(prev,next,20,[495,1692],[560,1672]);
    else if(next==='barnW') link(prev,next,20,[2245,1652],[2245,1530]);
    else if(prev==='barnE') link(prev,next,20,[2570,1605]);
    else if(next==='east0') link(prev,next,18,[3180,862],[3358,862],[3358,985]);
    else link(prev,next,i===1?31:20,[(a.x+b.x)/2,(a.y+b.y)/2+4*Math.sin(a.x/68)]);
  }
}
link('west0','west1',21);
link('west1','west2',22);
link('west0',node('dam',642,638),19);
link('dam',node('slope',340,811),16,[515,711],[375,774]);
link('east0','east1',18);
link('east1','east2',18);
link('terraceTurn',node('terrace',3035,725),18);
link('east2',node('forestry',3598,1645),22,[3440,1680]);
link('square',node('squareS',1800,1415),24);
link('squareS','quay',24,[1800,1448],[1920,1460]);
link('quay',node('NE',1928,1794),52,[1940,1748]);
link('NE',node('SW',1619,1937),54,[1870,1824],[1740,1882],[1658,1919]);
link('SW',node('valley',1690,2250),52,[1570,1966],[1602,2016]);
link('valley',node('south',1715,WORLD_H),32,[1732,2420]);
link('valley',node('paddyW',1492,2220),17);
link('valley',node('paddyE',1990,2260),17);
link('dam',node('canal',1100,548),14,[820,611],[976,565]);
link('canal',ROAD_EDGES.find(e=>e.from==='door_home2')!.to,14,[892,585],[892,855]);
link('west1',node('slopeBank',611,1110),13);
link(ROAD_EDGES.find(e=>e.from==='door_home11')!.to,node('caneBank',3986,1250),14);
link('caneBank',node('caneTop',3988,1060),13,[3987,1150]);
link('caneBank',node('caneBend',3704,1374),16,[3920,1282],[3714,1306]);
link('caneBend',node('caneLower',3708,1550),15,[3690,1448],[3716,1506]);
link('caneLower','forestry',15,[3690,1640]);
link('SW',node('levee',1510,south(1510)+28),13,[1574,1962],[1546,south(1546)+34]);
export function visibleRoad(g:GameState,e:Edge) {
  if(e.from.startsWith('door_slot_')) return isNodeVisibleOnMap(g,e.from.slice(5) as MapNodeId);
  return e.to!=='schoolPoster' || (eraFlags(g).posters && isNodeVisibleOnMap(g,'slot_education'));
}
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
