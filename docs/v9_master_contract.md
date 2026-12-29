# 《红旗公社：生产大队》V9 庆典重构、情境昼夜、真实等距阴影与 2D 光照系统总契约（Master Contract）

本文件是 V9 重构的**唯一权威契约**，所有模块（引擎、前端 UI、实体调度、渲染器、像素美术）必须严格遵守本契约中的字段签名、坐标、素材尺寸与验收红线。

---

## 一、核心引擎类型与状态机契约（`src/engine/types.ts`）

### 1. 新增基础类型
```ts
export type TimeOfDay = 'day' | 'dusk' | 'night';
export type FestivalVenue = 'square' | 'riverbank';
```

### 2. `GamePhase` 新增阶段
在 `GamePhase` 联合类型中新增 `'festival_scene'`（星露谷式无遮挡庆典自由观览态）。

### 3. `ActiveFestivalState` 升级
```ts
export interface ActiveFestivalState {
  eventId?: string;
  type: FestivalType;
  title: string;
  venue: FestivalVenue;
  timeOfDay: TimeOfDay;
  activeUntilSolarTermIndex: number;
  herderRelievedByCadre: boolean;
  famineQuiet?: boolean;
}
```

### 4. `EventChoiceEffect.triggerFestival` / `GameEvent` / `EventOutcomeFeedback` / `GameState` 升级
- `EventChoiceEffect.triggerFestival`:
  ```ts
  triggerFestival?: {
    type: FestivalType;
    title: string;
    venue?: FestivalVenue;
    timeOfDay?: TimeOfDay;
    herderRelievedByCadre?: boolean;
    famineQuiet?: boolean;
  };
  ```
- `GameEvent` 新增可选字段：`timeOfDay?: TimeOfDay; festivalVenue?: FestivalVenue;`
- `EventOutcomeFeedback` 新增可选字段：`timeOfDay?: TimeOfDay;`
- `GameState` 新增必选字段：`timeOfDay: TimeOfDay;`（初始值 `'day'`）。

---

## 二、庆典生命周期与情境昼夜规则（杜绝跨节气残留）

1. **事件时段解析 `resolveEventTimeOfDay(e: GameEvent): TimeOfDay`**：
   - 若 `e.timeOfDay` 已显式标注，返回 `e.timeOfDay`；
   - 否则若 `e.category === 'festival'`，返回 `'night'`；
   - 否则若 `e.venue === 'evening_committee'`，返回 `'night'`；
   - 否则返回 `'day'`。
2. **触发瞬间即切场景（`eventAt(s)`）**：
   - 打开任何事件进入 `phase = 'event_modal'` 时，立即写入 `s.timeOfDay = resolveEventTimeOfDay(e)`。
   - 若 `e.category === 'festival'` 且 `!s.political?.halfMastMourning` 且 `e.festivalType` 存在：
     **立即初始化 `s.activeFestival`**（不再拖到选完选项后才出现！）：
     - `eventId: e.id`
     - `type: e.festivalType`
     - `title: e.choices[0]?.effect.triggerFestival?.title ?? e.title`
     - `venue: e.festivalVenue ?? e.choices[0]?.effect.triggerFestival?.venue ?? (e.festivalType === 'august_first' ? 'riverbank' : 'square')`
     - `timeOfDay: resolveEventTimeOfDay(e)`
     - `activeUntilSolarTermIndex: s.solarTermIndex`（**严禁 `+ 1`！**）
     - `herderRelievedByCadre: Boolean(e.choices[0]?.effect.triggerFestival?.herderRelievedByCadre)`
     - `famineQuiet: e.id === 'v7_fest_1961_famine_spring_festival' || Boolean(e.choices[0]?.effect.triggerFestival?.famineQuiet)`
