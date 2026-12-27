import type { GameState, MapNodeId } from '../engine/types';

export const WORLD_W=1440, WORLD_H=860, GRID_SIZE=36, TILE_W=32, TILE_H=16, ELEV_PX=14;
export const ORIGIN_X=WORLD_W/2, ORIGIN_Y=226;
export interface GridPoint {gx:number; gy:number; z:number}
export type IsoTerrain='river'|'riverbank'|'paddy_valley'|'village_yard'|'village_earth'|'paddy_slope'|'terrace_high'|'forestry_cane'|'canal_bed'|'cliff_rock'|'stair_se'|'stair_sw'|'dirt_path';
export interface IsoTile extends GridPoint {terrain:IsoTerrain;nodeZone?:MapNodeId;variant:number;deepWater:boolean}
export interface NodeAnchor extends GridPoint {hitW:number;hitH:number}
export interface SceneAnchor extends GridPoint {id:string;asset:string;scale:number;smoke?:boolean}
const p=(gx:number,gy:number,z:number):GridPoint=>({gx,gy,z});
export function project(gx:number,gy:number,z=0){return {x:ORIGIN_X+(gx-gy)*16,y:ORIGIN_Y+(gx+gy)*8-z*ELEV_PX};}
export function unproject(x:number,y:number,z=0){const a=(x-ORIGIN_X)/16,b=(y-ORIGIN_Y+z*ELEV_PX)/8;return {gx:(b+a)/2,gy:(b-a)/2};}
export const NODE_ANCHORS:Record<MapNodeId,NodeAnchor>={
  team1_valley:{...p(15,29,0),hitW:116,hitH:52}, team2_slope:{...p(3,24,2),hitW:100,hitH:50},
  team3_terrace:{...p(16,5,3),hitW:115,hitH:50},team4_forestry:{...p(31,9,3),hitW:116,hitH:56},
  water_reservoir:{...p(4,10,4),hitW:106,hitH:66}, water_canal:{...p(4,19,2),hitW:60,hitH:35},
  hq_granary:{...p(20,16,1),hitW:115,hitH:73},slot_education:{...p(14,10,1),hitW:85,hitH:53},
  slot_medical:{...p(25,12,1),hitW:85,hitH:53},slot_industry:{...p(8,24,1),hitW:94,hitH:57},
  slot_militia:{...p(30,17,1),hitW:84,hitH:60},
};
export function isNodeVisible(game:Pick<GameState,'nodes'>,id:MapNodeId) {
  return !id.startsWith('slot_')||Boolean(game.nodes[id].level>0||game.nodes[id].underConstruction);
}
const n=GRID_SIZE, id=(x:number,y:number)=>y*n+x;
const valid=(x:number,y:number)=>x>=0&&x<n&&y>=0&&y<n;
const riverY=(x:number)=>31.4+1.5*Math.sin(x*.24+.3)-.7*Math.cos(x*.58);
function variant(x:number,y:number){
  let h=Math.imul(x+47,0x27d4eb2d)^Math.imul(y+193,0x165667b1);
  h=Math.imul(h^(h>>>15),0x85ebca6b);return (h^(h>>>13))>>>0;
}
const tileList:IsoTile[]=[];
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const riverDistance=Math.abs(y-riverY(x)),north=x+y,noise=.95*Math.sin(x*.48)+.75*Math.cos(y*.51);
  let z:number,terrain:IsoTerrain,nodeZone:MapNodeId|undefined;
  if(north<10+noise){z=5;terrain='cliff_rock';}
  else if(x<8+.7*Math.sin(y*.48)&&y<13+noise){z=4;terrain='cliff_rock';}
  else if(y<8.2+1.8*Math.sin(x*.36)|| (x>26+noise&&y<14+noise)|| (x<11&&y<15+noise)){
    z=3;terrain=x>=23?'forestry_cane':'terrace_high';nodeZone=x>=23?'team4_forestry':'team3_terrace';
  }else if(y<13+.9*Math.sin(x*.3)||(x<9+.9*Math.cos(y*.5)&&y<28+noise)){
    z=2;terrain='paddy_slope';nodeZone='team2_slope';
  }else if(y<27+noise){
    z=1;terrain='village_earth';
  }else {
    z=0;terrain=riverDistance<1.45?'river':riverDistance<2.15?'riverbank':'paddy_valley';
    if(terrain==='paddy_valley')nodeZone='team1_valley';
  }
  tileList.push({gx:x,gy:y,z,terrain,nodeZone,variant:variant(x,y),deepWater:terrain==='river'&&riverDistance<.67});
}
export function tileAt(gx:number,gy:number):IsoTile|undefined{
  const x=Math.round(gx),y=Math.round(gy);return Number.isFinite(x)&&Number.isFinite(y)&&valid(x,y)?tileList[id(x,y)]:undefined;
}
function set(x:number,y:number,z:number,terrain:IsoTerrain,zone?:MapNodeId){
 const t=tileAt(x,y);if(!t)return;
 t.z=z;t.terrain=terrain;t.nodeZone=zone;t.deepWater=false;
}
const inYard=(x:number,y:number)=>x>=11&&x<=26&&y>=16&&y<=23;
function patch(x:number,y:number,z:number,r:number,terrain:IsoTerrain,zone?:MapNodeId){
 for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++)set(xx,yy,z,terrain,zone);
}
const houses:[string,number,number,number][]=[
 ['house_stilt_iso',10,16,.77],['house_clay_iso',11,13,.76],['house_brick_iso',15,13,.73],
 ['house_courtyard_iso',19,13,.71],['house_clay_iso',23,14,.73],['house_brick_iso',28,14,.75],
 ['house_courtyard_iso',29,21,.78],['house_clay_iso',26,25,.74],['house_brick_iso',21,25,.75],
 ['house_courtyard_iso',16,25,.72],['house_clay_iso',12,25,.70],['house_stilt_iso',9,21,.68],
];
// Permanent anchor pads prevent changes in foliage or building tier from moving a settlement.
for(const [,x,y] of houses)patch(x,y,1,1,'village_earth');
for(const key of Object.keys(NODE_ANCHORS) as MapNodeId[]){
  const a=NODE_ANCHORS[key];if(key==='water_canal')continue;
  const ground:IsoTerrain=key==='team1_valley'?'paddy_valley':key==='team2_slope'?'paddy_slope':
    key==='team3_terrace'?'terrace_high':key==='team4_forestry'?'forestry_cane':key==='water_reservoir'?'cliff_rock':'village_earth';
  patch(a.gx,a.gy,a.z,1,ground,key);
}
set(27,12,1,'village_earth'); // medical lane meets the east ridge without an isolated notch.
// The 16 by 8 courtyard is measured in tiles, not painted as a rectangle in screen space.
for(let y=16;y<=23;y++)for(let x=11;x<=26;x++)set(x,y,1,'village_yard','hq_granary');

