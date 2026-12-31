import type { GameState } from '../engine/types';
import { noise } from './isoPalette';
import { eraFlags } from './isoWorld';
import { art } from './isoSprites';

export type BuildingLightDef = {
  x: number; y: number; w: number; h: number; face: 'L' | 'R' | 'D' | 'F'; slope: number;
  dim?: number;
};
export type LightEmitter = {
  x: number; y: number; radius: number; color: string; coreAlpha: number; haloAlpha: number;
  kind?: 'window' | 'lamp' | 'lantern' | 'fire' | 'gas' | 'cinema';
  aspect?: number;
};

const light = (x: number, y: number, w: number, h: number, face: BuildingLightDef['face'], slope = 0, dim?: number): BuildingLightDef =>
  dim === undefined ? { x, y, w, h, face, slope } : { x, y, w, h, face, slope, dim };

// Native PNG pixels from top left. First pane stays on in thrifty households.
// Re-measure replacement sprites with verify_lights_v11.py --grid before
// changing any openings. All five V11 houses use their original native grids.
export const BUILDING_LIGHTS: Record<string, BuildingLightDef[]> = {
  house_creek_timber_v11: [light(133, 164, 16, 22, 'L', .31), light(50, 140, 11, 21, 'L', .31), light(204, 156, 17, 20, 'R', -.38), light(88, 160, 25, 41, 'D', .31)],
  house_horsehead_v11: [light(130, 179, 18, 24, 'L', .32), light(52, 153, 16, 24, 'L', .32), light(91, 171, 20, 44, 'D', .32)],
  house_pepper_loft_v11: [light(156, 194, 24, 28, 'L', .06), light(221, 111, 18, 25, 'R', -.36), light(87, 199, 52, 46, 'D', .05)],
  house_garden_cottage_v11: [light(161, 121, 18, 22, 'L', .13), light(213, 112, 16, 20, 'R', -.36), light(118, 128, 28, 47, 'D', .12)],
  house_lshape_yard_v11: [light(48, 120, 19, 21, 'L', .13), light(154, 125, 14, 22, 'R', -.33), light(179, 118, 11, 20, 'R', -.33), light(238, 134, 12, 19, 'L', .26), light(102, 135, 27, 45, 'D', .12)],
  house_bamboo_yard_v6: [light(50, 120, 22, 24, 'L', 0.18), light(180, 130, 16, 26, 'R', -0.36), light(211, 121, 14, 23, 'R', -0.36), light(109, 136, 32, 48, 'D', 0.16)],
  house_brick_porch_v6: [light(153, 124, 20, 23, 'L', 0.1), light(200, 129, 20, 21, 'L', 0.1), light(92, 133, 32, 46, 'D', 0.1)],
  house_brick_v5: [light(54, 113, 17, 24, 'L', 0.23), light(181, 113, 17, 24, 'R', -0.23), light(117, 135, 41, 58, 'D')],
  house_clay_v5: [light(143, 109, 22, 28, 'R', -0.4), light(62, 112, 46, 51, 'D', 0.26)],
  house_courtyard_v5: [light(41, 136, 18, 25, 'L', 0.28), light(255, 128, 19, 24, 'R', -0.34), light(92, 161, 40, 60, 'D', 0.14)],
  house_earth_courtyard_v6: [light(159, 115, 22, 19, 'R', -0.12), light(94, 130, 29, 44, 'D', -0.13)],
  house_stilt_slope_v6: [light(79, 108, 21, 24, 'L', 0.1), light(123, 117, 34, 47, 'D')],
  house_stilt_v5: [light(60, 96, 13, 18, 'L', 0.38), light(167, 96, 12, 18, 'R', -0.38), light(112, 108, 25, 42, 'D')],
  house_timber_loft_v6: [light(201, 178, 22, 25, 'L', 0.11), light(135, 179, 46, 47, 'D', 0.12), light(96, 94, 26, 19, 'L', 0.12, 0.35), light(197, 108, 29, 21, 'L', 0.12, 0.35), light(263, 98, 13, 20, 'R', -0.38)],
  hq_granary_t1: [light(111, 133, 10, 27, 'R', -0.36), light(135, 126, 16, 27, 'R', -0.36), light(167, 116, 16, 26, 'R', -0.36), light(64, 130, 45, 49, 'D', 0.26)],
  hq_granary_t2: [light(142, 110, 16, 32, 'R', -0.36), light(169, 101, 15, 31, 'R', -0.36), light(194, 93, 14, 31, 'R', -0.36), light(84, 128, 38, 54, 'D', 0.16)],
  hq_granary_t3: [light(33, 153, 11, 34, 'L', 0.18), light(120, 170, 11, 32, 'L', 0.19), light(155, 166, 10, 29, 'R', -0.38), light(173, 159, 10, 29, 'R', -0.38), light(237, 133, 10, 28, 'R', -0.38), light(80, 166, 38, 57, 'D', 0.19)],
  clinic_t1: [light(128, 126, 21, 27, 'R', -0.46), light(58, 135, 29, 50, 'D', 0.34)],
  clinic_t2: [light(43, 118, 15, 26, 'L', 0.4), light(71, 129, 14, 26, 'L', 0.4), light(168, 166, 25, 24, 'L', 0.4), light(222, 164, 13, 25, 'R', -0.5), light(247, 150, 11, 24, 'R', -0.5), light(270, 136, 11, 24, 'R', -0.5), light(111, 163, 27, 50, 'D', 0.38)],
  clinic_t3: [light(90, 187, 22, 27, 'R', -0.46), light(135, 170, 14, 27, 'R', -0.46), light(220, 134, 13, 29, 'R', -0.46), light(253, 144, 15, 27, 'L', 0.54), light(283, 162, 16, 27, 'L', 0.54), light(171, 171, 25, 53, 'D', -0.46), light(328, 180, 16, 52, 'D', -0.45)],
  school_t1: [light(158, 126, 19, 29, 'R', -0.4), light(189, 113, 18, 29, 'R', -0.4), light(62, 140, 40, 51, 'D', 0.34)],
  school_t2: [light(142, 138, 52, 36, 'R', -0.3), light(212, 118, 47, 35, 'R', -0.3), light(61, 148, 45, 53, 'D', 0.33)],
  school_t3: [light(130, 210, 19, 25, 'L', 0.32), light(163, 220, 17, 25, 'L', 0.32), light(66, 112, 17, 20, 'L', 0.32), light(93, 120, 7, 19, 'L', 0.32), light(117, 127, 16, 21, 'L', 0.32), light(146, 136, 8, 19, 'L', 0.32), light(174, 145, 14, 21, 'L', 0.32), light(245, 130, 18, 24, 'R', -0.42), light(282, 115, 18, 24, 'R', -0.42), light(73, 204, 49, 53, 'D', 0.3)],
  industry_t1: [light(160, 129, 16, 12, 'F')],
  industry_t2: [light(117, 114, 14, 26, 'R', -0.33), light(144, 106, 13, 24, 'R', -0.33), light(57, 122, 47, 49, 'D', 0.3)],
  industry_t3: [light(134, 135, 20, 25, 'R', -0.3), light(166, 126, 18, 24, 'R', -0.3), light(65, 145, 49, 54, 'D', 0.3), light(119, 70, 48, 9, 'L', 0.45, 0.58), light(164, 51, 48, 9, 'L', 0.45, 0.58), light(212, 37, 50, 9, 'L', 0.46, 0.58)],
  militia_t1: [light(125, 87, 20, 28, 'R', -0.26), light(60, 100, 34, 56, 'D', 0.16)],
  militia_t2: [light(42, 167, 20, 25, 'L', 0.12), light(162, 182, 20, 26, 'L', 0.12), light(51, 106, 21, 22, 'L', 0.12), light(101, 113, 22, 22, 'L', 0.12), light(151, 119, 22, 23, 'L', 0.12), light(103, 187, 49, 65, 'D', 0.12), light(285, 105, 6, 10, 'F')],
  cattle_shed_v7: [light(126, 114, 6, 8, 'F')],
  reservoir_dam_wide_t3: [light(298, 162, 7, 12, 'L', 0.3), light(311, 165, 7, 12, 'L', 0.3), light(324, 169, 7, 12, 'L', 0.3), light(368, 168, 30, 26, 'D', -0.33)],
  construction_site_v5: [light(156, 110, 6, 8, 'F')],
};

