/** Native-pixel scenery. Each diagonal is a separate transparent terrain slice:
 * the next terrace really occludes anything painted at an earlier depth. */
import type { GameState, MapNodeId } from '../engine/types';
import { WORLD_W as W, WORLD_H as H, ISO_TILES, NODE_ANCHORS, SCENERY, CANAL_PATH, project, tileAt, ELEV_PX, GRID_SIZE } from './isoWorld';
import type { IsoTile } from './isoWorld';
import { getIsoPalette } from './isoPalette';
import { createIsoEntities, drawIsoEntity } from './isoEntities';
import { getIsoSprite } from './isoSprites';

type P = ReturnType<typeof getIsoPalette>;
type C = CanvasRenderingContext2D;
type Point = {x:number;y:number};
const round = Math.round;
function rect(c:C,color:string,x:number,y:number,w:number,h:number) { c.fillStyle=color; c.fillRect(round(x),round(y),round(w),round(h)); }
function line(c:C,col:string,x0:number,y0:number,x1:number,y1:number) {
  x0=round(x0);y0=round(y0);x1=round(x1);y1=round(y1);
  const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;
  c.fillStyle=col; for(;;){c.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e=2*err;if(e>=dy){err+=dy;x0+=sx;}if(e<=dx){err+=dx;y0+=sy;}}
}
function ellipse(c:C,color:string,x:number,y:number,rx:number,ry:number) {
  for(let j=-ry;j<=ry;j++){const half=Math.max(1,Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry)))));rect(c,color,x-half,y+j,half*2,1);}
}
function sheet(w:number,h:number) {const el=document.createElement('canvas');el.width=w;el.height=h;const ctx=el.getContext('2d')!;ctx.imageSmoothingEnabled=false; return {el,ctx};}
const seed=(x:number,y:number,k=0)=>{let n=Math.imul(x+317,73856093)^Math.imul(y+145,19349663)^Math.imul(k+37,83492791);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;};
const ids=Object.keys(NODE_ANCHORS) as MapNodeId[];
export function isNodeVisibleOnMap(g:GameState,id:MapNodeId){const n=g.nodes[id];return !!n&&(!id.startsWith('slot_')||n.level>0||n.underConstruction);}
const riverCenters=Array.from({length:GRID_SIZE},(_,i)=>{const row=ISO_TILES.filter(t=>t.gx===i&&t.terrain==='river');return row.length?row.reduce((n,t)=>n+t.gy,0)/row.length:31;});
const isFarm=(t:IsoTile)=>['paddy_valley','paddy_slope','terrace_high'].includes(t.terrain);
function terrainTile(c:C,t:IsoTile,g:GameState,p:P){
 const {gx,gy,z,terrain:k}=t,{x,y}=project(gx,gy,z),r=seed(gx,gy),dry=g.weatherState==='spring_drought', imp=g.nodes.team3_terrace.level>=2;
 const farm=isFarm(t),barren=k==='terrace_high'&&!imp,split=farm&&!!g.disposalAct5?.landSplitSigned,winter=g.season==='winter',spring=g.season==='spring';
 const fieldBase= winter?p.soilWet:spring&&!dry?p.paddyWater:g.season==='autumn'?p.slopeCropA:p.grassBase;
 const patch=seed(Math.floor(gx/2),Math.floor((gy+(gx>>2))/3))%5;
 let top= farm?(barren?p.terraceSoil:split&&patch===0?p.plotPatch:fieldBase):
 k==='river'?(t.deepWater?p.riverDeep:p.riverMid):k==='riverbank'?p.wetStone:k==='village_yard'?p.stone:
 k==='cliff_rock'?p.coolRock:k==='dirt_path'?p.roadBase:k==='canal_bed'?(g.nodes.water_canal.level>1?p.stone:p.soilDry):
 k==='forestry_cane'?p.grassDark:k.startsWith('stair_')?p.stone:p.grassBase;
 if(dry&&farm&&!winter&&!barren&&((gx>>2)+(gy>>2))%4===0)top=p.soilDry;
 // Two 2:1 pixel runs per scanline, with no partially transparent adjoining seams.
 for(let row=-8;row<8;row++){const half=2*(row<0?row+9:8-row);rect(c,top,x-half,y+row,half*2,1);}
 if(k==='river'){
  // Interpolate the channel centreline *inside* a tile; the river is a ribbon, never a chequerboard.
  for(let row=-8;row<8;row++){const half=2*(row<0?row+9:8-row);let run=-half,last='';
   for(let i=-half;i<=half;i++){const G=Math.max(0,Math.min(GRID_SIZE-1,gx+i/32+row/16)),Y=gy-i/32+row/16;
    const j=Math.floor(G),f=G-j,mid=riverCenters[j]*(1-f)+riverCenters[Math.min(j+1,GRID_SIZE-1)]*f;
    const col=i===half?'end':Math.abs(Y-mid)<.58+.10*Math.sin(G*.58)?p.riverDeep:p.riverMid;
    if(i>-half&&col!==last){rect(c,last,x+run,y+row,i-run,1);run=i;}last=col;}}
 }
 for(const side of [-1,1] as const) {
  const next=side===1?tileAt(gx+1,gy):tileAt(gx,gy+1);
  const d=next?Math.max(0,z-next.z)*ELEV_PX:6+z*ELEV_PX;
  if(!d)continue;
  const faced=k==='village_yard'||(farm&&!barren)||k.startsWith('stair'), wet=next?.terrain==='river';
  for(let i=0;i<16;i++){
   const X=side===1?x+i:x-1-i,Y=y+8-Math.floor(i/2)-1;
   rect(c,side===1?(faced?p.stone:p.warmRock):(faced?p.stoneShade:p.coolRock),X,Y,1,d+1);
   for(let h=4;h<d;h+=5){if(faced){rect(c,p.mortar,X,Y+h,1,1);if(((i+((h/5|0)&1)*4)%9)===2)rect(c,p.mortar,X,Y+h+1,1,Math.min(3,d-h));}
   else {const fault=(i+((h/6)|0)+gx*3+gy)%12;
    if(fault===0||fault===1)rect(c,p.mortar,X,Y+h,1,Math.min(4,d-h));
    if((gx+gy+i)%7===0&&h%2)rect(c,side>0?p.stoneHi:p.wetStone,X,Y+h,1,1);}}
   if(wet)rect(c,p.wetStone,X,Y+d-2,1,3);
   rect(c,faced?p.coping:p.moss,X,Y,1,faced?1:2);if(!faced)rect(c,p.mossDark,X,Y+2,1,1);
  }
 }
 const ridge=(side:number,col:string)=>line(c,col,x,y-8,x+side*15,y-1);
 if(farm){
  if(split){if((gx+((gy/3)|0))%2===0)ridge(-1,p.plotRidge);if((gy+((gx/4)|0))%3===0)ridge(1,p.plotRidge);}
  else {if(gx%8===0)ridge(-1,p.roadEdge); if(gy%6===0)ridge(1,p.roadEdge);}
  if(barren){if(r%3===0){line(c,p.terraceStone,x-6,y+2,x+1,y);line(c,p.soilDry,x,y-2,x+3,y-1);} }
  for(let j=0;j<(barren?2:6);j++){
   const X=x+[-9,-3,3,9,-4,3][j],Y=y+[-1,2,5,0,-5,-2][j];
   if(winter){line(c,p.roadEdge,X-3,Y+1,X+2,Y-1);continue;}
   if(spring&&!dry&&!barren&&j%3===0){rect(c,p.riverFoam,X,Y+1,4,1);}
   const count=barren?3:spring?2:5;line(c,p.paddyCropA,X,Y,X-1,Y-count);
   rect(c,barren?p.slopeCropB:p.paddyCropB,X-2,Y-count,2,1);
   if(!spring&&!barren){line(c,p.paddyCropB,X+1,Y-1,X+2,Y-4);if(g.season==='autumn')rect(c,p.grainGold,X+2,Y-5,3,2);}
  }
 } else if(k==='village_yard'){if(gx%2===0)ridge(-1,p.stoneShade);ridge(1,p.stoneHi);for(let i=0;i<3;i++){const h=seed(gx,gy,i+99);rect(c,i===0?p.mortar:p.stoneHi,x+(h%14)-7,y+((h>>6)&3)-1,2+(h%4),1);}
  if(g.season==='autumn'&&gx>=12&&gx<=22&&gy>=17&&gy<=21&&(gx%5)<3&&gy%3!==0){for(let d=-3;d<=3;d++){const hw=7-Math.abs(d)*2;rect(c,d===3?p.roadEdge:p.grainGold,x-hw,y+d,hw*2+1,1);}
   for(let i=0;i<4;i++){const h=seed(gx,i+gy);rect(c,p.paddyCropB,x-3+(h%7),y-2+(h%3),2,1);}}}
 else if(k.startsWith('stair')){const s=k==='stair_se'?1:-1;for(let j=-5;j<=5;j+=3){line(c,p.stoneShade,x-6,y+j-s*3,x+6,y+j+s*3);line(c,p.stoneHi,x-6,y+j-s*3-1,x+6,y+j+s*3-1);}}
 else if(k==='canal_bed'){const lv=g.nodes.water_canal.level,leak=lv<2&&(dry||g.nodes.water_canal.durability<75);
  if(!leak||r%3!==0){for(let j=-2;j<=2;j++)line(c,lv>=2?p.riverMid:p.paddySoil,x-7,y+3+j,x+7,y-4+j);}
  if(leak&&r%3===0)line(c,p.roadEdge,x-3,y,x+4,y+2);}
 else if(k==='forestry_cane'){for(let j=0;j<3;j++){const X=x-6+j*5,Y=y+j%2;rect(c,p.caneStalk,X,Y-8,1,8);line(c,p.forestLeafB,X,Y-7,X+4,Y-11);line(c,p.forestLeafA,X,Y-6,X-4,Y-8);}}
 else if(k!=='river'){if(k==='riverbank'){line(c,p.riverMid,x-5,y+2,x+3,y-2);if(r%3===0)line(c,p.grassLight,x+4,y,x+3,y-4);}
  if(k==='cliff_rock'&&r%2===0){line(c,p.stoneShade,x-6,y+1,x+1,y-2);rect(c,p.stoneHi,x+1,y-3,3,1);}if(r%3===0){rect(c,k==='dirt_path'?p.roadHighlight:p.grassDark,x-4,y,4,1);rect(c,k==='cliff_rock'?p.moss:p.grassLight,x+3,y-2,2,1);}}
}
function backdrop(p:P){
 const b=sheet(W,H),c=b.ctx;rect(c,p.skyTop,0,0,W,H);
 const grad=c.createLinearGradient(0,0,0,300);grad.addColorStop(0,p.skyTop);grad.addColorStop(.62,p.skyMid);grad.addColorStop(1,p.skyHorizon);c.fillStyle=grad;c.fillRect(0,0,W,350);
 // Broken cloud ribbons and two receding ranges: a horizon, not a stretched edge texture.
 for(let i=0;i<13;i++){const x=seed(i,9)%W,y=29+seed(i,4)%89;rect(c,p.skyMid,x,y,30+i%5*12,2);rect(c,p.skyHorizon,x+7,y+2,19+i%3*8,2);}
 for(const l of [0,1]){
  for(let x=0;x<W;x+=2){const section=Math.floor(x/(l?101:68)),f=(x%(l?101:68))/(l?101:68),h=20+seed(section,l)%46;
   const peak=Math.pow(Math.max(0,Math.sin(f*Math.PI)),.55)*(h+9*Math.sin(f*7+section));
   const y=round((l?210:168)+Math.sin(x*.012)*10-peak);rect(c,l?p.mountainMid:p.mountainFar,x,y,2,330-y);
   if(l===1&&f>.18&&f<.36&&peak>24)rect(c,p.mountainMidHi,x,y+2,2,Math.min(14,Math.round(peak*.18)));}
 }
 // Foreground beyond the cultivated tract slopes gently towards the water.
 for(let x=0;x<W;x+=4){const y=round(252+8*Math.sin(x*.017)+18*Math.sin(x*.004));rect(c,p.grassDark,x,y,4,H-y);}
 for(let i=0;i<2500;i++){const x=seed(i,11)%W,y=265+seed(i,12)%(H-265);if(y<282&&y<260+10*Math.sin(x*.017))continue;
  rect(c,i%4===0?p.grassBase:p.mossDark,x,y,2+seed(i,13)%6,1);}
 // Outside the playable cutaway: the river runs out into distant hedges and the
 // lower meadows have contour lines and clustered scrub, not a featureless flat void.
 for(let layer=0;layer<4;layer++){const base=283+layer*47;for(let x=0;x<W;x+=3){
  const y=base+12*Math.sin(x*.008+layer*.86)+5*Math.cos(x*.022+layer);rect(c,layer%2?p.mossDark:p.grassBase,x,y,3,2);
  if((x+layer)%4===0)rect(c,p.grassDark,x,y+2,2,2);}}
 for(let cluster=0;cluster<24;cluster++){const X=seed(cluster,25)%W,Y=287+seed(cluster,21)%410;
  for(let j=0;j<4+(cluster%4);j++){const x=X+(seed(j,cluster,3)%38)-18,y=Y+(seed(j,cluster,7)%18)-9;
   const h=4+Math.floor((y-240)/105)+seed(j,cluster,19)%3;rect(c,p.mortar,x,y-h,1,h+2);
   ellipse(c,p.mossDark,x,y-h-2,h,Math.max(2,Math.floor(h*.66)));ellipse(c,p.grassBase,x-2,y-h-3,Math.max(2,h-3),Math.max(1,h>>2));}}
 return b.el;
}
type Slice={c:HTMLCanvasElement;x:number;y:number};
function bake(g:GameState,p:P){const slices:Slice[]=[];
 for(let d=0;d<=2*(GRID_SIZE-1);d++){const a=ISO_TILES.filter(t=>t.gx+t.gy===d),pts=a.map(t=>project(t.gx,t.gy,t.z));
  const x=Math.min(...pts.map(q=>q.x))-18,y=Math.min(...pts.map(q=>q.y))-16;
  const maxX=Math.max(...pts.map(q=>q.x))+18,maxY=Math.max(...a.map(t=>project(t.gx,t.gy,0).y))+19;
  const b=sheet(maxX-x,maxY-y); b.ctx.translate(-x,-y);for(const t of a)terrainTile(b.ctx,t,g,p);slices.push({c:b.el,x,y});}
 return slices;
}

