# 《红旗公社：生产大队》V13 像素美术、衰老立绘与场景 CG 生产规格书（Art Spec）

本规格书专供 **ChatGPT Dots（NB3 原技能 `nb3-pixel-craft` / `nb3-pixel-prop-craft`）** 执行 V13 阶段一美术生产与像素无损提取。所有原图须留档至 `work_v13/raw/`，验收成品输出至 `public/assets/pixel_v13/`、`public/assets/portraits/`、`public/assets/scenes/`。

---

## 全局像素铁律（硬门禁，1 项不过即返工）
1. **统一画风与调色盘**：严格对齐本项目桂北水乡温暖像素画风（标杆：`public/assets/pixel_v5/sprites/villager_farmer_s64.png`、`public/assets/pixel_v6/props/bridge_ramps_v6.png`、`public/assets/pixel_v11/props/village_details_v11.png`、`public/assets/portraits/mo_youcheng_elder.png`、`public/assets/scenes/event_v12_night_debate.png`）。
2. **真像素与纯净透明底**：所有 `pixel_v13/` 精灵/道具/桥图必须是 crisp Nearest-Neighbor 原生像素（严禁半透明毛边/抗锯齿灰边/棋盘格残留），严格透明背景 `alpha ∈ {0, 255}`，**不要自带地面投影**（引擎实时动态烘焙投影）。
3. **严格尺码与脚底对齐**：每个单元格尺寸与 `foot_y` 精确到像素，严禁裁切头顶/脚底/车轮/栏杆。
4. **防偷懒关联比例校验**：拖拉机车手身高必须与 `villager_farmer_s64.png`（非透明身高 `56px`）1:1 一致；宽桥净宽必须装得下新拖拉机挂车；独立站立角色必须与各自走路原图色板/服装/头身比几乎 100% 吻合（禁止张冠李戴或发胖缩水）。

---

## Batch 1A + 1B：地图核心精灵、宽桥、真人比例拖拉机与修正道具（共 6 套，输出至 `public/assets/pixel_v13/`）

### 1. `public/assets/pixel_v13/sprites/villager_idle_missing_v13_s64.png`
- **尺寸与网格**：`384 × 128`（**6 列 × 2 行**，单格 `64 × 64`，脚底落在每格 `y = 58`）。
- **行定义**：
  - **Row 0（前向 / SE 正面微斜）**：双脚稳稳并立着地（绝不抬脚！），自然静态站姿；
  - **Row 1（背向 / NE 背面微斜）**：双脚稳稳并立着地，背面静态站姿。
- **6 列角色（必须像素级锚定各自走路原图的头发、衣色、裤色、道具与身形！）**：
  - **Col 0 (`cadre` 干部)**：严格锚定 `public/assets/pixel_v12/sprites/villager_cadre_s64.png` —— 梳理整齐的黑短发、深蓝灰中山装、**深藏青/黑色长裤**、左腋夹褐色皮面笔记本/文件夹、黑布鞋。**严禁画成教师的卡其裤与棕发！**
  - **Col 1 (`crew` 修渠工)**：严格锚定 `public/assets/pixel_v6/sprites/villager_crew_s64.png` —— 头戴**尖顶竹斗笠**、深蓝短褂挽袖、**肩扛圆木/木杠**、深色工装裤、草鞋。**严禁丢掉斗笠和圆木变成泥瓦工！**
  - **Col 2 (`pigkeeper` 养猪饲养员)**：严格锚定 `public/assets/pixel_v12/sprites/villager_pigkeeper_s64.png` —— 白头巾束发、蓝褂、肩挑扁担与两只装满绿猪草的竹筐、深色裤、草鞋（Row 0 正面、Row 1 背面双全！）。
  - **Col 3 (`auntie` 村妇大婶)**：严格锚定 `public/assets/pixel_v12/sprites/villager_auntie_s64.png` —— **必须保持纤巧身形（非透明宽 19–21px、高 53px，严禁发胖拉宽！）**、深蓝底小白点碎花头巾、深藏青斜襟褂、手提小竹篮。
  - **Col 4 (`youngman` 青年壮劳力)**：严格锚定 `public/assets/pixel_v12/sprites/villager_youngman_s64.png` —— 灰蓝挽袖衬衫、肩搭白汗巾、深褐裤、身宽 ~20px、高 56px。
  - **Col 5 (`builder` 泥瓦工匠)**：严格锚定 `public/assets/pixel_v5/sprites/villager_builder_s64.png` —— 灰色圆顶工作帽、浅灰蓝短褂、棕色腰间工具带、深色裤、高 56px。