export function sceneTime(g: GameState) {
  return g.timeOfDay ?? (eraFlags(g).festival ? g.activeFestival?.timeOfDay ?? 'night' : 'day');
}
export function targetPhase(g?: GameState) {
  const tod = g && sceneTime(g);
  return tod === 'night' ? 2 : tod === 'dusk' ? 1 : 0;
}
export function smoothstep(a: number, b: number, v: number) {
  const u = Math.min(1, Math.max(0, (v-a)/(b-a)));
  return u*u*(3-2*u);
}
export const lampGain = (phase: number) => smoothstep(.35, 1.18, phase);
export function phaseColor(p: number, day: string, dusk: string, night: string) {
  const [a,b,u] = p <= 1 ? [day,dusk,p] as const : [dusk,night,p-1] as const;
  let color = '#';
  for (let i=1; i<a.length; i+=2) {
    const start = parseInt(a.slice(i,i+2),16), end = parseInt(b.slice(i,i+2),16);
    color += Math.round(start+(end-start)*u).toString(16).padStart(2,'0');
  }
  return color;
}

export function drawBuildingWindowLights(
  c: CanvasRenderingContext2D, key: string, x: number, y: number, t: number,
  g: GameState, emitters: LightEmitter[], active: boolean, nightGain = lampGain(targetPhase(g)),
  porchLamp = false,
  emissiveCtx: CanvasRenderingContext2D | null = null,
  bounceBoost = 1,
): void {
  const defs = BUILDING_LIGHTS[key], img = art[key];
  if (!active || !defs || !img || !nightGain) return;
  const home = key.startsWith('house_'), seed = noise(x*31+y*157);
  const delay = home ? .18*noise(x*83+y) : 0;
  const gain = home ? smoothstep(delay,1,nightGain) : nightGain;
  if (!gain) return;
  const thrifty = home && seed < (eraFlags(g).festival ? .18 : .42);
  const electric = g.nodes.water_reservoir.level >= 3 && /^(hq_granary|school|industry|clinic|reservoir)_/.test(key);
  const warm = electric ? '#ffe6ad' : '#ffc56b';
  const left = Math.round(x-img.width/2), top = y-img.height;
  for (const pane of defs) {
    if (thrifty && pane !== defs[0]) break;
    const { w,h,face,slope } = pane;
    const dim = pane.dim ?? 1;
    const cx = left+pane.x, cy = top+pane.y, fire = face==='F', door = face==='D';
    const watch = key==='cattle_shed_v7' || key==='construction_site_v5';
    const forge = key==='industry_t1' && fire;
    const flicker = fire ? .055*Math.sin(t*9+x)+.03*Math.sin(t*17+y) : electric ? 0 : .03*Math.sin(t*2.2+seed*25);
    const base = watch ? .64 : thrifty ? .81+.05*seed : .86+.1*seed;
    const intensity = Math.min(1, gain*(base+flicker))*dim;
    const paintPane = (ctx: CanvasRenderingContext2D, emissivePass: boolean) => {
      ctx.save();
      ctx.translate(cx,cy);
      ctx.transform(1,slope,0,1,0,0);
      ctx.scale(Math.max(1,w-2)/2,Math.max(1,(h-2)/2));
      ctx.globalAlpha = emissivePass ? Math.min(1, intensity * (door ? .78 : fire ? 1.15 : .95)) : intensity;
      const glow = door ? ctx.createLinearGradient(0,-1,0,1) :
        ctx.createRadialGradient(0,.12,0,0,0,fire ? 1 : 1.46);
      if (door) {
        // Backlit interiors remain dark at the lintel. The brightest band meets the step.
        glow.addColorStop(0,'#9c4b2016');
        glow.addColorStop(.55,'#e88c395c');
        glow.addColorStop(1,warm+'c4');
      } else {
        glow.addColorStop(0,fire ? '#fff1ba' : warm+'e0');
        glow.addColorStop(.62,fire ? '#ff993ca6' : '#ffad48a6');
        glow.addColorStop(1,fire ? '#ff751000' : '#b85b2232');
      }
      ctx.fillStyle = glow;
      ctx.fillRect(-1,-1,2,2);
      if (!fire && !emissivePass) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#ffb35138';
        ctx.fillRect(-1,1-2/Math.max(2,h-2),2,2/Math.max(2,h-2));
      }
      ctx.restore();
    };
    paintPane(c, false);
    if (emissiveCtx) paintPane(emissiveCtx, true);
    const corePunch = door ? Math.min(1, intensity * .68) : fire ? Math.min(1, intensity * 1.1) : Math.min(1, intensity * 1.18);
    const halo = fire ? intensity * (forge ? .3 : .24) : door ? intensity * .08 : intensity * (thrifty ? .19 : .16);
    emitters.push({
      x: cx, y: cy + (door ? h * .36 : 0),
      radius: forge ? 58 : fire ? 32 : Math.max(w, h) * .85 + 10,
      color: forge ? '#ff9d42' : warm,
      aspect: door ? .6 : undefined,
      coreAlpha: corePunch,
      haloAlpha: Math.min(1, halo * bounceBoost),
      kind: fire ? 'lantern' : 'window',
    });
    if (forge) {
      // Warm hearth bounce lighting the anvil and timber smithy interior.
      emitters.push({
        x: cx - 12, y: cy + 20, radius: 68, aspect: .48, color: '#ff9436',
        coreAlpha: Math.min(1, intensity * .68), haloAlpha: Math.min(1, intensity * .22 * bounceBoost), kind: 'lantern',
      });
    }
    if (door || (thrifty && !fire) || (!fire && dim >= .7 && w >= 10 && pane.y > img.height * .52)) {
      emitters.push({
        x: cx, y: cy + (door ? h * .55 + 4 : h * .5 + 22),
        radius: (door ? w * .86 + 13 : thrifty ? w * 1.15 + 14 : w + 10) * (bounceBoost > 1 ? 1.16 : 1),
        aspect: .24, color: '#ffb456',
        coreAlpha: Math.min(1, intensity * (door ? .66 : thrifty ? .46 : .28)),
        haloAlpha: Math.min(1, intensity * (door ? .26 : thrifty ? .16 : .11) * bounceBoost),
        kind: 'window',
      });
    }
    if (door && porchLamp && pane===defs.find(d=>d.face==='D')) {
      emitters.push({x:cx-w*.4,y:cy-h*.43,radius:36,color:'#ffbc58',coreAlpha:.76*gain,haloAlpha:.28*gain*bounceBoost,kind:'lantern'});
    }
  }
}