3. **抉择后流转（`resolveEventChoice`）**：
   - 记录 `s.lastEventFeedback.timeOfDay = resolveEventTimeOfDay(event)`。
   - **若为节日事件（`e.triggerFestival && !politics.halfMastMourning`）**：
     - 更新 `s.activeFestival`（写入所选选项的 `title`、`herderRelievedByCadre`、`venue`、`timeOfDay`、`famineQuiet`、`eventId: event.id`、`activeUntilSolarTermIndex: s.solarTermIndex`）；
     - 保持 `s.timeOfDay = s.activeFestival.timeOfDay`；
     - `s.activeEvent = null`；
     - 设置 **`s.phase = 'festival_scene'`**，**`s.speed = 0`**，**暂不调用 `completeTerm(s)`**；返回 `finish(s)`。
   - **若为非节日事件**：
     - 强制 `s.activeFestival = null`；
     - `s.activeEvent = null`；
     - 走原有 `completeTerm(s)`（在 `completeTerm(s)` 内将 `s.timeOfDay = 'day'`，同时前端在展示 `eventFeedback` 回执期间通过 `eventFeedback?.timeOfDay ?? game.timeOfDay` 维持夜晚氛围，点击【知悉】关闭回执后瞬间恢复白天）。
4. **新增导出函数 `endFestivalScene(state: GameState): GameState`**：
   - 若 `state.phase !== 'festival_scene'` 返回 `state`；
   - 立即彻底清除 **`s.activeFestival = null`**、恢复 **`s.timeOfDay = 'day'`**；
   - 调用 `completeTerm(s)` 进入正常下一节气或季末结算/秋季大账/干部大会！
5. **绝对防残留不变量**：
   - `enterTerm(s, index)` 入口**无条件**设置 `s.activeFestival = null; s.timeOfDay = 'day';`。
   - `restoreCampaignSave(raw)`：若旧存档不含 `timeOfDay`，默认 `'day'`；若旧存档 `phase` 不是 `'festival_scene'` 也不是 `'event_modal'`，强制清除残留 `s.activeFestival = null` 并重置 `s.timeOfDay = 'day'`。

---

## 三、全部 6 场节日庆典与非节日夜景事件清单

### A. 6 场节日庆典（`src/data/v7DailyAndFestivalEvents.ts`）
| 事件 ID | 节气 | `festivalType` | `festivalVenue` | `timeOfDay` | 关键标志与布景特征 |
|---|---|---|---|---|---|
| `v7_fest_1958_spring_festival` | 1957冬·大寒(idx 11) | `spring_festival` | `'square'` | `'night'` | `herderRelievedByCadre: true`；晒谷场红灯笼、彩旗、石臼锣鼓架、火把；26+村民锣鼓欢腾；**牛棚旁 2 名干部+炭火盆顶班** |
| `v7_fest_1958_august_first` | 1958夏·芒种(idx 20) | `august_first` | `'riverbank'` | `'night'` | **大河北岸河滩(`x=1950..2330, y=1565..1655`)**：2座气灯架、红旗、凉茶大桶摊、长条木凳、火把；6名民兵演练队列、梁春莲奉茶、前排坐竹椅退伍老兵、群众娃娃喝彩；**晒谷场清空无锣鼓** |
| `v7_fest_1961_famine_spring_festival` | 1960冬·大寒 | `spring_festival` | `'square'` | `'night'` | `herderRelievedByCadre: true`, **`famineQuiet: true`**：晒谷场红灯笼 + 2堆松木篝火 + 热粥铁锅，**严禁出现敲锣打鼓与彩旗**；冬装村民围火取暖 + 牛棚 3 名干部与炭火盆 |
| `v7_fest_1964_spring_song` | 1963冬·大寒 | `spring_festival` | `'square'` | `'night'` | 晒谷场红灯笼、彩旗、石臼锣鼓架、松明火把、篝火；28+欢腾社员锣鼓山歌 |
| `v7_fest_1969_mid_autumn` | 1969秋·寒露 | `mid_autumn_harvest` | `'square'` | `'night'` | 中秋明月夜（银蓝月色+水面月影）；晒谷场红灯笼、2张沙田柚糍粑桌、长凳；26+村民与知青围坐联欢 |
| `v7_fest_1975_open_air_cinema` | 1974冬·大寒 | `national_day_cinema` | `'square'` | `'night'` | 冬夜露天电影：晒谷场北侧银幕 + 16mm 放映机及动态光柱 + 观影长凳 + 边角火把 + 通电白炽路灯；28+观影人群面向银幕（背向坐/立） |

