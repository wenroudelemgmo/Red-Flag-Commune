# 共享模块接口契约（Neon 总指挥锁定）

本契约确保 **本地 Codex（`src/engine/` + `scripts/simulate.ts`）** 与 **本地反重力剧情子代理（`src/data/`）** 并行开发时 100% 零冲突编译通过。

## 1. `src/data/` 必须导出的精确签名（由本地反重力子代理实现）

所有文件从 `../engine/types` 和 `../engine/constants` 导入类型/常量。

### `src/data/solarTerms.ts`
- `export const MVP_SOLAR_TERMS: SolarTermInfo[];` （长度 24：index 0 = 1957/8/8 立秋，index 23 = 1958/7/23 大暑，遵循香港天文台 1957–1958 真实历日）
- `export function getSolarTerm(index: number): SolarTermInfo;`

### `src/data/mapNodes.ts`
- `export const INITIAL_MAP_NODES: Record<MapNodeId, MapNodeState>;`
- `export const NODE_UPGRADE_BLUEPRINTS: Record<MapNodeId, NodeUpgradeBlueprint[]>;`
- `export function getNextBlueprint(node: MapNodeState): NodeUpgradeBlueprint | null;`

### `src/data/supplyCatalog.ts`
- `export const SUPPLY_CATALOG: SupplyCatalogItem[];` （覆盖第一、二、三工业化阶段，前期拖拉机/化肥锁死并写明真实时代约束）

### `src/data/characters.ts`
- `export interface CharacterProfile { id: string; name: string; role1957: string; role1958Commune: string; faction?: 'captain' | 'poor_peasant_women' | 'youth_tech' | 'superior' | 'village_cadre'; portrait: string; bio: string; catchphrase: string; }`
- `export const CHARACTER_PROFILES: Record<string, CharacterProfile>;`

### `src/data/evidenceCards.ts`
- `export const INITIAL_EVIDENCE_CARDS: EvidenceCard[];` （至少 8 张 A–H 证据卡：开局已持有的如 A 田亩分册、H 同期文件设 `unlocked: true`，其余随四季事件/试验田/复秤解锁；严禁包含 1959/1961 穿越内容）
- `export const FUTURE_LOCKED_POLICY_CARDS: Array<{ id: string; title: string; unlockYear: number; reason: string }>;` （用于在档案袋 ④ 标签页灰显预告 1959《党内通信》与 1962《六十条》尚未到达，强化史实防穿越感）

### `src/data/events.ts`
- `export const MVP_EVENTS: GameEvent[];` （10–12 个完整四季事件，分布于 1957秋–1958夏 24 节气中）

### `src/data/debate1958.ts`
- `export const DEBATE_1958_INTRO: DebateIntroLine[];`
- `export const DEBATE_1958_TESTIMONIES: DebateTestimony[];` （6 句完整施压证言，含追问与拍证）
- `export const DEBATE_1958_FINAL_DECISIONS: DebateFinalDecision[];` （4 项无完美解签字方案）
- `export function createDebate1958Session(): DebateSessionState;`

### `src/data/index.ts`
- Re-export 上述全部模块。

---

## 2. `src/engine/` 必须导出的精确签名（由本地 Codex 实现）

纯 TypeScript，**绝对禁止导入 `react`、`react-dom` 或操作 `window`/`document`**。

### `src/engine/accounting.ts`
- `export function calculateDryWeightJin(wetJin: number, moistureBefore: number, moistureAfter?: number): number;`
- `export function calculateMaxCadreSubsidyDays(baseLaborDays: number): number;` （精确代数公式 `Math.floor(base * 0.02 / 0.98)`）
- `export function verifySevenAccountsBalance(accounts: SevenAccountsState): { leftTotal: number; rightTotal: number; diff: number; balanced: boolean };`
- `export function applyConstructionCompletionAccounting(accounts: SevenAccountsState, cashMaterialCostYuan: number, valuationYuan: number, obligatoryDays: number): SevenAccountsState;` （冬修验收后：固定财产+估值、固定基金+估值，劳动积累 = 估值 - 材料成本，现金绝不凭空增加）
- `export function previewAutumnSettlement(state: GameState, plan: AutumnSettlementPlan): AutumnSettlementReport;`
- `export function executeAutumnSettlement(state: GameState, plan: AutumnSettlementPlan): GameState;`

