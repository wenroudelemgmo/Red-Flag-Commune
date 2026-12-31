import { existsSync, readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createInitialGameState, endFestivalScene, endMourningScene, enterTerm, resolveEventChoice, stepSolarTerm } from '../engine';
import { findNextPendingRedHeaderDoc } from '../store/gameStore';
import { RED_HEADER_DOCS, getSolarTermForYearSeason, V12_NIGHT_MASS_DEBATES, V12_NEW_FESTIVAL_EVENTS } from '../data';
import { V7_FESTIVAL_EVENTS } from '../data/v7DailyAndFestivalEvents';
import { art, manifest, type Sizes } from './isoSprites';
import { audienceGroup, createVillage, drying, IDLE_SLOTS, isFieldWorker, isHumanAgent, onPlazaProp, pose, rainAppearance, resolveActorSpriteKey, shortestPath, V14_WINTER_IDLE_SLOTS, V15_RAIN_IDLE_SLOTS, winterAppearance, type Agent } from './isoEntities';
import {
  buildings, PIGSTY_ZONE, PIGSTY_PEN_POLYGON, pointInPigstyPen, pigsty, RAIN_PUDDLES, VEGETABLE_GARDENS, ARCHES, canal, channel,
  basin,
  shed,
  meadow,
  RIVERBANK_FESTIVAL,
  basinOutflow,
  plowing,
  eraFlags,
  pointInDryingMat,
  pointInCoveredMat,
  DRYING_MATS,
  ROAD_NODES,
  ROAD_EDGES,
  roadPoints,
  DOOR_ANCHORS,
  houses,
  NODE_ANCHORS,
  wet,
  bridge,
  type XY,
  fieldAt,
  ridges,
  nearPath,
  bounds,
  assertCrossing,
  brook,
  north,
  river,
  south,
  fields,
  slots,
  isNodeVisibleOnMap,
  WORLD_W,
  WORLD_H,
} from './isoWorld';
import type { MapNodeId } from '../engine/types';
import { dimensions } from './spriteDimensions';
import { footprint, safeSpot, powerGrid, gridTerminal, gridSpans, damWireOrigins, transformer, transformerTerminals, spanSag, objectDepth, seasonalTreeKey, treeSwayShifts, stepPuddleWetness, crops, scenery, getMapAnchor, hitIsoNode, grassPositions, onBridgeDeck } from './isoRenderer';
import { boat } from './water';
import { stones, ROCK_ABOVE } from './ground';

import {placementContext, margins} from './isoRenderer';
import {V13_IDLE_SLOTS} from './isoEntities';
import {visibleRoad,COVERED_MATS,yardMode,terraceAccess,activeMats,pierFoam,t2TaperL,t2TaperR,t3TaperL,t3TaperR} from './isoWorld';
import {treeRoot} from './isoRenderer';
const sizes: Sizes = {};
const missingV8: string[] = [];
const missingV9: string[] = [];
for (const { key, url } of manifest) {
  if (/^\/assets\/pixel_v[89]\//.test(url) && !existsSync('public' + url)) {
    (url.includes('pixel_v9') ? missingV9 : missingV8).push(key);
    const [width, height] = dimensions[key];
    sizes[key] = { width, height };
    continue;
  }
  const png = readFileSync('public' + url);
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], dimensions[key], key);
  sizes[key] = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
assert.equal(Object.keys(sizes).length, manifest.length);
const assets11 = manifest.filter(a => a.url.startsWith('/assets/pixel_v11/'));
assert.equal(assets11.length,16);
assert.deepEqual(assets11.map(a=>a.url.slice('/assets/pixel_v11/'.length)).sort(),
  readdirSync('public/assets/pixel_v11',{recursive:true,encoding:'utf8'})
    .filter(p=>p.endsWith('.png')).map(p=>p.replaceAll('\\','/')).sort());
assert.deepEqual(['props','nature','village','sprites'].map(dir =>
  assets11.filter(a => a.url.includes('/'+dir+'/')).length), [3,7,5,1]);
const assets12 = manifest.filter(a => a.url.startsWith('/assets/pixel_v12/'));
assert.equal(assets12.length, 26);
assert.deepEqual(assets12.map(a => a.url.slice('/assets/pixel_v12/'.length)).sort(),
  readdirSync('public/assets/pixel_v12', { recursive: true, encoding: 'utf8' })
    .filter(p => p.endsWith('.png')).map(p => p.replaceAll('\\', '/')).sort());
assert.deepEqual(['animals','nature','props','sprites'].map(dir =>
  assets12.filter(a => a.url.includes('/'+dir+'/')).length), [1,12,4,9]);
assert.equal(manifest.filter((a) => a.url.includes('pixel_v7')).length, 13);
assert.equal(manifest.filter((a) => a.url.includes('pixel_v8')).length, 10);
assert.deepEqual(manifest.filter(a => a.url.includes('pixel_v9')).map(a => a.key),
  ['festival_night_props_v9','festival_crowd_v9_s64']);
assert.deepEqual(manifest.filter(a=>a.url.includes('/pixel_v13/')).map(a=>a.key).sort(),
  ['bridge_wide_v13','drying_mats_large_v13','event_plaza_props_v13','hand_tractor_trailer_v13_s64','hand_tractor_v13_s64','villager_idle_missing_v13_s64']);
const assets14 = manifest.filter(a => a.url.startsWith('/assets/pixel_v14/'));
assert.equal(assets14.length, 16, 'V14 must register all 16 assets');
assert.deepEqual(assets14.map(a => a.url.slice('/assets/pixel_v14/'.length)).sort(),
  readdirSync('public/assets/pixel_v14', { recursive: true, encoding: 'utf8' })
    .filter(p => p.endsWith('.png')).map(p => p.replaceAll('\\', '/')).sort());
assert.deepEqual(['terrain', 'sprites'].map(dir =>
  assets14.filter(a => a.url.includes('/' + dir + '/')).length), [4, 12]);
const assets15 = manifest.filter(a => a.url.startsWith('/assets/pixel_v15/'));
assert.equal(assets15.length, 10, 'V15 must register all 10 assets');
assert.deepEqual(assets15.map(a => a.url.slice('/assets/pixel_v15/'.length)).sort(),
  readdirSync('public/assets/pixel_v15', { recursive: true, encoding: 'utf8' })
    .filter(p => p.endsWith('.png')).map(p => p.replaceAll('\\', '/')).sort());
assert.deepEqual(['sprites', 'props'].map(dir =>
  assets15.filter(a => a.url.includes('/' + dir + '/')).length), [8, 2]);
assert.equal(COVERED_MATS.length,8);
for(const mats of [DRYING_MATS,COVERED_MATS]) for(const [i,m] of mats.entries()){
  if(i%4) assert.notEqual(m.frame,mats[i-1].frame);
  if(i>=4) assert.notEqual(m.frame,mats[i-4].frame);
}
assert.equal(pierFoam.length,2);
for(const [x,y] of pierFoam) assert(north(x)+4<y && y<south(x)-4,'pier foam outside river');
for(const {x,y} of COVERED_MATS){
  assert(x-60>1416 && x+60<2184 && y-57>1112 && y+3<1250);
}
for(const [i,m] of DRYING_MATS.entries()){
  assert(m.x>=1416 && m.x+m.w<=2184 && m.y>1112 && m.y+m.h<=1440);
  assert(DRYING_MATS.slice(i+1).every(n=>m.x+m.w<n.x || n.x+n.w<m.x || m.y+m.h<n.y || n.y+n.h<m.y));
}
assert.deepEqual(ROAD_EDGES.filter(e=>e.to==='NE'||e.to==='SW'||e.from==='SW'&&e.to==='valley').map(e=>e.width),[52,54,52]);
assertCrossing(sizes);

const [mouthX, mouthY] = brook[brook.length - 1];
assert(mouthY > north(mouthX) && mouthY + 25 < south(mouthX));
for (const [x, y] of brook) assert(y + 25 < south(x));
for (let x = 0; x < WORLD_W; x++) {
  assert(south(x) - north(x) >= 155 && south(x) - north(x) <= 195);
  let last = -1;
  for (const [a, b] of fields
    .filter((f) => x >= f.left && x <= f.right)
    .map((f) => f.edges(x))
    .sort(([a], [b]) => a - b)) {
    assert(a > last && b < WORLD_H && (b < north(x) || a > south(x)), JSON.stringify({ x, last, a, b }));
    last = b;
  }
}
assert.equal(manifest.filter((a) => a.url.includes('pixel_v5')).length, 44);
assert(stones.length <= 10, 'Riverbank stones reduced by ~75%: ' + stones.length);
assert(houses.length >= 18 && houses.length <= 20);
assert.deepEqual([WORLD_W, WORLD_H], [4200, 2600]);
assert(new Set(houses.map((a) => a.key)).size >= 13);
assert(!houses.some(a => a.key === 'house_stilt_v5'));
const centre = houses.filter(h=>Math.abs(h.x-1800)<=700);
assert.equal(new Set(centre.map(h=>h.key)).size,centre.length);
for (const a of houses) for (const b of houses) if (a!==b && a.key===b.key)
  assert(Math.hypot(a.x-b.x,a.y-b.y)>1000,a.key+' repeated nearby');
assert.equal(DRYING_MATS.length,16);
assert(DRYING_MATS.reduce((n,m)=>n+m.w*m.h,0)/(768*415)>=.38);
assert.deepEqual([1,2,3,4].map(n=>fields.filter(f=>f.id.startsWith('team'+n)).length),[10,5,8,4]);
for (const {key} of assets11.filter(a => a.url.includes('/village/')))
  assert(houses.some(a => a.key === key),key);
assert.equal(DOOR_ANCHORS.length, houses.length + 5);
assert.equal(Object.keys(NODE_ANCHORS).length, 11);
assert(DRYING_MATS.length >= 6, 'Expanded threshing square mats');
assert(basinOutflow.length >= 2);
for (const [i, [x,y]] of basinOutflow.entries()) {
  assert(x > basin.x && x < WORLD_W && y > 0 && y < WORLD_H && wet(x,y,1));
  if (i) {
    const [px,py] = basinOutflow[i-1];
    assert(y > py && x-px === 2*(y-py), 'SE outlet must follow the stone bed');
  }
}
assert.equal(fieldAt(...basinOutflow[basinOutflow.length-1]), fields[0]);
assert(basin.x > 2300 && shed.y < north(shed.x) + 10);

for (const d of DOOR_ANCHORS) {
  const n = ROAD_NODES[d.roadNodeId];
  assert(n.x === d.x && n.y === d.y);
}
const seen = new Set(['square']),
  queue = ['square'];
while (queue.length) {
  const id = queue.shift()!;
  for (const { from, to } of ROAD_EDGES) {
    const other = from === id ? to : to === id ? from : null;
    if (other && !seen.has(other)) {
      seen.add(other);
      queue.push(other);
    }
  }
}
assert.equal(seen.size, Object.keys(ROAD_NODES).length);

function walk(p: XY[], check: (x: number, y: number) => void) {
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      dx = p[i][0] - a,
      dy = p[i][1] - b,
      n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2));
    for (let j = 0; j <= n; j++) check(a + (dx * j) / n, b + (dy * j) / n);
  }
}
const built=createInitialGameState();
for(const n of Object.values(built.nodes)) n.level=n.maxLevel;
const roadBoxes=buildings(built).map(a=>({...bounds(a,sizes),key:a.key}));
let roadSamples = 0;
for (const e of ROAD_EDGES) {
  const deck = e.from === 'NE' && e.to === 'SW';
  walk(roadPoints(e), (x, y) => {
    for (const [i,h] of houses.entries()) {
      const b=bounds(h,sizes);
      if (e.from==='door_home'+i) {
        assert(y>=ROAD_NODES[e.from].y && y<=ROAD_NODES[e.to].y,e.from+' doubles back');
      } else assert(x<b.l || x>=b.r || y<b.b-65 || y>b.b,e.from+' crosses home '+i);
    }
    for(const b of roadBoxes) if(x>=b.l && x<b.r && y>=b.t && y<=b.b)
      assert(e.from.startsWith('door_') && Math.hypot(x-ROAD_NODES[e.from].x,y-ROAD_NODES[e.from].y)<42,
        e.from+' crosses '+b.key+' '+x+','+y);
    assert(!fieldAt(x,y),e.from+' crosses field');
    const barn=bounds(shed,sizes);
    assert(x<barn.l || x>=barn.r || y<barn.b-65 || y>barn.b,e.from+' crosses cattle shed');
    assert(!pointInDryingMat(x, y, e.width / 2), 'road on grain ' + e.from);
    if (deck) {
      assert(onBridgeDeck(x,y) && objectDepth(bridge)<y && e.width===54);
      return;
    }
    for (const level of [1, 2, 3])
      assert(!wet(x, y, level, e.width / 2), e.from + ' to ' + e.to + ' ' + x + ',' + y);
    roadSamples++;
  });
}

assert.equal(boat(0).x, -110);
assert.equal(boat(100).x, 1790);
assert.equal(boat(235).x, WORLD_W + 140);
assert(boat(241).x < 0);
const boatFrames = new Set<number>();
for (let i = 0; i <= 2350; i++) {
  const b = boat(i / 10);
  assert.equal(b.key, 'bamboo_raft_boatman_v12');
  boatFrames.add(b.frame);
  assert(b.y > north(b.x) + 30 && b.y < south(b.x) - 30, `boat bank clearance x=${b.x} y=${b.y}`);
  if (b.x >= 1846 && b.x <= 1920) {
    assert(b.y >= 1962 && b.y > objectDepth(bridge), `boat bridge exit depth x=${b.x} y=${b.y}`);
  }
}
assert.deepEqual(boatFrames, new Set([0, 1, 2, 3]));

let samples = 0,
  placements = 0,
  cropChecks = 0;
for (const split of [false, true]) {
  const g = createInitialGameState();
  g.disposalAct5.landSplitSigned = split;
  const cuts = new Map(fields.map((f) => [f, ridges(f, split)]));
  for (const a of crops(g)) {
    assert(a.key !== 'village_props_v6');
    if (a.crop === undefined) continue;
    const f = fieldAt(a.x, a.y);
    assert(f);
    const { paths, large } = cuts.get(f)!;
    assert(!paths.some((p, i) => nearPath(a.x, a.y, p, i < large ? 17 : 12)));
    cropChecks++;
  }
}
assert(cropChecks > 0);
// Seasonal crop consistency: winter fields are fallow except overwintering sugarcane (zero rice or corn in winter).
for (const terraceLv of [1, 2] as const) {
  for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
    const g = createInitialGameState();
    g.season = season;
    g.nodes.team3_terrace.level = terraceLv;
    const list = crops(g);
    const hasRice = list.some((c) => c.key === 'rice_sway_v5');
    const hasCorn = list.some((c) => c.key === 'corn_sway_v6');
    const hasCane = list.some((c) => c.key === 'sugarcane_sway_v5');
    assert(hasCane, `${season} lv${terraceLv} sugarcane missing`);
    if (season === 'winter') {
      assert(!hasRice, `winter lv${terraceLv} must have zero rice`);
      assert(!hasCorn, `winter lv${terraceLv} must have zero corn`);
    } else {
      assert(hasRice, `${season} lv${terraceLv} rice missing`);
      assert.equal(hasCorn, terraceLv < 2, `${season} lv${terraceLv} corn mismatch`);
    }
  }
}
assert(grassPositions(createInitialGameState()).length >= 1200);

const tracks=ROAD_EDGES.map(e=>{
  const p=roadPoints(e),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);
  const plazaInternal = e.from==='square' && (e.to==='squareS' || e.to==='speechSpot') || e.from==='squareW' && e.to==='poster';
  return {e,id:e.from+'->'+e.to,p,w:e.width/2,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys),plazaInternal};
});
const fullBldBoxes = [
  ...houses, shed,
  { x: 286, y: 455, key: 'karst_gorge_left_v6' },
  { x: 820, y: 498, key: 'karst_gorge_right_v6' },
  ...Object.entries(slots).map(([id, pref]) => {
    const [x, y] = NODE_ANCHORS[id as MapNodeId];
    return { x, y, key: pref + '_t' + (id === 'slot_militia' ? 2 : 3), id: id as MapNodeId };
  }),
].map(a => ({ ...bounds(a, sizes), key: a.key }))
  .concat([{ l: pigsty.x - 160, r: pigsty.x + 160, t: pigsty.y - 172, b: pigsty.y, key: pigsty.key }]);
