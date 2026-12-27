import React from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Gavel,
  HelpCircle,
  MessageSquareWarning,
  Stamp,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { DEBATE_1958_FINAL_DECISIONS, DEBATE_1958_INTRO } from '../data';
import { RectStamp, RedSeal } from './RedSeal';

/**
 * 1958年秋初·红旗人民公社筹备干部大会（逐句证言拆招与举证交锋）
 * 严格遵循铁律 1、2、5：
 * - 复古双线信笺与连环画相框质感
 * - 绝不出现策划黑话或剧透标签，所有利害由开场多角色对话与现场对白自然呈现
 */
export const CadreDebateModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const nextDebateIntro = useGameStore((s) => s.nextDebateIntro);
  const pickDebateTestimony = useGameStore((s) => s.pickDebateTestimony);
  const pressDebateTestimony = useGameStore((s) => s.pressDebateTestimony);
  const setBriefcaseOpen = useGameStore((s) => s.setBriefcaseOpen);
  const finalizeDebateDecision = useGameStore((s) => s.finalizeDebateDecision);

  const debate = game.debate;
  if (game.phase !== 'cadre_debate' || !debate) return null;

  const brokenCount = debate.testimonies.filter((t) => t.broken).length;
  const currentT = debate.testimonies[debate.currentTestimonyIndex];
  const canProceedToSign = brokenCount >= 4;

  return (
    <div className="fixed inset-0 z-40 bg-[#120E0B]/92 flex items-center justify-center p-3">
      <div className="w-full max-w-5xl max-h-[95vh] rounded-sm border-2 border-[#5A3A22] shadow-2xl flex flex-col overflow-hidden bg-[#221B15]">
        {/* 会场顶部黑板进度槽 */}
        <div className="chalkboard-surface px-5 py-3 border-b-4 border-[#5A3A22] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] tracking-[0.2em] text-[#E6C97A]">
              {debate.dateLabel} · {debate.location}
            </div>
            <h2 className="chalk-text text-lg font-bold tracking-wider flex items-center gap-2">
              <Gavel className="w-5 h-5 text-[#E6C97A]" />
              <span>{debate.title}</span>
            </h2>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <div className="w-40">
              <div className="flex justify-between text-[#D6CEB8] mb-1">
                <span>公社信服程度</span>
                <strong className="font-mono text-[#AEE5BC]">{debate.persuasion}%</strong>
              </div>
              <div className="h-2.5 bg-[#0C1712] rounded-full overflow-hidden border border-[#F5F2E9]/25">
                <div
                  className="h-full bg-[#56A870] transition-all duration-300"
                  style={{ width: `${Math.min(100, debate.persuasion)}%` }}
                />
              </div>
            </div>

            <div className="w-36">
              <div className="flex justify-between text-[#D6CEB8] mb-1">
                <span>发言底气</span>
                <strong
                  className={`font-mono ${
                    debate.authority <= 30 ? 'text-[#FF8E85]' : 'text-[#F5C66E]'
                  }`}
                >
                  {debate.authority}/100
                </strong>
              </div>
              <div className="h-2.5 bg-[#0C1712] rounded-full overflow-hidden border border-[#F5F2E9]/25">
                <div
                  className={`h-full transition-all duration-300 ${
                    debate.authority <= 30 ? 'bg-[#B92B27]' : 'bg-[#E6C97A]'
                  }`}
                  style={{ width: `${Math.max(0, debate.authority)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 阶段 A：会场多角色开场交锋（自然演出报实数 vs 虚报的真实利害） */}
        {debate.stage === 'intro' && (
          <div className="flex-1 overflow-y-auto vintage-stationery p-6 flex flex-col justify-between">
            {(() => {
              const line = DEBATE_1958_INTRO[debate.introStep] ?? DEBATE_1958_INTRO[0];
              return (
                <>
                  <div className="flex flex-col md:flex-row items-center gap-6 my-auto">
                    <div className="w-48 h-60 shrink-0 comic-portrait-frame border-2 border-[#5A3A22] rounded-sm overflow-hidden flex items-end justify-center relative">
                      <img
                        src={line.portrait}
                        alt={line.speakerName}
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-[#231A12]/88 text-[#F5EDD9] text-center py-1 text-xs font-bold">
                        {line.speakerName} · {line.speakerRole}
                      </div>
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-center justify-between pb-2 ledger-double-red">
                        <span className="text-xs font-bold tracking-widest text-[#B92B27]">
                          礼堂发言（{debate.introStep + 1} / {DEBATE_1958_INTRO.length}）
                        </span>
                        <RectStamp text="秋征定盘" />
                      </div>
                      <blockquote className="text-lg leading-relaxed text-[#221A12] font-fangsong bg-[#FCF8EC] p-5 rounded-sm border border-[#8C7451]/65 shadow-inner">
                        {line.text}
                      </blockquote>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={nextDebateIntro}
                      className="btn-red-seal px-6 py-2.5 font-bold text-sm tracking-widest rounded-sm"
                    >
                      {debate.introStep + 1 < DEBATE_1958_INTRO.length
                        ? '继续听取发言 →'
                        : '走上发言席，逐句核对！'}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* 阶段 B：逐句发言追问与翻袋据理力争 */}
        {debate.stage === 'cross_exam' && currentT && (
          <div className="flex-1 overflow-y-auto vintage-stationery p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {debate.testimonies.map((t, idx) => {
                  const active = idx === debate.currentTestimonyIndex;
                  return (
                    <button
                      key={t.id}
                      onClick={() => pickDebateTestimony(idx)}
                      className={`px-2.5 py-1 rounded-sm text-xs font-bold border flex items-center gap-1 transition ${
                        active
                          ? 'bg-[#B92B27] text-[#FFF7EA] border-[#8F1E1B]'
                          : t.broken
                          ? 'bg-[#E3EFE0] text-[#2F6846] border-[#3A6B4C]'
                          : 'bg-[#FCF8EC] text-[#3B3024] border-[#8C7451]/70 hover:bg-[#EFE4C7]'
                      }`}
                    >
                      {t.broken && <CheckCircle2 className="w-3 h-3" />}
                      <span>发言 {idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              <div className="text-xs font-mono text-[#5C5243]">
                已辨明 <strong>{brokenCount}/{debate.testimonies.length}</strong> 处
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div className="md:col-span-4 comic-portrait-frame border-2 border-[#5A3A22] rounded-sm p-3 flex flex-col items-center justify-between relative overflow-hidden">
                <div className="w-full flex justify-between items-center text-[11px] font-bold text-[#5C5243] mb-1">
                  <span>会场发言席</span>
                  {currentT.broken ? (
                    <span className="text-[#2F6846]">✓ 实情已辨明</span>
                  ) : currentT.pressed ? (
                    <span className="text-[#B67A22]">已问出松口处</span>
                  ) : (
                    <span className="text-[#B92B27]">正在催压</span>
                  )}
                </div>

                <div className="w-44 h-52 flex items-end justify-center">
                  <img
                    src={
                      currentT.broken
                        ? currentT.portraitBroken
                        : currentT.pressed
                        ? currentT.portraitPressed
                        : currentT.portraitDefault
                    }
                    alt={currentT.speakerName}
                    className="w-full h-full object-contain transition-all duration-300"
                  />
                </div>

                <div className="w-full bg-[#231A12] text-[#F5EDD9] text-center py-1.5 rounded-sm mt-2">
                  <div className="font-bold text-sm">{currentT.speakerName}</div>
                  <div className="text-[11px] text-[#D6CEB8]">{currentT.speakerRole}</div>
                </div>
              </div>

              <div className="md:col-span-8 flex flex-col justify-between gap-3">
                <div className="bg-[#FCF8EC] border-2 border-[#5A3A22] rounded-sm p-4 relative shadow-inner">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#1B365D] tracking-wider">
                      第 {debate.currentTestimonyIndex + 1} 段公社发言
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          pickDebateTestimony(
                            (debate.currentTestimonyIndex - 1 + debate.testimonies.length) %
                              debate.testimonies.length,
                          )
                        }
                        className="p-1 rounded-sm border border-[#8C7451]/60 hover:bg-[#EFE4C7]"
                        aria-label="上一段发言"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          pickDebateTestimony(
                            (debate.currentTestimonyIndex + 1) % debate.testimonies.length,
                          )
                        }
                        className="p-1 rounded-sm border border-[#8C7451]/60 hover:bg-[#EFE4C7]"
                        aria-label="下一段发言"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-[#221A12] leading-relaxed font-fangsong">
                    {currentT.statement}
                  </p>

                  {currentT.pressed && (
                    <div className="mt-3 p-3 bg-[#FFF5DF] border-l-4 border-[#B67A22] text-xs space-y-1.5">
                      <div className="font-bold text-[#7A4E2D]">
                        莫有成追问：{currentT.pressQuestion}
                      </div>
                      <div className="text-[#262019] font-fangsong">
                        {currentT.speakerName}答：{currentT.pressResponse}
                      </div>
                      <div className="text-[#99211D] font-kaiti pt-1">
                        莫有成暗忖：{currentT.pressRevealsHint}
                      </div>
                    </div>
                  )}
                </div>

                {debate.lastFeedback.type && (
                  <div
                    className={`p-3.5 rounded-sm border-2 text-xs space-y-1.5 ${
                      debate.lastFeedback.type === 'hit'
                        ? 'bg-[#E6F3E4] border-[#3A6B4C] text-[#1A3522]'
                        : debate.lastFeedback.type === 'miss'
                        ? 'bg-[#FCE5E2] border-[#B92B27] text-[#7A1B18]'
                        : 'bg-[#EFE6CE] border-[#8C7451] text-[#3B3024]'
                    }`}
                  >
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      {debate.lastFeedback.type === 'hit' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2F6846]" />
                      ) : debate.lastFeedback.type === 'miss' ? (
                        <MessageSquareWarning className="w-4 h-4 text-[#B92B27]" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-[#7A4E2D]" />
                      )}
                      <span>{debate.lastFeedback.title}</span>
                    </div>
                    {debate.lastFeedback.lines.map((l, idx) => (
                      <p key={idx} className="leading-relaxed font-fangsong">
                        {l}
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#8C7451]/40">
                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentT.broken}
                      onClick={pressDebateTestimony}
                      className={`px-4 py-2.5 rounded-sm font-bold text-sm flex items-center gap-1.5 border transition ${
                        currentT.broken
                          ? 'bg-[#D8D0BE] text-[#7A6B54] border-[#A89B82] cursor-not-allowed'
                          : 'bg-[#1B365D] hover:bg-[#132847] text-[#F4ECD8] border-[#132847]'
                      }`}
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>追问细节</span>
                    </button>

                    <button
                      disabled={currentT.broken}
                      onClick={() => setBriefcaseOpen(true, true)}
                      className={`px-5 py-2.5 rounded-sm font-bold text-sm tracking-wider flex items-center gap-1.5 transition ${
                        currentT.broken
                          ? 'bg-[#D8D0BE] text-[#7A6B54] cursor-not-allowed'
                          : 'btn-red-seal'
                      }`}
                    >
                      <FolderOpen className="w-4 h-4" />
                      <span>翻开档案袋 · 据理力争！</span>
                    </button>
                  </div>

                  {canProceedToSign && (
                    <button
                      onClick={() => {
                        useGameStore.setState((s) =>
                          s.game.debate
                            ? {
                                game: {
                                  ...s.game,
                                  debate: { ...s.game.debate, stage: 'final_sign' },
                                },
                              }
                            : s,
                        );
                      }}
                      className="px-4 py-2.5 rounded-sm bg-[#2F6846] hover:bg-[#235236] text-[#FFF7EA] font-bold text-sm flex items-center gap-1.5 shadow"
                    >
                      <Stamp className="w-4 h-4" />
                      <span>落笔签字定盘 →</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 阶段 C：最终签字领命 */}
        {debate.stage === 'final_sign' && (
          <div className="flex-1 overflow-y-auto vintage-stationery p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 ledger-double-red">
              <div>
                <h3 className="text-xl font-bold text-[#221A12]">
                  1958 年秋 · 红旗生产大队估产与征购签字表
                </h3>
                <p className="text-xs text-[#5C5243] mt-0.5 font-fangsong">
                  你在台上已辨明 {brokenCount}/{debate.testimonies.length} 处关键实情，公社信服程度达到{' '}
                  <strong>{debate.persuasion}%</strong>。请审慎斟酌眼下处境与明年春荒口粮，在下面落笔签字：
                </p>
              </div>
              <RedSeal orgEra="commune_brigade" size={66} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {DEBATE_1958_FINAL_DECISIONS.map((dec) => {
                const lockedByPersuasion = Boolean(
                  dec.persuasionRequired && debate.persuasion < dec.persuasionRequired,
                );
                return (
                  <button
                    key={dec.id}
                    disabled={lockedByPersuasion}
                    onClick={() => finalizeDebateDecision(dec.id)}
                    className={`text-left p-4 rounded-sm border-2 transition flex flex-col justify-between ${
                      lockedByPersuasion
                        ? 'bg-[#E2D9C4]/65 border-dashed border-[#9E917A] opacity-60 cursor-not-allowed'
                        : 'btn-ink-ticket'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-base text-[#1B365D]">{dec.title}</span>
                        {lockedByPersuasion && (
                          <span className="text-[11px] px-2 py-0.5 bg-[#8F1E1B] text-white rounded-sm shrink-0">
                            公社尚未松口
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-[#4A3F31] font-fangsong leading-relaxed">
                        {dec.subtitle}
                      </p>
                      <p className="mt-2 text-xs text-[#262019] font-fangsong leading-relaxed">
                        {dec.immediateConsequence}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#8C7451]/35 flex justify-end">
                      <span className="text-xs font-bold text-[#B92B27] tracking-widest">
                        {lockedByPersuasion ? '还需再辨明几处实情' : '以此案落笔签字 →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
