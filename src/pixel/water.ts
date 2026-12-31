import { art, cell } from './isoSprites';
import {pierFoam} from './isoWorld';
import { noise } from './isoPalette';
import { north, river, south, lake, basin, basinPoint, fields, ridges, nearPath, WORLD_W, RAIN_PUDDLES, type XY, type ObjectAt } from './isoWorld';
import { dry, drySection, stones, waterways, surface, paintBed, paddy, type Surface } from './ground';
import type { GameState } from '../engine/types';
import { phaseColor, targetPhase, lampGain, type LightEmitter } from './buildingLights';
type C = CanvasRenderingContext2D;

function waterPalette(g?: GameState, p = targetPhase(g)) {
  const moon = g?.activeFestival?.type === 'mid_autumn_harvest';
  return {
    shade: phaseColor(p,'#c46c2a00','#c46c2a30',moon ? '#182e6036' : '#11245159'),
    glint: phaseColor(p,'#fff5bdce','#ffe198e8',moon ? '#f2f9ffff' : '#dbedffe0'),
    ripple: phaseColor(p,'#bdf6de76','#ffb66278',moon ? '#c0e5ffad' : '#90beef63'),
    reflection: p<=1 ? 1-.14*p : .86-(p-1)*(moon ? .18 : .36),
  };
}
type Palette = ReturnType<typeof waterPalette>;

// Reflections can remain visible when the actual lamps are just above the viewport.
export function riverReflections(c:C,g:GameState,t:number,lights:LightEmitter[],lightPhase=targetPhase(g),emissiveCtx:C|null=null) {
  const mask = waterways(g.nodes.water_canal.level).river.mask;
  c.save();
  c.clip(mask);
  if (emissiveCtx) emissiveCtx.save();
  const gain=lampGain(lightPhase);
  for (const e of lights) {
    const bank=north(e.x), distance=bank-e.y;
    if (distance<0 || distance>e.radius+75 || e.radius<80 || e.kind==='cinema') continue;
    c.fillStyle=e.color;
    if (emissiveCtx) emissiveCtx.fillStyle=e.color;
    for(let i=0;i<31;i++) {
      const u=i/30, phase=t*2.8+i*1.7+e.x;
      const x=e.x+Math.sin(phase)*5+(noise(i+e.x)-.5)*(14+u*27);
      const width=Math.round((5+noise(i+3)*15)*(1-.58*u));
      const glint=e.kind==='lamp' ? .76 : .33;
      const alpha=gain*e.coreAlpha*(glint+.14*Math.sin(phase*.7))*(1-.82*u);
      const rx=Math.round(x-width/2), ry=Math.round(bank+8+66*u), rh=1+(i%3===0?1:0);
      c.globalAlpha=alpha;
      c.fillRect(rx,ry,width,rh);
      if (emissiveCtx && alpha > 0.1) {
        // Exact O(1) analytic river-bank containment (avoids 16k-vertex Path2D clip on scaled emissive canvas).
        const ryTop = Math.max(north(rx), north(rx + width));
        const ryBot = Math.min(south(rx), south(rx + width));
        if (ry >= ryTop && ry + rh + 1 <= ryBot) {
          emissiveCtx.globalAlpha=Math.min(0.75, alpha * 0.7);
          emissiveCtx.fillRect(rx,ry,width,rh + 1);
        }
      }
    }
  }
  c.restore();
  if (emissiveCtx) emissiveCtx.restore();
}

