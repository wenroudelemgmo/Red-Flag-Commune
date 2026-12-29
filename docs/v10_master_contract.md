# 《红旗公社：生产大队》（1957–1983）V10 全局总契约（Master Contract）

本文件是 V10 升级的**唯一权威架构、排期、音画与分工契约**。所有工单（内置浏览器 `dot`、本地 Codex CLI、本地反重力 `Flash` 剧情子代理）均须严格遵守各自的文件边界与数据结构约定，**零文件重叠**。

---

## 一、V10 六大核心目标

1. **根治冬季/雨天部分小人北行倒走 Bug**：
   - 经逐帧实测，V8 三张换装精灵图 `public/assets/pixel_v8/sprites/villager_winter_male_s64.png`、`villager_winter_female_s64.png`、`villager_rain_cape_s64.png` 的 **Row 1（北行背面走，y=64..127）** 全部画成了朝左上（NW），与全库其余 12 张行走图的规范（`Row 0 = SE 右下`，`Row 1 = NE 右上`）相反。
   - **修复方案**：对这 3 张 PNG 的 Row 1 共 24 格 `64×64` 帧逐格做无损水平镜像，并在 `verifySpatial.ts` / 本地检视脚本中验证全部 15 套行走精灵表与 `isoEntities.ts` 朝向完全一致，零倒走、零太空步。
2. **像素小人、动物与农机实装“建筑级”双层真实投影算法**：
   - 将 `src/pixel/isoRenderer.ts` 中全部角色、人群、动物（水牛、耕牛队、黄狗、猫、鸡、小鸡、岸边鸭）与手扶拖拉机的简单紫色椭圆阴影，升级为与 `getBuildingShadow` **完全同源、同太阳角（`setTransform(1, 0, -.62, -.30, ...)`）、同色温（`#1c233a`）、同 `lights.ao / lights.sun` 昼夜与阴雨衰减**的双层投影（贴脚 Contact AO + 左上→右下方向性剪影投影）。
   - **性能硬约束**：按 `(key, row, frame, flip)` 或精灵图集离屏懒缓存（首次绘制烘焙一次，**严禁每帧 `getImageData`**，稳守 60 FPS）。
   - **边界细节**：
     - 游泳水鸭（`actor.swimming`）：保留水面涟漪，不画陆地投影；
     - 跳跃/呼吸离地（`actor.lift > 0`）：阴影牢牢锚死在地面 `y`（绝不随角色飘上天）；
     - 水田春耕人牛（`buffalo_plow_team_v8_s64` / `buffalo_plow_team_s64`）：保留泥花与水纹粒子，同时升级人牛真实剪影投影；
     - 层级遮挡：地面角色/动物阴影统一先落在地面阴影层（在角色正文之前绘制，绝不把长影糊到身后其他小人脸上）；走在石拱桥桥面上的小人阴影跟随桥面层级绘制，不沉入桥下河水。
3. **Codex 原创多首 BGM 季节/时代变奏原声带与动态无缝切歌**：
   - 保留 `public/assets/audio/v6/bgm_guangxi_village.wav`（不覆盖原经典曲目）。
   - 在 `scripts/build_bgm_v10.py` 中创作 **6–8 首**原创桂北民族物理建模无缝循环 BGM（放在 `public/assets/audio/v10/`），给予 Codex 充分音乐创作自由，至少覆盖：
     - 春耕烟雨变奏（`bgm_spring_rain`）
     - 夏收双抢变奏（`bgm_summer_rush`）
     - 秋收晒谷主题（`bgm_autumn_harvest`）
     - 冬修围炉主题（`bgm_winter_hearth`）
     - 山歌庆典主题（`bgm_festival_joy`，供非荒年/非国丧庆典）
     - 风云对峙主题（`bgm_storm_debate`，供干部大会逆转裁判交锋 & 文革风暴高压期）
     - （可选附赠 1–2 首由 Codex 自由发挥的时代变奏，如 `bgm_night_hearth` / `bgm_reform_dawn` 等，由 `audioManager.ts` 智能编排）
   - `src/utils/audioManager.ts` 与 `src/App.tsx` 实现按情境（国丧静默 > 干部大会 > 非荒年庆典 > 文革风暴 > 四季日常）自动平滑跨轨淡入淡出（1.2–1.6s equal-power / linear crossfade），零爆音、零叠加重音、完美兼容静音与 BGM 音量滑块。