function visualRoadClear(x:number,y:number,w:number,h:number,skipPlaza:boolean,g:typeof built) {
  for(const road of tracks){
    if(!visibleRoad(g,road.e)) continue;
    if(skipPlaza && road.plazaInternal) continue;
    const pad=road.w+4, l=x-w-pad, r=x+w+pad, t=y-h-pad, b=y+8+pad;
    if(road.r<l || road.l>r || road.b<t || road.t>b) continue;
    for(let i=1;i<road.p.length;i++){
      const [ax,ay]=road.p[i-1], [bx,by]=road.p[i];
      if(Math.max(ay,by)<t || Math.min(ay,by)>b) continue;
      const at=(v:number)=>ax+(bx-ax)*Math.max(0,Math.min(1,(v-ay)/(by-ay)));
      const u=ay===by?ax:at(t), v=ay===by?bx:at(b);
      if(Math.max(u,v)>=l && Math.min(u,v)<=r) {
        if(skipPlaza && Math.max(Math.min(u,v),l)>=1416 && Math.min(Math.max(u,v),r)<=2184 &&
          Math.max(Math.min(ay,by),t)>=1025 && Math.min(Math.max(ay,by),b)<=1440) continue;
        return road.id;
      }
    }
  }
  return null;
}
let audited=0,grassChecked=0,gridCases=0,wireSamples=0,pairChecks=0;
function auditScenery(g:ReturnType<typeof createInitialGameState>) {
  const {objects,trees}=scenery(g), ctx=placementContext(g);
  const forest=trees.filter(t=>t.x>=3470&&t.x<=4170&&t.y>=950&&t.y<=1750);
  const upper=forest.filter(t=>t.y<=1315).length;
  const shade=trees.filter(t=>t.x>=1200&&t.x<=2400&&t.y>=1000&&t.y<=1750);
  assert(forest.length>=20&&forest.length<=26&&upper>=8&&forest.length-upper>=12,'cane forest '+forest.length+'/'+upper);
  assert(forest.every(t=>t.scale!>=.72&&t.scale!<=.96));
  // V14 Team 4 sugarcane canopy occlusion gate: every sugarcane plot must have < 18% area covered by foreground tree canopies.
  {
    const caneFields = fields.filter(f => f.id === 'team4_forestry');
    const treeBoxes = trees.map(t => {
      const [tw, th] = footprint(t)!;
      return { x: t.x, y: t.y, w: tw, h: th };
    });
    for (let idx = 0; idx < caneFields.length; idx++) {
      const f = caneFields[idx];
      let total = 0, covered = 0;
      for (let x = f.left; x <= f.right; x += 4) {
        const [a, b] = f.edges(x);
        for (let y = a; y <= b; y += 4) {
          total++;
          if (treeBoxes.some(t => t.y >= y && Math.abs(x - t.x) <= t.w && y >= t.y - t.h && y <= t.y)) covered++;
        }
      }
      const ratio = covered / Math.max(1, total);
      assert(ratio < 0.18, `${g.year} ${g.season} cane plot ${idx} canopy occlusion ${(ratio * 100).toFixed(1)}% >= 18%`);
    }
  }
  assert(shade.length>=8&&shade.length<=12&&shade.filter(t=>t.x<1800).length>=4,'village shade '+shade.length);
  assert(shade.every(t=>t.scale!>=.72&&t.scale!<=.90));
  const counts=[trees.length,trees.filter(a=>a.x>=1000&&a.x<=3100&&a.y>=600&&a.y<=1750).length,
    trees.filter(a=>a.x>=3200&&a.x<=4150&&a.y>=950&&a.y<=1750).length,
    trees.filter(a=>a.x<1000&&a.y>=460&&a.y<=1850).length,trees.filter(a=>a.y>1850).length,
    trees.filter(a=>Math.min(Math.abs(north(a.x)-a.y),Math.abs(south(a.x)-a.y))<110 && /willow|bamboo|banana/.test(a.key)).length];
  assert(counts[0]<=130 && counts.every((n,i)=>n>=[95,18,22,14,14,14][i]),g.year+' '+g.season+' trees '+counts);
  for(const id of Object.keys(slots) as MapNodeId[]) if(id.startsWith('slot_')){
    const visible=!!isNodeVisibleOnMap(g,id), wild=objects.filter(a=>a.clearing===id);
    assert.equal(ctx.roads.some(r=>r.e.from==='door_'+id),visible);
    if(visible) assert.equal(wild.length,0);
    else {
      const [x,y]=NODE_ANCHORS[id];
      assert(wild.every(a=>Math.abs(a.x-x)<=130 && y-a.y>=10 && y-a.y<=180));
      const n=wild.filter(a=>a.key.startsWith('tree_')).length;
      assert(n>=1 && n<=3 && wild.filter(a=>a.key==='karst_rocks_v11').length>=2 && wild.filter(a=>a.key==='plants_variants_v12').length>=6,id+' '+wild.length);
    }
  }
  assert.equal(ctx.roads.some(r=>r.e.to==='schoolPoster'),!!(eraFlags(g).posters&&isNodeVisibleOnMap(g,'slot_education')));
  for(const bank of [north,south]) assert(trees.filter(a=>Math.abs(a.y-bank(a.x))<110 && /willow|bamboo|banana/.test(a.key)).length>=7);
  if((g.year===1972 || g.year===1957) && !g.activeFestival) console.log('V13 trees [total,core,forest,west,south,bank]',g.year,g.season,counts);
  const boxes=[...buildings(g),basin,bridge].map(a=>({...bounds(a,sizes),key:a.key}))
    .concat([{ l: pigsty.x - 160, r: pigsty.x + 160, t: pigsty.y - 172, b: pigsty.y, key: pigsty.key }]);
  for(const [i,a] of boxes.entries()) for(const b of boxes.slice(i+1))
    assert(a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t,a.key+' overlaps '+b.key);
  assert(objects.includes(pigsty), 'pigsty_pen_v12 missing from scenery');
  assert.equal(objectDepth(pigsty), pigsty.y - 98, 'pigsty depth must sort pigs inside courtyard');
  const bamboo=trees.filter(t=>t.key==='tree_bamboo_v5'||t.key==='tree_bamboo_dense_v12');
  assert(bamboo.length>=15);
  assert(trees.filter(t=>t.key==='tree_bamboo_dense_v12').length>=5,'dense bamboo v12 missing');
  assert(trees.some(t=>t.key==='tree_chinaberry_v12'),'tree_chinaberry_v12 missing');
  for(const x of [100,1160,2020,3410,3880])
    assert.equal(bamboo.filter(t=>Math.abs(t.x-x)<=190 && !('scale' in t)).length,3);
  // Verify seasonal tree variants switched properly for this season.
  const treeKeys = new Set(trees.map(t => t.key));
  assert(treeKeys.has(seasonalTreeKey('tree_pomelo_v11', g.season)), g.season + ' pomelo variant');
  assert(treeKeys.has(seasonalTreeKey('tree_osmanthus_v11', g.season)), g.season + ' osmanthus variant');
  assert(treeKeys.has(seasonalTreeKey('tree_willow_v11', g.season)), g.season + ' willow variant');
  assert(treeKeys.has(seasonalTreeKey('tree_banana_v11', g.season)), g.season + ' banana variant');
  if (g.season === 'spring' || g.season === 'winter')
    assert(treeKeys.has(seasonalTreeKey('tree_tung_v5', g.season)), g.season + ' tung variant');
  let shoots=0,troughs=0;
  const auditedItems:{x:number;y:number;w:number;h:number;key:string;kind:string;label:string}[]=[];
  for(const a of objects){
    const {x,y,key}=a,fp=footprint(a);
    if(!fp){
      assert(a.id || a===bridge || a===basin || a===shed || a===pigsty || houses.some(h=>h===a) ||
        /^karst_(peak_|gorge_|foothill_)/.test(key),'unclassified '+key);
      continue;
    }
    const [w,h,kind]=fp,label=[g.year,g.season,key,x,y].join(' ');
    const tree=kind==='tree', footW=tree?treeRoot(x,y):w, footH=tree&&footW===10?12:Math.min(28,h);
    const northLine=y>=1094&&y<=1108&&x>=1480&&x<=2140&&['fixture','festival','pole'].includes(kind);
    const scale=a.scale??1;
    assert(w>0 && h>0 && scale>=.4 && scale<=1,label);
    if(tree) assert.deepEqual([w,h],[Math.ceil(Math.ceil(dimensions[key][0]/2)*scale),Math.ceil(dimensions[key][1]*scale)],label);
    if(key==='pole') assert.equal(h,152);
    if(key==='prop_loudspeaker_v5') assert(h>=110);
    if(key==='event_plaza_props_v13') assert.deepEqual([w,h],[[40,36],[53,76],[33,31],[54,70],[48,78],[28,63],[34,50],[40,24]][4*a.row!+a.frame!]);
    assert(safeSpot(x,y,w,h,kind,ctx),label);
    const skipPlaza=kind==='festival';
    assert(ctx.roads.every(e=>(skipPlaza&&e.plazaInternal)||!nearPath(x,y,e.p,e.w+(tree?30:footW+4))),label+' road foot');
    if(tree){
      assert(ctx.lights.every(p=>Math.abs(p.x-x)>w+p.w/2 || p.y+p.h/2<y-h || p.y-p.h/2>y),label+' window');
      for(let yy=y-h;yy<=y-28;yy+=4) assert(ctx.roads.every(e=>!nearPath(x,yy,e.p,e.w*.45)),label+' crown');
    } else if(!northLine) assert.equal(visualRoadClear(x,y,w,h,skipPlaza,g),null,label+' road visual');
    assert(ctx.doors.every(d=>Math.hypot(x-d.x,y-d.y)>=footW+36),label+' door');
    const top=y-(tree||northLine?footH:h);
    // The reserved set includes measured roof/fence strips for houses & all 15 public buildings with transparent corners.
    for(const b of [...boxes.filter(b=>!margins[b.key]),...ctx.reserved]) assert(x+footW<b.l||x-footW>b.r||y+8<b.t||top>b.b,label+' building');
    if (tree) {
      for (const [px, py] of powerGrid(g))
        assert(!(Math.abs(x - px) <= 38 && y >= py - 150 && y - h <= py + 6), label + ' pierces power pole ' + px + ',' + py);
    }
    // 4. Field & water checks
    for(const f of fields) for(let u=Math.max(f.left,x-footW-18);u<=Math.min(f.right,x+footW+18);u++){
      const [top,bottom]=f.edges(u);
      assert(y+8<top-18||y-footH>bottom+18,label+' field');
    }
    for(let u=x-footW;u<=x+footW;u+=2)
      for(let v=y-footH;v<=y+8;v+=8) assert(!wet(u,v,g.nodes.water_canal.level),label+' water');
    // 5. PIGSTY_ZONE complete clearance (including +56px south visual buffer for foliage/reeds/props)
    if(kind==='trough') troughs++;
    else assert(x+footW<PIGSTY_ZONE.left||x-footW>PIGSTY_ZONE.right||y+8<PIGSTY_ZONE.top||top>PIGSTY_ZONE.bottom+56,label+' pigsty');
    if(key==='foliage_seasonal_v11' && !a.row && a.frame===2){
      const d=Math.min(...bamboo.map(b=>Math.hypot(x-b.x,y-b.y)));
      assert(d>=45 && d<=115,label+' orphan shoot');
      shoots++;
    }
    auditedItems.push({x,y,w,h,key,kind,label});
    audited++;
  }
  // 6. All placed non-grass objects pairwise non-overlap gate (full tree height vs non-foliage props)!
  for(let i=0;i<auditedItems.length;i++) for(let j=i+1;j<auditedItems.length;j++){
    const a=auditedItems[i], b=auditedItems[j];
    const tree=a.kind==='tree'||b.kind==='tree';
    const dx=Math.abs(a.x-b.x), dy=Math.abs(a.y-b.y);
    if(tree){
      const [t,p]=a.kind==='tree'?[a,b]:[b,a];
      if(p.kind==='detail'||p.kind==='fixture'||p.kind==='pole')
        assert(t.y<=p.y||t.y-t.h*.85>=p.y||dx>=t.w+p.w,t.label+' obscures '+p.label);
    }
    if(tree) assert(dx>=(a.kind==='tree'?24:a.w)+(b.kind==='tree'?24:b.w) || dy>36,a.label+' trunk '+b.label);
    else assert(dx>=a.w+b.w+5 || a.y-a.h>b.y+8 || b.y-b.h>a.y+8,a.label+' vs '+b.label);
    pairChecks++;
  }
  assert.equal(troughs,0,'duplicate standalone karst trough must be removed');
  assert(g.season==='winter'?shoots===0:shoots>=5);
  const v12Plants = objects.filter(a => a.key === 'plants_variants_v12');
  assert(v12Plants.length >= 20, 'plants_variants_v12 too few: ' + v12Plants.length);
  if (g.season === 'winter') assert(v12Plants.every(a => a.row === 1), 'winter plants_variants_v12 must use row 1');
  else assert(v12Plants.some(a => a.row === 0), 'warm season plants_variants_v12 must include row 0');
  // 7. Power grid poles + every catenary wire sampled every 4px against ALL max-tier buildings!
  const poles=objects.filter(a=>a.key==='pole'),grid=powerGrid(g);
  assert.deepEqual(poles.map(a=>[a.x,a.y]),grid.map(([x,y])=>[x,y]));
  if(grid.length) assert.deepEqual(grid[3].slice(0,2),eraFlags(g).memorialScene?[1648,1100]:[1568,1106]);
  if(grid[8]) assert.deepEqual(grid[8].slice(0,2),[2140,1106]);
  for(const a of objects) if(a.kind==='fixture' && a.x>=1480 && a.x<=2140) assert(a.y>=1094&&a.y<=1112,a.key);
  const lamps=grid.filter(p=>p[3]).map(p=>p[3]);
  assert.deepEqual(lamps,g.nodes.water_reservoir.level<3?[]:
    g.year>=1971||g.nodes.slot_industry.level>=2?[1,2,3,4,5]:[1,2]);
  grid.forEach(([x,y,parent,lamp],i)=>{
    assert(i===0?parent===-1:parent>=0 && parent<i);
    for(const d of [-14,14]) assert.deepEqual(gridTerminal(i,d,grid),i===3&&eraFlags(g).memorialScene?[x-10,y-(d<0?84:74)]:lamp?[x-10,y-(d<0?143:123)]:[x+d,y-137]);
    if(lamp===5) assert(north(x+10)-(y-89)<=210 && north(x+10)-(y-89)>=0,'lamp 5 reflection range');
  });
  // Verify dam depth sorting: t1/t2 stay tucked behind gorge cliff (490 < 498), only t3 renders in front to reveal powerhouse & H-frame (532 > 498).
  assert(objectDepth({ key: 'reservoir_dam_wide_t1', y: 532, id: 'water_reservoir' }) < objectDepth({ key: 'karst_gorge_right_v6', y: 498 }));
  assert(objectDepth({ key: 'reservoir_dam_wide_t2', y: 532, id: 'water_reservoir' }) < objectDepth({ key: 'karst_gorge_right_v6', y: 498 }));
  assert(objectDepth({ key: 'reservoir_dam_wide_t3', y: 532, id: 'water_reservoir' }) > objectDepth({ key: 'karst_gorge_right_v6', y: 498 }));
  if(grid.length){
    const damBox=fullBldBoxes.find(b=>b.key==='reservoir_dam_wide_t3')!;
    for(const [ox,oy] of damWireOrigins){
      assert(ox>=damBox.l && ox<=damBox.r && oy>=damBox.t && oy<=damBox.b,'dam wire origin outside dam bounds');
      assert(ox>=720 && ox<=747 && oy>=420 && oy<=430,'dam wire origin must anchor on H-frame ceramic insulators');
    }
    const [[x0,y0],[x1,y1]]=transformerTerminals;
    assert(x0>=1162 && x0<=1166 && y0>=462 && y0<=470,'transformer SW terminal must anchor on Ceramic Insulator 1');
    assert(x1>=1174 && x1<=1178 && y1>=460 && y1<=468,'transformer NE terminal must anchor on Ceramic Insulator 2');
    // Verify the two parallel dam->transformer conductors (dam NW->xfmr NE, dam SE->xfmr SW) never cross and keep >= 1.5px separation.
    const damCurves=damWireOrigins.map((origin,idx)=>{
      const [sx,sy]=origin,[ex,ey]=transformerTerminals[1-idx];
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(ex-sx),Math.abs(ey-sy))));
      const sag=spanSag(sx,sy,ex,ey);
      const pts=new Map<number,number>();
      for(let i=0;i<=steps;i++){
        const t=i/steps;
        pts.set(Math.round(sx+(ex-sx)*t),sy+(ey-sy)*t+sag*(Math.cosh(1)-Math.cosh(2*t-1)));
      }
      return pts;
    });
    for(const [x,y0] of damCurves[0]) if(damCurves[1].has(x))
      assert(damCurves[1].get(x)!-y0>=1.5,`dam wires converge/cross at x=${x}: sep=${(damCurves[1].get(x)!-y0).toFixed(2)}`);
    // Verify outgoing Pole-0 wires stay strictly separated (non-crossing: left x < right x at every t).
    const p0L=gridTerminal(0,-14), p0R=gridTerminal(0,14);
    for(let i=0;i<=20;i++){
      const t=i/20;
      const lx=x0+(p0L[0]-x0)*t, rx=x1+(p0R[0]-x1)*t;
      assert(rx-lx>=8,`Pole-0 outgoing wires too close/crossing at t=${t}: dx=${(rx-lx).toFixed(2)}`);
    }
  }
  for(const [[x,y],[u,v]] of gridSpans(g)){
    const isDamTakeoff=damWireOrigins.some(([ox,oy])=>ox===x && oy===y);
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    const sag=spanSag(x,y,u,v);
    for(let i=0;i<=steps;i+=4){
      const t=i/steps;
      const px=Math.round(x+(u-x)*t), py=Math.round(y+(v-y)*t+sag*(Math.cosh(1)-Math.cosh(2*t-1)));
      for(const b of fullBldBoxes){
        if(isDamTakeoff && b.key==='reservoir_dam_wide_t3' && t<=0.18) continue;
        if(isDamTakeoff && b.key==='karst_gorge_right_v6'){
          // Real 3D ground footprint from dam H-frame base (y=500) to live transformer[1] must stay strictly south of gorge base b.b.
          assert(transformer[1]>b.b && (500+(transformer[1]-500)*t)>b.b,'dam takeoff ground shadow must stay strictly south of gorge base');
          continue;
        }
        assert(!(px>=b.l && px<=b.r && py>=b.t && py<=b.b),`WIRE_HIT ${b.key} at (${px},${py}) on span (${x},${y})->(${u},${v})`);
      }
      wireSamples++;
    }
  }
  assert.equal(objects.filter(a=>a.key==='era_noticeboards_v11' && a.frame===3 && !a.row).length,Number(grid.length>0));
  // 8. Fixed landmarks, noticeboards & festival props: 0 silent drops & displacement <= 48px!
  const expectNear=(pred:(o:typeof objects[number])=>boolean, tx:number, ty:number, name:string, maxDisp=48)=>{
    const hit=objects.find(pred);
    assert(hit,'MISSING_PROP: '+name);
    const disp=Math.hypot(hit.x-tx, hit.y-ty);
    assert(disp<=maxDisp,`DISPLACED_PROP ${name}: (${hit.x},${hit.y}) dist=${disp.toFixed(1)} > ${maxDisp}`);
    return hit;
  };
  expectNear(a=>a.key==='prop_loudspeaker_v5', eraFlags(g).memorialScene?1488:1498, 1104, 'loudspeaker',0);
  expectNear(a=>a.key==='plaza_landmarks_v11' && a.frame===0 && !a.row, 1934, 1104, 'flagpole',0);
  if(eraFlags(g).posters){
    expectNear(a=>a.key==='plaza_landmarks_v11' && a.frame===1 && !a.row && a.x>1400, 1656, 1102, 'hq_posters',0);
    if(isNodeVisibleOnMap(g,'slot_education'))
      expectNear(a=>a.key==='plaza_landmarks_v11' && a.frame===1 && !a.row && a.x<1200, 1038, 1172, 'schoolPoster');
  }
  if(eraFlags(g).finalAssembly || (eraFlags(g).assembly && !eraFlags(g).festival))
    expectNear(a=>a.key==='plaza_landmarks_v11' && a.frame===3 && !a.row, 1800,1102, 'struggle_stage');
  else
    assert(!objects.some(a=>a.key==='plaza_landmarks_v11' && a.frame===3 && !a.row),'struggle_stage must be excluded during festival');
  if(g.year<=1965 || g.year>=1979)
    expectNear(a=>a.key==='era_noticeboards_v11' && a.x>1900 && a.y<1400, 2056, 1104, 'plaza_east_board',0);
  else if(!eraFlags(g).festival && !eraFlags(g).memorialScene)
    expectNear(a=>a.key==='plaza_landmarks_v11' && a.frame===2 && !a.row, 2056, 1104, 'plaza_east_redboard',0);
  for(const [x,y,label] of [[1070,1050,'well'],[2445,1385,'tea_table']] as const)
    expectNear(a=>a.key==='village_details_v11' && Math.hypot(a.x-x,a.y-y)<=48, x, y, label);
  const details=objects.filter(a=>a.key==='village_details_v11');
  const hay=g.season==='autumn' && !['monsoon_rain','typhoon_gust'].includes(g.weatherState);
  assert(details.filter(a=>a.frame===2 && a.row===1).every(a=>
    (a.x>=2184 && a.x<=2350 && a.y<=1440 && a.y>=1320) || (a.x>=2160 && a.x<=2260 && a.y>=960 && a.y<=1015)));
  assert.deepEqual([0,1,2,3,4,5,6,7].map(i=>details.filter(a=>a.frame! + 4*a.row! === i).length),
    [hay?3:0,1,2,0,1,2,2,3],'missing yard props / old mixed rack found');
  // V15 large native-resolution (scale 1.0) gardens & 4-category rural micro-detail props gate.
  const v15Gardens = objects.filter(a => a.key === 'village_gardens_v15');
  assert.equal(v15Gardens.length, 1, 'must place 1 collective village_gardens_v15');
  assert.equal(v15Gardens[0].scale ?? 1, 1, 'village_gardens_v15 must be scale 1.0');
  assert.equal(v15Gardens[0].frame, Number(g.season === 'winter'), 'village_gardens_v15 seasonal frame');
  const v11LargeGardens = details.filter(a => a.row === 1 && a.frame === 1);
  assert.equal(v11LargeGardens.length, 2, 'must place 2 large village_details_v11 gardens');
  assert(v11LargeGardens.every(a => (a.scale ?? 1) === 1), 'V15 gardens must be scale 1.0');
  for (const gd of VEGETABLE_GARDENS) {
    const hit = objects.find(o => o.key === gd.key && o.x === gd.x && o.y === gd.y);
    assert(hit, 'MISSING_GARDEN ' + gd.id);
  }
  const v15Details = objects.filter(a => a.key === 'village_details_v15');
  assert.deepEqual([0,1,2,3].map(f => v15Details.filter(a => a.frame === f).length), [2,2,2,2], 'missing V15 rural micro-details');
  // V15 red flag silhouette clearance: no banana tree tucked directly behind flagpole (1934, 1104).
  assert(!trees.some(t => Math.hypot(t.x - 1934, t.y - 1104) < 110), 'tree obscuring flagpole');
  // V15 top-bench terrace rock clearance: 0px karst foothill/rock/peak intrusion into fields[0].
  {
    const f0 = fields[0];
    const minTopIn = (cx: number, halfW: number) => {
      const u0 = Math.max(f0.left, cx - halfW), u1 = Math.min(f0.right, cx + halfW);
      if (u0 > u1) return Infinity;
      let mt = Infinity;
      for (let u = u0; u <= u1; u += 2) mt = Math.min(mt, f0.edges(u)[0]);
      return mt;
    };
    for (const o of objects) {
      if (o.key === 'karst_foothill_belt_v6') {
        const mt = minTopIn(o.x, 64);
        if (mt < Infinity) assert(o.y <= mt - 18, `karst_foothill_belt_v6 intrudes fields[0] at x=${o.x}: y=${o.y} > ${mt - 18}`);
      } else if (o.key === 'karst_rocks_v11') {
        const mt = minTopIn(o.x, 42);
        if (mt < Infinity && o.y < f0.edges(Math.max(f0.left, Math.min(f0.right, o.x)))[1] + 20)
          assert(o.y <= mt - 18, `karst_rocks_v11 intrudes fields[0] at x=${o.x}: y=${o.y} > ${mt - 18}`);
      } else if (o.key.startsWith('karst_peak_')) {
        const mt = minTopIn(o.x, 160);
        if (mt < Infinity) assert(o.y <= mt - 36, `${o.key} intrudes fields[0] at x=${o.x}: y=${o.y} > ${mt - 36}`);
      }
    }
  }
  const splitRacks = objects.filter(a => a.key === 'drying_racks_split_v12');
  assert.equal(splitRacks.filter(a => a.frame === 0).length, 3, 'need 3 pure-crops racks');
  assert.equal(splitRacks.filter(a => a.frame === 1).length, 3, 'need 3 pure-laundry racks');
  expectNear(a => a.key === 'event_plaza_props_v13' && a.frame === 3 && a.row === 1, 3044, 1786, 'pigweed_chopping_block', 64);
  const homes=new Set<number>();
  const domestic=[...splitRacks,...details];
  for(const [i,a] of domestic.entries()){
    assert(a.y<=1655,a.key+' past the main road');
    for(const b of domestic.slice(i+1)) if(a.key===b.key&&a.frame===b.frame&&a.row===b.row)
      assert(Math.hypot(a.x-b.x,a.y-b.y)>=(a.kind==='fixture'?90:150),a.key+' repeated nearby');
  }
  for(const a of [...splitRacks,...details.filter(p=>[0,2,7].includes(p.frame!+4*p.row!))]){
    const dist=houses.map(h=>Math.hypot(a.x-h.x,a.y-h.y)), nearest=Math.min(...dist);
    assert(nearest<=170 && north(a.x)-a.y>=120 && a.y-Math.max(channel(a.x,1),channel(a.x,3))>=120,a.key+' courtyard');
    if(splitRacks.includes(a)) homes.add(dist.indexOf(nearest));
  }
  assert.equal(homes.size,6);
  if (yardMode(g)==='dry')
    expectNear(a => a.key === 'event_plaza_props_v13' && a.frame === 2 && a.row === 1, 2208, 1396, 'autumn_grain_tools', 48);
  if(g.year>=1971 && g.nodes.slot_industry.level && !g.nodes.slot_industry.underConstruction){
    const ib=expectNear(o=>o.key==='era_noticeboards_v11' && o.frame===0 && o.row===1, 526, 1618, 'industry_board_1971');
    const lamp2=grid.find(p=>p[3]===2);
    if(lamp2) assert(Math.hypot(ib.x-lamp2[0],ib.y-lamp2[1])>=80,'industry board too close to lamp 2');
  }
  if(g.year>=1983){
    const b2=expectNear(o=>o.key==='era_noticeboards_v11' && o.frame===2 && o.row===1, 1540, 2110, 'reform_1983_W');
    const b3=expectNear(o=>o.key==='era_noticeboards_v11' && o.frame===3 && o.row===1, 1840, 2160, 'reform_1983_E');
    assert(Math.hypot(b2.x-b3.x,b2.y-b3.y)>=140,'1983 boards too close');
  }
  const fest=eraFlags(g).festival;
  if(fest==='august_first'){
    const augFlags=objects.filter(o=>o.key==='era_political_festival_v7' && o.frame===3 && !o.row);
    const augV9=objects.filter(o=>o.key==='festival_night_props_v9');
    assert.equal(augFlags.length+augV9.length,7,'august_first must place all 7/7 props');
    expectNear(o=>o.key==='festival_night_props_v9' && o.frame===1 && !o.row, 2060, 1812, 'aug_tea_stall');
    expectNear(o=>o.key==='event_plaza_props_v13' && o.frame===1 && !o.row, 2118, 1826, 'aug_v12_tea_stall', 36);
  } else if(fest==='spring_festival'){
    const pennants=objects.filter(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1);
    assert.equal(pennants.length,2,'spring_festival must place 2/2 symmetric pennants');
    expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1 && o.x<1800, 1495, 1388, 'spring_pennant_L', 24);
    expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1 && o.x>1800, 2105, 1388, 'spring_pennant_R', 24);
    if(!g.activeFestival?.famineQuiet)
      expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===1 && o.row===1, 1800,1102, 'spring_arch', 24);
    expectNear(o=>o.key==='event_plaza_props_v13' && o.frame===0 && !o.row, 1870, 1374, 'spring_v12_mochi', 48);
  } else if(fest==='mid_autumn_harvest'){
    const pennants=objects.filter(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1);
    assert.equal(pennants.length,2,'mid_autumn_harvest must place 2/2 symmetric pennants');
    expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1 && o.x<1800, 1495, 1388, 'mid_autumn_pennant_L', 24);
    expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===2 && o.row===1 && o.x>1800, 2105, 1388, 'mid_autumn_pennant_R', 24);
    assert.equal(objects.filter(o=>o.key==='festival_night_props_v9').length,4,'mid_autumn v9 props');
    expectNear(o=>o.key==='event_plaza_props_v13' && o.frame===2 && !o.row, 1850, 1360, 'mid_autumn_v12_pomelo', 48);
  } else if(fest==='national_day_cinema'){
    expectNear(o=>o.key==='plaza_landmarks_v11' && o.frame===0 && o.row===1, 1800,1102, 'cinema_screen', 24);
    expectNear(o=>o.key==='festival_night_props_v9' && o.frame===0 && o.row===1, 1784, 1358, 'cinema_projector', 24);
    expectNear(o=>o.key==='festival_night_props_v9' && o.frame===3 && o.row===1 && o.x<1800, 1505, 1365, 'cinema_bench_L', 36);
    expectNear(o=>o.key==='festival_night_props_v9' && o.frame===3 && o.row===1 && o.x>1800, 2095, 1365, 'cinema_bench_R', 36);
    assert.equal(objects.filter(o=>o.key==='festival_night_props_v9').length,5,'cinema v9 props');
  }
  // V14 basin SW dead-end trough sealing gate: boulder + shrub must hug right in front of SW trough (x=2374..2416, y=424..448) with y > basin.y.
  expectNear(o => o.key === 'karst_rocks_v11' && o.frame === 2 && !o.row && o.x >= 2350 && o.x <= 2430 && o.y > basin.y && o.y <= 470, 2390, 456, 'basin_sw_rock', 6);
  expectNear(o => o.key === 'plants_variants_v12' && o.x >= 2310 && o.x <= 2350 && o.y >= 445 && o.y <= 472, 2330, 458, 'basin_sw_shrub', 18);
  const grass=grassPositions(g);
  assert.equal(grass.length,g.season==='winter'?1300:1600);
  for(const [x,y] of grass) {
    assert(safeSpot(x,y,8,11,'grass',ctx));
    assert(ctx.reserved.every(b=>x+8<b.l||x-8>b.r||y+8<b.t||y-11>b.b));
  }
  // V14 ecological courtyard gate: every built/underConstruction public building keeps rich surrounding trees/plants/grass.
  for (const id of ['slot_education', 'slot_medical', 'slot_industry', 'slot_militia'] as const) {
    if (!isNodeVisibleOnMap(g, id)) continue;
    const [cx, cy] = NODE_ANCHORS[id];
    const inYard = (x: number, y: number) => Math.abs(x - cx) <= 220 && y >= cy - 260 && y <= cy + 60;
    const nearTrees = trees.filter(t => inYard(t.x, t.y)).length;
    const nearPlantsAndRocks = objects.filter(o => {
      if (!inYard(o.x, o.y)) return false;
      const fp = footprint(o);
      return Boolean(fp && (fp[2] === 'foliage' || fp[2] === 'rock'));
    }).length;
    const nearGrass = grass.filter(([gx, gy]) => inYard(gx, gy)).length;
    assert(nearTrees >= 2, `${g.year} ${g.season} ${id} lv=${g.nodes[id].level} uc=${g.nodes[id].underConstruction} nearTrees=${nearTrees} < 2`);
    assert(nearPlantsAndRocks >= 5, `${g.year} ${g.season} ${id} lv=${g.nodes[id].level} uc=${g.nodes[id].underConstruction} nearPlantsAndRocks=${nearPlantsAndRocks} < 5`);
    assert(nearGrass >= 28, `${g.year} ${g.season} ${id} lv=${g.nodes[id].level} uc=${g.nodes[id].underConstruction} nearGrass=${nearGrass} < 28`);
  }
  grassChecked+=grass.length;
  gridCases++;
}
assert.deepEqual(ARCHES,[[1326,574],[1474,648]]);
for(const [x,y] of [[1250,435],[1258,439],[1546,581],[1574,595],[1860,canal(1860)]])
  assert(Math.abs(channel(x,3)-y)<1e-6);
