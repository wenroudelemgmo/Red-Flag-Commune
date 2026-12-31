import { create } from 'zustand';
import { getPendingRedHeaderDocs, getRedHeaderDocById, getSolarTerm } from '../data';
import * as actions from '../engine/actions'
import { restoreCampaignSave } from '../engine'
type Bound<T> = T extends (s:GameState,...args:infer A)=>GameState ? (...args:A)=>void : never
import type {
  AutumnSettlementPlan,
  DebateFinalDecision,
  EventOutcomeFeedback,
  GameState,
  MapNodeId,
  SeasonalLaborPlan,
  TimeOfDay,
} from '../engine/types';
import {
  DEFAULT_LIGHTING_SETTINGS,
  loadLightingSettings,
  sanitizeLightingSettings,
  saveLightingSettings,
  type LightingSettings,
} from '../pixel/lightingConfig';
import {
  advanceDebateIntro,
  approveAssemblyPlan,
  confirmCommuneTransition,
  continueFromSeasonSummary,
  createInitialGameState,
  executeAutumnSettlement,
  persuadeFaction,
  presentEvidenceToTestimony,
  pressCurrentTestimony,
  resolveEventChoice,
  resolveEventTimeOfDay,
  endFestivalScene,
  endMourningScene,
  selectDebateTestimony,
  resolveDebateCounterChoice,
  signDebateDecision,
  stepSolarTerm,
  tickRealtime,
} from '../engine';
import { audioManager } from '../utils/audioManager';

const SAVE_STORAGE_KEY = 'red_flag_brigade_v2_save';

export type TutorialStepState = 0 | 1 | 2 | 3 | 4;

export interface UpgradeCelebration {
  nodeId: MapNodeId;
  name: string;
}

interface GameStoreState {
  sessionId: number;
  activeRedHeaderDocId: string | null;
  acknowledgeRedHeaderDoc: () => void;
  openRedHeaderDocPreview: (docId: string) => void;
  purchaseSupplyItem:Bound<typeof actions.purchaseSupplyItem>
  setCanteenPolicy:Bound<typeof actions.setCanteenPolicy>
  setYieldReportMode:Bound<typeof actions.setYieldReportMode>
  executeSixtyArticlesReform:Bound<typeof actions.executeSixtyArticlesReform>
  applyQuotaPatch:Bound<typeof actions.applyQuotaPatch>
  tuneDazhaiReviewCycle:Bound<typeof actions.tuneDazhaiReviewCycle>
  executeFourCleanupsAudit:Bound<typeof actions.executeFourCleanupsAudit>
  holdZhugeliangMeeting:Bound<typeof actions.holdZhugeliangMeeting>
  executeMassVerdict:Bound<typeof actions.executeMassVerdict>
  advanceYouthAction:Bound<typeof actions.advanceYouthAction>
  adoptDwarfCultivarAndBaseFert:Bound<typeof actions.adoptDwarfCultivarAndBaseFert>
  executeAct5Cut1LandSplit:Bound<typeof actions.executeAct5Cut1LandSplit>
  executeAct5Cut2FactoryDisposal:Bound<typeof actions.executeAct5Cut2FactoryDisposal>
  executeAct5Cut3WelfareDirectives:Bound<typeof actions.executeAct5Cut3WelfareDirectives>
  executeAct5Cut4FinalAssembly:Bound<typeof actions.executeAct5Cut4FinalAssembly>
  openFinalAssemblyScene:Bound<typeof actions.openFinalAssemblyScene>
  game: GameState;
  selectedNodeId: MapNodeId | null;

  // 四大桌面主菜单弹窗开关（平时可随时查阅）
  assemblyModalOpen: boolean;
  ledgerModalOpen: boolean;
  infraSupplyModalOpen: boolean;
  infraSupplyInitialTab: 'infra' | 'supply' | 'journal';
  briefcaseOpen: boolean;
  briefcaseSelectMode: boolean;
  briefcaseUnreadCount: number;

  // 1957白露开局《初到红旗社：堂屋迎新与四队交底》多角色自我介绍序章
  openingIntroOpen: boolean;
  finishOpeningIntro: () => void;

  // 4 步开局交互式新手引导
  tutorialStep: TutorialStepState;
  tutorialWaitingForFirstRecord: boolean;
  tutorialDismissed: boolean;

  // 事件执行反馈页（选完选项后再呈现真实后果，绝不事前剧透）
  eventFeedback: EventOutcomeFeedback | null;
  eventFeedbackExplicitTime: TimeOfDay | null;
  pendingPhaseAfterFeedback: boolean;

  // V16 统一设置菜单、八方光影配置与音量控制（独立于旧存档持久化）
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  lighting: LightingSettings;
  updateLighting: (patch: Partial<LightingSettings>) => void;
  resetLighting: () => void;
  audioVolumes: { bgm: number; ambient: number; sfx: number };
  setAudioVolume: (bus: 'bgm' | 'ambient' | 'sfx', val: number) => void;
  resetAudioSettings: () => void;

  // 设施建成落成动效
  upgradeCelebration: UpgradeCelebration | null;

  screenShake: boolean;
  lastToast: string | null;

  // 生命周期
  startNewGame: () => void;
  enterVillageOffice: () => void;
  saveToLocal: () => void;
  loadFromLocal: () => boolean;
  hasLocalSave: () => boolean;

  // 新手引导控制
  advanceTutorial: () => void;
  skipTutorial: () => void;

  // 主界面与时间控制
  setSpeed: (speed: 0 | 1 | 2 | 3) => void;
  tick: (deltaSec: number) => void;
  manualStepSolarTerm: () => void;
  selectNode: (nodeId: MapNodeId | null) => void;
  toggleNodeBusyIdle: (nodeId: MapNodeId) => void;
  toggleMute: () => void;

