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
  return {...cap,plan,completion:clamp(cap.availableFarmUnits*draft*(.85+.002*s.morale)/demand,1.3)}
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
    const grain=Math.round(field.acreageMu*(autumn?base.autumnGrainJin:summer?base.summerGrainJin:0)
      *factor*Math.min(1.04,completion))
    if(crop==='double_rice'||(crop==='single_rice_corn'&&autumn)) rice+=grain
    else mixed+=grain
    const price=autumn?base.autumnCashYuanPerMu:summer?base.summerCashYuanPerMu:
      s.season==='winter'?base.winterSidelineYuanPerMu:0
    cash+=field.acreageMu*price*Math.min(1,p.sidelineRatio/14)*(crop==='cash_sugarcane'||id!=='team4_forestry'?1:.2)
  }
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
