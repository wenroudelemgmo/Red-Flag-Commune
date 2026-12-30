/**
 * 《红旗公社：生产大队》（1957–1983）全局核心类型契约
 * 严格遵循：
 * 1. 全五幕（1957–1983）前瞻兼容，严禁一次性 Demo 硬编码
 * 2. 遵循 docs/historical_research.md 史实与生产队会计核算规程约束
 *    - 1957秋–1958夏为高级农业生产合作社（社章、2/3代表大会通过门槛），1958年9月并社转轨为人民公社生产大队
 *    - 七本账收付试算平衡（四资金账余额和 = 三结存账余额和）
 *    - 干部社务补贴工分 ≤ 2%（精确代数红线，与干部亲自下田挣的正常农活工分严格分离）
 *    - 实物批次含水折干、分户群口粮可撑天数监测、广西喀斯特水利木桶与配对试验田农艺模型
 */

// ==================== 一、宏观时代、组织与进程锁 ====================

export type ActPhase = 1 | 2 | 3 | 4 | 5;

/** 国家工业化进程锁（硬时代约束，前期未解锁物品严禁采购） */
export type IndustrialEraLock = 1 | 2 | 3;

/** 基层组织建制与核算权限随年代演进（杜绝 1957 提前挂“公社党委”） */
export type OrgEra =
  | 'advanced_coop'    // 1957秋–1958夏：高级农业生产合作社（1956年示范章程）
  | 'commune_brigade'  // 1958年9月–1961：人民公社生产大队（大队基本核算）
  | 'team_accounting'; // 1962–1983：人民公社三级所有、队为基础（生产队核算）

/** 广西省级正式行政区划称谓随年代变化 */
export type ProvinceTitle =
  | '广西省'               // 1957 – 1958年3月4日
  | '广西僮族自治区'       // 1958年3月5日 – 1965年10月11日
  | '广西壮族自治区';      // 1965年10月12日以后

/** 劳动计酬路线（第二幕起分化并动态打补丁） */
export type LaborSystemType =
  | 'fixed_eval'   // 死分活评 / 基本底分
  | 'quota'        // 小段包工 / 定额包工（定任务、定工分、定质量验收）
  | 'dazhai'       // 大寨式“标兵工分，自报公议”（高信任与干部下地门槛）
  | 'supply_wage'; // 1958秋–1960 公共食堂+供给制/工资制临时冲击态

export type DazhaiReviewCycle = 'half_month' | 'monthly' | 'quarterly' | 'yearly';

export type Season = 'autumn' | 'winter' | 'spring' | 'summer';

export interface SolarTermInfo {
  index: number;          // 连续节气序号，以1957立秋为0
  year: number;
  month: number;
  day: number;            // 依据香港天文台 1957/1958 真实历日
  season: Season;
  seasonStep: number;     // 0..5 本季第几个节气
  name: string;           // 立秋、处暑、白露...
  dateLabel: string;      // "1957年8月8日"
  farmingCue: string;     // 桂中北双季稻农事要点
  isDoubleRush: boolean;  // 是否处于夏季“双抢”窗口（小暑、大暑）
}

// ==================== 二、固定拓扑地图节点与农艺水利 ====================

export type MapNodeId =
  | 'team1_valley'      // 一队：河谷近田 600亩
  | 'team2_slope'       // 二队：丘陵缓坡 800亩
  | 'team3_terrace'     // 三队：高坡远田（三跑田）900亩
  | 'team4_forestry'    // 四队：山坳林坡（甘蔗/桐油/八角）700亩
  | 'water_reservoir'   // 水利节点1：峡谷水口（山塘→水库→小水电）
  | 'water_canal'       // 水利节点2：输水干线（土渠→石渠→跨沟渡槽）
  | 'hq_granary'        // 驻地基础：社部/大队部 + 泥砖粮仓 + 晒谷场
  | 'slot_education'    // 教育空槽：扫盲夜校→小学→农中
  | 'slot_medical'      // 医疗空槽：卫生员站→合作医疗室→卫生院
  | 'slot_industry'     // 工业空槽：铁木农具社/水碓→电碾磨坊→农机修配厂
  | 'slot_militia';     // 武装空槽：民兵排→基干民兵连

export type MapNodeCategory =
  | 'farmland'
  | 'hydraulic'
  | 'headquarters'
  | 'public_service'
  | 'industry'
  | 'militia';

export type CropFocus =
  | 'double_rice'      // 双季稻
  | 'single_rice_corn' // 一季稻+玉米杂粮
  | 'corn_sweetpotato' // 玉米+红薯/木薯折粮
  | 'cash_sugarcane';  // 甘蔗/油桐/八角经济作物

export interface NodeUpgradeBlueprint {
  targetLevel: number;
  name: string;
  description: string;
  requiredEra: IndustrialEraLock;
  requiredCashYuan: number;      // 现金买料成本（公积金支出）
  requiredLaborDays: number;     // 需完成的基本建设义务工/劳动日
  valuationYuan: number;         // 验收后计入固定财产/固定基金的估值（差额即劳动积累，绝不生现金）
  requiredPermit?: string;       // 需上级计划批条（若适用）
  requiredLiteracy?: number;     // 需识字率/教育前置（若适用）
  assetImage?: string;           // 建成后沙盘切换的透明节点图路径
}