### 2. `public/assets/pixel_v13/props/bridge_wide_v13.png`
- **尺寸**：`384 × 210`（单图，底部居中锚点，透明底）。
- **参考**：`public/assets/pixel_v6/props/bridge_ramps_v6.png` 的 2:1 等距斜向跨河姿态（左下 SW 引坡 → 右上 NE 引坡，单孔青石拱跨河）。
- **核心改动**：
  - 彻底摆脱旧桥仅容单人的窄桥面，将**双栏杆之间的桥面行车道净宽拓宽至 `58–66px`**（双人并肩或手扶拖拉机挂车可宽裕居中通行，不碰栏杆！）；
  - 夯实宽体青石砌拱券、两岸斜坡青石护墙与低矮稳固的石木混合栏杆，桥面铺泥土碎石夹青石条车辙质感；
  - 桥拱净空足够宽敞，便于下方 `bamboo_raft_boatman_v12` 撑竹筏顺流穿过。

### 3. `public/assets/pixel_v13/sprites/hand_tractor_v13_s64.png`
- **尺寸与网格**：`512 × 192`（**4 列 × 2 行**，单格 `128 × 96`，落地脚线 `foot_y = 86`）。
- **行定义**：Row 0 = 向右下行驶（SE），Row 1 = 向右上行驶（NE），4 帧轮子滚动 + 柴油机微震 + 农机手步进动画。
- **核心比例铁律**：扶着工农-12 手扶拖拉机长把手的戴斗笠农机手，其**头身比例与身高必须 1:1 对齐 `villager_farmer_s64.png`（约 `54–56px` 高）**！红/军绿铁壳柴油机头、大号黑色人字花纹橡胶农机胎（直径约 `28–32px`）、前大灯、排气管与长扶手比例真实厚重，严禁画成玩具小车！

### 4. `public/assets/pixel_v13/sprites/hand_tractor_trailer_v13_s64.png`
- **尺寸与网格**：`704 × 208`（**4 列 × 2 行**，单格 `176 × 104`，落地脚线 `foot_y = 92`）。
- **行定义**：Row 0 = 向右下行驶（SE），Row 1 = 向右上行驶（NE），4 帧车轮滚动与挂车颠簸动画。
- **核心比例铁律**：坐在工农-12 手扶拖拉机挂车木座上的戴斗笠机手，其**头部和上半身尺度必须 1:1 对齐 `villager_farmer_s64.png`（严禁缩成小侏儒！）**；前半部工农-12 机头连结后半部宽实木栏双轮拖斗（满载麻袋谷物/青砖农资），总长约 `145–158px`，总高约 `80–88px`，机械气势饱满。

### 5. `public/assets/pixel_v13/props/event_plaza_props_v13.png`
- **尺寸与网格**：`512 × 256`（**4 列 × 2 行**，单格 `128 × 128`，底部基线 `foot_y = 118`）。
- **核心修复**：替换比例偏大 2×–3× 的 `event_plaza_props_v12.png`，**严格以 `56px` 高的村民为标尺重绘比例**：
  - `(0,0)` 春节打糍粑石臼、木槌与矮凳竹蒸笼（石臼高 `~22–26px`，蒸笼顶高 `~34px`，约为人腰高）
  - `(1,0)` 八一河滩红布凉茶棚与陶茶缸（保持棚架自然高度 `~74–82px`，人可立于棚前）
  - `(2,0)` 中秋柚子竹篮与矮竹桌茶碗（单颗柚子 `~7–9px`、竹桌高 `~20–24px`，绝不比人头大）
  - `(3,0)` 夜间群众大辩论红布讲桌与左右两支架起火把（桌高 `~30–34px`，火把顶高 `~68–76px`）
  - `(0,1)` 1976 追悼大会黑纱白花灵台（桌与帷幕宽 `~96px`、高 `~76–82px`，庄重肃穆）
  - `(1,1)` 1976 素白菊花松枝花圈竹架（**缩小至真实人胸~人头高度 `~60–68px`**，绝不再比灵台和电杆还巨硕！）
  - `(2,1)` 秋收晒粮工具组：木谷耙、竹扫帚与满谷竹筐（竹筐高 `~26–30px`、耙帚斜靠高 `~46–52px`，真实趁手农具比例）
  - `(3,1)` 养猪场旁剁猪草木墩、青草竹箕与木提桶（木墩高 `~18–22px`、木桶高 `~22–25px`，绝不高于猪圈石墙和饲养员！）

### 6. `public/assets/pixel_v13/props/drying_mats_large_v13.png`
- **尺寸与网格**：`640 × 160`（**4 列 × 2 行**，单格 `160 × 80`，2:1 等距透视）。
- **内容**：
  - **Row 0（晴天秋收大晒谷席 × 4 变体）**：比旧版 `drying_mats_v8` 更大更厚实的宽大编织竹席，厚厚铺满金黄澄亮稻谷，带木耙推开的金黄波浪谷纹、角落配小簸箕或谷扒，4 格形态各异（长方大席/圆角大席/双拼宽席），使晒谷场铺开后呈现壮观金黄海！
  - **Row 1（雨天抢盖大号油布粮垛 × 4 变体）**：收拢堆高的厚实稻谷堆覆以深灰绿/褐黄油布篷布，四角压青石防风，旁边卷放粗竹席筒，比例饱满扎实。

