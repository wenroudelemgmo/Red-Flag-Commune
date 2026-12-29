import type { GameState, MapNodeId } from '../engine/types';
import { art } from './isoSprites';
import { DOOR_ANCHORS, DRYING_MATS, ROAD_EDGES, ROAD_NODES, fields, north, roadPoints, eraFlags, plowing, meadow, wet, RIVERBANK_FESTIVAL, shed, buildings, bounds, pointInDryingMat, type XY } from './isoWorld';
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
const plots: Record<string, number[]> = {
  paddyW: [14, 15, 16],
  paddyE: [17, 18, 19],
  slope: [7],
  slopeBank: [8, 9, 10],
  terrace: [3, 4],
  caneBank: [11, 12, 13],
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
  season: GameState['season'];
  weatherState: GameState['weatherState'];
  year: number;
  mourning: boolean;
  climate?: NonNullable<GameState['political']>['climate'];
  breath: number;
  restPose: number;
  strip?: number;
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
export function audienceGroup(role: string) {
  if (role === 'elder' || role === 'youth') return role;
  if (role === 'child_boy' || role === 'child_girl') return 'child';
  if (['farmer','woman','carrier','teacher','doctor'].includes(role)) return 'adult';
}
export const speaking = (a: Agent) => a.role === 'guard' && a.state === 'work' &&
  (a.node === 'speechSpot' || a.node === 'squareW');
const roadIds = new Map(Object.entries(ROAD_NODES).map(([id,n]) => [n.x+','+n.y,id]));
const seatOffsets: Record<string, XY[]> = {
  speechSpot: [[-65,21],[-34,39],[2,65],[33,60],[60,30]],
  squareW: [[-68,18],[-36,37],[32,38],[66,20]],
};
// Footprints of the stage, mast, posters, loudspeaker, stone table, well and cart.
const obstacles = [[1840,1136,63,18],[1942,1120,33,13],[1625,1118,62,11],
  [1532,1140,15,10],[1535,1350,54,31],[2072,1320,56,15],[1080,1210,44,17],
  [1440,1179,28,13],[1610,1364,29,14],[2190,1270,44,19],[2215,1184,30,16]];
export function onPlazaProp(x: number,y: number) {
  return obstacles.some(([cx,cy,w,h]) => Math.abs(x-cx)<=w && y>=cy-h && y<=cy+5);
}
function rowPoint(index: number, x: number, offset = 0): XY {
  const [a, b] = fields[index].edges(x);
  return [x, (a + b) / 2 + offset];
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
      const a = spawn(walking ? 'festival_mingle' : 'festival_static', x, y);
      a.festivalKind = kind;
      a.outfit = kind === 'kid_cheer' ? (i % 2 ? 'child_girl' : 'child_boy')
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
    for (const y of [1586,1632]) group('militia', [[2150,y],[2201,y],[2252,y]]);
    group('tea', [[2008,1588]]);
    group('elder', [[2048,1606],[2088,1606],[2068,1636],[2110,1636]]);
    group('kid_cheer', [[2029,1620],[2120,1601],[2040,1640],[1987,1638]], 2);
    group('clap', [[1960,1568],[1990,1568],[2036,1568],[2086,1568],[2110,1568],
      [2168,1568],[1994,1610],[1976,1624],[2014,1640],[2136,1626]]);
    group('mingle', [[1971,1604],[2036,1588],[2090,1586]], 3);
  } else if (flags.festival === 'national_day_cinema') {
    group('projectionist', [[1744,1300]]);
    for (const y of [1198,1228,1258,1332]) {
      // Leave a clean sightline corridor (x = 1775..1828) for the 16mm projector beam!
      const xs = [1656,1698,1740,1836,1875,1914,1953];
      for (const [i,x] of xs.entries()) {
        const a = spawn('festival_static',x,y);
        a.festivalKind = y <= 1228 ? 'seated_back' : 'mingle';
        a.outfit = y <= 1228 && i === 0 ? (y === 1198 ? 'child_boy' : 'child_girl') : adults[(i+y/2)%2];
        a.carriesLantern = (i === 0 && y >= 1258) || (i === 6 && y === 1332);
        a.row = 1;
        a.flip = x > 1800;
      }
    }
  } else if (flags.famineQuiet) {
    group('elder', [[1670,1254],[1756,1262],[1856,1264],[1942,1252]]);
    group('mingle', [[1688,1292],[1798,1290],[1926,1290],[1680,1192],[1750,1201],[1856,1202],[1924,1190]], 3);
    group('mingle', [[1724,1300],[1762,1326],[1838,1324],[1880,1300],[1750,1160],[1860,1160],
      [1806,1214],[1670,1220],[1942,1220]], 0, false);
    group('kid_cheer', [[1768,1230],[1840,1230]]);
    group('cadre_shed', [[2338,1626],[2374,1634],[2410,1624]]);
  } else if (flags.festival === 'mid_autumn_harvest') {
    group('zhiqing', [[1680,1212],[1810,1190],[1930,1214]]);
    group('seated_cheer', [[1710,1280],[1802,1258],[1900,1280]]);
    group('elder', [[1674,1254],[1766,1248],[1840,1248],[1934,1254]]);
    group('lantern', [[1668,1160],[1934,1160],[1664,1326],[1924,1326]], 4);
    group('kid_cheer', [[1730,1204],[1878,1204],[1750,1312],[1852,1312]]);
    group('clap', [[1768,1170],[1846,1170],[1770,1280],[1860,1280]]);
    group('mingle', [[1718,1160],[1890,1160],[1664,1290],[1942,1290],[1806,1300],[1800,1336]]);
  } else {
    group('gong', [[1650,1292]]);
    group('drum', [[1698,1324]]);
    group('lantern', [[1668,1164],[1932,1164],[1668,1240],[1928,1328]], 4);
    group('elder', [[1710,1208],[1760,1210],[1844,1210],[1894,1208]]);
    group('kid_cheer', [[1700,1276],[1744,1296],[1790,1310],[1840,1300],[1894,1284]], 5);
    group('clap', [[1734,1160],[1798,1160],[1862,1160],[1760,1254],[1842,1256],[1938,1240]]);
    group('mingle', [[1666,1202],[1942,1202],[1800,1204],[1800,1260],[1736,1334],[1850,1336],[1940,1286],[1800,1336]]);
    // The nominal y=1618 is inside the shed sprite. Stand one pixel beyond its sill.
    if (flags.herderRelieved) group('cadre_shed', [[2348,shed.y+1],[2392,1628]]);
  }
}
function drying(a: Agent) {
  return a.node === 'square' && a.season === 'autumn' && !raining(a.weatherState) &&
    !a.gathering && !a.site && (a.role === 'woman' || a.role === 'farmer');
}
// A long stop is legal only if this same action supplies the rendered animation.
function action(a: Agent): [string, number] | undefined {
  const { role, node, season } = a;
  const water = ['dam', 'levee', 'canal'].includes(node);
  const field = plots[node] && season !== 'winter';
  if ((role === 'builder' || role === 'crew') && (water || a.site))
    return ['builder_work_site_s64', node === 'dam' || a.site ? 0 : 1];
  if (role === 'carrier') return ['carrier_work_v8_s64', water || a.site || a.delivery ? 2 : node === hq || node === 'square' ? 0 : 1];
  if (role === 'youth' && (field || water || node === school || node === workshop || node === 'poster'))
    return ['villager_zhiqing_s64', field ? 0 : node === workshop ? 2 : 1];
  if (drying(a)) return ['woman_work_farm_s64', 2];
  if (field && role === 'woman') return ['woman_work_farm_s64', Number(season === 'autumn')];
  if (field && role === 'farmer') return ['farmer_work_hoe_s64', season === 'autumn' ? 2 : season === 'spring' ? 1 : a.index % 2];
}
export function createVillage(g: GameState, seed = 61873) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = <T>(xs: T[]) => xs[Math.floor(random() * xs.length)];
  const flags=eraFlags(g), mud=plowing(g);
  const winter = g.season === 'winter',
    summer = g.season === 'summer',
    autumn = g.season === 'autumn';
  const rain = raining(g.weatherState);
  const guardDay = !flags.festival && !rain && flags.guards && g.year >= 1966 && g.year <= 1968;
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
      weatherState: g.weatherState, year: g.year, mourning: flags.mourning, climate: g.political?.climate,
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
  const patrol = ['dam', 'canal', ...(rain ? ['levee'] : winter ? ['terrace'] : [])];
  function destination(a: Agent) {
    const { role: r, node: n, index: i, trips: k } = a;
    if (r === 'crew' || r === 'builder') {
      if (jobs.length && (r === 'crew' ? i <= 4 : i === 0)) {
        if (n !== hq) return hq;
        a.site = true;
        return jobs[(i + Math.floor(k / 2)) % jobs.length];
      }
      if (rain || winter || r === 'crew') return pick(patrol.filter((v) => v !== n));
    }
    if (rain) return a.home;
    if (guardDay && (r === 'child_girl' && i===5 || r==='woman' && i===20 || r==='farmer' && i===21)) {
      const errands = ['square','squareW','squareE','square',a.home];
      return errands[(k+i)%errands.length];
    }
    if (r === 'elder') {
      const circuit = ['squareW','square',a.home,homes[i ^ 1],...(classes ? [school] : []),
        'squareW','square',...(built('slot_medical') ? [clinic] : []),a.home];
      return circuit[(k+i)%circuit.length] === n ? 'speechSpot' : circuit[(k+i)%circuit.length];
    }
    if (r === 'youth') {
      if (guardDay && (k+i*2)%6<3) return ['square','poster','squareE'][(k+i*2)%6];
      const route = ['canal', ...(built('slot_industry') ? [workshop] : []), ...(winter ? [] : farm), classes ? school : 'poster'];
      return route[(i + k) % route.length];
    }
    if (r === 'doctor') return n === clinic ? homes[(10 + Math.floor(k / 2) * 7) % homes.length] : clinic;
    if (r === 'teacher') return n === school ? pick(['square', 'lane1_813', homes[8], homes[9]]) : school;
    if (r.startsWith('child')) {
      if (classes)
        return n === school
          ? pick([a.home, a.home, 'square', ...(!winter && i < 2 ? ['slopeBank'] : [])])
          : school;
      if (i < 2 && !winter && !plots[n]) return i ? 'slopeBank' : 'paddyW';
      return pick([a.home, 'square', pick(homes)].filter((v) => v !== n));
    }
    if (r === 'carrier' && n === hq && !winter) {
      const loads = [...farm, 'square', 'canal', ...jobs];
      const target = loads[(i + Math.floor(k / 2)) % loads.length];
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
    a.delivery = false;
    a.goal = destination(a);
    if (a.goal === a.node) a.goal = a.node === hq ? a.home : hq;
    a.trips++;
    a.path = shortestPath(a.node, a.goal);
    if (guardDay && audienceGroup(a.role)) a.trail = [[a.x,a.y]];
    a.state = 'walk';
  }
  function arrive(a: Agent) {
    a.node = a.goal;
    const n = a.node,
      { x, y } = ROAD_NODES[n];
    const outside = (a.role === 'carrier' && n === hq) || (a.role === 'youth' && (n === school || n === workshop));
    if (n.startsWith('door_') && !a.site && !a.delivery && !outside) {
      a.state = 'enter';
      a.timer = 0.5;
      return;
    }
    // Leave the graph only for the last few steps of an errand. Retrace to the same junction.
    const spur: XY[] = [[x, y]];
    if (plots[n] && !winter && !a.site && !a.delivery && a.role !== 'crew') {
      const pool = plots[n].filter((index) => !mud.has(fields[index]));
      if (pool.length) {
        const j = pick(pool),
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
        const first = rowPoint(j, start);
        if (dryStep(spur[spur.length - 1], first)) {
          spur.push(first);
          const count = a.role.startsWith('child') ? 2 : 3 + Math.floor(random() * 10);
          const offset = (random() - 0.5) * (n === 'terrace' ? 24 : 46);
          for (let i = 1; i <= count; i++) {
            const nx = start + sign * i * 16;
            if (nx < f.left + 12 || nx > f.right - 12) break;
            const pt = rowPoint(j, nx, offset);
            if (!dryStep(spur[spur.length - 1], pt)) break;
            spur.push(pt);
          }
        }
      }
    } else if (a.role === 'elder') {
      // Approach the tea table on its east side, around the west pair of grain mats.
      if (n === 'squareW') spur.push([1650,1220],[1650,1321],[1596,1325]);
      else spur.push([x + (a.index%2 ? 21 : -4), y+22]);
    } else if (n === 'poster') {
      spur.push([1650,1141]);
    } else if (n === 'squareW' || n === 'squareE') {
      spur.push([x+(random()-.5)*42,y+14]);
    } else if (n === 'square') {
      if (drying(a)) {
        const m = DRYING_MATS[(a.index + a.trips) % DRYING_MATS.length];
        const stand = m.x + Math.round(m.w * (a.index % 2 ? 0.32 : 0.68));
        spur.push([stand, y], [stand, m.y < y ? m.y + m.h + 12 : m.y - 12]);
      } else {
        const dx = a.site ? (a.index - 2) * 42 : (random() * 2 - 1) * 152;
        spur.push([x + dx, y + (random() - 0.5) * 14]);
      }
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
      spur.push([x + dx, y + dy]);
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
        const task = action(a);
        a.timer = !task ? 2 + random() * 2 : task[0] === 'carrier_work_v8_s64' && task[1] === 1
          ? 2.5 : (a.site ? 19 : reform ? 6 : 10) + random() * 7;
      } else arrive(a);
      return;
    }
    if (rain && a.state === 'inside' && a.node === a.home) return;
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
        a.timer = (3 + random() * (summer ? 3 : 8)) * (rain ? 10 : winter ? 3 : 1);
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
  else for (let i = 0; i < 20; i++) {
    const role = i < 2 ? 'builder' : i < 7 ? 'carrier' : i % 2 ? 'woman' : 'farmer';
    const home = homes[i % homes.length];
    const node =
      i === 0 && jobs.length
        ? jobs[0]
        : rain && i >= 2
          ? home
          : i < 2
            ? rain
              ? ['dam', 'levee'][i]
              : winter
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
    // Start the rain schedule on the last lane home. The normal warm-up lets
    // residents finish their own routes before the patrol settles into its rounds.
    if (rain && i >= 2) {
      const lane = graph.get(home)!.keys().next().value!;
      plan(add(role, i, lane, 32));
      continue;
    }
    const a = add(role, i, node, 32);
    if (i === 0 && jobs.length) {
      a.site = true;
      arrive(a);
    } else if (node.startsWith('door_')) {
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
  if (!flags.festival && g.youth.arrived) for (let i = 0; i < 2; i++) emerge('youth', i, homes[8 + i], 35).home = homes[8 + i];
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
  if (!flags.festival && built('slot_medical')) emerge('doctor', 0, rain ? homes[1] : clinic, 39).home = homes[1];
  if (!flags.festival) for (const [i,home] of [9,10,8].entries()) {
    const a = emerge('elder',home,homes[home],22+i);
    a.speed = 22+i;
    if (rain) {
      a.node = graph.get(a.home)!.keys().next().value!;
      Object.assign(a, ROAD_NODES[a.node]);
      plan(a);
    }
  }
  const reserve = g.currentPlan.reservePoolRatio >= 5 || g.nodes.water_canal.durability < 85;
  const patrolCount = rain || winter || (!jobs.length && reserve) ? 2 : 0;
  if (!flags.festival) for (let i = 0; i < (jobs.length ? 4 : 0) + patrolCount; i++) {
    const assigned = jobs.length > 0 && i < 4;
    const node = assigned ? (i === 3 ? hq : jobs[i % jobs.length]) : patrol[i % 2];
    const a = add('crew', i + 1, node, 36);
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
    [1370, 1155],
    [1910, 1532],
    [2220, 1152],
    [1740, 1220],
  ];
  for (let i = 0; i < 3; i++) {
    const [x, y] = yards[i];
    add('chicken', i, '', 19, x, y);
    add('cat', i, '', 17, x + 65, y + 8);
    if (i < 2) add('dog', i, '', 26, x + 130, 1223);
  }
  const hen = agents.find((a) => a.role === 'chicken')!;
  for (let i = 0; i < 2; i++) add('chick', i, '', 25, hen.x - 18 - i * 13, hen.y + 7);
  for (let i = 0; i < 5; i++) {
    const x = i < 3 ? 2430 + i * 41 : 2000 + (i - 3) * 42;
    add(i < 3 ? 'swim' : 'duck', i, '', i < 3 ? 15 : 18, x, north(x) + (i < 3 ? 25 : -17));
  }
  const grazing = Math.min(g.season==='spring'?1:2,g.livestock.oxenHealthy);
  function pasture(i:number,boy:boolean):XY {
    if (flags.festivalVenue === 'riverbank') return [1850+i*64+random()*8,1570+random()*12];
    return [meadow.left+51+i*108+(random()-.5)*42, (boy?1569:1613)+(random()-.5)*24];
  }
  for(let i=0;i<grazing;i++){
    add('buffalo',i,'',7,...pasture(i,false));
    if (!rain && !flags.festival) add('herdboy',i,'',18,...pasture(i,true));
  }
  if (!rain && !flags.festival) for(const f of mud){
    const j=fields.indexOf(f);
    add(j===18?'tractor':'plow',j,'',j===18?31:16,...rowPoint(j,(f.left+f.right)/2)).strip=j;
  }
  const haul=flags.gathering?['valley','SW','door_slot_industry']:['valley','SW','NE','quay','square','door_slot_industry'];
  if(!flags.festival && !rain && !flags.mourning && g.season!=='spring' && g.industrialEra>=3 && !g.disposalAct5.landSplitSigned)
    for(let i=0;i<Math.min(2,g.machinery.handTractors);i++)
      add('tractor',i,i?haul[haul.length-1]:haul[0],40);
  const stops=['speechSpot','poster',...(built('slot_education')?['schoolPoster']:['squareW'])];
  if (guardDay) {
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
  if(!flags.festival && flags.gathering && (!rain || flags.mourning)) for(let i=0;i<(flags.mourning?9:7);i++){
    const role=flags.mourning?'mourner':'audience';
    const a=flags.mourning
      ? add(role,i,'',0,1845+(i%4)*49+(i>=4?14:0),1171+Math.floor(i/4)*43)
      : add(role,i,'',0,1870+(i%4)*42+(i>=4?16:0),1200+Math.floor(i/4)*44);
    a.flip=a.x>(flags.mourning ? 1910 : 1840);
  }
  function commute(a:Agent,dt:number){
    if(a.path.length){
      move(a,dt);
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
      if (!kind || a.audienceTrip || a.site || a.delivery || a.strip!==undefined ||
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
      a.audienceTrip={guard,seat,stage:'approach',resume:a.state==='walk' && !a.back.length ? a.goal : ''};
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
      if(r==='dog'||r==='herdboy'||r==='buffalo') a.restPose=Math.floor(random()*4);
      a.timer =
        r === 'dog'
          ? 2 + random() * 2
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
    if (r === 'swim' || r === 'duck') {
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
      a.path = [[end, a.y]];
    } else {
      const [x, y] = yards[i];
      if (r === 'dog') a.path = [[(flags.festival ? x + 130 : pick(yards)[0]) + jitter() * 65, 1224 + jitter() * 9]];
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
  for (let i = 0; i < 250; i++) step(0.1);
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
  if(r==='mourner') return a.mourning && available('villager_mourning_s64')
    ? sheet('villager_mourning_s64',0,a.restPose,1,4,58,false) : sheet(idle,0,a.restPose);
  const lift = Number(a.breath < 1.7);
  if (a.festivalKind) {
    const kind = a.festivalKind, crowd = 'festival_crowd_v9_s64';
    const breathe = (sprite: ReturnType<typeof sheet>) => ({ ...sprite, lift });
    if (kind === 'gong' || kind === 'drum' || kind === 'clap' ||
        (rest && (kind === 'lantern' || (kind === 'mingle' && a.carriesLantern && a.mingleBox)))) {
      const col = kind === 'gong' ? 1 : kind === 'drum' ? 2 : kind === 'clap' ? 3 : 0;
      return { ...sheet(idle,2,col), lift: Number(Math.sin(p * (col ? 3 : 1.5)) > 0) };
    }
    if (kind === 'zhiqing' && available('villager_zhiqing_s64'))
      return breathe(sheet('villager_zhiqing_s64',1,cycle));
    if (available(crowd)) {
      if (kind === 'militia') return sheet(crowd,0,Math.floor(p/2)%3,2);
      if (kind === 'tea') return breathe(sheet(crowd,0,3,2));
      if (kind === 'seated_back' && !a.outfit?.startsWith('child')) return breathe(sheet(crowd,1,0,2));
      if (kind === 'seated_cheer') return breathe(sheet(crowd,1,1,2));
      if (kind === 'kid_cheer') return breathe(sheet(crowd,1,2,2));
      if (kind === 'elder') return breathe(sheet(crowd,1,3,2));
    }
    const outfit = 'villager_' + a.outfit + '_s64';
    const fallback = a.outfit === 'winter_female' ? 'woman' : a.outfit === 'winter_male' ? 'farmer' : a.outfit;
    const row = kind === 'projectionist' || kind === 'cadre_shed' ? 1 : a.row;
    const sprite = sheet(available(outfit) ? outfit : 'villager_'+fallback+'_s64',row,rest ? 2 : Math.floor(p)%8,2,8);
    return rest ? breathe(sprite) : sprite;
  }
  if(r==='audience') return sheet(idle,1,Math.floor(p/6)%4);
  if(r==='guard') return sheet('red_guard_s64',work?2:a.row,work?cycle+(['poster','schoolPoster'].includes(a.node)?4:0):Math.floor(p)%8,3,8,58,speaking(a)?false:a.flip);
  if(r==='dog') return sheet('animal_dog_v7_s48',rest?2:a.row,rest?a.restPose:cycle,3,4,43);
  if(r==='herdboy') return sheet('herdboy_grazing_s64',Number(rest),rest?a.restPose:cycle,2);
  if(r==='buffalo') return rest ? sheet('water_buffalo_pasture_s64',a.restPose%2,Math.floor(p/2)%4,2,4,78)
    : sheet('water_buffalo_s64',a.row,Math.floor(p)%8,2,8,78);
  if(r==='plow') return sheet(available('buffalo_plow_team_v8_s64') ? 'buffalo_plow_team_v8_s64' : 'buffalo_plow_team_s64',
    Number(a.flip),rest?0:cycle,2,4,82,false);
  if(r==='tractor') return sheet(a.node?'hand_tractor_trailer_s64':'hand_tractor_s64',a.row,rest||work?0:cycle,2,4,64,a.flip);
  if(a.node){
    if(work || rest) {
      const task = work && action(a);
      if (task) {
        const [key, row] = task;
        if (key === 'carrier_work_v8_s64' && !available(key)) return sheet('builder_work_site_s64',2,cycle);
        if (key === 'villager_zhiqing_s64' && !available(key))
          return row === 0 ? sheet('farmer_work_hoe_s64',0,cycle) : sheet('builder_work_site_s64',row,cycle);
        return sheet(key,row,cycle);
      }
    }
    const coat = raining(a.weatherState)
      ? (['farmer','woman','carrier','builder','crew','youth'].includes(r) ? 'villager_rain_cape_s64' : undefined)
      : a.season !== 'winter' ? undefined
      : ['farmer','carrier','crew','builder'].includes(r) ? 'villager_winter_male_s64'
      : ['woman','doctor','teacher'].includes(r) ? 'villager_winter_female_s64' : undefined;
    const sprite = sheet(coat && available(coat) ? coat : 'villager_'+r+'_s64',a.row,work || rest ? 2 : Math.floor(p)%8,2,8);
    return work || rest ? { ...sprite, lift } : sprite;
  }
  if(r==='swim'||r==='chick') return sheet('animal_extras_s32',r==='swim'?1:0,cycle,3,4,r==='chick'?24:27);
  if(rest && (r==='cat'||r==='chicken')) return sheet('animal_extras_s32',2,r==='cat'?Number(a.timer<3):3,3,4,27);
  return sheet('animal_'+r+'_s32',a.row,rest?0:cycle,2,4,27);
}
