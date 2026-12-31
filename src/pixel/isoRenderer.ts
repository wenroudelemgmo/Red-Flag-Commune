import type { GameState, MapNodeId, TimeOfDay } from '../engine/types';
import { art, cell, type Sizes } from './isoSprites';
import { BUILDING_LIGHTS, drawBuildingWindowLights, phaseColor, smoothstep, lampGain, targetPhase, type LightEmitter } from './buildingLights';
import {
  DEFAULT_LIGHTING_SETTINGS,
  TILT_SHIFT_DOF_SUPPORTED,
  type ActiveRenderBackend,
  type LightingSettings,
} from './lightingConfig';
import {
  createDayNightState,
  evaluateAtmosphere,
  stepDayNightCycle,
  type AtmosphereGrading,
  type DayNightState,
  type OverrideReason,
  type TimeSlot,
} from './dayNightCycle';
import { noise, seasons } from './isoPalette';
import {
  buildings, houses, shed, pigsty, meadow, ARCHES, PIGSTY_ZONE, DRYING_MATS, RAIN_PUDDLES, VEGETABLE_GARDENS,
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
  ROAD_EDGES, visibleRoad, COVERED_MATS, yardMode, terraceAccess,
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
import { water, waterfall, boat, wake, distribution, aqueductWater, riverReflections, puddles } from './water';
import { dimensions } from './spriteDimensions';
import { pose, createVillage, isHumanAgent, isFieldWorker } from './isoEntities';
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
  if(plazaClearance(x,y,0,0) && y>=1025) return 'hq_granary';
  return fieldAt(x, y)?.id ?? null;
}
type C = CanvasRenderingContext2D;
type Vertical = ObjectAt & {
  frame?: number;
  row?: number;
  flip?: boolean;
  crop?: number;
  poleIdx?: number;
  clearing?: MapNodeId;
  chalk?: string;
  kind?: Kind;
  mist?: number;
  actor?: ReturnType<typeof pose>;
};
// x, y, parent index, lamp number. All poles stand clear of roads & buildings; wires clear all roofs.
const poleCoords:[number,number,number,number][]=[
  [1195,388,-1,0],[1595,480,0,0],[1582,910,1,0],
  [1568,1106,2,1],[1334,1480,3,0],[994,1460,4,2],
  [2020,495,1,0],[2020,1024,6,0],[2140,1106,7,3],[2480,1035,7,0],
  [2872,1044,9,0],[3312,1045,10,0],[3312,1235,11,4],[1966,1630,8,0],[2015,1860,13,5],
];
export function powerGrid(g:GameState) {
  if(g.nodes.water_reservoir.level<3) return [];
  const grid=poleCoords.slice(0,g.year>=1971||g.nodes.slot_industry.level>=2?poleCoords.length:6);
  if(eraFlags(g).memorialScene) grid[3]=[1648,1100,2,1];
  return grid;
}
const isLamp=(idx=0)=>!!poleCoords[idx][3];
export const transformer:XY=[1170,572];
// Two ceramic insulators on the roof H-frame: [0]=SW insulator (left), [1]=NE insulator (right).
export const transformerTerminals:[XY,XY]=[[1164,465],[1176,463]];
export const damWireOrigins:[XY,XY]=[[722,422],[745,428]];
export const damWireOrigin:XY=damWireOrigins[0];
export function gridTerminal(index:number,side:number,grid=poleCoords):XY {
  const [x,y]=grid[index];
  // Lower service taps skirt the granary facade when the memorial lamp moves east.
  if(index===3 && x===1648) return [x-10,y-(side<0?84:74)];
  return isLamp(index) ? [x-10,y-(side<0?143:123)] : [x+side,y-137];
}
export function spanSag(x:number,y:number,u:number,v:number):number {
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
  const isDamTakeoff=damWireOrigins.some(([ox,oy])=>ox===x && oy===y);
  return isDamTakeoff ? Math.min(18,steps*.045) : Math.min(42,steps*.095);
}
export function gridSpans(g:GameState):[XY,XY][] {
  const grid=powerGrid(g);
  if(!grid.length) return [];
  const spans:[XY,XY][]=[];
  for(const d of [-14,14]){
    const side=d<0?0:1;
    // Physically consistent 3D pairing: dam NW [0] -> xfmr NE [1], dam SE [1] -> xfmr SW [0].
    spans.push([damWireOrigins[side],transformerTerminals[1-side]]);
    // Outgoing Pole-0 span: xfmr SW [0] -> Pole-0 left (-14), xfmr NE [1] -> Pole-0 right (+14).
    const xTerm=transformerTerminals[side];
    grid.forEach(([,,parent],index)=>{
      let start:XY=parent<0?xTerm:gridTerminal(parent,d,grid);
      if(index===3 && grid[3][0]===1648){
        const elbow:XY=[1582+d,1016+side*10];
        spans.push([start,elbow]); start=elbow;
      }
      spans.push([start,gridTerminal(index,d,grid)]);
    });
  }
  return spans;
}
function drawGrid(c:C,g:GameState) {
  const spans=gridSpans(g);
  if(!spans.length) return;
  c.fillStyle='#39333b';
  for(const [[x,y],[u,v]] of spans){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    const sag=spanSag(x,y,u,v);
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      c.fillRect(Math.round(x+(u-x)*t),Math.round(y+(v-y)*t+sag*(Math.cosh(1)-Math.cosh(2*t-1))),1,1);
    }
  }
}
export function objectDepth(a: { key: string; y: number; id?: MapNodeId }) {
  return a.key === 'bridge_wide_v13'
    ? bridge.y - 211
    : a.key === 'pigsty_pen_v12'
      ? a.y - 98
      : a.key.startsWith('house_') || (a.id && slots[a.id] && a.key !== 'reservoir_dam_wide_t3')
        ? a.y - 42
        : a.y;
}
export function seasonalTreeKey(key: string, season: GameState['season']): string {
  if (key === 'tree_pomelo_v11') {
    return season === 'spring'
      ? 'tree_pomelo_spring_v12'
      : season === 'summer'
        ? 'tree_pomelo_summer_v12'
        : season === 'winter'
          ? 'tree_pomelo_winter_v12'
          : 'tree_pomelo_v11';
  }
  if (key === 'tree_osmanthus_v11') return season === 'autumn' ? 'tree_osmanthus_v11' : 'tree_osmanthus_green_v12';
  if (key === 'tree_tung_v5') {
    return season === 'spring' ? 'tree_tung_spring_v12' : season === 'winter' ? 'tree_tung_winter_v12' : 'tree_tung_v5';
  }
  if (key === 'tree_willow_v11') {
    return season === 'autumn' ? 'tree_willow_autumn_v12' : season === 'winter' ? 'tree_willow_winter_v12' : 'tree_willow_v11';
  }
  if (key === 'tree_banana_v11') return season === 'winter' ? 'tree_banana_winter_v12' : 'tree_banana_v11';
  return key;
}
export function treeSwayShifts(x: number, y: number, t: number, weatherState: GameState['weatherState']): [number, number, number, number] {
  const gust = weatherState === 'typhoon_gust' ? 2.1 : weatherState === 'cold_dew_wind' ? 1.6 : weatherState === 'monsoon_rain' ? 1.25 : 1.0;
  const freq = weatherState === 'typhoon_gust' ? 3.2 : weatherState === 'cold_dew_wind' ? 2.4 : 1.5;
  const maxShift = gust > 1.3 ? 4 : 2;
  const amp = gust > 1.3 ? 1.6 * gust : 1.25;
  const ph = t * freq + x * 0.017 + y * 0.011;
  return [0, 1, 2, 3].map((b) => {
    const weight = (4 - b) / 4;
    const raw = (Math.sin(ph - b * 0.52) + 0.3 * Math.sin(ph * 1.85 + b * 0.7)) * weight * amp;
    return Math.max(-maxShift, Math.min(maxShift, Math.round(raw)));
  }) as [number, number, number, number];
}
export function stepPuddleWetness(current: number, dt: number, weatherState: GameState['weatherState']): number {
  const isRain = weatherState === 'monsoon_rain' || weatherState === 'typhoon_gust';
  if (isRain) return Math.min(1, current + dt * 0.45);
  const evapRate = weatherState === 'spring_drought' ? 1 / 14 : 1 / 20;
  return Math.max(0, current - dt * evapRate);
}
export function wind(x: number, y: number, t: number) {
  const g1 = Math.sin(t * 0.55 - x * 0.0024 - y * 0.0011),
    g2 = Math.sin(t * 0.27 + x * 0.0013 - y * 0.0021);
  return Math.min(3, Math.max(0, Math.floor(0.95 + 1.53 * g1 + 0.92 * g2 + 0.38 * noise(x * 7 + y * 13))));
}
function spriteSize(key:string) {
  const img=art[key];
  return img ? [img.width,img.height] : dimensions[key] ?? [300,240];
}
const roads = ROAD_EDGES.map(e=>{
  const p=roadPoints(e),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);
  const plazaInternal = e.from==='square' && (e.to==='squareS' || e.to==='speechSpot') || e.from==='squareW' && e.to==='poster';
  return {e,p,w:e.width/2,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys),plazaInternal};
});
const speechZones:XY[] = [[1800,1216],[1782,1251],[1818,1251],[1800,1271],[1766,1284],[1834,1284],
  [1560,1272],[1492,1282],[1524,1286],[1592,1286],[1626,1282]];
