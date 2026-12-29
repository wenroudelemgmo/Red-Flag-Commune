import type { GameState, MapNodeId } from '../engine/types';
import { art, cell, type Sizes } from './isoSprites';
import { BUILDING_LIGHTS, drawBuildingWindowLights, phaseColor, smoothstep, lampGain, targetPhase, type LightEmitter } from './buildingLights';
import { noise, seasons } from './isoPalette';
import {
  buildings,
  WORLD_W,
  north,
  south,
  wet,
  eraFlags, plowing, inlet, basin, WORLD_H,
  stream,
  lake,
  nearPath,
  ridges,
  details,
  ROAD_EDGES,
  roadPoints,
  bounds,
  fields,
  fieldAt,
  slots,
  assertCrossing,
  bridge,
  basinOutflow,
  channel,
  NODE_ANCHORS,
  DOOR_ANCHORS,
  pointInDryingMat,
  RIVERBANK_FESTIVAL,
  isNodeVisibleOnMap,
  type ObjectAt,
  type XY,
} from './isoWorld';
import { ground, line, oval, coveredMats, dry } from './ground';
import { water, waterfall, boat, wake, distribution, aqueductWater, riverReflections } from './water';
import { dimensions } from './spriteDimensions';
import { pose, createVillage } from './isoEntities';
export { isNodeVisibleOnMap };
export function getMapAnchor(id: MapNodeId) {
  const [x, y] = NODE_ANCHORS[id];
  return { x, y: y - (slots[id] ? 105 : 0) };
}
export function hitIsoNode(g: GameState, x: number, y: number, sizes: Sizes = art): MapNodeId | null {
  for (const a of buildings(g).reverse()) {
    if (!a.id || !sizes[a.key]) continue;
    const b = bounds(a, sizes);
    if (x >= b.l && x < b.r && y >= b.t && y <= b.b) return a.id;
  }
  if (Math.abs(x-basin.x)<120 && y>=basin.y-170 && y<=basin.y) return 'water_canal';
  if (nearPath(x,y,basinOutflow,7)) return 'water_canal';
  if (x >= 605 && x <= inlet[0] && Math.abs(y - channel(x, g.nodes.water_canal.level)) < 23) return 'water_canal';
  if (
    g.nodes.water_canal.level === 3 &&
    x >= 1244 &&
    x <= 1560 &&
    y >= channel(x, 3) - 12 &&
    y <= channel(x, 3) + 76
  )
    return 'water_canal';
  const [lo, hi] = lake(x);
  if ((x >= 230 && x <= 870 && y >= lo && y <= hi) || ((x - 520) / 90) ** 2 + ((y - 585) / 36) ** 2 <= 1)
    return 'water_reservoir';
  if (x >= 1500 && x <= 2100 && y >= 1110 && y <= 1390) return 'hq_granary';
  return fieldAt(x, y)?.id ?? null;
}
type C = CanvasRenderingContext2D;
type Vertical = ObjectAt & {
  frame?: number;
  row?: number;
  flip?: boolean;
  crop?: number;
  poleIdx?: number;
  mist?: number;
  actor?: ReturnType<typeof pose>;
};
const poleCoords: XY[] = [
  [712, 532],
  [910, 627],
  [1120, 655],
  [1320, 685],
  [1550, 777],
  [1610, 938],
  [1504, 1185],
];
export function wind(x: number, y: number, t: number) {
  const g1 = Math.sin(t * 0.55 - x * 0.0024 - y * 0.0011),
    g2 = Math.sin(t * 0.27 + x * 0.0013 - y * 0.0021);
  return Math.min(3, Math.max(0, Math.floor(0.95 + 1.53 * g1 + 0.92 * g2 + 0.38 * noise(x * 7 + y * 13))));
}
function spriteSize(key:string) {
  const img=art[key];
  return img ? [img.width,img.height] : dimensions[key] ?? [300,240];
}
function plazaClearance(x:number,y:number) {
  // Include half a 64px cell and its height above the footing.
  return x>=1438 && x<=2162 && y>=935 && y<=1450;
}
const newTrees=['tree_pomelo_v11','tree_banana_v11','tree_osmanthus_v11','tree_pine_v11','tree_willow_v11'];
export function scenery(g: GameState) {
  const objects: Vertical[] = buildings(g),
    trees: ObjectAt[] = [];
  const tree = (x: number, y: number, k: number) => {
    const a = { key: ['tree_bamboo_v5', 'tree_tung_v5', 'tree_banyan_v5', 'tree_camphor_v6'][k], x, y };
    const species=newTrees[Math.floor(noise(x*17+y)*newTrees.length)];
    if (art[species] && noise(x-y)>.38) a.key=species;
    trees.push(a);
    objects.push(a);
  };
  const hillLimit=(x:number)=>Math.min(435,244+Math.max(0,Math.abs(x-2390)-270)*.56);
  for (let i = 0; i < 48; i++) {
    const x = (i % 24) * 157 - 35 + Math.round(noise(i) * 50);
    const y = Math.round(
      (i < 24 ? 150 : x < 980 ? 191 : 330) + noise(i + 42) * (i < 24 ? 49 : x < 980 ? 15 : 54),
    );
    objects.push({
      x,
      y: Math.min(y,Math.round(hillLimit(x))-31),
      key: ['karst_peak_1_v5', 'karst_peak_2_v5', 'karst_peak_3_v6'][i % 3],
      mist: i < 24 ? 0.55 : 0.06,
      flip: i % 2 === 1,
    });
  }
  for (let x = 0; x < WORLD_W + 60; x += 85) {
    const y = x < 980 ? Math.floor(lake(x)[0]) - 7 : Math.min(Math.round(hillLimit(x)),384 + Math.round(44 * noise(x)));
    objects.push({
      key: 'karst_foothill_belt_v6',
      x,
      y: Math.min(y, x < 980 ? 208 : 450),
      frame: Math.floor(noise(x + 33) * 3),
    });
    if (!wet(x, y - 20, 3, 25) && !wet(x, y - 20, 1, 25)) tree(x, y - 20, Math.floor(noise(x + 17) * 4));
  }
  for (const id of Object.keys(slots) as MapNodeId[])
    if (!isNodeVisibleOnMap(g, id)) {
      const [x, y] = NODE_ANCHORS[id];
      for (let j = 0; j < 5; j++) tree(x - 116 + j * 58, y - 24 - Math.round(noise(x + j) * 85), (j + 3) % 4);
    }
  for (const [x, y, k] of [
    [66, 470, 2],
    [135, 563, 0],
    [243, 565, 3],
    [56, 695, 1],
    [889, 559, 0],
    [992, 497, 1],
    [44, 1230, 0],
    [565, 1558, 1],
    [377, 1555, 1],
    [235, 1530, 0],
    [1250, 1515, 0],
    [3160, 1510, 3],
    [3420, 1530, 1],
    [3510, 1435, 0],
    [2700, 1580, 2],
    [1180, 1565, 0],
    [718, 1545, 1],
  ]) {
    if (!wet(x, y, 1, 20) && !wet(x, y, 3, 20)) tree(x, y, k);
  }
  objects.push(
    bridge,
    basin,
    { key: 'prop_loudspeaker_v5', x: 1532, y: 1140 },
    { key: 'karst_gorge_left_v6', x: 286, y: 455 },
    { key: 'karst_gorge_right_v6', x: 820, y: 498 },
  );
  const prop = (x: number, y: number, frame: number, row = 0, key = 'village_props_v6') =>
    objects.push({ x, y, frame, row, key });
  const roads = ROAD_EDGES.map((e) => ({ p: roadPoints(e), w: e.width / 2 }));
  const bldBoxes = buildings(g).map((a) => {
    const [w, h] = spriteSize(a.key);
    return { l: a.x - w / 2, r: a.x + w / 2, t: a.y - h, b: a.y };
  });
  const speechZones: XY[] = [
    [1773, 1208], [1708, 1229], [1739, 1247], [1775, 1273], [1806, 1268], [1833, 1238],
    [1598, 1210], [1530, 1228], [1562, 1247], [1630, 1248], [1664, 1230],
  ];
  const safeSpot = (x: number, y: number, kind: 'tree' | 'detail' | 'rock') => {
    const wPad = kind === 'tree' ? 20 : 16;
    const rPad = kind === 'tree' ? 14 : 12;
    if (wet(x, y, 1, wPad) || wet(x, y, 3, wPad)) return false;
    for (const dx of [-16, 0, 16]) for (const dy of [-10, 0, 6])
      if (fieldAt(x + dx, y + dy)) return false;
    if (roads.some(({ p, w }) => nearPath(x, y, p, w + rPad))) return false;
    if (DOOR_ANCHORS.some((d) => Math.hypot(x - d.x, y - d.y) < 46)) return false;
    const bPad = kind === 'tree' ? 14 : 10;
    if (bldBoxes.some((b) =>
      (x >= b.l - bPad && x <= b.r + bPad && y >= b.b - 115 && y <= b.b + 10) ||
      (kind !== 'tree' && x >= b.l && x <= b.r && y >= b.t + 10 && y <= b.b),
    )) return false;
    if (x >= 1495 && x <= 2105 && y >= 1085 && y <= 1395) return false;
    if (pointInDryingMat(x, y, 22)) return false;
    if (speechZones.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < 42)) return false;
    if (x >= RIVERBANK_FESTIVAL.left - 12 && x <= RIVERBANK_FESTIVAL.right + 12 &&
        y >= RIVERBANK_FESTIVAL.top - 12 && y <= RIVERBANK_FESTIVAL.bottom + 12) return false;
    if (x >= 1485 && x <= 1580 && y >= 980 && y <= 1165) return false;
    return true;
  };
  const dryAutumn = g.season === 'autumn' && !['monsoon_rain', 'typhoon_gust'].includes(g.weatherState);
  // All 8 village_details_v11 living props (haystacks replace tiny village_props_v6 (0,0),
  // firewood shelters & water vats replace tiny village_props_v6 (1,0), plus well/carts/racks/tables/gardens/winnowers).
  const detailPlacements: [number, number, number, number, boolean?][] = [
    [620, 815, 0, 0, true], [1070, 1562, 0, 0, true], [2895, 1585, 0, 0, true], // (0,0) tall conical haystacks (autumn dry)
    [965, 1560, 2, 0],                                                         // (2,0) flatbed cart (in addition to 2640,1512)
    [1490, 865, 3, 0], [2275, 1165, 3, 0], [1305, 1560, 3, 0],                 // (3,0) chilli/corn/laundry bamboo drying racks
    [2155, 1142, 0, 1],                                                        // (0,1) shade stone tea table & stools (in addition to 1535,1350)
    [1190, 862, 1, 1], [2685, 842, 1, 1], [2755, 1615, 1, 1],                  // (1,1) bamboo-fenced vegetable gardens & melon trellises
    [1455, 1170, 2, 1], [2030, 975, 2, 1],                                     // (2,1) wooden winnowing fans & threshing tubs
    [2330, 865, 3, 1], [610, 1280, 3, 1], [1615, 1412, 3, 1],                  // (3,1) firewood shelters & water vats
  ];
  for (const [x, y, col, row, autumnOnly] of detailPlacements) {
    if (autumnOnly && !dryAutumn) continue;
    if (!safeSpot(x, y, 'detail')) continue;
    if (art.village_details_v11) prop(x, y, col, row, 'village_details_v11');
    else if (row === 0 && col === 0) prop(x, y, 0, 0, 'village_props_v6');
    else if (row === 1 && col === 3) prop(x, y, 1, 0, 'village_props_v6');
    else prop(x, y, col, row, 'village_details_v11');
  }
  // Curated lush village-core, courtyard, canal & riverside V11 trees (all 5 V11 species).
  const curatedTrees: [number, number, string, number][] = [
    [1035, 595, 'tree_willow_v11', 0], [1715, 598, 'tree_willow_v11', 0], [2060, 575, 'tree_willow_v11', 0],
    [1350, 1558, 'tree_willow_v11', 0], [2040, 1678, 'tree_willow_v11', 0], [2845, 1650, 'tree_willow_v11', 0],
    [935, 935, 'tree_pomelo_v11', 1], [1510, 965, 'tree_pomelo_v11', 1], [2090, 945, 'tree_pomelo_v11', 1],
    [2830, 815, 'tree_pomelo_v11', 1], [2965, 870, 'tree_pomelo_v11', 1],
    [595, 1020, 'tree_banana_v11', 0], [1245, 920, 'tree_banana_v11', 0], [1575, 1495, 'tree_banana_v11', 0],
    [2685, 1015, 'tree_banana_v11', 0], [2665, 1642, 'tree_banana_v11', 0],
    [1065, 935, 'tree_osmanthus_v11', 2], [2240, 865, 'tree_osmanthus_v11', 2],
    [2570, 615, 'tree_osmanthus_v11', 2], [2955, 1620, 'tree_osmanthus_v11', 2],
    [1205, 595, 'tree_pine_v11', 3], [2330, 560, 'tree_pine_v11', 3], [2640, 595, 'tree_pine_v11', 3],
  ];
  const fallbackTrees = ['tree_bamboo_v5', 'tree_tung_v5', 'tree_banyan_v5', 'tree_camphor_v6'];
  for (const [x, y, species, fb] of curatedTrees) {
    if (!safeSpot(x, y, 'tree')) continue;
    const a = { key: art[species] ? species : fallbackTrees[fb], x, y };
    trees.push(a);
    objects.push(a);
  }
  const flags=eraFlags(g);
  const era=(x:number,y:number,col:number,row=0)=>{
    if (art.plaza_landmarks_v11 && (row===0 || row===1 && col<3)) {
      const idx=(row===0 ? [1,2,3,0] : [5,6,4])[col];
      if (idx===5 && x<1650) x=1620; // clear the loudspeaker and its crossbar
      if (idx===5 && x>1950) x=2046;
      return prop(x,y,idx%4,Math.floor(idx/4),'plaza_landmarks_v11');
    }
    if (art.village_details_v11 && row===2 && col!==1)
      return prop(x,y,col===3 ? 2 : col===2 ? 1 : 0,col===0 ? 1 : 0,'village_details_v11');
    return prop(x,y,col,row,'era_political_festival_v7');
  };
  const board=(x:number,y:number,col:number,row=0)=>{
    const wide=!!art.era_noticeboards_v11;
    if (wide && (x===2010 || x===2090)) {
      // A 128px festival arch and its lanterns need the whole eastern corner.
      if (flags.festival==='spring_festival' || flags.festival==='mid_autumn_harvest') {
        x=2110; y=1310;
      } else x=2052;
    }
    prop(x,y,col,row,wide?'era_noticeboards_v11':'era_noticeboards_v8');
  };
  if(g.year<=1965) board(flags.festival==='spring_festival'?2090:2010,1130,g.year<1958?0:g.year<1962?1:2);
  if(g.year>=1966 && g.year<=1978 && !flags.festival) era(2052,1130,1);
  if(g.year>=1962 && g.nodes.water_reservoir.level>=3) board(664,667,3);
  if(g.year>=1971 && g.nodes.slot_industry.level>0 && !g.nodes.slot_industry.underConstruction)
    board(956,1504,0,1);
  if(g.year>=1979) board(2010,1130,1,1);
  if(g.year>=1983){
    board(1578,1994,2,1);
    board(1814,2026,3,1);
  }
  if (art.plaza_landmarks_v11 && !flags.festival && !flags.posters && g.nodes.water_reservoir.level<3) prop(1600,1110,3,1,'plaza_landmarks_v11');
  if (art.karst_rocks_v11) {
    for (const [i,[x,y]] of [[88,590],[976,425],[1444,1360],[2580,531],[3140,409],[3010,1330],[2190,1270],[530,1560]].entries())
      if (!wet(x,y,g.nodes.water_canal.level,38) && !fieldAt(x,y)) prop(x,y,i%4,i>>2,'karst_rocks_v11');
    // Extra karst outcrops + stone cattle watering trough (1,1) beside cattle shed/pasture.
    for (const [x, y, col, row] of [
      [2600, 1640, 1, 1], [1135, 605, 0, 0], [1835, 600, 2, 0], [2220, 555, 3, 0],
      [2505, 585, 0, 1], [595, 1430, 2, 1], [1965, 1670, 3, 1], [845, 625, 3, 0], [3025, 1595, 0, 0],
    ])
      if (safeSpot(x, y, 'rock')) prop(x, y, col, row, 'karst_rocks_v11');
  }
  // The pole is 20 pixels left of the cell centre. Keep its cloth clear of
  // the granary wing and the eastern board, including during half mast.
  era(art.plaza_landmarks_v11 ? 1942 : 1910,1120,3);
  era(1535,1350,0,2);
  era(1080,1210,2,2);
  era(2640,1512,3,2);
  if(flags.posters){
    era(1625,1118,0);
    if(isNodeVisibleOnMap(g,'slot_education')) era(914,1176,0);
    if(flags.festival) era(2072,1320,1);
  }
  if(flags.assembly) era(art.plaza_landmarks_v11 ? 1840 : 1910,1136,2);
  const v9prop = (x:number, y:number, col:number, row:number) => prop(x,y,col,row,'festival_night_props_v9');
  const festival = g.activeFestival;
  if (flags.festival === 'august_first' && (festival?.venue ?? 'riverbank') === 'riverbank') {
    era(2136,1568,3,0); era(2268,1572,3,0);
    v9prop(2065,1572,0,0); v9prop(2208,1574,0,0);
    v9prop(1982,1586,1,0);
    v9prop(1960,1634,2,1); v9prop(2276,1634,2,1);
  } else if (flags.festival === 'spring_festival') {
    if (festival?.famineQuiet) {
      era(1612,1142,0,1); era(1988,1142,0,1);
      v9prop(1715,1246,2,0); v9prop(1900,1248,2,0);
      v9prop(1805,1168,3,0);
    } else {
      era(1580,1140,0,1); era(2020,1140,0,1);
      era(1800,1142,1,1); era(1660,1318,3,1);
      v9prop(1555,1336,2,1); v9prop(2045,1336,2,1);
      if (festival?.eventId === 'v7_fest_1964_spring_song') v9prop(1920,1265,2,0);
    }
    if (flags.famineQuiet || flags.herderRelieved) v9prop(2376,1612,3,0);
  } else if (flags.festival === 'mid_autumn_harvest') {
    era(1600,1142,0,1); era(2000,1142,0,1);
    v9prop(1720,1242,1,1); v9prop(1885,1245,1,1);
    v9prop(1616,1246,3,1); v9prop(1988,1248,3,1);
  } else if (flags.festival === 'national_day_cinema') {
    era(1800,1146,2,1);
    v9prop(1784,1296,0,1);
    v9prop(1596,1222,3,1); v9prop(2008,1222,3,1);
    v9prop(1565,1332,2,1); v9prop(2035,1332,2,1);
  }
  for(const x of [201,350,780,834,1130,1444,2030,2640,2860,2894,3300]) era(x,Math.floor(north(x))-8,1,2);
  for(const y of [802,979,1220,1404,1450]) era(Math.round(stream(y))+44,y,1,2);
  for(const x of [2010,2100,2190,2256,2340,2430]) era(x,Math.round(south(x))+19,1,2);
  for (const [x, y] of [
    [380, 525],
    [392, 539],
    [619, 537],
    [685, 533],
    [765, 506],
    [297, 464],
    [211, 391],
    [857, 429],
  ])
    objects.push({ x, y, key: 'karst_foothill_belt_v6', frame: x % 3 });
  prop(416, 608, 0, 1);
  prop(603, 631, 0, 1);
  prop(382, 602, 1, 1, 'foliage_pack_v6');

  for (let x = 710; x <= 2200; x += 144) {
    if (g.nodes.water_canal.level >= 3 && x > 1210 && x < 1620) continue;
    prop(
      x,
      Math.round(channel(x, g.nodes.water_canal.level)) + 34,
      1,1,'foliage_pack_v6',
    );
  }
  const homes=objects.filter(a=>a.key.startsWith('house_')).map(a=>{
    const [w,h]=spriteSize(a.key);
    return {l:a.x-w/2-12,r:a.x+w/2+12,t:a.y-h,b:a.y+20};
  });
  let count = 0;
  for (let i = 0; i < 6000 && count < 318; i++) {
    const x = Math.round(30 + noise(i + 444) * 3540);
    const y = Math.round(
      i < 82
        ? i % 2
          ? north(x) - 24
          : south(x) + 23
        : i < 124
          ? channel(x, 1) + 44
          : 420 + noise(i + 983) * 1710,
    );
    if (
      (x > 2020 && x < 2580 && y > 1380) ||
      fieldAt(x, y) ||
      wet(x, y, 1, 16) ||
      wet(x, y, 3, 16) ||
      roads.some(({ p, w }) => nearPath(x, y, p, w + 9)) ||
      plazaClearance(x,y) ||
      homes.some(b=>x>b.l && x<b.r && y>b.t && y<b.b) ||
      objects.some((a) => a.frame !== undefined && Math.hypot(a.x - x, a.y - y) < 32)
    )
      continue;
    const bank = i < 82 || (i < 124 && x > 580 && x < 2560) || x < 140;
    const shrub=count%3===0 || count%5===0;
    const winter=g.season==='winter';
    const seasonal=art.foliage_seasonal_v11 && (winter || count%3===1);
    if (!winter || noise(x+y*3)<.54) {
      if (seasonal) {
        const picks=g.season==='spring'?[0,1,2,1]:g.season==='summer'?[0,2,0,1]:[3,0,3,2];
        prop(x,y,winter ? count%4 : picks[count%4],Number(winter),'foliage_seasonal_v11');
      } else prop(x,y,bank ? 0 : shrub ? 2 : count%4,bank || shrub ? 1 : 0,'foliage_pack_v6');
    }
    count++;
  }
  if (g.nodes.water_canal.level >= 3)
    for (let i = 0; i < 2; i++) {
      const x = 1326 + i * 152;
      objects.push({
        key: 'aqueduct_arch_v5',
        x,
        y: Math.round(channel(x, 3) + 105),
        flip: true,
        id: 'water_canal',
      });
    }
  if (g.nodes.water_reservoir.level >= 3) {
    for (let i = 0; i < poleCoords.length; i++) {
      const [px, py] = poleCoords[i];
      objects.push({ key: 'pole', x: px, y: py, poleIdx: i });
    }
  }
  return { objects, trees };
}
export function crops(g: GameState) {
  const objects: Vertical[] = [];
  const mud=plowing(g);
  for (const f of fields) {
    if(mud.has(f)) continue;
    const { paths, large } = ridges(f, g.disposalAct5.landSplitSigned);
    const cane = f.id === 'team4_forestry',
      corn = f.id === 'team3_terrace' && g.nodes.team3_terrace.level < 2;
    const crop = cane ? 0 : seasons[g.season].rice;
    if (crop < 0 && !corn) continue;
    for (let j = 0, x = f.left + 15; x < f.right - 12; x += corn ? 38 : 18, j++) {
      const [a, b] = f.edges(x);
      let row = 0;
      for (let y = a + 12 + Math.round(noise(x) * 6); y < b - 2; y += cane ? 17 : corn ? 23 : 12) {
        if (corn && noise(x + y) < 0.26) continue;
        const px = x + (j % 2) * 3 + (row++ % 2) * 6 - 3;
        const [lo, hi] = f.edges(px);
        if (wet(px,y,g.nodes.water_canal.level,10) || y < lo + 4 || y > hi - 3 || paths.some((p, i) => nearPath(px, y, p, i < large ? 17 : 12)))
          continue;
        objects.push({
          x: px,
          y,
          key: corn ? 'corn_sway_v6' : cane ? 'sugarcane_sway_v5' : 'rice_sway_v5',
          crop: corn ? 0 : crop,
        });
      }
    }
  }
  return objects;
}
function landscape(g: GameState) {
  assertCrossing(art);
  const base = ground(g),
    { objects, trees } = scenery(g);
  if (g.season==='winter') {
    const ctx=base.getContext('2d')!;
    ctx.save();
    ctx.globalCompositeOperation='color';
    ctx.fillStyle='#b8ac8342';
    ctx.fillRect(0,0,WORLD_W,WORLD_H);
    ctx.restore();
  }
  objects.push(...crops(g));
  return { base, objects, trees, grass:grassPositions(g) };
}
type ShadowLayer = { canvas: HTMLCanvasElement; ox: number; oy: number };
type ShadowPair = { contact: ShadowLayer; cast: ShadowLayer };
type Actor = ReturnType<typeof pose>;
type Support = 'arch' | 'base' | 'upright' | 'low' | 'actor';
type Frame = { cols:number; rows:number; frame:number; row:number; foot:number; flip?:boolean };
const shadows = new WeakMap<HTMLImageElement, Map<string, ShadowPair>>();
const sheets = new WeakMap<HTMLImageElement, Uint8ClampedArray>();
// Read each decoded sheet once, including frames that only enter view after a pan.
function pixelsFor(img: HTMLImageElement) {
  let data = sheets.get(img);
  if (!data) {
    const scratch = document.createElement('canvas');
    scratch.width=img.width; scratch.height=img.height;
    const ctx=scratch.getContext('2d',{willReadFrequently:true})!;
    ctx.drawImage(img,0,0);
    data=ctx.getImageData(0,0,img.width,img.height).data;
    sheets.set(img,data);
  }
  return data;
}
function cachedShadow(img:HTMLImageElement, frame:Frame, support:Support) {
  let cache=shadows.get(img);
  if (!cache) shadows.set(img,cache=new Map());
  const id=[frame.frame,frame.row,Number(!!frame.flip),frame.foot,support].join(':');
  let pair=cache.get(id);
  if (!pair) {
    pair=bakeShadow(img,frame,support);
    cache.set(id,pair);
  }
  return pair;
}
const propSheets:Record<string,[number,number,number,Support]> = {
  era_noticeboards_v8:[4,2,60,'upright'], era_political_festival_v7:[4,3,60,'upright'],
  festival_night_props_v9:[4,2,60,'upright'], power_pole_v8:[2,1,152,'upright'],
  era_noticeboards_v11:[4,2,120,'upright'], plaza_landmarks_v11:[4,2,152,'upright'],
  village_details_v11:[4,2,118,'base'], karst_rocks_v11:[4,2,86,'base'],
  foliage_seasonal_v11:[4,2,56,'low'], foliage_pack_v6:[4,2,53,'low'],
  village_props_v6:[4,2,53,'base'], drying_mats_v8:[4,2,60,'base'],
};
function propFrame(a:Vertical,t:number) {
  if (a.key==='pole') return Number(a.poleIdx===poleCoords.length-1);
  const f=a.frame??0;
  if (a.key==='foliage_pack_v6' && !a.row) return (f+wind(a.x,a.y,t))%4;
  if (a.key==='village_props_v6' && a.row) return f+Number(wind(a.x,a.y,t)>1);
  return f;
}
const deckEdge = ROAD_EDGES.find(e => e.from === 'NE' && e.to === 'SW')!;
const deckPath = roadPoints(deckEdge);
export function onBridgeDeck(x: number, y: number) {
  return Math.abs(x - bridge.x) <= 145 && y >= bridge.y - 170 && y <= bridge.y &&
    nearPath(x, y, deckPath, deckEdge.width / 2);
}

