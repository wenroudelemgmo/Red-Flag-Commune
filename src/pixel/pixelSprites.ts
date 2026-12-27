/**
 * 2D 像素风精灵图集加载器与同色板高清像素渲染原语
 * 优先无缝渲染 Dots 落盘到 /assets/pixel/ 的真像素透明 PNG（建筑、民居、树木、2帧小人与水牛）；
 * 同时内建同调色板（1950s 广西山水《星露谷》/《开罗》感）的精细手绘像素绘制函数，
 * 确保任意精灵未加载完成前或缺失时仍呈现统一、清晰、零违和的 2D 像素艺术！
 */

import type { Season } from '../engine/types';
import { hash2D, type SeasonPalette } from './palette';

export type PixelAssetKey =
  | 'house_clay_1'
  | 'house_brick_1'
  | 'house_courtyard_1'
  | 'tree_banyan'
  | 'tree_bamboo'
  | 'hq_granary_t1'
  | 'hq_granary_t2'
  | 'reservoir_t1'
  | 'school_t1'
  | 'clinic_t1'
  | 'mill_t1'
  | 'militia_t1'
  | 'construction_site'
  | 'worker_farmer_walk'
  | 'worker_farmer_hoe'
  | 'worker_carrier_walk'
  | 'worker_woman_work'
  | 'worker_ox_plow';

const PIXEL_ASSET_URLS: Record<PixelAssetKey, string> = {
  house_clay_1: '/assets/pixel/village/house_clay_1.png',
  house_brick_1: '/assets/pixel/village/house_brick_1.png',
  house_courtyard_1: '/assets/pixel/village/house_courtyard_1.png',
  tree_banyan: '/assets/pixel/village/tree_banyan.png',
  tree_bamboo: '/assets/pixel/village/tree_bamboo.png',
  hq_granary_t1: '/assets/pixel/buildings/hq_granary_t1.png',
  hq_granary_t2: '/assets/pixel/buildings/hq_granary_t2.png',
  reservoir_t1: '/assets/pixel/buildings/reservoir_t1.png',
  school_t1: '/assets/pixel/buildings/school_t1.png',
  clinic_t1: '/assets/pixel/buildings/clinic_t1.png',
  mill_t1: '/assets/pixel/buildings/mill_t1.png',
  militia_t1: '/assets/pixel/buildings/militia_t1.png',
  construction_site: '/assets/pixel/buildings/construction_site.png',
  worker_farmer_walk: '/assets/pixel/sprites/worker_farmer_walk.png',
  worker_farmer_hoe: '/assets/pixel/sprites/worker_farmer_hoe.png',
  worker_carrier_walk: '/assets/pixel/sprites/worker_carrier_walk.png',
  worker_woman_work: '/assets/pixel/sprites/worker_woman_work.png',
  worker_ox_plow: '/assets/pixel/sprites/worker_ox_plow.png',
};

export interface PixelSpriteBank {
  images: Partial<Record<PixelAssetKey, HTMLImageElement>>;
  ready: Set<PixelAssetKey>;
  failed: Set<PixelAssetKey>;
}

export function createPixelSpriteBank(onAssetReady?: () => void): PixelSpriteBank {
  const bank: PixelSpriteBank = {
    images: {},
    ready: new Set(),
    failed: new Set(),
  };
  if (typeof window === 'undefined') return bank;

  (Object.keys(PIXEL_ASSET_URLS) as PixelAssetKey[]).forEach((key) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const probe = document.createElement('canvas');
      probe.width = probe.height = 32;
      const test = probe.getContext('2d')!;
      test.drawImage(img, 0, 0, 32, 32);
      const rgba = test.getImageData(0, 0, 32, 32).data;
      const transparent = [0, 31, 992, 1023].some(i => rgba[i * 4 + 3] < 24);
      const visible = rgba.some((v, i) => i % 4 === 3 && v > 128);
      if (transparent && visible && (!key.startsWith('worker_') || img.naturalWidth % 2 === 0)) {
        bank.images[key] = img;
        bank.ready.add(key);
        onAssetReady?.();
      } else bank.failed.add(key);
    };
    img.onerror = () => {
      bank.failed.add(key);
    };
    img.src = PIXEL_ASSET_URLS[key];
  });

  return bank;
}

// Fit each source frame uniformly, keeping feet and foundations on the baseline.
function place(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number,
  width: number, height: number, frame?: number) {
  const sw = img.naturalWidth / (frame === undefined ? 1 : 2), sh = img.naturalHeight;
  const scale = Math.min(width / sw, height / sh);
  const w = Math.round(sw * scale), h = Math.round(sh * scale);
  ctx.drawImage(img, (frame ?? 0) * sw, 0, sw, sh, Math.round(x + (width - w) / 2),
    Math.round(y + height - h), w, h);
}

/** 像素块辅助函数：整数坐标，零抗锯齿糊边 */
function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * 绘制桂北青瓦农舍（优先 Dots 像素图，加载前无缝回退至精致同色板手绘像素农舍）
 */
