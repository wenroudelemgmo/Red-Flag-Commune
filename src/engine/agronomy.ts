import type { GameState, HouseholdCohort, MapNodeId, MapNodeState, PopulationState, SeasonalLaborPlan, TrialPlotState } from './types'
import { BASE_SEASONAL_YIELD_PER_MU, OPENING_SOLAR_TERM_INDEX, SOLAR_TERMS_PER_SEASON } from './constants'

export const clamp = (n:number, max=100) => Math.min(max, Math.max(0,n))
export const round = (n:number) => Math.round(n*100)/100
export const dailyNeed = (c:HouseholdCohort) => c.population*c.annualGrainNeedPerCapita/365
export function getCollectiveGrainDaysLeft(state:GameState):number {
  const daily=state.population.cohorts.reduce((sum,c)=>sum+dailyNeed(c),0)
  return daily>0?state.granary.edibleGrainJin/daily:0
}
export function seasonTermCount(s:GameState) {
  return SOLAR_TERMS_PER_SEASON-(s.year===1957&&s.season==='autumn'?OPENING_SOLAR_TERM_INDEX:0)
}
export const vulnerable = (c:HouseholdCohort) => c.id==='weak_labor'||c.id==='five_guarantee'
export const laborWeight = (c:HouseholdCohort) =>
  c.population * ({strong:1.35,average:1,weak_labor:.55,five_guarantee:0}[c.id])

export function computeHydraulicEffectiveCoverage(nodes:Record<MapNodeId,MapNodeState>) {
  const r=nodes.water_reservoir, c=nodes.water_canal
  // [设] 0级仍有天然汇水。干渠分水按受益亩数配额，支渠以田埂完好率近似。
  const storage=clamp(.38+.32*r.level,1)*clamp(r.durability/100,1)
  const main=clamp(.35+.32*c.level,1)*clamp(c.durability/100,1)
  function tail(field:MapNodeState, efficiency:number) {
    const branch=clamp(.38+.25*field.level,1)*clamp(field.durability/100,1)
    return storage*Math.min(main,branch)*efficiency
  }
  return {team1_valley:clamp(.72+.18*nodes.team1_valley.durability/100,1),
    team2_slope:tail(nodes.team2_slope,.88),team3_terrace:tail(nodes.team3_terrace,.48)}
}

export function evaluateTrialPlotYield(method:TrialPlotState['method'], irrigationCoverage:number, weatherState:GameState['weatherState']) {
  const water=clamp(irrigationCoverage,1)
  const stress={clear:1,spring_drought:.78+.18*water,monsoon_rain:.94,typhoon_gust:.86,cold_dew_wind:.81}[weatherState]
  // 穗/亩 × 粒/穗 × 结实率 × 克/千粒，折市斤
  const yieldJin=(ears:number,grains:number,fill:number,weight:number) =>
    round(ears*grains*fill*(.76+.24*water)*stress*weight/500000)
  const controlYieldPerMu=yieldJin(100000,75,.8,25)
  const treatedYieldPerMu=method==='extreme_dense'?yieldJin(120000,65,.68,24):
    method==='improved_seed'?yieldJin(100000,77,.81,25.5):yieldJin(112000,73,.79,25)
  return {controlYieldPerMu,treatedYieldPerMu,yieldDeltaPercent:round(100*(treatedYieldPerMu/controlYieldPerMu-1))}
}

export function normalized(plan:SeasonalLaborPlan) {
  const p=structuredClone(plan)
  const keys=['farmingRatio','hydraulicRatio','sidelineRatio','reservePoolRatio'] as const
  const sum=keys.reduce((s,k)=>s+clamp(p[k]),0)
  for(const k of keys) p[k]=sum?clamp(p[k])*100/sum:0
  if(!sum) p.reservePoolRatio=100
  return p
}

export function calculateEffectiveLaborCapacity(pop:PopulationState, plan:SeasonalLaborPlan, isDoubleRush:boolean) {
  const p=normalized(plan)
  const womenFreedCount=clamp(pop.waterMillFreedWomen+(p.enableMutualChildcare?60:0),pop.lockedMillWomen)
  const labor=pop.fullLaborers+.6*(pop.halfLaborersTotal-pop.lockedMillWomen+womenFreedCount)
    -(p.enableMutualChildcare?8:0)
  const totalDailyUnits=labor*(1-pop.fatigue*.003)*{steady:1,rush:1.1,overdrive:1.2}[p.workIntensity]
  const availableFarmUnits=totalDailyUnits*p.farmingRatio/100
  const demand=500*(isDoubleRush?1.5:1)
  return {totalDailyUnits,availableFarmUnits,shortageRatio:clamp(1-availableFarmUnits/demand,1),womenFreedCount}
}