function actorShadow(c: C, actor: Actor, lights: Lighting) {
  const { key, x, y, lift } = actor;
  const img = art[key];
  if (!img || actor.swimming) return;
  const { cast, contact } = cachedShadow(img,actor,'actor');
  const opacity = actor.alpha * (key.startsWith('buffalo_plow_team') ? .84 : 1);
  const oldAlpha = c.globalAlpha;
  if (lights.sun) {
    c.globalAlpha = lights.sun * opacity;
    c.drawImage(cast.canvas, Math.round(x + cast.ox), Math.round(y + cast.oy));
  }
  c.globalAlpha = lights.ao * opacity / (1 + .1 * lift);
  c.drawImage(contact.canvas, Math.round(x + contact.ox), Math.round(y + contact.oy));
  c.globalAlpha = oldAlpha;
}

function bakeShadow(img: HTMLImageElement, sprite: Frame, support:Support): ShadowPair {
  const actor=support==='actor', upright=support==='upright', low=support==='low';
  const w = img.width / sprite.cols, h = img.height / sprite.rows;
  const foot = sprite.foot;
  const source = document.createElement('canvas');
  source.width = w; source.height = h;
  const ctx = source.getContext('2d')!;
  if (sprite.flip) ctx.setTransform(-1, 0, 0, 1, w, 0);
  ctx.drawImage(img, (sprite.frame ?? 0)*w, (sprite.row ?? 0)*h, w, h, 0, 0, w, h);
  ctx.resetTransform();
  const pixels = pixelsFor(img);
  const bottomY = new Int32Array(w).fill(-1);
  for (let px = 0; px < w; px++) {
    for (let py = h - 1; py >= 0; py--) {
      const sx=sprite.frame*w+(sprite.flip ? w-1-px : px);
      if (pixels[((sprite.row*h+py)*img.width+sx)*4+3]) { bottomY[px] = py; break; }
    }
  }
  const pad = 4;
  function layer(width: number, height: number): ShadowLayer {
    const canvas = document.createElement('canvas');
    canvas.width = width + 2 * pad; canvas.height = height + 2 * pad;
    return { canvas, ox: Math.round(-w / 2) - pad, oy: -foot - pad };
  }
  const contact = layer(w, h + 6), cast = low ? layer(1,1) : layer(w + Math.ceil(h * .62), h + Math.ceil(h * .3));
  const ao = contact.canvas.getContext('2d')!;
  const mask = cast.canvas.getContext('2d')!;
  ao.fillStyle = '#1c233a';
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#1c233a';
  ctx.fillRect(0, 0, w, h);
  // Reject suspended columns. For projecting overhanging eaves,
  // extend the neighbouring 2:1 wall line so the roof shadow reaches the ground.
  const groundY = new Float32Array(bottomY);
  for (let i=1;i<w;i++) groundY[i]=Math.max(groundY[i],groundY[i-1]-.5);
  for (let i=w-2;i>=0;i--) groundY[i]=Math.max(groundY[i],groundY[i+1]-.5);
  // Wide teams and trailers have several ground contacts along a sloping baseline.
  const bottom=Math.max(...bottomY);
  const arch=support==='arch';
  // Only an actual support may reach the contact band, even on padded sheets.
  const footLine = Math.min(bottom, foot - 1);
  const band = upright ? 14 : w >= 96 ? 18 : w <= 48 ? 3 : 5;
  const reach = low ? 3 : actor ? 3 : upright && w <= 72 ? 4 : 6;
  const midX = Math.floor(w / 2);
  const leftFoot = upright ? Math.max(...bottomY.subarray(0, midX)) : bottom;
  const rightFoot = upright ? Math.max(...bottomY.subarray(midX)) : bottom;
  // Detect low multi-object ground props (e.g. drying_mats_v8 rolled mat + rear tarp heap)
  // so each resting heap gets its own contact AO and projects cleanly down-right.
  const colRuns: [number, number][][] = [];
  let multiRunCols = 0;
  if (!actor && !upright && !low && !arch && h <= 72) {
    for (let px = 0; px < w; px++) {
      const runs: [number, number][] = [];
      let start = -1;
      for (let py = 0; py < h; py++) {
        const sx = sprite.frame * w + (sprite.flip ? w - 1 - px : px);
        const opaque = pixels[((sprite.row * h + py) * img.width + sx) * 4 + 3] > 0;
        if (opaque && start < 0) start = py;
        else if (!opaque && start >= 0) { runs.push([start, py - 1]); start = -1; }
      }
      if (start >= 0) runs.push([start, h - 1]);
      if (runs.length > 1) multiRunCols++;
      colRuns.push(runs);
    }
  }
  const separatedMounds = multiRunCols >= 8;
  mask.imageSmoothingEnabled = false;
  if (separatedMounds) {
    for (let px = 0; px < w; px++) {
      const runs = colRuns[px];
      const nextRuns = px + 1 < w ? colRuns[px + 1] : [];
      for (const [top, bot] of runs) {
        const aoReach = 4;
        for (let d = 0; d <= aoReach; d++) {
          ao.globalAlpha = Math.min(1, ((aoReach + 1 - d) / aoReach) ** 1.5);
          ao.fillRect(px + pad, bot + pad + d, 1, 1);
        }
        const p0 = bot + 1;
        let p1 = p0;
        let bestDiff = 4;
        for (const [, nBot] of nextRuns) {
          const diff = Math.abs(nBot - bot);
          if (diff < bestDiff) { bestDiff = diff; p1 = nBot + 1; }
        }
        const s = Math.max(-0.55, Math.min(0.22, p1 - p0));
        mask.setTransform(1 + .62 * s, 1.3 * s, -.62, -.30, pad + px + .62 * p0, pad + 1.3 * p0);
        mask.drawImage(source, px, top, 1, bot - top + 1, -0.35, top, 1.7, bot - top + 1);
      }
    }
  } else {
    for (let px = 0; px < w; px++) {
      const base = bottomY[px];
      if (base < 0) continue;
      let grounded: boolean;
      if (upright) {
        const localFoot = px < midX
          ? (leftFoot >= footLine - 10 ? leftFoot : footLine)
          : (rightFoot >= footLine - 10 ? rightFoot : footLine);
        const tol = localFoot < footLine - 3 ? 3 : 6;
        grounded = groundY[px] - base <= 1.5 && base >= footLine - 10 && base >= localFoot - tol;
      } else {
        grounded = groundY[px] - base <= 2 && (actor ? base >= foot - band : low ? base >= bottom - 7 : true);
      }
      for (let d = 0; grounded && d <= reach; d++) {
        ao.globalAlpha = Math.min(1, ((reach + 1 - d) / reach) ** 1.5);
        ao.fillRect(px + pad, base + pad + d, 1, 1);
      }
      if (actor || upright || low || arch) continue;
      // Continuous piecewise-linear shear along neighbouring groundY eliminates scanline comb striping.
      const p0 = groundY[px] + 1;
      const p1 = (px + 1 < w && bottomY[px + 1] >= 0 ? groundY[px + 1] : groundY[px]) + 1;
      const s = Math.max(-0.55, Math.min(0.22, p1 - p0));
      mask.setTransform(1 + .62 * s, 1.3 * s, -.62, -.30, pad + px + .62 * p0, pad + 1.3 * p0);
      mask.drawImage(source, px, 0, 1, base + 1, -0.35, 0, 1.7, base + 1);
    }
  }
  if (arch) {
    // Single-pass continuous piecewise projection grounded cleanly at both pier feet (zero ghost block/double-draw).
    const mid = Math.floor(w / 2);
    const left = Math.max(...bottomY.subarray(0, mid)), right = Math.max(...bottomY.subarray(mid));
    const x0 = Math.round((bottomY.indexOf(left) + bottomY.lastIndexOf(left, mid - 1)) / 2);
    const x1 = Math.round((bottomY.indexOf(right, mid) + bottomY.lastIndexOf(right)) / 2);
    const span = Math.max(1, x1 - x0);
    const rawSlope = (right - left) / span;
    const project = (x: number, end: number, pivot: number, slope = 0) => {
      mask.setTransform(1 + .62 * slope, 1.3 * slope, -.62, -.30, pad + x + .62 * pivot, pad + 1.3 * pivot);
      mask.drawImage(source, x, 0, end - x, h, 0, 0, end - x, h);
    };
    const sL = 0.2;
    project(0, x0, left + 1 - sL * x0, sL);
    project(x0, x1, left + 1, rawSlope);
    project(x1, w, right + 1, -0.35);
  } else if (actor || upright) {
    // Project each axle at its contact height, joining the two flat sections
    // continuously. Extending the slope across the whole vehicle can collapse
    // its silhouette to a line when the wheelbase aligns with the sunlight.
    const project = (x: number, end: number, pivot: number, slope = 0) => {
      mask.setTransform(1 + .62 * slope, 1.3 * slope, -.62, -.30, pad + x + .62 * pivot, pad + 1.3 * pivot);
      mask.drawImage(source, x, 0, end-x, h, 0, 0, end-x, h);
    };
    let split = false;
    if (w >= 96 || upright) {
      const mid = w / 2;
      const left = Math.max(...bottomY.subarray(0, mid));
      const right = Math.max(...bottomY.subarray(mid));
      const x0 = bottomY.indexOf(left) + 5, x1 = bottomY.lastIndexOf(right) - 5;
      if (left !== right && x1 - x0 >= w / 5 && Math.min(left,right) >= (upright ? bottom : foot) - band) {
        // Keep the 2x2 shadow matrix well away from its singularity (slope = 0.30/0.62 ≈ 0.484)
        // so wide diagonal trailers keep a solid silhouette instead of collapsing to a thin line.
        const rawSlope = (right - left) / (x1 - x0);
        const slope = Math.max(-0.22, Math.min(0.22, rawSlope));
        const midY = (left + right) / 2 + 1;
        project(0, x0, midY - slope * (x1 - x0) / 2);
        project(x0, x1, midY - slope * (x1 - x0) / 2, slope);
        project(x1, w, midY + slope * (x1 - x0) / 2);
        split = true;
      }
    }
    if (!split) project(0, w, Math.max(...bottomY) + 1);
  }
  // Smooth once at native resolution, never during the frame loop.
  function soften(target: ShadowLayer, horizontal: boolean) {
    const { canvas } = target;
    source.width = canvas.width; source.height = canvas.height;
    if (horizontal) {
      ctx.globalCompositeOperation = 'lighter';
      for (const dx of [-1, 0, 1]) {
        ctx.globalAlpha = dx ? .16 : .68;
        ctx.drawImage(canvas, dx, 0);
      }
    } else {
      ctx.filter = actor ? 'blur(0.55px)' : 'blur(1.2px)';
      ctx.drawImage(canvas, 0, 0);
    }
    const out = canvas.getContext('2d')!;
    out.resetTransform(); out.globalAlpha = 1;
    out.globalCompositeOperation = 'copy';
    out.drawImage(source, 0, 0);
  }
  soften(contact, true); if (!low) soften(cast, false);
  return { contact, cast };
}