export function drawPixelHouse(
  ctx: CanvasRenderingContext2D,
  bank: PixelSpriteBank,
  x: number,
  y: number,
  w: number,
  h: number,
  variant: 'clay_tile' | 'brick_tile' | 'courtyard' | 'barn',
  hasChimney: boolean,
  season: Season,
  timeSec: number,
  seed: number,
) {
  const key: PixelAssetKey =
    variant === 'courtyard'
      ? 'house_courtyard_1'
      : variant === 'brick_tile'
      ? 'house_brick_1'
      : 'house_clay_1';

  const img = bank.ready.has(key) ? bank.images[key] : undefined;
  if (img) {
    // Dots 方形瓦房底部留白约 1/8，院落图留白约 1/16。
    const baseline = y + h - (variant === 'courtyard' ? 4 : 9);
    pxRect(ctx, x + 1, baseline - 4, w - 2, 6, 'rgba(56,37,16,.12)');
    pxRect(ctx, x + 7, baseline - 5, w - 14, 6, 'rgba(56,37,16,.20)');
    place(ctx, img, x - 4, y - 16, w + 8, h + 16);
  } else {
    // 精致手绘像素桂北农舍（青瓦坡顶 + 土墙/青砖 + 木门窗 + 院墙草垛）
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);

    // 投影
    pxRect(ctx, rx + 4, ry + rh - 6, rw - 4, 8, 'rgba(32, 22, 12, 0.26)');

    // 墙体配色
    const wallMain =
      variant === 'brick_tile' ? '#929894' : variant === 'barn' ? '#B99262' : '#D4BA8B';
    const wallShade =
      variant === 'brick_tile' ? '#707773' : variant === 'barn' ? '#967145' : '#B59668';
    const roofDark = '#39464F';
    const roofMid = '#4D5D67';
    const roofHi = '#677882';

    // 主墙体 + 深褐轮廓
    pxRect(ctx, rx + 4, ry + 18, rw - 8, rh - 22, '#2C221A');
    pxRect(ctx, rx + 6, ry + 20, rw - 12, rh - 26, wallMain);
    // 墙基防潮青石脚
    pxRect(ctx, rx + 6, ry + rh - 12, rw - 12, 6, '#757770');
    // 右侧与檐下阴影
    pxRect(ctx, rx + 6, ry + 20, rw - 12, 4, wallShade);
    pxRect(ctx, rx + rw - 12, ry + 20, 6, rh - 32, wallShade);

    // 青砖砖缝纹理
    if (variant === 'brick_tile') {
      ctx.fillStyle = '#68706C';
      for (let by = ry + 26; by < ry + rh - 14; by += 6) {
        for (let bx = rx + 8; bx < rx + rw - 10; bx += 10) {
          ctx.fillRect(bx + ((by / 6) % 2) * 4, by, 6, 2);
        }
      }
    }

    // 木门与木格窗（冬日或傍晚透出淡淡暖光）
    const doorX = rx + Math.floor(rw / 2) - 5;
    pxRect(ctx, doorX, ry + rh - 22, 10, 16, '#4D321C');
    pxRect(ctx, doorX + 2, ry + rh - 20, 6, 12, '#6A4627');
    pxRect(ctx, rx + 10, ry + 26, 8, 8, '#3B2818');
    pxRect(ctx, rx + 12, ry + 28, 4, 4, season === 'winter' ? '#E9B959' : '#536A73');
    if (rw >= 58) {
      pxRect(ctx, rx + rw - 18, ry + 26, 8, 8, '#3B2818');
      pxRect(ctx, rx + rw - 16, ry + 28, 4, 4, season === 'winter' ? '#E9B959' : '#536A73');
    }

    // 阶梯状像素人字青瓦屋顶
    pxRect(ctx, rx + 2, ry + 14, rw - 4, 8, '#283238');
    pxRect(ctx, rx + 4, ry + 10, rw - 8, 10, roofDark);
    pxRect(ctx, rx + 6, ry + 6, rw - 12, 10, roofMid);
    pxRect(ctx, rx + 10, ry + 2, rw - 20, 6, roofHi);
    // 瓦楞条纹
    ctx.fillStyle = '#334048';
    for (let tx = rx + 8; tx < rx + rw - 10; tx += 6) {
      ctx.fillRect(tx, ry + 8, 2, 10);
    }
    // 屋脊线
    pxRect(ctx, rx + 8, ry + 2, rw - 16, 2, '#92A2AA');

    // 小院围墙与金草垛
    if (variant === 'courtyard') {
      pxRect(ctx, rx + 2, ry + rh - 4, rw - 4, 4, '#A8916A');
      pxRect(ctx, rx + rw - 14, ry + rh - 10, 10, 8, '#C9A14A');
      pxRect(ctx, rx + rw - 12, ry + rh - 12, 6, 4, '#DFBC62');
    }

    // 砖砌烟囱
    if (hasChimney) {
      pxRect(ctx, rx + rw - 16, ry - 4, 6, 10, '#6B5544');
      pxRect(ctx, rx + rw - 17, ry - 5, 8, 2, '#47362A');
    }
  }

  // 像素袅袅炊烟动画（让整座村子立刻活起来！）
  if (hasChimney) {
    const cx = Math.round(x + w - 13);
    const cy = Math.round(y - 4);
    for (let i = 0; i < 5; i++) {
      const phase = (timeSec * 0.43 + seed * 0.37 + i * 0.2) % 1;
      const sx = cx + Math.round(Math.sin(phase * Math.PI * 2 + seed) * 5 + phase * 8);
      const sy = cy - Math.round(phase * 32);
      const size = phase < 0.5 ? 5 : 8;
      const alpha = (1 - phase) * 0.78;
      ctx.fillStyle = `rgba(245, 240, 228, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, size, size);
    }
  }
}

/** 绘制像素树木（大榕树、翠竹、松柏、油桐） */
export function drawPixelTree(
  ctx: CanvasRenderingContext2D,
  bank: PixelSpriteBank,
  x: number,
  y: number,
  kind: 'banyan' | 'pine' | 'bamboo' | 'tung',
  pal: SeasonPalette,
  timeSec: number,
  seed: number,
) {
  const sway = Math.round(Math.sin(timeSec * 1.4 + seed) * 1);

  if (kind === 'banyan' && bank.ready.has('tree_banyan')) {
    place(ctx, bank.images.tree_banyan!, x - 16 + sway, y - 32, 64, 64);
    return;
  }
  if (kind === 'bamboo' && bank.ready.has('tree_bamboo')) {
    place(ctx, bank.images.tree_bamboo!, x - 8 + sway, y - 16, 48, 48);
    return;
  }

  const rx = Math.round(x);
  const ry = Math.round(y);

  // 树影
  pxRect(ctx, rx + 4, ry + 22, 24, 8, 'rgba(30, 24, 14, 0.25)');

  if (kind === 'banyan') {
    // 村口大榕树：粗壮树干 + 垂挂气根 + 宽阔三层绿冠
    pxRect(ctx, rx + 12, ry + 6, 10, 20, '#5A3E28');
    pxRect(ctx, rx + 14, ry + 8, 4, 16, '#755338');
    // 垂挂气根
    pxRect(ctx, rx + 6, ry + 8, 2, 14, '#6A4C32');
    pxRect(ctx, rx + 26, ry + 8, 2, 12, '#6A4C32');
    // 茂密树冠
    pxRect(ctx, rx - 4 + sway, ry - 12, 42, 22, '#223B26');
    pxRect(ctx, rx - 2 + sway, ry - 10, 38, 18, pal.treeLeafDark);
    pxRect(ctx, rx + 2 + sway, ry - 16, 30, 16, pal.treeLeafMid);
    pxRect(ctx, rx + 6 + sway, ry - 14, 18, 8, pal.treeLeafLight);
  } else if (kind === 'bamboo') {
    // 翠竹丛
    for (let i = 0; i < 4; i++) {
      const bx = rx + 6 + i * 6;
      pxRect(ctx, bx, ry - 6 + (i % 2) * 4, 2, 28, '#558742');
      pxRect(ctx, bx - 4 + sway, ry - 10 + (i % 2) * 4, 10, 6, pal.treeLeafMid);
      pxRect(ctx, bx - 2 + sway, ry - 12 + (i % 2) * 4, 6, 4, pal.treeLeafLight);
    }
  } else if (kind === 'tung') {
    drawGrove(ctx, rx + 16 + sway, ry + 24, pal, seed, false);
  } else {
    drawGrove(ctx, rx + 16 + sway, ry + 24, pal, seed, true);
  }
}

function drawGrove(ctx: CanvasRenderingContext2D, x: number, y: number, pal: SeasonPalette, seed: number, pine: boolean) {
  for (const side of [-1, 1, 0]) {
    const cx = x + side * 10;
    const top = y - (side ? 20 : 32) - Math.floor(hash2D(x, y, seed + side) * 8);
    pxRect(ctx, cx - 2, top + 8, 4, y - top - 8, '#604832');
    pxRect(ctx, cx - 2, top + 12, 1, y - top - 12, '#aa8053');
    for (let tier = 2; tier >= 0; tier--) {
      const w = pine ? 5 + tier * 3 : 9 + tier;
      const u = cx + (tier === 1 ? 3 : -1), v = top + tier * 6;
      pxRect(ctx, u - w, v + 4, w * 2, 6, pal.treeLeafDark);
      pxRect(ctx, u - w + 2, v + 1, w * 2 - 4, 6, pine ? pal.treeLeafMid : pal.forestLeafA);
      pxRect(ctx, u - w + 3, v, w - 1, 3, pine ? pal.treeLeafLight : pal.forestLeafB);
      pxRect(ctx, u + 2, v + 4, 3, 2, pal.treeLeafLight);
    }
  }
}

/**
 * 绘制核心地标建筑与施工工地（仅在已建或施工中调用，绝不绘制空坪/预留地！）
 */
export function drawPixelLandmark(
  ctx: CanvasRenderingContext2D,
  bank: PixelSpriteBank,
  kind:
    | 'hq_t1'
    | 'hq_t2'
    | 'reservoir'
    | 'school'
    | 'clinic'
    | 'mill'
    | 'militia'
    | 'construction',
  x: number,
  y: number,
  w: number,
  h: number,
  timeSec: number,
  constructionPct = 0,
) {
  const assetMap: Record<typeof kind, PixelAssetKey> = {
    hq_t1: 'hq_granary_t1',
    hq_t2: 'hq_granary_t2',
    reservoir: 'reservoir_t1',
    school: 'school_t1',
    clinic: 'clinic_t1',
    mill: 'mill_t1',
    militia: 'militia_t1',
    construction: 'construction_site',
  };
  const key = assetMap[kind];
  const img = bank.ready.has(key) ? bank.images[key] : undefined;
  const rx = Math.round(x);
  const ry = Math.round(y);

  if (img) {
    const span = Math.min(w, (h + 16) * img.naturalWidth / img.naturalHeight);
    const left = rx + (w - span) / 2;
    pxRect(ctx, left, ry + h - 9, span, 8, 'rgba(48,34,16,.12)');
    pxRect(ctx, left + 7, ry + h - 9, span - 14, 6, 'rgba(48,34,16,.18)');
    place(ctx, img, rx - 8, ry - 14, w + 16, h + 16);
  } else {
    // 同色板精致手绘像素建筑兜底
    if (kind === 'construction') {
      // 施工工地：原木脚手架 + 土石堆 + 飘扬小红旗
      pxRect(ctx, rx + 6, ry + h - 22, w - 12, 18, '#A98A5A');
      pxRect(ctx, rx + 12, ry + h - 28, 28, 12, '#8F7750');
      pxRect(ctx, rx + w - 38, ry + h - 26, 26, 12, '#8A897E');
      // 木脚手架
      pxRect(ctx, rx + 14, ry + 8, 4, h - 18, '#7A4F28');
      pxRect(ctx, rx + w - 18, ry + 8, 4, h - 18, '#7A4F28');
      pxRect(ctx, rx + 10, ry + 18, w - 20, 4, '#9B6B3A');
      pxRect(ctx, rx + 10, ry + 34, w - 20, 4, '#9B6B3A');
      // 工地红旗
      const wave = Math.round(Math.sin(timeSec * 5) * 2);
      pxRect(ctx, rx + w - 14, ry - 8, 2, 22, '#3B2514');
      pxRect(ctx, rx + w - 12, ry - 8, 16 + wave, 9, '#C62F2A');
      pxRect(ctx, rx + w - 9, ry - 5, 3, 3, '#F5D37A');
    } else if (kind === 'hq_t1' || kind === 'hq_t2') {
      const upgraded = kind === 'hq_t2';
      // 社部正房 + 侧翼粮仓
      pxRect(ctx, rx + 4, ry + h - 8, w - 8, 10, 'rgba(30,20,10,0.28)');
      // 社部大屋
      pxRect(ctx, rx + 6, ry + 16, Math.floor(w * 0.52), h - 22, '#2B2017');
      pxRect(ctx, rx + 8, ry + 18, Math.floor(w * 0.52) - 4, h - 26, upgraded ? '#A0A7A1' : '#D2B788');
      pxRect(ctx, rx + 2, ry + 8, Math.floor(w * 0.56), 12, '#3A4952');
      pxRect(ctx, rx + 6, ry + 2, Math.floor(w * 0.5) - 2, 8, '#536670');
      // 门口五角红星与红旗
      pxRect(ctx, rx + 26, ry + 11, 6, 6, '#C82D28');
      pxRect(ctx, rx + 24, ry + h - 22, 12, 16, '#5A341C');
      const wave = Math.round(Math.sin(timeSec * 4) * 2);
      pxRect(ctx, rx + 6, ry - 12, 2, 26, '#3B2514');
      pxRect(ctx, rx + 8, ry - 12, 18 + wave, 10, '#C62F2A');
      pxRect(ctx, rx + 11, ry - 9, 3, 3, '#F5D37A');

      // 右侧粮仓（1级斑驳泥砖 vs 2级齐整青砖双坡大仓）
      const gx = rx + Math.floor(w * 0.56);
      const gw = Math.floor(w * 0.42);
      pxRect(ctx, gx, ry + 18, gw, h - 24, '#2B2017');
      pxRect(ctx, gx + 2, ry + 20, gw - 4, h - 28, upgraded ? '#8D9590' : '#B99463');
      pxRect(ctx, gx - 2, ry + 10, gw + 4, 12, upgraded ? '#374A57' : '#65513D');
      pxRect(ctx, gx + 2, ry + 4, gw - 4, 8, upgraded ? '#4F6675' : '#7E654B');
      pxRect(ctx, gx + Math.floor(gw / 2) - 6, ry + h - 22, 12, 16, '#4B2E1A');
      if (!upgraded) {
        // 1级泥砖墙斑驳补丁
        pxRect(ctx, gx + 6, ry + 28, 8, 6, '#967144');
        pxRect(ctx, gx + gw - 14, ry + 34, 6, 8, '#967144');
      } else {
        // 2级防潮通风窗与青石台基
        pxRect(ctx, gx + 2, ry + h - 12, gw - 4, 6, '#6A716E');
        pxRect(ctx, gx + 8, ry + 24, 6, 4, '#2C3A42');
        pxRect(ctx, gx + gw - 14, ry + 24, 6, 4, '#2C3A42');
      }
    } else if (kind === 'reservoir') {
      // 石砌山塘大坝与泄水木闸
      pxRect(ctx, rx + 4, ry + 8, w - 8, h - 22, '#347A92');
      pxRect(ctx, rx + 10, ry + 14, w - 20, h - 32, '#4A9AB0');
      // 水面波纹
      const shift = Math.floor(timeSec * 8) % 16;
      pxRect(ctx, rx + 14 + shift, ry + 18, 16, 2, '#9ADCE6');
      pxRect(ctx, rx + 36 - shift, ry + 28, 18, 2, '#9ADCE6');
      // 青石砌筑坝体
      pxRect(ctx, rx, ry + h - 22, w, 16, '#7E7D73');
      pxRect(ctx, rx, ry + h - 10, w, 6, '#5A5951');
      // 木闸门
      pxRect(ctx, rx + Math.floor(w / 2) - 8, ry + h - 26, 16, 22, '#6A4424');
      pxRect(ctx, rx + Math.floor(w / 2) - 4, ry + h - 18, 8, 14, '#56B5CA');
    } else if (kind === 'school') {
      // 扫盲夜校：青砖教室 + 温暖油灯窗
      pxRect(ctx, rx + 4, ry + 18, w - 8, h - 22, '#2B2017');
      pxRect(ctx, rx + 6, ry + 20, w - 12, h - 26, '#A3A8A1');
      pxRect(ctx, rx + 2, ry + 10, w - 4, 12, '#3D4C56');
      pxRect(ctx, rx + 8, ry + 4, w - 16, 8, '#556873');
      // 暖黄油灯教室窗
      for (let wx = rx + 12; wx < rx + w - 20; wx += 18) {
        pxRect(ctx, wx, ry + 28, 12, 10, '#462D18');
        pxRect(ctx, wx + 2, ry + 30, 8, 6, '#F4C658');
      }
      pxRect(ctx, rx + Math.floor(w / 2) - 5, ry + h - 18, 10, 12, '#5A341C');
    } else if (kind === 'clinic') {
      // 乡村卫生室：白石灰墙 + 红十字门徽（图形无文字）
      pxRect(ctx, rx + 6, ry + 18, w - 12, h - 22, '#2B2017');
      pxRect(ctx, rx + 8, ry + 20, w - 16, h - 26, '#EAE4D4');
      pxRect(ctx, rx + 4, ry + 10, w - 8, 12, '#3D4C56');
      pxRect(ctx, rx + 10, ry + 4, w - 20, 8, '#596C78');
      // 红十字图形标记
      const cx = rx + Math.floor(w / 2);
      pxRect(ctx, cx - 2, ry + 24, 4, 12, '#C42E2A');
      pxRect(ctx, cx - 6, ry + 28, 12, 4, '#C42E2A');
      pxRect(ctx, cx - 5, ry + h - 18, 10, 12, '#5A3A22');
    } else if (kind === 'mill') {
      // 溪边公用水碓房 + 旋转木水轮动画
      pxRect(ctx, rx + 10, ry + 18, w - 24, h - 22, '#2B2017');
      pxRect(ctx, rx + 12, ry + 20, w - 28, h - 26, '#C4A272');
      pxRect(ctx, rx + 6, ry + 10, w - 16, 12, '#4E4337');
      // 旋转木水轮（8格叶片）
      const wx = rx + w - 14;
      const wy = ry + h - 20;
      const rot = Math.floor(timeSec * 6) % 2;
      pxRect(ctx, wx - 10, wy - 10, 20, 20, '#5A381D');
      pxRect(ctx, wx - 7, wy - 7, 14, 14, '#7E542E');
      pxRect(ctx, wx - 3, wy - 3, 6, 6, '#3D2411');
      if (rot === 0) {
        pxRect(ctx, wx - 12, wy - 2, 24, 4, '#996A3D');
        pxRect(ctx, wx - 2, wy - 12, 4, 24, '#996A3D');
      } else {
        pxRect(ctx, wx - 9, wy - 9, 4, 4, '#996A3D');
        pxRect(ctx, wx + 5, wy + 5, 4, 4, '#996A3D');
        pxRect(ctx, wx + 5, wy - 9, 4, 4, '#996A3D');
        pxRect(ctx, wx - 9, wy + 5, 4, 4, '#996A3D');
      }
      // 水花
      pxRect(ctx, wx - 10, wy + 10, 20, 4, '#AEE1E8');
    } else if (kind === 'militia') {
      // 民兵哨亭 + 飘扬红旗
      pxRect(ctx, rx + 10, ry + 20, w - 20, h - 24, '#2B2017');
      pxRect(ctx, rx + 12, ry + 22, w - 24, h - 28, '#B89D72');
      pxRect(ctx, rx + 6, ry + 12, w - 12, 10, '#44524A');
      const wave = Math.round(Math.sin(timeSec * 5.2) * 2);
      pxRect(ctx, rx + w - 12, ry - 10, 2, 28, '#3B2514');
      pxRect(ctx, rx + w - 10, ry - 10, 18 + wave, 10, '#C62F2A');
    }
  }

  // 若是施工中，在顶部叠加紧凑进度条
  if (kind === 'construction' && constructionPct >= 0) {
    const bw = 64;
    const bx = Math.round(x + w / 2 - bw / 2);
    const by = Math.round(y - 16);
    pxRect(ctx, bx, by, bw, 11, '#162820');
    pxRect(ctx, bx + 1, by + 1, Math.round(((bw - 2) * constructionPct) / 100), 9, '#E0B24A');
    ctx.fillStyle = '#FFF8EC';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${constructionPct}%`, bx + bw / 2, by + 9);
  }
}

