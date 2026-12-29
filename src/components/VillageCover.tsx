import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FolderOpen, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { audioManager } from '../utils/audioManager';
import { useGameStore } from '../store/gameStore';

const volumeLabels = {bgm: '配乐', ambient: '环境', sfx: '动作'};

export function SoundPanel() {
  const muted = useGameStore(s=>s.game.muted);
  const toggle = useGameStore(s=>s.toggleMute);
  const [open,setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!open) return;
    const blur = (e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};
    const escape = (e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};
    window.addEventListener('pointerdown',blur);
    window.addEventListener('keydown',escape);
    return ()=>{window.removeEventListener('pointerdown',blur);window.removeEventListener('keydown',escape)};
  },[open]);
  return <div className="sound" ref={ref}>
    <button title={muted?'开启声音':'静音'} onClick={toggle}>{muted?<VolumeX/>:<Volume2/>}</button>
    <button title="调节音量" aria-expanded={open} onClick={()=>setOpen(!open)}><SlidersHorizontal/></button>
    {open && <div className="mix">
      <b>{muted?'已静音':'声音调节'}</b>
      {(['bgm','ambient','sfx'] as const).map(bus=><label key={bus}>{volumeLabels[bus]}
        <input type="range" min={0} max={100} defaultValue={Math.round(audioManager.volume(bus)*100)}
          onChange={e=>audioManager.volume(bus,e.target.valueAsNumber/100)}
          onPointerUp={()=>{if(bus==='sfx')audioManager.playSfx('abacus')}}/>
      </label>)}
    </div>}
  </div>;
}

export function VillageCover({saved,start,resume}:{saved:boolean;start:()=>void;resume:()=>boolean}) {
  const [failed,setFailed]=useState(false);
  return <main className="cover">
    <div className="print"><img src="/assets/ui/harvest.png" alt="桂北的秋收，稻田与河流穿过群山下的红旗社"/></div>
    <article>
      <div className="edition">桂北乡村纪事 <span>1957 — 1983</span></div>
      <h1>红旗公社<small>生产大队</small></h1>
      <p>一九五七年，白露。你受乡党委委派，回到红旗高级农业生产合作社，担任党支部书记。</p>
      <p>四百八十户人家，三千亩地。晚稻正抽穗，粮仓还漏着雨。老会计摊开七本大账，在社部院里等你。</p>
      <div className="entry">
        <button onClick={start}>踏进红旗社部 <ArrowRight/></button>
        {saved && <button onClick={()=>setFailed(!resume())}><FolderOpen/> 启封旧档</button>}
      </div>
      {failed && <p role="alert">旧档未能读出，原档仍在。</p>}
    </article>
    <SoundPanel/>
  </main>;
}