function lighting(g: GameState, phase:number, flagDrop:number) {
  const flags = eraFlags(g);
  const overcast = flags.mourning || g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust';
  const ao = .22 + (overcast ? .04 : .16)*(1-smoothstep(0,2,phase));
  const sun = overcast ? 0 : phase <= 1
    ? .35 - .12 * smoothstep(0, 1, phase)
    : .23 * (1 - smoothstep(1, 1.45, phase));
  return { phase, flagDrop, gain:lampGain(phase), ao, sun, festival:flags.festival, emitters:[] as LightEmitter[],
    bankLights:[] as LightEmitter[],
    screen:undefined as {x:number;y:number;w:number;h:number}|undefined,
    lens:undefined as XY|undefined, porchLamp:false };
}
type Lighting = ReturnType<typeof lighting>;

function groundShadow(c:C,a:Vertical,lights:Lighting,t:number) {
  const key=a.key==='pole' ? 'power_pole_v8' : a.key;
  const img=art[key];
  if (!img) return;
  const config=propSheets[key];
  const upright=key.startsWith('tree_') || key==='prop_loudspeaker_v5';
  if (!config && !upright && !a.id && !key.startsWith('house_') && a!==basin && key!=='cattle_shed_v7' && a!==bridge) return;
  const [cols,rows,foot,kind]=config ?? [1,1,img.height,upright?'upright':'base'];
  const frame=propFrame(a,t), row=a.row??0;
  const support=key==='aqueduct_arch_v5' ? 'arch' : key==='village_props_v6' && row ? 'low' :
    key==='village_details_v11' && (row===0 && frame===3 || row===1 && frame===1) ? 'upright' : kind;
  const {contact,cast}=cachedShadow(img,{cols,rows,foot,frame,row,flip:a.flip},support);
  const scale=key==='drying_mats_v8' ? .5 : 1;
  c.save();
  c.translate(a.x,a.y);
  c.scale(scale,scale);
  if (lights.sun>0 && support!=='low') {
    c.globalAlpha=lights.sun;
    c.drawImage(cast.canvas,cast.ox,cast.oy);
  }
  c.globalAlpha=lights.ao*(support==='low' ? .68 : 1);
  c.drawImage(contact.canvas,contact.ox,contact.oy);
  c.restore();
}

