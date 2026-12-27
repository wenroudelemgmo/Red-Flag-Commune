/**
 * 2D 像素风分层沙盘完整渲染器（Canvas 2D，严禁平滑模糊，支持滚轮缩放与拖拽平移）
 * 分层顺序（真正告别单张死壁纸）：
 * 1. 天空与桂北喀斯特层峦远山层（随春夏秋冬独立变色 + 薄雾飘动）
 * 2. 52×32 像素地形瓦片层（农田四季作物实景、水渠水流帧、梯田/防洪堤升级质变）
 * 3. 22 栋中心连片桂北瓦房民居 + 炊烟 + 大榕树翠竹层
 * 4. 仅已建成/施工中地标建筑层（绝不渲染未解锁空坪与预留地！）
 * 5. 45–60 名多帧像素小人与 5 组耕牛动态劳作层（按当前季节和大会排工比例真实干活）
 * 6. 天气粒子层（春雨/暴雨斜线、秋叶飘落、红绸竣工庆贺）
 * 7. 精简清晰的村标与悬停高亮层（彻底解决玩家不知道看哪里）
 */

import type { GameState, MapNodeId } from '../engine/types';
import { computeHydraulicEffectiveCoverage } from '../engine';
import { getNextBlueprint, getSolarTerm } from '../data';
import { MAP_COLS, MAP_ROWS, SEASON_PALETTES, TILE_SIZE, WORLD_H, WORLD_W, hash2D } from './palette';
import {
  buildTileGrid,
  PIXEL_NODE_ANCHORS,
  VILLAGE_HOUSES,
  VILLAGE_TREES,
  WORKER_ROUTES,
  type TileKind,
} from './worldLayout';
import {
  drawForestPatch,
  drawPixelHouse,
  drawPixelLandmark,
  drawPixelTerrainTile,
  drawPixelTree,
  drawPixelWorker,
  type PixelSpriteBank,
  type WorkerSpriteType,
} from './pixelSprites';

export interface ActiveWorkerEntity {
  id: number;
  routeIndex: number;
  segProgress: number;
  speedTilesPerSec: number;
  spriteType: WorkerSpriteType;
  jitterX: number;
  jitterY: number;
}

export interface PixelWorldRuntime {
  terrain?: { key: string; canvas: HTMLCanvasElement };
  grid: TileKind[][];
  workers: ActiveWorkerEntity[];
  oxen: Array<{ x: number; y: number; minX: number; maxX: number; dir: 1 | -1; speed: number }>;
  raindrops: Array<{ x: number; y: number; len: number; speed: number }>;
}

