# 《红旗公社：生产大队》（1957–1983）V14 地图地貌重塑、全角色防变身与冬装补齐总契约（Master Contract）

本文件是 V14 升级的**唯一权威架构、美术规格、地形坐标、建筑生态院落、角色状态机与质量门禁总契约**。所有协作方（主控总指挥、内置浏览器 ChatGPT Dots / NB3 美术管线、**本地反重力代码子代理（不再派发本地 Codex）**、最终全新干净上下文独立终审 QA 子代理）须严格遵守零文件重叠边界与**改一查全（双遍关联耦合复核）铁律**。

> **核心铁律 · 改一处必双遍查全链路关联（反偷懒门禁）**：每修改任何一项数据、几何、精灵或状态机，施工子代理与主控必须**至少做两遍完整关联检查**，逐项确认以下联动链条绝不产生回归 Bug：
> - 改 `fields` 几何/接入地形底板 → 必连查 `basinOutflow` 精准落入 `fields[0]`、`crops()`、`paddy()`、`water.ts shimmer`、`plowing()` 索引 `fields[9]/18/23`、`ridges()` 1983 分田窄埂、`fieldAt()` 点击命中、`NODE_ANCHORS` 徽章坐标、`safeSpot()` 田界避让、农忙小人 `plots`/`rowPoint`/`arrive` 路径（0 穿水、0 穿房、0 踩石坎）、`verifySpatial.ts` 全断言。
> - 改角色冬装/干活/节日状态机 → 必连查 19 种角色 × 4 季 × 晴雨 × 4 节日 × 追悼/批斗/夜会/1983 终章大会全部入口、`isoSprites.ts` manifest、`spriteDimensions.ts` 尺寸、`isoRenderer.ts` 阴影烘焙与手持灯笼叠加（兼容 `cols=6/8/9` 及 `row=0/1`）、`verifySpatial.ts` 防变身与缺省回退测试。
> - 改公建动态 `reserved`/`margins`/大门锚点/院落绿植 → 必连查未建 `Lv0`、施工中 `underConstruction`、`Lv1`、`Lv2`、`Lv3` 全部 5 种状态下的 `hitIsoNode`、建筑窗灯 `BUILDING_LIGHTS`（0 遮窗）、大门净空（0 堵门）、道路连通性 `shortestPath`、树木总指标（95–130 棵与各区配额）、`verifySpatial.ts` 全部空间碰撞门禁。
> - 改河岸石/桥引道/猪圈底泥/拖拉机防追尾/电杆避树/终章站位 → 必连查 `onBridgeDeck`、竹筏 `boat(t)`、猪群 `pointInPigstyPen`、`DRYING_MATS` 避让、`powerGrid` 悬链电线 0 穿屋顶、农忙人群计数与全部 18 场景 3200 tick 路径压力测试！

---

## 一、核心分工与样片/验收门禁