4. **全部 8 场干部大会（41 条证词）彻底升级为“逆转裁判”逐句对峙演出**：
   - 涵盖：`debate_1958_leap`、`debate_1959_canteen`、`debate_1962_sixty`、`debate_1964_sugarcane`、`debate_1966_red_guard_office`、`debate_1967_spring_plow`、`debate_1974_mechanization`、`debate_1983_contract`。
   - **核心改造**：
     - 彻底废除 `<aside className="hall-reply">` 一次性倾倒多行文本的做法，废除追问时往下堆列表且大立绘不切人的做法；
     - 开场发言、证词宣读、追问交锋（`pressDialogue`）、拍证反驳（`rebuttalDialogue`）、对方反咬（`counterAttack`）、临场反击/补证绝杀（`knockout`）、举证失误（`miss`），**100% 改为统一的“你一句、我一句”单句节拍队列 + 逐字打字机输出 + `dialogue_tick` 节奏音**；
     - 支持点击对话区、空格键、回车键推进（本句未打完→立即补全；本句已打完→切下一句），并提供“跳过本段”按钮方便快速回看；
     - **舞台大立绘实时同步切换**：莫有成发言/拍证时上方大立绘切至莫有成（配合年代差分与 `slam` 拍案表情），对手狡辩/震惊/冒汗/溃败时立即切回对手对应情绪差分并触发受击硬直与震屏，台下群众插话时上方保持对峙气氛、底部台下议论栏高亮呼应；
     - **绝不吞戏**：拍证命中触发反咬前，必须先逐句演完莫有成亮证与对手震惊反扑，演完后才亮出甲乙丙反击选项；击破最后一条证词后，必须先演完绝杀与全场沸腾，点完最后一句再进入 `final_sign` 签字表！
     - **引擎纯函数兼容性**：保持 `src/engine/debate.ts` 对 `scripts/simulate.ts` 的无头测试接口完全兼容（所有纯函数返回状态与 `simulate.ts` 断言 100% 通过）。
5. **史料驱动的全五幕（1957–1983）深度剧情大扩充 + 战役拉长至 31 季**：
   - 先由本地脚本抽出 `docs/v10_local_archive_extracts.md`，再由内置浏览器 `dot` 结合本地文件与网络调查产出权威史料调研档案 `docs/v10_history_research_dossier.md`。
   - 将 `CAMPAIGN_CHAPTERS` 从 26 季扩展至 **31 季（186 个节气槽位）**，新增 5 个关键历史季节：
     1. **`1961 秋`**（三年困难咬牙渡荒、借地/包产传闻与四方逃荒见闻）
     2. **`1967 秋`**（文革派系初裂：广西“联指”与“422”及桂林“老多”对抗传闻、农村防武斗保秋收）
     3. **`1968 夏`**（广西文革血火高潮：《七三布告》、联指勾结当权派与武装力量血腥镇压“422”与桂林“老多”惨案、逃难亲友深夜叩门、上级催调村社民兵进城清剿的生死抉择）
     4. **`1976 春`**（周恩来逝世压抑气氛、“反击右倾翻案风”、京城清明四五风声与春耕农事日常）
     5. **`1981 秋`**（知青返城离别、广西宜山合寨村首个村委会传闻、包产到户大讨论、广西文革“处遗”前夜对当年血案真相大白的沉痛回响）
   - 在现有 79 个事件基础上，新增 **52 个** 高质量多角色对话事件（全剧达 **131 个事件**，平均每季 4.2 个事件，留足 1–2 节气呼吸感），涵盖温情桂北日常、各地政治运动传闻与直面历史真相的广西/桂林文革血泪线，并补充对应红头文件与全节气时代广播词。

