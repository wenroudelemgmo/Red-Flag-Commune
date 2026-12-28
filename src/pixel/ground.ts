import type { GameState } from '../engine/types';
import { art } from './isoSprites';
import { noise, seasons } from './isoPalette';
import { WORLD_W, WORLD_H, fields, brook, channel, north, south, stream, wheel, type XY } from './isoWorld';
type C = CanvasRenderingContext2D;
export function line(c: C, points: XY[], color: string | CanvasPattern, width = 1) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
export function oval(c: C, x: number, y: number, w: number, h: number, fill: string | CanvasPattern) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
export function rock(c: C, x: number, y: number, r: number) {
  const polygon = (points: XY[], color: string) => {
    c.fillStyle = color;
    c.beginPath();
    for (const [a, b] of points) c.lineTo(Math.round(x + r * a), Math.round(y + r * b));
    c.closePath();
    c.fill();
  };
  polygon(
    [
      [-1, 0.1],
      [-0.75, -0.48],
      [0.1, -0.74],
      [0.82, -0.45],
      [1, 0.21],
      [0.25, 0.5],
      [-0.56, 0.4],
    ],
    '#394442',
  );
  polygon(
    [
      [-0.9, 0.08],
      [-0.73, -0.47],
      [0.12, -0.66],
      [0.78, -0.42],
      [0.91, 0.16],
      [0.28, 0.38],
      [-0.42, 0.31],
    ],
    '#777760',
  );
  polygon(
    [
      [-0.91, 0.06],
      [-0.73, -0.47],
      [0.12, -0.66],
      [0.63, -0.49],
      [0.18, -0.19],
      [-0.26, -0.18],
      [-0.45, 0.25],
    ],
    '#aaa682',
  );
  polygon(
    [
      [-0.71, -0.41],
      [0.08, -0.69],
      [0.42, -0.59],
      [-0.23, -0.43],
    ],
    '#dfcda1',
  );
}
export const stones = Array.from({ length: 42 }, (_, i) => {
  const x = Math.round(noise(i + 400) * WORLD_W);
  return {
    x,
    y: Math.round(i % 2 ? north(x) + 12 + noise(i) * 26 : south(x) - noise(i) * 35),
    r: 4 + noise(i + 8) * 10,
  };
});
export const dry = (g: GameState) =>
  g.nodes.water_canal.level < 2 &&
  (g.nodes.water_canal.durability < 75 || g.weatherState === 'spring_drought');
