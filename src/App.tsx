import React, { useEffect } from 'react';
import { FolderCheck, Play } from 'lucide-react';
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
import { RedSeal } from './components/RedSeal';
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
  const openPolicies = () => { audioManager.playSfx('paper_flip'); setPolicies(true); };
  const paused = useGameStore(s => s.infraSupplyModalOpen || s.assemblyModalOpen || s.ledgerModalOpen || s.briefcaseOpen) || policies;
  useEffect(() => {
    if (game.phase === 'game_over') setPolicies(false);
    if (game.phase === 'cadre_debate') audioManager.playSfx('loudspeaker_bell');
    if (game.phase === 'autumn_ledger') audioManager.playSfx('harvest_chime');
  }, [game.phase]);

  useEffect(() => {
    const unlock = () => audioManager.unlock();
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      audioManager.setAmbient('none');
    };
  }, []);

  useEffect(() => {
    audioManager.setMuted(game.muted);
    const rain = game.weatherState === 'monsoon_rain' || game.weatherState === 'typhoon_gust';
    audioManager.setAmbient(game.phase === 'title' ? 'none'
      : game.phase === 'assembly' || game.phase === 'cadre_debate' ? 'meeting_murmur'
      : game.phase === 'season_running' && rain ? 'rain_monsoon' : 'village_day');
  }, [game.phase, game.weatherState, game.muted]);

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
    const savedExists = hasLocalSave();
    return (
      <div className="h-screen w-screen bg-[#18130E] flex items-center justify-center p-4 overflow-auto">
        <div className="kraft-surface w-full max-w-3xl rounded-sm border-4 border-[#5A3A22] shadow-2xl p-2.5">
          <div className="vintage-stationery border-2 border-[#8C7451] p-7 sm:p-10 relative overflow-hidden">
            <div className="text-center pb-5 ledger-double-red">
              <div className="text-xs tracking-[0.34em] text-[#B92B27] font-bold">
                广西桂中北喀斯特山区 · 集体农庄纪事
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#221A12] tracking-[0.18em] mt-2.5">
                红旗公社：生产大队
              </h1>
              <div className="text-sm font-fangsong text-[#5C5243] mt-1.5 tracking-[0.2em]">
                一九五七年秋至一九八三年 · 生产大队党支部书记卷宗
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-3 text-[15px] text-[#262019] leading-relaxed font-fangsong">
                <p className="indent-7">
                  1957 年白露，你受乡党委委派，回到桂北这片群山环抱的<strong>红旗高级农业生产合作社</strong>担任党支部书记。全社四百八十户、两千四百口人，守着三千亩河谷水田、丘陵缓坡与陡峭高坡地。
                </p>
                <p className="indent-7">
                  推开社部木门，桌上摆着七本草纸大账，院外是漏雨的泥砖粮仓、八十头耕牛和一渠年久渗漏的土水沟。晚稻正在孕穗抽穗，从秋收、冬修、春旱、双抢与公社大礼堂的估产交锋，到治水改土、社队兴厂与二十六年后的体制转轨，全落在了你肩上。
                </p>
              </div>

              <div className="md:col-span-4 flex flex-col items-center justify-center gap-3">
                <RedSeal orgEra="advanced_coop" size={132} animate />
                <span className="text-xs font-kaiti text-[#5C5243]">
                  桂北红旗高级农业生产合作社
                </span>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#8C7451]/50 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-kaiti text-[#6B5D47]">
                老会计覃德全与社主任梁福生正在社部院里候着你交底
              </div>
              <div className="flex items-center gap-3">
                {savedExists && (
                  <button
                    onClick={() => loadFromLocal()}
                    className="px-4 py-2.5 bg-[#1B365D] hover:bg-[#132847] text-[#F4ECD8] text-sm font-bold rounded-sm shadow flex items-center gap-1.5"
                  >
                    <FolderCheck className="w-4 h-4" /> 启封旧档
                  </button>
                )}
                <button
                  onClick={enterVillageOffice}
                  className="btn-red-seal px-6 py-2.5 text-sm font-bold tracking-widest rounded-sm flex items-center gap-2"
                >
                  <Play className="w-4 h-4" /> 踏进红旗社部
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex flex-col bg-[#181410] relative ${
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
