/**
 * 历史与农政专有名词悬浮说明词典（1957—1983 桂北农村语境）
 * 以朴实易懂的白话与村务视角解释年代专有名词，供界面悬浮提示与查阅。
 */

export type GlossaryCategory =
  | 'labor'
  | 'policy'
  | 'accounting'
  | 'agronomy'
  | 'governance';

export interface GlossaryEntry {
  key: string;
  term: string;
  aliases?: string[];
  category: GlossaryCategory;
  summary: string;
  brigadeImpact: string;
}

export const GLOSSARY_CATEGORY_LABELS: Record<GlossaryCategory, string> = {
  labor: '计酬与劳动',
  policy: '时代政策',
  accounting: '粮政与账务',
  agronomy: '农事与地貌',
  governance: '社务与治理',
};

export const HISTORICAL_GLOSSARY: GlossaryEntry[] = [
  // ==================== 一、计酬与劳动（labor） ====================
  {
    key: 'sanding_baogong',
    term: '三定包工',
    aliases: ['小段包工', '包工定额', '定额包工'],
    category: 'labor',
    summary:
      '生产队把农活或冬修工程按路段工序拆分成小段，预先定下任务量、工分额与质量验收标准，干完过关才结工分。',
    brigadeImpact:
      '能防止大伙儿出工不出力，但山坡远近若照平地一刀切，容易逼得社员赶丈数、偷工减料，须勤查验收。',
  },
  {
    key: 'biaobing_gongfen',
    term: '标兵工分自报公议',
    aliases: ['自报公议', '标兵评工', '大寨工分'],
    category: 'labor',
    summary:
      '不按零碎定额件件死抠，先由社员公推干活踏实的“标兵”定出基准分，再由各人自报、大家当场公议评出工分。',
    brigadeImpact:
      '省去天天丈量扯皮的功夫，但若评议拖久流于形式，容易变成“大概工”，挫伤重活壮劳力的干劲。',
  },
  {
    key: 'sifen_huoping',
    term: '死分活评',
    aliases: ['底分活评'],
    category: 'labor',
    summary:
      '先按男女老少体力与农活熟练度给每人评定一个基本底分，收工时再根据当天实际干活态度与质量酌情加减。',
    brigadeImpact:
      '上手快、记账省事，适合合作社初建阶段，但底分定死后若不认真活评，容易在重活脏活上惹起埋怨。',
  },
  {
    key: 'gongfen',
    term: '工分',
    aliases: ['工分值', '工分粮', '记工分'],
    category: 'labor',
    summary:
      '农业社与生产队用来登记社员每日劳动贡献的记账单位，通常十分折合一个标准劳动日，秋收决算时凭工分领粮分钱。',
    brigadeImpact:
      '工分本身不是现钞，年终每个工值多少钱全看当年总收成；乱开满工分只会摊薄分值，伤了苦干人的心。',
  },
  {
    key: 'laodongri',
    term: '劳动日',
    aliases: ['标准劳动日', '义务工', '劳动积累'],
    category: 'labor',
    summary:
      '衡量集体农业用工总量的标准单位，一般以中等劳力干满一天中等农活记十分为一个劳动日，用于统筹派工与年终决算。',
    brigadeImpact:
      '农田、水利和副业共用全队有限的劳动日盘子，修渠筑坝若摊派过重，会挤占田间农时或拖垮社员体力。',
  },
  {
    key: 'jidonggong',
    term: '机动工',
    aliases: ['机动劳力', '应急机动工'],
    category: 'labor',
    summary:
      '季初排工时特意留出不死绑在固定农活上的一小支精壮人手，专门应对暴雨冲渠、抢晒湿谷、赶榨甘蔗等突发急活。',
    brigadeImpact:
      '平日看似少下田几分人手，可一旦赶上桂北暴雨滑坡或晒坪争场，手里留着机动工便能稳住大局不误农时。',
  },
  {
    key: 'chugong',
    term: '出工',
    aliases: ['出勤', '上工'],
    category: 'labor',
    summary:
      '社员听见早钟或哨声后按时到生产队集合点名、领取农活下地劳动，由记工员逐日登记出勤天数与工分。',
    brigadeImpact:
      '全队田亩要靠稳妥出工侍弄，但若家务舂米、生病陪护或连轴熬夜没人管，表面出工齐整，地里活计仍会落空。',
  },

  // ==================== 二、粮政与账务（accounting） ====================
  {
    key: 'pingjia_fanxiaoliang',
    term: '平价返销粮',
    aliases: ['返销粮', '统销粮', '返销原粮'],
    category: 'accounting',
    summary:
      '农村缺粮队或受灾年份，经上级粮食部门核准后按国家牌价回销给生产队的救济与周转口粮，须凭批条实款现购。',
    brigadeImpact:
      '青黄不接时能替弱劳力户和五保老人续上锅底米，但须掏现钱并受额度所限，不能指望年年靠返销度日。',
  },
  {
    key: 'tonggou_tongxiao',
    term: '统购统销',
    aliases: ['统购', '征购', '定购', '国家征购'],
    category: 'accounting',
    summary:
      '国家自一九五三年起施行的粮食计划购销制度，农村余粮按国家牌价统一交售给粮站，城镇与缺粮农村则按计划凭票供应。',
    brigadeImpact:
      '丰收年交售余粮既支农建国又能换回现钱；但若估产浮夸抬高了征购任务，硬交过头粮就会抽空全村口粮。',
  },
  {
    key: 'gongjijin',
    term: '公积金',
    aliases: ['集体公积金'],
    category: 'accounting',
    summary:
      '集体年终决算时按章程从总收入中提留的专用发展基金，专用于兴修水库石渠、扩建粮仓、添置农机与购置耕牛等扩大再生产。',
    brigadeImpact:
      '留得足才修得起水利、买得起电碾和拖拉机；但提留过狠会压薄社员当年分红，须在长远家底和眼下温饱间权衡。',
  },
  {
    key: 'gongyijin',
    term: '公益金',
    aliases: ['集体公益金'],
    category: 'accounting',
    summary:
      '集体年终收入中专门划出用于村里公共福利的资金，用来供养五保老人、补贴合作医疗与困难户救济、扶持夜校和村校。',
    brigadeImpact:
      '钱数虽不如生产费多，却是全村人心和底线的压舱石；挪空或断了公益金，遇疫病荒年最先受苦的便是老弱病残。',
  },
  {
    key: 'shengchanfei',
    term: '生产费',
    aliases: ['生产周转费', '农资周转款'],
    category: 'accounting',
    summary:
      '留作下一年购买稻种、肥料、农具修配、耕牛医疗与机具油料配件的周转资金，保证春耕开犁时手头有现钱周转。',
    brigadeImpact:
      '生产费要是被年底分光花光，开春修犁买肥、养护干渠就会抓瞎，连带拖累来年一整年的粮钱收成。',
  },
  {
    key: 'daifenpei_xianjin',
    term: '待分配现金',
    aliases: ['分红现款', '年终分红'],
    category: 'accounting',
    summary:
      '生产队全年收成折算并扣除税费、生产费及各项提留后，准备按社员工分兑付到户的现款部分。',
    brigadeImpact:
      '账面有盈余不等于钱匣子里有现钞；若外欠收回不畅或滥建花空现钱，年底发不出分红现款，社员难免寒心。',
  },
  {
    key: 'guoqiaoliang',
    term: '过桥粮',
    aliases: ['逐户过桥粮', '过桥口粮'],
    category: 'accounting',
    summary:
      '从眼下到下一造新粮开镰晒干入仓之间，全村各户必须留足用来衔接度日的口粮底数。',
    brigadeImpact:
      '核粮绝不能只看全村人均大数，须按弱劳力多口户和五保老人逐户算清过桥天数，防止提前抽粮造成半月断炊。',
  },
  {
    key: 'qinghuang_bujie',
    term: '青黄不接',
    aliases: ['春荒', '荒月'],
    category: 'accounting',
    summary:
      '旧年存粮即将吃尽、田里新庄稼尚青未黄的尴尬时节，在桂北农村多发生在开春二三月到早稻开镰前的夏初。',
    brigadeImpact:
      '这是最考验支书眼光与仓底厚度的关口，秋收时若没扣住过头粮、留足储备与返销现款，开春便极易闹饥荒。',
  },
  {
    key: 'shigu_zhegan',
    term: '湿谷折干',
    aliases: ['折干', '扣皮折干', '含水折干'],
    category: 'accounting',
    summary:
      '刚打下场的湿稻谷含水高、易捂热发芽，入仓前必须扣清麻袋皮重，并按安全储藏标准含水率折算成实打实的干谷斤两。',
    brigadeImpact:
      '桂北夏秋阵雨频仍，湿谷晒干天然会掉一成多水汽；不立双联折水底单，极易被人误当成瞒产私吞或仓耗糊涂账。',
  },
  {
    key: 'gongliang',
    term: '公粮',
    aliases: ['农业税', '征收公粮'],
    category: 'accounting',
    summary:
      '农村按国家《农业税条例》向国家缴纳的实物税粮，依据常年产量核定，新修水利未满三年按受益前常年产量评定。',
    brigadeImpact:
      '交好公粮是合作社与生产队头等义务，但必须拿晒干扬净的实秤干谷按章缴纳，并向粮站索要正式收据入账。',
  },
  {
    key: 'jiangshouliang',
    term: '奖售粮',
    aliases: ['奖售粮回单', '奖售肥'],
    category: 'accounting',
    summary:
      '国家为鼓励山区社队交售甘蔗、油桐、八角等紧缺经济作物，凭供销社交货单据由粮站按比例额外拨付的奖励粮食或化肥。',
    brigadeImpact:
      '四队林坡交蔗卖桐不仅挣活钱，还能换回实打实的奖售粮肥；但未过秤入仓的纸面合同不能提前当锅里米使。',
  },
  {
    key: 'ziliudi',
    term: '自留地',
    aliases: ['自留山地'],
    category: 'accounting',
    summary:
      '集体划拨给社员家庭长期耕种的零星土地，一般占全队耕地百分之五至七，土地所有权仍属集体，所产蔬薯归社员自家支配。',
    brigadeImpact:
      '划实自留地能让各户种菜种红薯养猪补口粮，很快稳住人心；但也要管好大田出工，不能顾小块丢了集体主粮。',
  },
  {
    key: 'yiping_erdiao',
    term: '一平二调',
    aliases: ['平调', '退赔'],
    category: 'accounting',
    summary:
      '公社化初期出现的不讲等价交换、把穷队富队收入拉平核算，并无偿抽调生产队耕牛、农具、木料、粮食和劳力的错误做法。',
    brigadeImpact:
      '平调最伤勤劳高产队和社员的心，事后必须照原始火印与调拨清册逐件退赔折款，绝不能含糊混账。',
  },

  // ==================== 三、时代政策（policy） ====================
  {
    key: 'nongye_liushitiao',
    term: '农业六十条',
    aliases: ['六十条', '农村人民公社工作条例'],
    category: 'policy',
    summary:
      '一九六一年起试行、一九六二年定稿的《农村人民公社工作条例（修正草案）》，确立生产队基本核算、退赔平调、自留地与民主选举等章程。',
    brigadeImpact:
      '它替基层划出了清晰的权责红线：干部补贴不许超限、不能强迫命令毁林改种，是支书在公社大会上据理护村的硬依据。',
  },
  {
    key: 'wubaohu',
    term: '五保户',
    aliases: ['五保', '五保老人'],
    category: 'policy',
    summary:
      '农村中缺乏劳动能力、无依无靠的孤寡老弱社员，依照合作社章程与集体制度由集体统筹保障其保吃、保穿、保烧、保教与保葬。',
    brigadeImpact:
      '红旗村三十位五保老人没法靠挣工分糊口，全凭公益金与基本口粮托底；护不住这三十位老人，全村人心就散了根。',
  },
  {
    key: 'gonggong_shitang',
    term: '公共食堂',
    aliases: ['食堂', '大锅饭', '散食堂'],
    category: 'policy',
    summary:
      '一九五八年秋公社化期间在农村普遍办起的集体伙房，社员合灶领饭票同吃一口大锅，一九六一年后按六十条改为社员自愿决定去留。',
    brigadeImpact:
      '食堂若不凭票核秤、任由白条开小灶，很快就会吃空冬春存粮；散伙归户时须把口粮与炊具账清点明白。',
  },
  {
    key: 'guacaidai',
    term: '瓜菜代',
    aliases: ['低标准瓜菜代'],
    category: 'policy',
    summary:
      '粮食紧张或荒年时期，动员社员在主粮口粮中掺入红薯、南瓜、萝卜和野菜充饥，以拉长原粮库存的应急节粮办法。',
    brigadeImpact:
      '能勉强拖延断炊日期，但薯菜鲜重绝不能按一斤折一斤稻谷糊弄入账，久吃瓜菜也会让社员体力大减、影响农活。',
  },
  {
    key: 'zhiqing',
    term: '知青',
    aliases: ['知识青年', '插队知青', '上山下乡'],
    category: 'policy',
    summary:
      '二十世纪六七十年代响应号召离开城镇、到农村生产队插队落户务农的初高中毕业生，与农民一道出工记分、自食其力。',
    brigadeImpact:
      '刚来时肩嫩不熟农活，须请老把式耐心带教磨合；待真正扎根后，他们识字会算的本事能替村里撑起夜校、卫生室与修配班。',
  },
  {
    key: 'chijiao_yisheng',
    term: '赤脚医生',
    aliases: ['卫生员', '半农半医'],
    category: 'policy',
    summary:
      '不脱离农业生产、经县乡短期医学培训后在村里行医防疫的农村卫生员，平时同下田挣工分，看病出诊由队里记补贴工分。',
    brigadeImpact:
      '双抢毒日头下能及时熬凉茶、治打摆子（疟疾）和痢疾，护住全村壮劳力出勤，省下大笔翻山送县看病的开销。',
  },
  {
    key: 'hezuo_yiliao',
    term: '合作医疗',
    aliases: ['大队合作医疗', '合作医疗室'],
    category: 'policy',
    summary:
      '由大队公益金补贴一点、社员户每年交纳少量保健费、采收本地草药相结合的农村互助医疗制度，让小病能在村里低价诊治。',
    brigadeImpact:
      '靠集体统筹替穷户兜住看病底线；一旦公益金断流或医疗室关门，弱劳力户遇上急病便极易因病返贫。',
  },
  {
    key: 'shedui_gongye',
    term: '社队工业',
    aliases: ['社队企业', '五小工业', '农机修配厂'],
    category: 'policy',
    summary:
      '人民公社与生产大队自力更生兴办的农具修配、砖瓦窑、碾米加工、小水电等农村集体作坊与工厂，后来多发展为乡镇企业。',
    brigadeImpact:
      '坏了犁耙抽水机能在村里就地修好不误农时，农闲外接订单还能添现钱；但须严防走后门顶岗和公私混账。',
  },
  {
    key: 'lianchan_chengbao',
    term: '联产承包',
    aliases: ['分田到户', '包干到户', '家庭联产承包', '包产到户'],
    category: 'policy',
    summary:
      '二十世纪七十年代末至八十年代初推开的农村经营制度，土地仍归集体所有，耕地承包经营权分包到户，交够国家留足集体后余粮全归自家。',
    brigadeImpact:
      '极大地调动各家精耕细作的干劲，但连片大田拆细后农机难下田，水渠清淤、厂房去留和五保托底都面临严峻考验。',
  },

  // ==================== 四、社务与治理（governance） ====================
  {
    key: 'zhugeliang_hui',
    term: '诸葛亮会',
    aliases: ['田头诸葛亮会', '田头议事'],
    category: 'governance',
    summary:
      '生产大队或生产队在农忙定工序、遇难事拿主意前，请老贫农、生产队长、妇女代表与农技青年围坐田头集思广益的民主商议会。',
    brigadeImpact:
      '干部不搞一言堂，把水情、工分和农活难题摆上台面一起想辙，能提前化解派工扯皮，让大伙儿心服口服下地。',
  },
  {
    key: 'jiben_hesuan_danwei',
    term: '基本核算单位',
    aliases: ['队为基础', '三级所有'],
    category: 'governance',
    summary:
      '人民公社内独立核算盈亏、组织生产和直接分配粮钱的那一级组织，一九六二年中央明定下放到生产队，即“三级所有，队为基础”。',
    brigadeImpact:
      '核算落到生产队后，河谷肥田、高坡旱地和山坳林坡各自算清账，再不怕大队强行拉平吃亏，种植安排也更贴合水土。',
  },
  {
    key: 'siqing',
    term: '四清',
    aliases: ['社教', '四清工作组', '清账目'],
    category: 'governance',
    summary:
      '一九六三至一九六六年农村开展的社会主义教育运动，基层复核聚焦清账目、清仓库、清财物、清工分四项核心实账。',
    brigadeImpact:
      '平日坚持保管员与会计双联对账、干部补贴严守红线，工作组四张木桌摆开便经得起验；反之旧年白条糊涂账会一朝暴露。',
  },
  {
    key: 'xilian_xizao',
    term: '洗脸洗澡',
    aliases: ['民主生活会', '检讨退赔'],
    category: 'governance',
    summary:
      '当年对犯有工作粗暴、多吃多占或账目差错等轻微毛病的基层干部，通过群众提意见、本人检讨和退赔整改以治病救人的形象说法。',
    brigadeImpact:
      '趁早当众把小错洗净、多报的补贴退清，能保住干部清白和群众信任；若捂着盖子拖成大窟窿，回头便再难收场。',
  },
  {
    key: 'san_tong',
    term: '同吃同住同劳动',
    aliases: ['三同'],
    category: 'governance',
    summary:
      '要求下乡干部、工作队员与插队知青与贫下中农吃一样的农家饭、住村里屋舍、下一样的水田山坡，在共同劳动中建立信任。',
    brigadeImpact:
      '知青和干部不搞特殊化、真心跟社员一起淌汗挑担，乡亲才肯交心，往后推农技、管账目、办夜校才有人听有人信。',
  },
  {
    key: 'sheyuan_daibiaodahui',
    term: '社员代表大会',
    aliases: ['户代表会', '群众大会', '代表大会'],
    category: 'governance',
    summary:
      '合作社与生产大队商定换季排工、重大水利基建、秋收分配和大项资产处置的最高民主议事场合，须听取各队及妇老青年代表意见。',
    brigadeImpact:
      '大项开支和派工盘子经过代表充分辩论赞成再落红章，虽然多花些口舌，却能避免瞎指挥、保住全村上下一条心。',
  },

  // ==================== 五、农事与地貌（agronomy） ====================
  {
    key: 'hanlufeng',
    term: '寒露风',
    aliases: ['秋分寒露风', '低温冷害'],
    category: 'agronomy',
    summary:
      '桂北秋季寒露前后南下的干冷空气，若连续三日平均气温跌破二十二度，正值扬花灌浆的晚稻极易受冻授粉不良而出现大量空秕谷。',
    brigadeImpact:
      '晚稻须抢在双抢窗口及时插完并忌猛追晚氮；寒露风未过前，绝不能把地里未熟晚稻提前报成铁打实收。',
  },
  {
    key: 'shuangqiang',
    term: '双抢',
    aliases: ['夏收双抢', '抢收抢插'],
    category: 'agronomy',
    summary:
      '南方双季稻区小暑至大暑间最紧张的农忙大关，须在十多天酷暑里一边抢割早稻脱粒晒干，一边翻耕耙田抢插晚稻秧苗。',
    brigadeImpact:
      '晚稻迟插几日便可能撞上寒露风，因此双抢期间夜校与副业须停工回田，还要紧盯防暑凉茶、灭蚊防病和耕牛体能。',
  },
  {
    key: 'sanpaotian',
    term: '三跑田',
    aliases: ['三保田', '高坡三跑田'],
    category: 'agronomy',
    summary:
      '山区未经整治的陡坡旱地，每逢桂北暴雨雨水顺坡直冲，极易跑水、跑土、跑肥，故老农称作“三跑田”；砌成石堰水平梯田后方成“三保田”。',
    brigadeImpact:
      '三队九百亩高坡原本多属三跑田，宜种玉米红薯并趁枯水冬修采石垒堰，绝不能照河谷双季水田的产量指标硬套。',
  },
  {
    key: 'gaopo_titian',
    term: '高坡梯田',
    aliases: ['石堰梯田', '水平梯田'],
    category: 'agronomy',
    summary:
      '沿着山坡等高线采石垒砌驳岸、削高填低修成的层层平展耕地，用来拦蓄山水、保住表层熟土并减缓山洪冲刷。',
    brigadeImpact:
      '修好石堰梯田能大大稳住三队坡地收成，但田埂窄弯多，大型拖拉机上不去也转不开，仍须保留耕牛与轻便铁木农具。',
  },
  {
    key: 'kasite',
    term: '喀斯特',
    aliases: ['喀斯特河谷', '喀斯特地貌', '石灰岩坡'],
    category: 'agronomy',
    summary:
      '广西北部广布的石灰岩溶蚀山地地貌，峰丛陡立、地下溶洞裂隙发育，降雨虽丰却极易沿石缝暗渗入地下河，地表蓄水艰难。',
    brigadeImpact:
      '泥土干渠在喀斯特山腰暗渗极重，塘口有水不等于渠尾喝上水；须趁冬闲青石衬砌、架渡槽，山坳瘦坡更宜护林种蔗油桐。',
  },
  {
    key: 'shuidui',
    term: '公用水碓',
    aliases: ['水碓', '电碾', '石碓'],
    category: 'agronomy',
    summary:
      '借山溪水流落差推动木轮自动起落舂米的传统水利设施，是村里通电装上电动碾米机之前替代手工石碓的重要省力工具。',
    brigadeImpact:
      '架起水碓和后来的电碾，能把一百五十名妇女从深夜手工舂米的苦熬里解放出来，顾上孩子、上夜校也能腾手支援农忙。',
  },
];