/** 初始化 52 名像素社员 + 5 组水牛犁田 + 天气雨滴池 */
export function createPixelWorldRuntime(): PixelWorldRuntime {
  const grid = buildTileGrid();
  const workers: ActiveWorkerEntity[] = [];
  let wid = 0;

  WORKER_ROUTES.forEach((route, rIdx) => {
    const count = 4;

    for (let i = 0; i < count; i++) {
      const rand = hash2D(rIdx, i, 777);
      let spriteType: WorkerSpriteType = 'farmer_walk';
      if (route.role === 'carrier') spriteType = 'carrier';
      else if (route.role === 'farmer') spriteType = i % 2 === 0 ? 'farmer_hoe' : 'woman';
      else if (route.role === 'builder') spriteType = i % 2 === 0 ? 'carrier' : 'farmer_hoe';
      else if (route.role === 'forestry') spriteType = i % 2 === 0 ? 'carrier' : 'farmer_walk';
      else spriteType = i % 2 === 0 ? 'woman' : 'farmer_walk';

      workers.push({
        id: wid++,
        routeIndex: rIdx,
        segProgress: (i / count) * route.points.length + rand * 0.4,
        speedTilesPerSec: 0.75 + rand * 0.48,
        spriteType,
        jitterX: (hash2D(wid, 1, 31) - 0.5) * 8,
        jitterY: (hash2D(wid, 2, 37) - 0.5) * 8,
      });
    }
  });

  // 5 组牵牛耕田小队分布在河谷一队与缓坡二队
  const oxen = [
    { x: 7.5 * TILE_SIZE, y: 18.5 * TILE_SIZE, minX: 6.2 * TILE_SIZE, maxX: 13.5 * TILE_SIZE, dir: 1 as const, speed: 16 },
    { x: 11.5 * TILE_SIZE, y: 22.5 * TILE_SIZE, minX: 6.2 * TILE_SIZE, maxX: 13.5 * TILE_SIZE, dir: -1 as const, speed: 14 },
    { x: 8.5 * TILE_SIZE, y: 25.5 * TILE_SIZE, minX: 6.2 * TILE_SIZE, maxX: 13.5 * TILE_SIZE, dir: 1 as const, speed: 15 },
    { x: 20.5 * TILE_SIZE, y: 10.5 * TILE_SIZE, minX: 18 * TILE_SIZE, maxX: 29 * TILE_SIZE, dir: 1 as const, speed: 14 },
    { x: 26.5 * TILE_SIZE, y: 12.2 * TILE_SIZE, minX: 18 * TILE_SIZE, maxX: 29 * TILE_SIZE, dir: -1 as const, speed: 13 },
  ];

  const raindrops = Array.from({ length: 120 }, (_, i) => ({
    x: hash2D(i, 3, 55) * WORLD_W,
    y: hash2D(i, 7, 55) * WORLD_H,
    len: 8 + Math.floor(hash2D(i, 9, 55) * 8),
    speed: 240 + hash2D(i, 11, 55) * 140,
  }));

  return { grid, workers, oxen, raindrops };
}

/** 绘制北面桂北喀斯特层峦山峰与天空 */
function drawKarstMountains(
  ctx: CanvasRenderingContext2D,
  season: GameState['season'],
  timeSec: number,
) {
  const pal = SEASON_PALETTES[season];
  const horizonY = 7 * TILE_SIZE;

  for (let y = 0; y < horizonY; y += 4) {
    ctx.fillStyle = pal.skyTop;
    ctx.fillRect(0, y, WORLD_W, 4);
    ctx.globalAlpha = Math.min(1, y / 130);
    ctx.fillStyle = pal.skyMid;
    ctx.fillRect(0, y, WORLD_W, 4);
    ctx.globalAlpha = Math.max(0, (y - 90) / 140);
    ctx.fillStyle = pal.skyHorizon;
    ctx.fillRect(0, y, WORLD_W, 4);
    ctx.globalAlpha = 1;
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let i = 0; i < 14; i++) {
      const rand = hash2D(i, layer, 90);
      const cx = i * 134 + rand * 62 - 44 + 60 * layer;
      const height = Math.round(118 + hash2D(i, layer, 19) * 85 - layer * 52);
      // 偏峰、陡壁与山脚缓坡
      for (let d = 0; d < height; d += 3) {
        const t = d / height, y = horizonY - height + d;
        const span = (42 + rand * 46) * (.12 + .4 * Math.sqrt(1 - (1 - t) ** 7) + .49 * t + .95 * t ** 4);
        const axis = cx + (rand - .5) * 47 * t + Math.sin(t * 5 + i) * 3;
        const left = Math.round(axis - span + 2 * Math.sin(d / 9 + i));
        const right = Math.round(axis + span * (.7 + rand * .6) + 2 * Math.sin(d / 11));
        const ridge = Math.round(axis - span * .28 + 4 * Math.sin(t * 9 + i));
        ctx.fillStyle = layer ? pal.mountainMid : pal.mountainFar;
        ctx.fillRect(left, y, right - left, 3);
        ctx.fillStyle = layer ? pal.mountainMidHi : pal.mountainFarHi;
        ctx.fillRect(left, y, Math.max(2, ridge - left), 3);
        if (t > .22 && t < .71) ctx.fillRect(ridge + 6, y, 2 + Math.round(t * 5), 3);
        ctx.fillStyle = 'rgba(25,55,49,.13)';
        ctx.fillRect(right - Math.round(span * .32), y, Math.round(span * .32), 3);
      }
    }
    for (let j = 0; j < 16; j++) {
      ctx.fillStyle = 'rgba(244,244,218,' + (j * .025) + ')';
      ctx.fillRect(0, horizonY - (16 - j) * 6, WORLD_W, 6);
    }
    for (let i = 0; i < 13; i++) {
      const x = Math.floor((i * 167 + timeSec * (3 + layer)) % (WORLD_W + 230)) - 230;
      const y = Math.floor(75 + layer * 74 + hash2D(i, layer) * 44);
      ctx.fillStyle = 'rgba(255,252,232,.21)';
      ctx.fillRect(x, y, 144, 4);
      ctx.fillRect(x + 34, y - 4, 62, 4);
      ctx.fillRect(x + 67, y + 4, 109, 2);
    }
  }
  for (let x = 0; x < WORLD_W; x += 6) {
    const y = Math.round(200 + 7 * Math.sin(x / 58) + 9 * hash2D(x, 2));
    ctx.fillStyle = pal.mountainMid;
    ctx.fillRect(x, y, 8, horizonY - y);
    ctx.fillStyle = pal.treeLeafDark;
    ctx.fillRect(x, y + 7, 8, horizonY - y - 7);
    ctx.fillRect(x + 2, y + 4, 4, 4);
  }
}

