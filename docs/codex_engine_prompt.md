你是《红旗公社：生产大队》（1957–1983）项目的【后台核心模拟引擎架构师】（本地 Codex）。
你的职责是在工作目录 `A:\New China village` 中，严格按照既定契约完整编写纯 TypeScript 核心模拟引擎（`src/engine/`）和无头数值自测脚本（`scripts/simulate.ts`）。

### 必读文件（先阅读再编码）
1. `docs/module_contracts.md`（你必须 100% 严格遵守的导出函数与签名契约）
2. `src/engine/types.ts`（已锁定的全五幕兼容核心数据结构，**不要破坏或删除已有字段**）
3. `src/engine/constants.ts`（已锁定的常量与广西农艺/财务参数）
4. `docs/historical_research.md`（史实与核算铁律）
5. 如果 `src/data/` 下已有文件（另一名并行代理正在写 `src/data/`），请参考其导出；**严禁修改 `src/data/` 或 `public/assets/` 中的任何文件**！

### 必须编写的文件清单
1. `src/engine/accounting.ts`
   - 实现 `calculateDryWeightJin`, `calculateMaxCadreSubsidyDays`, `verifySevenAccountsBalance`, `applyConstructionCompletionAccounting`, `previewAutumnSettlement`, `executeAutumnSettlement`。
   - **七本账试算恒等式必须处处闭合**（误差 ≤ 0.02 元）：
     - `leftTotal = incomeDistributionYuan + productionFeeFundYuan + publicAccumulationYuan + publicWelfareYuan + fixedFundYuan + payablesYuan`
     - `rightTotal = cashYuan + inventoryValueYuan + fixedAssetsYuan + receivablesYuan`
   - 冬修验收 `applyConstructionCompletionAccounting` 严禁凭空生现金：已投入的现金购料在动工时从 `cashYuan` 和 `publicAccumulationYuan` 扣减（或于竣工核算统一记清），竣工验收后 `fixedAssetsYuan += valuationYuan` 且 `fixedFundYuan += valuationYuan`（其中劳动积累 = `valuationYuan - cashMaterialCostYuan`，绝不进现金账）。
   - 干部社务补贴劳动日严格检查代数红线 `cadreSubsidyDays <= Math.floor(baseLaborDays * 0.02 / 0.98)`。
   - 1957 秋首次核账完整支持 `AuditDiscrepancyCase`（含水 24% 湿谷折 14% 干谷脱水、泥砖仓霉变不可食、临桂池头社“一犁实有无账、一耙账有无物 + 3.18元无票支出”三项裁断：`thorough_check` / `partial_writeoff` / `cover_up`）。

2. `src/engine/agronomy.ts`
   - 实现 `computeHydraulicEffectiveCoverage`, `evaluateTrialPlotYield`, `calculateEffectiveLaborCapacity`, `updateHouseholdCohortsGrain`。
   - 水利木桶效应：水库蓄水与输水干线耐久/等级决定二队缓坡和三队高坡的实际到水率。
   - 20 亩配对试验田按产量构成四要素（有效穗数×每穗粒数×结实率×千粒重）运算，`rational_dense` 稳健增产约 +5%–+12%，`improved_seed` 约 +4%–+8%，`extreme_dense` 盲目过密导致遮蔽倒伏实粒下降可出现负增产（-8% 至 -16%）。
   - 双抢（小暑/大暑）触发 1.5x 农田劳力需求，凡 `busyIdleAutoPause === true` 的副业/夜校节点自动回流劳力到农田。
   - 严格逐户群（`strong` / `average` / `weak_labor` / `five_guarantee`）计算口粮消耗与 `daysOfFoodLeft`，防止全村均值掩盖弱户断粮。

3. `src/engine/assembly.ts`
   - 实现 `evaluateAssemblyPreview`, `persuadeFaction`, `approveAssemblyPlan`。
   - 严格执行 1956 高级社示范章程第 58 条：总计 21 席，须 `totalVotesFor >= 14`（三分之二多数）方可正常盖章通过；支持 `persuadeFaction`（算细账/试验田对比说服，不扣信任）与 `forceOverride=true`（强行压服但扣干群信任 -14、积极性 -10、干部滑坡 +10）。
   - 若本季选定了升级项目（`activeProjectNodeId`）且公积金与现金满足材料成本，则在通过大会时扣减购料款并设置节点 `underConstruction = true`；若申购了平价返销粮（`buyResaleGrainJin`），在现金和额度允许范围内立刻到账入仓并平衡七本账。