function fallbackProp(c:C, x:number, y:number, col:number, row:number) {
  c.save(); c.translate(x,y);
  const box = (x:number,y:number,w:number,h:number,color:string) => {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  };
  const wood='#63382b', rim='#bc7945', iron='#343042';
  if (col===0) {
    for (const sign of [-1,1]) for (let k=0;k<12;k++) box(sign*k-1,-36+k*3,3,4,wood);
    if (row) {
      box(-10,-36,21,11,iron); box(10,-35,6,5,'#ede5bf');
      for (const dx of [-7,6]) oval(c,dx,-42,6,6,iron);
    } else {
      box(-2,-42,4,17,wood); box(-6,-26,12,15,iron); box(-4,-24,8,10,'#ffedac');
    }
  } else if (col===2 || (!row && col===3)) {
    box(-12,-6,24,6,iron);
    if (row) box(-2,-40,4,38,wood);
    const fy=row?-45:col===3?-8:-21;
    box(-6,fy-3,12,12,'#ea5424'); box(-3,fy-8,6,13,'#ffce54');
    if (col===3) { box(-14,-23,28,13,iron); box(-12,-23,24,3,'#e5be8c'); }
  } else {
    for (const dx of [-17,13]) box(dx,-11,4,11,wood);
    box(-21,-15,42,6,rim);
    if (!row) for (const dx of [-18,1]) {
      box(dx,-33,16,18,wood); box(dx,-28,16,3,rim);
    }
    else if (col===1) for (const dx of [-11,0,11]) oval(c,dx,-19,5,5,'#ffd054');
  }
  c.restore();
}

