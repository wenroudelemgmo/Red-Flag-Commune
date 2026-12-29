# 《红旗公社：生产大队》V8 全局逻辑自洽与时代演进总契约（Master Contract）

本文件是 V8 升级的**唯一权威接口与美术规格契约**，供 `/swarm` 全体子技能体、内置浏览器 **ChatGPT Dots**（结合 `nb3-pixel-craft` 四大技能）以及本地 **Codex CLI**（`C:\Users\Administrator\.codex\plugins\.plugin-appserver\codex.exe`）共同遵守，严禁跨边界改文件，严禁擅自更改路径、帧网格或导出签名。

---

## 一、文件独占边界（零冲突硬约束）

任何子技能体（及其调用的 `codex.exe`）**只能修改自己名下的文件**，绝对禁止触碰其他成员的文件：

1. **`dot-art`（全量美术生成与 NB3 像素管线质检）**
   - **独占写入**：`public/assets/portraits/**`（仅新增/更新 V8 立绘）、`public/assets/pixel_v8/**`、`public/assets/scenes/**`、`public/assets/ui/supply_icons_v8.png`、`work_v8/**`
   - **严禁触碰**：`src/**`、`package.json`
2. **`hydraulics-map`（沙盘水系重构、多层像素裁剪水、雨天晒坪、田埂清理与时代场景布景）**
   - **独占写入**：`src/pixel/isoWorld.ts`、`src/pixel/ground.ts`、`src/pixel/water.ts`、`src/pixel/isoRenderer.ts`
   - **严禁触碰**：`src/pixel/{isoEntities,isoSprites,spriteDimensions,verifySpatial}.ts`、`src/components/**`、`src/data/**`、`src/engine/**`、`src/store/**`
3. **`entity-wardrobe`（小人寻路防发呆、耕牛/水牛接地、四季/雨天/政治时代小人服饰动态切换与空间校验）**
   - **独占写入**：`src/pixel/isoEntities.ts`、`src/pixel/isoSprites.ts`、`src/pixel/spriteDimensions.ts`、`src/pixel/verifySpatial.ts`
   - **严禁触碰**：`src/pixel/{isoWorld,ground,water,isoRenderer}.ts`、`src/components/**`、`src/data/**`、`src/engine/**`、`src/store/**`
4. **`story-era-data`（1957白露群像自我介绍序章、时代/年龄/情绪立绘解析器、季节天气感知广播与场景映射器）**
   - **独占写入**：`src/data/index.ts`、`src/data/characters.ts`、`src/data/tutorial.ts`、`src/data/v7DailyAndFestivalEvents.ts`、`src/data/events.ts`、`src/data/eventsActs2to5.ts`、`src/data/v7PoliticalEvents.ts`、`src/data/debate1958.ts`、`src/data/debate1966RedGuard.ts`、`src/data/debatesAllActs.ts`、`src/data/act5Archive.ts`、`src/engine/campaignTimeline.ts`
   - **严禁触碰**：`src/components/**`、`src/store/**`、`src/pixel/**`、`src/engine/types.ts`、`src/engine/simulation.ts`
5. **`modal-scene-ui`（1958干部大会死锁根治、弹窗互斥状态机、序章触发与全弹窗舞台/事件/结局/供销图标实景接入）**
   - **独占写入**：`src/App.tsx`、`src/store/gameStore.ts`、`src/components/TutorialOverlay.tsx`、`src/components/EventModal.tsx`、`src/components/RedHeaderDocModal.tsx`、`src/components/CadreDebateModal.tsx`、`src/components/CommuneTransitionModal.tsx`、`src/components/SeasonSummaryAndEpilogue.tsx`、`src/components/Act5DisposalModal.tsx`、`src/components/FinalArchiveScreen.tsx`、`src/components/SupplyCatalogModal.tsx`、`src/components/AssemblyModal.tsx`、`src/components/EraPoliciesModal.tsx`、`src/components/ChalkboardHeader.tsx`、`src/village.css`
   - **严禁触碰**：`src/data/**`、`src/engine/**`、`src/pixel/**`
6. **`qa-verifier`（多轮代码审查、账平模拟与浏览器实机跨时代截图验收）**
   - **只读审查**：不直接改 `src/**`，发现任何缺陷在看板定位到 `文件:行号` 并 `@` 对应作者立即修复，直至全绿。

