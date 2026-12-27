import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Droplets, Hammer, Shield, ToggleLeft, ToggleRight, Users, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { CropFocus, MapNodeId, MapNodeState } from '../engine/types';
import { getNextBlueprint } from '../data';
import { computeHydraulicEffectiveCoverage } from '../engine';
import { createIsoRenderer, hitIsoNode, getMapAnchor, isNodeVisibleOnMap } from '../pixel/isoRenderer';
import { preloadIsoSprites, getIsoSpriteProgress } from '../pixel/isoSprites';
import { WORLD_W, WORLD_H, NODE_ANCHORS } from '../pixel/isoWorld';
import { getIsoPalette } from '../pixel/isoPalette';

const CROP_LABEL:Record<CropFocus,string>={double_rice:'双季水稻',single_rice_corn:'一季稻与玉米',corn_sweetpotato:'玉米红薯',cash_sugarcane:'甘蔗桐油八角'};
function describeWaterStatus(id:MapNodeId,v:number){if(id==='team1_valley')return v>=.7?'河谷近水，田沟通畅':'近田仍有缺水';
 if(id==='team2_slope')return v>=.55?'渠水可达多数坡田':v>=.25?'渠尾来水不稳':'土渠多漏，坡田靠雨';
 if(id==='team3_terrace')return v>=.35?'石堰留住田水':'薄土易跑水，梯坎尚待修整';return '山坳林坡以雨养为主';}
