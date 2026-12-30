# 《红旗公社：生产大队》V14 像素美术与真实地貌底板生产规格书（Art Spec）

本规格书专供 **ChatGPT Dots（NB3 像素管线）** 执行 V14 美术生产。
**严守“先样片抽检、合格后全量批产”铁律**：先仅生产 **Pilot Batch（3 件样片）** 落盘至 `work_v14/pilot/`，待主控逐像素放大验收通过后，再生产 **Full Batch（其余 14 件成品）**。

---

## 全局像素铁律（硬门禁，1 项不过即打回）
1. **画风与色板 100% 统一**：严格对齐本项目桂北水乡温暖像素画风。必读本地基准图：
   - 地面与石墙基准：`public/assets/pixel_v5/tiles/tile_grass_v5.png`、`tile_dirt_v5.png`、`tile_stone_terrace_wall_v5.png`、`public/assets/pixel_v11/nature/karst_rocks_v11.png`
   - 人物基准：`public/assets/pixel_v5/sprites/villager_farmer_s64.png`、`public/assets/pixel_v8/sprites/villager_winter_male_s64.png`、`villager_winter_female_s64.png`、`villager_rain_cape_s64.png`、`public/assets/pixel_v12/sprites/villager_idle_poses_v12_s64.png`、`public/assets/pixel_v13/sprites/villager_idle_missing_v13_s64.png`
2. **真像素与纯净透明底**：
   - 所有角色精灵必须是 crisp 1:1 Nearest-Neighbor 原生像素，**透明底 `alpha ∈ {0, 255}`**，严禁半透明毛边/棋盘格/白边，**不要自带地面投影**（引擎实时烘焙投影）；
   - 所有地形底板（`pixel_v14/terrain/`）外围草缘可做自然零散草簇/像素颗粒过渡到完全透明 `alpha = 0`，但主体坡坎、石墙、田埂与土面必须保持 crisp 真像素颗粒感（严禁高斯模糊涂抹感、油画糊边或矢量平滑渐变！）。
3. **1:1 严格对齐引导图（地形铁律）**：
   - 所有地形底板必须严格按 `work_v14/guides/*.png` 的像素坐标与田块轮廓绘制（田面边界误差 `≤ ±2px`），**严禁把庄稼（水稻/玉米/甘蔗）、人物、水牛或亮青色死水面画死在底板里！**（庄稼、水波反光与四季调色均由引擎实时叠在空田面上）。
4. **角色比例铁律**：成人非透明身高 `54–58px`，儿童 `36–40px`，所有 `64×64` 单格脚底统一精准对齐 **`foot_y = 58`**，头顶/道具严禁裁切。

---

## 第一批：样片抽检批（Pilot Batch — 共 3 件，先输出至 `work_v14/pilot/` 待主控审定！）

### Pilot 1 · 二队丘陵缓坡真像素底板：`work_v14/pilot/slope_team2_v14.png`
- **尺寸**：严格 **`480 × 700`** PNG（透明边缘，覆盖世界坐标 `x=124..604, y=810..1510`）。
- **必须参照**：
  1. 1:1 轮廓引导图：`work_v14/guides/guide_team2_slope.png`（5 阶平滑收尖的浅弧形缓坡台地，田面为淡褐土色、南坡坎为橄榄褐、田埂为浅黄绿，外围绿底最终应完全抠成透明或柔和碎草像素过渡到 `alpha = 0`）；
  2. 真实桂北丘陵缓坡梯田实拍地貌特征（缓坡夯土草坎、以草固土、圆润连贯的自然田埂、无生硬垂直切墙）。
- **画面内容要求**：
  - **5 阶层层缓降的桂北丘陵草土台地**：每一阶南侧坡坎为**柔和丰满的青草夯土斜坡坎**（深浅交错的手绘像素草皮与少量暖褐红壤露土肌理，圆润过渡，严禁画成竖条形码或僵直色带！）；
  - **自然圆润的弧形泥土田埂**：田块左右两端随引导图自然收尖、缓坡融入草坡，严禁断头台式垂直切边；
  - **田面留空为细腻微湿泥土像素底纹**（色调参考 `tile_dirt_v5.png` 略带温润田泥灰褐，**严禁画任何稻苗、水草、人或大块亮青色水！**）；
  - **右侧坡肩零星点缀 2–3 级嵌在草坎里的朴素青石小踏步**（自然融于草坡，**绝对不要**画右侧竖直水沟/水管，也不要画悬空多米诺木块！）；
  - 最外圈自然融进 `tile_grass_v5.png` 色调后羽化至 `alpha = 0`（严禁出现硬方框边界）。