  // 四大主菜单入口
  setAssemblyModalOpen: (open: boolean) => void;
  setLedgerModalOpen: (open: boolean) => void;
  setInfraSupplyModalOpen: (open: boolean, tab?: 'infra' | 'supply' | 'journal') => void;
  setBriefcaseOpen: (open: boolean, selectMode?: boolean) => void;
  clearToast: () => void;

  // 社员代表大会
  persuadeAssemblyFaction: (factionId: 'captain' | 'poor_peasant_women' | 'youth_tech') => void;
  confirmAssemblyPlan: (plan: SeasonalLaborPlan, forceOverride?: boolean) => void;

  // 事件弹窗与执行反馈
  chooseEventOption: (choiceId: string) => void;
  dismissEventFeedback: () => void;
  endFestivalScene: () => void;
  endMourningScene: () => void;

  // 秋季大账本与季末简报
  submitAutumnSettlement: (plan: AutumnSettlementPlan) => void;
  proceedSeasonSummary: () => void;

  // 1958 并社与干部大会
  confirmTransitionToCommune: () => void;
  nextDebateIntro: () => void;
  skipDebateIntro: () => void;
  pickDebateTestimony: (index: number) => void;
  pressDebateTestimony: () => void;
  presentDebateEvidence: (evidenceId: string) => void;
  answerDebateCounterChoice: (choiceId: string) => void;
  clearDebateQueue: () => void;
  debateCutIn: {text:string; tone:'press'|'hit'|'counter'|'knockout'|'miss'; nonce:number} | null;
  debateQueue: DebateBeatQueue | null;
  finalizeDebateDecision: (decisionId: DebateFinalDecision['id']) => void;
}

export interface DebateCourtBeat {
  side: 'mo' | 'opponent' | 'crowd' | 'inner';
  speakerName: string;
  speakerRole: string;
  identity: string;
  fallbackPortrait?: string;
  mood?: string;
  text: string;
  tag?: string;
  recoil?: boolean;
  sfx?: 'desk_slam' | 'objection_slam';
  crowdLine?: string;
}

export interface DebateBeatQueue {
  nonce: number;
  kind: 'press' | 'hit' | 'counter' | 'knockout' | 'miss';
  beats: DebateCourtBeat[];
}

let cutInNonce=0
let queueNonce=0

function splitCourtText(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= 108) return [trimmed];
  const mid = Math.floor(trimmed.length / 2);
  let best = -1;
  let bestDist = Infinity;
  for (let i = 28; i < trimmed.length - 28; i++) {
    const ch = trimmed[i];
    if (ch === '。' || ch === '！' || ch === '？' || ch === '；') {
      const next = trimmed[i + 1];
      const end = next === '”' || next === '’' || next === '）' ? i + 2 : i + 1;
      if (end >= 28 && trimmed.length - end >= 26) {
        const dist = Math.abs(end - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = end;
        }
      }
    }
  }
  if (best < 0) return [trimmed];
  return [trimmed.slice(0, best).trim(), trimmed.slice(best).trim()].filter(Boolean);
}

function expandBeat(beat: DebateCourtBeat): DebateCourtBeat[] {
  const parts = splitCourtText(beat.text);
  return parts.map((text, idx) => ({
    ...beat,
    text,
    sfx: idx === 0 ? beat.sfx : undefined,
    recoil: idx === 0 ? beat.recoil : false,
  }));
}

function buildPressQueue(next: GameState): DebateBeatQueue | null {
  const d = next.debate;
  if (!d) return null;
  const t = d.testimonies[d.currentTestimonyIndex];
  if (!t) return null;
  const raw: DebateCourtBeat[] = [];
  const moRole = next.playerTitle || '红旗生产大队党支部书记';
  if (t.pressDialogue?.length) {
    for (const b of t.pressDialogue) {
      if (b.speaker === 'mo') {
        raw.push({
          side: 'mo', speakerName: b.name || '莫有成', speakerRole: moRole,
          identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
          mood: 'stern', text: b.text, tag: '且慢 · 追问细节',
          crowdLine: t.crowdChatter?.onStart ?? '台下人往前探了探身子，等着听他怎么答。',
        });
      } else if (b.speaker === 'opponent') {
        raw.push({
          side: 'opponent', speakerName: b.name || t.speakerName, speakerRole: t.speakerRole,
          identity: t.speakerName, fallbackPortrait: t.portraitPressed,
          mood: t.speakerName.includes('潘寿山') ? 'angry' : 'stern',
          text: b.text, tag: t.pressAmendsStatement ? '当场改口！' : '对手答辩',
          recoil: Boolean(t.pressAmendsStatement),
          crowdLine: t.crowdChatter?.onPress,
        });
      } else {
        raw.push({
          side: 'crowd', speakerName: b.name || '会场代表', speakerRole: '台下议论',
          identity: t.speakerName, fallbackPortrait: t.portraitPressed,
          mood: 'stern', text: b.text, tag: '台下骚动', crowdLine: b.text,
        });
      }
    }
  } else {
    raw.push(
      {
        side: 'mo', speakerName: '莫有成', speakerRole: moRole,
        identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
        mood: 'stern', text: t.pressQuestion, tag: '且慢 · 追问细节',
        crowdLine: t.crowdChatter?.onPress,
      },
      {
        side: 'opponent', speakerName: t.speakerName, speakerRole: t.speakerRole,
        identity: t.speakerName, fallbackPortrait: t.portraitPressed,
        mood: t.speakerName.includes('潘寿山') ? 'angry' : 'stern',
        text: t.pressResponse, tag: t.pressAmendsStatement ? '当场改口！' : '对手答辩',
        recoil: Boolean(t.pressAmendsStatement),
        crowdLine: t.crowdChatter?.onPress,
      },
    );
  }
  if (t.pressRevealsHint) {
    raw.push({
      side: 'inner', speakerName: '莫有成', speakerRole: '心中暗忖',
      identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
      mood: 'normal', text: t.pressRevealsHint,
      tag: t.pressAmendsStatement ? '破绽已改口' : '捕捉破绽',
    });
  }
  return { nonce: ++queueNonce, kind: 'press', beats: raw.flatMap(expandBeat) };
}

