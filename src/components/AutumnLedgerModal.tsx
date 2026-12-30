import { TermTooltip } from './TermTooltip';
import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Scale, Stamp, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { AutumnSettlementPlan } from '../engine/types';
import {
  getCollectiveGrainDaysLeft,
  getDefaultAutumnSettlementPlan,
  previewAutumnSettlement,
  verifyCashFundsBalance,
  verifySevenAccountsBalance,
} from '../engine';
import { RedSeal } from './RedSeal';
import { audioManager } from '../utils/audioManager';

/**
 * 【集体大账本】统一拟物弹窗：
 * - 秋收决算阶段（game.phase === 'autumn_ledger'）：先平行核账（湿谷折干与犁耙账差），再硬顺序实物扣减与工分分值分配，盖章张榜
 * - 平时随时查阅：展示实时粮钱账目（现金四科目严格平账、口粮与种饲储备分账、四户群口粮可撑天数、卫生出勤）
 */
export const AutumnLedgerModal = ({openPolicies}:{openPolicies:()=>void}) => {
  const game = useGameStore((s) => s.game);
  const ledgerModalOpen = useGameStore((s) => s.ledgerModalOpen);
  const setLedgerModalOpen = useGameStore((s) => s.setLedgerModalOpen);
  const submitAutumnSettlement = useGameStore((s) => s.submitAutumnSettlement);

  const isSettlementMode = game.phase === 'autumn_ledger';
  const [plan, setPlan] = useState<AutumnSettlementPlan>(() =>
    getDefaultAutumnSettlementPlan(game),
  );

  useEffect(() => {
    if (isSettlementMode && ledgerModalOpen) {
      setPlan(getDefaultAutumnSettlementPlan(game));
    }
  }, [isSettlementMode, ledgerModalOpen]);

  useEffect(() => {
    if (isSettlementMode) setPlan(prev=>({...prev,taxAndQuotaPaidJin:getDefaultAutumnSettlementPlan(game).taxAndQuotaPaidJin}));
  }, [game.yieldReportMode, isSettlementMode]);

  const report = useMemo(
    () => (isSettlementMode ? previewAutumnSettlement(game, plan) : null),
    [isSettlementMode, game, plan],
  );
  const balanceCheck = useMemo(() => verifySevenAccountsBalance(game.accounts), [game.accounts]);
  const cashCheck = useMemo(() => verifyCashFundsBalance(game.accounts), [game.accounts]);

  if (!ledgerModalOpen) return null;

  const auditCase = game.pendingAuditCase;
  const grainDaysLeft = Math.round(getCollectiveGrainDaysLeft(game));

  return (
    <div className="fixed inset-0 z-40 bg-black/72 backdrop-blur-[1.5px] flex items-center justify-center p-3">
      <div className="vintage-stationery w-full max-w-6xl max-h-[94vh] rounded-sm border-[5px] border-[#5A3A22] flex flex-col overflow-hidden">
        {/* 顶部算盘木珠框 */}
        <div className="bg-[#4B2F1B] px-5 py-2.5 border-b-2 border-[#2E1C0F] flex items-center justify-between text-[#F5F2E9]">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 bg-[#2E1C0F] rounded-sm border border-[#8B5E3C]">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-2.5 h-3.5 rounded-full bg-[#C68A47] border border-[#5A3A22]"
                />
              ))}
            </div>
            <div>
              <div className="text-[11px] text-[#E6C97A] tracking-widest">
                {game.provinceTitle} · {game.brigadeName} · 集体财务账簿
              </div>
              <h2 className="text-lg font-bold tracking-widest">
                {isSettlementMode
                  ? `${game.year} 年秋收实物核算与收益分配表`
                  : `${game.year} 年集体粮钱流水与分户口粮账`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-xs font-mono bg-black/30 px-2.5 py-1 rounded-sm border border-[#E6C97A]/35">
              账目核对：
              {balanceCheck.balanced && cashCheck.balanced
                ? '✓ 收付平账'
                : `差 ¥${Math.max(Math.abs(balanceCheck.diff), Math.abs(cashCheck.diff)).toFixed(2)}`}
            </div>
            {isSettlementMode && game.year<=1959 && game.canteenPolicy!=='inactive' &&
              <button className="btn-red-seal p-2 text-xs" onClick={openPolicies}>社务与政策</button>}
            {!isSettlementMode && (
              <button
                onClick={() => setLedgerModalOpen(false)}
                className="p-1.5 rounded-sm bg-black/25 hover:bg-white/15 text-[#F6EFE0] transition"
                aria-label="合上大账本"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* ========== 模式 A：平时实时查账与分户口粮监控 ========== */}
        {!isSettlementMode ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* 左栏：现款科目严格平账 + 粮仓实物分账 */}
              <section className="p-4 bg-[#FCF8EC] border border-[#8C7451] rounded-sm space-y-4">
                <div>
                  <h3 className="font-bold text-base text-[#1B365D] pb-1.5 ledger-double-red">
                    一、集体资金明细账（现金与专用基金）
                  </h3>
                  <table className="w-full text-xs font-mono mt-2.5 border-collapse">
                    <tbody>
                      <tr className="border-b border-[#8C7451]/30">
                        <td className="py-1.5 font-serif text-[#4A3F31]"><TermTooltip term="公积金"/>（农田基建与购料专款）</td>
                        <td className="py-1.5 text-right font-bold text-[#1B365D]">
                          ¥{game.accounts.publicAccumulationYuan.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="border-b border-[#8C7451]/30">
                        <td className="py-1.5 font-serif text-[#4A3F31]"><TermTooltip term="公益金"/>（五保与卫生救济专款）</td>
                        <td className="py-1.5 text-right font-bold text-[#2F6846]">
                          ¥{game.accounts.publicWelfareYuan.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="border-b border-[#8C7451]/30">
                        <td className="py-1.5 font-serif text-[#4A3F31]"><TermTooltip term="生产费"/>基金（农具种苗周转）</td>
                        <td className="py-1.5 text-right font-bold text-[#7A4E2D]">
                          ¥{game.accounts.productionFeeFundYuan.toFixed(2)}
                        </td>
                      </tr>
                      <tr className="border-b border-[#8C7451]/30">
                        <td className="py-1.5 font-serif text-[#4A3F31]"><TermTooltip term="待分配现金"/>（本季售蔗副业结余）</td>
                        <td className="py-1.5 text-right font-bold text-[#1B365D]">
                          ¥{(game.accounts.pendingDistributionCashYuan ?? 0).toFixed(2)}
                        </td>
                      </tr>
                      <tr className="bg-[#EFE6CE] font-bold">
                        <td className="py-2 px-1 font-serif text-[#221A12]">账面总现款合计</td>
                        <td className="py-2 px-1 text-right text-sm text-[#B92B27]">
                          ¥{game.accounts.cashYuan.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[#4A3F31] bg-[#F3EAD3] px-2.5 py-1.5 rounded-sm">
                    <span>固定财产账面估值：¥{Math.round(game.accounts.fixedAssetsYuan).toLocaleString()}</span>
                    <span className="text-[#2F6846] font-bold">
                      {cashCheck.balanced ? '✓ 四项专款与总现款严丝合缝' : `差 ¥${cashCheck.diff.toFixed(2)}`}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-base text-[#1B365D] pb-1.5 ledger-double-ink">
                    二、粮仓实物与工分底账
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 mt-2.5 text-xs font-mono">
                    <div className="p-2.5 bg-[#F5ECD7] border border-[#8C7451]/50 rounded-sm">
                      <div className="font-serif text-[#5C5243]">仓内可用口粮</div>
                      <div className="font-bold text-base text-[#1B365D] mt-0.5">
                        {Math.round(game.granary.edibleGrainJin).toLocaleString()} 斤
                      </div>
                      <div className="font-serif text-[11px] text-[#2F6846]">
                        按全村日耗可撑约 {grainDaysLeft} 天
                      </div>
                    </div>
                    <div className="p-2.5 bg-[#F5ECD7] border border-[#8C7451]/50 rounded-sm">
                      <div className="font-serif text-[#5C5243]">封存种饲专粮（单列）</div>
                      <div className="font-bold text-base text-[#7A4E2D] mt-0.5">
                        {Math.round(
                          game.granary.seedGrainJin + game.granary.fodderGrainJin,
                        ).toLocaleString()}{' '}
                        斤
                      </div>
                      <div className="font-serif text-[11px] text-[#5C5243]">
                        种子 {Math.round(game.granary.seedGrainJin).toLocaleString()} · 饲料{' '}
                        {Math.round(game.granary.fodderGrainJin).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2.5 bg-[#F5ECD7] border border-[#8C7451]/50 rounded-sm">
                      <div className="font-serif text-[#5C5243]">集体备荒储备粮</div>
                      <div className="font-bold text-base text-[#1B365D] mt-0.5">
                        {Math.round(game.granary.collectiveReserveJin).toLocaleString()} 斤
                      </div>
                      <div className="font-serif text-[11px] text-[#5C5243]">
                        动用须报县里核准
                      </div>
                    </div>
                    <div className="p-2.5 bg-[#F5ECD7] border border-[#8C7451]/50 rounded-sm">
                      <div className="font-serif text-[#5C5243]">最近<TermTooltip term="工分"/>单日分值</div>
                      <div className="font-bold text-base text-[#B92B27] mt-0.5">
                        {game.accounts.lastWorkdayValueYuan > 0
                          ? `¥${game.accounts.lastWorkdayValueYuan.toFixed(2)} / 日`
                          : '待秋收决算核定'}
                      </div>
                      <div className="font-serif text-[11px] text-[#5C5243]">
                        10 工分 = 1 <TermTooltip term="劳动日"/>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 右栏：四户群分户口粮 + 卫生出勤 */}
              <section className="p-4 bg-[#FCF8EC] border border-[#8C7451] rounded-sm space-y-3">
                <h3 className="font-bold text-base text-[#1B365D] pb-1.5 ledger-double-red flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#B92B27]" />
                  <span>三、四类社员户群灶口存粮实况</span>
                </h3>
                <p className="text-xs text-[#5C5243] font-fangsong leading-relaxed">
                  算口粮不能光看全社平均数，须紧盯弱劳力多口户与<TermTooltip term="五保户"/>的灶头，谨防青黄不接时断炊。
                </p>

                <div className="space-y-2.5">
                  {game.population.cohorts.map((c) => {
                    const danger = c.daysOfFoodLeft < 14;
                    const warn = c.daysOfFoodLeft < 35;
                    return (
                      <div
                        key={c.id}
                        className={`p-3 rounded-sm border ${
                          danger
                            ? 'bg-[#FAE8E6] border-[#B92B27]'
                            : warn
                            ? 'bg-[#FBF3E0] border-[#C68627]'
                            : 'bg-[#F5ECD7]/75 border-[#8C7451]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#221A12]">{c.name}</span>
                          <span
                            className={`text-xs font-mono font-bold px-2 py-0.5 rounded-sm ${
                              danger
                                ? 'bg-[#B92B27] text-white'
                                : warn
                                ? 'bg-[#C68627] text-white'
                                : 'bg-[#3A6B4C] text-white'
                            }`}
                          >
                            户内余粮可撑 {Math.round(c.daysOfFoodLeft)} 天
                          </span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-1 text-xs text-[#4E4335] font-mono">
                          <span>
                            {c.households} 户 / {c.population} 口人
                          </span>
                          <span>户存 {Math.round(c.grainOnHandJin).toLocaleString()} 斤</span>
                          <span>欠社往来：¥{c.debtToCollectiveYuan.toFixed(0)}</span>
                          <span>社欠未兑：¥{c.cashReceivableYuan.toFixed(0)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-[#EFE6CE] border border-[#8C7451]/60 rounded-sm text-xs grid grid-cols-3 gap-2 font-mono">
                  <div>
                    <div className="font-serif text-[#5C5243]">打摆子误工</div>
                    <div className="font-bold text-[#1B365D]">{game.population.malariaSickPersonDays} 人日</div>
                  </div>
                  <div>
                    <div className="font-serif text-[#5C5243]">拉痢疾误工</div>
                    <div className="font-bold text-[#1B365D]">{game.population.dysenterySickPersonDays} 人日</div>
                  </div>
                  <div>
                    <div className="font-serif text-[#5C5243]">家人陪护</div>
                    <div className="font-bold text-[#7A4E2D]">{game.population.caregiverPersonDays} 人日</div>
                  </div>
                </div>
              </section>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setLedgerModalOpen(false)}
                className="btn-ink-ticket px-5 py-2 rounded-sm text-sm font-bold"
              >
                合上大账本
              </button>
            </div>
          </div>
        ) : (
          /* ========== 模式 B：秋收决算交互大账本 ========== */
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* 一、平行核账排查 */}
              {auditCase && (
                <section className="p-4 bg-[#FBF4E1] border-2 border-[#B92B27]/70 rounded-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 ledger-double-red">
                    <h3 className="font-bold text-base text-[#B92B27] flex items-center gap-2">
                      <Scale className="w-5 h-5" /> 一、平行核账排查（保管员实物账对会计流水账）
                    </h3>
                    <span className="text-xs font-mono text-[#5C5243]">
                      全社识字率 {game.population.literacyRate.toFixed(1)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono bg-[#F0E6CC] p-3 rounded-sm border border-[#8C7451]/50">
                    <div className="space-y-1">
                      <div className="font-bold text-[#1B365D] font-serif text-sm">
                        ① 泥砖粮仓<TermTooltip term="湿谷折干"/>复秤
                      </div>
                      <div>
                        原秤湿谷（含水 {(auditCase.moistureBefore * 100).toFixed(0)}%）：
                        {auditCase.wetGrainRawJin.toLocaleString()} 斤
                      </div>
                      <div>
                        晒至安全含水 {(auditCase.moistureAfter * 100).toFixed(0)}% 应余：
                        {auditCase.expectedDryJin.toLocaleString()} 斤（脱水不算亏）
                      </div>
                      <div>
                        实盘入仓干谷：{auditCase.actualDryJin.toLocaleString()} 斤 · 漏雨霉损：
                        {auditCase.moldLossJin} 斤
                      </div>
                      <div className="text-[#B92B27] font-bold">
                        另有待查实差：{auditCase.unexplainedShortageJin} 斤
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-[#1B365D] font-serif text-sm">
                        ② 农具实物两笔反账与零款
                      </div>
                      <div>
                        库里有物却漏登账：社员已交铁犁 <strong>{auditCase.unrecordedPlowCount} 架</strong>
                      </div>
                      <div>
                        账上挂名却未见物：尚未交齐木耙 <strong>{auditCase.undeliveredHarrowCount} 架</strong>
                      </div>
                      <div>
                        月度核单查出无原始凭据零星开支：
                        <strong>¥{auditCase.missingReceiptYuan.toFixed(2)}</strong>
                      </div>
                      <div className="text-[#3A6B4C] font-fangsong">
                        两笔差错方向相反，须分项查实，不可凭空疑心保管员。
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                    {(
                      [
                        {
                          id: 'thorough_check',
                          title: '三步核账·逐笔立案公议',
                          desc: '把自然脱水与真损分栏写清，霉谷隔离不充口粮；铁犁补登入册、木耙挂单追交，三块一毛八分交代表会公议。',
                        },
                        {
                          id: 'partial_writeoff',
                          title: '霉谷折损入账·农具暂挂往来',
                          desc: '先认自然脱水与漏雨霉损，待查差额与无票零款由集体先行核销，抢紧把秋收粮食先分下去。',
                        },
                        {
                          id: 'cover_up',
                          title: '估堆平账·先凑齐账面过关',
                          desc: '眼下秋收事忙，先把纸面账数凑平交差，省得翻腾旧账耽误工夫、惹出闲话。',
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          audioManager.playSfx('abacus', 0.7);
                          setPlan({ ...plan, auditChoice: opt.id });
                        }}
                        className={`text-left p-3 rounded-sm border transition ${
                          plan.auditChoice === opt.id
                            ? 'bg-[#FFF0D6] border-[#B92B27] ring-1 ring-[#B92B27]'
                            : 'bg-[#FCF8EC] border-[#8C7451]/60 hover:bg-[#EFE4C7]'
                        }`}
                      >
                        <div className="font-bold text-sm text-[#1B365D]">{opt.title}</div>
                        <p className="mt-1 text-[#4A3F31] leading-snug font-fangsong">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* 二、三：实物扣减与现金工分双栏 */}
              {report && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <section className="p-4 bg-[#FCF8EC] border border-[#8C7451] rounded-sm space-y-3">
                    <h3 className="font-bold text-base text-[#1B365D] pb-1.5 ledger-double-red">
                      二、实物分配扣减账（单位：市斤，折干原粮）
                    </h3>

                    <table className="w-full text-xs border-collapse font-mono">
                      <tbody>
                        <tr className="border-b border-[#8C7451]/30">
                          <td className="py-1.5 font-serif text-[#4A3F31]">当前仓内可用原粮</td>
                          <td className="py-1.5 text-right font-bold text-[#1B365D]">
                            {Math.round(game.granary.edibleGrainJin).toLocaleString()} 斤
                          </td>
                        </tr>
                        <tr className="border-b border-[#8C7451]/30">
                          <td className="py-1.5 font-serif text-[#4A3F31]">1. 实交国家农业税<TermTooltip term="公粮"/>与<TermTooltip term="统购"/>粮</td>
                          <td className="py-1.5 text-right text-[#B92B27]">
                            −{Math.round(plan.taxAndQuotaPaidJin).toLocaleString()} 斤
                          </td>
                        </tr>
                        <tr className="border-b border-[#8C7451]/30">
                          <td className="py-1.5 font-serif text-[#4A3F31]">2. 封存来年种子与耕牛精料</td>
                          <td className="py-1.5 text-right text-[#7A4E2D]">
                            −{Math.round(plan.seedReservedJin + plan.fodderReservedJin).toLocaleString()} 斤
                          </td>
                        </tr>
                        <tr className="border-b border-[#8C7451]/30">
                          <td className="py-1.5 font-serif text-[#4A3F31]">3. 平价申购国家返销粮</td>
                          <td className="py-1.5 text-right text-[#2F6846]">
                            +{Math.round(plan.buyResaleGrainJin).toLocaleString()} 斤
                          </td>
                        </tr>
                        <tr className="border-b border-[#8C7451]/30">
                          <td className="py-1.5 font-serif text-[#4A3F31]">4. 提留集体备荒储备粮</td>
                          <td className="py-1.5 text-right text-[#1B365D]">
                            −{Math.round(plan.collectiveReserveAddJin).toLocaleString()} 斤
                          </td>
                        </tr>
                        <tr className="bg-[#EFE6CE] font-bold">
                          <td className="py-2 px-1 font-serif text-[#221A12]">净分给社员口粮</td>
                          <td className="py-2 px-1 text-right text-sm text-[#1B365D]">
                            {Math.round(report.netDistributableGrainJin).toLocaleString()} 斤
                            <span className="text-[11px] font-normal ml-1">
                              (人均{Math.round(report.grainPerCapitaAvgJin)}斤)
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="space-y-2.5 pt-2 text-xs">
                      <div>
                        <div className="flex justify-between">
                          <span>提留集体储备粮：</span>
                          <strong className="font-mono">
                            {plan.collectiveReserveAddJin.toLocaleString()} 斤
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={30000}
                          step={2000}
                          value={plan.collectiveReserveAddJin}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, collectiveReserveAddJin: Number(e.target.value) });
                          }}
                          className="w-full accent-[#1B365D]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between">
                          <span>基本口粮按人头占比（余下按<TermTooltip term="工分"/>）：</span>
                          <strong className="font-mono text-[#1B365D]">
                            {Math.round(plan.basicRationRatio * 100)}% 人头 /{' '}
                            {Math.round((1 - plan.basicRationRatio) * 100)}% 工分
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0.5}
                          max={0.9}
                          step={0.05}
                          value={plan.basicRationRatio}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, basicRationRatio: Number(e.target.value) });
                          }}
                          className="w-full accent-[#3A6B4C]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between">
                          <span>申购<TermTooltip term="平价返销粮"/>（¥0.068/斤）：</span>
                          <strong className="font-mono text-[#2F6846]">
                            {plan.buyResaleGrainJin.toLocaleString()} 斤（耗现 ¥
                            {Math.round(plan.buyResaleGrainJin * 0.068)}）
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.min(
                            game.granary.resaleQuotaAvailableJin,
                            Math.floor(
                              ((game.accounts.pendingDistributionCashYuan ?? 0) +
                                game.accounts.productionFeeFundYuan) /
                                0.068 /
                                2000,
                            ) * 2000,
                          )}
                          step={2000}
                          value={plan.buyResaleGrainJin}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, buyResaleGrainJin: Number(e.target.value) });
                          }}
                          className="w-full accent-[#7A4E2D]"
                        />
                      </div>

                      <div
                        className={`p-2 rounded-sm border text-xs font-bold ${
                          report.weakCohortDaysAfter < 30
                            ? 'bg-[#FAE8E6] border-[#B92B27] text-[#8F1E1B]'
                            : 'bg-[#E7F0E4] border-[#3A6B4C] text-[#1E3329]'
                        }`}
                      >
                        分配后弱劳力户与<TermTooltip term="五保户"/>余粮可撑：{Math.round(report.weakCohortDaysAfter)} 天
                      </div>
                    </div>
                  </section>

                  <section className="p-4 bg-[#FCF8EC] border border-[#8C7451] rounded-sm space-y-3">
                    <h3 className="font-bold text-base text-[#1B365D] pb-1.5 ledger-double-red">
                      三、现金分配与工分单日分值（10 工分 = 1 劳动日）
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#F0E6CC] p-3 rounded-sm border border-[#8C7451]/50">
                      <div>
                        <span className="font-serif text-[#5C5243]">累计总产值(折价)：</span>
                        <div className="font-bold text-sm text-[#1B365D]">
                          ¥{game.accounts.ytdGrossRevenueYuan.toFixed(0)}
                        </div>
                      </div>
                      <div>
                        <span className="font-serif text-[#5C5243]">参加分配总<TermTooltip term="劳动日"/>：</span>
                        <div className="font-bold text-sm text-[#1B365D]">
                          {Math.round(game.accounts.ytdLaborDaysTotal).toLocaleString()} 日
                        </div>
                      </div>
                      <div>
                        <span className="font-serif text-[#5C5243]">社员劳动分配总额：</span>
                        <div className="font-bold text-sm text-[#2F6846]">
                          ¥{report.netDistributableYuan.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <span className="font-serif text-[#5C5243]">单日<TermTooltip term="工分"/>分值：</span>
                        <div className="font-bold text-lg text-[#B92B27]">
                          ¥{report.workdayValueYuan.toFixed(2)} / 日
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <div className="flex justify-between">
                          <span>提留<TermTooltip term="公积金"/>比例（章程上限 8%）：</span>
                          <strong className="font-mono">
                            {(plan.accumulationRate * 100).toFixed(1)}%
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={0.08}
                          step={0.01}
                          value={plan.accumulationRate}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, accumulationRate: Number(e.target.value) });
                          }}
                          className="w-full accent-[#1B365D]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between">
                          <span>提留<TermTooltip term="公益金"/>比例（章程上限 2%，照料五保与医疗）：</span>
                          <strong className="font-mono">
                            {(plan.welfareRate * 100).toFixed(1)}%
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0.01}
                          max={0.02}
                          step={0.005}
                          value={plan.welfareRate}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, welfareRate: Number(e.target.value) });
                          }}
                          className="w-full accent-[#3A6B4C]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between">
                          <span>干部社务补贴<TermTooltip term="劳动日"/>占比（章程不得超 2%）：</span>
                          <strong
                            className={`font-mono ${
                              report.cadreSubsidyViolation ? 'text-[#B92B27]' : 'text-[#2F6846]'
                            }`}
                          >
                            {(plan.cadreSubsidyRate * 100).toFixed(1)}%
                            {report.cadreSubsidyViolation ? ' 【已超 2% 上限】' : ' 【合章程】'}
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={0.005}
                          max={0.03}
                          step={0.005}
                          value={plan.cadreSubsidyRate}
                          onChange={(e) => {
                            audioManager.playSfx('abacus', 0.5);
                            setPlan({ ...plan, cadreSubsidyRate: Number(e.target.value) });
                          }}
                          className="w-full accent-[#B92B27]"
                        />
                        <div className="text-[11px] text-[#5C5243] font-fangsong">
                          2% 仅限干部开会误工补贴，不包含亲自下田挣得的农活工分。
                        </div>
                      </div>
                    </div>

                    {report.warnings.length > 0 && (
                      <div className="p-2.5 bg-[#FAE8E6] border border-[#B92B27]/60 rounded-sm space-y-1 text-xs text-[#8F1E1B]">
                        {report.warnings.map((w, idx) => (
                          <div key={idx} className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-2.5 bg-[#EFE6CE] border border-[#8C7451]/60 rounded-sm text-[11px] font-mono">
                      <div className="font-serif font-bold text-[#1B365D] mb-1 flex items-center justify-between">
                        <span>七本账收付试算核对</span>
                        <span className="text-[#2F6846] flex items-center gap-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 账实闭合
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>资金来源四账：¥{balanceCheck.leftTotal.toFixed(2)}</span>
                        <span>结存形态三账：¥{balanceCheck.rightTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#E7DCBF] border-t-2 border-[#5A3A22] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <RedSeal orgEra={game.orgEra} size={54} />
                <div className="text-xs text-[#4A3F31] font-fangsong">
                  老会计覃德全、保管员黄月珍、出纳罗安和已分别复核签字。
                </div>
              </div>
              <button
                onClick={() => submitAutumnSettlement(plan)}
                className="btn-red-seal px-6 py-2.5 rounded-sm font-bold text-sm tracking-widest flex items-center gap-2"
              >
                <Stamp className="w-4 h-4" />
                <span>盖章张榜，分粮过冬！</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
