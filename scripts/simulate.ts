import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildCharacterEpilogues, buildTwentySixYearChronicle, ACT5_CUT3_WELFARE_DIRECTIVES } from '../src/data'
import * as E from '../src/engine'
import { V12_MOURNING_MEMORIAL_EVENT, V12_NIGHT_MASS_DEBATES, V12_LIU_DENG_AND_ERA_EVENTS,
  V12_NEW_FESTIVAL_EVENTS, V12_LATER_DEBATE_BLUEPRINTS,
  V13_REFORM_TRANSITION_EVENTS, V13_MASS_MEETINGS, buildFinalAssemblySpecialEvent } from '../src/data'
import { resolveCharacterPortrait, resolveEventSceneBanner, getWeatherAwareBroadcast } from '../src/data/characters'
import { findNextPendingRedHeaderDoc } from '../src/store/gameStore'
import { createVillage } from '../src/pixel/isoEntities'
import { MVP_EVENTS, MVP_SOLAR_TERMS, CAMPAIGN_EVENTS, V7_POLITICAL_EVENTS, V7_FESTIVAL_EVENTS, V7_DAILY_EVENTS,
  V10_DAILY_AND_ERA_EVENTS, V10_CULTURAL_REV_EVENTS, RED_HEADER_DOCS, INITIAL_EVIDENCE_CARDS, createDebate1958Session, getSolarTerm } from '../src/data'
import type { GameState, MapNodeId } from '../src/engine'

