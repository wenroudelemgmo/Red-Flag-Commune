# 《红旗公社：生产大队》V15 美术生产规格书（Art Spec）

本规格书用于指导 ChatGPT Dots 产出 **10 套 V15 真像素美术资产**，全部统一为游戏原生 **1:1 像素艺术**（零抗锯齿柔边、零半透明杂边、零棋盘格底、纯透明 PNG 背景 `RGBA`，`pixel_size = 1`）。

> **绝对铁律（Zero-Morphing Identity Lock）**：
> 1. 所有人物 64×64 帧的脚底接触线必须严格对齐 **`foot_y = 58`**（允许 `57–59`，严禁漂浮或沉底），人物总身高与同角色既有走路表偏差 `<= 2px`。
> 2. 所有既有角色的新动作表（`auntie`、`woman`、`grandma`、`elder`、`cadre`、`farmer`、`doctor`）必须**先读取对应的既有参考 PNG**，做到发饰/头巾/帽型、服装颜色与领口、体型比例、轮廓色与阴影色 **100% 像素级一致**，严禁换装、变胖瘦、改性别。
> 3. 所有 4 套新增雨天角色，其**走路表（8×2）、待机表（4×2 对应列）、作业表（4×4 对应行）**必须使用完全一致的伞/帽/雨衣轮廓、主色与身高，确保雨天「走 ↔ 站 ↔ 干活」丝滑无变身！

---

## 一、阶段 1A · 样片抽检批（Pilot Batch，3 件，先落盘至 `A:\New China village\work_v15\pilot\`）

### Pilot-1：`villager_rain_woman_s64.png`
- **尺寸与布局**：`512 × 128`（8 列 × 2 行，单格 `64 × 64`，`foot_y = 58`）
  - **Row 0（朝右下方 / SE 面向镜头斜前走，8 帧完整步态周期）**
  - **Row 1（朝右上方 / NE 背向镜头斜后走，8 帧完整步态周期）**
- **风格与尺寸参考**：
  - 步态/方向/像素风格参考 `A:\New China village\public\assets\pixel_v8\sprites\villager_rain_cape_s64.png`（同为雨天 8×2 走路表）
  - 体型与脸型参考 `A:\New China village\public\assets\pixel_v5\sprites\villager_woman_s64.png`
- **造型规格**：1960–70 年代桂北农村妇女雨天出行——手持一顶**温暖桐油黄竹骨油纸伞**（伞面带深褐竹骨细纹，微斜遮雨，不完全挡死侧脸；Row 1 背向可清晰见竹伞顶与后背肩部），青蓝布衣、挽起裤脚的深靛蓝长裤、草鞋/黑布雨鞋。全帧脚底 `y=58`，伞顶不超格顶 `y>=3`。

### Pilot-2：`villager_work_garden_v15_s64.png`
- **尺寸与布局**：`256 × 256`（4 列 × 4 行，单格 `64 × 64`，`foot_y = 58`，每行为 4 帧循环作业动画，人物统一朝右/SE 斜前 3/4 视角）
- **逐行精确规格（必须先读取每行对应参考图锁定外观！）**：
  - **Row 0 — 大婶木耙翻晒稻谷 (`auntie` drying grain with wooden rake)**：
    - 角色外观 100% 锁定 `A:\New China village\public\assets\pixel_v12\sprites\villager_auntie_s64.png`（深蓝碎花头巾+靛蓝偏襟褂+纤巧体格）
    - 动作构图参考 `A:\New China village\public\assets\pixel_v7\sprites\woman_work_farm_s64.png` **Row 2**（双手持长柄木谷耙向前推耙、回收翻匀金黄稻谷颗粒；**绝对禁止出现镰刀或竖立稻株！**）
  - **Row 1 — 大婶菜地打理/摘菜 (`auntie` tending vegetable garden)**：
    - 外观与 Row 0 及 `villager_auntie_s64.png` 100% 一致
    - 动作：微俯身/半蹲用双手照料菜畦、轻拔杂草并摘下青绿瓜菜放入身旁小竹篮（4 帧连贯循环，手部无镰刀）
  - **Row 2 — 村妇菜地提桶浇水 (`woman` watering vegetables)**：
    - 角色外观 100% 锁定 `A:\New China village\public\assets\pixel_v5\sprites\villager_woman_s64.png`（青绿条纹头巾+青蓝偏襟褂+深蓝裤）
    - 动作：左手提木水桶、右手持长柄木水瓢/竹水勺，从桶中舀水向前弧线泼洒晶莹水花浇灌菜畦（4 帧循环：俯身舀水 → 提起 → 前倾泼水带细小像素水滴 → 收回）
  - **Row 3 — 老奶奶菜地摘菜 (`grandma` tending/picking vegetables)**：
    - 角色外观 100% 锁定 `A:\New China village\public\assets\pixel_v12\sprites\villager_grandma_s64.png`（银白盘发髻+素青/暗蓝布褂+布鞋）
    - 动作：挎着小竹篮，弯腰俯身温柔摘取青菜/检查菜叶再直身放入篮中（4 帧连贯循环）