---

## 二、全量新增美术资产精确规格表（P0 + P1 + P2 全补齐）

> **美术铁律（NB3 四大技能规范）**：
> 1. 必须由真实图像大模型生图 + 像素网格无损提取，**严禁使用 PIL/Canvas 几何图形代码手画假像素图**。
> 2. 所有沙盘透明精灵四角 `alpha = 0`、**半透明边缘像素 `= 0`**（仅纯透明 0 或纯不透明 255）、**洋红/绿幕残留 `= 0`**、**纯黑 `#000000` 轮廓 `= 0`**（统一采用深暖棕紫描边，左上受光，与 `public/assets/pixel_v5`、`v6`、`v7` 完全同风）。
> 3. **所有图片中严禁出现任何可读汉字、英文字母或伪文字乱码**（横幅、大字报、公告牌一律用纯粹的年代色彩块面与笔触肌理表达，文字全由前端 UI 渲染）。

### A. 人物立绘补完与时代/年龄/情绪差分（`public/assets/portraits/`，`384×384` PNG，复古连环画套色木刻像素风，对齐 `mo_youcheng.png`）
1. **4 位缺失核心干部（彻底消除多人共用同一张脸）**：
   - `wei_shugen.png`：一队队长**韦树根**（39岁，精悍黝黑河谷稻作把式，短发粗布开襟短褂、肩搭汗巾）
   - `lu_guilan.png`：二队女队长**陆桂兰**（34岁，泼辣干练桂北农村女队长，利落束发、青蓝斜襟布衫）
   - `meng_qingyun.png`：四队队长**蒙庆云**（37岁，精明沉稳山坳林坡当家人，竹篾帽挂背、深褐粗布褂）
   - `luo_anhe.png`：出纳员**罗安和**（45岁，谨慎认单不认人的社队出纳，洗白旧灰布中山装、手按铁皮钱匣锁扣）
2. **大会交锋对手情绪差分（解决辩论三态无变化）**：
   - `zhou_workteam_stern.png`：县工作组长**周振华**（严肃查账质询态）
   - `zhou_workteam_nod.png`：县工作组长**周振华**（核清铁账颔首认可态）
   - `county_secretary_stern.png`：县委书记**赵建国**（凝眉严厉发问态）
   - `county_secretary_nod.png`：县委书记**赵建国**（舒眉欣慰赞许态）
   - `pan_shoushan_angry.png`：三队队长**潘寿山**（1967春耕大会青筋暴起激愤申辩态）
3. **跨时代服饰与 26 年年龄演进立绘（1957 → 1966–1976 → 1979–1983）**：
   - `ahe_youth.png`：**阿禾**（18–28岁，1963–1973 年轻放牛/农电后生，精神短发、青布青年装）
   - `ahe_adult.png`：**大阿禾**（29–37岁，1974–1983 大队手扶拖拉机农机手，深蓝工装外套、脖挂白毛巾）
   - `mo_youcheng_1966.png`：**莫有成**（45–55岁，1966–1976 文革风浪期深灰旧干部装，鬓角初见风霜、神情刚毅沉着）
   - `qin_guoxing_activist.png`：**覃国兴**（30–38岁，1966–1978 大队农技与修配组长，深蓝劳动布工装、胸袋插钢笔与卡尺）
   - `chen_zhiqing_mature.png`：**陈文静**（26–34岁，1974–1983 扎根山村的知青农中教员/会计，素雅蓝灰衬衫短发知性态；1968–1973 初下乡期使用现有绿装 `chen_zhiqing.png`）
   - `mo_youcheng_elder.png`：**莫有成**（62岁，1979–1983 终章两鬓斑白、目光温和坚定的老支书，80年代初深蓝中山装）
   - `liang_fusheng_elder.png`：**梁福生**（68岁，1979–1983 短白发、古铜皱纹却硬朗的老大队长）
   - `qin_dequan_elder.png`：**覃德全**（80岁，1979–1983 银须圆框老花镜老会计）
   - `mo_xiuying_elder.png`：**莫秀英**（56岁，1979–1983 双鬓银丝、温厚端庄的老妇女队长）
   - `huang_aman_elder.png`：**黄阿满**（86岁，1979–1983 白发苍苍青布头巾百岁气度老贫农）

