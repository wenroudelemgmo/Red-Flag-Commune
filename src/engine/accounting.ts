import type { AutumnSettlementPlan, AutumnSettlementReport, GameState, SevenAccountsState } from './types'
import { CADRE_SUBSIDY_MAX_RATIO, COOP_1956_MAX_ACCUMULATION_RATE, COOP_1956_MAX_WELFARE_RATE,
  OPENING_CASH_FUNDS, REFERENCE_PRICES_YUAN_PER_JIN as prices, STANDARD_DRY_MOISTURE } from './constants'
import { clamp, laborWeight, round, updateHouseholdCohortsGrain, vulnerable } from './agronomy'
import { getSolarTerm } from '../data'

export function calculateDryWeightJin(wetJin:number,moistureBefore:number,moistureAfter=STANDARD_DRY_MOISTURE):number {
  if(!(wetJin>=0 && moistureBefore>=0 && moistureBefore<1 && moistureAfter>=0 && moistureAfter<1))
    throw new RangeError('须用非负市斤及 [0,1) 含水率')
  return wetJin*(1-moistureBefore)/(1-moistureAfter)
}
export function calculateMaxCadreSubsidyDays(baseLaborDays:number):number {
  return Math.floor(baseLaborDays*CADRE_SUBSIDY_MAX_RATIO/(1-CADRE_SUBSIDY_MAX_RATIO))
}
export function verifyCashFundsBalance(a:SevenAccountsState) {
  const totalCash=a.cashYuan
  const sumFunds=round(a.publicAccumulationYuan+a.publicWelfareYuan+a.productionFeeFundYuan+a.pendingDistributionCashYuan)
  const diff=round(totalCash-sumFunds)
  return {totalCash,sumFunds,diff,balanced:diff===0}
}

export function receiveCash(a:SevenAccountsState,amount:number) {
  if(!Number.isFinite(amount)||amount<0) throw new RangeError('收款数目不合')
  amount=round(amount)
  a.cashYuan=round(a.cashYuan+amount)
  a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan+amount)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan+amount)
  assertBalances(a)
}

// 先用待分配款，生产费垫付部分转入收入分配账。支出与购入实物分别结转。
export function spendGeneralCash(a:SevenAccountsState,amount:number,purchase=false) {
  if(!Number.isFinite(amount)||amount<0) throw new RangeError('付款数目不合')
  amount=round(amount)
  const fromPending=Math.min(amount,a.pendingDistributionCashYuan)
  const fromProd=Math.min(round(amount-fromPending),a.productionFeeFundYuan)
  const paid=round(fromPending+fromProd)
  a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan-fromPending)
  a.productionFeeFundYuan=round(a.productionFeeFundYuan-fromProd)
  a.cashYuan=round(a.cashYuan-paid)
  if(purchase) a.inventoryValueYuan=round(a.inventoryValueYuan+paid)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan+(purchase?fromProd:-fromPending))
  assertBalances(a)
  return paid
}

export function verifySevenAccountsBalance(a:SevenAccountsState) {
  const leftTotal=round(a.incomeDistributionYuan+a.productionFeeFundYuan+a.publicAccumulationYuan+
    a.publicWelfareYuan+a.fixedFundYuan+a.payablesYuan)
  const rightTotal=round(a.cashYuan+a.inventoryValueYuan+a.fixedAssetsYuan+a.receivablesYuan)
  const diff=round(leftTotal-rightTotal)
  return {leftTotal,rightTotal,diff,balanced:diff===0}
}

export function assertBalances(a:SevenAccountsState) {
  const cash=verifyCashFundsBalance(a),books=verifySevenAccountsBalance(a)
  if(Object.values(a).some(x=>typeof x==='number'&&!Number.isFinite(x))||
    cash.diff!==0||books.diff!==0||Math.min(a.fixedAssetsYuan,a.fixedFundYuan,a.inventoryValueYuan,a.publicAccumulationYuan,a.publicWelfareYuan,
    a.productionFeeFundYuan,a.pendingDistributionCashYuan)<0)
    throw new Error('请复核账目，现金差 '+cash.diff+' 元，七账差 '+books.diff+' 元。')
}

