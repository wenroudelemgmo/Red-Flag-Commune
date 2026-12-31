import React, { useEffect } from 'react';
import { VillageCover } from './components/VillageCover';
import { modalGateBlocked as isBlocked, useGameStore } from './store/gameStore';
import { ChalkboardHeader } from './components/ChalkboardHeader';
import { KarstSandboxMap } from './components/KarstSandboxMap';
import { BottomDesktopDock } from './components/BottomDesktopDock';
import { TutorialOverlay } from './components/TutorialOverlay';
import { AssemblyModal } from './components/AssemblyModal';
import { AutumnLedgerModal } from './components/AutumnLedgerModal';
import { EventModal } from './components/EventModal';
import { CommuneTransitionModal } from './components/CommuneTransitionModal';
import { CadreDebateModal } from './components/CadreDebateModal';
import { BriefcaseDrawer } from './components/BriefcaseDrawer';
import { RedHeaderDocModal } from './components/RedHeaderDocModal';
import { SupplyCatalogModal } from './components/SupplyCatalogModal';
import { EraPoliciesModal, hasPolicies } from './components/EraPoliciesModal';
import { Act5DisposalModal } from './components/Act5DisposalModal';
import { FinalArchiveScreen } from './components/FinalArchiveScreen';
import { SettingsModal } from './components/SettingsModal';
import {
  GameOverModal,
  MvpEpilogueModal,
  SeasonSummaryModal,
} from './components/SeasonSummaryAndEpilogue';
import { audioManager } from './utils/audioManager';

export const App: React.FC = () => {
  const sessionId = useGameStore(s => s.sessionId);
  return <VillageSession key={sessionId}/>;
};

