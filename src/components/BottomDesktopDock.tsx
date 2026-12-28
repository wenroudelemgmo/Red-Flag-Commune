import React from 'react';
import { BookOpen, FolderOpen, Hammer, Users, ScrollText } from 'lucide-react';
import { hasPolicies, requiredPolicy } from './EraPoliciesModal';
import { useGameStore } from '../store/gameStore';

/**
 * 底部中央桌面主菜单（木纹+红绸底座 4 大拟物主按钮）
 * 1. 【社员代表大会】 2. 【集体大账本】 3. 【基建与供销】 4. 【支书档案袋】
 */
export const BottomDesktopDock = ({openPolicies}:{openPolicies:()=>void}) => {
  const game = useGameStore((s) => s.game);
  const assemblyModalOpen = useGameStore((s) => s.assemblyModalOpen);
  const ledgerModalOpen = useGameStore((s) => s.ledgerModalOpen);
  const infraSupplyModalOpen = useGameStore((s) => s.infraSupplyModalOpen);
  const briefcaseOpen = useGameStore((s) => s.briefcaseOpen);
  const briefcaseUnreadCount = useGameStore((s) => s.briefcaseUnreadCount);
  const tutorialStep = useGameStore((s) => s.tutorialStep);

  const setAssemblyModalOpen = useGameStore((s) => s.setAssemblyModalOpen);
  const setLedgerModalOpen = useGameStore((s) => s.setLedgerModalOpen);
  const setInfraSupplyModalOpen = useGameStore((s) => s.setInfraSupplyModalOpen);
  const setBriefcaseOpen = useGameStore((s) => s.setBriefcaseOpen);

  if (!['assembly','season_running','autumn_ledger','cadre_debate'].includes(game.phase)) {
    return null;
  }

  const unlockedCount = game.evidenceBag.filter((c) => c.unlocked).length;
  const activeConstructionCount = Object.values(game.nodes).filter((n) => n.underConstruction).length;
  const needsAssembly = game.phase === 'assembly';
  const needsAutumnLedger = game.phase === 'autumn_ledger';
  const isDebateCrossExam =
    game.phase === 'cadre_debate' && game.debate?.stage === 'cross_exam';

  return (
    <nav
      aria-label="大队桌面主菜单"
      className="fixed bottom-3 inset-x-0 z-30 flex justify-center px-3 pointer-events-none"
    >
      <div className="wood-desk-dock pointer-events-auto relative rounded-sm border-2 border-[#7A5432] px-2.5 pt-2 pb-2 sm:px-3.5 max-w-full">
        {/* 顶部红绸细边装饰条 */}
        <div className="absolute top-0 left-6 right-6 h-[3px] bg-gradient-to-r from-transparent via-[#B92B27] to-transparent opacity-90" />

        <div className={`grid gap-2 sm:gap-2.5 ${hasPolicies(game)?'grid-cols-5':'grid-cols-4'}`}>
          {hasPolicies(game) && <DockButton tutorialId="dock_policy" title="社务与政策" icon={<ScrollText size={20}/>}
            subtitle={requiredPolicy(game) ?? '翻阅公文'} active={false} highlight={!!requiredPolicy(game)}
            badgeText={requiredPolicy(game)?'待签':'社务'} accent="red" onClick={openPolicies}/>}
          {/* 1. 社员代表大会 */}
          <DockButton
            tutorialId="dock_assembly"
            icon={<Users className="w-5 h-5" />}
            title="社员代表大会"
            subtitle={needsAssembly ? '季初待定盘' : '本季排工表'}
            active={assemblyModalOpen}
            highlight={needsAssembly || tutorialStep === 2}
            badgeText={needsAssembly ? '待议' : undefined}
            accent="red"
            onClick={() => setAssemblyModalOpen(!assemblyModalOpen)}
          />

          {/* 2. 集体大账本 */}
          <DockButton
            tutorialId="dock_ledger"
            icon={<BookOpen className="w-5 h-5" />}
            title="集体大账本"
            subtitle={needsAutumnLedger ? '秋收待决算' : '粮钱与分户'}
            active={ledgerModalOpen}
            highlight={needsAutumnLedger}
            badgeText={needsAutumnLedger ? '决算' : undefined}
            accent="ink"
            onClick={() => setLedgerModalOpen(!ledgerModalOpen)}
          />

          {/* 3. 基建与供销 */}
          <DockButton
            tutorialId="dock_infra"
            icon={<Hammer className="w-5 h-5" />}
            title="基建与供销"
            subtitle={activeConstructionCount > 0 ? `在建 ${activeConstructionCount} 处` : '农建与物资'}
            active={infraSupplyModalOpen}
            highlight={false}
            badgeText={activeConstructionCount > 0 ? `${activeConstructionCount}` : undefined}
            accent="earth"
            onClick={() => setInfraSupplyModalOpen(!infraSupplyModalOpen, 'infra')}
          />

          {/* 4. 支书档案袋 */}
          <DockButton
            tutorialId="dock_briefcase"
            icon={<FolderOpen className="w-5 h-5" />}
            title="支书档案袋"
            subtitle={isDebateCrossExam ? '翻袋据理力争' : `已存 ${unlockedCount} 份`}
            active={briefcaseOpen}
            highlight={isDebateCrossExam || tutorialStep === 4 || briefcaseUnreadCount > 0}
            badgeText={
              isDebateCrossExam
                ? '举证'
                : briefcaseUnreadCount > 0
                ? `+${briefcaseUnreadCount}`
                : undefined
            }
            accent="kraft"
            onClick={() => setBriefcaseOpen(!briefcaseOpen, isDebateCrossExam)}
          />
        </div>
      </div>
    </nav>
  );
};