export interface MapNodeState {
  id: MapNodeId;
  name: string;
  category: MapNodeCategory;
  level: number;                 // 0=空地/原始态, 1..3 升级阶段
  maxLevel: number;
  acreageMu: number;             // 地籍面积（固定不变，全队总计3000亩）
  durability: number;            // 0..100 耐久度（如泥砖粮仓开局60%，土渠易滑坡）
  underConstruction: boolean;    // 是否正在施工
  constructionTargetLevel: number | null;
  constructionProgress: number;  // 已完成义务工劳动日
  constructionRequired: number;  // 目标所需义务工劳动日
  constructionCashSpent: number; // 已投入现金购料（在建工程成本）
  cropFocus?: CropFocus;
  irrigationCoverage: number;    // 0..1 实际到水面积占比（受水库+干渠+毛渠木桶限制）
  soilFertility: number;         // 0..100 土壤肥力/保水保土指数
  busyIdleAutoPause: boolean;    // 忙闲联动开关（大忙自动停工回田）
  pausedForDoubleRush: boolean;  // 当前是否因双抢自动停工回田
  /** 沙盘 SVG 锚点坐标（基于 1600x900 视图坐标系） */
  x: number;
  y: number;
}

/** 20亩配对对比试验田（10亩处理 vs 10亩对照，按产量构成四要素真实计算） */
export interface TrialPlotState {
  active: boolean;
  seasonStarted: string | null;
  hostTeamId: MapNodeId;         // 划在哪个生产队（不重复计入总地籍）
  totalMu: number;               // 默认 20 亩（10亩处理 + 10亩对照）
  method: 'rational_dense' | 'extreme_dense' | 'improved_seed';
  extraLaborDays: number;
  completed: boolean;
  /** 产量构成实测（有效穗数万/亩、每穗粒数、结实率、千粒重g） */
  controlYieldPerMu: number;     // 对照组实测标准干谷（斤/亩）
  treatedYieldPerMu: number;     // 处理组实测标准干谷（斤/亩）
  yieldDeltaPercent: number;     // 可正、可零、可负（过密反而减产）
  witnesses: string[];           // 见证人（青年骨干+老农共同过秤）
  reportGenerated: boolean;      // 是否已生成【试验田对比单】入档案袋
}

// ==================== 三、人口、劳力、卫生与分户口粮 ====================

export type HouseholdCohortId = 'strong' | 'average' | 'weak_labor' | 'five_guarantee';

/** 分户群实时粮食与账务状态（防止“全村均值掩盖弱户断粮”） */
export interface HouseholdCohort {
  id: HouseholdCohortId;
  name: string;                  // 强劳力户 / 普通农户 / 弱劳力多口户 / 五保户
  households: number;            // 户数（合计 480 户）
  population: number;            // 人数（合计 2,400 人）
  annualGrainNeedPerCapita: number; // 原粮标准口径（斤/人年，按年龄/体力标定）
  grainOnHandJin: number;        // 户内现有可食原粮库存（斤）
  daysOfFoodLeft: number;        // 距离下次收获前的可撑天数（<14红警，<45黄警）
  cashReceivableYuan: number;    // 社欠该群未兑现款（可能形成“分空户”）
  debtToCollectiveYuan: number;  // 该群拖欠集体款（可能形成“超支户”）
  morale: number;                // 0..100 情绪与信任度
}

export interface PopulationState {
  totalPeople: number;           // 2,400
  totalHouseholds: number;       // 480
  fullLaborers: number;          // 600 全劳力（劳效 1.0）
  halfLaborersTotal: number;     // 500 半劳力（劳效 0.6）
  lockedMillWomen: number;       // 初始 150 名因传统舂米/推磨/照护被锁定的妇女劳力
  waterMillFreedWomen: number;   // 通过水碓/轮流托儿或后期电碾磨解放的妇女劳力
  nonLaborers: number;           // 1,270（含350名学龄/幼童、30名五保户等）
  childrenCount: number;         // 350
  fiveGuaranteeCount: number;    // 30
  cadreCount: number;            // 30 基层骨干（兼业下田为主，脱产受2%社务工分红线约束）
  literacyRate: number;          // 0..100（开局 8%，成年能独立读懂收据/账单占比）
  fatigue: number;               // 0..100 集体疲劳度（连轴加班猛涨，农闲/俱乐部休整清零）
  malariaSickPersonDays: number; // 当季疟疾（蚊媒）损失人日
  dysenterySickPersonDays: number; // 当季痢疾（饮水卫生）损失人日
  caregiverPersonDays: number;   // 家庭陪护损失人日
  cohorts: HouseholdCohort[];
}

export interface LivestockState {
  oxenTotal: number;             // 开局 80 头耕牛
  oxenHealthy: number;           // 可出役健牛
  oxenSick: number;              // 掉膘/病牛（非永久死亡，休养可恢复）
  forageDryJin: number;          // 仓贮干草/粗饲料（斤）
  oxenEnergy: number;            // 0..100 耕牛体况
}

// ==================== 四、七本账会计核算与粮仓实物 ====================

