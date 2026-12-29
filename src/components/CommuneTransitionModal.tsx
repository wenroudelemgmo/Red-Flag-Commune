import { TermTooltip } from './TermTooltip';
import React from 'react';
import { ArrowRight, FileCheck2, Stamp } from 'lucide-react';
import { modalGateBlocked, useGameStore } from '../store/gameStore';
import { SceneArt } from './EventModal';
import { RedSeal, RectStamp } from './RedSeal';

/**
 * 1958年9月15日 并社换章资产交接清册
 */
export const CommuneTransitionModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const confirmTransitionToCommune = useGameStore((s) => s.confirmTransitionToCommune);

  const blocked = useGameStore(modalGateBlocked);
  if (blocked || game.phase !== 'commune_transition') return null;

  const m = game.communeTransition;

  return (
    <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="vintage-stationery w-full max-w-4xl max-h-[92vh] rounded-sm border-2 border-[#B92B27] flex flex-col overflow-hidden">
        <div className="bg-[#A92420] text-[#FFF7EA] px-6 py-3 text-center border-b-4 border-double border-[#FFF7EA]/70">
          <div className="text-xs tracking-[0.28em] opacity-90">
            广西僮族自治区 · 人民公社筹备工作
          </div>
          <h2 className="text-xl font-bold tracking-[0.22em] mt-0.5">
            并社换章与资产交接清册
          </h2>
          <div className="text-xs font-mono mt-0.5 opacity-90">
            交接日期：{m.transitionDate} · 桂北并字第 01 号
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <SceneArt src="/assets/scenes/commune_transition_1958.png"/>
          <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-3 bg-[#EFE6CE] p-3.5 rounded-sm border border-[#8C7451]/60">
            <div className="flex flex-col items-center text-center">
              <RedSeal orgEra="advanced_coop" size={80} className="opacity-70 grayscale-[0.2]" />
              <div className="mt-1.5 font-bold text-sm text-[#4A3F31]">{m.oldSealName}</div>
              <span className="text-[11px] text-[#7A6B54] font-fangsong">旧章封存结账</span>
            </div>

            <div className="flex flex-col items-center justify-center gap-1.5 text-center">
              <RectStamp text="原数移交" />
              <ArrowRight className="w-7 h-7 text-[#B92B27] hidden md:block" />
              <p className="text-xs text-[#4A3F31] leading-snug font-fangsong">
                保留原四队生产组织与田亩界址，粮、牛、现款、往来债务与未兑工分逐笔原数过户。
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <RedSeal orgEra="commune_brigade" size={80} animate />
              <div className="mt-1.5 font-bold text-sm text-[#B92B27]">{m.newSealName}</div>
              <span className="text-[11px] text-[#8F1E1B] font-fangsong">
                新章启用（梁福生任大队长）
              </span>
            </div>
          </div>

          <div className="bg-[#FCF8EC] border border-[#8C7451] rounded-sm p-4 space-y-3">
            <div className="font-bold text-sm text-[#1B365D] flex items-center gap-1.5 pb-1.5 ledger-double-red">
              <FileCheck2 className="w-4 h-4" /> 一、交接资产与账务核对单（覃德全、黄月珍联签）
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">移交仓内原粮合计</div>
                <div className="font-bold text-base text-[#1B365D] mt-0.5">
                  {Math.round(m.transferredGrainJin).toLocaleString()} 斤
                </div>
              </div>
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">移交耕牛</div>
                <div className="font-bold text-base text-[#1B365D] mt-0.5">
                  {m.transferredOxen} 头
                </div>
              </div>
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">移交现款与存款</div>
                <div className="font-bold text-base text-[#1B365D] mt-0.5">
                  ¥{m.transferredCashYuan.toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">结转往来应付</div>
                <div className="font-bold text-base text-[#7A4E2D] mt-0.5">
                  ¥{m.transferredDebtYuan.toFixed(2)}
                </div>
              </div>
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">结转未兑<TermTooltip term="工分"/>（折<TermTooltip term="劳动日"/>）</div>
                <div className="font-bold text-base text-[#1B365D] mt-0.5">
                  {Math.round(m.unpaidWorkdaysCarried).toLocaleString()} 日
                </div>
              </div>
              <div className="p-2.5 bg-[#F4ECD8] rounded-sm border border-[#8C7451]/40">
                <div className="font-serif text-[#5C5243]">档案袋已存底单</div>
                <div className="font-bold text-base text-[#2F6846] mt-0.5">
                  {game.evidenceBag.filter((e) => e.unlocked).length} 份齐备
                </div>
              </div>
            </div>

            {m.disputedRequisitionItems.length > 0 && (
              <div className="p-3 bg-[#FAE8E6] border-l-4 border-[#B92B27] text-xs text-[#6B1F1B]">
                <strong>随册留存待核项：</strong>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  {m.disputedRequisitionItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="p-3.5 bg-[#EAE0C6] border border-[#5A3A22]/50 rounded-sm text-xs text-[#3B3024] font-fangsong leading-relaxed">
            <strong>紧接通知：</strong>公社党委书记陆明德已下通知，定于{' '}
            <strong>1958 年 9 月 22 日</strong> 在公社筹备大礼堂召开各大队支书秋粮估产与征购大会。报上刚传出外县亩产高产风声，邻队也已跃跃欲试，务必带上牛皮纸【支书档案袋】赴会。
          </div>
        </div>

        <div className="px-6 py-3.5 bg-[#E7DCBF] border-t-2 border-[#5A3A22] flex justify-end">
          <button
            onClick={confirmTransitionToCommune}
            className="btn-red-seal px-6 py-2.5 font-bold text-sm tracking-widest rounded-sm flex items-center gap-2"
          >
            <Stamp className="w-4 h-4" />
            <span>封存旧章 · 赴公社干部大会</span>
          </button>
        </div>
      </div>
    </div>
  );
};
