# 《红旗公社：生产大队》（1957–1983）V13 全面重构与精校总契约（Master Contract）

本文件是 V13 升级的**唯一权威架构、美术规格、地貌重构、剧情转轨、立绘衰老与质量门禁总契约**。所有协作角色（主控总指挥、内置浏览器 ChatGPT Dots / NB3 美术管线、本地 Codex CLI、本地反重力剧情子代理、干净上下文独立验收子代理）须严格遵守**零文件重叠边界**、**防偷懒关联联动铁律**与**每阶段独立验收铁律**。

---

## 一、核心铁律：防偷懒“关联耦合联动核查”与“干净上下文独立验收”

> **铁律 1 · 改一处必查全链路关联（反偷懒门禁）**：禁止只改主对象尺寸/位置而丢下相关附属对象不管（例如只拉大广场却不移北沿四件套、只删旧架却把新架扔河边）。每完成一项改动，施工方与验收方必须逐项核对下表全部耦合联动项：
>
> | 改动项 | 必须同步联动核校的关联项 |
> |---|---|
> | **晒粮场设施上移与扩大晒粮** | 高音喇叭、油灯柱/电杆路灯（pole #3/#8）、红旗杆、布告栏、大字报栏、批斗台/追悼灵台/夜会火盆桌/电影银幕/春节牌楼 **整体同步上移至 `y≈1092..1108`**；同步扩大 `DRYING_MATS` 单席规格与铺排覆盖率（`36%–44%`）；同步扩容雨天油布盖粮垛 `coveredMats` 及其阴影；同步更新 `obstacles`、`RAIN_PUDDLES`、`powerGrid` 悬链电线、1966–67 集会听众站位（严禁踩席）、演讲听众区 `seatOffsets`、追悼花圈/夜会/1983 终章大会站位与镜头聚焦。 |
> | **宽体石桥与真人比例拖拉机** | 新桥 `bridge_wide_v13`（净宽 ~58–66px）同步拓宽 `NE`/`SW` 桥面与南北引道；同步更新 `onBridgeDeck` 判定、桥墩浪花坐标、桥下竹筏 `boat(t)` 遮挡范围、路灯 #5 水面倒影；同步接入真人等比 `hand_tractor_v13_s64`（128×96）与 `hand_tractor_trailer_v13_s64`（176×104）及脚底对齐与投射阴影；确保拖拉机在桥面与晒谷场均与步行农民 `56px` 1:1 比例自洽、轮子不穿栏杆。 |
> | **农舍院落道具就近归位** | 不仅移动 6 处 `drying_racks_split_v12`（3 晒粮 + 3 晾衣），还必须同步将 `village_details_v11` 全部 3 处菜园瓜架、3 处柴棚水缸、2 辆板车、3 处草垛收归 18 栋农舍屋侧/院旁（距所属农舍 `≤ 170px`、距河岸 `≥ 120px`、不堵门不挡路），风谷车归位粮仓/晒坪边缘；彻底清空河岸与北干渠乱摆道具。 |
> | **未建空地野地化** | `reserved` 改为按当前可见状态动态计算；四块未建空地（学校/医务室/工坊/民兵驻地）按原名（老槐坪/灰屋院/溪水口/山道口）长满杂草、灌木、山石与 1–3 棵野树；同步隐藏未建建筑的无头土路支线与非文革/无校时的 `schoolPoster` 短路头；开工施工/建成后自动清场并接通进场土路。 |
> | **全图树木加密（32→95–130棵）** | 碰撞分层：树干脚底（`±22×26px`）严格禁碰道路、门口、建筑墙体、农田、水体、广场、猪圈；高处树冠避免遮挡建筑门窗灯源与路心通行视线。村内屋旁、广场四角外缘、大河两岸、水库溪谷、南岸河谷与四队林坡均须有显著绿荫（四队林坡 ≥ 20 棵，村核心区 ≥ 18 棵）。 |
> | **三地貌重做（坡田/梯田/林坡）** | 重构 `isoWorld.ts` 几何与 `ground.ts` 绘制后，必须同步校验：`basinOutflow` 精准落入 `fields[0]`、`crops()` 作物排布、`paddy()` 水田反光、`plowing()` 耕牛/拖拉机耕作行、`ridges()` 1983 分田窄埂、`fieldAt()` 点击命中、`NODE_ANCHORS` 标签、农忙小人 `plots`/`rowPoint`/`arrive` 下田路径、`safeSpot()` 田界避让。 |
> | **全角色独立站立待机 + 冬季纠错** | 接入 `villager_idle_missing_v13_s64.png` 拆分 `cadre`/`crew`/`pigkeeper`/`auntie`/`youngman`/`builder` 全部独立正背站立帧；核查所有 19 种角色走路 vs 站立一致；同步修复 `isoEntities.ts:1072` 男教师 `teacher` 冬天误穿女装 (`villager_winter_female_s64` → `villager_winter_male_s64`)；同步检查夜间大会演讲者 `debate_speaker` 与节庆待机。 |
> | **主要人物跨年代变老立绘** | `resolveCharacterPortrait()` 年代永远优先于情绪（拍案 `slam`/`hit`/`knockout`/`stern`/`angry` 在 1966–78 用中年严厉立绘、1979–83 用老年严厉立绘，彻底杜绝回春）；核查全库所有立绘入口：`CadreDebateModal`（主舞台 + `flash` 横幅 + 开场/追问/拍证/反咬/绝杀）、`EventModal`（透传 `mood`）、`Act5DisposalModal`、`AssemblyModal`、`EraPoliciesModal`、`v12CharacterEpilogues`、`FinalArchiveScreen`。 |
> | **1979–1983 转轨与终章特殊大会** | 第五幕增插 `1980_autumn` 与 `1982_autumn` 两季并配红头文件、过渡事件与两场晒粮场分田群众大辩论；1979–1982 放开适度运营（基建/供销/政策），1983 封账收束；理顺 1983 先辩论定盘后丈量分田；打通 1980/1982/1983 标志与 `contract_debate_consensus`；把第四刀“最后一次群众大会”升级为带晒谷场四百八十户实景大集会 + 专属 CG + 多人老年立绘逐句对白的独立特殊事件 `final_assembly_scene`；严守原有四维结局算分公式零改动。 |