function finite(x:unknown,path='game') {
  if(typeof x==='number') assert(Number.isFinite(x),path)
  if(x&&typeof x==='object') for(const [k,v] of Object.entries(x)) finite(v,path+'.'+k)
}
function verify(s:GameState) {
  finite(s)
  const a=s.accounts,cash=E.verifyCashFundsBalance(a)
  assert(cash.balanced&&cash.diff===0,JSON.stringify(cash))
  assert(Math.min(a.pendingDistributionCashYuan,a.productionFeeFundYuan,a.publicAccumulationYuan,a.publicWelfareYuan)>=0)
  const b=E.verifySevenAccountsBalance(s.accounts)
  assert(b.balanced&&b.diff===0,JSON.stringify(b))
  assert(s.accounts.cashYuan>=0&&s.granary.edibleGrainJin>=0&&s.accounts.inventoryValueYuan>=0)
  assert(s.accounts.ytdCadreSubsidyDays<=E.calculateMaxCadreSubsidyDays(s.accounts.ytdLaborDaysTotal-s.accounts.ytdCadreSubsidyDays))
  assert(!s.gameOver,JSON.stringify(s.gameOver))
  for(const c of s.population.cohorts)
    assert(c.grainOnHandJin>0,s.solarTermIndex+' '+c.name+' 期内断粮')
}
function opening():GameState {
  const s=E.createInitialGameState(),a=s.accounts,g=s.granary
  assert.equal(s.timeOfDay,'day')
  assert.deepEqual([s.year,s.solarTermIndex,getSolarTerm(s.solarTermIndex).name],[1957,2,'白露'])
  assert.deepEqual([a.cashYuan,a.publicAccumulationYuan,a.publicWelfareYuan,a.productionFeeFundYuan,a.pendingDistributionCashYuan],[2600,800,300,1500,0])
  assert.deepEqual([g.edibleGrainJin,g.collectiveReserveJin,g.seedGrainJin,g.fodderGrainJin],[210000,0,20000,8000])
  assert.deepEqual([a.inventoryValueYuan,a.incomeDistributionYuan,a.ytdGrossRevenueYuan],[14280,14280,14280])
  assert.equal(E.round(s.population.cohorts.reduce((sum,c)=>sum+E.dailyNeed(c),0)),2759.64)
  assert.equal(E.round(E.getCollectiveGrainDaysLeft(s)),76.1)
  assert.equal(E.calculateEffectiveLaborCapacity(s.population,s.currentPlan,false).totalDailyUnits,810)
  assert.equal(E.WORKPOINTS_PER_LABOR_DAY,10)
  verify(s)
  return {...s,phase:'assembly'}
}
function checkEvidence(s:GameState) {
  for(const t of createDebate1958Session().testimonies)
    assert(s.evidenceBag.some(c=>c.unlocked&&c.earliestValidYear<=s.year&&t.validEvidenceIds.includes(c.id)),t.id)
}
function resolve(s:GameState,k:number,optional=false) {
  const event=s.activeEvent!,choice=event.choices[k]
  const next=E.resolveEventChoice(s,choice.id)
  if(optional&&next===s) return s
  verify(next)
  const f=next.lastEventFeedback!
  assert.equal(f.eventId,event.id)
  assert.equal(f.choiceLabel,choice.label)
  assert.equal(f.outcomeText,choice.outcomeText)
  assert.equal(f.deltas.cashDeltaYuan??0,E.round(next.accounts.cashYuan-s.accounts.cashYuan))
  assert.equal(f.deltas.trustDelta??0,next.trust-s.trust)
  assert.equal(f.deltas.moraleDelta??0,next.morale-s.morale)
  assert.equal(f.deltas.fatigueDelta??0,E.round(next.population.fatigue-s.population.fatigue))
  assert.equal(f.deltas.politicalRiskDelta??0,next.politicalRisk-s.politicalRisk)
  assert.equal(f.deltas.canalDurabilityDelta??0,next.nodes.water_canal.durability-s.nodes.water_canal.durability)
  assert.equal(f.deltas.granaryDurabilityDelta??0,next.nodes.hq_granary.durability-s.nodes.hq_granary.durability)
  if(s.solarTermIndex!==23){
    const food=(x:GameState)=>x.population.cohorts.reduce((n,c)=>n+c.grainOnHandJin,x.granary.edibleGrainJin)
    assert.equal(f.deltas.grainDeltaJin??0,E.round(food(next)-food(s))||0)
  }
  assert.equal(f.unlockedEvidenceTitle,next.evidenceBag.find(c=>c.unlocked&&!s.evidenceBag.some(old=>old.id===c.id&&old.unlocked))?.title)
  assert.equal(E.resolveEventChoice(next,choice.id),next)
  return next
}
function boundaries(){
  const s=opening(),p=E.getDefaultSeasonalPlan(s)
  verify(s)
  assert.equal(E.calculateMaxCadreSubsidyDays(9800),200)
  assert.equal(E.round(E.calculateDryWeightJin(1000,.24)),883.72)
  const done=E.applyConstructionCompletionAccounting(s.accounts,100,500,80)
  assert.equal(done.cashYuan,s.accounts.cashYuan)
  assert.equal(done.fixedFundYuan,s.accounts.fixedFundYuan+500)
  assert(E.verifySevenAccountsBalance(done).balanced)
  for(const [method,lo,hi] of [['rational_dense',5,12],['improved_seed',4,8],['extreme_dense',-16,-8]] as const){
    const y=E.evaluateTrialPlotYield(method,.8,'clear')
    assert(y.yieldDeltaPercent>=lo&&y.yieldDeltaPercent<=hi)
  }
  const nodes=structuredClone(s.nodes)
  nodes.water_canal.durability=0
  assert.equal(E.computeHydraulicEffectiveCoverage(nodes).team3_terrace,0)
  const poor={...p,farmingRatio:0,hydraulicRatio:100,reservePoolRatio:0,sidelineRatio:0,enableMutualChildcare:false}
  assert.equal(E.approveAssemblyPlan(s,poor),s)
  const forced=E.approveAssemblyPlan(s,poor,true)
  assert.deepEqual([forced.trust,forced.morale,forced.cadreTrack.score],[s.trust-14,s.morale-10,10])
  assert.equal(E.approveAssemblyPlan(forced,poor,true),forced)
  assert.equal(E.tickRealtime(forced,29.99).solarTermIndex,2)
  for(const modal of [E.tickRealtime(forced,30),E.tickRealtime({...forced,speed:2},15)]){
    assert.equal(modal.activeEvent?.id,'v12_mass_1957_marxism_rural')
    assert.equal(E.resolveEventChoice(modal,modal.activeEvent!.choices[0].id).solarTermIndex,3)
  }
  assert.equal(E.stepSolarTerm({...forced,politicalRisk:100}).gameOver?.code,'political_removal')
  assert.equal(E.stepSolarTerm({...forced,accounts:{...forced.accounts,illegalReserveUsed:true}}).gameOver?.code,'audit_collapse')
  const noFood=structuredClone(forced)
  noFood.solarTermIndex=11
  noFood.season='winter'
  noFood.triggeredEventIds.push(...V7_FESTIVAL_EVENTS.map(e=>e.id),...V7_DAILY_EVENTS.map(e=>e.id),...V7_POLITICAL_EVENTS.map(e=>e.id))
  noFood.granary.edibleGrainJin=noFood.granary.resaleQuotaAvailableJin=0
  noFood.accounts.inventoryValueYuan=noFood.accounts.incomeDistributionYuan=0
  noFood.population.cohorts[2].grainOnHandJin=0
  const one=E.stepSolarTerm(noFood)
  assert.equal(one.consecutiveFamineSeasons,1)
  assert.equal(E.stepSolarTerm({...noFood,consecutiveFamineSeasons:one.consecutiveFamineSeasons}).gameOver?.code,'famine')
  const approved=E.approveAssemblyPlan(s,p,true)
  const paused=E.fieldWork(approved,p,true)
  approved.nodes.slot_education.busyIdleAutoPause=false
  approved.nodes.slot_industry.busyIdleAutoPause=false
  assert(paused.availableFarmUnits>E.fieldWork(approved,p,true).availableFarmUnits)
  const hold=structuredClone(s)
  hold.granary.resaleQuotaAvailableJin=123
  const purchase=E.approveAssemblyPlan(hold,{...p,buyResaleGrainJin:50000},true)
  assert.equal(purchase.granary.edibleGrainJin-hold.granary.edibleGrainJin,123)
  verify(purchase)
  const limited=opening()
  E.receiveCash(limited.accounts,6.8)
  verify(limited)
  assert.equal(E.buyGrain(limited,200),200)
  verify(limited)
  assert.deepEqual([limited.accounts.pendingDistributionCashYuan,limited.accounts.productionFeeFundYuan,
    limited.accounts.incomeDistributionYuan],[0,1493.2,14293.6])
  E.buyGrain(limited,80000)
  verify(limited)
  assert.equal(E.buyGrain(limited,1),0)
  assert.equal(limited.accounts.publicAccumulationYuan,800)
  assert.equal(limited.accounts.publicWelfareYuan,300)
  assert(limited.accounts.cashYuan>=1100&&limited.accounts.cashYuan<1100.07)
  const event=structuredClone(MVP_EVENTS[0])
  event.choices=[{id:'mixed',label:'拨款',hint:'按实数支用',outcomeText:'已按账拨付。',
    effect:{cashDeltaYuan:-1800,publicAccumulationDelta:-120,publicWelfareDelta:-90,trustDelta:10}}]
  const mixed=opening()
  E.receiveCash(mixed.accounts,20)
  verify(mixed)
  const result=resolve({...mixed,phase:'event_modal',activeEvent:event,trust:98},0)
  assert.deepEqual(result.lastEventFeedback!.deltas,{cashDeltaYuan:-1730,trustDelta:2})
  assert.deepEqual([result.accounts.cashYuan,result.accounts.publicAccumulationYuan,
    result.accounts.publicWelfareYuan,result.accounts.productionFeeFundYuan,result.accounts.pendingDistributionCashYuan],
    [890,680,210,0,0])
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.01}).balanced,false)
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.02}).balanced,false)

  // V13: Machinery separation & sup_bulk_fertilizer_cement split deduction
  {
    const mState=opening()
    mState.year=1975
    mState.industrialEra=3
    mState.act=4
    mState.nodes.slot_industry.level=2
    mState.machinery.permits={pump:2,electricMill:1,fertilizer:2,tractor:2,cement:2}
    // Add accumulation cash for testing medium tractor + electric pump + bulk combo
    mState.accounts.cashYuan=E.round(mState.accounts.cashYuan+12000)
    mState.accounts.publicAccumulationYuan=E.round(mState.accounts.publicAccumulationYuan+12000)
    verify(mState)

    const beforeCap=E.fieldWork(mState,mState.currentPlan,false).availableFarmUnits
    const withMed=E.purchaseSupplyItem(mState,'sup_medium_tractor')
    verify(withMed)
    assert.equal(withMed.machinery.mediumTractors,1)
    assert.equal(withMed.machinery.handTractors,0)
    assert(E.fieldWork(withMed,withMed.currentPlan,false).availableFarmUnits>beforeCap)

    const withElec=E.purchaseSupplyItem(withMed,'sup_electric_pump')
    verify(withElec)
    assert.equal(withElec.machinery.electricPumps,1)
    assert.equal(withElec.machinery.dieselPumps,0)

    const accBefore=withElec.accounts.publicAccumulationYuan
    const genBefore=E.round(withElec.accounts.productionFeeFundYuan+withElec.accounts.pendingDistributionCashYuan)
    const withBulk=E.purchaseSupplyItem(withElec,'sup_bulk_fertilizer_cement')
    verify(withBulk)
    assert.equal(withBulk.accounts.publicAccumulationYuan,E.round(accBefore-180))
    assert.equal(E.round(withBulk.accounts.productionFeeFundYuan+withBulk.accounts.pendingDistributionCashYuan),E.round(genBefore-500))
    assert.equal(withBulk.machinery.cementStockTons,1)
    assert.equal(withBulk.machinery.fertilizerStockTons,5)
    assert.equal(withBulk.cementBookValue,180)
    assert.equal(withBulk.fertilizerBookValue,500)

    // Verify rejection when general cash < 500 even if accumulation >= 680
    const lowGen=structuredClone(withElec)
    const drain=lowGen.accounts.productionFeeFundYuan-400
    E.spendGeneralCash(lowGen.accounts,drain,false)
    verify(lowGen)
    assert.equal(E.purchaseSupplyItem(lowGen,'sup_bulk_fertilizer_cement'),lowGen)

    // Verify buildFinalAssemblySpecialEvent acknowledges mediumTractors in Ahe's beat
    const finalEvWithMed=buildFinalAssemblySpecialEvent(withBulk)
    assert.equal(finalEvWithMed.id,'v13_final_1983_mass_assembly')
    assert.equal(finalEvWithMed.dialogueBeats?.length,15)
    assert(finalEvWithMed.dialogueBeats![11].text.includes('中型轮式拖拉机'),'Ahe beat should acknowledge mediumTractors')
  }

  // V13: Portrait aging priority (year strictly before mood) & PNG existence on disk
  {
    const checkPng=(url:string)=>{
      const png=readFileSync(new URL('../public'+url,import.meta.url))
      assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',url)
    }
    const moCases:[number,string|undefined,string|undefined,string][]=[
      [1957,undefined,undefined,'/assets/portraits/mo_youcheng.png'],
      [1957,'slam',undefined,'/assets/portraits/mo_youcheng_stern.png'],
      [1957,undefined,'/assets/portraits/mo_youcheng_stern.png','/assets/portraits/mo_youcheng_stern.png'],
      [1966,undefined,undefined,'/assets/portraits/mo_youcheng_1966.png'],
      [1966,'slam',undefined,'/assets/portraits/mo_youcheng_1966_stern.png'],
      [1966,'angry','/assets/portraits/mo_youcheng_stern.png','/assets/portraits/mo_youcheng_1966_stern.png'],
      [1979,undefined,undefined,'/assets/portraits/mo_youcheng_elder.png'],
      [1979,'slam',undefined,'/assets/portraits/mo_youcheng_elder_stern.png'],
      [1983,'slam','/assets/portraits/mo_youcheng_stern.png','/assets/portraits/mo_youcheng_elder_stern.png'],
    ]
    for(const [year,mood,fallbackPortrait,expected] of moCases){
      const got=resolveCharacterPortrait('mo_youcheng',{year,mood,fallbackPortrait})
      assert.equal(got,expected,`mo_youcheng ${year} ${mood} ${fallbackPortrait}`)
      checkPng(got)
    }
    const elderChars:[string,string,string|undefined][]=[
      ['qin_guoxing','/assets/portraits/qin_guoxing_elder.png',undefined],
      ['liang_chunlian','/assets/portraits/barefoot_doctor_lian_elder.png',undefined],
      ['huang_yuezhen','/assets/portraits/huang_yuezhen_elder.png',undefined],
      ['wei_shugen','/assets/portraits/wei_shugen_elder.png',undefined],
      ['lu_guilan','/assets/portraits/lu_guilan_elder.png',undefined],
      ['pan_shoushan','/assets/portraits/pan_shoushan_elder.png','angry'],
      ['meng_qingyun','/assets/portraits/meng_qingyun_elder.png',undefined],
      ['lu_mingde','/assets/portraits/lu_mingde_elder.png','sweat'],
    ]
    for(const year of [1979,1983]){
      for(const [id,expected,mood] of elderChars){
        const got=resolveCharacterPortrait(id,{year,mood})
        assert.equal(got,expected,`${id} @ ${year} mood=${mood}`)
        checkPng(got)
      }
    }
    for(const scene of [
      '/assets/scenes/event_v13_1980_contract_debate.png',
      '/assets/scenes/event_v13_1982_eve_assembly.png',
      '/assets/scenes/event_v13_1983_final_assembly.png',
    ]) checkPng(scene)

    // V13: 1979-1982 broadcasts must not prematurely reference 承包户 or 春耕丈量
    for(const year of [1979,1980,1981,1982]){
      for(const season of ['spring','summer','autumn','winter'] as const){
        for(const weatherState of ['clear','monsoon_rain','spring_drought'] as const){
          const term=E.getSolarTermForYearSeason(year,season,2)
          const txt=getWeatherAwareBroadcast({
            year,season,solarTermIndex:term.index,weatherState,
            political:E.politicalAt(term.index,{}),storyFlags:{},
          })
          assert(!/各承包户|春耕丈量|按契约过秤/.test(txt),`Premature contracting broadcast at ${year} ${season} ${weatherState}: ${txt}`)
        }
      }
    }
    // V13 Stage 4: concise Chinese archival codes (no raw underscore enums)
    for(const [id, code] of [['twelve_articles','十二条'],['lin_biao_briefing','九一三'],['mourning_edict','国丧告']] as const){
      const card=INITIAL_EVIDENCE_CARDS.find(c=>c.id===id)
      assert(card,'Missing evidence card '+id)
      assert.equal(card.code,code,`${id} code`)
      assert(!card.code.includes('_'),`${id} code contains underscore: ${card.code}`)
    }
    // V13 Stage 4: Cut 3 welfare voices include Liang Chunlian (3 voices total, aged portrait)
    assert.equal(ACT5_CUT3_WELFARE_DIRECTIVES.voices.length,3)
    assert.equal(ACT5_CUT3_WELFARE_DIRECTIVES.voices[1].speakerName,'梁春莲')
    assert.equal(ACT5_CUT3_WELFARE_DIRECTIVES.voices[1].portrait,'/assets/portraits/barefoot_doctor_lian_elder.png')

    // V13 Stage 4: mediumTractors=1, handTractors=0 spawns live map tractors
    {
      const gSpring=structuredClone(s)
      gSpring.industrialEra=3; gSpring.season='spring'; gSpring.weatherState='clear'
      gSpring.machinery.handTractors=0; gSpring.machinery.mediumTractors=1
      gSpring.disposalAct5.landSplitSigned=false
      assert(createVillage(gSpring).agents.some(a=>a.role==='tractor'),'mediumTractors=1 should spawn spring plowing tractor')

      const gAutumn=structuredClone(s)
      gAutumn.industrialEra=3; gAutumn.season='autumn'; gAutumn.weatherState='clear'
      gAutumn.machinery.handTractors=0; gAutumn.machinery.mediumTractors=1
      gAutumn.disposalAct5.landSplitSigned=false
      assert(createVillage(gAutumn).agents.some(a=>a.role==='tractor'),'mediumTractors=1 should spawn autumn hauling tractor')
    }

    // V13 Stage 4: sell_divide after Lv3 factory + tractors + electricMill preserves sold metadata & truthful dialogue/epilogues
    {
      const gSell=structuredClone(s)
      gSell.phase='act5_disposal'; gSell.year=1983; gSell.season='spring'
      gSell.disposalAct5.activated=true
      gSell.nodes.slot_industry.level=3
      gSell.industrialBookValue=3000
      gSell.accounts.fixedAssetsYuan=E.round(gSell.accounts.fixedAssetsYuan+3000)
      gSell.accounts.fixedFundYuan=E.round(gSell.accounts.fixedFundYuan+3000)
      gSell.machinery.handTractors=1
      gSell.machinery.electricMill=true
      const c1=E.executeAct5Cut1LandSplit(gSell)
      const c2=E.executeAct5Cut2FactoryDisposal(c1,'sell_divide')
      assert.equal(c2.disposalAct5.soldIndustryLevel,3)
      assert.equal(c2.disposalAct5.soldHadTractors,true)
      assert.equal(c2.disposalAct5.soldHadElectricMill,true)
      const c3=E.executeAct5Cut3WelfareDirectives(c2,{fiveGuarantee:'household_levy',medicalStation:'private_clinic',reservoirDredging:'water_fee'})
      const finalEv=buildFinalAssemblySpecialEvent(c3)
      const beat11=finalEv.dialogueBeats![10].text
      const beat12=finalEv.dialogueBeats![11].text
      assert(beat11.includes('折价分款到户') && !beat11.includes('没来得及办起'),'Beat 11 after Lv3 sell_divide: '+beat11)
      assert(beat12.includes('折卖分款'),'Beat 12 after tractor sell_divide: '+beat12)
      const soldEpilogues=buildCharacterEpilogues(c3)
      assert(soldEpilogues.find(p=>p.id==='qin_guoxing')!.biography.includes('折价分款'),'qin_guoxing sold epilogue')
      assert(soldEpilogues.find(p=>p.id==='ahe')!.biography.includes('折卖分款'),'ahe sold epilogue')
      assert(soldEpilogues.find(p=>p.id==='mo_xiuying')!.biography.includes('电碾磨房按协议折卖'),'mo_xiuying sold electricMill epilogue')
    }
  }
}

