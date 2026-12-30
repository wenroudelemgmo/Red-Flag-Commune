import { V12_NIGHT_MASS_DEBATES, V12_LIU_DENG_AND_ERA_EVENTS, V12_NEW_FESTIVAL_EVENTS,
  V13_REFORM_TRANSITION_EVENTS, V13_MASS_MEETINGS,
  INITIAL_EVIDENCE_CARDS, INITIAL_MAP_NODES, MVP_EVENTS, CAMPAIGN_EVENTS, datedRecords, createDebateSession,
  V7_POLITICAL_EVENTS, V7_FESTIVAL_EVENTS, V7_DAILY_EVENTS, V10_DAILY_AND_ERA_EVENTS, V10_CULTURAL_REV_EVENTS,
  V12_MOURNING_MEMORIAL_EVENT, getNextBlueprint, getSolarTerm, getSolarTermForYearSeason } from '../data'
import { executeAct5Cut4FinalAssembly } from './actions'
import type { GameEvent, TimeOfDay, FestivalType, EventChoiceEffect, ActiveFestivalState } from './types'
import {enterTerm,featuredSeasons,politicalAt} from './campaignTimeline'
import {settle} from './accounting'
import {reviewQuality,coordination} from './agronomy'
import type { AutumnSettlementPlan, EvidenceCard, GameState, HouseholdCohort, SeasonalLaborPlan } from './types'
import { GRANARY_CAPACITY_BY_LEVEL, REFERENCE_PRICES_YUAN_PER_JIN as price, SECONDS_PER_SOLAR_TERM,
  OPENING_CASH_FUNDS, OPENING_GRAIN_STOCK, OPENING_SOLAR_TERM_INDEX,
  SEED_JIN_PER_SOWN_MU, STANDARD_DRY_MOISTURE, TOTAL_MVP_SOLAR_TERMS } from './constants'
import { applyConstructionCompletionAccounting, buyGrain, calculateDryWeightJin, checkFailure, issue, stock,
  assertBalances, receiveCash, spendGeneralCash } from './accounting'
import { clamp, computeHydraulicEffectiveCoverage, dailyNeed, evaluateTrialPlotYield, fieldWork, forecast,
  round, seasonTermCount, updateHouseholdCohortsGrain, vulnerable } from './agronomy'
import { fatigueStep, beginProductionYear } from './assembly'

const eventsByTerm=new Map([
  ...MVP_EVENTS,...CAMPAIGN_EVENTS,...V7_POLITICAL_EVENTS,...V7_FESTIVAL_EVENTS,...V7_DAILY_EVENTS,
  ...V10_DAILY_AND_ERA_EVENTS,...V10_CULTURAL_REV_EVENTS,V12_MOURNING_MEMORIAL_EVENT,
  ...V12_NIGHT_MASS_DEBATES,...V12_LIU_DENG_AND_ERA_EVENTS,...V12_NEW_FESTIVAL_EVENTS,
  ...V13_REFORM_TRANSITION_EVENTS,...V13_MASS_MEETINGS,
].map(event=>[event.triggerSolarTermIndex,event]))

function planFor(season:GameState['season']):SeasonalLaborPlan {
  const winter=season==='winter'
  return {farmingRatio:winter?30:65,hydraulicRatio:winter?40:10,sidelineRatio:winter?20:15,reservePoolRatio:10,
    teamCropFocus:{team1_valley:'double_rice',team2_slope:'single_rice_corn',team3_terrace:'corn_sweetpotato',team4_forestry:'cash_sugarcane'},
    laborSystem:'fixed_eval',activeProjectNodeId:null,enableTrialPlot:season==='spring',trialMethod:'rational_dense',
    workIntensity:'steady',enableMutualChildcare:season!=='autumn',buyResaleGrainJin:0}
}
export function getDefaultSeasonalPlan(state:GameState):SeasonalLaborPlan {
  const p=planFor(state.season)
  p.laborSystem=state.currentPlan.laborSystem
  p.activeProjectNodeId=Object.values(state.nodes).find(n=>n.underConstruction)?.id??null
  p.teamCropFocus={...state.currentPlan.teamCropFocus}
  return p
}
function seedNeed(s:GameState) {
  return Object.values(s.nodes).reduce((n,f)=>n+(f.cropFocus?f.acreageMu*SEED_JIN_PER_SOWN_MU[f.cropFocus]:0),0)
}
export function getDefaultAutumnSettlementPlan(state:GameState):AutumnSettlementPlan {
  return {taxAndQuotaPaidJin:state.harvest.stateTaxGrainDueJin+state.harvest.statePurchaseQuotaJin,
    seedReservedJin:seedNeed(state)+state.nodes.team1_valley.acreageMu*15,fodderReservedJin:state.livestock.oxenTotal*60,
    collectiveReserveAddJin:5000,basicRationRatio:.7,accumulationRate:.04,welfareRate:.02,cadreSubsidyRate:.015,
    buyResaleGrainJin:0,auditChoice:'thorough_check'}
}
function household(id:HouseholdCohort['id'],name:string,households:number,population:number,annualGrainNeedPerCapita:number,daysOfFoodLeft:number):HouseholdCohort {
  return {id,name,households,population,annualGrainNeedPerCapita,daysOfFoodLeft,
    grainOnHandJin:population*annualGrainNeedPerCapita*daysOfFoodLeft/365,cashReceivableYuan:0,debtToCollectiveYuan:0,morale:65}
}
function water(s:GameState) {
  for(const [id,coverage] of Object.entries(computeHydraulicEffectiveCoverage(s.nodes)))
    s.nodes[id as keyof typeof s.nodes].irrigationCoverage=coverage
}
export function createInitialGameState():GameState {
  const fixed=80*price.oxen_valuation+4200
  const {totalCashYuan,...funds}=OPENING_CASH_FUNDS
  const {edibleGrainJin,seedGrainJin,fodderGrainJin,collectiveReserveJin}=OPENING_GRAIN_STOCK
  const inventory=round((edibleGrainJin+seedGrainJin+fodderGrainJin+collectiveReserveJin)*price.rice)
  const s:GameState={
    political:politicalAt(OPENING_SOLAR_TERM_INDEX,{}),activeFestival:null,timeOfDay:'day',
    campaignChapterIndex:0,yearCarryoverReport:null,canteenPolicy:'inactive',privatePlotsRestored:false,
    yieldReportMode:'truthful',quotaPatches:[],dazhaiCycle:'half_month',zhugeliangMeetingHeldThisSeason:false,
    fourCleanups:{triggered:false,completed:false,selfCriticismHeld:false,verdictSummary:'',penaltiesApplied:[]},
    massVerdictCompleted:false,youth:{arrived:false,count:0,integrationProgress:0,transformed:false,
      assignedPosts:{school:false,clinic:false,accounting:false,workshop:false},directPromotionBacklash:false},
    machinery:{improvedPlows:0,waterwheels:0,dieselPumps:0,electricPumps:0,electricMill:false,threshers:0,handTractors:0,mediumTractors:0,
      fertilizerStockTons:0,cementStockTons:0,permits:{pump:0,electricMill:0,fertilizer:0,tractor:0,cement:0}},
    highYield:{lodgingRisk:false,lateGreenRisk:false,dwarfCultivarAdopted:false,baseFertilizerAdjusted:false},
    industrialBookValue:0,materialBookValue:0,fertilizerBookValue:0,cementBookValue:0,
    act:1,orgEra:'advanced_coop',industrialEra:1,provinceTitle:'广西省',brigadeName:'红旗高级农业生产合作社',
    playerTitle:'农业社党支部书记',year:1957,season:'autumn',solarTermIndex:OPENING_SOLAR_TERM_INDEX,phase:'title',speed:0,solarTermProgressSec:0,
    morale:64,trust:62,politicalRisk:12,consecutiveFamineSeasons:0,nodes:structuredClone(INITIAL_MAP_NODES),
    population:{totalPeople:2400,totalHouseholds:480,fullLaborers:600,halfLaborersTotal:500,lockedMillWomen:150,
      waterMillFreedWomen:0,nonLaborers:1270,childrenCount:350,fiveGuaranteeCount:30,cadreCount:30,literacyRate:8,
      fatigue:0,malariaSickPersonDays:0,dysenterySickPersonDays:0,caregiverPersonDays:0,
      cohorts:[household('strong','强劳力户',120,600,456,24),household('average','普通农户',250,1300,420,22),
        household('weak_labor','弱劳力多口户',90,470,376,20),household('five_guarantee','五保户',20,30,365,18)]},
    livestock:{oxenTotal:80,oxenHealthy:80,oxenSick:0,forageDryJin:145000,oxenEnergy:85},
    accounts:{...funds,incomeDistributionYuan:inventory,
      fixedFundYuan:fixed,receivablesYuan:0,payablesYuan:0,cashYuan:totalCashYuan,inventoryValueYuan:inventory,fixedAssetsYuan:fixed,
      ytdGrossRevenueYuan:inventory,ytdProductionCostYuan:0,ytdAgriculturalTaxYuan:0,ytdCashCropRevenueYuan:0,
      ytdLaborDaysTotal:112000,ytdCadreSubsidyDays:0,ytdObligatoryLaborDays:0,lastWorkdayValueYuan:0,
      custodyDiscrepancyUnresolved:false,auditRiskScore:8,illegalReserveUsed:false},
    granary:{edibleGrainJin,seedGrainJin,fodderGrainJin,collectiveReserveJin,resaleQuotaAvailableJin:80000,
      capacityMaxJin:97200,dryingYardDailyJin:1920,wetPendingDryJin:0,moldLossYtdJin:0,batches:[]},
    harvest:{year:1957,earlyRiceActualJin:165000,lateRiceEstimateJin:330000,lateRiceActualJin:0,cornSweetPotatoJin:0,
      sugarcaneFreshJin:0,tungAndStarAniseYuan:0,stateTaxGrainDueJin:36000,statePurchaseQuotaJin:20000},
    trialPlot:{active:false,seasonStarted:null,hostTeamId:'team1_valley',totalMu:20,method:'rational_dense',extraLaborDays:0,
      completed:false,controlYieldPerMu:0,treatedYieldPerMu:0,yieldDeltaPercent:0,witnesses:[],reportGenerated:false},
    cadreTrack:{score:0,stage:'clean',cadreFieldLaborDaysThisSeason:0,lastSelfCriticismSeason:null},
    communeTransition:{executed:false,transitionDate:'1958年9月15日',oldSealName:'红旗高级农业生产合作社',
      newSealName:'红旗人民公社·红旗生产大队',transferredGrainJin:0,transferredOxen:0,transferredCashYuan:0,
      transferredDebtYuan:0,unpaidWorkdaysCarried:0,disputedRequisitionItems:[]},
    disposalAct5:{activated:false,landSplitSigned:false,factoryDisposalChoice:null,
      welfareDirectives:{fiveGuarantee:null,medicalStation:null,reservoirDredging:null},finalAssemblyVote:null,
      welfareShutdownSigned:{fiveGuarantee:false,medicalStation:false,reservoirDredging:false},finalAssemblyCompleted:false},
    currentPlan:planFor('autumn'),persuadedFactionsThisSeason:[],pendingAuditCase:null,activeEvent:null,lastEventFeedback:null,triggeredEventIds:[],
    storyFlags:{},readRedHeaderDocIds:[],evidenceBag:structuredClone(INITIAL_EVIDENCE_CARDS),debate:null,lastSeasonReport:null,lastAutumnReport:null,
    journal:[],gameOver:null,muted:false,weatherState:'clear'}
  water(s)
  assertBalances(s.accounts)
  s.evidenceBag=syncDynamicEvidenceCards(s)
  return s
}