### Pilot 2 · 老翁冬装走路精灵：`work_v14/pilot/villager_elder_winter_s64.png`
- **尺寸与网格**：**`512 × 128`**（**8 列 × 2 行**，单格 `64 × 64`，`foot_y = 58`）。
- **行定义**：Row 0 = 前向（SE）8 帧自然行走；Row 1 = 背向（NE）8 帧自然行走（严格零眼睛/露脸）。
- **身份锚定**：严格对照 `public/assets/pixel_v11/sprites/villager_elder_s64.png` 的身形比例、白发白胡须、微倾老者神态与手中木拐杖，以及 `public/assets/pixel_v8/sprites/villager_winter_male_s64.png` 的冬季棉袄厚实布料像素质感——给老翁换上**深黑/炭灰旧布棉帽（微露花白鬓发）、厚实深藏青/暗灰对襟棉袄、暗褐棉裤与棉布鞋**，手中仍拄稳木拐杖。

### Pilot 3 · 春夏秋+冬装男工缺口作业帧表：`work_v14/pilot/villager_work_missing_v14_s64.png`
- **尺寸与网格**：**`256 × 256`**（**4 列 × 4 行**，单格 `64 × 64`，`foot_y = 58`，全部 SE 前侧向 4 帧循环动画）。
- **4 行严格锚定各自走路原图（绝对禁止换脸/换帽/换衣色！）**：
  - **Row 0 (`auntie` 村妇大婶田间/晒谷劳作)**：严格锚定 `public/assets/pixel_v12/sprites/villager_auntie_s64.png`（深蓝底小白点碎花头巾、纤巧体格、深藏青斜襟褂、深蓝裤黑布鞋），4 帧俯身挥镰割稻/翻谷动作（自然收起小竹篮于身旁或徒手劳作，发饰衣裤鞋 100% 与原图一致）。
  - **Row 1 (`youngman` 壮劳力青年下田劳作)**：严格锚定 `public/assets/pixel_v12/sprites/villager_youngman_s64.png`（光头棕色蓬松短发、灰蓝挽袖衬衫、**肩搭白汗巾**、深褐裤草鞋，**严禁戴草帽！**），4 帧干练挥锄/收割动作。
  - **Row 2 (`crew` 修渠工修堤/砌石劳作)**：严格锚定 `public/assets/pixel_v6/sprites/villager_crew_s64.png`（**尖顶竹斗笠、系红领巾、深蓝短褂、卡其腰带、深褐裤草鞋**，严禁画成灰布帽泥瓦工！），4 帧挥镐夯土/搬石修渠动作。
  - **Row 3 (`winter_male` 冬装男工搬运/修整劳作)**：严格锚定 `public/assets/pixel_v8/sprites/villager_winter_male_s64.png`（**深灰黑冬棉帽、深藏青盘扣厚棉袄、深褐棉裤与黑布鞋**），4 帧冬日抬麻袋/整修堤坝动作（取代冬天误切的夏装挑夫与夏装泥瓦工！）。

---

## 第二批：全量批产（Full Batch — 须待主控审核 Pilot 1–3 全部通过后才启动！）

### A. 剩余 3 套真实桂北地貌底板（输出至 `public/assets/pixel_v14/terrain/`）

1. **`terrace_lv3_stone_v14.png`**（**`1560 × 600`**，锚点 `(2610, 370)`）— **三队龙脊式青石水梯田底板（Lv2–3）**
   - **强烈建议分左右两半高分辨率拼接**（`work_v14/guides/guide_team3_left.png` `800×600` + `guide_team3_right.png` `800×600`，中间 `40px` 重叠区域无缝像素拼合为 `1560×600`，确保像素清晰度 100% 匹配游戏草地！）。
   - **参考实景**：真实广西龙脊梯田航拍（错落干砌青灰喀斯特石坎、青苔缝隙、柔和弧形等高线、自然收尖的月牙端头）。
   - **细节要求**：
     - 8 阶石坎严格沿 `guide_team3_terrace.png` 轮廓，采用类似 `tile_stone_terrace_wall_v5.png` 的手绘不规则乱石干砌像素肌理（绝非 3 条平直横杠！）；
     - 顶部山脊（Terrace 0 北沿）改为**自然起伏的桂北喀斯特苔石山坡肩与零星低矮灌草**（彻底消灭乐高柱状图灰条！）；
     - 第 0 阶西北角（引导图蓝点处 `(40, 95)`）雕琢一处朴素的青石引水豁口承接分水池出水；在第 1/3/5 阶石坎隐约嵌入 3 处极小的竹筒/青石跌水豁口（绝非 Atari 青色方块！）；
     - 在西侧靠近 `terrace` 村道处（第 3–5 阶圆润西肩），仅于坡坎草肩内嵌数级天然粗青石小踏步，**绝对不画独立 90° 电路板小道！**
     - 田面留空为细腻青灰湿泥底色（无稻苗、无死水波纹），外围草缘自然过渡至 `alpha = 0`。

2. **`terrace_lv1_earth_v14.png`**（**`1560 × 600`**，锚点 `(2610, 370)`）— **三队初始红壤旱坡梯田底板（Lv1）**
   - 严格共享 `guide_team3_terrace.png` 完全一致的 8 阶轮廓（同法左右高精拼接），但材质为**未砌青石的桂北粗放红黄壤旱坡土坎**：赤褐/暖赭红壤（`#9d5230`/`#b56b3e`/`#743b22`）配荒草斜坡坎与零星原生碎石灰岩，干松红黄耕土田面（供引擎叠种玉米 `corn_sway_v6`），无石墙、无电路板小道、无乐高顶齿。

