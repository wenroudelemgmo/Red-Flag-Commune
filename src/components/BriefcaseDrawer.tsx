import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Lock, Stamp, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { EvidenceCategory } from '../engine/types';
import { RectStamp } from './RedSeal';

const TABS: Array<{ id: EvidenceCategory; short: string }> = [
  { id: 'ledger_stats', short: '实绩账本' },
  { id: 'infra_trial', short: '水利试验' },
  { id: 'people_voice', short: '社员民情' },
  { id: 'policy_doc', short: '红头文件' },
];

/**
 * 复古牛皮纸【支书档案袋】抽屉（入口统一设在底部桌面主菜单第 4 按钮）
 * 彻底清除所有打破第四面墙的“证据卡/防穿越/未来锁”元文本。
 */
export const BriefcaseDrawer: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const open = useGameStore((s) => s.briefcaseOpen);
  const selectMode = useGameStore((s) => s.briefcaseSelectMode);
  const setBriefcaseOpen = useGameStore((s) => s.setBriefcaseOpen);
  const presentDebateEvidence = useGameStore((s) => s.presentDebateEvidence);

  const [activeTab, setActiveTab] = useState<EvidenceCategory>('ledger_stats');

  if (!open) return null;

  const cards = game.evidenceBag.filter((c) => c.category === activeTab);
  const canPresent =
    selectMode && game.phase === 'cadre_debate' && game.debate?.stage === 'cross_exam';

  return (
    <div
      onClick={() => setBriefcaseOpen(false)}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[1px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="kraft-surface w-full max-w-2xl h-full border-l-4 border-[#5A3A22] shadow-2xl flex flex-col"
      >
        {/* 牛皮纸袋封口顶栏 */}
        <div className="px-5 py-4 bg-[#7E5A2E]/35 border-b-2 border-[#5A3A22] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#3B2512]" />
              <h2 className="text-xl font-bold text-[#24170B] tracking-widest">
                支书牛皮纸档案袋
              </h2>
              {canPresent && <RectStamp text="会场举证" />}
            </div>
            <p className="text-xs text-[#4A341C] mt-0.5 font-fangsong">
              {canPresent
                ? '对照台上的发言，挑出对得上号的实账底单或文件，拍到桌面上据理力争。'
                : '凡事讲实据、算明白账——袋里装着本村田亩实册、秤票、试验田记录、社员饭簿与上级文件。'}
            </p>
          </div>
          <button
            onClick={() => setBriefcaseOpen(false)}
            className="p-2 rounded-sm bg-[#5A3A22]/20 hover:bg-[#5A3A22]/35 text-[#24170B] transition"
            aria-label="合上档案袋"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 四大纸质标签页 */}
        <div className="grid grid-cols-4 gap-1 px-4 pt-3 bg-[#7D5B30]/20 border-b border-[#6B4E2A]">
          {TABS.map((tab) => {
            const count = game.evidenceBag.filter(
              (c) => c.category === tab.id && c.unlocked,
            ).length;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-2 py-2 text-xs font-bold rounded-t-sm border-t border-x transition text-center ${
                  active
                    ? 'paper-surface text-[#B92B27] border-[#6B4E2A] -mb-[1px] pb-2.5 shadow-sm'
                    : 'bg-[#B38E5C]/75 text-[#3B2613] border-[#6B4E2A]/50 hover:bg-[#C39E6B]'
                }`}
              >
                <div className="truncate">{tab.short}</div>
                <div className="text-[10px] font-mono opacity-80">({count}份)</div>
              </button>
            );
          })}
        </div>

        {/* 档案底单列表 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 paper-surface">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`rounded-sm border p-4 transition ${
                card.unlocked
                  ? 'bg-[#FCF8EC] border-[#8C7451] shadow-sm'
                  : 'bg-[#E5DCC5]/65 border-dashed border-[#9A8B71] opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-xs font-mono font-bold bg-[#1B365D] text-[#F4ECD8] rounded-sm">
                      档号 {card.code}
                    </span>
                    <h3 className="font-bold text-base text-[#221A12]">{card.title}</h3>
                  </div>
                  <div className="text-[11px] text-[#5C5243] mt-1 font-fangsong">
                    日期：{card.acquiredDate} · 经手见证：{card.holder}
                  </div>
                </div>
                {card.unlocked ? (
                  <span className="text-[#2F6846] text-xs flex items-center gap-1 font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> 已收存
                  </span>
                ) : (
                  <span className="text-[#7B6D57] text-xs flex items-center gap-1 shrink-0">
                    <Lock className="w-3.5 h-3.5" /> 暂未立档
                  </span>
                )}
              </div>

              {card.unlocked ? (
                <>
                  <p className="mt-2.5 text-sm text-[#1B365D] font-medium leading-relaxed font-fangsong">
                    {card.summary}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[#342C22] list-disc pl-5 font-fangsong">
                    {card.details.map((line, i) => (
                      <li key={i} className="leading-relaxed">
                        {line}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2.5 px-2.5 py-1.5 bg-[#EFE6CE] border-l-2 border-[#8C7451] text-[11px] text-[#5C5243] font-kaiti">
                    <strong>支书批注：</strong>
                    {card.cannotProve}
                  </div>

                  {canPresent && (
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => presentDebateEvidence(card.id)}
                        className="btn-red-seal px-4 py-2 font-bold text-sm rounded-sm flex items-center gap-1.5 tracking-widest"
                      >
                        <Stamp className="w-4 h-4" />
                        <span>拍出这份实据 · 据理力争！</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-2 text-xs text-[#6B5D47] font-fangsong">
                  待相应农时走完复秤、丈量或走访后，将底单收入此袋。
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