### B. 沙盘 2:1 等距精灵与时代四季组件（`public/assets/pixel_v8/`）
1. `sprites/buffalo_plow_team_v8_s64.png`（`512×192`，`4列 × 2行`，单格 `128×96`，统一接地线 `foot = 82`）：
   - **第 0 行（水平朝东向右耕作，4 帧循环）**：戴斗笠赤脚农夫在左扶木犁、套轭水牛在右奋力前拉，**整体严格沿水平东西田垄方向站立（绝非 30° 陡斜角！）**，农夫双脚、犁铧底尖与水牛支撑蹄全部扎实落在同一水平接地带 `y = 80..82`，帧间支撑蹄垂直抖动 `<= 1px`，犁尖与牛蹄下带湿润深褐翻泥块；
   - **第 1 行（水平朝西向左耕作，4 帧循环）**：朝左对称受光校正版（农夫在右、水牛在左，同样 `foot = 82`）。
2. `sprites/carrier_work_v8_s64.png`（`256×192`，`4列 × 3行`，单格 `64×64`，`foot = 58`）：
   - 第 0 行：挑夫弯腰装卸粮袋/竹筐（4 帧）；第 1 行：扶扁担擦汗歇气微动（4 帧）；第 2 行：水渠/工地搬运青石块（4 帧）。
3. `sprites/villager_winter_male_s64.png`（`512×128`，`8列 × 2行`，单格 `64×64`，`foot = 58`）：
   - 桂北冬季深蓝/灰褐厚棉袄男社员 8 帧行走（第 0 行正面/东南向，第 1 行背面/西北向——**背面严禁画眼睛五官**）。
4. `sprites/villager_winter_female_s64.png`（`512×128`，`8列 × 2行`，单格 `64×64`，`foot = 58`）：
   - 桂北冬季暗红褐/青蓝厚棉袄围巾女社员 8 帧行走（第 0 行正面，第 1 行背面无五官）。
5. `sprites/villager_rain_cape_s64.png`（`512×128`，`8列 × 2行`，单格 `64×64`，`foot = 58`）：
   - 棕榈蓑衣 + 宽檐竹斗笠巡渠抢险社员 8 帧行走（第 0 行正面，第 1 行背面无五官）。
6. `sprites/villager_zhiqing_s64.png`（`256×192`，`4列 × 3行`，单格 `64×64`，`foot = 58`）：
   - 1968–1978 下乡知青（草绿/青年蓝上装 + 帆布挎包）：第 0 行田间挥锄劳作（4 帧）；第 1 行持记录簿教学/丈量（4 帧）；第 2 行修配农机拧扳手（4 帧）。
7. `sprites/villager_mourning_s64.png`（`256×64`，`4列 × 1行`，单格 `64×64`，`foot = 58`）：
   - 4 个独立肃立低头默哀社员姿态（老农、男社员、女社员、干部），素色深蓝灰衣袖均佩**黑色孝纱袖章与胸前小白花**（专用于 1976 年 9 月降半旗追悼）。
8. `props/drying_mats_v8.png`（`512×128`，`4列 × 2行`，单格 `128×64`）：
   - 第 0 行（晴天秋晒）：4 款 2:1 等距竹篾大晒席，铺满金黄稻谷垄纹，边角配竹扒、簸箕；
   - 第 1 行（雨天抢收苫盖）：4 款 **紧急卷拢捆扎的竹晒席 + 盖严桐油篷布/蓑草苫席并用青石压角的谷垛**（完全无裸露淋雨散粮！）。
9. `props/power_pole_v8.png`（`128×160`，`2列 × 1行`，单格 `64×160`，`foot = 152`）：
   - 第 0 列：乡村杉木/水泥农电杆（带横担与白瓷瓶绝缘子）；第 1 列：带铸铁灯罩白炽路灯与铁皮喇叭的村口电杆。
10. `props/era_noticeboards_v8.png`（`256×128`，`4列 × 2行`，单格 `64×64`，`foot = 60`）：
    - 第 0 行：`col 0` = 1957 合作社木框黑板报架（无文字色块粉笔迹）、`col 1` = 1958 大跃进红旗擂台架与矿石筐、`col 2` = 1962 队为基础工分木牌架、`col 3` = 1964 农电砖砌配电闸房；
    - 第 1 行：`col 0` = 1971 农机修配油桶与铁齿轮架、`col 1` = 1979 刷白灰覆盖旧标语的新式村务栏、`col 2` = 1983 分田丈量红白测杆与绳盘架、`col 3` = 1983 青石田界桩与竹签筐。