---

## 二、31 季战役排期与 52 个 V10 新事件唯一槽位分配表（严禁与旧 79 事件撞槽！）

以下 52 个 `(year, season, step)` 槽位已经脚本核验 **100% 空闲且零冲突**，拆分为两个独立文件交给本地反重力 `Flash` 子代理撰写：

### 模块 A：`src/data/v10DailyAndEraEvents.ts`（28 个事件 — 第 1、2、4、5 幕日常、时代政治与四方传闻）
导出品：`export const V10_DAILY_AND_ERA_EVENTS: GameEvent[]`

| # | 精确槽位 `(year, season, step)` | 分类 | 主题方向（日常烟火 + 时代运动/外地传闻平衡） |
|---|---|---|---|
| 1 | `(1957, 'autumn', 1)` | `daily` | 桂北秋圩赶集：四队挑桐油茶籽去镇上换煤油盐巴，听集上议论城里“反右”大鸣大放风声 |
| 2 | `(1957, 'winter', 2)` | `politics` | 农村社会主义大辩论：晒谷场“两条道路”辩论会，富裕中农退社闹粮风波与算账稳人心 |
| 3 | `(1957, 'winter', 4)` | `daily` | 冬夜烤红薯与老兵旧事：大雪封山夜，黄阿满与退伍老兵围火讲桂北土改剿匪往事、阿禾学认字 |
| 4 | `(1958, 'spring', 0)` | `daily` | 惊蛰修水车与借谷种：一队二队因浸种水温与借牛轮班拌嘴，梁福生土法调解 |
| 5 | `(1958, 'spring', 4)` | `politics` | 清明扫墓与“移风易俗”风声：公社前夕破迷信拆神龛传闻进村，如何安抚老人又不落口实 |
| 6 | `(1958, 'autumn', 3)` | `politics` | 卫星报与“吃饭不要钱”传闻：邻县放“亩产几万斤”卫星、社员听信吃大锅饭敞开肚皮的隐忧 |
| 7 | `(1958, 'autumn', 5)` | `daily` | 深秋夜校煤油灯：莫秀英带女社员学写工分票，避免目不识丁被糊弄工分 |
| 8 | `(1959, 'summer', 4)` | `daily` | 端午糯米粽与夏旱求雨旧俗：河滩挂艾草包素粽，老农盼雨与青年修水车拌嘴 |
| 9 | `(1959, 'autumn', 4)` | `politics` | “反右倾”摸底风声：公社传闻邻大队老支书因说了一句“食堂断油”被打成“小彭德怀” |
| 10 | `(1960, 'winter', 2)` | `politics` | 外乡逃荒亲戚夜叩柴门：听说北方和邻县浮肿死人，亲戚背着空袋投奔红旗大队讨口红薯干 |
| 11 | `(1961, 'autumn', 0)` | `politics` | **[新季 1961秋]** 荒年过后论“借地度荒”：听说安徽、桂西有队悄悄搞“责任田/借荒坡”，社员盼开荒自救 |
| 12 | `(1961, 'autumn', 2)` | `daily` | **[新季 1961秋]** 苦涩的芭蕉芯与糠粑：梁春莲带妇女采野生葛根蕨粉治浮肿，守住五保老人一口气 |
| 13 | `(1961, 'autumn', 4)` | `politics` | **[新季 1961秋]** 七千人大会前夜的实话风声：县委派调查组下乡暗访，敢不敢如实报浮肿人数和死牛账 |
| 14 | `(1962, 'spring', 1)` | `daily` | 散食堂后头一顿自家炊烟：各家补锅灶、领回自留地菜籽，潘寿山笑着请莫有成喝碗米酒 |
| 15 | `(1963, 'winter', 1)` | `politics` | “向雷锋同志学习”与民兵夜巡：青年覃国兴和阿禾在公社带回雷锋小人书，顺带议论县城“五反”风声 |
| 16 | `(1964, 'spring', 3)` | `daily` | 春耕谷雨的桂北山歌对唱：男女社员插秧对山歌、阿禾长成半大小伙学驾牛犁田 |
| 17 | `(1964, 'autumn', 2)` | `politics` | 桂北“农业学大寨”参观归来：公社组织去外地看大寨式梯田，潘寿山对“照搬大寨评工”满腹狐疑 |
| 18 | `(1965, 'winter', 1)` | `politics` | 广西改称“壮族自治区”与大四清前哨传闻：听说邻公社工作队进村先收账本、关老干部交代问题 |
| 19 | `(1971, 'spring', 3)` | `daily` | 春雨里的农机徒弟：阿禾跟着县农机师傅学拆修手扶拖拉机油嘴，老牛把式叹息铁牛换水牛 |
| 20 | `(1971, 'autumn', 1)` | `daily` | 八月桂花香与梁春莲的出诊夜：赤脚医生背药箱翻山接生、配土方草药，社员送来两颗红鸡蛋 |
| 21 | `(1972, 'summer', 4)` | `politics` | 尼克松访华与“批林整风”后的松动：公社高音喇叭传出稀奇外事消息，社员议论化肥和城里亲戚回信 |
| 22 | `(1974, 'winter', 2)` | `daily` | 村小冬日朗朗书声：陈文静在红旗农中教算术和农技，农村娃头一回算出水渠坡度与亩产账 |
| 23 | `(1976, 'spring', 0)` | `politics` | **[新季 1976春]** 寒春一月：周总理逝世的黑纱与沉默：公社不让大规模集会，社员自发在河滩折白纸花 |
| 24 | `(1976, 'spring', 2)` | `politics` | **[新季 1976春]** “反击右倾翻案风”大批判栏：公社催各队批判“唯生产力论”，莫有成巧保春耕排工 |
| 25 | `(1976, 'spring', 4)` | `politics` | **[新季 1976春]** 清明京城风声进山谷：返探亲的知青与县城司机压低声音说起天安门花圈与清场传闻 |
| 26 | `(1976, 'autumn', 1)` | `politics` | 唐山大地震急报与红旗大队捐粮支援：收音机传来北方大震惨讯，全村自发省口粮凑棉被寄往灾区 |
| 27 | `(1976, 'winter', 2)` | `daily` | 寒冬集市悄悄活了：粉碎四人帮后的第一个腊月，社员提着自家鸡蛋甘蔗赶圩，不再怕割尾巴 |
| 28 | `(1979, 'spring', 1)` | `politics` | 恢复高考与真理标准大讨论：陈文静捧着大学录取通知书泪流满面，村里也议论“实践是检验真理的标准” |