/**
 * 按精确词条、别名或文本片段查找历史专有名词释义。
 * 当传入较长词组时优先匹配最长的专有名词或别名，避免短词误抢长词。
 */
export function findGlossaryEntry(text: string): GlossaryEntry | undefined {
  const query = text.trim();
  if (!query) return undefined;

  // 1. 精确匹配 key、term 或 alias
  for (const entry of HISTORICAL_GLOSSARY) {
    if (
      entry.key === query ||
      entry.term === query ||
      entry.aliases?.some((alias) => alias === query)
    ) {
      return entry;
    }
  }

  // 2. 查询串包含词条或别名（按词长降序优先最长匹配）
  let bestContained: { entry: GlossaryEntry; matchLen: number } | null = null;
  for (const entry of HISTORICAL_GLOSSARY) {
    const candidates = [entry.term, ...(entry.aliases ?? [])];
    for (const candidate of candidates) {
      if (query.includes(candidate)) {
        if (!bestContained || candidate.length > bestContained.matchLen) {
          bestContained = { entry, matchLen: candidate.length };
        }
      }
    }
  }
  if (bestContained) return bestContained.entry;

  // 3. 词条或别名包含较短查询词（至少 2 字，避免单字误命中）
  if (query.length >= 2) {
    for (const entry of HISTORICAL_GLOSSARY) {
      if (
        entry.term.includes(query) ||
        entry.aliases?.some((alias) => alias.includes(query))
      ) {
        return entry;
      }
    }
  }

  return undefined;
}
