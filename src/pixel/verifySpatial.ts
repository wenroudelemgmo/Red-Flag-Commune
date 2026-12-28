import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../engine';
import { manifest, type Sizes } from './isoSprites';
import { routes, pose } from './isoEntities';
import {
  buildings,
  bounds,
  assertCrossing,
  brook,
  north,
  south,
  fields,
  channel,
  slots,
  isNodeVisibleOnMap,
  WORLD_W,
  WORLD_H,
} from './isoWorld';
import type { MapNodeId } from '../engine/types';
const sizes: Sizes = {};
for (const { key, url } of manifest) {
  const png = readFileSync('public' + url);
  sizes[key] = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
assert.equal(Object.keys(sizes).length, 45);
assertCrossing(sizes);
const [mouthX, mouthY] = brook[brook.length - 1];
assert(mouthY > north(mouthX) && mouthY + 25 < south(mouthX));
for (const [x, y] of brook) assert(y + 25 < south(x));
for (let x = 0; x < WORLD_W; x++) {
  assert(south(x) - north(x) >= 140 && south(x) - north(x) <= 190);
  let last = -1;
  for (const [a, b] of fields
    .filter((f) => x >= f.left && x <= f.right)
    .map((f) => f.edges(x))
    .sort(([a], [b]) => a - b)) {
    assert(a > last && b < WORLD_H && (b < north(x) || a > south(x)), JSON.stringify({ x, last, a, b }));
    last = b;
  }
}
let samples = 0;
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
      assert(b < north(x), key + ' river ' + x);
      for (const f of fields)
        if (x >= f.left && x <= f.right) {
          const [u, v] = f.edges(x);
          assert(b < u || t > v, key + ' ' + x + ' ' + f.id);
        }
    }
  const paths = routes(g);
  assert.equal(paths.filter((p) => p.key.startsWith('hand')).length, 2);
  g.disposalAct5.landSplitSigned = true;
  assert(!routes(g).some((p) => p.key.startsWith('hand')));
  for (const route of paths) {
    const check = (x: number, y: number) => {
      const label = route.key + ' ' + x + ',' + y;
      assert(x > 0 && x < WORLD_W && y > 0 && y < WORLD_H && (y < north(x) || y > south(x)), label);
      // A horizontal clearance alone misses the almost east-west reach below the falls.
      if (x < 465 && y > 510 && y < 1380) {
        for (let i = 1; i < brook.length; i++) {
          const [ax, ay] = brook[i - 1], [bx, by] = brook[i];
          if (y < ay - 25 || y > by + 25) continue;
          const dx = bx - ax, dy = by - ay;
          const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
          assert(Math.hypot(x - ax - u * dx, y - ay - u * dy) > 20, label + ' tributary');
        }
      }
      assert(((x - 430) / 75) ** 2 + ((y - 538) / 23) ** 2 > 1, label + ' plunge pool');
      assert(
        x < 560 || x > 1850 || Math.abs(y - channel(x, g.nodes.water_canal.level)) > 11,
        label + ' canal',
      );
      for (const box of boxes)
        assert(x < box.l || x >= box.r || y < box.t || y > box.b, label + ' ' + box.key);
      samples++;
    };
    route.points.slice(1).forEach(([x, y], i) => {
      const [a, b] = route.points[i],
        n = Math.ceil(Math.hypot(x - a, y - b) * 2);
      for (let j = 0; j <= n; j++)
        check(Math.round(a + ((x - a) * j) / n), Math.round(b + ((y - b) * j) / n));
    });
    for (let t = 0; t < 120; t += 0.1) {
      const { x, y } = pose(route, t);
      check(x, y);
    }
  }
}
console.log({ assets: manifest.length, fields: fields.length, scenarios: 5, samples });