### 模块 B：`src/data/v10CulturalRevEvents.ts`（24 个事件 — 第 3 幕 1966–1969 广西/桂林文革派系斗争真相、惨烈血火传闻与日常 + 第 5 幕 1981–1983 返城/宜山村委会/广西“处遗”历史闭环）
导出品：`export const V10_CULTURAL_REV_EVENTS: GameEvent[]`

| # | 精确槽位 `(year, season, step)` | 分类 | 主题方向（严格还原本地史料 + 联网考证，尺度真实、尊重历史真相） |
|---|---|---|---|
| 1 | `(1966, 'summer', 0)` | `politics` | 《五一六通知》与广西师院大字报风声：在桂林读书的村里娃寄回急信，说城里学校停课、工作队与学生对峙 |
| 2 | `(1966, 'summer', 3)` | `daily` | 桂林“老多”请愿静坐传闻与村口纳凉：赶圩回来的韦树根讲起南宁、桂林学生分化成“造反派”与“保守派” |
| 3 | `(1966, 'autumn', 2)` | `daily` | 串联路过的饥饿学生：几个徒步去桂林串连的中学生借宿村小晒坪，黄月珍偷偷盛了锅底热稀饭 |
| 4 | `(1966, 'autumn', 4)` | `politics` | 抄家风声与藏起老账本：听说外村连贫农祖辈木箱和生产队旧账册都被一把火烧了，覃德全夜藏七本账 |
| 5 | `(1967, 'spring', 0)` | `politics` | “一月夺权”风潮卷进公社：公社造反派与保皇派争抢公章，红旗大队批条盖不出印、化肥种子卡在镇上 |
| 6 | `(1967, 'spring', 4)` | `politics` | “四二二”成立与广西两派彻底决裂：县城传单飞进山谷，“广西四二二”与“联指”势同水火，老兵暗叹必起大祸 |
| 7 | `(1967, 'spring', 5)` | `daily` | 惊蛰后的深夜磨镰刀：不管城里怎么吵，红旗村老少天没亮还是照旧牵水牛下田，守住两千四百张嘴的饭碗 |
| 8 | `(1967, 'autumn', 0)` | `politics` | **[新季 1967秋]** 桂林“老多”与“联指”武装对峙传闻：赶圩货郎带回惊人消息——南宁、柳州、桂林都抢了部队枪支，火车停开 |
| 9 | `(1967, 'autumn', 2)` | `politics` | **[新季 1967秋]** 桂北邻县“贫下中农最高法庭”惨案风声：全州/道县风声传来，竟有大队民兵营长鼓动集体坑杀“四类分子”及其全家老小 |
| 10 | `(1967, 'autumn', 3)` | `daily` | **[新季 1967秋]** 晒坪秋雨与护住孤寡旧户：村里有人趁乱想掀掉老弱孤寡的瓦房，莫秀英与黄阿满横身挡在门口 |
| 11 | `(1967, 'autumn', 5)` | `politics` | **[新季 1967秋]** 县“联指”派人进村拉农总、组民兵进城慰问：上级有人暗中鼓动农民进城压倒造反派“422/老多”，莫有成如何抵制？ |
| 12 | `(1968, 'summer', 0)` | `politics` | **[新季 1968夏]** 桂林与南宁血火冲天：听说“联指”在走资派与军分区暗中撑腰下，动用机枪大炮围攻南宁水电厅“火种”与解放路“422”据点 |
| 13 | `(1968, 'summer', 1)` | `politics` | **[新季 1968夏]** 《七三布告》贴满镇口，却成了血腥镇压令：大喇叭循环播送布告，实际传闻各地“联指”正借清剿“反共救国团”之名大规模屠杀422与无辜群众 |
| 14 | `(1968, 'summer', 2)` | `politics` | **[新季 1968夏]** 深夜叩门：满身血污的桂林“老多”逃难亲戚：陈文静/本村亲戚从桂林逃出，颤抖泣诉“联指”勾结当权派与武斗队血洗据点、连投降俘虏都成批枪杀甚至抛尸漓江 |
| 15 | `(1968, 'summer', 3)` | `politics` | **[新季 1968夏]** 县人武部与“联指”急令：抽调红旗大队基干民兵带枪进城清剿“422残余”！全剧最沉重抉择：抗令护人、阳奉阴违还是被迫派队？ |
| 16 | `(1968, 'summer', 4)` | `daily` | **[新季 1968夏]** 大河漂来的破书包与沉默的渡口：河边洗衣妇女哭着捞起上游漂来的带血学生书包，全村老少在河滩无声洒酒祭奠 |
| 17 | `(1968, 'summer', 5)` | `politics` | **[新季 1968夏]** 桂林“八二〇”十二级台风传闻：县城归来的车夫哑着嗓子说，桂林工人领袖与数百名“造反大军/老多”群众惨遭毒打杀害，连革委会里的造反派委员都未能幸免 |
| 18 | `(1968, 'winter', 2)` | `politics` | 血夏之后的“清理阶级队伍”与深挖风声：刚成立的公社革委会下达“三查”指标，有人借机翻旧账公报私仇 |
| 19 | `(1968, 'winter', 5)` | `daily` | 桂林下乡知青的寒夜长谈：陈文静与刚插队的城里青年围着火塘，压低声音讲述城里同学的生死离散，也在红旗村找到了片刻安宁 |
| 20 | `(1969, 'autumn', 0)` | `politics` | 珍宝岛战备挖防空洞与“一打三反”前夜：山坡备战挖洞、粮仓战备封存，又传闻平果/桂林各地大抓“重点对象” |
| 21 | `(1981, 'autumn', 0)` | `daily` | **[新季 1981秋]** 返城知青的告别酒：在红旗村扎根十三年的知青们背上行李返城，河滩上阿禾与社员红着眼眶送行 |
| 22 | `(1981, 'autumn', 2)` | `politics` | **[新季 1981秋]** 广西宜山合寨村风声与大包干争论：听说河池宜山那边农民自己选起了“村民委员会”，又听说安徽早分了田，四队社员坐不住了 |
| 23 | `(1981, 'autumn', 4)` | `politics` | **[新季 1981秋]** 广西“处遗”前夜：中央调查组进驻南宁、桂林的风声：当年靠血腥镇压“422”和“老多”爬上台的“联指”凶手终于开始发抖，当年逃难获救的亲戚寄来泪信盼真相大白 |
| 24 | `(1983, 'spring', 4)` | `daily` | 二十六年山谷回望：分田前夕老伙计们重走石渠渡槽与水库大坝，回忆从1957到1983的风雨血泪与守望相助 |