---

## Batch 1C：跨年代变老 & 辩论拍案人物立绘（共 10 张，输出至 `public/assets/portraits/`）

- **统一规格**：全部 **`384 × 384`** PNG，严格延续现有 `public/assets/portraits/` 半身像素立绘风格、构图边距、暖米纸/透明背景与笔触（对照每名角色各自年轻原立绘和已有 `mo_youcheng_elder.png`/`liang_fusheng_elder.png`/`mo_xiuying_elder.png` 的衰老质感）：
  1. `mo_youcheng_1966_stern.png` — 中年莫有成（45–57 岁，参照 `mo_youcheng_1966.png`）**严厉质询/拍案表情**（眉峰紧锁、目光如炬、举手/按账本据理力争），供 1966–1978 干部大会辩论使用。
  2. `mo_youcheng_elder_stern.png` — 老年莫有成（58–62 岁，参照 `mo_youcheng_elder.png`，两鬓斑白、面容饱经风霜）**严厉质询/拍案表情**，供 1979/1983 干部大会辩论使用。
  3. `qin_guoxing_elder.png` — 中年覃国兴（44–48 岁，参照 `qin_guoxing.png`，保留眉眼辨识度，添成熟抬头纹与深蓝农机厂工装、沉稳干练）。
  4. `barefoot_doctor_lian_elder.png` — 中年梁春莲（47–51 岁，参照 `barefoot_doctor_lian.png`，双鬓添微霜白发、眼角细纹、深蓝白领医褂与旧红十字药箱，温和坚毅）。
  5. `huang_yuezhen_elder.png` — 老年黄月珍（60–64 岁，参照 `huang_yuezhen.png`，灰白发髻、岁月中添皱纹、朴素蓝布褂配袖套与老铜钥匙）。
  6. `wei_shugen_elder.png` — 老年韦树根（61–65 岁，参照 `wei_shugen.png`，古铜沧桑面容、斑白短发、眼角深纹，精干老农气质）。
  7. `lu_guilan_elder.png` — 中老年陆桂兰（56–60 岁，参照 `lu_guilan.png`，深色碎花头巾下露花白鬓发、坚韧朴实面容）。
  8. `pan_shoushan_elder.png` — 老年潘寿山（69–73 岁，参照 `pan_shoushan.png`，满头银白、脸颊清癯、眼底倔强犹存）。
  9. `meng_qingyun_elder.png` — 老年蒙庆云（59–63 岁，参照 `meng_qingyun.png`，两鬓灰白、额纹加深、沉稳老队长神态）。
  10. `lu_mingde_elder.png` — 老年陆明德（66–70 岁，参照 `lu_mingde_stern.png`，白发梳整、微显疲惫沧桑的褪色灰中山装老干部）。

---

## Batch 1D：1980 / 1982 / 1983 晒谷场分田与终章群众大会专属场景横幅 CG（共 3 张，输出至 `public/assets/scenes/`）

- **统一规格**：全部 **`1024 × 576`**（16:9）像素风叙事场景横幅，严格对齐 `public/assets/scenes/event_v12_night_debate.png` 与 `event_v12_mid_autumn.png` 的桂北喀斯特水乡温暖像素插画质感（无文字水印）：
  1. `event_v13_1980_contract_debate.png` — **1980 秋夜·晒谷场包产试水群众大辩论**：白炽灯泡与松明火把映照青石板晒谷场，木桌上摊着 75 号文件摘录与秋收产量账本，前排强劳力壮汉与老农、妇女隔桌激烈争论“联产到组 vs 包产到户”，身后是桂北喀斯特夜峰与老樟树。
  2. `event_v13_1982_eve_assembly.png` — **1982 秋夜·一号文件与分田前夜公决夜会**：红旗大队公告墙贴出新抄的一号文件红头纸，晒谷场灯火通明，桌上并排摊开田界图、修配厂总账、青石干渠图与五保花名册，满场数百户社员神情凝重又热切地围坐商议。
  3. `event_v13_1983_final_assembly.png` — **1983 春·红旗生产大队最后一次社员群众大会**：四月暖阳金色暮光洒满青石板晒谷场，油桐白花随风轻落；高音喇叭与红旗下，白发苍苍的莫有成、拄杖的老黄阿满、莫秀英、梁福生以及四百八十户老中青三代社员围聚在老榕树下，庄重而动情地举起粗糙的手臂投下最后一票、封存二十六年账册。