export function restoreCampaignSave(raw:GameState):GameState{
  if(!raw?.accounts||!raw.nodes||!raw.population||!Array.isArray(raw.evidenceBag))throw new Error('账册残缺')
  const fresh=createInitialGameState()
  const s={...fresh,...structuredClone(raw),
    readRedHeaderDocIds:Array.isArray(raw.readRedHeaderDocIds) ? [...raw.readRedHeaderDocIds] : [],
    machinery:{...fresh.machinery,...raw.machinery,permits:{...fresh.machinery.permits,...raw.machinery?.permits}},
    disposalAct5:{...fresh.disposalAct5,...raw.disposalAct5}}
  if(raw.campaignChapterIndex===undefined){
    // 早期试玩版没有章节编号。
    s.campaignChapterIndex=Math.floor(s.solarTermIndex/6)
    if(s.debate)s.debate={...createDebateSession('debate_1958_leap'),...s.debate}
    // 旧存档已扣过立秋至并社的口粮，保留原账，从秋分接续。
    if(s.solarTermIndex===24){
      s.solarTermIndex=26
      s.lastSeasonReport={seasonLabel:'1958秋',grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[],fieldSum:3}
      s.currentPlan=planFor('autumn')
      if(s.phase==='mvp_epilogue'){
        s.phase='season_running';s.solarTermIndex=27;s.canteenPolicy='open_feast'
        if(s.storyFlags.fertilizer_permit)s.machinery.permits.fertilizer++
      }
    }
  }
  // 插入章节后按绝对节气定位，不能重放 enterTerm 的生产、知青和物资副作用。
  const current=featuredSeasons.find(f=>s.solarTermIndex>=f.index&&s.solarTermIndex<f.index+6)
  if(current)s.campaignChapterIndex=current.chapterIndex
  s.political={...politicalAt(s.solarTermIndex,s.storyFlags),...raw.political}
  if(s.phase==='mourning_scene') s.speed=0
  else s.activeMourning=null
  if(s.year===1976&&s.season==='autumn'){
    if(s.triggeredEventIds.includes(passingId)) s.storyFlags.mao_passing_1976_announced=true
    if(s.activeEvent?.id===passingId) s.activeEvent.dateLabel='1976年9月9日'
    // Legacy saves may contain a calendar-derived half-mast value.
    if(s.solarTermIndex>V12_MOURNING_MEMORIAL_EVENT.triggerSolarTermIndex&&s.storyFlags.mao_passing_1976_announced)
      s.storyFlags.mao_memorial_1976_completed=true
    const currentPolitics=politicalAt(s.solarTermIndex,s.storyFlags,s.political,s.weatherState)
    if(currentPolitics.halfMastMourning!==s.political.halfMastMourning) s.political=currentPolitics
  }
  s.timeOfDay ??= 'day'
  if(s.phase!=='festival_scene'&&s.phase!=='event_modal'){
    s.activeFestival=null
    s.timeOfDay='day'
  }else if(s.activeFestival){
    s.activeFestival.venue ??= defaultVenue(s.activeFestival.type)
    s.activeFestival.timeOfDay ??= 'night'
    s.activeFestival.activeUntilSolarTermIndex=s.solarTermIndex
  }
  if(s.debate&&!s.debate.venueStyle)s.debate.venueStyle=createDebateSession(s.debate.debateKey).venueStyle
  for(const c of fresh.evidenceBag)if(!s.evidenceBag.some(old=>old.id===c.id))s.evidenceBag.push(c)
  return finish(s)
}

