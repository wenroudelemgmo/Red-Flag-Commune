import { existsSync, readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createInitialGameState, endFestivalScene, enterTerm, resolveEventChoice, stepSolarTerm } from '../engine';
import { V7_FESTIVAL_EVENTS } from '../data/v7DailyAndFestivalEvents';
import { art, manifest, type Sizes } from './isoSprites';
import { audienceGroup, createVillage, onPlazaProp, pose, resolveActorSpriteKey, shortestPath, type Agent } from './isoEntities';
import {
  buildings,
  basin,
  shed,
  meadow,
  RIVERBANK_FESTIVAL,
  basinOutflow,
  plowing,
  eraFlags,
  pointInDryingMat,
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
import { crops, scenery, getMapAnchor, hitIsoNode, grassPositions, onBridgeDeck } from './isoRenderer';
import { boat } from './water';
import { stones } from './ground';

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
assert.equal(manifest.filter((a) => a.url.includes('pixel_v7')).length, 13);
assert.equal(manifest.filter((a) => a.url.includes('pixel_v8')).length, 10);
assert.deepEqual(manifest.filter(a => a.url.includes('pixel_v9')).map(a => a.key),
  ['festival_night_props_v9','festival_crowd_v9_s64']);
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
assert.deepEqual([WORLD_W, WORLD_H], [3600, 2200]);
assert(new Set(houses.map((a) => a.key)).size >= 13);
assert(!houses.some(a => a.key === 'house_stilt_v5'));
const centre = houses.filter(h=>Math.abs(h.x-1800)<=700);
assert.equal(new Set(centre.map(h=>h.key)).size,centre.length);
for (const a of houses) for (const b of houses) if (a!==b && a.key===b.key)
  assert(Math.hypot(a.x-b.x,a.y-b.y)>1000,a.key+' repeated nearby');
assert.equal(DRYING_MATS.length,8);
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
    const barn=bounds(shed,sizes);
    assert(x<barn.l || x>=barn.r || y<barn.b-65 || y>barn.b,e.from+' crosses cattle shed');
    assert(!pointInDryingMat(x, y, e.width / 2), 'road on grain ' + e.from);
    if (deck) {
      assert(Math.abs(x - bridge.x) < 145 && y > bridge.y - 170 && y < bridge.y);
      return;
    }
    for (const level of [1, 2, 3])
      assert(!wet(x, y, level, e.width / 2), e.from + ' to ' + e.to + ' ' + x + ',' + y);
    roadSamples++;
  });
}

