# 五幕核心引擎交付记录

## 验收范围

从 1957 年白露进入代表大会，三条路线都通过公开引擎操作走到 1983 年 final_archive。契约正文有 17 个编号，按 16 章要求将 1964 年春秋合章。跨年章节保留起止关键季度，合计 22 个操作季度。首季从白露起走 4 步，其余各 6 步，每局 130 个手动节气，15 次间隔结转，4 场大会。冬季以立冬所在年命名。历日取自[香港天文台公农历对照表](https://www.hko.gov.hk/en/gts/time/conversion.htm)，收至 1984 年 1 月。

未选季度逐节气复用农事、分户耗粮、返销和维护，秋季按上次分配比例和当年实收重新结算。粮差统计仓存及户存，现金差统计实存现金。农资不摊入发粮成本，卖厂只冲销单独追踪的工业资产。平调运输款按实付数退赔。退赔上限 360 元、折卖比例 55%、统营门槛及四维权重均为本轮游戏参数。

## 改动文件

- src/engine/ 下新增 campaignTimeline.ts、actions.ts，修改 types.ts、accounting.ts、agronomy.ts、assembly.ts、debate.ts、simulation.ts、index.ts。
- src/data/ 下新增 solarDates.ts、debatesAllActs.ts、eventsActs2to5.ts、act5Archive.ts，修改 solarTerms.ts、characters.ts、debate1958.ts、evidenceCards.ts、mapNodes.ts、supplyCatalog.ts、index.ts。共 23 份档案，16 个立绘路径对应的 PNG 均已在磁盘上找到。
- src/store/gameStore.ts 绑定操作并接入存档恢复。scripts/simulate.ts 保留开局边界检查，改为五幕验收。

## 主要新增出口

- 时间与读档使用 CAMPAIGN_CHAPTERS、featuredSeasons、getSolarTermForYearSeason、advanceInterveningYears、restoreCampaignSave。正常推进由季报和秋决调用，不能跨过待签事项。
- 采购与纠偏使用 purchaseSupplyItem、setCanteenPolicy、setYieldReportMode、executeSixtyArticlesReform。
- 评工和治理使用 applyQuotaPatch、tuneDazhaiReviewCycle、executeFourCleanupsAudit、holdZhugeliangMeeting、executeMassVerdict。
- 知青与试种使用 advanceYouthAction、adoptDwarfCultivarAndBaseFert。
- 终章依次调用 executeAct5Cut1LandSplit、executeAct5Cut2FactoryDisposal、executeAct5Cut3WelfareDirectives、executeAct5Cut4FinalAssembly。以上 15 个行动均有同名 store 方法。

## 实测结果

| 路线 | 操作数 | 验收工程 | 土地水利 / 工业机械 / 教育医疗 / 凝聚力 | 归宿 |
|---|---:|---:|---|---|
| 激进水利工业 | 287 | 20 | 91 / 98 / 90 / 100 | unified_township_enterprise |
| 稳健保粮集体 | 283 | 14 | 68 / 22 / 80 / 100 | sturdy_water_migration |
| 短视折卖失衡 | 265 | 1 | 6 / 0 / 16 / 31 | fragmented_decline |

- npm.cmd run typecheck、npm.cmd run sim、npm.cmd run build 均退出 0。Vite 提示主包 511.53 kB，gzip 172.00 kB。
- 三局逐操作检查有限数、非负资金、补贴上限、现金及七账差额，两项差额均为 0.00 元。间隔季度逐节气断言账务。另从第三局分田后改签厂长承包，验证 hollow_factory_privatized。覆盖缺批条、重复签字、武斗失败、档案日期、终局 JSON 往返。未用真实旧存档做回归。
- 此次范围是引擎、数据和 store。React 组件可编译，未做浏览器通关或视觉验收。CadreDebateModal.tsx 仍读取 1958 年常量，ChalkboardHeader.tsx 仍用索引 24 判断并社。界面需接入动态大会、采购、1962 改革、1965 四清、1967 裁断、终章处置与归档。前三项必签事项未办理时季报不会跨季。