export function ground(g: GameState) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  const c = canvas.getContext('2d')!,
    pal = seasons[g.season];
  c.imageSmoothingEnabled = false;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const tile = (k: string) => c.createPattern(art['tile_' + k + '_v5'], 'repeat')!;
  const grass = tile('grass'),
    wall = tile('stone_terrace_wall'),
    dirt = tile('dirt'),
    pave = tile('flagstone');
  c.fillStyle = grass;
  c.fillRect(0, 0, WORLD_W, WORLD_H);
  for (let i = 0; i < 580; i++)
    oval(
      c,
      noise(i) * WORLD_W,
      noise(i + 1000) * WORLD_H,
      20 + noise(i + 1) * 130,
      8 + noise(i + 4) * 54,
      i % 2 ? '#364c4624' : '#efe28a16',
    );
  for (let i = 0; i < 11500; i++) {
    const x = Math.floor(noise(i) * WORLD_W),
      y = Math.floor(noise(i + 37) * WORLD_H);
    c.fillStyle = i % 5 ? '#253d363f' : '#ffe3959c';
    c.fillRect(x, y, 3, 2);
    c.fillRect(x + 3, y - 2, 1, 2);
  }
  const road = (p: XY[], w: number) => {
    // Round cart-track bends, retaining the original entrance and exit.
    const smooth: XY[] = [p[0]];
    for (let i = 1; i < p.length - 1; i++) {
      const [x, y] = p[i],
        [a, b] = p[i - 1],
        [d, e] = p[i + 1];
      for (let j = 0; j <= 10; j++) {
        const u = j / 10;
        smooth.push([
          Math.round(x + 0.28 * ((a - x) * (1 - u) ** 2 + (d - x) * u * u)),
          Math.round(y + 0.28 * ((b - y) * (1 - u) ** 2 + (e - y) * u * u)),
        ]);
      }
    }
    smooth.push(p[p.length - 1]);
    p = smooth;
    line(c, p, '#616133', w + 6);
    line(c, p, '#c6ac68', w + 3);
    line(c, p, dirt, w);
  };
  road(
    [
      [651, 930],
      [820, 908],
      [996, 936],
      [1090, 980],
      [1420, 1080],
      [1710, 1140],
      [1980, 1248],
      [2230, 1220],
      [2510, 1208],
      [2880, 1235],
    ],
    34,
  );
  road(
    [
      [656, 976],
      [709, 1083],
      [815, 1156],
      [1053, 1208],
      [1140, 1174],
    ],
    18,
  );
  road(
    [
      [713, 824],
      [854, 847],
      [974, 905],
      [1133, 831],
      [1342, 935],
    ],
    24,
  );
  road(
    [
      [1582, 965],
      [1746, 884],
      [1915, 924],
      [2015, 1004],
      [2110, 1070],
      [2202, 1188],
    ],
    25,
  );
  road(
    [
      [644, 510],
      [778, 539],
      [916, 554],
      [1035, 562],
      [1263, 502],
      [1480, 534],
      [1622, 570],
      [1728, 635],
      [1830, 719],
    ],
    20,
  );
  road(
    [
      [1550, 1090],
      [1615, 1210],
      [1592, 1321],
    ],
    46,
  );
  road(
    [
      [1428, 1387],
      [1355, 1452],
      [1410, 1570],
      [1380, 1760],
    ],
    48,
  );
  road(
    [
      [511, 560],
      [543, 563],
      [655, 608],
      [667, 820],
      [656, 987],
      [672, 1175],
    ],
    22,
  );
  road(
    [
      [2235, 1230],
      [2280, 1115],
      [2275, 925],
      [2160, 852],
      [1960, 845],
      [1830, 719],
    ],
    22,
  );
  road(
    [
      [2835, 1200],
      [2840, 815],
      [2780, 655],
      [2820, 410],
    ],
    19,
  );
  // Low grass shoulders tie the hillside benches together.
  for (const f of fields) {
    if (f.id !== 'team3_terrace' && f.id !== 'team2_slope') continue;
    const path: XY[] = [];
    for (let x = f.left; x <= f.right; x += 4) path.push([x, f.edges(x)[1] + 12]);
    line(c, path, '#324b3833', 43);
    line(c, path, '#33452f40', 24);
  }
  const square: XY[] = [
    [1214, 1030],
    [1425, 914],
    [1695, 1033],
    [1690, 1100],
    [1455, 1221],
    [1228, 1113],
    [1214, 1030],
  ];
  line(c, square, wall, 15);
  c.fillStyle = pave;
  c.fill();
  if (g.season === 'autumn')
    for (let i = 0; i < 5; i++) {
      const x = 1304 + i * 54,
        y = 1070 + i * 25;
      c.save();
      c.beginPath();
      c.moveTo(x - 19, y - 8);
      c.lineTo(x + 50, y - 43);
      c.lineTo(x + 79, y - 28);
      c.lineTo(x + 9, y + 7);
      c.closePath();
      c.strokeStyle = '#673e20';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = '#ca8836';
      c.fill();
      c.clip();
      for (let h = -42; h < 10; h += 3)
        line(
          c,
          [
            [x - 18, y + h],
            [x + 84, y + h - 51],
          ],
          '#f8d472',
          2,
        );
      c.restore();
      for (let j = 0; j < 95; j++) {
        const u = noise(i * 95 + j) * 58,
          v = noise(j + 35) * 18 - 12;
        c.fillStyle = j % 2 ? '#ffe381' : '#bd7937';
        c.fillRect(Math.round(x + u + v), Math.round(y - u * 0.5 + v), 2, 1);
      }
    }
  for (const f of fields) {
    const high = f.id === 'team3_terrace',
      slope = f.id === 'team2_slope',
      eroded = high && g.nodes.team3_terrace.level < 2,
      cane = f.id === 'team4_forestry';
    const top: XY[] = [],
      bottom: XY[] = [];
    for (let x = f.left; x <= f.right; x += 2) {
      const [a, b] = f.edges(x);
      top.push([x, a]);
      bottom.push([x, b]);
    }
    const wallH = high ? 20 : slope ? 11 : 6;
    // Cast shadow beneath each terraced embankment to emphasize vertical elevation drop
    c.save();
    c.beginPath();
    for (const [x, y] of bottom) c.lineTo(x, y + wallH - 1);
    for (let i = bottom.length - 1; i >= 0; i--) c.lineTo(bottom[i][0], bottom[i][1] + wallH + (high ? 7 : 4));
    c.closePath();
    c.fillStyle = high ? '#2231278c' : '#26342766';
    c.fill();
    // Explicit vertical retaining-wall skirt directly below the field curve
    c.beginPath();
    for (const [x, y] of bottom) c.lineTo(x, y - 1);
    for (let i = bottom.length - 1; i >= 0; i--) c.lineTo(bottom[i][0], bottom[i][1] + wallH);
    c.closePath();
    c.fillStyle = high && !eroded ? wall : dirt;
    c.fill();
    c.clip();
    c.fillStyle = high && !eroded ? '#2e384438' : '#5c3c227a';
    c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
    // Crisp pixel stone/earth block courses along the vertical face
    for (let x = f.left + 4; x < f.right - 4; x += high ? 11 : 15) {
      const [, b] = f.edges(x);
      c.fillStyle = high && !eroded ? '#d6d4be55' : '#9c734452';
      c.fillRect(x, b + 2, high ? 8 : 10, 2);
      c.fillStyle = '#2d261d72';
      c.fillRect(x, b + Math.floor(wallH * 0.52), high ? 9 : 11, 2);
    }
    c.restore();
    line(
      c,
      bottom.map(([x, y]) => [x, y + wallH]),
      '#313027b5',
      2,
    );
    const loop = [...top, ...bottom.reverse(), top[0]];
    line(c, loop, '#48432c', 8);
    line(c, loop, eroded ? '#c39a56' : high ? '#c5cc7a' : '#b9c06b', 5);
    c.fillStyle = dirt;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = eroded ? '#a3442366' : cane ? '#4e68297d' : pal.mud + 'c9';
    c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
    for (let i = 0; i < (f.right - f.left) * 1.8; i++) {
      const x = Math.floor(f.left + noise(i + f.left) * (f.right - f.left)),
        [a, b] = f.edges(x),
        y = Math.round(a + noise(i + 41) * (b - a));
      c.fillStyle = i % 3 ? '#57342636' : '#fff5b759';
      c.fillRect(x, y, 3 + Math.floor(noise(i + 1) * 11), 1);
      if (eroded && i % 71 === 0) rock(c, x, y, 3 + noise(i) * 7);
    }
    if (g.disposalAct5.landSplitSigned && !cane)
      for (let x = f.left + 24; x < f.right; x += 44 + Math.floor(noise(x) * 29)) {
        const [a, b] = f.edges(x),
          p: XY[] = [
            [x - 19, a - 25],
            [x + 4, a + 10],
            [x - 3, (a + b) / 2],
            [x + 18, b + 18],
          ];
        line(c, p, '#6a462d', 9);
        line(c, p, '#d4a459', 6);
      }
    c.restore();
  }
  const level = g.nodes.water_canal.level;
  const ditch: XY[] = Array.from({ length: 259 }, (_, i) => [560 + i * 5, channel(560 + i * 5, level)]);
  ditch.unshift([429, 541], [503, 543]);
  for (const part of level === 3
    ? [ditch.filter(([x]) => x <= 1250), ditch.filter(([x]) => x >= 1550)]
    : [ditch]) {
    line(c, part, '#454933', 38);
    line(c, part, level > 1 ? wall : dirt, 34);
    line(c, part, '#344f43', 20);
    line(c, part, level > 1 ? '#42afa6' : '#789479', 15);
  }
  if (dry(g))
    for (let i = 30; i < 245; i += 61) {
      line(c, ditch.slice(i, i + 24), dirt, 17);
      for (const [x, y] of ditch.slice(i, i + 23).filter((_, j) => j % 4 === 0))
        line(
          c,
          [
            [x - 4, y - 6],
            [x, y],
            [x - 3, y + 6],
          ],
          '#735032',
          2,
        );
    }
  line(c, brook, wall, 50);
  line(c, brook, '#aac6a0', 37);
  line(c, brook, '#378e87', 30);
  // Pixel-stepped karst cliff masonry flanking the reservoir spillway waterfall
  for (let i = 0; i < 120; i++) {
    const y = Math.round(418 + noise(i + 55) * 112),
      x = Math.round(445 + (noise(i) - 0.5) * (174 + (y - 418) * 0.48)),
      rw = 14 + Math.floor(noise(i + 2) * 26),
      rh = 10 + Math.floor(noise(i + 6) * 16);
    c.save();
    c.beginPath();
    c.rect(x - Math.floor(rw / 2), y - Math.floor(rh / 2), rw, rh);
    c.fillStyle = '#333b38';
    c.fill();
    c.beginPath();
    c.rect(x - Math.floor(rw / 2) + 2, y - Math.floor(rh / 2) + 2, rw - 4, rh - 4);
    c.fillStyle = wall;
    c.fill();
    c.fillStyle = i % 3 === 0 ? '#5c7a446e' : '#c8be964a';
    c.fillRect(x - Math.floor(rw / 2) + 2, y - Math.floor(rh / 2) + 2, rw - 4, 3);
    c.restore();
  }
  for (let i = 0; i < 32; i++) {
    const y = 556 + i * 4.5;
    rock(c, stream(y) + (i % 2 ? 1 : -1) * 27, y, 6 + noise(i + 17) * 9);
  }
  // Pixel-stepped stone-rimmed waterfall plunge pool
  for (let py = -24; py <= 24; py += 2) {
    const span = Math.round(74 * Math.sqrt(Math.max(0, 1 - (py / 24) ** 2)) + (noise(py + 90) - 0.5) * 8);
    c.fillStyle = '#394c48';
    c.fillRect(430 - span - 4, 538 + py, (span + 4) * 2, 2);
    c.fillStyle = '#89c4b4';
    c.fillRect(430 - span, 538 + py, span * 2, 2);
    if (span > 12) {
      c.fillStyle = Math.abs(py) < 12 ? '#2b8a87' : '#3ea098';
      c.fillRect(430 - span + 8, 538 + py, (span - 8) * 2, 2);
    }
  }
  for (let i = 0; i < 240; i++) {
    const x = Math.round(noise(i) * 110 - 55),
      y = Math.round((noise(i + 82) - 0.5) * 26);
    c.fillStyle = i % 3 ? '#e3ffe77d' : '#12586388';
    c.fillRect(430 + x, 538 + y, 2 + Math.floor(noise(i + 85) * 8), 2);
  }
  c.fillStyle = pal.tint;
  c.fillRect(0, 0, WORLD_W, WORLD_H);
  const bank: XY[] = Array.from({ length: 721 }, (_, i) => [4 * i, south(i * 4) + 12]);
  if (g.nodes.team1_valley.level >= 2) {
    for (const part of [bank.slice(0, 336), bank.slice(357)]) {
      line(c, part, wall, 21);
      line(c, part, grass, 10);
    }
  }
  const colors = ['#dfca90', '#b6c995', '#83c4a4', '#54b7a7', '#37a49b', '#29928c', '#21817e', '#1c7174'];
  for (let x = 0; x < WORLD_W; x++) {
    const a = north(x),
      b = south(x);
    c.fillStyle = wall;
    c.fillRect(x, Math.round(a) - 5, 1, Math.round(b - a) + 10);
    for (let i = 0; i < colors.length; i++) {
      const k = i * i * 0.97 + Math.sin(x / 27 + i * 0.35) * i * 0.65 + noise(x + i) * 3;
      c.fillStyle = colors[i];
      c.fillRect(x, Math.round(a + k), 1, Math.round(b - a - 2 * k));
    }
    for (let j = 0; j < 4; j++) {
      const y = Math.round(j < 2 ? a + noise(x * 10 + j) * 10 : b - noise(x * 10 + j) * 10);
      c.fillStyle = j % 2 ? '#68584266' : '#ffefbd99';
      c.fillRect(x, y, 2, 2);
    }
  }
  for (let i = 0; i < 13500; i++) {
    const x = Math.floor(noise(i) * WORLD_W),
      y = Math.floor(north(x) + noise(i + 70) * (south(x) - north(x)));
    c.fillStyle = i % 3 ? '#cefff324' : '#104c6226';
    c.fillRect(x, y, Math.ceil(noise(i + 43) * 17), 1);
  }
  for (const { x, y, r } of stones) rock(c, x, y, r);
  const wy = wheel.y - 40;
  // Riverbank stone weir backing the waterwheel
  line(
    c,
    [
      [1840, wy - 19],
      [1962, wy - 2],
    ],
    wall,
    36,
  );
  // Stone-rimmed irrigation catch-basin directly beneath the bamboo flume spout (x=2018, y=wheel.y-46)
  const bx = wheel.x + 116,
    by = wheel.y - 46;
  c.fillStyle = '#3b3e36';
  c.fillRect(bx - 16, by - 12, 34, 24);
  c.fillStyle = wall;
  c.fillRect(bx - 14, by - 10, 30, 20);
  c.fillStyle = '#2d8a86';
  c.fillRect(bx - 9, by - 5, 20, 10);
  c.fillStyle = '#7bd3ca';
  c.fillRect(bx - 7, by - 3, 16, 4);
  // Compact stone-lined drainage channel curving neatly along the north riverbank edge (zero floating tail in mid-grass)
  const drain: XY[] = [
    [bx + 14, by],
    [bx + 44, Math.round(north(bx + 44)) - 10],
    [bx + 88, Math.round(north(bx + 88)) - 8],
    [bx + 124, Math.round(north(bx + 124)) + 4],
  ];
  line(c, drain, '#434638', 16);
  line(c, drain, wall, 12);
  line(c, drain, '#3d9c96', 6);
  return canvas;
}