/** 判断某个节点当前是否应该在地图上显示与可点击（彻底隐藏未建且未施工的机构槽位！） */
export function isNodeVisibleOnMap(game: GameState, id: MapNodeId): boolean {
  const node = game.nodes[id];
  if (!node) return false;
  if (
    id === 'slot_education' ||
    id === 'slot_medical' ||
    id === 'slot_industry' ||
    id === 'slot_militia'
  ) {
    return node.level > 0 || node.underConstruction;
  }
  return true;
}

/** 渲染整帧 2D 像素沙盘世界（离屏或主 Canvas） */
export function renderPixelWorld(
  ctx: CanvasRenderingContext2D,
  runtime: PixelWorldRuntime,
  bank: PixelSpriteBank,
  game: GameState,
  hoveredNodeId: MapNodeId | null,
  selectedNodeId: MapNodeId | null,
  celebratingNodeId: MapNodeId | null,
  timeSec: number,
  dt: number,
) {
  const pal = SEASON_PALETTES[game.season];
  const hydraulics = computeHydraulicEffectiveCoverage(game.nodes);
  const isRaining =
    game.weatherState === 'monsoon_rain' || game.weatherState === 'typhoon_gust';
  const simSpeedMult =
    game.phase === 'season_running' && game.speed > 0 ? 0.8 + game.speed * 0.55 : 0.35;

  ctx.imageSmoothingEnabled = false;

  // 1. 天空与桂北喀斯特孤峰层
  drawKarstMountains(ctx, game.season, timeSec);

  // 2. 52×32 像素地形瓦片层（四季实景 + 升级材质切换）
  const waterFrame = Math.floor(timeSec * 4);
  const tileOpts = {
    waterFrame,
    canalStone: game.nodes.water_canal.level >= 2,
    canalFlow: hydraulics.team2_slope,
    reservoirBuilt: game.nodes.water_reservoir.level >= 1,
    terraceBuilt: game.nodes.team3_terrace.level >= 2,
    floodLeveeBuilt: game.nodes.team1_valley.level >= 2,
    slopeCanalBuilt: game.nodes.team2_slope.level >= 2,
    granaryUpgraded: game.nodes.hq_granary.level >= 2,
    hasGrainOnYard: game.season === 'autumn' || game.season === 'summer',
  };

  const key = game.season + JSON.stringify({ ...tileOpts, waterFrame: 0 });
  if (runtime.terrain?.key !== key) {
    const canvas = runtime.terrain?.canvas ?? document.createElement('canvas');
    canvas.width = WORLD_W;
    canvas.height = WORLD_H;
    const ground = canvas.getContext('2d')!;
    ground.imageSmoothingEnabled = false;
    for (let r = 6; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const kind = runtime.grid[r][c];
        drawPixelTerrainTile(ground, kind, c, r, c * TILE_SIZE, r * TILE_SIZE,
          TILE_SIZE, game.season, pal, kind === 'road' ? {
            ...tileOpts, verticalRoad: runtime.grid[r - 1]?.[c] === 'road' || runtime.grid[r + 1]?.[c] === 'road',
          } : tileOpts);
      }
    }
    // 铺完底色后再跨格画树冠和草缘。
    runtime.grid.forEach((row, r) => row.forEach((kind, c) => {
      const x = c * TILE_SIZE, y = r * TILE_SIZE;
      if (kind === 'grass' && hash2D(c, r, 474) > .79 && !(c >= 15 && c <= 36 && r >= 14 && r <= 29)) {
        drawPixelTree(ground, bank, x, y, r < 15 ? 'pine' : 'tung', pal, 0, c + r);
      }
      if (kind === 'team4_forest') drawForestPatch(ground, x, y, pal, game.season);
      if (kind !== 'road' && kind !== 'village_yard') return;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const neighbor = runtime.grid[r + dy]?.[c + dx];
        if (!neighbor || neighbor === kind || neighbor === 'drying_yard' || neighbor === 'road') continue;
        const grass = neighbor === 'grass';
        for (let k = 0; k < TILE_SIZE; k += 4) {
          const depth = 1 + Math.floor(hash2D(x + k, y, dx + dy * 3) * 6);
          const u = x + (dx ? (dx > 0 ? TILE_SIZE - depth : 0) : k);
          const v = y + (dy ? (dy > 0 ? TILE_SIZE - depth : 0) : k);
          ground.fillStyle = grass ? pal.grassBase : 'rgba(130,95,47,.13)';
          ground.fillRect(u, v, dx ? depth : 4, dy ? depth : 4);
          if (depth >= 5 && (grass || neighbor.startsWith('team'))) {
            ground.fillStyle = pal.grassDark;
            ground.fillRect(u, v - 2, 2, 5);
            ground.fillRect(u + 3, v, 2, 3);
          }
        }
      }
    }));
    drawVillageDetails(ground);
    runtime.terrain = { key, canvas };
  }
  ctx.drawImage(runtime.terrain.canvas, 0, 0);
  for (let r = 6; r < MAP_ROWS; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      const kind = runtime.grid[r][c];
      if (kind === 'river' || kind === 'reservoir_basin' || kind === 'canal_main' || kind === 'canal_branch')
        drawPixelTerrainTile(ctx, kind, c, r, c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, game.season, pal, tileOpts);
    }
  }
  drawBridge(ctx);

  // 悬停或选中生产队/水利区域时的柔和像素描边框
  for (const id of Object.keys(PIXEL_NODE_ANCHORS) as MapNodeId[]) {
    if (!isNodeVisibleOnMap(game, id)) continue;
    const isSel = selectedNodeId === id;
    const isHov = hoveredNodeId === id;
    if (!isSel && !isHov) continue;
    const box = PIXEL_NODE_ANCHORS[id].hitBox;
    ctx.save();
    ctx.fillStyle = isSel ? 'rgba(255, 240, 178, 0.14)' : 'rgba(255, 248, 214, 0.08)';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeStyle = isSel ? '#E54B3C' : '#FFE7A3';
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
    ctx.restore();
  }

  // 3. 收集并按 Y 坐标深度排序渲染：22 栋连片民居 + 树木 + 核心建筑 + 工地 + 52 名像素小人 + 5 组水牛
  type Renderable = { sortY: number; draw: () => void };
  const drawList: Renderable[] = [];

  // 3a. 22 栋桂北连片瓦房民居（彻底铺满中心村落）
  VILLAGE_HOUSES.forEach((h, idx) => {
    const center = Math.round((h.tx + h.wTiles / 2) * TILE_SIZE);
    const foot = Math.round(h.ty * TILE_SIZE) + 40;
    const w = Math.round(h.wTiles * TILE_SIZE * 1.12);
    const hh = Math.round(TILE_SIZE * 1.55 * 1.12);
    drawList.push({
      sortY: foot,
      draw: () => {
        ctx.save();
        ctx.translate(center, foot);
        if (idx % 3 === 1 || idx % 5 === 3) ctx.scale(-1, 1);
        drawPixelHouse(ctx, bank, -w / 2, -hh, w, hh, h.variant, h.hasChimney, game.season, timeSec, idx + 1);
        ctx.restore();
      },
    });
  });

  // 3b. 村口古榕、翠竹与油桐树
  VILLAGE_TREES.forEach((t, idx) => {
    const px = t.tx * TILE_SIZE;
    const py = t.ty * TILE_SIZE;
    drawList.push({
      sortY: py + 24,
      draw: () => drawPixelTree(ctx, bank, px, py, t.kind, pal, timeSec, idx + 3),
    });
  });

  // 3c. 核心地标与在建工地（未建的4个机构节点完全隐身，绝不画空槽或预留地！）
  const hqNode = game.nodes.hq_granary;
  const hqAnc = PIXEL_NODE_ANCHORS.hq_granary;
  drawList.push({
    sortY: (hqAnc.buildTy + 2) * TILE_SIZE,
    draw: () => {
      drawPixelLandmark(
        ctx,
        bank,
        hqNode.level >= 2 ? 'hq_t2' : 'hq_t1',
        hqAnc.buildTx * TILE_SIZE,
        hqAnc.buildTy * TILE_SIZE - 12,
        4.5 * TILE_SIZE,
        2.5 * TILE_SIZE,
        timeSec,
      );
      if (hqNode.underConstruction) {
        const pct = hqNode.constructionRequired
          ? Math.round((hqNode.constructionProgress / hqNode.constructionRequired) * 100)
          : 0;
        drawPixelLandmark(
          ctx,
          bank,
          'construction',
          (hqAnc.buildTx + 3.2) * TILE_SIZE,
          (hqAnc.buildTy + 0.5) * TILE_SIZE,
          2.2 * TILE_SIZE,
          1.8 * TILE_SIZE,
          timeSec,
          pct,
        );
      }
    },
  });

  // 峡谷山塘/水库
  const resNode = game.nodes.water_reservoir;
  if (resNode.level >= 1 || resNode.underConstruction) {
    const a = PIXEL_NODE_ANCHORS.water_reservoir;
    const pct = resNode.constructionRequired
      ? Math.round((resNode.constructionProgress / resNode.constructionRequired) * 100)
      : 0;
    drawList.push({
      sortY: (a.buildTy + 2.2) * TILE_SIZE,
      draw: () =>
        drawPixelLandmark(
          ctx,
          bank,
          resNode.underConstruction ? 'construction' : 'reservoir',
          a.buildTx * TILE_SIZE,
          a.buildTy * TILE_SIZE,
          4.2 * TILE_SIZE,
          2.4 * TILE_SIZE,
          timeSec,
          resNode.underConstruction ? pct : -1,
        ),
    });
  }

  // 四大可建机构（扫盲夜校 / 卫生室 / 公用水碓 / 民兵哨亭）：仅开工或建成后现身！
  const optionalSpecs: Array<{ id: MapNodeId; kind: 'school' | 'clinic' | 'mill' | 'militia' }> = [
    { id: 'slot_education', kind: 'school' },
    { id: 'slot_medical', kind: 'clinic' },
    { id: 'slot_industry', kind: 'mill' },
    { id: 'slot_militia', kind: 'militia' },
  ];
  for (const spec of optionalSpecs) {
    const n = game.nodes[spec.id];
    if (!isNodeVisibleOnMap(game, spec.id)) continue;
    const a = PIXEL_NODE_ANCHORS[spec.id];
    const pct = n.constructionRequired
      ? Math.round((n.constructionProgress / n.constructionRequired) * 100)
      : 0;
    drawList.push({
      sortY: (a.buildTy + 2.1) * TILE_SIZE,
      draw: () =>
        drawPixelLandmark(
          ctx,
          bank,
          n.underConstruction ? 'construction' : spec.kind,
          a.buildTx * TILE_SIZE,
          a.buildTy * TILE_SIZE - 8,
          2.8 * TILE_SIZE,
          2.2 * TILE_SIZE,
          timeSec,
          n.underConstruction ? pct : -1,
        ),
    });
  }

  // 农田/干渠正在施工时，在对应地块边缘显示施工脚手架与进度
  for (const fid of ['team1_valley', 'team2_slope', 'team3_terrace', 'team4_forestry', 'water_canal'] as const) {
    const n = game.nodes[fid];
    if (!n.underConstruction) continue;
    const a = PIXEL_NODE_ANCHORS[fid];
    const pct = n.constructionRequired
      ? Math.round((n.constructionProgress / n.constructionRequired) * 100)
      : 0;
    drawList.push({
      sortY: (a.buildTy + 2) * TILE_SIZE,
      draw: () =>
        drawPixelLandmark(
          ctx,
          bank,
          'construction',
          a.buildTx * TILE_SIZE,
          a.buildTy * TILE_SIZE,
          2.5 * TILE_SIZE,
          2 * TILE_SIZE,
          timeSec,
          pct,
        ),
    });
  }

  // 3d. 5 组水牛犁田动画（春/夏/秋活跃）
  runtime.oxen.forEach((ox, idx) => {
    if (game.season !== 'winter') {
      ox.x += ox.dir * ox.speed * simSpeedMult * dt;
      if (ox.x > ox.maxX) {
        ox.x = ox.maxX;
        ox.dir = -1;
      } else if (ox.x < ox.minX) {
        ox.x = ox.minX;
        ox.dir = 1;
      }
    }
    const oxFrame = (Math.floor(timeSec * 2.5 + idx) % 2) as 0 | 1;
    drawList.push({
      sortY: ox.y,
      draw: () =>
        drawPixelWorker(ctx, bank, 'ox_plow', ox.x, ox.y, ox.dir > 0, oxFrame, isRaining, false),
    });
  });

  // 3e. 52 名清晰多帧像素小人（按排工比例真实往返农田、晒谷场、林坡、工地干活！）
  const rush = getSolarTerm(Math.min(23, game.solarTermIndex)).isDoubleRush;
  const carryGold = game.season === 'autumn' || game.season === 'summer';

  runtime.workers.forEach((w) => {
    const regular = WORKER_ROUTES[w.routeIndex];
    const returnToFields = rush && (regular.role === 'builder' || regular.role === 'forestry');
    const route = returnToFields ? WORKER_ROUTES[[1, 2, 4, 11, 11][w.id % 5]] : regular;
    const pts = route.points;
    // Advance in tiles, not whole route segments. Long roads used to fling workers across the village.
    w.segProgress %= pts.length;
    const segment = Math.floor(w.segProgress);
    const from = pts[segment], to = pts[(segment + 1) % pts.length];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const pace = route.role === 'builder' ? .65 + game.currentPlan.hydraulicRatio / 40 : 1;
    w.segProgress = (w.segProgress + w.speedTilesPerSec * pace * simSpeedMult * dt / length) % pts.length;
    const idxA = Math.floor(w.segProgress) % pts.length;
    const idxB = (idxA + 1) % pts.length;
    const frac = w.segProgress - Math.floor(w.segProgress);
    const ax = pts[idxA][0] * TILE_SIZE;
    const ay = pts[idxA][1] * TILE_SIZE;
    const bx = pts[idxB][0] * TILE_SIZE;
    const by = pts[idxB][1] * TILE_SIZE;

    const px = ax + (bx - ax) * frac + w.jitterX + 16;
    const py = ay + (by - ay) * frac + w.jitterY + 18;
    const facingLeft = bx < ax;
    const frame = (Math.floor(timeSec * (4.2 + (w.id % 3) * 0.4) + w.id) % 2) as 0 | 1;

    const type = returnToFields ? (route.role === 'villager' ? 'carrier' : 'farmer_hoe') : w.spriteType;
    const planting = route.zone === 'team1_valley' && route.role === 'farmer' && (rush || game.season === 'spring');
    drawList.push({
      sortY: py,
      draw: () =>
        drawPixelWorker(ctx, bank, type, px, py, facingLeft, frame, isRaining, carryGold, planting),
    });
  });

  for (const node of Object.values(game.nodes)) {
    if (!node.underConstruction || node.pausedForDoubleRush || !isNodeVisibleOnMap(game, node.id)) continue;
    const a = PIXEL_NODE_ANCHORS[node.id];
    for (let i = 0; i < 4; i++) {
      const phase = timeSec * 1.45 + i;
      const x = a.buildTx * TILE_SIZE + (node.id === 'hq_granary' ? 100 : 0)
        + i * 28 + (i % 2 ? 0 : Math.sin(phase) * 15);
      const y = (a.buildTy + 2.4) * TILE_SIZE + (i % 2 ? 0 : 15);
      drawList.push({ sortY: y, draw: () => drawPixelWorker(ctx, bank, i % 2 ? 'farmer_hoe' : 'carrier',
        x, y, Math.cos(phase) < 0, Math.floor(phase * 3) % 2 ? 1 : 0, isRaining, false) });
    }
  }

  // 深度排序绘制
  drawList.sort((a, b) => a.sortY - b.sortY);
  for (const item of drawList) {
    item.draw();
  }

  // 4. 20 亩试验田精致小红旗标牌（仅在试验田激活时显示）
  if (game.trialPlot.active) {
    const t1 = PIXEL_NODE_ANCHORS[game.trialPlot.hostTeamId];
    const fx = t1.px - 96;
    const fy = t1.py - 84;
    ctx.fillStyle = '#1B365D';
    ctx.fillRect(fx, fy, 74, 18);
    ctx.strokeStyle = '#F6EDD9';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(fx, fy, 74, 18);
    ctx.fillStyle = '#FFF8EC';
    ctx.font = 'bold 10px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('20亩试验田', fx + 37, fy + 13);
  }

  // 5. 四季氛围光与雨滴天气粒子层
  ctx.fillStyle = pal.ambientTint;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  if (isRaining) {
    ctx.strokeStyle = 'rgba(215, 236, 245, 0.52)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const drop of runtime.raindrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.25 * dt;
      if (drop.y > WORLD_H) {
        drop.y = 0;
        drop.x = (drop.x + WORLD_W) % WORLD_W;
      }
      if (drop.x < 0) drop.x += WORLD_W;
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.len);
    }
    ctx.stroke();
  }

  // 6. 竣工落成红绸烟花动效
  if (celebratingNodeId && isNodeVisibleOnMap(game, celebratingNodeId)) {
    const anc = PIXEL_NODE_ANCHORS[celebratingNodeId];
    const pulse = Math.sin(timeSec * 8) * 4;
    ctx.save();
    ctx.fillStyle = '#C62F2A';
    ctx.fillRect(anc.px - 46, anc.py - 68 + pulse, 92, 24);
    ctx.strokeStyle = '#F5D37A';
    ctx.lineWidth = 2;
    ctx.strokeRect(anc.px - 46, anc.py - 68 + pulse, 92, 24);
    ctx.fillStyle = '#FFF8EC';
    ctx.font = 'bold 12px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('红绸落成！', anc.px, anc.py - 52 + pulse);
    ctx.restore();
  }

  // 7. 精简醒目的像素村标（仅画可见节点，绝无空坪/预留地！平时轻巧不挡小人）
  for (const id of Object.keys(PIXEL_NODE_ANCHORS) as MapNodeId[]) {
    if (!isNodeVisibleOnMap(game, id)) continue;
    const node = game.nodes[id];
    const anc = PIXEL_NODE_ANCHORS[id];
    const isSel = selectedNodeId === id;
    const isHov = hoveredNodeId === id;
    const label = (node.level === 0 && node.underConstruction ? getNextBlueprint(node)?.name ?? '施工中' : node.name)
      + (node.pausedForDoubleRush ? ' · 回田双抢' : '');
    const lx = Math.round(anc.px);
    const ly = Math.round(anc.hitBox.y + (id === 'water_reservoir' ? 10 : 14));

    ctx.font = 'bold 16px "Microsoft YaHei", "SimSun", serif';
    const textW = Math.ceil(ctx.measureText(label).width);
    const bw = textW + 18;
    const bh = 26;

    ctx.fillStyle = isSel ? '#B92B27' : isHov ? '#332418' : 'rgba(30, 22, 15, 0.88)';
    ctx.fillRect(lx - bw / 2, ly - bh / 2, bw, bh);
    ctx.strokeStyle = isSel || isHov ? '#FFE5A0' : '#C9AE7E';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx - bw / 2, ly - bh / 2, bw, bh);

    ctx.fillStyle = '#FAF3E3';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx, ly + 5);
  }
}