### `src/engine/agronomy.ts`
- `export function computeHydraulicEffectiveCoverage(nodes: Record<MapNodeId, MapNodeState>): Record<'team1_valley' | 'team2_slope' | 'team3_terrace', number>;` （水利木桶效应：水库蓄水 × min(干渠, 毛渠) × 输水效率）
- `export function evaluateTrialPlotYield(method: TrialPlotState['method'], irrigationCoverage: number, weatherState: GameState['weatherState']): { controlYieldPerMu: number; treatedYieldPerMu: number; yieldDeltaPercent: number };`
- `export function calculateEffectiveLaborCapacity(pop: PopulationState, plan: SeasonalLaborPlan, isDoubleRush: boolean): { totalDailyUnits: number; availableFarmUnits: number; shortageRatio: number; womenFreedCount: number };`
- `export function updateHouseholdCohortsGrain(cohorts: HouseholdCohort[], daysElapsed: number, distributedGrainJin: number, basicRationRatio: number, welfareSubsidyJin: number): HouseholdCohort[];`

### `src/engine/assembly.ts`
- `export function evaluateAssemblyPreview(state: GameState, plan: SeasonalLaborPlan): AssemblyPreview;` （计算农时完成率、预估粮/现款、疲劳度、三方代表席赞成票数，严格校验 1956 章程 2/3 即 14/21 票通过）
- `export function persuadeFaction(state: GameState, factionId: 'captain' | 'poor_peasant_women' | 'youth_tech'): GameState;` （用算细账/试验田对比说服代表，消耗低代价提升赞成票，区别于强行压服）
- `export function approveAssemblyPlan(state: GameState, plan: SeasonalLaborPlan, forceOverride?: boolean): GameState;` （`forceOverride=true` 强行压服猛扣干群信任并抬高偷工风险；合法过 2/3 票则正常盖章进入推演）

### `src/engine/debate.ts`
- `export function advanceDebateIntro(state: GameState): GameState;`
- `export function selectDebateTestimony(state: GameState, index: number): GameState;`
- `export function pressCurrentTestimony(state: GameState): GameState;` （【追问细节】）
- `export function presentEvidenceToTestimony(state: GameState, evidenceId: string): GameState;` （【据理力争！】）
- `export function signDebateDecision(state: GameState, decisionId: DebateFinalDecision['id']): GameState;` （最终签字并进入 MVP 一周年成绩单）

### `src/engine/simulation.ts`
- `export function createInitialGameState(): GameState;`
- `export function syncDynamicEvidenceCards(state: GameState): EvidenceCard[];` （将玩家本局真实田亩、试验田、湿谷复秤、库容、缺口动态同步回档案袋 A–H 卡面）
- `export function stepSolarTerm(state: GameState): GameState;` （推进 1 个节气心跳：计算天气、农事、双抢忙闲联动、卫生人日、在建工程进度与自动落地升级、检查事件弹窗、检查季末转换与失败红线）
- `export function tickRealtime(state: GameState, deltaSec: number): GameState;` （前端实时倍速循环入口）
- `export function resolveEventChoice(state: GameState, choiceId: string): GameState;`
- `export function continueFromSeasonSummary(state: GameState): GameState;`
- `export function confirmCommuneTransition(state: GameState): GameState;` （1958年9月旧社章交接→人民公社生产大队新章→进入1958秋干部大会）
- `export function getDefaultSeasonalPlan(state: GameState): SeasonalLaborPlan;`
- `export function getDefaultAutumnSettlementPlan(state: GameState): AutumnSettlementPlan;`

### `src/engine/index.ts`
- Re-export 上述全部引擎函数与类型。

### `scripts/simulate.ts`
- 使用纯 TS 引擎无头运行两套策略完整走完 1957秋–1958秋（4 季 24 节气 + 秋季大账本 + 1958并社 + 1958干部大会举证与签字）：
  1. **策略 A：激进冬修基建派**（高比例投入山塘/梯田/夜校建设，积极试验田，高强度抢农时，大会据实硬扛）
  2. **策略 B：保守保粮稳健派**（稳健保粮、预留 10% 机动工、申购适度返销粮、修缮粮仓保粮食安全，大会协商分期复秤）
- 打印每季粮食、现金、公积金、公益金、工分分值、积极性、信任度、疲劳度、弱户口粮天数、七本账试算平衡校验结果、以及大会举证结果，断言零 `NaN`、零死循环、七本账恒等式严格闭合、非必然死局！