/** 实物谷物批次（区分湿谷、含水率、标准干谷与霉变不可食用量） */
export interface GrainBatch {
  id: string;
  label: string;
  crop: 'early_rice' | 'late_rice' | 'corn_mixed' | 'resale_grain';
  rawWetJin: number;
  moistureRate: number;          // 0.14 = 14%安全干谷；0.24 = 24%刚打湿谷
  standardDryJin: number;        // 折算14%标准含水率净重
  nonEdibleMoldJin: number;      // 漏雨返潮霉变不可食（绝不充数发给社员）
  recordedDate: string;
  storageTag: 'granary_main' | 'household_issued' | 'seed_sealed';
}

/**
 * 依据黑龙江牡丹江农校《农村人民公社生产队会计核算》七本账结构
 * 试算平衡恒等式：
 * (incomeDist + prodFee + specialFund + netPayable) === (cash + inventoryValue + fixedAssets)
 */
export interface SevenAccountsState {
  // ---- 资金来源与用途四账（元，精确到分在运算层处理） ----
  incomeDistributionYuan: number;      // ① 收入分配账（当期未分配结余）
  productionFeeFundYuan: number;       // ② 生产费账（下年生产费周转基金，开局 1,500）
  publicAccumulationYuan: number;      // ③a 专用基金账：公积金（开局 800）
  publicWelfareYuan: number;           // ③b 专用基金账：公益金（开局 300）
  pendingDistributionCashYuan: number; // 现金子科目：待分配现金（开局 0；严格满足 cashYuan === 公积金+公益金+生产费+待分配现金）
  fixedFundYuan: number;               // ③c 专用基金账：固定基金（含期初耕牛农具 + 劳动积累）
  receivablesYuan: number;        // ④a 往来账：社员/外部欠款（超支户/应收售粮款）
  payablesYuan: number;           // ④b 往来账：社欠信用社农贷/未兑现分红（分空户）

  // ---- 资金存在形态三账（元） ----
  cashYuan: number;               // ⑤ 现金流水账（手头现金 + 信用社活期存款）
  inventoryValueYuan: number;     // ⑥ 实物流水账（库存粮/种/料折价，与保管员实物账平行核对）
  fixedAssetsYuan: number;        // ⑦ 固定财产账（耕牛、房舍、验收水利工程估值）

  // ---- 当年度运营累计（用于决算表与审计） ----
  ytdGrossRevenueYuan: number;
  ytdProductionCostYuan: number;
  ytdAgriculturalTaxYuan: number;
  ytdCashCropRevenueYuan: number; // 甘蔗/桐油/八角交售现款
  ytdLaborDaysTotal: number;      // 参加分配总劳动日（10工分 = 1劳动日）
  ytdCadreSubsidyDays: number;    // 干部社务劳动日 + 临时社务补贴（受 2% 严格上限）
  ytdObligatoryLaborDays: number; // 基本建设义务工（不摊薄当年现金分红，验收转劳动积累）
  lastWorkdayValueYuan: number;   // 上次决算单日工分分值（元/劳动日）

  // ---- 平行核账与审计状态（影响第二幕“四清”是否爆雷） ----
  custodyDiscrepancyUnresolved: boolean; // 是否存在未查清的账实差额/糊弄平账
  auditRiskScore: number;                // 0..100 财务灰账/白条隐患
  illegalReserveUsed: boolean;           // 是否私自动用储备粮（触碰红线）
}

export interface GranaryState {
  edibleGrainJin: number;         // 仓内可支配原粮（14%标准干重，斤）
  seedGrainJin: number;           // 封存种子粮（斤）
  fodderGrainJin: number;         // 耕牛精料补助粮（斤）
  collectiveReserveJin: number;   // 集体储备粮（开局 0，动用需县级批准）
  resaleQuotaAvailableJin: number;// 当年可平价申购的国家统销/返销粮额度（斤）
  capacityMaxJin: number;         // 泥砖主粮仓实际可用仓容上限（斤，约97,200斤，升级砖瓦仓后翻倍）
  dryingYardDailyJin: number;     // 晒谷场每晴日最大摊晒吞吐（斤）
  wetPendingDryJin: number;       // 晒场待晒湿谷（斤）
  moldLossYtdJin: number;         // 本年因漏雨受潮实际霉损（斤）
  batches: GrainBatch[];
}

export interface HarvestEstimateSummary {
  year: number;
  earlyRiceActualJin: number;     // 早稻已实收过秤（14%折干）
  lateRiceEstimateJin: number;    // 晚稻田间估产（尚未收割！）
  lateRiceActualJin: number;      // 晚稻秋收实绩
  cornSweetPotatoJin: number;     // 玉米/红薯折原粮
  sugarcaneFreshJin: number;      // 四队鲜甘蔗（斤）
  tungAndStarAniseYuan: number;   // 桐油/八角交售收入（元）
  stateTaxGrainDueJin: number;    // 国家农业税公粮指标（斤）
  statePurchaseQuotaJin: number;  // 国家定购余粮指标（斤）
}

// ==================== 五、季初社员代表大会（排工与三方博弈） ====================

