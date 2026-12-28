import { art } from './isoSprites';
import { noise } from './isoPalette';
import { north, river, south, channel, stream, wheel, WORLD_W, type ObjectAt } from './isoWorld';
import { dry, line, stones } from './ground';
import type { GameState } from '../engine/types';
type C = CanvasRenderingContext2D;
let riverMask: Path2D | undefined;
function channelMask() {
  if (!riverMask) {
    riverMask = new Path2D();
    for (let x = 0; x <= WORLD_W; x += 3) riverMask.lineTo(x, north(x));
    for (let x = WORLD_W; x >= 0; x -= 3) riverMask.lineTo(x, south(x));
    riverMask.closePath();
  }
  return riverMask;
}
export function foam(c: C, x: number, y: number, t: number, size: number) {
  c.fillStyle = '#e6fff0';
  for (let i = 0; i < size; i++) {
    const f = (t * 0.83 + noise(i)) % 1;
    c.fillRect(
      Math.round(x + f * 19 + noise(i + 1) * size * 0.9 - size * 0.6),
      Math.round(y + Math.sin(f * 5 + i) * 4 + f * 2),
      (i % 4) + 1,
      1 + (i % 2),
    );
  }
}
export function water(c: C, g: GameState, t: number, trees: ObjectAt[]) {
  c.save();
  c.save();
  c.clip(channelMask());
  // Reflect native horizontal scanlines, offset independently by surface ripples.
  for (const a of trees) {
    if (a.y < 1100 || a.y > north(a.x)) continue;
    const img = art[a.key];
    c.globalAlpha = 0.19;
    for (let i = 0; i < Math.min(94, img.height); i += 2) {
      const y = Math.round(north(a.x) + i + 4);
      const x = Math.round(a.x - img.width / 2 + 5 * Math.sin(i * 0.65 + t * 3));
      if (y > north(x) && y > north(x + img.width))
        c.drawImage(img, 0, img.height - i - 2, img.width, 2, x, y, img.width, 2);
    }
  }
  // Distant limestone silhouettes break up the deeper water.
  const peak = art.karst_peak_2_v5;
  for (const x of [220, 680, 2030, 2500]) {
    for (let i = 0; i < 90; i += 2) {
      c.globalAlpha = 0.105 * (1 - i / 92);
      c.drawImage(
        peak,
        0,
        peak.height - 2 - i,
        peak.width,
        2,
        x + Math.round(Math.sin(t * 2 + i) * 6),
        Math.round(north(x + peak.width / 2)) + 12 + i,
        peak.width,
        2,
      );
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 1240; i++) {
    const x = Math.floor((noise(i) * WORLD_W + t * (13 + noise(i + 11) * 22)) % WORLD_W);
    const y = Math.round(north(x) + 8 + (south(x) - north(x) - 20) * noise(i + 13));
    const pulse = Math.sin(t * 3 + i * 71);
    c.fillStyle = i % 5 ? '#acf4dc61' : pulse > 0.5 ? '#ffeea2' : '#cefef98a';
    const w = Math.round(8 + pulse * 6);
    c.fillRect(x, y, w, 1);
    if (!(i % 5) && pulse > 0.78) {
      c.fillRect(x + 4, y - 2, 1, 5);
      c.fillRect(x + 2, y - 1, 5, 2);
    }
  }
  for (const a of stones) foam(c, a.x, a.y + 2, t + a.y, Math.floor(a.r));
  for (const [x, y] of [
    [1462, 1373],
    [1588, 1389],
    [wheel.x, wheel.y - 27],
  ])
    foam(c, x, y, t, 36);
  c.restore();
  for (let i = 0; i < 180; i++) {
    const y = Math.floor(545 + ((noise(i) * 760 + t * 78) % 760));
    if (y >= north(stream(y))) continue;
    const x = Math.round(stream(y) + (noise(i + 80) - 0.5) * 24);
    c.fillStyle = '#cdfff8aa';
    c.fillRect(x, y, 4, 2);
  }
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(560 + ((noise(i) * 1290 + t * 35) % 1290));
    if (g.nodes.water_canal.level >= 3 && x >= 1250 && x <= 1554) continue;
    if (dry(g) && ((x - 560) / 5 - 30 + 305) % 61 < 24) continue;
    c.fillStyle = g.nodes.water_canal.level > 1 ? '#e6fff4' : '#c6d8aa';
    c.fillRect(x, Math.round(channel(x, g.nodes.water_canal.level) + noise(i + 1) * 10 - 5), 5, 1);
  }
  for (let y = 385; y < 538; y++) {
    const u = (y - 385) / 153,
      mid = Math.round(462 - 32 * Math.min(1, u * 2) + 4 * Math.sin(9 * u)),
      r = Math.round(14 + u * 9 + noise(y) * 3);
    c.fillStyle = '#336d70';
    c.fillRect(mid - r - 2, y, 2 * r + 4, 1);
    for (let i = -r; i < r; i++) {
      const light = noise(i + 41) + 0.6 * Math.sin((y - t * 125) * 0.12 + noise(i) * 5);
      c.fillStyle = light > 1 ? '#e4fff1' : light > 0.54 ? '#a5e6de' : light > 0.2 ? '#76c7cc' : '#498f99';
      c.fillRect(mid + i, y, 1, 1);
    }
  }
  foam(c, 430, 536, t, 68);
  for (let i = 0; i < 48; i++) {
    const u = (t * 1.5 + noise(i)) % 1;
    c.fillStyle = '#ebffff';
    c.fillRect(Math.round(430 + (noise(i + 33) - 0.5) * 88 * u), Math.round(538 - 51 * u * (1 - u)), 2, 2);
  }
  c.restore();
}
export function flume(c: C, t: number) {
  const { x, y } = wheel;
  // Grounded bamboo A-frame trestles supporting the elevated flume into the riverbank stone catch-basin
  for (const [d, bot] of [
    [46, y - 34],
    [80, y - 38],
    [110, y - 44],
  ]) {
    c.fillStyle = '#3f2a1a';
    c.fillRect(x + d - 2, y - 66, 5, bot - (y - 66));
    c.fillStyle = '#734f2f';
    c.fillRect(x + d - 1, y - 66, 2, bot - (y - 66));
  }
  // Pixel-stepped bamboo water trough
  for (let dx = 22; dx <= 114; dx += 2) {
    const ty = Math.round(y - 70 + (dx - 22) * 0.06);
    c.fillStyle = '#3f2818';
    c.fillRect(x + dx, ty - 2, 2, 11);
    c.fillStyle = dx % 8 === 0 ? '#8c5c30' : '#b88246';
    c.fillRect(x + dx, ty - 1, 2, 8);
    c.fillStyle = (dx + Math.floor(t * 28)) % 10 < 3 ? '#d8fff8' : '#58bfb8';
    c.fillRect(x + dx, ty + 1, 2, 4);
  }
  // Falling water stream from trough lip into stone catch-basin
  const spoutX = x + 114;
  const spoutY = y - 64;
  for (let sy = 0; sy < 18; sy += 2) {
    c.fillStyle = (sy + Math.floor(t * 36)) % 6 < 2 ? '#ebffff' : '#6ccdc4';
    c.fillRect(spoutX + Math.floor(sy * 0.2), spoutY + sy, 4, 2);
  }
  // Bucket splash off top of wheel into trough head
  for (let i = 0; i < 18; i++) {
    const u = (t * 1.3 + noise(i)) % 1;
    c.fillStyle = '#e1ffff';
    c.fillRect(Math.round(x + 22 + u * 22), Math.round(y - 74 - 38 * u * (1 - u) + noise(i + 2) * 6), 2, 2);
  }
  // Splash foam in catch-basin & around bottom wheel paddles
  foam(c, spoutX + 4, spoutY + 18, t + 1.7, 14);
  foam(c, x, y - 24, t, 38);
}
export function boat(t: number) {
  const x = Math.round(943 + Math.sin(t * 0.13) * 198);
  return { x, y: Math.round(river(x) + 20 + Math.sin(t * 2) * 2), key: 'prop_sampan_v5' };
}