export function syncDynamicEvidenceCards(state:GameState):EvidenceCard[] {
  const {nodes:n,trialPlot:t,pendingAuditCase:a,granary:g,population:p,harvest:h,solarTermIndex:i}=state
  const flow=computeHydraulicEffectiveCoverage(n)
  const details:Record<string,string[]>={
    A:[...Object.values(n).filter(f=>f.acreageMu).map(f=>f.name+' '+f.acreageMu+'亩'),
      h.year+'年早稻实收 '+h.earlyRiceActualJin+'斤，晚稻估产 '+h.lateRiceEstimateJin+'斤，实收 '+h.lateRiceActualJin+'斤。'],
    B:t.completed?['一队地籍内各10亩，处理 '+t.treatedYieldPerMu+'、对照 '+t.controlYieldPerMu+' 斤/亩，差 '+t.yieldDeltaPercent+'%。',
      '追加 '+t.extraLaborDays+' 工，见证 '+t.witnesses.join('、')]:['尚无配对实收记录。'],
    C:a?['1957秋湿谷 '+a.wetGrainRawJin+'斤，24%折14%应得 '+a.expectedDryJin+'斤，实得 '+a.actualDryJin+'斤。',
      '另列霉损 '+a.moldLossJin+'斤、差额 '+a.unexplainedShortageJin+'斤。']:['待双联复秤。'],
    D:['主仓上限 '+g.capacityMaxJin+'斤，晒坪 '+g.dryingYardDailyJin+'斤/晴日，待晒 '+g.wetPendingDryJin+'斤。',
      '集体各处合计 '+Math.round(stock(state))+'斤，其中分仓 '+Math.ceil(Math.max(0,stock(state)-g.capacityMaxJin))+'斤。'],
    E:[...p.cohorts.map(c=>c.name+'余 '+Math.floor(c.daysOfFoodLeft)+'天，30天缺 '+Math.ceil(Math.max(0,30*dailyNeed(c)-c.grainOnHandJin))+'斤'),
      '仓内可拨 '+Math.floor(g.edibleGrainJin)+'斤，种饲、储备另封。'],
    F:['二队渠尾 '+round(flow.team2_slope*100)+'%，三队高坡 '+round(flow.team3_terrace*100)+'%，干渠完好 '+n.water_canal.durability+'%。'],
    G:['本季疟疾 '+p.malariaSickPersonDays+'、痢疾 '+p.dysenterySickPersonDays+'、陪护 '+p.caregiverPersonDays+' 人日。'],
    H:INITIAL_EVIDENCE_CARDS.find(c=>c.code==='H')!.details.slice(0,state.communeTransition.executed?4:i>=21?3:i>=3?2:1)}
  const term=getSolarTerm(i),date=term.year*10000+term.month*100+term.day
  const gates:Record<string,boolean>={hydro:n.water_reservoir.level===3,arch:n.water_canal.level===3,repair:n.slot_industry.level===3,
    tech:state.youth.transformed||n.slot_education.level===3,audit:state.fourCleanups.completed}
  return state.evidenceBag.map(c=>{
    const record=datedRecords.find(([id])=>id===c.id)
    if(record){
      // An unfinished project can document present capacity, never a fictitious acceptance.
      if(date>=record[1] && ['hydro','arch','repair'].includes(c.id)){
        if(state.disposalAct5.activated&&c.unlocked)return c
        const original=INITIAL_EVIDENCE_CARDS.find(card=>card.id===c.id)!
        const acquiredDate=c.acquiredDate||term.dateLabel
        if(gates[c.id])return {...original,unlocked:true,acquiredDate}
        const node=c.id==='hydro'?n.water_reservoir:c.id==='arch'?n.water_canal:n.slot_industry
        const summary=node.name+'现状登记，'+(node.underConstruction?'正在施工':'按现有设施调度')+'，未办竣工验收。'
        return {...original,unlocked:true,acquiredDate,title:node.name+'现状与用工底册',summary,
          holder:'红旗大队会计室',cannotProve:'不能据此认定已竣工、通水或投产。',
          details:[summary,'设施完好率'+node.durability+'%。',...(c.id==='repair'?
            ['在册手扶拖拉机'+state.machinery.handTractors+'台'+(state.machinery.mediumTractors?'、中型拖拉机'+state.machinery.mediumTractors+'台':'')+'。']:details.F)]}
      }
      const unlocked=date>=record[1]&&(c.unlocked||gates[c.id]!==false)
      const measured:Record<string,string>={
        cane:'本年林副交售等现款合计'+state.accounts.ytdCashCropRevenueYuan+'元。',
        audit:state.fourCleanups.verdictSummary,
        books:'现款'+state.accounts.cashYuan+'元，固定财产'+state.accounts.fixedAssetsYuan+'元，存粮'+Math.floor(stock(state))+'斤。',
        tech:'识字率'+round(p.literacyRate)+'%，知青到岗'+(state.youth.transformed?state.youth.count:0)+'人。'
      }
      return {...c,unlocked,acquiredDate:unlocked?c.acquiredDate||term.dateLabel:'',
        details:unlocked&&!c.unlocked&&measured[c.id]?[c.summary,measured[c.id]]:c.details}
    }
    return {...c,details:details[c.code]??c.details,
    unlocked:c.earliestValidYear<=state.year&&(c.code==='B'?t.reportGenerated:
      c.unlocked||(i>=TOTAL_MVP_SOLAR_TERMS-1&&'ACDEFGH'.includes(c.code)))}})
}

function log(s:GameState,category:GameState['journal'][number]['category'],text:string) {
  const term=getSolarTerm(s.solarTermIndex)
  s.journal.push({id:'entry-'+s.journal.length,dateLabel:term.dateLabel,solarTerm:term.name,category,text})
}
function finish(s:GameState) {
  assertBalances(s.accounts)
  if(s.accounts.ytdCadreSubsidyDays*50>s.accounts.ytdLaborDaysTotal)throw new Error('社务补贴超过总劳动日的百分之二')
  water(s)
  s.evidenceBag=syncDynamicEvidenceCards(s)
  return checkFailure(s)
}

// 先按户核对本期缺口。只动可食库存，返销按实付现款、剩余额度到账，不自动开封储备。
function feed(s:GameState,days:number) {
  days*=({inactive:1,open_feast:1.32,ration_ticket:.95,melon_veg_sub:.82,dissolved:1})[s.canteenPolicy]
  const g=s.granary,a=s.accounts
  const ordered=[...s.population.cohorts].sort((x,y)=>x.daysOfFoodLeft-y.daysOfFoodLeft)
  // 有预购计划时，把相当于已购数量的周转粮提前送到户，余量仍受实存约束。
  const daily=ordered.reduce((sum,c)=>sum+dailyNeed(c),0)
  const buffer=(s.year===1957&&s.season==='autumn'?18:7)+Math.floor(s.currentPlan.buyResaleGrainJin/(daily||1))
  const need=(c:HouseholdCohort)=>Math.ceil(Math.max(0,dailyNeed(c)*(days+buffer)-c.grainOnHandJin))
  const demand=ordered.reduce((n,c)=>n+need(c),0)
  const bought=buyGrain(s,Math.ceil(Math.max(0,demand-g.edibleGrainJin)))
  if(bought) log(s,'accounting','按户补缺，平价返销实到 '+bought+'斤，支出 '+round(bought*price.resale_grain_buy)+'元。')
  for(const c of ordered){
    const qty=Math.min(need(c),g.edibleGrainJin)
    if(!qty) continue
    const cost=issue(s,qty)
    c.grainOnHandJin+=qty
    const offset=Math.min(cost,c.cashReceivableYuan)
    c.cashReceivableYuan=round(c.cashReceivableYuan-offset)
    a.payablesYuan=round(a.payablesYuan-offset)
    a.incomeDistributionYuan=round(a.incomeDistributionYuan+offset)
    assertBalances(a)
  }
  s.population.cohorts=updateHouseholdCohortsGrain(s.population.cohorts,days,0,1,0)
  for(const c of s.population.cohorts) if(!c.grainOnHandJin){
    c.morale=clamp(c.morale-10)
    s.morale=clamp(s.morale-2)
  }
}

