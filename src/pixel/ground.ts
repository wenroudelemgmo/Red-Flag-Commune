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
  ROAD_EDGES, visibleRoad, COVERED_MATS, terraceAccess,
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
export const stones = [70,510,960,1410,2050,2470,2880,3290,3700,4120].map((x,i) => ({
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
  // Blend slope aspect into the grass before cutting the lanes and benches.
  for(const [cx,cy,rx,ry] of [[3380,695,900,361],[365,1160,320,450],[3800,1375,490,440]]){
    c.save(); c.translate(cx,cy); c.scale(rx,ry);
    for(const sign of [-1,1]){
      const grad=c.createRadialGradient(0,sign*.46,0,0,sign*.46,1);
      grad.addColorStop(0,sign<0?'#ffd170aa':'#163c32cf');
      grad.addColorStop(.73,sign<0?'#cfa04f55':'#20443470');
      grad.addColorStop(1,'#43583800'); c.fillStyle=grad; c.fillRect(-1,-1.5,2,3);
    }
    c.restore();
  }
  for(const [cx,cy,r] of [[3900,1180,330],[3750,1460,290],[4110,1490,215]]){
    const shade=c.createRadialGradient(cx,cy,0,cx,cy,r);
    shade.addColorStop(0,'#34492264'); shade.addColorStop(.68,'#5f542d36'); shade.addColorStop(1,'#735e3000');
    c.fillStyle=shade; c.fillRect(cx-r,cy-r,2*r,2*r);
  }
  for(let i=0;i<27;i++){
    const contour:XY[]=[];
    for(let x=3410;x<4190;x+=8) contour.push([x,1020+i*26+38*Math.cos(x/163+i*.09)+.00019*(x-3850)**2]);
    if(i%3===1) line(c,contour,'#70442426',9);
    line(c,contour,'#35452348',3); line(c,contour.map(([x,y])=>[x,y-3]),'#efc46950',2);
  }
  for(let x=2640;x<4140;x+=11){
    const y=fields[0].edges(x)[0]-5, h=5+Math.floor(14*noise(x));
    c.fillStyle='#47563e'; c.fillRect(x,y-h,14,h);
    c.fillStyle='#979779'; c.fillRect(x,y-h,12,Math.floor(h*.61));
    c.fillStyle='#d4bd88'; c.fillRect(x,y-h,11,2);
  }
  const tracks = ROAD_EDGES.filter((e) => e.from !== 'NE' && visibleRoad(g,e)).map((e) => ({
    points: roadPoints(e),
    width: e.width,
  }));
  for (const [extra, color] of [
    [15, '#58633240'],
    [9, '#b3a95c66'],
    [4, '#d3b16c99'],
    [0, dirt],
  ] as const){
    for (const track of tracks) line(c, track.points, color, track.width + extra);
    // Opaque deck lips in the 384x210 sprite: NE (262,4)..(378,20),
    // SW (16,110)..(5,198). Overlap the paving by a few pixels under the stone.
    for(const apron of [
      [[1913,1745],[1965,1749],[1974,1777],[1990,1804],[1866,1792],[1894,1770]],
      [[1556,1944],[1583,1989],[1618,1988],[1629,1886],[1594,1910]],
    ] as XY[][]){
      line(c,[...apron,apron[0]],color,extra+2); c.fillStyle=color; c.fill();
    }
  }
  // Low grass shoulders tie the hillside benches together.
  for (const f of fields) {
    if (f.id !== 'team3_terrace') continue;
    const path: XY[] = [];
    for (let x = f.left; x <= f.right; x += 4) path.push([x, f.edges(x)[1] + 12]);
    line(c, path, '#324b3833', 43);
    line(c, path, '#33452f40', 24);
  }
  const meadowLight = c.createRadialGradient(2210,1748,20,2210,1748,204);
  meadowLight.addColorStop(0,'#e8df6655');
  meadowLight.addColorStop(1,'#e8df6600');
  c.fillStyle=meadowLight;
  c.fillRect(2010,1708,390,94);
  const {left,right,top,bottom}=PIGSTY_ZONE;
  const yard:XY[]=[[left+4,top+24],[left+28,top+10],[right-14,top+10],[right-2,top+28],
    [right+6,1749],[right+70,1754],[right+96,1777],[right+79,1797],[right+32,1802],[right,1800],
    [right-6,bottom-12],[right-28,bottom-2],[left+18,bottom-6],[left+4,top+24]];
  line(c,yard,'#94724555',8);
  c.fillStyle=dirt;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle='#dea65e52';
  c.fillRect(left,top,right-left+96,bottom-top);
  for(let i=0;i<420;i++){
    c.fillStyle=i%3?'#8559393c':'#ffe5a448';
    c.fillRect(left+Math.floor(noise(i)*(right-left+96)),top+Math.floor(noise(i+591)*(bottom-top)),2+i%6,2);
  }
  c.restore();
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
    const maxWallH = high || slope ? 24 : 6;
    const taper = (x: number) => {
      if(high || slope) return 1;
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
      apron(22, '#9a6c39');
      apron(17, '#788039');
      apron(5, '#98ab49');
      for (const [x,y] of bottom) {
        c.fillStyle = noise(x) > .4 ? '#435b2caa' : '#c5c863aa';
        c.fillRect(x,y+2,2,Math.round(2+noise(x+y)*8));
      }
    } else if(high && !eroded){
      for(const [x,b] of bottom) for(let j=0;j<3;j++){
        const y=b+8*j, u=(x+7*j)%15;
        c.fillStyle=u===0?'#414e46':noise(Math.floor((x+7*j)/15)+j)>.5?'#798278':'#888b79';
        c.fillRect(x,y,2,7);
        c.fillStyle=u<2?'#45524a':'#bcb89a'; c.fillRect(x,y,2,1);
        c.fillStyle='#34463f'; c.fillRect(x,y+7,2,1);
        if(noise(x+j)<.14){c.fillStyle='#4c622e'; c.fillRect(x,y+5,4,3);}
      }
      if(paddy(f,g) && fields.indexOf(f)<7){
        const x=3550+fields.indexOf(f)%3*184,y=f.edges(x)[1];
        c.fillStyle='#2b433a'; c.fillRect(x-4,y,17,24);
        c.fillStyle='#76ada1'; c.fillRect(x,y,9,24);
        c.fillStyle='#d6edcc'; c.fillRect(x+1,y,2,21); c.fillRect(x-2,y+21,13,3);
      }
    } else if(eroded){
      apron(24,'#783d23'); apron(19,'#9a4e2c');
      for(const [x,y] of bottom){
        if(noise(x+y)>.82){c.fillStyle='#562f2085'; c.fillRect(x,y+3,2,noise(x)*19);}
        if(noise(x)>.66){c.fillStyle='#818032'; c.fillRect(x,y,3,noise(x+y)*8);}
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
  for(const j of [0,7]){
    const path=terraceAccess(j);
    line(c,path,'#544129',10); line(c,path,'#b49462',7);
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i];
      if(x!==u) continue;
      for(let sy=Math.min(y,v);sy<Math.max(y,v);sy+=6){
        c.fillStyle='#483e2c'; c.fillRect(x-5,sy,10,4);
        c.fillStyle='#cfba93'; c.fillRect(x-5,sy,10,2);
      }
    }
  }
  const rill:XY[]=[[546,586],[584,675],[571,804]];
  for(const f of fields.filter(f=>f.id==='team2_slope')){
    const y=f.edges(f.right)[1];
    rill.push([f.right+12,y-92],[f.right+12,y+8]);
    for(let i=0;i<4;i++){
      const x=f.right-32+i*4, yy=f.edges(x)[1]+5+i*5;
      c.fillStyle='#554828'; c.fillRect(x,yy,14,5);
      c.fillStyle='#cfac73'; c.fillRect(x,yy,13,3);
    }
  }
  line(c,rill,'#73512f',9); line(c,rill,dry(g)?'#ae7741':'#739e87',5);
  line(c,rill,'#e7e89b77',1);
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
