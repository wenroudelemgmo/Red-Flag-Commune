/**
 * 1958年9月22日《红旗人民公社筹备干部大会》举证交锋剧本
 */

import type {
  DebateFinalDecision,
  DebateIntroLine,
  DebateSessionState,
  DebateTestimony,
} from '../engine/types';

export const DEBATE_1958_INTRO: DebateIntroLine[] = [
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_confident.png',
    mood: 'confident',
    text: '“同志们静一静！九月十五日咱们红旗人民公社正式挂了牌，今天召集各大队支书、大队长和会计来，只办一件头等大事——把今年全年粮食估产和秋征交售盘子签字定死！县委正等着各公社报喜，咱们红旗大队千万不能拖后腿！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“莫支书，瞧见九月十八日报纸没？环江县中稻亩产都过了十三万斤！咱们石潭大队已经照河谷头等水田把指标提到了亩产八百斤，陆书记当场许了首批化肥、新式双铧犁批条和流动红旗！你顺着报高点，社员也能跟着沾光嘛！”',
  },
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    mood: 'stern',
    text: '“老莫，如今正是大跃进紧要关头，县里反复强调要破除‘右倾保守’思想！谁要是守着旧账本磨洋工、故意往下压估产，不但明年的信用社农贷、水利钢钎和化肥批条一概优先配给先进大队，公社党委还要深究你是不是思想掉队、搞本位主义！”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'stern',
    text: '（在台下侧身压低声音）“有成，别听韦尚义吹！咱们红旗大队三千亩地里九百亩是高坡三跑田、七百亩是蔗林坡，晚稻还在田里扬花、寒露风还没过！今天把指标往高里画押，公社照虚数开征购单，交过头粮明春拿啥养活全村？”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（推了推圆框老花镜，轻拍牛皮纸档案袋）“我昨夜又把七本账核了一遍。早稻折干底单、湿谷折水数、仓梁尺和逐户过桥粮单都在袋里。顶撞上级，批条和先进怕是要丢；可真顺着报虚数，仓库里变不出空谷，开春最先断炊的就是弱劳力户和三十位五保老人。”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（攥紧旱烟杆低声道）“支书，咱庄稼人不是不愿给国家交公粮。可秤砣要压在实打实的干谷上，不能压在报纸上。你今天签下去的不是一张表，是全村两千四百口人明年开春锅里的米。”',
  },
  {
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    mood: 'stern',
    text: '“还有那三户饭簿和双抢病工复核单我都按了印。公社说统办食堂吃一口锅就不用分户算，可总粮少了米，哪户病号吃不饱、哪户娃儿饿肚子，账上瞒不住！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（解开牛皮纸【支书档案袋】棉线，挺直腰杆走上发言席）“报喜容易，兜底难。今天我不和公社党委顶嘴，也不拿社员饭碗赌运气——先把台上的六笔账逐句问清楚，用咱们一年攒下的秤票、尺码、试验田和同期政策文件，一笔一笔把实情摊在桌面上！”',
  },
];