// Transparent margins above the roof and below the fence, measured in 32px PNG columns.
export const margins:Record<string,number[][]>={
  house_garden_cottage_v11:[[86,51,38,29,18,8,6,16,47],[24,10,5,3,2,4,6,19,37]],
  house_creek_timber_v11:[[65,52,40,26,13,22,28,28,60,69],[47,29,17,10,2,7,23,36,51,156]],
  house_horsehead_v11:[[73,39,5,3,20,32,48,47,61],[57,34,21,16,2,3,20,36,50]],
  house_pepper_loft_v11:[[55,44,35,26,15,3,9,10,40],[15,12,10,8,6,3,4,12,23]],
  house_stilt_slope_v6:[[65,52,39,28,17,4,3,23,36,60,194],[32,15,1,1,1,1,9,25,42,58,75]],
  house_brick_v5:[[62,48,35,23,30,30,57],[27,13,1,1,1,8,22]],
  house_clay_v5:[[29,20,10,2,9,5,29],[34,23,10,3,10,24,37]],
  house_earth_courtyard_v6:[[54,39,31,23,14,3,4,4,35,53,68],[30,12,3,1,1,5,7,7,22,36,49]],
  clinic_t1:[[66,49,33,17,8,4,29,198],[33,18,8,3,15,31,47,198]],
  clinic_t2:[[56,28,5,13,27,42,57,71,84,98],[60,44,28,13,1,4,19,36,53,70]],
  clinic_t3:[[108,90,76,60,44,28,12,5,25,47,68,88],[73,54,37,20,4,3,18,34,50,66,81,98]],
  construction_site_v5:[[81,64,50,30,28,40,24,34,94],[52,37,21,6,1,11,27,43,59]],
  hq_granary_t1:[[52,47,39,30,22,15,24,33,44,57,70],[86,70,55,39,23,15,24,39,55,71,87]],
  hq_granary_t2:[[51,37,30,20,11,1,9,19,29,39,51,248],[79,62,45,28,11,2,7,23,41,58,76,248]],
  hq_granary_t3:[[75,61,47,34,20,4,3,24,25,21,45,66,296],[82,66,50,35,19,4,1,15,32,49,65,82,296]],
  industry_t1:[[68,58,48,39,30,22,19,51,64,79],[57,42,27,13,1,4,20,37,53,70]],
  industry_t2:[[49,38,34,26,18,14,30,43,56,70],[67,53,38,24,15,21,36,51,65,137]],
  industry_t3:[[65,56,35,18,18,5,10,18,10,9,61],[70,55,39,23,8,6,21,36,53,70,87]],
  militia_t1:[[27,17,6,3,8,26,159],[24,13,3,1,12,24,159]],
  militia_t2:[[49,36,26,13,3,15,15,18,13,29,65],[37,27,19,13,7,1,5,14,23,25,38]],
  school_t1:[[65,49,35,21,7,1,27,53],[35,20,4,1,16,34,52,143]],
  school_t2:[[60,48,38,28,18,7,1,20,43],[61,43,25,8,1,10,27,45,63]],
  school_t3:[[48,26,1,1,15,24,35,44,51,65,80],[76,59,42,25,9,1,10,28,45,63,81]],
  // Measured 32px columns for canal_distribution_basin_v7; cols 0-1 stop at the closed SW sluice wall (y=410) so sealing rocks/shrubs can hug the dry SW dead-end trough.
  canal_distribution_basin_v7:[[13,19,37,47,47,50,61,140],[42,42,14,11,12,16,4,8]],
};
export function placementContext(g?:GameState){
const reserved = [...houses,shed,basin,bridge,
  {key:'karst_gorge_left_v6',x:286,y:455},{key:'karst_gorge_right_v6',x:820,y:498},
  ...ARCHES.map(([x,y])=>({x,y,key:'aqueduct_arch_v5'})),
  ...Object.entries(slots).flatMap(([id,key])=>{
    const mid = id as MapNodeId;
    if(g && !isNodeVisibleOnMap(g,mid)) return [];
    const [x,y]=NODE_ANCHORS[mid];
    if(g){
      const n=g.nodes[mid];
      const activeKey = id.startsWith('slot_') && n.underConstruction
        ? 'construction_site_v5'
        : key + '_t' + Math.max(1, Math.min(id === 'slot_militia' ? 2 : 3, n.level));
      return [{x,y,key:activeKey}];
    }
    return [1,2,3].map(i=>({x,y,key:key+'_t'+Math.min(i,id==='slot_militia'?2:3)}))
      .concat(id.startsWith('slot_') ? [{x,y,key:'construction_site_v5'}] : []);
  })].flatMap(a=>{
    const [w,h]=dimensions[a.key];
    const l=Math.floor(a.x-w/2),r=Math.ceil(a.x+w/2),t=a.y-h,b=a.y;
    const profile=margins[a.key];
    return profile
      ? profile[0].map((dy,i)=>({l:l+i*32,r:Math.min(r,l+i*32+32),t:t+dy,b:b-profile[1][i]})).filter(o=>o.t<o.b)
      : [{l,r,t,b}];
  }).concat([{l:pigsty.x-160,r:pigsty.x+160,t:pigsty.y-172,b:pigsty.y}]);
  const lights=(g?buildings(g):houses).flatMap(a=>{
    const [w,h]=dimensions[a.key];
    return (BUILDING_LIGHTS[a.key]??[]).map(l=>({x:a.x-Math.round(w/2)+l.x,y:a.y-h+l.y,w:l.w,h:l.h}));
  });
  return {reserved,lights, roads:g?roads.filter(r=>visibleRoad(g,r.e)):roads,
    doors:DOOR_ANCHORS.filter(d=>!g || !d.id.startsWith('slot_') || isNodeVisibleOnMap(g,d.id as MapNodeId))};
}
const permanent=placementContext();
const houseBoxes=houses.map(({key,x,y})=>{
  const [w,h]=dimensions[key];
  return {l:Math.floor(x-w/2),r:Math.ceil(x+w/2),t:y-h,b:y};
});
const accessPaths=[terraceAccess(0),terraceAccess(7)];
// Cache each column so a footprint tests every pixel, including tapered field ends.
const terraces = Array.from({length:WORLD_W},(_,x)=>fields
  .filter(f=>x>=f.left && x<=f.right).map(f=>f.edges(x)));
const caneTerraces = Array.from({length:WORLD_W},(_,x)=>fields
  .filter(f=>f.id==='team4_forestry' && x>=f.left && x<=f.right).map(f=>f.edges(x)));
type Kind = 'tree'|'rock'|'pole'|'detail'|'grass'|'foliage'|'fixture'|'trough'|'festival';
const landmarkVisual:[number,number][] = [
  [40,148],[60,106],[54,102],[62,110],
  [62,138],[62,134],[58,124],[24,102],
];
const noticeVisual:[number,number][] = [
  [40,88],[30,96],[59,100],[47,114],
  [46,90],[46,98],[42,88],[39,80],
];
const detailVisual:[number,number][] = [
  [44,94],[42,100],[54,70],[56,80],
  [48,64],[56,92],[52,80],[48,78],
];
const rockVisual:[number,number][] = [
  [40,66],[33,78],[40,52],[42,42],
  [39,46],[42,58],[33,72],[41,58],
];
const v9Visual:[number,number][] = [
  [23,56],[20,48],[23,42],[19,49],
  [18,54],[30,42],[8,54],[26,46],
];
const rackSplitVisual:[number,number][] = [
  [58,86],[58,70],
];
const plazaV13Visual:[number,number][] = [
  [40,36],[53,76],[33,31],[54,70],
  [48,78],[28,63],[34,50],[40,24],
];
const detailV15Visual:[number,number][] = [
  [52,70],[54,72],[57,75],[57,84],
];
export function footprint(a:Vertical):[number,number,Kind] | undefined {
  if(a.scale && a.scale!==1){
    const [w,h,k]=footprint({...a,scale:1})!;
    return [Math.ceil(w*a.scale),Math.ceil(h*a.scale),k];
  }
  if(a.key.startsWith('tree_')) {
    const [width,height]=dimensions[a.key];
    return [Math.ceil(width/2),height,'tree'];
  }
  if(a.key==='prop_loudspeaker_v5') return [28,140,'fixture'];
  if(a.key==='pole') return [22,152,'pole'];
  const sheet=propSheets[a.key];
  if(!sheet) return;
  const [cols,,height]=sheet;
  const idx=(a.row??0)*4+(a.frame??0);
  if(a.key==='plaza_landmarks_v11') {
    const [w,h]=landmarkVisual[idx]??[64,152];
    return [w,h,a.kind??'fixture'];
  }
  if(a.key==='era_noticeboards_v11') {
    const [w,h]=noticeVisual[idx]??[48,110];
    return [w,h,a.kind??'detail'];
  }
  if(a.key==='village_details_v11') {
    const [w,h]=detailVisual[idx]??[54,90];
    return [w,h,a.kind??'detail'];
  }
  if(a.key==='village_gardens_v15') {
    return [90,112,a.kind??'detail'];
  }
  if(a.key==='village_details_v15') {
    const [w,h]=detailV15Visual[a.frame??0]??[54,76];
    return [w,h,a.kind??'detail'];
  }
  if(a.key==='drying_racks_split_v12') {
    const [w,h]=rackSplitVisual[a.frame??0]??[58,86];
    return [w,h,a.kind??'detail'];
  }
  if(a.key==='event_plaza_props_v13') {
    const [w,h]=plazaV13Visual[idx];
    return [w,h,a.kind??'detail'];
  }
  if(a.key==='karst_rocks_v11') {
    const [w,h]=rockVisual[idx]??[42,66];
    return [w,h,a.row===1 && a.frame===1?'trough':'rock'];
  }
  if(a.key==='festival_night_props_v9') {
    const [w,h]=v9Visual[idx]??[24,56];
    return [w,h,a.kind??'festival'];
  }
  const w=Math.ceil(dimensions[a.key][0]/(2*cols));
  if(a.key.startsWith('foliage_') || a.key==='plants_variants_v12')
    return [w,height,!a.row && a.frame===3 && a.key.endsWith('_v11')?'rock':'foliage'];
  return [w,height,a.kind??'detail'];
}
function plazaClearance(x:number,y:number,w=0,h=0) {
  return x+w>=1416 && x-w<=2184 && y+8>=1025 && y-h<=1440;
}
export const villageShade=(x:number,y:number)=>x>=1200&&x<=2400&&y>=1000&&y<=1750;
const caneGrove=(x:number,y:number)=>x>=3470&&x<=4170&&y>=950&&y<=1750;
export function treeRoot(x:number,y:number){return villageShade(x,y)||caneGrove(x,y)?10:24}
export function safeSpot(x:number,y:number,w:number,h:number,kind:Kind,ctx=permanent) {
  const {reserved,roads,doors}=ctx;
  if(x>=2570 && x<=3550 && y<1040 && accessPaths.some(p=>nearPath(x,y,p,(kind==='tree'?24:w)+8))) return false;
  const tree=kind==='tree', northLine=y>=1094 && y<=1108 && x>=1480 && x<=2140 && ['pole','fixture','festival'].includes(kind);
  const footW=tree?treeRoot(x,y):w, footH=tree&&footW===10?12:Math.min(h,28), footT=y-footH;
  const l=x-footW,r=x+footW,t=tree||northLine?footT:y-h,b=y+(kind==='trough'?1:8);
  if(l<0 || r>=WORLD_W || t<0 || b>=WORLD_H) return false;
  const touches=(z:typeof PIGSTY_ZONE)=>l<=z.right && r>=z.left && t<=z.bottom && b>=z.top;
  if(kind==='trough'){
    if(l<PIGSTY_ZONE.left || r>PIGSTY_ZONE.right || t<PIGSTY_ZONE.top || b>PIGSTY_ZONE.bottom) return false;
  } else if(touches({...PIGSTY_ZONE,bottom:PIGSTY_ZONE.bottom+56})) return false;
  if(kind!=='festival' && kind!=='pole' && (touches(RIVERBANK_FESTIVAL)||touches(meadow))) return false;
  // Only purpose-built plaza fixtures and event sets may occupy the paved margins.
  if(kind!=='fixture' && kind!=='pole' && kind!=='festival' && plazaClearance(x,y,footW,y-t)) return false;
  if(reserved.some(o=>r>=o.l && l<=o.r && b>=o.t && t<=o.b)) return false;
  if(!tree&&kind!=='detail'&&houseBoxes.some(o=>r>=o.l&&l<=o.r&&b>=o.t&&t<=o.b)) return false;
  // Festival sets are only instantiated when dryingYard removes all mats and speeches stop.
  if(kind!=='festival' && DRYING_MATS.some(m=>l<=m.x+m.w && r>=m.x && t<=m.y+m.h && b>=m.y)) return false;
  if(!northLine && kind!=='festival' && speechZones.some(([a,b])=>Math.hypot(a-x,b-y)<footW+20)) return false;
  if(doors.some(d=>Math.hypot(d.x-x,d.y-y)<footW+36)) return false;
  const skipPlaza=kind==='festival';
  if(roads.some(o=>{
    if(skipPlaza && o.plazaInternal) return false;
    const d=o.w+(tree?30:footW+4);
    return x>=o.l-d && x<=o.r+d && y>=o.t-d && y<=o.b+d && nearPath(x,y,o.p,d);
  })) return false;
  if(tree){
    if(plazaClearance(x,y,w,h) || (x+w>=1955&&x-w<=2280&&y>=1710&&y-h<=1838)) return false;
    if(x>=2184 && x<=2400 && y>=1310 && y<=1460) return false; // winnowing apron
    // Never let a tree sprout inside the distribution basin's full outer masonry footprint (including SW sluice).
    if(r>=basin.x-120 && l<=basin.x+120 && b>=basin.y-170 && footT<=basin.y) return false;
    // Keep trees clear of every power grid pole (+-38px horizontal & pole top canopy zone y-150..y).
    if(poleCoords.some(([px,py])=>Math.abs(x-px)<=38 && y>=py-150 && y-h<=py+6)) return false;
    if(ctx.lights.some(p=>Math.abs(p.x-x)<=w+p.w/2+4 && p.y+p.h/2>=y-h && p.y-p.h/2<=y)) return false;
    if(doors.some(d=>Math.abs(d.x-x)<w+16 && d.y>=y-h && d.y<=y+8)) return false;
    if(!clearCrown(x,y-28,2*w,h-28,false,roads,true)) return false;
    // Real canopy envelope clearance over Team 4 sugarcane plots: prevent south/overlapping trees from burying cane beds.
    const cw = Math.round(w * 0.72);
    for(let u=Math.max(0,x-cw);u<=Math.min(WORLD_W-1,x+cw);u++)
      for(const [a,z] of caneTerraces[u]) if(y>=a-6 && y-h<=z-10) return false;
  } else if(!northLine && !clearCrown(x,b,2*w,b-t,skipPlaza,roads)) return false;
  for(let u=Math.max(0,x-footW-22);u<=Math.min(WORLD_W-1,x+footW+22);u++)
    for(const [a,z] of terraces[u]) if(b>=a-20 && footT<=z+20) return false;
  for(let u=x-footW;u<=x+footW;u+=4)
    for(let v=footT;v<=b+3;v+=8)
      if(wet(u,v,1,6)||wet(u,v,3,6)) return false;
  return true;
}
const newTrees=['tree_pomelo_v11','tree_banana_v11','tree_osmanthus_v11','tree_pine_v11','tree_willow_v11',
  'tree_tung_v5','tree_banyan_v5','tree_camphor_v6','tree_chinaberry_v12'];