> **新增红头文件（选配，写入 `src/data/v10HistoricalMeta.ts` 或由 `v10CulturalRevEvents.ts` 同步导出 `V10_EXTRA_RED_HEADER_DOCS`）**：
> - `doc_1967_nine_five`（1967年9月5日《九·五命令》严禁抢夺武器与抓革命促生产）
> - `doc_1968_seven_three`（1968年7月3日《七三布告》与县革筹传达提纲）
> - `doc_1976_spring_counter`（1976年春《开展反击右倾翻案风及力保春耕通知》）
> - `doc_1981_chuyi_rural`（1981年秋《关于做好返城知青安置、农村责任制摸底与复查历史遗留问题通报》）
> *(注：`simulate.ts` 中 `assert.equal(RED_HEADER_DOCS.length, ...)` 须由 Codex-3 同步更新。)*

---

## 三、所有 V10 新事件的数据与数值铁律（严禁破坏 3 路线模拟平衡！）

1. **严格复用已有合法角色立绘**：所有 `portrait` 只能使用 `public/assets/portraits/` 中**确实存在**的立绘文件（核心角色：`mo_youcheng.png`、`mo_youcheng_stern.png`、`mo_youcheng_1966.png`、`mo_youcheng_elder.png`、`liang_fusheng.png`、`qin_dequan.png`、`huang_yuezhen.png`、`luo_anhe.png`、`wei_shugen.png`、`lu_guilan.png`、`pan_shoushan.png`、`meng_qingyun.png`、`huang_aman.png`、`mo_xiuying.png`、`qin_guoxing.png`、`barefoot_doctor_lian.png`、`herdboy_xiaohe.png`、`ahe_youth.png`、`ahe_adult.png`、`chen_zhiqing.png`、`chen_zhiqing_mature.png`、`lu_mingde_stern.png`、`wei_shangyi_boast.png`、`red_guard_leader.png`、`zhou_workteam.png`、`county_secretary.png`）。新增配角（如逃难亲戚、赶圩货郎、退伍老兵、县武装部干事、外乡亲戚）可复用贴近气质的立绘（如 `huang_aman.png`、`qin_guoxing.png`、`wei_shugen.png`、`lu_mingde_stern.png`、`red_guard_leader.png`、`chen_zhiqing.png`），严禁填不存在的 PNG 路径！
2. **禁止策划黑话**：所有选项 `label` 和 `hint` 严禁出现 `史实注|木桶效应|时代锁|代价：|收获：|证据卡|MVP|系统机制|空槽|空坪|预留地|防微操` 等词！
3. **数值平衡安全铁律**（确保 3 条自动模拟路线 `ambitious / balanced / reckless` 全程不爆仓、不缺钱、不误触 `politicalRisk >= 100` 强行 Game Over）：
   - **禁止**在任何选项中使用负的 `publicAccumulationDelta` 或 `publicWelfareDelta`（避免公益金/公积金不足导致 `resolveEventChoice` 返回原状态卡死）；
   - **禁止**在选项中使用 `requiresCashYuan` 或 `requiresReserveLabor` 阻断首尾选项（至少第 0 项与最后一项必须无条件可选！）；
   - 单事件数值变动范围温和克制：`trustDelta ∈ [-6, +6]`、`moraleDelta ∈ [-6, +6]`、`politicalRiskDelta ∈ [-5, +8]`、`fatigueDelta ∈ [-8, +8]`、`grainDeltaJin ∈ [-3000, +3000]`、`cashDeltaYuan ∈ [-80, +150]`、`literacyDelta ∈ [0, +3]`。
   - **禁止**触发 `triggerFestival`（现有 6 场节日庆典维持不变，避免破坏 `simulate.ts` 对 6 场庆典的精确断言）。