function buildEvidenceQueue(prev: GameState, next: GameState, evidenceId: string): DebateBeatQueue | null {
  const prevD = prev.debate, nextD = next.debate;
  if (!prevD || !nextD) return null;
  const idx = nextD.currentTestimonyIndex;
  const prevT = prevD.testimonies[idx], nextT = nextD.testimonies[idx];
  if (!prevT || !nextT) return null;
  const fb = nextD.lastFeedback;
  const moRole = next.playerTitle || '红旗生产大队党支部书记';
  const card = prev.evidenceBag.find((c) => c.id === evidenceId);
  const raw: DebateCourtBeat[] = [];

  if (fb.type === 'miss') {
    raw.push({
      side: 'mo', speakerName: '莫有成', speakerRole: moRole,
      identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
      mood: 'slam', tag: '出示实据',
      text: card ? `“请验看这份《${card.title}》！”` : '“请看我手里这份底单！”',
    });
    raw.push({
      side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitPressed,
      mood: 'confident', tag: fb.title || '证据不符',
      text: fb.lines.join(' '),
      crowdLine: nextT.crowdChatter?.onMiss ?? '后排起了一阵议论，有人摇了摇头。',
    });
    return { nonce: ++queueNonce, kind: 'miss', beats: raw.flatMap(expandBeat) };
  }

  if (prevT.counterStage === 'active' && nextT.broken && nextT.counterAttack) {
    const a = nextT.counterAttack;
    raw.push(
      {
        side: 'mo', speakerName: '莫有成', speakerRole: moRole,
        identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
        mood: 'slam', tag: '补证绝杀！',
        text: (card ? `“我再补拍这份《${card.title}》！”` : '') + a.finalKnockoutLine,
      },
      {
        side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
        identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
        mood: 'broken', tag: '彻底哑火', text: a.opponentBreakdownLine,
        recoil: true, sfx: 'desk_slam', crowdLine: a.audienceCheer,
      },
      {
        side: 'crowd', speakerName: '会场代表', speakerRole: '台下反响',
        identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
        mood: 'broken', tag: '全场沸腾', text: a.audienceCheer,
        crowdLine: a.audienceCheer,
      },
    );
    return { nonce: ++queueNonce, kind: 'knockout', beats: raw.flatMap(expandBeat) };
  }

  if (prevT.counterStage !== 'active' && nextT.counterStage === 'active' && nextT.counterAttack) {
    raw.push(
      {
        side: 'mo', speakerName: '莫有成', speakerRole: moRole,
        identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
        mood: 'slam', tag: nextT.shoutText || '实据在此！',
        text: nextT.rebuttalDialogue.protagonistLine,
        crowdLine: nextT.crowdChatter?.onHit,
      },
      {
        side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
        identity: nextT.speakerName, fallbackPortrait: nextT.portraitPressed,
        mood: 'sweat', tag: '当场惊变', text: nextT.rebuttalDialogue.opponentReaction,
        recoil: true, sfx: 'desk_slam',
      },
      {
        side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
        identity: nextT.speakerName, fallbackPortrait: nextT.portraitPressed,
        mood: 'angry', tag: '对方反咬一口！', text: nextT.counterAttack.opponentCounterLine,
        recoil: true, sfx: 'objection_slam',
        crowdLine: '会场气氛陡然绷紧，台下所有人屏息看向发言席！',
      },
    );
    return { nonce: ++queueNonce, kind: 'counter', beats: raw.flatMap(expandBeat) };
  }

  raw.push(
    {
      side: 'mo', speakerName: '莫有成', speakerRole: moRole,
      identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
      mood: 'slam', tag: nextT.shoutText || '实据在此！',
      text: nextT.rebuttalDialogue.protagonistLine,
      crowdLine: nextT.crowdChatter?.onHit,
    },
    {
      side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
      mood: 'broken', tag: '理屈词穷', text: nextT.rebuttalDialogue.opponentReaction,
      recoil: true, sfx: 'desk_slam',
      crowdLine: nextT.crowdChatter?.onHit ?? nextT.rebuttalDialogue.audienceReaction,
    },
    {
      side: 'crowd', speakerName: '会场代表', speakerRole: '台下反响',
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
      mood: 'broken', tag: '满场信服', text: nextT.rebuttalDialogue.audienceReaction,
      crowdLine: nextT.rebuttalDialogue.audienceReaction,
    },
  );
  return { nonce: ++queueNonce, kind: 'hit', beats: raw.flatMap(expandBeat) };
}