> **铁律 2 · 每阶段“干净上下文独立验收”**：每阶段完工后，派发全新干净上下文子代理，**仅提供**本契约需求项、实际 `git diff`/资产清单/实机截图与真实命令行日志，严禁夹带主控自评；任何 P0/P1/P2 问题当场打回返工，零缺陷后方可推进下一阶段。

---

## 二、五阶段施工总览与原分工边界

| 阶段 | 负责人（严守零文件冲突） | 独占写入范围 | 核心交付 |
|---|---|---|---|
| **阶段 0 · 立项与初筛** | 主控（已完成） | `docs/v13_master_contract.md`、`docs/v13_art_spec.md`、`docs/v13_local_archive_extracts.md` | 冻结全部坐标、尺寸、史料、剧情与联动验收门禁 |
| **阶段 1 · 史料考证 + V13 全套像素/立绘/CG 生产** | 内置浏览器 `browser` 子代理驱动 **ChatGPT Dots**（`https://chatgpt.com/dots/4ca69671e88ed2f14d580c40f0bc01c1d80cfe0a278d01302f3589d1c637ab84~6b2269aa47dc83e988a7640bcf4b0b32`） | `docs/v13_reform_research.md`、`public/assets/pixel_v13/**`、`public/assets/portraits/*_elder*.png` & `mo_youcheng_1966_stern.png`、`public/assets/scenes/event_v13_*.png`、`work_v13/**` | 史料核查档案 + 6 套地图/角色精灵与道具 + 10 张跨年代衰老/辩论立绘 + 3 张 1980/1982/1983 大会横幅 CG（按 NB3 规范提取并经独立 Art QA） |
| **阶段 2 · 地图地貌、宽桥、晒粮场、树木、院落与待机重构** | **本地 Codex CLI** | `src/pixel/{isoWorld,ground,water,isoRenderer,isoEntities,isoSprites,spriteDimensions,verifySpatial}.ts`、`src/components/KarstSandboxMap.tsx` | 广场北移与大晒粮场、院落道具归位、宽桥+真人比例拖拉机、未建野地与隐断路、全图 95–130 棵树、三地貌真实重塑、19/19 独立待机与冬装修复、1980/1982/1983 晒谷场集会实景演出 |
| **阶段 3 · 1979–1983 转轨剧情、终章群众大会特殊事件、立绘衰老与全盘 P0–P2 修复** | **本地反重力剧情子代理**（写剧本数据）+ **本地 Codex CLI**（引擎/UI/模拟接线） | `src/data/v13ReformAndFinalAssembly.ts`（新增）、`src/data/{characters,evidenceCards,events,eventsActs2to5,v7DailyAndFestivalEvents,v7PoliticalEvents,v7RedHeaderDocs,redHeaderDocs,debatesAllActs,v12DebatesAndNightMeetings,v12LiuDengAndFestivals,v12CharacterEpilogues,act5Archive,index}.ts`、`src/engine/{campaignTimeline,simulation,actions,agronomy,assembly,debate,accounting,types}.ts`、`src/store/gameStore.ts`、`src/components/{App,CadreDebateModal,EventModal,Act5DisposalModal,EraPoliciesModal,SupplyCatalogModal,AssemblyModal,AutumnLedgerModal,FinalArchiveScreen,TutorialOverlay,ChalkboardHeader}.tsx`、`scripts/simulate.ts` | 1980 秋 & 1982 秋两过渡季 + 2 场分田晒谷场群众大会 + 1983 最后一次群众大会特殊事件 `final_assembly_scene` + 全剧立绘衰老闭环 + P0–P2 全部 13 项问题清零（保留原四维结局算分公式不变） |
| **阶段 4 · 全链路回归终验** | 主控组织 + **全新干净上下文终审 QA 子代理** | 只读验收 + `work_v13/qa_final/**` 截图 | 全维度实机无头浏览器截图 + `typecheck`/`build`/`verifySpatial`/`sim` 全绿 + P0=0/P1=0/P2=0 签放 |