// A scanline reflection and a short train of highlights advect along each run's centre.
function shimmer(c:C,s:Surface,t:number,count:number,speed:number,broken=false,paths:XY[][]=[],palette:Palette=waterPalette(),emissiveCtx:C|null=null){
  c.save(); c.clip(s.mask);
  c.fillStyle=palette.shade; c.fill(s.mask);
  if (emissiveCtx) { emissiveCtx.save(); emissiveCtx.fillStyle=palette.glint; }
  const {runs,horizontal}=s;
  const runFirst = runs.length ? runs[0][0] : 0;
  const runLast = runs.length ? runs[runs.length - 1][0] : -1;
  for(let i=0;i<count;i++){
    const j=Math.floor((noise(i+19)*runs.length+t*speed)%runs.length);
    const [u,a,b]=runs[j];
    if(b<=a || (broken && drySection(u))) continue;
    const v=Math.floor(a+(b-a)*(.18+.64*noise(i+211)));
    const x=horizontal?v:u,y=horizontal?u:v;
    if(paths.some(p=>nearPath(x,y,p,16))) continue;
    const wave=Math.sin(t*2.4+i);
    c.fillStyle=i%2?'#183f532f':palette.ripple;
    c.fillRect(x+Math.round(wave*2)-3,y,6,2);
    const isGlint = wave>.78;
    c.fillStyle=isGlint?(palette.glint):(palette.ripple);
    for(let k=0;k<4 && j+k<runs.length;k++){
      const [q,l,h]=runs[j+k];
      if(broken && drySection(q)) break;
      const d=v+Math.round((l+h-a-b)/2);
      const gx=horizontal?d:q, gy=horizontal?q:d, gw=1+(i%2);
      c.fillRect(gx,gy,gw,1);
      if (emissiveCtx && isGlint && k===0) {
        // Exact O(1) surface-run containment without re-rasterizing complex Path2D masks.
        const insideRun = horizontal
          ? (gx - 1 >= l && gx + gw + 1 <= h && gy >= runFirst && gy + 2 <= runLast)
          : (gy >= l && gy + 2 <= h && gx - 1 >= runFirst && gx + gw + 1 <= runLast);
        if (insideRun) {
          emissiveCtx.globalAlpha = 0.58;
          emissiveCtx.fillRect(gx-1,gy,gw+2,2);
        }
      }
    }
  }
  c.restore();
  if (emissiveCtx) emissiveCtx.restore();
}
export function wake(c:C,x:number,y:number,t:number){
  c.save(); c.clip(waterways(1).river.mask); foam(c,x,y,t,54); c.restore();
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
export function water(c:C,g:GameState,t:number,trees:ObjectAt[],left=0,top=0,w=WORLD_W,h=Infinity,lightPhase=targetPhase(g),emissiveCtx:C|null=null){
  const map=waterways(g.nodes.water_canal.level);
  const palette=waterPalette(g,lightPhase);
  const glintCtx = g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust' ? null : emissiveCtx;
  if(top<2080 && top+h>1690) riverLight(c,t,trees,map.river,palette,glintCtx);
  if(left<870 && top<500 && left+w>230) lakeLight(c,t,trees,map.lake,palette,glintCtx);
  if(left<610 && top+h>=585){
    shimmer(c,map.brook,t,215,38,false,[],palette,glintCtx);
    shimmer(c,map.plunge,t,45,16,false,[],palette,glintCtx);
  }
  if(top<620 && top+h>260){
    for(const reach of map.ditch) shimmer(c,reach,t,Math.ceil(reach.runs.length/8),32,dry(g),[],palette,glintCtx);
    if(!dry(g)) shimmer(c,map.tail,t,9,22,false,[],palette,glintCtx);
  }
  for(const f of fields){
    if(f.left>left+w || f.right<left) continue;
    const film=paddy(f,g);
    if(film) shimmer(c,film,t,Math.ceil((f.right-f.left)/34),3,false,ridges(f,g.disposalAct5.landSplitSigned).paths,palette,glintCtx);
  }
}
function riverLight(c:C,t:number,trees:ObjectAt[],s:Surface,palette:Palette,emissiveCtx:C|null=null){
  c.save();
  c.clip(s.mask);
  if (emissiveCtx) { emissiveCtx.save(); emissiveCtx.fillStyle = palette.glint; }
  c.fillStyle=palette.shade; c.fillRect(0,1660,WORLD_W,450);
  // Reflect native horizontal scanlines, offset independently by surface ripples.
  for (const a of trees) {
    const setback=north(a.x)-a.y;
    if(setback<0 || setback>155) continue;
    const img = art[a.key];
    if (!img) continue;
    c.globalAlpha = 0.19*palette.reflection;
    const scale=a.scale??1, width=Math.round(img.width*scale), band=Math.ceil(2/scale);
    for (let i = 0; i < Math.min(112, img.height*scale-setback); i += 2) {
      const y = Math.round(north(a.x) + i + 4);
      const x = Math.round(a.x - width/2 + 5 * Math.sin(i * 0.65 + t * 3));
      c.drawImage(img,0,img.height-Math.round((i+setback)/scale)-band,img.width,band,x,y,width,2);
    }
  }
  // Distant limestone silhouettes break up the deeper water.
  const peak = art.karst_peak_2_v5;
  for (const x of [220, 680, 2030, 2500]) {
    for (let i = 0; i < 90; i += 2) {
      c.globalAlpha = 0.105 * (1 - i / 92)*palette.reflection;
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
    const brightGlint = i % 4 === 0 && pulse > 0.45;
    c.fillStyle = brightGlint ? palette.glint : palette.ripple;
    const w = Math.round(8 + pulse * 6);
    c.fillRect(x, y, w, 1);
    const starSparkle = !(i % 5) && pulse > 0.78;
    if (starSparkle) {
      c.fillRect(x + 4, y - 2, 1, 5);
      c.fillRect(x + 2, y - 1, 5, 2);
    }
    if (emissiveCtx && (starSparkle || (i % 8 === 0 && pulse > 0.76))) {
      const ew = Math.max(4, w - 2);
      const ryTop = Math.max(north(x + 1), north(x + 1 + ew));
      const ryBot = Math.min(south(x + 1), south(x + 1 + ew));
      if (y - 3 >= ryTop && y + 4 <= ryBot) {
        emissiveCtx.globalAlpha = starSparkle ? 0.85 : 0.48;
        emissiveCtx.fillRect(x + 1, y - 1, ew, 2);
        if (starSparkle) {
          emissiveCtx.fillRect(x + 3, y - 3, 3, 7);
        }
      }
    }
  }
  for (const a of stones) {
    cell(c, 'river_rocks_v6', a.x, a.y, 4, 1, a.frame, 0, false, 55);
    foam(c, a.x, a.y - 2, t + a.y, 27);
  }
  for (const [x,y] of pierFoam) foam(c,x,y,t,36);
  c.restore();
  if (emissiveCtx) emissiveCtx.restore();
}
function lakeLight(c:C,t:number,trees:ObjectAt[],s:Surface,palette:Palette,emissiveCtx:C|null=null){
  c.save();
  c.clip(s.mask);
  if (emissiveCtx) { emissiveCtx.save(); emissiveCtx.fillStyle = palette.glint; }
  c.fillStyle=palette.shade; c.fillRect(230,0,640,500);
  for (const a of [
    ...trees.filter((a) => a.x < 870 && a.y < 260),
    { key: 'karst_peak_3_v6', x: 500 },
    { key: 'karst_peak_1_v5', x: 743 },
  ]) {
    const img = art[a.key];
    if (!img) continue;
    for (let i = 0; i < 146; i += 2) {
      c.globalAlpha = 0.23 * (1 - i / 150)*palette.reflection;
      c.drawImage(
        img,
        0,
        img.height - 2 - i,
        img.width,
        2,
        Math.round(a.x - img.width / 2 + 5 * Math.sin(i * 0.4 + t * 2)),
        Math.round(lake(a.x)[0]) + i,
        img.width,
        2,
      );
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 810; i++) {
    const x = Math.floor(230 + ((noise(i) * 640 + t * 12) % 640)),
      y = Math.round(195 + noise(i + 16) * 260 + Math.sin(t + i) * 2);
    const p = Math.sin(t * 2 + i);
    const isGlint = i % 11 === 0 && p > 0.5;
    c.fillStyle = isGlint ? (palette.glint) : i % 3 ? (palette.ripple) : '#11466352';
    c.fillRect(x, y, 6 + Math.round(p * 4), 1);
    if (i % 17 === 0 && p > 0.6) {
      c.fillRect(x + 4, y - 2, 1, 5);
      if (emissiveCtx && x + 2 >= 230 && x + 7 <= 870) {
        // Exact O(1) elliptical lake shoreline check so zero glints leak onto dry karst cliffs/dam.
        const [ly0L, ly1L] = lake(x + 2);
        const [ly0R, ly1R] = lake(x + 7);
        if (y - 2 >= Math.max(ly0L, ly0R) && y + 3 <= Math.min(ly1L, ly1R)) {
          emissiveCtx.globalAlpha = 0.72;
          emissiveCtx.fillRect(x + 2, y - 2, 5, 5);
        }
      }
    } else if (i % 4 === 0) c.fillRect(x + 5, y - 1, 7, 1);
    else if (emissiveCtx && isGlint && p > 0.74 && x >= 230 && x + 6 <= 870) {
      const [ly0L, ly1L] = lake(x);
      const [ly0R, ly1R] = lake(x + 6);
      if (y >= Math.max(ly0L, ly0R) && y + 2 <= Math.min(ly1L, ly1R)) {
        emissiveCtx.globalAlpha = 0.45;
        emissiveCtx.fillRect(x, y, 6, 2);
      }
    }
  }
  c.restore();
  if (emissiveCtx) emissiveCtx.restore();
}

const falls=new Map<number,Surface>();
export function waterfall(c:C,t:number,tier:number,g?:GameState,lightPhase=targetPhase(g)){
  const [start,sy]=tier>=3?[458,443]:tier===2?[522,472]:[522,458];
  if(!falls.has(tier)) falls.set(tier,surface(sy,586,y=>{
    const u=(y-sy)/(586-sy), mid=start+(520-start)*u+Math.sin(u*6)*3;
    const r=(tier>=3?34:17)+u*11+noise(y)*2+1.5*Math.sin(u*15);
    return [mid-r,mid+r];
  },true));
  const fall=falls.get(tier)!;
  c.save(); c.clip(fall.mask);
  for(const [y,a,b] of fall.runs){
    const mid=Math.round((a+b)/2);
    for(let x=a;x<b;x+=2){
      const d=Math.min(x-a,b-x), seed=noise(x-mid+71);
      const pulse=seed+.42*Math.sin((y-t*117)*.12+seed*12)+.16*noise(x+y);
      c.fillStyle=d<2?'#bad6b3':d<5?'#6eb6ae':pulse>1?'#e4fff1':pulse>.55?'#a5e6de':pulse>.2?'#46999b':'#246877';
      c.fillRect(x,y,2,1);
    }
  }
  c.restore();
  shimmer(c,fall,t,58,94,false,[],waterPalette(g,lightPhase));
  c.save(); c.clip(waterways(1).plunge.mask);
  foam(c,520,585,t,85);
  for(let i=0;i<48;i++){
    const u=(t*1.5+noise(i))%1;
    c.fillRect(Math.round(520+(noise(i+33)-.5)*109*u),Math.round(585-59*u*(1-u)),2,2);
  }
  c.restore();
}

// Local coordinates measured inside the coping. Stop above the lintel, resume below
// the opening, and leave the west gate and the full thickness of both doors untouched.
function basinBeds(){
  const outline:XY[]=[[87,71],[150,71],[187,85],[191,97],[137,120],[99,120],[44,97],[49,85]];
  function pool(low:boolean){
    return surface(low?80:71,low?114:119,y=>{
      const xs:number[]=[];
      outline.forEach(([x0,y0],i)=>{
        const [x1,y1]=outline[(i+1)%outline.length];
        if(y>=Math.min(y0,y1)&&y<Math.max(y0,y1)) xs.push(x0+(x1-x0)*(y-y0)/(y1-y0));
      });
      const inset=low?10:0;
      return [Math.ceil(Math.min(...xs))+inset,Math.floor(Math.max(...xs))-inset];
    },true);
  }
  return {
    pool:pool(false), low:pool(true),
    inlet:surface(10,78,x=>[Math.max(26-x/2,14+x/2),Math.min(58,19+x/2)]),
    throat:surface(67,79,x=>[Math.round(68-(x-67)*.24),Math.round(73+(x-67)*.5)]),
    outlet:surface(186,236,x=>[
      Math.max(136,40+x/2,x>230?158:0),
      x<226?Math.min(47+x/2,272-x/2):46+x/2,
    ]),
  };
}
let beds:ReturnType<typeof basinBeds>|undefined;
export function distribution(c:C,g:GameState,t:number,lightPhase=targetPhase(g)){
  if(!art[basin.key]) return;
  const s=beds??=basinBeds(), low=dry(g);
  cell(c,basin.key,basin.x,basin.y);
  c.save(); c.translate(...basinPoint(0,0));
  const pool=low?s.low:s.pool;
  // Inset in both directions so the deep band follows all eight faces.
  c.save(); c.clip(pool.mask);
  const colors=['#9eae83','#75b399','#4aa697','#30918b','#227b7b','#1b696d'];
  for(const [y,l,r] of pool.runs){
    const v=Math.abs((y-pool.runs[0][0]+.5)/pool.runs.length*2-1);
    for(let k=0;k<colors.length;k++){
      const inset=k*.147;
      if(k && v+inset+noise(y+k)*.04>=1) break;
      const d=k?Math.round((r-l)*inset*.5+noise(y+k)*2):0;
      c.fillStyle=colors[k]; c.fillRect(l+d,y,r-l-2*d,1);
    }
  }
  c.restore();
  const palette=waterPalette(g,lightPhase);
  shimmer(c,pool,t,low?24:63,5,false,[],palette);
  if(!low){
    for(const bed of [s.inlet,s.throat,s.outlet]){
      paintBed(c,bed);
      shimmer(c,bed,t,Math.ceil(bed.runs.length/6),19,false,[],palette);
    }
    c.save(); c.clip(pool.mask); foam(c,78,77,t,17); c.restore();
  }
  c.restore();
}
const arches=new Map<number,Surface>();
export function aqueductWater(c:C,x:number,y:number,t:number,low:boolean,g?:GameState,lightPhase=targetPhase(g)){
  if(!arches.has(x)) arches.set(x,surface(x-75,x+78,u=>{
    const mid=y-102.5+(u-x)*.50;
    return [mid-3,mid+3];
  }));
  const reach=arches.get(x)!;
  paintBed(c,reach,0,low);
  shimmer(c,reach,t,18,38,low,[],waterPalette(g,lightPhase));
}
const puddleColors = ['#66787670', '#507e8086', '#3a687596', '#285263a8'];
type PuddleSprite = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  halfW: number;
  halfH: number;
  canvas: HTMLCanvasElement;
  surf: Surface;
};
let puddleCache: PuddleSprite[] | undefined;
function buildPuddles(): PuddleSprite[] {
  return RAIN_PUDDLES.map((p, idx) => {
    const pad = 4;
    const lobeDx = p.lobeX * p.rx;
    const lobeDy = p.lobeY * p.ry;
    const lRx = Math.max(4, p.rx * p.lobeScale);
    const lRy = Math.max(2, p.ry * (p.lobeScale * 0.92));
    const halfW = Math.ceil(Math.max(p.rx, Math.abs(lobeDx) + lRx)) + pad;
    const halfH = Math.ceil(Math.max(p.ry, Math.abs(lobeDy) + lRy)) + pad;
    const w = halfW * 2;
    const h = halfH * 2;
    const cx = halfW;
    const cy = halfH;
    const cosT = Math.cos(p.tilt), sinT = Math.sin(p.tilt);
    // Organic union of primary tilted depression + offset side lobe + multi-harmonic pixel boundary.
    const spanAt = (x: number, expand = 0): XY => {
      const dx = x - cx;
      const wave1 = Math.sin(dx * 0.19 + p.seed * 0.7) * 0.85 + Math.cos(dx * 0.37 - p.seed * 1.3) * 0.55;
      const jitter = (noise(x * 13 + p.seed * 31 + idx * 17) - 0.5) * 1.1;
      let lo = Infinity, hi = -Infinity;
      const rx1 = p.rx + expand, ry1 = p.ry + expand * 0.65;
      const u1 = dx / rx1;
      if (Math.abs(u1) < 1) {
        const yOff = dx * sinT * 0.28;
        const r = ry1 * Math.sqrt(Math.max(0, 1 - u1 * u1));
        const mod = (wave1 + jitter) * (1 - u1 * u1);
        lo = Math.min(lo, cy + yOff - Math.max(0, r + mod * 0.7));
        hi = Math.max(hi, cy + yOff + Math.max(0, r - mod * 0.45));
      }
      const rx2 = lRx + expand, ry2 = lRy + expand * 0.65;
      const u2 = (dx - lobeDx) / rx2;
      if (Math.abs(u2) < 1) {
        const yOff = lobeDy + (dx - lobeDx) * (sinT * -0.18 + cosT * 0.04);
        const r = ry2 * Math.sqrt(Math.max(0, 1 - u2 * u2));
        const mod = (wave1 * 0.6 - jitter * 0.8) * (1 - u2 * u2);
        lo = Math.min(lo, cy + yOff - Math.max(0, r + mod * 0.6));
        hi = Math.max(hi, cy + yOff + Math.max(0, r + mod * 0.4));
      }
      if (lo > hi) return [cy, cy];
      return [lo, hi];
    };
    const minX = Math.max(2, Math.floor(cx - halfW + 2));
    const maxX = Math.min(w - 3, Math.ceil(cx + halfW - 2));
    const surf = surface(minX, maxX, (x) => spanAt(x, 0));
    const dampOuter = surface(Math.max(1, minX - 2), Math.min(w - 2, maxX + 2), (x) => spanAt(x, 2));
    const dampInner = surface(Math.max(1, minX - 1), Math.min(w - 2, maxX + 1), (x) => spanAt(x, 1));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    // Soft 1-2px dark damp mud / wet-stone seepage rim blending naturally into dirt & flagstones.
    ctx.fillStyle = '#332d253a';
    ctx.fill(dampOuter.mask);
    ctx.fillStyle = '#262b2b4c';
    ctx.fill(dampInner.mask);
    paintBed(ctx, surf, 0, false, false, puddleColors);
    return { x: p.x, y: p.y, rx: p.rx, ry: p.ry, halfW, halfH, canvas, surf };
  });
}

export function puddles(
  c: C,
  g: GameState,
  t: number,
  wetness: number,
  left = 0,
  top = 0,
  w = WORLD_W,
  h = Infinity,
  lightPhase = targetPhase(g),
  emissiveCtx: C | null = null,
) {
  if (wetness <= 0.01) return;
  const list = (puddleCache ??= buildPuddles());
  const palette = waterPalette(g, lightPhase);
  const raining = g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust';
  const scale = 0.42 + 0.58 * Math.pow(wetness, 0.65);
  const alpha = Math.min(1, wetness * 1.15);
  for (let idx = 0; idx < list.length; idx++) {
    const p = list[idx];
    if (p.x + p.halfW < left || p.x - p.halfW > left + w || p.y + p.halfH < top || p.y - p.halfH > top + h) continue;
    const dw = Math.max(4, Math.round(p.canvas.width * scale));
    const dh = Math.max(2, Math.round(p.canvas.height * scale));
    const dx = Math.round(p.x - dw / 2);
    const dy = Math.round(p.y - dh / 2);
    const sx = dw / p.canvas.width;
    const sy = dh / p.canvas.height;
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(p.canvas, 0, 0, p.canvas.width, p.canvas.height, dx, dy, dw, dh);
    // Clip moving shimmer & raindrop ripples strictly to the organic puddle mask (no regular ellipse).
    c.translate(dx, dy);
    c.scale(sx, sy);
    c.clip(p.surf.mask);
    c.scale(1 / sx, 1 / sy);
    c.translate(-dx, -dy);
    c.fillStyle = palette.shade;
    c.fillRect(dx, dy, dw, dh);
    const erx = Math.max(2, p.rx * scale);
    const ery = Math.max(1, p.ry * scale);
    // Animated pixel shimmer glints matching river/paddy waterPalette.
    const puddleEmissive = emissiveCtx && !raining ? emissiveCtx : null;
    const firstRunX = p.surf.runs.length ? p.surf.runs[0][0] : 0;
    if (puddleEmissive) {
      puddleEmissive.save();
      puddleEmissive.globalAlpha = alpha * 0.52;
      puddleEmissive.fillStyle = palette.glint;
    }
    for (let i = 0; i < 6; i++) {
      const u = (noise(idx * 37 + i) + t * 0.12) % 1;
      const gx = Math.round(p.x + (u * 2 - 1) * erx * 0.85);
      const gy = Math.round(p.y + (noise(idx * 71 + i * 19) * 2 - 1) * ery * 0.78);
      const wave = Math.sin(t * 2.6 + idx + i * 1.7);
      c.fillStyle = wave > 0.55 ? palette.glint : palette.ripple;
      c.fillRect(gx, gy, 3 + (i % 3), 1);
      if (puddleEmissive && wave > 0.78) {
        const lx0 = Math.floor((gx - dx) / sx);
        const lx1 = Math.ceil((gx + 4 - dx) / sx);
        const ly0 = (gy - dy) / sy;
        const ly1 = (gy + 2 - dy) / sy;
        const r0 = p.surf.runs[lx0 - firstRunX];
        const r1 = p.surf.runs[lx1 - firstRunX];
        if (r0 && r1 && r0[2] > r0[1] && r1[2] > r1[1] && ly0 >= r0[1] && ly1 <= r0[2] && ly0 >= r1[1] && ly1 <= r1[2]) {
          puddleEmissive.fillRect(gx, gy, 4, 2);
        }
      }
    }
    if (puddleEmissive) puddleEmissive.restore();
    // Concentric pixel raindrop ripples during active rainfall.
    if (raining) {
      const drops = g.weatherState === 'typhoon_gust' ? 3 : 2;
      for (let d = 0; d < drops; d++) {
        const cycle = (t * 1.35 + noise(idx * 101 + d * 29) * 3.7) % 1;
        const dropSeed = Math.floor(t * 1.35 + noise(idx * 101 + d * 29) * 3.7);
        const cx = Math.round(p.x + (noise(dropSeed * 17 + idx + d) - 0.5) * erx * 1.35);
        const cy = Math.round(p.y + (noise(dropSeed * 31 + idx + d) - 0.5) * ery * 1.15);
        const r = Math.max(1, Math.round(1 + cycle * Math.min(9, erx * 0.42)));
        const ry = Math.max(1, Math.round(r * 0.45));
        c.strokeStyle = palette.glint;
        c.globalAlpha = alpha * (1 - cycle) * 0.85;
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2);
        c.stroke();
        if (cycle > 0.28) {
          const r2 = Math.max(1, r - 3);
          const ry2 = Math.max(1, Math.round(r2 * 0.45));
          c.globalAlpha = alpha * (1 - cycle) * 0.5;
          c.beginPath();
          c.ellipse(cx, cy, r2, ry2, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
    c.restore();
  }
}

export function boat(t: number) {
  const span = WORLD_W + 250,
    x = Math.round(-110 + Math.min(span, (t * 19) % (span + 6 * 19)));
  const dip = 24 * Math.exp(-(((x - 1860) / 95) ** 2));
  return {
    x,
    y: Math.round(river(x) + 20 + dip + Math.sin(t * 2) * 2),
    key: 'bamboo_raft_boatman_v12',
    frame: Math.floor(t * 2.8) % 4,
    row: 0,
  };
}