### B. 需标注 `timeOfDay` 的非节日事件
- 所有 `venue: 'evening_committee'` 事件自动 `night`（涵盖冬至夜算细账、大暑夜核实账、庐山来风、晒谷场批斗会前夜、绝密传达室九一三、寒露夜里旱烟袋、老会计红木算盘珠等）。
- 额外显式标注：
  - `eventsActs2to5.ts`：《散食堂那一晚的炊烟》→ `'dusk'`；《雨夜抢砍倒蔗与糖坊过磅》→ `'night'`；《寒夜灶边的插队名册》→ `'night'`。
  - `v7PoliticalEvents.ts`：《破四旧：老祠堂木匾与陈年族谱》→ `'dusk'`；《批林批孔夜校与“割资本主义尾巴”》→ `'night'`。
  - `v7DailyAndFestivalEvents.ts`：《河滩放牛娃阿禾的竹笛与田螺》→ `'dusk'`；《通电前夜：阿禾抬头数电线杆》→ `'dusk'`；《八一傍晚的晒场夏风与老兵旧军壶》→ `'dusk'`；《二十六年，合账前的最后一次晒坪闲话》→ `'dusk'`。

---

## 四、V9 新增像素资产契约（`public/assets/pixel_v9/`，由 ChatGPT Dots + NB3 生产）

严格风格基准：`era_political_festival_v7.png`、`villager_farmer_s64.png`、`studio_64` 2:1 等距像素风、1px 深梅紫/深棕描边、左上受光、**0 半透明像素、0 纯黑 `#000000`、0 洋红/绿幕残留、四角全透明、严禁在道具上烘焙模糊半透明光晕（火焰/灯泡画成干净实心高亮像素核，光晕由 Canvas 动态 Lightmap 负责）**。

1. **`public/assets/pixel_v9/props/festival_night_props_v9.png`**（`256×128`，4列×2行，每格 `64×64`，接地线 `y=58..61`）：
   - `(col=0, row=0)` 气灯竹架（三角毛竹架挂白瓷罩铜制汽灯）
   - `(col=1, row=0)` 河滩凉茶桶摊（两只竹箍木凉茶桶+木勺+摆粗瓷碗的小木凳）
   - `(col=2, row=0)` 松木篝火堆（河卵石圈+架起干松柴+干净像素火苗核）
   - `(col=3, row=0)` 热粥铁锅与炭火盆（三脚铁锅/铸铁炭盆+热粥白汽/通红炭火核）
   - `(col=0, row=1)` 16毫米露天电影放映机（木三脚架上的双盘 16mm 放映机，镜头朝右上方）
   - `(col=1, row=1)` 中秋沙田柚与糍粑长木桌（乡村低矮木桌摆黄澄澄沙田柚、竹簸箕艾叶糍粑与粗瓷茶壶）
   - `(col=2, row=1)` 松明火把木桩（插在石座里的竹木火把，顶端实心明火）
   - `(col=3, row=1)` 村社观影长条木凳（两排 2:1 等距乡村长木凳）

2. **`public/assets/pixel_v9/sprites/festival_crowd_v9_s64.png`**（`256×128`，4列×2行，每格 `64×64`，脚底接地线 `y=56..60`）：
   - `(col=0, row=0)` 河滩民兵青年·扛木枪立正（蓝布裤白/灰衫、扎腰带、红袖标、布鞋）
   - `(col=1, row=0)` 河滩民兵青年·刺杀操弓步出枪动作
   - `(col=2, row=0)` 河滩民兵青年·正步敬礼/操练队列
   - `(col=3, row=0)` 卫生员/社员端木盘凉茶碗（递茶微笑）
   - `(col=0, row=1)` **背向坐姿观影村民（坐矮木凳、3/4 背向镜头朝北偏右上看银幕，后脑勺严禁画任何眼睛或五官！）**
   - `(col=1, row=1)` 围坐拍手/捧沙田柚微笑的青年与知青
   - `(col=2, row=1)` 提小红纸灯笼/举小竹竿欢呼的乡村娃娃
   - `(col=3, row=1)` 坐竹椅微笑鼓掌的退伍老兵/五保老人

---

## 五、星露谷式庆典全图清场与人群调度契约（`src/pixel/isoWorld.ts`, `src/pixel/isoEntities.ts`）

1. **全图清场规则**：当 `flags.festival` 为真时：
   - **彻底不生成**日常 20 名农活村民、教师/医生/儿童/知青日常排班、施工队、拖拉机、春耕牛犁、红卫兵；
   - 仅保留安静的家禽/院犬/水面鸭鹅与草坪/牛棚耕牛（无放牛娃在草坪孤零零放牛——放牛娃阿禾去庆典现场了！）；
   - 若 `flags.herderRelieved` 为真（1957/1960 春节），在牛棚 `(2430, 1620)` 附近生成 2~3 名顶班干部照料水牛。
