import React from 'react';
import { CheckCircle2, FileText, FolderOpen, Stamp } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { RectStamp } from './RedSeal';

const VENUE_STYLE = {
  field_meeting: {
    badge: '田埂地头会 · 不误农时',
    headerBg: 'bg-[#2E4F38]',
    headerText: 'text-[#F5F2E9]',
    border: 'border-[#496A52]',
  },
  meal_meeting: {
    badge: '晒场端碗饭场会 · 倾听民情',
    headerBg: 'bg-[#6F4526]',
    headerText: 'text-[#F5F2E9]',
    border: 'border-[#8D5F3C]',
  },
  evening_committee: {
    badge: '煤油灯晚间支委碰头会',
    headerBg: 'bg-[#1D2D42]',
    headerText: 'text-[#F5F2E9]',
    border: 'border-[#334B69]',
  },
  red_document: {
    badge: '上级红头通知 · 急件阅办',
    headerBg: 'bg-[#A92420]',
    headerText: 'text-[#FFF7EA]',
    border: 'border-[#A92420]',
  },
} as const;

/**
 * 复古信笺事件弹窗 + 执行反馈页（严格遵循铁律 1、2、5）
 * - 绝不显示任何【史实注】或策划术语
 * - 绝不在选项中剧透“代价/收获/数值/解锁凭证卡”，只展示具体行动标题 + 人物口吻执行说明
 * - 点击选项后呈现简洁的“执行反馈”信纸页，并点亮档案袋红点
 */
