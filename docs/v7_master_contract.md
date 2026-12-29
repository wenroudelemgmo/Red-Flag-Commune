# 《红旗公社：生产大队》V7 全局技术与叙事契约（Master Contract）

本文件为总指挥、内置浏览器 Dots、本地反重力子代理与本地 Codex CLI 共同遵守的唯一接口契约。

## 1. 扩展时间线（26 个可玩季节，19 个章节，严格对齐史实年份）
| # | Chapter ID | Act | 标题 | 可玩季节 | 核心历史与政治节点 |
|---|---|---|---|---|---|
| 0 | `1957_autumn` | 1 | 秋收核账 | `[1957,'autumn']` | 高级社起步、日常对话、晒坪争场 |
| 1 | `1957_winter` | 1 | 冬修与春节 | `[1957,'winter']` | 农村社会主义大辩论、春节俱乐部联欢（干部顶班给饲养员放假） |
| 2 | `1958_spring` | 1 | 配对试种 | `[1958,'spring']` | 广西僮族自治区成立、春旱考渠、20亩试验田 |
| 3 | `1958_summer` | 1 | 双抢与八一 | `[1958,'summer']` | 双抢保卫战、八一建军节民兵与慰问 |
| 4 | `1958_autumn` | 1 | 旧章换新章 | `[1958,'autumn']` | 大炼钢铁平调铁锅风声、并社建公社、辩论 #1 `debate_1958_leap` |
| 5 | `1959_autumn` | 1 | 食堂与反右倾 | `[1959,'summer'], [1959,'autumn']` | 公共食堂、《党内通信》、庐山反右倾高压、辩论 #2 `debate_1959_canteen` |
| 6 | `1960_winter` | 1 | 十二条抗荒 | `[1960,'winter']` | **NEW**: 1960.11《十二条》紧急指示、代食品抗荒、艰苦春节守牛棚 |
| 7 | `1962_spring` | 1 | 退赔到队 | `[1962,'spring']` | 《农业六十条》核算下放到队、自愿散食堂、辩论 #3 `debate_1962_sixty` |
| 8 | `1963_winter` | 2 | 冬修评工 | `[1963,'winter']` | 队为基础冬修、劝学复课、新春联欢 |
| 9 | `1964_autumn` | 2 | 通电与蔗田 | `[1964,'spring'], [1964,'autumn']` | 首批农电排灌、保蔗护桐辩论 #4 `debate_1964_sugarcane` |
| 10 | `1965_winter` | 2 | 开门清账 | `[1965,'winter']` | 改称广西壮族自治区、“四清”工作组四桌核账 |
| 11 | `1966_summer` | 3 | 风雨欲来 | `[1966,'summer']` | 文革前奏：村校标语、政治工分、双抢护农时、八一民兵 |
| 12 | `1966_autumn` | 3 | 红卫兵进村 | `[1966,'autumn']` | **NEW**: 破四旧祠堂风波、65式军装红袖章红卫兵串连贴大字报、办公室对质辩论 #5 `debate_1966_red_guard_office` |
| 13 | `1967_spring` | 3 | 批斗与复工 | `[1967,'spring']` | 中央二月春耕信、晒谷场批斗/评议大会辩论 #6 `debate_1967_spring_plow`、三案裁断 |
| 14 | `1969_autumn` | 3 | 三同与作坊 | `[1968,'winter'], [1969,'autumn']` | 合作医疗、革委会、知青下乡三同、初代修配坊、中秋团圆 |
| 15 | `1971_autumn` | 4 | 铁牛与九一三 | `[1971,'spring'], [1971,'autumn'], [1972,'summer']` | **EXPANDED**: 1971春五小工业与铁牛进谷；**1971秋林彪九一三外逃密件逐级传达与批林整风震动**；1972夏学大寨与防倒伏 |
| 16 | `1974_winter` | 4 | 批林与亮灯 | `[1974,'winter']` | 批林批孔政治夜校、“割资本主义尾巴”博弈、农机化现场会辩论 #7 `debate_1974_mechanization`、小水电亮灯与露天电影春节 |
| 17 | `1976_autumn` | 4 | 巨星陨落与转折 | `[1976,'autumn'], [1976,'winter']` | **EXPANDED**: **1976.09.09 毛泽东逝世（降半旗、哀乐、晒谷场追悼大会）**；**1976.10 粉碎“四人帮”欢庆**；1976冬考工整顿与迎春 |
| 18 | `1983_act5` | 5 | 风向已变 | `[1979,'spring'], [1983,'spring']` | 十一届三中全会夏粮提价、包产风声、分田丈量、辩论 #8 `debate_1983_contract` + 终章四刀 |

## 2. 新增核心类型契约（将在 `src/engine/types.ts` 中落地）

