import type { GameState, MapNodeId } from '../engine/types';
import { art } from './isoSprites';
import { DOOR_ANCHORS, activeMats, DRYING_MATS, ROAD_EDGES, ROAD_NODES, fields, north, roadPoints, eraFlags, plowing, meadow, wet, RIVERBANK_FESTIVAL, shed, buildings, bounds, pointInDryingMat, pointInCoveredMat, pigPenPoint, VEGETABLE_GARDENS, type VegetableGarden, type XY } from './isoWorld';
import { dimensions } from './spriteDimensions';

const graph = new Map<string, Map<string, XY[]>>();
for (const id of Object.keys(ROAD_NODES)) graph.set(id, new Map());
for (const edge of ROAD_EDGES) {
  const p = roadPoints(edge);
  graph.get(edge.from)!.set(edge.to, p.slice(1));
  graph.get(edge.to)!.set(edge.from, p.reverse().slice(1));
}
export function shortestPath(from: string, to: string) {
  const queue = [from],
    parent = new Map([[from, '']]);
  for (const id of queue) {
    if (id === to) {
      const path: XY[][] = [];
      for (let n = id; n !== from; n = parent.get(n)!) path.push(graph.get(parent.get(n)!)!.get(n)!);
      return path.reverse().flat();
    }
    for (const next of graph.get(id)!.keys())
      if (!parent.has(next)) {
        parent.set(next, id);
        queue.push(next);
      }
  }
  throw Error('Disconnected road: ' + from + ' to ' + to);
}

const homes = DOOR_ANCHORS.filter((d) => d.kind === 'house').map((d) => d.roadNodeId);
const hq = 'door_hq_granary',
  school = 'door_slot_education',
  clinic = 'door_slot_medical';
import {terraceAccess} from './isoWorld';
const plots: Record<string, number[]> = {
  paddyW: [17,18,19,20,21],
  paddyE: [22,23,24,25,26],
  slope: [8],
  slopeBank: [9,10,11,12],
  terrace: [0,1,2,3,4,5,6,7],
  caneBank: [13,14,15,16],
};
const sites: Partial<Record<MapNodeId, string>> = {
  water_reservoir: 'dam',
  water_canal: 'canal',
  team1_valley: 'paddyW',
  team2_slope: 'slopeBank',
  team3_terrace: 'terrace',
  team4_forestry: 'caneBank',
  hq_granary: 'square',
};
export type TeamId = 'team1' | 'team2' | 'team3' | 'team4';
export const TEAM_NODES: Record<TeamId, string[]> = {
  team1: ['paddyW', 'paddyE'],
  team2: ['slope', 'slopeBank'],
  team3: ['terrace'],
  team4: ['caneBank'],
};
type State = 'walk' | 'enter' | 'inside' | 'exit' | 'work' | 'return' | 'rest';
export type Agent = {
  role: string;
  x: number;
  y: number;
  speed: number;
  node: string;
  goal: string;
  state: State;
  timer: number;
  path: XY[];
  back: XY[];
  flip: boolean;
  row: number;
  phase: number;
  index: number;
  trips: number;
  home: string;
  site: boolean;
  delivery?: boolean;
  returningDelivery?: boolean;
  season: GameState['season'];
  weatherState: GameState['weatherState'];
  year: number;
  terraceRice?: boolean;
  mourning: boolean;
  climate?: NonNullable<GameState['political']>['climate'];
  breath: number;
  restPose: number;
  strip?: number;
  fieldWorker?: boolean;
  teamId?: TeamId;
  rainDuty?: boolean;
  gardenTarget?: VegetableGarden['id'];
  gathering?: boolean;
  festivalKind?: 'gong' | 'drum' | 'lantern' | 'clap' | 'militia' | 'tea' | 'seated_back' |
    'seated_cheer' | 'kid_cheer' | 'elder' | 'mingle' | 'zhiqing' | 'cadre_shed' | 'projectionist';
  carriesLantern?: boolean;
  mingleBox?: typeof RIVERBANK_FESTIVAL;
  outfit?: string;
  trail?: XY[];
  audienceTrip?: {
    guard: Agent;
    seat: XY;
    stage: 'approach' | 'listen' | 'disperse';
    resume: string;
  };
};
export const NON_HUMAN_ROLES = new Set([
  'chick', 'chicken', 'cat', 'dog', 'duck', 'swim', 'buffalo', 'pig', 'tractor', 'plow',
]);
export const isHumanAgent = (a: Agent) => !NON_HUMAN_ROLES.has(a.role);
export const isFieldWorker = (a: Agent) =>
  isHumanAgent(a) &&
  a.role !== 'crew' &&
  a.role !== 'builder' &&
  !a.site &&
  !a.delivery &&
  !a.returningDelivery &&
  Boolean(a.fieldWorker || plots[a.node] || plots[a.goal]);
export const V13_IDLE_SLOTS:Record<string,number> = {
  cadre:0, crew:1, pigkeeper:2, auntie:3, youngman:4, builder:5,
};
export const V14_WINTER_IDLE_SLOTS: Record<string, number> = {
  cadre: 0,
  elder: 1,
  grandma: 2,
  youth: 3,
  child_boy: 4,
  child_girl: 5,
  pigkeeper: 6,
  youngman: 7,
  auntie: 8,
};
export const V15_RAIN_IDLE_SLOTS: Record<string, number> = {
  rain_woman: 0,
  rain_carrier: 1,
  rain_cadre: 2,
  rain_doctor: 3,
};
export const IDLE_SLOTS: Record<string, [number, number]> = {
  farmer: [0, 0],
  woman: [0, 1],
  carrier: [0, 2],
  youth: [0, 3],
  elder: [0, 4],
  doctor: [0, 5],
  teacher: [0, 6],
  child_boy: [0, 7],
  child_girl: [2, 0],
  winter_male: [2, 1],
  winter_female: [2, 2],
  rain_cape: [2, 3],
  grandma: [2, 5],
};
export function audienceGroup(role: string) {
  if (role === 'elder' || role === 'grandma') return 'elder';
  if (role === 'youth') return 'youth';
  if (role === 'child_boy' || role === 'child_girl') return 'child';
  if (['farmer','woman','carrier','teacher','doctor','youngman','auntie','cadre'].includes(role)) return 'adult';
}
export const speaking = (a: Agent) => a.role === 'guard' && a.state === 'work' &&
  (a.node === 'speechSpot' || a.node === 'squareW');
const roadIds = new Map(Object.entries(ROAD_NODES).map(([id,n]) => [n.x+','+n.y,id]));
const seatOffsets: Record<string, XY[]> = {
  speechSpot: [[-18,35],[18,35],[0,55],[-34,68],[34,68]],
  squareW: [[-68,10],[-36,14],[32,14],[66,10]],
};
// Footprints of the stage, mast, posters, loudspeaker, stone table, school poster and well.
const obstacles = [[1800,1102,64,18],[1934,1104,40,13],[1656,1102,60,12],
  [1498,1104,32,12],[1568,1106,22,12],[2140,1106,22,12],[2056,1104,54,15],
  [2484,1385,54,31],[1038,1172,60,15],[1070,1050,44,17]];
export function onPlazaProp(x: number,y: number) {
  return obstacles.some(([cx,cy,w,h]) => Math.abs(x-cx)<=w && y>=cy-h && y<=cy+5);
}
function rowPoint(index: number, x: number, offset = 0): XY {
  const [a, b] = fields[index].edges(x);
  return [x, Math.min(b-4,Math.max(a+4,(a+b)/2+offset))];
}