export interface SeasonalLaborPlan {
  /** 各主要去向分配的劳动日占比（0..100，引擎自动归一化/校验劳力缺口） */
  farmingRatio: number;           // 农田耕作/双抢比例
  hydraulicRatio: number;         // 水利/梯田冬修与维护比例
  sidelineRatio: number;          // 四队林坡/副业/加工/夜校比例
  reservePoolRatio: number;       // 机动工预备池（推荐 5%–10%，防微操一键顶上）
  /** 各队作物与策略 */
  teamCropFocus: Record<'team1_valley' | 'team2_slope' | 'team3_terrace' | 'team4_forestry', CropFocus>;
  laborSystem: LaborSystemType;
  /** 建设勾选（满足条件时作为本季在建工程推进） */
  activeProjectNodeId: MapNodeId | null;
  /** 20亩对比试验田开关（1958春起可用） */
  enableTrialPlot: boolean;
  trialMethod: 'rational_dense' | 'extreme_dense' | 'improved_seed';
  /** 劳逸强度（过高猛涨疲劳度与病假） */
  workIntensity: 'steady' | 'rush' | 'overdrive';
  /** 互助照护/公用水碓试办开关（缓解妇女锁死） */
  enableMutualChildcare: boolean;
  /** 供销/信用社三连环农贷与返销粮申请 */
  buyResaleGrainJin: number;
}

export interface RepFactionVote {
  id: 'captain' | 'poor_peasant_women' | 'youth_tech';
  name: string;
  representativeName: string;     // 如：韦树根 / 黄阿满&莫秀英 / 覃国兴
  portrait: string;
  seats: number;                  // 代表席位数（三方合计 21 席，依1956章程需 ≥14 席即 2/3 通过）
  supportScore: number;           // 0..100 赞成度
  supportingSeats: number;        // 当前投赞成票席位数
  stanceText: string;             // 实时抗议/赞成气泡话术
  persuadedByDetailLedger: boolean; // 是否已通过“找典型户算细账/亮试验田对比”说服
}

export interface AssemblyPreview {
  farmingCompletionRate: number;  // 0..130% 农时完成率预估（<90%标红）
  estimatedGrainJin: number;      // 本季预计产出原粮（斤）
  estimatedCashYuan: number;      // 本季预计现款收入（元）
  projectedFatigue: number;       // 季末预计疲劳度
  oxenWorkloadStatus: 'healthy' | 'strained' | 'overworked';
  factions: RepFactionVote[];
  totalVotesFor: number;
  totalSeats: number;             // 21 席
  requiredVotes: number;          // 14 席（2/3 多数）
  canPassLegally: boolean;
}

// ==================== 六、秋季大账本与分配决策 ====================

export interface AuditDiscrepancyCase {
  id: string;
  title: string;
  description: string;
  wetGrainRawJin: number;
  moistureBefore: number;
  moistureAfter: number;
  expectedDryJin: number;
  actualDryJin: number;
  moldLossJin: number;
  unexplainedShortageJin: number;
  /** 广西临桂池头社双向实物账差（一架犁实有无账，一架耙账有无物） */
  unrecordedPlowCount: number;
  undeliveredHarrowCount: number;
  missingReceiptYuan: number;
  resolved: boolean;
  resolution?: 'thorough_check' | 'partial_writeoff' | 'cover_up';
}

export interface AutumnSettlementPlan {
  taxAndQuotaPaidJin: number;     // 实交公粮与定购粮（斤）
  seedReservedJin: number;        // 留足来年种子粮（斤）
  fodderReservedJin: number;      // 留足耕牛精料粮（斤）
  collectiveReserveAddJin: number;// 滑块：提留集体储备粮（斤）
  basicRationRatio: number;       // 0.5..0.9 基本口粮按人头比例（默认 0.70，余下按工分）
  accumulationRate: number;       // 0.00..0.08 公积金提留比例（默认 0.04）
  welfareRate: number;            // 0.00..0.05 公益金提留比例（默认 0.02，1956章程上限2%）
  cadreSubsidyRate: number;       // 0.005..0.03 干部社务补贴占总工分比（>0.02触发红线警报！）
  buyResaleGrainJin: number;      // 动用现金向粮食局申购平价统销/返销粮（斤）
  auditChoice: 'thorough_check' | 'partial_writeoff' | 'cover_up';
}

export interface AutumnSettlementReport {
  netDistributableGrainJin: number;
  grainPerCapitaAvgJin: number;
  netDistributableYuan: number;
  workdayValueYuan: number;       // 单日工分分值（元/劳动日）
  cadreSubsidyViolation: boolean; // 是否突破 2% 社务工分红线
  cashShortfallYuan: number;      // 若现金不足兑付可能产生“分空户”
  weakCohortDaysAfter: number;    // 弱劳力户分配后可撑天数
  warnings: string[];
}

// ==================== 七、事件弹窗（地头会 / 饭场会 / 支委碰头会） ====================

export type MeetingVenue = 'field_meeting' | 'meal_meeting' | 'evening_committee' | 'red_document';

export type PoliticalClimateMode =
  | 'normal_construction' | 'leap_frenzy' | 'adjustment_recovery' | 'four_cleanups'
  | 'red_guard_storm' | 'lin_biao_shock' | 'criticize_tail' | 'national_mourning'
  | 'post_gang_turn' | 'reform_transition';