function buildCounterChoiceQueue(prev: GameState, next: GameState, choiceId: string): DebateBeatQueue | null {
  const nextD = next.debate;
  if (!nextD) return null;
  const nextT = nextD.testimonies[nextD.currentTestimonyIndex];
  const a = nextT?.counterAttack;
  const chosen = a?.rebuttalChoices.find((c) => c.id === choiceId);
  if (!nextT || !a || !chosen) return null;
  const moRole = next.playerTitle || '红旗生产大队党支部书记';
  const raw: DebateCourtBeat[] = [];

  if (!chosen.correct) {
    raw.push(
      {
        side: 'mo', speakerName: '莫有成', speakerRole: moRole,
        identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
        mood: 'stern', tag: '临场应答', text: `“${chosen.label}”`,
      },
      {
        side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
        identity: nextT.speakerName, fallbackPortrait: nextT.portraitPressed,
        mood: 'angry', tag: '落入话柄！', text: chosen.responseLine,
        crowdLine: nextT.crowdChatter?.onMiss ?? '会场一阵骚动，对方趁势步步紧逼！',
      },
    );
    return { nonce: ++queueNonce, kind: 'miss', beats: raw.flatMap(expandBeat) };
  }

  raw.push(
    {
      side: 'mo', speakerName: '莫有成', speakerRole: moRole,
      identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
      mood: 'slam', tag: '当堂反击！', text: `“${chosen.label}”`,
    },
    {
      side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitPressed,
      mood: 'sweat', tag: '话柄被破', text: chosen.responseLine,
      recoil: true, sfx: 'desk_slam',
    },
    {
      side: 'mo', speakerName: '莫有成', speakerRole: moRole,
      identity: 'mo_youcheng', fallbackPortrait: '/assets/portraits/mo_youcheng.png',
      mood: 'slam', tag: '一锤定音！', text: a.finalKnockoutLine,
      sfx: 'objection_slam',
    },
    {
      side: 'opponent', speakerName: nextT.speakerName, speakerRole: nextT.speakerRole,
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
      mood: 'broken', tag: '彻底溃败', text: a.opponentBreakdownLine,
      recoil: true, sfx: 'desk_slam', crowdLine: a.audienceCheer,
    },
    {
      side: 'crowd', speakerName: '会场代表', speakerRole: '台下反响',
      identity: nextT.speakerName, fallbackPortrait: nextT.portraitBroken,
      mood: 'broken', tag: '全场沸腾', text: a.audienceCheer,
      crowdLine: a.audienceCheer,
    },
  );
  return { nonce: ++queueNonce, kind: 'knockout', beats: raw.flatMap(expandBeat) };
}
function flashDebate(set:(partial:Partial<GameStoreState>)=>void,
  tone:NonNullable<GameStoreState['debateCutIn']>['tone'],text:string){
  const nonce=++cutInNonce
  set({debateCutIn:{tone,text,nonce}})
  setTimeout(()=>{if(nonce===cutInNonce)set({debateCutIn:null})},750)
}

function playDebateResult(set:(partial:Partial<GameStoreState>)=>void,prev:GameState,next:GameState){
  const d=next.debate!,t=d.testimonies[d.currentTestimonyIndex]
  const missed=d.lastFeedback.type==='miss'
  if (missed) audioManager.playSfx('desk_slam', 1)
  else audioManager.playSfx('objection_slam', 1)
  triggerShake(set)
  if(missed)flashDebate(set,'miss','话柄落空！')
  else if(t.counterStage==='active')flashDebate(set,'counter','反咬一口！')
  else if(prev.debate!.testimonies[d.currentTestimonyIndex].counterStage==='active')
    flashDebate(set,'knockout','一锤定音！')
  else flashDebate(set,'hit',t.shoutText||'实据在此！')
}

function triggerShake(set: (partial: Partial<GameStoreState>) => void) {
  set({ screenShake: true });
  setTimeout(() => set({ screenShake: false }), 340);
}

function detectNewlyCompletedUpgrade(prev: GameState, next: GameState): UpgradeCelebration | null {
  for (const id of Object.keys(next.nodes) as MapNodeId[]) {
    if (next.nodes[id].level > prev.nodes[id].level) {
      return { nodeId: id, name: next.nodes[id].name };
    }
  }
  return null;
}

function countUnlockedEvidence(state: GameState): number {
  return state.evidenceBag.filter((c) => c.unlocked).length;
}

export function findNextPendingRedHeaderDoc(game: GameState): string | null {
  if (['title', 'game_over', 'final_archive', 'festival_scene', 'mourning_scene'].includes(game.phase)) return null;
  const term = getSolarTerm(game.solarTermIndex);
  const currentDate = term.year * 10000 + term.month * 100 + term.day;
  const effectiveDate = game.storyFlags.mao_passing_1976_announced ? Math.max(currentDate, 19760909) : currentDate;
  return getPendingRedHeaderDocs(effectiveDate, game.readRedHeaderDocIds)[0]?.id ?? null;
}

export function modalGateBlocked(s: GameStoreState) {
  return s.eventFeedback !== null || s.activeRedHeaderDocId !== null || s.openingIntroOpen;
}

function timeBlocked(s: GameStoreState) {
  return modalGateBlocked(s) || s.settingsOpen || s.assemblyModalOpen || s.ledgerModalOpen || s.infraSupplyModalOpen || s.briefcaseOpen;
}

