import type {GameState, CanteenPolicy, YieldReportMode, QuotaPatchId, DazhaiReviewCycle, MassVerdictCase, TransitionDisposalState as Disposal} from './types'
import {SUPPLY_CATALOG, archive, buildFinalAssemblySpecialEvent, getSolarTerm} from '../data'
import {assertBalances,buyGrain,receiveCash,spendGeneralCash,checkFailure} from './accounting'
import {clamp,round} from './agronomy'

function operating(s:GameState){
  return s.year<1983 && ['assembly','season_running','season_summary','autumn_ledger'].includes(s.phase)
}
function done(s:GameState,text:string){
  assertBalances(s.accounts)
  const t=getSolarTerm(s.solarTermIndex)
  s.journal.push({id:'entry-'+s.journal.length,dateLabel:t.dateLabel,solarTerm:t.name,category:'politics',text})
  return checkFailure(s)
}
export function purchaseSupplyItem(state:GameState,itemId:string){
  const id=itemId.replace(/^sup_/,'')
  const item=SUPPLY_CATALOG.find(x=>x.id==='sup_'+id)
  if(!operating(state)||!item||state.industrialEra<item.unlockEra||state.year<item.unlockYear)return state
  const s=structuredClone(state),a=s.accounts,m=s.machinery,p=m.permits
  const cost=item.priceYuan
  const tractor=id.endsWith('tractor'), cement=id.endsWith('cement')
  if((tractor&&s.nodes.slot_industry.level<2)||(id==='electric_mill'&&m.electricMill))return state
  if(item.requiresPermit){
    if(id==='double_plow'){
      if(!s.storyFlags.plow_permit)return state
      s.storyFlags.plow_permit=false
    }else if(id==='resale_grain'){
      if(s.granary.resaleQuotaAvailableJin<5000||s.storyFlags.resale_frozen)return state
    }else{
      if(tractor&&--p.tractor<0)return state
      if(id.endsWith('pump')&&--p.pump<0)return state
      if(id==='electric_mill'&&--p.electricMill<0)return state
      if(cement&&--p.cement<0)return state
      if(item.category==='fertilizer'&&--p.fertilizer<0)return state
    }
  }
  if(id==='resale_grain'){
    if(buyGrain(s,5000)!==5000)return state
  }else if(item.category==='machinery'){
    if(a.publicAccumulationYuan<cost)return state
    a.cashYuan=round(a.cashYuan-cost)
    a.publicAccumulationYuan=round(a.publicAccumulationYuan-cost)
    a.fixedAssetsYuan=round(a.fixedAssetsYuan+cost)
    a.fixedFundYuan=round(a.fixedFundYuan+cost)
    s.industrialBookValue+=cost
    if(id==='medium_tractor')m.mediumTractors++
    else if(tractor)m.handTractors++
    else if(id==='electric_pump')m.electricPumps++
    else if(id.endsWith('pump'))m.dieselPumps++
    else if(id==='thresher')m.threshers++
    else {m.electricMill=true;s.population.waterMillFreedWomen=150}
  }else if(id==='bulk_fertilizer_cement'){
    const cementCost=180, fertCost=round(cost-cementCost)
    if(a.publicAccumulationYuan<cementCost||round(a.productionFeeFundYuan+a.pendingDistributionCashYuan)<fertCost)return state
    a.cashYuan=round(a.cashYuan-cementCost)
    a.publicAccumulationYuan=round(a.publicAccumulationYuan-cementCost)
    a.inventoryValueYuan=round(a.inventoryValueYuan+cementCost)
    a.incomeDistributionYuan=round(a.incomeDistributionYuan+cementCost)
    if(spendGeneralCash(a,fertCost,true)!==fertCost)return state
    m.cementStockTons++
    s.cementBookValue+=cementCost
    m.fertilizerStockTons+=5
    s.fertilizerBookValue+=fertCost
    s.materialBookValue+=cost
  }else{
    if(cement){
      if(a.publicAccumulationYuan<cost)return state
      a.cashYuan=round(a.cashYuan-cost)
      a.publicAccumulationYuan=round(a.publicAccumulationYuan-cost)
      a.inventoryValueYuan=round(a.inventoryValueYuan+cost)
      a.incomeDistributionYuan=round(a.incomeDistributionYuan+cost)
      m.cementStockTons++
      s.cementBookValue+=180
    }else if(spendGeneralCash(a,cost,true)!==cost)return state
    s.materialBookValue+=cost
    if(item.category==='fertilizer'){
      m.fertilizerStockTons+=id==='trial_fertilizer'?.1:id==='mid_fertilizer'?1:5
      s.fertilizerBookValue+=cost-(cement?180:0)
    }else if(id==='waterwheel')m.waterwheels+=2
    else if(!cement)m.improvedPlows++
  }
  return done(s,item.name+'已点收，付清'+cost+'元。')
}
export function setCanteenPolicy(state:GameState,policy:CanteenPolicy){
  if(!operating(state)||!state.communeTransition.executed||state.year>=1962||policy===state.canteenPolicy||
    !['open_feast','ration_ticket','melon_veg_sub'].includes(policy))return state
  const s=structuredClone(state)
  s.canteenPolicy=policy
  return done(s,'食堂按新议的办法开伙，逐日登记出粮。')
}
export function setYieldReportMode(state:GameState,mode:YieldReportMode){
  if(!operating(state)||state.year!==1959||state.season!=='autumn'||state.yieldReportMode===mode||
    !['truthful','conceal_ration'].includes(mode))return state
  const s=structuredClone(state)
  s.yieldReportMode=mode
  s.harvest.statePurchaseQuotaJin+=mode==='conceal_ration'?-60000:60000
  return done(s,mode==='conceal_ration'?'口粮另造分户底册，征购表扣除六万斤。':'撤回分册，照实秤总数报核。')
}
export function executeSixtyArticlesReform(state:GameState){
  if(!operating(state)||state.year!==1962||state.privatePlotsRestored)return state
  const s=structuredClone(state)
  s.canteenPolicy='dissolved'
  s.privatePlotsRestored=true
  s.currentPlan.laborSystem='fixed_eval'
  const amount=s.communeTransition.requisitionYuan??0
  receiveCash(s.accounts,amount)
  s.trust=clamp(s.trust+8)
  return done(s,'代表举手通过散伙、划自留地。公社照平调收条退回'+amount+'元。')
}
export function applyQuotaPatch(state:GameState,id:QuotaPatchId){
  if(!operating(state)||state.act<2||state.currentPlan.laborSystem!=='quota'||state.quotaPatches.includes(id))return state
  const s=structuredClone(state)
  s.quotaPatches.push(id)
  s.trust=clamp(s.trust+(id==='democratic_pairing'?5:1))
  s.population.fatigue=clamp(s.population.fatigue+(id==='streamline_admin'?-6:2))
  return done(s,'定额修订条文已交各队记工员。')
}
export const cycles:DazhaiReviewCycle[]=['half_month','monthly','quarterly','yearly']
export function tuneDazhaiReviewCycle(state:GameState,cycle:DazhaiReviewCycle){
  if(!operating(state)||state.act<2||state.currentPlan.laborSystem!=='dazhai'||state.dazhaiCycle===cycle||
    cycles.indexOf(cycle)>cycles.indexOf(state.dazhaiCycle)+1)return state
  const s=structuredClone(state)
  s.dazhaiCycle=cycle
  if(s.trust<70+5*cycles.indexOf(cycle)||!s.cadreTrack.cadreFieldLaborDaysThisSeason)s.trust=clamp(s.trust-4)
  return done(s,'各队已重新排定自报公议的日子。')
}
export function executeFourCleanupsAudit(state:GameState,holdSelfCriticism:boolean){
  if(!operating(state)||!state.fourCleanups.triggered||state.fourCleanups.completed)return state
  const s=structuredClone(state),a=s.accounts,f=s.fourCleanups,c=s.cadreTrack
  if(a.auditRiskScore>=35)f.penaltiesApplied.push('白条逐笔追查')
  if(a.custodyDiscrepancyUnresolved)f.penaltiesApplied.push('犁耙账实未清')
  if(a.illegalReserveUsed)f.penaltiesApplied.push('擅动储备')
  if(a.ytdCadreSubsidyDays*50>a.ytdLaborDaysTotal||s.storyFlags.subsidy_excess)f.penaltiesApplied.push('复核超报补贴')
  if(c.score>=20||c.stage!=='clean')f.penaltiesApplied.push('干部作风评议')
  f.completed=true
  f.selfCriticismHeld=holdSelfCriticism
  if(holdSelfCriticism){c.lastSelfCriticismSeason='1965冬';c.score=clamp(c.score-15);a.auditRiskScore=clamp(a.auditRiskScore-18)}
  const count=f.penaltiesApplied.length
  s.trust=clamp(s.trust+(count?-count*(holdSelfCriticism?6:14):12))
  s.politicalRisk=clamp(s.politicalRisk+count*(holdSelfCriticism?3:8))
  f.verdictSummary=count?'工作组责令整改，'+f.penaltiesApplied.join('、')+'。':'账实相符，社员大会通过清账报告。'
  return done(s,f.verdictSummary)
}
export function holdZhugeliangMeeting(state:GameState){
  if(!operating(state)||state.act<3||state.zhugeliangMeetingHeldThisSeason||!['assembly','season_running'].includes(state.phase))return state
  const s=structuredClone(state)
  s.zhugeliangMeetingHeldThisSeason=true
  s.trust=clamp(s.trust+3)
  return done(s,'老把式和各队代表在田头排好工序，各班推人领工。')
}
export function executeMassVerdict(state:GameState,choices:MassVerdictCase){
  if(!operating(state)||state.year!==1967||state.massVerdictCompleted||!state.storyFlags.debate_1967_spring_plow||
    !['repay','dismiss'].includes(choices.embezzler)||!['reinstate','dismiss'].includes(choices.veteran_captain)||
    !['exonerate','dismiss'].includes(choices.clan_frameup))return state
  const s=structuredClone(state)
  s.massVerdictCompleted=true
  s.massVerdict={...choices}
  if(!choices.antiViolenceEnforced)s.gameOver={code:'violence_chaos',title:'会场失序',detail:'两派动手，春耕队伍散了。'}
  if(choices.embezzler==='repay')receiveCash(s.accounts,80)
  else s.accounts.auditRiskScore=clamp(s.accounts.auditRiskScore+12)
  const fair=choices.clan_frameup==='exonerate'&&choices.veteran_captain==='reinstate'
  if(choices.veteran_captain==='dismiss')s.storyFlags.spring_delayed=true
  s.trust=clamp(s.trust+(fair?8:-18))
  s.morale=clamp(s.morale+(choices.veteran_captain==='reinstate'?6:-12))
  return done(s,!choices.antiViolenceEnforced?'会场失序，民兵没能隔开两派。':
    fair?'冤案澄清，潘寿山回三队排春耕。':'处分名单张榜，几户社员要求复议。')
}
export function advanceYouthAction(state:GameState,mode:'field_integration'|'direct_promote'|'assign_posts'){
  if(!operating(state)||!state.youth.arrived||state.youth.transformed)return state
  const s=structuredClone(state),y=s.youth
  if(mode==='field_integration'){
    const key='field_'+s.solarTermIndex
    if(s.storyFlags[key]||y.integrationProgress===100)return state
    s.storyFlags[key]=true
    y.integrationProgress=clamp(y.integrationProgress+20)
    return done(s,'知青编进生产队，同社员一道吃住出工。')
  }
  if(y.integrationProgress<100){
    if(mode==='assign_posts')return state
    y.directPromotionBacklash=true
    s.trust=clamp(s.trust-20)
    s.cadreTrack.score=clamp(s.cadreTrack.score+15)
  }
  y.transformed=true
  y.assignedPosts={school:true,clinic:true,accounting:true,workshop:true}
  return done(s,'教员、卫生员、会计和修配班的名册都签好了。')
}
export function adoptDwarfCultivarAndBaseFert(state:GameState){
  if(!operating(state)||state.act!==4||state.highYield.dwarfCultivarAdopted)return state
  const s=structuredClone(state)
  if(spendGeneralCash(s.accounts,120)!==120)return state
  Object.assign(s.trialPlot,{method:'improved_seed',active:true,seasonStarted:s.year+'年良种试种'})
  s.highYield={lodgingRisk:false,lateGreenRisk:false,dwarfCultivarAdopted:true,baseFertilizerAdjusted:true}
  return done(s,'二十亩试验田分畦换种珍珠矮，减追氮，改施底肥。')
}