1. **阶段 0（主控）**：冻结本契约、[v14_art_spec.md](file:///a:/New%20China%20village/docs/v14_art_spec.md) 与 1:1 地貌布局灰模引导图 `work_v14/guides/*.png`。
2. **阶段 1A · 样片抽检门禁（Pilot Gate，硬门槛）**：
   - 内置浏览器 `browser` 子代理驱动 ChatGPT Dots（`https://chatgpt.com/dots/4ca69671e88ed2f14d580c40f0bc01c1d80cfe0a278d01302f3589d1c637ab84~6b2269aa47dc83e988a7640bcf4b0b32`）先仅产出 **3 件代表性样片**落盘至 `work_v14/pilot/`：
     1. 地形样片：`slope_team2_v14.png`（`480×700`，二队丘陵缓坡无作物真像素底板）
     2. 冬装走路样片：`villager_elder_winter_s64.png`（`512×128`，老翁冬装 8×2 走路）
     3. 作业动作样片：`villager_work_missing_v14_s64.png`（`256×256`，4×4：`auntie`/`youngman`/`crew`/`winter_male`）
   - 由**主控亲自 2×/3× 像素级审查**（像素锐度、1:1 对齐引导图、色板与 `tile_grass_v5` / 现有小人一致、无白边/棋盘格、人物身份零偏移），**合格后方可放行阶段 1B 批量生成**；不合格立即打回 Dots 重修。
3. **阶段 1B · 全量美术生产（ChatGPT Dots）**：样片通过后，一次性补齐其余 3 套地形底板、剩余 8 套冬装走路表 + 1 套 9 合 1 冬装待机表、1 套冬季/雨天扩展作业表，以及修复 `construction_site_v5.png` 白色雪斑坏底。全部经主控核验入库 `public/assets/pixel_v14/`（及原位修复 `public/assets/pixel_v5/buildings/construction_site_v5.png`）。
4. **阶段 2 · 全量引擎与地图渲染重构（本地反重力代码子代理 `self`，不派发本地 Codex）**：独占修改 `src/pixel/{isoWorld,ground,water,isoRenderer,isoEntities,isoSprites,spriteDimensions,verifySpatial}.ts`（严禁误改无关剧情/UI文件），完成全部代码改造、**双遍关联耦合逐项复核**与四门禁自测（`typecheck`/`build`/`verifySpatial`/`sim` 全绿）。
5. **阶段 3 · 全部完成后一次性独立终审（全新干净上下文 QA 子代理）**：待美术 + 代码全部完工且四门禁全绿后，派发**唯一一次全新干净上下文终审 QA 子代理**，在真实无头浏览器逐场景实拍截屏（含冬日日常连续帧、4 大节日提灯停走对比、4 座公建 Lv0/Lv1/Lv2/Lv3/施工期、坡田/梯田 Lv1&Lv3/林坡 1×+2× 全景与细节、7 项额外地图缺陷逐项复检），P0=0/P1=0/P2=0 方可签放。

---

## 二、任务一：彻底清零 6 类小人变身 + 补齐全部 9 类角色冬装（19/19 全四季零变身）

### 1. 彻底清除全部 6 处已知变身 Bug
1. **节日提灯漫步者停立不变身**（`isoEntities.ts` + `isoRenderer.ts`）：
   - 删除 `isoEntities.ts` 对 `rest && (kind === 'lantern' || (kind === 'mingle' && a.carriesLantern && a.mingleBox))` 劫持至 `villager_idle_gather_s64[2,0]` 的逻辑！
   - 改为统一落入 `idleSprite(a.outfit, row, a.flip)` 展示该角色自身真实站立态（保留正确朝向 `row` 与 `flip`）。
   - `isoRenderer.ts` 绘制手持灯笼叠加时，不再限死 `actor.cols === 8`；改为凡 `actor.carriesLantern` 且非静态自带灯笼帧（如 `festival_crowd_v9_s64`），在行走与站立（`cols === 8 / 6 / 9`）时均精准叠加小红灯笼（`row === 0` 前向挂于前手侧，`row === 1` 背向微偏移至身侧偏前，不浮空）。
   - `famineQuiet` 场景中 `kid_cheer` 若无灯笼（`lights === 0`）不再强加亮红灯笼光晕。
2. **冬装与雨天蓑衣优先级严格高于夏装作业动作**：
   - `actorPose()` 中先确定当前季节/天气衣着身份（`rain_cape` 或冬季身份），再按该身份选择对应的动作表或待机表，**绝不允许任何穿冬装或穿蓑衣的角色在 `work` 时脱衣变夏装**！
   - **雨天作业**：`builder` / `crew` 穿 `villager_rain_cape_s64` 巡堤/修渠进入 `work` 时，调用 `villager_winter_work_extra_v14_s64` Row 2（蓑衣挥锹/修筑），彻底告别雨中脱蓑衣。
   - **冬季作业**：
     - `carrier` / `builder` / `crew` 在冬季穿 `villager_winter_male_s64` 进入 `work` 时，调用 `villager_work_missing_v14_s64` Row 3（冬装棉袄搬运/修整），彻底告别冬天站在广场/大队部变夏装斗笠挑夫！
     - `pigkeeper` 冬季穿 `villager_pigkeeper_winter_s64` 在猪圈喂猪进入 `work` 时，调用 `villager_winter_work_extra_v14_s64` Row 0（冬装饲养员倒猪食/铲猪草）。
     - `youth` 冬季穿 `villager_youth_winter_s64` 在干渠/村校/工坊/大字报处进入 `work` 时，调用 `villager_winter_work_extra_v14_s64` Row 1（冬装知青记录/劳动）。
3. **春夏秋非冬季专属作业帧全补齐**：
   - `auntie`（碎花头巾+小蓝褂）下田/晒谷不再借用男性 `harvest_busy_v12_s64` 或青巾 `woman_work_farm_s64`，统一使用 `villager_work_missing_v14_s64` Row 0（碎花头巾大婶劳作/翻谷）；
   - `youngman`（光头短发+灰蓝衫+白汗巾）下田不再借用戴草帽 `farmer_work_hoe_s64` / `harvest_busy_v12_s64`，统一使用 `villager_work_missing_v14_s64` Row 1（光头搭汗巾青年锄地/割稻）；
   - `crew`（尖顶斗笠+红领巾+扛木）修渠/工地不再借用 `builder_work_site_s64`，统一使用 `villager_work_missing_v14_s64` Row 2（斗笠红巾修渠工砌石/挥镐）。

### 2. 全村 19/19 角色冬季全换冬装（新增 9 类冬装走路 + 9 合 1 冬装待机）
- 原有冬装（继续复用，0 变身）：
  - `farmer`, `carrier`, `crew`, `builder`, `teacher` → `villager_winter_male_s64` + `IDLE_SLOTS.winter_male`
  - `woman`, `doctor` → `villager_winter_female_s64` + `IDLE_SLOTS.winter_female`
- **V14 新增 9 类独立冬装**（走路 `public/assets/pixel_v14/sprites/villager_<role>_winter_s64.png` `512×128` + 站立 `public/assets/pixel_v14/sprites/villager_idle_winter_v14_s64.png` `576×128`，9 列 × 2 行，`foot=58`）：
  - Col 0: `cadre`（黑短发+深灰厚棉大衣/棉中山装+左腋褐皮夹）
  - Col 1: `elder`（白发+黑布棉帽+深蓝棉袄+拐杖）
  - Col 2: `grandma`（银白发髻+暗青棉袄+围巾/护袖）
  - Col 3: `youth`（双麻花辫+军绿棉大衣/厚夹袄+斜挎绿帆布书包）
  - Col 4: `child_boy`（棉耳帽+深蓝小棉袄+布鞋）
  - Col 5: `child_girl`（双小辫+暗红碎花小棉袄+斜挎小布包）
  - Col 6: `pigkeeper`（白头巾+厚深蓝棉褂+扁担绿猪草竹筐）
  - Col 7: `youngman`（光头棕色短发+厚灰蓝棉袄+深色围巾）
  - Col 8: `auntie`（深蓝碎花头巾+暗青厚棉袄+手提小竹篮，保持纤巧体格）
- **冬季节日与冬季特殊人群**：冬季春节/荒年春节/冬季 `debate_speaker`/`debate_listener`/`audience` 若处于 `season === 'winter'` 时同步按冬装解析，保证严寒冬季全村视觉高度统一。
- **`verifySpatial.ts` 新增防变身铁律断言**：对全部 19 种角色 × 4 季节 × 晴雨 × 4 节日连续 1200 ticks 追踪每个 agent 的 `(state -> spriteKey, slot)`，硬断言 **0 跨性别、0 跨季节脱衣、0 跨角色借用精灵表**！

---

## 三、任务二：全建筑建成后院落生态与周边绿植杂物重构

### 1. 精确 PNG 轮廓 `margins` 与按当前期数动态锁定 `reserved`
- 在 `isoRenderer.ts` 的 `margins` 表中补齐全部 15 张公建精灵的实测 32px 列轮廓：
```ts
  clinic_t1: [[66,49,33,17,8,4,29,198], [33,18,8,3,15,31,47,198]],
  clinic_t2: [[56,28,5,13,27,42,57,71,84,98], [60,44,28,13,1,4,19,36,53,70]],
  clinic_t3: [[108,90,76,60,44,28,12,5,25,47,68,88], [73,54,37,20,4,3,18,34,50,66,81,98]],
  construction_site_v5: [[81,64,50,30,28,40,24,34,94], [52,37,21,6,1,11,27,43,59]],
  hq_granary_t1: [[52,47,39,30,22,15,24,33,44,57,70], [86,70,55,39,23,15,24,39,55,71,87]],
  hq_granary_t2: [[51,37,30,20,11,1,9,19,29,39,51,248], [79,62,45,28,11,2,7,23,41,58,76,248]],
  hq_granary_t3: [[75,61,47,34,20,4,3,24,25,21,45,66,296], [82,66,50,35,19,4,1,15,32,49,65,82,296]],
  industry_t1: [[68,58,48,39,30,22,19,51,64,79], [57,42,27,13,1,4,20,37,53,70]],
  industry_t2: [[49,38,34,26,18,14,30,43,56,70], [67,53,38,24,15,21,36,51,65,137]],
  industry_t3: [[65,56,35,18,18,5,10,18,10,9,61], [70,55,39,23,8,6,21,36,53,70,87]],
  militia_t1: [[27,17,6,3,8,26,159], [24,13,3,1,12,24,159]],
  militia_t2: [[49,36,26,13,3,15,15,18,13,29,65], [37,27,19,13,7,1,5,14,23,25,38]],
  school_t1: [[65,49,35,21,7,1,27,53], [35,20,4,1,16,34,52,143]],
  school_t2: [[60,48,38,28,18,7,1,20,43], [61,43,25,8,1,10,27,45,63]],
  school_t3: [[48,26,1,1,15,24,35,44,51,65,80], [76,59,42,25,9,1,10,28,45,63,81]],
```
- `placementContext(g)` 对 `slot_*` **仅锁定当前活跃的那 1 张建筑精灵**（`construction_site_v5` 或 `slots[id] + '_t' + level`），绝不再在 `Lv1` 时预锁 `Lv3` 巨型空地；未建时不锁。

### 2. 公建大门校准 + 柔和院落前坪 + 专属生态绿植杂物
- **门路锚点修正**（`isoWorld.ts`）：
  - `slot_education`：门口偏移向左微调至贴合西南门台阶（`x - 42, y - 16` 左右，避开 `school_t3` 正南菜园栅栏、兼顾 `t1` 西南台阶与 `t2` 南门）；
  - `slot_industry`：门路接入西南机房门与南门之间前坪（`x - 36, y - 12`），消除撞墙感；
  - `hq_granary`：在 `ground.ts` 补一条从大队部南台阶直通广场北沿的短青石踏步带（宽度 `46px`），消除大队部与广场间突兀的裸绿草缝。
- **院落柔和前坪**（`ground.ts`）：对每座已建成公建，在门前与南向墙角绘制柔和羽化的夯土/碎石过渡坪（`t1` 村校/卫生室/民兵驻地前坪显著自然过渡到主路，`construction_site_v5` 下铺柔和泥土工地垫）；`industry_t1` 东南水碓落水处补小块湿润河石与浅草渍。
- **建成后周边生态回填**（`isoRenderer.ts` `scenery(g)`）：
  - 全部 4 座已建公建（无论 `underConstruction` 或 `Lv1/Lv2/Lv3`）与 `hq_granary` 周边，均设置**确定性、自适应当前轮廓的院周生态布置**：
    - 屋后（NW/N/NE 侧，避开烟囱、红旗、窗灯）：每座配 **2–3 棵遮荫乔木/果树/竹丛**（村校配苦楝/柚子/桂花，卫生室配桂花/樟树/芭蕉，工坊配马尾松/樟树，民兵驻地配马尾松/榕树/竹丛，粮仓后侧配 2 棵樟/桂树）；
    - 墙侧与空草缘（严避正门、黑板、窗户、`clinic_t3` 双门与 `militia_t2` 爬梯）：每座配 **5–8 处低矮花草/灌木/喀斯特山石** + **1–2 处契合主题的生活杂物**（如水缸柴堆/板车/碎石，不重复克隆）；
    - 允许摇曳草簇 `grassPositions` 贴近建筑真实 `margins` 外沿生长，彻底消灭 400×340 光秃死区！
- **`verifySpatial.ts` 硬门禁**：在 `Lv1 / Lv2 / Lv3` 下，全部 4 座公建周边 `440×320px` 范围内必须各有 **`nearTrees >= 2`、`nearPlantsAndRocks >= 5`、`nearGrass >= 28`**，且 0 遮窗、0 堵门、0 穿墙！

---

## 四、任务三：坡田 / 梯田 / 林坡全面接入 Dots 真实像素地貌底板

### 1. 彻底清除全部丑陋纯代码地貌绘制
- **删除** `ground.ts:303-308` 四队林坡 27 条等高线波浪线及粗糙的径向大黄/大黑绿斑块；
- **删除** `isoRenderer.ts:701-708` 树脚 3 层发光抛物线香蕉弧（“鱼鳞坑”）；
- **删除** `ground.ts:309-314` 三队梯田顶缘 14px 灰色乐高柱状图方块；
- **删除** `ground.ts:435-445` 与 `isoWorld.ts` `terraceAccess` 90° 电路板小道与梯子横杠；
- **删除** `ground.ts:446-457` 二队坡田右侧发光 `rill` 细管与漂浮米色多米诺小台阶；
- **删除** `ground.ts:377-408` 对 `team2_slope` 的条形码草竖线以及对 `team3_terrace` 的 3 杠水泥看台与 Atari 青色方块溢水口。

### 2. 冻结 V14 有机收尖田块几何与 Dots 底板精准锚点
在 `isoWorld.ts` 中将 `team3_terrace`（8 阶）、`team2_slope`（5 阶）、`team4_forestry`（4 块）更新为通过 0 冲突校验的平滑收尖轮廓（与 `work_v14/guides/*.png` 100% 一致）：
- **二队缓坡底板** `public/assets/pixel_v14/terrain/slope_team2_v14.png`：`480 × 700`，锚定左上角 **`(124, 810)`**（覆盖 `x=124..604, y=810..1510`）；
  - `t2Heights`: `[0, 118, 244, 376, 504, 622]`
  - `t2Limits`: `[[208,534],[162,558],[148,566],[174,554],[226,544]]`
  - `t2Rim(x,i)`: `846 + t2Heights[i] + (19 + 2.2*i)*u*u + 0.095*(x-348) + 14*Math.cos(x/108 + i*0.48) + 5*Math.sin(x/64 - i*0.35)` (`u=(x-348)/230`)，`wall=22`, `taperL=[48,54,52,48,44]`, `taperR=[44,48,50,46,42]`，平滑椭圆弧收敛 `s = u >= 1 ? 1 : 0.14 + 0.86*Math.sqrt(Math.max(0, 1 - (1-u)*(1-u)))`。
- **三队梯田底板（Lv1 旱坡 / Lv2–3 青石水梯田）**：
  - `public/assets/pixel_v14/terrain/terrace_lv1_earth_v14.png`：`1560 × 600`，锚定左上角 **`(2610, 370)`**；
  - `public/assets/pixel_v14/terrain/terrace_lv3_stone_v14.png`：`1560 × 600`，锚定左上角 **`(2610, 370)`**；
  - `t3Heights`: `[0, 56, 118, 186, 256, 328, 398, 464, 526]`
  - `t3Limits`: `[[2624,4128],[2712,4144],[2958,4096],[3068,4138],[3114,4088],[3172,4124],[3386,4064],[3468,4018]]`
  - `t3Rim(x,i)`: `404 + t3Heights[i] + (54 + 3.8*i)*u*u + 15*Math.sin(x/165 + i*0.42) + 7*Math.cos(x/92 - i*0.55)` (`u=(x-3500)/920`)，`wall=20`, `taperL=[44,56,62,54,66,58,52,48]`, `taperR=[54,48,60,52,58,50,54,50]`。
  - `basinOutflow[1] = [2650, 465]` 严格落入 `fields[0]`（`y∈[440,471]`）。
- **四队林坡底板** `public/assets/pixel_v14/terrain/forestry_slope_v14.png`：`550 × 680`，锚定左上角 **`(3640, 1000)`**（严格位于 `x>=3640` 东侧坡地，绝不穿透村内平地农舍）；
  - `team4` 4 块自然等高线红壤蔗田（`env = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.52)`）：
    - `[4008, 4152]`, `mid = 1076 + 10*sin((x-4008)/52) - 0.06*(x-4080)`, `depth = 74 + 12*sin((x-4008)/48)`
    - `[4006, 4160]`, `mid = 1198 + 12*cos((x-4006)/58) + 0.05*(x-4080)`, `depth = 70 + 10*cos((x-4006)/44)`
    - `[3748, 4008]`, `mid = 1370 + 16*sin((x-3748)/76) + 0.00028*(x-3880)**2`, `depth = 88 + 14*sin((x-3748)/70)`
    - `[3824, 4118]`, `mid = 1542 + 15*sin((x-3824)/84) + 0.00025*(x-3970)**2`, `depth = 98 + 16*cos((x-3824)/78)`
- **动态层协同规则**：
  - 对由 Dots 底板承载的 `team2_slope` / `team3_terrace` / `team4_forestry`，`ground.ts` 直接贴绘对应底板 PNG，**不再用代码覆盖其外框 `bund()` 与石坎/草坎**；仅在田面内优雅叠加：① 春耕翻泥（`mud` 半透明深泥质感）；② 水田反光底膜与 `water.ts` 实时波纹（`paddy`）；③ 1983 分田窄埂（`ridges`）；④ 全图季节整体调色（`pal.tint`）；⑤ 动态摇曳作物（`rice_sway_v5` / `corn_sway_v6` / `sugarcane_sway_v5`）。
  - 农忙小人路径：从 `terrace (3035,725)` / `slopeBank` / `caneBank` 经自然折线沿田埂缓步走入对应田阶，不绘制任何额外代码小道。
  - 疏开四队甘蔗田南缘：调整 `safeSpot()` 对 `team4_forestry` 南侧的乔木禁区（`y` 向下多留 `42px` 树冠缓冲），防止大榕树/樟树树冠压埋半块甘蔗地。

---

## 五、任务四：额外自检出的 7 项地图缺陷全量清零

1. **修复 `construction_site_v5.png` 白色雪斑坏底**：Dots 原位清理顶部泥缘与石板上的纯白斑块，保持 `280×205` 与现有阴影/锚点 100% 兼容。
2. **公建大门对齐 + 粮仓南台阶直通广场**：见第三节。
3. **河岸石入水防骑墙**：`ground.ts` 中北岸 `stones` 下移至 `north(x) + 22 + noise(i) * 10`，南岸维持 `south(x) - 18 - noise(i) * 6`，确保石头与水花完全处于河水浅滩内，0 切穿砖石驳岸。
4. **修复宽桥 SW/NE 引道接缝 + 消除断头土路**：
   - 柔化宽桥 SW 端 `levee` 分叉角度并圆润收口，拓宽 SW 桥口引坪覆盖全桥宽，柔和羽化 NE/SW 桥面衔接土路；
   - 优化 `valley -> paddyW` / `valley -> paddyE` 使两条短支路圆润收束到水田边埂处，不再悬断在空草坪里。
5. **消除东北角电杆穿芭蕉树 + 去重镜像道具**：
   - `safeSpot()` 对 `tree` 增加对全部 `powerGrid` 电杆（`±38px` 水平、`y` 向上 `150px` 树冠区）的硬避让，并同步在 `verifySpatial.ts` 加断言；
   - 分散东北角两架紧挨的相同晾衣杆及晒谷场东侧紧挨的两架相同风谷车（错开距离与视觉配组）。
6. **猪圈等距斜角土坪 + 拖拉机防追尾**：
   - 将 `ground.ts` 猪圈底泥 `yard` 改为贴合 `pigsty_pen_v12` 2:1 等距围墙的柔和斜向圆角土坪（去掉突兀方耳）；
   - `isoEntities.ts` 中两辆行驶在村道上的 `tractor` 增加同向间距防追尾缓冲（当后车距前车 `< 115px` 时减速/避让，杜绝轮子穿模）。
7. **1983 终章人群自然微错位 + 分水池西南空槽收口 + 防踩左上晒席**：
   - `finalAssembly` 36 位听众引入 `±8px` 确定性微错位与自然交错微调，打破机械军训方阵；
   - 在分水池西南断头小水槽旁放置一簇天然灌木+山石（或柔和草洼）自然收口；
   - 加严 `square` 西北侧老人步行路径距左上晒谷席的避让边距（`+12px`），杜绝偶发踩席边。
