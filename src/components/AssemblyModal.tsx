import { TermTooltip } from './TermTooltip';
import { CharacterArt } from './EventModal';
import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Hammer,
  ShieldAlert,
  Stamp,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { CropFocus, MapNodeId, SeasonalLaborPlan } from '../engine/types';
import { evaluateAssemblyPreview, getDefaultSeasonalPlan } from '../engine';
import { getNextBlueprint } from '../data';
import { MeetingButton } from './EraPoliciesModal';
import { CarryoverReport } from './SeasonSummaryAndEpilogue';
import { RedSeal } from './RedSeal';
import { audioManager } from '../utils/audioManager';

const SEASON_TITLE: Record<string, string> = {
  autumn: '秋收冬种',
  winter: '冬修水利与整备',
  spring: '春耕育秧定盘',
  summer: '夏收双抢保卫战',
};

const CROP_OPTIONS: Record<CropFocus, string> = {
  double_rice: '双季稻（需水多、产量稳）',
  single_rice_corn: '一季稻套种玉米杂粮',
  corn_sweetpotato: '耐旱玉米与红薯',
  cash_sugarcane: '甘蔗、油桐与八角',
};

/**
 * 【社员代表大会】拟物弹窗（三段式：左排工滑块+机动工/基建、右黑板报实时预演、底三方代表算细账）
 * - 季初议事阶段（game.phase === 'assembly'）：可自由调整排工、说服代表并盖红章散会干活
 * - 季中推演阶段：可随时点开底部主菜单查看本季已定排工方案，点右上角关闭回沙盘
 */