const raining = (weather: GameState['weatherState']) => weather === 'monsoon_rain' || weather === 'typhoon_gust';
const workshop = 'door_slot_industry';
const idle = 'villager_idle_gather_s64';
type FestivalKind = NonNullable<Agent['festivalKind']>;
function stageFestival(flags: ReturnType<typeof eraFlags>, spawn: (role: string, x: number, y: number) => Agent) {
  const bank = flags.festivalVenue === 'riverbank';
  const winter = flags.festival === 'spring_festival' || flags.festival === 'national_day_cinema';
  const adults = winter ? ['winter_male','winter_female'] : ['farmer','woman','youth'];
  // Each walker owns a small convex patch. The entire patch (including corners)
  // is checked against scenery and water in verifySpatial, not just the endpoints.
  function group(kind: FestivalKind, points: XY[], lights = 0, walking = kind === 'mingle' || kind === 'lantern') {
    points.forEach(([x,y], i) => {
      // Fit the full walking patch between the two rows, including its seven-pixel excursion.
      if (!bank && kind!=='cadre_shed') y=1168+Math.round((y-1210)*1.12);
      const a = spawn(walking ? 'festival_mingle' : 'festival_static', x, y);
      a.festivalKind = kind;
      a.outfit = kind === 'kid_cheer' ? (i % 2 ? 'child_girl' : 'child_boy')
        : kind === 'elder' ? (i % 2 ? 'grandma' : 'elder')
        : kind === 'cadre_shed' ? (i === 0 ? 'cadre' : adults[i % adults.length])
        : kind === 'tea' ? 'doctor' : kind === 'militia' || kind === 'zhiqing' ? 'youth'
        : adults[i % adults.length];
      a.carriesLantern = i < lights;
      a.flip = bank ? kind === 'militia' : x > 1800;
      if (kind === 'militia') a.phase = 0;
      if (walking) {
        const dx = bank ? 9 : 16, dy = bank ? 4 : 7;
        a.mingleBox = { left:x-dx, right:x+dx, top:y-dy, bottom:y+dy };
      }
    });
  }
  if (bank) {
    for (const y of [1746,1792]) group('militia', [[2150,y],[2201,y],[2252,y]]);
    group('tea', [[2080,1748]]);
    group('elder', [[2052,1766],[2092,1766],[2072,1796],[2112,1796]]);
    group('kid_cheer', [[2028,1782],[2120,1761],[2046,1800],[2018,1764]], 2);
    group('clap', [[2018,1728],[2042,1728],[2084,1728],[2108,1728],[2168,1728],
      [2196,1728],[2022,1770],[2038,1786],[2092,1798],[2136,1786]]);
    group('mingle', [[2024,1746],[2044,1758],[2098,1748]], 3);
  } else if (flags.festival === 'national_day_cinema') {
    group('projectionist', [[1748,1315]]);
    for (const y of [1246,1267,1288,1329]) {
      // The lens and screen share x=1800. Keep a clear aisle on both sides.
      const xs = [1648,1688,1728,1862,1902,1942,1982];
      for (const [i,x] of xs.entries()) {
        const a = spawn('festival_static',x,y);
        a.festivalKind = y <= 1267 ? 'seated_back' : 'mingle';
        a.outfit = y <= 1267 && i === 0 ? (y === 1246 ? 'child_boy' : 'child_girl') : adults[(i+Math.floor(y/2))%2];
        a.carriesLantern = (i === 0 && y >= 1278) || (i === 6 && y === 1329);
        a.row = 1;
        a.flip = x > 1800;
      }
    }
  } else if (flags.famineQuiet) {
    group('elder', [[1670,1275],[1756,1280],[1856,1282],[1942,1273]]);
    group('mingle', [[1688,1301],[1798,1300],[1926,1300],[1680,1232],[1750,1238],[1856,1239],[1924,1231]], 3);
    group('mingle', [[1724,1307],[1762,1325],[1838,1323],[1880,1307],[1750,1210],[1860,1210],
      [1806,1247],[1670,1251],[1942,1251]], 0, false);
    group('kid_cheer', [[1768,1258],[1840,1258]]);
    group('cadre_shed', [[2338,1786],[2374,1794],[2410,1784]]);
  } else if (flags.festival === 'mid_autumn_harvest') {
    group('zhiqing', [[1680,1246],[1810,1231],[1930,1247]]);
    group('seated_cheer', [[1710,1293],[1802,1278],[1900,1293]]);
    group('elder', [[1674,1275],[1766,1271],[1840,1271],[1934,1275]]);
    group('lantern', [[1668,1210],[1934,1210],[1664,1325],[1924,1325]], 4);
    group('kid_cheer', [[1730,1240],[1878,1240],[1750,1315],[1852,1315]]);
    group('clap', [[1768,1217],[1846,1217],[1770,1293],[1860,1293]]);
    group('mingle', [[1718,1210],[1890,1210],[1664,1300],[1942,1300],[1806,1307],[1800,1331]]);
  } else {
    group('gong', [[1650,1301]]);
    group('drum', [[1698,1323]]);
    group('lantern', [[1668,1213],[1932,1213],[1668,1265],[1928,1326]], 4);
    group('elder', [[1710,1243],[1760,1245],[1844,1245],[1894,1243]]);
    group('kid_cheer', [[1700,1290],[1744,1304],[1790,1314],[1840,1307],[1894,1296]], 5);
    group('clap', [[1734,1210],[1798,1210],[1862,1210],[1760,1275],[1842,1276],[1938,1265]]);
    group('mingle', [[1666,1239],[1942,1239],[1800,1240],[1800,1279],[1736,1330],[1850,1331],[1940,1297],[1800,1331]]);
    // The nominal y=1778 is inside the shed sprite. Stand one pixel beyond its sill.
    if (flags.herderRelieved) group('cadre_shed', [[2348,shed.y+1],[2392,1788]]);
  }
}
export function drying(a: Agent) {
  return a.node === 'square' && a.season === 'autumn' && !raining(a.weatherState) &&
    !a.gathering && !a.site && (a.role === 'woman' || a.role === 'auntie');
}
export type RainAppearance = 'rain_cape' | 'rain_woman' | 'rain_carrier' | 'rain_cadre' | 'rain_doctor';
export function rainAppearance(role: string): RainAppearance | undefined {
  if (['farmer', 'builder', 'crew', 'youngman'].includes(role)) return 'rain_cape';
  if (['woman', 'auntie'].includes(role)) return 'rain_woman';
  if (['carrier', 'pigkeeper'].includes(role)) return 'rain_carrier';
  if (['cadre', 'youth'].includes(role)) return 'rain_cadre';
  if (role === 'doctor') return 'rain_doctor';
  return undefined;
}
export function winterAppearance(role: string) {
  if (role === 'winter_male' || role === 'winter_female' || role.endsWith('_winter')) return role;
  if (['farmer', 'carrier', 'crew', 'builder', 'teacher'].includes(role)) return 'winter_male';
  if (['woman', 'doctor'].includes(role)) return 'winter_female';
  if (role in V14_WINTER_IDLE_SLOTS) return role + '_winter';
  return role;
}
// A long stop is legal only if this same action supplies the rendered animation.
function action(a: Agent): [string, number, number] | undefined {
  const { role, node, season } = a;
  const water = ['dam', 'levee', 'canal'].includes(node);
  const field = Boolean(plots[node]) && season !== 'winter';
  const isRicePlot =
    node === 'paddyW' ||
    node === 'paddyE' ||
    node === 'slope' ||
    node === 'slopeBank' ||
    (node === 'terrace' && Boolean(a.terraceRice));
  const riceHarvest = field && season === 'autumn' && isRicePlot;
  const atGarden = Boolean(
    a.gardenTarget && VEGETABLE_GARDENS.some((gd) => gd.id === a.gardenTarget && gd.roadNode === node),
  );
  const rainAppear = raining(a.weatherState) ? rainAppearance(role) : undefined;
  const isWinter = !rainAppear && season === 'winter';
  if (rainAppear) {
    if (rainAppear === 'rain_cape') {
      if ((role === 'builder' || role === 'crew') && (water || a.site || node === 'terrace' || node === 'slopeBank'))
        return ['villager_winter_work_extra_v14_s64', 2, 3];
      if (role === 'farmer' && (water || node === 'quay' || node === 'paddyW' || node === 'paddyE'))
        return ['villager_winter_work_extra_v14_s64', 2, 3];
      return undefined;
    }
    if (rainAppear === 'rain_woman') {
      if (node === 'squareW' || node === 'squareE' || node === 'square' || atGarden)
        return ['villager_rain_work_v15_s64', 0, 4];
      return undefined;
    }
    if (rainAppear === 'rain_carrier') {
      if (node === hq || node === 'squareE' || node === 'squareW' || node === 'canal' || node === 'pigsty')
        return ['villager_rain_work_v15_s64', 1, 4];
      return undefined;
    }
    if (rainAppear === 'rain_cadre') {
      if (node === hq || node === 'squareW' || node === 'squareE' || node === 'dam' || node === 'canal' || node === 'pigsty' || node === school || node === workshop)
        return ['villager_rain_work_v15_s64', 2, 4];
      return undefined;
    }
    if (rainAppear === 'rain_doctor') {
      if (node === clinic || node === 'squareE')
        return ['villager_rain_work_v15_s64', 3, 4];
      return undefined;
    }
    return undefined;
  }
  if (isWinter) {
    if (role === 'pigkeeper' && node === 'pigsty')
      return ['villager_winter_work_extra_v14_s64', 0, 3];
    if (role === 'youth' && (water || node === school || node === workshop || node === 'poster'))
      return ['villager_winter_work_extra_v14_s64', 1, 3];
    if (role === 'carrier' || ((role === 'builder' || role === 'crew') && (water || a.site)))
      return ['villager_work_missing_v14_s64', 3, 4];
    return undefined;
  }
  if (atGarden) {
    if (role === 'auntie') return ['villager_work_garden_v15_s64', 1, 4];
    if (role === 'woman') return ['villager_work_garden_v15_s64', 2, 4];
    if (role === 'grandma') return ['villager_work_garden_v15_s64', 3, 4];
    if (role === 'elder') return ['villager_work_village_v15_s64', 0, 4];
    if (role === 'farmer') return ['villager_work_village_v15_s64', 2, 4];
  }
  if (role === 'auntie' && drying(a)) return ['villager_work_garden_v15_s64', 0, 4];
  if (drying(a)) return ['woman_work_farm_s64', 2, 3];
  if (role === 'cadre' && !node.startsWith('door_home'))
    return ['villager_work_village_v15_s64', 1, 4];
  if (role === 'doctor' && (node === 'squareE' || node === 'squareW' || node === 'teaLane' || node === clinic))
    return ['villager_work_village_v15_s64', 3, 4];
  if (role === 'pigkeeper' && node === 'pigsty')
    return ['pigkeeper_work_v12_s64', (a.trips + a.index) % 2, 3];
  if (role === 'pigkeeper' && field) return ['pigkeeper_work_v12_s64', 2, 3];
  if (role === 'crew' && (water || a.site))
    return ['villager_work_missing_v14_s64', 2, 4];
  if (role === 'builder' && (water || a.site))
    return ['builder_work_site_s64', node === 'dam' || a.site ? 0 : 1, 3];
  if (role === 'carrier') {
    if (riceHarvest && (a.fieldWorker || a.index % 2 === 0))
      return ['harvest_busy_v12_s64', 2, 3];
    return ['carrier_work_v8_s64', water || a.site || a.delivery ? 2 : node === hq || node === 'square' ? 0 : 1, 3];
  }
  if (role === 'youth' && (field || water || node === school || node === workshop || node === 'poster'))
    return ['villager_zhiqing_s64', field ? 0 : node === workshop ? 2 : 1, 3];
  if (role === 'auntie' && field)
    return riceHarvest
      ? ['villager_work_missing_v14_s64', 0, 4]
      : ['villager_work_garden_v15_s64', 1, 4];
  if (field && role === 'youngman')
    return ['villager_work_missing_v14_s64', 1, 4];
  if (field && role === 'woman') return ['woman_work_farm_s64', Number(riceHarvest), 3];
  if (field && role === 'farmer') {
    if (riceHarvest) {
      if (a.fieldWorker || a.index % 2 === 1)
        return ['harvest_busy_v12_s64', a.index % 2, 3];
      return ['farmer_work_hoe_s64', 2, 3];
    }
    if (isRicePlot)
      return ['farmer_work_hoe_s64', season === 'spring' ? 1 : a.index % 2, 3];
    return ['farmer_work_hoe_s64', 0, 3];
  }
}
const assemblySeats:XY[]=[[1662,1169],[1724,1178],[1781,1184],[1844,1181],[1910,1173],
  [1637,1209],[1699,1221],[1756,1230],[1830,1233],[1892,1226],[1956,1212]];