---

## 三、阶段 2 地图与渲染重构关键规格

### 1. 晒粮场北移与大幅扩大晒粮区
- `square` 外框维持 `x=1416..2184 (768px), y=1025..1440 (415px)`。
- **北沿设施统一上移至 `y = 1094..1108`**（距广场顶边 `~70–83px`，严格避开 `hq_granary` 门路 `[1688,995]→[1436,1010]` 与包围盒）：
  - `prop_loudspeaker_v5`：`x=1498, y=1104`（追悼模式 `x=1488, y=1104`）
  - 广场西路灯杆 `pole #3`：`x=1568, y=1106`（追悼模式 `x=1648, y=1100`）；广场东路灯杆 `pole #8`：`x=2140, y=1106`（重校连接至 pole #2/#4/#7/#13 悬链线，确保 0 穿屋顶/设施）
  - 油灯柱（未通电前）/ 大字报栏（文革期）：`x=1656, y=1102`
  - 中央活动台（批斗台 / 追悼灵台 / 夜会火盆桌 / 春节牌楼 / 电影银幕 / 1983 终章大会红布主席台）：`x=1800, y=1102`
  - 红旗杆：`x=1934, y=1104`
  - 布告栏 / 红榜：`x=2056, y=1104`
- **大幅扩大晒粮区（`DRYING_MATS`）**：
  - 使用新素材 `drying_mats_large_v13.png`（原生单格 `160×80`），每张大晒席在地图绘制尺寸扩大至 **`156×58`**（或 `152×56`，单张面积扩大为旧版 `108×40` 的 **2.1 倍**！）；
  - 依托北沿设施上移释放出的 `y=1122..1426` 大片开阔广场空间，在中央东西主道（`y=1280`）南北两侧铺设 **3 排或双片连排 14–16 张大晒谷席**（例如北片 2 排共 8 张 `y=1144, y=1208` + 南片 1–2 排共 6–8 张 `y=1316, y=1376`，严避主路、北沿设施与 `speechSpot`），总晒粮覆盖率由 **16.3% 提升至 ≥ 38%**！
  - 雨天盖粮垛 `coveredMats` 同步采用 `drying_mats_large_v13` 第 1 行，扩至 **6–8 处大号油布粮垛**并同步投射阴影；
  - 1966–67 `assembly` 集会时若在秋季晴天，广场北片晒席暂停铺开或让 `audience` 站位严格避开 `DRYING_MATS`，杜绝听众踩在晒谷席上。
  - 同步更新 `obstacles`、`RAIN_PUDDLES`、广场追悼花圈/夜会/节庆/终章大会人群坐标，全面利用更宽阔的广场中轴。