### Pilot-3：`village_gardens_v15.png`
- **尺寸与布局**：`384 × 128`（2 列 × 1 行，单格 `192 × 128`，底脚基准 `foot_y = 120`，纯透明底，2:1 等距菱形视角）
- **风格参考**：
  - 菜园质感与配色参考 `A:\New China village\public\assets\pixel_v11\props\village_details_v11.png` 中 Cell `(col=1, row=1)` 的瓜架菜地，尺寸放大升级为宽阔丰盛的**生产队集体大菜园**！
  - 草地基调衔接参考 `A:\New China village\public\assets\pixel_v5\tiles\tile_grass_v5.png`。
- **双格内容规格**：
  - **Cell 0（春夏秋丰茂菜园）**：2:1 等距矮竹篱笆围成的大菜园（东南侧留一处窄敞口/小竹门供社员走近打理）；北侧搭人字竹架攀满翠绿丝瓜/黄瓜藤蔓与黄色小花、垂挂碧绿长瓜；中前排为整齐翻松的棕褐土畦，种满饱满大卷心菜、油亮绿青菜、红彤彤辣椒丛与葱蒜；一角摆一只小陶水缸与木水瓢。主体像素宽约 `172–182px`、高约 `104–116px`。
  - **Cell 1（冬季耐寒菜园）**：与 Cell 0 完全相同的 2:1 竹篱笆轮廓、竹门位置与菜畦格局（无缝切季不跳位！），瓜架变为枯黄缠蔓与稻草覆盖保温，畦面改种厚实霜打大白菜、露头白萝卜与耐寒青菜，土壤与木色微偏清冷灰棕以匹配游戏冬季色调。

---

## 二、阶段 1B · 全量批产清单（样片通过后落盘至 `A:\New China village\public\assets\pixel_v15\`）

### Batch 1B-1（雨天全角色体系，共 5 张，落盘 `public/assets/pixel_v15/sprites/`）
1. **`villager_rain_carrier_s64.png`** (`512×128`, 8×2, `foot_y=58`)
   - 1960s 桂北雨天担货社员/饲养员：宽檐竹斗笠 + 深靛蓝防水油布雨披（短过膝，明显区别于棕色稻草蓑衣！）+ 卷裤脚草鞋，肩挑盖着油布的扁担竹筐。
2. **`villager_rain_cadre_s64.png`** (`512×128`, 8×2, `foot_y=58`)
   - 1960s 桂北雨天大队干部/知青：军绿色防水橡胶布/油布雨衣连帽披肩（或解放帽配军绿雨披）+ 深灰裤 + 黑色胶靴/布鞋，斜挎防水帆布包。