export type CadreStandingStatus = 'active' | 'self_review' | 'sidelined' | 'reinstated_revcom';
export interface PoliticalState {
  climate: PoliticalClimateMode;
  movementIntensity: number; // 0..100
  redGuardPresence: boolean;
  bigCharacterPosters: boolean;
  struggleStageActive: boolean;
  halfMastMourning: boolean;
  cadreStanding: CadreStandingStatus;
  tailCuttingStrict: boolean;
  sloganEfficiencyPenalty: number; // 0..0.25
  broadcastTicker: string;
}
export type FestivalType = 'spring_festival' | 'august_first' | 'mid_autumn_harvest' | 'national_day_cinema';
export type TimeOfDay = 'day' | 'dusk' | 'night';
export type FestivalVenue = 'square' | 'riverbank';
export interface ActiveFestivalState {
  eventId?: string;
  venue: FestivalVenue;
  timeOfDay: TimeOfDay;
  famineQuiet?: boolean;
  type: FestivalType;
  title: string;
  activeUntilSolarTermIndex: number;
  herderRelievedByCadre: boolean;
}
export interface DialogueBeat {
  speakerName: string;
  speakerRole: string;
  portrait?: string;
  text: string;
  mood?: 'normal' | 'happy' | 'angry' | 'sad' | 'shocked';
}

export interface EventChoiceEffect {
  movementIntensityDelta?: number;
  triggerFestival?: {
    type: FestivalType;
    title: string;
    venue?: FestivalVenue;
    timeOfDay?: TimeOfDay;
    herderRelievedByCadre?: boolean;
    famineQuiet?: boolean;
  };
  setPoliticalClimate?: PoliticalClimateMode;
  setCadreStanding?: CadreStandingStatus;
  setTailCuttingStrict?: boolean;
  grainDeltaJin?: number;
  cashDeltaYuan?: number;
  publicAccumulationDelta?: number;
  publicWelfareDelta?: number;
  trustDelta?: number;            // 干群信任度
  moraleDelta?: number;           // 集体积极性
  politicalRiskDelta?: number;    // 政治风险
  fatigueDelta?: number;
  literacyDelta?: number;
  granaryDurabilityDelta?: number;
  canalDurabilityDelta?: number;
  auditRiskDelta?: number;
  cadreCorruptionDelta?: number;
  useReserveLabor?: boolean;      // 是否启用机动工预备池一键顶上
  unlockEvidenceId?: string;      // 将新证据卡收入【支书档案袋】
  setFlag?: string;               // 写入剧情标记，影响后续与 1958 秋大会
  triggerTrialPlot?: boolean;
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;                   // 符合人物口吻的一两句具体执行说明（严禁剧透代价/收获/数值/解锁凭证）
  requiresReserveLabor?: boolean; // 需机动工预备池 ≥ 5% 才可一键激活
  requiresCashYuan?: number;
  requiresEvidenceId?: string;
  effect: EventChoiceEffect;
  outcomeText: string;            // 抉择后的执行反馈纪实
}

export interface EventOutcomeFeedback {
  timeOfDay?: TimeOfDay;
  eventId: string;
  eventTitle: string;
  choiceLabel: string;
  speakerName: string;
  speakerRole: string;
  portrait?: string;
  outcomeText: string;
  deltas: {
    grainDeltaJin?: number;
    cashDeltaYuan?: number;
    trustDelta?: number;
    moraleDelta?: number;
    fatigueDelta?: number;
    politicalRiskDelta?: number;
    canalDurabilityDelta?: number;
    granaryDurabilityDelta?: number;
  };
  unlockedEvidenceTitle?: string;
}

export interface GameEvent {
  dateLabel?: string;
  timeOfDay?: TimeOfDay;
  festivalVenue?: FestivalVenue;
  category?: 'politics' | 'daily' | 'festival' | 'farming';
  festivalType?: FestivalType;
  dialogueBeats?: DialogueBeat[];
  id: string;
  title: string;
  venue: MeetingVenue;
  triggerSolarTermIndex: number;  // 0..23 触发节气（24 为并社后会前事件）
  speakerName: string;
  speakerRole: string;
  portrait?: string;
  body: string[];                 // 分段正文
  choices: EventChoice[];
}

// ==================== 八、支书档案袋（4标签证据库）与《逆转裁判》式干部大会 ====================

export type EvidenceCategory =
  | 'ledger_stats'     // ① 实绩与账本统计表
  | 'infra_trial'      // ② 基建验收与试验田记录
  | 'people_voice'     // ③ 饭场/地头收集的社员真实故事与民情
  | 'policy_doc';      // ④ 随历史解锁的同期中央/省级政策原话

export interface EvidenceCard {
  id: string;                     // 如 'ev_a_land_ledger' .. 'ev_h_policy_docs'
  code: string;                   // 'A'..'H'
  title: string;
  category: EvidenceCategory;
  acquiredDate: string;
  holder: string;                 // 持有人/共同见证人
  earliestValidYear: number;      // 防时代穿越锁（如 1959 党内通信绝不在 1958 出现）
  summary: string;
  details: string[];              // 卡面具体数据与核验项（支持引擎动态注入本局实测数字）
  cannotProve: string;            // 史料边界：这张卡不能单独证明什么（体现严谨思辨）
  unlocked: boolean;
}

export interface DebateIntroLine {
  speakerName: string;
  speakerRole: string;
  portrait: string;
  mood: 'stern' | 'confident' | 'sweat' | 'neutral';
  text: string;
}

export interface DebatePressBeat {
  speaker: 'mo' | 'opponent' | 'crowd';
  name: string;
  text: string;
}

