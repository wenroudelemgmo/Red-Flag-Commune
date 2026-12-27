import React, { useEffect, useState } from 'react';
import { Hammer, ScrollText, Store, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { getNextBlueprint, SUPPLY_CATALOG } from '../data';
import { RectStamp } from './RedSeal';

/**
 * 【基建与供销】综合账册弹窗（对应底部桌面主菜单第 3 按钮）
 * 1. 农田水利与社队基建总览
 * 2. 乡供销社与县农机站物资名录（100% 实境口吻，绝无“时代锁/第1阶段/灰显锁定”等黑话）
 * 3. 大队日常记事簿
 */
export const SupplyCatalogModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const open = useGameStore((s) => s.infraSupplyModalOpen);
  const initialTab = useGameStore((s) => s.infraSupplyInitialTab);
  const setOpen = useGameStore((s) => s.setInfraSupplyModalOpen);

  const [activeTab, setActiveTab] = useState<'infra' | 'supply' | 'journal'>(initialTab);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const currentItems = SUPPLY_CATALOG.filter(
    (item) => item.unlockEra <= game.industrialEra && item.unlockYear <= game.year,
  );
  const unavailableItems = SUPPLY_CATALOG.filter(
    (item) => item.unlockEra > game.industrialEra || item.unlockYear > game.year,
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/68 backdrop-blur-[1.5px] flex items-center justify-center p-4">
      <div className="vintage-stationery w-full max-w-4xl max-h-[88vh] rounded-sm border-2 border-[#5A3A22] flex flex-col overflow-hidden">
        {/* 顶栏 */}
        <div className="bg-[#4E311C] text-[#F6EFE0] px-5 py-3 flex items-center justify-between border-b-2 border-[#2D1A0D]">
          <div className="flex items-center gap-2">
            <Hammer className="w-5 h-5 text-[#E6C97A]" />
            <h2 className="font-bold text-base tracking-widest">
              农田水利基建 · 乡供销社物资与大队记事
            </h2>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-sm bg-black/25 hover:bg-white/15 transition"
            aria-label="关闭基建与供销"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 三页签 */}
        <div className="grid grid-cols-3 bg-[#E3D6B8] border-b border-[#8C7451]">
          {[
            { id: 'infra', label: '农田水利与基建', icon: Hammer },
            { id: 'supply', label: '供销社物资名录', icon: Store },
            { id: 'journal', label: '大队日常记事簿', icon: ScrollText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'infra' | 'supply' | 'journal')}
                className={`py-2.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-[#F6EFE0] text-[#B92B27] border-b-2 border-[#B92B27]'
                    : 'text-[#5C5243] hover:bg-[#EFE4C7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* 页签一：农田水利与社队基建 */}
          {activeTab === 'infra' && (
            <div className="space-y-3">
              <div className="p-3 bg-[#EFE4C7] border-l-4 border-[#1B365D] text-xs text-[#3A2F23] font-fangsong leading-relaxed">
                村里修塘砌渠、垒石堰、翻修粮仓与办夜校，都是<strong>公积金出料款、社员冬闲出义务工</strong>，在季初【社员代表大会】定下工地后，工日一攒够便验收落成。当前账上可用公积金：
                <strong className="font-mono text-[#1B365D] ml-1">
                  ¥{Math.round(game.accounts.publicAccumulationYuan).toLocaleString()}
                </strong>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.values(game.nodes).map((node) => {
                  const bp = getNextBlueprint(node);
                  const pct =
                    node.underConstruction && node.constructionRequired > 0
                      ? Math.min(
                          100,
                          Math.round((node.constructionProgress / node.constructionRequired) * 100),
                        )
                      : 0;
                  const waitFutureMaterial = Boolean(bp && bp.requiredEra > game.industrialEra);

                  return (
                    <div
                      key={node.id}
                      className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/70 rounded-sm flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#221A12]">{node.name}</span>
                          <span className="text-[11px] font-mono text-[#5C5243]">
                            完好 {Math.round(node.durability)}%
                          </span>
                        </div>
                        {node.underConstruction ? (
                          <div className="mt-2 space-y-1">
                            <div className="flex justify-between text-[11px] text-[#2F6846] font-bold">
                              <span>正在赶工建设</span>
                              <span className="font-mono">{pct}%</span>
                            </div>
                            <div className="h-2 bg-[#E3D6B8] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#3A6B4C]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        ) : bp ? (
                          <div className="mt-1.5 text-xs space-y-1">
                            <div className="font-bold text-[#1B365D]">下步拟建：{bp.name}</div>
                            <p className="text-[#4A3F31] font-fangsong leading-snug">
                              {bp.description}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-xs text-[#5C5243] font-fangsong">
                            已按社里规划建成齐备。
                          </p>
                        )}
                      </div>

                      {bp && !node.underConstruction && (
                        <div className="pt-2 border-t border-[#8C7451]/30 flex items-center justify-between text-[11px]">
                          <span className="font-mono text-[#7A4E2D]">
                            料款 ¥{bp.requiredCashYuan} · 义务工 {bp.requiredLaborDays} 日
                          </span>
                          <span
                            className={
                              waitFutureMaterial ? 'text-[#8F1E1B]' : 'text-[#2F6846] font-bold'
                            }
                          >
                            {waitFutureMaterial ? '县里尚未配发机电水泥' : '季初大会可排工'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 页签二：乡供销社物资名录 */}
          {activeTab === 'supply' && (
            <div className="space-y-4">
              <div className="p-3 bg-[#EFE4C7] border-l-4 border-[#B92B27] text-xs text-[#3A2F23] font-fangsong leading-relaxed">
                眼下是 <strong>{game.year} 年</strong>，县农机站尚未向山区配发拖拉机和电灌站，乡供销社主供铁木农具、龙骨水车与凭批条调拨的平价返销粮。大田增产主要靠修渠积肥、良种与精耕细作；返销粮可在季初代表大会或秋收大账本中申购。
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#8C7451]/50">
                  <h3 className="font-bold text-sm text-[#1B365D]">乡供销社当期供应货目</h3>
                  <RectStamp text="凭信调拨" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {currentItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-sm border bg-[#FCF8EC] border-[#8C7451]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#221A12]">{item.name}</span>
                        <span className="font-mono text-xs font-bold text-[#7A4E2D]">
                          参考 ¥{item.priceYuan}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A3F31] mt-1 leading-relaxed font-fangsong">
                        {item.description}
                      </p>
                      <div className="mt-1.5 text-[11px] text-[#2F6846] font-bold">
                        {item.lockReason}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#8C7451]/50">
                  <h3 className="font-bold text-sm text-[#6B5B45]">县农机站暂未向山区配发的农机化肥</h3>
                  <span className="text-xs text-[#7A6B54] font-fangsong">暂缺货源与电网</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {unavailableItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-sm border border-dashed border-[#9E917A] bg-[#E5DDC9]/75 opacity-80"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#4A3F31]">{item.name}</span>
                        <span className="font-mono text-xs text-[#7A6B54]">暂不配发</span>
                      </div>
                      <p className="text-xs text-[#5C5243] mt-1 leading-relaxed font-fangsong">
                        {item.lockReason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 页签三：大队日常记事簿 */}
          {activeTab === 'journal' && (
            <div className="space-y-2.5">
              {game.journal.length === 0 ? (
                <p className="text-xs text-[#6B5D47] font-fangsong py-6 text-center">
                  刚接手大队部，记事簿还是崭新的空白页。
                </p>
              ) : (
                [...game.journal].reverse().map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#FCF8EC] border-l-4 border-[#5A3A22] border border-[#8C7451]/45 rounded-sm text-xs"
                  >
                    <div className="text-[11px] text-[#6B5D47] font-mono mb-1">
                      {item.dateLabel} · {item.solarTerm}
                    </div>
                    <p className="text-[#241D15] leading-relaxed font-fangsong">{item.text}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
