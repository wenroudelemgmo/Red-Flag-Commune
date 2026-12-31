import { useState } from 'react';
import { ArrowRight, FolderOpen, Settings, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export function SoundPanel() {
  const muted = useGameStore(s => s.game.muted);
  const toggle = useGameStore(s => s.toggleMute);
  const settingsOpen = useGameStore(s => s.settingsOpen);
  const setSettingsOpen = useGameStore(s => s.setSettingsOpen);
  return <div className="sound">
    <button type="button" title={muted ? '开启声音' : '静音'} aria-label={muted ? '开启声音' : '静音'} onClick={toggle}>
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
    <button
      type="button"
      title="系统设置（Esc）"
      aria-label="系统设置"
      aria-expanded={settingsOpen}
      data-action="open-settings"
      onClick={() => setSettingsOpen(!settingsOpen)}
    >
      <Settings />
    </button>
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