export type WorkerSpriteType = 'farmer_walk' | 'farmer_hoe' | 'carrier' | 'woman' | 'ox_plow';

/**
 * 绘制清晰可见的多帧像素小人与耕牛（优先 Dots 2帧水平拼图，加载前使用高辨识度 20×26 像素人偶）
 */
export function drawPixelWorker(
  ctx: CanvasRenderingContext2D,
  bank: PixelSpriteBank,
  type: WorkerSpriteType,
  cx: number,
  cy: number,
  facingLeft: boolean,
  frame: 0 | 1,
  isRaining: boolean,
  carryGold: boolean,
  planting = false,
) {
  const rx = Math.round(cx);
  const ry = Math.round(cy);

  const keyMap: Record<WorkerSpriteType, PixelAssetKey> = {
    farmer_walk: 'worker_farmer_walk',
    farmer_hoe: 'worker_farmer_hoe',
    carrier: 'worker_carrier_walk',
    woman: 'worker_woman_work',
    ox_plow: 'worker_ox_plow',
  };
  const key = keyMap[type];
  const img = bank.ready.has(key) ? bank.images[key] : undefined;

  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(facingLeft ? -1 : 1, 1);

  if (img) {
    const dw = type === 'ox_plow' ? 42 : 23;
    const dh = type === 'ox_plow' ? 34 : 23;
    // 接地阴影
    ctx.fillStyle = 'rgba(26, 18, 10, 0.32)';
    ctx.fillRect(-Math.floor(dw * 0.34), -2, Math.floor(dw * 0.68), 5);
    if (planting) {
      pxRect(ctx, 10, -4, 2, 6, '#32683c');
      pxRect(ctx, 12, -6, 2, 5, '#97ce54');
      if (frame) ctx.rotate(.21);
    }
    if (type === 'ox_plow') {
      // 每帧 96×96，上下仅裁透明留白，保留牵牛人的头顶与犁尖。
      const sw = img.naturalWidth / 2;
      ctx.drawImage(img, frame * sw, 12, sw, 78, -21, -31, dw, dh);
    } else {
      place(ctx, img, -dw / 2, -dh + 2, dw, dh, frame);
    }
    ctx.restore();
    return;
  }

  // ===== 高清手绘像素精灵（2x 像素颗粒，清晰无比！） =====
  if (type === 'ox_plow') {
    // 接地影
    pxRect(ctx, -20, -2, 42, 6, 'rgba(26, 18, 10, 0.30)');
    // 灰黑水牛
    const legShift = frame === 0 ? 0 : 2;
    pxRect(ctx, -18, -18, 22, 12, '#3A3E42');
    pxRect(ctx, -16, -16, 18, 6, '#50565B');
    // 牛头与弯角
    pxRect(ctx, -24, -18, 8, 8, '#303438');
    pxRect(ctx, -26, -21, 4, 3, '#D5CCB8');
    pxRect(ctx, -20, -21, 4, 3, '#D5CCB8');
    // 四条牛腿交替迈步
    pxRect(ctx, -16 + legShift, -6, 3, 6, '#2A2D30');
    pxRect(ctx, -10 - legShift, -6, 3, 6, '#2A2D30');
    pxRect(ctx, -2 + legShift, -6, 3, 6, '#2A2D30');
    pxRect(ctx, 2 - legShift, -6, 3, 6, '#2A2D30');
    // 木犁
    pxRect(ctx, 4, -10, 10, 3, '#7C5129');
    pxRect(ctx, 8, -7, 4, 7, '#5A3A1E');
    // 后面扶犁的戴斗笠农夫
    pxRect(ctx, 14, -22, 10, 4, '#E0BC68'); // 斗笠
    pxRect(ctx, 16, -18, 6, 4, '#E8C29B');  // 脸
    pxRect(ctx, 15, -14, 8, 8, '#2C4968');  // 靛蓝褂
    pxRect(ctx, 15 + legShift, -6, 3, 6, '#2B2B2E');
    pxRect(ctx, 19 - legShift, -6, 3, 6, '#2B2B2E');
    ctx.restore();
    return;
  }

  // 人物脚底影
  pxRect(ctx, -7, -2, 14, 4, 'rgba(26, 18, 10, 0.34)');

  const step = frame === 0 ? 0 : 2;
  const bob = frame === 0 ? 0 : -1;

  // 双腿迈步
  pxRect(ctx, -4 + step, -6, 3, 6, '#2C2A2E');
  pxRect(ctx, 1 - step, -6, 3, 6, '#2C2A2E');
  if (planting && frame) {
    ctx.translate(0, -6);
    ctx.rotate(Math.PI / 4);
    ctx.translate(0, 6);
  }

  // 上衣（男社员靛蓝粗布褂 / 女社员素青或红巾布褂 / 下雨披棕蓑衣）
  const shirt = isRaining
    ? '#8F7143'
    : type === 'woman'
    ? '#3D6F72'
    : type === 'carrier'
    ? '#4D5C6E'
    : '#2B4A6B';
  pxRect(ctx, -5, -15 + bob, 10, 9, '#1F1A17');
  pxRect(ctx, -4, -14 + bob, 8, 8, shirt);

  // 头部与面庞
  pxRect(ctx, -3, -19 + bob, 6, 5, '#EBC49B');

  if (type === 'woman' && !isRaining) {
    // 素布红花头巾
    pxRect(ctx, -4, -22 + bob, 8, 4, '#C84B43');
    pxRect(ctx, 3, -19 + bob, 2, 4, '#C84B43');
  } else {
    // 标志性桂北竹编尖顶斗笠（辨识度极高！）
    pxRect(ctx, -7, -21 + bob, 14, 3, '#6E5028');
    pxRect(ctx, -6, -22 + bob, 12, 3, '#DFBC6B');
    pxRect(ctx, -3, -24 + bob, 6, 2, '#F0D384');
  }

  // 手持农具 / 扁担双筐
  if (planting) {
    pxRect(ctx, 3, -13, 4, 9, '#EBC49B');
    pxRect(ctx, 6, -7, 2, 8, '#316132');
    pxRect(ctx, 8, -9, 2, 6, '#a5d94c');
  } else if (type === 'carrier') {
    // 竹扁担 + 两头竹筐（秋收装金谷 / 基建装青石）
    const sway = frame === 0 ? 0 : 1;
    pxRect(ctx, -13, -15 + bob, 26, 2, '#8F6332');
    // 前后挂绳与竹筐
    pxRect(ctx, -12, -13 + bob, 1, 4, '#5A3A1E');
    pxRect(ctx, 11, -13 + bob, 1, 4, '#5A3A1E');
    pxRect(ctx, -15, -9 + bob + sway, 6, 6, '#9B7542');
    pxRect(ctx, 9, -9 + bob - sway, 6, 6, '#9B7542');
    const loadColor = carryGold ? '#E5B742' : '#8A8D84';
    pxRect(ctx, -14, -11 + bob + sway, 4, 3, loadColor);
    pxRect(ctx, 10, -11 + bob - sway, 4, 3, loadColor);
  } else if (type === 'farmer_hoe' || type === 'woman') {
    // 挥动锄头/镰刀动画
    if (frame === 0) {
      pxRect(ctx, 4, -18 + bob, 2, 12, '#7D5128');
      pxRect(ctx, 5, -19 + bob, 5, 3, '#A9B0B2');
    } else {
      pxRect(ctx, 4, -11 + bob, 10, 2, '#7D5128');
      pxRect(ctx, 12, -10 + bob, 3, 5, '#A9B0B2');
    }
  } else {
    // 肩扛锄头行走
    pxRect(ctx, -6, -18 + bob, 12, 2, '#7D5128');
    pxRect(ctx, -8, -20 + bob, 4, 3, '#A9B0B2');
  }

  ctx.restore();
}