export const STAIR_ROUTES:GridPoint[][]=[
 [p(18,30,0),p(18,29,0),p(18,28,1),p(18,27,1)],
 [p(9,19,1),p(8,19,1),p(7,19,2),p(6,19,2)],
 [p(6,17,2),p(6,16,2),p(6,15,3),p(6,14,3)],
 [p(6,13,3),p(6,12,3),p(6,11,4),p(6,10,4)],
 // Secondary field gates keep every irrigated parcel connected without permitting cliff traversal.
 [p(1,16,2),p(1,15,3)], [p(11,7,2),p(11,6,3)], [p(11,9,2),p(10,9,3)],
 [p(17,9,2),p(17,8,3)], [p(20,28,0),p(20,27,1)],
];
const walkLine=(x0:number,y0:number,x1:number,y1:number,z:number)=>{
 if(x0!==x1&&y0!==y1)throw new Error('Non-cardinal contour');
 const len=Math.abs(x1-x0)+Math.abs(y1-y0);
 return Array.from({length:len+1},(_,i)=>p(x0+Math.sign(x1-x0)*i,y0+Math.sign(y1-y0)*i,z));
};
const canalLegs=[[5,13,4,13],[4,13,4,22],[4,22,6,22],[6,22,6,26]];
export const CANAL_PATH:GridPoint[]=canalLegs.flatMap(([a,b,c,d],i)=>walkLine(a,b,c,d,2).slice(i?1:0));
for(const q of CANAL_PATH)set(q.gx,q.gy,q.z,'canal_bed','water_canal');
const roads:[number,number,number,number,number][]=[
 [18,28,18,25,1],[10,19,18,19,1],[10,19,10,22,1],[8,22,10,22,1],[8,22,8,24,1],
 [18,29,14,29,0],[6,19,6,17,2],[6,19,2,19,2],[2,19,2,24,2],[2,24,3,24,2],
 [6,14,6,13,3],[6,14,8,14,3],[8,14,8,8,3],[8,8,20,8,3],[16,8,16,5,3],
 [20,8,20,6,3],[20,6,31,6,3],[31,6,31,9,3],[6,10,5,10,4],[5,10,5,11,4],
 [13,10,13,13,1],[26,12,26,16,1],[29,17,29,23,1],
 [18,26,18,27,1],[14,29,8,29,0],[8,29,5,29,0],[5,29,5,35,0],
];
const bridges=new Set<number>();
for(const [x0,y0,x1,y1,z] of roads){
 for(const q of walkLine(x0,y0,x1,y1,z)){
   if(inYard(q.gx,q.gy))continue;
   const t=tileAt(q.gx,q.gy)!;
   // Walk deck on top, water polygon beneath. Passage over the canal is a stepping crossing.
   if(t.terrain==='canal_bed'||(t.terrain==='river'&&q.gx===5)){bridges.add(id(q.gx,q.gy));continue;}
   if(t.terrain==='river'&&q.gx!==5)continue;
   set(q.gx,q.gy,z,'dirt_path',t.nodeZone);
 }
}
const stairEdges=new Set<number>();
const edge=(a:number,b:number)=>a<b?a*n*n+b:b*n*n+a;
for(const route of STAIR_ROUTES){
 const kind:IsoTerrain=route[0].gx===route[1].gx?'stair_sw':'stair_se';
 for(let i=0;i<route.length;i++){
   const q=route[i];set(q.gx,q.gy,q.z,kind);
   if(i)stairEdges.add(edge(id(q.gx,q.gy),id(route[i-1].gx,route[i-1].gy)));
 }
}
const scenery:SceneAnchor[]=[];
function prop(key:string,asset:string,x:number,y:number,scale:number,smoke=false){
 scenery.push({id:key,asset,gx:x,gy:y,z:tileAt(x,y)!.z,scale,smoke});
}
houses.forEach(([asset,x,y,scale],i)=>prop('farmhouse_'+(i+1),asset,x,y,scale,i%3===0));
// Each silhouette is grounded at its own ridge cell, not pasted into the sky.
[[0,4,.88],[2,1,1.03],[5,0,.85],[1,8,.82],[8,1,.87],[0,0,.95]].forEach(([x,y,s],i)=>
 prop('peak_'+i,i%2?'karst_peak_2':'karst_peak_1',x,y,s));