export const EventModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const eventFeedback = useGameStore((s) => s.eventFeedback);
  const chooseEventOption = useGameStore((s) => s.chooseEventOption);
  const dismissEventFeedback = useGameStore((s) => s.dismissEventFeedback);

  // 优先展示刚拍板后的【执行反馈】页
  if (eventFeedback) {
    const d = eventFeedback.deltas;
    const factualNotes: string[] = [];
    if (d.grainDeltaJin && d.grainDeltaJin !== 0) {
      factualNotes.push(
        d.grainDeltaJin > 0
          ? `仓粮多保住约 ${Math.round(d.grainDeltaJin).toLocaleString()} 斤`
          : `折损粮谷约 ${Math.abs(Math.round(d.grainDeltaJin)).toLocaleString()} 斤`,
      );
    }
    if (d.cashDeltaYuan && d.cashDeltaYuan !== 0) {
      factualNotes.push(
        d.cashDeltaYuan > 0
          ? `增收现款 ¥${Math.round(d.cashDeltaYuan)}`
          : `支出现款 ¥${Math.abs(Math.round(d.cashDeltaYuan))}`,
      );
    }
    if (d.canalDurabilityDelta && d.canalDurabilityDelta !== 0) {
      factualNotes.push(
        d.canalDurabilityDelta > 0 ? '输水干渠得到加固修补' : '输水干渠渗漏有所加重',
      );
    }
    if (d.granaryDurabilityDelta && d.granaryDurabilityDelta !== 0) {
      factualNotes.push(
        d.granaryDurabilityDelta > 0 ? '粮仓防潮维护到位' : '粮仓潮损加剧',
      );
    }
    if (d.trustDelta && Math.abs(d.trustDelta) >= 4) {
      factualNotes.push(d.trustDelta > 0 ? '社员对班子的信任加深了' : '村里议论声渐起，干群生了些隔阂');
    }
    if (d.fatigueDelta && d.fatigueDelta >= 6) {
      factualNotes.push('社员连轴赶工，体力明显见累');
    }
    if (d.politicalRiskDelta && d.politicalRiskDelta >= 4) {
      factualNotes.push('乡里风声略紧，须留心后续汇报');
    }

    return (
      <div className="fixed inset-0 z-40 bg-black/68 backdrop-blur-[1.5px] flex items-center justify-center p-4">
        <div className="vintage-stationery w-full max-w-2xl rounded-sm border-2 border-[#5A3A22] overflow-hidden flex flex-col max-h-[88vh]">
          <div className="bg-[#23382C] text-[#F6EFE0] px-5 py-3 flex items-center justify-between border-b-2 border-[#5A3A22]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#E6C97A]" />
              <span className="text-xs tracking-[0.2em] font-bold">大队执行回执</span>
            </div>
            <span className="text-xs opacity-85 font-fangsong">{eventFeedback.eventTitle}</span>
          </div>

          <div className="p-6 overflow-y-auto space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              {eventFeedback.portrait && (
                <div className="shrink-0 w-28 flex flex-col items-center">
                  <div className="comic-portrait-frame w-28 h-34 rounded-sm border border-[#7A5934] overflow-hidden relative flex items-end justify-center">
                    <img
                      src={eventFeedback.portrait}
                      alt={eventFeedback.speakerName}
                      className="pixel-art w-full h-full object-contain"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-[#231A12]/88 text-[#F5EDD9] text-center py-0.5 text-[11px] font-bold">
                      {eventFeedback.speakerName}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-3">
                <div className="pb-2 ledger-double-red flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#7A4E2D] font-bold">已按此法办理</div>
                    <h3 className="text-base font-bold text-[#1B365D] leading-snug">
                      {eventFeedback.choiceLabel}
                    </h3>
                  </div>
                  <RectStamp text="已办归档" />
                </div>

                <p className="text-[15px] leading-relaxed text-[#262019] font-fangsong indent-7">
                  {eventFeedback.outcomeText}
                </p>

                {factualNotes.length > 0 && (
                  <div className="px-3.5 py-2.5 bg-[#EFE4C7]/90 border-l-4 border-[#5A3A22] rounded-sm text-xs text-[#3C2F20] space-y-1">
                    {factualNotes.map((note, idx) => (
                      <div key={idx}>• {note}</div>
                    ))}
                  </div>
                )}

                {eventFeedback.unlockedEvidenceTitle && (
                  <div className="px-3.5 py-2.5 bg-[#F8E9D2] border border-[#B92B27]/55 rounded-sm flex items-center gap-2.5 text-xs text-[#7E1B18] font-bold">
                    <FolderOpen className="w-4 h-4 shrink-0 text-[#B92B27]" />
                    <span>
                      这份《{eventFeedback.unlockedEvidenceTitle}》已装入底部【支书档案袋】，随时可翻阅。
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 bg-[#E9DEC2] border-t border-[#8C7451]/60 flex justify-end">
            <button
              onClick={dismissEventFeedback}
              className="btn-red-seal px-6 py-2 rounded-sm text-sm font-bold tracking-widest flex items-center gap-2"
            >
              <Stamp className="w-4 h-4" />
              <span>知悉，继续推进</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ev = game.activeEvent;
  if (game.phase !== 'event_modal' || !ev) return null;

  const style = VENUE_STYLE[ev.venue];
  const hasReserveLabor = game.currentPlan.reservePoolRatio >= 5;

  return (
    <div className="fixed inset-0 z-40 bg-black/68 backdrop-blur-[1.5px] flex items-center justify-center p-4">
      <div
        className={`vintage-stationery w-full max-w-3xl rounded-sm border-2 ${style.border} overflow-hidden flex flex-col max-h-[90vh]`}
      >
        {/* 顶部公文/会议栏 */}
        <div className={`${style.headerBg} ${style.headerText} px-5 py-3 flex items-center justify-between`}>
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 opacity-90" />
            <span className="text-xs tracking-[0.2em] font-bold">{style.badge}</span>
          </div>
          <span className="text-xs opacity-90 font-fangsong">
            {game.provinceTitle} · {game.brigadeName}
          </span>
        </div>

        {/* 主体区：复古相框立绘 + 信笺正文 */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="flex flex-col sm:flex-row gap-5">
            {ev.portrait && (
              <div className="shrink-0 w-36 sm:w-40 flex flex-col items-center">
                <div className="comic-portrait-frame w-36 h-44 rounded-sm border-2 border-[#7A5934] overflow-hidden flex items-end justify-center relative">
                  <img
                    src={ev.portrait}
                    alt={ev.speakerName}
                    className="pixel-art w-full h-full object-contain"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-[#231A12]/88 text-[#F5EDD9] text-center py-1 text-xs font-bold tracking-widest">
                    {ev.speakerName}
                  </div>
                </div>
                <span className="mt-1.5 text-[11px] text-[#5F4F3B] text-center font-fangsong">
                  {ev.speakerRole}
                </span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 pb-2 mb-3 ledger-double-red">
                <h2 className="text-xl font-bold text-[#221A12] tracking-wide">{ev.title}</h2>
                {ev.venue === 'red_document' && <RectStamp text="急件阅办" />}
              </div>

              <div className="space-y-2.5 text-[15px] leading-relaxed text-[#262019] font-fangsong">
                {ev.body.map((para, idx) => (
                  <p key={idx} className="indent-7">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* 决策选项：零代价/收获剧透，仅呈现行动方案标题 + 符合人物口吻的执行说明 */}
          <div className="resolutions mt-6 pt-4 border-t border-[#8C7451]/45 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#5F4F3B] mb-1">
              <span className="font-bold tracking-wider">支书拍板拿主意：</span>
              <span className="font-mono text-[11px]">
                当前机动工 {game.currentPlan.reservePoolRatio}% · 账上现款 ¥{Math.round(game.accounts.cashYuan).toLocaleString()}
              </span>
            </div>

            {ev.choices.map((choice,index) => {
              const lackReserve = Boolean(choice.requiresReserveLabor && !hasReserveLabor);
              const lackCash = Boolean(
                choice.requiresCashYuan && game.accounts.cashYuan < choice.requiresCashYuan,
              );
              const disabled = lackReserve || lackCash;

              return (
                <button
                  key={choice.id}
                  data-number={'甲乙丙丁戊己庚辛'[index] ?? index+1}
                  style={{animationDelay:(index*55)+'ms'}}
                  disabled={disabled}
                  onClick={() => chooseEventOption(choice.id)}
                  className={`w-full text-left px-4 py-3 rounded-sm transition-all group ${
                    disabled
                      ? 'bg-[#E5DCC5]/65 border border-[#A39377]/50 opacity-60 cursor-not-allowed'
                      : 'btn-ink-ticket'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[15px] text-[#1B365D] group-hover:text-[#B92B27] transition leading-snug">
                      {choice.label}
                    </span>
                    {disabled && (
                      <span className="text-[11px] px-2 py-0.5 rounded-sm bg-[#7A6B54] text-[#FFF8EC] shrink-0">
                        {lackReserve ? '本季未留机动工' : `需现款 ¥${choice.requiresCashYuan}`}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#544636] font-fangsong leading-relaxed">
                    {choice.hint}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
