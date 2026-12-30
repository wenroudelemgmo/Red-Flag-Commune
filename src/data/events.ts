/**
 * 1957年秋至1958年9月基层历史剧情事件库（共 11 个核心事件）
 * 涵盖地头会、饭场会、支委碰头会与红头文件四种场景。
 */

import type { GameEvent } from '../engine/types';

export const MVP_EVENTS: GameEvent[] = [
  // ==================== 1. 1957 寒露（index 4）：泥砖粮仓返潮与双向旧账差 ====================
  {
    id: 'ev_1957_autumn_wet_grain',
    title: '寒露秋雨返潮与“一犁一耙”旧账差',
    venue: 'evening_committee',
    timeOfDay: 'night',
    triggerSolarTermIndex: 4,
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    body: [
      '寒露刚过，桂北连下了三场秋雨。晚间煤油灯下，老会计覃德全和粮仓保管员黄月珍抱着两本浸了潮气的草纸簿子敲开了社部木门。',
      '黄月珍先递上两联秤票：“支书，泥砖主粮仓北墙漏雨返潮，头批刚打下场的湿谷含水近两成四，按安全含水一成四折干本身就会掉一成多斤两，仓底墙角还捂出百来斤发芽霉谷。这笔账要是不当场立双联折水单，旁人还当保管员手脚不干净。”',
      '覃德全推了推老花镜，又翻开固定财产旧册：“更缠手的是刚对出的两笔反账——仓库墙角停着一架社员入社的铁犁，实有其物却漏上了账；账本上另挂着一架估价入社的木耙，问遍四队却根本没交到队里！再加上三块一毛八分没单据的零碎油盐钱，明天怎么向社员交代？”',
    ],
    choices: [
      {
        id: 'wet_grain_strict_audit',
        label: '当晚封仓复秤立折水底单，铁犁木耙分项追查到底',
        hint: '点起马灯叫上保管员、老会计和老贫农代表当众扣皮复秤，把双联折水单压进账册，铁犁补登、木耙挂单查明下落。',
        effect: {
          fatigueDelta: 6,
          trustDelta: 6,
          auditRiskDelta: -14,
          granaryDurabilityDelta: 4,
          unlockEvidenceId: 'ev_c_weigh_slips',
          setFlag: 'audit_1957_strict',
        },
        outcomeText: '莫有成点亮两盏马灯，带着黄月珍、覃德全与老贫农代表当众扣皮复秤，把自然折水与霉损分栏写清，双联底单压进了牛皮纸袋；同时将“实有无账的犁”补登入册、“账有无物的耙”挂单追交。虽折腾到半夜，社员却都夸新支书手脚明白。',
      },
      {
        id: 'wet_grain_dry_first_defer',
        label: '天亮先抢晴翻晒湿谷保粮，犁耙挂账留待秋末户代表会核销',
        hint: '明早抢晴天先把返潮湿谷摊上晒坪抢干，复秤单照实签收，犁耙旧差与零碎缺单先列待查栏，秋末开大会当众议定。',
        effect: {
          grainDeltaJin: 450,
          moraleDelta: 3,
          auditRiskDelta: 4,
          unlockEvidenceId: 'ev_c_weigh_slips',
          setFlag: 'audit_1957_deferred',
        },
        outcomeText: '次日放晴，全社优先把返潮湿谷摊上晒坪抢晒保住了几百斤干谷，复秤单也按实签字存进牛皮纸袋；两笔犁耙反账与三块一毛八分无单零款暂记待查栏，留待秋末社员代表大会当众议定。',
      },
      {
        id: 'wet_grain_cover_flat',
        label: '秋收紧要别掀风波，照估堆折数直接平账、霉谷压仓缓报',
        hint: '眼下正赶寒露抢收，按估数把账面抹平先过关，潮谷霉谷暂压在仓底，等农闲腾出手再慢慢找补。',
        effect: {
          grainDeltaJin: -900,
          trustDelta: -6,
          auditRiskDelta: 22,
          cadreCorruptionDelta: 8,
          setFlag: 'audit_1957_covered',
        },
        outcomeText: '账本勉强抹平了，社部一时安静无事。可覃德全合上算盘时眉头拧成疙瘩，没过十天，仓底捂热的潮气又连累了周边几袋好谷。',
      },
    ],
  },

  // ==================== 2. 1957 霜降（index 5）：晒坪耕牛争班与仓梁尺丈量 ====================
  {
    id: 'ev_1957_autumn_harvest_yard',
    title: '霜降抢晒争坪与“仓梁尺”实丈',
    venue: 'field_meeting',
    triggerSolarTermIndex: 5,
    speakerName: '韦树根',
    speakerRole: '一队（河谷近田）生产队长',
    portrait: '/assets/portraits/wei_shugen.png',
    body: [
      '霜降日头难得敞亮，晒谷场边却吵开了锅。一队队长韦树根指着刚挑回来的晚稻湿谷急得直拍大腿：“支书，一队两万多斤早熟晚稻正等着摊晒入仓，明儿天气一变就得捂芽！四队却把八头头等耕牛全牵去山坳拉甘蔗，连晒坪西头也堆了桐果！”',
      '四队队长蒙庆云一步不让：“韦队长你光算稻子，不算社里的现钱？砍下来的鲜甘蔗搁在地头两天就掉糖分，赶不上乡糖坊这轮榨期，全社明年的生产费和公积金少赚几百块，开春拿啥买铁犁修水渠？”',
      '保管员黄月珍干脆拿出一根竹尺走到粮仓门口：“两位队长先别吵，趁大伙儿都在，咱们当场拿仓梁尺量个明白——这间泥砖主仓净堆区六十平米、安全堆高一米五，满打满算不过装九万七千斤；百二平米晒坪一天薄摊最多翻晒一千九百多斤！装不下、晒不及，不是谁偷懒，是地盘就这么大！”',
    ],
    choices: [
      {
        id: 'yard_reserve_coord',
        label: '急调机动工加搭竹席晒场，并抽精壮汉子帮四队扛蔗赶榨',
        hint: '把社里预留的机动工拉到队部空坝铺竹席扩晒场，再派人手搭把手帮四队扛甘蔗下山，顺道把仓房和晒坪拿尺量准记册。',
        requiresReserveLabor: true,
        effect: {
          useReserveLabor: true,
          grainDeltaJin: 800,
          cashDeltaYuan: 120,
          fatigueDelta: 5,
          trustDelta: 5,
          moraleDelta: 4,
          unlockEvidenceId: 'ev_d_granary_yard',
          setFlag: 'yard_measured_balanced',
        },
        outcomeText: '机动工拉出竹席在队部空坝扩出临时晒场，又派精壮汉子帮四队扛蔗赶榨。黄月珍和梁福生把净堆区、谷重与晴日晒谷斤两逐项写进《仓梁尺与晒坪日记》，四队和一队都服了气。',
      },
      {
        id: 'yard_grain_priority',
        label: '口粮第一，清出整片晒坪抢晒一队晚稻，四队甘蔗延后两天肩挑',
        hint: '先把桐果挪开腾净晒坪，紧着一队两万多斤晚稻抢晒入仓，四队鲜蔗由队里社员稍晚两天肩挑补运。',
        effect: {
          grainDeltaJin: 950,
          cashDeltaYuan: -140,
          moraleDelta: -2,
          trustDelta: 3,
          unlockEvidenceId: 'ev_d_granary_yard',
          setFlag: 'yard_grain_first',
        },
        outcomeText: '晒坪清场连晒两日，晚稻干爽入仓未坏一粒；蒙庆云领着四队社员咬牙肩挑补运，虽少了小笔蔗款，但全社对粮仓和晒坪的实在底数心里都有了准谱。',
      },
      {
        id: 'yard_split_equal',
        label: '一队四队各退半步，晒坪划界分用、耕牛照旧轮班',
        hint: '晒坪一分为二两队各占一边，耕牛照原来的班次轮流套用，两头都不偏废，先息了地头这场争执。',
        effect: {
          grainDeltaJin: -500,
          cashDeltaYuan: 60,
          fatigueDelta: 3,
          unlockEvidenceId: 'ev_d_granary_yard',
          setFlag: 'yard_compromised',
        },
        outcomeText: '两队各占半边场地算是息了火，只是谷堆摊得偏厚，费了两倍翻晒功夫仍略有碎谷潮损。黄月珍摇头把真实损耗记进了晒坪日记。',
      },
    ],
  },

  // ==================== 3. 1957 小雪（index 7）：饭场会·弱户过冬缺口与旧秤扣皮 ====================
  {
    id: 'ev_1957_winter_meal_complaint',
    title: '小雪饭场会：红薯稀饭与旧杆秤扣皮账',
    venue: 'meal_meeting',
    triggerSolarTermIndex: 7,
    speakerName: '黄阿满',
    speakerRole: '老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    body: [
      '小雪清早，冬修渠坝歇晌的饭场上寒气袭人。六十岁的老贫农代表黄阿满端着半碗飘着红薯丝的稀饭，蹲到莫有成身边压低了嗓子。',
      '“支书，大伙儿账面上看全社人均粮食似还过得去，可你钻进后村那十几户弱劳力多口户和三十位五保老人灶房瞧过没有？娃儿多、病号多，工分粮分得少，眼下才刚入冬，好几家米缸见了底，撑不到明年夏收早稻！”',
      '黄阿满又从怀里摸出一张皱巴巴的旧称票：“还有件事大伙儿憋在心里不敢大声讲——前阵子二队分口粮，拿旧杆秤过称没把湿透的旧麻袋和轻薄新袋分开扣皮，一家差出十来斤碎谷，对强劳力户不算啥，对孤寡老人就是半个月的命根子！”',
    ],
    choices: [
      {
        id: 'winter_welfare_subsidy',
        label: '当众校秤退补皮重差，并依社章从公益金拨款买粮托底弱户与五保',
        hint: '借来标准铁砣当场校平旧杆秤、退清多扣的碎谷，再按示范章程从公益金里匀出一笔钱买粮，先把后村弱户和三十位五保老人的冬春口粮托稳。',
        requiresCashYuan: 90,
        effect: {
          cashDeltaYuan: -90,
          publicWelfareDelta: -90,
          grainDeltaJin: 1200,
          trustDelta: 9,
          moraleDelta: 5,
          unlockEvidenceId: 'ev_e_bridge_ration',
          setFlag: 'weak_households_protected',
        },
        outcomeText: '莫有成当场借来标准铁砣校准旧杆秤，补清了皮重差；随后按 1956 年示范章程经社委核准动用公益金补齐弱户与五保过冬粮。覃德全连夜造出逐户过桥粮单压进账袋，后村几户老人红了眼眶。',
      },
      {
        id: 'winter_sideline_light_work',
        label: '重校木秤退清皮差，把拣种编箕等冬闲轻活优先派给弱劳力户',
        hint: '杆秤当场校平补差，不动公益金现钞，把拣稻种、编竹箕、烤桐籽这些坐着也能干的轻活紧着弱劳力户派工，让他们自己多挣些工分粮。',
        effect: {
          fatigueDelta: 3,
          trustDelta: 5,
          moraleDelta: 3,
          unlockEvidenceId: 'ev_e_bridge_ration',
          setFlag: 'weak_households_selfhelp',
        },
        outcomeText: '木秤当场校平。社里把拣稻种、编竹箕和烤桐籽等轻活集中派给弱劳力户，让强劳力腾出手去冬修，既没动公益金，也让弱户有了指望，同时逐户记清了冬春口粮过桥底账。',
      },
      {
        id: 'winter_tighten_belt',
        label: '家底太薄，动员各户冬闲省吃“瓜菜代”，皮重差待明年一并找算',
        hint: '眼下冬修和开春用钱用粮的地方多，先请各户熬稀掺红薯度过冬春，旧秤皮重差等来年大秋再一起清账。',
        effect: {
          trustDelta: -9,
          moraleDelta: -7,
          auditRiskDelta: 6,
          setFlag: 'weak_households_neglected',
        },
        outcomeText: '黄阿满默默喝完碗里最后一口红薯汤，没再多说什么，只叹了一声“支书，算账不能只算大数不算灶口”，转身回了后村。',
      },
    ],
  },

  // ==================== 4. 1957 冬至（index 9）：支委碰头会·妇女舂米与照护时间账 ====================
  {
    id: 'ev_1957_winter_women_mill',
    title: '冬至夜算细账：妇女夜间舂米与看娃工时',
    venue: 'evening_committee',
    timeOfDay: 'night',
    triggerSolarTermIndex: 9,
    speakerName: '莫秀英',
    speakerRole: '红旗高级社妇联主任 / 妇女代表',
    portrait: '/assets/portraits/mo_xiuying.png',
    body: [
      '冬至夜深，社部支委碰头会刚议完冬修石方，妇联主任莫秀英把三本写满铅笔道道的记工簿和一盏油灯推到桌心。',
      '“支书、梁主任，开会总说队里一百五十名妇女半劳力出工不齐，可大伙儿算过家里的时辰账没有？四百八十户人家，天不亮挑水生火、白天背着奶娃干不了重活、夜里守着木砻碓臼一锤一锤舂白米，每户每周光舂米就耗掉三四个钟头！”',
      '莫秀英拿出自己画的草图：“如今县里还没通电，买不起电碾磨，可咱们一队河溪有落差！不如从公积金出点木料铁件钱试办一座公用水碓，再由几位腿脚不便但稳重的老人自愿轮流照看幼童、按实记工分。当然，给看娃老人记工，大伙儿的年终单日分值会略摊薄一点，可田里能立刻解放出一批熟练妇女劳力！”',
    ],
    choices: [
      {
        id: 'women_mill_water_and_care',
        label: '从公积金出资试修溪边公用水碓，并试行老人自愿看娃照实记工',
        hint: '由木匠带着青年骨干借一队溪水落差架起公用水碓，再请几位腿脚不便但稳重的老人自愿轮流照看幼童，按实记入队里工分簿。',
        requiresCashYuan: 120,
        effect: {
          cashDeltaYuan: -120,
          publicAccumulationDelta: -120,
          trustDelta: 8,
          moraleDelta: 7,
          fatigueDelta: -4,
          setFlag: 'women_mill_trial_approved',
        },
        outcomeText: '木匠带着青年骨干半月就在河溪口架起了水碓，水轮哗啦一转，头一批二十来户妇女夜里终于不用再守碓臼熬眼；几位老人自愿接了白日照看幼童的轻活，记工簿上第一次堂堂正正写下了“照护工”。',
      },
      {
        id: 'women_mill_mutual_aid_only',
        label: '先不修水碓，组织邻里互助轮流看娃、由受益户私下折粮贴补',
        hint: '冬修石方紧着花钱，水碓先缓缓，由妇女小组牵头安排近邻互助轮换看娃，受益户私下按情分折点碎粮贴补照看的人。',
        effect: {
          trustDelta: 2,
          moraleDelta: 1,
          setFlag: 'women_mutual_aid_only',
        },
        outcomeText: '莫秀英点点头：“先走一步是一步。”几个近邻小组成立了互助看娃班，可夜里村中依旧此起彼伏响着沉闷的舂米声。',
      },
      {
        id: 'women_mill_postpone',
        label: '水利与口粮压顶，暂缓水碓与照护记工，家务仍归各户自理',
        hint: '今年全社头等大事是修渠保粮，先不开照护记工的口子，舂米看娃照老规矩各家各户自己安排。',
        effect: {
          trustDelta: -7,
          moraleDelta: -6,
          setFlag: 'women_mill_rejected',
        },
        outcomeText: '莫秀英默默收起那三本记工簿：“支书，1956年章程白纸黑字写着男女同工同酬，可要是不帮姐妹把碓臼和娃娃解开，明年双抢人手紧的时候，咱们就得自己咽下这笔时间账。”',
      },
    ],
  },

  // ==================== 5. 1958 惊蛰（index 14）：广西僮族自治区成立通告 + 春旱走水实测 ====================
  {
    id: 'ev_1958_spring_autonomy_drought',
    title: '广西僮族自治区成立通告与惊蛰春旱考渠',
    venue: 'red_document',
    triggerSolarTermIndex: 14,
    speakerName: '陆桂兰',
    speakerRole: '二队（丘陵缓坡）生产队长',
    portrait: '/assets/portraits/lu_guilan.png',
    body: [
      '惊蛰清晨，红旗乡党委通讯员骑着旧单车送来一封盖着鲜红大印的公文通告：自 1958 年 3 月 5 日起，广西省正式改建为“广西僮族自治区”！社部连夜撤换了门牌与户粮表头，黑板报上也用白粉笔工工整整写上了新称谓。',
      '喜庆劲儿还没散，二队队长陆桂兰光着沾满干泥巴的脚丫气喘吁吁跑进社部：“支书，新牌子挂上了，可老天爷半月没落一滴透雨！开春头一回放水试灌，山塘和渠头看着有水，可泥土干渠半道暗渗得像筛子，水流到二队中段就没了劲，渠尾三百多亩缓坡秧田全裂了鸡爪缝！”',
      '渠工组长紧跟着递上湿漉漉的竹竿水尺：“我按你的嘱咐，从开闸时辰一路跟到渠尾，全记在本子上了。眼下惊蛰浸种催芽耽误不起，咱们怎么处置二队渠尾这片旱坡？”',
    ],
    choices: [
      {
        id: 'drought_reserve_seal_canal',
        label: '急调机动工沿渠堵漏补渗，逐段立下《走水记》保春耕',
        hint: '立刻派机动工挑黏红泥和稻草封堵干渠暗漏，渠工跟着水流把开闸时辰和每段见水实况记全画押，各队秧田照旧整备。',
        requiresReserveLabor: true,
        effect: {
          useReserveLabor: true,
          canalDurabilityDelta: 12,
          fatigueDelta: 4,
          trustDelta: 6,
          moraleDelta: 4,
          unlockEvidenceId: 'ev_f_canal_flow',
          setFlag: 'spring_drought_canal_sealed',
        },
        outcomeText: '机动工挑着黏红泥和稻草连夜堵死七处喀斯特暗漏，水线终于勉强向前推了两百多丈；陆桂兰与渠尾用水户逐段签下了《渠头到渠尾走水记》，收进账袋成了秋后最硬的水利实据。',
      },
      {
        id: 'drought_switch_corn',
        label: '照走水实况核减渠尾双季稻，改播耐旱春玉米和红薯保收',
        hint: '水引不到的坡不能硬插水秧，先留好走水实录，二队渠尾旱块果断抢墒改点玉米与薯藤，把珍贵塘水集中保住中上段秧田。',
        effect: {
          grainDeltaJin: 500,
          moraleDelta: -2,
          trustDelta: 5,
          politicalRiskDelta: 4,
          unlockEvidenceId: 'ev_f_canal_flow',
          setFlag: 'spring_drought_pragmatic_corn',
        },
        outcomeText: '莫有成拿着竹竿走水记录说服社委：“没有水保墒的坡不能硬插双季稻。”二队渠尾两百多亩果断抢墒改点玉米与薯藤，省下的珍贵塘水稳稳保住了一队和中段秧田。',
      },
      {
        id: 'drought_human_waterwheel',
        label: '双季稻播面一亩不减，架龙骨水车挑水浇秧硬扛春旱',
        hint: '照乡里报下去的双季稻计划来，抽壮劳力在河沟边架起脚踏水车日夜车水提灌，把二队渠尾这片秧田硬浇下去。',
        effect: {
          fatigueDelta: 12,
          politicalRiskDelta: -4,
          moraleDelta: -4,
          unlockEvidenceId: 'ev_f_canal_flow',
          setFlag: 'spring_drought_forced_rice',
        },
        outcomeText: '连着五天五夜，河沟边脚踏水车的吱呀声响彻山谷。秧田勉强插了下去，可不少壮劳力脚底磨出血泡，二队渠尾苗情依旧参差不齐，渠工把旱情原原本本记进了走水簿。',
      },
    ],
  },

  // ==================== 6. 1958 谷雨（index 17）：20 亩早稻配对对比试验田争论 ====================
  {
    id: 'ev_1958_spring_trial_plot',
    title: '谷雨地头争执：20 亩早稻密植试验田怎么插？',
    venue: 'field_meeting',
    triggerSolarTermIndex: 17,
    speakerName: '覃国兴',
    speakerRole: '团支部委员 / 青年农技骨干',
    portrait: '/assets/portraits/qin_guoxing.png',
    body: [
      '谷雨移栽高峰，一队河谷水田田埂上围满了社员。二十三岁的青年农技骨干覃国兴展开手绘地块图，声音洪亮：“乡农技站刚发了小册子，说适当密植能多出有效穗！咱们河谷六百亩好田，今年干脆全改密植，早稻亩产准能迈大步！”',
      '老贫农黄阿满和一队队长韦树根立刻蹲在田埂边摇起了头：“国兴娃，你读过书有闯劲是好事，可种稻子不是插牙签！插太密了密不透风，太阳照不到兜脚，抽穗时一场风就全倒伏，瘪谷比实谷还多！拿全社六百亩饭碗去赌，老汉头一个不画押！”',
      '覃国兴涨红了脸：“老伯，你们连试都不让试，咋知道不行？只要支书批二十亩地，咱们分开过秤看真章！”',
    ],
    choices: [
      {
        id: 'trial_scientific_paired',
        label: '划 20 亩配对试验田，10 亩合理密植对 10 亩常规行距分开过秤',
        hint: '在一队河谷中上等田里拆作五对轮换插桩，青年骨干和老农一起下田，同肥同水不挑边角，等早稻熟了分开晒干过秤看真章。',
        effect: {
          fatigueDelta: 3,
          trustDelta: 7,
          moraleDelta: 6,
          triggerTrialPlot: true,
          setFlag: 'trial_method_rational',
        },
        outcomeText: '黄阿满与覃国兴当场在一队中上等田插下十根竹桩，把二十亩拆成五对轮换小区，约定同肥同水、不挑好边角、秋收分开晒干过秤。老少两代头一回握手站到了一处。',
      },
      {
        id: 'trial_extreme_dense',
        label: '顺应县里高产风头，20 亩试验田搞高密度并棵加密冲千斤样板',
        hint: '照乡里高产宣传的法子把秧苗加密并棵插满这二十亩，趁着风头做出一块叫得响的样板田给乡里看。',
        effect: {
          fatigueDelta: 6,
          politicalRiskDelta: -7,
          trustDelta: -4,
          triggerTrialPlot: true,
          setFlag: 'trial_method_extreme',
        },
        outcomeText: '青年突击队热火朝天把禾苗密密麻麻并棵插满试验田，乡里干部路过赞不绝口；可黄阿满站在埂边直叹气：“秧苗贴得手都伸不进去，夏天湿热一来可咋透风？”',
      },
      {
        id: 'trial_skip_traditional',
        label: '稳妥为上，今年暂缓密植试验，全社照老行距安稳插秧',
        hint: '六百亩河谷田是全村的命根子，今年先不折腾新插法，大伙儿都照祖辈传下来的稳当行距把早稻插齐。',
        effect: {
          moraleDelta: -4,
          politicalRiskDelta: 5,
          setFlag: 'trial_method_skipped',
        },
        outcomeText: '覃国兴卷起地块草图默默收进衣兜：“行，听老伯的照老法子插。只是回头乡里问咱们为啥不搞试验田，咱们拿什么堵人家的嘴？”',
      },
    ],
  },

  // ==================== 7. 1958 小满（index 19）：三队小段包工挑土定额扯皮 ====================
  {
    id: 'ev_1958_summer_quota_dispute',
    title: '小满地头会：三队小段包工挑土定额扯皮',
    venue: 'field_meeting',
    triggerSolarTermIndex: 19,
    speakerName: '潘寿山',
    speakerRole: '三队（高坡远田）生产队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    body: [
      '小满将至，前汛期雨水眼看变密。社主任梁福生上三队验收“小段包工”垒石堰、清排洪沟工程，用铁锹往新砌的石堰里一撬，好几块毛石稀里哗啦滚了下来——里层没填碎石夯实，纯粹是图快凑丈数！',
      '三队队长潘寿山把扁担往地上一杵，脖子梗得通红：“梁主任，你别光扣三队‘偷工减料’的帽子！你看看这坡有多陡，从山脚采石场挑一担石头上坡，来回光爬山就耗半个钟头！社里定额照河谷平地一刀切算工分，大伙儿累吐血一天才挣六七分，不抢丈数一家老小喝西北风？”',
      '几个刚收工的社员围在坡埂上七嘴八舌，质检验收和工分公道撞了个正着。',
    ],
    choices: [
      {
        id: 'quota_field_test_fair',
        label: '亲自挑筐上坡“实地试工”半日，按运距补算挑运工分并严抓返工',
        hint: '我和梁主任明天亲自挑担毛石走几趟山坡，把山路远近折进新定额，但往后定任务、定工分、定验收三条死杠卡严，虚砌的石堰必须拆了重垒。',
        effect: {
          fatigueDelta: 5,
          trustDelta: 9,
          moraleDelta: 7,
          cadreCorruptionDelta: -8,
          setFlag: 'quota_fair_patched',
        },
        outcomeText: '莫有成和梁福生挽起裤脚各挑一担百斤毛石爬了三趟坡，喘着粗气当场改定新章：坡地包工按运距加计挑运补分，但推行“定任务、定工分、定质量验收”三定死杠，不合格石堰必须返工夯实。潘寿山红着脸拍胸脯：“这回公道！三队连夜拆了重垒！”',
      },
      {
        id: 'quota_strict_penalty',
        label: '定额章程不能开破例，照原标准扣减三队工分、责令无偿返工',
        hint: '年初社员大会定下的包工工分不能随意开口子，照章扣减不合格石方的工分，三队自己把虚石堰返工垒实。',
        effect: {
          trustDelta: -8,
          moraleDelta: -7,
          setFlag: 'quota_penalized_hard',
        },
        outcomeText: '三队社员低着头默不作声拆了石堰返工，可往后每次派高坡远田的脏活累活，大伙儿都磨磨蹭蹭推三阻四。',
      },
      {
        id: 'quota_ignore_for_speed',
        label: '芒种农事逼人，这批石堰先签字验收过关，待冬闲再补修',
        hint: '眼看要忙夏田管护了，别为几段石堰闹僵人心，先签验收单把工分结给三队，缺夯的缝隙等冬闲再抽空修补。',
        effect: {
          canalDurabilityDelta: -6,
          auditRiskDelta: 8,
          cadreCorruptionDelta: 5,
          setFlag: 'quota_sloppy_passed',
        },
        outcomeText: '梁福生皱着眉签了验收单。当天收工倒是早，可没过半月一场大雨下来，那段虚砌的坡沟便冲塌了三四丈。',
      },
    ],
  },

  // ==================== 8. 1958 夏至（index 21）：前汛期台风外围暴雨致土渠滑坡 ====================
  {
    id: 'ev_1958_summer_typhoon_canal',
    title: '夏至暴雨急情：台风外围冲垮输水干渠！',
    venue: 'field_meeting',
    triggerSolarTermIndex: 21,
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    body: [
      '夏至前夜，南海台风外围雨带扫过桂中北，整夜倾盆大雨砸得瓦片噼啪作响。天刚蒙蒙亮，社主任梁福生披着蓑衣浑身湿透冲进院子，手里攥着一把断掉的木闸插销。',
      '“出大事了！二队上段那截泥土输水干渠吃不住山洪侧冲，连夜滑坡塌了十来丈！眼下早稻正值灌浆关键口，晚稻秧床也刚播下去等水保墒，要是不立刻截流抢筑草袋木桩坝，二队八百亩缓坡田眼看就得误了双抢衔接！”',
      '地头一片焦急，若贸然把一队、四队的主劳力全抽去抢渠，早稻排渍和晚秧管护又得乱套。',
    ],
    choices: [
      {
        id: 'canal_emergency_reserve_pool',
        label: '急调机动工抢筑草袋木桩坝，各队主劳力照常守田',
        hint: '立刻把社里留着应变的机动工拉上渠口，扛砂袋、打木桩截流导水，一队四队田里的排水和晚秧管护一步都不打乱。',
        requiresReserveLabor: true,
        effect: {
          useReserveLabor: true,
          canalDurabilityDelta: 15,
          fatigueDelta: 4,
          trustDelta: 8,
          moraleDelta: 8,
          setFlag: 'typhoon_canal_saved_by_reserve',
        },
        outcomeText: '季初留下的机动工立刻派上了大用场！几十名精壮汉子扛着木桩和装满砂石的麻袋冒雨冲上缺口，半天就筑起护坡导流槽；各生产队主劳力纹丝未乱，全社上下都夸这笔应急人手留得有远见！',
      },
      {
        id: 'canal_pull_main_labor',
        label: '从一队、三队临时抽调壮劳力上渠抢险，田间农活顺延两日',
        hint: '先鸣钟把一队和三队的青壮年抽到二队上段，冒雨踩泥把塌方干渠彻底筑牢，田里这头紧赶慢赶延后两天补齐。',
        effect: {
          grainDeltaJin: -1800,
          canalDurabilityDelta: 12,
          fatigueDelta: 11,
          moraleDelta: -2,
          setFlag: 'typhoon_canal_saved_by_main',
        },
        outcomeText: '鸣钟停下部分田间活路，各队抽调百余名壮劳力踩着齐膝稀泥奋战一天一夜，总算把滑坡干渠抢修贯通，只是田里耽误的两天功夫让大伙儿累脱了一层皮。',
      },
      {
        id: 'canal_patch_minimal',
        label: '不抽主劳力误农时，派余闲人手拿稻草泥袋先堵住缺口硬扛',
        hint: '田里灌浆和育秧耽误不得，大队主劳力继续下田，先抽些老弱人手扛草袋泥巴把缺口草草压住撑一阵。',
        effect: {
          canalDurabilityDelta: -18,
          grainDeltaJin: -2600,
          trustDelta: -5,
          setFlag: 'typhoon_canal_poor_patch',
        },
        outcomeText: '稻草泥袋刚压下去半日，山水便又从底缝里钻出浑浊的泥汤。陆桂兰蹲在渠边直叹气，二队中下段晚稻秧床不得不靠挑水苦撑。',
      },
    ],
  },

  // ==================== 9. 1958 小暑（index 22）：双抢农忙回田与湿热疟疾/痢疾疫情 ====================
  {
    id: 'ev_1958_summer_double_rush_health',
    title: '小暑双抢高热：农忙回田与疟疾痢疾苗头',
    venue: 'meal_meeting',
    triggerSolarTermIndex: 22,
    speakerName: '梁春莲',
    speakerRole: '红旗高级社半农半医卫生员',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    body: [
      '小暑开镰，全社进入一年中最煎熬的“双抢”窗口：一边抢割早稻、脱粒挑晒，一边翻田插晚稻。按社里早先定下的“农忙停学回田”规矩，扫盲夜校和副业作坊一律停工，青壮年全数回流稻田。',
      '正午毒日头底下，半农半医的卫生员梁春莲拎着大铜壶和病例簿急步赶到田头饭场：“支书，苗头不对！一队、三队接连躺倒了二十来号人——一半是稻田蚊子叮的打摆子（疟疾），浑身先打寒战后发高烧；另一半是渴极了喝了生溪水拉肚子（痢疾）！更要紧的是，家里老人妇女为了留家照顾病号，也跟着误了工！”',
      '妇女代表莫秀英递上一份刚按了指印的纸册：“这是我跟春莲连夜复核的《三户饭簿及病工复核》。要是大伙儿病倒了还被扣底粮，后半截双抢人心就散了。”',
    ],
    choices: [
      {
        id: 'health_welfare_care_full',
        label: '从公益金拨款购药熬凉茶送田头，清积水熏蚊并保病号陪护户底粮',
        hint: '卫生员站立刻开方买退热止痢药，把烧开的凉茶和白开水挑到各队田埂，傍晚家家户户艾草熏蚊，同时向社员交底：病号与留家陪护户的底粮照保不扣。',
        requiresCashYuan: 80,
        effect: {
          cashDeltaYuan: -80,
          publicWelfareDelta: -80,
          fatigueDelta: -5,
          trustDelta: 9,
          moraleDelta: 8,
          unlockEvidenceId: 'ev_g_three_households',
          setFlag: 'double_rush_health_protected',
        },
        outcomeText: '卫生员站立刻熬出大桶防暑草药凉茶和白开水挑到田埂，各队严禁喝生溪水、傍晚艾草烟熏除蚊，社委会宣布病号及陪护户底粮照常保底。三天后新发病号大减，莫秀英把核好的三户饭簿收进档案袋，双抢出勤率稳住了！',
      },
      {
        id: 'health_boiled_water_only',
        label: '紧缩开支，组织烧开水送地头、土法熏蚊，重症卧床待秋后按实结账',
        hint: '社里现钱紧，先不从公益金大笔购药，严抓烧开水防喝生溪水、用艾草土法熏蚊，病重的歇两天，工分口粮留待秋收照章核算。',
        effect: {
          fatigueDelta: 4,
          grainDeltaJin: -900,
          trustDelta: 2,
          unlockEvidenceId: 'ev_g_three_households',
          setFlag: 'double_rush_health_basic',
        },
        outcomeText: '开水挑上了田头，痢疾苗头很快按了下去，但几名疟疾病号靠硬扛退烧耽误了好几天农活。莫秀英把这几户的病工与饭簿原原本本收进了档案袋。',
      },
      {
        id: 'health_push_through',
        label: '双抢误一日亏一季，动员轻症社员咬牙坚持、带病抢收',
        hint: '早稻黄透了落雨就得发芽，号召发低烧拉肚子的青壮年先咬牙撑过这几天抢收，等晚稻插完再歇。',
        effect: {
          fatigueDelta: 14,
          grainDeltaJin: -1600,
          trustDelta: -11,
          moraleDelta: -10,
          unlockEvidenceId: 'ev_g_three_households',
          setFlag: 'double_rush_health_overdriven',
        },
        outcomeText: '几名打摆子的壮汉晃晃悠悠栽倒在泥田里，反而牵扯更多壮劳力抬人送医，全队怨气沸腾。梁春莲红着眼把这笔沉痛的病工账一字不落写进了复核簿，收进了档案袋。',
      },
    ],
  },

  // ==================== 10. 1958 大暑（index 23）：早稻收晒复秤完毕与试验田实测入袋 ====================
  {
    id: 'ev_1958_summer_early_harvest_cards',
    title: '大暑夜核实账：早稻复秤与 20 亩试验田对比单入袋',
    venue: 'evening_committee',
    timeOfDay: 'night',
    triggerSolarTermIndex: 23,
    speakerName: '覃国兴',
    speakerRole: '青年农技骨干',
    portrait: '/assets/portraits/qin_guoxing.png',
    body: [
      '大暑最后一抹晚霞落下，连轴拼杀二十余天的“双抢”终于告一段落——早稻全部收割入仓，晚稻秧苗也抢插进了泥水田。',
      '晚间支委碰头会上，老会计覃德全、保管员黄月珍、老贫农黄阿满和青年骨干覃国兴齐齐把一叠沾着谷灰和汗渍的凭据摊在八仙桌上。',
      '覃国兴兴奋中透着踏实：“支书，一队那二十亩对比试验田，我们和黄老伯亲自拆对收割、同晒折干、分开过秤了！虽然远不是外面传的翻番放卫星，可科学密植这十亩真比常规对照多打出实实在在的一截干谷，多耗了多少工也清清楚楚写着！还有湿谷折干底单、仓梁尺日记、过桥粮单，全齐了！”',
      '老会计推了推眼镜压低声：“听说乡里马上要筹备并大社建人民公社，外面高产指标的风声刮得越来越紧。咱们这份早稻实绩汇总，是原原本本把实秤、折水、缺口全锁进支书档案袋，还是顺着风向把字面写漂亮些？”',
    ],
    choices: [
      {
        id: 'harvest_cards_seal_truth',
        label: '一斤不掺水，逐笔核印把试验田对比单和全套实账锁进档案袋',
        hint: '实秤是多少就是多少，请老会计、保管员、老贫农和青年骨干逐页签字按印，全部原件系进牛皮纸袋，照实呈报乡里。',
        effect: {
          trustDelta: 9,
          moraleDelta: 6,
          auditRiskDelta: -10,
          politicalRiskDelta: 4,
          unlockEvidenceId: 'ev_b_trial_plot',
          setFlag: 'early_harvest_truth_sealed',
        },
        outcomeText: '莫有成郑重盖上高级社印鉴，又请覃国兴、黄阿满、黄月珍和覃德全逐页按印签字。厚实沉甸的牛皮纸档案袋系紧了棉线——不论秋天刮多大的风，红旗村心里有底了。',
      },
      {
        id: 'harvest_cards_polish_wording',
        label: '底单照旧收好，呈乡里的摘要先淡化缺口、把晚稻估产写得乐观些',
        hint: '真实底单留在本社账匣里心里有数，但递到乡里的汇报摘要口气放宽些，把未熟晚稻的苗情估得体面点，先避开眼下风头。',
        effect: {
          politicalRiskDelta: -6,
          trustDelta: -6,
          auditRiskDelta: 10,
          unlockEvidenceId: 'ev_b_trial_plot',
          setFlag: 'early_harvest_polished',
        },
        outcomeText: '底单还是装进了档案袋，可呈乡里的草稿把“晚稻待寒露风后复核”改成了“有望大幅超产”。散会时，黄阿满盯着莫有成看了半晌，默默叹了口气。',
      },
    ],
  },

  // ==================== 11. 1958 年 9 月 18 日前后（index 24）：公社挂牌与环江报纸风声 ====================
  {
    id: 'ev_1958_sep_news_huanjiang',
    title: '公社新牌刚挂：报载环江“十三万斤”与邻队登门劝说',
    venue: 'red_document',
    timeOfDay: 'dusk',
    triggerSolarTermIndex: 24,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    body: [
      '1958 年 9 月 15 日旧章封存、新章启用，“桂北红旗高级农业生产合作社”正式并社改称“红旗人民公社·红旗生产大队”。刚过三天，1958 年 9 月 18 日的《人民日报》传进了山村——报上赫然登着广西环江县中稻亩产“十三万余斤”的高产消息。',
      '傍晚收工后，邻队石潭大队支书韦尚义卷着报纸笑呵呵跨进大队部，反手带上了木门：“老莫，后天九月二十二日公社开筹备干部大会，陆明德书记正被县委催着报全公社跃进大盘呢！我给你透个底，咱们石潭已经照河谷头等水田往上拔了指标，陆书记高兴得当场答应优先批化肥、双铧犁和流动红旗！”',
      '韦尚义拍着莫有成肩膀压低声劝道：“老莫，咱俩都是泥腿子出身，我不是害你。这时候硬扛着死报几百斤，批条一毛拿不到，还要被扣‘右倾保守、拖大跃进后腿’的帽子！听老哥一句，顺着报高两三成先把物资领到手，晚稻收成不够大不了到时候再想办法嘛！”',
    ],
    choices: [
      {
        id: 'huanjiang_refuse_inflate',
        label: '婉拒韦尚义劝说，坚持后天大会只带实秤底账与同期文件上阵',
        hint: '谢过老韦通气的好意，明言仓库里变不出空谷子，后天公社大会还是照实带秤票、仓尺和同期政策文件去见陆书记。',
        effect: {
          trustDelta: 6,
          politicalRiskDelta: 5,
          setFlag: 'pre_debate_firm_truth',
        },
        outcomeText: '莫有成给韦尚义倒了碗粗茶：“老韦，谢你通气。可报上去的是数字，公社照数字开的是征购单。仓库里变不出空谷子，后天大会我还是带秤票和仓尺去见陆书记。”韦尚义摇摇头，揣着报纸叹息着走了。',
      },
      {
        id: 'huanjiang_ask_joint_check',
        label: '笑邀韦尚义先互相亮一亮石潭与红旗两队的田亩实册，约着下田复丈',
        hint: '顺着他的话茬提出两队先对一对田亩分册，挑明愿陪石潭大队一起下地核实高产亩数，探一探邻队虚实。',
        effect: {
          moraleDelta: 4,
          trustDelta: 4,
          setFlag: 'pre_debate_probed_wei',
        },
        outcomeText: '一听莫有成要互相亮田亩分册、约着下田复丈，韦尚义脸上的笑容顿时僵了半截，含糊说了句“回头再议”便匆匆告辞。莫有成心里彻底有了谱。',
      },
      {
        id: 'huanjiang_hesitate_tempted',
        label: '留个活口不把话说死，应承散客后再重新盘算晚稻估产',
        hint: '当面不驳邻队面子，只说回去再找大队长和会计重新合计一遍晚稻收成，后天会上见机行事。',
        effect: {
          trustDelta: -5,
          politicalRiskDelta: -4,
          setFlag: 'pre_debate_wavered',
        },
        outcomeText: '韦尚义拍掌叫好：“这就对了！识时务才不吃眼前亏！”送走客人后，大队长梁福生站在院坝阴影里一言不发，手里攥着那本磨破了角的晚稻田间苗情簿。',
      },
    ],
  },
];