[[3,16,.76],[10,10,.71],[25,5,.68],[32,13,.78],[32,26,.79],[8,28,.68],[24,28,.65]].forEach(([x,y,s],i)=>
 prop('bamboo_'+i,'tree_bamboo_iso',x,y,s));
prop('elder_banyan','tree_banyan_iso',27,23,1.04);prop('glen_banyan','tree_banyan_iso',32,7,.82);
prop('footbridge','prop_bridge_wood',5,32,1);prop('millwheel','prop_waterwheel',7,30,.86);
prop('boat','prop_sampan',23,Math.round(riverY(23)),.91);prop('broadcast','prop_loudspeaker',25,16,.95);
export const SCENERY=scenery;
export const ISO_TILES:IsoTile[]=tileList.slice().sort((a,b)=>(a.gx+a.gy)-(b.gx+b.gy)||a.gx-b.gx);
const solid=new Set<number>();
for(const s of SCENERY){
 if(s.id.startsWith('farmhouse_')||s.asset.startsWith('tree_')||s.id==='broadcast')solid.add(id(s.gx,s.gy));
}
for(const key of ['hq_granary','slot_education','slot_medical','slot_industry','slot_militia'] as const){
 const a=NODE_ANCHORS[key];solid.add(id(a.gx,a.gy));solid.add(id(a.gx-1,a.gy-1));
}
export function sampleHeight(x:number,y:number):number{
 for(const route of STAIR_ROUTES)for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];if(a.z===b.z)continue;
   const dx=b.gx-a.gx,dy=b.gy-a.gy,rx=x-a.gx,ry=y-a.gy,u=rx*dx+ry*dy;
   if(Math.abs(rx*dy-ry*dx)<.501&&u>=0&&u<=1)return a.z+(b.z-a.z)*u;
 }
 return tileAt(x,y)?.z??0;
}
export function isWalkable(x:number,y:number){
 if(!Number.isInteger(x)||!Number.isInteger(y)||!valid(x,y))return false;
 const i=id(x,y),t=tileList[i];return !solid.has(i)&&(bridges.has(i)||!['river','canal_bed','cliff_rock'].includes(t.terrain));
}
export function canWalkBetween(ax:number,ay:number,bx:number,by:number):boolean{
 if(Math.abs(ax-bx)+Math.abs(ay-by)!==1||!isWalkable(ax,ay)||!isWalkable(bx,by))return false;
 const a=id(ax,ay),b=id(bx,by);return tileList[a].z===tileList[b].z||stairEdges.has(edge(a,b));
}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const neighbors=tileList.map(t=>dirs.map(([dx,dy])=>[t.gx+dx,t.gy+dy])
 .filter(([x,y])=>canWalkBetween(t.gx,t.gy,x,y)).map(([x,y])=>id(x,y)));