// Measured on the 512×320 production atlas. Column 48 is the transparent
// gap between the mast and the fabric, including its dark outline.
function drawLandmark(c:C,a:Vertical,t:number,lights:Lighting) {
  const img=art[a.key];
  if (!img) return;
  const {x,y,frame,row}=a, left=x-64, top=y-152;
  if (!row && frame===0 && lights.flagDrop>0) {
    c.drawImage(img,0,0,48,160,left,top,48,160);
    c.drawImage(img,48,60,80,100,left+48,top+60,80,100);
    c.drawImage(img,48,0,80,60,left+48,top+Math.round(46*lights.flagDrop),80,60);
  } else cell(c,a.key,x,y,4,2,frame,row,a.flip,152);
  if (!lights.gain || row!==1) return;
  if (frame===3) {
    const lx=left+77, ly=top+84;
    lights.emitters.push({x:lx,y:ly,radius:78,color:'#ffb456',coreAlpha:.88,haloAlpha:.21,kind:'lantern'},
      {x:lx,y,radius:47,aspect:.28,color:'#ffc772',coreAlpha:.48,haloAlpha:.19,kind:'lantern'});
  } else if (frame===1) {
    for (const dx of [-43,43]) lights.emitters.push({x:x+dx,y:y-97,radius:62,color:'#ff7336',
      coreAlpha:.7,haloAlpha:.15,kind:'lantern'});
  } else if (frame===0 && lights.festival==='national_day_cinema') {
    const w=94,h=43;
    const sx=left+16,sy=top+26;
    lights.screen={x:sx+w/2,y:sy+h/2,w,h};
    c.fillStyle='rgba(218,236,255,'+lights.gain*(.36+.08*Math.sin(t*47))+')';
    c.fillRect(sx,sy,w,h);
    lights.emitters.push({x:sx+w/2,y:sy+h/2,radius:w*.8,color:'#d5eaff',coreAlpha:.94,haloAlpha:.14,kind:'cinema'});
  }
}