### C. 全套会场舞台、事件情境、里程碑与终章画卷（`public/assets/scenes/`，复古套色木刻像素画风，严禁出现任何文字）
1. **干部大会 6 大时代舞台实景图（`960×360` PNG，人物立绘将叠站在前景讲台后）**：
   - `venue_commune_hall_leap.png`（1958 / 1959 大跃进公社木梁大礼堂：高悬红绸彩旗与大红花、木长桌搪瓷缸、炽热紧绷氛围）
   - `venue_commune_hall_sober.png`（1962 / 1964 调整巩固期公社礼堂：天光清朗、桌面算盘账册与桂北山形水系挂图、务实沉静氛围）
   - `venue_brigade_office_redguard.png`（1966秋 红卫兵闯大队部办公室：土砖墙贴满红黄大字报色块纸张、木桌账匣算盘、门外簇拥人影）
   - `venue_threshing_struggle.png`（1967春 晒谷场春耕评议大会：阴云下的喀斯特青峰、木搭讲台、老樟树大喇叭与台下扶犁握锄乡亲背影）
   - `venue_county_site.png`（1974冬 全县农机化与小水电现场会：红砖修配厂门廊、亮起的白炽灯串、披红绸的工农-12手扶拖拉机与抽水泵）
   - `venue_commune_hall_reform.png`（1983春 联产承包大会：刷白明亮的八十年代村部礼堂、推窗可见春绿喀斯特梯田、桌上丈量绳与红印账册）
2. **剧情事件与制度节点 12 幅情境横幅画卷（`960×240` PNG）**：
   - `event_office_welcome_1957.png`（1957白露 社部堂屋迎新茶叙：八仙木桌粗瓷茶碗、红木算盘、铁皮钱匣、双联秤单与门外秋阳青山）
   - `event_field_spring_summer.png`（春夏喀斯特翠绿稻田、青石水渠活水与田埂巡查）
   - `event_field_autumn_harvest.png`（金秋层叠梯田开镰收割、谷箩扁担与木杆秤）
   - `event_field_winter_canal.png`（寒冬薄霜枯水期青石干渠清淤砌石冬修）
   - `event_field_rain_storm.png`（桂北暴雨如注、山洪拍岸与蓑衣火把护渠抢险）
   - `event_meal_banyan_square.png`（村心大榕树浓荫石桌、晒坪乡亲端粗瓷碗议事）
   - `event_evening_lamp_office.png`（深夜土屋煤油灯暖光、算盘账簿与窗外星夜竹影）
   - `event_festival_celebration.png`（晒谷场高挂红灯笼、青石臼热气腾腾打糍粑与大铜锣）
   - `event_cinema_night_1975.png`（1975冬夜通电白炽灯、两根青毛竹绷起雪白银幕与放映机光束）
   - `event_mourning_1976.png`（1976年9月铅灰雾霭下的桂北山谷与晒谷场半旗肃穆远景）
   - `commune_transition_1958.png`（1958并社换章交接案头：黄布封存旧木章、启用新公社红印、耕牛粮册清点单）
   - `gameover_archive.png`（暮雨凄风中落锁的旧粮仓木门与封存铁皮档案箱）
3. **1983 终章《红旗村志》4 大结局史诗画卷（`960×360` PNG）**：
   - `ending_township_enterprise.png`（`unified_township_enterprise`：九十年代山坳乡办修配厂灯火通明、车床运转、红砖村校与清亮石渠）
   - `ending_water_migration.png`（`sturdy_water_migration`：坚固青石干渠依旧浇灌双季绿稻，村口公路上南下长途班车渐行渐远）
   - `ending_privatized_factory.png`（`hollow_factory_privatized`：高墙铁门紧闭的私人承包厂院与门外零散窄埂田块）
   - `ending_fragmented_decline.png`（`fragmented_decline`：淤塞长草的旧支渠、水牛木犁碎田与暮色中空旷寂静的晒谷场）