for(const [x,y] of ARCHES) for(let u=x-75;u<=x+78;u++)
  assert(Math.abs(channel(u,3)-(y-102.5+(u-x)*.5))<=1.5);
for(const x of [1250,1574,1860])
  assert(Math.abs((channel(x+.01,3)-channel(x,3))-(channel(x,3)-channel(x-.01,3)))<.00001);
const z=PIGSTY_ZONE;
for(let x=z.left;x<=z.right;x++){
  assert(z.bottom<north(x));
  for(let y=z.top;y<=z.bottom;y++){
    assert(!wet(x,y,3)&&!fieldAt(x,y));
    assert(tracks.every(e=>e.id==='farmTurn->pigsty'||!nearPath(x,y,e.p,e.w)),'non-pigsty road in PIGSTY_ZONE '+x+','+y);
  }
}
for(const [px,py] of PIGSTY_PEN_POLYGON){
  assert(px>z.left+20 && px<z.right-20 && py>z.top+40 && py<z.bottom-20,'pig pen corner out of zone');
  assert(py > objectDepth(pigsty),'pig pen must sort in front of pigsty back wall');
}
// V15 RAIN_PUDDLES gate: 18-20 organic, non-collinear, asymmetric puddles with wide size variety
// strictly clear of water, buildings, drying/covered mats, fields, and vegetable gardens.
assert(RAIN_PUDDLES.length>=18 && RAIN_PUDDLES.length<=20,'RAIN_PUDDLES count '+RAIN_PUDDLES.length);
{
  const rxs = RAIN_PUDDLES.map(p => p.rx), rys = RAIN_PUDDLES.map(p => p.ry);
  assert(Math.min(...rxs) <= 13 && Math.max(...rxs) >= 30, 'puddle rx diversity');
  assert(Math.min(...rys) <= 5 && Math.max(...rys) >= 10, 'puddle ry diversity');
  for (const p of RAIN_PUDDLES) {
    const bandCount = RAIN_PUDDLES.filter(q => q.y >= p.y && q.y < p.y + 10).length;
    assert(bandCount <= 2, `puddles collinear near y=${p.y}: ${bandCount} > 2`);
  }
  for (let i = 0; i < RAIN_PUDDLES.length; i++) for (let j = i + 1; j < RAIN_PUDDLES.length; j++) {
    const a = RAIN_PUDDLES[i], b = RAIN_PUDDLES[j];
    assert(!(Math.abs(a.x + b.x - 3600) <= 35 && Math.abs(a.y - b.y) <= 14),
      `symmetric puddle mirror pair (${a.x},${a.y}) <-> (${b.x},${b.y})`);
    assert(Math.hypot(a.x - b.x, a.y - b.y) > a.rx + b.rx, `overlapping puddles (${a.x},${a.y}) & (${b.x},${b.y})`);
  }
}
for(const p of RAIN_PUDDLES){
  const maxRx = Math.ceil(p.rx * (1 + Math.abs(p.lobeX) + p.lobeScale * 0.45)) + 4;
  const maxRy = Math.ceil(p.ry * (1 + Math.abs(p.lobeY) + p.lobeScale * 0.45)) + 4;
  for(let dx=-maxRx;dx<=maxRx;dx+=3) for(let dy=-maxRy;dy<=maxRy;dy+=3){
    if((dx/maxRx)**2 + (dy/maxRy)**2 > 1) continue;
    const x=p.x+dx, y=p.y+dy;
    assert(!wet(x,y,1,4) && !wet(x,y,3,4),`puddle wet (${p.x},${p.y}) at (${x},${y})`);
    assert(!fieldAt(x,y),`puddle in field (${p.x},${p.y})`);
    assert(!pointInDryingMat(x,y,6),`puddle on drying mat (${p.x},${p.y})`);
    assert(!pointInCoveredMat(x,y,6),`puddle on covered mat (${p.x},${p.y})`);
    assert(fullBldBoxes.every(b=>x<b.l||x>b.r||y<b.t||y>b.b),`puddle in building (${p.x},${p.y}) at (${x},${y})`);
    assert(VEGETABLE_GARDENS.every(gd=>x<gd.x-gd.w-4||x>gd.x+gd.w+4||y<gd.y-gd.h-4||y>gd.y+10),`puddle in garden (${p.x},${p.y})`);
  }
}
{
  let w = 0;
  for (let i = 0; i < 30; i++) w = stepPuddleWetness(w, 0.1, 'monsoon_rain');
  assert(w >= 0.9, 'rain puddle wetness must ramp >= 0.9 quickly: ' + w);
  let mid = w;
  for (let i = 0; i < 100; i++) mid = stepPuddleWetness(mid, 0.1, 'clear');
  assert(mid > 0.2 && mid < 0.7, 'sunny evaporation must decay smoothly: ' + mid);
  let end = mid;
  for (let i = 0; i < 150; i++) end = stepPuddleWetness(end, 0.1, 'clear');
  assert.equal(end, 0, 'puddles must evaporate completely to 0');
}
// Verify integer-pixel tree sway amplitude bounds (1-2px clear, 2-4px gust/cold_dew_wind).
{
  let maxClear = 0, maxGust = 0;
  for (let t = 0; t < 20; t += 0.13) {
    for (const s of treeSwayShifts(1200, 800, t, 'clear')) {
      assert(Number.isInteger(s) && Math.abs(s) <= 2);
      maxClear = Math.max(maxClear, Math.abs(s));
    }
    for (const s of treeSwayShifts(1200, 800, t, 'typhoon_gust')) {
      assert(Number.isInteger(s) && Math.abs(s) <= 4);
      maxGust = Math.max(maxGust, Math.abs(s));
    }
  }
  assert(maxClear >= 1 && maxClear <= 2 && maxGust >= 3 && maxGust <= 4);
}
for(const [year,reservoir,industry] of [[1970,3,1],[1971,3,1],[1966,3,2],[1983,2,3]]){
  const g=createInitialGameState();
  g.year=year;
  g.nodes.water_reservoir.level=reservoir;
  g.nodes.slot_industry.level=industry;
  auditScenery(g);
}
for (const tier of [0, 1, 2, 3, 4]) {
  const g = createInitialGameState();
  g.industrialEra = 3;
  g.machinery.handTractors = 2;
  g.youth.arrived = true;
  for (const id of Object.keys(slots) as MapNodeId[]) {
    const n = g.nodes[id];
    n.level = Math.min(n.maxLevel, tier);
    n.underConstruction = tier === 4;
    if (id.startsWith('slot_')) assert.equal(isNodeVisibleOnMap(g, id), tier !== 0);
  }
  g.nodes.water_canal.level = Math.min(3, Math.max(tier, 1));
  const boxes = buildings(g).map((obj) => ({ ...bounds(obj, sizes), key: obj.key }));
  for (const { l, r, t, b, key } of boxes)
    for (let x = l; x < r; x++) {
      assert(b < north(x) + (key === 'cattle_shed_v7' ? 12 : 0), key + ' river ' + x);
      for (const f of fields)
        if (x >= f.left && x <= f.right) {
          const [u, v] = f.edges(x);
          assert(b < u || t > v, key + ' ' + x + ' ' + f.id);
        }
    }
  for(const season of ['spring','summer','autumn','winter'] as const)
    auditScenery({...g,year:1966,season,political:undefined});
  const { objects } = scenery(g);
  for (const id of Object.keys(NODE_ANCHORS) as MapNodeId[]) {
    const p = getMapAnchor(id);
    const [x, y] = NODE_ANCHORS[id];
    assert.equal(hitIsoNode(g, x, y, sizes), isNodeVisibleOnMap(g, id) ? id : null, id);
    const actual = hitIsoNode(g, p.x, p.y, sizes);
    assert.equal(actual, isNodeVisibleOnMap(g, id) ? id : null, id + ' ' + tier);
  }
  for (const a of objects) {
    assert(!['waterwheel_frames_v5','waterwheel_flume_v6','terrace_drop_sluice_v7'].includes(a.key), a.key);
    if (a.key === 'paddy_bund_details_v7') assert(!fieldAt(a.x,a.y), 'bund placed inside field');
    if (a.key === 'village_props_v6' && !a.row) assert(a.frame !== 2 && a.frame !== 3);
    if (
      a === bridge ||
      a === basin ||
      a === pigsty ||
      a.key === 'cattle_shed_v7' ||
      a.key === 'era_political_festival_v7' ||
      a.id === 'water_reservoir' ||
      a.id === 'water_canal' ||
      a.key.startsWith('karst') ||
      a.key === 'river_rocks_v6'
    )
      continue;
    const box = a.key.startsWith('house') || a.id ? bounds(a, sizes) : null;
    const radius = a.key.startsWith('tree') ? 18 : a.key === 'pole' ? 3 : 12;
    for (let x = box?.l ?? a.x - radius; x <= (box?.r ?? a.x + radius); x += 2)
      for (let y = box?.t ?? a.y - 4; y <= a.y; y += 2)
        assert(
          !wet(x, y, g.nodes.water_canal.level),
          a.key + ' ' + a.x + ',' + a.y + ' wet at ' + x + ',' + y,
        );
    placements++;
  }
  assert.equal(createVillage(g).agents.filter((a) => a.role === 'tractor').length, 2);
  g.disposalAct5.landSplitSigned = true;
  assert(!createVillage(g).agents.some((a) => a.role === 'tractor'));
  for (const a of objects) if (a.key === 'river_rocks_v6') assert(Math.abs(a.y - river(a.x) - 18) >= 30);
}