function construct(s:GameState,units:number) {
  const id=s.currentPlan.activeProjectNodeId
  if(!id) return 0
  const node=s.nodes[id],b=getNextBlueprint(node)
  if(!node.underConstruction||node.pausedForDoubleRush||!b) return 0
  const efficiency=coordination(s)*(s.zhugeliangMeetingHeldThisSeason?1.55:s.act>=3?.85:1)*(s.machinery.cementStockTons&&b.targetLevel===3?1.2:1)
  const labor=Math.min(Math.ceil((node.constructionRequired-node.constructionProgress)/efficiency),Math.floor(units*s.currentPlan.hydraulicRatio/100))
  node.constructionProgress+=Math.floor(labor*efficiency)
  if(node.constructionProgress>=node.constructionRequired){
    if(b.targetLevel===3&&s.machinery.cementStockTons){
      consumeMaterial(s,180)
      s.cementBookValue-=180
      s.machinery.cementStockTons--
    }
    s.accounts=applyConstructionCompletionAccounting(s.accounts,node.constructionCashSpent,b.valuationYuan,node.constructionRequired)
    log(s,'construction',b.name+'验收，劳动积累 '+(b.valuationYuan-node.constructionCashSpent)+'元。')
    Object.assign(node,{level:b.targetLevel,name:b.name,durability:100,underConstruction:false,constructionTargetLevel:null,
      constructionCashSpent:0,constructionRequired:0,constructionProgress:0})
    if(id==='hq_granary'){
      const spec=GRANARY_CAPACITY_BY_LEVEL[node.level]
      s.granary.capacityMaxJin=spec.capJin
      s.granary.dryingYardDailyJin=spec.dryingDailyJin
    }
    if(id==='team3_terrace') node.soilFertility=clamp(node.soilFertility+12)
    if(id==='slot_industry'){
      s.industrialBookValue+=b.valuationYuan
      if(node.level>=2)s.machinery.electricMill=true
      s.population.waterMillFreedWomen=s.machinery.electricMill?150:90
    }
    assertBalances(s.accounts)
    s.lastSeasonReport!.completedUpgrades.push(b.name)
    water(s)
  }
  return labor
}

function auditFirstBatch(s:GameState) {
  const expectedDryJin=round(calculateDryWeightJin(10000,.24))
  const moldLossJin=Math.round((100-s.nodes.hq_granary.durability)*3)
  const unexplainedShortageJin=37
  s.pendingAuditCase={id:'1957-01',title:'湿谷复秤与犁耙双差',description:'脱水、霉损、短少分列，核验犁耙与无票支出。',
    wetGrainRawJin:10000,moistureBefore:.24,moistureAfter:.14,expectedDryJin,
    actualDryJin:round(expectedDryJin-moldLossJin-unexplainedShortageJin),moldLossJin,unexplainedShortageJin,
    unrecordedPlowCount:1,undeliveredHarrowCount:1,missingReceiptYuan:3.18,resolved:false}
  s.granary.wetPendingDryJin=10000
}

// 小暑先收一队早熟块，供双抢班领粮。大暑总秤只把未入账部分记入库存。
function firstCut(s:GameState,completion:number) {
  const h=s.harvest,a=s.accounts,g=s.granary
  if(h.earlyRiceActualJin) return
  const qty=Math.floor(forecast(s,s.currentPlan,completion).rice*.22)
  if(!qty) return
  h.earlyRiceActualJin=qty
  g.edibleGrainJin+=qty
  const value=round(qty*price.rice)
  a.inventoryValueYuan=round(a.inventoryValueYuan+value)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan+value)
  a.ytdGrossRevenueYuan=round(a.ytdGrossRevenueYuan+value)
  assertBalances(a)
  g.batches.push({id:'early-first',crop:'early_rice',label:'小暑早熟块分晒预收',rawWetJin:qty,
    moistureRate:STANDARD_DRY_MOISTURE,standardDryJin:qty,nonEdibleMoldJin:0,
    recordedDate:getSolarTerm(s.solarTermIndex).dateLabel,storageTag:'granary_main'})
  log(s,'farming','河谷早熟块先收 '+qty+' 斤，大暑汇总抵扣。')
}
function harvest(s:GameState,completion:number) {
  const g=s.granary,h=s.harvest,a=s.accounts,t=s.trialPlot,autumn=s.season==='autumn'
  const result=forecast(s,s.currentPlan,completion)
  if(!autumn&&t.active){
    Object.assign(t,evaluateTrialPlotYield(t.method,s.nodes[t.hostTeamId].irrigationCoverage,s.weatherState),
      {completed:true,reportGenerated:true,witnesses:['覃国兴','韦树根']})
    // 已含对照地，只替换处理区相对对照的差额。
    result.rice=Math.max(0,result.rice+Math.round((t.treatedYieldPerMu-t.controlYieldPerMu)*t.totalMu/2))
  }
  const prior=autumn?0:h.earlyRiceActualJin
  result.rice=Math.max(0,result.rice-prior)
  const audit=autumn&&s.year===1957?s.pendingAuditCase:null
  const wet=audit?.wetGrainRawJin??Math.min(10000,Math.floor(result.rice*.86/.76))
  const dry=round(calculateDryWeightJin(wet,.24))
  const mold=audit?.moldLossJin??Math.round(Math.max(0,wet-3*g.dryingYardDailyJin)*(100-s.nodes.hq_granary.durability)/2000)
  const loss=mold+(audit?.unexplainedShortageJin??0)
  // 抢险误农时的损失发生在田里，不能拿期初的仓粮抵，也不能因仓空而免损。
  const fieldLoss=autumn||s.year!==1958?0:MVP_EVENTS.filter(e=>[21,22].includes(e.triggerSolarTermIndex))
    .flatMap(e=>e.choices).reduce((sum,{effect})=>sum+
      (effect.setFlag&&s.storyFlags[effect.setFlag]?Math.max(0,-(effect.grainDeltaJin??0)):0),0)
  result.rice=Math.max(0,result.rice-fieldLoss)
  const rice=Math.max(0,result.rice-loss)
  const qty=rice+result.mixed
  g.moldLossYtdJin+=mold
  g.wetPendingDryJin=0
  const date=getSolarTerm(s.solarTermIndex).dateLabel
  const crop=autumn?'late_rice':'early_rice'
  if(result.rice>=dry) g.batches.push({id:crop+'-sample',label:'首批湿谷复秤',crop,rawWetJin:wet,moistureRate:.24,
    standardDryJin:dry,nonEdibleMoldJin:mold,recordedDate:date,storageTag:'granary_main'})
  const rest=result.rice>=dry?round(result.rice-dry):rice
  for(const [kind,jin] of [[crop,rest],['corn_mixed',result.mixed]] as const)
    if(jin>0) g.batches.push({id:kind+'-'+s.year,label:'各队分晒折干汇总',crop:kind,rawWetJin:jin,moistureRate:STANDARD_DRY_MOISTURE,
      standardDryJin:jin,nonEdibleMoldJin:0,recordedDate:date,storageTag:'granary_main'})
  g.edibleGrainJin+=qty
  const value=round(rice*price.rice+result.mixed*price.corn_mixed)
  a.inventoryValueYuan=round(a.inventoryValueYuan+value)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan+value)
  a.ytdGrossRevenueYuan=round(a.ytdGrossRevenueYuan+value)
  assertBalances(a)
  if(autumn) {
    h.lateRiceActualJin=rice
    h.sugarcaneFreshJin=Math.floor(s.lastSeasonReport!.cashEarnedYuan*.78/price.sugarcane_fresh)
    h.tungAndStarAniseYuan=round(s.lastSeasonReport!.cashEarnedYuan-h.sugarcaneFreshJin*price.sugarcane_fresh)
  }else {
    h.earlyRiceActualJin=prior+rice
    h.lateRiceEstimateJin=Math.round(forecast({...s,season:'autumn'},s.currentPlan,completion).rice)
  }
  h.cornSweetPotatoJin=result.mixed
  s.lastSeasonReport!.grainProducedJin=prior+qty
  log(s,'accounting','分晒后实收 '+qty+'斤，霉谷隔离 '+mold+'斤，主仓外分存 '+Math.ceil(Math.max(0,stock(s)-g.capacityMaxJin))+'斤。')
}