assert.equal(boat(0).x, -110);
assert.equal(boat(100).x, 1790);
assert.equal(boat(206).x, WORLD_W + 140);
assert(boat(209).x < 0);
for (let i = 0; i <= 2060; i++) {
  const { x, y } = boat(i / 10);
  assert(y > north(x) + 30 && y < south(x) - 30);
}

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
assert(grassPositions(createInitialGameState()).length >= 1200);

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
for (const e of ROAD_EDGES.filter((e) => e.from.startsWith('door_home'))) {
  const bend = Math.abs(e.via![0][0] - (ROAD_NODES[e.from].x + ROAD_NODES[e.to].x) / 2);
  assert(bend >= 6 && bend <= 14);
}
const deck = shortestPath('NE', 'SW');
deck.unshift([ROAD_NODES.NE.x, ROAD_NODES.NE.y]);
walk(deck, (x,y) => assert(onBridgeDeck(x,y)));
assert(!onBridgeDeck(bridge.x, bridge.y - 12));
assert(!onBridgeDeck(bridge.x, bridge.y - 160));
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
assert(eraFlags(g1966).guards && eraFlags(g1966).posters && eraFlags(g1966).assembly);
assert(createVillage(g1966).agents.some((a) => a.role === 'guard'));
const g1976 = { ...createInitialGameState(), year: 1976, season: 'autumn' as const, solarTermIndex: 458, political: undefined };
assert(eraFlags(g1976).mourning);
const mourners = createVillage(g1976).agents.filter(a => a.role === 'mourner');
assert(mourners.length > 0);
for (const a of mourners) {
  assert.equal(resolveActorSpriteKey(a), 'villager_mourning_s64');
  assert.equal(pose(a).key, 'villager_idle_gather_s64');
  assert.equal(pose(a).lift, 0);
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
      assert(!p.flip && p.row === Number(dx<0) && !dy,label);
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
const festivalChecks: Record<string, number> = {};
const crowdKey = 'festival_crowd_v9_s64';
const animals = new Set(['chick','chicken','cat','dog','duck','swim','buffalo']);
for (const [suffix,year,season,total,lights,cadres] of [
  ['1958_spring_festival',1957,'winter',31,9,2],
  ['1958_august_first',1958,'summer',28,5,0],
  ['1961_famine_spring_festival',1960,'winter',25,3,3],
  ['1964_spring_song',1963,'winter',29,9,0],
  ['1969_mid_autumn',1969,'autumn',28,4,0],
  ['1975_open_air_cinema',1974,'winter',29,3,0],
] as const) {
  const event = V7_FESTIVAL_EVENTS.find(e => e.id === 'v7_fest_'+suffix)!;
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
  assert.equal(flags.festivalVenue,year === 1958 ? 'riverbank' : 'square');
  assert(!eraFlags({...g1976,activeFestival:g.activeFestival}).festival);
  if (year === 1958) {
    const spring = {...g,season:'spring' as const,year:1967,political:undefined};
    assert(eraFlags(spring).guards && plowing(spring).size > 0);
    assert(createVillage(spring).agents.every(a => a.festivalKind || animals.has(a.role)));
  }
  const village = createVillage(g);
  const people = village.agents.filter(a => !animals.has(a.role));
  assert.equal(people.length,total,event.id);
  assert(people.every(a => a.festivalKind && a.role === (a.mingleBox ? 'festival_mingle' : 'festival_static')));
  assert.equal(people.filter(a => pose(a).carriesLantern).length,lights);
  const byKind = (kind: string) => people.filter(a => a.festivalKind === kind);
  assert.equal(byKind('cadre_shed').length,cadres);
  for (const kind of ['gong','drum']) assert.equal(byKind(kind).length,Number(year === 1957 || year === 1963));
  if (year === 1958) {
    assert.equal(byKind('militia').length,6);
    assert(byKind('militia').every(a => pose(a).key === 'villager_youth_s64' && pose(a).frame === 2));
    assert.equal(byKind('elder').length,4);
    assert.equal(byKind('kid_cheer').length,4);
    assert.equal(byKind('tea').length,1);
  }
  if (year === 1974) {
    for (const y of [1198,1228,1258,1332]) assert.equal(people.filter(a => a.y === y).length,7);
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
      assert(!boxes.some(b => x>=b.l && x<=b.r && y>=b.t && y<=b.b),label);
      if (a.festivalKind === 'cadre_shed') assert(x>=2338 && x<=2410 && y>=1614 && y<=1634,label);
      else if (year === 1958) {
        const b = RIVERBANK_FESTIVAL;
        assert(x>=b.left && x<=b.right && y>=b.top && y<=b.bottom,label);
        assert(x>=1958 && x<=2272 && y>=1568 && y<=1640,label);
      } else assert(x>=1545 && x<=2045 && y>=1150 && y<=1345,label);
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
        assert(x<1775 || x>1828 || y<1278 || y>1316,label);
      }
    });
  }
  if (year===1958) assert.deepEqual(frames,new Set([0,1,2]));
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
  const original = fields[7].edges;
  try {
    fields[7].edges = x => [north(x)+20,north(x)+40];
    village.step(0.1);
  } finally {
    fields[7].edges = original;
  }
  assert.equal(a.state,'rest');
  assert(a.timer >= 2 && a.timer <= 3.5);
  assert.equal(pose(a).key,'villager_farmer_s64');
  assert.equal(pose(a).frame,2);
  for (const [role,season,weatherState,expected] of [
    ['farmer','winter','clear','villager_winter_male_s64'],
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
  for (let tick=0; tick<1600; tick++) stepFacing(v,.1);
  const a = v.agents.find(a => a.role==='dog')!;
  for (const [dx,dy] of [[-9,0],[9,0],[0,-9],[0,9],[-.001,-9],[9,-.001]]) {
    Object.assign(a,{state:'walk',path:[[a.x+dx,a.y+dy]],flip:dx>=0,row:Number(dy>=0)});
    stepFacing(v,1/60);
  }
}
for (const {key} of manifest) delete art[key];
const walkingSheets = manifest.filter(({key}) => sizes[key].width===512 && sizes[key].height===128 &&
  key.startsWith('villager_')).map(a=>a.key).concat('red_guard_s64','water_buffalo_s64');
assert.equal(walkingSheets.length,16);
assert(walkingSheets.includes('villager_elder_s64'));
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
    const v=createVillage(g), guards=v.agents.filter(a=>a.role==='guard');
    const boxes=buildings(g).map(b=>bounds(b,sizes));
    assert.equal(guards.length,3);
    const elders=v.agents.filter(a=>a.role==='elder');
    assert(elders.length>=2 && elders.length<=3 && elders.every(a=>a.speed>=22 && a.speed<=24));
    const running=new Map<Agent,number>(), approaching=new Map<Agent,number>();
    const departing=new Map<Agent,number>(), largest=new Map<Agent,number>();
    let diverse=0, released=0, speeches=0, samples=0, peak=0;
    const stages=new Set<string>(), groups=new Set<string>();
    for (let tick=0;tick<3600;tick++) {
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
  const { agents, step } = createVillage(g);
  const still = agents.map(() => 0);
  for (let tick = 0; tick < 600; tick++) {
    const before = agents.map(a => [a.x,a.y,pose(a).frame]);
    step(0.1);
    stressTicks++;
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
        assert(['builder','crew'].includes(a.role) && a.node !== 'square', label);
        if (moving) assert.equal(key,'villager_rain_cape_s64',label);
      }
      if (season === 'winter' && moving) {
        if (['farmer','carrier','crew','builder'].includes(a.role)) assert.equal(key,'villager_winter_male_s64',label);
        if (['woman','doctor','teacher'].includes(a.role)) assert.equal(key,'villager_winter_female_s64',label);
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
        assert.equal(a.y,y);
        assert.equal(fieldAt(a.x,a.y),fields[a.strip!]);
        if (a.x !== x) assert.equal(p.row,Number(a.x < x));
      }
      coverage.add(key);
    });
  }
}
for (const key of ['water_buffalo_s64','water_buffalo_pasture_s64','buffalo_plow_team_v8_s64',
  'villager_winter_male_s64','villager_winter_female_s64','villager_rain_cape_s64','carrier_work_v8_s64','villager_zhiqing_s64'])
  assert(coverage.has(key),key);