export function createVillage(g: GameState, seed = 61873, warmupTicks = 250) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = <T>(xs: T[]) => xs[Math.floor(random() * xs.length)];
  const flags=eraFlags(g), mud=plowing(g), mats=activeMats(g);
  const winter = g.season === 'winter',
    summer = g.season === 'summer',
    autumn = g.season === 'autumn';
  const rain = raining(g.weatherState);
  const typhoon = g.weatherState === 'typhoon_gust';
  const guardDay = !flags.festival && !rain && flags.guards && g.year >= 1966 && g.year <= 1968;
  const busy = !flags.festival && !winter && !rain;
  const reform = g.year >= 1979 && g.year <= 1983 && !winter;
  const built = (id: MapNodeId) => g.nodes[id].level > 0 && !g.nodes[id].underConstruction;
  const classes = built('slot_education') && !g.nodes.slot_education.pausedForDoubleRush;
  const jobs = rain ? [] : (Object.keys(g.nodes) as MapNodeId[])
    .filter((id) => g.nodes[id].underConstruction)
    .map((id) => sites[id] ?? 'door_' + id);
  const services = (['slot_industry', 'slot_militia', 'slot_medical'] as const)
    .filter(built)
    .map((id) => 'door_' + id);
  const farm = reform ? ['paddyW', 'slopeBank', 'terrace', 'caneBank', 'paddyE'] : summer
    ? ['paddyW', 'slopeBank', 'terrace', 'paddyE', 'slope', 'terrace']
    : autumn
      ? ['paddyW', 'terrace', 'caneBank', 'paddyE']
      : ['slope', 'paddyE', 'slopeBank', 'paddyW'];
  const agents: Agent[] = [];
  const add = (
    role: string,
    index: number,
    node: string,
    speed: number,
    x = ROAD_NODES[node]?.x,
    y = ROAD_NODES[node]?.y,
  ) => {
    const a: Agent = {
      role,
      index,
      node,
      goal: node,
      x,
      y,
      speed: role==='dog' ? 26 : speed * (0.91 + random() * 0.18) * (summer ? 1.18 : 1),
      season:g.season, restPose:index%4, gathering:flags.gathering,
      weatherState: g.weatherState, year: g.year, terraceRice: g.nodes.team3_terrace.level >= 2, mourning: flags.mourning, climate: g.political?.climate,
      breath: (agents.length * 1.297) % 3.4,
      home: homes[index % homes.length],
      phase: random() * 8,
      flip: false,
      row: 0,
      trips: 0,
      site: false,
      state: 'rest',
      timer: random() * 3,
      path: [],
      back: [],
    };
    agents.push(a);
    return a;
  };
  const patrol = rain ? ['dam', 'canal', 'levee', 'terrace', 'slopeBank'] : ['dam', 'canal', ...(winter ? ['terrace'] : [])];
  const selectGarden = (a: Agent, idx: number) => {
    const gd = VEGETABLE_GARDENS[idx % VEGETABLE_GARDENS.length];
    a.gardenTarget = gd.id;
    return gd.roadNode;
  };
  function destination(a: Agent) {
    const { role: r, node: n, index: i, trips: k } = a;
    if (rain) {
      if (!a.rainDuty) return a.home;
      if (r === 'crew' || r === 'builder') {
        const next = patrol[(i + k) % patrol.length];
        return next === n ? patrol[(i + k + 1) % patrol.length] : next;
      }
      if (r === 'cadre') {
        const route = [hq, 'squareW', 'dam', 'canal', 'pigsty'];
        const next = route[(k + i) % route.length];
        return next === n ? 'squareW' : next;
      }
      if (r === 'carrier') {
        const route = [hq, 'squareE', 'canal', 'valley'];
        const next = route[(k + i) % route.length];
        return next === n ? hq : next;
      }
      if (r === 'farmer') {
        const route = ['levee', 'quay', 'paddyW', 'paddyE'];
        const next = route[(k + i) % route.length];
        return next === n ? 'levee' : next;
      }
      if (r === 'woman' || r === 'auntie') {
        const stop = (k + i) % 6;
        if (stop === 3) return selectGarden(a, 0);
        if (stop === 4) return selectGarden(a, 1);
        const route = ['squareW', 'squareE', hq, 'squareW', 'squareE', a.home];
        const next = route[stop];
        return next === n ? (n === 'squareW' ? 'squareE' : 'squareW') : next;
      }
      if (r === 'pigkeeper') {
        const route = ['pigsty', hq, a.home];
        const next = route[(k + i) % route.length];
        return next === n ? 'pigsty' : next;
      }
      if (r === 'doctor') {
        const step = k % 3;
        if (step === 0) return clinic;
        if (step === 1) return homes[(10 + Math.floor(k / 3) * 7) % homes.length];
        return 'squareE';
      }
      if (r === 'youth') {
        const route = ['canal', hq, ...(classes ? [school] : []), ...(built('slot_industry') ? [workshop] : []), 'squareW'];
        const next = route[(k + i) % route.length];
        return next === n ? 'canal' : next;
      }
      return a.home;
    }
    if (r === 'crew' || r === 'builder') {
      if (jobs.length && (r === 'crew' ? i <= 4 : i === 0)) {
        if (n !== hq) return hq;
        a.site = true;
        return jobs[(i + Math.floor(k / 2)) % jobs.length];
      }
      if (winter || r === 'crew') return pick(patrol.filter((v) => v !== n));
    }
    if (guardDay && (r === 'child_girl' && i===5 || r==='woman' && i===20 || r==='farmer' && i===21)) {
      const errands = ['square','squareW','squareE','square',a.home];
      return errands[(k+i)%errands.length];
    }
    if (r === 'pigkeeper') {
      if (n !== 'pigsty') return 'pigsty';
      const forage = winter
        ? ['forestry', 'slope', a.home, 'square']
        : ['slope', 'slopeBank', 'caneBank', 'forestry', a.home];
      return forage[(k + i) % forage.length];
    }
    if (r === 'grandma') {
      if ((k + i) % 5 === 1) return selectGarden(a, k + i);
      const circuit = ['squareW', 'square', a.home, homes[(i + 3) % homes.length],
        ...(classes ? [school] : []), 'teaLane', ...(built('slot_medical') ? [clinic] : []), a.home];
      const next = circuit[(k + i) % circuit.length];
      return next === n ? 'square' : next;
    }
    if (r === 'cadre') {
      const inspect = winter
        ? [hq, 'square', 'pigsty', 'terrace', 'forestry', ...services, ...(classes ? [school] : []), a.home]
        : [hq, 'square', 'poster', 'pigsty', 'paddyW', 'slopeBank', 'terrace', 'caneBank', ...services, ...(classes ? [school] : [])];
      const next = inspect[(k + i * 2) % inspect.length];
      return next === n ? hq : next;
    }
    if (a.fieldWorker && !winter) {
      const teamNodes = a.teamId ? TEAM_NODES[a.teamId] : ['paddyW', 'paddyE', 'slope', 'slopeBank', 'terrace', 'caneBank'];
      if (plots[n] && k % 4 === 3) return autumn && r !== 'youngman' ? 'square' : hq;
      if (teamNodes.length === 1) return teamNodes[0];
      const next = teamNodes[(i + k) % teamNodes.length];
      return next === n ? teamNodes[(i + k + 1) % teamNodes.length] : next;
    }
    if (!a.fieldWorker && (r === 'youngman' || r === 'auntie' || ((r === 'farmer' || r === 'woman') && i >= 14))) {
      if (!winter && r !== 'youngman' && (k + i) % 6 === 0) return selectGarden(a, i + k);
      const villageRoute = [a.home, hq, 'square', 'teaLane', 'forestry', ...services, ...(classes ? [school] : [])];
      const next = villageRoute[(i + k) % villageRoute.length];
      return next === n ? (n === 'square' ? hq : 'square') : next;
    }
    if (r === 'elder') {
      if ((k + i) % 6 === 2) return selectGarden(a, i + k);
      const circuit = ['squareW','square',a.home,homes[i ^ 1],...(classes ? [school] : []),
        'teaLane','square',...(built('slot_medical') ? [clinic] : []),a.home];
      return circuit[(k+i)%circuit.length] === n ? 'speechSpot' : circuit[(k+i)%circuit.length];
    }
    if (r === 'youth') {
      if (guardDay && (k+i*2)%6<3) return ['square','poster','squareE'][(k+i*2)%6];
      const route = ['canal', ...(built('slot_industry') ? [workshop] : []), ...(winter ? [] : farm), classes ? school : 'poster'];
      return route[(i + k) % route.length];
    }
    if (r === 'doctor') {
      if (n === clinic) return k % 4 === 2 && !winter ? 'squareE' : homes[(10 + Math.floor(k / 2) * 7) % homes.length];
      return clinic;
    }
    if (r === 'teacher') return n === school ? pick(['square', graph.get(school)!.keys().next().value!, homes[8], homes[9]]) : school;
    if (r.startsWith('child')) {
      if (classes)
        return n === school
          ? pick([a.home, a.home, 'square', ...(!winter && i < 2 ? ['slopeBank'] : [])])
          : school;
      if (i < 2 && !winter && !plots[n]) return i ? 'slopeBank' : 'paddyW';
      return pick([a.home, 'square', pick(homes)].filter((v) => v !== n));
    }
    if (r === 'carrier' && n === hq && !winter) {
      const trip = Math.floor(k / 2);
      if (jobs.length && (i + trip) % 2 === 1) {
        a.delivery = true;
        return jobs[(i + Math.floor(trip / 2)) % jobs.length];
      }
      const loads = [...farm, 'square', 'canal'];
      const step = jobs.length ? Math.floor(trip / 2) : trip;
      const start = Math.floor(((((i + 1) % 3) + 1) * loads.length) / 3) - 1;
      const target = loads[(start + step) % loads.length];
      a.delivery = jobs.includes(target);
      return target;
    }
    if (winter)
      return pick(
        [a.home, homes[homes.indexOf(a.home) ^ 1], hq, 'square', ...services].filter((v) => v !== n),
      );
    if (r === 'carrier') return hq;
    if (r === 'builder') return pick([...services, 'dam', 'canal', hq, 'square'].filter((v) => v !== n));
    if (reform && (!autumn || n === 'square' || !plots[n])) {
      const route = built('slot_industry') ? [...farm, workshop] : farm;
      return route[(i + k) % route.length];
    }
    if (plots[n])
      return autumn ? 'square' : pick(summer ? [hq, ...farm.filter((v) => v !== n)] : [a.home, hq, 'square']);
    if (n === 'square' && autumn && random() < 0.55) return pick([hq, a.home, ...services]);
    return pick(farm);
  }
  function plan(a: Agent) {
    a.site = false;
    a.gardenTarget = undefined;
    a.returningDelivery = Boolean(a.delivery);
    a.delivery = false;
    a.goal = destination(a);
    if (
      busy &&
      !a.fieldWorker &&
      !a.site &&
      !a.delivery &&
      !a.gardenTarget &&
      a.role !== 'crew' &&
      a.role !== 'builder' &&
      a.role !== 'pigkeeper' &&
      !a.role.startsWith('child') &&
      plots[a.goal] &&
      !plots[a.node] &&
      agents.filter(isFieldWorker).length >= 44
    ) {
      const errands = [hq, 'square', 'teaLane', 'forestry', ...services, a.home].filter((v) => v !== a.node);
      a.goal = errands[(a.index + a.trips) % errands.length];
    }
    // Dedicated terrace/cane teams and consecutive garden tenders stay at their station across adjacent rounds
    // (unless the previous arrival was blocked and entered 'rest', in which case replan elsewhere).
    if (a.goal === a.node) {
      if (a.state !== 'rest' && ((a.fieldWorker && a.teamId && plots[a.node] && !winter && !rain) || a.gardenTarget)) {
        a.trips++;
        arrive(a);
        return;
      }
      a.gardenTarget = undefined;
      a.goal = a.node === hq ? a.home : hq;
    }
    a.trips++;
    a.path = shortestPath(a.node, a.goal);
    if (guardDay && audienceGroup(a.role)) a.trail = [[a.x,a.y]];
    a.state = 'walk';
  }
  function arrive(a: Agent) {
    a.node = a.goal;
    const n = a.node,
      { x, y } = ROAD_NODES[n];
    const outside =
      (a.role === 'carrier' && n === hq) ||
      (a.role === 'youth' && (n === school || n === workshop)) ||
      (rain && Boolean(a.rainDuty) && (n === hq || n === clinic || n === school || n === workshop));
    if (n.startsWith('door_') && !a.site && !a.delivery && !outside) {
      a.state = 'enter';
      a.timer = 0.5;
      return;
    }
    // Leave the graph only for the last few steps of an errand. Retrace to the same junction.
    const spur: XY[] = [[x, y]];
    const targetGarden = a.gardenTarget ? VEGETABLE_GARDENS.find((gd) => gd.id === a.gardenTarget && gd.roadNode === n) : undefined;
    if (targetGarden) {
      const spot = targetGarden.tendingSpots[(a.index + a.trips) % targetGarden.tendingSpots.length];
      spur.push(...targetGarden.approach, spot);
    } else if (plots[n] && !winter && !rain && !a.site && !a.delivery && a.role !== 'crew') {
      const pool = plots[n].filter((index) => !mud.has(fields[index]));
      if (pool.length) {
        const j = pool[(a.index + a.trips) % pool.length],
          f = fields[j],
          sign = n === 'paddyW' || n === 'slopeBank' ? -1 : 1;
        const start = n === 'slope' ? 340 : sign < 0 ? f.right - 22 : f.left + 24;
        const canalLevel = g.nodes.water_canal.level;
        const dryStep = ([x,y]: XY, [tx,ty]: XY) => {
          const samples = Math.max(1, Math.ceil(Math.hypot(tx-x,ty-y) / 4));
          for (let i = 1; i <= samples; i++)
            if (wet(x+(tx-x)*i/samples, y+(ty-y)*i/samples, canalLevel, 6)) return false;
          return true;
        };
        // Follow the switchbacks to the correct bench before leaving the road.
        if(n==='caneBank'){
          if(j===13) spur.push(...shortestPath(n,'caneTop'));
          if(j===14) spur.push([3986,1200]);
          if(j>=15) spur.push(...shortestPath(n,j===15?'caneBend':'caneLower'));
        }
        if(n==='slopeBank') {
          const [ea, eb] = f.edges(start);
          spur.push([576, y], [576, Math.round((ea + eb) / 2)]);
        }
        if(n==='terrace') spur.push(...terraceAccess(j).slice(1));
        const first = rowPoint(j, start);
        if (dryStep(spur[spur.length - 1], first)) {
          spur.push(first);
          const stepX = n === 'slope' ? 16 : 20;
          // Full-width plot coverage across shallow, middle, and far ends (no 28-step cap).
          const fullSteps = Math.max(4, Math.floor((f.right - f.left - 44) / stepX));
          const laneFrac = (((a.index * 37 + a.trips * 19) % 100) / 100 + random() * 0.16) % 1;
          const count = a.role.startsWith('child')
            ? 2
            : a.role === 'pigkeeper'
              ? Math.min(4, fullSteps)
              : Math.max(2, Math.min(fullSteps, Math.round(2 + laneFrac * (fullSteps - 2))));
          const offset = (random() - 0.5) * (n === 'terrace' ? 24 : 46);
          for (let i = 1; i <= count; i++) {
            const nx = start + sign * i * stepX;
            if (nx < f.left + 12 || nx > f.right - 12) break;
            const pt = rowPoint(j, nx, offset);
            if (!dryStep(spur[spur.length - 1], pt)) break;
            spur.push(pt);
          }
        }
      }
    } else if (n === 'pigsty') {
      if (a.role === 'pigkeeper') {
        // Step cleanly through the SW wooden gate onto the open dirt courtyard to the built-in stone trough.
        spur.push([2764, 1806], [2770, 1792], a.trips % 2 ? [2854, 1786] : [2848, 1792]);
      } else {
        spur.push([2744, 1824]);
      }
    } else if (a.role === 'elder' || a.role === 'grandma') {
      if (n === 'teaLane') spur.push([2420,1330],[2484+(a.index%2?26:-26),1348]);
      else if (n === 'squareW') spur.push([1515,1274],[1480,1278]);
      else spur.push([x + (a.index%2 ? 21 : -4), y+(n==='square'?4:22)]);
    } else if (n === 'poster') {
      spur.push([1619,1156]);
    } else if (n === 'squareW' || n === 'squareE') {
      const sx = x + (random() - 0.5) * 38;
      const sy = Math.max(1272, Math.min(1288, y + (random() - 0.5) * 10));
      if (!pointInDryingMat(sx, sy, 8) && !pointInCoveredMat(sx, sy, 8) && !onPlazaProp(sx, sy)) spur.push([sx, sy]);
      else spur.push([x, Math.max(1274, y)]);
    } else if (n === 'square') {
      if (drying(a) && mats.length) {
        const m = mats[(a.index + a.trips) % mats.length];
        const matX = Math.round(m.x + 20 + random() * (m.w - 40));
        const matY = Math.round(m.y + 12 + random() * (m.h - 20));
        spur.push([matX, y], [matX, matY]);
      } else {
        const dx = a.site ? (a.index - 2) * 42 : (random() * 2 - 1) * 152;
        const sx = x + dx, sy = y + (random() - 0.5) * 8;
        if (!rain || (!pointInCoveredMat(sx, sy, 8) && !pointInDryingMat(sx, sy, 8) && !onPlazaProp(sx, sy)))
          spur.push([sx, sy]);
      }
    } else if (rain && (n === 'paddyW' || n === 'paddyE' || n === 'terrace' || n === 'slopeBank' || n === clinic)) {
      if (n === 'paddyW') spur.push([x + 6 + random() * 14, y + 4 + random() * 10]);
      else if (n === 'paddyE') spur.push([x - 6 - random() * 14, y + 4 + random() * 10]);
      else if (n === 'terrace') spur.push([x + (random() - 0.5) * 24, y + 8 + random() * 10]);
      else if (n === 'slopeBank') spur.push([x - 4 - random() * 10, y + 6 + random() * 10]);
      else spur.push([x, y + 20]);
    } else {
      const spread = a.site ? 74 : 32;
      const dx = a.site ? ((a.index % 5) - 2) * 32 : (random() * 2 - 1) * spread;
      const dy =
        n === 'levee'
          ? 5
          : a.site
            ? 30 + (a.index % 2) * 15
            : 12 + random() * 19;
      if (a.site && n.startsWith('door_')) spur.push([x, y + 24]);
      if (n===hq) spur.push([x,1012],[x+dx,1016]);
      else if(n==='slopeBank') spur.push([x+Math.min(0,dx),y+dy]);
      else spur.push([x + dx, y + dy]);
    }
    if (spur.length === 1) {
      // No safe field entrance. Observe from the junction, then plan directly.
      a.state = 'rest';
      a.timer = 2 + random() * 1.5;
      return;
    }
    a.path = spur.slice(1);
    a.back = spur.slice(0, -1).reverse();
    a.state = 'walk';
  }
  function move(a: Agent, dt: number) {
    let d = dt * a.speed * (a.back.length && !a.audienceTrip ? 0.68 : 1);
    while (a.path.length) {
      const [x, y] = a.path[0],
        dx = x - a.x,
        dy = y - a.y,
        length = Math.hypot(dx, dy);
      if (length > d) {
        a.x += (dx * d) / length;
        a.y += (dy * d) / length;
        return;
      }
      a.x = x;
      a.y = y;
      if (guardDay && a.trail && !a.audienceTrip && !a.back.length && a.state==='walk') {
        if (roadIds.has(x+','+y)) a.trail.length=0;
        a.trail.push([x,y]);
      }
      a.path.shift();
      d -= length;
    }
  }
  function person(a: Agent, dt: number) {
    if (a.state === 'walk' || a.state === 'return') {
      move(a, dt);
      if (a.path.length) return;
      if (a.state === 'return') plan(a);
      else if (a.back.length) {
        a.state = 'work';
        if (a.gardenTarget) {
          const gd = VEGETABLE_GARDENS.find((v) => v.id === a.gardenTarget);
          if (gd) a.flip = gd.x < a.x;
        }
        const task = action(a);
        const inField = Boolean(plots[a.node]) && !winter && !rain && !a.site && !a.delivery && a.role !== 'pigkeeper';
        a.timer = !task
          ? 2 + random() * 2
          : task[0] === 'carrier_work_v8_s64' && task[1] === 1
            ? 2.5
            : inField
              ? 20 + random() * 14
              : a.gardenTarget && !rain
                ? 14 + random() * 10
                : (a.site ? 19 : reform ? 6 : 10) + random() * 7;
        // Raking time is proportional to the area turned by a single worker.
        if(drying(a)) a.timer*=DRYING_MATS[0].w*DRYING_MATS[0].h/(108*40);
      } else arrive(a);
      return;
    }
    if (rain && !a.rainDuty && a.state === 'inside' && a.node === a.home) return;
    a.timer -= dt;
    if (a.state === 'enter' || a.state === 'exit') {
      a.y =
        ROAD_NODES[a.node].y -
        12 * (a.state === 'enter' ? 1 - 2 * Math.max(0, a.timer) : 2 * Math.max(0, a.timer));
    }
    if (a.timer > 0) return;
    switch (a.state) {
      case 'work':
        a.path = a.back;
        a.back = [];
        a.state = 'return';
        break;
      case 'enter':
        a.state = 'inside';
        a.timer = rain && a.rainDuty ? 7 + random() * 6 : (3 + random() * (summer ? 3 : 8)) * (rain ? 10 : winter ? 3 : 1);
        break;
      case 'inside':
        a.state = 'exit';
        a.row = 0;
        a.flip = false;
        a.timer = 0.5;
        break;
      default:
        plan(a);
    }
  }
  if (flags.festival) stageFestival(flags, (role,x,y) => {
    const a = add(role, agents.length, '', 9, x, y);
    a.timer = 2.5 + random()*2.5;
    return a;
  });
  else for (let i = 0; i < (winter && guardDay ? 17 : 20); i++) {
    const role = i < 2 ? 'builder' : i < 7 ? 'carrier' : i % 2 ? 'woman' : 'farmer';
    const home = homes[i % homes.length];
    const onRainDuty =
      rain &&
      (i < 2 ||
        (role === 'carrier' && (i === 2 || i === 3 || (!typhoon && i === 4))) ||
        (role === 'farmer' && (i === 8 || (!typhoon && i === 10))) ||
        (role === 'woman' && (i === 7 || (!typhoon && i === 9))));
    const rainStart =
      i < 2
        ? ['dam', 'levee'][i]
        : role === 'carrier'
          ? [hq, 'squareE', 'canal'][i - 2]
          : role === 'farmer'
            ? i === 8
              ? 'levee'
              : 'quay'
            : i === 7
              ? 'squareW'
              : 'squareE';
    const node =
      i === 0 && jobs.length
        ? jobs[0]
        : onRainDuty
          ? rainStart
          : rain
            ? home
            : i < 2
              ? winter
                ? ['dam', 'terrace'][i]
                : 'square'
              : winter
                ? home
                : i < 7
                  ? i % 2
                    ? hq
                    : farm[i % farm.length]
                  : autumn && i < 11
                    ? 'square'
                    : i < 16
                      ? farm[i % farm.length]
                      : home;
    // Non-duty villagers head straight home to shelter in the rain.
    if (rain && !onRainDuty) {
      const lane = graph.get(home)!.keys().next().value!;
      plan(add(role, i, lane, 32));
      continue;
    }
    const a = add(role, i, node, role === 'builder' && i === 0 && jobs.length ? 36 : 32);
    a.rainDuty = onRainDuty;
    if (i === 0 && jobs.length) {
      a.site = true;
      arrive(a);
    } else if (node.startsWith('door_') && !(onRainDuty && node === hq)) {
      a.state = 'inside';
      a.timer = random() * (winter ? 32 : 10);
      if (node === hq) a.timer = 2 + (i - 3) * 4;
    } else arrive(a);
  }
  function emerge(role: string, i: number, node: string, speed: number) {
    const a = add(role, i, node, speed);
    a.state = 'inside';
    a.timer = rain ? 45 + random() * 44 : 1 + random() * 5;
    return a;
  }
  if (!flags.festival && g.youth.arrived) for (let i = 0; i < 2; i++) {
    if (rain && i === 0) {
      const a = add('youth', i, 'canal', 35);
      a.home = homes[8 + i];
      a.rainDuty = true;
      arrive(a);
    } else {
      emerge('youth', i, homes[8 + i], 35).home = homes[8 + i];
    }
  }
  if (!flags.festival) for (let i = 0; i < 5; i++) {
    const a = emerge(
      i % 2 ? 'child_girl' : 'child_boy',
      i,
      !rain && classes && i < 2 ? school : homes[[8, 9, 12, 0, 2][i]],
      43,
    );
    a.home = homes[[8, 9, 12, 0, 2][i]];
    if (rain || a.node === school) {
      a.state = 'inside';
      a.timer = rain ? 45 + random() * 44 : 4 + i * 5;
    }
  }
  if (!flags.festival && built('slot_education')) emerge('teacher', 0, rain ? homes[0] : school, 32);
  if (!flags.festival && built('slot_medical')) {
    if (rain) {
      const a = add('doctor', 0, 'squareE', 39);
      a.home = homes[1];
      a.rainDuty = true;
      arrive(a);
    } else {
      emerge('doctor', 0, clinic, 39).home = homes[1];
    }
  }
  if (!flags.festival) for (const [i,home] of [9,10,8].entries()) {
    const a = emerge('elder',home,homes[home],22+i);
    a.speed = 22+i;
    if (rain) {
      a.node = graph.get(a.home)!.keys().next().value!;
      Object.assign(a, ROAD_NODES[a.node]);
      plan(a);
    }
  }
  // Permanent V12 diverse village roles (present across all non-festival seasons).
  if (!flags.festival) {
    const shelterInRain = (role: string, idx: number, homeIdx: number, speed: number, startNode: string, fieldWork = false, onRainDuty = false) => {
      const home = homes[homeIdx % homes.length];
      if (rain && !onRainDuty) {
        const lane = graph.get(home)!.keys().next().value!;
        const a = add(role, idx, lane, speed);
        a.home = home;
        plan(a);
        return a;
      }
      const a = add(role, idx, startNode, speed);
      a.home = home;
      a.fieldWorker = !rain && fieldWork;
      a.rainDuty = rain && onRainDuty;
      if (startNode.startsWith('door_') && !(a.rainDuty && startNode === hq)) {
        a.state = 'inside';
        a.timer = 1 + random() * (winter ? 14 : 6);
      } else arrive(a);
      return a;
    };
    const trimForGatheringJob = busy && flags.gathering && jobs.length > 0;
    for (const [i, hIdx] of (trimForGatheringJob ? [11] : [11, 13]).entries()) {
      const start = winter ? homes[hIdx] : i === 0 ? VEGETABLE_GARDENS[1].roadNode : 'square';
      const a = shelterInRain('grandma', i, hIdx, 21 + i, start);
      a.speed = 21 + i;
      if (busy && i === 0) {
        a.gardenTarget = VEGETABLE_GARDENS[1].id;
        arrive(a);
      }
    }
    for (let i = 0; i < 3; i++) {
      const start = winter ? homes[14 + i] : i === 0 ? 'terrace' : i === 1 ? 'square' : hq;
      shelterInRain('youngman', i, 14 + i, 36 + i, start, !winter && i === 0);
    }
    for (let i = 0; i < 3; i++) {
      const auntieRain = rain && !typhoon && i === 0;
      const start = auntieRain
        ? 'squareW'
        : winter
          ? homes[3 + i]
          : i === 0
            ? 'caneBank'
            : i === 1
              ? (autumn ? 'square' : VEGETABLE_GARDENS[0].roadNode)
              : 'teaLane';
      const a = shelterInRain('auntie', i, 3 + i, 32 + i, start, !winter && i === 0, auntieRain);
      if (busy && !autumn && i === 1) {
        a.gardenTarget = VEGETABLE_GARDENS[0].id;
        arrive(a);
      }
    }
    for (let i = 0; i < (trimForGatheringJob ? 1 : 2); i++) {
      const cadreRain = rain && i === 0;
      shelterInRain('cadre', i, 6 + i, 33 + i, cadreRain ? 'squareW' : i === 0 ? hq : 'square', false, cadreRain);
    }
    // Dedicated collective pig farm keeper cycling between slopes/gardens and the pigsty trough (tends in rain too).
    shelterInRain('pigkeeper', 0, 16, 31, 'pigsty', false, rain);
  }
  const reserve = g.currentPlan.reservePoolRatio >= 5 || g.nodes.water_canal.durability < 85;
  const patrolCount = !jobs.length && (rain || winter || reserve) ? (rain ? 4 : 2) : 0;
  if (!flags.festival) for (let i = 0; i < (jobs.length ? 4 : 0) + patrolCount; i++) {
    const assigned = jobs.length > 0 && i < 4;
    const node = assigned ? (i === 3 ? hq : jobs[i % jobs.length]) : patrol[i % patrol.length];
    const a = add('crew', i + 1, node, 36);
    a.rainDuty = rain;
    if (node !== hq) {
      a.site = assigned;
      arrive(a);
    } else {
      a.state = 'inside';
      a.timer = 4;
    }
  }
  // Small territories use independent waypoints, with the chicks following the hen's trailing side.
  const yards: XY[] = [
    [1260, 1290],
    [1910, 1520],
    [2280, 1290],
    [1740, 1280],
  ];
  for (let i = 0; i < 3; i++) {
    const [x, y] = yards[i];
    add('chicken', i, '', 19, x, y);
    add('cat', i, '', 17, x + 65, y + 8);
    if (i < 2) add('dog', i, '', 26, x + 130, 1280);
  }
  const hen = agents.find((a) => a.role === 'chicken')!;
  for (let i = 0; i < 2; i++) add('chick', i, '', 25, hen.x - 18 - i * 13, hen.y + 7);
  // 5 collective black-and-white pigs roaming, foraging, and napping strictly inside the pigsty pen.
  const pigStarts: [number, number][] = [
    [0.18, 0.25], [0.42, 0.68], [0.64, 0.28], [0.80, 0.62], [0.32, 0.48],
  ];
  for (let i = 0; i < 5; i++) {
    const [px, py] = pigPenPoint(pigStarts[i][0], pigStarts[i][1]);
    const pig = add('pig', i, '', 12, px, py);
    pig.restPose = i % 4;
  }
  for (let i = 0; i < 5; i++) {
    const x = i < 3 ? 2430 + i * 41 : 2000 + (i - 3) * 42;
    add(i < 3 ? 'swim' : 'duck', i, '', i < 3 ? 15 : 18, x, north(x) + (i < 3 ? 25 : -17));
  }
  const grazing = Math.min(g.season==='spring'?1:2,g.livestock.oxenHealthy);
  function pasture(i:number,boy:boolean):XY {
    if (flags.festivalVenue === 'riverbank') return [1850+i*64+random()*8,1730+random()*12];
    return [meadow.left+44+i*84+(random()-.5)*36, (boy?1729:1773)+(random()-.5)*24];
  }
  for(let i=0;i<grazing;i++){
    add('buffalo',i,'',7,...pasture(i,false));
    if (!rain && !flags.festival) add('herdboy',i,'',18,...pasture(i,true));
  }
  if (!rain && !flags.festival) for(const f of mud){
    const j=fields.indexOf(f);
    add(j===23?'tractor':'plow',j,'',j===23?31:16,...rowPoint(j,(f.left+f.right)/2)).strip=j;
  }
  const depot=built('slot_industry')?workshop:'west2';
  const haul=flags.gathering?['valley','SW',depot]:['valley','SW','NE','quay','square',depot];
  if(!flags.festival && !rain && !flags.mourning && g.season!=='spring' && g.industrialEra>=3 && !g.disposalAct5.landSplitSigned)
    for(let i=0;i<Math.min(2,g.machinery.handTractors+(g.machinery.mediumTractors??0));i++)
      add('tractor',i,i?haul[haul.length-1]:haul[0],40);
  const stops=['speechSpot','poster',...(flags.posters && built('slot_education')?['schoolPoster']:['squareW'])];
  if (guardDay && !winter) {
    // Residents running short errands stay available even during the field rush.
    emerge('child_girl',5,homes[9],42).home=homes[9];
    emerge('woman',20,homes[10],32).home=homes[10];
    emerge('farmer',21,homes[9],33).home=homes[9];
  }
  if(guardDay) for(let i=0;i<3;i++){
    const a=add('guard',i,stops[i],34);
    a.timer=16+random()*6;
    a.state=a.node==='speechSpot' ? 'rest' : 'work';
    if (a.node==='squareW') {
      a.goal='speechSpot';
      a.state='walk';
      a.path=shortestPath(a.node,a.goal);
    }
  }
  const surgeRoles = ['farmer', 'woman', 'youngman', 'auntie'];
  const canReassign = (a: Agent) => !a.fieldWorker &&
    (surgeRoles.includes(a.role) || (a.role === 'carrier' && a.index >= 5)) &&
    !a.site && !a.delivery && !drying(a) && !a.gardenTarget && a.index < 20;
  // Reserve enough space for 38 dedicated production-team workers even when assembly coincides with construction.
  const dedicated = agents.filter(a => a.fieldWorker).length;
  const targetDedicated = 38;
  const reserveFields = busy ? Math.max(0, targetDedicated - dedicated - agents.filter(canReassign).length) : 0;
  const capacity=(busy ? 85 : 50) - agents.filter(isHumanAgent).length - reserveFields;
  // Draw on residents already in the village when construction and harvest coincide.
  // Preserve field crews, delivery routes and the residents following the guards.
  let audienceCount=Math.min(flags.mourning ? 9 : assemblySeats.length,capacity);
  if(flags.assembly&&!flags.festival&&!rain){
    for(const role of ['grandma','cadre','builder','child_boy','child_girl','auntie','youngman','auntie','youngman']){
      if(audienceCount>=assemblySeats.length) break;
      const i=agents.findIndex(a=>a.role===role&&!a.fieldWorker&&!a.delivery&&!a.site&&a.index!==5);
      if(i>=0){ agents.splice(i,1); audienceCount++; }
    }
  }
  if(flags.memorialScene || flags.nightDebate || flags.finalAssembly) {
    // Keep the east-west lane and central aisle open. Only livestock remain outside the ranks.
    const animals=agents.filter(a=>['pig','buffalo','chicken','chick','duck'].includes(a.role));
    agents.splice(0,agents.length,...animals);
    for(const a of animals) a.speed*=0.25;
    let index=0;
    if(flags.finalAssembly){
      for(const [i,outfit] of ['cadre','elder','woman','youngman'].entries()){
        const a=add('debate_speaker',index++,'',0,1716+i*56,1166);
        a.outfit=outfit; a.row=0; a.flip=i>1;
      }
      const outfits=['farmer','woman','youth','carrier','teacher','auntie','builder','child_girl','child_boy','doctor'];
      for(const [r,yBase] of [1228,1294,1360,1426].entries()) for(let i=0;i<9;i++){
        const h1 = Math.sin((r * 17 + i * 31 + 7) * 12.9898) * 43758.5453;
        const h2 = Math.sin((r * 29 + i * 13 + 3) * 78.233) * 43758.5453;
        const jx = Math.round(((h1 - Math.floor(h1)) * 2 - 1) * 8);
        const jy = Math.round(((h2 - Math.floor(h2)) * 2 - 1) * 4);
        const ax = 1538 + i * 62 + 24 * (r % 2) + jx;
        const ay = Math.max(r === 0 ? 1224 : yBase - 4, Math.min(1432, yBase + jy));
        const a=add('debate_listener',index++,'',0,ax,ay);
        a.outfit=r===0 ? (i%2?'grandma':'elder') : outfits[(i+r*3)%outfits.length];
        a.row=1; a.flip=a.x>1800;
      }
    } else if(flags.nightDebate){
      for(const side of [-1,1]){
        const speaker=add('debate_speaker',index++,'',0,1800+side*28,1166);
        speaker.row=0;
        speaker.flip=side>0;
      }
      for(const [y,offsets] of [[1210,[82,134,186,238]],[1320,[52,104,156,208,260]],[1386,[64,116,168,220]]] as const){
        for(const dx of offsets)for(const side of [-1,1]){
          const a=add('debate_listener',index++,'',0,1800+side*dx,y);
          a.flip=side>0;
          a.row=1;
        }
      }
    } else for(const [y,offsets] of [[1200,[48,90,132,256,298]],[1320,[42,84,126,168,210,252,294]],
      [1398,[42,84,126,168,210,252,294]]] as const) {
      for(const side of [-1,1]) for(const dx of offsets) {
        const a=add('mourner',index++,'',0,1800+side*dx,y);
        a.row=Number(y!==1200 || dx<202);
        a.flip=side>0;
        a.restPose=(a.index+Math.floor(a.index/7))%4;
      }
    }
    return {agents,step(dt:number){
      for(const a of animals){
        const {x,y}=a;
        roam(a,dt);
        if(a.x!==x||a.y!==y){
          a.flip=a.x<x;
          a.row=Number(a.y<y);
          a.phase+=dt*a.speed/4;
        }
      }
    }};
  }
  if(!flags.festival && flags.gathering && (!rain || flags.mourning)) for(let i=0;i<audienceCount;i++){
    const role=flags.mourning?'mourner':'audience';
    const a=flags.mourning
      ? add(role,i,'',0,1518+i*66,1248)
      : add(role,i,'',0,...assemblySeats[i]);
    if(!flags.mourning){
      a.row=1;
      a.outfit=['farmer','woman','elder','youngman','auntie','teacher','youth','grandma','cadre','doctor','pigkeeper'][i];
    }
    if(flags.mourning) a.row=Number(i!==0 && i!==4);
    a.flip=a.x>(flags.mourning ? 1926 : 1840);
  }
  // V15 busy-season agricultural surge: bring clear spring/summer/autumn villages to 72-86 humans
  // with 36-40 dedicated production-team workers locked to their team's fields for full-width coverage.
  if (busy) {
    // Home-team roster: Team 1 (15), Team 3 (10), Team 2 (7), Team 4 (6) = 38 dedicated workers.
    const teamRoster: TeamId[] = [
      ...Array<TeamId>(15).fill('team1'),
      ...Array<TeamId>(10).fill('team3'),
      ...Array<TeamId>(7).fill('team2'),
      ...Array<TeamId>(6).fill('team4'),
    ];
    const teamCounts: Record<TeamId, number> = { team1: 0, team2: 0, team3: 0, team4: 0 };
    const nextTeam = (): TeamId => {
      const quotas: [TeamId, number][] = [['team1', 15], ['team3', 10], ['team2', 7], ['team4', 6]];
      for (const [tid, q] of quotas) if (teamCounts[tid] < q) return tid;
      return 'team1';
    };
    const assignTeam = (a: Agent, preferred?: TeamId) => {
      const quotas: Record<TeamId, number> = { team1: 15, team2: 7, team3: 10, team4: 6 };
      const tid = preferred && teamCounts[preferred] < quotas[preferred] ? preferred : nextTeam();
      a.fieldWorker = true;
      a.teamId = tid;
      teamCounts[tid]++;
      return tid;
    };
    // Assign pre-existing dedicated field workers to their current plot's team.
    for (const a of agents) {
      if (!a.fieldWorker) continue;
      const pref: TeamId | undefined =
        a.node === 'paddyW' || a.node === 'paddyE' ? 'team1'
          : a.node === 'slope' || a.node === 'slopeBank' ? 'team2'
            : a.node === 'terrace' ? 'team3'
              : a.node === 'caneBank' ? 'team4' : undefined;
      assignTeam(a, pref);
    }
    let activeFields = agents.filter((a) => a.fieldWorker).length;
    for (const a of agents) {
      if (activeFields >= teamRoster.length) break;
      if (canReassign(a) && plots[a.node] && (a.role === 'farmer' || a.role === 'woman')) {
        const pref: TeamId | undefined =
          a.node === 'paddyW' || a.node === 'paddyE' ? 'team1'
            : a.node === 'slope' || a.node === 'slopeBank' ? 'team2'
              : a.node === 'terrace' ? 'team3'
                : a.node === 'caneBank' ? 'team4' : undefined;
        assignTeam(a, pref);
        activeFields++;
      }
    }
    const villageNodes = ['square', hq, 'teaLane', 'forestry', 'squareW', 'squareE'];
    const currentHumans = agents.filter(isHumanAgent).length;
    const minHumans = 74;
    const maxHumans = 85;
    const neededFields = Math.max(0, teamRoster.length - activeFields);
    const surgeCount = Math.max(0, Math.min(maxHumans - currentHumans, Math.max(neededFields, minHumans - currentHumans)));
    for (let i = 0; i < surgeCount; i++) {
      const role = surgeRoles[i % surgeRoles.length];
      const assignField = activeFields < teamRoster.length;
      if (assignField) {
        const tid = nextTeam();
        const tNodes = TEAM_NODES[tid];
        const startNode = tNodes[teamCounts[tid] % tNodes.length];
        const a = add(role, 30 + i, startNode, role === 'youngman' ? 37 : 33);
        a.home = homes[(i * 3 + 2) % homes.length];
        assignTeam(a, tid);
        activeFields++;
        arrive(a);
      } else {
        const startNode = villageNodes[i % villageNodes.length];
        const a = add(role, 30 + i, startNode, role === 'youngman' ? 37 : 33);
        a.home = homes[(i * 3 + 2) % homes.length];
        if (i === surgeCount - 1 && (role === 'woman' || role === 'farmer')) {
          a.node = VEGETABLE_GARDENS[2].roadNode;
          a.goal = a.node;
          Object.assign(a, ROAD_NODES[a.node]);
          a.gardenTarget = VEGETABLE_GARDENS[2].id;
        }
        arrive(a);
      }
    }
    if (activeFields < 36) {
      // Prefer non-carrier residents already at a plot so base carriers #2..#4 always keep hauling HQ/deliveries/canal.
      const candidates = agents.filter(canReassign).sort((a, b) =>
        Number(a.role === 'carrier') - Number(b.role === 'carrier') || Number(!!plots[b.node]) - Number(!!plots[a.node]));
      for (const a of candidates) {
        if (activeFields >= 36) break;
        const tid = assignTeam(a);
        const startNode = TEAM_NODES[tid][teamCounts[tid] % TEAM_NODES[tid].length];
        if (!plots[a.node]) {
          a.node = startNode;
          a.goal = startNode;
          Object.assign(a, ROAD_NODES[startNode]);
          arrive(a);
        }
        activeFields++;
      }
    }
  }
  function commute(a:Agent,dt:number){
    if(a.path.length){
      let stepDt = dt;
      if (a.role === 'tractor') {
        const [tx, ty] = a.path[0];
        const hLen = Math.hypot(tx - a.x, ty - a.y) || 1;
        const hx = (tx - a.x) / hLen, hy = (ty - a.y) / hLen;
        for (const b of agents) {
          if (b === a || b.role !== 'tractor' || !b.node) continue;
          const rx = b.x - a.x, ry = b.y - a.y, dist = Math.hypot(rx, ry);
          if (dist >= 115) continue;
          const ahead = rx * hx + ry * hy;
          if (ahead <= 0) continue;
          let sameDir = b.goal === a.goal;
          if (!sameDir && b.path.length) {
            const [btx, bty] = b.path[0];
            const bLen = Math.hypot(btx - b.x, bty - b.y) || 1;
            sameDir = ((btx - b.x) / bLen) * hx + ((bty - b.y) / bLen) * hy > 0.25;
          }
          if (sameDir) {
            const minScale = b.path.length ? 0.12 : 0;
            const ratio = dist <= 88 ? minScale : (dist - 88) / (115 - 88);
            stepDt = Math.min(stepDt, dt * Math.max(minScale, Math.min(1, ratio)));
          }
        }
      }
      if (stepDt > 0) move(a, stepDt);
      if(a.path.length) return;
      a.node=a.goal;
      // One address at a time. Pass an occupied stop and continue on patrol.
      if (a.role==='guard' && guards.some(b => b!==a && b.state==='work' &&
          (b.node===a.node || speaking(b) && seatOffsets[a.node]))) {
        a.goal=stops[(stops.indexOf(a.node)+1)%stops.length];
        a.path=shortestPath(a.node,a.goal);
        return;
      }
      a.state=a.role==='guard' && seatOffsets[a.node] ? 'rest' : 'work';
      a.timer=a.role==='guard'?16+random()*6:3;
      return;
    }
    a.timer-=dt;
    if(a.timer>0) return;
    if(a.role==='guard'){
      a.goal=stops[(stops.indexOf(a.node)+1)%stops.length];
      a.path=shortestPath(a.node,a.goal);
    } else {
      const route=a.node==='valley'?haul:haul.slice().reverse();
      a.goal=route[route.length-1];
      a.path=route.slice(1).flatMap((to,i)=>shortestPath(route[i],to));
    }
    a.state='walk';
  }
  const guards = agents.filter(a => a.role === 'guard');
  const boxes = guards.length ? buildings(g).map(b => {
    const [width,height] = dimensions[b.key];
    return bounds(b,{[b.key]:{width,height}});
  }) : [];
  function safeRoute(a: Agent, path: XY[]) {
    let {x,y} = a;
    for (const [tx,ty] of path) {
      const steps = Math.ceil(Math.hypot(tx-x,ty-y)/2);
      for (let j=0;j<=steps;j++) {
        const u=j/(steps||1), px=x+(tx-x)*u, py=y+(ty-y)*u;
        if (pointInDryingMat(px,py) || onPlazaProp(px,py) ||
            wet(px,py,g.nodes.water_canal.level,4) ||
            boxes.some(b => px>=b.l && px<=b.r && py>=b.t && py<=b.b)) return false;
      }
      x=tx; y=ty;
    }
    return true;
  }
  // Finish the current road segment, preserving its bends. Never snap a walker
  // back to a stale node (which may be on the opposite side of the river).
  function approach(a: Agent, guard: Agent) {
    const path: XY[] = [];
    let junction = a.node;
    if (a.state === 'walk' || a.state === 'return') {
      for (const pt of a.path) {
        path.push(pt);
        const id = roadIds.get(pt.join(','));
        if (id) { junction=id; break; }
      }
      if (a.back.length) path.push(...a.back);
    } else path.push(...a.back);
    path.push(...shortestPath(junction,guard.node));
    if (a.state==='walk' && !a.back.length && a.trail?.length) {
      const last=roadIds.get(a.trail[0].join(','));
      if (last) {
        const reverse=[...a.trail].reverse().concat(shortestPath(last,guard.node));
        if (distanceFrom(a,reverse)<distanceFrom(a,path)) return reverse;
      }
    }
    return path;
  }
  function distanceFrom({x,y}:Agent,path:XY[]) {
    let distance=0;
    for (const [u,v] of path) { distance+=Math.hypot(x-u,y-v); x=u; y=v; }
    return distance;
  }
  function recruit(guard: Agent, opening=false) {
    const group = agents.filter(a => a.audienceTrip?.guard === guard && a.audienceTrip.stage !== 'disperse');
    const taken = agents.flatMap(a => a.audienceTrip ? [a.audienceTrip.seat] : []);
    const seats = seatOffsets[guard.node].map(([dx,dy]): XY => [guard.x+dx,guard.y+dy])
      .filter(([x,y]) => taken.every(([u,v]) => Math.hypot(x-u,y-v)>=22) && safeRoute(guard,[[x,y]]));
    if (!seats.length || guard.timer<2) return false;
    const represented = new Set<string | undefined>(group.map(a => audienceGroup(a.role)));
    const capacity=seats.length;
    const pool = [];
    for (const a of agents) {
      const kind=audienceGroup(a.role);
      if (!kind || a.audienceTrip || a.site || a.delivery || a.fieldWorker || a.strip!==undefined ||
          ((drying(a) || a.gardenTarget) && (a.state==='work' || a.back.length>0)) ||
          !['walk','work','return','rest'].includes(a.state) || plots[a.goal] ||
          (plots[a.node] && a.state!=='walk') || Math.hypot(a.x-guard.x,a.y-guard.y)>a.speed*guard.timer) continue;
      const path = approach(a,guard);
      const distance=distanceFrom(a,path);
      if ((distance+78)/a.speed+1<guard.timer && safeRoute(a,path)) pool.push({a,kind,path,distance});
    }
    if (opening && (pool.length<3 || seats.length<3)) return false;
    while (seats.length && pool.length) {
      pool.sort((a,b) => Number(represented.has(a.kind))-Number(represented.has(b.kind)) || a.distance-b.distance);
      // Keep the last place open during the first part of the speech for
      // someone from a missing generation finishing an errand nearby.
      if (seats.length===1 && group.length+capacity>=4 && guard.timer>9 &&
          represented.size<(g.youth.arrived ? 4 : 3) && represented.has(pool[0].kind)) break;
      const {a,kind,path}=pool.shift()!;
      const seat=seats.shift()!;
      represented.add(kind);
      const resume = a.state==='walk' && !a.back.length ? a.goal : '';
      if (!resume) a.gardenTarget = undefined;
      a.audienceTrip={guard,seat,stage:'approach',resume};
      a.path=[...path,seat];
      a.back=[[guard.x,guard.y]];
      a.goal=guard.node;
      a.state='walk';
    }
    return true;
  }
  function attend(a: Agent,dt: number) {
    const trip=a.audienceTrip!;
    if (trip.stage==='approach' && !a.path.length) {
      trip.stage='listen';
    } else if (trip.stage==='approach') {
      move(a,dt);
      if (!a.path.length) {
        a.node=a.goal;
        a.state='rest';
      }
    } else if (trip.stage==='disperse') {
      move(a,dt);
      if (a.path.length) return;
      a.node=a.goal;
      delete a.audienceTrip;
      if (trip.resume && trip.resume!==a.node) {
        a.goal=trip.resume;
        a.trail=[[a.x,a.y]];
        a.path=shortestPath(a.node,a.goal);
        a.state='walk';
      } else plan(a);
    }
  }
  let recruitmentDelay=0;
  function updateAudience(dt:number) {
    for (const a of agents) {
      const trip=a.audienceTrip;
      if (!trip || trip.stage==='disperse') continue;
      const guard=trip.guard;
      if (!speaking(guard)) {
        // If interrupted en route, finish only the approach to the junction.
        a.path=a.path.length>1 ? a.path.slice(0,-1) : a.back;
        a.back=[];
        a.state='return';
        trip.stage='disperse';
      } else if (trip.stage==='listen') {
        a.flip=guard.x<a.x;
        a.row=Number(guard.y<a.y);
      }
    }
    // A patrol can pass an empty square. Only start when three residents
    // can actually reach the speaker before the end of the address.
    for (const guard of guards) if (guard.state==='rest' && seatOffsets[guard.node]) {
      if (!guards.some(speaking) && recruit(guard,true)) {
        guard.state='work';
      } else {
        guard.goal=stops[(stops.indexOf(guard.node)+1)%stops.length];
        guard.path=shortestPath(guard.node,guard.goal);
        guard.state='walk';
      }
    }
    recruitmentDelay-=dt;
    if (recruitmentDelay<=0) {
      for (const guard of guards) if (speaking(guard)) recruit(guard);
      recruitmentDelay=.45;
    }
  }
  function roam(a: Agent, dt: number) {
    const { role: r, index: i } = a;
    if (a.path.length) {
      move(a, dt);
      if (a.path.length) return;
      a.state = 'rest';
      if(r==='dog'||r==='herdboy'||r==='buffalo'||r==='pig') a.restPose=Math.floor(random()*4);
      a.timer =
        r === 'dog'
          ? 2 + random() * 2
          : r === 'pig'
            ? 2.5 + random() * 3
            : r === 'cat'
              ? 2 + random() * 2
              : r === 'swim'
                ? 0.2
                : r === 'chick'
                  ? 0.35
                  : r === 'buffalo' || r==='herdboy'
                    ? 2 + random() * 2
                    : 0.6 + random() * 2;
    }
    a.timer -= dt;
    if (a.timer > 0) return;
    a.state = 'walk';
    const jitter = () => random() * 2 - 1;
    if (r === 'pig') {
      a.path = [pigPenPoint(0.08 + random() * 0.84, 0.08 + random() * 0.84)];
    } else if (r === 'swim' || r === 'duck') {
      const x = (r === 'swim' ? 2430 : 1910) + i * 45 + jitter() * (r === 'swim' ? 60 : 32);
      a.path = [[x, north(x) + (r === 'swim' ? 24 + jitter() * 8 : -17 + jitter() * 7)]];
    } else if (r === 'chick') {
      a.path = [
        [hen.x + (hen.flip ? 1 : -1) * (14 + i * 11) + jitter() * 6, hen.y + 6 + i * 6 + jitter() * 4],
      ];
    } else if (r==='buffalo'||r==='herdboy') {
      a.path=[pasture(i,r==='herdboy')];
    } else if (a.strip!==undefined) {
      const j=a.strip, f=fields[j], mid=(f.left+f.right)/2;
      const end=a.x>=mid?f.left+80:f.right-80;
      a.flip = end < a.x;
      const from=a.x,steps=Math.ceil(Math.abs(end-from)/16);
      a.path=Array.from({length:steps},(_,i)=>rowPoint(j,from+(end-from)*(i+1)/steps));
    } else {
      const [x, y] = yards[i];
      if (r === 'dog') a.path = [[(flags.festival ? x + 130 : pick(yards)[0]) + jitter() * 65, 1280 + jitter() * 9]];
      else a.path = [[x + jitter() * (r === 'cat' ? 90 : 54), y + random() * 24]];
    }
  }
  function mingle(a: Agent, dt: number) {
    const box = a.mingleBox;
    if (!box) return;
    if (a.path.length) {
      move(a, dt);
      if (!a.path.length) {
        a.state = 'rest';
        a.timer = 2.5 + random()*2.5;
        a.trips++;
      }
    } else if ((a.timer -= dt) <= 0) {
      // Aim for the opposite outer third, guaranteeing a visible stride.
      const width = box.right - box.left;
      const x = a.x < box.left + width/2 ? box.right - random()*width/3 : box.left + random()*width/3;
      const y = box.top + random()*(box.bottom - box.top);
      a.path = [[x,y]];
      a.state = 'walk';
    }
  }
  if (flags.festival) for (const a of agents) if (!a.festivalKind) a.speed *= 0.35;
  function step(dt: number) {
    for (const a of agents) {
      a.breath = (a.breath + dt) % 3.4;
      const moving = a.state === 'walk' || a.state === 'return';
      const stride = a.role === 'dog' ? 6.5 : a.role === 'buffalo' ? 2 : 4;
      a.phase += dt * (moving ? a.speed * (a.back.length && !a.audienceTrip ? 0.68 : 1) / stride : a.state === 'work' ? 4 : 3);
      const { x, y } = a;
      if(a.festivalKind) mingle(a,dt);
      else if(['mourner','audience'].includes(a.role)) continue;
      else if(a.role==='guard'||(a.role==='tractor' && a.node)) commute(a,dt);
      else if (a.audienceTrip) attend(a,dt);
      else if (a.node) person(a, dt);
      else roam(a, dt);
      // A tick may span multiple waypoints. Face the displacement actually shown.
      if (a.x !== x || a.y !== y) {
        a.flip = a.x < x;
        a.row = Number(a.y < y);
      }
      if (speaking(a) && a.x===x && a.y===y) { a.row=0; a.flip=false; }
    }
    if (guards.length) updateAudience(dt);
  }
  // Start inside the doorway so the first visible exit step moves south.
  for (const a of agents) if (a.state === 'inside') a.y = ROAD_NODES[a.node].y - 12;
  for (let i = 0; i < warmupTicks; i++) step(0.1);
  return { agents, step };
}