```ts
export type PoliticalClimateMode =
  | 'normal_construction'
  | 'leap_frenzy'
  | 'adjustment_recovery'
  | 'four_cleanups'
  | 'red_guard_storm'
  | 'lin_biao_shock'
  | 'criticize_tail'
  | 'national_mourning'
  | 'post_gang_turn'
  | 'reform_transition';

export type CadreStandingStatus = 'active' | 'self_review' | 'sidelined' | 'reinstated_revcom';

export interface PoliticalState {
  climate: PoliticalClimateMode;
  movementIntensity: number;        // 0..100
  redGuardPresence: boolean;        // 沙盘显示穿65式军装红袖章红卫兵巡查/贴大字报/围办公室
  bigCharacterPosters: boolean;     // 沙盘大队部/村校墙面贴大字报与标语牌
  struggleStageActive: boolean;     // 晒谷场架设群众大会/批斗大会木讲台
  halfMastMourning: boolean;        // 1976.9 降半旗 + 冷灰哀悼氛围 + 晒谷场追悼人群
  cadreStanding: CadreStandingStatus;
  tailCuttingStrict: boolean;       // 1974冬是否执行“割资本主义尾巴”
  sloganEfficiencyPenalty: number;  // 0..0.25（九一三后空喊政治口号动员打折）
  broadcastTicker: string;          // 沙盘高音喇叭实时广播词
}

export type FestivalType =
  | 'spring_festival'
  | 'august_first'
  | 'mid_autumn_harvest'
  | 'national_day_cinema';

export interface ActiveFestivalState {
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
```

`GameEvent` 扩展字段（全部可选，100% 向后兼容旧事件）：
- `category?: 'politics' | 'daily' | 'festival' | 'farming'`
- `festivalType?: FestivalType`
- `dialogueBeats?: DialogueBeat[]`（多角色往来对话拍，星露谷大对话框逐拍切换立绘播放）

`EventChoiceEffect` 扩展字段（全部可选）：
- `movementIntensityDelta?: number`
- `triggerFestival?: { type: FestivalType; title: string; herderRelievedByCadre?: boolean }`
- `setPoliticalClimate?: PoliticalClimateMode`
- `setCadreStanding?: CadreStandingStatus`
- `setTailCuttingStrict?: boolean`

`DebateSessionState['debateKey']` 新增：
- `'debate_1966_red_guard_office'`（第 5 场高压交锋：1966 年秋 · 红卫兵闯大队办公室拍桌对质）

`DebateSessionState` 新增可选风格字段：
- `venueStyle?: 'commune_hall' | 'brigade_office_redguard' | 'threshing_struggle' | 'county_site'`

## 3. 新增人物立绘与精灵图路径约定（由 Dots 生成至 `public/assets/`）
- 新立绘（`public/assets/portraits/`，`384×384`）：
  - `/assets/portraits/red_guard_leader.png`（红卫兵代表·赵卫东，凌厉施压）
  - `/assets/portraits/red_guard_leader_sweat.png`（红卫兵代表·赵卫东，被铁账反驳词穷流汗）
  - `/assets/portraits/mo_youcheng_stern.png`（莫有成拍案据理力争特写）
  - `/assets/portraits/barefoot_doctor_lian.png`（赤脚医生·梁春莲）
  - `/assets/portraits/herdboy_xiaohe.png`（放牛娃·阿禾）
- 新精灵图（`public/assets/pixel_v7/`）：
  - `sprites/farmer_work_hoe_s64.png` (256×192, 4×3)
  - `sprites/woman_work_farm_s64.png` (256×192, 4×3)
  - `sprites/builder_work_site_s64.png` (256×192, 4×3)
  - `sprites/villager_idle_gather_s64.png` (256×192, 4×3)
  - `sprites/herdboy_grazing_s64.png` (256×128, 4×2)
  - `sprites/red_guard_s64.png` (512×192, 8×3)
  - `sprites/water_buffalo_pasture_s64.png` (384×192, 4×2)
  - `sprites/buffalo_plow_team_s64.png` (512×192, 4×2)
  - `sprites/hand_tractor_trailer_s64.png` (512×144, 4×2)
  - `animals/animal_dog_v7_s48.png` (192×144, 4×3)
  - `buildings/canal_distribution_basin_v7.png` (240×170)
  - `buildings/cattle_shed_v7.png` (260×200)
  - `props/terrace_drop_sluice_v7.png` (256×96, 4×1)
  - `props/paddy_bund_details_v7.png` (256×128, 4×2)
  - `props/era_political_festival_v7.png` (256×192, 4×3)