const clearance = Math.min(...stones.map((a) => Math.abs(a.y - river(a.x) - 18)));
assert(clearance >= 30);
// V14 riverbank stones unclipped & submerged-in-water gate: full opaque pixel top >= north(x)+4, bottom <= south(x)-4.
for (const a of stones) {
  const top = a.y - ROCK_ABOVE[a.frame];
  assert(top >= north(a.x) + 4, `stone top clipped/touching north revetment at x=${a.x}: top=${top} vs north=${north(a.x)} (frame=${a.frame})`);
  assert(a.y <= south(a.x) - 4, `stone bottom clipped/touching south revetment at x=${a.x}: bot=${a.y} vs south=${south(a.x)}`);
  if (a.upper) assert(a.y >= north(a.x) + 32, `north stone too shallow at x=${a.x}: y=${a.y} vs north=${north(a.x)}`);
  else assert(a.y <= south(a.x) - 16, `south stone too close to bank at x=${a.x}: y=${a.y} vs south=${south(a.x)}`);
}
for (const e of ROAD_EDGES.filter((e) => e.from.startsWith('door_home'))) {
  const bend = Math.abs(e.via![0][0] - (ROAD_NODES[e.from].x + ROAD_NODES[e.to].x) / 2);
  assert(bend >= 6 && bend <= 14);
}
const deck = shortestPath('NE', 'SW');
deck.unshift([ROAD_NODES.NE.x, ROAD_NODES.NE.y]);
walk(deck, (x,y) => assert(onBridgeDeck(x,y)));
assert(!onBridgeDeck(bridge.x, bridge.y - 12));
assert(!onBridgeDeck(bridge.x, bridge.y - 190));
const ids = Object.keys(NODE_ANCHORS) as MapNodeId[];

const baseline = createInitialGameState();
baseline.livestock.oxenHealthy = 0;
baseline.machinery.handTractors = 2;
baseline.industrialEra = 2;
const opening = createVillage(baseline).agents;
assert(!opening.some((a) => a.role === 'buffalo' || a.role === 'tractor' || a.role === 'plow'));
assert.deepEqual(opening, createVillage(baseline).agents);
baseline.season = 'summer';
assert(Math.abs(createVillage(baseline).agents[0].speed / opening[0].speed - 1.18) < 1e-9);

// Verify Red Guard, Half-Mast Mourning & Festival era staging flags
const g1966 = { ...createInitialGameState(), year: 1966, season: 'autumn' as const, political: undefined };
for(const year of [1966,1967]){
  const g=createInitialGameState();
  Object.assign(g,{year,season:'autumn',weatherState:'clear'});
  g.political!.struggleStageActive=true;
  const mats=activeMats(g), listeners=createVillage(g).agents.filter(a=>a.role==='audience');
  assert(eraFlags(g).assembly&&mats.length===8&&mats.every(m=>m.y>1290));
  assert(listeners.length>=10&&listeners.length<=12&&new Set(listeners.map(a=>a.outfit)).size===listeners.length);
  for(const a of listeners){
    assert(a.row===1&&a.x>=1635&&a.x<=1965&&a.y>=1168&&a.y<=1234&&1280-a.y>=22);
    assert(mats.every(m=>a.x+16<m.x||a.x-16>m.x+m.w||a.y+8<m.y||a.y-58>m.y+m.h));
  }
  g.political!.struggleStageActive=false;
  assert(activeMats(g).reduce((sum,m)=>sum+m.w*m.h,0)/(768*415)>=.38);
}
assert(eraFlags(g1966).guards && eraFlags(g1966).posters && eraFlags(g1966).assembly);
assert(createVillage(g1966).agents.some((a) => a.role === 'guard'));
const before = createInitialGameState();
enterTerm(before,getSolarTermForYearSeason(1976,'autumn',2).index);
before.phase='season_running';
before.lastSeasonReport={seasonLabel:'1976秋',grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[]};
before.readRedHeaderDocIds=RED_HEADER_DOCS.filter(d=>d.triggerDate<19760909).map(d=>d.id);
function dispersed(g:typeof before){
  assert(!eraFlags(g).mourning && !eraFlags(g).memorialScene);
  assert(!createVillage(g).agents.some(a=>a.role==='mourner'));
  assert(!scenery(g).objects.some(p=>p.key==='event_plaza_props_v13'&&p.row===1&&p.frame!<2));
}
dispersed(before);
assert(!eraFlags({...before,political:undefined}).mourning);
assert.equal(findNextPendingRedHeaderDoc(before),null);
const g1976=stepSolarTerm(before);
assert.equal(g1976.activeEvent?.dateLabel,'1976年9月9日');
assert.equal(findNextPendingRedHeaderDoc(g1976),'doc_1976_mao_passing');
assert(eraFlags(g1976).mourning && !eraFlags(g1976).memorialScene);
const memorialModal=stepSolarTerm(resolveEventChoice(g1976,g1976.activeEvent!.choices[0].id));
assert.equal(memorialModal.activeEvent?.dateLabel,'1976年9月18日');
const memorial=resolveEventChoice(memorialModal,memorialModal.activeEvent!.choices[0].id);
assert.equal(memorial.phase,'mourning_scene');
assert(eraFlags(memorial).memorialScene);
for(const base of [g1976,memorial]) for(const powered of [false,true]){
  const g=structuredClone(base), full=eraFlags(g).memorialScene;
  if(powered)for(const n of Object.values(g.nodes))n.level=n.maxLevel;
  const v=createVillage(g), group=v.agents.filter(a=>a.role==='mourner');
  assert(full ? group.length===38 : group.length>=6 && group.length<=9);
  if(full)assert(v.agents.every(a=>!isHumanAgent(a)||a.role==='mourner'));
  assert.deepEqual(new Set(group.map(resolveActorSpriteKey)),new Set(['villager_mourning_s64','villager_mourning_v12_s64']));
  const props=scenery(g).objects.filter(p=>footprint(p));
  const set=props.filter(p=>p.key==='event_plaza_props_v13'&&p.row===1&&p.frame!<2);
  assert.deepEqual(set.map(p=>[p.frame,p.x,p.y]),full?[[0,1800,1102],[1,1582,1106],[1,2018,1106]]:[]);
  const check=(x:number,y:number,w:number,h:number,self?:typeof props[number])=>{
    const label=[x,y,powered,full].join('/');
    assert(!wet(x,y,3,w)&&!roadBoxes.some(b=>x+w>=b.l&&x-w<=b.r&&y>=b.t&&y-h<=b.b),label);
    for(const edge of ROAD_EDGES)assert(!nearPath(x,y,roadPoints(edge),edge.width/2+6),label+edge.from);
    for(const p of props)if(p!==self){
      const [pw,ph]=footprint(p)!;
      assert(Math.abs(x-p.x)>w+pw||y-h>p.y+4||p.y-ph>y+4,label+' '+p.key+' '+p.x);
    }
  };
  for(const p of set){const [w,h]=footprint(p)!;check(p.x,p.y,w,h,p);}
  const coords=group.map(a=>[a.x,a.y]);
  for(const a of group){
    assert(a.x>=1500&&a.x<=2100&&a.y>=1200&&a.y<=1405);
    assert.equal(pose(a).lift,0);
    assert(full||!pointInDryingMat(a.x,a.y,8));
    check(a.x,a.y,17,56);
    assert(group.every(b=>a===b||Math.abs(a.x-b.x)>=36||Math.abs(a.y-b.y)>=58));
  }
  for(let i=0;i<100;i++)v.step(.1);
  assert.deepEqual(group.map(a=>[a.x,a.y]),coords);
}
let resumed=endMourningScene(memorial);
for(const step of [3,4,5]){
  assert.equal(resumed.solarTermIndex,getSolarTermForYearSeason(1976,'autumn',step).index);
  dispersed(resumed);
  if(step<5)resumed=stepSolarTerm(resumed);
}
console.log('1976 白露 0 → 讣告与半旗 → 追悼 38 人、灵台 1、花圈 2 → 秋分、寒露、霜降 0 人，空间冲突 0');
for(const state of [g1966,g1976]){
  const g=structuredClone(state);
  for(const n of Object.values(g.nodes)) n.level=n.maxLevel;
  g.weatherState='clear';
  g.livestock.oxenHealthy=3;
  const village=createVillage(g);
  const openMats=activeMats(g);
  for(let tick=0;tick<2400;tick++){
    village.step(.1);
    for(const a of village.agents){
      const {x,y,alpha}=pose(a);
      if(!alpha || a.role==='swim') continue;
      const label=[g.year,tick,a.role,x,y].join(' ');
      const onOwnMat = drying(a) && (a.state==='work' || a.back.length>0 || a.state==='return');
      assert((onOwnMat || !pointInDryingMat(x,y,6,openMats)) && (!wet(x,y,3)||onBridgeDeck(x,y)),label);
      for(const b of roadBoxes) if(x>=b.l && x<b.r && y>=b.b-65 && y<=b.b)
        assert(DOOR_ANCHORS.some(d=>Math.hypot(x-d.x,y-d.y)<42),label+' '+b.key);
    }
  }
}
const reform = createInitialGameState();
reform.year = 1983;
if (reform.political) reform.political.redGuardPresence = true;
assert(!createVillage(reform).agents.some(a => a.role === 'guard'));

