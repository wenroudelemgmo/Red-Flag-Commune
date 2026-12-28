import type { GameState, MapNodeId } from '../engine/types';
import { art, cell } from './isoSprites';
import { noise, seasons } from './isoPalette';
import {
  buildings,
  bounds,
  fields,
  fieldAt,
  slots,
  assertCrossing,
  bridge,
  wheel,
  channel,
  NODE_ANCHORS,
  isNodeVisibleOnMap,
  type ObjectAt,
  type XY,
} from './isoWorld';
import { ground, line, oval } from './ground';
import { water, flume, boat, foam } from './water';
import { pose, routes } from './isoEntities';
export { isNodeVisibleOnMap };
export function getMapAnchor(id: MapNodeId) {
  const [x, y] = NODE_ANCHORS[id];
  return { x, y: y - (slots[id] ? 105 : 0) };
}
export function hitIsoNode(g: GameState, x: number, y: number): MapNodeId | null {
  for (const a of buildings(g).reverse()) {
    if (!a.id || !art[a.key]) continue;
    const b = bounds(a, art);
    if (x >= b.l && x < b.r && y >= b.t && y < b.b) return a.id;
  }
  if (x >= 540 && x <= 1850 && Math.abs(y - channel(x, g.nodes.water_canal.level)) < 23) return 'water_canal';
  if (
    g.nodes.water_canal.level === 3 &&
    x >= 1244 &&
    x <= 1560 &&
    y >= channel(x, 3) - 12 &&
    y <= channel(x, 3) + 76
  )
    return 'water_canal';
  if (x >= 351 && x <= 503 && y >= 400 && y <= 553) return 'water_reservoir';
  if (x > 1270 && x < 1660 && y > 942 && y < 1168) return 'hq_granary';
  return fieldAt(x, y)?.id ?? null;
}
type C = CanvasRenderingContext2D;
type Vertical = ObjectAt & {
  flip?: boolean;
  crop?: number;
  poleIdx?: number;
  mist?: number;
  actor?: ReturnType<typeof pose>;
};
function landscape(g: GameState) {
  assertCrossing(art);
  const base = ground(g),
    objects: Vertical[] = buildings(g),
    trees: ObjectAt[] = [];
  const tree = (x: number, y: number, k: number) => {
    const a = { key: ['tree_bamboo_v5', 'tree_tung_v5', 'tree_banyan_v5'][k], x, y };
    trees.push(a);
    objects.push(a);
  };
  for (let i = 0; i < 39; i++) {
    const x = (i % 19) * 163 + Math.round(noise(i) * 70) - 60;
    objects.push({
      x,
      y: Math.round((i < 19 ? 148 : 213) + noise(i + 2) * (i < 19 ? 72 : 140)),
      key: 'karst_peak_' + (1 + (i % 2)) + '_v5',
      mist: i < 19 ? 0.58 : 0.05,
      flip: i % 3 === 1,
    });
  }
  for (let i = 0; i < 58; i++) {
    const x = Math.round(noise(i) * 2880);
    tree(x, Math.round(282 + noise(i + 4) * (x > 1620 ? 47 : 104)), i % 3);
  }
  for (const id of Object.keys(slots) as MapNodeId[])
    if (!isNodeVisibleOnMap(g, id)) {
      const [x, y] = NODE_ANCHORS[id];
      for (let j = 0; j < 5; j++) tree(x - 115 + j * 55, y - 35 - Math.round(noise(x + j) * 90), j % 3);
    }
  for (const [x, y, k] of [
    [148, 477, 2],
    [266, 482, 0],
    [348, 444, 0],
    [572, 456, 0],
    [580, 496, 0],
    [35, 570, 1],
    [77, 837, 0],
    [31, 1110, 2],
    [118, 1196, 0],
    [649, 1207, 0],
    [995, 1243, 1],
    [1254, 1244, 0],
    [1665, 1110, 2],
    [2236, 1211, 0],
    [2320, 1264, 1],
    [2520, 1272, 2],
    [2740, 1250, 0],
    [2832, 1002, 2],
    [2863, 812, 0],
    [2821, 589, 1],
    [1890, 617, 1],
    [1845, 681, 0],
    [1714, 610, 0],
    [1160, 416, 1],
    [969, 460, 0],
    [1422, 423, 2],
    [1050, 767, 0],
    [1264, 793, 1],
    [1910, 889, 0],
    [2320, 1175, 0],
    [2605, 1260, 1],
    [65, 1650, 0],
    [1300, 1730, 1],
    [1555, 1610, 0],
    [2794, 1740, 2],
  ])
    tree(x, y, k);
  for (let i = 0; i < 9; i++) tree(2315 + i * 62, Math.round(865 + noise(i) * 35), i % 2);
  objects.push(bridge, wheel, { key: 'prop_loudspeaker_v5', x: 1282, y: 995 });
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
    const poleCoords: XY[] = [
      [590, 520],
      [726, 560],
      [918, 578],
      [1105, 610],
      [1218, 678],
      [1326, 808],
    ];
    for (let i = 0; i < poleCoords.length; i++) {
      const [px, py] = poleCoords[i];
      objects.push({ key: 'pole', x: px, y: py, poleIdx: i });
    }
  }
  for (const f of fields) {
    const cane = f.id === 'team4_forestry',
      corn = f.id === 'team3_terrace' && g.nodes.team3_terrace.level < 2;
    const crop = cane ? 0 : seasons[g.season].rice;
    if (crop < 0 && !corn) continue;
    for (let j = 0, x = f.left + 15; x < f.right - 12; x += corn ? 38 : 18, j++) {
      const [a, b] = f.edges(x);
      let row = 0;
      for (let y = a + 12 + Math.round(noise(x) * 6); y < b - 2; y += cane ? 17 : corn ? 23 : 12) {
        if (corn && noise(x + y) < 0.45) continue;
        if (!cane && g.disposalAct5.landSplitSigned) {
          let ridge = f.left + 24;
          while (ridge < x - 25) ridge += 44 + Math.floor(noise(ridge) * 29);
          if (Math.abs(x - ridge - (15 * (y - a)) / (b - a)) < 10) continue;
        }
        objects.push({
          x: x + (j % 2) * 3 + (row++ % 2) * 6 - 3,
          y,
          key: corn ? 'corn' : cane ? 'sugarcane_sway_v5' : 'rice_sway_v5',
          crop,
        });
      }
    }
  }
  return { base, objects, trees, paths: routes(g) };
}
function drawObject(c: C, a: Vertical, t: number, g: GameState) {
  const { key, x, y, actor } = a;
  if (actor) {
    oval(c, x + 3, y, actor.foot === 58 ? 11 : 27, 4, '#31274455');
    cell(c, key, x, y, actor.cols, 2, actor.frame, actor.row, actor.flip, actor.foot);
    return;
  }
  if (key === 'corn') {
    line(
      c,
      [
        [x, y],
        [x - 1, y - 23],
      ],
      '#635726',
      2,
    );
    for (let i = 0; i < 5; i++) {
      const d = i % 2 ? 1 : -1,
        h = y - i * 4;
      line(
        c,
        [
          [x, h],
          [x + 6 * d, h - 7],
          [x + 10 * d, h - 5],
        ],
        i % 2 ? '#546331' : '#9b9b45',
        3,
      );
    }
    c.fillStyle = '#f6c563';
    c.fillRect(x - 1, y - 26, 2, 6);
    return;
  }
  if (a.crop !== undefined) {
    cell(
      c,
      key,
      x,
      y,
      4,
      key.startsWith('rice') ? 3 : 1,
      Math.floor(t * 4 + x * 0.016 + y * 0.012) % 4,
      a.crop,
    );
    return;
  }
  if (key === 'pole') {
    const poleCoords: XY[] = [
      [590, 520],
      [726, 560],
      [918, 578],
      [1105, 610],
      [1218, 678],
      [1326, 808],
    ];
    const idx = a.poleIdx ?? 0;
    line(
      c,
      [
        [x, y],
        [x, y - 115],
      ],
      '#533c2d',
      5,
    );
    line(
      c,
      [
        [x - 12, y - 105],
        [x + 12, y - 105],
      ],
      '#705338',
      4,
    );
    if (idx > 0) {
      const [px, py] = poleCoords[idx - 1];
      for (const dx of [-8, 8]) {
        c.beginPath();
        c.moveTo(x + dx, y - 106);
        c.quadraticCurveTo((x + px) / 2 + dx, (y + py) / 2 - 86, px + dx, py - 106);
        c.strokeStyle = '#312d37';
        c.lineWidth = 1;
        c.stroke();
      }
    }
    return;
  }
  if (a === wheel) {
    cell(c, key, x, y, 4, 1, Math.floor(t * 6) % 4);
    flume(c, t);
    return;
  }
  const img = art[key];
  if (key === 'aqueduct_arch_v5') {
    line(
      c,
      [
        [x - 62, y - 60],
        [x + 89, y + 13],
      ],
      '#342d573d',
      22,
    );
  }
  if (key === 'prop_sampan_v5') foam(c, x, y - 7, t, 54);
  else if (a !== bridge && !a.mist) oval(c, x + 10, y - 10, img.width * 0.39, 12, '#332d523b');
  if (a.mist) c.globalAlpha = 1 - a.mist;
  cell(c, key, x, y, 1, 1, 0, 0, a.flip);
  c.globalAlpha = 1;
  if (key === 'aqueduct_arch_v5')
    for (let j = 0; j < 8; j++) {
      const d = Math.floor((j * 19 + t * 38) % 152) - 76;
      c.fillStyle = '#f0fff7';
      c.fillRect(x + d, y - 105 + Math.round(d * 0.48), 3, 1);
    }
  if (key.startsWith('house_')) {
    for (let i = 0; i < 8; i++) {
      const u = (i / 8 + t * 0.19 + noise(x)) % 1;
      c.globalAlpha = 0.34 * (1 - u);
      oval(
        c,
        Math.round(x + 28 + u * 24 + Math.sin(u * 9) * 5),
        Math.round(y - img.height * 0.82 - u * 59),
        3 + u * 7,
        3 + u * 4,
        '#ffefdf',
      );
    }
    c.globalAlpha = 1;
    if (g.season === 'winter') {
      const windowPos: Record<string, XY> = {
        house_clay_v5: [45, -78],
        house_brick_v5: [52, -79],
        house_courtyard_v5: [-37, -73],
        house_stilt_v5: [54, -95],
      };
      const [dx, dy] = windowPos[key];
      c.fillStyle = '#ffc05380';
      c.fillRect(x + dx, y + dy, 9, 12);
      c.fillStyle = '#653a2a';
      c.fillRect(x + dx + 4, y + dy, 1, 12);
    }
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
export function createIsoRenderer() {
  let stamp = '',
    scene: ReturnType<typeof landscape> | undefined;
  return function render(
    c: C,
    g: GameState,
    t: number,
    left: number,
    top: number,
    w: number,
    h: number,
    mark: MapNodeId | null,
  ) {
    const sig = [
      g.season,
      g.weatherState,
      g.disposalAct5.landSplitSigned,
      g.industrialEra,
      g.machinery.handTractors,
      g.youth.arrived,
      g.livestock.oxenHealthy > 0,
      g.nodes.water_canal.durability < 75,
      ...Object.values(g.nodes).map((n) => n.level + ':' + n.underConstruction),
    ].join('|');
    if (!scene || sig !== stamp) {
      scene = landscape(g);
      stamp = sig;
    }
    // Ground is immutable between state changes. No tile draws below this pass.
    c.drawImage(scene.base, 0, 0);
    water(c, g, t, scene.trees);
    if (top < 360) {
      c.fillStyle = '#bcd8cf';
      c.fillRect(0, 0, 2880, 222);
    }
    if (g.season === 'spring')
      for (const f of fields) {
        if (f.id === 'team4_forestry' || (f.id === 'team3_terrace' && g.nodes.team3_terrace.level < 2))
          continue;
        for (let x = f.left + 22; x < f.right - 20; x += 31) {
          const [u, v] = f.edges(x);
          c.fillStyle = Math.sin(t * 3 + x) > 0.4 ? '#fff6c8' : '#defffe75';
          c.fillRect(x, Math.round(u + (v - u) * noise(x)), 10, 1);
        }
      }
    const list: Vertical[] = scene.objects.filter((a) => {
      const radius = a.crop !== undefined ? 32 : 200;
      return (
        a.x + radius >= left &&
        a.x - radius <= left + w &&
        a.y >= top - 3 &&
        a.y <= top + h + (a.crop !== undefined ? 48 : 340)
      );
    });
    for (const [i, path] of scene.paths.entries()) {
      const actor = pose(path, t + noise(i) * 35);
      list.push({ ...actor, actor });
    }
    list.push(boat(t));
    list.sort((a, b) => a.y - b.y);
    for (const a of list) drawObject(c, a, t, g);
    if (mark) {
      const { x, y } = getMapAnchor(mark);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = '#ffde78';
        c.fillRect(x + Math.round(noise(i) * 130) - 65, y - Math.floor((t * 38 + i * 17) % 100), 3, 4);
      }
    }
    if (top < 225) {
      const fog = c.createLinearGradient(0, 0, 0, 225);
      fog.addColorStop(0, '#cfe5dcba');
      fog.addColorStop(1, '#d6ece000');
      c.fillStyle = fog;
      c.fillRect(0, 0, 2880, 225);
    }
    if (g.weatherState === 'cold_dew_wind' || g.weatherState === 'spring_drought') {
      c.fillStyle = g.weatherState === 'cold_dew_wind' ? '#748dac2b' : '#ed983b1f';
      c.fillRect(left, top, w, h);
    }
    if (g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust') {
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
  };
}