function termDays(i:number) {
  const t=getSolarTerm(i),u=getSolarTerm(i+1)
  return (Date.UTC(u.year,u.month-1,u.day)-Date.UTC(t.year,t.month-1,t.day))/86400000
}
function work(s:GameState) {
  const i=s.solarTermIndex%24,term=getSolarTerm(s.solarTermIndex),days=termDays(s.solarTermIndex),rush=term.isDoubleRush
  const p=s.population,n=s.nodes,g=s.granary,l=s.livestock,plan=s.currentPlan
  const weather:Record<number,GameState['weatherState']>={4:'monsoon_rain',14:'spring_drought',15:'spring_drought',
    19:'monsoon_rain',20:'monsoon_rain',21:'typhoon_gust'}
  s.weatherState=s.year===1958||s.year===1957?weather[i]??'clear':
    s.year>=1972&&i===21&&s.highYield.lodgingRisk?'typhoon_gust':s.year>=1972&&i===4&&s.highYield.lateGreenRisk?'cold_dew_wind':'clear'
  if(s.solarTermIndex===4) auditFirstBatch(s)
  if(s.weatherState==='typhoon_gust') n.water_canal.durability=clamp(n.water_canal.durability-16)
  if(s.weatherState==='spring_drought') n.water_reservoir.durability=clamp(n.water_reservoir.durability-4)
  if(i===6){
    const maintenance=Object.values(n).reduce((v,f)=>v+f.level*12,0)+s.machinery.handTractors*120+(s.machinery.mediumTractors??0)*180
    const paid=spendGeneralCash(s.accounts,maintenance)
    s.accounts.ytdProductionCostYuan=round(s.accounts.ytdProductionCostYuan+paid)
    for(const f of Object.values(n))if(f.level)f.durability=clamp(f.durability-(paid<maintenance?9:1))
    l.forageDryJin+=Math.floor(s.harvest.lateRiceActualJin*.55)
  }
  if(s.youth.arrived&&!s.youth.transformed)s.youth.integrationProgress=clamp(s.youth.integrationProgress+4)
  if(s.youth.assignedPosts.school&&!rush)p.literacyRate=clamp(p.literacyRate+.1)
  if(plan.hydraulicRatio>=10) n.water_canal.durability=clamp(n.water_canal.durability+1)
  water(s)
  for(const node of Object.values(n)) node.pausedForDoubleRush=rush&&node.busyIdleAutoPause
  if(n.slot_education.level&&!n.slot_education.pausedForDoubleRush&&plan.sidelineRatio>0)
    p.literacyRate=clamp(p.literacyRate+.22*n.slot_education.level*(1-p.literacyRate/110))
  const protection=(s.storyFlags.double_rush_health_protected?.45:s.storyFlags.double_rush_health_basic?.75:1)
    /(1+.35*n.slot_medical.level+.25*Number(s.youth.assignedPosts.clinic))
  const malaria=Math.round((rush?90:s.season==='summer'?32:3)*protection*(1+p.fatigue/100))
  const dysentery=Math.round((s.weatherState==='monsoon_rain'?60:rush?48:6)*protection)
  const care=Math.ceil((malaria+dysentery)*.35)
  p.malariaSickPersonDays+=malaria
  p.dysenterySickPersonDays+=dysentery
  p.caregiverPersonDays+=care
  const cap=fieldWork(s,plan,rush)
  const potential=cap.totalDailyUnits*days
  const units=Math.max(0,Math.floor(potential-malaria-dysentery-care))
  const obligatory=construct(s,units)
  const a=s.accounts
  assertBalances(a)
  const trial=s.trialPlot.active&&i>=17&&i<=23?Math.min(6,Math.floor(units*plan.farmingRatio/100)):0
  s.trialPlot.extraLaborDays+=trial
  a.ytdLaborDaysTotal+=Math.max(0,Math.floor(units*(1-plan.reservePoolRatio/100))-obligatory)
  s.cadreTrack.cadreFieldLaborDaysThisSeason+=Math.floor(p.cadreCount*.8*days*cap.plan.farmingRatio/100)
  s.cadreTrack.stage=(['clean','lazy','greedy_food','occupy','embezzle','degenerate'] as const)[Math.floor(s.cadreTrack.score/20)]
  const completion=cap.completion*(units-trial)/(potential||1)
  // 节气逐笔累积，随存档保留；双抢和春播缺工不能靠最后一天补回。
  const report=s.lastSeasonReport!
  const weatherFactor=s.weatherState==='spring_drought'?.92:s.weatherState==='typhoon_gust'?.89:1
  report.fieldSum=(report.fieldSum??0)+Math.min(1.04,completion)*weatherFactor
  const terms=seasonTermCount(s)
  const strict=s.political?.tailCuttingStrict
  const perTerm=(forecast(s,cap.plan,completion).cash+(s.storyFlags.welding&&!rush?350:0))*(strict?.88:1)/terms
  if(strict)s.politicalRisk=clamp(s.politicalRisk-1)
  // 累计折到分再相减，整季收款不丢尾数。
  const elapsed=term.seasonStep+terms-6
  const cash=round(round(perTerm*(elapsed+1))-round(perTerm*elapsed))
  receiveCash(a,cash)
  a.ytdGrossRevenueYuan=round(a.ytdGrossRevenueYuan+cash)
  a.ytdCashCropRevenueYuan=round(a.ytdCashCropRevenueYuan+cash)
  report.cashEarnedYuan=round(report.cashEarnedYuan+cash)
  // 劳动先于弹窗结算。所有选项都庆祝的节日，从触发当期开始轮休。
  const scheduled=eventsByTerm.get(s.solarTermIndex)
  const celebrating=!s.political?.halfMastMourning&&(s.activeFestival||
    (scheduled?.category==='festival'&&scheduled.choices.every(c=>c.effect.triggerFestival)))
  const fatigue=fatigueStep(s,plan)+(rush?4:0)
  p.fatigue=clamp(p.fatigue+(celebrating?Math.min(0,fatigue):fatigue))
  if(celebrating)s.morale=clamp(s.morale+1)
  if(s.political?.halfMastMourning)log(s,'politics','大队下半旗志哀，晒谷场停演，守仓和管水的社员轮班默哀。')
  l.forageDryJin=Math.max(0,l.forageDryJin-days*l.oxenTotal*4)
  const feedNeed=(rush||i===15||i===16)?15*l.oxenTotal:0
  const fodder=Math.min(feedNeed,g.fodderGrainJin)
  g.fodderGrainJin-=fodder
  l.oxenEnergy=clamp(l.oxenEnergy+(fodder<feedNeed?-12:s.season==='winter'?4:rush?-6:0))
  l.oxenSick=Math.max(0,Math.floor((80-l.oxenEnergy)/4))
  l.oxenHealthy=l.oxenTotal-l.oxenSick
  const seed=i===14?seedNeed(s):i===21?n.team1_valley.acreageMu*15:0
  const used=Math.min(seed,g.seedGrainJin)
  if(used<seed){
    report.highlights.push('缺种 '+(seed-used)+'斤，按实播折算。')
    s.storyFlags[i===14?'spring_seed_short':'late_seed_short']=true
  }
  g.seedGrainJin-=used
  g.edibleGrainJin+=used+fodder
  a.ytdProductionCostYuan=round(a.ytdProductionCostYuan+issue(s,used+fodder))
  const springFactor=(s.storyFlags.spring_delayed?.9:1)*(s.storyFlags.spring_seed_short?.6:1)
  if(i===22) firstCut(s,report.fieldSum/5*springFactor)
  if(i===17) s.storyFlags.spring_delayed=report.fieldSum<5
  if(i===5||i===23) {
    harvest(s,report.fieldSum/terms*(i===23?springFactor:s.storyFlags.late_seed_short?.6:1))
    if(s.fertilizerBookValue){
      consumeMaterial(s,s.fertilizerBookValue)
      s.fertilizerBookValue=s.machinery.fertilizerStockTons=0
    }
    if(i===23&&s.storyFlags.late_seed_short) s.harvest.lateRiceEstimateJin=Math.round(s.harvest.lateRiceEstimateJin*.6)
  }
  feed(s,days)
  if(![stock(s),allGrain(s),s.population.literacyRate,s.population.fatigue,s.trust,s.morale,report.fieldSum].every(Number.isFinite))
    throw new Error(term.dateLabel+'粮食或出勤记录异常')
  assertBalances(a)
  log(s,'farming',term.farmingCue+' 农时完成 '+Math.round(completion*100)+'%，病休及照护 '+(malaria+dysentery+care)+'人日。')
}