// Direction flags alone cannot detect a reversed PNG. Pin the reviewed 8-frame
// corrections as well as exercising the decoded-sheet path below.
for (const [name, digest] of Object.entries({
  winter_male: '76112dcb8e859601639bf0a5607ba5e0ff67e36e6690de986e305fdaae66d7fa',
  winter_female: 'd7584798a03e1e8101fc8b04371c563b89b7e1f63d989c0f55ea43e7bf4c2b52',
  rain_cape: 'b6f0b8e1e9d3c72e1e06bae095a05bf27383f50e80d842dc22ef5031869fa110',
  elder: '39af76e626baca720465bc76ad50498265b1ccb5f693a697bb76185efbdce3b5',
})) {
  const png = readFileSync('public'+manifest.find(a=>a.key==='villager_'+name+'_s64')!.url);
  assert.equal(createHash('sha256').update(png).digest('hex'),digest,name+' walking sheet changed');
}
const directions = new Map<string, Set<number>>();
let facingSteps = 0;
function stepFacing(v: ReturnType<typeof createVillage>, dt: number) {
  const prev = v.agents.map(a => [a.x,a.y]);
  v.step(dt);
  v.agents.forEach((a,i) => {
    const dx = a.x-prev[i][0], dy = a.y-prev[i][1];
    if (!dx && !dy) return;
    const p = pose(a), label = [a.role,a.state,p.key,dx,dy].join(' ');
    assert.equal(a.flip,dx<0,label);
    assert.equal(a.row,Number(dy<0),label);
    facingSteps++;
    // Arrival can switch immediately to a dedicated work or resting pose.
    if (a.state === 'rest' || a.state === 'work' || a.state === 'inside') return;
    if (a.role === 'plow') {
      assert(!p.flip && p.row === Number(dx<0) && fieldAt(a.x,a.y)===fields[a.strip!],label);
      return;
    }
    assert.equal(p.flip,dx<0,label);
    // These sheets encode activity/species instead of a second walking view.
    if (['herdboy','swim','chick'].includes(a.role)) {
      assert.equal(p.row, Number(a.role==='swim'),label);
      return;
    }
    assert.equal(p.row,Number(dy<0),label);
    if (a.mingleBox) assert.equal(p.cols,8,label);
    if (dx && dy) {
      if (!directions.has(p.key)) directions.set(p.key,new Set());
      directions.get(p.key)!.add(p.row * 2 + Number(p.flip));
    }
  });
}
for(let j=0;j<8;j++) walk(terraceAccess(j),(x,y)=>{
  assert(!wet(x,y,3,6) && !roadBoxes.some(b=>x>=b.l&&x<=b.r&&y>=b.t&&y<=b.b),'terrace approach '+j+' '+x+','+y);
  assert(!fieldAt(x,y)||fieldAt(x,y)===fields[j]);
});
for(const [i,f] of fields.entries()) if(i<7 || (i>=8 && i<12)){
  const below=fields[i+1];
  const wall = i < 7 ? 20 : 22;
  const tlF = i < 7 ? t3TaperL[i] : t2TaperL[i - 8];
  const trF = i < 7 ? t3TaperR[i] : t2TaperR[i - 8];
  const tlB = i < 7 ? t3TaperL[i + 1] : t2TaperL[i - 7];
  const trB = i < 7 ? t3TaperR[i + 1] : t2TaperR[i - 7];
  const innerL = Math.max(f.left + tlF, below.left + tlB);
  const innerR = Math.min(f.right - trF, below.right - trB);
  for(let x=Math.max(f.left,below.left);x<=Math.min(f.right,below.right);x++){
    const gap = below.edges(x)[0] - f.edges(x)[1];
    assert(gap >= wall, `field ${i}->${i+1} gap=${gap} < ${wall} at x=${x}`);
    if (x >= innerL && x <= innerR) assert.equal(gap, wall, `field ${i}->${i+1} interior gap=${gap} != ${wall} at x=${x}`);
  }
}
for(const season of ['spring','summer','autumn','winter'] as const){
  for(const g of [createInitialGameState(),structuredClone(built)]){
    g.season=season; g.year=g.nodes.slot_education.level?1972:1957;
    auditScenery(g);
    if(season==='autumn'){
      assert.equal(yardMode({...g,weatherState:'monsoon_rain'}),'covered');
      assert.equal(yardMode({...g,weatherState:'clear'}),'dry');
    }
    g.industrialEra=3; g.machinery.handTractors=2; g.weatherState='clear';
    const village=createVillage(g), tractors=village.agents.filter(a=>a.role==='tractor');
    assert.equal(tractors.length,season==='spring'?1:2);
    for(const a of tractors){
      const p=pose(a), haul=season!=='spring';
      assert.deepEqual([p.key,p.rows,p.cols,p.foot], [haul?'hand_tractor_trailer_v13_s64':'hand_tractor_v13_s64',2,4,haul?92:86]);
    }
    for(let i=0;i<900;i++){
      village.step(.1);
      for(const a of village.agents){
        for(const node of [a.node,a.goal]) if(node?.startsWith('door_slot_')) assert(isNodeVisibleOnMap(g,node.slice(5) as MapNodeId),a.role+' '+node);
        if(a.strip!==undefined) assert.equal(fieldAt(a.x,a.y),fields[a.strip],a.role+' off bench');
      }
    }
  }
}
for(const [year,id] of [[1980,'v13_mass_1980_contract_pilot'],[1982,'v13_mass_1982_split_eve'],
  [1983,'v13_final_1983_mass_assembly'],[1983,'final_assembly_scene']] as const){
  const g=structuredClone(built), final=year===1983;
  Object.assign(g,{year,season:final?'spring':'autumn',phase:id==='final_assembly_scene'?id:'event_modal',
    activeEvent:id==='final_assembly_scene'?null:{id}});
  const flags=eraFlags(g);
  assert(flags.gathering && flags.finalAssembly===final && flags.nightDebate===!final);
  assert.equal(yardMode(g),'empty');
  const village=createVillage(g), people=village.agents.filter(isHumanAgent);
  const objects=scenery(g).objects.filter(o=>footprint(o));
  assert(objects.some(o=>o.x===1800 && o.y===1102 && o.frame===3 && !o.row && o.key===(final?'plaza_landmarks_v11':'event_plaza_props_v13')));
  if(final) assert(objects.some(o=>o.x===1656 && o.y===1102 && o.chalk==='社员大会' && o.frame===0 && o.row===0));
  assert.equal(people.length,final?40:28);
  assert.equal(resolveActorSpriteKey(people[0]),'villager_idle_missing_v13_s64');
  if(final) assert(new Set(people.map(a=>a.outfit)).size>=12);
  for(const a of people){
    assert(!onPlazaProp(a.x,a.y) && !wet(a.x,a.y,3));
    for(const p of objects){
      const [w,h]=footprint(p)!;
      assert(Math.abs(a.x-p.x)>w+16 || a.y-56>p.y+4 || p.y-h>a.y+4,id+' '+p.key+' '+a.x+','+a.y);
    }
    assert(people.every(b=>a===b || Math.abs(a.x-b.x)>=36 || Math.abs(a.y-b.y)>=58));
  }
  console.log(id,people.length);
}
const vacant=createInitialGameState();
const vacantLayout=scenery(vacant).objects.filter(o=>o.clearing);
for(const id of ['slot_education','slot_medical','slot_industry','slot_militia'] as const){
  const g=structuredClone(vacant);
  g.nodes[id].underConstruction=true;
  const current=scenery(g).objects;
  assert.deepEqual(current.filter(o=>o.clearing),vacantLayout.filter(o=>o.clearing!==id));
  assert(current.some(o=>o.id===id && o.key==='construction_site_v5'));
}
const poweredMemorial=structuredClone(memorial);
for(const n of Object.values(poweredMemorial.nodes)) n.level=n.maxLevel;
auditScenery(poweredMemorial);
const nightChecks: Record<string,number> = {};
for(const event of V12_NIGHT_MASS_DEBATES){
  const initial=createInitialGameState();
  enterTerm(initial,event.triggerSolarTermIndex);
  initial.phase='season_running';
  initial.lastSeasonReport={seasonLabel:event.id,grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[]};
  const modal=stepSolarTerm(initial);
  assert.equal(modal.activeEvent?.id,event.id);
  assert.equal(modal.timeOfDay,'night');
  for(const powered of [false,true]){
    const g=structuredClone(modal);
    if(powered)for(const node of Object.values(g.nodes))node.level=node.maxLevel;
    const flags=eraFlags(g);
    assert(flags.nightDebate&&!flags.assembly&&!flags.festival&&!flags.mourning);
    const props=scenery(g).objects.filter(p=>footprint(p));
    const podium=props.filter(p=>p.key==='event_plaza_props_v13'&&p.frame===3&&!p.row);
    assert.deepEqual(podium.map(p=>[p.x,p.y]),[[1800,1102]],event.id);
    assert(!props.some(p=>p.key==='plaza_landmarks_v11'&&p.frame===3&&!p.row));
    const v=createVillage(g), people=v.agents.filter(isHumanAgent);
    assert(people.length>=24&&people.length<=32);
    assert.equal(people.filter(a=>a.role==='debate_speaker').length,2);
    assert.deepEqual(new Set(people.map(resolveActorSpriteKey)),
      new Set(g.season === 'winter'
        ? ['villager_idle_winter_v14_s64','villager_idle_poses_v12_s64']
        : ['villager_idle_missing_v13_s64','villager_idle_poses_v12_s64']));
    const boxes=buildings(g).map(b=>bounds(b,sizes));
    const check=(x:number,y:number,w:number,h:number,self?:typeof props[number])=>{
      const label=[event.id,powered,x,y].join('/');
      assert(!wet(x,y,3,w)&&!boxes.some(b=>x+w>=b.l&&x-w<=b.r&&y>=b.t&&y-h<=b.b),label);
      for(const p of props)if(p!==self){
        const [pw,ph]=footprint(p)!;
        assert(Math.abs(x-p.x)>w+pw||y-h>p.y+4||p.y-ph>y+4,label+' '+p.key+' '+p.x+','+p.y);
      }
    };
    const [w,h]=footprint(podium[0])!;
    check(1800,1102,w,h,podium[0]);
    const positions=people.map(a=>[a.x,a.y]);
    for(const a of people){
      check(a.x,a.y,17,56);
      assert.equal(pose(a).lift,0);
      assert(people.every(b=>a===b||Math.abs(a.x-b.x)>=36||Math.abs(a.y-b.y)>=58));
    }
    for(let tick=0;tick<100;tick++)v.step(.1);
    assert.deepEqual(people.map(a=>[a.x,a.y]),positions);
    nightChecks[event.id]=people.length;
  }
  const ended=resolveEventChoice(modal,event.choices[0].id);
  assert(!eraFlags(ended).nightDebate&&!createVillage(ended).agents.some(a=>a.role.startsWith('debate_')));
}
console.log('夜间广场',nightChecks);
const festivalChecks: Record<string, number> = {};
const crowdKey = 'festival_crowd_v9_s64';
const animals = new Set(['chick','chicken','cat','dog','duck','swim','buffalo','pig']);
for (const [suffix,year,season,total,lights,cadres] of [
  ['1958_spring_festival',1957,'winter',31,9,2],
  ['1958_august_first',1958,'summer',28,5,0],
  ['1961_famine_spring_festival',1960,'winter',25,3,3],
  ['1964_spring_song',1963,'winter',29,9,0],
  ['1969_mid_autumn',1969,'autumn',28,4,0],
  ['1975_open_air_cinema',1974,'winter',29,3,0],
  ['1972_double_rush_victory',1972,'summer',28,5,0],
  ['1981_lianhua_mid_autumn',1981,'autumn',28,4,0],
] as const) {
  const event = [...V7_FESTIVAL_EVENTS,...V12_NEW_FESTIVAL_EVENTS].find(e => e.id.endsWith('_fest_'+suffix))!;
  const river=year===1958||year===1972;
  const g = createInitialGameState();
  enterTerm(g,event.triggerSolarTermIndex);
  // 大寒 belongs to the previous winter but falls in January of the next calendar year.
  assert.equal(g.year,year + Number(season === 'winter'));
  assert.equal(g.season,season);
  g.phase = 'season_running';
  g.lastSeasonReport = {seasonLabel:suffix,grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[]};
  const modal = stepSolarTerm(g);
  assert.equal(modal.activeFestival?.eventId,event.id);
  assert.equal(createVillage(modal).agents.filter(a => a.festivalKind).length,total);
  const scene = resolveEventChoice(modal,event.choices[0].id);
  assert.equal(scene.phase,'festival_scene',event.id);
  assert.equal(createVillage(scene).agents.filter(a => a.festivalKind).length,total);
  const ended = endFestivalScene(scene);
  assert.equal(ended.activeFestival,null);
  assert(!createVillage(ended).agents.some(a => a.festivalKind));
  // Stress clearance with active construction, services and machinery.
  g.year = year;
  g.weatherState = 'clear';
  g.youth.arrived = true;
  g.industrialEra = 3;
  g.machinery.handTractors = 2;
  g.livestock.oxenHealthy = 3;
  g.nodes.slot_education.level = g.nodes.slot_medical.level = 1;
  g.nodes.slot_industry.underConstruction = true;
  const baseline = createVillage(g).agents;
  g.activeFestival = scene.activeFestival;
  const flags = eraFlags(g);
  assert.equal(flags.festivalEventId,event.id);
  assert.equal(flags.famineQuiet,year === 1960);
  assert.equal(flags.festivalVenue,river ? 'riverbank' : 'square');
  assert.equal(flags.festival,event.festivalType);
  if(year===1972||year===1981)assert.equal(flags.festival,river?'august_first':'mid_autumn_harvest');
  assert(!eraFlags({...g1976,activeFestival:g.activeFestival}).festival);
  if (year === 1958) {
    const spring = {...g,season:'spring' as const,year:1967,political:undefined};
    assert(eraFlags(spring).guards && plowing(spring).size > 0);
    assert(createVillage(spring).agents.every(a => a.festivalKind || animals.has(a.role)));
  }
  const village = createVillage(g);
  auditScenery(g);
  // Also audit every festival with full power grid (water_reservoir=3, all 5 lamps ON) and 1966-1976 posters=true!
  const gPow = structuredClone(g);
  gPow.nodes.water_reservoir.level = 3;
  gPow.nodes.slot_industry.level = 3;
  gPow.nodes.slot_industry.underConstruction = false;
  auditScenery(gPow);
  if (year === 1957 || year === 1969 || year === 1974) {
    const gCR = structuredClone(gPow);
    gCR.year = year === 1957 ? 1967 : year === 1969 ? 1966 : year;
    gCR.political = undefined;
    auditScenery(gCR);
  }
  // Every festival must displace the struggle stage.
  const gStage = structuredClone(gPow);
  gStage.year = 1967;
  gStage.political = {
    ...(createInitialGameState().political!),
    redGuardPresence: true,
    bigCharacterPosters: true,
    struggleStageActive: true,
    halfMastMourning: false,
  };
  auditScenery(gStage);
  const people = village.agents.filter(a => !animals.has(a.role));
  assert.equal(people.length,total,event.id);
  assert(people.every(a => a.festivalKind && a.role === (a.mingleBox ? 'festival_mingle' : 'festival_static')));
  assert.equal(people.filter(a => pose(a).carriesLantern).length,lights);
  const byKind = (kind: string) => people.filter(a => a.festivalKind === kind);
  assert.equal(byKind('cadre_shed').length,cadres);
  for (const kind of ['gong','drum']) assert.equal(byKind(kind).length,Number(year === 1957 || year === 1963));
  if (river) {
    assert.equal(byKind('militia').length,6);
    assert(byKind('militia').every(a => pose(a).key === 'villager_youth_s64' && pose(a).frame === 2));
    assert.equal(byKind('elder').length,4);
    assert.equal(byKind('kid_cheer').length,4);
    assert.equal(byKind('tea').length,1);
  }
  if (year === 1974) {
    for (const y of [1246,1267,1288,1329]) assert.equal(people.filter(a => a.y === y).length,7);
    assert.equal(byKind('projectionist').length,1);
  }
  const boxes = buildings(g).map(b => bounds(b,sizes));
  const props = scenery(g).objects.filter(o => o.key === 'festival_night_props_v9' ||
    o.key === 'era_political_festival_v7');
  const frames = new Set<number>();
  const start = people.map(a => ({x:a.x,y:a.y,trips:a.trips}));
  // Simulate successful browser decode after checking the unloaded fallbacks.
  for (const key of [crowdKey,'villager_winter_male_s64','villager_winter_female_s64','villager_zhiqing_s64'])
    art[key] = sizes[key] as HTMLImageElement;
  for (const a of people) {
    const b = a.mingleBox;
    if (!b) continue;
    for (let x=b.left; x<=b.right; x++) for (let y=b.top; y<=b.bottom; y++) {
      assert(!wet(x,y,g.nodes.water_canal.level,7));
      assert(!boxes.some(o => x>=o.l && x<=o.r && y>=o.t && y<=o.b),event.id+' building '+x+','+y);
      assert(!props.some(o => Math.abs(x-o.x)<=12 && Math.abs(y-o.y)<=9),event.id+' prop '+x+','+y);
    }
  }
  for (let tick=0; tick<300; tick++) {
    stepFacing(village,0.1);
    people.forEach((a,i) => {
      const p = pose(a), {x,y} = p;
      const label = [event.id,tick,a.festivalKind,x,y].join(' ');
      assert(p.alpha === 1 && sizes[p.key] && p.frame < p.cols && p.row < p.rows,label);
      assert(!wet(x,y,g.nodes.water_canal.level,6),label);
      assert.equal(yardMode(g),'empty',label+' festival must clear grain');
      assert(!boxes.some(b => x>=b.l && x<=b.r && y>=b.t && y<=b.b),label);
      if (a.festivalKind === 'cadre_shed') assert(x>=2338 && x<=2410 && y>=1774 && y<=1794,label);
      else if (river) {
        const b = RIVERBANK_FESTIVAL;
        assert(x>=b.left && x<=b.right && y>=b.top && y<=b.bottom,label);
        assert(x>=2012 && x<=2272 && y>=1728 && y<=1800,label);
      } else assert(x>=(year===1974?1440:1545) && x<=2045 && y>=1158 && y<=1350,label);
      if (a.mingleBox) {
        const b = a.mingleBox;
        assert(x>=b.left && x<=b.right && y>=b.top && y<=b.bottom,label);
        assert(a.state === 'walk' ? a.path.length === 1 : a.timer > 0 && a.timer <= 5,label);
      } else assert(x===start[i].x && y===start[i].y,label);
      if (a.festivalKind === 'militia') {
        assert(p.key===crowdKey && p.flip && p.row===0 && p.frame===pose(byKind('militia')[0]).frame,label);
        frames.add(p.frame);
      }
      if (year === 1974) {
        assert(p.row===1 && p.frame===(p.key===crowdKey ? 0 : 2),label);
        assert(Math.abs(x-1800)>=50 && Math.hypot(x-1784,y-1358)>=42,label);
      }
    });
  }
  if (river) assert.deepEqual(frames,new Set([0,1,2]));
  people.forEach((a,i) => { if (a.mingleBox) assert(a.trips>=start[i].trips+2,event.id); });
  for (const key of [crowdKey,'villager_winter_male_s64','villager_winter_female_s64','villager_zhiqing_s64']) delete art[key];
  g.activeFestival = null;
  const restored = createVillage(g).agents;
  assert(restored.every(a => !a.festivalKind && !a.role.startsWith('festival')));
  assert.deepEqual(restored,baseline);
  festivalChecks[suffix] = people.length;
}

// Force the single-plot entrance into the river for one arrival, then restore
// the real terrain before advancing time. A normal dry map may never hit this case.
{
  const village = createVillage({ ...createInitialGameState(), season: 'spring', weatherState: 'clear' });
  const a = village.agents.find(a => a.role === 'farmer')!;
  const { x,y } = ROAD_NODES.slope;
  Object.assign(a, { x,y,goal:'slope',state:'walk',path:[[x,y]],back:[] });
  const original = fields[8].edges;
  try {
    fields[8].edges = x => [north(x)+20,north(x)+40];
    village.step(0.1);
  } finally {
    fields[8].edges = original;
  }
  assert.equal(a.state,'rest');
  assert(a.timer >= 2 && a.timer <= 3.5);
  assert.equal(pose(a).key,'villager_farmer_s64');
  assert.equal(pose(a).frame,2);
  for (const [role,season,weatherState,expected] of [
    ['farmer','winter','clear','villager_winter_male_s64'],
    ['teacher','winter','clear','villager_winter_male_s64'],
    ['woman','winter','clear','villager_winter_female_s64'],
    ['builder','summer','monsoon_rain','villager_rain_cape_s64'],
    ['teacher','summer','clear','villager_teacher_s64'],
  ] as const) {
    art[expected] = sizes[expected] as HTMLImageElement;
    for (const state of ['rest','work'] as const) {
      const p = pose({...a,role,season,weatherState,state,node:'square'});
      assert.deepEqual([p.key,p.frame,p.rows,p.cols,p.lift],[expected,2,2,8,Number(a.breath<1.7)]);
    }
    delete art[expected];
  }
  // Verify dedicated flat-footed standing idle poses when V12 idle sheet is loaded (ZERO lifted-foot frame-2!).
  art.villager_idle_poses_v12_s64 = sizes.villager_idle_poses_v12_s64 as HTMLImageElement;
  art.pigkeeper_work_v12_s64 = sizes.pigkeeper_work_v12_s64 as HTMLImageElement;
  for (const [role, [baseRow, col]] of Object.entries(IDLE_SLOTS)) {
    const isWinter = role === 'winter_male' || role === 'winter_female';
    const isRain = role === 'rain_cape';
    const testRole = role === 'winter_male' ? 'farmer' : role === 'winter_female' ? 'woman' : role === 'rain_cape' ? 'builder' : role;
    for (const row of [0, 1]) {
      const p = pose({
        ...a,
        role: testRole,
        row,
        season: isWinter ? 'winter' : 'summer',
        weatherState: isRain ? 'monsoon_rain' : 'clear',
        state: 'rest',
        node: 'square',
      });
      assert.deepEqual([p.key, p.row, p.frame, p.rows, p.cols, p.lift],
        ['villager_idle_poses_v12_s64', baseRow + row, col, 4, 8, Number(a.breath < 1.7)],
        'V12 idle slot mismatch for ' + role);
    }
  }
  const pkIdle = pose({ ...a, role: 'pigkeeper', row: 0, season: 'summer', weatherState: 'clear', state: 'rest', node: 'pigsty' });
  art.villager_idle_missing_v13_s64=sizes.villager_idle_missing_v13_s64 as HTMLImageElement;
  assert.equal(new Set([...Object.keys(IDLE_SLOTS),...Object.keys(V13_IDLE_SLOTS)]).size,19);
  for(const [frame,role] of ['cadre','crew','pigkeeper','auntie','youngman','builder'].entries()) for(const row of [0,1]){
    const p=pose({...a,role,row,season:'summer',weatherState:'clear',state:'rest',node:'pigsty'});
    assert.deepEqual([p.key,p.frame,p.row,p.cols,p.rows,p.foot],['villager_idle_missing_v13_s64',frame,row,6,2,58]);
  }
  assert.notEqual(pkIdle.key,'pigkeeper_work_v12_s64');
  // Also verify festival resting walkers and Red Guard speech listeners use V12 flat-footed idle poses when loaded.
  const festCheckState = createInitialGameState();
  festCheckState.year = 1957; festCheckState.season = 'winter';
  festCheckState.activeFestival = {
    type: 'spring_festival',
    venue: 'square',
    eventId: 'v7_fest_1958_spring_festival',
    timeOfDay: 'night',
    title: '春节',
    activeUntilSolarTermIndex: 100,
    herderRelievedByCadre: false,
  };
  const festVillage = createVillage(festCheckState);
  for (const fa of festVillage.agents.filter(x => (x.festivalKind === 'mingle' || x.festivalKind === 'lantern') && x.state === 'rest')) {
    const fp = pose(fa);
    assert.equal(fp.key, 'villager_idle_poses_v12_s64', 'festival resting walker (even with lantern) must use V12 idle sheet, never morph to gather');
    assert.equal(fp.rows, 4);
  }
  const speechCheckState = { ...createInitialGameState(), year: 1966, season: 'autumn' as const, weatherState: 'clear' as const, political: undefined };
  speechCheckState.nodes.slot_education.level = 3;
  speechCheckState.youth.arrived = true;
  const speechVillage = createVillage(speechCheckState);
  let checkedListeners = 0;
  for (let t = 0; t < 600 && checkedListeners < 10; t++) {
    speechVillage.step(0.1);
    for (const sa of speechVillage.agents) {
      if (sa.audienceTrip?.stage === 'listen') {
        const sp = pose(sa);
        assert(['villager_idle_poses_v12_s64','villager_idle_missing_v13_s64'].includes(sp.key));
        assert.equal(sp.rows, sp.key === 'villager_idle_poses_v12_s64' ? 4 : 2);
        assert.equal(sp.row % 2, sa.row);
        checkedListeners++;
      }
    }
  }
  assert(checkedListeners > 0, 'must verify at least one live Red Guard speech listener with V12 idle sheet');
  delete art.villager_idle_poses_v12_s64;
  delete art.pigkeeper_work_v12_s64;
  delete art.villager_idle_missing_v13_s64;
  for (let i = 0; i < 38; i++) village.step(0.1);
  assert(a.goal !== 'slope' && Math.hypot(a.x-x,a.y-y) > 0, 'blocked entrance must replan');
}