export function reviewQuality(s:GameState){
  const rank=['half_month','monthly','quarterly','yearly'].indexOf(s.dazhaiCycle)
  return s.trust>=70+rank*5&&s.cadreTrack.cadreFieldLaborDaysThisSeason>0?1.04+rank*.02:.87-rank*.04
}
export function coordination(s:GameState) {
  return (s.political?.cadreStanding==='sidelined' ? .90 : 1) *
    ((s.political?.movementIntensity??0)>=70 && s.season!=='winter' ? .95 : 1)
}
export function fieldWork(s:GameState,p:SeasonalLaborPlan,rush:boolean) {
  const plan=normalized(p)
  // [设] 林副业、加工和夜校在副业班中分别占六、三、一成。
  const n=s.nodes
  const returned=rush?plan.sidelineRatio*(.6*Number(n.team4_forestry.busyIdleAutoPause)
    +.3*Number(n.slot_industry.busyIdleAutoPause)+.1*Number(n.slot_education.busyIdleAutoPause)):0
  plan.farmingRatio+=returned
  plan.sidelineRatio-=returned
  const cap=calculateEffectiveLaborCapacity(s.population,plan,rush)
  const demand=s.season==='winter'?200:rush?750:500
  const draft=.8+.2*s.livestock.oxenHealthy/Math.max(1,s.livestock.oxenTotal)
  const m=s.machinery
  const tools=Math.min(.38,.012*m.improvedPlows+.02*m.waterwheels+.04*m.dieselPumps+.05*(m.electricPumps??0)+
    (s.disposalAct5.landSplitSigned?0:.12*m.handTractors+.20*(m.mediumTractors??0))+(rush?.06*m.threshers:0))
  const route=p.laborSystem==='quota'?1.02+.04*Number(s.quotaPatches.includes('trial_work'))+
    .04*Number(s.quotaPatches.includes('quality_inspection')):p.laborSystem==='dazhai'?reviewQuality(s):1
  const availableFarmUnits=(cap.availableFarmUnits+s.youth.count*(s.youth.transformed?0:.3)*plan.farmingRatio/100)*(1+tools)*route*
    coordination(s)*(s.zhugeliangMeetingHeldThisSeason?1.18:1)*
    (p.workIntensity==='steady'?1:1-(s.political?.sloganEfficiencyPenalty??0))
  return {...cap,availableFarmUnits,plan,completion:clamp(availableFarmUnits*draft*(.85+.002*s.morale)/demand,1.3)}
}

export function forecast(s:GameState,p:SeasonalLaborPlan,completion:number) {
  const water=computeHydraulicEffectiveCoverage(s.nodes)
  let rice=0,mixed=0,cash=0
  const autumn=s.season==='autumn', summer=s.season==='summer'
  for(const id of Object.keys(BASE_SEASONAL_YIELD_PER_MU) as (keyof typeof BASE_SEASONAL_YIELD_PER_MU)[]) {
    const field=s.nodes[id], base=BASE_SEASONAL_YIELD_PER_MU[id]
    const coverage=id==='team4_forestry'?0:water[id]
    const crop=p.teamCropFocus[id]
    const soil=.86+.002*field.soilFertility
    const factor=(crop==='double_rice'?.62+.42*coverage:.94+.1*coverage)*soil
    const agronomy=(s.privatePlotsRestored?1.08:1)*(1+.04*(field.level-1)+.04*coverage)
      *(s.highYield.dwarfCultivarAdopted?1.1:1)*(s.machinery.fertilizerStockTons>0?1.07:1)
    const weather=s.year>=1972&&summer&&s.highYield.lodgingRisk?(s.year===1972&&s.storyFlags.support_rice?.9:.82):
      autumn&&s.year>=1972&&s.highYield.lateGreenRisk?.86:1
    const grain=Math.round(field.acreageMu*(autumn?base.autumnGrainJin:summer?base.summerGrainJin:0)
      *factor*Math.min(1.04,completion)*agronomy*weather)
    if(crop==='double_rice'||(crop==='single_rice_corn'&&autumn)) rice+=grain
    else mixed+=grain
    const price=autumn?base.autumnCashYuanPerMu:summer?base.summerCashYuanPerMu:
      s.season==='winter'?base.winterSidelineYuanPerMu:0
    cash+=field.acreageMu*price*Math.min(1,p.sidelineRatio/14)*(crop==='cash_sugarcane'||id!=='team4_forestry'?1:.2)
      *(id==='team4_forestry'&&s.storyFlags.reduce_cane?.65:1)*(1+.08*(field.level-1))
  }
  cash+=Math.min(1,p.sidelineRatio/12)*(s.nodes.slot_industry.level**2*360+(s.youth.assignedPosts.workshop?500:0))
  return {rice,mixed,cash:round(cash)}
}

export function updateHouseholdCohortsGrain(cohorts:HouseholdCohort[], daysElapsed:number, distributedGrainJin:number, basicRationRatio:number, welfareSubsidyJin:number):HouseholdCohort[] {
  const people=cohorts.reduce((n,c)=>n+c.population,0)
  const work=cohorts.reduce((n,c)=>n+laborWeight(c),0)
  const weak=cohorts.filter(vulnerable).reduce((n,c)=>n+c.population,0)
  const basic=work?clamp(basicRationRatio,1):1
  return cohorts.map(c=>{
    const share=basic*c.population/(people||1)+(1-basic)*laborWeight(c)/(work||1)
    const aid=vulnerable(c)?welfareSubsidyJin*c.population/(weak||1):0
    const need=dailyNeed(c)
    const grainOnHandJin=Math.max(0,c.grainOnHandJin+share*distributedGrainJin+aid-need*Math.max(0,daysElapsed))
    return {...c,grainOnHandJin,daysOfFoodLeft:need?grainOnHandJin/need:0}
  })
}