/** 绘制基础草地/农田/水系/道路瓦片的四季质感 */
export function drawPixelTerrainTile(
  ctx: CanvasRenderingContext2D,
  kind: string,
  col: number,
  row: number,
  px: number,
  py: number,
  size: number,
  season: Season,
  pal: SeasonPalette,
  opts: {
    waterFrame: number;
    verticalRoad?: boolean;
    canalStone: boolean;
    canalFlow: number;
    reservoirBuilt: boolean;
    terraceBuilt: boolean;
    floodLeveeBuilt: boolean;
    slopeCanalBuilt: boolean;
    granaryUpgraded: boolean;
    hasGrainOnYard: boolean;
  },
) {
  const h = hash2D(col, row, 91);

  if (kind === 'sky_mountain') {
    // 天空渐变由整层先画，这里只留透明
    return;
  }

  if (kind === 'grass') {
    pxRect(ctx, px, py, size, size, pal.grassBase);
    for (let n = 0; n < 5; n++) {
      const dx = Math.floor(hash2D(col, row, n) * 24), dy = Math.floor(hash2D(row, col, n + 9) * 29);
      pxRect(ctx, px + dx, py + dy, 3 + n, 2, n % 2 ? pal.grassDark : pal.grassLight);
    }
    // 像素小草簇纹理
    if (h > 0.45) {
      pxRect(ctx, px + 6, py + 10, 2, 4, pal.grassDark);
      pxRect(ctx, px + 8, py + 8, 2, 6, pal.grassAccent);
    }
    if (h < 0.35) {
      pxRect(ctx, px + 20, py + 22, 4, 2, pal.grassAccent);
    }
    return;
  }

  if (kind === 'village_yard' || kind === 'road') {
    const road = kind === 'road';
    pxRect(ctx, px, py, size, size, road ? pal.roadBase : '#C4AC82');
    if (road) {
      const vertical = opts.verticalRoad;
      for (const track of [9, 21]) {
        for (let k = 0; k < size; k += 8) {
          const offset = track + Math.round(1.5 * Math.sin(((vertical ? py : px) + k) / 37));
          pxRect(ctx, px + (vertical ? offset : k), py + (vertical ? k : offset),
            vertical ? 2 : 8, vertical ? 8 : 2, 'rgba(241,214,164,.34)');
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = px + Math.floor(hash2D(col, row, 51 + i) * 27);
      const y = py + Math.floor(hash2D(row, col, 37 + i) * 28);
      pxRect(ctx, x, y, 2 + i % 3, 2, 'rgba(117,83,49,.25)');
      pxRect(ctx, x, y - 1, 1 + i % 3, 1, '#e5cfa5');
      if (!road && i === 2 && h > .67) {
        pxRect(ctx, x, y - 3, 2, 4, '#89954e');
        pxRect(ctx, x + 3, y - 2, 2, 3, '#758647');
      }
    }
    return;
  }

  if (kind === 'village_garden') {
    // 村边农家小菜畦
    pxRect(ctx, px, py, size, size, '#8F734D');
    for (let ry = 4; ry < size; ry += 8) {
      pxRect(ctx, px + 2, py + ry, size - 4, 4, season === 'winter' ? '#6B7A4B' : '#4E8F43');
      pxRect(ctx, px + 6, py + ry, 4, 2, season === 'winter' ? '#859660' : '#74B558');
    }
    return;
  }

  if (kind === 'drying_yard') {
    // 中心晒谷场（升级后为齐整青石晒坪，收割季铺满金黄稻谷席！）
    pxRect(ctx, px, py, size, size, opts.granaryUpgraded ? '#B6B2A2' : '#D2B98B');
    if (opts.granaryUpgraded) {
      // 青石板缝
      ctx.strokeStyle = 'rgba(84, 82, 74, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
    } else if (h > 0.5) {
      pxRect(ctx, px + 6, py + 6, 4, 2, '#BFA374');
    }
    // 夏秋晒谷场铺满翻晒的金黄稻谷
    if (opts.hasGrainOnYard && col >= 24 && col <= 28 && row >= 17 && row <= 19) {
      pxRect(ctx, px + 3, py + 4, size - 6, size - 8, '#D9A739');
      pxRect(ctx, px + 6, py + 7, size - 12, size - 14, '#EBC454');
      pxRect(ctx, px + 8, py + 12, size - 16, 2, '#C28E28');
      pxRect(ctx, px + 8, py + 18, size - 16, 2, '#C28E28');
    }
    return;
  }

  if (kind === 'river') {
    pxRect(ctx, px, py, size, size, pal.riverMid);
    for (let i = 0; i < 3; i++) {
      const u = px + Math.floor(hash2D(col, row, i + 5) * 19);
      const v = py + Math.floor(hash2D(row, col, i + 80) * 26);
      pxRect(ctx, u, v, 5 + h * 7, 3, pal.riverDeep);
      pxRect(ctx, u + (opts.waterFrame + i) % 5, v + 3, 3 + h * 5, 1, pal.riverFoam);
    }
    // 一队河谷升级防洪石堤后，河岸东侧砌起整齐青石堤坝
    if (opts.floodLeveeBuilt && row >= 16 && row <= 27 && col >= 4) {
      pxRect(ctx, px + size - 6, py, 6, size, '#8F8D82');
      pxRect(ctx, px + size - 6, py + 8, 6, 2, '#5F5D55');
      pxRect(ctx, px + size - 6, py + 22, 6, 2, '#5F5D55');
    }
    return;
  }

  if (kind === 'reservoir_basin') {
    // 用整座山塘的等高线定岸，出水口接下游溪流。
    for (let j = 0; j < size; j += 4) for (let i = 0; i < size; i += 4) {
      const x = px + i, y = py + j;
      const noise = hash2D(x, y);
      const d = ((x - 366) / 78) ** 2 + ((y - 257) / 61) ** 2 + noise * .11;
      const water = opts.reservoirBuilt ? .94 : .49;
      // 北岸以外保留山脚林冠，避免草地在山腰形成矩形切口。
      if (y < 224 && d > water + .38) continue;
      if (d < water || (y >= 270 && x >= 336 && x < 372)) {
        pxRect(ctx, x, y, 4, 4, d < water * .55 ? pal.riverDeep : pal.riverMid);
        if (noise > .95) pxRect(ctx, x, y + 2, 3 + (opts.waterFrame + i) % 6, 1, pal.riverFoam);
      } else if (d < water + .38) {
        pxRect(ctx, x, y, 4, 4, noise > .4 ? '#948c75' : '#827d67');
        if (noise > .5) pxRect(ctx, x, y, 4, 1, '#cec2a2');
      } else {
        pxRect(ctx, x, y, 4, 4, noise > .8 ? pal.grassDark : pal.grassBase);
        if (noise > .9) pxRect(ctx, x, y - 3, 2, 5, pal.grassLight);
      }
    }
    if (opts.reservoirBuilt && row === 9) {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
        const x = px + i * 8 + (j % 2) * 4, y = py + 15 + j * 5;
        pxRect(ctx, x, y, 8, 5, '#656757');
        pxRect(ctx, x, y, 7, 4, hash2D(x, y) > .5 ? '#9b9b85' : '#858879');
        pxRect(ctx, x, y, 7, 1, '#c2bda6');
      }
    }
    return;
  }

  if (kind === 'canal_main' || kind === 'canal_branch') {
    pxRect(ctx, px, py, size, size, pal.grassBase);
    const bankColor = opts.canalStone ? '#97988F' : '#8F7147';
    const waterColor = opts.canalStone ? '#49A5BA' : opts.canalFlow > 0.3 ? '#7B988B' : '#A99166';
    if (kind === 'canal_main') {
      pxRect(ctx, px, py + 6, size, 20, bankColor);
      pxRect(ctx, px, py + 10, size, 12, waterColor);
      if (opts.canalStone) {
        pxRect(ctx, px + 4, py + 7, 10, 2, '#C0C2B8');
        pxRect(ctx, px + 18, py + 7, 10, 2, '#C0C2B8');
      }
      const flowShift = (opts.waterFrame * 5) % size;
      pxRect(ctx, px + flowShift, py + 14, 10, 2, opts.canalStone ? '#C6F2F8' : '#D4C39A');
    } else {
      pxRect(ctx, px + 8, py, 16, size, bankColor);
      pxRect(ctx, px + 11, py, 10, size, waterColor);
      const flowShift = (opts.waterFrame * 5) % size;
      pxRect(ctx, px + 14, py + flowShift, 3, 8, opts.canalStone ? '#C6F2F8' : '#D4C39A');
    }
    return;
  }

  if (kind === 'team1_paddy') {
    const spring = season === 'spring', winter = season === 'winter';
    pxRect(ctx, px, py, size, size, spring ? pal.paddyWater : winter ? pal.paddySoil : pal.paddyCropA);
    for (let j = 0; j < size; j += 8) {
      for (let i = 0; i < size; i += 8) {
        const x = px + i, y = py + j;
        const n = hash2D(x, y);
        const wave = Math.round(1.5 * Math.sin(x / 22 + y / 12));
        if (spring) {
          if (n > .58) pxRect(ctx, x, y + 6, 7, 1, '#b4e2d8');
          pxRect(ctx, x + 4, y + 2, 2, 5, pal.paddyCropA);
          pxRect(ctx, x + 2, y + 1, 2, 3, pal.paddyCropB);
        } else {
          pxRect(ctx, x, y + 3 + wave, 8, winter ? 2 : 3, pal.paddyCropB);
          pxRect(ctx, x + n * 4, y + 2 + wave, 3, 3, winter ? pal.paddyCropA : pal.paddyCropB);
          if (!winter) pxRect(ctx, x + 3, y + 2 + wave, 3, 1, n > .45 ? '#fff2a977' : '#573f1633');
        }
      }
    }
    if ((col - 5) % 2 === 0) {
      pxRect(ctx, px, py, 3, size, '#849452');
      pxRect(ctx, px, py, 1, size, '#b6bf75');
    }
    if (row % 2 === 0) {
      pxRect(ctx, px, py, size, 3, '#849452');
      pxRect(ctx, px, py, size, 1, '#b6bf75');
    }
    if (col === 14) pxRect(ctx, px + size - 2, py, 2, size, '#849452');
    if (row === 27) pxRect(ctx, px, py + size - 2, size, 2, '#849452');
    return;
  }

  if (kind === 'team2_slope' || kind === 'team3_terrace') {
    const high = kind === 'team3_terrace', stone = high && opts.terraceBuilt;
    pxRect(ctx, px, py, size, size, high ? pal.terraceSoil : pal.slopeSoil);
    for (let j = 0; j < size; j += 8) {
      for (let i = 0; i < size; i += 4) {
        const x = px + i, n = hash2D(x, py + j);
        const y = py + j + 4 + (stone ? 0 : Math.round(2 * Math.sin(x / 33 + (py + j) / 38)));
        pxRect(ctx, x, y, 4, 2, high ? '#97673f' : '#89683f');
        if (season === 'winter' || (high && !stone && n < .53)) continue;
        pxRect(ctx, x, y - 2, 4, 3, pal.slopeCropA);
        pxRect(ctx, x + 1, y - 2 - n * 2, 2, 3, pal.slopeCropB);
      }
    }
    if (stone) {
      pxRect(ctx, px, py + 26, size, 6, pal.terraceStoneDark);
      for (let i = 0; i < size; i += 8) {
        pxRect(ctx, px + i, py + 26, 7, 4, pal.terraceStone);
        pxRect(ctx, px + i, py + 26, 7, 1, '#d6cbae');
      }
    } else if (!high && opts.slopeCanalBuilt && row % 2) {
      pxRect(ctx, px, py + 28, size, 3, '#54AAC0');
    }
    return;
  }

  if (kind === 'team4_forest') {
    pxRect(ctx, px, py, size, size, pal.grassDark);
  }
}

// 林坡植被最后整片绘制，允许树冠和叶片伸出本格。
export function drawForestPatch(ctx: CanvasRenderingContext2D, px: number, py: number, pal: SeasonPalette, season: Season) {
  if (px >= 43 * 32) {
    const x = px + 8 + Math.floor(17 * hash2D(px, py));
    const y = py + 22 + Math.floor(10 * hash2D(py, px));
    drawGrove(ctx, x, y, pal, py, false);
    if (season === 'autumn') pxRect(ctx, x - 6, y - 18, 3, 3, '#d88e38');
  } else {
    for (let i = 0; i < 32; i += 4) {
      const x = px + i + Math.floor(hash2D(px + i, py) * 3);
      const y = py + 20 + hash2D(x, py) * 12;
      const height = 18 + hash2D(py, x) * 16;
      pxRect(ctx, x, y - height, 2, height, pal.caneStalk);
      for (let j = 0; j < 3; j++) {
        pxRect(ctx, x - 2 - j, y - height + j * 4, 4, 2, pal.forestLeafA);
        pxRect(ctx, x + 1, y - height + j * 4 - 2, 4, 2, pal.forestLeafB);
      }
    }
  }
}