### 2. 农舍院落道具就近归位（消灭河边与干渠边乱摆）
- 6 处 `drying_racks_split_v12`（3 晒辣椒玉米架 + 3 晾衣杆）全部配属至 6 栋不同农舍屋侧/院旁空隙（距所属农舍中心 `≤ 170px`、距大河北岸 `north(x)` 与北干渠均 `≥ 120px`）；
- `village_details_v11` 的 3 处菜园瓜架、3 处柴棚水缸、2 辆板车、3 处秋季草垛全部配属农舍院旁（同样严守距所属农舍 `≤ 170px`、距河岸 `≥ 120px`）；2 架风谷车归位至大队粮仓/晒谷场东侧工作区；
- `verifySpatial.ts` 新增硬断言校验上述家用道具距离农舍上限与距河岸下限。

### 3. 宽体青石拱桥 + 真人比例拖拉机
- 替换 `bridge_ramps_v6` 为 `bridge_wide_v13`（`384×210`，桥面净宽 ~`58–66px`）；
- `NE -> SW` 跨河通道宽度扩至 `52–56px`，`quay -> NE` 与 `SW -> valley` 引道同步柔和加宽至 `48–52px`，确保与新桥引坡无缝衔接；
- 更新 `onBridgeDeck()`、`assertCrossing()`、桥墩浪花坐标与 `boat(t)` 桥下遮挡宽度（如 `|sampan.x - bridge.x| < 250`）；
- 接入 `hand_tractor_v13_s64`（`512×192`, `4×2` 格 `128×96`, `foot=86`）与 `hand_tractor_trailer_v13_s64`（`704×208`, `4×2` 格 `176×104`, `foot=92`），在 `isoEntities.ts` / `isoRenderer.ts` 中校准阴影烘焙与行驶姿态，确认拖拉机过桥与驶过晒谷场时与路人比例 1:1 协调且不压栏杆。

### 4. 未建空地原生态野地化 + 隐藏断头土路
- `reserved` 在 `scenery(g)` 内改为动态构建，仅锁定 `isNodeVisibleOnMap(g, id)` 为真的建筑（以及固定民居/牛棚/猪圈/渡槽/桥/峡谷）；
- 四处未建公共槽位（`slot_education`/`slot_medical`/`slot_industry`/`slot_militia`）在 `level===0 && !underConstruction` 时，于空地核心区内自然布置 1–3 棵野树/竹丛、2–3 块喀斯特山石、5–8 丛野草/野花灌木；
- `ground.ts` 绘制道路时跳过未可见槽位的 `door_slot_*` 支线及无大字报时的 `schoolPoster` 短路头（图连通性维持，但确保无角色在未建时导航至未建门）。

