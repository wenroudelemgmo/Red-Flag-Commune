import type { GameState } from '../engine/types';
import { art } from './isoSprites';
import { noise, seasons } from './isoPalette';
import {
  WORLD_W, PIGSTY_ZONE,
  WORLD_H,
  fields,
  brook,
  stream,
  channel,
  north,
  nearPath,
  south,
  basinOutflow, inlet, square, plowing, activeMats, type Field,
  lake,
  ROAD_EDGES, visibleRoad, COVERED_MATS,
  roadPoints,
  ridges,
  NODE_ANCHORS,
  isNodeVisibleOnMap,
  type XY,
} from './isoWorld';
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
export const ROCK_ABOVE = [43, 22, 48, 26] as const;
export const stones = [70,510,960,1410,2050,2470,2880,3290,3700,4120].map((x,i) => ({
  x, upper:i%2===0,
})).map(({ x, upper }, i) => {
  // North bank uses low-profile shoal rock frames (1/3, height 22-26px) placed well below north(x) so clip never slices tops.
  const frame = upper ? (i % 4 === 0 ? 1 : 3) : [2, 0, 3, 2, 1][Math.floor(i / 2)];
  return {
    x,
    upper,
    y: Math.round(upper ? north(x) + 34 + noise(i) * 6 : south(x) - 18 - noise(i) * 6),
    frame,
  };
});
export const drySection = (x: number) => x > 680 && (x - 680) % 432 < 126;
export const dry = (g: GameState) =>
  g.nodes.water_canal.level < 2 &&
  (g.nodes.water_canal.durability < 75 || g.weatherState === 'spring_drought');
