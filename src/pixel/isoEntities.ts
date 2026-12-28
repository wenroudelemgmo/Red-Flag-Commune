import type { GameState } from '../engine/types';
import { fields, type XY } from './isoWorld';
export type Route = { key: string; points: XY[]; speed: number };
export function routes(g: GameState) {
  const result: Route[] = [];
  function add(role: string, points: XY[], speed = 27) {
    result.push({ key: role + '_s64', points, speed });
  }
  add('villager_carrier', [
    [1308, 976],
    [1420, 1028],
    [1560, 1100],
    [1610, 1215],
    [1595, 1300],
  ]);
  add(
    'villager_woman',
    [
      [1314, 1160],
      [1450, 1100],
      [1580, 1020],
    ],
    21,
  );
  add('villager_builder', [
    [1288, 1060],
    [1390, 1120],
    [1510, 1176],
  ]);
  add('villager_farmer', [
    [1540, 975],
    [1480, 1006],
    [1390, 1050],
  ]);
  add(
    'villager_carrier',
    [
      [1930, 1252],
      [2100, 1244],
      [2240, 1218],
    ],
    32,
  );
  add('villager_woman', [
    [679, 929],
    [820, 908],
    [996, 936],
  ]);
  add('villager_builder', [
    [397, 616],
    [486, 595],
    [576, 579],
  ]);
  if (g.youth.arrived)
    add('villager_youth', [
      [1530, 1150],
      [1600, 1090],
      [1620, 973],
    ]);
  for (const [i, f] of fields.entries()) {
    if (i === 0 || i === 2 || i === 4) continue;
    function trace(a: number, b: number, offset = 0) {
      return Array.from({ length: 25 }, (_, j): XY => {
        const x = Math.round(f.left + (f.right - f.left) * (a + (j * (b - a)) / 24));
        const [top, bottom] = f.edges(x);
        return [x, Math.round((top + bottom) / 2) + offset];
      });
    }
    add(i % 2 ? 'villager_farmer' : 'villager_woman', trace(0.13, 0.86), 18 + (i % 8));
    if ((i === 8 || i === 15) && g.livestock.oxenHealthy > 0) add('water_buffalo', trace(0.18, 0.82, 26), 15);
    if (
      (i === 14 || i === 18) &&
      g.industrialEra >= 3 &&
      g.machinery.handTractors > (i === 14 ? 0 : 1) &&
      !g.disposalAct5.landSplitSigned
    )
      add('hand_tractor', trace(0.12, 0.88, 20), 35);
  }
  return result;
}
export function pose(route: Route, time: number) {
  const { points, speed, key } = route;
  const lengths = points.slice(1).map(([x, y], j) => Math.hypot(x - points[j][0], y - points[j][1]));
  const total = lengths.reduce((a, b) => a + b, 0),
    cycle = total + speed * 1.8;
  const phase = (time * speed) % (2 * cycle),
    back = phase >= cycle,
    rest = phase % cycle >= total;
  let d = back ? Math.max(0, total - (phase % cycle)) : Math.min(total, phase);
  let i = 0;
  while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
  const [x, y] = points[i],
    dx = points[i + 1][0] - x,
    dy = points[i + 1][1] - y;
  const tractor = key.startsWith('hand'),
    cols = tractor ? 4 : 8;
  return {
    key,
    x: Math.round(x + (dx * d) / lengths[i]),
    y: Math.round(y + (dy * d) / lengths[i]),
    cols,
    frame: rest ? 2 : Math.floor(time * 8) % cols,
    row: Number(dy < 0 !== back),
    flip: dx < 0 !== back,
    foot: tractor ? 64 : key.startsWith('water') ? 78 : 58,
  };
}