2. **庆典主场活态人群（22~34 人）**：
   - 支持两种庆典个体行为：`festival_static`（乐手/民兵队列/观影排座/前排坐姿老人，带节奏呼吸或动作帧循环）与 `festival_mingle`（在场地安全干地边界内短距离缓步走动、停顿拍手/提灯/聊天，绝不离开庆典区、绝不踩水/穿房）。
   - 提灯笼角色标记 `carriesLantern: true` 供渲染器实时绑定移动点光源！
3. **修复平时休息误用“国丧黑袖标”贴图 Bug**：
   - 平时普通村民 `state === 'rest'`（或无专项动作的 `work`）时，**严禁调用 `villager_idle_gather_s64` 第 0 行（国丧黑袖标白花）**！
   - 改为使用该角色自己对应的行走精灵表（遵守雨天蓑衣 `villager_rain_cape_s64`、冬天冬装 `villager_winter_male_s64`/`villager_winter_female_s64`、常规 `'villager_' + r + '_s64'`）的 `frame = 2`（标准静立帧），保留 `1px` 呼吸起伏。

---

## 六、24 栋建筑真实窗户/光源锚点表（已逐栋实测校准，供 `src/pixel/buildingLights.ts` 使用）

坐标系：相对精灵底边中心 `(x, y)` 的偏移 `(dx, dy)`。`face`:
- `'L'` = 朝左下墙面等距斜窗（斜率 `dy/dx = +0.5`）
- `'R'` = 朝右下墙面等距斜窗（斜率 `dy/dx = -0.5`）
- `'D'` = 敞开门廊/门口暖光外溢（无窗格条，柔和梯形/扇形内光）
- `'F'` = 炉膛/炭盆跳动火焰暖光