export const DEBATE_1958_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'testimony_1_huanjiang_boast',
    index: 0,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“九月十八日报纸白纸黑字登着，环江县中稻亩产都过了十三万斤！你们红旗大队那二十亩试验田长势也不差，大家一块儿照好田往高里报，难道你们脚下踩的不是广西的地？”',
    pressQuestion:
      '“韦支书，报纸上的外县高产咱们没亲眼过秤，单说本大队——你拿我们二十亩早稻试验田推算全大队三千亩，可曾问过这二十亩到底实增了几成？三千亩里又有多少亩能种双季水稻？”',
    pressResponse:
      '“嗨，试验田不是在河谷那片好田搞的嘛？既然试验田能增产，全大队三千亩一块儿按水田翻番往上提指标，把山坡地和林坡也算进高产盘子，不就正好凑齐公社的跃进大数了！”',
    pressRevealsHint:
      '不对，报纸登的是外县，哪能拿来硬套红旗村？咱全队三千亩里一大半是高坡旱地和蔗林坡，那二十亩河谷试验田也不过小幅增产——翻开档案袋，把田亩分册或试验田对比单拿出来亮亮！',
    shoutText: '慢着！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，环江的稻谷咱们没亲手过秤，先谈脚底下红旗村——你拿我们河谷二十亩试验田去套三千亩，可曾查过这二十亩实增几成，又查过三千亩里几亩是高坡旱地和蔗林坡？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“嗨，试验田既在河谷长得好，全大队三千亩一块儿照水田翻番提指标，把山坡林坡一并凑进跃进大盘，公社面上才好看嘛！”',
      },
      {
        speaker: 'crowd',
        name: '山区大队代表',
        text: '（台下几排靠墙坐的山区队长立刻交头接耳）“甘蔗林坡和陡坡玉米地也照水田翻番报稻谷？石潭怕不是没见过三跑田！”',
      },
    ],
    crowdChatter: {
      onStart: '礼堂前排有人哗啦啦抖开九月十八日的报纸，邻队几个干部顺势起哄叫好。',
      onPress: '听莫有成问起河谷与山坡亩数，后排几个山区大队支书齐刷刷坐直了身子。',
      onHit: '“对！高坡玉米和甘蔗林哪能按水田报稻谷！”台下响起一片压不住的附和声。',
      onMiss: '韦尚义把报纸卷在手心一拍，前排立刻有人嘀咕红旗大队答非所问。',
    },
    validEvidenceIds: ['ev_a_land_ledger', 'ev_b_trial_plot'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请看《四队田亩与早晚造分册》和《20亩试验田对比单》！咱们三千亩固定地籍里，河谷水田仅 600 亩，900 亩是高坡三跑田、700 亩是甘蔗桐油林坡；那 20 亩试验田由青年和老农拆对分开过秤，科学密植实打实只比对照小幅增产，远不是全社翻番！要不明天咱们两队一起下石潭地头复丈过秤？”',
      opponentReaction:
        '（韦尚义神色顿时发窘，把卷着的报纸往身后藏了藏）“这……联合复丈倒也不必急着跑一趟……你们那三队陡坡和四队林坡，确实没法按河谷头等水田的斤两一套算……”',
      audienceReaction:
        '台下几个山区大队队长互相递了个眼色，低声议论：“可不是嘛！高坡玉米地和甘蔗林哪能照水田报稻谷？”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“老莫，你举这张纸跟咱们议亩产和地类有啥相干？莫不是拿枝节小事搪塞大跃进任务！”',
      authorityLoss: 15,
      riskGain: 8,
    },
    persuasionGain: 18,
    broken: false,
    pressed: false,
  },
  {
    id: 'testimony_2_wet_grain_shrink',
    index: 1,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“就算地类有别，早稻打谷场那批一万斤可是当场过了毛秤的！已经过了秤的谷子就是铁打的入仓数，怎么报到公社账上凭空少了一千多斤？莫不是你们瞒产留私，还是保管员手脚不干净？”',
    pressQuestion:
      '“陆书记，场上过毛秤那天正逢阵雨抢收，您说的那一万斤，是刚脱粒带水带草皮的湿谷毛重，还是晒到一成四安全含水率、分开扣清麻袋皮重后的入仓干谷净重？”',
    pressResponse:
      '“不管干湿，场上秤杆翘起来报的是一万斤！晒两天太阳就能凭空晒掉一千多斤？我看你们就是把仓门捂严实了，借口损耗往下压实收库存！”',
    pressRevealsHint:
      '不对，湿谷晒干本就要掉一成多水汽，哪能把晒掉的水分算成瞒产私吞？保管员和老会计签过复秤底单，晒坪日记里也有实记，翻开档案袋找那张单子对质！',
    shoutText: '请看秤票！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“不管干湿，场上秤杆翘起来报的就是一万斤！晒两天太阳哪能凭空晒掉一千多斤，你们就是借口损耗往下压实收库存！”',
      highlightPhrase: '不管干湿，场上秤杆翘起来报的就是一万斤',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，那天抢收阵雨瓢泼，您念的这一万斤，是刚脱粒含水两成四的湿谷毛重，还是晒干扣清麻袋皮重后的入仓净重？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（一拍桌沿，声音骤然拔高）“不管干湿，场上秤杆翘起来报的就是一万斤！晒两天太阳哪能凭空晒掉一千多斤，分明是借口损耗瞒产！”',
      },
      {
        speaker: 'crowd',
        name: '保管员与财粮会计',
        text: '（礼堂西侧几位老会计顿时低声惊呼）“呀，湿谷和干谷差着一成多水呢，哪能不管干湿直接算入仓数？”',
      },
    ],
    crowdChatter: {
      onStart: '一听“凭空少了一千多斤”，礼堂顿时鸦雀无声，所有目光齐刷刷射向保管员黄月珍。',
      onPress: '陆明德脱口说出“不管干湿”四字，后排几个管仓老把式立刻忍不住直摇头。',
      onHit: '“两成四折一成四，实打实要掉一千一百多斤水！”懂行的会计们纷纷点头称服。',
      onMiss: '陆明德冷哼一声把红蓝铅笔重重一放，台下替保管员捏了一把冷汗。',
    },
    validEvidenceIds: ['ev_c_weigh_slips', 'ev_d_granary_yard'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请验保管员黄月珍与老会计覃德全同号对签的《湿谷复秤底单》！刚打下地的湿谷含水近两成四，按安全储粮一成四折干，一万斤湿谷本身只折得 8,837 斤，一千一百多斤是实打实晒掉的水汽！余下两百多斤受潮霉损与待核差额我们已单栏挂账追查，公社随时可派人停仓复秤半天！”',
      opponentReaction:
        '（陆明德皱眉验看秤票数字，额头微微见汗）“嗯……两成四湿谷折一成四干谷确实有这笔自然折重，是我把场上毛秤当成了入仓干重……但余下那两百多斤待查账，你们务必查清呈报。”',
      audienceReaction:
        '老会计覃德全在台下暗暗长舒一口气，几个懂晒谷斤两的财粮会计连连点头。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“你递的这份材料根本解释不了那一千多斤谷子的去向！少拿不相干的单据糊弄公社党委！”',
      authorityLoss: 15,
      riskGain: 10,
    },
    persuasionGain: 18,
    broken: false,
    pressed: false,
  },
  {
    id: 'testimony_3_late_rice_advance',
    index: 2,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_confident.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“早稻折干算清了也好办！今年公社统算全年实绩，把地里刚抽穗的晚稻估产和早稻合并成今年实收，先把秋季定购余粮全数交到粮站，等下个月晚稻一开镰，仓里自然就补齐了！”',
    pressQuestion:
      '“陆书记，今天才九月二十二日，桂北晚稻还站在田里扬花灌浆，寒露风还没过去。把未下镰的估产算成今日实收提前交走，那从今天到霜降新谷晒干入仓这一个多月，全大队两千四百口人锅里煮什么？”',
    pressResponse:
      '“全县都在赶秋征头批进度！晚稻长在田里又跑不了，你们仓库里现在不是还有几万斤早稻压着么？先腾出来顶国家征购任务，等晚稻熟了再补分给社员！”',
    pressRevealsHint:
      '地里还扬着花的晚稻根本没下镰，怎能当今天仓里的现货交公粮？眼下存粮刚够撑到霜降，真抽空了弱户半月内就得断炊——档案袋里有逐户过桥粮单和早晚造分册，赶紧拿给陆书记过目！',
    shoutText: '实据在此！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，今天才九月二十二日，晚稻还在田里扬花、寒露风还没过！把未下镰的谷子今天就交出去，到霜降开镰这一个多月，全村两千四百张嘴吃什么？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“仓里不是还存着几万斤早稻么？全县都在抢秋征头批进度，先拿早稻顶上征购，下月晚稻收了再补分给社员，哪里会误事！”',
      },
      {
        speaker: 'crowd',
        name: '红旗大队代表席',
        text: '（梁福生捏紧了椅背，低声急语）“抽干过桥粮，碰上寒露风晚稻空秕，半月内后村孤老就得揭不开锅！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！国家秋征任务急如星火，各公社都在抢交头批公粮支援城市！你死捂着仓里早稻不肯先调，把本队小算盘摆在国家大局前头，这不是赤裸裸的本位主义吗？”',
      protagonistPrompt:
        '陆明德拿“抗征购、本位主义”的大帽子反压下来了——既不能退让抽空社员救命的过桥粮，也不能让人抓住拒交公粮的把柄，得把交公粮与分期核秤的道理一刀切明白！',
      validFollowupEvidenceIds: ['ev_a_land_ledger', 'ev_e_bridge_ration'],
      rebuttalChoices: [
        {
          id: 'c58_3_soft',
          label: '“既然县里催得这么急，我们先把过桥粮匀出一半交上去，余下缺口回头动员社员掺红薯撑一撑。”',
          correct: false,
          responseLine:
            '（陆明德立刻顺杆爬）“这就对了嘛！早这么痛快表态，公社也不必跟你磨嘴皮子——来，把那半数调拨单先画押！”',
        },
        {
          id: 'c58_3_win',
          label: '“早稻折干实数一粒不少照章先交！未下镰的晚稻不能当现货硬调，恳请早晚分期交售、开镰请公社派员联秤，国家拿实粮、社员不断炊！”',
          correct: true,
          responseLine:
            '（陆明德举起的钢笔停在半空，神色微震）“……既认早稻实交，又主动请公社开镰下村联秤，这倒确实不是推脱征购……”',
        },
        {
          id: 'c58_3_hard',
          label: '“不管县里公社怎么催，红旗大队仓门我锁死了，今年晚稻没晒干前公社一斤也别想调走！”',
          correct: false,
          responseLine:
            '（陆明德拍案而起，面色铁青）“听听！当着全公社干部的面扬言锁仓抗调，这回看谁还能替你红旗大队说清！”',
        },
      ],
      finalKnockoutLine:
        '“陆书记，红旗村庄稼人绝不欠国家一粒公粮！早稻已过秤的实数，我们今天就能按章起运；可田里扬着花的晚稻还没过寒露风，绝不能拿两千四百口人的过桥救命米先顶空账！写死开镰复秤日程、分两期实交，国家收的是铁打的干谷，社员保的是不断炊的活路！”',
      opponentBreakdownLine:
        '（陆明德盯着逐户过桥缺口表沉默数秒，缓缓放下钢笔擦了擦额角）“……未收割的晚稻确实不好当今日现货硬调。既愿立死开镰联秤日程，早晚分期核交，这一条我记进纪要。”',
      audienceCheer:
        '大礼堂里几个大队长同时呼出一口长气，压着嗓子连声赞道：“早晚分期、开镰联秤，公粮和人命两头都站得住，这理讲透了！”',
    },
    crowdChatter: {
      onStart: '一听要把田里未熟的晚稻今天就顶征购，台下好几个大队会计脸色齐刷刷变白。',
      onPress: '“寒露风还没过呢！”会场后排顿时响起一片焦虑的低语。',
      onHit: '“早晚分期、开镰联秤才合农理！”大队长梁福生紧攥的拳头终于松开。',
      onMiss: '“本位主义”四字压下来，红旗代表席气氛骤然紧绷。',
    },
    validEvidenceIds: ['ev_e_bridge_ration', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请过目《下次收获前的逐户过桥粮单》与《早晚造分册》！现在仓里能动的早稻，扣掉封存稻种和耕牛精料，刚够两千四百人勉强撑到霜降开镰。晚稻还在扬花期，万一遇上寒露风空秕减产，今天抽干过桥粮，半月内弱劳力户和五保老人就得断炊！我们绝不抗征购，但恳请早晚造分期交售，晚稻开镰实秤后再核！”',
      opponentReaction:
        '（陆明德盯着逐户过桥缺口栏沉默数秒）“……未收割的晚稻确实不好当今日现货硬调。可若准许分期交售，必须写死开镰复秤日程，公社不能背个拖延征购的空账。”',
      audienceReaction:
        '大队长梁福生紧攥的拳头微微松开，台下几位大队长低声附和：“早晚造分开交才合农理，哪有拿没下镰的稻子今天交粮的道理！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“国家秋征急如星火，你拿这份无关材料推脱交粮进度，这就是赤裸裸的本位主义！”',
      authorityLoss: 18,
      riskGain: 10,
    },
    persuasionGain: 18,
    broken: false,
    pressed: false,
  },
  {
    id: 'testimony_4_granary_capacity',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（协查核仓代表）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“莫支书总哭穷说晒场吞吐不够、仓里装不下高产粮。我前阵子路过红旗村部，你们那间粮仓没拆没小，晒谷场也还是那片坪，说一天最多晒不到两千斤，是不是故意把余地留大了、想藏掖余粮？”',
    pressQuestion:
      '“韦支书，你路过瞧的是泥砖外墙，可曾进仓量过房梁下防潮隔堆的净堆区面积？又算过桂北阵雨天里，一百二十平米晒坪薄摊翻晒一晴日最多能出多少干谷？”',
    pressResponse:
      '“屋子长宽摆在那儿，从墙根堆到屋梁不就能塞十几二十万斤？晒坪挤一挤、堆厚点晒，一天晒它七八千斤还不是你们一句话的事！”',
    pressRevealsHint:
      '老韦光瞧外墙胡估，粮仓得留通风过道和防潮墙距，哪能从墙根塞到屋梁？湿谷摊厚了两天就捂热发芽！翻找黄月珍和大队长画押的仓梁尺与晒坪日记，拿实尺码堵回去！',
    shoutText: '请验实尺！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“屋子长宽摆在那儿，从墙根堆到屋梁不就能塞十几二十万斤？晒坪挤一挤堆厚点晒，一天晒它七八千斤还不是你们一句话的事！”',
      highlightPhrase: '从墙根堆到屋梁不就能塞十几二十万斤',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，你路过只瞄了泥砖外墙，进仓量过扣除墙距防潮和走道后的净堆区吗？量过一百二十平米晒坪薄摊一晴日最多翻晒多少斤吗？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（挥着手大声嚷）“屋子长宽摆在那儿，从墙根堆到屋梁不就能塞十几二十万斤？晒坪挤一挤堆厚点晒，一天晒它七八千斤还不是你们一句话的事！”',
      },
      {
        speaker: 'crowd',
        name: '台下老农代表',
        text: '（晒坪边长大的老庄稼汉顿时笑出声）“湿谷堆厚了两天就捂热发芽！墙根返潮往房梁顶塞谷，老韦怕不是没守过雨季粮仓！”',
      },
    ],
    crowdChatter: {
      onStart: '韦尚义阴阳怪气暗指“藏掖余粮”，台下不少与会代表不由得朝红旗席位打量。',
      onPress: '听见“堆厚点一天晒七八千斤”，懂晒谷的老把式们顿时嗤笑出声。',
      onHit: '“连容重零点五四吨每方、每平米八公斤薄摊都量到寸，老韦这回踢到铁板了！”',
      onMiss: '韦尚义得意地翘起二郎腿，冲着前排摊了摊手。',
    },
    validEvidenceIds: ['ev_d_granary_yard'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，种田人都晓得湿谷堆厚了两天就捂热长芽！请看《仓梁尺、堆样和晒坪日记》：主仓净堆区六十平米、安全堆高一米五、实测稻谷容重零点五四吨每方，极限不过九万七千两百斤；一百二十平米晒坪按每平米八公斤薄摊，每晴日最多晒一千九百二十斤。全队仓房已造册公示绝无隐匿外仓，不信雨后咱们当场摊一垛试晒！”',
      opponentReaction:
        '（韦尚义挠了挠后脑勺，脸色发红）“咳……六十平米净堆区确实顶不到屋梁，容重和薄摊数你都量到寸了，是我顺口估高了……不过真丰收了也可以随割随交嘛。”',
      audienceReaction:
        '陆明德在笔记本上划了条横线，抬眼看着莫有成：“数据算到平米和容重，倒不是空口耍滑。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，仓容和晒坪的账要拿丈量尺码说话，你递这张单子对不上号，岂不是越描越黑？”',
      authorityLoss: 15,
      riskGain: 8,
    },
    persuasionGain: 16,
    broken: false,
    pressed: false,
  },
  {
    id: 'testimony_5_water_uniform_quota',
    index: 4,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“退一步讲，今年冬春你们不是修了山塘水利、又打了密植样板么？我亲眼看见塘口和渠头都蓄着水，既然有水又出了样板，坡头坡脚四个生产队就该拉平一个高产指标，不能厚此薄彼！”',
    pressQuestion:
      '“陆书记，光塘口有水不算数——您瞧的是峡谷水口蓄着的水，可半道泥渠渗得厉害，末端毛渠也没全通，水压根流不到渠尾！而且国家今年六月新颁的《农业税条例》，对刚修水利不满三年的田是怎么规定的？”',
    pressResponse:
      '“水利工程一动工不就该全大队普惠增产吗？再说你们河谷试验田长得好，把样板经验往二队、三队高坡一推，全大队自然水涨船高！”',
    pressRevealsHint:
      '塘口有水不等于坡田喝上了水，河谷试验田的产数更套不到旱坡玉米地上；况且今年六月《农业税条例》第八条白纸黑字写着，新修水利不满三年照受益前常年产量评定！快翻出走水记、试验田对比单或社内政策文件汇编！',
    shoutText: '白纸黑字！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，您视察时只看了塘口和渠头水声哗哗，可下到二队渠尾看过没？再问一句，今年六月国家新颁的《农业税条例》，对刚修水利不满三年的田是怎么评产的？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“动工修水利不就该全大队普惠增产么？河谷试验田长得好，把经验往二三队高坡一推，哪能还按老常年产量定盘！”',
      },
      {
        speaker: 'crowd',
        name: '二队队长陆桂兰',
        text: '（在台下急得直跺脚）“泥渠半道渗掉一半水，渠尾田皮还裂着口子，哪来的普惠增产！”',
      },
    ],
    crowdChatter: {
      onStart: '陆明德搬出山塘蓄水和试验田，几个平坝大队代表纷纷侧目倾听。',
      onPress: '莫有成一提今年六月《农业税条例》，台下几位管税管粮的干部顿时互相翻找起小册子。',
      onHit: '“条例第八条写得明明白白，塘口有水也不等于渠尾喝上水！”二队、三队代表齐声舒气。',
      onMiss: '“条件论”三字脱口而出，礼堂前排瞬间安静了下来。',
    },
    validEvidenceIds: ['ev_f_canal_flow', 'ev_b_trial_plot', 'ev_h_policy_docs'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请看《渠头到渠尾走水记》与 1958 年 6 月《中华人民共和国农业税条例》第 8 条！干渠沿程暗渗加上末端毛渠未全通，二队渠尾与三队高坡至今到水不足，塘里有水不等于坡田喝上水；河谷稻田样板也推不到旱坡玉米地。况且《农业税条例》第 8 条写得清清楚楚：兴修水利提高单产受益未满三年，照受益前正常年景评定！恳请分队按实受益核定！”',
      opponentReaction:
        '（陆明德翻了翻桌角折页的条例小册子，轻轻吐了口气）“……《农业税条例》第 8 条确有此规定，你们连渠尾见水时辰和气温都逐日记了下来，这笔水利和政策账我认你算得细。”',
      audienceReaction:
        '二队队长陆桂兰和三队队长潘寿山在台下忍不住轻拍大腿，会场空气明显松动转向务实。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出渠道走水实录或当期法规条文，光凭嘴喊条件差，这就是典型的‘条件论’、右倾保守思想！”',
      authorityLoss: 18,
      riskGain: 12,
    },
    persuasionGain: 16,
    broken: false,
    pressed: false,
  },
  {
    id: 'testimony_6_canteen_one_pot',
    index: 5,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“最后讲一条大局！如今人民公社挂了牌，全公社正筹备统一办公共食堂，两千四百号人都吃一口大锅里的饭，各户的口粮账就不必一户一户死抠了！先把全大队的实心高指标签字报给县委！”',
    pressQuestion:
      '“陆书记，大伙儿吃一口锅改变的是做饭灶头，可改变不了两千四百张嘴的真实胃口！若总粮锅里本身就缺米，双抢病号户、多娃弱劳力户和三十位五保老人靠什么保底？九月十日刚见报的中央建社决议，对基层推进方式又是怎么嘱咐的？”',
    pressResponse:
      '“集中开伙图的就是省柴省工、步调一致！都统一吃食堂了，全大队总粮平均数看着够吃就行，你还死抱着几户老弱病残的碎账不放，莫非对公社化有抵触？”',
    pressRevealsHint:
      '合灶吃大锅饭变不出多余米粮，全村拉个大平均数，最先饿肚子的就是病号户、多娃弱户和三十位五保老人！九月十日报上的建社决议也明说了要防止强迫命令——快把三户饭簿、过桥粮单或政策文件汇编拿出来据理力争！',
    shoutText: '且慢！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，合灶做饭改得了锅灶，改不了两千四百张嘴的胃口！总粮锅里少了米，病号户、多娃弱户和三十位五保老人怎么保底？九月十日中央建社决议又是怎么嘱咐的？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“统一吃食堂看全大队人均总粮够吃就行，你死抱着几户老弱病残的碎账不松手，倒让我怀疑你对公社化有抵触！”',
      },
      {
        speaker: 'crowd',
        name: '妇女队长莫秀英',
        text: '（攥紧手中三户饭簿，声音发颤却坚定）“总锅里缺了米，拿人均大数一盖，最先饿肚子的就是娃儿和躺床上的病号！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！公社化是大势所趋，大伙儿吃一口锅是为了解放劳力、步调一致！你当着全公社干部的面拿几户病弱碎账挡在指标前头，莫非打心眼里抵触人民公社化、敢负这个政治责任？”',
      protagonistPrompt:
        '这是全场最重的一顶大帽子！既绝不能自乱阵脚退缩，更不能拿情绪硬骂公社化落人口实——必须紧扣中央决议与社员饭碗，一锤定音！',
      validFollowupEvidenceIds: ['ev_h_policy_docs', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c58_6_retreat',
          label: '“陆书记息怒，是我只顾着几户弱户的碎账、忘了大局，户账我这就收回去。”',
          correct: false,
          responseLine:
            '（陆明德脸色一缓，立刻把高指标汇总表推到莫有成面前）“早该如此！拿笔吧，把全大队的跃进盘子签实了！”',
        },
        {
          id: 'c58_6_trap',
          label: '“公共食堂刚挂牌根本办不成，我看不如今天就在这礼堂里宣布各家各吃各的！”',
          correct: false,
          responseLine:
            '（陆明德猛地起身，厉声喝道）“好啊莫有成！公社刚挂牌七天，你就当众反对建社决议、鼓动散伙，今天这笔账非报县委不可！”',
        },
        {
          id: 'c58_6_win',
          label: '“正因红旗拥护集体化，才绝不能让社员在大锅边饿肚子！九月十日中央决议明文要求防止强迫命令——仓库变不出空米，把两千四百人稳住了，公社红旗才扛得久！”',
          correct: true,
          responseLine:
            '（陆明德整个人僵在案后，盯着桌上的决议剪报与三户饭簿，额头渗出细密汗珠）“……仓库里，确实变不出空粮……”',
        },
      ],
      finalKnockoutLine:
        '“陆书记，秤票、仓尺、走水记、三户饭簿连同九月十日中央建社决议，全摊在这张木桌上了！红旗大队从没反对过集体化——可拿虚报的数字去填大锅，明年开春饿着了病号、娃儿和三十位五保老人，既糟蹋了公社名声，你我谁也对不起全村老少！报实数、留活口，才是真正护着红旗！”',
      opponentBreakdownLine:
        '（陆明德良久未语，终于缓缓合上那本高指标汇总表，长叹一声）“……莫有成，你最后一句话戳到我脊梁骨上了。完不成县委盘子我挨批，可真饿着了社员，我这个公社党委书记一样交不了差……”',
      audienceCheer:
        '大礼堂先是一片屏息般的寂静，随即爆发出低沉而厚重的掌声！梁福生、覃德全、黄阿满与莫秀英相视而笑，连外队几个支书也忍不住用力鼓起掌来。',
    },
    crowdChatter: {
      onStart: '陆明德抬出“大局”和“统一食堂”压场，礼堂里空气骤然凝重得像灌了铅。',
      onPress: '听见“防止强迫命令”六个字，前排几位公社委员不约而同翻起了报纸。',
      onHit: '“把人稳住，红旗才能扛得久！”大礼堂骤然响起一片沉甸甸的掌声。',
      onMiss: '“抵触公社化”的喝声震得梁柱嗡嗡作响，全场鸦雀无声。',
    },
    validEvidenceIds: ['ev_g_three_households', 'ev_e_bridge_ration', 'ev_h_policy_docs'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，红旗大队拥护集体化，正因要办好公社，才绝不能让社员在大锅边饿肚子！请看《三户饭簿及病工复核》《逐户过桥粮单》和九月十日《人民日报》刊载的中央建社决议——决议明文要求‘防止强迫命令’、建社初期可保留原生产组织逐步过渡！食堂若与户账重算或拿均数盖缺口，双抢疟疾病号户和三十位五保老人最先断粮。把人稳住，红旗才能扛得久！”',
      opponentReaction:
        '（陆明德额角渗出细汗，良久未语，缓缓合上高指标汇总表）“……莫有成，秤票、仓尺、走水记、病工饭簿连同九月十日中央决议，你全摆到了我面前。我也怕完不成县委盘子挨批，可你有一句话戳中了要害——仓库里变不出空粮，真饿着了社员，我这个公社党委书记一样交不了差……”',
      audienceReaction:
        '大礼堂先是一片寂静，随即响起一阵低沉而厚重的掌声。梁福生、覃德全与黄阿满彼此相视，眼里泛起一丝久违的踏实。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“公社化是大势所趋！你拿不出分户缺口实情或九月十日同期决议条文，就敢在大会上顶撞统一供应，扣你一顶‘抵触公社化’的帽子也不算冤！”',
      authorityLoss: 20,
      riskGain: 15,
    },
    persuasionGain: 18,
    broken: false,
    pressed: false,
  },
];

