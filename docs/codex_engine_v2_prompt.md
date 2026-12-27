你是《红旗公社：生产大队》（1957–1983）项目的【后台核心模拟引擎架构师】（本地 Codex）。
现在进行 **V2.1 底层数值公式与平账校验全面重构**。工作目录为 `A:\New China village`。

### 必读文件（先阅读再编码）
1. `src/engine/types.ts`（已更新：新增 `SevenAccountsState.pendingDistributionCashYuan`、`EventOutcomeFeedback`、`GameState.lastEventFeedback`，不要删除已有字段）
2. `src/engine/constants.ts`（已更新：`SECONDS_PER_SOLAR_TERM = 30`、`OPENING_SOLAR_TERM_INDEX = 2`、`OPENING_CASH_FUNDS`、`OPENING_GRAIN_STOCK`）
3. `src/engine/accounting.ts`, `agronomy.ts`, `assembly.ts`, `debate.ts`, `simulation.ts`, `index.ts`, `scripts/simulate.ts`
4. **严禁修改 `src/data/`、`src/components/`、`src/utils/`、`public/assets/` 中的文件**（由并行代理和总指挥负责）。

### V2.1 核心数学公式与硬铁律（必须 100% 严格落实）

#### 1. 现金严格平账恒等式（每个节气与每笔收支后恒成立，误差 === 0.00 元）
- **新增并导出校验函数** `verifyCashFundsBalance(accounts: SevenAccountsState): { totalCash: number; sumFunds: number; diff: number; balanced: boolean }`（放在 `src/engine/accounting.ts` 并在 `src/engine/index.ts` 导出）：
  - `sumFunds = round(accounts.publicAccumulationYuan + accounts.publicWelfareYuan + accounts.productionFeeFundYuan + accounts.pendingDistributionCashYuan)`
  - `diff = round(accounts.cashYuan - sumFunds)`
  - `balanced = Math.abs(diff) <= 0.01`（所有运算都保持 `diff === 0`！）
- **1957 秋开局初始值**（严格使用 `OPENING_CASH_FUNDS`）：
  - `publicAccumulationYuan = 800`
  - `publicWelfareYuan = 300`
  - `productionFeeFundYuan = 1500`
  - `pendingDistributionCashYuan = 0`
  - `cashYuan = 2600`（`800 + 300 + 1500 + 0 === 2600`）