### 5. 全图树木分层加密（32 棵 → 95–130 棵）
- 改造 `safeSpot()` 与 `clearCrown()` 的树木判定：
  - **树干脚底**（`trunkW = 22, trunkH = 26`）严格 0 容忍：禁止触碰道路全宽+余量、门口禁区（`+34px`）、建筑墙体底座、全部农田（`+18px`）、水体、广场、猪圈与其它物体脚底；
  - **树冠保护**：禁止遮挡 `BUILDING_LIGHTS` 窗户与建筑正门区域、禁止遮盖道路中心线（允许树冠上缘轻度覆盖路肩草边形成林荫道效果）；
- 系统补种：**村庄核心区（`x∈[1000,3100], y∈[600,1750]`）≥ 18 棵**（屋角柚子/金桂/苦楝/芭蕉/樟树、广场四角外绿荫）、**大河两岸成排垂柳与竹丛 ≥ 14 棵**、**四队林坡（`x>3200, y∈[950,1750]`）≥ 22 棵成片油桐/马尾松/毛竹密林**、**南岸河谷田头地角 ≥ 14 棵**、**西坡及水库周边 ≥ 14 棵**，全图稳定达 **95–130 棵**。

### 6. 二队坡田、三队梯田、四队林坡真实桂北地貌重构
- **三队高坡梯田（`team3_terrace`）**：放弃等宽等距的分离正弦面条！在东北山坡区（`x≈2620..4140, y≈445..1000`）构建**8–9 阶紧密咬合的龙脊弧形阶梯田群**：
  - 上下相邻梯田紧密叠压（上阶坎脚紧接下阶田顶，取消平草大断缝），随山体拱形等高线自然弯曲与收窄/放宽；
  - 绘制真实**山坡整体明暗斜坡底影**（北高南低逐阶递降）；Lv1 为粗放红黄壤旱坡土坎（`#9d5230` 坡土与杂草坎），Lv2–3 升级为干砌青石坎（带竖向石块咬合缝、台面反光蓄水与阶间微小溢水跌口），顶部山脊由密林/山麓岩带自然兜顶；
  - `basinOutflow` 精准接入 `fields[0]`，全 8–9 阶无缝支持 `crops()`、`paddy()`、`ridges()`、`fieldAt()` 与农忙小人下田劳作。
- **二队丘陵缓坡（`team2_slope`）**：将 5 块孤立“腰果饼”重塑为**顺西坡地势层层缓降的连贯台地坡田**——放大坡体山影层次（北亮南阴斜坡渐层）、采用柔和宽厚夯土绿草斜坡坎（以草固土）、以一条沿西坡曲折串联的田间毛渠与踏步土埂把 5 阶坡田有机贯通。
- **四队山坳林坡（`team4_forestry`）**：在 `x≈3480..4150, y≈1060..1680` 绘制山坳斜坡等高线底影与鱼鳞坑保土肌理，把 4 块顺坡错落的甘蔗林坡田嵌入**22+ 棵油桐/马尾松/毛竹组成的真实成片密林坡带**之间，辅以蜿蜒林间运蔗土道。

### 7. 全角色独立站立待机 + 冬季男教师纠错 + 1980/1982/1983 广场大会实景演出
- 接入 `villager_idle_missing_v13_s64.png`，更新 `IDLE_SLOTS` 使 `cadre`/`crew`/`pigkeeper`/`auntie`/`youngman`/`builder` 各自独占正背站立格，全部 19 种人类角色走路与站立 100% 同一形象；
- 修复 `isoEntities.ts:1072`：`teacher` 归入 `villager_winter_male_s64`（严禁穿女式头巾棉袄）；
- 扩展 `eraFlags(g)`：
  - `v13_mass_1980_contract_pilot` 与 `v13_mass_1982_split_eve` 触发与 `v12_mass_*` 同规格的**晒谷场夜间火把/白炽灯群众大辩论实景**（且演讲干部已用正确 `cadre` 立绘）；
  - 新增 **`final_assembly_scene`（1983 春·红旗生产大队最后一次社员群众大会）**：在暖春日景（或黄昏暖阳 `dusk`）晒谷场布置红布长桌主席台、红旗、黑板标语与 36–44 名老中青三代社员（老人坐前排、壮劳力/妇女/青年分列四周），镜头自动聚焦晒谷场中央，呈现庄重而有温度的终章实景演出！

