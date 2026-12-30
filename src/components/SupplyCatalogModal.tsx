import React, { useEffect, useState } from 'react';
import { Hammer, ScrollText, Store, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { getNextBlueprint, SUPPLY_CATALOG, SUPPLY_ICON_INDEX } from '../data';
import { RectStamp } from './RedSeal';
import { transact } from './EraPoliciesModal';

function SupplyIcon({id}:{id:string}) {
  const cell = SUPPLY_ICON_INDEX[id];
  if (cell == null) return null;
  return <span className="supply-icon" aria-hidden="true" style={{
    backgroundPosition: `${cell % 4 * 100 / 3}% ${Math.floor(cell / 4) * 100 / 3}%`,
  }}/>;
}

/**
 * 【基建与供销】综合账册弹窗（对应底部桌面主菜单第 3 按钮）
 * 1. 农田水利与社队基建总览（仅展示已建成、在建中与当前时代可立项的工程，不泄露未来阶段与预留地）
 * 2. 乡供销社当期物资名录（仅展示当期可调拨货目，绝不剧透未解锁物资）
 * 3. 大队日常记事簿
 */
export const SupplyCatalogModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const purchase = useGameStore(s=>s.purchaseSupplyItem);
  const {machinery:m,accounts:a} = game;
  const p = m.permits;
  const open = useGameStore((s) => s.infraSupplyModalOpen);
  const initialTab = useGameStore((s) => s.infraSupplyInitialTab);
  const setOpen = useGameStore((s) => s.setInfraSupplyModalOpen);

  const [activeTab, setActiveTab] = useState<'infra' | 'supply' | 'journal'>(initialTab);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const currentItems = SUPPLY_CATALOG.filter(
    (item) => game.year < 1983 && item.unlockEra <= game.industrialEra && item.unlockYear <= game.year,
  );
  const visibleInfraEntries = Object.values(game.nodes)
    .map((node) => {
      const bp = getNextBlueprint(node);
      const availableBp = game.year<1983 && bp && bp.requiredEra <= game.industrialEra ? bp : null;
      return { node, bp, availableBp };
    })
    .filter(
      ({ node, availableBp }) =>
        node.level > 0 || node.underConstruction || Boolean(availableBp),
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
          ].filter(tab=>game.year<1983 || tab.id!=='supply').map((tab) => {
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
                {visibleInfraEntries.map(({ node, bp, availableBp }) => {
                  const pct =
                    node.underConstruction && node.constructionRequired > 0
                      ? Math.min(
                          100,
                          Math.round((node.constructionProgress / node.constructionRequired) * 100),
                        )
                      : 0;
                  const isUnbuiltProject = node.level === 0 && !node.underConstruction;
                  const isFirstBuildInProgress = node.level === 0 && node.underConstruction;
                  const cardTitle =
                    isUnbuiltProject && availableBp
                      ? `筹建：${availableBp.name}`
                      : isFirstBuildInProgress && bp
                        ? `在建：${bp.name}`
                        : node.name;

                  return (
                    <div
                      key={node.id}
                      className="p-3.5 bg-[#FCF8EC] border border-[#8C7451]/70 rounded-sm flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          {(node.underConstruction || availableBp) && <SupplyIcon id="blueprint_construction"/>}
                          <span className="flex-1 font-bold text-sm text-[#221A12]">{cardTitle}</span>
                          {isUnbuiltProject ? (
                            <span className="text-[11px] font-bold text-[#2F6846] shrink-0">
                              当期可筹建
                            </span>
                          ) : isFirstBuildInProgress ? (
                            <span className="text-[11px] font-bold text-[#2F6846] shrink-0">
                              正在动工
                            </span>
                          ) : (
                            <span className="text-[11px] font-mono text-[#5C5243] shrink-0">
                              完好 {Math.round(node.durability)}%
                            </span>
                          )}
                        </div>
                        {node.underConstruction ? (
                          <div className="mt-2 space-y-1">
                            <div className="flex justify-between text-[11px] text-[#2F6846] font-bold">
                              <span>
                                {node.level > 0 && bp ? `正在扩建：${bp.name}` : '正在赶工建设'}
                              </span>
                              <span className="font-mono">{pct}%</span>
                            </div>
                            <div className="h-2 bg-[#E3D6B8] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#3A6B4C]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        ) : isUnbuiltProject && availableBp ? (
                          <p className="mt-1.5 text-xs text-[#4A3F31] font-fangsong leading-snug">
                            {availableBp.description}
                          </p>
                        ) : availableBp ? (
                          <div className="mt-1.5 text-xs space-y-1">
                            <div className="font-bold text-[#1B365D]">
                              下步拟建：{availableBp.name}
                            </div>
                            <p className="text-[#4A3F31] font-fangsong leading-snug">
                              {availableBp.description}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-xs text-[#5C5243] font-fangsong">
                            当前已修缮投入使用，完好度 {Math.round(node.durability)}%。
                          </p>
                        )}
                      </div>

                      {availableBp && !node.underConstruction && (
                        <div className="pt-2 border-t border-[#8C7451]/30 flex items-center justify-between text-[11px]">
                          <span className="font-mono text-[#7A4E2D]">
                            料款 ¥{availableBp.requiredCashYuan} · 义务工{' '}
                            {availableBp.requiredLaborDays} 日
                          </span>
                          <span className="text-[#2F6846] font-bold">季初大会可排工</span>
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
              <div className="p-3 bg-[#EFE4C7] border-l-4 border-[#B92B27] text-sm leading-relaxed sm:sticky sm:top-0 z-10">
                <strong>公积金 ¥{a.publicAccumulationYuan.toFixed(2)}　生产费 ¥{a.productionFeeFundYuan.toFixed(2)}　待分 ¥{a.pendingDistributionCashYuan.toFixed(2)}</strong>
                <p>计划批条　步犁 {Number(!!game.storyFlags.plow_permit)} · 返销粮 {game.storyFlags.resale_frozen?0:game.granary.resaleQuotaAvailableJin} 斤
                  {game.year>=1958 && ` · 化肥 ${p.fertilizer}`}
                  {game.industrialEra>=2 && ` · 抽水机 ${p.pump} · 电碾 ${p.electricMill}`}
                  {game.industrialEra>=3 && ` · 拖拉机 ${p.tractor} · 水泥 ${p.cement}`}</p>
                <p>在册物资　农具 {m.improvedPlows} · 水车 {m.waterwheels} 架
                  {game.year>=1958 && ` · 化肥 ${+m.fertilizerStockTons.toFixed(2)} 吨`}
                  {game.industrialEra>=2 && ` · 柴油泵 ${m.dieselPumps} · 电动水泵 ${m.electricPumps} · 电碾 ${Number(m.electricMill)} · 脱粒机 ${m.threshers}`}
                  {game.industrialEra>=3 && ` · 手扶拖拉机 ${m.handTractors} 台 · 中型拖拉机 ${m.mediumTractors} 台 · 水泥 ${m.cementStockTons} 吨`}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between pb-1 border-b border-[#8C7451]/50">
                  <h3 className="font-bold text-sm text-[#1B365D]">乡供销社当期供应货目</h3>
                  <RectStamp text="凭信调拨" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {currentItems.map((item) => {
                    const id=item.id, tractor=id.endsWith('tractor'), cement=id.endsWith('cement');
                    const bulkMixed = id === 'sup_bulk_fertilizer_cement';
                    const capital = item.category==='machinery' || (cement && !bulkMixed);
                    const generalCashCents = Math.round((a.productionFeeFundYuan+a.pendingDistributionCashYuan)*100);
                    const reason = id==='sup_electric_mill' && m.electricMill ? '已经安装'
                      : tractor && game.nodes.slot_industry.level<2 ? '须先建成机电加工坊'
                      : item.requiresPermit && ((tractor && !p.tractor) || (cement && !p.cement) ||
                        (item.category==='fertilizer' && !p.fertilizer) || (id.endsWith('pump') && !p.pump) ||
                        (id==='sup_double_plow' && !game.storyFlags.plow_permit) || (id==='sup_electric_mill' && !p.electricMill) ||
                        (id==='sup_resale_grain' && (game.storyFlags.resale_frozen || game.granary.resaleQuotaAvailableJin<5000))) ? '批条不足'
                      : bulkMixed ? (a.publicAccumulationYuan<180 ? '公积金不足' : generalCashCents<50000 ? '周转款不足' : '')
                      : capital ? a.publicAccumulationYuan<item.priceYuan ? '公积金不足' : ''
                      : generalCashCents<item.priceYuan*100 ? '周转款不足' : '';
                    return (
                    <div
                      key={item.id}
                      className="p-3 rounded-sm border bg-[#FCF8EC] border-[#8C7451]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <SupplyIcon id={id}/>
                        <span className="flex-1 font-bold text-sm text-[#221A12]">{item.name}</span>
                        <span className="font-mono text-xs font-bold text-[#7A4E2D]">
                          ¥{item.priceYuan}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A3F31] mt-1 leading-relaxed font-fangsong">
                        {item.description}
                      </p>
                      <div className="mt-2 text-xs text-[#2F6846] font-bold flex items-center justify-between">
                        {bulkMixed?'公积金¥180 + 周转款¥500':capital?'公积金':'待分款、生产费'} · {item.requiresPermit?'凭批条':'凭介绍信'}
                        <button disabled={!!reason} className="btn-red-seal px-3 py-2 disabled:opacity-60"
                          onClick={()=>transact(()=>purchase(item.id),tractor?'tractor_soft':'stamp')}>{reason || '凭条购置'}</button>
                      </div>
                    </div>
                  );})}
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