function resetSession(previous: GameStoreState) {
  return {
    sessionId: previous.sessionId + 1, selectedNodeId: null, activeRedHeaderDocId: null,
    settingsOpen: false,
    assemblyModalOpen: false, ledgerModalOpen: false, infraSupplyModalOpen: false, infraSupplyInitialTab: 'infra',
    briefcaseOpen: false, briefcaseSelectMode: false, briefcaseUnreadCount: 0,
    openingIntroOpen: false, tutorialStep: 0, tutorialWaitingForFirstRecord: false, tutorialDismissed: false,
    eventFeedback: null, eventFeedbackExplicitTime: null, pendingPhaseAfterFeedback: false, upgradeCelebration: null,
    screenShake: false, debateCutIn: null, debateQueue: null, lastToast: null,
  } as const;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  sessionId: 0,
  debateCutIn:null,
  debateQueue:null,
  activeRedHeaderDocId: null,
  openRedHeaderDocPreview: (id) => {
    const { game, eventFeedback, activeRedHeaderDocId } = get();
    if (get().openingIntroOpen || eventFeedback || activeRedHeaderDocId || !game.readRedHeaderDocIds.includes(id) || !getRedHeaderDocById(id)) return;
    audioManager.playSfx('paper_flip');
    set({ activeRedHeaderDocId: id });
  },
  acknowledgeRedHeaderDoc: () => {
    const { game, activeRedHeaderDocId: id } = get();
    if (!id || get().openingIntroOpen || get().eventFeedback) return;
    const doc = getRedHeaderDocById(id);
    if (!doc) return;
    if (game.readRedHeaderDocIds.includes(id)) {
      audioManager.playSfx('paper_flip');
      set({ activeRedHeaderDocId: findNextPendingRedHeaderDoc(game) });
      return;
    }
    audioManager.playSfx('stamp');
    const updated = { ...game, readRedHeaderDocIds: [...game.readRedHeaderDocIds, id] };
    set({ game: updated, activeRedHeaderDocId: findNextPendingRedHeaderDoc(updated),
      lastToast: `红头文件《${doc.title}》已阅办归档。` });
  },
  purchaseSupplyItem:(...args)=>set(({game})=>({game:actions.purchaseSupplyItem(game,...args)})),
  setCanteenPolicy:(...args)=>set(({game})=>({game:actions.setCanteenPolicy(game,...args)})),
  setYieldReportMode:(...args)=>set(({game})=>({game:actions.setYieldReportMode(game,...args)})),
  executeSixtyArticlesReform:(...args)=>set(({game})=>({game:actions.executeSixtyArticlesReform(game,...args)})),
  applyQuotaPatch:(...args)=>set(({game})=>({game:actions.applyQuotaPatch(game,...args)})),
  tuneDazhaiReviewCycle:(...args)=>set(({game})=>({game:actions.tuneDazhaiReviewCycle(game,...args)})),
  executeFourCleanupsAudit:(...args)=>set(({game})=>({game:actions.executeFourCleanupsAudit(game,...args)})),
  holdZhugeliangMeeting:(...args)=>set(({game})=>({game:actions.holdZhugeliangMeeting(game,...args)})),
  executeMassVerdict:(...args)=>set(({game})=>({game:actions.executeMassVerdict(game,...args)})),
  advanceYouthAction:(...args)=>set(({game})=>({game:actions.advanceYouthAction(game,...args)})),
  adoptDwarfCultivarAndBaseFert:(...args)=>set(({game})=>({game:actions.adoptDwarfCultivarAndBaseFert(game,...args)})),
  executeAct5Cut1LandSplit:(...args)=>set(({game})=>({game:actions.executeAct5Cut1LandSplit(game,...args)})),
  executeAct5Cut2FactoryDisposal:(...args)=>set(({game})=>({game:actions.executeAct5Cut2FactoryDisposal(game,...args)})),
  executeAct5Cut3WelfareDirectives:(...args)=>set(({game})=>{
    const next=actions.executeAct5Cut3WelfareDirectives(game,...args)
    if(next===game)return {}
    return {game:next,activeRedHeaderDocId:null,ledgerModalOpen:false,assemblyModalOpen:false}
  }),
  executeAct5Cut4FinalAssembly:(...args)=>set(({game})=>({game:actions.executeAct5Cut4FinalAssembly(game,...args)})),
  openFinalAssemblyScene:()=>set(({game})=>{
    const next=actions.openFinalAssemblyScene(game)
    if(next===game)return {}
    return {game:next,activeRedHeaderDocId:null,ledgerModalOpen:false,assemblyModalOpen:false}
  }),
  game: createInitialGameState(),
  selectedNodeId: null,

  assemblyModalOpen: false,
  ledgerModalOpen: false,
  infraSupplyModalOpen: false,
  infraSupplyInitialTab: 'infra',
  briefcaseOpen: false,
  briefcaseSelectMode: false,
  briefcaseUnreadCount: 0,

  openingIntroOpen: false,
  tutorialStep: 0,
  tutorialWaitingForFirstRecord: false,
  tutorialDismissed: false,

  eventFeedback: null,
  eventFeedbackExplicitTime: null,
  pendingPhaseAfterFeedback: false,
  upgradeCelebration: null,

  settingsOpen: false,
  setSettingsOpen: (open) => {
    if (get().settingsOpen === open) return;
    audioManager.playSfx('paper_flip', 0.65);
    set({ settingsOpen: open });
  },
  lighting: loadLightingSettings(),
  updateLighting: (patch) => {
    const merged = sanitizeLightingSettings({ ...get().lighting, ...patch });
    saveLightingSettings(merged);
    set({ lighting: merged });
  },
  resetLighting: () => {
    const defaults = { ...DEFAULT_LIGHTING_SETTINGS };
    saveLightingSettings(defaults);
    audioManager.playSfx('abacus', 0.75);
    set({ lighting: defaults });
  },
  audioVolumes: audioManager.getVolumes(),
  setAudioVolume: (bus, val) => {
    const clamped = audioManager.volume(bus, val);
    set((state) => ({
      audioVolumes: { ...state.audioVolumes, [bus]: clamped },
    }));
  },
  resetAudioSettings: () => {
    const nextVolumes = audioManager.resetVolumes();
    audioManager.playSfx('abacus', 0.75);
    set({ audioVolumes: nextVolumes });
  },

  screenShake: false,
  lastToast: null,

  startNewGame: () => {
    const fresh = createInitialGameState();
    audioManager.playSfx('paper_flip');
    set({ ...resetSession(get()), game: fresh });
  },

  enterVillageOffice: () => {
    const game: GameState = { ...createInitialGameState(), muted: get().game.muted, phase: 'assembly', speed: 0 };
    audioManager.playSfx('latch', 0.9);
    // 开局呈现 1957年秋·白露 全屏沙盘与顶栏黑板报，先进入《初到红旗社：堂屋迎新与四队交底》群像序章，读完/跳过后再开启第 1 步入职交底引导
    set({ ...resetSession(get()), game, openingIntroOpen: true });
  },

  finishOpeningIntro: () => {
    const { openingIntroOpen, tutorialDismissed } = get();
    if (!openingIntroOpen) return;
    audioManager.playSfx('abacus', 0.85);
    set({
      openingIntroOpen: false,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(get().game),
      tutorialStep: tutorialDismissed ? 0 : 1,
    });
  },

  saveToLocal: () => {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(get().game));
      audioManager.playSfx('stamp', 0.8);
      set({ lastToast: '大队账册与进度已封存。' });
    } catch {
      set({ lastToast: '封存失败，当前浏览器存储受限。' });
    }
  },

  loadFromLocal: () => {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = restoreCampaignSave(JSON.parse(raw));
      if (!parsed || !parsed.nodes || !parsed.accounts) return false;
      audioManager.setMuted(Boolean(parsed.muted));
      audioManager.playSfx('paper_flip');
      set({
        ...resetSession(get()),
        game: parsed,
        activeRedHeaderDocId: findNextPendingRedHeaderDoc(parsed),
        assemblyModalOpen: parsed.phase === 'assembly',
        ledgerModalOpen: parsed.phase === 'autumn_ledger',
        tutorialDismissed: true,
        lastToast: '已启封上次保存的大队档案。',
      });
      return true;
    } catch {
      return false;
    }
  },

  hasLocalSave: () => {
    try {
      return Boolean(localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  },

  advanceTutorial: () => {
    const { tutorialStep } = get();
    audioManager.playSfx('abacus', 0.8);
    if (tutorialStep === 1) {
      set({ tutorialStep: 2 });
    } else if (tutorialStep === 4) {
      set({ tutorialStep: 0, tutorialDismissed: true });
    }
  },

  skipTutorial: () => {
    const { game } = get();
    audioManager.playSfx('paper_flip', 0.7);
    set({
      tutorialStep: 0,
      tutorialWaitingForFirstRecord: false,
      tutorialDismissed: true,
      assemblyModalOpen: game.phase === 'assembly',
    });
  },

  setSpeed: (speed) => {
    if (timeBlocked(get()) || get().game.phase !== 'season_running') return;
    const { game, tutorialStep, tutorialDismissed } = get();
    audioManager.playSfx('wood_click', 0.75);
    const nextTutorialStep: TutorialStepState =
      tutorialStep === 3 && speed > 0 ? 0 : tutorialStep;
    const waitFirstRecord =
      (tutorialStep === 3 && speed > 0 && !tutorialDismissed) ||
      get().tutorialWaitingForFirstRecord;
    set({
      game: { ...game, speed },
      tutorialStep: nextTutorialStep,
      tutorialWaitingForFirstRecord: waitFirstRecord,
    });
  },

  tick: (deltaSec) => {
    const state = get();
    const { game } = state;
    if (game.phase !== 'season_running' || game.speed === 0 || timeBlocked(state)) return;

    const prevPhase = game.phase;
    const prevUnlocked = countUnlockedEvidence(game);
    const next = tickRealtime(game, deltaSec);
    if (next !== game) {
      const celebration = detectNewlyCompletedUpgrade(game, next);
      const newlyUnlocked = Math.max(0, countUnlockedEvidence(next) - prevUnlocked);

      if (celebration) {
        audioManager.playSfx('bell');
      } else if (next.phase === 'event_modal' && prevPhase === 'season_running') {
        audioManager.playSfx('paper_flip', 0.9);
      } else if (next.phase === 'autumn_ledger' || next.phase === 'season_summary') {
        audioManager.playSfx('paper_flip', 0.9);
      }

      const patch: Partial<GameStoreState> = {
        game: next,
        activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
        briefcaseUnreadCount: state.briefcaseUnreadCount + newlyUnlocked,
      };
      if (next.phase === 'autumn_ledger') {
        patch.ledgerModalOpen = true;
      }
      if (celebration) {
        patch.upgradeCelebration = celebration;
        patch.lastToast = `【${celebration.name}】已竣工验收，正式启用！`;
        setTimeout(() => {
          if (get().upgradeCelebration?.nodeId === celebration.nodeId) {
            set({ upgradeCelebration: null });
          }
        }, 3600);
      }
      set(patch);
    }
  },

  manualStepSolarTerm: () => {
    const state = get();
    const { game, tutorialStep, tutorialDismissed } = state;
    if (game.phase !== 'season_running' || timeBlocked(state)) return;

    const prevUnlocked = countUnlockedEvidence(game);
    const next = stepSolarTerm(game);
    const celebration = detectNewlyCompletedUpgrade(game, next);
    const newlyUnlocked = Math.max(0, countUnlockedEvidence(next) - prevUnlocked);
    audioManager.playSfx(celebration ? 'bell' : 'chalk');

    const patch: Partial<GameStoreState> = {
      game: next,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      briefcaseUnreadCount: state.briefcaseUnreadCount + newlyUnlocked,
      tutorialStep: tutorialStep === 3 ? 0 : tutorialStep,
      tutorialWaitingForFirstRecord:
        (tutorialStep === 3 && !tutorialDismissed) || state.tutorialWaitingForFirstRecord,
    };
    if (next.phase === 'autumn_ledger') {
      patch.ledgerModalOpen = true;
    }
    if (celebration) {
      patch.upgradeCelebration = celebration;
      patch.lastToast = `【${celebration.name}】已竣工验收，正式启用！`;
      setTimeout(() => {
        if (get().upgradeCelebration?.nodeId === celebration.nodeId) {
          set({ upgradeCelebration: null });
        }
      }, 3600);
    }
    set(patch);
  },

  selectNode: (nodeId) => {
    if (nodeId) audioManager.playSfx('paper_flip', 0.65);
    set({ selectedNodeId: nodeId });
  },

  toggleNodeBusyIdle: (nodeId) => {
    const { game } = get();
    const target = game.nodes[nodeId];
    if (!target) return;
    audioManager.playSfx('abacus', 0.7);
    set({
      game: {
        ...game,
        nodes: {
          ...game.nodes,
          [nodeId]: {
            ...target,
            busyIdleAutoPause: !target.busyIdleAutoPause,
          },
        },
      },
    });
  },

  toggleMute: () => {
    const { game } = get();
    const nextMuted = !game.muted;
    audioManager.setMuted(nextMuted);
    set({ game: { ...game, muted: nextMuted } });
  },

  setAssemblyModalOpen: (open) => {
    audioManager.playSfx('paper_flip', 0.8);
    set({
      assemblyModalOpen: open,
      ledgerModalOpen: open ? false : get().ledgerModalOpen,
      infraSupplyModalOpen: open ? false : get().infraSupplyModalOpen,
      selectedNodeId: open ? null : get().selectedNodeId,
    });
  },

  setLedgerModalOpen: (open) => {
    audioManager.playSfx('paper_flip', 0.8);
    set({
      ledgerModalOpen: open,
      assemblyModalOpen: open ? false : get().assemblyModalOpen,
      infraSupplyModalOpen: open ? false : get().infraSupplyModalOpen,
      selectedNodeId: open ? null : get().selectedNodeId,
    });
  },

  setInfraSupplyModalOpen: (open, tab = 'infra') => {
    audioManager.playSfx(open ? 'latch' : 'paper_flip', 0.8);
    set({
      infraSupplyModalOpen: open,
      infraSupplyInitialTab: tab,
      assemblyModalOpen: open ? false : get().assemblyModalOpen,
      ledgerModalOpen: open ? false : get().ledgerModalOpen,
      selectedNodeId: open ? null : get().selectedNodeId,
    });
  },

  setBriefcaseOpen: (open, selectMode = false) => {
    audioManager.playSfx('folder', 0.9);
    const { tutorialStep } = get();
    set({
      briefcaseOpen: open,
      briefcaseSelectMode: open ? selectMode : false,
      briefcaseUnreadCount: open ? 0 : get().briefcaseUnreadCount,
      tutorialStep: open && tutorialStep === 4 ? 0 : tutorialStep,
      tutorialDismissed: open && tutorialStep === 4 ? true : get().tutorialDismissed,
    });
  },

  clearToast: () => set({ lastToast: null }),

  persuadeAssemblyFaction: (factionId) => {
    const next = persuadeFaction(get().game, factionId);
    audioManager.playSfx('abacus', 0.9);
    set({ game: next });
  },

  confirmAssemblyPlan: (plan, forceOverride = false) => {
    const { game, tutorialStep, tutorialDismissed } = get();
    const next = approveAssemblyPlan(game, plan, forceOverride);
    if(next===game)return
    audioManager.playSfx(forceOverride ? 'desk_slam' : 'stamp', 1.0);
    if (forceOverride) {
      triggerShake(set);
    }
    // 引导第 2 步完成盖章后，先暂停在沙盘上并高亮顶部【1x 推进】按钮（第 3 步引导）
    const enterStep3 = tutorialStep === 2 && !tutorialDismissed;
    set({
      game: enterStep3 ? { ...next, speed: 0 } : next,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      assemblyModalOpen: false,
      tutorialStep: enterStep3 ? 3 : tutorialStep,
      lastToast: '社员代表大会方案已盖章通过，各生产队开始出工。',
    });
  },

  chooseEventOption: (choiceId) => {
    const state = get();
    if (modalGateBlocked(state) || state.game.phase !== 'event_modal') return;
    const prev = state.game;
    const activeEvent = prev.activeEvent;
    const chosen = activeEvent?.choices.find((c) => c.id === choiceId);
    const prevUnlocked = countUnlockedEvidence(prev);

    const next = resolveEventChoice(prev, choiceId);
    if (next === prev) return;

    audioManager.playSfx('stamp', 0.9);
    const newlyUnlocked = Math.max(0, countUnlockedEvidence(next) - prevUnlocked);

    // 构造“执行反馈”页面数据（若引擎未写 lastEventFeedback 则自动兜底组装）
    const unlockedCard = chosen?.effect.unlockEvidenceId
      ? next.evidenceBag.find((c) => c.id === chosen.effect.unlockEvidenceId && c.unlocked)
      : undefined;

    const feedback: EventOutcomeFeedback | null =
      next.lastEventFeedback ??
      (activeEvent && chosen
        ? {
            eventId: activeEvent.id,
            timeOfDay: resolveEventTimeOfDay(activeEvent),
            eventTitle: activeEvent.title,
            choiceLabel: chosen.label,
            speakerName: activeEvent.speakerName,
            speakerRole: activeEvent.speakerRole,
            portrait: activeEvent.portrait,
            outcomeText: chosen.outcomeText,
            deltas: {
              grainDeltaJin: chosen.effect.grainDeltaJin,
              cashDeltaYuan: chosen.effect.cashDeltaYuan,
              trustDelta: chosen.effect.trustDelta,
              moraleDelta: chosen.effect.moraleDelta,
              fatigueDelta: chosen.effect.fatigueDelta,
              politicalRiskDelta: chosen.effect.politicalRiskDelta,
              canalDurabilityDelta: chosen.effect.canalDurabilityDelta,
              granaryDurabilityDelta: chosen.effect.granaryDurabilityDelta,
            },
            unlockedEvidenceTitle: unlockedCard?.title,
          }
        : null);

    const explicitTime: TimeOfDay | null = activeEvent
      ? (activeEvent.timeOfDay ?? (activeEvent.venue === 'evening_committee' ? 'night' : null))
      : null;

    // 展示反馈期间先暂停推进，待玩家点击【知悉】后再继续流转
    set({
      game: next.phase === 'festival_scene' || next.phase === 'mourning_scene' || next.phase === 'final_archive'
        ? { ...next, speed: 0 }
        : next.phase === 'season_running' ? { ...next, speed: prev.speed } : next,
      eventFeedback: feedback,
      eventFeedbackExplicitTime: feedback ? explicitTime : null,
      activeRedHeaderDocId: feedback ? null : findNextPendingRedHeaderDoc(next),
      briefcaseUnreadCount: state.briefcaseUnreadCount + newlyUnlocked,
      pendingPhaseAfterFeedback: next.phase === 'autumn_ledger',
    });
  },

  dismissEventFeedback: () => {
    const state = get();
    const { game, eventFeedback, tutorialWaitingForFirstRecord, tutorialDismissed, pendingPhaseAfterFeedback } = state;
    if (!eventFeedback) return;
    audioManager.playSfx('paper_flip', 0.75);

    const nextPendingDocId = findNextPendingRedHeaderDoc(game);
    const tutorialExpired = game.year > 1957 || game.season !== 'autumn';
    const shouldShowStep4 =
      !tutorialExpired &&
      tutorialWaitingForFirstRecord &&
      !tutorialDismissed &&
      game.phase === 'season_running' &&
      !pendingPhaseAfterFeedback &&
      Boolean(eventFeedback?.unlockedEvidenceTitle);

    set({
      eventFeedback: null,
      eventFeedbackExplicitTime: null,
      activeRedHeaderDocId: game.phase === 'final_archive' ? null : nextPendingDocId,
      pendingPhaseAfterFeedback: false,
      ledgerModalOpen: game.phase === 'final_archive' ? false : (pendingPhaseAfterFeedback || game.phase === 'autumn_ledger'),
      tutorialStep: tutorialExpired ? 0 : shouldShowStep4 ? 4 : state.tutorialStep,
      tutorialWaitingForFirstRecord: tutorialExpired || shouldShowStep4 ? false : tutorialWaitingForFirstRecord,
      tutorialDismissed: tutorialExpired ? true : tutorialDismissed,
      game: shouldShowStep4 && game.phase === 'season_running' ? { ...game, speed: 0 } : game,
      lastToast: eventFeedback?.unlockedEvidenceTitle
        ? `《${eventFeedback.unlockedEvidenceTitle}》已装入支书档案袋。`
        : state.lastToast,
    });
  },

  endMourningScene: () => {
    const state = get();
    if (modalGateBlocked(state) || state.game.phase !== 'mourning_scene') return;
    const next = endMourningScene(state.game);
    set({ game: { ...next, speed: 1 }, activeRedHeaderDocId: findNextPendingRedHeaderDoc(next) });
  },

  endFestivalScene: () => {
    const state = get();
    if (modalGateBlocked(state)) return;
    const next = endFestivalScene(state.game);
    if (next === state.game) return;
    audioManager.playSfx('paper_flip');
    set({
      game: next.phase === 'season_running' ? { ...next, speed: 1 } : next,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      ledgerModalOpen: next.phase === 'autumn_ledger',
      assemblyModalOpen: next.phase === 'assembly',
      briefcaseUnreadCount: state.briefcaseUnreadCount + Math.max(0, countUnlockedEvidence(next) - countUnlockedEvidence(state.game)),
      lastToast: '庆典散场，全队恢复正常农时。',
    });
  },

  submitAutumnSettlement: (plan) => {
    const prev=get().game
    const next = executeAutumnSettlement(prev, plan);
    if(next===prev)return
    audioManager.playSfx('stamp', 1.0);
    set({
      game: next,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      ledgerModalOpen: false,
      assemblyModalOpen: next.phase==='assembly',
      briefcaseUnreadCount:get().briefcaseUnreadCount+countUnlockedEvidence(next)-countUnlockedEvidence(prev),
      lastToast: prev.year+'年秋收大账已张榜公布。',
    });
  },

  proceedSeasonSummary: () => {
    const next = continueFromSeasonSummary(get().game);
    if(next===get().game)return
    audioManager.playSfx('paper_flip', 0.85);
    set({
      game: next,
      activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      assemblyModalOpen: next.phase==='assembly',
      briefcaseUnreadCount:get().briefcaseUnreadCount+countUnlockedEvidence(next)-countUnlockedEvidence(get().game),
    });
  },

  confirmTransitionToCommune: () => {
    if (modalGateBlocked(get()) || get().game.phase !== 'commune_transition') return;
    const next = confirmCommuneTransition(get().game);
    audioManager.playSfx('stamp', 1.0);
    triggerShake(set);
    set({ game: next, activeRedHeaderDocId: findNextPendingRedHeaderDoc(next),
      assemblyModalOpen: next.phase === 'assembly', ledgerModalOpen: next.phase === 'autumn_ledger',
      briefcaseOpen: false, briefcaseSelectMode: false, debateCutIn: null, debateQueue: null });
  },

  nextDebateIntro: () => {
    const next = advanceDebateIntro(get().game);
    audioManager.playSfx('paper_flip', 0.75);
    set({ game: next });
  },

  skipDebateIntro: () => {
    const g = get().game;
    if (g.phase !== 'cadre_debate' || g.debate?.stage !== 'intro') return;
    audioManager.playSfx('paper_flip', 0.75);
    set({ game: { ...g, debate: { ...g.debate, stage: 'cross_exam', introStep: Math.max(0, g.debate.introLines.length - 1) } }, debateQueue: null });
  },

  pickDebateTestimony: (index) => {
    const next = selectDebateTestimony(get().game, index);
    audioManager.playSfx('paper_flip', 0.65);
    set({ game: next, debateQueue: null });
  },

  pressDebateTestimony: () => {
    const next = pressCurrentTestimony(get().game);
    if(next===get().game)return
    flashDebate(set,'press','且慢！')
    audioManager.playSfx('desk_slam', 0.9);
    set({ game: next, debateQueue: buildPressQueue(next) });
  },

  presentDebateEvidence: (evidenceId) => {
    const prev = get().game;
    const next = presentEvidenceToTestimony(prev, evidenceId);
    if(next===prev)return
    playDebateResult(set,prev,next)
    set({ game: next, briefcaseOpen: false, briefcaseSelectMode: false, debateQueue: buildEvidenceQueue(prev, next, evidenceId) });
  },

  answerDebateCounterChoice: (choiceId) => {
    const prev=get().game
    const next=resolveDebateCounterChoice(prev,choiceId)
    if(next===prev)return
    playDebateResult(set,prev,next)
    set({game:next, debateQueue: buildCounterChoiceQueue(prev, next, choiceId)})
  },

  clearDebateQueue: () => {
    set({ debateQueue: null });
  },

  finalizeDebateDecision: (decisionId) => {
    const next = signDebateDecision(get().game, decisionId);
    if(next===get().game)return
    audioManager.playSfx('stamp', 1.0);
    triggerShake(set);
    set({ game: next, activeRedHeaderDocId: findNextPendingRedHeaderDoc(next), ledgerModalOpen:next.phase==='autumn_ledger',
      assemblyModalOpen: next.phase === 'assembly', briefcaseOpen: false, briefcaseSelectMode: false, debateCutIn: null, debateQueue: null });
  },
}));