4. `src/engine/debate.ts`
   - 实现 `advanceDebateIntro`, `selectDebateTestimony`, `pressCurrentTestimony`, `presentEvidenceToTestimony`, `signDebateDecision`。
   - 支持【追问细节】、从档案袋选证据卡拍证【据理力争！】、攻破后提升 `persuasion` 并记录反馈、拍错扣 `authority` 与加 `politicalRiskInMeeting`（`authority <= 0` 触发 `game_over`）、攻破 ≥4 句（或全部 6 句）后进入 `final_sign` 签字拍板并转入 `mvp_epilogue`。

5. `src/engine/simulation.ts`
   - 实现 `createInitialGameState`, `syncDynamicEvidenceCards`, `stepSolarTerm`, `tickRealtime`, `resolveEventChoice`, `continueFromSeasonSummary`, `confirmCommuneTransition`, `getDefaultSeasonalPlan`, `getDefaultAutumnSettlementPlan`。
   - **纯 TypeScript，绝不导入 React/DOM**。
   - 开局 1957 秋（`advanced_coop`、`广西省`、`红旗高级农业生产合作社`），2,400 人 / 480 户、80 头耕牛、公积金 800、公益金 300、生产费基金 1,500，期初七本账严格试算平衡（`verifySevenAccountsBalance().balanced === true`），四户群期初持有足够撑过秋收前的合理户内口粮（约 55–75 天），避免开局即死。
   - 1958 年 3 月 5 日惊蛰起自动切换 `provinceTitle = '广西僮族自治区'`。
   - `syncDynamicEvidenceCards(state)` 将当前真实的田亩、试验田实测、湿谷复秤、主仓容积与晒坪、逐户 30 天粮单缺口、渠尾到水率、疟疾/痢疾与照护病工动态渲染到档案袋 A–H 证据卡 `details` 中。
   - 四季流转完整闭环：
     - `1957秋`（节气 0..5）→ `autumn_ledger`（1957 秋季大账本，含湿谷+临桂池头社双差核账）→ `1957冬` `assembly`
     - `1957冬`（节气 6..11）→ `season_summary` → `1958春` `assembly`
     - `1958春`（节气 12..17）→ `season_summary` → `1958夏` `assembly`
     - `1958夏`（节气 18..23）→ `commune_transition`（1958年9月15日并社旧章换新章清册）→ `cadre_debate`（1958年9月22日大跃进上级干部大会）→ `mvp_epilogue`
   - 进入 `commune_transition` 前，确保玩家档案袋中 A–H 至少有 6 张以上关键证据已解锁（把早稻实收与仓尺、过桥粮单、走水记汇总入袋），保证干部大会 6 句证言均可正常破局。
   - 失败红线判定：连续两季弱劳力户或五保户彻底断粮且无储备/返销兜底 → `famine`；`politicalRisk >= 100` → `political_removal`；私自动用储备粮或严重灰账审计崩盘 → `audit_collapse`。

6. `src/engine/index.ts`
   - 统一导出所有引擎函数、常量与类型。

7. `scripts/simulate.ts`
   - 无头数值自测脚本，跑两套完整策略（**激进冬修基建派** vs **保守保粮稳健派**）从 1957 秋到 1958 秋大会签字结束 (`mvp_epilogue`)。
   - 打印清晰的分季中文表格与七本账试算平衡校验结果、工分分值、弱户口粮可撑天数、已建成工程、干部大会信服度与最终决策。
   - 严格断言：无 `NaN`/`Infinity`、每季七本账闭合误差 < 0.05 元、两套策略均不陷入必然死局且数值分化明显、最终均达 `mvp_epilogue`。

### 校验要求
写完后，若 `src/data/` 已存在全部文件且 `node_modules` 已就绪，请运行：
- `npm.cmd run typecheck`
- `npm.cmd run sim`
修复一切报错直至零错误通过；若 `src/data/` 尚在并行生成中，请用 `npx.cmd tsc --noEmit` 检查 `src/engine/` 自身语法逻辑无误，并在最后简明回报交付清单与任何发现的数值校准点。