function consumeMaterial(s:GameState,cost:number){
  const a=s.accounts
  s.materialBookValue=round(s.materialBookValue-cost)
  a.inventoryValueYuan=round(a.inventoryValueYuan-cost)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan-cost)
  a.ytdProductionCostYuan=round(a.ytdProductionCostYuan+cost)
  assertBalances(a)
}
function closeSeason(s:GameState){
  const p=s.currentPlan
  if(p.laborSystem==='dazhai'){
    const good=reviewQuality(s)>=1
    s.trust=clamp(s.trust+(good?1:-3))
    if(!good)s.lastSeasonReport!.highlights.push('公议拖久了，社员说记成了大概工。')
  }
  if(p.laborSystem==='quota'&&!s.quotaPatches.includes('democratic_pairing'))s.morale=clamp(s.morale-1)
  if(s.youth.assignedPosts.accounting)s.accounts.auditRiskScore=clamp(s.accounts.auditRiskScore-1)
  const hungry=s.population.cohorts.some(c=>vulnerable(c)&&c.grainOnHandJin<=0)
  s.consecutiveFamineSeasons=hungry&&s.granary.edibleGrainJin<=0?s.consecutiveFamineSeasons+1:0
  const calm=['normal_construction','adjustment_recovery','post_gang_turn','reform_transition'].includes(s.political?.climate??'normal_construction')
  if(calm&&s.trust>=60&&!s.accounts.custodyDiscrepancyUnresolved)s.politicalRisk=clamp(s.politicalRisk-4)
  else if(s.trust>=76&&s.accounts.auditRiskScore<25)s.politicalRisk=clamp(s.politicalRisk-2)
  const r=s.lastSeasonReport!
  r.highlights.push('病休 '+(s.population.malariaSickPersonDays+s.population.dysenterySickPersonDays)+'人日，照护 '+s.population.caregiverPersonDays+'人日。',
    '本季基建验收 '+r.completedUpgrades.length+' 项，季末信任 '+s.trust+'。')
  checkFailure(s)
}
function completeTerm(s:GameState) {
  s.timeOfDay='day'
  const i=s.solarTermIndex
  s.phase='season_running'
  if(s.year===1974&&s.season==='winter'&&i%6===3){
    s.phase='cadre_debate'
    s.speed=0
    s.debate=createDebateSession('debate_1974_mechanization')
    return finish(s)
  }
  if(s.year===1983&&s.season==='spring'&&i%6===1&&!s.storyFlags.debate_1983_contract){
    s.phase='cadre_debate'
    s.speed=0
    s.debate=createDebateSession('debate_1983_contract')
    return finish(s)
  }
  if(i===26){
    s.phase='commune_transition'
    s.speed=0
    Object.assign(s.communeTransition,{transferredGrainJin:stock(s),transferredOxen:s.livestock.oxenTotal,
      transferredCashYuan:s.accounts.cashYuan,transferredDebtYuan:s.accounts.payablesYuan,
      unpaidWorkdaysCarried:s.accounts.ytdLaborDaysTotal,
      disputedRequisitionItems:s.accounts.custodyDiscrepancyUnresolved?['犁耙账实差异随册待核']:[]})
    return finish(s)
  }
  if(i%6!==5){
    enterTerm(s,i+1)
    return finish(s)
  }
  s.speed=0
  closeSeason(s)
  if(s.gameOver)return finish(s)
  const key=s.year===1959&&s.season==='autumn'?'debate_1959_canteen':
    s.year===1962&&s.season==='spring'?'debate_1962_sixty':
    s.year===1964&&s.season==='autumn'?'debate_1964_sugarcane':
    s.year===1966&&s.season==='autumn'?'debate_1966_red_guard_office':
    s.year===1967&&s.season==='spring'?'debate_1967_spring_plow':
    s.year===1968&&s.season==='summer'?'debate_1968_seven_three':
    s.year===1971&&s.season==='autumn'?'debate_1971_lin_biao':
    s.year===1976&&s.season==='autumn'?'debate_1976_post_gang':
    s.year===1979&&s.season==='spring'?'debate_1979_reform_road':
    s.year===1983&&s.season==='spring'?'debate_1983_contract':null
  if(key&&!s.storyFlags[key]){
    s.phase='cadre_debate'
    s.debate=createDebateSession(key)
  }else if(s.year===1983){
    s.phase='act5_disposal'
    s.disposalAct5.activated=true
  }else s.phase=s.season==='autumn'?'autumn_ledger':'season_summary'
  return finish(s)
}
const passingId='v7_pol_1976_mao_passing'
function announcePassing(s:GameState) {
  s.storyFlags.mao_passing_1976_announced=true
  s.political=politicalAt(s.solarTermIndex,s.storyFlags,s.political,s.weatherState)
}
export function endMourningScene(state:GameState):GameState {
  if(state.phase!=='mourning_scene')return state
  const s=structuredClone(state)
  s.storyFlags.mao_memorial_1976_completed=true
  s.activeMourning=null
  s.political=politicalAt(s.solarTermIndex,s.storyFlags,s.political,s.weatherState)
  s.phase='season_running'
  return finish(s)
}
export function endFestivalScene(state:GameState):GameState {
  if(state.phase!=='festival_scene')return state
  const s=structuredClone(state)
  s.activeFestival=null
  s.timeOfDay='day'
  return completeTerm(s)
}

export function resolveEventTimeOfDay(e:GameEvent):TimeOfDay {
  return e.timeOfDay ?? (e.category==='festival'||e.venue==='evening_committee'?'night':'day')
}

const defaultVenue=(type:FestivalType)=>type==='august_first'?'riverbank':'square'

