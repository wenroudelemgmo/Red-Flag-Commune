import type { GameState } from '../engine/types';
import { art } from './isoSprites';
import { noise, seasons } from './isoPalette';
import {
  WORLD_W,
  WORLD_H,
  fields,
  brook,
  stream,
  channel,
  north,
  nearPath,
  south,
  basinOutflow, inlet, square, eraFlags, plowing, DRYING_MATS, type Field,
  lake,
  ROAD_EDGES,
  roadPoints,
  ridges,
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
export const stones = [96, 318, 729, 1210, 1495, 2698, 2943, 3460].map((x,i) => ({
  x, upper:i%2===0,
})).map(({ x, upper }, i) => ({
  x,
  y: Math.round(upper ? north(x) + 12 + noise(i) * 12 : south(x) - 2 - noise(i) * 6),
  frame: [1, 2, 3, 1, 0, 3, 2][i % 7],
}));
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
    const mid=channel(x,level), r=Math.min(12,4+Math.max(0,inlet[0]-x-12)/6);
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
    ditch:level>=3?[ditch(520,1250),ditch(1554,inlet[0])]:[ditch(520,inlet[0])],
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
    return [Math.min(mid,a+5),Math.max(mid,b-7)];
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
  const img=art.drying_mats_v8;
  if(rain){
    c.fillStyle='#364f6152'; c.fill();
    for(let i=0;i<27;i++){
      const x=1550+Math.floor(noise(i)*475), y=1160+Math.floor(noise(i+93)*177);
      for(let j=-3;j<=3;j++){
        const r=18-4*Math.abs(j)+Math.floor(noise(i+j)*6);
        c.fillStyle=j===-2?'#c0dadd72':'#627e8b77'; c.fillRect(x-r,y+j*2,r*2,2);
      }
    }
    return; // Covered stacks are sorted with the granary so its facade cannot hide them.
  }
  const flags=eraFlags(g);
  if(flags.mourning || flags.festival) return;
  DRYING_MATS.forEach(({x,y,w,h},i)=>{
    if(img){ c.drawImage(img,(i%4)*128,0,128,64,x,y,w,h); return; }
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
  const img=art.drying_mats_v8;
  for(const [i,x] of [1654,1720,1830,1896].entries()){
    const y=1113;
    if(img){ c.drawImage(img,i*128,64,128,64,x-32,y-30,64,32); continue; }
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
  // Overlapping feathered contours share the underlying grass texture.
  c.save();
  c.translate(385, 1080);
  c.transform(1, 0.15, 0, 1.26, 0, 0);
  for (const [cy, color] of [[-126, '#f8cd6370'], [129, '#214b4380']] as const) {
    const shade = c.createRadialGradient(0, cy, 34, 0, cy, 335);
    shade.addColorStop(0, color);
    shade.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = shade;
    c.fillRect(-336, cy - 336, 672, 672);
  }
  c.restore();
  const tracks = ROAD_EDGES.filter((e) => e.from !== 'NE').map((e) => ({
    points: roadPoints(e),
    width: e.width,
  }));
  for (const [extra, color] of [
    [15, '#58633240'],
    [9, '#b3a95c66'],
    [4, '#d3b16c99'],
    [0, dirt],
  ] as const)
    for (const track of tracks) line(c, track.points, color, track.width + extra);
  // Low grass shoulders tie the hillside benches together.
  for (const f of fields) {
    if (f.id !== 'team3_terrace') continue;
    const path: XY[] = [];
    for (let x = f.left; x <= f.right; x += 4) path.push([x, f.edges(x)[1] + 12]);
    line(c, path, '#324b3833', 43);
    line(c, path, '#33452f40', 24);
  }
  const meadowLight = c.createRadialGradient(2210,1588,20,2210,1588,204);
  meadowLight.addColorStop(0,'#e8df6655');
  meadowLight.addColorStop(1,'#e8df6600');
  c.fillStyle=meadowLight;
  c.fillRect(2010,1548,390,94);
  line(c, square, wall, 15);
  c.fillStyle = pave;
  c.fill();
  dryingYard(c,g);
  plazaEdges(c,tracks);
  for (const f of fields) {
    const high = f.id === 'team3_terrace',
      slope = f.id === 'team2_slope',
      eroded = high && g.nodes.team3_terrace.level < 2,
      cane = f.id === 'team4_forestry';
    const top: XY[] = [],
      bottom: XY[] = [];
    for (let x = f.left; ; x = Math.min(f.right, x + 2)) {
      const [a, b] = f.edges(x);
      top.push([x, a]);
      bottom.push([x, b]);
      if (x === f.right) break;
    }
    const maxWallH = high ? 20 : slope ? 13 : 6;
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
    apron(maxWallH, slope ? grass : high && !eroded ? wall : dirt);
    c.save();
    c.clip();
    apron(maxWallH, slope ? '#374a26a6' : high && !eroded ? '#2e384438' : '#5c3c227a');
    if (slope) {
      apron(9, '#788039ab');
      apron(5, '#98ab49');
      for (const [x,y] of bottom) {
        c.fillStyle = noise(x) > .4 ? '#435b2caa' : '#c5c863aa';
        c.fillRect(x,y+2,2,Math.round(2+noise(x+y)*8));
      }
    } else if(high && !eroded){
      for(const [x,b] of bottom) for(let j=0;j<3;j++){
        const y=b+7*j, u=(x+7*j)%15;
        c.fillStyle=u===0?'#414e46':noise(Math.floor((x+7*j)/15)+j)>.5?'#798278':'#888b79';
        c.fillRect(x,y,2,6);
        c.fillStyle=u<2?'#45524a':'#bcb89a'; c.fillRect(x,y,2,1);
        c.fillStyle='#34463f'; c.fillRect(x,y+6,2,1);
      }
    } else {
      for (let x=f.left+4; x<f.right; x+=high ? 11 : 15) {
        const b = f.edges(x)[1];
        c.fillStyle = high && !eroded ? '#d6d4be55' : '#9c734452';
        c.fillRect(x,b+2,8,2);
        c.fillStyle = '#2d261d72';
        c.fillRect(x,b+Math.round(maxWallH*taper(x)*.52),9,2);
      }
    }
    c.restore();
    const loop = [...top, ...bottom.reverse(), top[0]];
    c.beginPath();
    for(const [x,y] of loop) c.lineTo(x,y);
    c.fillStyle = dirt;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = mud.has(f) ? '#826846ae' : eroded ? '#a3442366' : cane ? '#4e68297d' : pal.mud + 'c9';
    c.fillRect(f.left, 0, f.right - f.left, WORLD_H);
    if (slope) {
      line(c, top, '#334a3538', 18);
      line(c, top, '#334a3538', 8);
    }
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
    bund(c,loop,6,high && !eroded);
  }
  const map = waterways(g.nodes.water_canal.level);
  paintBed(c,map.lake);
  paintBed(c,map.brook,5);
  for (const reach of map.ditch) paintBed(c,reach,5,dry(g));
  paintBed(c,map.tail,3,dry(g),true);
  paintBed(c,map.plunge);
  c.fillStyle = pal.tint;
  c.fillRect(0, 0, WORLD_W, WORLD_H);
  paintBed(c,map.river,g.nodes.team1_valley.level >= 2 ? 9 : 5);
  return canvas;
}