---

## 四、阶段 3 剧情扩容、终章特殊事件、立绘衰老与全盘 Bug 清零规格

### 1. 第五幕时间线扩容与 1983 时序理顺（原四维结局公式 0 改动）
- `CAMPAIGN_CHAPTERS` 第五幕扩展为 **5 章 5 季**：
  1. `1979_spring`（风向已变）：清点家底、`v12_ld_1979_rehab_deng_liu`、`v10_a28`、河谷夜谈（修为 `night`）、`debate_1979_reform_road`（抬头日期校准至谷雨）。
  2. **`1980_autumn`（新增 · 七十五号文件与包产试水）**：
     - 红头文件 `doc_1980_doc75`（`19800928`，《中共中央关于进一步加强和完善农业生产责任制的几个问题》传达摘录）；
     - 过渡事件 `v13_era_1980_pilot_harvest`（处暑/白露：去年夏粮提价实账与三队高坡偷偷试包产风声）；
     - **晒粮场夜会群众大辩论 #6 `v13_mass_1980_contract_pilot`**（寒露夜，配 `event_v13_1980_contract_debate.png` + 晒谷场夜会实景，12–14 句全员老年/中年立绘对白，强户/弱户/五保/妇女/农机手正面交锋，玩家拍板“三队高坡先试点包产到户 / 全村稳守联产到组 / 严控不松口”，写入 `storyFlags` 影响后续）。
  3. `1981_autumn`（返城与处遗）：保留既有事件并修正陈文静衔接（1979 进城读书/进修后于 1981 回村探望、1982–83 毕业或调回县农机站挂职协助红旗修配厂，彻底消除设定矛盾），BGM 切为 `bgm_reform_dawn`。
  4. **`1982_autumn`（新增 · 一号文件与分田前夜）**：
     - 红头文件 `doc_1982_no1_doc`（`19820810`，1982 中央一号文件《全国农村工作会议纪要》及广西落实包干到户细则传达）；
     - 过渡事件 `v13_era_1982_neighbor_canal_warning`（白露：邻村石潭率先一刀切分田导致渠尾抢水、农具贱卖的震撼警钟）；
     - **晒粮场夜会群众大辩论 #7 `v13_mass_1982_split_eve`**（霜降夜，配 `event_v13_1982_eve_assembly.png` + 晒谷场夜会实景，13–15 句对白，四百八十户提前把土地肥瘦搭阄、修配厂归属、干渠清淤、五保医疗四本账摆上台面摸底定调）。
  5. `1983_spring`（终章分合 · **彻底理顺先后逻辑**）：
     - **雨水（step 1）**：先下发 `doc_1983_contract`，并在雨水季初正式召开 **`debate_1983_contract`（1983 分田与公产去留定盘干部大会）**（先把路线辩明白、拍板定案，再下地丈量！彻底消灭“先丈量分田后辩论是否分田”的倒错，同时修正“哪来的砖窑”台词以动态适配 `slot_industry.level`）；
     - **惊蛰（step 2）**：`meeting_613`（田埂上的丈量绳，按 1980/1982/1983 前序抉择给出真实呼应）；
     - **春分（step 3）**：`v7_daily_1983_banyan_farewell`（老榕树告别）；
     - **清明（step 4）**：`meeting_615`（黄阿满旧饭簿与三份牵挂）；
     - **谷雨（step 5）**：`v10_b24_walking_canal_26_years`（二十六年水渠巡礼）→ 进入 `Act5DisposalModal`（前三刀：第一刀分田签册、第二刀机厂处置、第三刀暮冬三单签批）→ **签完第三刀后，不再停留在枯燥第四页文字，而是正式切入专属特殊事件 `final_assembly_scene`（1983 春·红旗生产大队最后一次社员群众大会：晒谷场暖春/暮色实景四百八十户集会 + 专属 CG `event_v13_1983_final_assembly.png` + 14–16 句全员变老立绘逐句有声发言 + 现场庄重举手投票，调用原 `executeAct5Cut4FinalAssembly` 保留原四维结局算分公式零变动，随后展开 `FinalArchiveScreen`！）**