const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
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
  assert.equal(count('crew'), job ? 4 : rain || ['winter', 'spring', 'autumn'].includes(scenario) ? 2 : 0);
  assert.equal(count('teacher'), Number(scenario !== 'unbuilt' && job !== 'slot_education'));
  assert.equal(count('doctor'), Number(scenario !== 'unbuilt' && job !== 'slot_medical'));
  assert.equal(count('tractor'), rain ? 0 : g.season === 'spring' ? 1 : 2);
  assert.equal(count('plow'), !rain && g.season === 'spring' ? 2 : 0);
  assert(count('buffalo') >= 1 && count('herdboy') === (rain ? 0 : count('buffalo')));

  const visited = new Set<string>(),
    workers = new Set<number>(),
    calls = new Set<string>();
  const supplied = new Set<number>();
  let indoors = 0,
    casual = 0,
    exits = 0;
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
        assert(!pointInDryingMat(x, y), [scenario, tick, a.role, x, y, 'grain'].join(' '));
        if (a.node === 'square' && ['farmer','woman'].includes(a.role) && a.state === 'work') {
          assert(pointInDryingMat(x, y, 16));
          assert.equal(key,'woman_work_farm_s64');
          assert.equal(row,2);
          tending++;
        }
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
        if (b.key !== 'cattle_shed_v7' && x >= b.l && x < b.r && y >= b.b - 65 && y <= b.b) {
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
      if (a.state === 'exit' && a.timer === 0.5) exits++;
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
  if (rain) assert.equal(exits, 0, scenario);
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
    assert(indoors / casual > 0.7, scenario + ' shelter ' + indoors / casual);
  }
  if (scenario === 'autumn') assert(visited.has('carrier/caneBank') && visited.has('farmer/square'));
  if (scenario === 'winter') assert(visited.has('builder/terrace') || visited.has('crew/terrace'));
  if (scenario === 'summer')
    for (const n of ['paddyW', 'paddyE', 'slopeBank', 'terrace']) assert(visited.has('farmer/' + n));
}
assert(crossings > 0 && states.size === 7);
assert(autumnFeet > 0 && tending > 0 && DRYING_MATS.length >= 6);
console.log({
  speechChecks, v11:assets11.length, houseStyles:new Set(houses.map(h=>h.key)).size,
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