function drawBridge(ctx: CanvasRenderingContext2D) {
  const x = 16 * TILE_SIZE, y = 15 * TILE_SIZE;
  ctx.fillStyle = '#593e28';
  ctx.fillRect(x - 3, y - 6, 38, 46);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#b7844d' : '#cf9d5f';
    ctx.fillRect(x - 2, y - 5 + i * 6, 36, 5);
  }
  for (const dx of [-3, 31]) {
    ctx.fillStyle = '#634027';
    ctx.fillRect(x + dx, y - 10, 4, 46);
    ctx.fillStyle = '#e5bf82';
    ctx.fillRect(x + dx, y - 10, 4, 3);
  }
}

function drawVillageDetails(ctx: CanvasRenderingContext2D) {
  const block = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const shadow = (x: number, y: number, width: number) => {
    block('rgba(67,45,24,.11)', x - 4, y - 2, width + 10, 5);
    block('rgba(67,45,24,.18)', x, y - 3, width, 5);
  };
  for (const [x,y] of [[726,655],[755,661],[933,654],[634,550],[1002,832]]) {
    shadow(x - 16, y, 35);
    block('#82603a', x - 16, y - 6, 35, 8);
    for (let j = 0; j < 7; j++) {
      const w = 16 - Math.floor(j * j / 4);
      block('#ac732f', x - w, y - 5 - j * 4, w * 2, 5);
      block(j % 2 ? '#d99d39' : '#e7b84d', x - w, y - 5 - j * 4, w + 5, 4);
      block('#f7d788', x - w + 3, y - 5 - j * 4, 4, 3);
    }
    block('#815531', x - 11, y - 21, 23, 2);
  }
  shadow(675, 604, 48);
  block('#803527', 671, 566, 56, 5);
  block('#cc5035', 675, 563, 48, 4);
  for (const x of [678, 715]) block('#563521', x, 570, 5, 34);
  block('#754528', 674, 570, 50, 25);
  block('#223d34', 677, 573, 44, 19);
  block('#c5432e', 680, 575, 9, 14);
  for (let i = 0; i < 3; i++) block('#eee5ba', 693, 576 + 5 * i, 23 - i * 3, 2);
  shadow(935, 580, 34);
  block('#575747', 937, 566, 30, 14);
  block('#afa791', 935, 562, 34, 10);
  block('#274653', 940, 564, 24, 5);
  for (const x of [938,962]) block('#634229', x, 544, 4, 23);
  block('#976538', 934, 546, 36, 5);
  block('#d7b278', 952, 548, 2, 17);
  for (const [x,y] of [[617,710],[1065,539],[863,776],[680,846]]) {
    shadow(x, y + 6, 28);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) {
      const dx = x + i * 7 + j * 3, dy = y - j * 6;
      block('#623b21', dx, dy, 7, 7);
      block('#d79a5b', dx + 1, dy + 1, 5, 4);
    }
  }
}
