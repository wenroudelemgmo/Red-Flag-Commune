import React from 'react';
import {
  Pause,
  Play,
  Save,
  SkipForward,
} from 'lucide-react';
import { SoundPanel } from './VillageCover';
import { useGameStore } from '../store/gameStore';
import { getSolarTerm, getWeatherAwareBroadcast } from '../data';
import { SECONDS_PER_SOLAR_TERM } from '../engine/constants';
import { getCollectiveGrainDaysLeft } from '../engine';

const SEASON_CN: Record<string, string> = {
  autumn: '秋',
  winter: '冬',
  spring: '春',
  summer: '夏',
};

const WEATHER_CN: Record<string, { label: string; color: string }> = {
  clear: { label: '晴朗农时', color: 'text-[#E8DFC5]' },
  spring_drought: { label: '桂中春旱', color: 'text-[#F5BE68]' },
  monsoon_rain: { label: '连阴雨', color: 'text-[#9CC9D8]' },
  typhoon_gust: { label: '台风暴雨', color: 'text-[#F58F80]' },
  cold_dew_wind: { label: '寒露低温', color: 'text-[#B9D6EC]' },
};

/**
 * 顶部紧凑高对比度木框黑板报（96%+ 深墨绿实底，绝不透山影叠字）
 * 仅保留核心家底：年份/季节/节气、倍速控制、仓内原粮（与可撑天数）、集体资金分项、劳力概览、民心与政情、存档与静音。
 */
