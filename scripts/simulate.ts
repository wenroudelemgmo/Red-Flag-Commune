import assert from 'node:assert/strict'
import * as E from '../src/engine'
import { DEBATE_1958_FINAL_DECISIONS, MVP_EVENTS, getNextBlueprint, createDebate1958Session, getSolarTerm } from '../src/data'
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
  assert.equal(E.tickRealtime(forced,30).solarTermIndex,3)
  assert.equal(E.tickRealtime({...forced,speed:2},15).solarTermIndex,3)
  assert.equal(E.stepSolarTerm({...forced,politicalRisk:100}).gameOver?.code,'political_removal')
  assert.equal(E.stepSolarTerm({...forced,accounts:{...forced.accounts,illegalReserveUsed:true}}).gameOver?.code,'audit_collapse')
  const noFood=structuredClone(forced)
  noFood.solarTermIndex=11
  noFood.season='winter'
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
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.01}).balanced,true)
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.02}).balanced,false)
}
function run(bold:boolean) {
  let s=opening(),steps=0
  const rows=[],projects:string[]=[]
  const targets:(MapNodeId|null)[]=bold?['slot_education','water_reservoir','team3_terrace','water_canal']:[null,'hq_granary',null,null]
  for(let season=0;season<4;season++){
    assert.equal(s.phase,'assembly')
    const p=E.getDefaultSeasonalPlan(s)
    p.activeProjectNodeId=targets[season]
    if(bold) Object.assign(p,{workIntensity:'rush',farmingRatio:season===1?24:62,hydraulicRatio:season===1?55:20,
      sidelineRatio:season===1?16:13,reservePoolRatio:5})
    else p.buyResaleGrainJin=season===0?4000:20000
    for(const f of E.evaluateAssemblyPreview(s,p).factions){
      if(E.evaluateAssemblyPreview(s,p).canPassLegally) break
      s=E.persuadeFaction(s,f.id)
    }
    const votes=E.evaluateAssemblyPreview(s,p)
    assert(votes.totalVotesFor>=14&&votes.totalSeats===21)
    const before=s
    s=E.approveAssemblyPlan(s,p)
    assert.equal(s.phase,'season_running')
    if(p.activeProjectNodeId){
      const node=s.nodes[p.activeProjectNodeId]
      assert(node.underConstruction,node.name)
      assert.equal(E.round(before.accounts.publicAccumulationYuan-s.accounts.publicAccumulationYuan),getNextBlueprint(node)!.requiredCashYuan)
    }
    verify(s)
    for(let j=0;j<(season===0?4:6);j++){
      assert.equal(s.solarTermIndex,2+steps++)
      if(s.solarTermIndex===14) assert.equal(s.provinceTitle,'广西僮族自治区')
      s=E.stepSolarTerm(s)
      verify(s)
      if(season===0) assert(s.population.cohorts.every(c=>c.daysOfFoodLeft>=14))
      if(s.phase==='event_modal'){
        const i=s.solarTermIndex
        if(i===23) checkEvidence(s)
        const k=bold?(i===7||i===22?1:0):(i===17?2:i===14?1:0)
        for(const index of s.activeEvent!.choices.keys()) if(index!==k) resolve(s,index,true)
        s=resolve(s,k)
      }
    }
    if(season===0){
      assert.equal(s.phase,'autumn_ledger')
      assert.equal(s.lastSeasonReport!.cashEarnedYuan,votes.estimatedCashYuan)
      assert(s.lastSeasonReport!.grainProducedJin>votes.estimatedGrainJin*.95)
      const plan=E.getDefaultAutumnSettlementPlan(s)
      plan.basicRationRatio=bold?.65:.9
      plan.accumulationRate=bold?.08:.03
      plan.collectiveReserveAddJin=bold?2000:12000
      for(const auditChoice of ['thorough_check','partial_writeoff','cover_up'] as const){
        const test=E.executeAutumnSettlement(s,{...plan,auditChoice,cadreSubsidyRate:.03})
        verify(test)
        assert(test.lastAutumnReport?.cadreSubsidyViolation)
        assert.equal(test.accounts.custodyDiscrepancyUnresolved,auditChoice!=='thorough_check')
        const low=structuredClone(s)
        E.spendGeneralCash(low.accounts,low.accounts.pendingDistributionCashYuan+1499)
        verify(low)
        const short=E.executeAutumnSettlement(low,{...plan,auditChoice,taxAndQuotaPaidJin:0})
        verify(short)
        assert.equal(short.accounts.productionFeeFundYuan,0)
        assert(short.accounts.payablesYuan>=2.18)
      }
      const preview=E.previewAutumnSettlement(s,plan)
      s=E.executeAutumnSettlement(s,plan)
      assert.deepEqual(s.lastAutumnReport,preview)
      assert.equal(E.executeAutumnSettlement(s,plan),s)
      verify(s)
    }
    const a=s.accounts,r=s.lastSeasonReport!,b=E.verifySevenAccountsBalance(a)
    assert(s.population.cohorts.every(c=>c.daysOfFoodLeft>0))
    projects.push(...r.completedUpgrades)
    rows.push({季度:r.seasonLabel,实收斤:r.grainProducedJin,可拨斤:Math.round(s.granary.edibleGrainJin),
      现金:a.cashYuan,公积:a.publicAccumulationYuan,公益:a.publicWelfareYuan,元每劳动日:a.lastWorkdayValueYuan.toFixed(4),
      积极性:s.morale,信任:s.trust,疲劳:E.round(s.population.fatigue),弱户天:Math.floor(s.population.cohorts[2].daysOfFoodLeft),
      五保天:Math.floor(s.population.cohorts[3].daysOfFoodLeft),验收:r.completedUpgrades.join('、')||'无',七账差额:b.diff,
      试算:b.balanced?'平衡':'不平'})
    if(s.phase==='season_summary') s=E.continueFromSeasonSummary(s)
    verify(s)
  }
  console.log(bold?'激进冬修基建派':'保守保粮稳健派')
  console.table(rows)
  assert.equal(steps,22)
  assert.equal(s.phase,'commune_transition')
  assert.equal(s.harvest.lateRiceActualJin,0)
  const early=s.granary.batches.filter(batch=>batch.crop==='early_rice')
  assert(early.some(batch=>batch.id==='early-first'))
  assert.equal(E.round(early.reduce((n,b)=>n+b.standardDryJin-b.nonEdibleMoldJin,0)),s.harvest.earlyRiceActualJin)
  assert.equal(s.lastSeasonReport!.grainProducedJin,s.harvest.earlyRiceActualJin+s.harvest.cornSweetPotatoJin)
  assert(s.evidenceBag.filter(c=>c.unlocked).length>=6)
  checkEvidence(s)
  const old=s
  s=E.confirmCommuneTransition(s)
  assert.deepEqual(s.accounts,old.accounts)
  assert.deepEqual(s.granary,old.granary)
  verify(s)
  if(s.activeEvent) s=resolve(s,bold?0:1)
  assert.equal(s.triggeredEventIds.length,MVP_EVENTS.length)
  for(let i=0;i<30&&s.debate?.stage==='intro';i++) s=E.advanceDebateIntro(s)
  assert.equal(s.debate?.stage,'cross_exam')
  let miss=s
  for(let i=0;i<20&&!miss.gameOver;i++) miss=E.presentEvidenceToTestimony(miss,'ev_h_policy_docs')
  assert.equal(miss.gameOver?.code,'political_removal')
  for(const [i,t] of s.debate!.testimonies.entries()){
    const card=s.evidenceBag.find(c=>c.unlocked&&t.validEvidenceIds.includes(c.id))
    assert(card,t.id)
    s=E.pressCurrentTestimony(E.selectDebateTestimony(s,i))
    assert.equal(s.debate!.lastFeedback.type,'press')
    s=E.presentEvidenceToTestimony(s,card.id)
    assert.equal(s.debate!.lastFeedback.type,'hit')
    assert.equal(E.presentEvidenceToTestimony(s,card.id),s)
    verify(s)
  }
  assert.equal(s.debate!.stage,'final_sign')
  s=E.signDebateDecision(s,bold?'truthful_hold':'staged_reweigh')
  verify(s)
  assert.equal(s.phase,'mvp_epilogue')
  console.log('验收工程',projects.join('、'),'攻破',s.debate!.testimonies.filter(t=>t.broken).length,
    '信服度',s.debate!.persuasion,DEBATE_1958_FINAL_DECISIONS.find(d=>d.id===s.debate!.selectedDecisionId)!.title,s.phase)
  return s
}
boundaries()
const a=run(true),b=run(false)
assert(a.accounts.ytdObligatoryLaborDays>b.accounts.ytdObligatoryLaborDays+2000)
assert(b.granary.capacityMaxJin>a.granary.capacityMaxJin)
assert(Math.abs(a.population.fatigue-b.population.fatigue)>10)
assert(a.trialPlot.completed&&!b.trialPlot.completed)
console.log('通过：两局各22节气，现金与七账逐步差额均为0.00元，四类户群不断粮，数值有限，策略分化，均已签字。')
