import React from 'react';
import { Award, CheckCircle2, RotateCcw, Save, Skull, Stamp } from 'lucide-react';
import { modalGateBlocked, useGameStore } from '../store/gameStore';
import { SceneArt } from './EventModal';
import { requiredPolicy } from './EraPoliciesModal';
import { verifyCashFundsBalance, verifySevenAccountsBalance } from '../engine';
import { RedSeal, RectStamp } from './RedSeal';

/** 季末结算简报（冬/春/夏末） */
export function CarryoverReport() {
  const r = useGameStore(s=>s.game.yearCarryoverReport);
  if (!r) return null;
  const signed = (v:number) => (v>0?'+':'') + v.toFixed(2);
  return <details open className="docket">
    <summary className="cursor-pointer ink-text font-bold">年景结转清册　{r.fromYear} → {r.toYear}</summary>
    <p>粮食 {signed(r.grainDelta)} 斤 · 现款 {signed(r.cashDelta)} 元 · 识字率 {signed(r.literacyDelta)} 个百分点</p>
    {r.summaryLines.map((line,i)=><p key={i}>{line}</p>)}
  </details>;
}

export const SeasonSummaryModal = ({openPolicies}:{openPolicies:()=>void}) => {
  const game = useGameStore((s) => s.game);
  const proceedSeasonSummary = useGameStore((s) => s.proceedSeasonSummary);

  const blocked = useGameStore(modalGateBlocked);
  if (blocked || game.phase !== 'season_summary' || !game.lastSeasonReport) return null;

  const r = game.lastSeasonReport;
  const due = requiredPolicy(game);

  return (
    <div className="fixed inset-0 z-40 bg-black/68 flex items-center justify-center p-4">
      <div className="vintage-stationery w-full max-w-2xl rounded-sm border-2 border-[#5A3A22] max-h-[92vh] overflow-y-auto">
        <div className="bg-[#1D3228] text-[#F5F2E9] px-5 py-3.5 flex items-center justify-between border-b-2 border-[#5A3A22]">
          <div>
            <div className="text-[11px] text-[#E6C97A] tracking-widest">{game.brigadeName}</div>
            <h2 className="text-lg font-bold tracking-wider">{r.seasonLabel} · 季末盘点简报</h2>
          </div>
          <RectStamp text="季结归档" className="bg-[#FFF7EA]" />
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3 bg-[#FCF8EC] border border-[#8C7451]/60 rounded-sm">
              <div className="font-serif text-[#5C5243]">本季入仓原粮</div>
              <div className="text-base font-bold text-[#1B365D] mt-0.5">
                +{Math.round(r.grainProducedJin).toLocaleString()} 斤
              </div>
            </div>
            <div className="p-3 bg-[#FCF8EC] border border-[#8C7451]/60 rounded-sm">
              <div className="font-serif text-[#5C5243]">林坡副业现款</div>
              <div className="text-base font-bold text-[#2F6846] mt-0.5">
                +¥{Math.round(r.cashEarnedYuan).toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#FCF8EC] border border-[#8C7451]/60 rounded-sm">
              <div className="font-serif text-[#5C5243]">仓内可用余粮</div>
              <div className="text-base font-bold text-[#7A4E2D] mt-0.5">
                {Math.round(game.granary.edibleGrainJin).toLocaleString()} 斤
              </div>
            </div>
          </div>

          {r.completedUpgrades.length > 0 && (
            <div className="p-3 bg-[#E6F3E4] border border-[#3A6B4C] rounded-sm text-xs">
              <div className="font-bold text-[#1E3329] flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-4 h-4 text-[#2F6846]" /> 本季竣工验收的农建工程：
              </div>
              <ul className="list-disc pl-5 space-y-0.5 text-[#23472C] font-fangsong">
                {r.completedUpgrades.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-3 bg-[#FCF8EC] border border-[#8C7451]/60 rounded-sm text-xs space-y-1.5">
            <div className="font-bold text-[#1B365D]">本季要事纪要</div>
            {r.highlights.map((h, i) => (
              <p key={i} className="text-[#262019] leading-relaxed font-fangsong">
                • {h}
              </p>
            ))}
          </div>

          {due && <p className="font-bold text-red-900">《{due}》尚待签署，办妥后方可结转。</p>}
          <div className="flex justify-end pt-2 sticky bottom-2">
            <button
              onClick={due ? openPolicies : proceedSeasonSummary}
              className="btn-red-seal px-6 py-2.5 font-bold text-sm tracking-widest rounded-sm flex items-center gap-2"
            >
              <Stamp className="w-4 h-4" />
              <span>{due?'立刻办理此事':'结清本季，翻至下页 →'}</span>
            </button>
          </div>
          <CarryoverReport/>
        </div>
      </div>
    </div>
  );
};

/** 1957秋 — 1958秋 一周年考绩档案结算页 */
export const MvpEpilogueModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const saveToLocal = useGameStore((s) => s.saveToLocal);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const blocked = useGameStore(modalGateBlocked);
  if (blocked || game.phase !== 'mvp_epilogue') return null;

  const decision = game.debate?.finalDecisions.find(
    (d) => d.id === game.debate?.selectedDecisionId,
  );
  const balance = verifySevenAccountsBalance(game.accounts);
  const cashBalance = verifyCashFundsBalance(game.accounts);
  const minCohortDays = Math.min(...game.population.cohorts.map((c) => c.daysOfFoodLeft));
  const upgradedNodes = Object.values(game.nodes).filter(
    (n) =>
      n.level >= 2 ||
      (n.category !== 'farmland' &&
        n.id !== 'hq_granary' &&
        n.id !== 'water_canal' &&
        n.level >= 1),
  );

  return (
    <div className="fixed inset-0 z-40 bg-[#120E0B]/92 flex items-center justify-center p-4">
      <div className="vintage-stationery w-full max-w-4xl max-h-[94vh] rounded-sm border-4 border-[#5A3A22] shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-[#A92420] text-[#FFF7EA] px-6 py-4 flex items-center justify-between border-b-4 border-double border-[#FFF7EA]/60">
          <div>
            <div className="text-xs tracking-[0.25em] opacity-90">
              1957 年秋 — 1958 年秋 · 年度归档卷宗
            </div>
            <h2 className="text-2xl font-bold tracking-widest mt-0.5 flex items-center gap-2">
              <Award className="w-6 h-6 text-[#F5C66E]" />
              <span>红旗生产大队 · 一周年考绩档案</span>
            </h2>
          </div>
          <div className="text-right text-xs font-mono opacity-90 hidden sm:block">
            <div>归档日期：1958年9月22日</div>
            <div>广西僮族自治区 · {game.brigadeName}</div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 relative">
          {decision && (
            <div className="p-4 pr-28 bg-[#FBF4E1] border-l-4 border-[#B92B27] rounded-sm relative">
              <div className="text-xs font-bold text-[#B92B27] tracking-wider">
                1958年9月22日公社干部大会签字定案
              </div>
              <div className="text-lg font-bold text-[#1B365D] mt-0.5">
                {decision.title}（公社信服程度 {game.debate?.persuasion ?? 0}%）
              </div>
              <p className="mt-1.5 text-sm text-[#262019] leading-relaxed font-fangsong">
                {decision.epilogueSummary}
              </p>
              <div className="absolute top-2 right-3">
                <RedSeal orgEra="commune_brigade" size={86} animate />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <StatBox
              label="仓内结转可用原粮"
              value={`${Math.round(game.granary.edibleGrainJin).toLocaleString()}斤`}
              sub={`弱户余粮可撑 ${Math.round(minCohortDays)} 天`}
            />
            <StatBox
              label="公积金 / 公益金"
              value={`¥${Math.round(game.accounts.publicAccumulationYuan)} / ¥${Math.round(
                game.accounts.publicWelfareYuan,
              )}`}
              sub={`总现款 ¥${Math.round(game.accounts.cashYuan)}（${
                cashBalance.balanced ? '平账' : '待核'
              }）`}
            />
            <StatBox
              label="最近工分单日分值"
              value={`¥${game.accounts.lastWorkdayValueYuan.toFixed(2)}`}
              sub={`七本账差额 ¥${balance.diff.toFixed(2)}`}
            />
            <StatBox
              label="民心信任 / 识字率"
              value={`${Math.round(game.trust)} / ${game.population.literacyRate.toFixed(1)}%`}
              sub={`公社风声压力 ${Math.round(game.politicalRisk)}`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/70 rounded-sm space-y-1.5">
              <div className="font-bold text-sm text-[#1B365D]">首年落成基建家底</div>
              {upgradedNodes.length > 0 ? (
                <ul className="list-disc pl-5 space-y-0.5 text-[#262019] font-fangsong">
                  {upgradedNodes.map((n) => (
                    <li key={n.id}>
                      {n.name}（完好度 {Math.round(n.durability)}%）
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[#5C5243] font-fangsong">
                  首年以保口粮稳农时为重，暂未新落成大型工程。
                </p>
              )}
              <div className="pt-1 text-[#4A3F31] font-fangsong">
                固定财产账面估值：
                <strong className="font-mono">
                  ¥{Math.round(game.accounts.fixedAssetsYuan).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="p-3.5 bg-[#EFE6CE] border border-[#5A3A22]/60 rounded-sm space-y-1.5 font-fangsong">
              <div className="font-bold text-sm text-[#7A4E2D] font-serif">来岁前程记事</div>
              <p className="text-[#262019] leading-relaxed">
                • 晚稻开镰在即，大队这笔粮仓底子、水利成色与七本账清册已经封存，往后公社大灶与冬春荒月都得靠这份实打实的家底撑住。
              </p>
              <p className="text-[#262019] leading-relaxed">
                • 若想换条治村路数——或大干冬修山塘梯田、或先修砖瓦防潮仓稳保口粮——不妨合卷重来，再走一回桂北山村这一年。
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-[#E7DCBF] border-t-2 border-[#5A3A22] flex flex-wrap justify-between items-center gap-3">
          <button
            onClick={saveToLocal}
            className="px-4 py-2 bg-[#1B365D] hover:bg-[#132847] text-[#F4ECD8] text-xs font-bold rounded-sm flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> 封存本年卷宗
          </button>
          <button
            onClick={startNewGame}
            className="btn-red-seal px-5 py-2 text-sm font-bold rounded-sm flex items-center gap-1.5 tracking-wider"
          >
            <RotateCcw className="w-4 h-4" /> 合卷重开，再试新路
          </button>
        </div>
      </div>
    </div>
  );
};

/** 任期终止档案弹窗 */
export const GameOverModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const blocked = useGameStore(modalGateBlocked);
  if (blocked || game.phase !== 'game_over' || !game.gameOver) return null;

  return (
    <div className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4">
      <div className="vintage-stationery max-h-[92dvh] overflow-y-auto w-full max-w-xl rounded-sm border-4 border-[#8F1E1B] shadow-2xl p-6 space-y-4">
        <SceneArt src="/assets/scenes/gameover_archive.png"/>
        <div className="flex items-center gap-3 pb-3 border-b-2 border-[#B92B27]">
          <Skull className="w-8 h-8 text-[#B92B27]" />
          <div>
            <div className="text-xs font-bold text-[#8F1E1B] tracking-widest">社务停摆 · 任期终止</div>
            <h2 className="text-xl font-bold text-[#221A12]">{game.gameOver.title}</h2>
          </div>
        </div>
        <p className="text-sm text-[#262019] leading-relaxed font-fangsong">{game.gameOver.detail}</p>
        <div className="flex justify-end pt-2">
          <button
            onClick={startNewGame}
            className="btn-red-seal px-5 py-2.5 font-bold text-sm rounded-sm flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> 重返 1957 年白露再掌村社
          </button>
        </div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string; sub: string }> = ({ label, value, sub }) => (
  <div className="p-3 bg-[#FCF8EC] border border-[#8C7451]/70 rounded-sm">
    <div className="font-serif text-[#5C5243] text-[11px]">{label}</div>
    <div className="text-base font-bold text-[#1B365D] mt-0.5">{value}</div>
    <div className="font-fangsong text-[11px] text-[#6B5D47] mt-0.5">{sub}</div>
  </div>
);