4. **情境昼夜标注**：发生在夜间/傍晚的剧情事件（如夜叩柴门、火塘长谈、煤油灯夜校、深夜磨镰刀、冬夜烤红薯等）明确标注 `timeOfDay: 'night'` 或 `'dusk'`，让 V9 昼夜光照系统自然联动！
5. **对话质感要求**：每个事件必须包含 **5–8 句** `dialogueBeats`（多角色你来我往，有桂北乡土腔、有真实年代语言、有情绪反差，严禁干巴巴的教科书旁白！），2–3 个真正两难的 `choices`，每个选项有 **80–160 字**扎实动人的 `outcomeText`。

---

## 四、零重叠文件边界分工表

| 工单 | 负责人 | 独占可写文件 | 严禁触碰 |
|---|---|---|---|
| **Wave 1 - 史料联查** | `dot`（内置浏览器 `Flash` 单页复用） | `docs/v10_history_research_dossier.md` | 一切 `src/`、`public/`、`scripts/` |
| **Wave 1 - Codex-1** | 本地 Codex CLI（`v10-walk-shadows`） | `public/assets/pixel_v8/sprites/villager_{winter_male,winter_female,rain_cape}_s64.png`、`src/pixel/{isoRenderer,isoEntities,verifySpatial}.ts` | `src/components/*`、`src/engine/*`、`src/data/*`、`src/utils/audioManager.ts`、`src/App.tsx` |
| **Wave 1 - Codex-2** | 本地 Codex CLI（`v10-bgm-suite`） | `scripts/build_bgm_v10.py`、`public/assets/audio/v10/*`、`src/utils/audioManager.ts`、`src/App.tsx`（仅 BGM 切换 `useEffect`） | `src/pixel/*`、`src/components/*`、`src/engine/*`、`src/data/*` |
| **Wave 2 - Story A** | 本地反重力 `Flash` 子代理 A | `src/data/v10DailyAndEraEvents.ts` | 其余一切文件 |
| **Wave 2 - Story B** | 本地反重力 `Flash` 子代理 B | `src/data/v10CulturalRevEvents.ts`（含 `V10_EXTRA_RED_HEADER_DOCS` 与 `V10_EXTRA_BROADCAST_OVERRIDES` 导出） | 其余一切文件 |
| **Wave 2 - Codex-3** | 本地 Codex CLI（`v10-debate-campaign`） | `src/components/CadreDebateModal.tsx`、`src/engine/{debate,campaignTimeline,simulation}.ts`、`src/store/gameStore.ts`、`src/village.css`、`src/data/{index,redHeaderDocs,v7DailyAndFestivalEvents}.ts`、`scripts/simulate.ts` | `src/pixel/*`、`src/utils/audioManager.ts`、`scripts/build_bgm_v10.py` |