type Point={x:number;y:number};
type Camera={zoom:number;panX:number;panY:number};
type CameraApi={getState:()=>Camera;setView:(v:Partial<Camera>&{x?:number;y?:number})=>void;focusZone:(v:string)=>boolean};
declare global{interface Window{__RED_FLAG_MAP_CAMERA__?:CameraApi}}
const ids=Object.keys(NODE_ANCHORS) as MapNodeId[];
const names:Record<MapNodeId,string>={team1_valley:'一队 · 河谷', team2_slope:'二队 · 坡田',team3_terrace:'三队 · 梯田',team4_forestry:'四队 · 林坡',water_reservoir:'峡谷水库',water_canal:'输水干渠',hq_granary:'社部粮仓',slot_education:'村校',slot_medical:'卫生室',slot_industry:'农具工坊',slot_militia:'民兵驻地'};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const safeTop=(height:number)=>Math.max(height*.13,document.querySelector('header')?.getBoundingClientRect().bottom??0)+4;
const controls=['全景','村中心','高坡梯田','峡谷水库','−','+','复位'];
const zone:Record<string,MapNodeId>={village:'hq_granary',village_center:'hq_granary','村中心':'hq_granary',valley:'team1_valley',slope:'team2_slope',terrace:'team3_terrace',high_terrace:'team3_terrace','高坡梯田':'team3_terrace',forestry:'team4_forestry',reservoir:'water_reservoir',canyon:'water_reservoir','峡谷水库':'water_reservoir'};
export const KarstSandboxMap:React.FC=()=>{
 const game=useGameStore(s=>s.game),selected=useGameStore(s=>s.selectedNodeId);
 const {selectNode,toggleNodeBusyIdle,setAssemblyModalOpen,setInfraSupplyModalOpen}=useGameStore.getState();
 const selectedNode=selected&&isNodeVisibleOnMap(game,selected)?game.nodes[selected]:null;
 const containerRef=useRef<HTMLElement>(null), canvas=useRef<HTMLCanvasElement>(null), badges=useRef<Partial<Record<MapNodeId,HTMLButtonElement|null>>>({});
 const controller=useRef<(v:string)=>void>(()=>{}), [popoverAnchor,setPopoverAnchor]=useState<Point|null>(null);
 const [files,setFiles]=useState(getIsoSpriteProgress);
 useEffect(()=>{let active=true;void preloadIsoSprites(s=>{if(active)setFiles(s);});return()=>{active=false;};},[]);
 const open=(id:MapNodeId,p:Point)=>{setPopoverAnchor(p);selectNode(id===useGameStore.getState().selectedNodeId?null:id);};
 useEffect(()=>{
  const el=canvas.current!,c=el.getContext('2d',{alpha:false});if(!c)return;
  const renderer=createIsoRenderer();let w=el.clientWidth,h=el.clientHeight,zoom=.90,target=.90,cx=WORLD_W/2,cy=WORLD_H*.479,fx=cx,fy=cy,focus=false, pivot:Point={x:0,y:0};
  const scale=(z:number)=>Math.max(.001,Math.min(w/WORLD_W,h/WORLD_H)*z);
  const limit=()=>{const halfW=Math.min(WORLD_W*.53,w/(2*scale(zoom))),halfH=Math.min(WORLD_H*.54,h/(2*scale(zoom)));cx=clamp(cx,halfW-65,WORLD_W-halfW+65);cy=clamp(cy,halfH-75,WORLD_H-halfH+75);};
  const place=(X:number,Y:number)=>({x:w/2+(X-cx)*scale(zoom),y:h/2+(Y-cy)*scale(zoom)});
  const unplace=(p:Point)=>({x:cx+(p.x-w/2)/scale(zoom),y:cy+(p.y-h/2)/scale(zoom)});
  const local=(e:{clientX:number;clientY:number})=>{const r=el.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  const hit=(p:Point)=>{const q=unplace(p);return hitIsoNode(useGameStore.getState().game,q.x,q.y);};
  const zoomAt=(factor:number,p:Point)=>{focus=false;target=clamp(target*factor,.85,2.8);pivot={x:p.x-w/2,y:p.y-h/2};selectNode(null);};
  const focusZone=(name:string)=>{let v:Point,z:number;if(['overview','全景','复位','reset','all'].includes(name)){v={x:WORLD_W/2,y:WORLD_H*.479};z=.90;}
   else{const n=zone[name]??(ids.includes(name as MapNodeId)?name as MapNodeId:undefined);if(!n||!isNodeVisibleOnMap(useGameStore.getState().game,n))return false;
    const a=getMapAnchor(n);v={x:a.x,y:a.y-26};z=n==='water_reservoir'?1.84:2.05;}
   focus=true;fx=v.x;fy=v.y;target=z;selectNode(null);return true;};
  const api:CameraApi={getState:()=>({zoom,panX:cx,panY:cy}),setView:v=>{focus=false;
    const X=v.panX??v.x,Y=v.panY??v.y;if(Number.isFinite(X))cx=X!;if(Number.isFinite(Y))cy=Y!;if(Number.isFinite(v.zoom))zoom=clamp(v.zoom!,.85,2.8);target=zoom;limit();selectNode(null);},focusZone};
  window.__RED_FLAG_MAP_CAMERA__=api;controller.current=name=>{if(name==='+'||name==='−')zoomAt(name==='+'?1.24:1/1.24,{x:w/2,y:h/2});else focusZone(name);};
  const abort=new AbortController(),opts={signal:abort.signal},obs=new ResizeObserver(()=>{w=el.clientWidth;h=el.clientHeight;limit();});obs.observe(el);
  let pointer:Point|null=null,dragged=false,start:Point={x:0,y:0},base:Point=start;
  const fingers=new Map<number,Point>();let pinch:{dist:number;zoom:number;world:Point}|null=null;
  const pair=()=>{const [a,b]=Array.from(fingers.values());return {mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};};
  el.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-260,260)*.0018),local(e));},{...opts,passive:false});
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;el.setPointerCapture(e.pointerId);const p=local(e);fingers.set(e.pointerId,p);focus=false;target=zoom;
   if(fingers.size===1){start=p;base={x:cx,y:cy};dragged=false;}else if(fingers.size===2){const b=pair();pinch={dist:b.dist,zoom,world:unplace(b.mid)};dragged=true;selectNode(null);}},opts);
  el.addEventListener('pointermove',e=>{const p=local(e);pointer=p;if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,p);
   if(pinch&&fingers.size>=2){const b=pair();zoom=target=clamp(pinch.zoom*b.dist/pinch.dist,.85,2.8);cx=pinch.world.x-(b.mid.x-w/2)/scale(zoom);cy=pinch.world.y-(b.mid.y-h/2)/scale(zoom);limit();}
   else if(fingers.size===1){const dx=p.x-start.x,dy=p.y-start.y;if(!dragged&&Math.hypot(dx,dy)<5)return;if(!dragged)selectNode(null);dragged=true;cx=base.x-dx/scale(zoom);cy=base.y-dy/scale(zoom);limit();}},opts);
  const release=(e:PointerEvent,clicked:boolean)=>{if(!fingers.has(e.pointerId))return;const p=local(e);
   if(clicked&&!dragged&&fingers.size===1&&Math.hypot(p.x-start.x,p.y-start.y)<7){const id=hit(p);if(id)open(id,p);else selectNode(null);}
   fingers.delete(e.pointerId);pinch=null;if(fingers.size===1){start=Array.from(fingers.values())[0];base={x:cx,y:cy};}if(!fingers.size){dragged=false;if(e.pointerType==='touch')pointer=null;}};
  el.addEventListener('pointerup',e=>release(e,true),opts);el.addEventListener('pointercancel',e=>release(e,false),opts);el.addEventListener('lostpointercapture',e=>release(e,false),opts);
  el.addEventListener('pointerleave',()=>{if(!fingers.size)pointer=null;},opts);
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){selectNode(null);return;}if(e.key==='+'||e.key==='-'){e.preventDefault();controller.current(e.key==='-'?'−':'+');return;}const d=50/scale(zoom);
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();focus=false;cx+=(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0);cy+=(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0);limit();}},opts);
  let lastSig='';function layoutLabels(){
   const current=useGameStore.getState().game,minY=safeTop(h),maxY=h*.82-1,L=w*.08+1,R=w*.92-1;
   const present=ids.filter(id=>isNodeVisibleOnMap(current,id)&&badges.current[id]);const sig=[round3(cx),round3(cy),round3(zoom),w,h,minY,present.join(',')].join('|');
   if(sig===lastSig)return;lastSig=sig;const used:{x:number;y:number;w:number;h:number}[]=[];
   for(const id of present){
    const b=badges.current[id]!,world=getMapAnchor(id),p=place(world.x,world.y),size=scale(zoom);
    b.style.visibility='hidden';b.style.display='block';const box=b.getBoundingClientRect(),bw=Math.ceil(box.width),bh=Math.ceil(box.height);
    if(p.x<L-32||p.x>R+32||p.y<minY-34||p.y>maxY+45||R-L<bw||maxY-minY<bh){b.style.display='none';continue;}
    const dx=(id.startsWith('slot_')?14:0)*size,dy=(id==='water_reservoir'?-14:id==='hq_granary'?10:6)*size;
    let found=false;for(const off of [0,-1,1,2,-2,3,-3,4,-4]){for(const sx of [0,1,-1]){
     const x=clamp(p.x-bw/2+dx+sx*(bw*.54),L,R-bw),y=clamp(p.y+dy+off*(bh+4),minY,maxY-bh);
     if(used.some(a=>x<a.x+a.w+4&&x+bw+4>a.x&&y<a.y+a.h+3&&y+bh+3>a.y))continue;
     used.push({x,y,w:bw,h:bh});b.style.left=round3(x)+'px';b.style.top=round3(y)+'px';b.style.visibility='visible';found=true;break;}if(found)break;}
    if(!found)b.style.display='none';
   }}
  let raf=0,last=performance.now(),clock=0;
  const draw=(now:number)=>{raf=requestAnimationFrame(draw);if(!w||!h||document.hidden){last=now;return;}const dt=clamp((now-last)/1000,0,.09);last=now;clock+=dt;
   const ease=1-Math.exp(-12*dt),prev=zoom;zoom=Math.abs(target-zoom)<.0001?target:zoom+(target-zoom)*ease;
   if(focus){cx+=(fx-cx)*ease;cy+=(fy-cy)*ease;}else if(prev!==zoom){cx+=pivot.x*(1/scale(prev)-1/scale(zoom));cy+=pivot.y*(1/scale(prev)-1/scale(zoom));}limit();
   const s=useGameStore.getState(),over=pointer&&!fingers.size?hit(pointer):null;el.style.cursor=dragged?'grabbing':over?'pointer':'grab';
   const img=renderer.draw(s.game,clock,dt,over,s.selectedNodeId,s.upgradeCelebration?.nodeId??null),dpr=Math.min(window.devicePixelRatio||1,3);
   const W=Math.round(w*dpr),H=Math.round(h*dpr);if(el.width!==W||el.height!==H){el.width=W;el.height=H;}c.imageSmoothingEnabled=false;
   const k=scale(zoom)*dpr,left=Math.round(W/2-cx*k),top=Math.round(H/2-cy*k),ww=Math.round(WORLD_W*k),hh=Math.round(WORLD_H*k);
   const pal=getIsoPalette(s.game.season,s.game.weatherState);c.fillStyle=pal.grassDark;c.fillRect(0,0,W,H);
   // Extend the atmospheric horizon, not the playable terrain, on ultrawide displays.
   if(left>0){c.save();c.translate(left,0);c.scale(-1,1);c.drawImage(img,0,0,Math.min(WORLD_W,left/k),WORLD_H,0,top,left,hh);c.restore();} const extra=W-left-ww;if(extra>0){const span=Math.min(WORLD_W,extra/k);c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(img,WORLD_W-span,0,span,WORLD_H,0,top,extra,hh);c.restore();}
   if(top>0){c.fillStyle=pal.skyTop;c.fillRect(0,0,W,top);}c.drawImage(img,left,top,ww,hh);el.dataset.zoom=zoom.toFixed(4);layoutLabels();
  };raf=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(raf);abort.abort();obs.disconnect();if(window.__RED_FLAG_MAP_CAMERA__===api)delete window.__RED_FLAG_MAP_CAMERA__;};
 },[selectNode]);
 return <main ref={containerRef} className="absolute inset-0 w-screen h-screen overflow-hidden select-none" aria-label="桂北生产大队沙盘">
  <canvas ref={canvas} tabIndex={0} aria-label="桂北等距沙盘，可拖动，滚轮缩放，方向键平移" style={{width:'100%',height:'100%',imageRendering:'pixelated',touchAction:'none',display:'block'}}/>
  {ids.filter(id=>isNodeVisibleOnMap(game,id)).map(id=><button key={id} ref={b=>{badges.current[id]=b;}} data-map-node={id}
   aria-label={'查勘'+(game.nodes[id].name||names[id])} onClick={e=>{const a=e.currentTarget.getBoundingClientRect(),r=containerRef.current!.getBoundingClientRect();open(id,{x:a.left+a.width/2-r.left,y:a.top+a.height/2-r.top});}}
   className="absolute rounded-sm border border-[#735235] text-[#3d2d20] bg-[#ebd9ae] px-1.5 py-0.5 font-bold shadow-sm hover:bg-[#fff0c6] focus-visible:outline-[#a6312b]"
   style={{visibility:'hidden',fontFamily:'serif',fontSize:'clamp(9px,.82vw,13px)',lineHeight:1.2,whiteSpace:'nowrap',boxShadow:'inset 0 -2px 0 #b99b6c, 1px 2px 0 #403a3f55'}}>{id==='hq_granary'&&game.orgEra!=='advanced_coop'?'大队部粮仓':names[id]}{game.nodes[id].underConstruction?' · 修建':''}</button>)}
  <nav aria-label="沙盘镜头" className="absolute left-2 flex flex-wrap gap-0.5 p-1 rounded-sm border border-[#806142] text-[#fff2cb] shadow-md" style={{bottom:'max(95px, 11vh)',maxWidth:'min(95vw,390px)',background:'#443d31ec',fontSize:'clamp(10px,.86vw,13px)'}}>
   {controls.map(n=><button key={n} className="px-1.5 py-1 hover:bg-[#806447] focus-visible:outline-amber-200" aria-label={n==='+'?'放大':n==='−'?'缩小':n} onClick={()=>controller.current(n)}>{n}</button>)}</nav>
  {!files.ready&&<span role="status" className="absolute right-3 text-xs bg-[#ecdcb4] text-[#44382a] px-2 py-1" style={{top:'17%'}}>正在铺开村图 {files.loaded+files.failed}/{files.total}</span>}
  {selectedNode&&popoverAnchor&&<NodeStickyPopover node={selectedNode} anchor={popoverAnchor} containerEl={containerRef.current} hydraulics={computeHydraulicEffectiveCoverage(game.nodes)}
   industrialEra={game.industrialEra} canOpenAssembly={game.phase==='assembly'} onClose={()=>selectNode(null)} onToggleBusyIdle={()=>toggleNodeBusyIdle(selectedNode.id)}
   onOpenAssembly={()=>{selectNode(null);setAssemblyModalOpen(true);}} onOpenInfra={()=>{selectNode(null);setInfraSupplyModalOpen(true,'infra');}}/>}
 </main>;
};
const round3=(v:number)=>Math.round(v*1000)/1000;