boundaries()
for(const term of MVP_SOLAR_TERMS)assert.deepEqual(getSolarTerm(term.index),term)
assert(INITIAL_EVIDENCE_CARDS.length>=24)
for(const id of ['twelve_articles','lin_biao_briefing','mourning_edict'])
  assert(INITIAL_EVIDENCE_CARDS.some(c=>c.id===id),'Missing evidence card '+id)
assert.equal(RED_HEADER_DOCS.length,28)
const festivalsAll=[...V7_FESTIVAL_EVENTS,...V12_NEW_FESTIVAL_EVENTS]
const ALL_EVENTS=[...MVP_EVENTS,...CAMPAIGN_EVENTS,...V7_POLITICAL_EVENTS,...festivalsAll,...V7_DAILY_EVENTS,
  ...V10_DAILY_AND_ERA_EVENTS,...V10_CULTURAL_REV_EVENTS,V12_MOURNING_MEMORIAL_EVENT,...V12_NIGHT_MASS_DEBATES,
  ...V12_LIU_DENG_AND_ERA_EVENTS,...V13_REFORM_TRANSITION_EVENTS,...V13_MASS_MEETINGS]
assert.deepEqual([V12_NIGHT_MASS_DEBATES.length,V12_LIU_DENG_AND_ERA_EVENTS.length,V13_REFORM_TRANSITION_EVENTS.length,V13_MASS_MEETINGS.length],[5,9,2,2])
for(const e of V7_FESTIVAL_EVENTS)assert([13,14].includes(e.dialogueBeats!.length),e.id)
assert.equal(new Set(ALL_EVENTS.map(e=>e.triggerSolarTermIndex)).size,ALL_EVENTS.length,'Duplicate event triggerSolarTermIndex!')
console.log(ALL_EVENTS.length,'个事件，节气冲突 0')
for(const event of ALL_EVENTS){
  const banner=resolveEventSceneBanner(event,{...getSolarTerm(event.triggerSolarTermIndex),weatherState:'clear'})
  const expected=event.festivalType==='national_day_cinema'?'cinema_night_1975':
    event.festivalType==='mid_autumn_harvest'?'v12_mid_autumn':event.festivalType?'v12_'+event.festivalType:
    event.id==='v13_mass_1980_contract_pilot'?'v13_1980_contract_debate':
    event.id==='v13_mass_1982_split_eve'?'v13_1982_eve_assembly':
    event.id.startsWith('v12_mass_')?'v12_night_debate':event.id.startsWith('v12_ld_')?'v12_liu_deng_wall':
    event.id.endsWith('_pig_farm')&&event.id.startsWith('v12_')?'v12_pig_farm':
    ['v7_pol_1976_mao_passing',V12_MOURNING_MEMORIAL_EVENT.id].includes(event.id)?'mourning_1976':null
  if(expected)assert.equal(banner,'/assets/scenes/event_'+expected+'.png',event.id)
  for(const choice of event.choices)assert(!/史实注|木桶效应|时代锁|代价：|收获：|证据卡|MVP|系统机制|空槽|空坪|预留地|防微操/.test(choice.label+choice.hint),event.id)
}
for(let year=1957;year<=1983;year++){
  for(const season of ['spring','summer','autumn','winter'] as const){
    for(let step=0;step<6;step++){
      const t=E.getSolarTermForYearSeason(year,season,step)
      assert.equal(t.year,year+Number(season==='winter'&&step>=4))
      assert.equal(t.season,season)
      assert.equal(t.seasonStep,step)
      assert(t.day>0&&t.day<=31)
    }
  }
}
function campaign(strategy:0|1|2){
  const ambitious=strategy===0,reckless=strategy===2
  const projects:(MapNodeId|null)[]=ambitious?
    ['slot_education','water_reservoir','team3_terrace','water_canal','slot_industry','slot_medical','hq_granary',
     'team2_slope',null,'team1_valley','slot_militia','slot_industry','water_reservoir','slot_education','slot_medical','team3_terrace',
     'team4_forestry',null,null,'team2_slope','slot_militia','slot_industry','water_reservoir','water_canal','slot_education',
     null,null,null,null,null,null]:
    reckless?['slot_industry']:['hq_granary','water_reservoir','water_canal','team3_terrace','slot_medical','slot_education',
    'team2_slope','team1_valley',null,'team4_forestry','slot_militia','water_reservoir','slot_medical','slot_education','team3_terrace','slot_industry']
  let s=opening(),steps=0,operations=0,debates=0,seasons=0,gaps=0
  const chapters=new Set<number>(),built:string[]=[]
  const apply=(next:GameState)=>{
    assert.notEqual(next===s,true,'操作未生效 '+[s.year,s.season,s.phase,s.solarTermIndex,new Error().stack?.split('\n')[2]])
    s=next
    operations++
    verify(s)
    assert(s.evidenceBag.every(c=>!c.unlocked||c.earliestValidYear<=s.year))
    assert.equal(s.accounts.inventoryValueYuan>=s.materialBookValue,true)
    assert(operations<950)
  }
  const climates=new Set<string>()
  const festivals=new Set<string>()
  const seasonCards=new Set<string>()
  const laterChecks:Record<string,[string,string,string]>={
    debate_1968_seven_three:['summer','held','limited_patrol'],
    debate_1971_lin_biao:['autumn','pragmatic','extended_meetings'],
    debate_1976_post_gang:['autumn','pragmatic','deferred_review'],
    debate_1979_reform_road:['spring','steady','limited_trial'],
  }
  const timeline:string[]=[]
  const spring1983Events:string[]=[]
  let finalAssemblyTriggered=false
  let verified1965Rollover=false
  let sawDoc1980=false, sawDoc1982=false
  const mourners=()=>createVillage(s).agents.filter(a=>a.role==='mourner').length
  while(s.phase!=='final_archive'){
    if(s.political?.climate)climates.add(s.political.climate)
    if(s.phase!=='event_modal'&&s.phase!=='festival_scene'){
      assert.equal(s.activeFestival,null)
      assert.equal(s.timeOfDay,'day')
    }
    switch(s.phase){
      case 'assembly':{
        seasonCards.clear()
        for(const card of s.evidenceBag)if(card.unlocked&&card.earliestValidYear<=s.year)seasonCards.add(card.id)
        chapters.add(s.campaignChapterIndex)
        assert.equal(s.solarTermIndex,E.featuredSeasons[seasons].index+(seasons?0:2))
        seasons++
        if(s.yearCarryoverReport){
          gaps++
          assert.equal(s.yearCarryoverReport.summaryLines.length,(s.solarTermIndex-E.featuredSeasons[seasons-2].index)/6-1)
        }
        if(s.year===1957)assert.equal(E.purchaseSupplyItem(s,'hand_tractor'),s)
        if(s.year===1959){
          if(s.season==='summer')apply(E.setCanteenPolicy(s,ambitious?'melon_veg_sub':'ration_ticket'))
          if(s.season==='autumn'&&!reckless)apply(E.setYieldReportMode(s,'conceal_ration'))
        }
        if(s.year===1962){
          const cash=s.accounts.cashYuan
          apply(E.executeSixtyArticlesReform(s))
          assert.equal(s.accounts.cashYuan,E.round(cash+360))
          assert.equal(E.executeSixtyArticlesReform(s),s)
        }
        if(s.year===1964&&s.season==='spring'){
          const mill=E.purchaseSupplyItem(s,'electric_mill')
          verify(mill)
          assert.equal(mill.population.waterMillFreedWomen,150)
          assert.equal(mill.machinery.permits.electricMill,0)
          assert.equal(E.purchaseSupplyItem(mill,'electric_mill'),mill)
          assert.equal(s.machinery.electricMill,false)
          const pump=E.purchaseSupplyItem(s,'diesel_pump')
          verify(pump)
          assert.equal(pump.machinery.dieselPumps,1)
          assert.equal(E.purchaseSupplyItem(pump,'diesel_pump'),pump)
        }
        if(s.year===1965){
          // Verify P0 fix: 1965_winter rolling over into year===1966 season_summary can still complete Four Cleanups!
          if(ambitious&&!verified1965Rollover){
            let probe=structuredClone(s)
            const probePlan=E.getDefaultSeasonalPlan(probe)
            for(const f of E.evaluateAssemblyPreview(probe,probePlan).factions){
              if(E.evaluateAssemblyPreview(probe,probePlan).canPassLegally)break
              probe=E.persuadeFaction(probe,f.id)
            }
            probe=E.approveAssemblyPlan(probe,probePlan)
            while(probe.phase!=='season_summary'){
              if(probe.phase==='season_running')probe=E.stepSolarTerm(probe)
              else if(probe.phase==='event_modal')probe=E.resolveEventChoice(probe,probe.activeEvent!.choices[0].id)
              else throw Error('Unexpected probe phase '+probe.phase)
            }
            assert.equal(probe.year,1966)
            assert(probe.fourCleanups.triggered&&!probe.fourCleanups.completed)
            assert.equal(E.continueFromSeasonSummary(probe),probe,'Must block until Four Cleanups completed')
            probe=E.executeFourCleanupsAudit(probe,true)
            verify(probe)
            assert(probe.fourCleanups.completed)
            const afterRollover=E.continueFromSeasonSummary(probe)
            assert.notEqual(afterRollover,probe)
            verified1965Rollover=true
          }
          apply(E.executeFourCleanupsAudit(s,!reckless))
        }
        if(s.act===3||s.act===4)if(!reckless)apply(E.holdZhugeliangMeeting(s))
        if(s.year===1968&&s.season==='winter'&&reckless)apply(E.advanceYouthAction(s,'direct_promote'))
        if(s.year===1969&&!reckless)apply(E.advanceYouthAction(s,'assign_posts'))
        if(s.year===1971&&s.season==='spring'&&!reckless)apply(E.adoptDwarfCultivarAndBaseFert(s))
        if(s.year===1971&&s.season==='spring'&&ambitious){
          const capacity=E.fieldWork(s,s.currentPlan,false).availableFarmUnits
          apply(E.purchaseSupplyItem(s,'hand_tractor'))
          assert(E.fieldWork(s,s.currentPlan,false).availableFarmUnits>capacity)
          assert.equal(E.purchaseSupplyItem(s,'hand_tractor'),s)
          apply(E.purchaseSupplyItem(s,'sup_bulk_fertilizer_cement'))
        }
        if(s.year===1976&&s.season==='autumn'&&ambitious)apply(E.purchaseSupplyItem(s,'sup_hand_tractor'))
        const plan=E.getDefaultSeasonalPlan(s)
        if(s.act>=2)plan.laborSystem=strategy===1?'dazhai':reckless?'fixed_eval':'quota'
        plan.activeProjectNodeId=projects[seasons-1]??null
        for(const f of E.evaluateAssemblyPreview(s,plan).factions){
          if(E.evaluateAssemblyPreview(s,plan).canPassLegally)break
          apply(E.persuadeFaction(s,f.id))
        }
        assert(E.evaluateAssemblyPreview(s,plan).canPassLegally,JSON.stringify([s.year,s.season,s.morale,s.trust,s.population.fatigue]))
        apply(E.approveAssemblyPlan(s,plan))
        if(plan.activeProjectNodeId)assert(s.nodes[plan.activeProjectNodeId].underConstruction,JSON.stringify([s.year,plan.activeProjectNodeId,s.population.literacyRate,s.accounts.publicAccumulationYuan]))
        if(s.year===1963&&ambitious)for(const id of ['trial_work','quality_inspection','democratic_pairing','streamline_admin'] as const){
          apply(E.applyQuotaPatch(s,id))
          assert.equal(E.applyQuotaPatch(s,id),s)
        }
        break
      }
      case 'season_running':{
        if(s.youth.arrived&&!s.youth.transformed&&s.youth.integrationProgress<100)apply(E.advanceYouthAction(s,'field_integration'))
        if(strategy===1&&s.currentPlan.laborSystem==='dazhai'&&s.cadreTrack.cadreFieldLaborDaysThisSeason&&s.dazhaiCycle!=='yearly')
          apply(E.tuneDazhaiReviewCycle(s,E.cycles[E.cycles.indexOf(s.dazhaiCycle)+1]))
        const old=s
        if(s.year===1976&&s.season==='autumn'){
          const term=getSolarTerm(s.solarTermIndex)
          if(term.seasonStep===2||s.storyFlags.mao_memorial_1976_completed){
            assert.equal(s.political?.halfMastMourning,false)
            assert.equal(mourners(),0)
            timeline.push(term.dateLabel)
          }
        }
        apply(E.stepSolarTerm(s))
        for(const n of Object.values(s.nodes))if(n.level>old.nodes[n.id].level)built.push(n.name)
        if(s.activeEvent?.id!==V12_MOURNING_MEMORIAL_EVENT.id)steps++
        break
      }
      case 'event_modal':{
        const event=s.activeEvent!,choices=event.choices
        if(event.id==='v13_mass_1980_contract_pilot'){
          const readPrior=RED_HEADER_DOCS.filter(d=>d.triggerDate<19800928).map(d=>d.id)
          assert.equal(findNextPendingRedHeaderDoc({...s,readRedHeaderDocIds:readPrior}),'doc_1980_doc75')
          sawDoc1980=true
        }
        if(event.id==='v13_era_1982_neighbor_canal_warning'){
          const readPrior=RED_HEADER_DOCS.filter(d=>d.triggerDate<19820810).map(d=>d.id)
          assert.equal(findNextPendingRedHeaderDoc({...s,readRedHeaderDocIds:readPrior}),'doc_1982_no1_doc')
          sawDoc1982=true
        }
        if(s.year===1983&&s.season==='spring'&&event.id!=='v13_final_1983_mass_assembly'){
          assert(s.storyFlags.debate_1983_contract,'1983 spring debate must precede '+event.id)
          spring1983Events.push(event.id)
        }
        if(event.id==='v13_final_1983_mass_assembly'){
          finalAssemblyTriggered=true
          assert.equal(s.timeOfDay,'dusk')
          assert.equal(event.dialogueBeats?.length,15)
          assert.deepEqual(event.choices.map(c=>c.id),['unified_collective','split_household'])
          assert.equal(resolveEventSceneBanner(event,{...getSolarTerm(s.solarTermIndex),weatherState:'clear'}),'/assets/scenes/event_v13_1983_final_assembly.png')
          const voteId=ambitious?'unified_collective':'split_household'
          apply(E.resolveEventChoice(s,voteId))
          assert.equal(s.phase,'final_archive')
          assert.equal(s.lastEventFeedback?.eventId,'v13_final_1983_mass_assembly')
          assert.equal(s.lastEventFeedback?.timeOfDay,'dusk')
          break
        }
        if(event.id==='v7_pol_1976_mao_passing'){
          assert.equal(s.solarTermIndex%6,2)
          assert(s.storyFlags.mao_passing_1976_announced&&s.political?.halfMastMourning)
          assert(mourners()>=6&&mourners()<=9)
          const readRedHeaderDocIds=RED_HEADER_DOCS.filter(d=>d.triggerDate<19760909).map(d=>d.id)
          assert.equal(findNextPendingRedHeaderDoc({...s,readRedHeaderDocIds}),'doc_1976_mao_passing')
          timeline.push(event.dateLabel!)
        }
        if(event.id===V12_MOURNING_MEMORIAL_EVENT.id){
          assert(s.political?.halfMastMourning)
          for(const option of choices)assert.equal(E.resolveEventChoice(s,option.id).phase,'mourning_scene')
          timeline.push(event.dateLabel!)
        }
        const time=E.resolveEventTimeOfDay(event)
        assert.equal(s.timeOfDay,time)
        if(event.id.startsWith('v12_mass_')||event.id.startsWith('v13_mass_'))assert.equal(time,'night')
        if(event.category==='festival'){
          assert.equal(s.activeFestival?.eventId,event.id)
          assert.equal(s.activeFestival?.activeUntilSolarTermIndex,s.solarTermIndex)
          assert.equal(s.activeFestival?.venue,event.festivalVenue)
          assert.equal(time,'night')
          for(const option of choices){
            const scene=E.resolveEventChoice(s,option.id)
            assert.equal(scene.phase,'festival_scene')
            assert.equal(scene.solarTermIndex,s.solarTermIndex)
            assert.equal(scene.activeFestival?.title,option.effect.triggerFestival?.title)
            assert.equal(scene.activeFestival?.herderRelievedByCadre,Boolean(option.effect.triggerFestival?.herderRelievedByCadre))
          }
        }else assert.equal(s.activeFestival,null)
        const choice=reckless&&s.year>=1959?choices.at(-1)!:choices[0]
        apply(E.resolveEventChoice(s,choice.id))
        assert.equal(s.lastEventFeedback?.timeOfDay,time)
        assert.equal(s.lastEventFeedback?.outcomeText,choice.outcomeText)
        break
      }
      case 'mourning_scene':{
        assert.equal(s.solarTermIndex%6,3)
        assert.equal(s.speed,0)
        assert(s.political?.halfMastMourning)
        assert.equal(mourners(),38)
        const saved=E.restoreCampaignSave(JSON.parse(JSON.stringify(s)))
        assert.equal(saved.phase,'mourning_scene')
        assert.deepEqual(saved.activeMourning,s.activeMourning)
        assert.equal(saved.activeMourning?.dateLabel,'1976年9月18日 下午三时')
        assert.equal(E.tickRealtime(saved,60),saved)
        apply(E.endMourningScene(saved))
        assert.equal(s.phase,'season_running')
        assert.equal(s.activeMourning,null)
        assert(s.storyFlags.mao_memorial_1976_completed&&!s.political?.halfMastMourning)
        assert.equal(E.endMourningScene(s),s)
        assert.equal(mourners(),0)
        break
      }
      case 'festival_scene':{
        const festival=s.activeFestival
        assert(festival?.eventId)
        assert.equal(s.activeEvent,null)
        assert.equal(s.speed,0)
        assert.equal(E.tickRealtime(s,600),s)
        assert.equal(festival.activeUntilSolarTermIndex,s.solarTermIndex)
        assert.equal(festival.eventId,s.lastEventFeedback?.eventId)
        assert(s.timeOfDay==='night'||s.timeOfDay==='dusk')
        assert.equal(festival.timeOfDay,s.timeOfDay)
        const river=festival.type==='august_first'
        assert.equal(festival.venue,river?'riverbank':'square')
        if(river)assert.equal(s.timeOfDay,'night')
        assert.equal(festival.famineQuiet,festival.eventId==='v7_fest_1961_famine_spring_festival')
        assert(!festivals.has(festival.eventId))
        festivals.add(festival.eventId)
        const saved=E.restoreCampaignSave(JSON.parse(JSON.stringify(s)))
        assert.deepEqual(saved.activeFestival,festival)
        assert.equal(saved.timeOfDay,s.timeOfDay)
        const legacy=JSON.parse(JSON.stringify(s))
        delete legacy.timeOfDay
        delete legacy.activeFestival.timeOfDay
        delete legacy.activeFestival.venue
        const restored=E.restoreCampaignSave(legacy)
        assert.equal(restored.activeFestival?.venue,festival.venue)
        assert.equal(restored.activeFestival?.timeOfDay,'night')
        legacy.phase='season_running'
        legacy.activeFestival.activeUntilSolarTermIndex++
        const repaired=E.restoreCampaignSave(legacy)
        assert.equal(repaired.activeFestival,null)
        assert.equal(repaired.timeOfDay,'day')
        apply(E.endFestivalScene(s))
        assert.equal(s.activeFestival,null)
        assert.equal(s.timeOfDay,'day')
        assert.equal(E.endFestivalScene(s),s)
        break
      }
      case 'commune_transition':apply(E.confirmCommuneTransition(s));break
      case 'cadre_debate':{
        debates++
        const d=s.debate!
        assert.equal(s.year,Number(d.debateKey.split('_')[1]))
        if(d.debateKey==='debate_1958_leap')checkEvidence(s)
        if(d.debateKey in V12_LATER_DEBATE_BLUEPRINTS){
          const ids=new Set(d.testimonies.flatMap(t=>[...t.validEvidenceIds,...(t.counterAttack?.validFollowupEvidenceIds??[])]))
          assert.equal(s.season,laterChecks[d.debateKey][0])
          const missing=[...ids].filter(id=>!seasonCards.has(id)||!s.evidenceBag.some(c=>c.id===id&&c.unlocked&&c.earliestValidYear<=s.year))
          assert.deepEqual(missing,[],d.debateKey+' 缺证 '+missing.join(','))
        }
        while(s.debate!.stage==='intro')apply(E.advanceDebateIntro(s))
        assert.equal(E.signDebateDecision(s,'truthful_hold'),s)
        for(const [i,t] of d.testimonies.entries()){
          const card=s.evidenceBag.find(c=>c.unlocked&&c.earliestValidYear<=s.year&&t.validEvidenceIds.includes(c.id))
          assert(card,t.id)
          apply(E.selectDebateTestimony(s,i))
          const before=s.debate!.persuasion
          if(t.requiresPressFirst){
            const early=E.presentEvidenceToTestimony(s,card.id)
            assert.equal(early.debate!.authority,92)
            assert.equal(early.debate!.politicalRiskInMeeting,3)
            assert.equal(early.debate!.persuasion,before)
          }
          apply(E.pressCurrentTestimony(s))
          if(t.pressAmendsStatement){
            const amended=s.debate!.testimonies[i].statement
            assert.equal(amended,t.pressAmendsStatement.amendedStatement)
            assert(amended.includes(t.pressAmendsStatement.highlightPhrase),t.id)
          }
          apply(E.presentEvidenceToTestimony(s,card.id))
          assert.equal(s.debate!.lastFeedback.type,'hit')
          if(t.counterAttack){
            const a=t.counterAttack
            assert.equal(s.debate!.testimonies[i].counterStage,'active')
            assert.equal(s.debate!.persuasion,E.clamp(before+Math.ceil(t.persuasionGain*.45)))
            const back=E.selectDebateTestimony(E.selectDebateTestimony(s,(i+1)%d.testimonies.length),i)
            const wrong=E.resolveDebateCounterChoice(back,a.rebuttalChoices.find(c=>!c.correct)!.id)
            assert.equal(wrong.debate!.authority,86)
            assert.equal(wrong.debate!.politicalRiskInMeeting,5)
            assert.equal(wrong.debate!.testimonies[i].counterStage,'active')
            const available=s.evidenceBag.filter(c=>c.unlocked&&c.earliestValidYear<=s.year)
            const bad=available.find(c=>!a.validFollowupEvidenceIds?.includes(c.id))!
            const miss=E.presentEvidenceToTestimony(back,bad.id)
            assert.equal(miss.debate!.authority,90)
            assert.equal(miss.debate!.politicalRiskInMeeting,4)
            const follow=available.find(c=>a.validFollowupEvidenceIds?.includes(c.id))
            if(follow){
              if(wrong.gameOver)assert.equal(wrong.gameOver.code,'political_removal')
              const recovered=E.presentEvidenceToTestimony(wrong.gameOver?back:wrong,follow.id)
              assert(recovered.debate!.testimonies[i].broken)
              assert.equal(recovered.debate!.persuasion,E.clamp(before+t.persuasionGain))
            }
            const answer=a.rebuttalChoices.find(c=>c.correct)!.id
            apply(E.resolveDebateCounterChoice(s,answer))
            assert.equal(E.resolveDebateCounterChoice(s,answer),s)
          }
          assert(s.debate!.testimonies[i].broken)
          assert.equal(s.debate!.persuasion,E.clamp(before+t.persuasionGain))
        }
        assert.equal(s.debate!.stage,'final_sign')
        apply(E.signDebateDecision(s,d.debateKey==='debate_1966_red_guard_office'?(reckless?'partial_inflate':'truthful_hold'):reckless?'staged_reweigh':'truthful_hold'))
        assert(s.storyFlags[d.debateKey])
        if(laterChecks[d.debateKey])assert(s.storyFlags[d.debateKey+'_'+laterChecks[d.debateKey][reckless?2:1]])
        if(d.debateKey==='debate_1966_red_guard_office'){
          assert.equal(s.phase,'autumn_ledger')
          assert.equal(s.political?.cadreStanding,reckless?'sidelined':'active')
        }
        if(s.year===1959)assert.equal(s.phase,'autumn_ledger')
        if(s.year===1962)assert(s.storyFlags.sixty_debate_settled&&String(s.phase)==='season_summary')
        if(s.year===1983){
          assert.equal(s.solarTermIndex%6,2,'1983 debate signed at step 1 should advance to step 2 (惊蛰)')
          assert.equal(s.storyFlags.contract_debate_consensus,!reckless)
          assert.equal(s.phase,'season_running')
          assert.equal(s.disposalAct5.activated,false)
        }
        if(d.debateKey==='debate_1967_spring_plow'){
          const verdict={embezzler:'repay',veteran_captain:'reinstate',clan_frameup:'exonerate',antiViolenceEnforced:true} as const
          assert.equal(E.executeMassVerdict(s,{...verdict,antiViolenceEnforced:false}).gameOver?.code,'violence_chaos')
          apply(E.executeMassVerdict(s,verdict))
          assert.equal(E.executeMassVerdict(s,verdict),s)
        }
        break
      }
      case 'season_summary':apply(E.continueFromSeasonSummary(s));break
      case 'autumn_ledger':{
        const plan=E.getDefaultAutumnSettlementPlan(s)
        plan.accumulationRate=ambitious?.08:reckless?.01:.045
        plan.basicRationRatio=reckless?.7:.9
        if(reckless)plan.auditChoice='partial_writeoff'
        const expected=E.previewAutumnSettlement(s,plan)
        apply(E.executeAutumnSettlement(s,plan))
        assert.deepEqual(s.lastAutumnReport,expected)
        break
      }
      case 'act5_disposal':{
        assert.equal(E.executeAct5Cut4FinalAssembly(s,'split_household'),s)
        const hadTractorsBeforeCut1=(s.machinery.handTractors+(s.machinery.mediumTractors??0))>0
        apply(E.executeAct5Cut1LandSplit(s))
        assert.equal(Boolean(s.storyFlags.tractors_withdrawn),hadTractorsBeforeCut1)
        assert.equal(E.executeAct5Cut1LandSplit(s),s)
        if(reckless){
          assert.equal(E.executeAct5Cut2FactoryDisposal(s,'keep_collective'),s)
          const contracted=E.executeAct5Cut2FactoryDisposal(s,'contract_director')
          verify(contracted)
          const signed=E.executeAct5Cut3WelfareDirectives(contracted,{fiveGuarantee:'stop_support',medicalStation:'dissolve',reservoirDredging:'unmaintained'})
          verify(signed)
          assert.equal(signed.phase,'event_modal')
          assert.equal(signed.activeEvent?.id,'v13_final_1983_mass_assembly')
          const branch=E.resolveEventChoice(signed,'split_household')
          verify(branch)
          assert.equal(branch.disposalAct5.endingId,'hollow_factory_privatized')
        }
        const before=s
        apply(E.executeAct5Cut2FactoryDisposal(s,ambitious?'keep_collective':reckless?'sell_divide':'contract_director'))
        if(reckless){
          assert(s.disposalAct5.distributedYuan!>0)
          assert.equal(s.accounts.cashYuan,before.accounts.cashYuan)
          assert.equal(s.accounts.fixedAssetsYuan,E.round(before.accounts.fixedAssetsYuan-before.industrialBookValue))
        }
        apply(E.executeAct5Cut3WelfareDirectives(s,{fiveGuarantee:reckless?'stop_support':'household_levy',
          medicalStation:reckless?'dissolve':'private_clinic',reservoirDredging:reckless?'unmaintained':'water_fee'}))
        assert.equal(s.accounts.publicWelfareYuan,0)
        assert.equal(s.phase,'event_modal')
        assert.equal(s.activeEvent?.id,'v13_final_1983_mass_assembly')
        break
      }
      default:throw Error(s.phase)
    }
  }
  assert.equal(chapters.size,27)
  assert(sawDoc1980&&sawDoc1982,'Missing 1980/1982 V13 red header doc trigger checks')
  assert.deepEqual(spring1983Events,['meeting_613','v7_daily_1983_banyan_farewell','meeting_615','v10_b24_walking_canal_26_years'])
  assert(finalAssemblyTriggered,'v13_final_1983_mass_assembly was not triggered')
  if(ambitious)assert(verified1965Rollover,'1965 rollover probe did not run')
  for(const id of ['twelve_articles','lin_biao_briefing','mourning_edict'])
    assert(s.evidenceBag.some(c=>c.id===id&&c.unlocked),'Evidence not unlocked: '+id)
  assert.deepEqual(timeline,['1976年9月7日','1976年9月9日','1976年9月18日','1976年9月23日','1976年10月8日','1976年10月23日'])
  console.log(timeline.join(' → '),'追悼 38 人，礼毕 0 人')
  assert.equal(steps,E.featuredSeasons.length*6-2)
  assert.equal(debates,12)
  for(const key of Object.keys(V12_LATER_DEBATE_BLUEPRINTS))assert(s.storyFlags[key],key)
  assert.equal(seasons,33)
  assert.equal(s.year,1983)
  assert.equal(s.triggeredEventIds.length,ALL_EVENTS.length)
  assert.equal(s.campaignChapterIndex,26)
  for(const c of ['red_guard_storm','lin_biao_shock','criticize_tail','national_mourning','post_gang_turn'])
    assert(climates.has(c),'Missing climate '+c)
  assert.deepEqual(new Set(s.triggeredEventIds),new Set(ALL_EVENTS.map(e=>e.id)))
  assert.equal(festivals.size,8)
  assert.deepEqual(festivals,new Set(festivalsAll.map(event=>event.id)))
  assert.equal(E.executeAct5Cut4FinalAssembly(s,'split_household'),s)
  assert(s.fourCleanups.completed&&s.massVerdictCompleted&&s.youth.transformed)
  assert.equal(s.fourCleanups.penaltiesApplied.length>0,reckless)
  if(ambitious)assert(s.machinery.handTractors>=2&&s.population.waterMillFreedWomen===150)
  assert.deepEqual(E.restoreCampaignSave(JSON.parse(JSON.stringify(s))),s)
  const d=s.disposalAct5
  assert(Object.values(d.legacyDimensions!).every(v=>v>=0&&v<=100))
  console.log(['激进水利工业派','稳健保粮集体派','短视折卖失衡派'][strategy],{steps,seasons,operations,gaps,debates,built:built.length,
    festivals:festivals.size,cash:s.accounts.cashYuan,trust:s.trust,ending:d.endingId,...d.legacyDimensions})
  assert.equal(d.endingId,['unified_township_enterprise','sturdy_water_migration','fragmented_decline'][strategy])
  verify(s)
  const people=buildCharacterEpilogues(s), years=buildTwentySixYearChronicle(s)
  assert.equal(people.length,16)
  assert.equal(new Set(people.map(p=>p.id)).size,16)
  const forbiddenYoung=/^\/assets\/portraits\/(mo_youcheng|liang_fusheng|qin_dequan|huang_yuezhen|huang_aman|mo_xiuying|wei_shugen|lu_guilan|pan_shoushan|meng_qingyun|barefoot_doctor_lian|qin_guoxing|herdboy_xiaohe|ahe_youth|chen_zhiqing|lu_mingde_stern|lu_mingde_confident|lu_mingde_sweat)\.png$/
  for(const person of people){
    assert(person.fateTag.trim() && person.biography.trim())
    assert.match(person.portrait,/^\/assets\/portraits\/[\w-]+\.png$/)
    assert(!forbiddenYoung.test(person.portrait),`Young portrait leaked in epilogue ${person.id}: ${person.portrait}`)
    assert.equal(
      person.portrait,
      resolveCharacterPortrait(person.id,{year:1983,climate:'reform_transition',fallbackPortrait:person.portrait}),
      `Portrait mismatch for ${person.id}`,
    )
    const png=readFileSync(new URL('../public'+person.portrait,import.meta.url))
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',person.portrait)
  }
  assert(years.length>=12 && years.every(y=>y.decisionNote.trim()))
  assert.equal(years[0].yearLabel,'1957秋')
  assert.equal(years[years.length-1].yearLabel,'1983春')
  assert(years.every((y,i)=>!i || parseInt(y.yearLabel)>parseInt(years[i-1].yearLabel)))
  console.log('列传及画像',people.length,'大事记',years.length)
  return {ending:d.endingId,people,years}
}
const routes=[campaign(0),campaign(1),campaign(2)]
assert.equal(new Set(routes.map(r=>r.ending)).size,3)
for(const [i,a] of routes.entries()) for(const [j,b] of routes.entries()){
  if(j<=i) continue
  const fates=a.people.filter(p=>b.people.some(q=>p.id===q.id && p.fateTag!==q.fateTag && p.biography!==q.biography))
  const notes=a.years.filter(y=>b.years.some(z=>y.yearLabel===z.yearLabel && y.decisionNote!==z.decisionNote))
  assert(fates.length && notes.length,'路线间须有不同的人物归宿和大事记')
  console.log(`路线 ${i+1}/${j+1}：归宿不同 ${fates.length} 篇，记事不同 ${notes.length} 条`)
}
console.log('三局封账，现金差额 0.00 元，七账差额 0.00 元。')
