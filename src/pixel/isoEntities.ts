import type { GameState, MapNodeId } from '../engine/types';
import { ISO_TILES, NODE_ANCHORS, STAIR_ROUTES, tileAt, canWalkBetween, nearestWalkable, findWalkPath } from './isoWorld';
import { ENTITY_SHEETS, getIsoSprite, type IsoActorKey } from './isoSprites';

type Point = { gx:number; gy:number; z:number };
type Job = 'farm'|'works'|'side'|'courier'|'ox'|'tractor';
export interface IsoEntity extends Point {
  id:number; key:IsoActorKey; depth:number; row:0|1; flip:boolean; frame:number; bob:number;
  speed:number; fps:number; resting:boolean; zone:MapNodeId; job:Job;
}
interface Worker extends IsoEntity {
  seed:number; route:Point[]; leg:number; fraction:number; rest:number; gait:number;
  phase:number; trips:number; home:MapNodeId; building:MapNodeId|null; appointment:boolean;
}
const FIELDS:MapNodeId[]=['team1_valley','team2_slope','team3_terrace'];
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
function random(w:Worker){w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296;}
const poolCache=new Map<MapNodeId,Point[]>();
const valid=(p:Point)=> {
  // A locally connected pocket is not necessarily connected to the settlement/stair network.
  const accessible=nearestWalkable(p.gx,p.gy);
  return accessible.gx===p.gx&&accessible.gy===p.gy&&
    [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>canWalkBetween(p.gx,p.gy,p.gx+dx,p.gy+dy));
};
function pool(zone:MapNodeId):Point[] {
  const hit=poolCache.get(zone);if(hit)return hit;
  const center=NODE_ANCHORS[zone];
  const field=zone.startsWith('team');
  let pts=ISO_TILES.filter(t=>t.nodeZone===zone&&t.z===center.z&&valid(t));
  if(!field || pts.length<3) {
    // Building anchors can be solid; doors and work fronts are the ordinary walkable tiles just outside.
    const neighbors=ISO_TILES.filter(t=>Math.abs(t.gx-center.gx)+Math.abs(t.gy-center.gy)<=4&&t.z===center.z&&valid(t));
    if(neighbors.length)pts=neighbors;
  }
  const result=pts.length?Array.from(pts):[nearestWalkable(center.gx,center.gy)];poolCache.set(zone,result);return result;
}
function pick(w:Worker,zone:MapNodeId){const a=pool(zone);return a[Math.floor(random(w)*a.length)];}
function distance(a:Point,b:Point){return Math.abs(a.gx-b.gx)+Math.abs(a.gy-b.gy);}
function fieldOf(id:number):MapNodeId{return FIELDS[id%FIELDS.length];}
function farmKey(id:number):IsoActorKey{return id%3===1?'villager_woman_iso':'villager_farmer_iso';}
function allocate(n:number,weights:number[]) {
  const sum=weights.reduce((a,b)=>a+b,0);const desired=weights.map(x=>x*n/(sum||1));
  const out=desired.map(Math.floor), extra=n-out.reduce((a,b)=>a+b,0);
  const order=desired.map((v,i)=>[v-out[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
  for(let i=0;i<extra;i++)out[order[i%order.length][1]]++;
  return out;
}
function activeSites(g:GameState){return (Object.keys(g.nodes) as MapNodeId[]).filter(id=>g.nodes[id].underConstruction && !g.nodes[id].pausedForDoubleRush);}
function appointments(g:GameState):MapNodeId[]{
  const post=g.youth?.assignedPosts; if(!post)return [];
  const options:[boolean,MapNodeId][]=[[post.school,'slot_education'],[post.clinic,'slot_medical'],[post.workshop,'slot_industry'],[post.accounting,'hq_granary']];
  return options.filter(([on,id])=>on&&g.nodes[id].level>0).map(([,id])=>id);
}
type Spec={id:number;job:Job;key:IsoActorKey;home:MapNodeId;building:MapNodeId|null;appointment:boolean};
function plan(g:GameState):Spec[] {
  const sites=activeSites(g),p=g.currentPlan,winter=g.season==='winter',rush=g.season==='summer';
  const farms=clamp(p.farmingRatio,0,100), water=clamp(p.hydraulicRatio,0,100),side=clamp(p.sidelineRatio,0,100), reserve=clamp(p.reservePoolRatio,0,100);
  const site=sites.includes(p.activeProjectNodeId as MapNodeId)?p.activeProjectNodeId:sites[0]??null;
  const tractors=g.machinery.handTractors>0&&!g.disposalAct5?.landSplitSigned?Math.min(4,Math.floor(g.machinery.handTractors)):0;
  const ox=clamp(Math.floor(g.livestock.oxenHealthy),0,4+(farms>=45?1:0)+(farms>=65&&!winter?1:0));
  const total=clamp((rush?45:winter?38:g.season==='autumn'?43:41)+(site?2:0),36,48);
  const people=total-tractors-ox;
  const weights=[farms*(rush?1.23:winter?.72:1),water*(winter?1.35:1)+(site?10:0),side,Math.max(4,reserve)];
  const [farmN,buildN,sideN]=allocate(people,weights);const specs:Spec[]=[];
  const youthN=g.youth.arrived?clamp(Math.ceil((g.youth.count||1)/15),1,4):0;const posts=appointments(g);
  for(let id=0;id<people;id++){
    const job:Job=id<farmN?'farm':id<farmN+buildN?'works':id<farmN+buildN+sideN?'side':'courier';
    const youth=id>=people-youthN, post=youth&&posts.length?posts[id%posts.length]:null;
    const key:IsoActorKey=youth?'villager_youth_iso':job==='works'?'villager_builder_iso':job==='courier'?'villager_carrier_iso':job==='side'?(id%2?'villager_carrier_iso':'villager_woman_iso'):farmKey(id);
    const home:MapNodeId=post??(job==='farm'?fieldOf(id):job==='works'?(site??(id%3?'water_canal':'water_reservoir')):job==='side'?'team4_forestry':'hq_granary');
    specs.push({id,key,job,home,building:site,appointment:!!post});
  }
  for(let i=0;i<ox;i++)specs.push({id:100+i,job:'ox',key:'water_buffalo_iso',home:FIELDS[i%2],building:null,appointment:false});
  for(let i=0;i<tractors;i++)specs.push({id:200+i,job:'tractor',key:'hand_tractor_iso',home:FIELDS[i%2],building:null,appointment:false});
  return specs;
}
function nextZone(w:Worker):MapNodeId {
  if(w.appointment)return w.trips%4===3?'hq_granary':w.home;
  if(w.job==='courier')return w.trips%2===0?'hq_granary':w.building&&w.trips%3===0?w.building:fieldOf(w.trips+w.id);
  if(w.job==='side'&&w.key==='villager_carrier_iso')return w.trips%2===0?'hq_granary':w.home;
  if(w.job==='works')return w.trips%5===4?'hq_granary':w.home;
  if(w.job==='farm')return w.trips%7===6?'hq_granary':w.home;
  return w.home;
}
const same=(a:Point,b:Point)=>a.gx===b.gx&&a.gy===b.gy;
const steps:readonly [number,number][]=[[1,0],[0,1],[-1,0],[0,-1]];
// Animals and hand tractors work a separate, level field circuit; they never climb stairs or drive through a house.
function flatWorkPath(start:Point,target:Point,w:Worker):Point[] {
  const queue:Point[]=[start], parents:number[]=[-1],seen=new Set([start.gx*64+start.gy]);let nearest=0;
  for(let i=0;i<queue.length;i++){
    const a=queue[i];if(distance(a,target)<distance(queue[nearest],target))nearest=i;
    if(same(a,target))break;
    for(const [dx,dy] of steps){
      const x=a.gx+dx,y=a.gy+dy,k=x*64+y;
      if(seen.has(k)||!canWalkBetween(a.gx,a.gy,x,y))continue;
      const t=tileAt(x,y);
      if(!t||t.z!==start.z||String(t.terrain).startsWith('stair'))continue;
      if(t.nodeZone!==w.home&&!['dirt_path','paddy_valley','paddy_slope','village_yard'].includes(t.terrain))continue;
      seen.add(k);queue.push(t);parents.push(i);
    }
  }
  const path:Point[]=[];for(let i=nearest;i>=0;i=parents[i])path.push(queue[i]);return path.reverse();
}
function chooseRoute(w:Worker){
  const zone=nextZone(w);w.zone=zone;
  const start=nearestWalkable(Math.round(w.gx),Math.round(w.gy));const vehicle=w.job==='ox'||w.job==='tractor';
  // Start only on a tile center. Try a second gate if an isolated parcel has no legal connection.
  for(let attempt=0;attempt<8;attempt++){
    const target=pick(w,zone);
    if(distance(start,target)<(attempt<3?3:1))continue;
    const path=vehicle?flatWorkPath(start,target,w):findWalkPath(start.gx,start.gy,target.gx,target.gy);
    if(path.length<2||!same(path[0],start))continue;
    w.route=path;w.leg=0;w.fraction=0;w.trips++;return;
  }
  w.route=[];w.leg=0;w.fraction=0;w.rest=2+2*random(w);w.trips++;
}
function setTravel(w:Worker){
  const a=w.route[w.leg],b=w.route[w.leg+1];if(!a||!b)return;
  const u=w.fraction,dx=b.gx-a.gx,dy=b.gy-a.gy;
  w.gx=a.gx+dx*u;w.gy=a.gy+dy*u;w.z=a.z+(b.z-a.z)*u;
  w.flip=dx-dy<0;w.row=dx+dy<0?1:0;
}
function createWorker(spec:Spec):Worker{
  const w:Worker={...spec,gx:0,gy:0,z:0,seed:(0x9e3779b9+Math.imul(spec.id+1,179424673))>>>0,
    depth:0,row:0,flip:false,frame:2,bob:0,speed:0,fps:0,resting:false,zone:spec.home,
    route:[],leg:0,fraction:0,rest:0,gait:0,phase:0,trips:0};
  w.phase=random(w)*3.4;w.gait=random(w)*8;
  const roll=random(w);w.speed=w.job==='ox'?18:w.job==='tractor'?38:26+8*roll;
  w.fps=w.job==='ox'?6.5:w.job==='tractor'?8:8+roll;
  let p=pick(w,spec.home);
  if(w.job==='courier'&&STAIR_ROUTES.length&&spec.id%2===0){
    const stair=STAIR_ROUTES[Math.floor(random(w)*STAIR_ROUTES.length)];
    if(stair?.length)p=stair[Math.floor(random(w)*stair.length)];
  }
  w.gx=p.gx;w.gy=p.gy;w.z=p.z;
  chooseRoute(w);
  if(w.route.length>=2){w.fraction=random(w);setTravel(w);}
  w.rest=random(w)<.23?2+random(w)*2:0;return w;
}
function advance(w:Worker,dt:number,clock:number){
  let left=dt;
  for(let i=0;i<8&&left>1e-8;i++){
    if(w.rest>0){const use=Math.min(left,w.rest);left-=use;w.rest-=use;continue;}
    if(!w.route.length){chooseRoute(w);continue;}
    const a=w.route[w.leg],b=w.route[w.leg+1];
    if(!b){w.route=[];w.rest=2+2*random(w);continue;}
    const dx=b.gx-a.gx,dy=b.gy-a.gy;
    // Vertical speed is foreshortened, never modify the walking path to fake the effect.
    const len=Math.hypot((dx-dy)*16,((dx+dy)*8-(b.z-a.z)*14)/.72);
    const t=Math.min(left,(1-w.fraction)*len/w.speed);
    w.fraction=Math.min(1,w.fraction+t*w.speed/(len||1));w.gait+=t*w.fps;left-=t;setTravel(w);
    if(w.fraction>=1-1e-7){
      w.gx=b.gx;w.gy=b.gy;w.z=b.z;w.leg++;w.fraction=0;
      if(w.leg>=w.route.length-1){w.route=[];w.rest=2+2*random(w);}
    }
  }
  w.resting=w.rest>1e-7||!w.route.length;
  w.frame=w.resting?2:Math.floor(w.gait)%ENTITY_SHEETS[w.key].frames;
  w.bob=w.resting&&Math.sin(2*Math.PI*(clock+w.phase)/3.4)>.2?1:0;
  w.depth=w.gx+w.gy+.019+w.z*.001;
}
export class IsoEntitySystem {
  private workers:Worker[]=[]; private signature=''; private clock=0;
  update(game:GameState,dtSeconds:number):readonly IsoEntity[] {
    const p=game.currentPlan;
    const sig=[game.season,p.farmingRatio,p.hydraulicRatio,p.sidelineRatio,p.reservePoolRatio,p.activeProjectNodeId,
      game.livestock.oxenHealthy,game.machinery.handTractors,game.disposalAct5?.landSplitSigned,game.youth.arrived,
      game.youth.count,...Object.values(game.youth.assignedPosts??{}),
      ...Object.values(game.nodes).map(n=>n.level+ (n.underConstruction&&!n.pausedForDoubleRush?100:0))].join('|');
    if(sig!==this.signature){
      this.signature=sig;const old=new Map(this.workers.map(w=>[w.id,w]));
      this.workers=plan(game).map(spec=>{
        const w=old.get(spec.id);if(!w)return createWorker(spec);
        if(w.job!==spec.job||w.home!==spec.home||w.building!==spec.building){
          // Reassignment happens without a teleport: finish current edge, then set out for the new duty.
          if(w.route.length>w.leg+1)w.route=w.route.slice(0,w.leg+2);
          w.trips=0;w.rest=Math.min(w.rest,.3);
        }
        Object.assign(w,spec);return w;
      });
    }
    const dt=Number.isFinite(dtSeconds)?clamp(dtSeconds,0,.25):0;this.clock+=dt;
    for(const w of this.workers)advance(w,dt,this.clock);return this.workers;
  }
}
export const createIsoEntities=()=>new IsoEntitySystem();

/** Ground projection and shadow are the caller's; the source pivot stays fixed in both mirror directions. */
export function drawIsoEntity(ctx:CanvasRenderingContext2D,e:IsoEntity,sx:number,sy:number,timeSeconds=0){
  const image=getIsoSprite(e.key), spec=ENTITY_SHEETS[e.key];
  const cw=spec.width,ch=spec.height,foot=spec.footY,fx=e.frame*cw,fy=e.row*ch;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(sx),Math.round(sy));if(e.flip)ctx.scale(-1,1);
  if(image){
    if(e.resting&&e.bob&&e.key.startsWith('villager')){
      // Move only the upper silhouette while leaving the knees/feet fixed; one native seam row bridges the collar.
      const cut=30;
      ctx.drawImage(image,fx,fy,cw,cut,-cw/2,-foot-1,cw,cut);
      ctx.drawImage(image,fx,fy+cut-1,cw,1,-cw/2,cut-1-foot,cw,1);
      ctx.drawImage(image,fx,fy+cut,cw,ch-cut,-cw/2,cut-foot,cw,ch-cut);
    } else ctx.drawImage(image,fx,fy,cw,ch,-cw/2,-foot,cw,ch);
  } else {
    // Last-resort stable pixel silhouettes for an unavailable entire asset family.
    ctx.fillStyle='#293040';ctx.fillRect(-5,-6,3,6);ctx.fillRect(2,-6,3,6);
    if(e.job==='ox'){ctx.fillStyle='#4b5555';ctx.fillRect(-10,-13,18,8);ctx.fillRect(5,-16,7,7);}
    else if(e.job==='tractor'){ctx.fillStyle='#814e3b';ctx.fillRect(-6,-12,16,8);}
    else {ctx.fillStyle='#566675';ctx.fillRect(-4,-17,8,12);ctx.fillStyle='#bd9065';ctx.fillRect(-3,-23,6,6);}
  }
  if(e.key==='hand_tractor_iso'&&!e.resting&&e.frame%2===1){
    const k=(timeSeconds*5+e.id)%3;ctx.fillStyle=k<1?'#e7dbbf':'#c4c8b9';
    ctx.fillRect(e.row?13:11,-27-Math.round(k*1.4),2,1);
  }
  ctx.restore();
}

