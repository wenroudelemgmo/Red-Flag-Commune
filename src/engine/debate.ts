import { DEBATE_1958_FINAL_DECISIONS, DEBATE_1958_INTRO } from '../data'
import type { DebateFinalDecision, GameState } from './types'
import { checkFailure } from './accounting'
import { clamp } from './agronomy'

export function advanceDebateIntro(state:GameState):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='intro') return state
  const s=structuredClone(state),d=s.debate!
  if(d.introStep+1>=DEBATE_1958_INTRO.length) d.stage='cross_exam'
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
  const choice=DEBATE_1958_FINAL_DECISIONS.find(c=>c.id===decisionId)
  const session=state.debate
  if(state.phase!=='cadre_debate'||!choice||!session||session.testimonies.filter(t=>t.broken).length<4||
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
  s.phase='mvp_epilogue'
  return checkFailure(s)
}