- **每一笔现金变动必须明确记入对应科目，严禁凭空增减**：
  - 经济作物/副业/国家售粮收现 `+cash` → `cashYuan += cash`，`pendingDistributionCashYuan += cash`，`incomeDistributionYuan += cash`。
  - 动工买料（从公积金开支 `-cost`）→ `cashYuan -= cost`，`publicAccumulationYuan -= cost`。
  - 事件支出/收入：
    - 若事件指定 `publicAccumulationDelta`（如 `-120`）且 `cashDeltaYuan === -120` → 同步扣 `cashYuan` 和 `publicAccumulationYuan`；
    - 若事件指定 `publicWelfareDelta`（如 `-90` / `-80`）且 `cashDeltaYuan === -90` → 同步扣 `cashYuan` 和 `publicWelfareYuan`；
    - 若事件有一般性现款变动 `rest = cashDeltaYuan - accDelta - welfareDelta`：若 `rest >= 0`，记入 `pendingDistributionCashYuan += rest`；若 `rest < 0`，优先扣 `pendingDistributionCashYuan`，不足部分从 `productionFeeFundYuan` 扣（并确保不扣成负数，若连生产费也不足则截断或从 `incomeDistributionYuan` 同步调整使七本账与现金子科目双双精确闭合！）。
  - 购入平价返销粮 `buyGrain`（耗现 `cost`）：
    - 仅允许使用 `pendingDistributionCashYuan + productionFeeFundYuan`（严禁挪用公积金与公益金！）；
    - 先扣 `fromPending = Math.min(cost, pendingDistributionCashYuan)`，余下 `fromProd = round(cost - fromPending)` 扣 `productionFeeFundYuan`；
    - `cashYuan = round(cashYuan - cost)`，`inventoryValueYuan = round(inventoryValueYuan + cost)`，`incomeDistributionYuan = round(incomeDistributionYuan + fromProd)`。
    - 校验：现金恒等式变化 `-cost` 对 `-cost`（差 0）；七本账右侧 `-cost + cost = 0`，左侧 `+fromProd - fromProd = 0`（差 0）！
  - 秋收决算 `settle`（`src/engine/accounting.ts`）：
    - 无单支出 `missingReceiptYuan` 扣现时同步扣 `pendingDistributionCashYuan`（不足则扣 `productionFeeFundYuan`，同时保持七本账左侧同步）；
    - 补充 `productionFeeFundYuan` 至 1,500 时：从 `pendingDistributionCashYuan` 划转（`topup <= pendingDistributionCashYuan`），同步减 `incomeDistributionYuan`；
    - 提留公积金 `acc` 与公益金 `welfare` 时：受可用 `pendingDistributionCashYuan` 约束（正常 1957 秋现款极充足），从 `pendingDistributionCashYuan` 划入 `publicAccumulationYuan` 和 `publicWelfareYuan`，同步减 `incomeDistributionYuan`；
    - 现金兑付给社员 `payout` 时：严格从剩余 `pendingDistributionCashYuan` 支出（`cashBudget = round(pendingDistributionCashYuan * 0.15)` 或合理比例，保证 `payout <= pendingDistributionCashYuan`），扣 `cashYuan` 与 `pendingDistributionCashYuan`；
    - 决算完成后，`pendingDistributionCashYuan` 中剩余款项为结转待兑现/待分配现款，继续严格满足 `cashYuan === 公积金 + 公益金 + 生产费基金 + 待分配现金` **且** `verifySevenAccountsBalance(a).balanced === true`！

#### 2. 粮食消耗与 1957 秋（白露）开局存粮公式
- 全队 `2,400` 人，按南方农村折合原粮日均消耗基准（含老人儿童加权，人均约 `1.15 斤/天`），全队每日耗粮约 `2,760 斤`，每节气（15 天）耗粮约 `41,400 斤`。
- 请精确标定四户群 `annualGrainNeedPerCapita` 使全队 `sum(dailyNeed)` 严格等于约 `2,760 斤/天`：
  - `strong`（120户 / 600人）：`456 斤/年`（约 1.25 斤/天）
  - `average`（250户 / 1,300人）：`420 斤/年`（约 1.15 斤/天）
  - `weak_labor`（90户 / 470人）：`376 斤/年`（约 1.03 斤/天）
  - `five_guarantee`（20户 / 30人）：`365 斤/年`（1.00 斤/天）
  - 合计日耗粮 ≈ `2,759.6 斤/天`（每 15 天 ≈ `41,395 斤`）。
- **1957 秋（白露）开局时间与存粮**：
  - 开局 `solarTermIndex = OPENING_SOLAR_TERM_INDEX`（即 `2`，1957年9月8日 **白露**，距晚稻秋收入仓正好 4 个节气：白露 2 → 秋分 3 → 寒露 4 → 霜降 5，约 60 天！）。
  - 仓内可用口粮 `granary.edibleGrainJin = 210000`（`210,000 / 2,759.6 ≈ 76.1 天`，稳稳 ≥ 70 天！）。
  - 储备粮 `granary.collectiveReserveJin = 0`。
  - 种子饲料专粮 `granary.seedGrainJin = 20000`、`granary.fodderGrainJin = 8000`（合计 `28,000 斤`，**不计入口粮可支撑天数**！）。
  - 期初 `inventoryValueYuan = round((210000 + 20000 + 8000) * price.rice)` = `14280`，期初 `incomeDistributionYuan = 14280`，期初 `ytdGrossRevenueYuan = 14280`（保证开局七本账 0.00 闭合！）。
  - 四户群开局户内余粮可设合理过桥余量（如 18–24 天），并且 `feed()` 按节气从 `edibleGrainJin` 补给口粮，使 1957 秋 4 个节气绝不出现断粮恐慌！
  - 注意：`1957秋` 因从白露（index 2）开始，仅经过 4 个节气（2, 3, 4, 5），计算秋收农时完成率时按本季实际节气数 `seasonTermCount`（1957秋为 4，其余季为 6）求均值，且 `1957秋` 经济作物现款每节气按 `/ 4` 计入（其余季按 `/ 6`），避免 1957 秋漏算 1/3 产值！