export const ChalkboardHeader: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const eventFeedback = useGameStore(s => s.eventFeedback);
  const effectiveTimeOfDay = eventFeedback?.timeOfDay ?? game.timeOfDay;
  const nightLabel = game.activeFestival ? {
    spring_festival: '除夕夜', august_first: '夏夜河滩',
    mid_autumn_harvest: '中秋月夜', national_day_cinema: '冬夜电影',
  }[game.activeFestival.type] : '夜晚';
  const setSpeed = useGameStore((s) => s.setSpeed);
  const manualStepSolarTerm = useGameStore((s) => s.manualStepSolarTerm);
  const saveToLocal = useGameStore((s) => s.saveToLocal);

  const term = getSolarTerm(game.solarTermIndex);
  const broadcast = getWeatherAwareBroadcast(game);
  const displayTitle = `${game.year}年${SEASON_CN[game.season]} · ${term.name}`;
  const memorial = game.phase==='mourning_scene';
  const nightDebate =
    (game.phase==='event_modal' && Boolean(game.activeEvent?.id?.startsWith('v12_mass_') || game.activeEvent?.id?.startsWith('v13_mass_') || game.activeEvent?.id === 'v13_final_1983_mass_assembly')) ||
    eventFeedback?.eventId === 'v13_final_1983_mass_assembly' ||
    Boolean(eventFeedback?.eventId?.startsWith('v12_mass_')) ||
    Boolean(eventFeedback?.eventId?.startsWith('v13_mass_'));
  const endMourningScene = useGameStore(s => s.endMourningScene);
  const awaitingMemorial = game.year===1976 && game.season==='autumn' && game.political?.halfMastMourning;
  const displayDate = memorial ? game.activeMourning?.dateLabel ?? '1976年9月18日'
    : game.phase==='event_modal' && game.activeEvent?.dateLabel ? game.activeEvent.dateLabel
    : awaitingMemorial ? '1976年9月9日'
    : game.phase==='commune_transition' ? game.communeTransition.transitionDate
    : game.phase==='cadre_debate' ? game.debate?.dateLabel : term.dateLabel;

  const weatherInfo = WEATHER_CN[game.weatherState] ?? WEATHER_CN.clear;
  const termPct = Math.min(
    100,
    Math.round((game.solarTermProgressSec / SECONDS_PER_SOLAR_TERM) * 100),
  );

  // 仓内原粮可支撑天数（严格按可用口粮 / 全队日均耗粮，不含种子饲料专粮与储备粮）
  const grainDaysLeft = Math.round(getCollectiveGrainDaysLeft(game));
  const minCohortDays = Math.round(
    Math.min(...game.population.cohorts.map((c) => c.daysOfFoodLeft)),
  );

  // 有效劳力概览（全劳力 1.0 + 可用半劳力 0.6）
  const lockedWomen = Math.max(
    0,
    game.population.lockedMillWomen - game.population.waterMillFreedWomen,
  );
  const availableHalf = Math.max(0, game.population.halfLaborersTotal - lockedWomen);
  const standardLabor = Math.round(game.population.fullLaborers + availableHalf * 0.6);

  // 现金科目严格分列：总现款 === 公积金 + 公益金 + 生产费 + 待分配现金
  const acc = game.accounts.publicAccumulationYuan.toFixed(2);
  const wel = game.accounts.publicWelfareYuan.toFixed(2);
  const prod = game.accounts.productionFeeFundYuan.toFixed(2);
  const pend = game.accounts.pendingDistributionCashYuan.toFixed(2);
  const totalCash = game.accounts.cashYuan.toFixed(2);

  const isRunningPhase = game.phase === 'season_running';
  const [cue,setCue] = React.useState('');
  const lastTerm = React.useRef(game.solarTermIndex);
  React.useEffect(()=>{
    if (lastTerm.current===game.solarTermIndex) return;
    lastTerm.current=game.solarTermIndex;
    setCue(term.farmingCue);
    const timeout=window.setTimeout(()=>setCue(''),4400);
    return ()=>window.clearTimeout(timeout);
  },[game.solarTermIndex,term.farmingCue]);

  return (
    <header className="notice" data-tutorial="chalkboard">
      {memorial && !eventFeedback && (
        <div style={{position:'absolute',top:'100%',left:'50%',transform:'translateX(-50%)',background:'#24282a',
          color:'#faf7ef',border:'3px double #c9c7bd',padding:'8px 16px',display:'flex',alignItems:'center',
          gap:8,width:'max-content',maxWidth:'96vw',pointerEvents:'auto',flexWrap:'wrap',justifyContent:'center',
          fontSize:'clamp(13px, 3vw, 16px)',whiteSpace:'normal',height:'auto'}}>
          <strong>{game.activeMourning?.title}</strong>
          <button style={{border:'1px solid #d4d2ca',padding:'6px 12px',background:'#edeae1',color:'#252728'}}
            onClick={endMourningScene}>礼毕撤台，恢复秋收</button>
        </div>
      )}
      {!memorial && !nightDebate && game.phase !== 'festival_scene' && (broadcast || game.activeFestival) && (
        <div className="village-radio pointer-events-none" role="status">
          {game.activeFestival && !game.political?.halfMastMourning && <strong>节日庆典 · {game.activeFestival.title}</strong>}
          {broadcast && <span>高音喇叭广播　{broadcast}</span>}
        </div>
      )}
      {cue && isRunningPhase && !awaitingMemorial && <aside className="almanac" key={displayTitle}><strong>{term.name}</strong>{cue}</aside>}
      <div className="calendar">
        <strong key={displayTitle}>{awaitingMemorial ? '白露' : term.name}</strong>
        <div title={game.provinceTitle+' · '+game.brigadeName+' · '+term.farmingCue}>
          <b>{awaitingMemorial ? displayDate : <>{game.year}年{SEASON_CN[game.season]} · {effectiveTimeOfDay === 'day' ? weatherInfo.label :
            <span data-time={effectiveTimeOfDay}>{effectiveTimeOfDay === 'dusk' ? '傍晚暮色' : nightLabel}</span>}</>}</b>
          <small>{awaitingMemorial ? '下半旗志哀' : displayDate}　{isRunningPhase ? (game.speed?'出工中':'暂歇') : ['第一幕','第二幕','第三幕','第四幕','终章'][game.act-1]}</small>
          <progress value={termPct} max="100" aria-label="节气进度"/>
        </div>
      </div>
      <div className="figures">
        <div title={`口粮可撑${grainDaysLeft}天，种饲专粮${Math.round(game.granary.seedGrainJin+game.granary.fodderGrainJin)}斤，储备${Math.round(game.granary.collectiveReserveJin)}斤`}>
          口粮 <em className={grainDaysLeft<20||minCohortDays<14?'urgent':''}>{grainDaysLeft}天</em>
          <b key={Math.round(game.granary.edibleGrainJin)}>{Math.round(game.granary.edibleGrainJin).toLocaleString()}斤</b>
        </div>
        <div title={`公积金 ¥${acc} · 公益金 ¥${wel} · 生产费 ¥${prod} · 待分配 ¥${pend}`}>
          集体资金 {game.disposalAct5.welfareShutdownSigned.fiveGuarantee && <del>公益 0元</del>}<b key={totalCash}>¥{totalCash}</b>
        </div>
        <div title={`全劳力${game.population.fullLaborers}人，可用半劳力${availableHalf}人，家务牵绊${lockedWomen}人`}>劳力<b key={standardLabor}>{standardLabor}工</b></div>
        <MetricCell label="干劲" value={Math.round(game.morale)} goodHigh />
        <MetricCell label="信任" value={Math.round(game.trust)} goodHigh />
        <MetricCell label="疲劳" value={Math.round(game.population.fatigue)} goodHigh={false}/>
        <MetricCell label="风险" value={Math.round(game.politicalRisk)} goodHigh={false} dangerAt={65}/>
      </div>
      <div className="tools">
        <fieldset data-tutorial="speed_controls" disabled={!isRunningPhase}>
          <button onClick={()=>setSpeed(game.speed?0:1)} title="暂停 / 继续（空格键）">{game.speed?<Pause/>:<Play/>}</button>
          {([1,2,3] as const).map(sp=><button key={sp} aria-pressed={game.speed===sp && isRunningPhase} onClick={()=>setSpeed(sp)}>{sp}×</button>)}
          <button title="直接推进到下一节气" onClick={manualStepSolarTerm}><SkipForward/></button>
        </fieldset>
        <button title="封存当前账册进度" onClick={saveToLocal}><Save/></button>
        <SoundPanel/>
      </div>
    </header>
  );
};

const MetricCell: React.FC<{
  label: string;
  value: number;
  goodHigh: boolean;
  dangerAt?: number;
}> = ({ label, value, goodHigh, dangerAt = 70 }) => {
  const isBad = goodHigh ? value < 45 : value >= dangerAt;
  const isWarn = goodHigh ? value < 62 : value >= dangerAt - 20;
  const color = isBad ? 'text-[#FF8E85]' : isWarn ? 'text-[#F5C66E]' : 'text-[#AEE5BC]';

  return (
    <div className="flex flex-col items-center leading-none">
      <span className="text-[13px] text-[#B5C6B9]">{label}</span>
      <span key={value} className={`font-mono font-bold text-[13px] mt-0.5 ${color}`}>{value}</span>
    </div>
  );
};