function bund(c:C,path:XY[],width:number,stone=false) {
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], dx=path[i][0]-x, dy=path[i][1]-y;
    const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2);
    for(let j=0;j<n;j++){
      const a=Math.round(x+dx*j/n), b=Math.round(y+dy*j/n), v=noise(a*31+b);
      const d=Math.floor(width/2), h=Math.round(v*3);
      c.fillStyle='#503e29'; c.fillRect(a-d,b-d+2,width,width+2);
      c.fillStyle=stone?'#555e59':'#735638'; c.fillRect(a-d,b-d,width,width);
      c.fillStyle=stone?'#969984':v>.45?'#8b983e':'#777f36';
      c.fillRect(a-d,b-d-h,width-1,width-2+h);
      c.fillStyle=stone?'#cfcaab':v>.28?'#d7c373':'#605638'; c.fillRect(a-1,b-d-h,3,2);
      if(stone && i%5===0){ c.fillStyle='#404e48'; c.fillRect(a,b-d-h,1,width+h); }
      if(!stone && v<.4){ c.fillStyle='#493b31'; c.fillRect(a-2,b+2,4,1); }
      if(!stone && v>.76) c.fillRect(a+1,b-d-4,1,5);
    }
  }
}
// Half-open pixel runs. Trace their staircase once for both the bed and moving light.
export type Surface = { mask: Path2D; runs: [number,number,number][]; horizontal: boolean };
export function surface(first:number,last:number,edges:(i:number)=>XY,horizontal=false):Surface {
  const mask = new Path2D(), runs: Surface['runs'] = [];
  const point = (i:number,v:number) => horizontal ? mask.lineTo(v,i) : mask.lineTo(i,v);
  for(let i=first;i<=last;i++){
    const [a,b]=edges(i).map(Math.round);
    runs.push([i,a,b]);
    point(i,a); point(i+1,a);
  }
  for(let j=runs.length-1;j>=0;j--){
    const [i,,b]=runs[j];
    point(i+1,b); point(i,b);
  }
  mask.closePath();
  return {mask,runs,horizontal};
}
function buildWaterways(level:number){
  // Sweep a disk along the winding creek. A fixed horizontal width pinches the bend.
  const creek=surface(585,brook[brook.length-1][1],y=>{
    let lo=Infinity,hi=-Infinity;
    for(let j=Math.max(0,Math.ceil((y-606)/2));j<brook.length && brook[j][1]<=y+21;j++){
      const [x,v]=brook[j], r=Math.sqrt(441-(v-y)**2);
      lo=Math.min(lo,x-r); hi=Math.max(hi,x+r);
    }
    return [lo,hi];
  },true);
  const ditch=(a:number,b:number)=>surface(a,b,x=>{
    const mid=channel(x,level);
    const mouth=level>=3 ? Math.min(Math.abs(x-1254),Math.abs(x-1550)) : Infinity;
    const r=Math.min(12,4+Math.max(0,inlet[0]-x-12)/6,3+Math.max(0,mouth-5)/3);
    return [mid-r,mid+r];
  });
  const [[x0,y0],[x1]]=basinOutflow;
  return {
    river:surface(0,WORLD_W-1,x=>[north(x),south(x)]),
    lake:surface(230,870,lake), brook:creek,
    plunge:surface(430,610,x=>{
      const r=36*Math.sqrt(Math.max(0,1-((x-520)/90)**2));
      return [585-r,585+r];
    }),
    ditch:level>=3?[ditch(520,1258),ditch(1546,inlet[0])]:[ditch(520,inlet[0])],
    tail:surface(x0,x1,x=>[y0+(x-x0)/2-4,y0+(x-x0)/2+4]),
  };
}
const maps = new Map<number,ReturnType<typeof buildWaterways>>();
export function waterways(level:number){
  if(!maps.has(level)) maps.set(level,buildWaterways(level));
  return maps.get(level)!;
}
const paddies=new Map<Field,Surface>();
export function paddy(f:Field,g:GameState){
  if(f.id==='team4_forestry'||(f.id==='team3_terrace'&&g.nodes[f.id].level<2)||
    (g.season!=='spring' && !(g.season==='summer' && g.nodes[f.id].irrigationCoverage>0))) return;
  if(!paddies.has(f)) paddies.set(f,surface(f.left+2,f.right-2,x=>{
    const [a,b]=f.edges(x), mid=(a+b)/2;
    const padTop = f.id==='team1_valley' ? 5 : 2;
    const padBot = f.id==='team1_valley' ? 7 : 2;
    return [Math.min(mid,a+padTop),Math.max(mid,b-padBot)];
  }));
  return paddies.get(f);
}
const deep=['#bdbb82','#83b99a','#51aa9c','#32918c','#207879','#185f68'];
const shallow=['#b8b17b66','#a5bf9275','#77ac987c','#5e988b80','#47827c80'];
export function paintBed(c:C,s:Surface,bank=0,low=false,tail=false,colors=deep){
  const rect=(i:number,v:number,n:number)=>s.horizontal?c.fillRect(v,i,n,1):c.fillRect(i,v,1,n);
  if(bank) for(const [i,a,b] of s.runs){
    const joint=i%11===0, k=bank+Math.floor(noise(i)*2);
    for(const side of [-1,1]){
      // Leave the tributary mouth open through the north revetment.
      if(side<0 && !s.horizontal && a>1500 && Math.abs(i-stream(a))<23) continue;
      const edge=side<0?a-k:b;
      c.fillStyle='#34453e'; rect(i,edge,k);
      c.fillStyle=joint?'#52594d':noise(Math.floor(i/11))>.45?'#868875':'#737b70';
      rect(i,edge+1,k-1);
      if(!joint){ c.fillStyle='#c4b997'; rect(i,edge+1,1); }
    }
  }
  c.save(); c.clip(s.mask);
  for(const [i,a,b] of s.runs){
    const n=b-a;
    if(n<=0) continue;
    if(low && (tail || drySection(i))){
      c.fillStyle='#b69a72'; rect(i,a,n);
      for(let j=0;j<5;j++){
        c.fillStyle=j%2?'#8268487d':'#e6c88c94';
        rect(i,a+Math.floor(noise(i*17+j)*n),1+j%2);
      }
      const u=i%23, mid=Math.round((a+b)/2), seed=Math.floor(i/23);
      const crack=mid+Math.round((noise(seed)-.5)*n*.5+Math.sin(u*.5)*2);
      c.fillStyle='#745138';
      if(u<17) rect(i,crack,1);
      if(u>4 && u<12) rect(i,crack+(u-4)*(seed%2?1:-1),2);
      const d=(i%41)-16-Math.floor(noise(Math.floor(i/41))*9);
      if(Math.abs(d)<9){
        const r=Math.round(Math.sqrt(81-d*d)*.32);
        c.fillStyle='#667f70'; rect(i,mid-r,r*2);
        c.fillStyle='#a7c4a1'; rect(i,mid-r,1);
      }
      continue;
    }
    for(let k=0;k<colors.length;k++){
      const d=k===0?0:Math.max(1,Math.round(n*.41*(k/(colors.length-1))**1.55+
        (noise(i+k*731)-.5)*2+Math.sin(i/31+k)*Math.min(3,n*.035)));
      if(2*d>=n) break;
      c.fillStyle=colors[k]; rect(i,a+d,n-2*d);
    }
    if(bank){
      c.fillStyle='#223f43aa'; rect(i,a,1+Number(noise(i)>.52)); rect(i,b-1,1);
    }
    if(noise(i+31)>.57){
      c.fillStyle=i%3?'#c5ebc536':'#183f4938'; rect(i,a+Math.floor(noise(i)*n),2);
    }
  }
  c.restore();
}