// Simulate loaded assets separately from the fallback tests. Include guards,
// both tractor schedules, both types of storm, and all four seasons.
for (const {key} of manifest) art[key] = sizes[key] as HTMLImageElement;
for (const [season,weatherState] of [
  ['winter','clear'],['summer','monsoon_rain'],['autumn','typhoon_gust'],
  ['spring','clear'],['autumn','clear'],['summer','clear'],
] as const) {
  const g = {...createInitialGameState(),season,weatherState,year:1966,political:undefined};
  g.industrialEra = 3;
  g.machinery.handTractors = 2;
  g.livestock.oxenHealthy = 3;
  g.youth.arrived = true;
  g.nodes.slot_medical.level = g.nodes.slot_education.level = g.nodes.slot_industry.level = 1;
  const v = createVillage(g);
  for (let tick=0; tick<(season==='winter'?2400:1600); tick++) stepFacing(v,.1);
  // Assert zero lifted-foot walking frame-2 poses when idle sheets are loaded across all resting/listening agents.
  for (const agent of v.agents) {
    if (isHumanAgent(agent) && agent.state === 'rest' && !agent.festivalKind) {
      const p = pose(agent);
      assert(p.key === 'villager_idle_poses_v12_s64' || p.key === 'villager_idle_missing_v13_s64' ||
        p.key === 'villager_idle_winter_v14_s64' || p.key === 'villager_idle_rain_v15_s64' ||
        p.key === 'herdboy_grazing_s64' || p.key === 'villager_idle_gather_s64' || p.key === 'villager_mourning_s64',
        'resting human used walking frame: ' + agent.role + ' -> ' + p.key);
    }
  }
  const a = v.agents.find(a => a.role==='dog')!;
  for (const [dx,dy] of [[-9,0],[9,0],[0,-9],[0,9],[-.001,-9],[9,-.001]]) {
    Object.assign(a,{state:'walk',path:[[a.x+dx,a.y+dy]],flip:dx>=0,row:Number(dy>=0)});
    stepFacing(v,1/60);
  }
}
// V15 0-Morphing Hard Gate: 16 roles x 4 seasons x clear/rain x 5 rain appearances + garden/drying/cadre/doctor work + unloaded fallback!
{
  const baseAgent = createVillage(createInitialGameState()).agents.find(a => a.role === 'farmer')!;
  const all16Roles = [
    'farmer','woman','carrier','youth','elder','doctor','teacher','child_boy','child_girl','grandma',
    'cadre','crew','pigkeeper','auntie','youngman','builder',
  ] as const;
  const v14WinterRoles = Object.keys(V14_WINTER_IDLE_SLOTS);
  const rainWorkRow: Record<string, number> = { rain_woman: 0, rain_carrier: 1, rain_cadre: 2, rain_doctor: 3 };
  for (const role of all16Roles) {
    for (const season of ['spring','summer','autumn','winter'] as const) {
      for (const weatherState of ['clear','monsoon_rain','typhoon_gust'] as const) {
        const rain = weatherState !== 'clear';
        const rainAppear = rain ? rainAppearance(role) : undefined;
        const isWinter = !rainAppear && season === 'winter';
        for (const [node, site, gardenTarget, terraceRice] of [
          ['square', false, undefined, false],
          ['squareW', false, undefined, false],
          ['squareE', false, undefined, false],
          ['paddyW', false, undefined, false],
          ['caneBank', false, undefined, false],
          ['terrace', false, undefined, false],
          ['terrace', false, undefined, true],
          ['dam', false, undefined, false],
          ['dam', true, undefined, false],
          ['pigsty', false, undefined, false],
          ['door_slot_education', false, undefined, false],
          ['door_slot_industry', false, undefined, false],
          ['door_slot_medical', false, undefined, false],
          ['door_hq_granary', false, undefined, false],
          ['barnW', false, 'gardenE' as const, false],
        ] as const) {
          for (const state of ['walk','rest','work'] as const) {
            const testA: Agent = { ...baseAgent, role, season, weatherState, node, site, gardenTarget, terraceRice, state, row: 0, flip: false, gathering: false };
            const p = pose(testA);
            const tag = `${role}/${season}/${weatherState}/${node}/site=${site}/gd=${gardenTarget ?? '-'}/tr=${terraceRice}/${state} -> ${p.key}[r${p.row},f${p.frame}]`;
            const isRiceHarvestPose =
              (p.key === 'villager_work_missing_v14_s64' && p.row === 0) ||
              p.key === 'harvest_busy_v12_s64' ||
              (p.key === 'woman_work_farm_s64' && p.row === 1) ||
              (p.key === 'farmer_work_hoe_s64' && p.row === 2);
            const expectRiceHarvestPlot =
              !rain &&
              season === 'autumn' &&
              !gardenTarget &&
              (node === 'paddyW' || (node === 'terrace' && terraceRice));
            if (!expectRiceHarvestPlot) {
              assert(!isRiceHarvestPose, 'out-of-season or wrong-crop rice harvest animation: ' + tag);
            }
            if (rainAppear) {
              // Strictly forbid summer or winter walk/work sheets when wearing rain gear!
              assert(!['farmer_work_hoe_s64','woman_work_farm_s64','builder_work_site_s64','carrier_work_v8_s64','harvest_busy_v12_s64','villager_zhiqing_s64','pigkeeper_work_v12_s64','villager_work_garden_v15_s64','villager_work_village_v15_s64','villager_work_missing_v14_s64'].includes(p.key), 'rain stripped to non-rain work: ' + tag);
              if (rainAppear === 'rain_cape') {
                if (state === 'walk') assert.equal(p.key, 'villager_rain_cape_s64', tag);
                else if (state === 'work' && (((role === 'builder' || role === 'crew') && (node === 'dam' || node === 'terrace' || site)) || (role === 'farmer' && (node === 'dam' || node === 'paddyW'))))
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_winter_work_extra_v14_s64', 2, 3, 4, 58], tag);
                else assert.deepEqual([p.key, p.row, p.frame], ['villager_idle_poses_v12_s64', 2, 3], tag);
              } else {
                const expectedWalk = 'villager_' + rainAppear + '_s64';
                const expectedIdleCol = V15_RAIN_IDLE_SLOTS[rainAppear];
                const expectedWorkRow = rainWorkRow[rainAppear];
                if (state === 'walk') {
                  assert.equal(p.key, expectedWalk, tag);
                } else if (state === 'rest') {
                  assert.deepEqual([p.key, p.row, p.frame, p.rows, p.cols, p.foot], ['villager_idle_rain_v15_s64', 0, expectedIdleCol, 2, 4, 58], tag);
                } else {
                  assert(
                    (p.key === 'villager_rain_work_v15_s64' && p.row === expectedWorkRow && p.rows === 4 && p.cols === 4 && p.foot === 58) ||
                    (p.key === 'villager_idle_rain_v15_s64' && p.row === 0 && p.frame === expectedIdleCol),
                    'rain work identity mismatch: ' + tag,
                  );
                }
              }
            } else if (isWinter) {
              // Winter strictly forbids summer work/walk/idle sheets!
              assert(!['farmer_work_hoe_s64','woman_work_farm_s64','builder_work_site_s64','carrier_work_v8_s64','harvest_busy_v12_s64','villager_zhiqing_s64','pigkeeper_work_v12_s64','villager_work_garden_v15_s64','villager_work_village_v15_s64'].includes(p.key), 'winter stripped to summer work: ' + tag);
              assert.notEqual(p.key, 'villager_idle_missing_v13_s64', 'winter stripped to V13 summer idle: ' + tag);
              if (['farmer','carrier','crew','builder','teacher'].includes(role)) {
                if (state === 'work' && (role === 'carrier' || ((role === 'builder' || role === 'crew') && (node === 'dam' || site)))) {
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_missing_v14_s64', 3, 4, 4, 58], tag);
                } else if (state === 'walk') {
                  assert.equal(p.key, 'villager_winter_male_s64', tag);
                } else {
                  assert.deepEqual([p.key, p.row, p.frame], ['villager_idle_poses_v12_s64', 2, 1], tag);
                }
              } else if (['woman','doctor'].includes(role)) {
                if (state === 'walk') assert.equal(p.key, 'villager_winter_female_s64', tag);
                else assert.deepEqual([p.key, p.row, p.frame], ['villager_idle_poses_v12_s64', 2, 2], tag);
              } else {
                assert(v14WinterRoles.includes(role), tag);
                if (state === 'work' && role === 'pigkeeper' && node === 'pigsty') {
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_winter_work_extra_v14_s64', 0, 3, 4, 58], tag);
                } else if (state === 'work' && role === 'youth' && ['dam','door_slot_education','door_slot_industry'].includes(node)) {
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_winter_work_extra_v14_s64', 1, 3, 4, 58], tag);
                } else if (state === 'walk') {
                  assert.equal(p.key, 'villager_' + role + '_winter_s64', tag);
                } else {
                  assert.deepEqual([p.key, p.row, p.frame, p.rows, p.cols, p.foot],
                    ['villager_idle_winter_v14_s64', 0, V14_WINTER_IDLE_SLOTS[role], 2, 9, 58], tag);
                }
              }
            } else {
              // Normal warm clear season: verify zero cross-role morphing + V15 drying/garden/cadre/doctor work sheets!
              if (role === 'auntie') {
                assert(!['harvest_busy_v12_s64','woman_work_farm_s64','farmer_work_hoe_s64'].includes(p.key), 'auntie cross-role morph: ' + tag);
                if (state === 'work' && gardenTarget)
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_garden_v15_s64', 1, 4, 4, 58], tag);
                else if (state === 'work' && node === 'square' && season === 'autumn' && !rain)
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_garden_v15_s64', 0, 4, 4, 58], tag);
                else if (state === 'work' && (node === 'paddyW' || node === 'caneBank' || node === 'terrace'))
                  assert.deepEqual(
                    [p.key, p.row, p.rows, p.cols, p.foot],
                    expectRiceHarvestPlot
                      ? ['villager_work_missing_v14_s64', 0, 4, 4, 58]
                      : ['villager_work_garden_v15_s64', 1, 4, 4, 58],
                    tag,
                  );
              }
              if (role === 'woman' && state === 'work' && (node === 'paddyW' || node === 'caneBank' || node === 'terrace'))
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['woman_work_farm_s64', Number(expectRiceHarvestPlot), 3, 4, 58], tag);
              if (role === 'farmer' && state === 'work' && (node === 'paddyW' || node === 'caneBank' || node === 'terrace')) {
                if (expectRiceHarvestPlot) {
                  assert(
                    (p.key === 'harvest_busy_v12_s64' && (p.row === 0 || p.row === 1)) ||
                    (p.key === 'farmer_work_hoe_s64' && p.row === 2),
                    'autumn rice farmer should harvest: ' + tag,
                  );
                } else if (node === 'paddyW' || (node === 'terrace' && terraceRice)) {
                  assert.equal(p.key, 'farmer_work_hoe_s64', tag);
                  assert(season === 'spring' ? p.row === 1 : p.row === 0 || p.row === 1, tag);
                } else {
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['farmer_work_hoe_s64', 0, 3, 4, 58], tag);
                }
              }
              if (role === 'woman' && state === 'work' && gardenTarget)
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_garden_v15_s64', 2, 4, 4, 58], tag);
              if (role === 'grandma' && state === 'work' && gardenTarget)
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_garden_v15_s64', 3, 4, 4, 58], tag);
              if (role === 'elder' && state === 'work' && gardenTarget)
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_village_v15_s64', 0, 4, 4, 58], tag);
              if (role === 'farmer' && state === 'work' && gardenTarget)
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_village_v15_s64', 2, 4, 4, 58], tag);
              if (role === 'cadre' && state === 'work' && !node.startsWith('door_home'))
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_village_v15_s64', 1, 4, 4, 58], tag);
              if (role === 'doctor' && state === 'work' && (node === 'squareE' || node === 'door_slot_medical'))
                assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_village_v15_s64', 3, 4, 4, 58], tag);
              if (role === 'youngman') {
                assert(!['farmer_work_hoe_s64','harvest_busy_v12_s64','woman_work_farm_s64'].includes(p.key), 'youngman cross-role morph: ' + tag);
                if (state === 'work' && node === 'paddyW')
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_missing_v14_s64', 1, 4, 4, 58], tag);
              }
              if (role === 'crew') {
                assert.notEqual(p.key, 'builder_work_site_s64', 'crew cross-role morph: ' + tag);
                if (state === 'work' && (node === 'dam' || site))
                  assert.deepEqual([p.key, p.row, p.rows, p.cols, p.foot], ['villager_work_missing_v14_s64', 2, 4, 4, 58], tag);
              }
            }
          }
        }
      }
    }
  }
  // Check all 4 festival types with full art loaded: ZERO lantern-walker morphing to villager_idle_gather_s64, and winter festivals stay in winter clothes!
  for (const [festType, venue, season, famineQuiet] of [
    ['spring_festival','square','winter',false],
    ['spring_festival','square','winter',true],
    ['mid_autumn_harvest','square','autumn',false],
    ['national_day_cinema','square','winter',false],
    ['august_first','riverbank','summer',false],
  ] as const) {
    const fg = createInitialGameState();
    fg.season = season;
    fg.activeFestival = {
      type: festType, venue, eventId: famineQuiet ? 'v7_fest_1961_famine_spring_festival' : 'test_' + festType,
      timeOfDay: 'night', title: festType, activeUntilSolarTermIndex: 100, famineQuiet, herderRelievedByCadre: !famineQuiet && festType === 'spring_festival',
    };
    const fv = createVillage(fg);
    for (let tick = 0; tick < 300; tick++) {
      fv.step(0.1);
      for (const fa of fv.agents) {
        if (!fa.festivalKind) continue;
        const p = pose(fa);
        if (fa.festivalKind === 'lantern' || fa.festivalKind === 'mingle') {
          assert.notEqual(p.key, 'villager_idle_gather_s64', `festival lantern/mingle morphed to gather: ${festType}/${fa.festivalKind}/${fa.state}`);
        }
        if (season === 'winter' && ['elder','kid_cheer','cadre_shed'].includes(fa.festivalKind)) {
          assert(['villager_idle_winter_v14_s64','villager_idle_poses_v12_s64'].includes(p.key),
            `winter festival ${festType}/${fa.festivalKind} not in winter clothes: ${p.key}`);
        }
      }
    }
  }
}
for (const {key} of manifest) delete art[key];
// Also verify graceful unloaded-V14 fallback (zero cross-role/cross-season borrowing when V14 assets absent).
{
  const baseAgent = createVillage(createInitialGameState()).agents.find(a => a.role === 'farmer')!;
  for (const r of Object.keys(V14_WINTER_IDLE_SLOTS)) {
    const pWalk = pose({ ...baseAgent, role: r, season: 'winter', weatherState: 'clear', state: 'walk', node: 'square' });
    assert.equal(pWalk.key, 'villager_' + r + '_s64', 'unloaded V14 winter walk fallback borrowed wrong role: ' + pWalk.key);
    assert.equal(resolveActorSpriteKey({ ...baseAgent, role: r, season: 'winter', weatherState: 'clear', state: 'walk', node: 'square' }), 'villager_' + r + '_winter_s64');
  }
  const pRainWork = pose({ ...baseAgent, role: 'crew', season: 'summer', weatherState: 'monsoon_rain', state: 'work', node: 'dam' });
  assert.equal(pRainWork.key, 'villager_crew_s64', 'unloaded V14 rain work must not strip to builder_work_site_s64');
  assert.equal(resolveActorSpriteKey({ ...baseAgent, role: 'crew', season: 'summer', weatherState: 'monsoon_rain', state: 'work', node: 'dam' }), 'villager_winter_work_extra_v14_s64');
  const pAuntieWork = pose({ ...baseAgent, role: 'auntie', season: 'autumn', weatherState: 'clear', state: 'work', node: 'square', gathering: false });
  assert.equal(pAuntieWork.key, 'villager_auntie_s64', 'unloaded V15 auntie drying must not borrow woman_work_farm_s64');
  assert.equal(resolveActorSpriteKey({ ...baseAgent, role: 'auntie', season: 'autumn', weatherState: 'clear', state: 'work', node: 'square', gathering: false }), 'villager_work_garden_v15_s64');
  for (const [r, expectRain] of [['woman','villager_rain_woman_s64'],['carrier','villager_rain_carrier_s64'],['cadre','villager_rain_cadre_s64'],['doctor','villager_rain_doctor_s64']] as const) {
    const pRainWalk = pose({ ...baseAgent, role: r, season: 'summer', weatherState: 'monsoon_rain', state: 'walk', node: 'squareW' });
    assert.equal(pRainWalk.key, 'villager_' + r + '_s64', 'unloaded V15 rain walk fallback must stay own role: ' + pRainWalk.key);
    assert.equal(resolveActorSpriteKey({ ...baseAgent, role: r, season: 'summer', weatherState: 'monsoon_rain', state: 'walk', node: 'squareW' }), expectRain);
  }
}
const walkingSheets = manifest.filter(({key}) => sizes[key].width===512 && sizes[key].height===128 &&
  key.startsWith('villager_')).map(a=>a.key).concat('red_guard_s64','water_buffalo_s64');