function festivalState(event:GameEvent,index:number,type:FestivalType,
  selected?:EventChoiceEffect['triggerFestival']):ActiveFestivalState {
  const details=selected ?? event.choices[0]?.effect.triggerFestival
  return {
    eventId:event.id,type,title:details?.title ?? event.title,
    venue:selected?.venue ?? event.festivalVenue ?? details?.venue ?? defaultVenue(type),
    timeOfDay:selected?.timeOfDay ?? resolveEventTimeOfDay(event),
    activeUntilSolarTermIndex:index,
    herderRelievedByCadre:Boolean(details?.herderRelievedByCadre),
    famineQuiet:event.id==='v7_fest_1961_famine_spring_festival'||Boolean(details?.famineQuiet),
  }
}

function eventAt(s:GameState) {
  const index=s.phase==='commune_transition'?24:s.solarTermIndex
  if(index===24&&s.phase!=='commune_transition')return false
  const e=eventsByTerm.get(index)
  if(!e||s.triggeredEventIds.includes(e.id)) return false
  if(e.id===passingId)announcePassing(s)
  s.activeEvent=structuredClone(e)
  s.triggeredEventIds.push(e.id)
  s.phase='event_modal'
  s.timeOfDay=resolveEventTimeOfDay(e)
  s.activeFestival=e.category==='festival'&&!s.political?.halfMastMourning&&e.festivalType
    ? festivalState(e,s.solarTermIndex,e.festivalType) : null
  return true
}
export function stepSolarTerm(state:GameState):GameState {
  if(state.phase!=='season_running') return state
  const s=checkFailure(structuredClone(state))
  if(s.gameOver) return s
  s.solarTermProgressSec=0
  // September 18 precedes the equinox. Leave its production tick for after dismissal.
  if(s.solarTermIndex===V12_MOURNING_MEMORIAL_EVENT.triggerSolarTermIndex&&eventAt(s))return finish(s)
  work(s)
  return eventAt(s)?finish(s):completeTerm(s)
}
export function tickRealtime(state:GameState,deltaSec:number):GameState {
  if(state.phase!=='season_running'||!state.speed||!Number.isFinite(deltaSec)||deltaSec<=0) return state
  let time=state.solarTermProgressSec+deltaSec*state.speed,s=state
  while(time>=SECONDS_PER_SOLAR_TERM&&s.phase==='season_running'){
    const next=stepSolarTerm(s)
    if(next===s) return s
    s=next
    time-=SECONDS_PER_SOLAR_TERM
  }
  return s.phase==='season_running'?{...s,solarTermProgressSec:time}:s
}
export function resolveEventChoice(state:GameState,choiceId:string):GameState {
  if(state.activeEvent?.id==='v13_final_1983_mass_assembly'){
    const choice=state.activeEvent.choices.find(c=>c.id===choiceId)
    if(state.phase!=='event_modal'||!choice)return state
    const event=state.activeEvent
    const next=executeAct5Cut4FinalAssembly(state,choiceId as 'unified_collective'|'split_household')
    if(next===state)return state
    next.lastEventFeedback={eventId:event.id,eventTitle:event.title,choiceLabel:choice.label,
      timeOfDay:'dusk',speakerName:event.speakerName,speakerRole:event.speakerRole,portrait:event.portrait,
      outcomeText:choice.outcomeText,deltas:{}}
    return next
  }
  const choice=state.activeEvent?.choices.find(c=>c.id===choiceId)
  if(state.phase!=='event_modal'||!choice||((choice.requiresReserveLabor||choice.effect.useReserveLabor)&&state.currentPlan.reservePoolRatio<5)
    ||state.accounts.cashYuan<(choice.requiresCashYuan??0)
    ||(choice.requiresEvidenceId&&!state.evidenceBag.some(c=>c.unlocked&&c.id===choice.requiresEvidenceId))) return state
  const s=structuredClone(state),e=choice.effect,a=s.accounts,g=s.granary,p=s.population
  const cash=e.cashDeltaYuan??0,acc=e.publicAccumulationDelta??0,welfare=e.publicWelfareDelta??0
  if(a.publicAccumulationYuan+acc<0||a.publicWelfareYuan+welfare<0) return state
  const rest=round(cash-acc-welfare)
  a.cashYuan=round(a.cashYuan+acc+welfare)
  a.publicAccumulationYuan=round(a.publicAccumulationYuan+acc)
  a.publicWelfareYuan=round(a.publicWelfareYuan+welfare)
  if(rest>=0) receiveCash(a,rest)
  else spendGeneralCash(a,-rest)
  const grain=e.grainDeltaJin??0
  if(grain>0&&e.setFlag==='weak_households_protected'){
    p.cohorts=updateHouseholdCohortsGrain(p.cohorts,0,0,1,grain)
  }else if(grain>0){
    g.edibleGrainJin+=grain
    a.inventoryValueYuan=round(a.inventoryValueYuan+grain*price.rice)
    a.incomeDistributionYuan=round(a.incomeDistributionYuan+grain*price.rice)
  }else if(grain<0&&s.solarTermIndex!==21&&s.solarTermIndex!==22){
    const loss=Math.min(-grain,g.edibleGrainJin)
    issue(s,loss)
    if(loss<-grain) log(s,'accounting','仓存不足，核实损耗 '+loss+'斤。')
  }
  s.trust=clamp(s.trust+(e.trustDelta??0))
  s.morale=clamp(s.morale+(e.moraleDelta??0))
  s.politicalRisk=clamp(s.politicalRisk+(e.politicalRiskDelta??0))
  p.fatigue=clamp(p.fatigue+(e.fatigueDelta??0))
  p.literacyRate=clamp(p.literacyRate+(e.literacyDelta??0))
  a.auditRiskScore=clamp(a.auditRiskScore+(e.auditRiskDelta??0))
  s.cadreTrack.score=clamp(s.cadreTrack.score+(e.cadreCorruptionDelta??0))
  s.nodes.hq_granary.durability=clamp(s.nodes.hq_granary.durability+(e.granaryDurabilityDelta??0))
  s.nodes.water_canal.durability=clamp(s.nodes.water_canal.durability+(e.canalDurabilityDelta??0))
  if(e.setFlag) s.storyFlags[e.setFlag]=true
  if(state.activeEvent!.id===passingId)announcePassing(s)
  const politics=s.political!
  politics.movementIntensity=clamp(politics.movementIntensity+(e.movementIntensityDelta??0))
  if(e.setPoliticalClimate)politics.climate=e.setPoliticalClimate
  if(e.setCadreStanding)politics.cadreStanding=e.setCadreStanding
  if(e.setTailCuttingStrict!==undefined)politics.tailCuttingStrict=e.setTailCuttingStrict
  if(e.setFlag==='women_mill_trial_approved') p.waterMillFreedWomen=Math.max(45,p.waterMillFreedWomen)
  if(e.triggerTrialPlot){
    s.trialPlot.active=true
    s.trialPlot.seasonStarted='1958春'
    s.trialPlot.method=e.setFlag==='trial_method_extreme'?'extreme_dense':
      s.currentPlan.trialMethod==='improved_seed'?'improved_seed':'rational_dense'
  }
  if(e.setFlag==='trial_method_skipped') s.trialPlot.active=false
  for(const card of s.evidenceBag) if(card.id===e.unlockEvidenceId) card.unlocked=true
  const event=state.activeEvent!
  const householdGain=p.cohorts.reduce((sum,c,i)=>sum+c.grainOnHandJin-state.population.cohorts[i].grainOnHandJin,0)
  const changes={
    grainDeltaJin:round(g.edibleGrainJin-state.granary.edibleGrainJin+householdGain),
    cashDeltaYuan:round(a.cashYuan-state.accounts.cashYuan),
    trustDelta:s.trust-state.trust,moraleDelta:s.morale-state.morale,
    fatigueDelta:round(p.fatigue-state.population.fatigue),politicalRiskDelta:s.politicalRisk-state.politicalRisk,
    canalDurabilityDelta:s.nodes.water_canal.durability-state.nodes.water_canal.durability,
    granaryDurabilityDelta:s.nodes.hq_granary.durability-state.nodes.hq_granary.durability,
  }
  s.lastEventFeedback={eventId:event.id,eventTitle:event.title,choiceLabel:choice.label,
    timeOfDay:resolveEventTimeOfDay(event),
    speakerName:event.speakerName,speakerRole:event.speakerRole,portrait:event.portrait,outcomeText:choice.outcomeText,
    deltas:Object.fromEntries(Object.entries(changes).filter(([,value])=>value!==0))}
  log(s,'politics',choice.outcomeText)
  s.activeEvent=null
  s.activeFestival=null
  if(event.id===V12_MOURNING_MEMORIAL_EVENT.id){
    if(!politics.halfMastMourning)announcePassing(s)
    s.activeMourning={eventId:event.id,dateLabel:'1976年9月18日 下午三时',title:'红旗大队晒谷场全村追悼大会'}
    s.phase='mourning_scene'
    s.speed=0
    s.timeOfDay='day'
    finish(s)
  }else if(e.triggerFestival&&!politics.halfMastMourning){
    s.activeFestival=festivalState(event,s.solarTermIndex,e.triggerFestival.type,e.triggerFestival)
    s.timeOfDay=s.activeFestival.timeOfDay
    s.phase='festival_scene'
    s.speed=0
    finish(s)
  }else if(event.triggerSolarTermIndex===24){
    s.timeOfDay='day'
    s.phase='cadre_debate'
    s.debate=createDebateSession('debate_1958_leap')
    finish(s)
  }else completeTerm(s)
  const added=s.evidenceBag.find(c=>c.unlocked&&!state.evidenceBag.some(old=>old.id===c.id&&old.unlocked))
  if(added) s.lastEventFeedback.unlockedEvidenceTitle=added.title
  return s
}
export function continueFromSeasonSummary(state:GameState):GameState {
  if(state.phase!=='season_summary') return state
  if((state.year===1962&&!state.privatePlotsRestored)||(state.fourCleanups.triggered&&!state.fourCleanups.completed)||
    (state.year===1967&&!state.massVerdictCompleted))return state
  return nextSeason(state)
}
export function executeAutumnSettlement(state:GameState,plan:AutumnSettlementPlan):GameState {
  if(state.phase!=='autumn_ledger')return state
  const {s,report}=settle(state,plan)
  s.lastDistribution=structuredClone(plan)
  s.lastAutumnReport=report
  return checkFailure(s).gameOver?s:nextSeason(s)
}
function nextSeason(s:GameState){
  const next=featuredSeasons.find(f=>f.index>s.solarTermIndex)!
  return carryToSeason(s,next.year,next.season)
}
function allGrain(s:GameState){
  return stock(s)+s.population.cohorts.reduce((total,c)=>total+c.grainOnHandJin,0)
}
// Only simulate missing seasons. Autumn closes the production year, even in a partial gap.
export function advanceInterveningYears(state:GameState,targetYear:number,targetSeason:GameState['season']):GameState{
  const next=featuredSeasons.find(f=>f.index>state.solarTermIndex)
  if(!next||next.year!==targetYear||next.season!==targetSeason)return state
  if(state.phase==='autumn_ledger')return executeAutumnSettlement(state,getDefaultAutumnSettlementPlan(state))
  return continueFromSeasonSummary(state)
}
function carryToSeason(state:GameState,targetYear:number,targetSeason:GameState['season']):GameState{
  const target=getSolarTermForYearSeason(targetYear,targetSeason,0).index
  const next=featuredSeasons.find(f=>f.index>state.solarTermIndex)
  if(!next||next.index!==target||state.solarTermIndex%6!==5||state.gameOver||
    !['season_summary','autumn_ledger'].includes(state.phase))return state
  const fromYear=getSolarTerm(state.solarTermIndex-5).year
  let s=structuredClone(state)
  const summaryLines:string[]=[]
  const oldJournal=s.journal.length
  const oldReport=s.lastSeasonReport
  for(let start=state.solarTermIndex+1;start<target;start+=6){
    enterTerm(s,start)
    s.currentPlan=getDefaultSeasonalPlan(s)
    s.currentPlan.enableTrialPlot=false
    if(s.year>=1983)s.currentPlan.activeProjectNodeId=null
    s.cadreTrack.cadreFieldLaborDaysThisSeason=0
    if(s.season==='winter')beginProductionYear(s)
    Object.assign(s.population,{malariaSickPersonDays:0,dysenterySickPersonDays:0,caregiverPersonDays:0})
    const label=s.year+({spring:'春',summer:'夏',autumn:'秋',winter:'冬'}[s.season])
    s.lastSeasonReport={seasonLabel:label,grainProducedJin:0,cashEarnedYuan:0,completedUpgrades:[],highlights:[]}
    const grain=allGrain(s),cash=s.accounts.cashYuan
    for(let j=0;j<6;j++){
      if(j)enterTerm(s,start+j)
      work(s)
      assertBalances(s.accounts)
    }
    closeSeason(s)
    if(s.gameOver)return finish(s)
    const gross=s.lastSeasonReport.grainProducedJin
    if(s.season==='autumn'){
      const prior=s.lastDistribution
      const plan=getDefaultAutumnSettlementPlan(s)
      if(prior)Object.assign(plan,{basicRationRatio:prior.basicRationRatio,accumulationRate:prior.accumulationRate,
        welfareRate:prior.welfareRate,cadreSubsidyRate:prior.cadreSubsidyRate,collectiveReserveAddJin:prior.collectiveReserveAddJin})
      s=settle(s,plan).s
      assertBalances(s.accounts)
      if(checkFailure(s).gameOver)return finish(s)
    }
    summaryLines.push(label+'收粮'+gross+'斤，户仓合计增减'+round(allGrain(s)-grain)+'斤，现款增减'+round(s.accounts.cashYuan-cash)+'元。'+
      (s.lastSeasonReport?.completedUpgrades.join('、')||''))
  }
  s.journal.length=oldJournal
  if(summaryLines.length)log(s,'accounting','年景结转清册：'+summaryLines.join(' '))
  s.lastSeasonReport=oldReport
  enterTerm(s,target)
  s.campaignChapterIndex=next.chapterIndex
  s.yearCarryoverReport=summaryLines.length?{fromYear,toYear:targetYear,yearsSkipped:Math.max(0,targetYear-fromYear-1),
    summaryLines,grainDelta:round(allGrain(s)-allGrain(state)),cashDelta:round(s.accounts.cashYuan-state.accounts.cashYuan),
    literacyDelta:round(s.population.literacyRate-state.population.literacyRate)}:null
  s.persuadedFactionsThisSeason=[]
  s.phase='assembly'
  s.speed=0
  s.currentPlan=getDefaultSeasonalPlan(s)
  return finish(s)
}
export function confirmCommuneTransition(state:GameState):GameState {
  if(state.phase!=='commune_transition'||state.communeTransition.executed) return state
  const s=structuredClone(state)
  s.communeTransition.executed=true
  s.orgEra='commune_brigade'
  s.brigadeName=s.communeTransition.newSealName
  s.playerTitle='生产大队党支部书记'
  const requisition=spendGeneralCash(s.accounts,360)
  s.communeTransition.disputedRequisitionItems.push('公社调用运输款'+requisition+'元，留收条待退。')
  s.communeTransition.requisitionYuan=requisition
  if(!eventAt(s)){
    s.phase='cadre_debate'
    s.debate=createDebateSession('debate_1958_leap')
  }
  return finish(s)
}
