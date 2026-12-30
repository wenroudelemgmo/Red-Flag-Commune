import { TermTooltip } from './TermTooltip';
import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import type { GameState, MassVerdictCase } from '../engine/types';
import { audioManager, type SfxKind } from '../utils/audioManager';
import { RectStamp } from './RedSeal';
import { CharacterArt } from './EventModal';

export function transact(action: () => void, cue: SfxKind = 'stamp', failure = '请核对手续和余款。') {
  const before = useGameStore.getState().game;
  action();
  const after = useGameStore.getState().game;
  const accepted = after !== before;
  if (accepted) audioManager.playSfx(cue);
  useGameStore.setState({lastToast: accepted ? after.journal.at(-1)?.text ?? '已签收' : failure});
}

export function Portrait({id,name}: {id:string;name:string}) {
  return <figure className="comic-portrait-frame shrink-0 w-[104px]">
    <CharacterArt className="pixel-art w-full aspect-square object-contain" identity={id} fallback={'/assets/portraits/'+id+'.png'} name={name}/>
    <figcaption className="text-xs text-center bg-[#281E24] text-[#fff2d5] py-1">{name}</figcaption>
  </figure>;
}

export function requiredPolicy(g: GameState) {
  if (g.year===1962 && !g.privatePlotsRestored) return '农业六十条';
  if (g.fourCleanups.triggered && !g.fourCleanups.completed) return '四清查账';
  if (g.year===1967 && g.storyFlags.debate_1967_spring_plow && !g.massVerdictCompleted) return '群众大会裁断';
  return null;
}

export function hasPolicies(g: GameState) {
  return g.year < 1983 && (g.act >= 2 || g.year===1962 || g.year===1959 || g.canteenPolicy!=='inactive');
}

export function MeetingButton() {
  const { game:g, holdZhugeliangMeeting } = useGameStore();
  if (g.zhugeliangMeetingHeldThisSeason) return <p><TermTooltip term="诸葛亮会"/>已议定本季工序。</p>;
  if (g.phase!=='assembly' && g.phase!=='season_running') return null;
  return <div><button className="btn-red-seal px-4 py-2" onClick={()=>transact(holdZhugeliangMeeting,'loudspeaker_bell')}>召开“诸葛亮会”商议工序</button><TermTooltip term="诸葛亮会" showIcon/></div>;
}

function Verdict() {
  const {game:g, executeMassVerdict} = useGameStore();
  const [form,set] = useState<Partial<MassVerdictCase>>({antiViolenceEnforced:true});
  const {embezzler,veteran_captain,clan_frameup,antiViolenceEnforced} = form;
  return <section className="docket">
    <h3>群众大会裁断 · 三份案卷</h3>
    <div className="flex items-center gap-4"><Portrait id="pan_shoushan" name="潘寿山"/>
      <p className="font-kaiti">“我那张嘴得罪过人，哪垄田该先放水，我心里还有本账。今儿当着大伙的面，一桩一桩说清楚。”</p></div>
    {g.massVerdictCompleted ? <RectStamp text="已张榜"/> : <>
      {([['embezzler','库款短少','repay','实查贪污退赔'],['veteran_captain','三队老队长','reinstate','潘寿山将功补过复出'],['clan_frameup','宗族诬告','exonerate','当场平反']] as const).map(([key,title,value,label]) =>
        <div className="choices" key={key}><strong>{title}</strong>
          <button aria-pressed={form[key]===value} onClick={()=>set({...form,[key]:value})}>{label}</button>
          <button aria-pressed={form[key]==='dismiss'} onClick={()=>set({...form,[key]:'dismiss'})}>撤职处理</button>
        </div>)}
      <label className="block"><input type="checkbox" checked={antiViolenceEnforced} onChange={e=>set({...form,antiViolenceEnforced:e.target.checked})}/> 民兵连严守文斗底线</label>
      <button className="btn-red-seal p-2" disabled={!embezzler||!veteran_captain||!clan_frameup}
        onClick={()=> embezzler && veteran_captain && clan_frameup && transact(()=>executeMassVerdict({embezzler,veteran_captain,clan_frameup,antiViolenceEnforced:!!antiViolenceEnforced}))}>逐案签发，张榜公布</button>
    </>}
  </section>;
}

const cycles = [['half_month','半月一评'],['monthly','一月一评'],['quarterly','一季一评'],['yearly','一年一评']] as const;
const patches = [['trial_work','实地试工定标'],['quality_inspection','质检与雨后活评'],['democratic_pairing','民主派活保弱户'],['streamline_admin','精简报表减负']] as const;

