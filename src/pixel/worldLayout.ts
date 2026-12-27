/**
 * 桂北红旗村固定拓扑像素地图布局定义（52×32 瓦片，每瓦片 32×32 像素 = 1664×1024）
 * 严格落实用户要求：
 * - 正中央铺满热气腾腾的桂北连片瓦房农舍村落（22 栋错落农舍 + 院墙 + 菜畦 + 炊烟 + 大榕树 + 宽阔晒谷场 + 社部粮仓）
 * - 四周紧凑环绕四队耕作区与峡谷水系，消除大块死空地
 * - 4 个可建机构（夜校、卫生室、公用水碓、民兵哨亭）平时是自然村边草地/竹林/溪岸，不画任何空坪或预留地标记，开工才出工地、竣工才成建筑！
 */

import type { MapNodeId } from '../engine/types';
import { MAP_COLS, MAP_ROWS, TILE_SIZE } from './palette';

export type TileKind =
  | 'sky_mountain'
  | 'grass'
  | 'road'
  | 'village_yard'
  | 'drying_yard'
  | 'river'
  | 'canal_main'
  | 'canal_branch'
  | 'reservoir_basin'
  | 'team1_paddy'
  | 'team2_slope'
  | 'team3_terrace'
  | 'team4_forest'
  | 'village_garden';

export interface VillageHouseSpec {
  id: string;
  tx: number;
  ty: number;
  wTiles: number; // 2 or 3 tiles wide
  variant: 'clay_tile' | 'brick_tile' | 'courtyard' | 'barn';
  hasChimney: boolean;
}

export interface TreeSpec {
  tx: number;
  ty: number;
  kind: 'banyan' | 'pine' | 'bamboo' | 'tung';
}

export interface PixelZoneAnchor {
  id: MapNodeId;
  /** 像素中心坐标（在 1664×1024 世界坐标系内） */
  px: number;
  py: number;
  /** 瓦片锚点 */
  tx: number;
  ty: number;
  /** 交互点击/高亮矩形边界（像素） */
  hitBox: { x: number; y: number; w: number; h: number };
  /** 建筑/工地占地锚点（用于绘制 1→3 级像素建筑或施工脚手架） */
  buildTx: number;
  buildTy: number;
}