function drawObject(c: C, a: Vertical, t: number, g: GameState, lights: Lighting) {
  const { key, x, y, actor } = a;
  const lit = lights.gain>0;
  const { emitters } = lights;
  if(a===basin){ distribution(c,g,t,lights.phase); return; }
  if (actor) {
    if(!art[key]) return;
    c.save();
    c.globalAlpha = actor.alpha;
    if (actor.swimming) {
      c.strokeStyle = '#ccfff1be';
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(x, y, 15 + Math.sin(actor.phase), 3, 0, 0, Math.PI * 2);
      c.stroke();
    } else if(key==='buffalo_plow_team_v8_s64'||key==='buffalo_plow_team_s64'){
      const dir=actor.row===0?1:-1, legacy=key==='buffalo_plow_team_s64';
      const blade=x-dir*23, soil=y-(legacy && dir===1?13:0);
      const pulse=Math.sin(actor.phase);
      for(const sign of [-1,1]){
        c.fillStyle='#d3dfbd96'; c.fillRect(blade+sign*Math.round(10+pulse*2)-4,soil+2,8,1);
      }
      for(let j=0;j<3;j++){
        const u=(actor.phase/(2*Math.PI)+j/3)%1;
        c.fillStyle=j===1?'#704830':'#4d3222';
        c.fillRect(blade-dir*Math.round(3+u*14),soil+2-Math.round(16*u*(1-u)),4-j,2+j%2);
      }
    }
    cell(c, key, x, y - actor.lift, actor.cols, actor.rows, actor.frame, actor.row, actor.flip, actor.foot);
    if (actor.carriesLantern && actor.cols === 8 && art.villager_idle_gather_s64) {
      // Keep the lantern prop when a festival walker switches to directional strides.
      c.drawImage(art.villager_idle_gather_s64, 40, 156, 11, 14,
        Math.round(x) + (actor.flip ? -19 : 8), Math.round(y - actor.lift) - 30, 11, 14);
    }
    if (lit && lights.festival && ((actor as { carriesLantern?: boolean }).carriesLantern ||
        (actor.key === 'villager_idle_gather_s64' && actor.row === 2 && actor.frame === 0) ||
        (actor.key === 'festival_crowd_v9_s64' && actor.row === 1 && actor.frame === 2))) {
      emitters.push({ x:x+(actor.flip?-12:12), y:y-actor.lift-actor.foot+32, radius:66,
        color:'#ff803b', coreAlpha:.68*actor.alpha, haloAlpha:.11*actor.alpha, kind:'lantern' });
    }
    c.restore();
    return;
  }
  if (a.frame !== undefined) {
    const frame=propFrame(a,t);
    if (key==='plaza_landmarks_v11') return drawLandmark(c,a,t,lights);
    if (key.endsWith('_v11') && propSheets[key]) {
      const [cols,rows,foot]=propSheets[key];
      cell(c,key,x,y,cols,rows,frame,a.row,a.flip,foot);
      return;
    }
    if (key === 'festival_night_props_v9') {
      if (art[key]) cell(c,key,x,y,4,2,a.frame,a.row,false,60);
      else fallbackProp(c,x,y,a.frame,a.row??0);
      if (lit) {
        if (!a.row && a.frame===0) {
          emitters.push({x,y:y-20,radius:170,color:'#fff0bf',coreAlpha:.94,haloAlpha:.16,kind:'gas'});
        } else if (a.frame===2 || (!a.row && a.frame===3)) {
          const pulse = .91 + .06*Math.sin(t*9+x) + .03*Math.sin(t*19+y);
          emitters.push({x,y:y-(a.row?49:a.frame===2?25:10),radius:a.row?98:a.frame===2?146:112,
            color:'#ff712c',coreAlpha:.94*pulse,haloAlpha:.21*pulse,kind:'fire'});
        } else if (a.row===1 && a.frame===0) {
          lights.lens=[x+16,y-39];
          emitters.push({x:x+16,y:y-39,radius:46,color:'#e2eeff',coreAlpha:.66,haloAlpha:.12,kind:'cinema'});
        }
      }
    } else if(key==='era_noticeboards_v8'){
      if(art[key]) cell(c,key,x,y,4,2,a.frame,a.row,false,60);
    } else if(key==='era_political_festival_v7'){
      if (lit && a.row===1 && a.frame===0) {
        emitters.push({x:x+Math.sin(t*1.6+x)*2,y:y-38,radius:112,color:'#ff6933',
          coreAlpha:.82,haloAlpha:.17+.02*Math.sin(t*3+x),kind:'lantern'});
      }
      if (a.frame===3 && a.row===0 && lights.flagDrop>0 && art[key]){
        const img=art[key];
        // Keep the finial, shaft and base fixed. Move only the cloth to the midpoint.
        c.drawImage(img,192,0,24,64,x-32,y-60,24,64);
        c.drawImage(img,216,27,40,37,x-8,y-33,40,37);
        c.drawImage(img,216,0,40,27,x-8,y-60+Math.round(20*lights.flagDrop),40,27);
      } else cell(c,key,x,y,4,3,a.frame,a.row,false,60);
      if (lit && a.row===1 && a.frame===2) {
        lights.screen={x,y:y-28,w:48,h:32};
        c.fillStyle='rgba(218,236,255,'+lights.gain*(.36+.08*Math.sin(t*47))+')';
        c.fillRect(x-24,y-44,48,32);
        emitters.push({x,y:y-28,radius:95,color:'#d5eaff',coreAlpha:.94,haloAlpha:.14,kind:'cinema'},
          {x,y:y+51,radius:125,color:'#c8dfff',coreAlpha:.56,haloAlpha:.09,kind:'cinema'});
      }
    } else if (key === 'karst_foothill_belt_v6') {
      cell(c, key, x, y, 3, 1, a.frame);
    } else if (key === 'river_rocks_v6') cell(c, key, x, y, 4, 1, a.frame, 0, false, 55);
    else {
      const frost=g.season==='winter' && (key==='foliage_pack_v6' || key==='village_props_v6' && a.row);
      if (frost) { c.save(); c.filter='grayscale(85%) sepia(25%) brightness(1.12)'; }
      cell(c,key,x,y,4,2,frame,a.row,a.flip,53);
      if (frost) c.restore();
    }
    return;
  }
  if (a.crop !== undefined) {
    cell(c, key, x, y, 4, key.startsWith('rice') ? 3 : 1, wind(x, y, t), a.crop);
    return;
  }
  if (key === 'pole') {
    const idx=a.poleIdx??0;
    if (lit && idx===poleCoords.length-1 && g.nodes.water_reservoir.level>=3) {
      // Second 64×160 cell: bulb (42,63), centre 32 and foot 152.
      emitters.push({x:x+10,y:y-89,radius:155,color:'#fff0bf',coreAlpha:.93,haloAlpha:.22,kind:'lamp'});
    }
    if(idx>0){
      const [px,py]=poleCoords[idx-1];
      const steps=2*Math.max(Math.abs(x-px),Math.abs(y-py))+100;
      c.fillStyle='#39333b';
      for(const dx of [-14,14]) for(let i=0;i<=steps;i++){
        const u=i/steps, sag=16*(Math.cosh(1)-Math.cosh(2*u-1));
        const lamp=art.power_pole_v8 && idx===poleCoords.length-1;
        const ex=lamp?-10:dx, ey=lamp?(dx<0?-143:-123):-137;
        c.fillRect(Math.round(px+dx+(x+ex-px-dx)*u),Math.round(py-137+(y+ey-py+137)*u+sag),1,1);
      }
    }
    if(art.power_pole_v8) cell(c,'power_pole_v8',x,y,2,1,Number(idx===poleCoords.length-1),0,false,152);
    else {
      c.fillStyle='#48372c'; c.fillRect(x-3,y-144,7,145); c.fillRect(x-21,y-134,43,5);
      c.fillStyle='#a68055'; c.fillRect(x-2,y-143,3,142); c.fillRect(x-20,y-134,40,2);
      c.fillStyle='#655440'; c.fillRect(x-5,y-12,11,12);
      if (idx===poleCoords.length-1) {
        c.fillStyle='#48372c'; c.fillRect(x,y-104,12,3); c.fillRect(x+9,y-102,3,11);
        c.fillRect(x+4,y-94,13,4);
      }
      for(const dx of [-14,14]){
        c.fillStyle='#343940'; c.fillRect(x+dx-2,y-140,5,6);
        c.fillStyle='#e4e3cc'; c.fillRect(x+dx-2,y-139,4,4);
      }
    }
    return;
  }
  const img = art[key];

  if (key === 'prop_sampan_v5') wake(c, x, y - 7, t);
  if (a.mist) c.globalAlpha = 1 - a.mist;
  cell(c, key, x, y, 1, 1, 0, 0, a.flip);
  c.globalAlpha = 1;
  if (key === 'aqueduct_arch_v5') aqueductWater(c,x,y,t,dry(g),g,lights.phase);
  if(a.id==='hq_granary'){
    if(eraFlags(g).mourning){
      // The three granary facades also contain a baked-in flag. Restore the
      // masonry behind the cloth and lower only its silhouette on the shaft.
      const [sx,sy,w,h]=key.endsWith('t1')?[198,126,23,24]:
        key.endsWith('t2')?[195,130,25,27]:[242,157,22,28];
      const dx=Math.round(x-img.width/2)+sx, dy=y-img.height+sy;
      c.save();
      c.beginPath(); c.moveTo(dx,dy); c.lineTo(dx+w,dy+8);
      c.lineTo(dx+w,dy+h); c.lineTo(dx,dy+h-5); c.closePath(); c.clip();
      c.drawImage(img,sx,sy-h,w,h,dx,dy,w,h);
      c.restore();
      c.save(); c.translate(dx,dy+20);
      c.beginPath(); c.moveTo(0,2); c.lineTo(w-2,9); c.lineTo(w-2,h-2); c.lineTo(0,h-7);
      c.closePath(); c.clip(); c.drawImage(img,sx,sy,w,h,0,0,w,h); c.restore();
    }
    if(g.season==='autumn' && (g.weatherState==='monsoon_rain'||g.weatherState==='typhoon_gust')) coveredMats(c);
  }
  if (a.id === 'water_reservoir') waterfall(c,t,g.nodes.water_reservoir.level,g,lights.phase);
  if (key.startsWith('house_') && details[key]) {
    const [, , sx, sy] = details[key];
    const hiddenFlue = key === 'house_horsehead_v11';
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + t * 0.19 + noise(x)) % 1;
      c.globalAlpha = (hiddenFlue ? 0.18 : 0.34) * (1 - u);
      oval(
        c,
        Math.round(x + sx + u * 24 + Math.sin(u * 9) * 5),
        Math.round(y + sy - u * 59),
        3 + u * 7,
        3 + u * 4,
        '#ffefdf',
      );
    }
    c.globalAlpha = 1;
  }
  if (img && BUILDING_LIGHTS[key]) drawBuildingWindowLights(c,key,x,y,t,g,emitters,lit,lights.gain,lights.porchLamp && a.id==='hq_granary');
  if (key === 'construction_site_v5') {
    for (let i = 0; i < 12; i++) {
      const u = (i / 12 + t * 0.22) % 1;
      c.globalAlpha = 0.45 * (1 - u);
      c.fillStyle = i % 2 ? '#f3e1b8' : '#d8c398';
      c.fillRect(
        Math.round(x - 32 + noise(i) * 68 + Math.sin(u * 6 + i) * 3),
        Math.round(y - 26 - u * 30),
        3,
        2,
      );
    }
    c.globalAlpha = 1;
  }
}
export function grassPositions(g:GameState){
  const roads=ROAD_EDGES.map(e=>({path:roadPoints(e),radius:e.width/2+14}));
  const boxes=buildings(g).map(a=>{
    const [w,h]=spriteSize(a.key);
    return {l:a.x-w/2-9,r:a.x+w/2+9,t:a.y-h,b:a.y+12};
  });
  const points:XY[]=[];
  for(let i=0;i<30000 && points.length<(g.season==='winter'?880:1600);i++){
    const x=Math.round(10+noise(i+337)*(WORLD_W-20)), y=Math.round(402+noise(i+9182)*(WORLD_H-420));
    if(plazaClearance(x,y)||wet(x,y,g.nodes.water_canal.level,18)||
       fields.some(f=>x>=f.left-8&&x<=f.right+8&&[x-8,x,x+8].some(px=>{
         const [u,v]=f.edges(Math.max(f.left,Math.min(px,f.right)));
         return y>=u-9&&y<=v+27;
       }))||boxes.some(b=>x>=b.l&&x<=b.r&&y>=b.t&&y<=b.b)||
       roads.some(r=>nearPath(x,y,r.path,r.radius))) continue;
    points.push([x,y]);
  }
  return points;
}
let atlas:HTMLCanvasElement|undefined;
function grassAtlas(){
  if(atlas) return atlas;
  atlas=document.createElement('canvas');
  atlas.width=64; atlas.height=48;
  const c=atlas.getContext('2d')!;
  const colors=[['#527536','#a2c957'],['#315f32','#79a747'],['#826f34','#cebb5b'],['#968665','#e4d6aa']];
  colors.forEach((pal,row)=>{
    for(let f=0;f<4;f++) for(let blade=0;blade<5;blade++){
      const h=5+(blade*3+row)%5;
      for(let j=0;j<h;j++){
        c.fillStyle=pal[Number(j>h*.55)];
        c.fillRect(f*16+4+blade*2+Math.round((f-1.5+blade-2)*(j/h)**2),row*12+10-j,1,1);
      }
    }
  });
  return atlas;
}
function atmosphere(c:C,g:GameState,t:number,left:number,top:number,w:number,h:number){
  for(let i=0;i<5;i++){
    const x=((400+i*840+t*14)%(WORLD_W+600))-300,y=390+(i*683)%1650;
    c.save();
    c.translate(x,y); c.rotate(-.43); c.scale(1,.46);
    const cloud=c.createRadialGradient(0,0,20,0,0,330);
    cloud.addColorStop(0,'#28385229'); cloud.addColorStop(1,'#28385200');
    c.fillStyle=cloud; c.fillRect(-330,-330,660,660); c.restore();
  }
  if(eraFlags(g).mourning){
    c.fillStyle='#1d242e3b'; c.fillRect(left,top,w,h);
    const haze=c.createLinearGradient(0,0,0,1550);
    haze.addColorStop(0,'#bfc9d579'); haze.addColorStop(1,'#aab2bc10');
    c.fillStyle=haze;
  } else if(g.season==='winter') c.fillStyle='#6d8eb512';
  else if(g.weatherState==='monsoon_rain'||g.weatherState==='typhoon_gust') return;
  else {
    const sun=c.createLinearGradient(0,0,WORLD_W,WORLD_H);
    sun.addColorStop(0,g.season==='autumn'?'#ffcf781a':'#fff2c414');
    sun.addColorStop(1,'#00000000'); c.fillStyle=sun;
  }
  c.fillRect(left,top,w,h);
}
function radial(c:C, e:LightEmitter, cut:boolean) {
  const {x,y,radius:r,color} = e;
  c.save();
  c.translate(x,y); c.scale(1,e.aspect??1); c.translate(-x,-y);
  const tint = cut ? '#ffffff' : color;
  const glow = c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,tint);
  glow.addColorStop(.31,tint+(cut?'92':'6c'));
  glow.addColorStop(.7,tint+'16');
  glow.addColorStop(1,tint+'00');
  c.globalAlpha = cut ? e.coreAlpha : e.haloAlpha;
  c.fillStyle = glow;
  c.fillRect(x-r,y-r,r*2,r*2);
  c.restore();
}