export function EraPoliciesModal({close}: {close:()=>void}) {
  const s = useGameStore();
  const g = s.game, y = g.youth, f = g.fourCleanups, a = g.accounts;
  const risk = g.act===4 && (g.highYield.lodgingRisk || g.highYield.lateGreenRisk);
  return <div className="folio-backdrop z-50" role="dialog" aria-modal="true" aria-label="社务与政策">
    <article className="folio vintage-stationery">
      <header><div><small>{g.brigadeName} · {g.year}年</small><h2>社务与政策</h2></div>
        <button onClick={close}>合卷返回 ×</button></header>
      <div className="folio-body">
        {g.year===1962 && <section className="docket"><h3><TermTooltip term="农业六十条"/> · 社员大会决议</h3>
          <p>议程：<TermTooltip term="公共食堂"/>去留、<TermTooltip term="自留地"/>划拨与退赔。</p>
          {g.privatePlotsRestored ? <RectStamp text="已表决"/> :
            <button className="btn-red-seal p-3" onClick={()=>transact(s.executeSixtyArticlesReform)}>召开社员大会落实六十条，表决解散食堂、划拨自留地、核算退赔</button>}
        </section>}
        {f.triggered && (g.year===1965 || g.year===1966 || !f.completed) && <section className="docket">
          <h3><TermTooltip term="四清"/>工作队查账与“<TermTooltip term="洗脸洗澡"/>”民主评议</h3>
          <div className="flex gap-4 items-center"><Portrait id="zhou_workteam" name="周振华"/>
            <div><p>“把会计和保管员的两本账都摊开，请社员一笔一笔问。”</p>
              <p>犁耙账实{a.custodyDiscrepancyUnresolved?'尚有出入':'已核对'} · 储备粮{a.illegalReserveUsed?'有擅用记录':'未见擅用'}</p>
              <p>社务补贴 {a.ytdCadreSubsidyDays.toFixed(1)} 劳动日 · 干部本季下田 {g.cadreTrack.cadreFieldLaborDaysThisSeason} 日</p></div></div>
          {f.completed ? <p>{f.verdictSummary}</p> : <div className="choices">
            <button onClick={()=>transact(()=>s.executeFourCleanupsAudit(true))}>开门查账，干部作自我批评</button>
            <button onClick={()=>transact(()=>s.executeFourCleanupsAudit(false))}>交工作队逐笔审查</button></div>}
        </section>}
        {g.year===1967 && g.storyFlags.debate_1967_spring_plow && <Verdict/>}
        {g.year<1962 && (g.canteenPolicy!=='inactive'||g.year===1959) && <section className="docket">
          <h3><TermTooltip term="公共食堂"/>管控令</h3><div className="choices">
            {([['open_feast','放开供应'],['ration_ticket','定人定量、凭票打饭'],['melon_veg_sub','瓜菜代掺粮']] as const).map(([id,label])=>
              <span key={id}><button aria-pressed={g.canteenPolicy===id} disabled={g.canteenPolicy===id} onClick={()=>transact(()=>s.setCanteenPolicy(id))}>{label}</button>
                {id==='melon_veg_sub' && <TermTooltip term="瓜菜代" showIcon/>}</span>)}
          </div>
          {g.year===1959 && g.season==='autumn' && <><h3>秋粮估产单</h3><div className="choices">
            {([['truthful','如实填报估产'],['conceal_ration','暗留社员口粮']] as const).map(([id,label])=>
              <button key={id} aria-pressed={g.yieldReportMode===id} disabled={g.yieldReportMode===id} onClick={()=>transact(()=>s.setYieldReportMode(id))}>{label}</button>)}
          </div></>}
        </section>}
        {risk && <section className="docket"><h3>试验田 · {g.highYield.lodgingRisk && '稻株倒伏 '}{g.highYield.lateGreenRisk && '贪青晚熟'}</h3>
          <button className="btn-red-seal p-2" onClick={()=>transact(s.adoptDwarfCultivarAndBaseFert,'harvest_chime','试种需备齐一百二十元料款。')}>试种矮秆良种并调整底肥播期</button></section>}
        {g.year>=1968 && y.arrived && <section className="docket"><h3><TermTooltip term="知青"/>下乡 · <TermTooltip term="同吃同住同劳动"/></h3>
          <div className="flex items-center gap-4"><Portrait id="chen_zhiqing" name="陈文静"/>
            <div className="flex-1">{y.count} 人到队 · 跟班进度 {y.integrationProgress}%
              <progress className="block w-full accent-[#315338]" max="100" value={y.integrationProgress}/>
              {y.transformed ? <p>农中、医疗、会计、修配班派任已签。</p> : <div className="choices mt-3">
                {y.integrationProgress<100 ? <>
                  <button disabled={g.storyFlags['field_'+g.solarTermIndex]} onClick={()=>transact(()=>s.advanceYouthAction('field_integration'))}>{g.storyFlags['field_'+g.solarTermIndex]?'本节气已出工':'编入生产队同吃同住同劳动'}</button>
                  <button onClick={()=>transact(()=>s.advanceYouthAction('direct_promote'))}>直接提拔进队部</button>
                </> : <button onClick={()=>transact(()=>s.advanceYouthAction('assign_posts'))}>结业派任农中、医疗、会计、修配厂</button>}
              </div>}
            </div></div>
        </section>}
        {g.year>=1966 && (g.zhugeliangMeetingHeldThisSeason || ['assembly','season_running'].includes(g.phase)) && <section className="docket"><h3>田头议事</h3><MeetingButton/></section>}
        {g.year>=1963 && <section className="docket"><h3>劳动计酬 · <TermTooltip term={g.currentPlan.laborSystem==='quota'?'三定包工':g.currentPlan.laborSystem==='dazhai'?'标兵工分自报公议':'死分活评'}/></h3>
          <p>由季初社员代表大会议定计酬办法，盖章后交各队执行。</p>
          <div className="choices">
            {g.currentPlan.laborSystem==='quota' && patches.map(([id,label])=>
              <button key={id} disabled={g.quotaPatches.includes(id)} aria-pressed={g.quotaPatches.includes(id)} onClick={()=>transact(()=>s.applyQuotaPatch(id))}>{label}</button>)}
            {g.currentPlan.laborSystem==='dazhai' && cycles.map(([id,label],i)=>
              <button key={id} disabled={id===g.dazhaiCycle || i>cycles.findIndex(([key])=>key===g.dazhaiCycle)+1} aria-pressed={id===g.dazhaiCycle} onClick={()=>transact(()=>s.tuneDazhaiReviewCycle(id))}>{label}</button>)}
          </div>
        </section>}
      </div>
    </article>
  </div>;
}