/** 11 个固定拓扑节点在像素世界中的精准位置（全部位于画面安全区内） */
export const PIXEL_NODE_ANCHORS: Record<MapNodeId, PixelZoneAnchor> = {
  hq_granary: {
    id: 'hq_granary',
    tx: 25,
    ty: 17,
    px: 25.5 * TILE_SIZE,
    py: 17.5 * TILE_SIZE,
    hitBox: { x: 21 * TILE_SIZE, y: 14 * TILE_SIZE, w: 10 * TILE_SIZE, h: 7 * TILE_SIZE },
    buildTx: 23,
    buildTy: 15,
  },
  team1_valley: {
    id: 'team1_valley',
    tx: 10,
    ty: 21,
    px: 10.5 * TILE_SIZE,
    py: 21.5 * TILE_SIZE,
    hitBox: { x: 4 * TILE_SIZE, y: 16 * TILE_SIZE, w: 12 * TILE_SIZE, h: 12 * TILE_SIZE },
    buildTx: 7,
    buildTy: 19,
  },
  team2_slope: {
    id: 'team2_slope',
    tx: 24,
    ty: 11,
    px: 24.5 * TILE_SIZE,
    py: 11 * TILE_SIZE,
    hitBox: { x: 17 * TILE_SIZE, y: 9 * TILE_SIZE, w: 14 * TILE_SIZE, h: 5 * TILE_SIZE },
    buildTx: 22,
    buildTy: 10,
  },
  team3_terrace: {
    id: 'team3_terrace',
    tx: 40,
    ty: 11,
    px: 40.5 * TILE_SIZE,
    py: 11 * TILE_SIZE,
    hitBox: { x: 33 * TILE_SIZE, y: 8 * TILE_SIZE, w: 15 * TILE_SIZE, h: 6 * TILE_SIZE },
    buildTx: 38,
    buildTy: 10,
  },
  team4_forestry: {
    id: 'team4_forestry',
    tx: 42,
    ty: 22,
    px: 42.5 * TILE_SIZE,
    py: 22 * TILE_SIZE,
    hitBox: { x: 36 * TILE_SIZE, y: 16 * TILE_SIZE, w: 13 * TILE_SIZE, h: 12 * TILE_SIZE },
    buildTx: 40,
    buildTy: 20,
  },
  water_reservoir: {
    id: 'water_reservoir',
    tx: 11,
    ty: 8,
    px: 11.5 * TILE_SIZE,
    py: 8.5 * TILE_SIZE,
    hitBox: { x: 8 * TILE_SIZE, y: 6 * TILE_SIZE, w: 7 * TILE_SIZE, h: 5 * TILE_SIZE },
    buildTx: 9,
    buildTy: 7,
  },
  water_canal: {
    id: 'water_canal',
    tx: 25,
    ty: 8,
    px: 25.5 * TILE_SIZE,
    py: 8.5 * TILE_SIZE,
    hitBox: { x: 16 * TILE_SIZE, y: 7 * TILE_SIZE, w: 18 * TILE_SIZE, h: 2.5 * TILE_SIZE },
    buildTx: 24,
    buildTy: 7,
  },
  // 以下 4 个机构节点在未建且未施工时完全隐于村边树林/溪岸，不渲染名牌也不画空槽！
  slot_education: {
    id: 'slot_education',
    tx: 20,
    ty: 24,
    px: 20.5 * TILE_SIZE,
    py: 24.5 * TILE_SIZE,
    hitBox: { x: 18 * TILE_SIZE, y: 23 * TILE_SIZE, w: 5 * TILE_SIZE, h: 4 * TILE_SIZE },
    buildTx: 19,
    buildTy: 23,
  },
  slot_medical: {
    id: 'slot_medical',
    tx: 31,
    ty: 24,
    px: 31.5 * TILE_SIZE,
    py: 24.5 * TILE_SIZE,
    hitBox: { x: 29 * TILE_SIZE, y: 23 * TILE_SIZE, w: 5 * TILE_SIZE, h: 4 * TILE_SIZE },
    buildTx: 30,
    buildTy: 23,
  },
  slot_industry: {
    id: 'slot_industry',
    tx: 15,
    ty: 15,
    px: 15.5 * TILE_SIZE,
    py: 15.5 * TILE_SIZE,
    hitBox: { x: 13 * TILE_SIZE, y: 14 * TILE_SIZE, w: 5 * TILE_SIZE, h: 4 * TILE_SIZE },
    buildTx: 12.8,
    buildTy: 14,
  },
  slot_militia: {
    id: 'slot_militia',
    tx: 34,
    ty: 18,
    px: 34.5 * TILE_SIZE,
    py: 18.5 * TILE_SIZE,
    hitBox: { x: 32 * TILE_SIZE, y: 17 * TILE_SIZE, w: 4 * TILE_SIZE, h: 4 * TILE_SIZE },
    buildTx: 33,
    buildTy: 16.8,
  },
};

/**
 * 村落中心连片桂北瓦房农舍群（22 栋有烟火气的民居，彻底消灭中间大片空地！）
 * 紧邻社部、晒谷场与村路错落排布
 */