### D. P2 供销社农机物资与基建像素图标图集（`public/assets/ui/supply_icons_v8.png`，`256×256` PNG，`4列 × 4行`，单格 `64×64`，透明底）
按 `row * 4 + col`（`0..15`）严格一一对应：
`0`: `sup_iron_wood_tools`（铁锄镰刀铁砧） | `1`: `sup_double_plow`（双轮双铧钢犁） | `2`: `sup_waterwheel`（木制龙骨水车） | `3`: `sup_resale_grain`（统销原粮麻袋与粮票）
`4`: `sup_trial_fertilizer`（试验田硫酸铵小袋与量勺） | `5`: `sup_thresher`（机动稻谷脱粒滚筒机） | `6`: `sup_diesel_pump`（12马力农用柴油抽水机） | `7`: `sup_electric_pump`（绿漆电动离心排灌水泵）
`8`: `sup_electric_mill`（电动碾米机与钢磨） | `9`: `sup_mid_fertilizer`（氮磷化肥双袋） | `10`: `sup_cement`（农建水泥牛皮纸袋与瓦刀） | `11`: `sup_bulk_fertilizer`（五吨批量碳铵堆垛）
`12`: `sup_hand_tractor`（工农-12手扶拖拉机） | `13`: `sup_medium_tractor`（中型轮式拖拉机） | `14`: `sup_bulk_fertilizer_cement`（批量化肥水泥钢筋组） | `15`: `blueprint_construction`（基建图纸铅锤青石镐头红旗）

---

## 三、跨模块 TypeScript 接口契约（由 `story-era-data` 在 `src/data/` 导出，`modal-scene-ui` 消费）

`story-era-data` 必须在 `src/data/characters.ts`（并通过 `src/data/index.ts` `export * from './characters'` 暴露）中实现并导出以下纯函数与常量：

```ts
import type { GameEvent, GameState, PoliticalClimateMode, Season, WeatherState } from '../engine/types';

/** 1. 根据角色ID或中文姓名 + 年份 + 政治气候 + 情绪，返回最贴合历史与年龄阶段的立绘 URL */
export function resolveCharacterPortrait(
  idOrName: string,
  opts?: {
    year?: number;
    climate?: PoliticalClimateMode;
    mood?: string;
    fallbackPortrait?: string;
  },
): string;

/** 2. 根据辩论 key、原 venueStyle 与年份，返回对应的 960x360 舞台实景背景 URL */
export function resolveDebateBackdrop(
  debateKey: string,
  venueStyle?: string,
  year?: number,
): string;

/** 3. 根据事件属性 + 当前年份/季节/天气/政治状态，返回对应的 960x240 事件情境画卷 URL */
export function resolveEventSceneBanner(
  ev: Pick<GameEvent, 'id' | 'venue' | 'category' | 'festivalType' | 'title'>,
  opts: {
    year: number;
    season: Season;
    weatherState: WeatherState;
    climate?: PoliticalClimateMode;
    halfMastMourning?: boolean;
  },
): string;

/** 4. 根据终章结局 ID 返回对应的 960x360 结局画卷 URL */
export function resolveEndingTapestry(endingId?: string | null): string;

/** 5. 供销社物资 ID -> supply_icons_v8.png (4x4, 64x64) 索引 0..15 */
export const SUPPLY_ICON_INDEX: Record<string, number>;

/** 6. 季节 + 天气 + 政治气候 100% 自洽的大队高音喇叭实时广播词选择器（冬季绝不播防暑生水，雨天绝不播晴好晒谷，1971秋绝不泄密广播九一三） */
export function getWeatherAwareBroadcast(
  game: Pick<GameState, 'year' | 'season' | 'solarTermIndex' | 'weatherState' | 'political' | 'storyFlags'>,
): string;

/** 7. 1957年秋·白露开局《初到红旗社：堂屋迎新与四队交底》多角色自我介绍序章数据（纯叙事对话拍，含梁福生、覃德全、黄月珍、罗安和、韦树根、陆桂兰、潘寿山、蒙庆云、黄阿满、莫秀英、覃国兴、梁春莲依次登场亮相） */
export interface OpeningIntroBeat {
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  groupTag: string; // 如 '社委当家' | '账粮钱三管' | '四大生产队长' | '乡亲与农技卫生骨干'
  text: string;
}
export const OPENING_WELCOME_TITLE: string;
export const OPENING_WELCOME_BANNER: string;
export const OPENING_WELCOME_SCENE: string; // '/assets/scenes/event_office_welcome_1957.png'
export const OPENING_WELCOME_BEATS: OpeningIntroBeat[];
```