#### 3. 有效劳力、工分与时间流速
- 人口：`totalPeople = 2400`, `fullLaborers = 600` (1.0), `halfLaborersTotal = 500`, `lockedMillWomen = 150` → 开局可用半劳力 `350` (0.6) → 折合标准劳力 `600 * 1.0 + 350 * 0.6 = 810 人`。
- 10 工分 = 1 劳动日；干部补贴工分占比红线严格 ≤ 2%（`calculateMaxCadreSubsidyDays`）。
- 1 倍速下每节气 `SECONDS_PER_SOLAR_TERM = 30` 秒。
- 导出辅助函数 `getCollectiveGrainDaysLeft(state: GameState): number`（放在 `src/engine/agronomy.ts` 并经 `src/engine/index.ts` 导出）：严格计算 `edibleGrainJin / totalDailyNeed`（不含种子饲料专粮和储备粮），开局必为 `76` 天左右！

#### 4. 事件反馈与文案清洗（100% 沉浸，零策划术语）
- 在 `resolveEventChoice` 中，将本次执行的真实结果写入 `s.lastEventFeedback: EventOutcomeFeedback`（含 `eventId`, `eventTitle`, `choiceLabel`, `speakerName`, `speakerRole`, `portrait`, `outcomeText`, 真实变动的 `deltas`, 以及若解锁了新档案则写入该档案的 `title` 为 `unlockedEvidenceTitle`），供前端弹出“执行反馈”页并点亮档案袋红点。
- 清查 `src/engine/` 所有中文日志与文案字符串：严禁出现 `木桶效应`、`时代锁`、`MVP`、`解锁X卡`、`证据卡`、`史实注`、`系统机制` 等出戏词汇；一律使用 1957–1958 基层实务语言（例如把“水利木桶”改写为“土渠渗漏、高坡引不上水”）。
- 保持 `syncDynamicEvidenceCards` 在进入 `commune_transition` 前解锁足够证据以攻破 1958 干部大会全部证言。

#### 5. 重写 `scripts/simulate.ts` 无头数值校验脚本
- 跑通“激进冬修基建派”与“保守保粮稳健派”两套策略（从 `1957秋·白露` index 2 完整跑至 `1958秋·干部大会` 签字进入 `mvp_epilogue`，共 22 个推进节气 + 秋季大账本 + 并社换章 + 大会举证签字）。
- **新增必须通过的严格断言**：
  1. 开局初始现金：`cashYuan === 2600`、`publicAccumulationYuan === 800`、`publicWelfareYuan === 300`、`productionFeeFundYuan === 1500`、`pendingDistributionCashYuan === 0`；
  2. 开局初始粮食：`edibleGrainJin === 210000`、`collectiveReserveJin === 0`、`seedGrainJin + fodderGrainJin === 28000`、`getCollectiveGrainDaysLeft(s) >= 70`（约 76 天）；
  3. **每一个节气和每一次决算/事件/交易后**均运行断言：`verifyCashFundsBalance(s.accounts).balanced`（差额 === 0）且 `verifySevenAccountsBalance(s.accounts).balanced`（差额 < 0.05）；
  4. 零 `NaN` / `Infinity`、无死循环、四类户群不断粮、两派数值明显分化、均抵达 `mvp_epilogue`。

### 校验命令
完成后请在工作目录运行：
- `npm.cmd run typecheck`
- `npm.cmd run sim`
确认均零错误通过后结束并输出简明中文报告。