export interface DebateCounterChoice {
  id: string;
  label: string;          // 临场反击措辞（零剧透！绝不写“正确/破绽”标签）
  correct: boolean;
  responseLine: string;   // 对方听到此句后的即时反应或当场哑火
}

export interface DebateCounterAttack {
  opponentCounterLine: string;          // 第一击被戳穿后，对方恼羞成怒的“反咬一口/强词夺理”
  protagonistPrompt: string;            // 莫有成捕捉到的反击思路（白话、非剧透）
  validFollowupEvidenceIds?: string[];  // 可选：也可直接再拍补证压死
  rebuttalChoices: DebateCounterChoice[]; // 3 个临场应答选项（1 个直中要害 correct:true，2 个落入圈套或过软 correct:false）
  finalKnockoutLine: string;            // 彻底击破时的重锤定盘台词
  opponentBreakdownLine: string;        // 对方彻底理屈/汗颜/哑火的画面台词
  audienceCheer: string;                // 台下社员/代表轰然叫好或点头议论
}

export interface DebateTestimony {
  id: string;
  index: number;
  speakerName: string;
  speakerRole: string;
  portraitDefault: string;
  portraitPressed: string;
  portraitBroken: string;
  statement: string;              // 证言正文
  pressQuestion: string;          // 玩家点击【追问细节】时莫有成的发问
  pressResponse: string;          // 对方被追问后露出的破绽/补充证言
  pressRevealsHint: string;       // 追问后浮现的农学/账务破绽提示
  validEvidenceIds: string[];     // 可击中要害的证据卡 ID（支持多卡合理举证）
  rebuttalDialogue: {             // 拍对证据时的《逆转裁判》式反驳对白
    protagonistLine: string;
    opponentReaction: string;
    audienceReaction: string;
  };
  wrongEvidencePenalty: {
    opponentLine: string;         // 拍错被扣帽子（如“本位主义”“右倾保守”）
    authorityLoss: number;
    riskGain: number;
  };
  persuasionGain: number;         // 攻破此句推进的【上级信服度】
  broken: boolean;
  pressed: boolean;
  shoutText?: string;                    // 拍证呐喊特写，如 '慢着！' | '请看原账！' | '实据在此！' | '白纸黑字！' | '且慢！'
  requiresPressFirst?: boolean;          // 为 true 时必须先点【追问细节】逼出改口破绽才能拍证击破
  pressAmendsStatement?: {
    amendedStatement: string;            // 追问后被当场改写的新证言
    highlightPhrase: string;             // 新证言中最刺眼的矛盾短语（必须精确为 amendedStatement 的子串！）
  };
  pressDialogue?: DebatePressBeat[];     // 2–3 拍快节奏追问交锋对白（莫有成发难 → 对方支吾改口 → 台下骚动）
  counterAttack?: DebateCounterAttack;   // 二段“反咬一口 → 临场反击绝杀”高潮交锋
  counterStage?: 'none' | 'active' | 'cleared';
  crowdChatter?: {
    onStart: string;
    onPress: string;
    onHit: string;
    onMiss: string;
  };
}

export interface DebateFinalDecision {
  id: 'truthful_hold' | 'staged_reweigh' | 'partial_inflate' | 'unverified_defer';
  title: string;
  subtitle: string;
  immediateConsequence: string;
  longTermConsequence: string;
  persuasionRequired?: number;    // 某些折中/据实保批条选项需要较高信服度
  quotaAdjustmentRatio: number;   // 相对公社原始高指标的调整系数
  politicalRiskDelta: number;
  trustDelta: number;
  bonusFertilizerPermit: boolean;
  overQuotaWarning: boolean;
  epilogueSummary: string;
}

export interface DebateSessionState {
  venueStyle?: 'commune_hall' | 'brigade_office_redguard' | 'threshing_struggle' | 'county_site';
  introLines: DebateIntroLine[]
  finalDecisions: DebateFinalDecision[]
  debateKey:
    | 'debate_1958_leap'
    | 'debate_1959_canteen'
    | 'debate_1962_sixty'
    | 'debate_1964_sugarcane'
    | 'debate_1966_red_guard_office'
    | 'debate_1967_spring_plow'
    | 'debate_1968_seven_three'
    | 'debate_1971_lin_biao'
    | 'debate_1974_mechanization'
    | 'debate_1976_post_gang'
    | 'debate_1979_reform_road'
    | 'debate_1983_contract'
  minBrokenRequired: number
  id: string;
  title: string;
  dateLabel: string;              // "1958年9月22日"
  location: string;               // "红旗人民公社筹备大礼堂"
  stage: 'intro' | 'cross_exam' | 'final_sign' | 'completed';
  introStep: number;
  currentTestimonyIndex: number;
  persuasion: number;             // 0..100 上级信服度 / 批条进度
  authority: number;              // 0..100 会场威信（归零则大会决裂、政治风险暴涨）
  politicalRiskInMeeting: number; // 会场累积政治风险
  testimonies: DebateTestimony[];
  lastFeedback: {
    type: 'press' | 'hit' | 'miss' | null;
    title: string;
    lines: string[];
  };
  selectedDecisionId: DebateFinalDecision['id'] | null;
}

// ==================== 九、全五幕预留模块（干部滑坡、工业商店、并社交接、终章四刀） ====================