3. **`forestry_slope_v14.png`**（**`550 × 680`**，锚点 `(3640, 1000)`）— **四队山坳林坡与红壤蔗地底板**
   - 严格按 `work_v14/guides/guide_team4_forestry.png` 绘制：
   - **彻底摒弃任何等高线波浪线条与树脚圆弧！**
   - 用柔和自然的桂北山坳腐殖泥草、碎松针、零星苔藓山石坡肩与轻微东南向斜坡阴影表现山坡立体感；
   - 引导图中的 4 块田块画成**桂北红壤坡垄甘蔗耕地**（顺坡微倾的红褐耕垄底纹 + 矮朴素草土/原生乱石低坎，不含甘蔗株，供引擎叠种 `sugarcane_sway_v5`）；
   - 西缘（`x` 靠近左边界）彻底柔化至 `alpha = 0`，绝不出现竖直切线或侵入西侧平地民居。

### B. 其余 8 套冬装走路表 + 1 套 9 合 1 冬装待机表 + 1 套冬/雨扩展作业表（输出至 `public/assets/pixel_v14/sprites/`）

- **8 套冬装走路表**（均 **`512 × 128`**，8 列 × 2 行，Row 0 前向 / Row 1 背向，`foot_y = 58`，严格锚定各自原版走路图脸型/发型/道具/身形）：
  1. `villager_cadre_winter_s64.png` ← 锚定 `villager_cadre_s64.png`（黑短发+厚炭灰棉中山装/棉大衣+黑长裤+左腋褐皮夹）
  2. `villager_grandma_winter_s64.png` ← 锚定 `villager_grandma_s64.png`（银白发髻+暗青/褐厚棉袄+保暖围巾+深色裤布鞋）
  3. `villager_youth_winter_s64.png` ← 锚定 `villager_youth_s64.png`（**双麻花辫**+军绿厚棉大衣/夹袄+斜挎绿帆布书包+深灰裤）
  4. `villager_child_boy_winter_s64.png` ← 锚定 `villager_child_boy_s64.png`（矮小男童身高 `38–40px`+深色护耳棉帽+厚蓝小棉袄+深裤布鞋）
  5. `villager_child_girl_winter_s64.png` ← 锚定 `villager_child_girl_s64.png`（矮小女童身高 `36–38px`+双小辫+暗红/枣红碎花小棉袄+斜挎小布包）
  6. `villager_pigkeeper_winter_s64.png` ← 锚定 `villager_pigkeeper_s64.png`（白头巾+厚深蓝棉褂+扁担与两筐绿猪草+深裤布鞋）
  7. `villager_youngman_winter_s64.png` ← 锚定 `villager_youngman_s64.png`（光头棕色蓬松短发+厚灰蓝对襟棉袄+暗灰围巾+深褐棉裤）
  8. `villager_auntie_winter_s64.png` ← 锚定 `villager_auntie_s64.png`（**纤巧体格**+深蓝碎花头巾+深藏青厚棉袄+手提小竹篮+深蓝棉裤）
- **1 套 9 合 1 冬装正背站立待机表**：
  - `villager_idle_winter_v14_s64.png`（**`576 × 128`**，**9 列 × 2 行**，单格 `64 × 64`，`foot_y = 58`；Row 0 前向稳立 / Row 1 背向稳立）：
  - Col 0..8 依次 100% 像素级锚定：`cadre`、`elder`、`grandma`、`youth`、`child_boy`、`child_girl`、`pigkeeper`、`youngman`、`auntie` 各自的冬装走路表！
- **1 套冬/雨扩展作业表**：
  - `villager_winter_work_extra_v14_s64.png`（**`256 × 192`**，**4 列 × 3 行**，单格 `64 × 64`，`foot_y = 58`）：
    - Row 0 (`pigkeeper_winter`)：严格锚定 `villager_pigkeeper_winter_s64.png`，冬装倒猪食/拌猪草 4 帧；
    - Row 1 (`youth_winter`)：严格锚定 `villager_youth_winter_s64.png`，冬装双辫知青执笔记录/整理农具 4 帧；
    - Row 2 (`rain_cape`)：严格锚定 `public/assets/pixel_v8/sprites/villager_rain_cape_s64.png`（斗笠+棕色多层草蓑衣），暴雨天挥锹巡堤/夯土 4 帧！

### C. 修复既有坏底建筑图（原位覆盖）
- **`public/assets/pixel_v5/buildings/construction_site_v5.png`**（保持精确 **`280 × 205`**，原图备份至 `work_v14/backup/`）：
  - 清除西北/北缘泥土坡与青石地面上的所有纯白雪斑和黑色枯枝杂线，自然修补为温暖泥土、青苔与青石砖面，其余竹脚手架、三角木吊架、红旗、灰泥池与轮廓尺寸 100% 原样保留！