---

## 四、沙盘水系与渲染硬标准（`hydraulics-map` + `entity-wardrobe`）

1. **彻底删除南岸违和水车整体**：从 `isoWorld.ts`、`water.ts`、`isoRenderer.ts`、`verifySpatial.ts` 中彻底移除 `wheel`、`trough`、`splashes`、`southFeeder`、`valleyDrops`。
2. **保留西侧自然溪流 `brook` 与东向主干渠 `ditch`，彻底删除所有延伸怪异支渠物体**：
   - 删除 `westDrops`、`eastDrops`、`branches` 及其在草地/田里乱盖的 `terrace_drop_sluice_v7` 石楼梯与木水闸，**彻底删除 `current()` 圆头荧光青矢量折线函数**！
   - 八角分水蓄水池 `canal_distribution_basin_v7`（`240×170`）：将主干渠东端精准接入其左上进水石槽口（水面严格 `clip` 在石槽内壁里，绝不盖住两侧石沿）；池内水面严格按八角石壁内沿 `clip`；仅从其**右下（SE）自带出水石槽**顺着原槽等距轴线自然延伸一段内嵌青石微渠接入三队首层梯田（水严格裁剪在木闸板下方与石槽内壁之间，绝不画在木闸门或石墙表面上！左下 SW 木闸保持关闸干槽备用，零交叉管线！）。
3. **全图所有水体 100% 统一为【多层像素裁剪水（Multi-Layer Clipped Pixel Water）】**：
   - 涵盖：大河 `river`、水库湖面 `lake`、坝口泄流 `waterfall`、西侧溪流 `brook`、主输水干渠 `ditch`、八角蓄水池及右下石槽、春季水田薄水层。
   - 全部使用 `Path2D` 严格裁剪遮罩 + 整数像素阶梯化多层水深色带（浅滩砂黄青 → 碧玉青 → 深潭墨青，边缘带像素抖动过渡，**彻底淘汰模糊抗锯齿粗 `line()` 彩虹条**）+ 水平像素扫描线倒影 + 1~2px 像素焦散波光与白沫。
4. **清除乱摆田埂精灵 & 雨天收粮逻辑**：
   - 删除 `isoRenderer.ts` 中往水田/梯田内部随机盖 `paddy_bund_details_v7` 土包的循环；农事道具仅摆在干燥路口与晒场边。
   - 秋季晴天在晒谷场渲染 `drying_mats_v8` 第 0 行（等距金谷竹晒席）；秋季雨天（`monsoon_rain` / `typhoon_gust`）晒坪中央收空并呈现湿石板微反光，沿粮仓北侧廊檐整齐摆放 `drying_mats_v8` 第 1 行（卷拢竹席与油布压石苫盖谷垛）。
5. **小人零发呆、耕牛真踩地、四季与政治时代动态换装**：
   - 修复 `arrive()` 中 `spur.length === 1` 导致的无限重入卡死；`crew` 接 `builder_work_site_s64`、`carrier` 接 `carrier_work_v8_s64`、`youth` 接 `villager_zhiqing_s64`，其余驻足控制在 `2~4s` 并接 `villager_idle_gather_s64` 第 0 行对应角色待机态 + 轻微呼吸/顾盼。
   - `winter` 户外行走社员自动换穿 `villager_winter_male_s64` / `villager_winter_female_s64` 冬棉袄；`monsoon_rain` / `typhoon_gust` 户外巡检人员换穿 `villager_rain_cape_s64` 蓑衣斗笠；`1976.09` 降半旗哀悼期晒坪人群使用 `villager_mourning_s64` 黑纱白花肃立图；`1979–1983` 自动撤除全部文革大字报与批斗台，切换 `era_noticeboards_v8` 刷白村务栏与分田界桩。
   - 春耕 `plow` 使用水平东西朝向的 `buffalo_plow_team_v8_s64`（`foot = 82`），配**农夫脚底 + 犁底 + 水牛四蹄 3 段分体贴地阴影**与翻泥微粒；放牛草坡散养水牛移动时切换 `water_buffalo_s64` 8 帧真行走图，停步才切 `water_buffalo_pasture_s64` 吃草/卧嚼。
