import assert from 'node:assert/strict'
import * as E from '../src/engine'
import { MVP_EVENTS, MVP_SOLAR_TERMS, CAMPAIGN_EVENTS, INITIAL_EVIDENCE_CARDS, createDebate1958Session, getSolarTerm } from '../src/data'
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
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.01}).balanced,false)
  assert.equal(E.verifyCashFundsBalance({...s.accounts,cashYuan:2600.02}).balanced,false)
}

boundaries()
for(const term of MVP_SOLAR_TERMS)assert.deepEqual(getSolarTerm(term.index),term)
assert(INITIAL_EVIDENCE_CARDS.length>=18)
for(const event of [...MVP_EVENTS,...CAMPAIGN_EVENTS]){
  for(const choice of event.choices)assert(!/史实注|木桶效应|时代锁|代价：|收获：|证据卡|MVP|系统机制|空槽|空坪|预留地|防微操/.test(choice.label+choice.hint))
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
  const projects:MapNodeId[]=ambitious?
    ['slot_education','water_reservoir','team3_terrace','water_canal','slot_industry','slot_medical','hq_granary',
     'team2_slope','team1_valley','slot_industry','water_reservoir','slot_education','slot_medical','team3_terrace',
     'team4_forestry','team2_slope','slot_industry','water_reservoir','water_canal','slot_education']:
    reckless?['slot_industry']:['hq_granary','water_reservoir','water_canal','team3_terrace','slot_medical','slot_education',
    'team2_slope','team1_valley','team4_forestry','water_reservoir','slot_medical','slot_education','team3_terrace','slot_industry']
  let s=opening(),steps=0,operations=0,debates=0,seasons=0,gaps=0
  const chapters=new Set<number>(),built:string[]=[]
  const apply=(next:GameState)=>{
    assert.notEqual(next===s,true,'操作未生效 '+[s.year,s.season,s.phase,s.solarTermIndex,new Error().stack?.split('\n')[2]])
    s=next
    operations++
    verify(s)
    assert(s.evidenceBag.every(c=>!c.unlocked||c.earliestValidYear<=s.year))
    assert.equal(s.accounts.inventoryValueYuan>=s.materialBookValue,true)
    assert(operations<600)
  }
  while(s.phase!=='final_archive'){
    switch(s.phase){
      case 'assembly':{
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
        if(s.year===1965)apply(E.executeFourCleanupsAudit(s,!reckless))
        if(s.act===3||s.act===4)if(!reckless)apply(E.holdZhugeliangMeeting(s))
        if(s.year===1968&&reckless)apply(E.advanceYouthAction(s,'direct_promote'))
        if(s.year===1969&&!reckless)apply(E.advanceYouthAction(s,'assign_posts'))
        if(s.year===1971&&!reckless)apply(E.adoptDwarfCultivarAndBaseFert(s))
        if(s.year===1971&&ambitious){
          const capacity=E.fieldWork(s,s.currentPlan,false).availableFarmUnits
          apply(E.purchaseSupplyItem(s,'hand_tractor'))
          assert(E.fieldWork(s,s.currentPlan,false).availableFarmUnits>capacity)
          assert.equal(E.purchaseSupplyItem(s,'hand_tractor'),s)
          apply(E.purchaseSupplyItem(s,'sup_bulk_fertilizer_cement'))
        }
        if(s.year===1976&&ambitious)apply(E.purchaseSupplyItem(s,'sup_hand_tractor'))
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
        apply(E.stepSolarTerm(s))
        for(const n of Object.values(s.nodes))if(n.level>old.nodes[n.id].level)built.push(n.name)
        steps++
        break
      }
      case 'event_modal':{
        const choices=s.activeEvent!.choices
        const choice=reckless&&s.year>=1959?choices.at(-1)!:choices[0]
        apply(E.resolveEventChoice(s,choice.id))
        assert.equal(s.lastEventFeedback?.outcomeText,choice.outcomeText)
        break
      }
      case 'commune_transition':apply(E.confirmCommuneTransition(s));break
      case 'cadre_debate':{
        debates++
        const d=s.debate!
        assert.equal(s.year,Number(d.debateKey.split('_')[1]))
        if(d.debateKey==='debate_1958_leap')checkEvidence(s)
        while(s.debate!.stage==='intro')apply(E.advanceDebateIntro(s))
        assert.equal(E.signDebateDecision(s,'truthful_hold'),s)
        for(const [i,t] of d.testimonies.entries()){
          const card=s.evidenceBag.find(c=>c.unlocked&&t.validEvidenceIds.includes(c.id))
          if(!card)continue
          apply(E.selectDebateTestimony(s,i))
          apply(E.pressCurrentTestimony(s))
          apply(E.presentEvidenceToTestimony(s,card.id))
          assert.equal(s.debate!.lastFeedback.type,'hit')
        }
        apply(E.signDebateDecision(s,reckless?'staged_reweigh':'truthful_hold'))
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
        if(reckless)plan.auditChoice='cover_up'
        const expected=E.previewAutumnSettlement(s,plan)
        apply(E.executeAutumnSettlement(s,plan))
        assert.deepEqual(s.lastAutumnReport,expected)
        break
      }
      case 'act5_disposal':{
        assert.equal(E.executeAct5Cut4FinalAssembly(s,'split_household'),s)
        apply(E.executeAct5Cut1LandSplit(s))
        assert.equal(E.executeAct5Cut1LandSplit(s),s)
        if(reckless){
          assert.equal(E.executeAct5Cut2FactoryDisposal(s,'keep_collective'),s)
          const contracted=E.executeAct5Cut2FactoryDisposal(s,'contract_director')
          verify(contracted)
          const signed=E.executeAct5Cut3WelfareDirectives(contracted,{fiveGuarantee:'stop_support',medicalStation:'dissolve',reservoirDredging:'unmaintained'})
          verify(signed)
          const branch=E.executeAct5Cut4FinalAssembly(signed,'split_household')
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
        apply(E.executeAct5Cut4FinalAssembly(s,ambitious?'unified_collective':'split_household'))
        break
      }
      default:throw Error(s.phase)
    }
  }
  assert.equal(chapters.size,16)
  assert.equal(steps,E.featuredSeasons.length*6-2)
  assert.equal(debates,4)
  assert.equal(s.year,1983)
  assert.equal(s.triggeredEventIds.length,MVP_EVENTS.length+CAMPAIGN_EVENTS.length)
  assert.equal(s.campaignChapterIndex,15)
  assert.equal(E.executeAct5Cut4FinalAssembly(s,'split_household'),s)
  assert(s.fourCleanups.completed&&s.massVerdictCompleted&&s.youth.transformed)
  assert.equal(s.fourCleanups.penaltiesApplied.length>0,reckless)
  if(ambitious)assert(s.machinery.handTractors>=2&&s.population.waterMillFreedWomen===150)
  assert.deepEqual(E.restoreCampaignSave(JSON.parse(JSON.stringify(s))),s)
  const d=s.disposalAct5
  assert(Object.values(d.legacyDimensions!).every(v=>v>=0&&v<=100))
  console.log(['激进水利工业派','稳健保粮集体派','短视折卖失衡派'][strategy],{steps,seasons,operations,gaps,debates,built:built.length,
    cash:s.accounts.cashYuan,trust:s.trust,ending:d.endingId,...d.legacyDimensions})
  assert.equal(d.endingId,['unified_township_enterprise','sturdy_water_migration','fragmented_decline'][strategy])
  return d.endingId
}
assert.equal(new Set([campaign(0),campaign(1),campaign(2)]).size,3)
console.log('三局封账，现金差额 0.00 元，七账差额 0.00 元。')
