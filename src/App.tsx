import React, { useEffect } from 'react';
import { VillageCover } from './components/VillageCover';
import { useGameStore } from './store/gameStore';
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
import { SupplyCatalogModal } from './components/SupplyCatalogModal';
import { EraPoliciesModal, hasPolicies } from './components/EraPoliciesModal';
import { Act5DisposalModal } from './components/Act5DisposalModal';
import { FinalArchiveScreen } from './components/FinalArchiveScreen';
import {
  GameOverModal,
  MvpEpilogueModal,
  SeasonSummaryModal,
} from './components/SeasonSummaryAndEpilogue';
import { audioManager } from './utils/audioManager';

export const App: React.FC = () => {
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
  const paused = useGameStore(s => s.infraSupplyModalOpen || s.assemblyModalOpen || s.ledgerModalOpen || s.briefcaseOpen) || policies;
  useEffect(() => {
    if (game.phase === 'game_over') setPolicies(false);
    if (game.phase === 'cadre_debate') audioManager.playSfx('loudspeaker_bell');
    if (game.phase === 'autumn_ledger') audioManager.playSfx('harvest_chime');
  }, [game.phase]);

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
    audioManager.setAmbient(meeting || game.phase === 'cadre_debate' ? 'meeting_murmur'
      : rain ? 'rain_monsoon' : 'village_day');
  }, [game.phase, game.weatherState, game.muted, meeting]);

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
      if (!paused && e.code === 'Space' && game.phase === 'season_running') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        setSpeed(game.speed === 0 ? 1 : 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.phase, game.speed, setSpeed, paused]);

  // 顶部轻提示自动淡出
  useEffect(() => {
    if (!lastToast) return;
    const t = window.setTimeout(() => clearToast(), 3400);
    return () => window.clearTimeout(t);
  }, [lastToast, clearToast]);

  // 开场复古卷宗封面（100% 沉浸，零策划黑话）
  if (game.phase === 'title') {
    return <VillageCover saved={hasLocalSave()} start={enterVillageOffice} resume={loadFromLocal}/>;
  }

  return (
    <div
      data-phase={game.phase}
      className={`village h-screen w-screen overflow-hidden flex flex-col bg-[#181410] relative ${
        screenShake ? 'animate-screen-shake' : ''
      }`}
    >
      {/* 顶部高对比度紧凑黑板报 */}
      <ChalkboardHeader />

      {/* 100% 全屏广西喀斯特动态沙盘（已彻底删除右侧 ERP 侧边栏） */}
      <KarstSandboxMap />

      {/* 底部中央木纹红绸四大主菜单 */}
      <BottomDesktopDock openPolicies={openPolicies} />

      {/* 开局 4 步交互式剧情新手引导 */}
      <TutorialOverlay />

      {/* 各类拟物化纸张/印章弹窗 */}
      <BriefcaseDrawer />
      <AssemblyModal />
      <EventModal />
      <AutumnLedgerModal openPolicies={openPolicies}/>
      <SeasonSummaryModal openPolicies={openPolicies}/>
      <CommuneTransitionModal />
      <CadreDebateModal />
      <SupplyCatalogModal />
      {policies && hasPolicies(game) && game.phase !== 'game_over' && <EraPoliciesModal close={()=>setPolicies(false)}/>}
      {game.phase === 'act5_disposal' && <Act5DisposalModal/>}
      {game.phase === 'final_archive' && <FinalArchiveScreen/>}
      <MvpEpilogueModal />
      <GameOverModal />

      {/* 顶部高对比度实底轻提示条（置于黑板报下方，绝不遮挡顶栏数值） */}
      {lastToast && (
        <div role="status" className="pointer-events-none fixed top-[68px] left-1/2 -translate-x-1/2 z-[80] px-4 py-2 bg-[#162820] text-[#F6F2E7] border border-[#E6C97A] rounded-sm shadow-xl text-xs font-bold tracking-wider">
          {lastToast}
        </div>
      )}
    </div>
  );
};

export default App;