function lampCone(c:C,x:number,y:number) {
  // Soft feathered bulb glow + layered radial cone + elliptical warm ground pool (no hard trapezoid edges).
  const bulb = c.createRadialGradient(x, y, 0, x, y, 26);
  bulb.addColorStop(0, '#fff8da88');
  bulb.addColorStop(.32, '#ffe9aa38');
  bulb.addColorStop(1, '#ffe29b00');
  c.fillStyle = bulb;
  c.fillRect(x - 26, y - 26, 52, 52);
  for (const [cy, rx, ry, a0, a1] of [
    [y + 38, 34, 48, '#ffebb224', '#ffe29b0a'],
    [y + 66, 58, 56, '#ffe5a31c', '#ffd98406'],
  ] as const) {
    c.save();
    c.translate(x, cy);
    c.scale(1, ry / rx);
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    glow.addColorStop(0, a0);
    glow.addColorStop(.52, a1);
    glow.addColorStop(1, '#ffe29b00');
    c.fillStyle = glow;
    c.fillRect(-rx, -rx, rx * 2, rx * 2);
    c.restore();
  }
  c.save();
  c.translate(x, y + 92);
  c.scale(1, .28);
  const pool = c.createRadialGradient(0, 0, 0, 0, 0, 82);
  pool.addColorStop(0, '#ffe8ae42');
  pool.addColorStop(.48, '#ffd98e1c');
  pool.addColorStop(1, '#ffd98e00');
  c.fillStyle = pool;
  c.fillRect(-82, -82, 164, 164);
  c.restore();
  oval(c, x, y, 3, 2, '#fff8dc');
}

function cinemaBeam(c:C,t:number,screen:NonNullable<Lighting['screen']>,[lx,ly]:XY,gain:number) {
  const {x,y,w,h}=screen, top=y-h/2;
  c.save();
  c.beginPath(); c.moveTo(lx-2,ly); c.lineTo(x-w/2,top);
  c.lineTo(x+w/2,top); c.lineTo(lx+2,ly); c.closePath(); c.clip();
  const beam=c.createLinearGradient(lx,ly,x,top);
  beam.addColorStop(0,'#c6e1ff58'); beam.addColorStop(.68,'#cce6ff1c'); beam.addColorStop(1,'#ecf6ff30');
  c.globalAlpha=gain*(.86+.12*Math.sin(Math.floor(t*16)*8.3));
  c.fillStyle=beam; c.fill();
  c.fillStyle='#e2f2ff85';
  for(let i=0;i<42;i++){
    const u=(noise(i+4)+t*.047)%1;
    c.fillRect(Math.round(lx+(x-lx+(noise(i+11)-.5)*w)*u+Math.sin(t+i)*2.5),Math.round(ly+(top-ly)*u),1,1);
  }
  c.restore();
}

function lightmap(c:C, canvas:HTMLCanvasElement, lights:Lighting, g:GameState, t:number,
  left:number, top:number, w:number, h:number) {
  const width=Math.ceil(w), height=Math.ceil(h);
  if (canvas.width!==width) canvas.width=width;
  if (canvas.height!==height) canvas.height=height;
  const m=canvas.getContext('2d')!;
  m.save();
  m.clearRect(0,0,width,height);
  const p=lights.phase;
  const night=lights.festival==='mid_autumn_harvest'?'#14204894':g.season==='winter'?'#0c1638a3':'#101a3e9e';
  const sky=m.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,phaseColor(p,'#d9762600','#d976264e',night));
  sky.addColorStop(.55,phaseColor(p,'#a8542800','#a8542856',night));
  sky.addColorStop(1,phaseColor(p,'#5e352800','#5e35285a',night));
  m.fillStyle=sky;
  m.fillRect(0,0,width,height);
  m.translate(-left,-top);
  m.globalCompositeOperation='destination-out';
  // Core and halo intensities already include the phase gain.
  const visible=lights.emitters.filter(({x,y,radius:r})=>x+r>=left && x-r<=left+w && y+r>=top && y-r<=top+h);
  for (const e of visible) radial(m,e,true);
  m.restore();
  c.save();
  c.globalCompositeOperation='source-over';
  c.drawImage(canvas,left,top);
  c.globalCompositeOperation='lighter';
  for (const e of visible) {
    radial(c,e,false);
    c.globalAlpha=lights.gain;
    if (e.kind==='lamp') lampCone(c,e.x,e.y);
    if (e.kind==='fire' && e.radius>=100) {
      for (let i=0;i<10;i++) {
        const u=(noise(e.x+i)+t*(.52+noise(i)*.45))%1;
        c.globalAlpha=(1-u)*.86*lights.gain;
        c.fillStyle=i%3?'#ffad44':'#ffdf79';
        c.fillRect(Math.round(e.x+12*(noise(i+7)-.5)+Math.sin(u*6+i)*u*9),Math.round(e.y-4-u*39),1,2);
      }
      c.globalAlpha=1;
    }
  }
  if (lights.screen && lights.lens) cinemaBeam(c,t,lights.screen,lights.lens,lights.gain);
  if (top<1920 && top+h>1530) riverReflections(c,g,t,lights.bankLights,lights.phase);
  c.restore();
}