export const VILLAGE_HOUSES: VillageHouseSpec[] = [
  // 村西片农舍（紧贴晒谷场西侧与进一队村道）
  { id: 'h1', tx: 17.45, ty: 14.85, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h2', tx: 17.35, ty: 17.4, wTiles: 2, variant: 'brick_tile', hasChimney: true },
  { id: 'h3', tx: 17.3, ty: 21.2, wTiles: 2, variant: 'clay_tile', hasChimney: false },
  { id: 'h4', tx: 20, ty: 16.2, wTiles: 2, variant: 'courtyard', hasChimney: true },
  { id: 'h5', tx: 20, ty: 21.2, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  // 村南片农舍（晒谷场南侧成排老瓦房，热气腾腾）
  { id: 'h6', tx: 23, ty: 21.35, wTiles: 2, variant: 'courtyard', hasChimney: true },
  { id: 'h7', tx: 27.4, ty: 21.4, wTiles: 2, variant: 'brick_tile', hasChimney: true },
  { id: 'h8', tx: 30.2, ty: 21.15, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h9', tx: 24, ty: 25, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h10', tx: 27, ty: 25, wTiles: 2, variant: 'courtyard', hasChimney: true },
  { id: 'h11', tx: 21.6, ty: 27.45, wTiles: 2, variant: 'clay_tile', hasChimney: false },
  { id: 'h12', tx: 25, ty: 27.5, wTiles: 2, variant: 'brick_tile', hasChimney: true },
  { id: 'h13', tx: 28.1, ty: 27.4, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  // 村东片农舍（朝向四队林坡与三队山路）
  { id: 'h14', tx: 31.45, ty: 15, wTiles: 2, variant: 'brick_tile', hasChimney: true },
  { id: 'h15', tx: 33.65, ty: 15, wTiles: 2, variant: 'clay_tile', hasChimney: false },
  { id: 'h16', tx: 30.8, ty: 17.45, wTiles: 2, variant: 'courtyard', hasChimney: true },
  { id: 'h17', tx: 33, ty: 21, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h18', tx: 34, ty: 24, wTiles: 2, variant: 'barn', hasChimney: false },
  // 村北巷农舍（社部北侧小巷，面朝二队缓坡）
  { id: 'h19', tx: 20, ty: 13.85, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h20', tx: 29.35, ty: 14, wTiles: 2, variant: 'clay_tile', hasChimney: true },
  { id: 'h21', tx: 16, ty: 25, wTiles: 2, variant: 'barn', hasChimney: false },
  { id: 'h22', tx: 31, ty: 27, wTiles: 2, variant: 'clay_tile', hasChimney: true },
];

/** 村口古榕、溪岸翠竹、山脚松柏与林坡油桐树 */
export const VILLAGE_TREES: TreeSpec[] = [
  { tx: 15.4, ty: 21, kind: 'banyan' },
  { tx: 36.2, ty: 21.5, kind: 'banyan' },
  { tx: 15, ty: 17, kind: 'bamboo' },
  { tx: 14, ty: 17.8, kind: 'bamboo' },
  { tx: 16, ty: 23, kind: 'bamboo' },
  { tx: 3, ty: 14, kind: 'pine' },
  { tx: 5, ty: 11, kind: 'pine' },
  { tx: 15, ty: 11.5, kind: 'bamboo' },
  { tx: 32, ty: 11, kind: 'pine' },
  { tx: 48, ty: 12, kind: 'pine' },
  { tx: 49, ty: 15, kind: 'pine' },
  { tx: 2, ty: 26, kind: 'bamboo' },
  { tx: 4, ty: 29, kind: 'pine' },
  { tx: 19, ty: 29, kind: 'bamboo' },
  { tx: 35, ty: 28, kind: 'pine' },
  { tx: 48, ty: 28, kind: 'tung' },
];

/** 构建静态逻辑网格（TileKind[row][col]） */
export function buildTileGrid(): TileKind[][] {
  const grid: TileKind[][] = Array.from({ length: MAP_ROWS }, () =>
    Array.from({ length: MAP_COLS }, () => 'grass' as TileKind),
  );

  // 1. 北面天际与喀斯特孤峰群（rows 0..6）
  for (let r = 0; r <= 6; r++) {
    for (let c = 0; c < MAP_COLS; c++) {
      grid[r][c] = 'sky_mountain';
    }
  }

  // 2. 西北峡谷水口蓄水盆地（cols 9..13, rows 6..9）
  for (let r = 6; r <= 9; r++) {
    for (let c = 9; c <= 13; c++) {
      grid[r][c] = 'reservoir_basin';
    }
  }

  // 3. 一队河谷近田（西南水田片区 cols 5..14, rows 16..27）
  for (let r = 16; r <= 27; r++) {
    for (let c = 5; c <= 14; c++) {
      grid[r][c] = 'team1_paddy';
    }
  }

  // 4. 二队丘陵缓坡（中北坡地 cols 17..30, rows 9..13）
  for (let r = 9; r <= 13; r++) {
    for (let c = 17; c <= 30; c++) {
      grid[r][c] = 'team2_slope';
    }
  }

  // 5. 三队高坡三跑田 / 梯田（东北高坡 cols 33..47, rows 8..13）
  for (let r = 8; r <= 13; r++) {
    for (let c = 33; c <= 47; c++) {
      grid[r][c] = 'team3_terrace';
    }
  }

  // 6. 四队山坳林坡（东南甘蔗/油桐/八角 cols 37..48, rows 16..27）
  for (let r = 16; r <= 27; r++) {
    for (let c = 37; c <= 48; c++) {
      grid[r][c] = 'team4_forest';
    }
  }

  // 7. 中心大队村落平坝与院落菜畦（cols 17..35, rows 14..28）
  for (let r = 14; r <= 28; r++) {
    for (let c = 17; c <= 35; c++) {
      grid[r][c] = 'village_yard';
    }
  }
  // 村边点缀菜畦
  for (let r = 24; r <= 26; r++) {
    for (let c = 18; c <= 20; c++) {
      grid[r][c] = 'village_garden';
    }
    for (let c = 31; c <= 33; c++) {
      grid[r][c] = 'village_garden';
    }
  }

  // 8. 社部与中心大晒谷场（正中心 cols 23..29, rows 16..20）
  for (let r = 16; r <= 20; r++) {
    for (let c = 23; c <= 29; c++) {
      grid[r][c] = 'drying_yard';
    }
  }

  // 9. 贯穿西侧河谷的自然溪流（从峡谷口流向西南河谷出图）
  const riverPath: Array<[number, number]> = [
    [9, 10], [10, 9], [11, 8], [12, 7], [13, 6], [14, 5], [15, 4],
    [16, 4], [17, 4], [18, 3], [19, 3], [20, 3], [21, 3], [22, 3],
    [23, 3], [24, 4], [25, 4], [26, 4], [27, 5], [28, 6], [29, 7], [30, 8], [31, 9],
  ];
  for (const [r, c] of riverPath) {
    if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS) {
      grid[r][c] = 'river';
      if (c + 1 < MAP_COLS) {
        grid[r][c + 1] = 'river';
      }
    }
  }
  // 溪水支流流经村西（供水碓坊落位）
  for (let c = 6; c <= 16; c++) {
    grid[15][c] = 'river';
  }

  // 10. 输水干渠（峡谷水口 13,8 -> 二队上方 -> 三队高坡 39,8）
  for (let c = 14; c <= 39; c++) {
    grid[8][c] = 'canal_main';
  }
  // 二队支渠（从干渠向下灌溉二队缓坡）
  for (let r = 9; r <= 12; r++) {
    grid[r][23] = 'canal_branch';
  }

  // 11. 纵横全村与四队的乡间土路网络（小人真实沿路往返行走！）
  // 东西主村道（连一队 <-> 晒谷场中心 <-> 四队）
  for (let c = 11; c <= 40; c++) {
    grid[19][c] = grid[19][c] === 'drying_yard' ? 'drying_yard' : 'road';
  }
  // 南北主村道（连二队缓坡 <-> 社部晒谷场 <-> 村南民居）
  for (let r = 12; r <= 23; r++) {
    const lane = r < 18 ? 28 : 26;
    if (grid[r][lane] !== 'drying_yard') grid[r][lane] = 'road';
  }
  // 东北山路（村东 -> 三队高坡）
  for (let r = 12; r <= 19; r++) {
    grid[r][36] = 'road';
  }
  for (let c = 36; c <= 41; c++) {
    grid[12][c] = 'road';
  }
  // 西北水库工地小道
  for (let r = 10; r <= 19; r++) {
    if (r !== 15) grid[r][16] = 'road';
  }
  for (let c = 12; c <= 16; c++) {
    grid[10][c] = 'road';
  }
  // 村南横向巷道
  for (let c = 18; c <= 34; c++) {
    grid[23][c] = 'road';
  }

  return grid;
}

/** 固定步行路径关键点（供像素小人在村落、田块、晒谷场、水库工地间真实往返行走！） */
export interface WaypointRoute {
  id: string;
  role: 'farmer' | 'carrier' | 'builder' | 'forestry' | 'villager';
  zone: MapNodeId;
  points: Array<[number, number]>; // 瓦片坐标 [tx, ty]
}

export const WORKER_ROUTES: WaypointRoute[] = [
  // 一队河谷水田插秧/割稻/挑谷回晒谷场
  {
    id: 'r_t1_carry',
    role: 'carrier',
    zone: 'team1_valley',
    points: [
      [25, 19.25], [21, 19.25], [16, 19], [12, 19], [10, 22], [12, 19], [16, 19.25], [21, 19.25],
    ],
  },
  {
    id: 'r_t1_field_a',
    role: 'farmer',
    zone: 'team1_valley',
    points: [
      [7, 18], [13, 18], [13, 21], [7, 21],
    ],
  },
  {
    id: 'r_t1_field_b',
    role: 'farmer',
    zone: 'team1_valley',
    points: [
      [7, 23], [13, 23], [13, 26], [7, 26],
    ],
  },
  // 二队丘陵缓坡耕作与运粮
  {
    id: 'r_t2_carry',
    role: 'carrier',
    zone: 'team2_slope',
    points: [
      [28, 18], [28, 14], [28, 11], [20, 11], [28, 11], [28, 14],
    ],
  },
  {
    id: 'r_t2_field',
    role: 'farmer',
    zone: 'team2_slope',
    points: [
      [18, 10], [29, 10], [29, 12], [18, 12],
    ],
  },
  // 三队高坡修梯田/种玉米红薯
  {
    id: 'r_t3_carry',
    role: 'builder',
    zone: 'team3_terrace',
    points: [
      [28, 19], [36, 19], [36, 12], [40, 12], [36, 12], [36, 19],
    ],
  },
  {
    id: 'r_t3_field',
    role: 'farmer',
    zone: 'team3_terrace',
    points: [
      [35, 9.5], [45, 9.5], [45, 12], [35, 12],
    ],
  },
  // 四队山坳林坡砍蔗/采桐果运回村
  {
    id: 'r_t4_carry',
    role: 'forestry',
    zone: 'team4_forestry',
    points: [
      [27, 19], [35, 19], [40, 19], [43, 23], [40, 19], [35, 19],
    ],
  },
  {
    id: 'r_t4_slope',
    role: 'forestry',
    zone: 'team4_forestry',
    points: [
      [38, 18], [46, 18], [46, 25], [38, 25],
    ],
  },
  // 峡谷水口 & 干渠冬修挑石工队
  {
    id: 'r_res_build',
    role: 'builder',
    zone: 'water_reservoir',
    points: [
      [22, 19.25], [16, 19.25], [16, 10], [11.5, 10], [16, 10], [16, 19.25],
    ],
  },
  {
    id: 'r_canal_build',
    role: 'builder',
    zone: 'water_canal',
    points: [
      [15, 8.3], [25, 8.3], [36, 8.3], [25, 8.3],
    ],
  },
  // 中心村落日常走动、晒谷场翻晒、进出社部
  {
    id: 'r_village_yard',
    role: 'villager',
    zone: 'hq_granary',
    points: [
      [23, 17.7], [28, 17.7], [28, 19.45], [24, 19.45], [23, 19],
    ],
  },
  {
    id: 'r_village_lane',
    role: 'villager',
    zone: 'hq_granary',
    points: [
      [22.5, 23], [26, 23], [28.9, 23], [26, 23], [26, 19.5], [26, 23],
    ],
  },
];