assert.equal(walkingSheets.length,34);
for (const k of ['villager_elder_s64','villager_grandma_s64','villager_youngman_s64','villager_auntie_s64','villager_cadre_s64','villager_pigkeeper_s64',
  'villager_rain_woman_s64','villager_rain_carrier_s64','villager_rain_cadre_s64','villager_rain_doctor_s64',
  ...Object.keys(V14_WINTER_IDLE_SLOTS).map(r => 'villager_' + r + '_winter_s64')])
  assert(walkingSheets.includes(k), 'missing walking sheet ' + k);
for (const key of walkingSheets) assert.equal(directions.get(key)?.size,4,key+' missing walking direction');

const speechChecks = [];
for (const weatherState of ['monsoon_rain','typhoon_gust'] as const) {
  const v=createVillage({...g1966,weatherState});
  assert(!v.agents.some(a=>a.role==='guard' || a.audienceTrip));
  assert(v.agents.filter(a=>a.role==='elder').every(a=>a.state==='inside' && a.node===a.home));
}
const spot=ROAD_NODES.speechSpot, entrance=ROAD_NODES.door_hq_granary;
assert(Math.hypot(spot.x-entrance.x,spot.y-entrance.y)>=85);
assert(!pointInDryingMat(spot.x,spot.y) && !onPlazaProp(spot.x,spot.y));
for (const [year,season] of [[1966,'autumn'],[1967,'spring'],[1968,'summer']] as const) {
  for (const school of [0,3]) {
    const g={...createInitialGameState(),year,season,weatherState:'clear' as const,political:undefined};
    g.nodes.slot_education.level=school;
    g.nodes.slot_medical.level=3;
    g.nodes.slot_industry.underConstruction=true;
    g.youth.arrived=!!school;
    g.livestock.oxenHealthy=3;
    // Observe the warmup too, so an approach begun before tick 250 counts in full.
    const v=createVillage(g, undefined, 0), guards=v.agents.filter(a=>a.role==='guard');
    const boxes=buildings(g).map(b=>bounds(b,sizes));
    assert.equal(guards.length,3);
    const elders=v.agents.filter(a=>a.role==='elder');
    assert(elders.length>=2 && elders.length<=3 && elders.every(a=>a.speed>=22 && a.speed<=24));
    const running=new Map<Agent,number>(), approaching=new Map<Agent,number>();
    const departing=new Map<Agent,number>(), largest=new Map<Agent,number>();
    let diverse=0, released=0, speeches=0, samples=0, peak=0;
    const stages=new Set<string>(), groups=new Set<string>();
    for (let tick=0;tick<250+3600;tick++) {
      const speakers=guards.filter(a=>a.state==='work' && !['poster','schoolPoster'].includes(a.node));
      assert(speakers.length<=1);
      for (const guard of guards) {
        if (!speakers.includes(guard)) {
          if (running.has(guard)) {
            const elapsed=tick-running.get(guard)!;
            assert(elapsed>=160 && elapsed<=221);
            assert((largest.get(guard)??0)>=3,'speech ended without three arrivals');
            largest.delete(guard);
            speeches++;
            running.delete(guard);
          }
          continue;
        }
        const p=pose(guard);
        assert(['speechSpot','squareW'].includes(guard.node));
        assert(p.key==='red_guard_s64' && p.row===2 && p.frame>=0 && p.frame<4);
        assert(Math.hypot(p.x-entrance.x,p.y-entrance.y)>=45);
        assert(DOOR_ANCHORS.every(d=>Math.hypot(p.x-d.x,p.y-d.y)>45));
        assert(!pointInDryingMat(p.x,p.y) && !onPlazaProp(p.x,p.y));
        if (tick && !running.has(guard) && guard.timer>=16) running.set(guard,tick);
        const bound=v.agents.filter(a=>a.audienceTrip?.guard===guard && a.audienceTrip.stage!=='disperse');
        assert(bound.length<=5);
        for (const a of bound) for (const b of bound) if (a!==b) {
          const [x,y]=a.audienceTrip!.seat,[u,w]=b.audienceTrip!.seat;
          assert(Math.hypot(x-u,y-w)>=22);
        }
        const arrived=bound.filter(a=>a.audienceTrip?.stage==='listen' && (approaching.get(a)??0)>10);
        peak=Math.max(peak,arrived.length);
        if (running.has(guard)) largest.set(guard,Math.max(largest.get(guard)??0,arrived.length));
        if (arrived.length>=3 && new Set(arrived.map(a=>audienceGroup(a.role))).size>=3) diverse++;
      }
      for (const a of v.agents) {
        const t=a.audienceTrip;
        if (!t) {
          if (departing.has(a)) {
            assert(a.state==='walk' && a.path.length>0);
            released++;
            departing.delete(a);
          }
          approaching.delete(a);
          continue;
        }
        // A listener can be recruited again on the same tick the previous trip ends.
        if(t.stage==='approach' && departing.delete(a)){
          assert(a.state==='walk' && a.path.length);
          approaching.delete(a);
          released++;
        }
        stages.add(t.stage);
        assert(audienceGroup(a.role) && !a.delivery && !a.site && a.strip===undefined);
        const {x,y}=a;
        assert(!wet(x,y,g.nodes.water_canal.level,4) && !pointInDryingMat(x,y) && !onPlazaProp(x,y));
        assert(!boxes.some(b=>x>=b.l && x<=b.r && y>=b.t && y<=b.b));
        if (t.stage==='disperse') {
          if (!departing.has(a)) departing.set(a,tick);
          assert(a.state==='return' && a.path.length && tick-departing.get(a)!<50);
        } else {
          assert(speakers.includes(t.guard));
          if (t.stage==='listen') {
            const d=Math.hypot(x-t.guard.x,y-t.guard.y),p=pose(a);
            assert(d>=34 && d<=78 && y>t.guard.y);
            assert.deepEqual([x,y],t.seat);
            assert.equal(a.flip,t.guard.x<x);
            assert.equal(a.row,Number(t.guard.y<y));
            assert(p.row===a.row && p.flip===a.flip && p.frame===2 && p.lift===Number(a.breath<1.7));
            assert.equal(p.key,'villager_'+a.role+'_s64');
            groups.add(audienceGroup(a.role)!);
          }
        }
        samples++;
      }
      const prev=v.agents.map(a=>[a.x,a.y]);
      v.step(.1);
      v.agents.forEach((a,i)=>{
        if (!a.audienceTrip) return;
        const [x,y]=prev[i],d=Math.hypot(a.x-x,a.y-y);
        assert(d<=a.speed*.1+1e-6,'teleport');
        if (a.audienceTrip.stage==='approach') approaching.set(a,(approaching.get(a)??0)+d);
      });
    }
    // Drain only trips still open at the end of this sample, even if another
    // patrol starts speaking while this group is returning to the road.
    const pending=v.agents.flatMap(a=>a.audienceTrip ? [{a,trip:a.audienceTrip}] : []);
    for (let tick=0;tick<280 && pending.length;tick++) {
      v.step(.1);
      for (let i=pending.length-1;i>=0;i--) {
        const {a,trip}=pending[i];
        if (a.audienceTrip!==trip) {
          assert(a.state==='walk' && a.path.length);
          pending.splice(i,1);
        }
      }
    }
    assert.equal(pending.length,0);
    assert(speeches>=3 && diverse>0 && released>=3 && stages.size===3 && groups.has('elder') &&
      (!g.youth.arrived || groups.has('youth')),
      JSON.stringify({year,school,speeches,diverse,released,peak,groups:[...groups]}));
    speechChecks.push({year,school,speeches,diverse,released,samples,peak,groups:[...groups].join('/')});
  }
}

let stressTicks = 0;
const coverage = new Set<string>();
for (const [season, weather] of [
  ['spring','clear'], ['summer','clear'], ['autumn','clear'], ['autumn','monsoon_rain'], ['winter','clear'],
] as const) {
  const g = createInitialGameState();
  g.season = season;
  g.weatherState = weather;
  g.year = 1983;
  g.livestock.oxenHealthy = 3;
  g.youth.arrived = true;
  g.nodes.slot_industry.level = 1;
  g.nodes.slot_medical.level = 1;
  const { agents, step } = createVillage(g);
  const still = agents.map(() => 0);
  art.pigkeeper_work_v12_s64=sizes.pigkeeper_work_v12_s64 as HTMLImageElement;
  art.villager_work_missing_v14_s64=sizes.villager_work_missing_v14_s64 as HTMLImageElement;
  art.villager_winter_work_extra_v14_s64=sizes.villager_winter_work_extra_v14_s64 as HTMLImageElement;
  art.villager_rain_work_v15_s64=sizes.villager_rain_work_v15_s64 as HTMLImageElement;
  art.villager_work_garden_v15_s64=sizes.villager_work_garden_v15_s64 as HTMLImageElement;
  art.villager_work_village_v15_s64=sizes.villager_work_village_v15_s64 as HTMLImageElement;
  // Include the complete outward forage trip after warmup. Idle no longer counts as pigsty work.
  const tractors = agents.filter(a => a.role === 'tractor' && a.node);
  for (let tick = 0; tick < 1800; tick++) {
    const before = agents.map(a => [a.x,a.y,pose(a).frame]);
    step(0.1);
    stressTicks++;
    if (tractors.length === 2 && tractors[0].goal === tractors[1].goal && tractors[0].path.length && tractors[1].path.length) {
      const dist = Math.hypot(tractors[0].x - tractors[1].x, tractors[0].y - tractors[1].y);
      assert(dist >= 78, `tractors tailgating overlap in ${season} tick=${tick}: dist=${dist.toFixed(1)}`);
    }
    agents.forEach((a,i) => {
      const p = pose(a), key = resolveActorSpriteKey(a);
      const label = [season,weather,tick,a.role,a.index,a.node,a.state].join(' ');
      const moving = a.state === 'walk' || a.state === 'return';
      if (moving) assert(a.path.length > 0, label);
      const [x,y,frame] = before[i];
      const animated = !moving && p.key !== 'villager_idle_gather_s64' && frame !== p.frame;
      still[i] = p.alpha && x === a.x && y === a.y && !animated ? still[i]+1 : 0;
      assert(still[i] <= 50, label);
      if (moving) assert.equal(p.lift, a.role === 'chicken' ? Math.abs(Math.sin(p.phase))*4 : 0, label);
      assert.notEqual(p.key,'villager_idle_gather_s64',label);
      if (a.node && (a.state === 'rest' || a.state === 'work') && p.cols === 8) {
        assert.equal(p.key,'villager_'+a.role+'_s64',label);
        assert.equal(p.frame,2,label);
        assert.equal(p.lift,Number(a.breath < 1.7),label);
      }
      if (weather !== 'clear' && a.node && p.alpha) {
        const ra = rainAppearance(a.role);
        assert(Boolean(ra) && Boolean(a.rainDuty), 'non-rain-duty villager outdoors in rain: ' + label);
        assert(!pointInCoveredMat(a.x, a.y, 4) && !pointInDryingMat(a.x, a.y, 4), 'rain villager on covered/drying mat: ' + label);
        if (moving) assert.equal(key, 'villager_' + ra + '_s64', label);
      }
      if (season === 'winter' && moving) {
        if (['farmer','carrier','crew','builder','teacher'].includes(a.role)) assert.equal(key,'villager_winter_male_s64',label);
        if (['woman','doctor'].includes(a.role)) assert.equal(key,'villager_winter_female_s64',label);
        if (a.role in V14_WINTER_IDLE_SLOTS) assert.equal(key,'villager_' + a.role + '_winter_s64',label);
      }
      if (a.role === 'buffalo') {
        assert.equal(p.key,moving ? 'water_buffalo_s64' : 'water_buffalo_pasture_s64');
        assert.equal(p.cols,moving ? 8 : 4);
        assert.equal(p.foot,78);
        assert.equal(p.row,moving ? a.row : a.restPose%2);
      }
      if (a.role === 'plow') {
        assert.equal(key,'buffalo_plow_team_v8_s64');
        assert.equal(p.key,'buffalo_plow_team_s64');
        assert.equal(p.foot,82);
        assert.equal(p.flip,false);
        const [lo,hi]=fields[a.strip!].edges(a.x);
        assert(Math.abs(a.y-(lo+hi)/2)<=2,'plow departed contour');
        assert.equal(fieldAt(a.x,a.y),fields[a.strip!]);
        if (a.x !== x) assert.equal(p.row,Number(a.x < x));
      }
      coverage.add(key);
    });
  }
  delete art.pigkeeper_work_v12_s64;
  delete art.villager_work_missing_v14_s64;
  delete art.villager_winter_work_extra_v14_s64;
  delete art.villager_rain_work_v15_s64;
  delete art.villager_work_garden_v15_s64;
  delete art.villager_work_village_v15_s64;
}
for (const key of ['water_buffalo_s64','water_buffalo_pasture_s64','buffalo_plow_team_v8_s64',
  'villager_winter_male_s64','villager_winter_female_s64','villager_rain_cape_s64','carrier_work_v8_s64','villager_zhiqing_s64',
  'animal_pig_v12_s48','pigkeeper_work_v12_s64','harvest_busy_v12_s64','villager_idle_poses_v12_s64',
  'villager_grandma_s64','villager_youngman_s64','villager_auntie_s64','villager_cadre_s64','villager_pigkeeper_s64',
  'villager_work_missing_v14_s64','villager_winter_work_extra_v14_s64','villager_idle_winter_v14_s64',
  'villager_rain_woman_s64','villager_rain_carrier_s64','villager_rain_cadre_s64','villager_rain_doctor_s64',
  'villager_idle_rain_v15_s64','villager_rain_work_v15_s64','villager_work_garden_v15_s64','villager_work_village_v15_s64',
  ...Object.keys(V14_WINTER_IDLE_SLOTS).map(r => 'villager_' + r + '_winter_s64')])
  assert(coverage.has(key),key);