function clearCrown(x:number,y:number,width:number,height:number,skipPlaza=false,paths=roads,tree=false) {
  const half=width/2;
  // Continuous segment clipping, including road width and shoulders.
  for(const road of paths){
    if(skipPlaza && road.plazaInternal) continue;
    const pad=tree?road.w*.45:road.w+4,l=x-half-pad,r=x+half+pad,t=y-height-pad,b=y+pad;
    if(road.r<l || road.l>r || road.b<t || road.t>b) continue;
    for(let i=1;i<road.p.length;i++){
      const [ax,ay]=road.p[i-1], [bx,by]=road.p[i];
      if(Math.max(ay,by)<t || Math.min(ay,by)>b) continue;
      const at=(v:number)=>ax+(bx-ax)*Math.max(0,Math.min(1,(v-ay)/(by-ay)));
      const u=ay===by?ax:at(t),v=ay===by?bx:at(b);
      if(Math.max(u,v)>=l && Math.min(u,v)<=r) {
        if(skipPlaza && Math.max(Math.min(u,v),l)>=1416 && Math.min(Math.max(u,v),r)<=2184 &&
          Math.max(Math.min(ay,by),t)>=1025 && Math.min(Math.max(ay,by),b)<=1440) continue;
        return false;
      }
    }
  }
  return true;
}
export function scenery(g: GameState) {
  const objects:Vertical[]=buildings(g), trees:ObjectAt[]=[];
  const placed:Vertical[]=[], ctx=placementContext(g);
  const placedSizes=new Map<Vertical,[number,number,Kind]>();
  const crowd=g.activeFestival ? createVillage(g).agents.filter(a=>a.festivalKind) : [];
  function place(a:Vertical,range=0) {
    const [w,h,kind]=footprint(a)!;
    const tryAt=(x:number,y:number)=>{
      if(!safeSpot(x,y,w,h,kind,ctx)) return false;
      if(placed.some(p=>{
        const [pw,ph,pkind]=placedSizes.get(p)!;
        if(kind==='tree'||pkind==='tree'){
          if(kind==='tree' && (pkind==='detail'||pkind==='fixture'||pkind==='pole') &&
            y>p.y && y-h*.85<p.y && Math.abs(x-p.x)<w+pw) return true;
          if(pkind==='tree' && (kind==='detail'||kind==='fixture'||kind==='pole') &&
            p.y>y && p.y-ph*.85<y && Math.abs(x-p.x)<pw+w) return true;
          if(kind==='tree'&&pkind==='tree') {
            const dense=caneGrove(x,y)||villageShade(x,y);
            return (Math.abs(x-p.x)<=48 && Math.abs(y-p.y)<=36) ||
              (dense ? Math.hypot(x-p.x,y-p.y)<50 : Math.hypot(x-p.x,(y-p.y)*1.45)<Math.max(56,(w+pw)*.54));
          }
          return Math.abs(p.x-x)<(kind==='tree'?24: w)+(pkind==='tree'?24:pw)+6 && Math.abs(y-p.y)<38;
        }
        return Math.abs(p.x-x)<w+pw+5 && y-h<=p.y+8 && p.y-ph<=y+8;
      })) return false;
      if(kind==='festival' && crowd.some(a=>{
        const b=a.mingleBox;
        return x>=(b?.left??a.x)-14 && x<=(b?.right??a.x)+14 &&
          y>=(b?.top??a.y)-10 && y<=(b?.bottom??a.y)+10;
      })) return false;
      a.x=x; a.y=y;
      objects.push(a); placed.push(a); placedSizes.set(a,[w,h,kind]);
      if(kind==='tree') trees.push(a);
      return true;
    };
    if(tryAt(a.x,a.y)) return a;
    for(let d=6;d<=range;d+=6) for(let j=0;j<16;j++){
      const angle=j*Math.PI/8;
      if(tryAt(a.x+Math.round(d*Math.cos(angle)),a.y+Math.round(d*Math.sin(angle)))) return a;
    }
  }
  const prop=(x:number,y:number,frame:number,row=0,key='village_props_v6',kind:Kind='detail',range=0)=>
    place({x,y,frame,row,key,kind},range);
  const flags=eraFlags(g);
  const grid=powerGrid(g);
  for(const [poleIdx,[x,y]] of grid.entries()) place({key:'pole',x,y,poleIdx});
  if(grid.length) prop(...transformer,3,0,'era_noticeboards_v11');
  if(flags.posters && isNodeVisibleOnMap(g,'slot_education')) prop(1038,1172,1,0,'plaza_landmarks_v11','fixture');
  prop(1070,1050,1,0,'village_details_v11','detail',36);
  prop(2484,1385,0,1,'village_details_v11','detail',36);
  // Pigweed chopping block, green fodder basket, and wooden bucket outside the collective pigsty pen.
  prop(3023,1784,3,1,'event_plaza_props_v13','detail');
  place({key:'prop_loudspeaker_v5',x:flags.memorialScene?1488:1498,y:1104});
  const landmark=(x:number,y:number,frame:number,row=0,range=36)=>
    prop(x,y,frame,row,'plaza_landmarks_v11','fixture',range);
  landmark(1934,1104,0,0,0);
  if(flags.nightDebate) prop(1800,1102,3,0,'event_plaza_props_v13','fixture',0);
  if(flags.memorialScene) {
    prop(1800,1102,0,1,'event_plaza_props_v13','fixture');
    // Keep both wreaths outside the mast's full silhouette.
    for(const x of [1582,2018]) prop(x,1106,1,1,'event_plaza_props_v13','fixture');
  }
  if(flags.posters) landmark(1656,1102,1,0,0);
  if(flags.finalAssembly || (flags.assembly && !flags.festival)) landmark(1800,1102,3,0,0);
  if(flags.finalAssembly) place({x:1656,y:1102,key:'era_noticeboards_v11',kind:'fixture',frame:0,row:0, chalk:'社员大会'});
  else if(!flags.festival && !flags.posters && !grid.length) landmark(1656,1102,3,1,0);
  if(g.year<=1965 || g.year>=1979)
    place({x:2056,y:1104,frame:g.year>=1979?1:g.year<1958?0:g.year<1962?1:2,row:Number(g.year>=1979),key:'era_noticeboards_v11',kind:'fixture',scale:.69});
  else if(!flags.festival && !flags.memorialScene) place({x:2056,y:1104,frame:2,row:0,key:'plaza_landmarks_v11',kind:'fixture',scale:.69});
  if(g.year>=1971 && g.nodes.slot_industry.level && !g.nodes.slot_industry.underConstruction)
    prop(526,1618,0,1,'era_noticeboards_v11','detail',36);
  if(g.year>=1983) for(const i of [2,3]) prop(i===2?1540:1840,i===2?2110:2160,i,1,'era_noticeboards_v11','detail',36);
  objects.push(bridge,basin,pigsty,{key:'karst_gorge_left_v6',x:286,y:455},{key:'karst_gorge_right_v6',x:820,y:498});
  if(g.nodes.water_canal.level>=3) for(const [x,y] of ARCHES)
    objects.push({key:'aqueduct_arch_v5',x,y,flip:true,id:'water_canal'});
  const hillLimit=(x:number)=>Math.min(435,244+Math.max(0,Math.abs(x-2390)-270)*.56);
  const f0 = fields[0];
  const f0MinTop = (cx: number, halfW: number) => {
    const u0 = Math.max(f0.left, cx - halfW), u1 = Math.min(f0.right, cx + halfW);
    if (u0 > u1) return Infinity;
    let mt = Infinity;
    for (let u = u0; u <= u1; u += 2) mt = Math.min(mt, f0.edges(u)[0]);
    return mt;
  };
  for (let i = 0; i < 56; i++) {
    const x = (i % 28) * 157 - 35 + Math.round(noise(i) * 50);
    const y = Math.round(
      (i < 28 ? 150 : x < 980 ? 191 : 330) + noise(i + 42) * (i < 28 ? 49 : x < 980 ? 15 : 54),
    );
    objects.push({
      x,
      y: Math.min(y, Math.round(hillLimit(x)) - 31, f0MinTop(x, 160) - 42),
      key: ['karst_peak_1_v5', 'karst_peak_2_v5', 'karst_peak_3_v6'][i % 3],
      mist: i < 28 ? 0.55 : 0.06,
      flip: i % 2 === 1,
    });
  }
  // Place distinct bamboo groves before general foothill trees so all 5 groves (15 bamboo, mixed V5 + dense V12) land cleanly.
  const bambooSpots:XY[] = [
    [100,215],[100,590],[105,715],
    [1000,255],[1160,289],[1320,253],
    [1860,255],[2020,289],[2180,253],
    [3250,280],[3410,314],[3570,278],
    [3720,265],[3880,299],[4040,263],
  ];
  const isBamboo = (key: string) => key === 'tree_bamboo_v5' || key === 'tree_bamboo_dense_v12';
  bambooSpots.forEach(([x,y], idx) =>
    place({key: idx % 3 === 1 ? 'tree_bamboo_dense_v12' : 'tree_bamboo_v5', x, y}, 72),
  );
  for (let x = 0; x < WORLD_W + 60; x += 85) {
    const y = x < 980 ? Math.floor(lake(x)[0]) - 7 : Math.min(Math.round(hillLimit(x)),384 + Math.round(44 * noise(x)));
    objects.push({
      key: 'karst_foothill_belt_v6',
      x,
      y: Math.min(y, x < 980 ? 208 : 450, f0MinTop(x, 64) - 22),
      frame: Math.floor(noise(x + 33) * 3),
    });
  }
  // Reserve the working yards before decorative trees compete for their space.
  const dryAutumn=g.season==='autumn' && !['monsoon_rain','typhoon_gust'].includes(g.weatherState);
  // Surveyed against max-tier envelopes so upgrades never move a neighbour's laundry (staggered to avoid NE clones).
  for(const [x,y,scale,frame,r,flip] of [
    [192,1653,.7,0,0,false],
    [2384,927,.7,1,18,true],
    [1412,976,.7,0,0,false],
    [1018,950,.7,1,24,false],
    [2754,956,.7,0,18,true],
    [1146,1220,.7,1,0,true],
  ] as const)
    place({x,y,scale,frame,row:0,flip,key:'drying_racks_split_v12'},r);
  for(const [x,y,scale,index] of [
    [2479,1175,.56,7],[993,995,.56,7],[1498,955,.56,7],[2220,1220,.56,2],[2568,976,.56,2],
    [3679,1236,.56,0],[996,1615,.56,0],[2449,1232,.5,0]])
    if(index || dryAutumn) place({x,y,scale,key:'village_details_v11',frame:index%4,row:index>>2});
  for(const [x,y,flip] of [[2252,1372,false],[2210,984,true]] as const)
    place({x,y,frame:2,row:1,flip,key:'village_details_v11',kind:y>1200?'fixture':'detail',scale:.76},24);
  if(dryAutumn && !flags.mourning && !flags.festival && !flags.nightDebate && !flags.finalAssembly)
    prop(2196,1432,2,1,'event_plaza_props_v13','fixture',48);
  // V15: 3 large native-resolution (scale 1.0) collective vegetable gardens on spacious lawns.
  for (const gd of VEGETABLE_GARDENS) {
    place(
      gd.key === 'village_gardens_v15'
        ? { x: gd.x, y: gd.y, frame: Number(g.season === 'winter'), row: 0, key: gd.key, kind: 'detail', scale: 1 }
        : { x: gd.x, y: gd.y, frame: 1, row: 1, key: gd.key, kind: 'detail', scale: 1 },
    );
  }
  // V15: 4 categories of northern-Guangxi rural micro-detail props (stone mill, water vat, bamboo coop, farm tool rack).
  for (const [x, y, frame] of [
    [846, 1384, 0],
    [3620, 1780, 0],
    [3354, 1782, 1],
    [2546, 1450, 1],
    [1072, 1380, 2],
    [3488, 1780, 2],
    [3872, 1724, 3],
    [1964, 2112, 3],
  ] as const) {
    place({ x, y, frame, row: 0, key: 'village_details_v15', kind: 'detail', scale: 0.8 }, 24);
  }
  const clearings=['slot_education','slot_medical','slot_industry','slot_militia'] as const;
  const wild=clearings.filter(id=>!isNodeVisibleOnMap(g,id));
  for(const id of wild){
    const i=clearings.indexOf(id);
    const [cx,cy]=NODE_ANCHORS[id];
    for(let j=0;j<10;j++){
      const seed=i*1251+j*251;
      for(let k=0;k<250;k++){
        const x=cx+Math.round(noise(seed+k)*256)-128,y=cy-12-Math.round(noise(seed+k+777)*165);
        const item=j<2?{key:seasonalTreeKey(newTrees[[8,2,7,6][i]],g.season),scale:.62}:
          j<4?{key:'karst_rocks_v11',frame:j,row:0,scale:.68}:
          {key:'plants_variants_v12',row:Number(g.season==='winter'),frame:j%4,scale:.68};
        if(place({...item,x,y,clearing:id})) break;
      }
    }
  }
  // Ecological shade trees around built public buildings (and hq_granary rear) placed deterministically before groves
  // so every built public slot maintains >= 2 nearby shade trees across Lv1/Lv2/Lv3/construction & all 4 seasons.
  const builtSlots = clearings.filter((id) => isNodeVisibleOnMap(g, id));
  const courtyardTreeSpecs: Record<typeof clearings[number], { species: number[]; spots: [number, number, number][] }> = {
    slot_education: {
      species: [8, 0, 2, 1],
      spots: [[-174,-120,.62],[176,-126,.62],[-152,-206,.60],[150,-210,.60],[-194,-42,.58],[192,-46,.58],[-110,-234,.58],[110,-234,.58]],
    },
    slot_medical: {
      species: [2, 1, 7, 5],
      spots: [[-198,-120,.60],[182,-132,.60],[-208,-68,.58],[-160,-216,.58],[156,-220,.58],[-204,-174,.58],[198,-58,.58],[-112,-238,.56]],
    },
    slot_industry: {
      species: [3, 5, 7, 1],
      spots: [[-176,-124,.60],[162,-132,.60],[-150,-214,.58],[146,-218,.58],[158,-34,.58],[-190,-44,.58],[-112,-232,.56],[112,-232,.56]],
    },
    slot_militia: {
      species: [9, 5, 1, 3],
      spots: [[184,-226,.56],[184,-8,.56],[-152,-242,.56],[-176,-120,.58],[174,-128,.58],[-148,-204,.58],[146,-208,.58],[-188,-42,.56]],
    },
  };
  for (const id of builtSlots) {
    const [cx, cy] = NODE_ANCHORS[id];
    const spec = courtyardTreeSpecs[id];
    const slotIdx = clearings.indexOf(id);
    let placedHere = 0;
    for (let sIdx = 0; sIdx < spec.spots.length && placedHere < 2; sIdx++) {
      const [dx, dy, scale] = spec.spots[sIdx];
      const sp = spec.species[placedHere % spec.species.length];
      const key = sp === 9 ? 'tree_bamboo_dense_v12' : seasonalTreeKey(newTrees[sp], g.season);
      if (place({ key, x: cx + dx, y: cy + dy, scale }, 24)) placedHere++;
    }
    for (let k = 0; k < 480 && placedHere < 2; k++) {
      const dx = Math.round((noise(slotIdx * 7919 + k * 23 + 3) * 2 - 1) * 212);
      const dy = Math.round(-252 + noise(slotIdx * 5381 + k * 37 + 9) * 304);
      const sp = spec.species[(placedHere + (k > 240 ? 2 : 0)) % spec.species.length];
      const key = sp === 9 ? 'tree_bamboo_dense_v12' : seasonalTreeKey(newTrees[sp], g.season);
      if (place({ key, x: cx + dx, y: cy + dy, scale: .56 })) placedHere++;
    }
  }
  // Rear shade trees behind hq_granary (north of y=1000 so villageShade quota stays untouched).
  for (const [x, y, sp, scale] of [[1608, 765, 7, .68], [1988, 762, 2, .68]] as const) {
    place({ key: seasonalTreeKey(newTrees[sp], g.season), x, y, scale }, 36);
  }
  for(const [x,y,k,scale] of [[1356,1172,1,.72],[1344,1228,2,.72],[1293,1394,1,.72],
    [1264,1634,0,.75],[1340,1636,8,.76],[1640,1646,2,.72],[2364,1216,1,.72],
    [2100,1007,0,.74],[2360,1468,1,.72]])
    place({x,y,key:seasonalTreeKey(newTrees[k],g.season),scale},16);
  // Deterministic scatter with a fixed quota per habitat. Keep mature trees on open slopes.
  function grove(seed:number,count:number,species:number[],point:(u:number,v:number)=>XY,scale:number){
    for(let i=0,n=0;i<12000 && n<count;i++){
      const [px,py]=point(noise(i+seed),noise(i+seed+9791)),x=Math.round(px),y=Math.round(py);
      if(villageShade(x,y) || (caneGrove(x,y)&&scale<.80)) continue;
      if(wild.some(id=>Math.abs(NODE_ANCHORS[id][0]-x)<=150 && Math.abs(NODE_ANCHORS[id][1]-y-90)<110)) continue;
      const k=species[(i>3000 ? n+i : n)%species.length],key=k===9?'tree_bamboo_dense_v12':seasonalTreeKey(newTrees[k],g.season);
      if(place({key,x,y,scale:scale*(.88+.12*noise(i+513))})) n++;
    }
  }
  // Natural mossy boulder + shrub closure hugging right in front of the closed SW dead-end trough of canal_distribution_basin_v7 (placed before groves so trees never crowd the SW sluice).
  place({x:2390,y:456,frame:2,row:0,key:'karst_rocks_v11',kind:'rock',scale:.72},0);
  place({x:2330,y:458,frame:1,row:Number(g.season==='winter'),key:'plants_variants_v12',kind:'foliage',scale:.74},12);
  grove(343,18,[4,4,9,1],(u,v)=>[80+4040*u,north(80+4040*u)-23-82*v],.78);
  grove(2234,12,[5,3,9,7],(u,v)=>[3470+675*u,950+365*v],.84);
  grove(411,13,[3,9,5,7],(u,v)=>[3470+675*u,1316+434*v],.825);
  grove(812,12,[2,0,8,1,7,6],(u,v)=>[1000+2100*u,600+390*v],.68);
  grove(5782,16,[7,3,8,5,9],(u,v)=>[48+949*u,460+1388*v],.69);
  grove(8993,10,[4,9,1],(u,v)=>[80+4040*u,south(80+4040*u)+44+16*v],.74);
  grove(1741,7,[4,9,1,0,8],(u,v)=>[1480+515*u,2080+475*v],.68);
  grove(11946,8,[6,7,3,5,8],(u,v)=>[110+3980*u,240+205*v],.9);
  for(const [i,[x,y]] of [[90,650],[1055,405],[1510,405],[2550,535],[3100,380],[3490,1720],[1560,2180],[1830,2400]].entries())
    prop(x,y,i%4,0,'karst_rocks_v11','rock',96);
  // Deterministic courtyard plants, karst stones & theme props around built public buildings and hq_granary.
  {
    const winterFlag = Number(g.season === 'winter');
    const yardRings: [number, number][] = [
      [-142, 18], [138, 16], [-164, -36], [164, -40], [-146, -124], [146, -128],
      [-92, -184], [92, -184], [-182, 8], [182, 6], [-128, -76], [128, -80],
      [-48, -196], [48, -196], [-174, -84], [174, -88], [-110, 32], [116, 28],
    ];
    for (const id of builtSlots) {
      const [cx, cy] = NODE_ANCHORS[id];
      const slotIdx = clearings.indexOf(id);
      // 1 subtle theme prop (firewood/water vat/buckets from village_props_v6) tucked by a side wall.
      for (const [dx, dy] of [[-136, -18], [136, -24], [-152, -62], [152, -68], [-192, -32], [192, -32]] as const) {
        if (place({ x: cx + dx, y: cy + dy, frame: slotIdx % 2, row: 1, key: 'village_props_v6', kind: 'detail', scale: .82 }, 18)) break;
      }
      let greenery = 0;
      const makeGreen = (idx: number) => {
        const useRock = greenery < 2 && idx % 3 === 0;
        return useRock
          ? { key: 'karst_rocks_v11', frame: (slotIdx + idx) % 4, row: 0, kind: 'rock' as Kind, scale: .58 }
          : idx % 2 === 0
            ? { key: 'plants_variants_v12', frame: (slotIdx + idx) % 4, row: winterFlag, kind: 'foliage' as Kind, scale: .66 }
            : { key: 'foliage_seasonal_v11', frame: [0, 1, 3][(slotIdx + idx) % 3], row: winterFlag, kind: 'foliage' as Kind, scale: .68 };
      };
      for (let idx = 0; idx < yardRings.length && greenery < 7; idx++) {
        const [dx, dy] = yardRings[idx];
        if (place({ ...makeGreen(idx), x: cx + dx, y: cy + dy }, 24)) greenery++;
      }
      for (let k = 0; k < 500 && greenery < 7; k++) {
        const dx = Math.round((noise(slotIdx * 3571 + k * 41 + 17) * 2 - 1) * 212);
        const dy = Math.round(-252 + noise(slotIdx * 6421 + k * 53 + 29) * 304);
        if (place({ ...makeGreen(k + 19), x: cx + dx, y: cy + dy }, 12)) greenery++;
      }
    }
    // Flanking bushes & rocks behind hq_granary wings.
    for (const [x, y, isRock, f] of [
      [1604, 962, true, 1], [1996, 958, true, 2],
      [1586, 892, false, 0], [2012, 888, false, 1],
      [1632, 742, false, 3], [1962, 744, false, 2],
    ] as const) {
      if (isRock) place({ x, y, frame: f, row: 0, key: 'karst_rocks_v11', kind: 'rock', scale: .64 }, 24);
      else place({ x, y, frame: f, row: winterFlag, key: 'plants_variants_v12', kind: 'foliage', scale: .74 }, 24);
    }
  }
  if(g.season!=='winter') for(const a of trees.filter(t=>isBamboo(t.key))){
    for(const r of [105,112,98]){
      let done=false;
      for(let i=0;i<16;i++){
        const x=a.x+Math.round(Math.cos(i*Math.PI/8)*r),y=a.y+Math.round(Math.sin(i*Math.PI/8)*r);
        if(trees.some(t=>Math.hypot(t.x-x,t.y-y)<45)) continue;
        if(prop(x,y,2,0,'foliage_seasonal_v11')){ done=true; break; }
      }
      if(done) break;
    }
  }
  const era=(x:number,y:number,col:number,row=0,range=42)=>{
    if(row===0 || row===1 && col<3){
      const idx=(row===0?[1,2,3,0]:[5,6,4])[col];
      return prop(x,y,idx%4,Math.floor(idx/4),'plaza_landmarks_v11','festival',range);
    }
    return prop(x,y,col,row,'era_political_festival_v7','festival',range);
  };
  const v9prop=(x:number,y:number,col:number,row:number,range=42)=>prop(x,y,col,row,'festival_night_props_v9','festival',range);
  const v12fest=(x:number,y:number,col:number,row:number,range=48)=>prop(x,y,col,row,'event_plaza_props_v13','festival',range);
  const festival = g.activeFestival;
  if (flags.festival === 'august_first' && (festival?.venue ?? 'riverbank') === 'riverbank') {
    prop(2126,1733,3,0,'era_political_festival_v7','festival',36);
    prop(2218,1736,3,0,'era_political_festival_v7','festival',36);
    for(const [x,y,frame,row] of [[2061,1736,0,0],[2211,1805,0,0],[2058,1811,1,0],[2171,1715,2,1],[2242,1805,2,1]])
      place({key:'festival_night_props_v9',kind:'festival',x,y,frame,row,scale:.8});
    v12fest(2133,1823,1,0,0);
  } else if (flags.festival === 'spring_festival') {
    if (festival?.famineQuiet) {
      prop(1495,1388,2,1,'plaza_landmarks_v11','festival',24);
      prop(2105,1388,2,1,'plaza_landmarks_v11','festival',24);
      v9prop(1722,1226,2,0,36); v9prop(1850,1218,2,0,36);
      v9prop(1800,1185,3,0,36);
    } else {
      prop(1495,1388,2,1,'plaza_landmarks_v11','festival',24);
      prop(2105,1388,2,1,'plaza_landmarks_v11','festival',24);
      prop(1800,1102,1,1,'plaza_landmarks_v11','festival',24);
      era(1660,1365,3,1,36);
      v9prop(1585,1365,2,1,36); v9prop(2015,1365,2,1,36);
      if (festival?.eventId === 'v7_fest_1964_spring_song') v9prop(1962,1365,2,0,36);
    }
    v12fest(1870,1374,0,0,36);
    if (flags.famineQuiet || flags.herderRelieved) v9prop(2225,1796,3,0,36);
  } else if (flags.festival === 'mid_autumn_harvest') {
    prop(1495,1388,2,1,'plaza_landmarks_v11','festival',24);
    prop(2105,1388,2,1,'plaza_landmarks_v11','festival',24);
    v9prop(1736,1226,1,1,36); v9prop(1848,1220,1,1,36);
    // The reform-era noticeboard fills the east corner. Pair the benches south of the lane.
    v9prop(1600,1360,3,1,36);
    if(g.year>=1979) v9prop(2000,1360,3,1,36);
    else v9prop(1975,1230,3,1,36);
    v12fest(1850,1360,2,0,36);
  } else if (flags.festival === 'national_day_cinema') {
    prop(1800,1102,0,1,'plaza_landmarks_v11','festival',24);
    prop(1784,1358,0,1,'festival_night_props_v9','festival',24);
    v9prop(1505,1365,3,1,36); v9prop(2095,1365,3,1,36);
    v9prop(1560,1365,2,1,36); v9prop(2050,1365,2,1,36);
  }
  for(const x of [201,350,780,834,1130,1444,2640,2860,2894,3300])
    prop(x,Math.floor(north(x))-30,1,2,'era_political_festival_v7');
  for(const y of [802,979,1220,1404,1450]) prop(Math.round(stream(y))+68,y,1,2,'era_political_festival_v7');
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
  const winter=g.season==='winter';
  let count=0;
  for(let i=0;i<18000 && count<(winter?138:192);i++){
    const x=Math.round(34+noise(i+444)*(WORLD_W-68));
    const y=Math.round(i<100?north(x)-42:330+noise(i+983)*(WORLD_H-370));
    const riverbank = i < 100;
    const v12plant = count % 3 === 2 || (riverbank && count % 2 === 0);
    const seasonal=winter || count%3===1;
    const picks=g.season==='spring'?[0,1,0,1]:g.season==='summer'?[0,1,0,0]:[3,0,3,1];
    if(winter && noise(i+750)<.28) continue;
    const ok = v12plant
      ? prop(
          x,
          y,
          riverbank ? 0 : winter ? 2 + (count % 2) : count % 4,
          riverbank || winter ? 1 : Number(count % 8 === 6),
          'plants_variants_v12',
        )
      : seasonal
        ? prop(x,y,winter?count%4:picks[count%4],Number(winter),'foliage_seasonal_v11')
        : prop(x,y,count%4,Number(riverbank||count%3===0),'foliage_pack_v6');
    if (ok) count++;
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
    if (crop < 0) continue;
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
  village_props_v6:[4,2,53,'base'], drying_mats_large_v13:[4,2,76,'base'],
  drying_racks_split_v12:[2,1,118,'upright'],
  event_plaza_props_v13:[4,2,118,'base'],
  plants_variants_v12:[4,2,56,'low'],
  village_gardens_v15:[2,1,120,'base'],
  village_details_v15:[4,1,118,'base'],
};
function propFrame(a:Vertical,t:number) {
  if (a.key==='pole') return Number(isLamp(a.poleIdx));
  const f=a.frame??0;
  if (a.key==='foliage_pack_v6' && !a.row) return (f+wind(a.x,a.y,t))%4;
  if (a.key==='village_props_v6' && a.row) return f+Number(wind(a.x,a.y,t)>1);
  return f;
}
const deckEdge = ROAD_EDGES.find(e => e.from === 'NE' && e.to === 'SW')!;
const deckPath = roadPoints(deckEdge);
export function onBridgeDeck(x: number, y: number) {
  return Math.abs(x - bridge.x) <= 192 && y >= bridge.y - 210 && y <= bridge.y &&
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
    if (lights.shadowStretch > 1.005) {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      const s = lights.shadowStretch - 1;
      // Foot line sits at local y = 0, so horizontal shear + vertical stretch keep feet 100% anchored.
      c.transform(1, 0, s * 0.72, 1 + s * 0.82, 0, 0);
      c.drawImage(cast.canvas, cast.ox, cast.oy);
      c.restore();
    } else {
      c.drawImage(cast.canvas, Math.round(x + cast.ox), Math.round(y + cast.oy));
    }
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
  // The trailer's NE drive wheel sits about 30px above the rear axle.
  const band = upright ? 14 : actor && w===176 ? 34 : w >= 96 ? 18 : w <= 48 ? 3 : 5;
  const reach = low ? 3 : actor ? 3 : upright && w <= 72 ? 4 : 6;
  const midX = Math.floor(w / 2);
  const leftFoot = upright ? Math.max(...bottomY.subarray(0, midX)) : bottom;
  const rightFoot = upright ? Math.max(...bottomY.subarray(midX)) : bottom;
  // Detect low multi-object ground props (e.g. drying_mats_large_v13 rolled mat + rear tarp heap)
  // so each resting heap gets its own contact AO and projects cleanly down-right.
  const colRuns: [number, number][][] = [];
  let multiRunCols = 0;
  if (!actor && !upright && !low && !arch && h <= 84) {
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
  soften(contact, true);
  if (!low && !(actor && (w===128 || w===176))) soften(cast, false);
  return { contact, cast };
}

export interface IsoRenderOptions {
  lightingSettings?: LightingSettings;
  emissiveCtx?: CanvasRenderingContext2D | null;
  paused?: boolean;
  explicitEventTime?: TimeOfDay | null;
  hasEventFeedback?: boolean;
  activeBackend?: ActiveRenderBackend;
}

export interface IsoLightingDebugSnapshot {
  enabled: boolean;
  activeBackend: ActiveRenderBackend;
  dayNightMode: LightingSettings['dayNightMode'];
  cycleDurationSec: number;
  cycleProgress: number;
  timeSlot: TimeSlot;
  slotLabelCn: string;
  effectiveLightPhase: number;
  overrideReason: OverrideReason;
  sunAngleStretch: number;
  bloomIntensity: number;
  godRaysIntensity: number;
  shadowContrast: number;
  colorGrading: number;
  vignetteIntensity: number;
  tiltShiftDof: false;
  emissivePixelsNonZero: boolean;
  godRayAlpha: number;
  fireflyCount: number;
  moteCount: number;
}

export interface IsoFrameLightingInfo {
  atmos: AtmosphereGrading;
  dayNight: DayNightState;
  emissiveDrawn: boolean;
  godRayAlpha: number;
  fireflyCount: number;
  moteCount: number;
}

function lighting(
  g: GameState,
  phase: number,
  flagDrop: number,
  hd2dEnabled = false,
  shadowContrast = 1,
  shadowStretch = 1,
  emissiveCtx: CanvasRenderingContext2D | null = null,
) {
  const flags = eraFlags(g);
  const overcast = flags.mourning || g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust';
  let ao = .22 + (overcast ? .04 : .16)*(1-smoothstep(0,2,phase));
  let sun = overcast ? 0 : phase <= 1
    ? .35 - .12 * smoothstep(0, 1, phase)
    : .23 * (1 - smoothstep(1, 1.45, phase));
  if (hd2dEnabled) {
    const sc = Math.max(0, Math.min(1.6, shadowContrast));
    ao = Math.min(0.58, ao * (0.36 + 0.72 * sc));
    sun = Math.min(0.56, sun * (0.24 + 0.86 * sc));
  }
  return {
    phase, flagDrop, gain: lampGain(phase), ao, sun,
    shadowStretch: hd2dEnabled && !overcast ? shadowStretch : 1,
    hd2dEnabled,
    bounceBoost: hd2dEnabled ? 1.38 : 1,
    emissiveCtx: hd2dEnabled ? emissiveCtx : null,
    emissiveHits: 0,
    festival: flags.festival,
    emitters: [] as LightEmitter[],
    bankLights: [] as LightEmitter[],
    screen: undefined as {x:number;y:number;w:number;h:number}|undefined,
    lens: undefined as XY|undefined,
    porchLamp: false,
  };
}
type Lighting = ReturnType<typeof lighting>;

function groundShadow(c:C,a:Vertical,lights:Lighting,t:number) {
  const key=a.key==='pole' ? 'power_pole_v8' : a.key;
  const img=art[key];
  if (!img) return;
  const config=propSheets[key];
  const upright=key.startsWith('tree_') || key==='prop_loudspeaker_v5';
  if (!config && !upright && !a.id && !key.startsWith('house_') && a!==basin && key!=='cattle_shed_v7' && key!=='pigsty_pen_v12' && a!==bridge) return;
  const [cols,rows,foot,kind]=config ?? [1,1,img.height,upright?'upright':'base'];
  const frame=propFrame(a,t), row=a.row??0;
  const support=key==='aqueduct_arch_v5' || key==='bridge_wide_v13' ? 'arch' : key==='village_props_v6' && row ? 'low' :
    (key==='village_details_v11' && row===1 && frame===1) || (key==='village_details_v15' && frame===3) ? 'upright' : kind;
  const {contact,cast}=cachedShadow(img,{cols,rows,foot,frame,row,flip:a.flip},support);
  const scale=key==='drying_mats_large_v13' ? .75 : a.scale??1;
  c.save();
  c.translate(a.x,a.y);
  c.scale(scale,scale);
  if (lights.sun>0 && support!=='low') {
    c.globalAlpha=lights.sun;
    if (lights.shadowStretch > 1.005) {
      c.save();
      const s = lights.shadowStretch - 1;
      // Ground foot baseline is at local y = 0; shearing around y = 0 prevents foot detachment.
      c.transform(1, 0, s * 0.72, 1 + s * 0.82, 0, 0);
      c.drawImage(cast.canvas, cast.ox, cast.oy);
      c.restore();
    } else {
      c.drawImage(cast.canvas,cast.ox,cast.oy);
    }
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
function drawLandmark(c:C,a:Vertical,t:number,lights:Lighting,g:GameState) {
  const img=art[a.key];
  if (!img) return;
  const {x,y,frame,row}=a, left=x-64, top=y-152;
  const gust = g.weatherState === 'typhoon_gust' ? 1.6 : g.weatherState === 'cold_dew_wind' ? 1.35 : 1.0;
  if (!row && frame===0) {
    // Grand plaza flagpole: mast fixed, cloth past col 48 flutters in crisp pixel columns.
    c.drawImage(img,0,0,48,160,left,top,48,160);
    c.drawImage(img,48,60,80,100,left+48,top+60,80,100);
    const dropY = lights.flagDrop > 0 ? Math.round(46 * lights.flagDrop) : 0;
    const speed = lights.flagDrop > 0 ? 2.1 : 4.6 * gust;
    const amp = lights.flagDrop > 0 ? 0.7 : 1.6 * gust;
    for (let col = 0; col < 80; col += 4) {
      const stripW = Math.min(4, 80 - col);
      const weight = Math.min(1, col / 44);
      const dy = Math.round(Math.sin(t * speed - col * 0.14) * amp * weight);
      c.drawImage(img, 48 + col, 0, stripW, 60, left + 48 + col, top + dropY + dy, stripW, 60);
    }
  } else if (row===1 && frame===2) {
    // Pennant rack: left/right bamboo poles & stone bases fixed; triangular bunting waves cleanly between poles.
    const sx = 256, sy = 160;
    c.drawImage(img, sx, sy, 18, 160, left, top, 18, 160);
    c.drawImage(img, sx + 110, sy, 18, 160, left + 110, top, 18, 160);
    c.drawImage(img, sx + 18, sy + 76, 92, 84, left + 18, top + 76, 92, 84);
    const speed = 4.4 * gust;
    const amp = 1.8 * gust;
    for (let col = 0; col < 92; col += 4) {
      const stripW = Math.min(4, 92 - col);
      const pin = Math.sin((Math.PI * (col + stripW * 0.5)) / 92);
      const dy = Math.round(Math.sin(t * speed + x * 0.05 + col * 0.14) * pin * amp);
      c.drawImage(img, sx + 18 + col, sy, stripW, 76, left + 18 + col, top + dy, stripW, 76);
    }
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
    const screenAlpha = lights.gain*(.36+.08*Math.sin(t*47));
    c.fillStyle='rgba(218,236,255,'+screenAlpha+')';
    c.fillRect(sx,sy,w,h);
    if (lights.emissiveCtx) {
      lights.emissiveCtx.fillStyle='rgba(218,236,255,'+Math.min(1, screenAlpha * 1.45)+')';
      lights.emissiveCtx.fillRect(sx,sy,w,h);
      lights.emissiveHits++;
    }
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
    if (actor.carriesLantern && actor.key !== 'festival_crowd_v9_s64' && actor.key !== 'villager_idle_gather_s64' && art.villager_idle_gather_s64) {
      // Keep the handheld red lantern stable across both walking (cols=8) and standing idle (cols=6/8/9) states.
      const backFacing = actor.row % 2 === 1;
      const isChild =
        actor.key.includes('child') ||
        (actor.key === 'villager_idle_winter_v14_s64' && (actor.frame === 4 || actor.frame === 5)) ||
        (actor.key === 'villager_idle_poses_v12_s64' && ((actor.row < 2 && actor.frame === 7) || (actor.row >= 2 && actor.frame === 0)));
      const lx = Math.round(x) + (backFacing ? (actor.flip ? -15 : 4) : (actor.flip ? -19 : 8));
      const ly = Math.round(y - actor.lift) - (isChild ? 23 : backFacing ? 28 : 30);
      c.drawImage(art.villager_idle_gather_s64, 40, 156, 11, 14, lx, ly, 11, 14);
    }
    if (lit && lights.festival && (actor.carriesLantern ||
        (actor.key === 'villager_idle_gather_s64' && actor.row === 2 && actor.frame === 0))) {
      emitters.push({ x:x+(actor.flip?-12:12), y:y-actor.lift-actor.foot+32, radius:66,
        color:'#ff803b', coreAlpha:.68*actor.alpha, haloAlpha:.11*actor.alpha, kind:'lantern' });
    }
    c.restore();
    return;
  }
  if (a.frame !== undefined) {
    if (key === 'bamboo_raft_boatman_v12') {
      wake(c, x - 24, y - 8, t);
      cell(c, key, x, y, 4, 1, a.frame, 0, false, 96);
      return;
    }
    const frame=propFrame(a,t);
    if (key==='plaza_landmarks_v11') {
      c.save(); c.translate(x,y); c.scale(a.scale??1,a.scale??1); c.translate(-x,-y);
      drawLandmark(c,a,t,lights,g); c.restore(); return;
    }
    if (/_v1[12345]$/.test(key) && propSheets[key]) {
      const [cols,rows,foot]=propSheets[key];
      c.save(); c.translate(x,y); c.scale(a.scale??1,a.scale??1);
      cell(c,key,0,0,cols,rows,frame,a.row,a.flip,foot);
      if(a.chalk){
        c.transform(1,.18,0,1,0,-47);
        c.font='bold 11px SimSun, serif'; c.fillStyle='#f4edd0'; c.textAlign='center';
        c.fillText(a.chalk,0,3,46);
        c.fillRect(-20,6,40,1);
      }
      c.restore();
      if(lit && key==='event_plaza_props_v13' && frame===3 && !a.row){
        for(const dx of [-44,44]){
          const pulse=.91+.06*Math.sin(t*9+dx)+.03*Math.sin(t*19-dx);
          emitters.push({x:x+dx,y:y-57,radius:145,color:'#ff842e',coreAlpha:.95*pulse,haloAlpha:.24*pulse,kind:'fire'});
        }
      }
      return;
    }
    if (key === 'festival_night_props_v9') {
      const scale=a.scale??1;
      c.save(); c.translate(x,y); c.scale(scale,scale);
      if (art[key]) cell(c,key,0,0,4,2,a.frame,a.row,false,60);
      else fallbackProp(c,0,0,a.frame,a.row??0);
      c.restore();
      if (lit) {
        if (!a.row && a.frame===0) {
          emitters.push({x,y:y-20*scale,radius:170,color:'#fff0bf',coreAlpha:.94,haloAlpha:.16,kind:'gas'});
        } else if (a.frame===2 || (!a.row && a.frame===3)) {
          const pulse = .91 + .06*Math.sin(t*9+x) + .03*Math.sin(t*19+y);
          emitters.push({x,y:y-scale*(a.row?49:a.frame===2?25:10),radius:a.row?98:a.frame===2?146:112,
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
      if (a.frame===3 && a.row===0 && art[key]){
        const img=art[key];
        const gust = g.weatherState === 'typhoon_gust' ? 1.6 : g.weatherState === 'cold_dew_wind' ? 1.35 : 1.0;
        const dropY = lights.flagDrop > 0 ? Math.round(20 * lights.flagDrop) : 0;
        const speed = lights.flagDrop > 0 ? 2.1 : 5.0 * gust;
        const amp = lights.flagDrop > 0 ? 0.6 : 1.5 * gust;
        // Keep the finial, shaft and base fixed; flutter the cloth past col 216 in crisp pixel columns.
        c.drawImage(img,192,0,24,64,x-32,y-60,24,64);
        c.drawImage(img,216,27,40,37,x-8,y-33,40,37);
        for (let col = 0; col < 40; col += 4) {
          const stripW = Math.min(4, 40 - col);
          const weight = Math.min(1, col / 24);
          const dy = Math.round(Math.sin(t * speed + x * 0.08 - col * 0.18) * amp * weight);
          c.drawImage(img, 216 + col, 0, stripW, 27, x - 8 + col, y - 60 + dropY + dy, stripW, 27);
        }
      } else cell(c,key,x,y,4,3,a.frame,a.row,false,60);
      if (lit && a.row===1 && a.frame===2) {
        lights.screen={x,y:y-28,w:48,h:32};
        const screenAlpha = lights.gain*(.36+.08*Math.sin(t*47));
        c.fillStyle='rgba(218,236,255,'+screenAlpha+')';
        c.fillRect(x-24,y-44,48,32);
        if (lights.emissiveCtx) {
          lights.emissiveCtx.fillStyle='rgba(218,236,255,'+Math.min(1, screenAlpha * 1.45)+')';
          lights.emissiveCtx.fillRect(x-24,y-44,48,32);
          lights.emissiveHits++;
        }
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
    if (lit && isLamp(idx) && g.nodes.water_reservoir.level>=3) {
      // Second 64×160 cell: bulb (42,63), centre 32 and foot 152.
      emitters.push({x:x+10,y:y-89,radius:155,color:'#fff0bf',coreAlpha:.93,haloAlpha:.22,kind:'lamp'});
    }
    // Conductors are drawn in one pass after depth sorting, even if both supports are offscreen.
    if(art.power_pole_v8) cell(c,'power_pole_v8',x,y,2,1,Number(isLamp(idx)),0,false,152);
    else {
      c.fillStyle='#48372c'; c.fillRect(x-3,y-144,7,145); c.fillRect(x-21,y-134,43,5);
      c.fillStyle='#a68055'; c.fillRect(x-2,y-143,3,142); c.fillRect(x-20,y-134,40,2);
      c.fillStyle='#655440'; c.fillRect(x-5,y-12,11,12);
      if (isLamp(idx)) {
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

  if (a.mist) c.globalAlpha = 1 - a.mist;
  if (key.startsWith('tree_') && img) {
    const w = img.width, h = img.height;
    const left = Math.round(x - w / 2), top = Math.round(y - h);
    const trunkY = Math.round(h * 0.65);
    const shifts = treeSwayShifts(x, y, t, g.weatherState);
    c.save();
    if (a.flip) {
      c.translate(left * 2 + w, 0);
      c.scale(-1, 1);
    }
    if(a.scale){c.translate(x,y); c.scale(a.scale,a.scale); c.translate(-x,-y);}
    // Bottom 35% trunk anchored solid (0px shift).
    c.drawImage(img, 0, trunkY, w, h - trunkY, left, top + trunkY, w, h - trunkY);
    // Upper 65% canopy sways in 4 crisp integer-pixel horizontal bands.
    for (let b = 0; b < 4; b++) {
      const sy = Math.round((b * trunkY) / 4);
      const sy2 = Math.round(((b + 1) * trunkY) / 4);
      const sh = sy2 - sy;
      if (sh <= 0) continue;
      const dx = shifts[b] * (a.flip ? -1 : 1);
      c.drawImage(img, 0, sy, w, sh, left + dx, top + sy, w, sh);
    }
    c.restore();
  } else {
    cell(c, key, x, y, 1, 1, 0, 0, a.flip);
  }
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
    if(yardMode(g)==='covered') coveredMats(c);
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
  if (img && BUILDING_LIGHTS[key]) {
    const before = emitters.length;
    drawBuildingWindowLights(
      c,
      key,
      x,
      y,
      t,
      g,
      emitters,
      lit,
      lights.gain,
      lights.porchLamp && a.id === 'hq_granary',
      lights.emissiveCtx,
      lights.bounceBoost,
    );
    if (lights.emissiveCtx && emitters.length > before) lights.emissiveHits++;
  }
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
  const points:XY[]=[],ctx=placementContext(g);
  const target = g.season==='winter' ? 1300 : 1600;
  // Seed natural grass tufts right up to measured building margins around built public buildings and hq_granary.
  const courtyardSlots = (['slot_education','slot_medical','slot_industry','slot_militia'] as const)
    .filter(id => isNodeVisibleOnMap(g, id));
  for (const [sIdx, id] of courtyardSlots.entries()) {
    const [cx, cy] = NODE_ANCHORS[id];
    let added = 0;
    for (let i = 0; i < 950 && added < 36; i++) {
      const x = Math.round(cx - 214 + noise(sIdx * 4099 + i * 17 + 11) * 428);
      const y = Math.round(cy - 252 + noise(sIdx * 6151 + i * 29 + 53) * 308);
      if (!safeSpot(x, y, 8, 11, 'grass', ctx)) continue;
      points.push([x, y]);
      added++;
    }
  }
  {
    const [hx, hy] = NODE_ANCHORS.hq_granary;
    let added = 0;
    for (let i = 0; i < 450 && added < 22; i++) {
      const x = Math.round(hx - 230 + noise(9001 + i * 19) * 460);
      const y = Math.round(hy - 260 + noise(9733 + i * 31) * 280);
      if (!safeSpot(x, y, 8, 11, 'grass', ctx)) continue;
      points.push([x, y]);
      added++;
    }
  }
  for(let i=0;i<50000 && points.length<target;i++){
    const x=Math.round(10+noise(i+337)*(WORLD_W-20)), y=Math.round(402+noise(i+9182)*(WORLD_H-420));
    if(!safeSpot(x,y,8,11,'grass',ctx)) continue;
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

function drawGodRays(
  c: C,
  atmos: AtmosphereGrading,
  intensity: number,
  t: number,
  left: number,
  top: number,
  w: number,
  h: number,
): number {
  const alpha = Math.min(0.28, atmos.godRayStrength * intensity * 0.17);
  if (alpha <= 0.004) return 0;
  c.save();
  c.globalCompositeOperation = 'screen';
  // 7 world-space anchored diagonal sunbeams so panning/zooming glides naturally through shafts.
  const anchors = [380, 960, 1520, 2060, 2640, 3220, 3780];
  for (let i = 0; i < anchors.length; i++) {
    const drift = Math.sin(t * 0.22 + i * 1.37) * 34;
    const xTop = anchors[i] + drift;
    const rayW = 115 + (i % 3) * 42;
    const dx = 760;
    const y0 = Math.max(0, top - 240);
    const y1 = Math.min(WORLD_H, top + h + 240);
    const xAtTop = xTop + (y0 / WORLD_H) * dx;
    const xAtBot = xTop + (y1 / WORLD_H) * dx;
    if (Math.max(xAtTop, xAtBot) + rayW < left || Math.min(xAtTop, xAtBot) - rayW > left + w) continue;

    const pulse = 0.78 + 0.22 * Math.sin(t * 0.45 + i * 2.13);
    const shaftAlpha = alpha * pulse;
    const angle = Math.atan2(y1 - y0, xAtBot - xAtTop);
    const len = Math.hypot(xAtBot - xAtTop, y1 - y0);

    c.save();
    c.translate(xAtTop, y0);
    c.rotate(angle);
    // Soft transverse bell-curve gradient across shaft width (no hard beam borders)
    const grad = c.createLinearGradient(0, -rayW, 0, rayW);
    grad.addColorStop(0, atmos.godRayColor + '00');
    grad.addColorStop(0.28, atmos.godRayColor + '36');
    grad.addColorStop(0.5, atmos.godRayColor + '88');
    grad.addColorStop(0.72, atmos.godRayColor + '36');
    grad.addColorStop(1, atmos.godRayColor + '00');
    c.globalAlpha = shaftAlpha;
    c.fillStyle = grad;
    c.fillRect(0, -rayW, len, rayW * 2);
    c.restore();
  }
  c.restore();
  return alpha;
}

function drawAtmosphericParticles(
  c: C,
  emissiveCtx: C | null,
  atmos: AtmosphereGrading,
  intensity: number,
  t: number,
  left: number,
  top: number,
  w: number,
  h: number,
): { moteCount: number; fireflyCount: number } {
  let moteCount = 0;
  let fireflyCount = 0;
  if (intensity <= 0.01) return { moteCount, fireflyCount };

  const moteGain = Math.min(1.2, atmos.moteStrength * intensity);
  if (moteGain > 0.02) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 64; i++) {
      const bx = noise(i * 41 + 17) * WORLD_W;
      const by = 260 + noise(i * 67 + 29) * (WORLD_H - 360);
      const x = ((bx + t * (4 + noise(i) * 5) + Math.sin(t * 0.6 + i) * 14) % WORLD_W + WORLD_W) % WORLD_W;
      const y = by + Math.sin(t * 0.85 + i * 2.3) * 18;
      if (x < left - 8 || x > left + w + 8 || y < top - 8 || y > top + h + 8) continue;
      const shimmerAlpha = (0.28 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 4.1))) * moteGain * 0.52;
      if (shimmerAlpha < 0.04) continue;
      moteCount++;
      c.globalAlpha = shimmerAlpha;
      c.fillStyle = i % 3 === 0 ? '#fff5cf' : '#ffdfa0';
      const sz = i % 4 === 0 ? 2 : 1.5;
      c.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
    c.restore();
  }

  const ffGain = Math.min(1.2, atmos.fireflyStrength * intensity);
  if (ffGain > 0.02) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    if (emissiveCtx) {
      emissiveCtx.save();
      emissiveCtx.globalCompositeOperation = 'lighter';
    }
    for (let i = 0; i < 42; i++) {
      const zone = i % 3;
      const baseX =
        zone === 0
          ? 240 + noise(i * 53 + 11) * (WORLD_W - 480)
          : zone === 1
            ? 880 + noise(i * 89 + 7) * 2300
            : 180 + noise(i * 113 + 19) * 3800;
      const bankY = zone === 0 ? north(baseX) - 22 - noise(i * 23) * 84 : zone === 1 ? south(baseX) + 18 + noise(i * 31) * 90 : 720 + noise(i * 71) * 900;
      const x = baseX + Math.sin(t * (0.48 + noise(i + 3) * 0.35) + i * 2.7) * 34;
      const y = bankY + Math.cos(t * (0.62 + noise(i + 9) * 0.4) + i * 1.9) * 20;
      if (x < left - 12 || x > left + w + 12 || y < top - 12 || y > top + h + 12) continue;
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * (1.8 + noise(i + 5) * 1.2) + i * 5.3), 2.1);
      const a = pulse * ffGain;
      if (a < 0.08) continue;
      fireflyCount++;
      c.globalAlpha = Math.min(1, a * 0.92);
      c.fillStyle = '#e7ff84';
      c.fillRect(Math.round(x), Math.round(y), 2, 2);
      c.globalAlpha = a * 0.28;
      c.fillStyle = '#c8f85a';
      c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4);
      if (emissiveCtx) {
        emissiveCtx.globalAlpha = Math.min(1, a * 0.95);
        emissiveCtx.fillStyle = '#e2ff78';
        emissiveCtx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4);
      }
    }
    c.restore();
    if (emissiveCtx) emissiveCtx.restore();
  }

  return { moteCount, fireflyCount };
}

function emissiveEmitterCore(emissiveCtx: C, e: LightEmitter, gain: number) {
  if (gain <= 0.01) return;
  const { x, y, radius: r, color, kind } = e;
  // Tight, tasteful warm cores so streetlamps & lanterns get silky amber halos without clipping white.
  const coreScale =
    kind === 'lamp' ? 0.14 : kind === 'fire' ? 0.24 : kind === 'lantern' ? 0.22 : kind === 'gas' ? 0.18 : kind === 'cinema' ? 0.34 : 0.18;
  const alphaScale =
    kind === 'lamp' ? 0.46 : kind === 'fire' ? 0.64 : kind === 'lantern' ? 0.62 : kind === 'gas' ? 0.56 : kind === 'cinema' ? 0.58 : 0.26;
  const rr = Math.max(7, Math.min(36, r * coreScale));
  emissiveCtx.save();
  emissiveCtx.translate(x, y);
  emissiveCtx.scale(1, e.aspect ?? 1);
  emissiveCtx.translate(-x, -y);
  const tint = kind === 'lamp' ? '#ffd278' : color;
  const g = emissiveCtx.createRadialGradient(x, y, 0, x, y, rr);
  g.addColorStop(0, tint);
  g.addColorStop(0.42, tint + '78');
  g.addColorStop(1, tint + '00');
  emissiveCtx.globalAlpha = Math.min(0.85, e.coreAlpha * alphaScale);
  emissiveCtx.fillStyle = g;
  emissiveCtx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  emissiveCtx.restore();
}

function lampCone(c:C,x:number,y:number,emissiveCtx:C|null=null,gain=1) {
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
  if (emissiveCtx && gain > 0.01) {
    emissiveCtx.save();
    emissiveCtx.globalCompositeOperation = 'lighter';
    emissiveCtx.globalAlpha = Math.min(0.6, gain * 0.48);
    const eb = emissiveCtx.createRadialGradient(x, y, 0, x, y, 10);
    eb.addColorStop(0, '#fff3c4');
    eb.addColorStop(0.45, '#ffd47880');
    eb.addColorStop(1, '#ffb84a00');
    emissiveCtx.fillStyle = eb;
    emissiveCtx.fillRect(x - 10, y - 10, 20, 20);
    emissiveCtx.restore();
  }
}

function cinemaBeam(c:C,t:number,screen:NonNullable<Lighting['screen']>,[lx,ly]:XY,gain:number,emissiveCtx:C|null=null) {
  const {x,y,w,h}=screen, top=y-h/2;
  const paintBeam = (ctx: C, alphaScale: number) => {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(lx-2,ly); ctx.lineTo(x-w/2,top);
    ctx.lineTo(x+w/2,top); ctx.lineTo(lx+2,ly); ctx.closePath(); ctx.clip();
    const beam=ctx.createLinearGradient(lx,ly,x,top);
    beam.addColorStop(0,'#c6e1ff58'); beam.addColorStop(.68,'#cce6ff1c'); beam.addColorStop(1,'#ecf6ff30');
    ctx.globalAlpha=gain*(.86+.12*Math.sin(Math.floor(t*16)*8.3))*alphaScale;
    ctx.fillStyle=beam; ctx.fill();
    if (alphaScale >= 0.9) {
      ctx.fillStyle='#e2f2ff85';
      for(let i=0;i<42;i++){
        const u=(noise(i+4)+t*.047)%1;
        ctx.fillRect(Math.round(lx+(x-lx+(noise(i+11)-.5)*w)*u+Math.sin(t+i)*2.5),Math.round(ly+(top-ly)*u),1,1);
      }
    }
    ctx.restore();
  };
  paintBeam(c, 1);
  if (emissiveCtx) paintBeam(emissiveCtx, 0.55);
}

function lightmap(c:C, canvas:HTMLCanvasElement, lights:Lighting, g:GameState, t:number,
  left:number, top:number, w:number, h:number, atmos?: AtmosphereGrading) {
  const width=Math.ceil(w), height=Math.ceil(h);
  if (canvas.width!==width) canvas.width=width;
  if (canvas.height!==height) canvas.height=height;
  const m=canvas.getContext('2d')!;
  m.save();
  m.clearRect(0,0,width,height);
  const p=lights.phase;
  const sky=m.createLinearGradient(0,0,0,height);
  if (lights.hd2dEnabled && atmos) {
    sky.addColorStop(0, atmos.ambientVeilTop);
    sky.addColorStop(.55, atmos.ambientVeilMid);
    sky.addColorStop(1, atmos.ambientVeilBot);
  } else {
    const night=lights.festival==='mid_autumn_harvest'?'#14204894':g.season==='winter'?'#0c1638a3':'#101a3e9e';
    sky.addColorStop(0,phaseColor(p,'#d9762600','#d976264e',night));
    sky.addColorStop(.55,phaseColor(p,'#a8542800','#a8542856',night));
    sky.addColorStop(1,phaseColor(p,'#5e352800','#5e35285a',night));
  }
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
  const em = lights.emissiveCtx;
  if (em) {
    em.save();
    em.globalCompositeOperation = 'lighter';
  }
  for (const e of visible) {
    radial(c,e,false);
    if (em) {
      emissiveEmitterCore(em, e, lights.gain);
      lights.emissiveHits++;
    }
    c.globalAlpha=lights.gain;
    if (e.kind==='lamp') lampCone(c,e.x,e.y,em,lights.gain);
    if (e.kind==='fire' && e.radius>=100) {
      for (let i=0;i<10;i++) {
        const u=(noise(e.x+i)+t*(.52+noise(i)*.45))%1;
        const ex = Math.round(e.x+12*(noise(i+7)-.5)+Math.sin(u*6+i)*u*9);
        const ey = Math.round(e.y-4-u*39);
        const ea = (1-u)*.86*lights.gain;
        c.globalAlpha=ea;
        c.fillStyle=i%3?'#ffad44':'#ffdf79';
        c.fillRect(ex,ey,1,2);
        if (em) {
          em.globalAlpha=ea;
          em.fillStyle='#ffcf66';
          em.fillRect(ex,ey,2,2);
        }
      }
      c.globalAlpha=1;
    }
  }
  if (em) em.restore();
  if (lights.screen && lights.lens) cinemaBeam(c,t,lights.screen,lights.lens,lights.gain,em);
  if (top<2080 && top+h>1690) riverReflections(c,g,t,lights.bankLights,lights.phase,em);
  c.restore();
}

export function createIsoRenderer() {
  let lightPhase:number|undefined, startPhase=0, target=-1, started=0;
  let mast=0, initialized=false;
  let puddleWetness: number | undefined;
  let lightCanvas: HTMLCanvasElement | undefined;
  let village: ReturnType<typeof createVillage> | undefined,
    lastT = 0,
    schedule = '';
  let stamp = '',
    scene: ReturnType<typeof landscape> | undefined;
  const dayNight = createDayNightState();
  let lastLightingDebug: IsoLightingDebugSnapshot = {
    enabled: DEFAULT_LIGHTING_SETTINGS.enabled,
    activeBackend: 'off',
    dayNightMode: DEFAULT_LIGHTING_SETTINGS.dayNightMode,
    cycleDurationSec: DEFAULT_LIGHTING_SETTINGS.cycleDurationSec,
    cycleProgress: dayNight.ambientProgress,
    timeSlot: dayNight.timeSlot,
    slotLabelCn: dayNight.slotLabelCn,
    effectiveLightPhase: dayNight.currentPhase,
    overrideReason: dayNight.overrideReason,
    sunAngleStretch: 1,
    bloomIntensity: DEFAULT_LIGHTING_SETTINGS.bloomIntensity,
    godRaysIntensity: DEFAULT_LIGHTING_SETTINGS.godRaysIntensity,
    shadowContrast: DEFAULT_LIGHTING_SETTINGS.shadowContrast,
    colorGrading: DEFAULT_LIGHTING_SETTINGS.colorGrading,
    vignetteIntensity: DEFAULT_LIGHTING_SETTINGS.vignetteIntensity,
    tiltShiftDof: TILT_SHIFT_DOF_SUPPORTED,
    emissivePixelsNonZero: false,
    godRayAlpha: 0,
    fireflyCount: 0,
    moteCount: 0,
  };
  const getDebugState = () => ({
    puddleWetness: puddleWetness ?? 0,
    puddleCount: RAIN_PUDDLES.length,
    activeHumans: village ? village.agents.filter(isHumanAgent).length : 0,
    activeFieldWorkers: village ? village.agents.filter(isFieldWorker).length : 0,
    pigs: village ? village.agents.filter((a) => a.role === 'pig').length : 0,
    pigkeepers: village ? village.agents.filter((a) => a.role === 'pigkeeper').length : 0,
  });
  const getLightingDebugState = (): IsoLightingDebugSnapshot => ({ ...lastLightingDebug });
  if (typeof window !== 'undefined') {
    const debugHandle = Object.defineProperties(
      { getState: getDebugState },
      {
        puddleWetness: { get: () => puddleWetness ?? 0, enumerable: true },
        puddleCount: { get: () => RAIN_PUDDLES.length, enumerable: true },
        activeHumans: { get: () => (village ? village.agents.filter(isHumanAgent).length : 0), enumerable: true },
        activeFieldWorkers: { get: () => (village ? village.agents.filter(isFieldWorker).length : 0), enumerable: true },
        pigs: { get: () => (village ? village.agents.filter((a) => a.role === 'pig').length : 0), enumerable: true },
        pigkeepers: { get: () => (village ? village.agents.filter((a) => a.role === 'pigkeeper').length : 0), enumerable: true },
      },
    );
    (window as unknown as { __RED_FLAG_MAP_DEBUG__?: typeof debugHandle }).__RED_FLAG_MAP_DEBUG__ = debugHandle;

    const lightingDebugHandle = Object.defineProperties(
      {
        getState: getLightingDebugState,
        setCycleProgress: (progress: number) => {
          if (!Number.isFinite(progress)) return;
          const norm = ((progress % 1) + 1) % 1;
          dayNight.ambientProgress = norm;
          dayNight.effectiveProgress = norm;
          dayNight.transitionActive = false;
        },
      },
      {
        enabled: { get: () => lastLightingDebug.enabled, enumerable: true },
        activeBackend: { get: () => lastLightingDebug.activeBackend, enumerable: true },
        dayNightMode: { get: () => lastLightingDebug.dayNightMode, enumerable: true },
        cycleDurationSec: { get: () => lastLightingDebug.cycleDurationSec, enumerable: true },
        cycleProgress: { get: () => lastLightingDebug.cycleProgress, enumerable: true },
        timeSlot: { get: () => lastLightingDebug.timeSlot, enumerable: true },
        slotLabelCn: { get: () => lastLightingDebug.slotLabelCn, enumerable: true },
        effectiveLightPhase: { get: () => lastLightingDebug.effectiveLightPhase, enumerable: true },
        overrideReason: { get: () => lastLightingDebug.overrideReason, enumerable: true },
        sunAngleStretch: { get: () => lastLightingDebug.sunAngleStretch, enumerable: true },
        bloomIntensity: { get: () => lastLightingDebug.bloomIntensity, enumerable: true },
        godRaysIntensity: { get: () => lastLightingDebug.godRaysIntensity, enumerable: true },
        shadowContrast: { get: () => lastLightingDebug.shadowContrast, enumerable: true },
        colorGrading: { get: () => lastLightingDebug.colorGrading, enumerable: true },
        vignetteIntensity: { get: () => lastLightingDebug.vignetteIntensity, enumerable: true },
        tiltShiftDof: { get: () => TILT_SHIFT_DOF_SUPPORTED, enumerable: true },
        emissivePixelsNonZero: { get: () => lastLightingDebug.emissivePixelsNonZero, enumerable: true },
        godRayAlpha: { get: () => lastLightingDebug.godRayAlpha, enumerable: true },
        fireflyCount: { get: () => lastLightingDebug.fireflyCount, enumerable: true },
        moteCount: { get: () => lastLightingDebug.moteCount, enumerable: true },
      },
    );
    (window as unknown as { __RED_FLAG_LIGHTING_DEBUG__?: typeof lightingDebugHandle }).__RED_FLAG_LIGHTING_DEBUG__ =
      lightingDebugHandle;
  }
  function render(
    c: C,
    g: GameState,
    t: number,
    left: number,
    top: number,
    w: number,
    h: number,
    mark: MapNodeId | null,
    options?: IsoRenderOptions,
  ): IsoFrameLightingInfo {
    c.imageSmoothingEnabled=false;
    const settings = options?.lightingSettings ?? DEFAULT_LIGHTING_SETTINGS;
    const hd2dEnabled = settings.enabled;
    const emissiveCtx = hd2dEnabled ? (options?.emissiveCtx ?? null) : null;
    const flags=eraFlags(g);
    const goal=flags.finalAssembly?1:flags.nightDebate?2:targetPhase(g);
    const isRain = g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust';
    const dt = t > lastT ? Math.min(0.1, Math.max(0, t - lastT)) : 0;
    if (lightPhase===undefined || t<lastT) {
      lightPhase=startPhase=target=goal;
      mast=Number(flags.mourning);
      puddleWetness = isRain ? 1 : 0;
    } else {
      puddleWetness = stepPuddleWetness(puddleWetness ?? 0, dt, g.weatherState);
    }
    if (target!==goal) {
      started=t; startPhase=lightPhase; target=goal;
    }
    const span=Math.abs(target-startPhase);
    const legacyPhase = span ? startPhase+(target-startPhase)*smoothstep(0,1.1*span,t-started) : target;

    // Step V16 Day/Night Cycle when HD-2D is enabled; preserve authentic V15 phase when OFF.
    let atmos: AtmosphereGrading;
    if (hd2dEnabled) {
      stepDayNightCycle(dayNight, g, settings, dt, {
        paused: options?.paused,
        explicitEventTime: options?.explicitEventTime,
        hasEventFeedback: options?.hasEventFeedback,
      });
      lightPhase = dayNight.currentPhase;
      atmos = evaluateAtmosphere(dayNight, g);
    } else {
      lightPhase = legacyPhase;
      atmos = evaluateAtmosphere(dayNight, g);
    }
    mast=Number(flags.mourning);
    const lights=lighting(
      g,
      lightPhase,
      smoothstep(0,1,mast),
      hd2dEnabled,
      settings.shadowContrast,
      atmos.shadowStretch,
      emissiveCtx,
    );
    if (!initialized) {
      for (const [key,img] of Object.entries(art))
        if (!/^(tile_|karst_peak|karst_gorge|karst_foothill|rice_|corn_|sugarcane_|slope_|terrace_|forestry_)/.test(key)) pixelsFor(img);
      initialized=true;
    }
    const festival=g.activeFestival;
    const sig = [
      Object.keys(art).length,Boolean(art.festival_night_props_v9),festival?.venue,festival?.eventId,festival?.famineQuiet,festival?.herderRelievedByCadre,
      g.year,Boolean(art.drying_mats_large_v13),...Object.values(flags),g.livestock.oxenHealthy,g.industrialEra,g.machinery.handTractors+(g.machinery.mediumTractors??0),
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
      g.machinery.handTractors+(g.machinery.mediumTractors??0),
      g.youth.arrived,
      Math.min(2, g.livestock.oxenHealthy),
      g.nodes.water_canal.durability < 85,
      g.currentPlan.reservePoolRatio >= 5,
      g.nodes.slot_education.pausedForDoubleRush,
    ].join('|');
    if (!village || schedule !== next) {
      village = createVillage(g);
      schedule = next;
    } else if (t > lastT) village.step(dt);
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
    water(c,g,t,scene.trees,left,top,w,h,lightPhase,emissiveCtx);
    if (emissiveCtx && !isRain && ((top < 2080 && top + h > 1690) || (left < 870 && top < 500 && left + w > 230))) {
      lights.emissiveHits++;
    }
    if ((puddleWetness ?? 0) > 0.01) {
      puddles(c,g,t,puddleWetness ?? 0,left,top,w,h,lightPhase,emissiveCtx);
    }
    if (top < 182) {
      c.fillStyle = hd2dEnabled ? atmos.skyColor : phaseColor(lightPhase,'#bcd8cf','#e49752','#3c4e75');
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
    if (yardMode(g)==='covered') {
      for (const {frame,x,y} of COVERED_MATS)
        groundShadow(c,{key:'drying_mats_large_v13',x,y,row:1,frame},lights,t);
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
    const raftUnderArch = sampan.x >= bridge.x - 250 && sampan.x < 1846;
    if (raftUnderArch) drawObject(c, sampan, t, g, lights);
    else list.push(sampan);
    // Feet on the deck or in a gate must render above the corresponding facade.
    list.sort((a, b) => objectDepth(a) - objectDepth(b));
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
      // Seamless left arch-lip occlusion while the raft tail slides past the west stone arch.
      if (a === sampan && sampan.x >= 1846 && sampan.x <= 1864) {
        const savedEmitters = lights.emitters.length;
        c.save();
        c.beginPath();
        c.rect(1608, 1782, 218, 210);
        c.rect(1826, 1782, 26, 92);
        c.clip();
        drawObject(c, bridge, t, g, lights);
        for (const actor of deckActors) {
          if (actor.x <= 1826) {
            actorShadow(c, actor, lights);
            drawObject(c, { ...actor, actor }, t, g, lights);
          }
        }
        c.restore();
        lights.emitters.length = savedEmitters;
      }
    }
    drawGrid(c,g);
    atmosphere(c,g,t,left,top,w,h);
    let godRayAlpha = 0;
    let moteCount = 0;
    let fireflyCount = 0;
    if (hd2dEnabled) {
      godRayAlpha = drawGodRays(c, atmos, settings.godRaysIntensity, t, left, top, w, h);
      const counts = drawAtmosphericParticles(c, emissiveCtx, atmos, settings.godRaysIntensity, t, left, top, w, h);
      moteCount = counts.moteCount;
      fireflyCount = counts.fireflyCount;
      if (fireflyCount > 0 && emissiveCtx) lights.emissiveHits += fireflyCount;
    }
    if (mark) {
      const { x, y } = getMapAnchor(mark);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = '#ffde78';
        c.fillRect(x + Math.round(noise(i) * 130) - 65, y - Math.floor((t * 38 + i * 17) % 100), 3, 4);
      }
    }
    if (top < 225) {
      const fog = c.createLinearGradient(0, 0, 0, 225);
      const mist = hd2dEnabled ? atmos.mistColor : phaseColor(lightPhase,'#cfe5dc','#d9894c','#2b3c60');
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
      lightmap(c,lightCanvas??=document.createElement('canvas'),lights,g,t,left,top,w,h,hd2dEnabled ? atmos : undefined);

    const emissiveDrawn = lights.emissiveHits > 0;
    lastLightingDebug = {
      enabled: hd2dEnabled,
      activeBackend: hd2dEnabled ? (options?.activeBackend ?? 'canvas2d') : 'off',
      dayNightMode: settings.dayNightMode,
      cycleDurationSec: settings.cycleDurationSec,
      cycleProgress: Number(dayNight.ambientProgress.toFixed(4)),
      timeSlot: hd2dEnabled ? dayNight.timeSlot : lightPhase >= 1.5 ? 'deep_night' : lightPhase >= 0.5 ? 'dusk' : 'day',
      slotLabelCn: hd2dEnabled ? dayNight.slotLabelCn : lightPhase >= 1.5 ? '灯火深宵' : lightPhase >= 0.5 ? '傍晚暮色' : '明朗正午',
      effectiveLightPhase: Number(lightPhase.toFixed(4)),
      overrideReason: hd2dEnabled ? dayNight.overrideReason : 'none',
      sunAngleStretch: Number(lights.shadowStretch.toFixed(3)),
      bloomIntensity: settings.bloomIntensity,
      godRaysIntensity: settings.godRaysIntensity,
      shadowContrast: settings.shadowContrast,
      colorGrading: settings.colorGrading,
      vignetteIntensity: settings.vignetteIntensity,
      tiltShiftDof: TILT_SHIFT_DOF_SUPPORTED,
      emissivePixelsNonZero: emissiveDrawn,
      godRayAlpha: Number(godRayAlpha.toFixed(4)),
      fireflyCount,
      moteCount,
    };
    return { atmos, dayNight, emissiveDrawn, godRayAlpha, fireflyCount, moteCount };
  }
  return Object.defineProperties(render, {
    lightPhase: { get: () => lightPhase },
    puddleWetness: { get: () => puddleWetness ?? 0 },
    debugState: { get: getDebugState },
    lightingDebugState: { get: getLightingDebugState },
  });
}