// 只在动工付料款，验收只做固定财产和固定基金的对记。
export function applyConstructionCompletionAccounting(accounts:SevenAccountsState,cashMaterialCostYuan:number,valuationYuan:number,obligatoryDays:number):SevenAccountsState {
  const laborValue=valuationYuan-cashMaterialCostYuan
  if(!(laborValue>=0&&cashMaterialCostYuan>=0&&obligatoryDays>=0)) throw new RangeError('工程估值或工料数异常')
  return {...accounts,fixedAssetsYuan:round(accounts.fixedAssetsYuan+valuationYuan),
    fixedFundYuan:round(accounts.fixedFundYuan+valuationYuan),
    ytdObligatoryLaborDays:accounts.ytdObligatoryLaborDays+obligatoryDays}
}

export function stock(s:GameState) {
  const g=s.granary
  return g.edibleGrainJin+g.seedGrainJin+g.fodderGrainJin+g.collectiveReserveJin
}

// 出库按移动加权平均结转；封种、封储只换用途，不出账。
export function issue(s:GameState,jin:number) {
  const a=s.accounts,g=s.granary
  if(jin<0||jin>g.edibleGrainJin+1e-6) throw new RangeError('超出可食库存')
  const cost=round((a.inventoryValueYuan-s.materialBookValue)*jin/(stock(s)||1))
  g.edibleGrainJin=Math.max(0,g.edibleGrainJin-jin)
  a.inventoryValueYuan=round(a.inventoryValueYuan-cost)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan-cost)
  assertBalances(a)
  return cost
}
export function buyGrain(s:GameState,request:number) {
  if(s.storyFlags.resale_frozen)return 0
  const a=s.accounts,g=s.granary
  const available=round(a.pendingDistributionCashYuan+a.productionFeeFundYuan)
  const unit=prices.resale_grain_buy
  let qty=Math.floor(clamp(request,Math.min(g.resaleQuotaAvailableJin,Math.floor(available/unit)+1)))
  if(round(qty*unit)>available) qty--
  if(!qty) return 0
  const cost=round(qty*prices.resale_grain_buy)
  spendGeneralCash(a,cost,true)
  g.resaleQuotaAvailableJin-=qty
  g.edibleGrainJin+=qty
  g.batches.push({id:'resale-'+g.batches.length,label:'粮站平价返销',crop:'resale_grain',rawWetJin:qty,
    moistureRate:STANDARD_DRY_MOISTURE,standardDryJin:qty,nonEdibleMoldJin:0,
    recordedDate:getSolarTerm(s.solarTermIndex).dateLabel,storageTag:'granary_main'})
  return qty
}

export function checkFailure(s:GameState):GameState {
  if(s.accounts.illegalReserveUsed||s.accounts.auditRiskScore>=100)
    s.gameOver={code:'audit_collapse',title:'清账停职',detail:s.accounts.illegalReserveUsed?'未经批准开仓动了储备粮，县里派人来查账。':'账上多笔收支说不清，县里派人来清账。'}
  else if(s.politicalRisk>=100||s.debate?.authority===0)
    s.gameOver={code:'political_removal',title:'停职审查',detail:'上级决定暂停你的职务，等候组织审查。'}
  else if(s.consecutiveFamineSeasons>=2)
    s.gameOver={code:'famine',title:'连续两季断粮',detail:'弱户口粮已尽，未能落实接济。'}
  if(s.gameOver){s.phase='game_over';s.speed=0}
  return s
}