const hub=id(18,20),reachable=new Set<number>([hub]);const work=[hub];
for(let i=0;i<work.length;i++)for(const nb of neighbors[work[i]])if(!reachable.has(nb)){reachable.add(nb);work.push(nb);}
export function nearestWalkable(gx:number,gy:number):GridPoint{
 const x=Math.max(0,Math.min(n-1,Math.round(gx))),y=Math.max(0,Math.min(n-1,Math.round(gy)));
 if(reachable.has(id(x,y)))return tileList[id(x,y)];
 const z=tileAt(x,y)?.z??0;let best=hub,dist=Infinity;
 for(const k of reachable){const t=tileList[k],d=(t.gx-x)**2+(t.gy-y)**2+2*Math.abs(t.z-z);
   if(d<dist){dist=d;best=k;}}
 return tileList[best];
}
export function findWalkPath(ax:number,ay:number,bx:number,by:number):GridPoint[]{
 const a=nearestWalkable(ax,ay),b=nearestWalkable(bx,by),start=id(a.gx,a.gy),target=id(b.gx,b.gy);
 if(start===target)return [a];
 const parents=new Int16Array(n*n).fill(-1),queue=[start];parents[start]=start;
 for(let i=0;i<queue.length&&parents[target]===-1;i++)for(const next of neighbors[queue[i]]){
   if(parents[next]!==-1)continue;parents[next]=queue[i];queue.push(next);
 }
 if(parents[target]<0)return [];
 const out:GridPoint[]=[];for(let k=target;k!==start;k=parents[k])out.push(tileList[k]);out.push(a);return out.reverse();
}
export const NODE_ENTRANCES=Object.fromEntries((Object.keys(NODE_ANCHORS) as MapNodeId[]).map(k=>{
 const a=NODE_ANCHORS[k];return [k,nearestWalkable(a.gx,a.gy)];
})) as Record<MapNodeId,GridPoint>;
