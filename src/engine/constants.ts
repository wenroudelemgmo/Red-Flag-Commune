/**
 * 《红旗公社：生产大队》可配置核心数值常量与史实口径标注
 * 所有标注 [设] 的参数均为依据 docs/historical_research.md 透明校准的游戏数值，
 * 非冒充某县 1957 实测档；历史法定参数已注明出处。
 */

import type { CropFocus, MapNodeId } from './types';

/** 可配置节气流速：1倍速下每个节气的现实秒数（默认 30 秒） */
export const SECONDS_PER_SOLAR_TERM = 30;

/** 每年 4 季 × 6 节气 = 24 节气；1957秋开局为白露（index 2，距晚稻入仓 4 个节气 / 约 60 天） */
export const SOLAR_TERMS_PER_SEASON = 6;
export const TOTAL_MVP_SOLAR_TERMS = 24;
export const OPENING_SOLAR_TERM_INDEX = 2;

/** 1957秋开局严格平账基准：公积金800 + 公益金300 + 生产费基金1,500 + 待分配现金0 = 2,600元 */
export const OPENING_CASH_FUNDS = {
  publicAccumulationYuan: 800,
  publicWelfareYuan: 300,
  productionFeeFundYuan: 1500,
  pendingDistributionCashYuan: 0,
  totalCashYuan: 2600,
} as const;

/** 1957秋（白露）开局粮食基准：可用口粮 210,000 斤（约可撑 76 天）、储备粮 0、种饲专粮 28,000 斤 */
export const OPENING_GRAIN_STOCK = {
  edibleGrainJin: 210000,
  seedGrainJin: 20000,
  fodderGrainJin: 8000,
  collectiveReserveJin: 0,
  dailyGrainBasePerCapitaJin: 1.15, // 全队 2,400 人日均耗粮约 2,760 斤，每节气（15天）约 41,400 斤
} as const;

/** 1956年《高级农业生产合作社示范章程》第58条：代表大会须全体代表 2/3 通过 */
export const ASSEMBLY_TOTAL_SEATS = 21;
export const ASSEMBLY_SUPERMAJORITY_REQUIRED = 14; // ceil(21 * 2 / 3)

/** 10 工分 = 1 劳动日（《核算》与临桂池头社史料） */
export const WORKPOINTS_PER_LABOR_DAY = 10;

/** 干部社务补贴劳动日红线：严格 ≤ 2%（x / (base + x) <= 0.02） */
export const CADRE_SUBSIDY_MAX_RATIO = 0.02;

/** 1956年章程第43条：高级社开局公益金默认上限 2%，公积金一般 ≤ 8%（建议 3%-5%） */
export const COOP_1956_MAX_WELFARE_RATE = 0.02;
export const COOP_1956_MAX_ACCUMULATION_RATE = 0.08;

/** 标准干谷安全含水率（IRRI 与仓储基准） */
export const STANDARD_DRY_MOISTURE = 0.14;

/** [研/设] 广西参考折价（元/市斤）：平乐 1957 稻谷 0.06 元/斤，鲜甘蔗 0.014 元/斤，玉米/杂粮 0.055 元/斤 */
export const REFERENCE_PRICES_YUAN_PER_JIN = {
  rice: 0.06,
  corn_mixed: 0.055,
  sugarcane_fresh: 0.014,
  resale_grain_buy: 0.068, // 跨区平价统销/返销购粮含运费参考成本（平乐调粮案例）
  oxen_valuation: 160,     // 每头耕牛固定财产参考折价（岑溪红星社 280元买两头牛≈140-160元/头）
} as const;

/** [研/设] 每亩单季种子粮标准（参考 1962 昭平裕益大队调查：水田两熟全年30斤=15斤/亩季，玉米5斤/亩） */
export const SEED_JIN_PER_SOWN_MU: Record<CropFocus, number> = {
  double_rice: 15,
  single_rice_corn: 10,
  corn_sweetpotato: 5,
  cash_sugarcane: 0,
};

/** [设] 各队基准单季每亩产量参考（斤/亩·季，14%折干原粮或鲜蔗，受水利/地力/天气/劳力完成率动态调制） */
export const BASE_SEASONAL_YIELD_PER_MU: Record<
  'team1_valley' | 'team2_slope' | 'team3_terrace' | 'team4_forestry',
  {
    autumnGrainJin: number;
    summerGrainJin: number;
    autumnCashYuanPerMu: number;
    summerCashYuanPerMu: number;
    winterSidelineYuanPerMu: number;
  }
> = {
  // 一队河谷近田 600亩：双季稻主力，单季基准 ~295 斤/亩（双季 ~590 斤/亩）
  team1_valley: {
    autumnGrainJin: 295,
    summerGrainJin: 290,
    autumnCashYuanPerMu: 0.6,
    summerCashYuanPerMu: 0.4,
    winterSidelineYuanPerMu: 0.5,
  },
  // 二队丘陵缓坡 800亩：受水渠与山塘木桶限制，单季基准 ~220 斤/亩（含杂粮套种折粮）
  team2_slope: {
    autumnGrainJin: 225,
    summerGrainJin: 210,
    autumnCashYuanPerMu: 0.8,
    summerCashYuanPerMu: 0.6,
    winterSidelineYuanPerMu: 0.7,
  },
  // 三队高坡三跑田 900亩：玉米+红薯/木薯折原粮，基准 ~135 斤/亩·季（改水平梯田后显著止损稳产）
  team3_terrace: {
    autumnGrainJin: 140,
    summerGrainJin: 115,
    autumnCashYuanPerMu: 0.5,
    summerCashYuanPerMu: 0.4,
    winterSidelineYuanPerMu: 0.6,
  },
  // 四队山坳林坡 700亩：甘蔗+油桐+八角核心现金来源（350亩蔗+200亩桐+150亩八角，兼零星薯粮）
  team4_forestry: {
    autumnGrainJin: 25,
    summerGrainJin: 20,
    autumnCashYuanPerMu: 28.5, // 秋末冬初甘蔗开榨 + 八角/桐籽交售现金主力
    summerCashYuanPerMu: 6.5,  // 山货/林副业现款
    winterSidelineYuanPerMu: 11.0, // 冬季榨糖/桐籽加工与副业收入
  },
};

/** 粮仓主仓与晒坪参考容量（对应 docs/historical_research.md 证据卡 D） */
export const GRANARY_CAPACITY_BY_LEVEL: Record<number, { capJin: number; dryingDailyJin: number }> = {
  1: { capJin: 97200, dryingDailyJin: 1920 },  // 60㎡×1.5m×0.54t/m³=97,200斤；120㎡晒坪
  2: { capJin: 210000, dryingDailyJin: 3840 }, // 砖瓦防潮粮仓与扩建晒场
  3: { capJin: 360000, dryingDailyJin: 6400 },
};

/** 节点初始坐标与类别常量 */
export const NODE_IDS: MapNodeId[] = [
  'team1_valley',
  'team2_slope',
  'team3_terrace',
  'team4_forestry',
  'water_reservoir',
  'water_canal',
  'hq_granary',
  'slot_education',
  'slot_medical',
  'slot_industry',
  'slot_militia',
];
