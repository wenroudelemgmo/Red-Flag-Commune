import type { DebateFinalDecision, GameState } from './types'
import { checkFailure } from './accounting'
import { clamp } from './agronomy'
import { enterTerm } from './campaignTimeline'

export function advanceDebateIntro(state:GameState):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='intro') return state
  const s=structuredClone(state),d=s.debate!
  if(d.introStep+1>=d.introLines.length) d.stage='cross_exam'
  else d.introStep++
  return s
}
export function selectDebateTestimony(state:GameState,index:number):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='cross_exam'||!state.debate.testimonies[index]) return state
  return {...state,debate:{...state.debate,currentTestimonyIndex:index,lastFeedback:{type:null,title:'',lines:[]}}}
}
export function pressCurrentTestimony(state:GameState):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='cross_exam') return state
  const s=structuredClone(state),d=s.debate!,t=d.testimonies[d.currentTestimonyIndex]
  if(!t||t.broken) return state
  t.pressed=true
  d.lastFeedback={type:'press',title:'追问细节',lines:[t.pressQuestion,t.pressResponse,t.pressRevealsHint]}
  return s
}
export function presentEvidenceToTestimony(state:GameState,evidenceId:string):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='cross_exam'||
    !state.evidenceBag.some(c=>c.id===evidenceId&&c.unlocked&&c.earliestValidYear<=state.year)) return state
  const s=structuredClone(state),d=s.debate!,t=d.testimonies[d.currentTestimonyIndex]
  if(!t||t.broken) return state
  if(t.validEvidenceIds.includes(evidenceId)){
    t.broken=true
    d.persuasion=clamp(d.persuasion+t.persuasionGain)
    d.lastFeedback={type:'hit',title:'据理力争！',lines:Object.values(t.rebuttalDialogue)}
    // 四句后可由界面提前签字，保留继续质询五、六句的机会。
    if(d.testimonies.every(x=>x.broken)) d.stage='final_sign'
  }else{
    const penalty=t.wrongEvidencePenalty
    d.authority=clamp(d.authority-penalty.authorityLoss)
    d.politicalRiskInMeeting=clamp(d.politicalRiskInMeeting+penalty.riskGain)
    s.politicalRisk=clamp(s.politicalRisk+penalty.riskGain)
    d.lastFeedback={type:'miss',title:'证据不符',lines:[penalty.opponentLine]}
  }
  return checkFailure(s)
}
export function signDebateDecision(state:GameState,decisionId:DebateFinalDecision['id']):GameState {
  const choice=state.debate?.finalDecisions.find(c=>c.id===decisionId)
  const session=state.debate
  if(state.phase!=='cadre_debate'||!choice||!session||session.testimonies.filter(t=>t.broken).length<session.minBrokenRequired||
    session.persuasion<(choice.persuasionRequired??0)||session.selectedDecisionId) return state
  const s=structuredClone(state),d=s.debate!
  d.stage='completed'
  d.selectedDecisionId=decisionId
  s.trust=clamp(s.trust+choice.trustDelta)
  s.politicalRisk=clamp(s.politicalRisk+choice.politicalRiskDelta)
  s.harvest.statePurchaseQuotaJin=Math.round(s.harvest.statePurchaseQuotaJin*choice.quotaAdjustmentRatio)
  s.storyFlags.fertilizer_permit=choice.bonusFertilizerPermit
  s.storyFlags.over_quota_warning=choice.overQuotaWarning
  s.storyFlags.resale_frozen=decisionId==='unverified_defer'
  const p=s.machinery.permits
  s.storyFlags[d.debateKey]=true
  if(choice.bonusFertilizerPermit)p.fertilizer++
  if(d.debateKey==='debate_1958_leap'){
    s.storyFlags.plow_permit=choice.bonusFertilizerPermit
    s.canteenPolicy='open_feast'
    s.currentPlan.laborSystem='supply_wage'
    enterTerm(s,s.solarTermIndex+1)
    s.phase='season_running'
    s.speed=1
  }else{
    if(d.debateKey==='debate_1967_spring_plow'){
      s.storyFlags.spring_committee=decisionId==='truthful_hold'
      if(!s.storyFlags.spring_committee)s.storyFlags.spring_delayed=true
    }
    if(d.debateKey==='debate_1964_sugarcane'){
      s.storyFlags.reduce_cane=decisionId!=='truthful_hold'
      if(!s.storyFlags.reduce_cane)p.pump++
    }
    if(d.debateKey==='debate_1974_mechanization'&&decisionId==='truthful_hold'){
      p.tractor+=3;p.cement+=3;p.pump+=2;p.electricMill++;p.fertilizer+=4
    }
    if(d.debateKey==='debate_1974_mechanization'){
      enterTerm(s,s.solarTermIndex+1)
      s.phase='season_running'
      s.speed=1
    }else s.phase=s.season==='autumn'?'autumn_ledger':'season_summary'
  }
  return checkFailure(s)
}