// Keep asset availability out of scheduling and expose the intended sheet to headless checks.
export function resolveActorSpriteKey(a: Agent) {
  return actorPose(a, true).key;
}
export function pose(a: Agent) {
  return actorPose(a, false);
}
function actorPose(a: Agent, preview: boolean) {
  const available = (key: string) => preview || !!art[key];
  const { role: r, state: s, phase: p } = a;
  const rest=s==='rest', work=s==='work', cycle=Math.floor(p)%4;
  const alpha = s === 'inside' ? 0 : s === 'enter' ? a.timer * 2 : s === 'exit' ? 1 - a.timer * 2 : 1;
  const sheet=(key:string,row:number,frame:number,rows=3,cols=4,foot=58,flip=a.flip)=>({
    key,row,frame,rows,cols,foot,flip,alpha,x:a.x,y:a.y,swimming:r==='swim',phase:p,
    carriesLantern:Boolean(a.carriesLantern),
    lift:r==='chicken'&&!rest?Math.abs(Math.sin(p))*4:0,
  });
  if(r==='mourner' && a.mourning && (a.row || a.index%3===0) && available('villager_mourning_v12_s64'))
    return sheet('villager_mourning_v12_s64',a.row,a.restPose,2);
  if(r==='mourner') return a.mourning && available('villager_mourning_s64')
    ? sheet('villager_mourning_s64',0,a.restPose,1,4,58,false) : sheet(idle,0,a.restPose);
  const lift = Number(a.breath < 1.7);
  const idleSprite = (appearance: string, row: number, flip = a.flip) => {
    const rFrame = V15_RAIN_IDLE_SLOTS[appearance];
    if (rFrame !== undefined && available('villager_idle_rain_v15_s64'))
      return { ...sheet('villager_idle_rain_v15_s64', row, rFrame, 2, 4, 58, flip), lift };
    if (appearance.endsWith('_winter')) {
      const wFrame = V14_WINTER_IDLE_SLOTS[appearance.slice(0, -7)];
      if (wFrame !== undefined && available('villager_idle_winter_v14_s64'))
        return { ...sheet('villager_idle_winter_v14_s64', row, wFrame, 2, 9, 58, flip), lift };
    }
    const frame=V13_IDLE_SLOTS[appearance];
    if(frame!==undefined && available('villager_idle_missing_v13_s64'))
      return {...sheet('villager_idle_missing_v13_s64',row,frame,2,6,58,flip),lift};
    const slot = IDLE_SLOTS[appearance];
    if (slot && available('villager_idle_poses_v12_s64')) {
      return { ...sheet('villager_idle_poses_v12_s64', slot[0] + row, slot[1], 4, 8, 58, flip), lift };
    }
    return undefined;
  };
  const walkKeyFor = (appearance: string, fallbackRole: string) => {
    const key = 'villager_' + appearance + '_s64';
    if (available(key)) return key;
    const base = appearance.endsWith('_winter')
      ? appearance.slice(0, -7)
      : appearance === 'winter_female'
        ? 'woman'
        : appearance === 'winter_male'
          ? 'farmer'
          : appearance.startsWith('rain_')
            ? fallbackRole
            : appearance;
    const own =
      fallbackRole &&
      !['winter_male', 'winter_female', 'festival_mingle', 'festival_static', 'debate_speaker', 'debate_listener', 'audience'].includes(fallbackRole) &&
      !fallbackRole.startsWith('rain_') &&
      !fallbackRole.endsWith('_winter')
        ? fallbackRole
        : base;
    return 'villager_' + own + '_s64';
  };
  if(r==='debate_speaker'||r==='debate_listener'){
    const rawOutfit=a.outfit ?? (r==='debate_speaker'?(a.index?'woman':'cadre'):
      ['elder','woman','child_boy','farmer','youth','child_girl','carrier'][a.index%7]);
    const appearance = a.season === 'winter' ? winterAppearance(rawOutfit) : rawOutfit;
    return idleSprite(appearance,a.row,a.flip) ?? sheet(walkKeyFor(appearance, rawOutfit), a.row, 2, 2, 8);
  }
  if (a.festivalKind) {
    const kind = a.festivalKind, crowd = 'festival_crowd_v9_s64';
    const breathe = (sprite: ReturnType<typeof sheet>) => ({ ...sprite, lift });
    if (kind === 'gong' || kind === 'drum' || kind === 'clap') {
      const col = kind === 'gong' ? 1 : kind === 'drum' ? 2 : 3;
      return { ...sheet(idle,2,col), lift: Number(Math.sin(p * 3) > 0) };
    }
    if (kind === 'zhiqing' && a.season !== 'winter' && available('villager_zhiqing_s64'))
      return breathe(sheet('villager_zhiqing_s64',1,cycle));
    if (available(crowd)) {
      if (kind === 'militia') return sheet(crowd,0,Math.floor(p/2)%3,2);
      if (kind === 'tea') return breathe(sheet(crowd,0,3,2));
      if (kind === 'seated_back' && !a.outfit?.startsWith('child')) return breathe(sheet(crowd,1,0,2));
      if (kind === 'seated_cheer') return breathe(sheet(crowd,1,1,2));
      if (a.season !== 'winter' && kind === 'kid_cheer') return breathe(sheet(crowd,1,2,2));
      if (a.season !== 'winter' && kind === 'elder') return breathe(sheet(crowd,1,3,2));
    }
    const rawOutfit = a.outfit ?? 'farmer';
    const appearance = a.season === 'winter' ? winterAppearance(rawOutfit) : rawOutfit;
    const row = kind === 'projectionist' || kind === 'cadre_shed' ? 1 : a.row;
    if (rest && appearance) {
      const standing = idleSprite(appearance, row, a.flip);
      if (standing) return standing;
    }
    const sprite = sheet(walkKeyFor(appearance, rawOutfit), row, rest ? 2 : Math.floor(p) % 8, 2, 8);
    return rest ? breathe(sprite) : sprite;
  }
  if(r==='audience') {
    const rawOutfit = a.outfit!;
    const appearance = a.season === 'winter' ? winterAppearance(rawOutfit) : rawOutfit;
    return idleSprite(appearance,1) ?? sheet(walkKeyFor(appearance, rawOutfit),1,2,2,8);
  }
  if(r==='guard') return sheet('red_guard_s64',work?2:a.row,work?cycle+(['poster','schoolPoster'].includes(a.node)?4:0):Math.floor(p)%8,3,8,58,speaking(a)?false:a.flip);
  if(r==='dog') return sheet('animal_dog_v7_s48',rest?2:a.row,rest?a.restPose:cycle,3,4,43);
  if(r==='pig') {
    const frame = rest ? (a.restPose < 2 ? Math.floor(p / 2) % 2 : 2 + (Math.floor(p / 3) % 2)) : cycle;
    return sheet('animal_pig_v12_s48', rest ? 2 : a.row, frame, 3, 4, 42);
  }
  if(r==='herdboy') return sheet('herdboy_grazing_s64',Number(rest),rest?a.restPose:cycle,2);
  if(r==='buffalo') return rest ? sheet('water_buffalo_pasture_s64',a.restPose%2,Math.floor(p/2)%4,2,4,78)
    : sheet('water_buffalo_s64',a.row,Math.floor(p)%8,2,8,78);
  if(r==='plow') return sheet(available('buffalo_plow_team_v8_s64') ? 'buffalo_plow_team_v8_s64' : 'buffalo_plow_team_s64',
    Number(a.flip),rest?0:cycle,2,4,82,false);
  if(r==='tractor') return sheet(a.node?'hand_tractor_trailer_v13_s64':'hand_tractor_v13_s64',a.row,rest||work?0:cycle,2,4,a.node?92:86,a.flip);
  if(a.node){
    const rainAppear = raining(a.weatherState) ? rainAppearance(r) : undefined;
    const isWinter = !rainAppear && a.season === 'winter';
    const appearance = rainAppear ?? (isWinter ? winterAppearance(r) : r);
    if(work) {
      const task = action(a);
      if (task) {
        const [key, row, rows] = task;
        if (
          key === 'villager_work_missing_v14_s64' ||
          key === 'villager_winter_work_extra_v14_s64' ||
          key === 'villager_rain_work_v15_s64' ||
          key === 'villager_work_garden_v15_s64' ||
          key === 'villager_work_village_v15_s64'
        ) {
          if (available(key)) return sheet(key, row, cycle, rows, 4, 58);
          const standing = idleSprite(appearance, a.row, a.flip);
          if (standing) return standing;
          return { ...sheet(walkKeyFor(appearance, r), a.row, 2, 2, 8), lift };
        }
        if (key === 'carrier_work_v8_s64' && !available(key)) return sheet('builder_work_site_s64',2,cycle);
        if (key === 'villager_zhiqing_s64' && !available(key))
          return row === 0 ? sheet('farmer_work_hoe_s64',0,cycle) : sheet('builder_work_site_s64',row,cycle);
        if (key === 'harvest_busy_v12_s64' && !available(key))
          return row === 2
            ? sheet(available('carrier_work_v8_s64') ? 'carrier_work_v8_s64' : 'builder_work_site_s64', row === 2 && available('carrier_work_v8_s64') ? 1 : 2, cycle)
            : sheet('farmer_work_hoe_s64', 2, cycle);
        if (key === 'pigkeeper_work_v12_s64' && !available(key)) {
          const standing = idleSprite(appearance, a.row, a.flip);
          return standing ?? { ...sheet(walkKeyFor(appearance, r), a.row, 2, 2, 8), lift };
        }
        return sheet(key,row,cycle,rows);
      }
    }
    if (work || rest) {
      const standing = idleSprite(appearance, a.row, a.flip);
      if (standing) return standing;
    }
    const sprite = sheet(walkKeyFor(appearance, r),a.row,work || rest ? 2 : Math.floor(p)%8,2,8);
    return work || rest ? { ...sprite, lift } : sprite;
  }
  if(r==='swim'||r==='chick') return sheet('animal_extras_s32',r==='swim'?1:0,cycle,3,4,r==='chick'?24:27);
  if(rest && (r==='cat'||r==='chicken')) return sheet('animal_extras_s32',2,r==='cat'?Number(a.timer<3):3,3,4,27);
  return sheet('animal_'+r+'_s32',a.row,rest?0:cycle,2,4,27);
}