/** 干部作风滑坡 track：懒 -> 馋 -> 占 -> 贪 -> 变 */
export interface CadreCorruptionTrack {
  score: number;                  // 0..100
  stage: 'clean' | 'lazy' | 'greedy_food' | 'occupy' | 'embezzle' | 'degenerate';
  cadreFieldLaborDaysThisSeason: number; // 干部坚持下地劳动记录（“六勤”）
  lastSelfCriticismSeason: string | null;
}

/** 供销社 / 农机站双轨采购项（资金轨 + 计划批条轨 + 时代工业锁） */
export interface SupplyCatalogItem {
  id: string;
  name: string;
  category: 'tool' | 'fertilizer' | 'machinery' | 'grain_resale';
  unlockEra: IndustrialEraLock;
  unlockYear: number;
  priceYuan: number;
  requiresPermit: boolean;
  lockReason: string;             // 前期灰显标注的时代工业原因
  description: string;
}

/** 1958秋 并社转轨清册（确保粮、牛、田、债、未兑工分原数承接，不凭空生粮） */
export interface CommuneTransitionManifest {
  requisitionYuan?:number
  executed: boolean;
  transitionDate: string;         // "1958年9月15日"
  oldSealName: string;            // "桂北红旗高级农业生产合作社"
  newSealName: string;            // "红旗人民公社红旗生产大队"
  transferredGrainJin: number;
  transferredOxen: number;
  transferredCashYuan: number;
  transferredDebtYuan: number;
  unpaidWorkdaysCarried: number;
  disputedRequisitionItems: string[]; // 平调争议留存单据，绝不一键归零
}

/** 第五幕（1979–1983）终章体制转轨“四刀”与四维遗产预留结构 */
export interface TransitionDisposalState {
  welfareDirectives: {
    fiveGuarantee: 'household_levy' | 'stop_support' | null
    medicalStation: 'dissolve' | 'private_clinic' | null
    reservoirDredging: 'water_fee' | 'unmaintained' | null
  }
  finalAssemblyVote: 'split_household' | 'unified_collective' | null
  endingId?: Act5LegacyEndingId
  endingHeadline?: string
  endingChronicle?: string[]
  distributedYuan?: number
  soldIndustryLevel?: number
  soldHadTractors?: boolean
  soldHadElectricMill?: boolean
  activated: boolean;
  landSplitSigned: boolean;
  factoryDisposalChoice: 'sell_divide' | 'contract_director' | 'keep_collective' | null;
  welfareShutdownSigned: {
    fiveGuarantee: boolean;
    medicalStation: boolean;
    reservoirDredging: boolean;
  };
  finalAssemblyCompleted: boolean;
  legacyDimensions?: {
    landAndWater: number;
    industryAndMachinery: number;
    educationAndHealth: number;
    cohesionAndTrust: number;
  };
}

// ==================== 十、游戏全局状态与引擎 UI 阶段 ====================

export type GamePhase =
  | 'act5_disposal' | 'final_assembly_scene' | 'final_archive'
  | 'title'               // 复古档案封面开场
  | 'assembly'            // 季初：社员代表大会（三段式排工定盘）
  | 'season_running'      // 季中：沙盘自动推演（6个节气心跳）
  | 'festival_scene'
  | 'mourning_scene'
  | 'event_modal'         // 季中暂停：地头会/饭场会/支委碰头会/红头文件
  | 'autumn_ledger'       // 秋季末：草纸双红线集体大账本与分配
  | 'season_summary'      // 冬/春/夏季末：季度结账单与过渡
  | 'commune_transition'  // 1958年9月：并社交账旧章换新章
  | 'cadre_debate'        // 1958年9月22日：大跃进上级干部大会（《逆转裁判》举证）
  | 'mvp_epilogue'        // MVP 一周年成绩单与 1959 存档预览
  | 'game_over';          // 失败红线触发

export interface JournalEntry {
  id: string;
  dateLabel: string;
  solarTerm: string;
  category: 'farming' | 'accounting' | 'politics' | 'construction' | 'health' | 'evidence';
  text: string;
}

export interface GameOverReason {
  code: 'famine' | 'audit_collapse' | 'political_removal' | 'violence_chaos';
  title: string;
  detail: string;
}

export type CampaignChapterId = '1957_autumn'|'1957_winter'|'1958_spring'|'1958_summer'|'1958_autumn'
  |'1959_autumn'|'1962_spring'|'1963_winter'|'1964_autumn'|'1965_winter'|'1966_summer'|'1967_spring'
  |'1969_autumn'|'1972_summer'|'1976_autumn'|'1983_act5'
  |'1960_winter'|'1961_autumn'|'1966_autumn'|'1967_autumn'|'1968_summer'|'1971_autumn'|'1974_winter'|'1976_spring'|'1976_winter'|'1979_spring'|'1980_autumn'|'1981_autumn'|'1982_autumn'