interface DockButtonProps {
  tutorialId: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active: boolean;
  highlight: boolean;
  badgeText?: string;
  accent: 'red' | 'ink' | 'earth' | 'kraft';
  onClick: () => void;
}

const ACCENT_RING = {
  red: 'text-[#B92B27]',
  ink: 'text-[#1B365D]',
  earth: 'text-[#6A4523]',
  kraft: 'text-[#7C4B1F]',
};

const DockButton: React.FC<DockButtonProps> = ({
  tutorialId,
  icon,
  title,
  subtitle,
  active,
  highlight,
  badgeText,
  accent,
  onClick,
}) => {
  return (
    <button
      data-tutorial={tutorialId}
      aria-label={title}
      aria-pressed={active}
      data-attention={highlight}
      onClick={onClick}
      className={`relative min-w-[78px] sm:min-w-[154px] px-2.5 sm:px-3 py-2 rounded-sm border text-left transition-all flex items-center gap-2 sm:gap-2.5 select-none ${
        active
          ? 'bg-[#FFF5DF] border-[#E6C97A] -translate-y-1 shadow-[0_6px_14px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#F6EDD9] to-[#E6D6B4] hover:from-[#FFF7E6] hover:to-[#EFE1C0] border-[#8A6B45] hover:-translate-y-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_0_#24140A]'
      } ${highlight && !active ? 'ring-2 ring-[#E6C97A]' : ''}`}
    >
      {/* 红点/角标提醒 */}
      {badgeText && (
        <span className="absolute -top-2.5 right-1.5 z-10 px-1.5 py-0.5 rounded-sm bg-[#B92B27] text-[#FFF8EC] text-[10px] font-bold tracking-wider shadow border border-[#F5D6A8] animate-pulse whitespace-nowrap">
          {badgeText}
        </span>
      )}

      <div
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-sm shrink-0 flex items-center justify-center border ${
          accent === 'kraft'
            ? 'bg-[#D6B480] border-[#7A542A]'
            : 'bg-[#EDE0C2] border-[#9C815B]/70'
        } ${ACCENT_RING[accent]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 hidden sm:block">
        <div className="font-bold text-[13px] text-[#221A12] leading-tight tracking-wide whitespace-nowrap">
          {title}
        </div>
        <div className="text-[11px] text-[#63513B] leading-tight mt-0.5 truncate font-fangsong">
          {subtitle}
        </div>
      </div>

      <div className="sm:hidden text-[11px] font-bold text-[#221A12] leading-tight truncate">
        {{dock_policy:'社务',dock_assembly:'大会',dock_ledger:'账本',dock_infra:'供销',dock_briefcase:'档案'}[tutorialId]}
      </div>
    </button>
  );
};