- **1979–1982 适度恢复运营**：将 `operating(s)` 由 `s.act < 5` 改为 `s.year < 1983`，使玩家在 1979–1982 仍能开展水利岁修、农机采购与社务操作，仅在 1983 终章封账季收束。

### 2. 全剧主要人物跨年代变老立绘全闭环
- `resolveCharacterPortrait()` 严格执行**年代优先于情绪**：
  - `mo_youcheng`：`<1966` (`mo_youcheng` / `mo_youcheng_stern`)；`1966–1978` (`mo_youcheng_1966` / `mo_youcheng_1966_stern`)；`>=1979` (`mo_youcheng_elder` / `mo_youcheng_elder_stern`)。
  - `>=1979` 全面切换新衰老立绘：`qin_guoxing_elder`、`barefoot_doctor_lian_elder`、`huang_yuezhen_elder`、`wei_shugen_elder`、`lu_guilan_elder`、`pan_shoushan_elder`、`meng_qingyun_elder`、`lu_mingde_elder`（连同既有 `liang_fusheng_elder`、`qin_dequan_elder`、`mo_xiuying_elder`、`huang_aman_elder`、`ahe_adult`、`chen_zhiqing_mature`）。
- 同步修复 `CadreDebateModal.tsx`（含 `flash` 拍案条传 `'slam'` 且由年代解析）、`EventModal.tsx`（透传 `beat.mood`）、`v12CharacterEpilogues.ts`（人物列传改用最新衰老立绘）。

### 3. P0–P2 全盘 Bug 清零清单
1. **[P0]** 修复 `EraPoliciesModal.tsx:81` 移除 `g.year===1965 &&` 限制，根治 1965 冬跨年（`year===1966`）四清无法打开导致的永久死档；
2. **[P1]** 在 `evidenceCards.ts` 补齐 `twelve_articles`、`lin_biao_briefing`、`mourning_edict` 三张历史证物卡；
3. **[P1]** 修复农机账实错配：`MachineryState` 新增 `mediumTractors`（中型拖拉机 ¥7,800 给予对应高农艺/资产/展示表现，不再混作手扶拖拉机）与 `electricPumps`（电动水泵不再显示为柴油泵）；修复 `sup_bulk_fertilizer_cement` 按 ¥180 公积金 + ¥500 生产费拆扣；`executeAct5Cut1LandSplit` 仅在确实拥有拖拉机时写“机车退回场院”；
4. **[P1]** 为 `meeting_418`（1975 峡谷亮灯那一夜）、`meeting_520`（1979 清明河谷夜谈）及另 7 处夜/傍晚事件补全准确 `timeOfDay`；
5. **[P1]** 修复 `v7DailyAndFestivalEvents.ts` 中 1979/1981 抢跑播报“各承包户”“春耕丈量”的广播，仅 `year >= 1983`（或已试点时对应口径）播报承包相关字眼；
6. **[P2]** 统一修正：陈文静 1981–1983 经历、1983 辩论砖窑台词、梁春莲/阿禾/黄阿满/覃国兴年龄、1957 立冬/1976 冬至/1971 霜降错季文案、8 场辩论抬头日期、新手指引第 4 步遮挡滞后、秋收账本公益金滑块上限（与引擎 `2%` 一致）、1981 秋 BGM 切为 `bgm_reform_dawn`。