export function settle(state:GameState,p:AutumnSettlementPlan) {
  const s=structuredClone(state), a=s.accounts,g=s.granary,h=s.harvest
  const warnings:string[]=[]
  const audit=s.pendingAuditCase
  if(s.year===1959&&s.yieldReportMode==='conceal_ration'){
    s.politicalRisk=clamp(s.politicalRisk+12)
    a.auditRiskScore=clamp(a.auditRiskScore+12)
    s.storyFlags.dual_ledger=true
  }
  if(audit&&!audit.resolution){
    const thorough=p.auditChoice==='thorough_check',cover=p.auditChoice==='cover_up'
    audit.resolution=p.auditChoice
    audit.resolved=thorough
    a.custodyDiscrepancyUnresolved=!thorough
    a.auditRiskScore=clamp(a.auditRiskScore+(thorough?-20:cover?55:15))
    // [设] 犁、耙分别估 18、12 元。无单支出据实冲现金，掩盖时暂挂待查往来。
    const change=cover?0:18*audit.unrecordedPlowCount-(thorough?12*audit.undeliveredHarrowCount:0)
    a.fixedAssetsYuan+=change
    a.fixedFundYuan+=change
    const loss=audit.missingReceiptYuan
    const unpaid=round(loss-spendGeneralCash(a,loss))
    a.payablesYuan=round(a.payablesYuan+unpaid)
    a.incomeDistributionYuan=round(a.incomeDistributionYuan-unpaid)
    if(cover) {
      a.receivablesYuan=round(a.receivablesYuan+loss)
      a.incomeDistributionYuan=round(a.incomeDistributionYuan+loss)
    }
    else {
      a.ytdProductionCostYuan=round(a.ytdProductionCostYuan+loss)
    }
    if(!thorough) warnings.push(cover?'犁耙未清，无票款挂账，灰账待查。':'补登犁并核销无票款，未交耙仍待追查。')
    s.trust=clamp(s.trust+(thorough?4:cover?-8:-2))
  }
  if(buyGrain(s,p.buyResaleGrainJin)<p.buyResaleGrainJin) warnings.push('返销按实有现款和额度交付。')
  const paid=clamp(p.taxAndQuotaPaidJin,Math.min(g.edibleGrainJin,h.stateTaxGrainDueJin+h.statePurchaseQuotaJin))
  const tax=Math.min(paid,h.stateTaxGrainDueJin)
  a.ytdAgriculturalTaxYuan=round(a.ytdAgriculturalTaxYuan+issue(s,tax))
  issue(s,paid-tax)
  const sale=round((paid-tax)*prices.rice)
  receiveCash(a,sale)
  if(paid<h.stateTaxGrainDueJin+h.statePurchaseQuotaJin){
    warnings.push('征购未交足，余数须另行报核。')
    s.politicalRisk=clamp(s.politicalRisk+15)
  }
  function seal(q:number) {
    const amount=clamp(q,g.edibleGrainJin)
    g.edibleGrainJin-=amount
    if(amount<q) warnings.push('实粮不足，封存按实数办理。')
    return amount
  }
  g.seedGrainJin+=seal(p.seedReservedJin)
  g.fodderGrainJin+=seal(p.fodderReservedJin)
  g.collectiveReserveJin+=seal(p.collectiveReserveAddJin)
  const grain=g.edibleGrainJin
  const base=Math.max(0,a.ytdLaborDaysTotal-a.ytdCadreSubsidyDays)
  const rate=clamp(p.cadreSubsidyRate,CADRE_SUBSIDY_MAX_RATIO)
  const violation=p.cadreSubsidyRate>CADRE_SUBSIDY_MAX_RATIO
  if(violation)s.storyFlags.subsidy_excess=true
  if(violation) warnings.push('社务补贴超限，实发已按总劳动日的2%封顶。')
  a.ytdCadreSubsidyDays=Math.min(calculateMaxCadreSubsidyDays(base),Math.floor(base*rate/(1-rate)))
  a.ytdLaborDaysTotal=base+a.ytdCadreSubsidyDays
  const topup=Math.min(a.pendingDistributionCashYuan,Math.max(0,a.incomeDistributionYuan),
    Math.max(0,round(OPENING_CASH_FUNDS.productionFeeFundYuan-a.productionFeeFundYuan)))
  a.productionFeeFundYuan=round(a.productionFeeFundYuan+topup)
  a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan-topup)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan-topup)
  assertBalances(a)
  const net=Math.max(0,a.incomeDistributionYuan)
  const acc=Math.min(a.pendingDistributionCashYuan,round(net*clamp(p.accumulationRate,COOP_1956_MAX_ACCUMULATION_RATE)))
  const welfare=Math.min(round(a.pendingDistributionCashYuan-acc),round(net*clamp(p.welfareRate,COOP_1956_MAX_WELFARE_RATE)))
  if(p.welfareRate>.02||p.accumulationRate>.08) warnings.push('按高级社公积金8%、公益金2%上限提留。')
  a.publicAccumulationYuan=round(a.publicAccumulationYuan+acc)
  a.publicWelfareYuan=round(a.publicWelfareYuan+welfare)
  a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan-acc-welfare)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan-acc-welfare)
  assertBalances(a)
  const value=base?round(net-acc-welfare):0
  a.lastWorkdayValueYuan=base?value/a.ytdLaborDaysTotal:0
  const cost=issue(s,grain)
  const aid=Math.min(Math.floor(a.publicWelfareYuan*grain/(cost||1)),Math.floor(grain*.04))
  const subsidy=round(cost*aid/(grain||1))
  a.publicWelfareYuan=round(a.publicWelfareYuan-subsidy)
  a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan+subsidy)
  a.incomeDistributionYuan=round(a.incomeDistributionYuan+subsidy)
  assertBalances(a)
  const before=s.population.cohorts
  const pooled=s.currentPlan.laborSystem==='dazhai'&&s.trust>=70&&s.cadreTrack.cadreFieldLaborDaysThisSeason>0
  const paired=s.currentPlan.laborSystem==='quota'&&s.quotaPatches.includes('democratic_pairing')
  const after=updateHouseholdCohortsGrain(before,0,grain-aid,Math.max((pooled||paired) ? .85 : .5,clamp(p.basicRationRatio,.9)),aid)
  const weights=before.reduce((n,c)=>n+laborWeight(c),0)
  const share=(c:typeof before[number])=>pooled?c.population/s.population.totalPeople:laborWeight(c)/(weights||1)
  let remaining=value,foodCost=round(cost-subsidy),shortfall=0
  const cashBudget=round(a.pendingDistributionCashYuan*.15)
  const positiveClaims=after.map((c,i)=>{
    const weakPeople=before.filter(vulnerable).reduce((n,h)=>n+h.population,0)
    const ration=c.grainOnHandJin-before[i].grainOnHandJin-(vulnerable(c)?aid*c.population/(weakPeople||1):0)
    return Math.max(0,value*share(c)-cost*ration/(grain||1))
  })
  const claimTotal=positiveClaims.reduce((x,y)=>x+y,0)
  let budget=cashBudget
  for(const [i,c] of after.entries()){
    const last=i===after.length-1
    const entitlement=last?remaining:round(value*share(c))
    const weakPeople=before.filter(vulnerable).reduce((n,h)=>n+h.population,0)
    const ration=c.grainOnHandJin-before[i].grainOnHandJin-(vulnerable(c)?aid*c.population/(weakPeople||1):0)
    const charge=last?foodCost:round(cost*ration/(grain||1))
    remaining=round(remaining-entitlement)
    foodCost=round(foodCost-charge)
    const balance=round(entitlement-charge)
    const payout=Math.min(budget,Math.max(0,balance),round(cashBudget*positiveClaims[i]/(claimTotal||1)))
    budget=round(budget-payout)
    const owed=round(Math.max(0,balance-payout)),debt=Math.max(0,-balance)
    c.cashReceivableYuan=round(c.cashReceivableYuan+owed)
    c.debtToCollectiveYuan=round(c.debtToCollectiveYuan+debt)
    a.payablesYuan=round(a.payablesYuan+owed)
    a.receivablesYuan=round(a.receivablesYuan+debt)
    a.cashYuan=round(a.cashYuan-payout)
    a.pendingDistributionCashYuan=round(a.pendingDistributionCashYuan-payout)
    a.incomeDistributionYuan=round(a.incomeDistributionYuan-balance)
    assertBalances(a)
    shortfall+=owed
  }
  s.population.cohorts=after
  const weakCohortDaysAfter=Math.min(...after.filter(vulnerable).map(c=>c.daysOfFoodLeft))
  if(weakCohortDaysAfter<45) warnings.push('弱户口粮不足45天。')
  if(shortfall>0) warnings.push('待分配现款先拿出一成半兑付，未兑的逐户记账，往后可抵口粮。')
  const report:AutumnSettlementReport={netDistributableGrainJin:grain,grainPerCapitaAvgJin:grain/s.population.totalPeople,
    netDistributableYuan:value,workdayValueYuan:a.lastWorkdayValueYuan,cadreSubsidyViolation:violation,
    cashShortfallYuan:round(shortfall),weakCohortDaysAfter,warnings}
  return {s,report}
}
export function previewAutumnSettlement(state:GameState,plan:AutumnSettlementPlan):AutumnSettlementReport {
  return settle(state,plan).report
}
export {executeAutumnSettlement} from './simulation'