// Verify Stage 3 human crowd scaling (40-50 normal/winter, 55-65 busy farming with 25-35 active field workers across all 4 teams).
const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
for (const built of [false, true]) {
  const g = createInitialGameState();
  g.weatherState = 'clear';
  for (const id of ids) if (id.startsWith('slot_')) g.nodes[id].level = Number(built);
  const trees = scenery({ ...g, season: 'autumn' }).trees;
  assert(trees.length > 0);
  for (const season of seasons) {
    const layout = scenery({ ...g, season }).trees;
    assert.deepEqual(layout.map(t => [t.x,t.y]), trees.map(t => [t.x,t.y]), `autumn → ${season} tree positions, built=${built}`);
    assert.deepEqual(layout.map(t => t.key.split('_')[1]), trees.map(t => t.key.split('_')[1]), `${season} tree species`);
  }
}
const crowdReport: Record<string, { humans: number; fieldWorkers: number; dedicated: number; pigs: number }> = {};
for (const [label, season, weatherState, builtAll, year, job] of [
  ['fresh_winter', 'winter', 'clear', false],
  ['built_winter', 'winter', 'clear', true],
  ['fresh_rain', 'summer', 'monsoon_rain', false],
  ['fresh_spring', 'spring', 'clear', false],
  ['fresh_autumn', 'autumn', 'clear', false],
  ['built_summer', 'summer', 'clear', true, 1972],
  ['built_autumn_1972', 'autumn', 'clear', true, 1972],
  ['built_autumn', 'autumn', 'clear', true],
  ['1966_autumn_CR', 'autumn', 'clear', true, 1966, 'water_canal'],
  ['1966_aut_CR_job_ind', 'autumn', 'clear', true, 1966, 'slot_industry'],
  ['1967_spring_CR', 'spring', 'clear', true, 1967],
  ['1967_autumn_CR', 'autumn', 'clear', true, 1967],
  ['1976_autumn_mourn', 'autumn', 'clear', true, 1976],
  ['1972_winter_built_job', 'winter', 'clear', true, 1972, 'water_canal'],
  ['1981_aut_farmjob_t3', 'autumn', 'clear', true, 1981, 'team3_terrace'],
  ['1972_aut_farmjob_t4', 'autumn', 'clear', true, 1972, 'team4_forestry'],
  ['1955_aut_farmjob_t4', 'autumn', 'clear', false, 1955, 'team4_forestry'],
] as const) {
  const g = createInitialGameState();
  g.season = season;
  g.weatherState = weatherState;
  g.year = year ?? (builtAll ? 1981 : 1955);
  if (year) g.political = undefined;
  if (year === 1976) {
    g.solarTermIndex = 458;
    g.storyFlags.mao_passing_1976_announced=true;
    assert(eraFlags(g).mourning);
  }
  if (year === 1966 || year === 1967) assert(eraFlags(g).guards);
  if (job) g.nodes[job].underConstruction = true;
  if (builtAll) {
    g.youth.arrived = true;
    for (const id of ids) if (id.startsWith('slot_')) g.nodes[id].level = 1;
  }
  const v = createVillage(g);
  const humans = v.agents.filter(isHumanAgent).length;
  const fieldWorkers = v.agents.filter(isFieldWorker).length;
  const dedicated = v.agents.filter(a => a.fieldWorker).length;
  if (job) assert(v.agents.some(a => a.role === 'crew' && a.site), label);
  const pigs = v.agents.filter(a => a.role === 'pig').length;
  assert.equal(pigs, 5, label + ' must have 5 pigs');
  assert.equal(v.agents.filter(a => a.role === 'pigkeeper').length, 1, label + ' must have 1 pigkeeper');
  if (season === 'winter' || weatherState !== 'clear') {
    assert(humans >= 40 && humans <= 50, `${label} normal humans=${humans} not in [40,50]`);
  } else {
    assert(humans >= 72 && humans <= 86, `${label} busy humans=${humans} not in [72,86]`);
    assert(fieldWorkers >= 36 && fieldWorkers <= 48, `${label} fieldWorkers=${fieldWorkers} not in [36,48]`);
    assert(dedicated >= 36 && dedicated <= 40, `${label} dedicated=${dedicated}`);
    const activeNodes = new Set(v.agents.filter(a => a.fieldWorker).flatMap(a => [a.node, a.goal]));
    assert(activeNodes.has('paddyW') || activeNodes.has('paddyE'), label + ' team1 missing');
    assert(activeNodes.has('slope') || activeNodes.has('slopeBank'), label + ' team2 missing');
    assert(activeNodes.has('terrace'), label + ' team3 missing');
    assert(activeNodes.has('caneBank'), label + ' team4 missing');
    // Sustained live-ticking guard: verify activeFieldWorkers stays in [36, 48] across 2,400 ticks,
    // carriers stay free to haul HQ/deliveries/canal even in CR/mourning, and pigkeeper is never diverted off forage!
    const freeCarriers = v.agents.filter(a => a.role === 'carrier' && !a.fieldWorker);
    assert(freeCarriers.length >= 3, `${label} freeCarriers=${freeCarriers.length} < 3`);
    if (eraFlags(g).assembly) assert.equal(v.agents.filter(a => a.role === 'audience').length, 11, `${label} audience`);
    for(const a of v.agents) if(a.role==='audience') assert(activeMats(g).every(m=>a.y+8<m.y),label+' audience on grain');
    if (eraFlags(g).mourning) assert.equal(v.agents.filter(a => a.role === 'mourner').length, 9, `${label} mourner`);
    const pkAllowed = new Set(['pigsty', 'slope', 'slopeBank', 'caneBank', 'forestry']);
    let minFw = fieldWorkers, maxFw = fieldWorkers, carHqOrDeliv = 0, carDeliv = 0, carCanal = 0;
    for (let tick = 0; tick < 2400; tick++) {
      v.step(0.1);
      const fw = v.agents.filter(isFieldWorker).length;
      if (fw < minFw) minFw = fw;
      if (fw > maxFw) maxFw = fw;
      assert(fw >= 36 && fw <= 48, `${label} sustained tick=${tick} fieldWorkers=${fw} not in [36,48]`);
      for (const c of freeCarriers) {
        if (c.node === 'door_hq_granary' || c.delivery) carHqOrDeliv++;
        if (c.delivery) carDeliv++;
        if (c.node === 'canal' || c.goal === 'canal') carCanal++;
      }
      const pk = v.agents.find(a => a.role === 'pigkeeper')!;
      assert(pkAllowed.has(pk.goal) || pk.goal === pk.home, `${label} pigkeeper diverted to ${pk.goal}`);
    }
    assert(carHqOrDeliv > 0, `${label} free carriers starved of HQ/delivery runs`);
    if (job) assert(carDeliv > 0, `${label} free carriers made 0 deliveries for ${job}`);
    assert(carCanal > 0, `${label} free carriers starved of canal runs`);
    crowdReport[label] = { humans, fieldWorkers: maxFw, dedicated, pigs };
  }
  if (!crowdReport[label]) crowdReport[label] = { humans, fieldWorkers, dedicated, pigs };
}
// V15 Real In-Field Occupancy, Full-Width Reach & Vegetable Garden Tending Hard Gate!
const v15FieldMetrics: Record<string, { avgTotal: number; t1: number; t2: number; t3: number; t4: number; avgGarden: number; farPaddyW: boolean; farPaddyE: boolean; farTerrace: boolean }> = {};
for (const season of ['spring', 'summer', 'autumn'] as const) {
  const g = createInitialGameState();
  g.season = season; g.weatherState = 'clear'; g.year = 1972;
  g.youth.arrived = true;
  for (const id of ids) if (id.startsWith('slot_')) g.nodes[id].level = 1;
  const v = createVillage(g);
  let totalIn = 0, t1 = 0, t2 = 0, t3 = 0, t4 = 0, gardenSum = 0;
  let farPaddyW = false, farPaddyE = false, farTerrace = false;
  let autumnRiceHarvestFrames = 0;
  const ticks = 1200;
  for (const { key } of manifest) art[key] = sizes[key] as HTMLImageElement;
  for (let tick = 0; tick < ticks; tick++) {
    v.step(0.1);
    for (const a of v.agents) {
      if (!isHumanAgent(a)) continue;
      if (a.gardenTarget) gardenSum++;
      const f = fieldAt(a.x, a.y);
      if (!f) continue;
      const p = pose(a);
      const isRiceHarvestPose =
        (p.key === 'villager_work_missing_v14_s64' && p.row === 0) ||
        p.key === 'harvest_busy_v12_s64' ||
        (p.key === 'woman_work_farm_s64' && p.row === 1) ||
        (p.key === 'farmer_work_hoe_s64' && p.row === 2);
      const fieldHasRipeRice =
        season === 'autumn' &&
        (f.id === 'team1_valley' || f.id === 'team2_slope' || (f.id === 'team3_terrace' && g.nodes.team3_terrace.level >= 2));
      if (!fieldHasRipeRice) {
        assert(!isRiceHarvestPose, `live ${season} ${f.id} illegal rice harvest pose: ${a.role} -> ${p.key}[r${p.row}]`);
      } else if (isRiceHarvestPose) {
        autumnRiceHarvestFrames++;
      }
      totalIn++;
      if (f.id === 'team1_valley') {
        t1++;
        if (a.x < 850) farPaddyW = true;
        if (a.x > 3150) farPaddyE = true;
      } else if (f.id === 'team2_slope') t2++;
      else if (f.id === 'team3_terrace') {
        t3++;
        if (a.x > 3250) farTerrace = true;
      } else if (f.id === 'team4_forestry') t4++;
    }
  }
  for (const { key } of manifest) delete art[key];
  if (season === 'autumn') assert(autumnRiceHarvestFrames >= 500, `autumn rice harvest animations too sparse: ${autumnRiceHarvestFrames}`);
  const m = {
    avgTotal: +(totalIn / ticks).toFixed(2),
    t1: +(t1 / ticks).toFixed(2),
    t2: +(t2 / ticks).toFixed(2),
    t3: +(t3 / ticks).toFixed(2),
    t4: +(t4 / ticks).toFixed(2),
    avgGarden: +(gardenSum / ticks).toFixed(2),
    farPaddyW, farPaddyE, farTerrace,
  };
  assert(m.avgTotal >= 24, `${season} avg in-field ${m.avgTotal} < 24`);
  assert(m.t1 >= 10 && m.t3 >= 5.5 && m.t2 >= 3.5 && m.t4 >= 3.0, `${season} team occupancy low: ${JSON.stringify(m)}`);
  assert(farPaddyW && farPaddyE && farTerrace, `${season} far field width not covered: ${JSON.stringify(m)}`);
  assert(m.avgGarden >= 1.0, `${season} vegetable garden tending too rare: ${m.avgGarden}`);
  v15FieldMetrics[season] = m;
}
// V15 Rain Active Outdoor Headcount Gate (monsoon_rain 13-18, typhoon_gust 10-14, 0 unequipped roles outdoors).
const v15RainMetrics: Record<string, { avgVisible: number; minVisible: number; maxVisible: number; appearances: string[] }> = {};
for (const weather of ['monsoon_rain', 'typhoon_gust'] as const) {
  const g = createInitialGameState();
  g.season = 'summer'; g.weatherState = weather; g.year = 1972; g.youth.arrived = true;
  for (const id of ids) if (id.startsWith('slot_')) g.nodes[id].level = 1;
  const v = createVillage(g);
  let sumVis = 0, minVis = 999, maxVis = 0;
  const apps = new Set<string>();
  const ticks = 1200;
  for (let tick = 0; tick < ticks; tick++) {
    v.step(0.1);
    let vis = 0;
    for (const a of v.agents) {
      if (!isHumanAgent(a)) continue;
      const p = pose(a);
      if (p.alpha > 0) {
        vis++;
        const ra = rainAppearance(a.role);
        assert(Boolean(ra) && Boolean(a.rainDuty), `${weather} unequipped villager outdoors: ${a.role}`);
        apps.add(ra!);
      }
    }
    sumVis += vis;
    if (vis < minVis) minVis = vis;
    if (vis > maxVis) maxVis = vis;
  }
  const avgVisible = +(sumVis / ticks).toFixed(2);
  const [lo, hi] = weather === 'monsoon_rain' ? [13, 18] : [10, 14];
  assert(avgVisible >= lo && avgVisible <= hi, `${weather} avg outdoor rain humans=${avgVisible} not in [${lo},${hi}]`);
  assert.equal(apps.size, 5, `${weather} must show all 5 rain gear appearances, got ${[...apps]}`);
  v15RainMetrics[weather] = { avgVisible, minVisible: minVis, maxVisible: maxVis, appearances: [...apps].sort() };
}

const scenarios = [
  'unbuilt',
  'paused',
  'spring',
  'summer',
  'autumn',
  'winter',
  'monsoon_rain',
  'typhoon_gust',
  ...ids,
];
const states = new Set<string>(),
  roles = new Set<string>();
let autumnFeet = 0,
  tending = 0;
let crossings = 0,
  siteVisits = 0;
for (const scenario of scenarios) {
  const g = createInitialGameState();
  const job = ids.find((id) => id === scenario);
  g.season = seasons.find((s) => s === scenario) ?? 'spring';
  const rain = scenario === 'monsoon_rain' || scenario === 'typhoon_gust';
  if (rain) g.weatherState = scenario;
  g.industrialEra = 3;
  g.machinery.handTractors = 2;
  g.livestock.oxenHealthy = 3;
  g.youth.arrived = true;
  g.nodes.water_canal.level = 3;
  g.currentPlan.reservePoolRatio = scenario === 'spring' ? 5 : 0;
  g.nodes.water_canal.durability = scenario === 'autumn' ? 84 : 100;
  for (const id of ids) {
    if (id.startsWith('slot_')) g.nodes[id].level = scenario === 'unbuilt' ? 0 : 1;
    g.nodes[id].underConstruction = id === job;
  }
  g.nodes.slot_education.pausedForDoubleRush = scenario === 'paused';
  const mud = plowing(g);
  const { agents, step } = createVillage(g);
  const count = (role: string) => agents.filter((a) => a.role === role).length;
  assert.equal(count('crew'), job || rain ? 4 : ['winter', 'spring', 'autumn'].includes(scenario) ? 2 : 0);
  assert.equal(count('teacher'), Number(scenario !== 'unbuilt' && job !== 'slot_education'));
  assert.equal(count('doctor'), Number(scenario !== 'unbuilt' && job !== 'slot_medical'));
  assert.equal(count('tractor'), rain ? 0 : g.season === 'spring' ? 1 : 2);
  assert.equal(count('plow'), !rain && g.season === 'spring' ? 2 : 0);
  assert.equal(count('pig'), 5);
  assert.equal(count('pigkeeper'), 1);
  assert(count('buffalo') >= 1 && count('herdboy') === (rain ? 0 : count('buffalo')));

  const visited = new Set<string>(),
    workers = new Set<number>(),
    calls = new Set<string>();
  const supplied = new Set<number>();
  let indoors = 0,
    casual = 0,
    exits = 0,
    nonDutyRainExits = 0;
  const boxes = buildings(g).map((a) => ({ ...bounds(a, sizes), key: a.key }));
  for (let tick = 0; tick < (job ? 2200 : 3200); tick++) {
    for (const a of agents) {
      const { x, y, key, frame, row, cols, rows, alpha } = pose(a);
      const fail = (why: string) => {
        throw Error([scenario, tick, a.role, a.index, a.node, a.goal, a.state, x, y, why].join(' '));
      };
      if (!(x > 0 && x < WORLD_W && y > 0 && y < WORLD_H)) fail('bounds');
      if (g.season === 'autumn') {
        autumnFeet++;
        const onOwnMat = drying(a) && (a.state === 'work' || a.back.length > 0 || a.state === 'return');
        if (onOwnMat) {
          if (a.state === 'work') {
            assert(pointInDryingMat(x, y, -4), [scenario, tick, a.role, x, y, 'worker must stand ON grain mat'].join(' '));
            assert(a.role === 'woman' || a.role === 'auntie');
            if (a.role === 'woman') {
              assert.equal(key, 'woman_work_farm_s64');
              assert.equal(row, 2);
            } else {
              assert.equal(resolveActorSpriteKey(a), 'villager_work_garden_v15_s64');
              assert.notEqual(resolveActorSpriteKey(a), 'villager_work_missing_v14_s64');
              assert.notEqual(key, 'woman_work_farm_s64');
            }
            tending++;
          }
        } else {
          assert(!pointInDryingMat(x, y), [scenario, tick, a.role, x, y, 'grain'].join(' '));
        }
      }
      if (a.role === 'pig') {
        assert(pointInPigstyPen(x, y, 2), [scenario, tick, 'pig escaped pen', x, y].join(' '));
      }
      if (!sizes[key] || frame >= cols || row >= rows || alpha < 0 || alpha > 1) fail('pose');
      // Agricultural realism: pasture buffalo NEVER enter crop fields; summer/autumn tractors NEVER enter crop fields!
      if (a.role === 'buffalo' || a.role === 'herdboy') {
        assert(!fieldAt(x, y), 'pasture animal in crop field');
        assert(x >= meadow.left - 25 && x <= meadow.right + 25 && y >= meadow.top - 25 && y <= meadow.bottom + 25);
      }
      if (a.role === 'tractor' && g.season !== 'spring') {
        assert(!fieldAt(x, y), 'non-spring tractor trampling crops');
      }
      if ((a.role === 'plow' || (a.role === 'tractor' && g.season === 'spring')) && fieldAt(x, y)) {
        assert(mud.has(fieldAt(x, y)!), 'spring plow/tractor on planted field');
      }
      if (a.role === 'swim') {
        if (!(y > north(x) && y < south(x))) fail('stranded');
      } else if (wet(x, y, g.nodes.water_canal.level)) {
        if (!a.node || !nearPath(x, y, deck, 0.001)) fail('water');
        crossings++;
      }
      for (const b of boxes)
        if (x >= b.l && x < b.r && y >= b.b - 65 && y <= b.b) {
          if (!DOOR_ANCHORS.some((d) => Math.hypot(x - d.x, y - d.y) < 42)) fail(b.key);
        }
      if (
        a.node &&
        g.season === 'winter' &&
        ['team1_valley', 'team2_slope'].includes(fieldAt(x, y)?.id ?? '')
      )
        fail('winter wading');
      if (a.state === 'inside' || a.state === 'work') visited.add(a.role + '/' + a.node);
      if (a.node && !['crew', 'builder', 'tractor', 'guard'].includes(a.role)) {
        casual++;
        if (a.state === 'inside') indoors++;
      }
      if (a.state === 'exit' && a.timer === 0.5) {
        exits++;
        if (rain && !a.rainDuty) nonDutyRainExits++;
      }
      if (
        job &&
        a.node === 'door_hq_granary' &&
        a.state === 'inside' &&
        a.trips > 0 &&
        (a.role === 'crew' || a.role === 'builder')
      )
        supplied.add(a.index);
      if (a.role === 'doctor' && a.state === 'inside' && a.node.startsWith('door_home')) calls.add(a.node);
      if (a.site && a.state === 'work') workers.add(a.index);
      states.add(a.state);
      roles.add(a.role);
      samples++;
    }
    step(0.1);
  }
  if (rain) assert.equal(nonDutyRainExits, 0, scenario + ' non-duty rain exit');
  else assert(exits > 0, scenario);
  if (job) {
    assert.equal(workers.size, 5, scenario);
    assert.equal(supplied.size, 5, scenario);
    siteVisits++;
  }
  if (scenario === 'spring') {
    assert(calls.size >= 2);
    assert(visited.has('teacher/door_slot_education'));
    assert(visited.has('child_boy/door_slot_education'));
  }
  if (scenario === 'paused' || scenario === 'unbuilt') {
    assert(!visited.has('child_boy/door_slot_education') && !visited.has('child_girl/door_slot_education'));
    assert(visited.has('child_boy/paddyW') && visited.has('child_girl/slopeBank'));
  }
  if (rain) {
    assert(visited.has('crew/dam') && visited.has('crew/canal') && visited.has('crew/levee'));
    assert(indoors / casual >= 0.55, scenario + ' shelter ' + indoors / casual);
  }
  if (scenario === 'autumn') assert(visited.has('carrier/caneBank') && visited.has('farmer/square') && visited.has('pigkeeper/pigsty'));
  if (scenario === 'winter') assert((visited.has('builder/terrace') || visited.has('crew/terrace')) && visited.has('pigkeeper/pigsty'));
  if (scenario === 'summer')
    for (const n of ['paddyW', 'paddyE', 'slopeBank', 'terrace']) assert(visited.has('farmer/' + n));
}
assert(crossings > 0 && states.size === 7);
assert(autumnFeet > 0 && tending >= 1000 && DRYING_MATS.length >= 6, `tending=${tending}`);
console.log({
  audited, pairChecks, wireSamples, grassChecked, gridCases, mats:DRYING_MATS.length, world:[WORLD_W,WORLD_H],
  speechChecks, v11:assets11.length, v12:assets12.length, v14:assets14.length, v15:assets15.length, puddles:RAIN_PUDDLES.length, crowdReport, v15FieldMetrics, v15RainMetrics, houseStyles:new Set(houses.map(h=>h.key)).size,
  stressTicks, facingSteps, walkingSheets: walkingSheets.length, missingV8, missingV9, festivalChecks,
  autumnFeet,
  tending,
  stones: stones.length,
  assets: manifest.length,
  fields: fields.length,
  scenarios: scenarios.length,
  roles: roles.size,
  crossings,
  siteVisits,
  clearance,
  cropChecks,
  samples,
  placements,
  visited: seen.size,
  nodes: Object.keys(ROAD_NODES).length,
  edges: ROAD_EDGES.length,
  roadSamples,
  doors: DOOR_ANCHORS.length,
});
