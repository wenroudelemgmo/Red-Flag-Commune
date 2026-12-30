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
  if(!t||t.broken||t.counterStage==='active') return state
  t.pressed=true
  if(t.pressAmendsStatement)t.statement=t.pressAmendsStatement.amendedStatement
  d.lastFeedback={type:'press',title:'且慢！追问细节',lines:t.pressDialogue?.length
    ?t.pressDialogue.map(b=>`${b.name}：${b.text}`):[t.pressQuestion,t.pressResponse,t.pressRevealsHint]}
  return s
}

function miss(s:GameState,loss:number,risk:number,title:string,line:string){
  const d=s.debate!
  d.authority=clamp(d.authority-loss)
  d.politicalRiskInMeeting=clamp(d.politicalRiskInMeeting+risk)
  s.politicalRisk=clamp(s.politicalRisk+risk)
  d.lastFeedback={type:'miss',title,lines:[line]}
  return checkFailure(s)
}

function knockout(s:GameState,title:string,lines:string[]){
  const d=s.debate!,t=d.testimonies[d.currentTestimonyIndex]
  const credited=t.counterStage==='active'?Math.ceil(t.persuasionGain*0.45):0
  d.persuasion=clamp(d.persuasion+t.persuasionGain-credited)
  t.broken=true
  t.counterStage='cleared'
  d.lastFeedback={type:'hit',title,lines}
  if(d.testimonies.every(x=>x.broken))d.stage='final_sign'
  return checkFailure(s)
}

export function resolveDebateCounterChoice(state:GameState,choiceId:string):GameState {
  const d=state.debate
  if(state.phase!=='cadre_debate'||d?.stage!=='cross_exam')return state
  const t=d.testimonies[d.currentTestimonyIndex],a=t?.counterAttack
  if(!a||t.broken||t.counterStage!=='active')return state
  const choice=a.rebuttalChoices.find(c=>c.id===choiceId)
  if(!choice)return state
  const s=structuredClone(state)
  if(!choice.correct)return miss(s,14,5,'落入话柄！',choice.responseLine)
  return knockout(s,'彻底击破！',[choice.responseLine,a.finalKnockoutLine,a.opponentBreakdownLine,a.audienceCheer])
}
export function presentEvidenceToTestimony(state:GameState,evidenceId:string):GameState {
  if(state.phase!=='cadre_debate'||state.debate?.stage!=='cross_exam'||
    !state.evidenceBag.some(c=>c.id===evidenceId&&c.unlocked&&c.earliestValidYear<=state.year)) return state
  const s=structuredClone(state),d=s.debate!,t=d.testimonies[d.currentTestimonyIndex]
  if(!t||t.broken) return state
  const a=t.counterAttack
  if(t.counterStage==='active'){
    if(a?.validFollowupEvidenceIds?.includes(evidenceId))
      return knockout(s,'补证绝杀 · 一锤定音！',[a.finalKnockoutLine,a.opponentBreakdownLine,a.audienceCheer])
    return miss(s,10,4,'补证未中要害','这份底单挡不住对方的反咬，请直击眼前这句发难，或改用临场反击！')
  }
  if(t.requiresPressFirst&&!t.pressed)
    return miss(s,8,3,'话头未松口','对方此刻把话说得滴水不漏——先点【追问细节】逼其改口露底，再拍实据一击制胜！')
  if(!t.validEvidenceIds.includes(evidenceId)){
    const p=t.wrongEvidencePenalty
    return miss(s,p.authorityLoss,p.riskGain,'证据不符',p.opponentLine)
  }
  if(!a)return knockout(s,t.shoutText??'据理力争！',Object.values(t.rebuttalDialogue))
  t.counterStage='active'
  d.persuasion=clamp(d.persuasion+Math.ceil(t.persuasionGain*0.45))
  d.lastFeedback={type:'hit',title:t.shoutText??'实据在此！',
    lines:[t.rebuttalDialogue.protagonistLine,t.rebuttalDialogue.opponentReaction,a.opponentCounterLine]}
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
  if(choice.bonusFertilizerPermit)s.storyFlags.fertilizer_permit=true
  if(d.debateKey==='debate_1958_leap'||d.debateKey==='debate_1959_canteen'){
    s.storyFlags.over_quota_warning=choice.overQuotaWarning
    s.storyFlags.resale_frozen=decisionId==='unverified_defer'
  }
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
  }else if(d.debateKey==='debate_1983_contract'){
    s.storyFlags.contract_debate_consensus=decisionId==='truthful_hold'
    if(s.solarTermIndex%6<5){
      enterTerm(s,s.solarTermIndex+1)
      s.phase='season_running'
      s.speed=1
    }else{
      s.disposalAct5.activated=true
      s.phase='act5_disposal'
    }
  }else{
    const held=decisionId==='truthful_hold'
    const outcomes:Partial<Record<typeof d.debateKey,[string,string]>>={
      debate_1968_seven_three:['held','limited_patrol'],
      debate_1971_lin_biao:['pragmatic','extended_meetings'],
      debate_1976_post_gang:['pragmatic','deferred_review'],
      debate_1979_reform_road:['steady','limited_trial'],
    }
    const outcome=outcomes[d.debateKey]
    if(outcome){
      s.storyFlags[d.debateKey+'_'+outcome[held?0:1]]=true
      s.morale=clamp(s.morale+(held?3:-2))
      if(d.debateKey==='debate_1971_lin_biao')s.storyFlags[held?'lin_biao_1971_pragmatic':'lin_biao_1971_empty_slogans']=true
      if(d.debateKey==='debate_1976_post_gang'&&held)s.storyFlags.post_gang_1976_reconciled=true
    }
    if(d.debateKey==='debate_1962_sixty')s.storyFlags.sixty_debate_settled=true
    if(d.debateKey==='debate_1966_red_guard_office'){
      const politics=s.political!
      s.storyFlags.red_guard_office_held=decisionId==='truthful_hold'
      politics.cadreStanding=decisionId==='truthful_hold'?'active':decisionId==='staged_reweigh'?'self_review':'sidelined'
      if(decisionId==='partial_inflate')politics.movementIntensity=clamp(politics.movementIntensity+15)
    }
    if(d.debateKey==='debate_1967_spring_plow'){
      if(decisionId==='truthful_hold')s.political!.cadreStanding='active'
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
