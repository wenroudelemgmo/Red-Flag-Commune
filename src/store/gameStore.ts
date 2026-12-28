import { create } from 'zustand';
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
} from '../engine/types';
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
  selectDebateTestimony,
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

  // 4 步开局交互式新手引导
  tutorialStep: TutorialStepState;
  tutorialWaitingForFirstRecord: boolean;
  tutorialDismissed: boolean;

  // 事件执行反馈页（选完选项后再呈现真实后果，绝不事前剧透）
  eventFeedback: EventOutcomeFeedback | null;
  pendingPhaseAfterFeedback: boolean;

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

  // 秋季大账本与季末简报
  submitAutumnSettlement: (plan: AutumnSettlementPlan) => void;
  proceedSeasonSummary: () => void;

  // 1958 并社与干部大会
  confirmTransitionToCommune: () => void;
  nextDebateIntro: () => void;
  pickDebateTestimony: (index: number) => void;
  pressDebateTestimony: () => void;
  presentDebateEvidence: (evidenceId: string) => void;
  finalizeDebateDecision: (decisionId: DebateFinalDecision['id']) => void;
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

export const useGameStore = create<GameStoreState>((set, get) => ({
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
  executeAct5Cut3WelfareDirectives:(...args)=>set(({game})=>({game:actions.executeAct5Cut3WelfareDirectives(game,...args)})),
  executeAct5Cut4FinalAssembly:(...args)=>set(({game})=>({game:actions.executeAct5Cut4FinalAssembly(game,...args)})),
  game: createInitialGameState(),
  selectedNodeId: null,

  assemblyModalOpen: false,
  ledgerModalOpen: false,
  infraSupplyModalOpen: false,
  infraSupplyInitialTab: 'infra',
  briefcaseOpen: false,
  briefcaseSelectMode: false,
  briefcaseUnreadCount: 0,

  tutorialStep: 0,
  tutorialWaitingForFirstRecord: false,
  tutorialDismissed: false,

  eventFeedback: null,
  pendingPhaseAfterFeedback: false,
  upgradeCelebration: null,

  screenShake: false,
  lastToast: null,

  startNewGame: () => {
    const fresh = createInitialGameState();
    audioManager.playSfx('paper_flip');
    set({
      game: fresh,
      selectedNodeId: null,
      assemblyModalOpen: false,
      ledgerModalOpen: false,
      infraSupplyModalOpen: false,
      briefcaseOpen: false,
      briefcaseSelectMode: false,
      briefcaseUnreadCount: 0,
      tutorialStep: 0,
      tutorialWaitingForFirstRecord: false,
      tutorialDismissed: false,
      eventFeedback: null,
      pendingPhaseAfterFeedback: false,
      upgradeCelebration: null,
      lastToast: null,
    });
  },

  enterVillageOffice: () => {
    const fresh = createInitialGameState();
    audioManager.playSfx('latch', 0.9);
    // 开局直接呈现 1957年秋·白露 全屏沙盘与顶栏黑板报，并触发第 1 步入职交底交互引导
    set({
      game: { ...fresh, muted:get().game.muted, phase: 'assembly', speed: 0 },
      selectedNodeId: null,
      assemblyModalOpen: false,
      ledgerModalOpen: false,
      infraSupplyModalOpen: false,
      briefcaseOpen: false,
      briefcaseUnreadCount: 0,
      tutorialStep: 1,
      tutorialWaitingForFirstRecord: false,
      tutorialDismissed: false,
      eventFeedback: null,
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
        game: parsed,
        selectedNodeId: null,
        assemblyModalOpen: parsed.phase === 'assembly',
        ledgerModalOpen: parsed.phase === 'autumn_ledger',
        tutorialStep: 0,
        tutorialDismissed: true,
        eventFeedback: null,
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
    const { game, eventFeedback } = state;
    if (game.phase !== 'season_running' || game.speed === 0 || eventFeedback) return;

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
    const { game, tutorialStep, tutorialDismissed, eventFeedback } = state;
    if (game.phase !== 'season_running' || eventFeedback) return;

    const prevUnlocked = countUnlockedEvidence(game);
    const next = stepSolarTerm(game);
    const celebration = detectNewlyCompletedUpgrade(game, next);
    const newlyUnlocked = Math.max(0, countUnlockedEvidence(next) - prevUnlocked);
    audioManager.playSfx(celebration ? 'bell' : 'chalk');

    const patch: Partial<GameStoreState> = {
      game: next,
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
      assemblyModalOpen: false,
      tutorialStep: enterStep3 ? 3 : tutorialStep,
      lastToast: '社员代表大会方案已盖章通过，各生产队开始出工。',
    });
  },

  chooseEventOption: (choiceId) => {
    const state = get();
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

    // 展示反馈期间先暂停推进，待玩家点击【知悉】后再继续流转
    set({
      game: next.phase === 'season_running' ? { ...next, speed: prev.speed } : next,
      eventFeedback: feedback,
      briefcaseUnreadCount: state.briefcaseUnreadCount + newlyUnlocked,
      pendingPhaseAfterFeedback: next.phase === 'autumn_ledger',
    });
  },

  dismissEventFeedback: () => {
    const state = get();
    const { game, eventFeedback, tutorialWaitingForFirstRecord, tutorialDismissed, pendingPhaseAfterFeedback } = state;
    audioManager.playSfx('paper_flip', 0.75);

    const shouldShowStep4 =
      tutorialWaitingForFirstRecord &&
      !tutorialDismissed &&
      Boolean(eventFeedback?.unlockedEvidenceTitle);

    set({
      eventFeedback: null,
      pendingPhaseAfterFeedback: false,
      ledgerModalOpen: pendingPhaseAfterFeedback || game.phase === 'autumn_ledger',
      tutorialStep: shouldShowStep4 ? 4 : state.tutorialStep,
      tutorialWaitingForFirstRecord: shouldShowStep4 ? false : tutorialWaitingForFirstRecord,
      game: shouldShowStep4 && game.phase === 'season_running' ? { ...game, speed: 0 } : game,
      lastToast: eventFeedback?.unlockedEvidenceTitle
        ? `《${eventFeedback.unlockedEvidenceTitle}》已装入支书档案袋。`
        : state.lastToast,
    });
  },

  submitAutumnSettlement: (plan) => {
    const prev=get().game
    const next = executeAutumnSettlement(prev, plan);
    if(next===prev)return
    audioManager.playSfx('stamp', 1.0);
    set({
      game: next,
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
      assemblyModalOpen: next.phase==='assembly',
      briefcaseUnreadCount:get().briefcaseUnreadCount+countUnlockedEvidence(next)-countUnlockedEvidence(get().game),
    });
  },

  confirmTransitionToCommune: () => {
    const next = confirmCommuneTransition(get().game);
    audioManager.playSfx('stamp', 1.0);
    triggerShake(set);
    set({ game: next });
  },

  nextDebateIntro: () => {
    const next = advanceDebateIntro(get().game);
    audioManager.playSfx('paper_flip', 0.75);
    set({ game: next });
  },

  pickDebateTestimony: (index) => {
    const next = selectDebateTestimony(get().game, index);
    audioManager.playSfx('paper_flip', 0.65);
    set({ game: next });
  },

  pressDebateTestimony: () => {
    const next = pressCurrentTestimony(get().game);
    audioManager.playSfx('desk_slam', 0.9);
    set({ game: next });
  },

  presentDebateEvidence: (evidenceId) => {
    const prev = get().game;
    const next = presentEvidenceToTestimony(prev, evidenceId);
    audioManager.playSfx('stamp', 1.0);
    triggerShake(set);
    set({ game: next, briefcaseOpen: false, briefcaseSelectMode: false });
  },

  finalizeDebateDecision: (decisionId) => {
    const next = signDebateDecision(get().game, decisionId);
    if(next===get().game)return
    audioManager.playSfx('stamp', 1.0);
    triggerShake(set);
    set({ game: next,ledgerModalOpen:next.phase==='autumn_ledger' });
  },
}));