export const AssemblyModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const assemblyModalOpen = useGameStore((s) => s.assemblyModalOpen);
  const setAssemblyModalOpen = useGameStore((s) => s.setAssemblyModalOpen);
  const persuadeAssemblyFaction = useGameStore((s) => s.persuadeAssemblyFaction);
  const confirmAssemblyPlan = useGameStore((s) => s.confirmAssemblyPlan);

  const isDecisionMode = game.phase === 'assembly';
  const [plan, setPlan] = useState<SeasonalLaborPlan>(() =>
    isDecisionMode ? getDefaultSeasonalPlan(game) : game.currentPlan,
  );

  useEffect(() => {
    if (assemblyModalOpen) {
      setPlan(isDecisionMode ? getDefaultSeasonalPlan(game) : game.currentPlan);
    }
  }, [assemblyModalOpen, isDecisionMode, game.year, game.season]);

  const preview = useMemo(() => evaluateAssemblyPreview(game, plan), [game, plan]);

  if (!assemblyModalOpen) return null;


  const buildableNodes = Object.values(game.nodes)
    .map((node) => ({ node, bp: getNextBlueprint(node) }))
    .filter(
      (
        x,
      ): x is {
        node: (typeof game.nodes)[MapNodeId];
        bp: NonNullable<ReturnType<typeof getNextBlueprint>>;
      } => Boolean(x.bp && x.bp.requiredEra <= game.industrialEra),
    );

  const adjustSlider = (
    key: 'farmingRatio' | 'hydraulicRatio' | 'sidelineRatio' | 'reservePoolRatio',
    val: number,
  ) => {
    if (!isDecisionMode) return;
    audioManager.playSfx('abacus', 0.6);
    setPlan((prev) => {
      const next = { ...prev, [key]: val };
      const sum =
        next.farmingRatio + next.hydraulicRatio + next.sidelineRatio + next.reservePoolRatio;
      if (sum !== 100 && key !== 'farmingRatio') {
        const diff = sum - 100;
        next.farmingRatio = Math.max(20, Math.min(85, next.farmingRatio - diff));
      }
      return next;
    });
  };

  const totalRatio =
    plan.farmingRatio + plan.hydraulicRatio + plan.sidelineRatio + plan.reservePoolRatio;
  const availablePurchaseCash = Math.max(
    0,
    (game.accounts.pendingDistributionCashYuan ?? 0) + game.accounts.productionFeeFundYuan,
  );
  const maxResaleAffordable = Math.min(
    game.granary.resaleQuotaAvailableJin,
    Math.floor((availablePurchaseCash * 0.7) / 0.068 / 1000) * 1000,
  );

  return (
    <div className="fixed inset-0 z-40 bg-black/72 backdrop-blur-[1.5px] flex items-center justify-center p-3">
      <div className="vintage-stationery w-full max-w-6xl max-h-[94vh] rounded-sm border-2 border-[#5A3A22] md:flex md:flex-col overflow-y-auto">
        {/* 顶栏 */}
        <div className="bg-[#4E311C] text-[#F6EFE0] px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2D1A0D]">
          <div>
            <div className="text-[11px] tracking-[0.2em] text-[#E6C97A]">
              {game.provinceTitle} · {game.brigadeName} · {isDecisionMode ? '季初社员议事' : '本季排工备忘'}
            </div>
            <h2 className="text-lg font-bold tracking-widest">
              {game.year}年 · {SEASON_TITLE[game.season]}社员代表大会
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block text-xs bg-black/28 px-3 py-1.5 rounded-sm border border-[#F5F2E9]/20 font-fangsong">
              重大排工计划须全体代表{' '}
              <strong className="text-[#F5C66E]">
                三分之二以上（{preview.requiredVotes}/{preview.totalSeats} 席）
              </strong>
              赞成方能落章生效
            </div>
            <button
              onClick={() => setAssemblyModalOpen(false)}
              className="p-1.5 rounded-sm bg-black/25 hover:bg-white/15 text-[#F6EFE0] transition"
              title="收起会议簿，返回沙盘"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 中央两栏：左排工调度 + 右黑板报预演 */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* 左半屏 */}
          <div className="lg:col-span-7 p-4 space-y-3.5 border-b lg:border-b-0 lg:border-r border-[#8C7451]/45">
            {!isDecisionMode && (
              <div className="px-3.5 py-2 bg-[#EFE4C7] border-l-4 border-[#1B365D] text-xs text-[#3D3123] font-fangsong">
                本季排工方案已盖章执行，以下为当前各队出工与农建定盘纪要，下季开会时可重新调整。
              </div>
            )}

            {isDecisionMode && <CarryoverReport/>}
            {game.act >= 2 && game.year < 1983 && <section className="docket">
              <h3>本季劳动计酬办法</h3>
              <div className="choices">
                {([['quota','三定包工'],['dazhai','标兵工分自报公议'],['fixed_eval','死分活评']] as const).map(([id,label]) =>
                  <span key={id} className="inline-flex items-center">
                    <button disabled={!isDecisionMode} aria-pressed={plan.laborSystem===id}
                      onClick={()=>setPlan({...plan,laborSystem:id})}>{label}</button>
                    <TermTooltip term={label} showIcon/>
                  </span>)}
              </div>
              {game.year >= 1966 && <MeetingButton/>}
            </section>}
            {/* 1. 劳力排工分配 */}
            <section className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/65 rounded-sm space-y-2.5 shadow-inner">
              <div className="flex items-center justify-between pb-1 ledger-double-ink">
                <h3 className="font-bold text-sm text-[#1B365D]">一、本季全社排工（十<TermTooltip term="工分"/>折一<TermTooltip term="劳动日"/>）</h3>
                <span
                  className={`text-xs font-mono font-bold ${
                    totalRatio === 100 ? 'text-[#2F6846]' : 'text-[#B92B27]'
                  }`}
                >
                  合计：{totalRatio}%
                </span>
              </div>

              <SliderRow
                label="农田耕作与抢收抢种"
                value={plan.farmingRatio}
                min={25}
                max={85}
                disabled={!isDecisionMode}
                onChange={(v) => adjustSlider('farmingRatio', v)}
                hint="保农时与粮食主产"
              />
              <SliderRow
                label="水利、梯田与驻地义务工"
                value={plan.hydraulicRatio}
                min={0}
                max={45}
                disabled={!isDecisionMode}
                onChange={(v) => adjustSlider('hydraulicRatio', v)}
                hint="推动下方勾选的农建工程"
              />
              <SliderRow
                label="林坡经济作物、副业与夜校"
                value={plan.sidelineRatio}
                min={5}
                max={35}
                disabled={!isDecisionMode}
                onChange={(v) => adjustSlider('sidelineRatio', v)}
                hint="甘蔗油桐八角换现款"
              />
              <SliderRow
                label={<><TermTooltip term="机动工"/>留备（抢险救急）</>}
                value={plan.reservePoolRatio}
                min={0}
                max={15}
                disabled={!isDecisionMode}
                onChange={(v) => adjustSlider('reservePoolRatio', v)}
                hint="留一成机动工，遇塌渠暴雨能顶上"
              />
            </section>

            {/* 2. 基建项目勾选 */}
            {game.year < 1983 && <section className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/65 rounded-sm space-y-2">
              <h3 className="font-bold text-sm text-[#1B365D] flex items-center gap-1.5">
                <Hammer className="w-4 h-4 text-[#7A4E2D]" /> 二、本季主抓农田水利与社队基建
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                <button
                  disabled={!isDecisionMode}
                  onClick={() => setPlan({ ...plan, activeProjectNodeId: null })}
                  className={`text-left p-2 rounded-sm border text-xs transition ${
                    plan.activeProjectNodeId === null
                      ? 'bg-[#E6EFE2] border-[#3A6B4C] font-bold'
                      : 'bg-[#F5ECD7]/70 border-[#8C7451]/45 hover:bg-[#EFE4C7]'
                  }`}
                >
                  <div>暂不开新工地</div>
                  <div className="text-[11px] text-[#5C5243] font-normal font-fangsong">
                    休养生息、保农时与小修积肥
                  </div>
                </button>
                {buildableNodes.map(({ node, bp }) => {
                  const selected = plan.activeProjectNodeId === node.id;
                  const newSite = node.level === 0 && !node.underConstruction;
                  const canAfford =
                    node.underConstruction ||
                    (game.accounts.publicAccumulationYuan >= bp.requiredCashYuan &&
                      game.accounts.cashYuan >= bp.requiredCashYuan);
                  return (
                    <button
                      key={node.id}
                      disabled={!isDecisionMode || !canAfford}
                      aria-pressed={selected}
                      onClick={() => {
                        if (!selected) audioManager.playSfx('hammer',.56);
                        setPlan({ ...plan, activeProjectNodeId: node.id });
                      }}
                      className={`text-left p-2 rounded-sm border text-xs transition ${
                        selected
                          ? 'bg-[#FFF0D6] border-[#B92B27] ring-1 ring-[#B92B27]'
                          : canAfford
                          ? 'bg-[#F5ECD7]/70 border-[#8C7451]/45 hover:bg-[#EFE4C7]'
                          : 'bg-[#DFD7C2]/65 border-dashed border-[#9E917A] opacity-55 cursor-not-allowed'
                      }`}
                    >
                      <div className="font-bold text-[#241D15] flex justify-between gap-1">
                        <span className="truncate">{bp.name}</span>
                        {!newSite && <span className="font-mono text-[#7A4E2D] shrink-0">
                          {node.underConstruction ? '续建' : `料款¥${bp.requiredCashYuan}`}
                        </span>}
                      </div>
                      <div className="text-[11px] text-[#5C5243] truncate font-fangsong">
                        {node.level > 0 && node.name + ' · '}需 {bp.requiredLaborDays} 劳动日
                        {newSite && ` · 料款 ¥${bp.requiredCashYuan}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>}

            {/* 3. 劳逸节奏、妇女互助、试验田与主作 */}
            <section className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/65 rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-2">
                <div className="font-bold text-[#1B365D]">三、劳逸节奏与互助办法</div>
                <div className="flex gap-1.5">
                  {(
                    [
                      ['steady', '稳扎稳打'],
                      ['rush', '紧赶农时'],
                      ['overdrive', '连轴苦战'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      disabled={!isDecisionMode}
                      onClick={() => setPlan({ ...plan, workIntensity: val })}
                      className={`flex-1 py-1.5 rounded-sm border text-center font-bold transition ${
                        plan.workIntensity === val
                          ? val === 'overdrive'
                            ? 'bg-[#B92B27] text-white border-[#8F1E1B]'
                            : 'bg-[#1D3228] text-[#F5F2E9] border-[#1D3228]'
                          : 'bg-[#F4ECD8] border-[#8C7451]/60 text-[#3B3024]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!isDecisionMode}
                    checked={plan.enableMutualChildcare}
                    onChange={(e) =>
                      setPlan({ ...plan, enableMutualChildcare: e.target.checked })
                    }
                    className="mt-0.5 accent-[#3A6B4C]"
                  />
                  <span className="text-[#3B3024] leading-snug font-fangsong">
                    试办<strong>轮流看娃与水碓互助</strong>，腾出被家务和石磨拖住的妇女下田
                  </span>
                </label>

                {(game.season === 'spring' || game.season === 'summer') && (
                  <div className="pt-1.5 border-t border-[#8C7451]/30 space-y-1">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#1B365D]">
                      <input
                        type="checkbox"
                        disabled={!isDecisionMode}
                        checked={plan.enableTrialPlot}
                        onChange={(e) =>
                          setPlan({ ...plan, enableTrialPlot: e.target.checked })
                        }
                        className="accent-[#B92B27]"
                      />
                      <span>在一队划出 20 亩对比试验田（10亩试种、10亩照旧）</span>
                    </label>
                    {plan.enableTrialPlot && (
                      <select
                        disabled={!isDecisionMode}
                        value={plan.trialMethod}
                        onChange={(e) =>
                          setPlan({
                            ...plan,
                            trialMethod: e.target.value as SeasonalLaborPlan['trialMethod'],
                          })
                        }
                        className="w-full px-2 py-1 bg-[#F4ECD8] border border-[#8C7451] rounded-sm text-xs"
                      >
                        <option value="rational_dense">合理密植（加紧行株距、留足通风透光）</option>
                        <option value="improved_seed">选育本地高产良种配对试种</option>
                        <option value="extreme_dense">并棵加密冲高产（照外面高产传闻加密）</option>
                      </select>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="font-bold text-[#1B365D]">四、各队主作与<TermTooltip term="平价返销粮"/></div>
                <div className="space-y-1.5">
                  {(['team2_slope', 'team3_terrace', 'team4_forestry'] as const).map((tid) => (
                    <div key={tid} className="flex items-center justify-between gap-2">
                      <span className="text-[#4A3F31] shrink-0">
                        {tid === 'team2_slope'
                          ? '二队缓坡'
                          : tid === 'team3_terrace'
                          ? '三队高坡'
                          : '四队林坡'}
                      </span>
                      <select
                        disabled={!isDecisionMode}
                        value={plan.teamCropFocus[tid]}
                        onChange={(e) =>
                          setPlan({
                            ...plan,
                            teamCropFocus: {
                              ...plan.teamCropFocus,
                              [tid]: e.target.value as CropFocus,
                            },
                          })
                        }
                        className="flex-1 px-1.5 py-0.5 bg-[#F4ECD8] border border-[#8C7451]/70 rounded-sm text-[11px]"
                      >
                        {Object.entries(CROP_OPTIONS).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {maxResaleAffordable >= 2000 && (
                  <div className="pt-1.5 border-t border-[#8C7451]/30">
                    <div className="flex justify-between">
                      <span>向粮食局申购返销粮：</span>
                      <strong className="font-mono text-[#1B365D]">
                        {plan.buyResaleGrainJin.toLocaleString()}斤 (¥
                        {Math.round(plan.buyResaleGrainJin * 0.068)})
                      </strong>
                    </div>
                    <input
                      type="range"
                      disabled={!isDecisionMode}
                      min={0}
                      max={Math.min(40000, maxResaleAffordable)}
                      step={2000}
                      value={plan.buyResaleGrainJin}
                      onChange={(e) =>
                        setPlan({ ...plan, buyResaleGrainJin: Number(e.target.value) })
                      }
                      className="w-full accent-[#7A4E2D] mt-1"
                    />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* 右半屏：木框黑板报实时试算 */}
          <div className="lg:col-span-5 p-4 bg-[#241C14] flex flex-col">
            <div className="chalkboard-surface flex-1 rounded-sm border-4 border-[#5A3A22] p-4 flex flex-col justify-between shadow-inner">
              <div>
                <div className="flex items-center justify-between border-b border-[#F5F2E9]/20 pb-2 mb-3">
                  <span className="chalk-text font-bold text-base tracking-wider">
                    会场黑板报试算
                  </span>
                  <span className="text-[11px] text-[#E6C97A] font-fangsong">
                    老会计随手打算盘
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-sm bg-[#0F1E17] border border-[#F5F2E9]/15">
                    <div className="text-[#B8C7BC]">预计农时完成度</div>
                    <div
                      className={`font-mono text-2xl font-bold mt-0.5 ${
                        preview.farmingCompletionRate < 90
                          ? 'text-[#FF8E85]'
                          : 'text-[#AEE5BC]'
                      }`}
                    >
                      {Math.round(preview.farmingCompletionRate)}%
                    </div>
                    <div className="text-[10px] text-[#B8C7BC]">赶不上农时便要减产</div>
                  </div>

                  <div className="p-2.5 rounded-sm bg-[#0F1E17] border border-[#F5F2E9]/15">
                    <div className="text-[#B8C7BC]">季末预计劳累度</div>
                    <div
                      className={`font-mono text-2xl font-bold mt-0.5 ${
                        preview.projectedFatigue >= 72
                          ? 'text-[#FF8E85]'
                          : preview.projectedFatigue >= 52
                          ? 'text-[#F5C66E]'
                          : 'text-[#AEE5BC]'
                      }`}
                    >
                      {Math.round(preview.projectedFatigue)}
                    </div>
                    <div className="text-[10px] text-[#B8C7BC]">连轴苦熬容易出病号</div>
                  </div>

                  <div className="p-2.5 rounded-sm bg-[#0F1E17] border border-[#F5F2E9]/15">
                    <div className="text-[#B8C7BC]">本季预估收粮（折干）</div>
                    <div className="chalk-text font-mono text-lg font-bold mt-0.5">
                      {Math.round(preview.estimatedGrainJin).toLocaleString()} 斤
                    </div>
                  </div>

                  <div className="p-2.5 rounded-sm bg-[#0F1E17] border border-[#F5F2E9]/15">
                    <div className="text-[#B8C7BC]">预估林坡副业进项</div>
                    <div className="chalk-text font-mono text-lg font-bold mt-0.5">
                      ¥{Math.round(preview.estimatedCashYuan).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-3 p-3 rounded-sm bg-[#0F1E17] border border-[#F5F2E9]/15 text-xs space-y-1.5 text-[#E5E0D0]">
                  <div className="flex justify-between">
                    <span>耕牛役力情况：</span>
                    <strong
                      className={
                        preview.oxenWorkloadStatus === 'overworked'
                          ? 'text-[#FF8E85]'
                          : preview.oxenWorkloadStatus === 'strained'
                          ? 'text-[#F5C66E]'
                          : 'text-[#AEE5BC]'
                      }
                    >
                      {preview.oxenWorkloadStatus === 'overworked'
                        ? '役力过重，恐掉膘'
                        : preview.oxenWorkloadStatus === 'strained'
                        ? '役力偏紧，须备草料'
                        : '膘情稳当'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>本季拟建工程：</span>
                    <strong className="text-[#F5C66E]">
                      {buildableNodes.find(({ node }) => node.id === plan.activeProjectNodeId)?.bp.name
                        ?? '无（专心抓田间农活）'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>全社最紧缺户群口粮：</span>
                    <strong className="font-mono">
                      约撑{' '}
                      {Math.round(
                        Math.min(...game.population.cohorts.map((c) => c.daysOfFoodLeft)),
                      )}{' '}
                      天
                    </strong>
                  </div>
                </div>
              </div>

              {/* 2/3 赞成票刻度 */}
              <div className="mt-4 pt-3 border-t border-[#F5F2E9]/20">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="chalk-text font-bold">
                    代表席赞成票（须 ≥ {preview.requiredVotes}/{preview.totalSeats} 席）
                  </span>
                  <span
                    className={`font-mono font-bold text-base ${
                      preview.canPassLegally ? 'text-[#AEE5BC]' : 'text-[#FF8E85]'
                    }`}
                  >
                    {preview.totalVotesFor} / {preview.totalSeats} 席
                  </span>
                </div>
                <div className="relative h-3 bg-[#0C1712] rounded-full overflow-hidden border border-[#F5F2E9]/25">
                  <div
                    className={`h-full transition-all duration-300 ${
                      preview.canPassLegally ? 'bg-[#56A870]' : 'bg-[#D6783C]'
                    }`}
                    style={{ width: `${(preview.totalVotesFor / preview.totalSeats) * 100}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#FFF7EA]"
                    style={{ left: `${(preview.requiredVotes / preview.totalSeats) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部：三方代表席 + 算细账 + 鲜红盖章通过 */}
        <div className="p-4 bg-[#EAE0C6] border-t-2 border-[#5A3A22]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            {preview.factions.map((fac) => {
              const green = fac.supportScore >= 65;
              const persuaded = game.persuadedFactionsThisSeason.includes(fac.id);
              return (
                <div
                  key={fac.id}
                  className={`p-3 rounded-sm border flex flex-col justify-between ${
                    green
                      ? 'bg-[#F4FAF2] border-[#3A6B4C]'
                      : 'bg-[#FCF5E6] border-[#B67A22]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="comic-portrait-frame w-12 h-14 rounded-sm border border-[#7A5934] overflow-hidden shrink-0">
                      <CharacterArt
                        fallback={fac.portrait}
                        name={fac.representativeName}
                        className="pixel-art w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-[#221A12] truncate">{fac.name}</span>
                        <span
                          className={`text-xs font-mono font-bold ${
                            green ? 'text-[#2F6846]' : 'text-[#B92B27]'
                          }`}
                        >
                          {fac.supportingSeats}/{fac.seats}票
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C5243]">代表：{fac.representativeName}</div>
                      <p className="mt-1 text-xs text-[#262019] leading-snug font-kaiti">
                        “{fac.stanceText}”
                      </p>
                    </div>
                  </div>

                  {isDecisionMode && (
                    <div className="mt-2 pt-2 border-t border-[#8C7451]/30 flex items-center justify-between">
                      <div className="w-24 h-1.5 bg-[#D9CCB0] rounded-full overflow-hidden">
                        <div
                          className={`h-full ${green ? 'bg-[#3A6B4C]' : 'bg-[#C97B2B]'}`}
                          style={{ width: `${Math.min(100, fac.supportScore)}%` }}
                        />
                      </div>
                      <button
                        disabled={persuaded}
                        onClick={() => persuadeAssemblyFaction(fac.id)}
                        className={`px-2.5 py-1 rounded-sm text-[11px] font-bold flex items-center gap-1 transition ${
                          persuaded
                            ? 'bg-[#D6DEC9] text-[#3A5A40] cursor-default'
                            : 'bg-[#1B365D] hover:bg-[#132847] text-[#F4ECD8]'
                        }`}
                      >
                        {persuaded ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> 细账已核明
                          </>
                        ) : (
                          <>
                            <Calculator className="w-3 h-3" /> 算细账说服
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#8C7451]/40">
            <div className="flex items-center gap-3">
              <RedSeal orgEra={game.orgEra} size={54} />
              <div className="text-xs text-[#4A3F31] font-fangsong">
                {!isDecisionMode ? (
                  <span>当前为本季已定方案备忘，点右侧关闭回到沙盘继续调度。</span>
                ) : preview.canPassLegally ? (
                  <span className="text-[#2F6846] font-bold">
                    ✓ 已获全体代表三分之二多数赞成（{preview.totalVotesFor}/{preview.totalSeats} 席），可以落章散会！
                  </span>
                ) : (
                  <span className="text-[#B92B27] font-bold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    当前仅 {preview.totalVotesFor}/{preview.totalSeats} 席赞成（须 ≥ {preview.requiredVotes} 席）。请调顺排工或点【算细账说服】争取代表点头。
                  </span>
                )}
              </div>
            </div>

            {isDecisionMode ? (
              <div className="flex items-center gap-2.5">
                {!preview.canPassLegally && game.act < 3 && (
                  <button
                    onClick={() => confirmAssemblyPlan(plan, true)}
                    className="px-3.5 py-2.5 rounded-sm border border-[#B92B27] bg-[#F8E2DF] hover:bg-[#F1CCC7] text-[#8F1E1B] text-xs font-bold flex items-center gap-1.5 transition"
                    title="由支部直接下达排工单"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>不等表决，强令执行</span>
                  </button>
                )}

                <button
                  disabled={!preview.canPassLegally}
                  onClick={() => confirmAssemblyPlan(plan, false)}
                  className={`px-6 py-2.5 rounded-sm font-bold text-sm tracking-widest flex items-center gap-2 transition ${
                    preview.canPassLegally
                      ? 'btn-red-seal'
                      : 'bg-[#B5A992] text-[#F4ECD8] cursor-not-allowed'
                  }`}
                >
                  <Stamp className="w-4 h-4" />
                  <span>盖章通过，散会干活！</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAssemblyModalOpen(false)}
                className="btn-ink-ticket px-5 py-2 rounded-sm text-sm font-bold"
              >
                合上会议簿
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderRow: React.FC<{
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (v: number) => void;
  hint: string;
}> = ({ label, value, min, max, disabled, onChange, hint }) => (
  <div className="space-y-0.5">
    <div className="flex items-center justify-between text-xs">
      <span className="font-bold text-[#241D15]">{label}</span>
      <span className="text-[#5C5243]">
        <strong className="font-mono text-[#1B365D] text-sm mr-2">{value}%</strong>
        <span className="text-[11px] font-fangsong">{hint}</span>
      </span>
    </div>
    <input
      type="range"
      disabled={disabled}
      min={min}
      max={max}
      step={5}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#B92B27] h-1.5 cursor-pointer disabled:opacity-50"
    />
  </div>
);