interface NodeStickyPopoverProps {
  node: MapNodeState;
  anchor: { x: number; y: number };
  containerEl: HTMLElement | null;
  hydraulics: Record<'team1_valley' | 'team2_slope' | 'team3_terrace', number>;
  industrialEra: 1 | 2 | 3;
  canOpenAssembly: boolean;
  onClose: () => void;
  onToggleBusyIdle: () => void;
  onOpenAssembly: () => void;
  onOpenInfra: () => void;
}

const NodeStickyPopover: React.FC<NodeStickyPopoverProps> = ({
  node,
  anchor,
  containerEl,
  hydraulics,
  industrialEra,
  canOpenAssembly,
  onClose,
  onToggleBusyIdle,
  onOpenAssembly,
  onOpenInfra,
}) => {
  const nextBp = getNextBlueprint(node);
  const card = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ cardH: 310, cw: 0, ch: 0 });
  useLayoutEffect(() => {
    if (!containerEl) return;
    const observer = new ResizeObserver(() => setSize({
      cardH: card.current?.offsetHeight ?? 310, cw: containerEl.clientWidth, ch: containerEl.clientHeight,
    }));
    observer.observe(card.current!);
    observer.observe(containerEl);
    return () => observer.disconnect();
  }, [containerEl]);
  const { cardH } = size;
  const cw = size.cw || containerEl?.clientWidth || 1200;
  const ch = size.ch || containerEl?.clientHeight || 700;
  const cardW = Math.min(312, cw - 28);

  // 智能避开边界与底部桌面主菜单
  const preferRight = anchor.x + 24 + cardW < cw - 16;
  const left = Math.max(
    14,
    Math.min(cw - cardW - 14, preferRight ? anchor.x + 22 : anchor.x - cardW - 22),
  );
  const top = Math.max(safeTop(ch), Math.min(ch - cardH - 96, anchor.y - 80));

  const coverage =
    node.id === 'team1_valley' || node.id === 'team2_slope' || node.id === 'team3_terrace'
      ? hydraulics[node.id]
      : node.irrigationCoverage;

  const supportsBusyIdle =
    node.id === 'slot_education' || node.id === 'slot_industry' || node.id === 'team4_forestry';

  const pct =
    node.underConstruction && node.constructionRequired > 0
      ? Math.min(100, Math.round((node.constructionProgress / node.constructionRequired) * 100))
      : 0;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      ref={card}
      style={{ left, top, width: cardW, maxHeight: Math.max(130, ch-safeTop(ch)-94), overflowY: 'auto' }}
      className="absolute z-20 sticky-straw-card rounded-sm border-2 border-[#6B4E2A] p-3.5 text-[#241D15]"
    >
      {/* 红色图钉小圆点装饰 */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#B92B27] border border-[#5A1412] shadow" />

      <div className="flex items-start justify-between gap-2 pb-1.5 ledger-double-red">
        <div>
          <h3 className="font-bold text-[15px] text-[#221A12] leading-tight">{node.level === 0 && node.underConstruction ? nextBp?.name : node.name}</h3>
          <div className="text-[11px] text-[#5F4F3B] mt-0.5 font-fangsong">
            {node.acreageMu > 0
              ? `地籍 ${node.acreageMu} 亩 · ${node.cropFocus ? CROP_LABEL[node.cropFocus] : ''}`
              : node.level === 0
              ? node.underConstruction ? '正在兴建' : '天然溪谷'
              : `已建成使用（第 ${node.level} 期）`}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-[#5A3A22]/15 text-[#5A3A22] transition"
          aria-label="关闭便签"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 地块核心情况 */}
      <div className="mt-2.5 space-y-2 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
            <div className="text-[10px] text-[#66543E] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#6B4E2A]" /> 完好程度
            </div>
            <div className="font-mono font-bold text-sm text-[#1B365D]">
              {Math.round(node.durability)}%
            </div>
          </div>

          {node.category === 'farmland' ? (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#2B6E82]" /> 灌溉水情
              </div>
              <div className="font-mono font-bold text-sm text-[#1B365D]">
                {Math.round(coverage * 100)}%
              </div>
            </div>
          ) : (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Hammer className="w-3 h-3 text-[#6B4E2A]" /> 建设状况
              </div>
              <div className="font-bold text-xs text-[#1B365D] mt-0.5">
                {node.underConstruction ? `施工 ${pct}%` : node.level > 0 ? '正常运转' : '待开工'}
              </div>
            </div>
          )}
        </div>

        {node.category === 'farmland' && (
          <p className="text-[11px] font-kaiti text-[#4E3E2C] bg-[#EFE4C7]/70 px-2.5 py-1.5 rounded-sm border-l-2 border-[#7A542E] leading-relaxed">
            {describeWaterStatus(node.id, coverage)}；土壤肥力 {Math.round(node.soilFertility)}。
          </p>
        )}

        {node.underConstruction && (
          <div className="px-2.5 py-1.5 bg-[#E6EFE2] border border-[#3A6B4C]/60 rounded-sm text-[11px] text-[#1E3329]">
            正在赶工：已完成 {Math.round(node.constructionProgress)} / {node.constructionRequired} 劳动日（{pct}%）
          </div>
        )}

        {supportsBusyIdle && (
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#E8EFE3] border border-[#3A6B4C]/50 rounded-sm">
            <span className="text-[11px] font-bold text-[#1E3329]">农忙双抢自动回田</span>
            <button onClick={onToggleBusyIdle} aria-label="切换农忙自动回田">
              {node.busyIdleAutoPause ? (
                <ToggleRight className="w-7 h-7 text-[#2F6846]" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-[#7B6D57]" />
              )}
            </button>
          </div>
        )}

        {/* 下一步修整/改建便签 */}
        {nextBp && nextBp.requiredEra <= industrialEra && !node.underConstruction && (
          <div className="px-2.5 py-2 bg-[#FCF8EC]/90 border border-[#9E855F]/60 rounded-sm space-y-1">
            <div className="font-bold text-xs text-[#1B365D]">
              拟建：{nextBp.name}
            </div>
            <div className="text-[11px] text-[#4E3E2C] leading-snug font-fangsong">
              {nextBp.description}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[#7A4E2D] pt-0.5">
              <span>料款 ¥{nextBp.requiredCashYuan}</span>
              <span>义务工 {nextBp.requiredLaborDays} 日</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            onClick={onOpenInfra}
            className="btn-ink-ticket px-2.5 py-1 rounded-sm text-[11px] font-bold"
          >
            查基建总表
          </button>
          {canOpenAssembly && (
            <button
              onClick={onOpenAssembly}
              className="btn-red-seal px-2.5 py-1 rounded-sm text-[11px] font-bold flex items-center gap-1"
            >
              <Users className="w-3 h-3" /> 去大会排工
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