export function executeAct5Cut1LandSplit(state:GameState){
  if(state.phase!=='act5_disposal'||state.disposalAct5.landSplitSigned)return state
  const s=structuredClone(state)
  s.disposalAct5.landSplitSigned=true
  const hasTractors=(s.machinery.handTractors+(s.machinery.mediumTractors??0))>0
  if(hasTractors)s.storyFlags.tractors_withdrawn=true
  return done(s,hasTractors?'肥瘦远近搭配，分田簿逐户按了手印。机车退回场院。':'肥瘦远近搭配，分田簿逐户按了手印。')
}
export function executeAct5Cut2FactoryDisposal(state:GameState,choice:NonNullable<Disposal['factoryDisposalChoice']>){
  if(state.phase!=='act5_disposal'||!state.disposalAct5.landSplitSigned||state.disposalAct5.factoryDisposalChoice||
    !['sell_divide','contract_director','keep_collective'].includes(choice))return state
  const s=structuredClone(state),a=s.accounts,n=s.nodes.slot_industry,d=s.disposalAct5
  if(choice==='keep_collective'&&(n.level<2||a.publicAccumulationYuan<5000||s.trust<75))return state
  if(choice==='contract_director'&&!n.level)return state
  d.factoryDisposalChoice=choice
  if(choice==='sell_divide'){
    d.soldIndustryLevel=n.level
    d.soldHadTractors=(s.machinery.handTractors+(s.machinery.mediumTractors??0))>0
    d.soldHadElectricMill=Boolean(s.machinery.electricMill)
    const book=s.industrialBookValue,proceeds=round(book*.55)
    a.fixedAssetsYuan=round(a.fixedAssetsYuan-book)
    a.fixedFundYuan=round(a.fixedFundYuan-book)
    assertBalances(a)
    receiveCash(a,proceeds)
    spendGeneralCash(a,proceeds)
    d.distributedYuan=proceeds
    s.industrialBookValue=0
    Object.assign(n,{level:0,name:'村西溪水口',underConstruction:false,constructionTargetLevel:null,constructionProgress:0,constructionRequired:0,constructionCashSpent:0})
    Object.assign(s.machinery,{handTractors:0,mediumTractors:0,threshers:0,dieselPumps:0,electricPumps:0,electricMill:false})
    s.population.waterMillFreedWomen=0
  }
  return done(s,choice==='sell_divide'?'变卖款按股分清，共计'+d.distributedYuan+'元。':'厂房、机具逐件登记，交接双方签字。')
}
export type Directives={ [K in keyof Disposal['welfareDirectives']]:NonNullable<Disposal['welfareDirectives'][K]> }
export function openFinalAssemblyScene(state:GameState){
  if(state.phase!=='act5_disposal'||!state.disposalAct5.welfareShutdownSigned.reservoirDredging||state.disposalAct5.finalAssemblyCompleted)return state
  const s=structuredClone(state)
  s.activeEvent=buildFinalAssemblySpecialEvent(s)
  s.phase='event_modal'
  s.timeOfDay='dusk'
  s.speed=0
  return s
}
export function executeAct5Cut3WelfareDirectives(state:GameState,w:Directives){
  if(state.phase!=='act5_disposal'||!state.disposalAct5.factoryDisposalChoice||state.disposalAct5.welfareShutdownSigned.fiveGuarantee||
    !['household_levy','stop_support'].includes(w.fiveGuarantee)||!['dissolve','private_clinic'].includes(w.medicalStation)||
    !['water_fee','unmaintained'].includes(w.reservoirDredging))return state
  const s=structuredClone(state),a=s.accounts,d=s.disposalAct5
  d.welfareDirectives={...w}
  d.welfareShutdownSigned={fiveGuarantee:true,medicalStation:true,reservoirDredging:true}
  const amount=a.publicWelfareYuan
  a.cashYuan=round(a.cashYuan-amount)
  a.publicWelfareYuan=0
  s.activeEvent=buildFinalAssemblySpecialEvent(s)
  s.phase='event_modal'
  s.timeOfDay='dusk'
  s.speed=0
  return done(s,'公益金余款'+amount+'元拨付医药与供养费，三份请示交各队留存。')
}
export function executeAct5Cut4FinalAssembly(state:GameState,vote:NonNullable<Disposal['finalAssemblyVote']>){
  const validPhase=state.phase==='act5_disposal'||state.phase==='final_assembly_scene'||
    (state.phase==='event_modal'&&state.activeEvent?.id==='v13_final_1983_mass_assembly')
  if(!validPhase||state.disposalAct5.finalAssemblyCompleted||!state.disposalAct5.welfareShutdownSigned.reservoirDredging||
    !['split_household','unified_collective'].includes(vote))return state
  const s=structuredClone(state),d=s.disposalAct5,n=s.nodes,w=d.welfareDirectives,m=s.machinery
  const score=(x:number)=>Math.round(clamp(x))
  const landAndWater=score([n.water_reservoir,n.water_canal,n.team3_terrace].reduce((v,f)=>v+f.level*f.durability/9,0)*(w.reservoirDredging==='water_fee'?1:.45))
  const industryAndMachinery=score(n.slot_industry.level*22+m.handTractors*12+(m.mediumTractors??0)*18+m.dieselPumps*5+(m.electricPumps??0)*6+m.threshers*4+Number(m.electricMill)*8)
  const educationAndHealth=score(s.population.literacyRate*.4+n.slot_education.level*10+n.slot_medical.level*(w.medicalStation==='private_clinic'?10:4))
  const cohesionAndTrust=score(s.trust*.7+s.morale*.3-s.accounts.auditRiskScore*.3-(w.fiveGuarantee==='stop_support'?20:0))
  d.legacyDimensions={landAndWater,industryAndMachinery,educationAndHealth,cohesionAndTrust}
  d.finalAssemblyVote=vote
  d.finalAssemblyCompleted=true
  d.endingId=d.factoryDisposalChoice==='keep_collective'&&vote==='unified_collective'&&industryAndMachinery>=60&&cohesionAndTrust>=60?
    'unified_township_enterprise':d.factoryDisposalChoice==='contract_director'&&(cohesionAndTrust<65||s.accounts.custodyDiscrepancyUnresolved)?
    'hollow_factory_privatized':landAndWater>=40?'sturdy_water_migration':'fragmented_decline'
  const [title,story]=archive[d.endingId]
  d.endingHeadline=title
  d.endingChronicle=[story,w.reservoirDredging==='water_fee'?'各户按水费单轮流清渠。':'清淤名册无人续写。',
    '留村机具还有手扶拖拉机'+m.handTractors+'台'+(m.mediumTractors?'、中型拖拉机'+m.mediumTractors+'台':'')+(m.electricPumps?'、电动水泵'+m.electricPumps+'台':'')+'。',
    '封账时识字率为'+round(s.population.literacyRate)+'%，'+(w.medicalStation==='private_clinic'?'医生接下了诊所。':'医疗室交回钥匙。'),
    w.fiveGuarantee==='household_levy'?'三十位老人的供养粮逐户摊派。':'三十位老人的供养单停签了。']
  s.activeEvent=null
  s.timeOfDay='day'
  s.speed=0
  s.phase='final_archive'
  return done(s,title)
}