3. **`villager_rain_doctor_s64.png`** (`512×128`, 8×2, `foot_y=58`)
   - 1960s 桂北雨天赤脚医生（外貌参考 `villager_doctor_s64.png`）：撑一顶**深青灰油纸伞**（与 `rain_woman` 桐油黄伞形成一眼区分！），灰蓝布衫外斜挎显眼的**白色红十字帆布药箱**，深色裤与雨鞋。
4. **`villager_idle_rain_v15_s64.png`** (`256×128`, 4 列 × 2 行, `foot_y=58`)
   - Row 0 = 正向斜前（SE）双脚平放站立待机；Row 1 = 背向斜后（NE）双脚平放站立待机：
     - Col 0: `rain_woman`（100% 匹配 Pilot-1 桐油黄油纸伞村妇）
     - Col 1: `rain_carrier`（100% 匹配斗笠深蓝油布雨披挑夫）
     - Col 2: `rain_cadre`（100% 匹配军绿雨衣干部）
     - Col 3: `rain_doctor`（100% 匹配深青油纸伞+红十字药箱赤脚医生）
5. **`villager_rain_work_v15_s64.png`** (`256×256`, 4 列 × 4 行, `foot_y=58`)
   - 4 行 4 帧循环雨天作业动画，外观 100% 锁定对应走路表：
     - Row 0: `rain_woman`（一手持桐油黄油纸伞，另一手弯腰掀查/压实防雨苫布或扶正菜架）
     - Row 1: `rain_carrier`（斗笠深蓝油布雨披，弯腰拉紧绳索固定防雨苫布/码放防水麻袋）
     - Row 2: `rain_cadre`（军绿雨衣，翻看记录本并向前指点检查堤坝/渠道/粮仓）
     - Row 3: `rain_doctor`（一手撑深青油纸伞，一手打开红十字药箱清点草药/器具）

### Batch 1B-2（日常/菜地扩展作业 + 乡村微细节道具，共 2 张）
6. **`public/assets/pixel_v15/sprites/villager_work_village_v15_s64.png`** (`256×256`, 4 列 × 4 行, `foot_y=58`)
   - Row 0: `elder`（100% 锁定 `villager_elder_s64.png` 白发+深青布衣）在菜地轻扶瓜架、绑扎菜藤/松土（4 帧循环）
   - Row 1: `cadre`（100% 锁定 `villager_cadre_s64.png` 黑短发+灰中山装+褐皮夹）摊开账本写字核查并抬手示意（4 帧循环）
   - Row 2: `farmer`（100% 锁定 `villager_farmer_s64.png` 草帽+土褐/蓝布农装）用木水桶与水瓢浇灌菜畦（4 帧循环）
   - Row 3: `doctor`（100% 锁定 `villager_doctor_s64.png` 灰蓝布衫+白红十字药箱）检查药箱/整理草药包（4 帧循环）
7. **`public/assets/pixel_v15/props/village_details_v15.png`** (`512×128`, 4 列 × 1 行, 单格 `128×128`, `foot_y=118`)
   - 风格与等距比例 100% 对齐 `public/assets/pixel_v11/props/village_details_v11.png`：
     - Cell 0: **乡村石碾 (`stone_mill_roller`)** — 2:1 等距圆青石碾盘、带木轴套的圆柱滚石磙与少量金黄谷糠，经典人民公社晒谷场/村头生活设施。
     - Cell 1: **菜园水缸与竹挑桶 (`garden_water_vat`)** — 敦实深褐粗陶大水缸（蓄清亮井水、边缘带青苔）、搭在缸口的竹柄木水瓢，以及一旁一对竹箍木水桶与扁担（专配大菜园旁！）。
     - Cell 2: **竹编鸡鸭笼与簸箕 (`bamboo_coop_baskets`)** — 半球形宽篾竹编罩鸡笼、散落小谷粒与两只叠靠的圆形竹簸箕。
     - Cell 3: **木制集体农具架 (`farm_tool_rack`)** — 质朴松木横架，斜靠着锄头、长柄木谷耙、铁锹，挂着两顶竹斗笠与一盘麻绳。
