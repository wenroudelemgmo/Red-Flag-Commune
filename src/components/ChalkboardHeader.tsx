import React from 'react';
import {
  Pause,
  Play,
  Save,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { getSolarTerm } from '../data';
import { SECONDS_PER_SOLAR_TERM } from '../engine/constants';
import { getCollectiveGrainDaysLeft } from '../engine';

const SEASON_CN: Record<string, string> = {
  autumn: '秋',
  winter: '冬',
  spring: '春',
  summer: '夏',
};

const WEATHER_CN: Record<string, { label: string; color: string }> = {
  clear: { label: '晴朗农时', color: 'text-[#E8DFC5]' },
  spring_drought: { label: '桂中春旱', color: 'text-[#F5BE68]' },
  monsoon_rain: { label: '连阴雨', color: 'text-[#9CC9D8]' },
  typhoon_gust: { label: '台风暴雨', color: 'text-[#F58F80]' },
  cold_dew_wind: { label: '寒露低温', color: 'text-[#B9D6EC]' },
};

/**
 * 顶部紧凑高对比度木框黑板报（96%+ 深墨绿实底，绝不透山影叠字）
 * 仅保留核心家底：年份/季节/节气、倍速控制、仓内原粮（与可撑天数）、集体资金分项、劳力概览、民心与政情、存档与静音。
 */
export const ChalkboardHeader: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const setSpeed = useGameStore((s) => s.setSpeed);
  const manualStepSolarTerm = useGameStore((s) => s.manualStepSolarTerm);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const saveToLocal = useGameStore((s) => s.saveToLocal);

  const term = getSolarTerm(game.solarTermIndex);
  const displayTitle = `${game.year}年${SEASON_CN[game.season]} · ${term.name}`;
  const displayDate = game.phase==='commune_transition' ? game.communeTransition.transitionDate
    : game.phase==='cadre_debate' ? game.debate?.dateLabel : term.dateLabel;

  const weatherInfo = WEATHER_CN[game.weatherState] ?? WEATHER_CN.clear;
  const termPct = Math.min(
    100,
    Math.round((game.solarTermProgressSec / SECONDS_PER_SOLAR_TERM) * 100),
  );

  // 仓内原粮可支撑天数（严格按可用口粮 / 全队日均耗粮，不含种子饲料专粮与储备粮）
  const grainDaysLeft = Math.round(getCollectiveGrainDaysLeft(game));
  const minCohortDays = Math.round(
    Math.min(...game.population.cohorts.map((c) => c.daysOfFoodLeft)),
  );

  // 有效劳力概览（全劳力 1.0 + 可用半劳力 0.6）
  const lockedWomen = Math.max(
    0,
    game.population.lockedMillWomen - game.population.waterMillFreedWomen,
  );
  const availableHalf = Math.max(0, game.population.halfLaborersTotal - lockedWomen);
  const standardLabor = Math.round(game.population.fullLaborers + availableHalf * 0.6);

  // 现金科目严格分列：总现款 === 公积金 + 公益金 + 生产费 + 待分配现金
  const acc = game.accounts.publicAccumulationYuan.toFixed(2);
  const wel = game.accounts.publicWelfareYuan.toFixed(2);
  const prod = game.accounts.productionFeeFundYuan.toFixed(2);
  const pend = game.accounts.pendingDistributionCashYuan.toFixed(2);
  const totalCash = game.accounts.cashYuan.toFixed(2);

  const isRunningPhase = game.phase === 'season_running';

  return (
    <header
      data-tutorial="chalkboard"
      className="relative z-30 shrink-0 border-b-[5px] border-[#5A3A22] shadow-[0_6px_18px_rgba(0,0,0,0.58)] select-none"
    >
      {/* 上沿老木框高光 */}
      <div className="h-[3px] bg-gradient-to-r from-[#3D2412] via-[#8E623D] to-[#3D2412]" />

      <div className="chalkboard-surface px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* 1. 左段：村社名号 + 年份季节节气 + 进度条 */}
        <div className="flex items-center gap-3 min-w-[235px]">
          <div className="border-r border-[#F5F2E9]/20 pr-3">
            <div className="text-[10px] tracking-[0.16em] text-[#D7CEB6] leading-tight">
              {['第一幕','第二幕','第三幕','第四幕','终章'][game.act-1]} · {game.provinceTitle} · {{advanced_coop:'高级社',commune_brigade:'大队核算',team_accounting:'队为基础'}[game.orgEra]}
            </div>
            <div className="chalk-text text-sm sm:text-base font-bold tracking-wider leading-tight mt-0.5">
              {game.brigadeName}
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="chalk-text font-bold text-sm sm:text-[15px] tracking-wide">
                {displayTitle}
              </span>
              <span className="text-[11px] text-[#C8D4CA] font-mono hidden 2xl:inline">
                {displayDate}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-sm bg-[#0D1A14] border border-[#F5F2E9]/15 ${weatherInfo.color}`}
              >
                {weatherInfo.label}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-28 h-1.5 bg-[#0C1712] rounded-full overflow-hidden border border-[#F5F2E9]/20">
                <div
                  className="h-full bg-[#E6C97A] transition-all duration-200"
                  style={{ width: `${termPct}%` }}
                />
              </div>
              <span className="text-[10px] text-[#B8C8BC] whitespace-nowrap shrink-0" title={term.farmingCue}>
                {game.phase === 'assembly' ? '待大会定盘'
                  : isRunningPhase ? (game.speed ? '各队出工' : '暂歇') : displayDate}
              </span>
            </div>
          </div>
        </div>

        {/* 2. 中段：核心四项黑板粉笔指标（纯实底卡片，绝不透明叠字） */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* 仓内原粮与可支撑天数 */}
          <div
            className="px-2.5 py-1 rounded-sm bg-[#101F18] border border-[#E6C97A]/25"
            title={`仓内可用口粮 ${Math.round(game.granary.edibleGrainJin).toLocaleString()} 斤（另封种饲专粮 ${Math.round(game.granary.seedGrainJin + game.granary.fodderGrainJin).toLocaleString()} 斤，集体储备 ${Math.round(game.granary.collectiveReserveJin).toLocaleString()} 斤）`}
          >
            <div className="text-[10px] text-[#B5C6B9] leading-none">仓内原粮</div>
            <div className="chalk-text font-mono font-bold text-[13px] mt-0.5 flex items-center gap-1.5">
              <span>{Math.round(game.granary.edibleGrainJin).toLocaleString()}斤</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-sm font-sans font-bold ${
                  grainDaysLeft < 20 || minCohortDays < 14
                    ? 'bg-[#B92B27] text-white'
                    : grainDaysLeft < 45
                    ? 'bg-[#B67A22] text-white'
                    : 'bg-[#2C5B40] text-[#E9F5EC]'
                }`}
              >
                可撑{grainDaysLeft}天
              </span>
            </div>
          </div>

          {/* 集体资金（总现款 = 公积 + 公益 + 生产费 + 待分配） */}
          <div
            className="px-2.5 py-1 rounded-sm bg-[#101F18] border border-[#E6C97A]/25"
            title={`总现款 ¥${totalCash} = 公积金 ¥${acc} + 公益金 ¥${wel} + 生产费 ¥${prod} + 待分配 ¥${pend}`}
          >
            <div className="text-[10px] text-[#B5C6B9] leading-none">集体资金</div>
            <div className="chalk-text font-mono font-bold text-[13px] mt-0.5 flex items-baseline gap-1.5">
              <span>¥{totalCash}</span>
              {game.disposalAct5.welfareShutdownSigned.fiveGuarantee && <del className="text-stone-400">公益 0元</del>}
            </div>
          </div>

          {/* 劳力概览 */}
          <div
            className="px-2.5 py-1 rounded-sm bg-[#101F18] border border-[#E6C97A]/25"
            title={`全劳力 ${game.population.fullLaborers} 人 + 可用半劳力 ${availableHalf} 人（${lockedWomen} 名妇女被推磨看娃家务牵绊）= 折合标准劳力 ${standardLabor} 人`}
          >
            <div className="text-[10px] text-[#B5C6B9] leading-none">劳力概览</div>
            <div className="chalk-text font-mono font-bold text-[13px] mt-0.5">
              {standardLabor}工
              <span className="hidden 2xl:inline text-[10px] font-normal text-[#C8D4CA] ml-1">
                (全{game.population.fullLaborers}/半{availableHalf})
              </span>
            </div>
          </div>

          {/* 民心与政情 */}
          <div className="flex items-center gap-2.5 px-2.5 py-1 rounded-sm bg-[#101F18] border border-[#E6C97A]/25">
            <MetricCell label="干劲" value={Math.round(game.morale)} goodHigh />
            <MetricCell label="信任" value={Math.round(game.trust)} goodHigh />
            <MetricCell label="疲劳" value={Math.round(game.population.fatigue)} goodHigh={false} />
            <MetricCell
              label="风险"
              value={Math.round(game.politicalRisk)}
              goodHigh={false}
              dangerAt={65}
            />
          </div>
        </div>

        {/* 3. 右段：倍速控制（暂停 / 1x / 2x / 3x）+ 存档 + 静音 */}
        <div className="flex items-center gap-1.5">
          <div
            data-tutorial="speed_controls"
            className={`flex items-center bg-[#0D1A14] rounded-sm border border-[#E6C97A]/30 p-0.5 ${
              !isRunningPhase ? 'opacity-50 pointer-events-none' : ''
            }`}
          >
            <button
              onClick={() => setSpeed(game.speed === 0 ? 1 : 0)}
              className={`px-2 py-1 rounded-sm text-xs flex items-center gap-1 transition ${
                game.speed === 0
                  ? 'bg-[#B92B27] text-white font-bold'
                  : 'text-[#F5F2E9] hover:bg-white/10'
              }`}
              title="暂停 / 继续（空格键）"
            >
              {game.speed === 0 ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
              <span>{game.speed === 0 ? '暂停' : '运行'}</span>
            </button>

            {([1, 2, 3] as const).map((sp) => (
              <button
                key={sp}
                onClick={() => setSpeed(sp)}
                className={`px-2 py-1 rounded-sm text-xs font-mono transition ${
                  game.speed === sp
                    ? 'bg-[#E6C97A] text-[#162820] font-bold'
                    : 'text-[#D6CEB8] hover:bg-white/10'
                }`}
                title={`${sp}倍速推进`}
              >
                {sp}x
              </button>
            ))}

            <button
              onClick={manualStepSolarTerm}
              className="px-1.5 py-1 rounded-sm text-xs text-[#E6C97A] hover:bg-white/10 flex items-center gap-0.5 border-l border-white/15 ml-0.5"
              title="直接推进到下一节气"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={saveToLocal}
            className="p-1.5 rounded-sm bg-[#101F18] hover:bg-[#1E362B] border border-[#E6C97A]/25 chalk-text transition"
            title="封存当前账册进度"
          >
            <Save className="w-4 h-4" />
          </button>

          <button
            onClick={toggleMute}
            className={`px-2 py-1.5 rounded-sm border text-xs flex items-center gap-1 transition ${
              game.muted
                ? 'bg-[#3D1D1A] border-[#F28C7D]/50 text-[#F8B4AA]'
                : 'bg-[#101F18] hover:bg-[#1E362B] border-[#E6C97A]/25 chalk-text'
            }`}
            title={game.muted ? '已静音，点击开启微弱音效' : '点击静音'}
          >
            {game.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{game.muted ? '已静音' : '音效'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

const MetricCell: React.FC<{
  label: string;
  value: number;
  goodHigh: boolean;
  dangerAt?: number;
}> = ({ label, value, goodHigh, dangerAt = 70 }) => {
  const isBad = goodHigh ? value < 45 : value >= dangerAt;
  const isWarn = goodHigh ? value < 62 : value >= dangerAt - 20;
  const color = isBad ? 'text-[#FF8E85]' : isWarn ? 'text-[#F5C66E]' : 'text-[#AEE5BC]';

  return (
    <div className="flex flex-col items-center leading-none">
      <span className="text-[10px] text-[#B5C6B9]">{label}</span>
      <span className={`font-mono font-bold text-[13px] mt-0.5 ${color}`}>{value}</span>
    </div>
  );
};