export function createIsoRenderer() {
  let lightPhase:number|undefined, startPhase=0, target=-1, started=0;
  let mast=0, initialized=false;
  let lightCanvas: HTMLCanvasElement | undefined;
  let village: ReturnType<typeof createVillage> | undefined,
    lastT = 0,
    schedule = '';
  let stamp = '',
    scene: ReturnType<typeof landscape> | undefined;
  function render(
    c: C,
    g: GameState,
    t: number,
    left: number,
    top: number,
    w: number,
    h: number,
    mark: MapNodeId | null,
  ) {
    c.imageSmoothingEnabled=false;
    const flags=eraFlags(g);
    const goal=targetPhase(g);
    if (lightPhase===undefined || t<lastT) {
      lightPhase=startPhase=target=goal;
      mast=Number(flags.mourning);
    }
    if (target!==goal) {
      started=t; startPhase=lightPhase; target=goal;
    }
    const span=Math.abs(target-startPhase);
    lightPhase=span ? startPhase+(target-startPhase)*smoothstep(0,1.1*span,t-started) : target;
    const step=Math.max(0,t-lastT)/1.25;
    mast=Math.max(0,Math.min(1,mast+(flags.mourning ? step : -step)));
    const lights=lighting(g,lightPhase,smoothstep(0,1,mast));
    if (!initialized) {
      for (const [key,img] of Object.entries(art))
        if (!/^(tile_|karst_peak|karst_gorge|karst_foothill|rice_|corn_|sugarcane_)/.test(key)) pixelsFor(img);
      initialized=true;
    }
    const festival=g.activeFestival;
    const sig = [
      Object.keys(art).length,Boolean(art.festival_night_props_v9),festival?.venue,festival?.eventId,festival?.famineQuiet,festival?.herderRelievedByCadre,
      g.year,Boolean(art.drying_mats_v8),...Object.values(flags),g.livestock.oxenHealthy,g.industrialEra,g.machinery.handTractors,
      g.season,
      g.weatherState,
      g.disposalAct5.landSplitSigned,
      g.nodes.water_canal.durability < 75,
      ...Object.values(g.nodes).map((n) => n.level + ':' + n.underConstruction + ':' + (n.irrigationCoverage>0)),
    ].join('|');
    if (!scene || sig !== stamp) {
      scene = landscape(g);
      stamp = sig;
    }
    lights.porchLamp=!flags.festival && g.year<=1964 && g.nodes.water_reservoir.level<3 &&
      !scene.objects.some(a=>a.key==='plaza_landmarks_v11' && a.frame===3 && a.row===1);
    const next = [
      sig,
      g.industrialEra,
      g.machinery.handTractors,
      g.youth.arrived,
      Math.min(2, g.livestock.oxenHealthy),
      g.nodes.water_canal.durability < 85,
      g.currentPlan.reservePoolRatio >= 5,
      g.nodes.slot_education.pausedForDoubleRush,
    ].join('|');
    if (!village || schedule !== next) {
      village = createVillage(g);
      schedule = next;
    } else if (t > lastT) village.step(Math.min(0.1, Math.max(0, t - lastT)));
    lastT = t;
    // Ground is immutable between state changes. No tile draws below this pass.
    c.drawImage(scene.base, 0, 0);
    const palette=['spring','summer','autumn','winter'].indexOf(g.season);
    const atlas=grassAtlas();
    for(const [x,y] of scene.grass){
      if(x<left-20||x>left+w+20||y<top-20||y>top+h+20) continue;
      c.drawImage(atlas,wind(x,y,t)*16,palette*12,16,12,x-8,y-11,16,12);
      if(!palette && (x+y)%23===0){
        c.fillStyle=x%2?'#fff7df':'#ffda55'; c.fillRect(x,y-9,2,2);
      }
    }
    water(c,g,t,scene.trees,left,top,w,h,lightPhase);
    if (top < 182) {
      c.fillStyle = phaseColor(lightPhase,'#bcd8cf','#e49752','#3c4e75');
      c.fillRect(0, 0, WORLD_W, 182);
    }
    const list: Vertical[] = scene.objects.filter((a) => {
      const building = !!BUILDING_LIGHTS[a.key] || a.key==='construction_site_v5';
      const radius = a.crop !== undefined ? 32 : building ? 410 : 260;
      return (
        a.x + radius >= left &&
        a.x - radius <= left + w &&
        a.y >= top - (a.crop !== undefined ? 12 : 280) &&
        a.y <= top + h + (a.crop !== undefined ? 66 : 410)
      );
    });
    for (const a of list) if (a.crop===undefined) groundShadow(c,a,lights,t);
    if (g.season==='autumn' && ['monsoon_rain','typhoon_gust'].includes(g.weatherState)) {
      for (const [frame,x] of [1654,1720,1830,1896].entries())
        groundShadow(c,{key:'drying_mats_v8',x,y:1113,row:1,frame},lights,t);
    }
    const deckActors: Actor[] = [];
    for (const agent of village.agents) {
      if (agent.x < left-144 || agent.x > left+w+144 || agent.y < top-56 || agent.y > top+h+100) continue;
      const actor = pose(agent);
      if (actor.alpha <= 0) continue;
      if (onBridgeDeck(actor.x, actor.y)) deckActors.push(actor);
      else actorShadow(c, actor, lights);
      list.push({ ...actor, actor });
    }
    const sampan = boat(t);
    if (Math.abs(sampan.x - bridge.x) < 205) drawObject(c, sampan, t, g, lights);
    else list.push(sampan);
    // Feet on the deck or in a gate must render above the corresponding facade.
    const depth = (a: Vertical) =>
      a === bridge ? bridge.y - 180 : a.key.startsWith('house_') || (a.id && slots[a.id]) ? a.y - 42 : a.y;
    list.sort((a, b) => depth(a) - depth(b));
    for (const a of list) {
      const first=lights.emitters.length;
      drawObject(c, a, t, g, lights);
      if (!BUILDING_LIGHTS[a.key]) for (let i=first;i<lights.emitters.length;i++) {
        const emitter=lights.emitters[i];
        if (emitter.radius>=80 && emitter.kind!=='cinema') lights.bankLights.push({...emitter});
        emitter.coreAlpha*=lights.gain;
        lights.emitters[i].haloAlpha*=lights.gain;
      }
      if (a === bridge) for (const actor of deckActors) actorShadow(c, actor, lights);
    }
    atmosphere(c,g,t,left,top,w,h);
    if (mark) {
      const { x, y } = getMapAnchor(mark);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = '#ffde78';
        c.fillRect(x + Math.round(noise(i) * 130) - 65, y - Math.floor((t * 38 + i * 17) % 100), 3, 4);
      }
    }
    if (top < 225) {
      const fog = c.createLinearGradient(0, 0, 0, 225);
      const mist = phaseColor(lightPhase,'#cfe5dc','#d9894c','#2b3c60');
      fog.addColorStop(0, mist+'ba');
      fog.addColorStop(1, mist+'00');
      c.fillStyle = fog;
      c.fillRect(0, 0, WORLD_W, 225);
    }
    if (g.weatherState === 'cold_dew_wind' || g.weatherState === 'spring_drought') {
      c.fillStyle = g.weatherState === 'cold_dew_wind' ? '#748dac2b' : '#ed983b1f';
      c.fillRect(left, top, w, h);
    }
    if (!flags.festival && (g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust')) {
      c.fillStyle = '#18335b33';
      c.fillRect(left, top, w, h);
      const drops: XY[] = [];
      for (let i = 0; i < 480; i++)
        drops.push([left + ((noise(i) * w + t * 95) % w), top + ((noise(i + 5) * h + t * 320) % h)]);
      for (const [x, y] of drops)
        line(
          c,
          [
            [x, y],
            [x + 3, y + 9],
          ],
          '#d3eeee88',
        );
    }
    if (lightPhase>.01 && w>0 && h>0)
      lightmap(c,lightCanvas??=document.createElement('canvas'),lights,g,t,left,top,w,h);
  }
  return Object.defineProperty(render,'lightPhase',{ get:()=>lightPhase });
}
