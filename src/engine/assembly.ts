import type { AssemblyPreview, GameState, RepFactionVote, SeasonalLaborPlan } from './types'
import { ASSEMBLY_SUPERMAJORITY_REQUIRED as requiredVotes, ASSEMBLY_TOTAL_SEATS as totalSeats } from './constants'
import { CHARACTER_PROFILES, getNextBlueprint } from '../data'
import { clamp, fieldWork, forecast, normalized, round, seasonTermCount } from './agronomy'
import { assertBalances, buyGrain, checkFailure } from './accounting'

export function evaluateAssemblyPreview(state:GameState,plan:SeasonalLaborPlan):AssemblyPreview {
  const p=normalized(plan)
  const plain=fieldWork(state,p,false), rush=fieldWork(state,p,true)
  const completion=state.season==='summer'?(plain.completion*4+2*rush.completion)/6:plain.completion
  const farmingCompletionRate=Math.round(100*completion)
  const estimate=forecast(state,p,completion)
  const projectedFatigue=clamp(state.population.fatigue+seasonTermCount(state)*fatigueStep(state,p)+(state.season==='summer'?8:0))
  function faction(id:RepFactionVote['id'],seats:number,name:string,score:number,concern:string):RepFactionVote {
    const rep=Object.values(CHARACTER_PROFILES).find(r=>r.faction===id)!
    const persuadedByDetailLedger=state.persuadedFactionsThisSeason.includes(id)
    const supportScore=clamp(score+(state.trust-60)*.4+(persuadedByDetailLedger?30:0))
    return {id,seats,name,representativeName:rep.name,portrait:rep.portrait,supportScore,
      supportingSeats:Math.round(seats*supportScore/100),persuadedByDetailLedger,
      stanceText:persuadedByDetailLedger?'细账当面核过了，大家再议。':supportScore>=70?'这份安排我赞成。':concern}
  }
  const factions=[
    faction('captain',8,'生产队长',Math.min(90,farmingCompletionRate*.84)-projectedFatigue*.2,'先算清农时和牛班够不够。'),
    faction('poor_peasant_women',8,'贫农与妇女',48+(p.enableMutualChildcare?16:0)+(p.buyResaleGrainJin?10:0)
      +Math.min(12,p.reservePoolRatio*1.5)-projectedFatigue*.35,'弱户靠什么过青黄不接？'),
    faction('youth_tech',5,'青年技术骨干',54+(p.enableTrialPlot?18:0)+(p.activeProjectNodeId?15:0)
      +Math.min(12,p.sidelineRatio)-p.reservePoolRatio*.4,'给试验和修渠留些工。')]
  const totalVotesFor=factions.reduce((n,f)=>n+f.supportingSeats,0)
  return {farmingCompletionRate,estimatedGrainJin:estimate.rice+estimate.mixed,estimatedCashYuan:estimate.cash,
    projectedFatigue,oxenWorkloadStatus:projectedFatigue>70?'overworked':projectedFatigue>40?'strained':'healthy',
    factions,totalVotesFor,totalSeats,requiredVotes,canPassLegally:totalVotesFor>=requiredVotes}
}
export function fatigueStep(s:GameState,p:SeasonalLaborPlan) {
  const admin=p.laborSystem==='quota'&&!s.quotaPatches.includes('streamline_admin')?.6:
    p.laborSystem==='dazhai'&&s.dazhaiCycle!=='half_month'?-.5:0
  return admin+{steady:0,rush:2,overdrive:6}[p.workIntensity]+(s.season==='winter'?-4:1)-p.reservePoolRatio*.1
}
export function persuadeFaction(state:GameState,factionId:'captain'|'poor_peasant_women'|'youth_tech'):GameState {
  if(state.phase!=='assembly'||state.persuadedFactionsThisSeason.includes(factionId)) return state
  return {...state,persuadedFactionsThisSeason:[...state.persuadedFactionsThisSeason,factionId]}
}
export function beginProductionYear(s:GameState){
  Object.assign(s.accounts,{ytdGrossRevenueYuan:0,ytdProductionCostYuan:0,ytdAgriculturalTaxYuan:0,
    ytdCashCropRevenueYuan:0,ytdLaborDaysTotal:0,ytdCadreSubsidyDays:0,ytdObligatoryLaborDays:0})
  assertBalances(s.accounts)
}
export function approveAssemblyPlan(state:GameState,plan:SeasonalLaborPlan,forceOverride=false):GameState {
  if(forceOverride&&state.act>=3)return state
  if(state.act===1&&['quota','dazhai'].includes(plan.laborSystem))return state
  if(state.phase!=='assembly'||(!forceOverride&&!evaluateAssemblyPreview(state,plan).canPassLegally)) return state
  const s=structuredClone(state),a=s.accounts,p=normalized(plan)
  if(s.year>=1983)p.activeProjectNodeId=null
  // 秋决后另开生产年度。上年日分值、未付款项、固定基金原数留存。
  if(s.season==='winter'&&s.lastAutumnReport){
    beginProductionYear(s)
  }
  if(forceOverride){
    s.trust=clamp(s.trust-14)
    s.morale=clamp(s.morale-10)
    s.cadreTrack.score=clamp(s.cadreTrack.score+10)
  }
  const node=p.activeProjectNodeId&&s.nodes[p.activeProjectNodeId]
  if(node&&!node.underConstruction){
    const b=getNextBlueprint(node)
    if(b&&b.requiredEra<=s.industrialEra&&(!b.requiredPermit||s.storyFlags[b.requiredPermit])
      &&(b.requiredLiteracy??0)<=s.population.literacyRate&&Math.min(a.cashYuan,a.publicAccumulationYuan)>=b.requiredCashYuan){
      a.cashYuan=round(a.cashYuan-b.requiredCashYuan)
      a.publicAccumulationYuan=round(a.publicAccumulationYuan-b.requiredCashYuan)
      assertBalances(a)
      Object.assign(node,{underConstruction:true,constructionTargetLevel:b.targetLevel,constructionProgress:0,
        constructionRequired:b.requiredLaborDays,constructionCashSpent:b.requiredCashYuan})
    }else p.activeProjectNodeId=null
  }
  p.buyResaleGrainJin=buyGrain(s,p.buyResaleGrainJin)
  for(const [id,crop] of Object.entries(p.teamCropFocus)) s.nodes[id as keyof typeof p.teamCropFocus].cropFocus=crop
  if(s.season==='spring'&&p.enableTrialPlot)
    Object.assign(s.trialPlot,{active:true,method:s.highYield.dwarfCultivarAdopted?'improved_seed':p.trialMethod,seasonStarted:s.year+'春',extraLaborDays:0})
  s.currentPlan=p
  s.phase='season_running'
  s.speed=1
  s.solarTermProgressSec=0
  s.cadreTrack.cadreFieldLaborDaysThisSeason=0
  Object.assign(s.population,{malariaSickPersonDays:0,dysenterySickPersonDays:0,caregiverPersonDays:0})
  s.lastSeasonReport={seasonLabel:s.year+({spring:'春',summer:'夏',autumn:'秋',winter:'冬'}[s.season]),
    grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[]}
  return checkFailure(s)
}