const building:Partial<Record<MapNodeId,string>>={hq_granary:'hq_granary',water_reservoir:'reservoir',slot_education:'school',slot_medical:'clinic',slot_industry:'industry',slot_militia:'militia'};
function structure(g:GameState,id:MapNodeId){const n=g.nodes[id]; if(!isNodeVisibleOnMap(g,id))return undefined;
 if(n.underConstruction)return 'construction_site';const b=building[id];return b?b+'_t'+Math.min(id==='slot_militia'?2:3,Math.max(1,n.level)):undefined;}
const masks=new WeakMap<HTMLImageElement,Uint8ClampedArray>();
function solid(img:HTMLImageElement,u:number,v:number){if(u<0||v<0||u>=img.width||v>=img.height)return false;let mask=masks.get(img);
 if(!mask){const s=sheet(img.width,img.height);s.ctx.drawImage(img,0,0);mask=s.ctx.getImageData(0,0,img.width,img.height).data;masks.set(img,mask);}
 return mask[(Math.floor(v)*img.width+Math.floor(u))*4+3]>127;}
const treeTints=new WeakMap<HTMLImageElement,Map<string,HTMLCanvasElement>>();
function foliage(img:HTMLImageElement,p:P){
 let variants=treeTints.get(img);if(!variants){variants=new Map();treeTints.set(img,variants);}const key=p.treeLeafMid;const cached=variants.get(key);if(cached)return cached;
 const b=sheet(img.width,img.height);b.ctx.drawImage(img,0,0);const pix=b.ctx.getImageData(0,0,img.width,img.height),d=pix.data;
 const rgb=(s:string)=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
 const shades=[p.treeLeafDark,p.treeLeafMid,p.treeLeafLight].map(rgb);
 for(let i=0;i<d.length;i+=4){if(!d[i+3]||d[i+1]<d[i]*1.04||d[i+1]<d[i+2]*1.04)continue;const v=d[i+1]<79?0:d[i+1]<148?1:2,col=shades[v];for(let j=0;j<3;j++)d[i+j]=round(d[i+j]*.36+col[j]*.64);}
 b.ctx.putImageData(pix,0,0);variants.set(key,b.el);return b.el;
}
const wFall=(dam:number)=>dam>=2?10:4;
const itemScale=(id:MapNodeId)=>id==='hq_granary'?.87:id==='water_reservoir'?.91:.82;
export function getMapAnchor(id:MapNodeId){const a=NODE_ANCHORS[id];return project(a.gx,a.gy,a.z);}
export function hitIsoNode(g:GameState,x:number,y:number):MapNodeId|null{
 const base=project(0,0,0);let best:MapNodeId|null=null,depth=-Infinity;
 // Topmost opaque terrain wins over (and can cover) a lower hit behind the cliff.
 for(let z=0;z<=5;z++){const dy=y-base.y+z*ELEV_PX,dx=x-base.x;const gx=round(dx/32+dy/16),gy=round(-dx/32+dy/16),t=tileAt(gx,gy);
  if(t&&t.z===z&&gx+gy>=depth){depth=gx+gy;best=t.nodeZone&&isNodeVisibleOnMap(g,t.nodeZone)?t.nodeZone:null;}}
 for(const id of ids){const a=NODE_ANCHORS[id],asset=structure(g,id),image=asset?getIsoSprite(asset):undefined;if(!image||a.gx+a.gy+.3<depth)continue;
  const q=getMapAnchor(id),k=itemScale(id),u=(x-q.x)/k+image.width*.5,v=(y-q.y)/k+image.height*.90;
  if(solid(image,u,v)){best=id;depth=a.gx+a.gy+.3;}}
 return best;
}
type Command={depth:number;draw:(c:C)=>void};
type TerrainCache={key:string;slices:Slice[];sky:HTMLCanvasElement};
export function createIsoRenderer(){
 const world=sheet(W,H),actors=createIsoEntities();
 let cache:TerrainCache|undefined;
 const water=ISO_TILES.filter(t=>t.terrain==='river'&&seed(t.gx,t.gy)%5===0);
 const draw=(g:GameState,t:number,dt:number,hover:MapNodeId|null,selected:MapNodeId|null,celebrate:MapNodeId|null)=>{
  const p=getIsoPalette(g.season,g.weatherState), lv=g.nodes.water_canal.level, dam=g.nodes.water_reservoir.level;
  const key=[g.season,g.weatherState,!!g.disposalAct5?.landSplitSigned,lv,g.nodes.water_canal.durability<75,g.nodes.team3_terrace.level].join('/');
  if(!cache||key!==cache.key)cache={key,slices:bake(g,p),sky:backdrop(p)};const c=world.ctx; c.imageSmoothingEnabled=false;c.drawImage(cache.sky,0,0);
  const list:Command[]=[];const add=(d:number,fn:(ctx:C)=>void)=>list.push({depth:d,draw:fn});
  const shadow=(ctx:C,x:number,y:number,w:number,h:number)=>{ctx.save();ctx.globalAlpha=.26;ellipse(ctx,p.shadow,x+3,y+1,w,h);ctx.restore();};
  function image(key:string,x:number,y:number,k=1){const im=getIsoSprite(key);if(!im)return false;
   const w=round(im.width*k),h=round(im.height*k),src=(key.startsWith('tree_')||key.startsWith('karst_'))?foliage(im,p):im;
   c.drawImage(src,round(x-w*.5),round(y-h*.90),w,h);return true;}
  function smoke(x:number,y:number,s:number){for(let j=0;j<4;j++){const phase=(t*6+j*5+s)%21;
   c.save();c.globalAlpha=.42*(1-phase/23);rect(c,p.skyHorizon,x+phase*.31+Math.sin(phase*.23+s)*2,y-phase,3+(phase>>3),2+(phase>>4));c.restore();}}
  function stamp(asset:string,gx:number,gy:number,z:number,scale:number,emit=false){
   const pos=project(gx,gy,z),r=seed(round(gx*4),round(gy*4)),im=getIsoSprite(asset);
   add(gx+gy+z*.014+.23,ctx=>{const {x,y}=pos,waterProp=asset==='prop_sampan'||asset==='prop_waterwheel',bob=asset==='prop_sampan'?round(Math.sin(t*1.3)):0;
    if(!asset.startsWith('karst_'))shadow(ctx,x,y,Math.max(4,round((im?.width??32)*scale*(asset==='aqueduct_arch'?.37:.24))),Math.max(2,round((im?.height??20)*scale*.048)));
    if(!image(asset,x,y+bob,scale)){if(asset.startsWith('tree_')){ellipse(ctx,p.treeLeafMid,x,y-8,8,6);rect(ctx,p.mortar,x-1,y-4,2,5);}return;}
    if(emit&&im){const rr=im.height*scale;smoke(x+rr*.16,y-rr*.65,r%18);if(g.season==='winter'&&asset.startsWith('house_'))rect(ctx,p.windowLight,x-rr*.12,y-rr*.28,3,3);}
    if(waterProp){for(let j=0;j<3;j++){const a=(t*6+j*4)%13;rect(ctx,p.riverFoam,x+9+a,y+4+j*2,2+j,1);}}
    if(asset==='construction_site'){const q=(r%9+t*9)%17;rect(ctx,p.roadHighlight,x+4+q/2,y-4-q,3,2);rect(ctx,'#aa4237',x+6,y-18+round(Math.sin(t*4)),4,2);}
   });}
  for(const prop of SCENERY)stamp(prop.asset,prop.gx,prop.gy,prop.z,prop.scale,prop.smoke);
  for(const id of ids){const a=NODE_ANCHORS[id],s=structure(g,id);
   if(s)stamp(s,a.gx,a.gy,a.z,itemScale(id),false);
   else if(id.startsWith('slot_')&&!isNodeVisibleOnMap(g,id)){const q=project(a.gx,a.gy,a.z);add(a.gx+a.gy+.15,ctx=>{for(let i=-2;i<=2;i++){line(ctx,p.soilDry,q.x-8+i*3,q.y+4+i,q.x+4+i*3,q.y-2+i);rect(ctx,p.grassLight,q.x+i*3,q.y+i,2,2);}});}
   if((hover===id||selected===id||celebrate===id)&&isNodeVisibleOnMap(g,id)){const q=getMapAnchor(id);add(a.gx+a.gy+.34,ctx=>{const hot=celebrate===id;
    for(let i=0;i<(hot?13:4);i++){const y=(t*(hot?15:5)+i*9)%26;rect(ctx,hot&&i%2?'#ad453a':p.grainGold,q.x+Math.sin(i*4.37)*17,q.y-7-y,hot?3:2,hot?3:1);}});}
  }
  const fall=NODE_ANCHORS.water_reservoir;
  const start=CANAL_PATH[0];
  if(start){const end=project(start.gx,start.gy,tileAt(start.gx,start.gy)?.z??2);
   const lip=project(fall.gx+1,fall.gy+1,fall.z),left=lip.x,top=lip.y-1,bottom=top+(dam>=2?29:16);
   add(fall.gx+fall.gy+2.43,ctx=>{const w=dam>=2?10:4;for(let i=0;i<w;i++){const X=left+i;rect(ctx,i%3?p.riverMid:p.riverFoam,X,top,1,bottom-top-1);
    const phase=(t*(dam>=2?32:18)+i*7)%(bottom-top-7);rect(ctx,p.riverFoam,X,top+phase,1,3);}
    ellipse(ctx,p.riverMid,left+w/2,bottom,8,2);for(let j=0;j<5;j++){const a=(t*10+j*3)%8;rect(ctx,p.riverFoam,left-3+j*3,bottom-2+Math.sin(a)*2,2,1);}
    }); const f0={x:left+wFall(dam)/2,y:bottom}; for(let j=0;j<2;j++){
    const point=(f:number)=>({x:f0.x+(end.x-f0.x)*f,y:f0.y+(end.y-f0.y)*f});
    const a=point(j*.5),b=point((j+1)*.5);
    add(fall.gx+fall.gy+3+j+.15,ctx=>{for(let k=-1;k<=1;k++)line(ctx,p.riverMid,a.x,a.y+k,b.x,b.y+k);const f=(t*.62+j*.5)%1;rect(ctx,p.riverFoam,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,3,1);});}}
  for(let i=0;i<CANAL_PATH.length;i++){
   const a=CANAL_PATH[i],b=CANAL_PATH[i+1],za=tileAt(a.gx,a.gy)?.z??2;
   if(lv>=3&&i%3===1){stamp('aqueduct_arch',a.gx,a.gy,za,.53);continue;}
   if(!b||lv<1)continue;const u=project(a.gx,a.gy,za),v=project(b.gx,b.gy,tileAt(b.gx,b.gy)?.z??za);
   add((a.gx+a.gy+b.gx+b.gy)/2+.12,ctx=>{const frac=(t*.45+i*.17)%1,dry=lv===1&&(g.nodes.water_canal.durability<75||g.weatherState==='spring_drought');
    for(let k=-2;k<=2;k++)line(ctx,Math.abs(k)===2?(lv>=2?p.stoneHi:p.soilDry):(dry?p.roadEdge:p.riverMid),u.x,u.y+k,v.x,v.y+k);
    if(!dry)rect(ctx,p.riverFoam,u.x+(v.x-u.x)*frac,u.y+(v.y-u.y)*frac,3,1);});}
  if(lv>=2&&CANAL_PATH.length){const outlet=CANAL_PATH[CANAL_PATH.length-1];for(let gy=outlet.gy;gy<GRID_SIZE-1;gy++){const a=tileAt(outlet.gx,gy),b=tileAt(outlet.gx,gy+1);if(!a||!b||a.terrain==='river')break;
   const u=project(a.gx,a.gy,a.z),v=project(b.gx,b.gy,b.z),d=Math.max(0,a.z-b.z)*ELEV_PX;
   add(a.gx+a.gy+.66,ctx=>{const mx=(u.x+v.x)/2,my=(u.y+v.y-d)*.5;for(let k=-1;k<=1;k++){line(ctx,p.riverMid,u.x,u.y+k,mx,my+k);
    line(ctx,k===0?p.riverFoam:p.riverMid,mx+k,my,mx+k,my+d);line(ctx,p.riverMid,mx,my+d+k,v.x,v.y+k);}if(d&&((t*7|0)%4>0))rect(ctx,p.riverFoam,mx-2,my+d-1,4,1);});}}
  if(dam>=3){const hq=NODE_ANCHORS.hq_granary;let prev:Point|undefined;
   for(let i=0;i<=4;i++){const f=i/4,gx=fall.gx+(hq.gx-fall.gx)*f,gy=fall.gy+(hq.gy-fall.gy)*f,q=project(gx,gy,tileAt(round(gx),round(gy))?.z??1),last=prev;prev=q;
    add(gx+gy+.34,ctx=>{rect(ctx,p.mortar,q.x,q.y-33,2,34);rect(ctx,p.roadHighlight,q.x-4,q.y-32,10,2);rect(ctx,p.skyHorizon,q.x-3,q.y-34,2,2);
     if(last){let u={x:last.x,y:last.y-33};for(let j=1;j<=8;j++){const a=j/8,n={x:last.x+(q.x-last.x)*a,y:last.y+(q.y-last.y)*a-33+Math.sin(a*Math.PI)*5};line(ctx,p.shadow,u.x,u.y,n.x,n.y);u=n;}}});}}
  if(g.season==='autumn'){const a=NODE_ANCHORS.hq_granary;for(let j=0;j<3;j++){const gx=a.gx+1+j*.46,gy=a.gy+1.25,q=project(gx,gy,tileAt(round(gx),round(gy))?.z??1);
   add(gx+gy+.13,ctx=>{ellipse(ctx,p.roadEdge,q.x,q.y,8,3);ellipse(ctx,p.grainGold,q.x,q.y-2,7,3);rect(ctx,p.coping,q.x-3,q.y-4,4,1);});}}
  for(const tile of water){const q=project(tile.gx,tile.gy,0),s=seed(tile.gx,tile.gy);add(tile.gx+tile.gy+.02,ctx=>{const phase=(t*3+s%12)%12; if(phase<9)rect(ctx,tile.deepWater?p.riverMid:p.riverFoam,q.x-4+phase,q.y,2+Math.floor(phase/3),1);});}
  const crowd=actors.update(g,dt);
  for(const e of crowd){const q=project(e.gx,e.gy,e.z);
   add(e.depth,ctx=>{shadow(ctx,q.x,q.y,e.key==='water_buffalo_iso'?12:e.key==='hand_tractor_iso'?14:5,2);drawIsoEntity(ctx,e,q.x,q.y,t);});}
  list.sort((a,b)=>a.depth-b.depth);let j=0;
  for(let d=0;d<cache.slices.length;d++){const v=cache.slices[d];c.drawImage(v.c,v.x,v.y);while(j<list.length&&list[j].depth<d+1)list[j++].draw(c);}
  while(j<list.length)list[j++].draw(c);
  if(g.weatherState==='monsoon_rain'||g.weatherState==='typhoon_gust'){c.save();c.globalAlpha=.52;const wind=g.weatherState==='typhoon_gust';
   for(let i=0;i<(wind?165:88);i++){const y=(seed(i,7)%H+t*(wind?144:97))%H,x=((seed(i,3)%W-t*(wind?51:14))%W+W)%W;line(c,p.skyHorizon,x,y,x-(wind?4:1),y+(wind?7:4));}c.restore();}
  return world.el;
 };
 return {draw,canvas:world.el};
}