export interface CampaignChapterDef {
  id: CampaignChapterId
  act: ActPhase
  title: string
  seasons: readonly (readonly [number, Season])[]
}
export type CanteenPolicy = 'inactive'|'open_feast'|'ration_ticket'|'melon_veg_sub'|'dissolved'
export type YieldReportMode = 'truthful'|'conceal_ration'
export type QuotaPatchId = 'trial_work'|'quality_inspection'|'democratic_pairing'|'streamline_admin'
export interface YouthState {
  arrived:boolean; count:number; integrationProgress:number; transformed:boolean
  assignedPosts:{school:boolean; clinic:boolean; accounting:boolean; workshop:boolean}
  directPromotionBacklash:boolean
}
export interface MachineryInventory {
  improvedPlows:number; waterwheels:number; dieselPumps:number; electricPumps:number; electricMill:boolean; threshers:number
  handTractors:number; mediumTractors:number; fertilizerStockTons:number; cementStockTons:number
  permits:{pump:number; electricMill:number; fertilizer:number; tractor:number; cement:number}
}
export interface FourCleanupsState {
  triggered:boolean; completed:boolean; selfCriticismHeld:boolean; verdictSummary:string; penaltiesApplied:string[]
}
export interface MassVerdictCase {
  embezzler:'repay'|'dismiss'; veteran_captain:'reinstate'|'dismiss'; clan_frameup:'exonerate'|'dismiss'
  antiViolenceEnforced:boolean
}
export interface HighYieldAgronomyState {
  lodgingRisk:boolean; lateGreenRisk:boolean; dwarfCultivarAdopted:boolean; baseFertilizerAdjusted:boolean
}
export type Act5LegacyEndingId = 'unified_township_enterprise'|'sturdy_water_migration'|'hollow_factory_privatized'|'fragmented_decline'

export interface GameState {
  timeOfDay: TimeOfDay;
  political?: PoliticalState;
  activeFestival?: ActiveFestivalState | null;
  activeMourning?: { eventId: string; dateLabel: string; title: string } | null;
  campaignChapterIndex:number
  yearCarryoverReport:{fromYear:number;toYear:number;yearsSkipped:number;summaryLines:string[];grainDelta:number;cashDelta:number;literacyDelta:number}|null
  canteenPolicy:CanteenPolicy
  privatePlotsRestored:boolean
  yieldReportMode:YieldReportMode
  quotaPatches:QuotaPatchId[]
  dazhaiCycle:DazhaiReviewCycle
  zhugeliangMeetingHeldThisSeason:boolean
  fourCleanups:FourCleanupsState
  massVerdictCompleted:boolean
  massVerdict?:MassVerdictCase
  youth:YouthState
  machinery:MachineryInventory
  highYield:HighYieldAgronomyState
  industrialBookValue:number
  materialBookValue:number
  fertilizerBookValue:number
  cementBookValue:number
  lastDistribution?:AutumnSettlementPlan
  // ---- 时间与宏阶段 ----
  act: ActPhase;
  orgEra: OrgEra;
  industrialEra: IndustrialEraLock;
  provinceTitle: ProvinceTitle;
  brigadeName: string;            // 1957秋："红旗高级农业生产合作社" -> 1958年9月："红旗人民公社·红旗生产大队"
  playerTitle: string;            // "农业社党支部书记" -> "生产大队党支部书记"
  year: number;
  season: Season;
  solarTermIndex: number;         // 连续节气序号，取模24得到农事历位置
  phase: GamePhase;
  speed: 0 | 1 | 2 | 3;           // 0=暂停, 1x/2x/3x
  solarTermProgressSec: number;   // 当前节气内已推进秒数

  // ---- 四大核心政治/社会指标 ----
  morale: number;                 // 0..100 集体积极性
  trust: number;                  // 0..100 干群信任度
  politicalRisk: number;          // 0..100 政治风险（100触发免职审查）
  consecutiveFamineSeasons: number; // 连续断粮季数（2季触发逃荒失败红线）

  // ---- 实体子系统状态 ----
  nodes: Record<MapNodeId, MapNodeState>;
  population: PopulationState;
  livestock: LivestockState;
  accounts: SevenAccountsState;
  granary: GranaryState;
  harvest: HarvestEstimateSummary;
  trialPlot: TrialPlotState;
  cadreTrack: CadreCorruptionTrack;
  communeTransition: CommuneTransitionManifest;
  disposalAct5: TransitionDisposalState;

  // ---- 交互与剧本状态 ----
  currentPlan: SeasonalLaborPlan;
  persuadedFactionsThisSeason: Array<'captain' | 'poor_peasant_women' | 'youth_tech'>;
  pendingAuditCase: AuditDiscrepancyCase | null;
  activeEvent: GameEvent | null;
  lastEventFeedback?: EventOutcomeFeedback | null;
  triggeredEventIds: string[];
  storyFlags: Record<string, boolean>;
  evidenceBag: EvidenceCard[];
  readRedHeaderDocIds: string[];
  debate: DebateSessionState | null;

  // ---- 季度结算与日志 ----
  lastSeasonReport: {
    fieldSum?:number
    seasonLabel: string;
    grainProducedJin: number;
    cashEarnedYuan: number;
    completedUpgrades: string[];
    highlights: string[];
  } | null;
  lastAutumnReport: AutumnSettlementReport | null;
  journal: JournalEntry[];
  gameOver: GameOverReason | null;

  // ---- 音频/UI 偏好 ----
  muted: boolean;
  /** 本季特殊天气视觉滤镜 */
  weatherState: 'clear' | 'spring_drought' | 'monsoon_rain' | 'typhoon_gust' | 'cold_dew_wind';
}