export const DEBATE_1958_FINAL_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '据实签报已收实数，晚稻仅附估产待核',
    subtitle: '死守秤杆干谷底数，坚决不把未收晚稻和虚高指标写入保底征购任务',
    immediateConsequence:
      '公社收回本大队“跃进先进”评比与首批化肥、双铧犁批条，上面对红旗大队风声骤紧，冬春期间公社工作组将重点紧盯。',
    longTermConsequence:
      '牢牢守住明年开春两千四百口人的锅底米与来年种饲底线，全大队社员心里踏实，手里也保住了清清楚楚的实账家底。',
    quotaAdjustmentRatio: 0.78,
    politicalRiskDelta: 22,
    trustDelta: 16,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
    epilogueSummary:
      '莫有成顶着“右倾保守、拖公社后腿”的沉重风声，一笔一划只签下了早稻折干实数与晚稻待核附注。流动红旗与化肥批条被石潭大队领走了，可当晚回到红旗村，四百八十户的灶火却比往常烧得更安稳。',
  },
  {
    id: 'staged_reweigh',
    title: '争取早晚造分期交售，承接公社开镰复秤',
    subtitle: '早稻按实交售，晚稻开镰请公社派员现场共同过秤定数。',
    immediateConsequence:
      '须抽调骨干与劳力承接两轮公社复秤、复丈与抽验，农忙时节更添操劳，也与首批奖励性化肥批条无缘。',
    longTermConsequence:
      '既未与公社党委闹僵，又守住了不交“过头粮”的底线，只是往后仓房和七本账都在公社眼皮子底下督查，容不得半点糊弄。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 0.88,
    politicalRiskDelta: 8,
    trustDelta: 10,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
    epilogueSummary:
      '档案袋里一环扣一环的秤票、仓尺与同期规章终于说动了陆明德。公社破例把红旗大队列为“早晚分期、开镰联秤”核定单位——虽多担了不少迎检复秤的苦差，却硬生生从风暴口抢回了一条活路。',
  },
  {
    id: 'partial_inflate',
    title: '按公社提出的高数签报',
    subtitle: '把晚稻估产往上提两成半，另附一张分队估产表。',
    immediateConsequence:
      '当场赢得公社口头表扬、化肥试验配额与双铧犁批条，会场风声顿时缓和，免于被点名追责。',
    longTermConsequence:
      '公社将照这份抬高的估产下达秋征定购单，一旦寒露风减产或实收对不上账面虚数，秋后硬交过头粮，明年开春青黄不接社员米缸便要见底，村里人心难免凉了半截。',
    quotaAdjustmentRatio: 1.25,
    politicalRiskDelta: -10,
    trustDelta: -18,
    bonusFertilizerPermit: true,
    overQuotaWarning: true,
    epilogueSummary:
      '钢笔落在偏高估产栏的那一刻，礼堂响起热烈掌声，化肥和双铧犁批条很快递到莫有成手里。可走出礼堂大门，大队长梁福生与老会计覃德全一路沉默——纸上多写出的几万斤空谷，终归要拿冬春的米缸去填。',
  },
  {
    id: 'unverified_defer',
    title: '拒签未核实估产，提请公社派联合工作组复丈',
    subtitle: '对存疑的晚稻估产与跨队标准一律批注“尚未实测核实”，请求公社派员下村共同复丈定盘',
    immediateConsequence:
      '没有违心签下虚报数字，但挨了公社一顿“久拖不决”的口头批评，信用社农贷与平价返销粮审批暂缓搁置。',
    longTermConsequence:
      '联合工作组下村既能亲眼瞧见高坡干旱与渠尾实情，也会把过去一年的粮仓与七本账从头翻查一遍，底子干不干净一验便知。',
    quotaAdjustmentRatio: 0.92,
    politicalRiskDelta: 15,
    trustDelta: 4,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
    epilogueSummary:
      '莫有成既未签下浮夸虚数，也没拿硬话顶撞上级，只在签字栏工整写下“晚稻未熟、实数待联核”九字。不日公社联合复丈组将进驻红旗村，过去一整年的田埂、仓房与七本账，即将迎接最严苛的实地检验。',
  },
];

export function createDebate1958Session(): DebateSessionState {
  return {
    id: 'debate_1958_autumn_commune',
    debateKey:'debate_1958_leap', minBrokenRequired:4,
    introLines:structuredClone(DEBATE_1958_INTRO), finalDecisions:structuredClone(DEBATE_1958_FINAL_DECISIONS),
    title: '红旗人民公社筹备干部大会：高指标与实账交锋',
    dateLabel: '1958年9月22日',
    location: '红旗人民公社筹备大礼堂',
    stage: 'intro',
    introStep: 0,
    currentTestimonyIndex: 0,
    persuasion: 10,
    authority: 100,
    politicalRiskInMeeting: 0,
    testimonies: structuredClone(DEBATE_1958_TESTIMONIES).map((t) => ({
      ...t,
      broken: false,
      pressed: false,
      counterStage: 'none',
    })),
    lastFeedback: {
      type: null,
      title: '',
      lines: [],
    },
    selectedDecisionId: null,
  };
}