## 4. 节气触发排期防冲突表（`triggerSolarTermIndex` = `getSolarTermForYearSeason(year, season, step).index`）
注意：`step` 取值 `0..5`（每季 6 个节气）。**同一年同一季同一 step 最多放 1 个主事件**（或者引擎支持同一季多事件错开 `step 0, 1, 2, 3, 4, 5` 互不碰撞！）。
已有事件占用的 `(year, season, step)` 如下，新事件务必填入空闲 `step`（或替代过于温吞的旧 1976 秋事件）：
- `1957 autumn`: 已有 step `4, 5` → 空闲 `2, 3`（白露/秋分）
- `1957 winter`: 已有 step `1, 3` → 空闲 `0, 2, 4, 5`（**step 4/5 放春节俱乐部联欢！**）
- `1958 spring`: 已有 step `2, 5` → 空闲 `0, 1, 3, 4`
- `1958 summer`: 已有 step `1, 3, 4, 5` → 空闲 `0, 2`（**step 2 夏至/八一前放日常/民兵慰问**）
- `1958 autumn`: 已有 step `2(并社前事件), 3(立社后)` → 空闲 `0, 1`（**step 1 放大炼钢铁平调铁锅风声！**）
- `1959 summer`: 已有 step `1, 3` → 空闲 `0, 2, 4, 5`
- `1959 autumn`: 已有 step `1, 3` → 空闲 `0, 2, 4`（**step 2 放庐山反右倾高压风声！**）
- `1960 winter`（NEW）: 全部 `0..5` 空闲 → **step 1 十二条紧急纠偏与代食品、step 3 荒年放牛娃与老牛、step 5 荒年春节干部顶班守牛棚**
- `1962 spring`: 已有 step `0, 2, 4` → 空闲 `1, 3, 5`（放日常烟火对话）
- `1963 winter`: 已有 step `2, 4` → 空闲 `0, 1, 3, 5`（**step 5 放 1964 春节村校与俱乐部长夜联欢**）
- `1964 spring`: 已有 step `2, 4` → 空闲 `0, 1, 3, 5`
- `1964 autumn`: 已有 step `1, 3` → 空闲 `0, 2, 4, 5`（放中秋/日常对话）
- `1965 winter`: 已有 step `0, 2, 4` → 空闲 `1, 3, 5`
- `1966 summer`: 已有 step `1, 2, 4` → 空闲 `0, 3, 5`（**step 5 放八一建军节与文革前夜大字报风声**）
- `1966 autumn`（NEW）: 全部 `0..5` 空闲 → **step 1 破四旧冲击老祠堂与族谱、step 3 穿65式军装红袖章红卫兵大串联进村贴大字报、step 5 触发《逆转裁判》式高压对质 `debate_1966_red_guard_office`！**
- `1967 spring`: 已有 step `1, 3` → 空闲 `0, 2, 4`（**step 2 放晒谷场批斗会前夜两派对峙与民兵护人**）
- `1968 winter`: 已有 step `1, 4` → 空闲 `0, 2, 3, 5`（**step 0 放公社革委会成立与大队结合班子、step 5 放知青头一回在桂北过春节**）
- `1969 autumn`: 已有 step `1, 3` → 空闲 `0, 2, 4, 5`（放日常对话与中秋联欢）
- `1971 spring`: 已有 step `2, 4` → 空闲 `0, 1, 3, 5`
- `1971 autumn`（NEW）: 全部 `0..5` 空闲 → **step 2 九一三事件密件逐级传达（中发57/60号，党支部灯下震动）、step 4 社员大会公开传达与思想动荡（“批林整风”）、step 5 寒露晒坪秋收老农夜话**
- `1972 summer`: 已有 step `1, 3` → 空闲 `0, 2, 4, 5`（放放牛娃阿禾与赤脚医生日常）
- `1974 winter`: 已有 step `1, 4`（注意 step 3 触发 `debate_1974_mechanization`）→ 空闲 `0, 2, 5`（**step 0 放批林批孔政治夜校与“割资本主义尾巴”自留地副业拉锯、step 5 放亮灯后第一个红火春节露天电影！**）
- `1976 autumn`: 原有 step `0, 2, 4`（把原有的 `进厂便条`、`开闸时辰` 顺移至 `1976 winter`！腾出 `1976 autumn` 的核心历史节气！）→ **`step 0` 立秋碗底白米日常、`step 2`（白露 1976年9月8-9日）毛泽东逝世特大哀报与晒谷场降半旗追悼大会、`step 4`（寒露）哀思之后的路线迷茫与社员私语、`step 5`（霜降 1976年10月23日）粉碎“四人帮”急电传村、全村敲锣欢庆！**
- `1976 winter`（NEW）: 全部 `0..5` 空闲 → **step 1 进厂考工与杜绝后门（衔接后文革整顿）、step 3 枯水期发电与灌田错峰、step 5 1977 新春大队俱乐部欢庆锣鼓**
- `1979 spring`: 已有 step `2, 4` → 空闲 `0, 1, 3, 5`
- `1983 spring`: 已有 step `1, 3` → 空闲 `0, 2, 4`（放告别集体前的温情日常对话）

## 5. 新增档案袋证据卡 ID（供 1966 红卫兵办公室对质与后续大会使用）
- `'twelve_articles'`（1960.11.03《十二条》紧急指示信）
- `'lin_biao_briefing'`（1971.09–10 中发〔1971〕57/60/68 号传达记录）
- `'mourning_edict'`（1976.09.09《告全党全军全国各族人民书》与大队追悼纪要）
- 1966 年秋红卫兵办公室对质可用已有 + 当期解锁证据：`sixteen`（1966.08.08《十六条》）、`audit`（1965冬四清结案簿）、`ev_c_weigh_slips`、`ev_g_three_households`、`ev_a_land_ledger`、`sixty`！