function dryingYard(c:C,g:GameState){
  if(g.season!=='autumn') return;
  const rain=g.weatherState==='monsoon_rain'||g.weatherState==='typhoon_gust';
  const img=art.drying_mats_large_v13;
  if(rain){
    c.fillStyle='#364f6152'; c.fill();
    return; // Covered stacks are sorted with the granary so its facade cannot hide them.
  }
  activeMats(g).forEach(({x,y,w,h,frame},i)=>{
    if(img){ c.drawImage(img,frame*160,0,160,80,x,y,w,h); return; }
    for(let j=0;j<h;j++){
      const r=Math.floor(Math.min(j+1,h-j)*w/h);
      c.fillStyle='#704523'; c.fillRect(x+w/2-r,y+j,2*r,1);
      if(r>4){
        c.fillStyle=j%4?'#e7a445':'#ffe289'; c.fillRect(x+w/2-r+3,y+j,2*r-6,1);
        c.fillStyle='#fff0ad'; c.fillRect(x+w/2+Math.floor((noise(i*97+j)-.5)*r),y+j,2,1);
      }
    }
  });
}
export function coveredMats(c:C){
  const img=art.drying_mats_large_v13;
  for(const {frame,x,y} of COVERED_MATS){
    if(img){ c.drawImage(img,frame*160,80,160,80,x-60,y-57,120,60); continue; }
    for(let j=0;j<20;j++){
      const r=Math.min(27,9+j*2);
      c.fillStyle=j<3?'#a6a179':j<14?'#697459':'#424e45';
      c.fillRect(x-r,y-20+j,r*2,1);
      c.fillStyle='#453927'; c.fillRect(x-Math.floor(r*.6),y-20+j,2,1);
    }
    for(const dx of [-26,19]){
      c.fillStyle='#4b4940'; c.fillRect(x+dx,y-4,8,5);
      c.fillStyle='#99947f'; c.fillRect(x+dx+1,y-5,6,3);
    }
  }
}
function plazaEdges(c:C, tracks:{points:XY[];width:number}[]) {
  // Follow the outward normal so the broken stones taper into the grass.
  for (let i=1;i<square.length;i++) {
    const [ax,ay]=square[i-1], dx=square[i][0]-ax, dy=square[i][1]-ay;
    const len=Math.hypot(dx,dy);
    for (let d=0;d<len;d+=3) {
      const seed=i*1601+d, corner=Math.min(d,len-d)<36;
      if (noise(seed)>(corner?.84:.45)) continue;
      const r=5+noise(seed+31)**2*(corner?24:14);
      const x=Math.round(ax+(dx*d+dy*r)/len), y=Math.round(ay+(dy*d-dx*r)/len);
      if (tracks.some(t=>nearPath(x,y,t.points,t.width/2+5))) continue;
      const w=3+Math.floor(noise(seed+2)*9), h=Math.ceil(w/3);
      c.fillStyle=seed%2?'#61633865':'#9c803655';
      c.fillRect(x-w,y-1,w*2,h+3);
      if (noise(seed+64)<.4) continue;
      c.fillStyle='#434f47ac'; c.fillRect(x,y+1,w,h);
      c.fillStyle=seed%3?'#858a74':'#9b9b82'; c.fillRect(x,y,w-1,h);
      c.fillStyle='#cbc7a7'; c.fillRect(x+1,y-1,Math.max(1,w-3),1);
    }
  }
}
export function ground(g: GameState) {
  const mud = plowing(g);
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
  // V14 Dots true-pixel terrain boards for Team 2 slope, Team 3 terraces (Lv1 earth / Lv2-3 stone), and Team 4 forestry slope.
  if (art.slope_team2_v14) c.drawImage(art.slope_team2_v14, 124, 810);
  const terraceBoard = g.nodes.team3_terrace.level >= 2 ? art.terrace_lv3_stone_v14 : art.terrace_lv1_earth_v14;
  if (terraceBoard) c.drawImage(terraceBoard, 2610, 370);
  if (art.forestry_slope_v14) c.drawImage(art.forestry_slope_v14, 3640, 1000);
  if (g.season==='winter') {
    c.fillStyle='#b49b6866';
    c.fillRect(0,0,WORLD_W,WORLD_H);
    for (let i=0;i<1450;i++) {
      const x=noise(i+232)*WORLD_W,y=noise(i+811)*WORLD_H;
      const frost=noise(i+89)>.62, radius=12+noise(i+76)*55;
      oval(c,x,y,radius,radius*.36,frost?'#e6ecdb26':'#99703c21');
      c.fillStyle=frost?'#f2f4d879':'#e2bf7059';
      for (let j=0;j<11;j++) {
        const dx=(noise(i*17+j)-.5)*radius*1.6;
        const dy=(noise(i*19+j)-.5)*radius*.5;
        c.fillRect(Math.round(x+dx),Math.round(y+dy),2+j%4,1);
      }
    }
  }
  // Subtle damp mossy hollow under the closed SW trough of canal_distribution_basin_v7.
  oval(c, 2386, 452, 38, 16, '#2b473742');
  oval(c, 2382, 450, 24, 10, '#4c6d4238');
  const tracks = ROAD_EDGES.filter((e) => e.from !== 'NE' && visibleRoad(g,e)).map((e) => ({
    points: roadPoints(e),
    width: e.width,
  }));
  // Softly feathered tamped-earth / gravel front yards for built public buildings (and construction pads).
  for (const id of ['slot_education', 'slot_medical', 'slot_industry', 'slot_militia'] as const) {
    if (!isNodeVisibleOnMap(g, id)) continue;
    const [bx, by] = NODE_ANCHORS[id];
    const n = g.nodes[id];
    const padX = id === 'slot_education' ? bx - 22 : id === 'slot_industry' ? bx - 20 : id === 'slot_medical' ? bx - 18 : bx - 26;
    const padY = id === 'slot_education' || id === 'slot_medical' ? by + 10 : by + 6;
    const rx = n.underConstruction ? 116 : 84 + Math.min(2, n.level - 1) * 18;
    const ry = n.underConstruction ? 40 : 30 + Math.min(2, n.level - 1) * 6;
    oval(c, padX, padY, rx + 14, ry + 8, '#6f733938');
    oval(c, padX, padY, rx + 5, ry + 3, n.underConstruction ? '#9a784666' : '#c0ad6d68');
    oval(c, padX, padY, rx - 4, ry - 2, n.underConstruction ? '#8e6b4372' : '#cab68478');
    c.save();
    c.beginPath();
    c.ellipse(padX, padY, rx - 6, ry - 3, 0, 0, Math.PI * 2);
    c.clip();
    c.globalAlpha = n.underConstruction ? 0.56 : 0.44;
    c.fillStyle = dirt;
    c.fillRect(padX - rx, padY - ry, rx * 2, ry * 2);
    c.globalAlpha = 1;
    for (let i = 0; i < 65; i++) {
      const px = padX + Math.round((noise(bx + i * 13) - 0.5) * rx * 1.7);
      const py = padY + Math.round((noise(by + i * 29) - 0.5) * ry * 1.6);
      c.fillStyle = i % 3 ? '#7c65454a' : '#e6d8aa58';
      c.fillRect(px, py, 2 + (i % 3), 1 + (i % 2));
    }
    c.restore();
    // Wet cobbles & damp grass around industry_t1 SE waterwheel outfall.
    if (id === 'slot_industry' && !n.underConstruction && n.level <= 1) {
      const wx = bx + 94, wy = by - 14;
      oval(c, wx, wy, 36, 16, '#28473c46');
      oval(c, wx + 4, wy + 2, 22, 10, '#44706a48');
      for (let i = 0; i < 12; i++) {
        const sx = wx - 22 + Math.round(noise(i * 19 + 7) * 44);
        const sy = wy - 8 + Math.round(noise(i * 37 + 11) * 16);
        c.fillStyle = i % 2 ? '#6d7569' : '#8b8f7b';
        c.fillRect(sx, sy, 4 + (i % 3), 2 + (i % 2));
        c.fillStyle = '#b9c0a8';
        c.fillRect(sx + 1, sy, 2, 1);
      }
    }
  }
  for (const [extra, color] of [
    [15, '#58633240'],
    [9, '#b3a95c66'],
    [4, '#d3b16c99'],
    [0, dirt],
  ] as const){
    for (const track of tracks) line(c, track.points, color, track.width + extra);
    // Smoothly feathered NE & SW bridge approach aprons covering full bridge_wide_v13 deck lips without sharp spikes.
    for (const apron of [
      [[1906,1744],[1964,1750],[1984,1776],[1982,1798],[1942,1804],[1874,1794],[1888,1768]],
      [[1562,1938],[1578,1984],[1614,1984],[1634,1942],[1628,1894],[1592,1912]],
    ] as XY[][]){
      line(c,[...apron,apron[0]],color,extra+6); c.fillStyle=color; c.fill();
    }
    // Taper valley branch lanes cleanly to meet the valley paddy bunds (no dangling grass dead-ends).
    line(c, [[1494, 2220], [1468, 2218]], color, 12 + extra);
    line(c, [[1988, 2260], [2016, 2262]], color, 12 + extra);
  }
  const meadowLight = c.createRadialGradient(2210,1748,20,2210,1748,204);
  meadowLight.addColorStop(0,'#e8df6655');
  meadowLight.addColorStop(1,'#e8df6600');
  c.fillStyle=meadowLight;
  c.fillRect(2010,1708,390,94);
  // 2:1 isometric rounded earth yard hugging pigsty_pen_v12 walls (no protruding square ear).
  const {left,right,top,bottom}=PIGSTY_ZONE;
  const yard:XY[]=[
    [left + 6, bottom - 44],
    [left + 84, bottom - 108],
    [right - 14, bottom - 108],
    [right - 2, bottom - 76],
    [left + 216, bottom - 2],
    [left + 24, bottom - 34],
    [left + 6, bottom - 44],
  ];
  line(c,yard,'#9472454a',12);
  c.fillStyle=dirt;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle='#dea65e4c';
  c.fillRect(left,top,right-left+12,bottom-top+8);
  for(let i=0;i<320;i++){
    c.fillStyle=i%3?'#8559393c':'#ffe5a448';
    c.fillRect(left+Math.floor(noise(i)*(right-left)),top+Math.floor(noise(i+591)*(bottom-top)),2+i%5,2);
  }
  c.restore();
  // Soft rounded dirt apron outside the SW pigsty gate and east chopping block.
  for (const [ox, oy, rx, ry] of [[2754, 1822, 26, 11], [3023, 1784, 34, 15]] as const) {
    oval(c, ox, oy, rx + 7, ry + 4, '#94724540');
    oval(c, ox, oy, rx, ry, dirt);
    oval(c, ox, oy, rx - 3, ry - 2, '#dea65e3a');
  }
  line(c, square, wall, 15);
  c.fillStyle = pave;
  c.fill();
  // Bluestone threshold steps connecting hq_granary south entrance directly to the threshing square north edge.
  {
    const sx = 1766, sy = 994, sw = 58, sh = 35;
    c.fillStyle = '#5a634255';
    c.fillRect(sx - 4, sy + 2, sw + 8, sh - 2);
    c.save();
    c.beginPath();
    c.rect(sx, sy, sw, sh);
    c.clip();
    c.fillStyle = pave;
    c.fillRect(sx, sy, sw, sh);
    c.fillStyle = '#d4d0b83a';
    c.fillRect(sx, sy, sw, sh);
    for (const ry of [1002, 1011, 1020]) {
      c.fillStyle = '#475049aa';
      c.fillRect(sx + 1, ry, sw - 2, 2);
      c.fillStyle = '#dcd7beaa';
      c.fillRect(sx + 2, ry - 1, sw - 4, 1);
    }
    c.fillStyle = '#3f494288';
    c.fillRect(sx, sy, 2, sh);
    c.fillRect(sx + sw - 2, sy, 2, sh);
    c.restore();
  }
  dryingYard(c,g);
  plazaEdges(c,tracks);
  for (const f of fields) {
    const high = f.id === 'team3_terrace',
      slope = f.id === 'team2_slope',
      eroded = high && g.nodes.team3_terrace.level < 2,
      cane = f.id === 'team4_forestry',
      dotsBoard = high || slope || cane;
    if (dotsBoard) {
      const hasBoard = Boolean(
        slope ? art.slope_team2_v14 : cane ? art.forestry_slope_v14 : terraceBoard,
      );
      const topIn: XY[] = [], botIn: XY[] = [];
      for (let x = f.left + 2; ; x = Math.min(f.right - 2, x + 2)) {
        const [a, b] = f.edges(x);
        const mid = (a + b) * 0.5;
        topIn.push([x, Math.min(mid, a + 2)]);
        botIn.push([x, Math.max(mid, b - 2)]);
        if (x >= f.right - 2) break;
      }
      const loopIn = [...topIn, ...botIn.reverse(), topIn[0]];
      c.save();
      c.beginPath();
      for (const [x, y] of loopIn) c.lineTo(x, y);
      c.closePath();
      c.clip();
      if (!hasBoard) {
        c.fillStyle = dirt;
        c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
        c.fillStyle = eroded ? '#a3442355' : cane ? '#6e492e58' : pal.mud + '99';
        c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
      }
      if (mud.has(f)) {
        c.fillStyle = '#5c40246e';
        c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
        for (let i = 0; i < (f.right - f.left) * 1.1; i++) {
          const x = Math.floor(f.left + 4 + noise(i + f.left) * Math.max(1, f.right - f.left - 8));
          const [a, b] = f.edges(x);
          const y = Math.round(a + 3 + noise(i + 41) * Math.max(1, b - a - 6));
          c.fillStyle = i % 3 ? '#3f2a1a4a' : '#b7916144';
          c.fillRect(x, y, 4 + Math.floor(noise(i + 1) * 9), 1);
        }
      }
      const film = paddy(f, g);
      if (film) paintBed(c, film, 0, false, false, shallow);
      if (g.disposalAct5.landSplitSigned && !cane) {
        const { paths } = ridges(f, true);
        paths.forEach((p) => bund(c, p, 5));
      }
      c.restore();
      continue;
    }
    const top: XY[] = [],
      bottom: XY[] = [];
    for (let x = f.left; ; x = Math.min(f.right, x + 2)) {
      const [a, b] = f.edges(x);
      top.push([x, a]);
      bottom.push([x, b]);
      if (x === f.right) break;
    }
    const maxWallH = 6;
    const taper = (x: number) => {
      const u = (x - f.left) / (f.right - f.left);
      return Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, u))), 0.6);
    };
    const apron = (depth: number, color: string | CanvasPattern) => {
      c.beginPath();
      for (const [x,y] of bottom) c.lineTo(x,y);
      for (let j=bottom.length-1; j>=0; j--) {
        const [x,y] = bottom[j];
        c.lineTo(x,y+Math.round(depth*taper(x)));
      }
      c.closePath();
      c.fillStyle = color;
      c.fill();
    };
    for (const extra of [9,6,3]) apron(maxWallH+extra, '#203b3027');
    apron(maxWallH, dirt);
    c.save();
    c.clip();
    apron(maxWallH, '#5c3c227a');
    for (let x=f.left+4; x<f.right; x+=15) {
      const b = f.edges(x)[1];
      c.fillStyle = '#9c734452';
      c.fillRect(x,b+2,8,2);
      c.fillStyle = '#2d261d72';
      c.fillRect(x,b+Math.round(maxWallH*taper(x)*.52),9,2);
    }
    c.restore();
    const loop = [...top, ...bottom.reverse(), top[0]];
    c.beginPath();
    for(const [x,y] of loop) c.lineTo(x,y);
    c.fillStyle = dirt;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = mud.has(f) ? '#826846ae' : pal.mud + 'c9';
    c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
    for (let i = 0; i < (f.right - f.left) * 1.8; i++) {
      const x = Math.floor(f.left + noise(i + f.left) * (f.right - f.left)),
        [a, b] = f.edges(x),
        y = Math.round(a + noise(i + 41) * (b - a));
      c.fillStyle = i % 3 ? '#57342636' : '#fff5b759';
      c.fillRect(x, y, 3 + Math.floor(noise(i + 1) * 11), 1);
    }
    const film=paddy(f,g);
    if(film) paintBed(c,film,0,false,false,shallow);
    const { paths, large } = ridges(f, g.disposalAct5.landSplitSigned);
    paths.forEach((p,i)=>bund(c,p,i<large?10:5));
    c.restore();
    bund(c,loop,6,false);
  }
  const map = waterways(g.nodes.water_canal.level);
  paintBed(c,map.lake);
  paintBed(c,map.brook,5);
  for (const reach of map.ditch) paintBed(c,reach,5,dry(g));
  if(g.nodes.water_canal.level>=3) for(const x of [1246,1558])
    for(const side of [-1,1]){
      const lip:XY[]=[];
      for(let u=x-8;u<=x+8;u++) lip.push([u,channel(u,3)+side*(7+Math.max(0,(u-x)*Math.sign(x-1400))*.35)]);
      bund(c,lip,5,true);
    }
  paintBed(c,map.tail,3,dry(g),true);
  paintBed(c,map.plunge);
  c.fillStyle = pal.tint;
  c.fillRect(0, 0, WORLD_W, WORLD_H);
  paintBed(c,map.river,g.nodes.team1_valley.level >= 2 ? 9 : 5);
  return canvas;
}