function VillageSession() {
  const game = useGameStore((s) => s.game);
  const screenShake = useGameStore((s) => s.screenShake);
  const lastToast = useGameStore((s) => s.lastToast);
  const clearToast = useGameStore((s) => s.clearToast);
  const tick = useGameStore((s) => s.tick);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const enterVillageOffice = useGameStore((s) => s.enterVillageOffice);
  const loadFromLocal = useGameStore((s) => s.loadFromLocal);
  const hasLocalSave = useGameStore((s) => s.hasLocalSave);
  const [policies, setPolicies] = React.useState(false);
  const meeting = useGameStore(s=>s.assemblyModalOpen);
  const openPolicies = () => { audioManager.playSfx('paper_flip'); setPolicies(true); };
  const activeRedHeaderDocId = useGameStore(s => s.activeRedHeaderDocId);
  const eventFeedback = useGameStore(s => s.eventFeedback);
  const openingIntroOpen = useGameStore(s => s.openingIntroOpen);
  const modalGateBlocked = useGameStore(isBlocked);
  const endFestivalScene = useGameStore(s => s.endFestivalScene);
  const viewing = game.phase === 'festival_scene' && !modalGateBlocked;
  const festival = game.activeFestival;
  const desk = ['assembly','season_running','autumn_ledger'].includes(game.phase);
  const drawer = useGameStore(s => s.briefcaseOpen) && (desk || game.phase === 'cadre_debate');
  const supply = useGameStore(s => s.infraSupplyModalOpen) && desk;
  const ledger = useGameStore(s => s.ledgerModalOpen) && desk;
  const settingsOpen = useGameStore(s => s.settingsOpen);
  const showPolicies = policies && hasPolicies(game) && (desk || game.phase === 'season_summary');
  const paused = settingsOpen || modalGateBlocked || supply || meeting || ledger || drawer || showPolicies;
  const village = React.useRef<HTMLDivElement>(null);
  const topLayer = () => {
    const layers = village.current?.querySelectorAll<HTMLElement>(':scope > .fixed.inset-0, :scope > .folio-backdrop');
    return Array.from(layers ?? []).filter(el => !el.hidden && !el.classList.contains('pointer-events-none'))
      .sort((a,b) => Number(getComputedStyle(b).zIndex) - Number(getComputedStyle(a).zIndex))[0];
  };
  // Keep keyboard navigation in the uppermost panel without changing any sibling's interactivity.
  React.useLayoutEffect(() => {
    const panel = topLayer();
    if (!panel) return;
    const previous = document.activeElement;
    panel.tabIndex = -1;
    if (!panel.contains(previous)) panel.focus({preventScroll:true});
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
    };
  }, [game.phase, game.activeEvent?.id, activeRedHeaderDocId, openingIntroOpen, eventFeedback, settingsOpen, drawer, supply, meeting, ledger, showPolicies]);
  useEffect(() => {
    if (policies && !showPolicies) setPolicies(false);
  }, [policies, showPolicies]);

  useEffect(() => {
    if (modalGateBlocked) return;
    if (game.phase === 'cadre_debate') audioManager.playSfx('loudspeaker_bell');
    if (game.phase === 'autumn_ledger') audioManager.playSfx('harvest_chime');
  }, [game.phase, modalGateBlocked]);

  useEffect(() => {
    const unlock = () => audioManager.unlock();
    const feedback = (e:MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('button:enabled')) audioManager.buttonFeedback();
    };
    window.addEventListener('click',feedback);
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('click',feedback);
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      audioManager.setAmbient('none');
    };
  }, []);

  useEffect(() => {
    audioManager.setMuted(game.muted);
    const rain = game.weatherState === 'monsoon_rain' || game.weatherState === 'typhoon_gust';
    if (game.political?.halfMastMourning) audioManager.setAmbient('mourning_quiet');
    else if (festival) audioManager.setAmbient('village_day');
    else audioManager.setAmbient(meeting || game.phase === 'cadre_debate' ? 'meeting_murmur'
      : rain ? 'rain_monsoon' : 'village_day');

    const { phase, season, year, political } = game;
    const seasonal = {
      spring: 'bgm_spring_rain', summer: 'bgm_summer_rush',
      autumn: 'bgm_autumn_harvest', winter: 'bgm_winter_hearth',
    } as const;
    const storm = political?.climate === 'red_guard_storm'
      || ((political?.movementIntensity ?? 0) >= 75 && game.activeEvent?.category === 'politics');
    const hardship = (year === 1959 && season === 'autumn') || year === 1960 || year === 1961;
    audioManager.setBgm(phase === 'title' ? 'bgm_guangxi_village'
      : political?.halfMastMourning ? 'bgm_winter_hearth'
      : phase === 'cadre_debate' ? 'bgm_storm_debate'
      : festival ? (festival.famineQuiet ? 'bgm_famine_dusk' : 'bgm_festival_joy')
      : storm ? 'bgm_storm_debate'
      : hardship ? 'bgm_famine_dusk'
      : year >= 1979 && year <= 1983 ? 'bgm_reform_dawn'
      : seasonal[season] ?? 'bgm_guangxi_village');
  }, [game.phase, game.weatherState, game.muted, meeting, game.political?.halfMastMourning,
    game.political?.climate, game.political?.movementIntensity, game.activeEvent?.category,
    game.year, game.season, festival, festival?.famineQuiet]);

  // 实时节气推进心跳
  useEffect(() => {
    if (paused || game.phase !== 'season_running' || game.speed === 0) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      tick(dt);
    }, 200);
    return () => window.clearInterval(timer);
  }, [game.phase, game.speed, tick, paused]);

  // 空格键快捷暂停/继续
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === 'Escape' && !e.repeat && !document.querySelector('[role=tooltip]')) {
        const s = useGameStore.getState();
        if (s.settingsOpen) {
          e.preventDefault();
          s.setSettingsOpen(false);
          return;
        }
        if (game.phase === 'title') {
          e.preventDefault();
          s.setSettingsOpen(true);
          return;
        }
        if (activeRedHeaderDocId && !eventFeedback && !openingIntroOpen && game.readRedHeaderDocIds.includes(activeRedHeaderDocId)) {
          s.acknowledgeRedHeaderDoc();
        } else if (s.selectedNodeId) {
          s.selectNode(null);
        } else if (drawer) {
          s.setBriefcaseOpen(false);
        } else if (showPolicies) {
          setPolicies(false);
        } else if (supply) {
          s.setInfraSupplyModalOpen(false);
        } else if (ledger && game.phase !== 'autumn_ledger') {
          s.setLedgerModalOpen(false);
        } else if (meeting && desk) {
          s.setAssemblyModalOpen(false);
        } else {
          e.preventDefault();
          s.setSettingsOpen(true);
        }
        return;
      }
      if (e.key === 'Tab') {
        const panel = topLayer();
        if (!panel) return;
        const controls = Array.from(panel.querySelectorAll<HTMLElement>('button:enabled,input:enabled,select:enabled,textarea:enabled,summary,a[href],[tabindex="0"]'))
          .filter(el => el.getClientRects().length && el.tabIndex >= 0);
        const index = controls.indexOf(document.activeElement as HTMLElement);
        if (index < 0 || (e.shiftKey ? index === 0 : index === controls.length - 1)) {
          e.preventDefault();
          controls[e.shiftKey ? controls.length - 1 : 0]?.focus();
        }
        return;
      }
      if (viewing && !paused && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey &&
          (e.code === 'Space' || e.key === 'Enter')) {
        if (e.target instanceof Element && e.target.closest('button,input,select,textarea,summary,[contenteditable=true],[role=dialog]')) return;
        e.preventDefault();
        endFestivalScene();
        return;
      }
      if (!paused && !e.repeat && e.code === 'Space' && game.phase === 'season_running') {
        if (e.target instanceof Element && e.target.closest('input,textarea,select,button,summary,[contenteditable=true],[role=dialog]')) return;
        e.preventDefault();
        setSpeed(game.speed === 0 ? 1 : 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.phase, game.speed, game.readRedHeaderDocIds, setSpeed, paused, settingsOpen, drawer, supply, ledger, meeting, desk,
    activeRedHeaderDocId, eventFeedback, openingIntroOpen, modalGateBlocked, showPolicies, viewing, endFestivalScene]);

  // 顶部轻提示自动淡出
  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => clearToast(), 3400);
    return () => window.clearTimeout(t);
  }, [lastToast, clearToast]);

  // 开场复古卷宗封面（100% 沉浸，零策划黑话）
  if (game.phase === 'title') {
    return (
      <>
        <VillageCover saved={hasLocalSave()} start={enterVillageOffice} resume={loadFromLocal}/>
        <SettingsModal />
      </>
    );
  }

  return (
    <div
      ref={village} data-phase={game.phase}
      className={`village h-screen w-screen overflow-hidden flex flex-col bg-[#181410] relative ${
        screenShake ? 'animate-screen-shake' : ''
      }`}
    >
      {/* 顶部高对比度紧凑黑板报 */}
      <ChalkboardHeader />

      {/* 100% 全屏广西喀斯特动态沙盘（已彻底删除右侧 ERP 侧边栏） */}
      <KarstSandboxMap policiesOpen={showPolicies} />

      {/* 底部中央木纹红绸四大主菜单 */}
      {!festival && game.phase !== 'festival_scene' && <BottomDesktopDock openPolicies={openPolicies} />}
      {viewing && <section className="festival-bar" aria-label="庆典观览">
        <div>
          <strong>节日庆典 · {festival?.title ?? '村社联欢'}</strong>
          <small>{festival?.venue === 'riverbank' ? '大河北岸河滩' : '晒谷场'} · {game.timeOfDay === 'dusk' ? '傍晚' : game.timeOfDay === 'night' ? '夜晚' : '白天'}</small>
          <span>自由拖动或滚轮缩放观赏庆典夜色</span>
        </div>
        <button onClick={() => window.__RED_FLAG_MAP_CAMERA__?.focusZone(festival?.venue === 'riverbank' ? 'riverbank' : 'village')}>居中庆典现场</button>
        <button data-action="end-festival" title="空格或回车散场" onClick={endFestivalScene}>庆典散场 · 回归日常</button>
      </section>}

      {/* 开局 4 步交互式剧情新手引导 */}
      {!eventFeedback && (openingIntroOpen || (!activeRedHeaderDocId && !paused && desk)) && <TutorialOverlay />}

      {/* 各类拟物化纸张/印章弹窗（清晰 z-index 层级，严禁 el.inert 锁死兄弟节点） */}
      {drawer && <div className="drawer-layer fixed inset-0 z-[55]" hidden={modalGateBlocked}
        role="dialog" aria-modal="true" aria-label="支书档案袋"><BriefcaseDrawer /></div>}
      {desk && !modalGateBlocked && <AssemblyModal />}
      {(!openingIntroOpen || eventFeedback) && <EventModal />}
      {desk && !modalGateBlocked && <AutumnLedgerModal openPolicies={openPolicies}/>}
      <SeasonSummaryModal openPolicies={openPolicies}/>
      <CommuneTransitionModal />
      <CadreDebateModal />
      {desk && !modalGateBlocked && <SupplyCatalogModal />}
      {showPolicies && !modalGateBlocked && <EraPoliciesModal close={()=>setPolicies(false)}/>}
      {game.phase === 'act5_disposal' && !modalGateBlocked && <Act5DisposalModal/>}
      {game.phase === 'final_archive' && !modalGateBlocked && <FinalArchiveScreen/>}
      <MvpEpilogueModal />
      <GameOverModal />
      {!openingIntroOpen && activeRedHeaderDocId && eventFeedback === null && <RedHeaderDocModal key={activeRedHeaderDocId} />}
      <SettingsModal />

      {/* 顶部高对比度实底轻提示条（置于黑板报下方，绝不遮挡顶栏数值） */}
      {lastToast && (
        <div role="status" className="pointer-events-none fixed top-[106px] left-1/2 -translate-x-1/2 z-[80] px-4 py-2 bg-[#162820] text-[#F6F2E7] border border-[#E6C97A] rounded-sm shadow-xl text-xs font-bold tracking-wider">
          {lastToast}
        </div>
      )}
    </div>
  );
}

export default App;