| 建筑 Key | 尺寸 | 实测光源列表 `[dx, dy, w, h, face]` |
|---|---|---|
| `house_clay_v5` | 225×175 | `[34, -67, 22, 24, 'R']`, `[-46, -72, 34, 34, 'D']` |
| `house_brick_v5` | 235×185 | `[-62, -73, 18, 22, 'L']`, `[62, -73, 18, 22, 'R']`, `[0, -56, 26, 30, 'D']` |
| `house_stilt_v5` | 225×200 | `[-52, -104, 18, 22, 'L']`, `[56, -105, 16, 20, 'R']`, `[0, -96, 24, 28, 'D']` |
| `house_courtyard_v5` | 265×205 | `[-92, -83, 18, 22, 'L']`, `[98, -83, 16, 20, 'R']`, `[-46, -68, 26, 28, 'D']` |
| `house_bamboo_yard_v6` | 336×259 | `[-116, -128, 24, 24, 'L']`, `[34, -117, 18, 24, 'R']`, `[72, -131, 18, 24, 'R']`, `[-50, -108, 30, 34, 'D']` |
| `house_brick_porch_v6` | 388×298 | `[-10, -155, 26, 28, 'L']`, `[42, -151, 28, 28, 'L']`, `[-88, -140, 32, 36, 'D']` |
| `house_timber_loft_v6` | 372×306 | `[41, -105, 22, 26, 'L']`, `[-36, -104, 34, 34, 'D']`, `[-10, -182, 48, 22, 'D']` |
| `house_stilt_slope_v6` | 380×324 | `[-92, -198, 24, 24, 'L']`, `[-44, -188, 28, 34, 'D']` |
| `house_earth_courtyard_v6` | 386×266 | `[-10, -138, 20, 24, 'R']`, `[-86, -138, 30, 36, 'D']` |
| `hq_granary_t1` | 352×240 | `[-64, -105, 14, 22, 'R']`, `[-42, -114, 16, 22, 'R']`, `[-18, -124, 16, 22, 'R']`, `[-118, -98, 36, 36, 'D']`, `[40, -110, 24, 28, 'D']` |
| `hq_granary_t2` | 360×248 | `[-36, -134, 16, 24, 'R']`, `[-12, -144, 16, 24, 'R']`, `[12, -154, 16, 24, 'R']`, `[122, -128, 14, 18, 'R']`, `[-96, -122, 32, 34, 'D']` |
| `hq_granary_t3` | 380×264 | `[-142, -126, 12, 20, 'L']`, `[-64, -102, 12, 20, 'L']`, `[-18, -118, 22, 32, 'R']`, `[14, -132, 22, 32, 'R']`, `[-100, -114, 34, 36, 'D']` |
| `school_t1` | 240×213 | `[34, -84, 18, 22, 'R']`, `[68, -102, 18, 22, 'R']`, `[-62, -78, 32, 32, 'D']` |
| `school_t2` | 285×254 | `[2, -120, 44, 30, 'R']`, `[74, -142, 44, 30, 'R']`, `[-82, -122, 36, 36, 'D']` |
| `school_t3` | 336×309 | `[-42, -108, 16, 22, 'L']`, `[-10, -96, 16, 22, 'L']`, `[-104, -206, 20, 26, 'L']`, `[-74, -196, 20, 26, 'L']`, `[-42, -184, 20, 26, 'L']`, `[-10, -172, 20, 26, 'L']`, `[82, -186, 18, 22, 'R']`, `[118, -200, 18, 22, 'R']`, `[-96, -124, 34, 34, 'D']` |
| `clinic_t1` | 230×198 | `[18, -72, 18, 22, 'R']`, `[-58, -74, 24, 30, 'D']` |
| `clinic_t2` | 332×280 | `[-116, -144, 16, 22, 'L']`, `[-86, -130, 16, 22, 'L']`, `[18, -104, 22, 22, 'L']`, `[78, -96, 16, 20, 'R']`, `[104, -108, 16, 20, 'R']`, `[130, -120, 16, 20, 'R']`, `[-44, -110, 26, 32, 'D']` |
| `clinic_t3` | 380×310 | `[-100, -128, 22, 26, 'R']`, `[-58, -148, 18, 22, 'R']`, `[56, -170, 18, 24, 'L']`, `[88, -154, 18, 24, 'L']`, `[-20, -158, 24, 30, 'D']`, `[138, -128, 24, 30, 'D']` |
| `industry_t1` | 265×195 | `[8, -96, 24, 26, 'F']`, `[-76, -88, 36, 32, 'D']` |
| `industry_t2` | 300×220 | `[-38, -106, 18, 24, 'R']`, `[-10, -118, 18, 24, 'R']`, `[-98, -112, 34, 34, 'D']` |
| `industry_t3` | 345×250 | `[-48, -108, 20, 26, 'R']`, `[-14, -124, 20, 26, 'R']`, `[-114, -116, 38, 36, 'D']`, `[104, -114, 32, 28, 'D']` |
| `militia_t1` | 235×185 | `[28, -72, 20, 24, 'R']`, `[-48, -68, 28, 34, 'D']` |
| `militia_t2` | 285×220 | `[-110, -82, 16, 20, 'L']`, `[-14, -64, 16, 20, 'L']`, `[-102, -138, 16, 18, 'L']`, `[-62, -132, 16, 18, 'L']`, `[-22, -126, 16, 18, 'L']`, `[88, -126, 20, 20, 'F']`, `[-60, -68, 32, 34, 'D']` |
| `cattle_shed_v7` | 260×200 | （仅在 `herderRelieved` 或 `famineQuiet` 寒夜点亮炭火盆 `[10, -68, 24, 22, 'F']`） |

---

## 七、阴影与 2D 光照渲染红线（`src/pixel/isoRenderer.ts` + `src/pixel/water.ts`）

1. **严禁再画浮空水平紫椭圆阴影**：所有建筑改用离屏缓存的**真实底部边缘 Contact AO + 太阳左上→右下方向性剪影斜投影**；雨天/国丧仅留柔弱 Contact AO，夜晚关闭太阳硬投影。
2. **严禁在 `day`（含冬季白天）点亮窗户暖光**：`buildingLights` 仅在 `dusk` 与 `night` 时段启用。
3. **三段式 2D Lightmap**：
   - `dusk`/`night` 环境暗幕使用离屏 `lightCanvas` + `destination-out` 扣光 + `source-over` 叠加，保留丰富深蓝/靛青暗部层次，不死黑。
   - 随后用 `lighter` 轻柔叠加彩色光晕与动态火焰火星、放映机 16mm 体积光锥、白炽路灯光锥、手提灯笼移动光斑、河面灯影与月光波纹。
