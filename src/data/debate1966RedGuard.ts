/**
 * 1966年10月24日（霜降）· 红旗生产大队部办公室红卫兵当面对质大会
 *
 * 第三幕高压政治交锋（《逆转裁判》式追问改口、拍证反驳与反咬绝杀）：
 * - 对手：身着六五式军装、臂缠鲜红袖章的县中串联红卫兵代表 赵卫东
 *         + 随行借势发难的石潭大队串联跟风代表 韦尚义
 * - 场景：贴满大字报、窗外围满全村社员的红旗生产大队部办公室（venueStyle: 'brigade_office_redguard'）
 * - 5 段环环相扣的逼宫指控（含 2 处先追问逼出改口破绽 + 2 段高潮 CounterAttack 反咬绝杀）
 * - 全部证据 ID 均严格对齐 1966 秋当期可用卷宗：sixteen / audit / ev_c_weigh_slips / ev_g_three_households / sixty / ev_a_land_ledger / cane
 */

import type {
  DebateFinalDecision,
  DebateIntroLine,
  DebateSessionState,
  DebateTestimony,
} from '../engine/types';

export const DEBATE_1966_RED_GUARD_INTRO: DebateIntroLine[] = [
  {
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portrait: '/assets/portraits/red_guard_leader.png',
    mood: 'stern',
    text: '（“啪”地一掌拍在斑驳的办公桌上，左臂红袖章刺目生风）“莫有成！今天是霜降，我们串联红卫兵联络站如约上门跟你算总账！你盘踞红旗大队支书位子九年，重生产轻阶级斗争、捂四清旧账盖子、搞工分挂帅、包庇四队资本主义林坡——今天把检讨书签了、把公章交出来！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '石潭大队串联跟风代表',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '（抱着胳膊冷笑帮腔）“老莫，大势所趋，你就别硬撑啦！咱们石潭早就停工游行、把旧账匣交出来亮底了。红旗村门墙上贴满二十多张大字报，群众眼睛雪亮着呢，赶紧顺势交权写检讨，还能落个态度老实！”',
  },
  {
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    mood: 'stern',
    text: '（护在半敞的木门边，低声疾语）“支书，外头院坝和窗台下挤满了四百八十户老少乡亲！大伙儿手里还攥着准备下田割晚稻的镰刀，全竖着耳朵听屋里怎么对质呢！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（扶稳圆框老花镜，把沉甸甸的牛皮纸档案袋按在桌角）“《十六条》报载公报、去年冬四清四桌核账结案簿、双联秤单、三户饭簿、〈农业六十条〉还有四队供销社交蔗清册，一样不少全在袋里。真金不怕烈火烧，咱们一条一条跟他对！”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'stern',
    text: '（抱拳立在门廊外侧，沉声叮嘱）“有成，基干民兵排守着院门，谁也不准和学生顶牛动粗，只防着有人乱砸公房、强抢账匣。屋里这一仗，全靠你拿理和实账顶住！”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（在木窗外轻敲两下旱烟袋，嗓音苍劲）“穿军装的娃娃们嗓门响，可公道不在嗓门上，在红章铁账和乡亲们的米缸里！支书，把白纸黑字的中央文件和老账本摊开，叫他们心服口服！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    mood: 'stern',
    text: '（解开档案袋棉绳，迎着赵卫东凌厉的目光站得笔直）“赵卫东同学，红旗大队大门敞着，欢迎革命小将提批评意见！可你要扣走资派大帽、要我交出四百八十户贫下中农托付的印把子，光拍桌子不行——请把你的指控一条条亮出来，咱们当着窗外全村乡亲的面，照中央文件与红章原账逐项对质！”',
  },
];

export const DEBATE_1966_RED_GUARD_TESTIMONIES: DebateTestimony[] = [
  // ==================== 证言 1：抓生产就是压制革命？ -> 拍《十六条》 ====================
  {
    id: 'debate_1966_t1_production_vs_rev',
    index: 0,
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“头一条铁罪！从夏收双抢到眼下霜降秋收，你莫有成天天只顾催着社员埋头割稻保谷子，公然拒绝全大队停工全天游行搞大串联！这就是拿生产压革命、走白专修正主义路线！”',
    pressQuestion:
      '“赵卫东同学，你们串联队口袋里都揣着今年八月八日中央通过的《十六条》！我请问一句：中央文件里对农村搞运动和抓农业生产到底是怎么定调的？全村停工游行让三千亩晚稻烂在地里，难道是中央号召的？”',
    pressResponse:
      '“革命就是头等大事！眼下阶级斗争如火如荼，停几天秋收先把村里的走资派揪出来游街批判，难道《十六条》还会拦着我们停工闹革命不成？！”',
    pressRevealsHint:
      '赵卫东把中央《十六条》的原文全抛在脑后了！今年八月八日通过、九月刚收入档案袋的《十六条》报载摘录白纸黑字写着“抓革命，促生产”、绝不可停工误农时——立刻拍出来砸响桌面！',
    shoutText: '请看十六条！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同学，你们天天把《十六条》挂在嘴边——请背一背中央文件对革命与生产的关系是怎么写的？停工十天游行让三千亩稻子落粒发芽，谁给两千四百人补口粮？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（梗着脖子拍案大喝）“革命就是压倒一切的头等大事！停几天秋收先把走资派批倒批臭，难道《十六条》还会拦着我们停工闹革命不成？！”',
      },
      {
        speaker: 'crowd',
        name: '窗外社员群众',
        text: '（木窗外几十个攥着镰刀的汉子齐声嗡嗡不满）“霜降晚稻熟透了不割，等寒风一吹全掉进泥里，明年开春喊口号能煮成白米饭吗？”',
      },
    ],
    crowdChatter: {
      onStart: '“拿生产压革命”的大帽一扣下来，大队部里空气瞬间绷紧，窗外鸦雀无声。',
      onPress: '听见莫有成当面考较《十六条》原文，赵卫东眼神明显闪了一瞬。',
      onHit: '“抓革命，促生产！白日抢收、晚间议事！”窗外社员顿时发出一阵叫好！',
      onMiss: '赵卫东冷笑摆手：“少拿杂账糊弄人！讲路线就拿今年八月的中央决议说话！”',
    },
    validEvidenceIds: ['sixteen'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵卫东同学，睁大眼睛看清楚这份八月八日《十六条》报载摘录！中央明明白白写着要兼顾‘抓革命，促生产’，绝不能以停工开会代替农田管理、耽误农时！桂北山谷双抢和霜降秋收窗户就这么十来天，误了农时全村两千四百口人冬春都要饿肚子！我们白天下田抢收稻谷、晚上收工敞开大门开辩论会听意见，恰恰是铁打不动地执行《十六条》——你张口闭口要全村停工游行，究竟是谁在跟中央文件唱反调？！”',
      opponentReaction:
        '（赵卫东盯着报纸铅字脸色微微一变，额角渗出一层细汗，嘴硬着抽回手）“……‘抓革命，促生产’原话确实有……可就算你们没误秋收，大队部的旧账本也绝不清白！”',
      audienceReaction:
        '窗外挤满院坝的社员齐齐挺直腰板，老贫农黄阿满笑着点头：“还是支书读得透，中央哪会叫庄稼人撂下熟稻子去逛街！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成！我在跟你讲今年八月中央决定的大方向，你递这张不相干的旧纸算什么——分明是心里有鬼、答非所问！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },

  // ==================== 证言 2：四清走过场、账本藏猫腻？ -> 先追问改口 + 拍 audit / ev_c_weigh_slips ====================
  {
    id: 'debate_1966_t2_siqing_ledger',
    index: 1,
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“别急着得意！第二条罪状更硬——你们大队部去年冬天搞的‘四清’，根本就是官官相护走过场！莫有成和老会计覃德全肯定在账本和粮仓里藏了贪污猫腻，一直捂着盖子不让群众查原票！”',
    pressQuestion:
      '“赵卫东同学，你一口咬定我们四清走过场、账本藏猫腻——请问你进红旗村这些天，可曾迈进过粮仓门槛一步？可曾翻过一页去年冬周振华组长主持、四队贫下中农代表联签的四清结案簿与双联秤单？”',
    pressResponse:
      '“官官相护的破账本用得着我一页页去翻吗？你们四清结案簿和双联秤单肯定全是莫有成自己关门编出来的假账，贫下中农根本没签过字！”',
    pressRevealsHint:
      '他彻底露出没做过半点调查的马脚了！居然一口咬定四清结案簿和双联秤单全是“关门编假账、贫下中农没签字”！立刻翻出《1965冬“四清”分头核账与复查结案簿》或《同号两联与湿谷复秤底单》拍到他鼻尖底下！',
    shoutText: '原票在此！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“官官相护的破账本用得着我一页页去翻吗？你们四清结案簿和双联秤单肯定全是莫有成自己关门编出来的假账，贫下中农根本没签过字！”',
      highlightPhrase: '肯定全是莫有成自己关门编出来的假账，贫下中农根本没签过字',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同学，没有调查就没有发言权！你断言红旗账本藏猫腻——请问你进村这半月，翻过一页去年冬周振华组长主持的四清复查结案簿，或对过一张粮仓双联秤单吗？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（冷笑一声，抬起下巴断然咬死）“官官相护的破账本用得着我一页页去翻吗？你们四清结案簿和双联秤单肯定全是莫有成自己关门编出来的假账，贫下中农根本没签过字！”',
      },
      {
        speaker: 'crowd',
        name: '保管员黄月珍与窗外贫农代表',
        text: '（气得齐齐高声喊起来）“放屁！去年大雪堂屋里摆四张木桌，俺们点着马灯熬了三宿一笔一笔核完按的红指印，竟被你嘴皮一碰说成假账？！”',
      },
    ],
    crowdChatter: {
      onStart: '“账本藏猫腻”五字一出，屋里老会计覃德全气得浑身发抖，紧紧按住账匣。',
      onPress: '赵卫东脱口咬定“贫下中农根本没签过字”，窗外几个去年亲自参审的老贫农立刻炸了锅！',
      onHit: '满页红指印的《四清复查结案簿》与同号双联秤单一摊开，办公室里响起一片倒吸气声！',
      onMiss: '赵卫东叉腰冷哼：“拿不出去年四清的原件结案簿和复秤底单，空口喊清白谁信你！”',
    },
    validEvidenceIds: ['audit', 'ev_c_weigh_slips'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵卫东同学，请你自己睁眼点一点这本《1965冬“四清”分头核账与复查结案簿》和《同号两联与湿谷复秤底单》上的红指印！去年冬天，县工作组长周振华在堂屋摆开四张木桌，保管员黄月珍的实物账、老会计覃德全的流水账、出纳罗安和的现金收据背靠背交叉复核了整整三宿！连每一斤湿谷折干、每一架外借木耙、连干部误工补贴未超百分之二红线，全是各队贫下中农代表亲手核签按印的——你连一页账都没翻过，就敢闭着眼把全村贫下中农按的红指印骂成假账？！”',
      opponentReaction:
        '（赵卫东低头扫见纸页上密密麻麻的各队代表签字与红手印，脸色骤然涨红，连退半步喃喃道）“这……这上面真按着这么多贫下中农的手印和县工作组骑缝章……可就算旧账没贪污，你们大队平时的工分规矩也烂透了！”',
      audienceReaction:
        '窗外几位去年亲手按印的老贫农扬起巴掌喊道：“那都是俺们自己按的手印！谁敢抹黑红旗村的明白账！”老会计覃德全眼圈发红，长舒了一口气。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“连去年四清的复查结案簿和双联秤票都拿不出来，拿别的纸片搪塞我，更坐实了你们账里有鬼！”',
      authorityLoss: 20,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },

  // ==================== 证言 3：搞工分挂帅、欺压贫农不顾弱户？ -> 拍 ev_g_three_households / sixty + CounterAttack #1 ====================
  {
    id: 'debate_1966_t3_workpoints_people',
    index: 2,
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“账清又怎样！第三条罪状你逃不掉——红旗大队天天死抠定额工分，大搞‘工分挂帅’和物质刺激！你们把贫下中农当牛马使唤，对体弱多病的困难户和孤寡老人不闻不问，根本不听群众死活！”',
    pressQuestion:
      '“赵卫东同学，你进村走访过几户困难户？可曾看过妇女队长莫秀英与卫生员梁春莲逐季核签的三户饭簿、五保供养底单，又可曾翻过〈农业六十条〉对按劳分配与公益金托底是怎么规定的？”',
    pressResponse:
      '“我听大喇叭天天批‘工分挂帅’！只要你们按干活多少算工分、不搞人人拉平吃大锅饭，就一定是欺压弱劳力、冷落孤寡老人的修正主义老套！”',
    pressRevealsHint:
      '把按劳计酬曲解成欺压弱户，全是因为他根本不知道红旗村是怎样用公益金和饭簿托住弱户与三十位五保老人的！翻出《三户饭簿及病工复核》或《〈农业六十条〉修正试行本》当场戳破他的空论！',
    shoutText: '请看饭簿！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同学，你指责我们对困难户和五保老人不闻不问——可曾去后村看过三十位五保老人的粮袋、翻过妇女队长和卫生员按印的三户饭簿，读过〈农业六十条〉的明文规定吗？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（挥手打断，满脸不屑）“广播里天天批‘工分挂帅’！只要你们死抠工分定额、不搞人人一律拉平，就一定是欺压弱户、冷落孤老的修正主义路线！”',
      },
      {
        speaker: 'crowd',
        name: '妇女队长莫秀英与五保老人代表',
        text: '（莫秀英从怀里抽出泛黄的三户饭簿高高举起，院外几位五保大娘气得直跺脚）“谁说队里不管俺们老弱病残？冬天柴火、荒年稠粥、双抢病号补助，笔笔都记在饭簿上呢！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“哼，就算你们照顾了那三十位五保老人，可给壮劳力按挑担插秧实绩记工分、不按觉悟拉平分配，本质上还是资产阶级物质刺激！干脆取消工分验收，谁革命口号喊得响、大会发言积极就该拿十分满工，你敢不敢今天答应？！”',
      protagonistPrompt:
        '赵卫东恼羞成怒抛出“喊口号记满工”的极端圈套！既不能顺着他取消验收毁掉勤劳社员的心气，也不能赌气说出轻视政治学习的话——必须点透真假为贫下中农的生死之别！',
      validFollowupEvidenceIds: ['ev_g_three_households', 'sixty'],
      rebuttalChoices: [
        {
          id: 'c66_3_win',
          label: '“正因护着贫下中农，才绝不能拿喊口号顶农活！按实干计工分、再由公益金托底五保弱户，老实流汗的不吃亏、没劳力的有饭吃；若偷懒耍滑喊两嗓子就拿满分，累死累活下泥田的贫农反倒挨饿，那才是真欺压劳动人民！”',
          correct: true,
          responseLine:
            '（赵卫东张了张嘴，被这番滚烫实在的庄稼理顶得一时语塞，汗珠顺着帽檐滑落鬓角）“……偷懒的喊口号拿满分、流汗的吃亏……这……确实讲不通……”',
        },
        {
          id: 'c66_3_cave',
          label: '“既然外头都这么批，那从明天起大队就取消质量验收，开会发言积极的一律先记十分。”',
          correct: false,
          responseLine:
            '（赵卫东得意一笑，窗外社员却骤然一片哗然怒骂）“早该改弦更张了！连你莫有成都承认以前那套错了！”',
        },
        {
          id: 'c66_3_harsh',
          label: '“什么革命觉悟全是虚的，乡下人只认钱和米，以后政治学习夜校干脆全停了算球！”',
          correct: false,
          responseLine:
            '（赵卫东眼前一亮，猛地拍案指着莫有成喝道）“大伙儿都听见了！莫有成亲口骂政治觉悟全是虚的、要停办政治学习，这回铁证如山！”',
        },
      ],
      finalKnockoutLine:
        '“赵卫东同学，纸上谈兵容易，养活两千四百张嘴难！红旗大队一不靠扣帽子压人，二不靠空口号糊弄肚子——靠〈农业六十条〉明规按劳计酬、靠莫秀英和梁春莲手里的三户饭簿把病号弱户和三十位五保老人托得牢牢的！谁真干活、谁真替贫下中农着想，窗外四百八十户心里明镜似的！”',
      opponentBreakdownLine:
        '（赵卫东脸颊一阵发烫，紧紧攥着手里红皮小册子退后半步，声音明显低了下去）“……照顾五保和按实干记分……你这一套倒让窗外群众全向着你说话……”',
      audienceCheer:
        '院坝里瞬间爆发出一阵热烈的喝彩与拍掌声！一位白发五保大娘抹着眼角高声喊道：“支书这话说到俺们心坎上啦！偷懒耍嘴皮的拿满分，庄稼人可不答应！”',
    },
    crowdChatter: {
      onStart: '“把贫下中农当牛马使唤”激起一阵骚动，屋里莫秀英攥紧了三户饭簿。',
      onPress: '听赵卫东闭着眼要把按劳计工一律打成“欺压弱户”，院外几个壮劳力直摇头冷笑。',
      onHit: '“偷懒喊口号拿满分才真寒了庄稼人的心！”窗外四百八十户响起一片叫好！',
      onMiss: '赵卫东逼进一步：“空口说照顾弱户谁不会？把民情饭簿或政策章程拿出来！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'sixty'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵卫东同学，请看《三户饭簿及病工复核》和〈农业六十条〉！红旗大队从来没拿定额工分欺压过一个弱户——双抢打摆子的病号户有卫生员复核补助，夜里舂米带娃的妇女有水碓和互助照护工，三十位无依无靠的五保老人按章程由集体公益金全额托底！〈农业六十条〉明定按劳分配、多劳多得，这是保护老实流汗的贫下中农，绝不是你嘴里的什么压迫剥削！”',
      opponentReaction:
        '（赵卫东翻看那本写满旬领粮斤两与病工复核的旧饭簿，眉头拧成疙瘩）“……这饭簿倒记到每一户灶头上了……可你们的林坡现钱账还没说清！”',
      audienceReaction:
        '窗外几位困难户和五保老人频频点头，莫秀英挺直腰板说道：“每一笔米粮和草药都在簿子上，红卫兵小将随时可以进屋挨户核去！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“光嘴上说照顾弱户有什么用？拿不出分户饭簿或政策条文，你这‘工分挂帅’的罪名就摘不掉！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },

  // ==================== 证言 4：韦尚义帮腔咬四队油桐甘蔗坡 -> 先追问改口 + 拍 ev_a_land_ledger / cane ====================
  {
    id: 'debate_1966_t4_forestry_tail',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '石潭大队串联跟风代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“赵代表别被他绕晕了！我再替你们揭一桩最硬的实锤——红旗大队至今留着四队七百亩油桐甘蔗坡，年年卖蔗卖桐籽赚现钱，这就是大搞资本主义复辟尾巴、重钱轻粮！今天必须立刻夺权交给造反团砍林改粮！”',
    pressQuestion:
      '“韦尚义，前年霜降公社片区会上咱们刚把四队的账一笔笔核清过！今天当着县中红卫兵同学的面，你把话说实——四队那七百亩喀斯特石缝坡能不能种双季稻？四队的鲜蔗和桐籽是卖进了私人黑市，还是全交给了国家供销社与国营糖坊、换回了粮站奖售粮？”',
    pressResponse:
      '“什么国家计划！你们四队甘蔗和桐籽全是自己留着赚黑钱、连一粒国家奖售粮也没见影，留着那片林坡就是私藏资本主义尾巴！”',
    pressRevealsHint:
      '韦尚义急着表忠心，竟敢当着红卫兵的面睁眼撒弥天大谎，诬称四队林坡“全是赚黑钱、连一粒国家奖售粮也没见影”！快掏出《四队田亩与早晚造分册》或《四队交蔗秤单、桐籽收据与奖售粮清册》当众打他的脸！',
    shoutText: '红章在此！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“什么国家计划！你们四队甘蔗和桐籽全是自己留着赚黑钱、连一粒国家奖售粮也没见影，留着那片林坡就是私藏资本主义尾巴！”',
      highlightPhrase: '全是自己留着赚黑钱、连一粒国家奖售粮也没见影',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦尚义，前年公社片区会你忘干净了？当着赵同学的面讲清楚：四队七百亩喀斯特石缝坡能保住双季稻水吗？我们的鲜蔗桐籽是卖给了私人黑市，还是全交了国营糖坊与供销社？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（脖子一硬，扯大嗓门胡搅）“什么国家计划！你们四队甘蔗和桐籽全是自己留着赚黑钱、连一粒国家奖售粮也没见影，留着那片林坡就是私藏资本主义尾巴！”',
      },
      {
        speaker: 'crowd',
        name: '四队队长蒙庆云与社员',
        text: '（窗外四队几十名社员气得齐声高喊）“韦尚义你瞎了眼！雨夜扛蔗交进国营糖坊、供销社和粮站盖满大红章的回单全压在队部，怎么到你嘴里成了黑钱？！”',
      },
    ],
    crowdChatter: {
      onStart: '韦尚义突然跳出来拿四队蔗林坡开刀，赵卫东立刻精神一振盯向莫有成。',
      onPress: '韦尚义张口污蔑四队“全是赚黑钱、没见一粒奖售粮”，连旁边老会计都气得笑出了声。',
      onHit: '国营糖坊秤单与粮站红章奖售回单啪地甩上桌面，韦尚义脸瞬间成了猪肝色！',
      onMiss: '韦尚义得意洋洋拱手：“拿不出四队地籍和交售奖售实账，今天这尾巴你赖不掉！”',
    },
    validEvidenceIds: ['ev_a_land_ledger', 'cane'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦尚义，睁大眼认认这本《四队田亩与早晚造分册》和《四队交蔗秤单、桐籽收据与奖售粮清册》！四队七百亩全是喀斯特石缝漏水坡，压根蓄不住稻田水，依自治区农林规划专门承种国家统购的甘蔗、油桐与八角！每一斤鲜蔗过的是国营糖坊地磅，每一担桐籽领的是供销社红章收购单，粮站另按实数兑回的奖售干谷回单页页在册！卖回的现款一分没进私囊，全进了集体公积金买抽水机、修电碾！你编出‘赚黑钱’的鬼话挑拨红卫兵小将，居心何在？！”',
      opponentReaction:
        '（韦尚义盯着一摞盖满国营糖坊、供销社和粮站鲜红公章的回单，脸皮涨得通红，尴尬得恨不得钻进地缝）“这……这我……我听人家风传的，没核过你们粮站那本红章回单……”',
      audienceReaction:
        '赵卫东都忍不住皱起眉头斜了韦尚义一眼，显然嫌他递来假情报丢了面子；窗外四队社员爆出一阵痛快的大笑。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出四队田亩分册或交蔗奖售粮清册，光靠嘴硬辩解，谁信你们那七百亩林坡不是资本主义尾巴！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },

  // ==================== 证言 5：恼羞成怒威胁拉去游村批斗夺权 -> 拍 sixteen + 终极 CounterAttack #2 ====================
  {
    id: 'debate_1966_t5_seize_power_threat',
    index: 4,
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader_sweat.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“住口！少拿一堆破账本在这儿耍嘴皮子！革命不是请客吃饭！今天你莫有成要是不在这份交权检讨书上按手印，我们现在就把你架到晒谷场挂牌游村批斗——我看门口那几个民兵敢不敢拦！”',
    pressQuestion:
      '“赵卫东！你进门一口一个按中央《十六条》办事——现在四条指控全被铁账驳倒，竟敢当着全村四百八十户的面扬言动手架人、挂牌游村批斗！你敢不敢把《十六条》第六项那六个大字当众念一遍？！”',
    pressResponse:
      '“哼，你一个被群众贴满大字报的当权派，还敢拿文件教训革命小将？！今天不签交权检讨书，你就别想平平安安走出这间办公室！”',
    pressRevealsHint:
      '他已经彻底理穷词尽、企图用武力威逼交权！立刻把中央《十六条》里“要文斗，不要武斗”六个字狠狠拍到桌面上，镇住全场、绝不退让半步！',
    shoutText: '要文斗不要武斗！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵卫东！你四条指控桩桩被铁账驳倒，恼羞成怒就想动手架人、挂牌游村？你把揣在胸口那份《十六条》第六项的六个字当众念出来！”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（额角汗珠滚落，一把攥住衣领强撑狠劲）“少拿条文教训革命小将！今天不签交权检讨书，你休想安安稳稳走出这扇门！”',
      },
      {
        speaker: 'crowd',
        name: '门外梁福生与全村社员',
        text: '（梁福生一步踏上门槛，院外四百八十户乡亲哗啦围紧院墙，齐声喝道）“不准动老支书一根指头！有理摆理，动粗欺负实干人，咱全村不答应！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“……好，依《十六条》不动粗、不游村！可《十六条》说了，运动要让群众自己教育自己、敞开批评当权派！你莫有成坐在这把支书椅子上九年了，凭什么说贫下中农还信你？我看今天必须把领导权交出来，由我们串联联络站接管大队！”',
      protagonistPrompt:
        '这是决定红旗村命运的终极一击！既绝不能叫民兵动粗把事闹成流血冲突，更绝不能软了骨头交出印把子——敞开大门，让窗外四百八十户贫下中农自己替红旗大队做主！',
      validFollowupEvidenceIds: ['sixteen', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c66_5_militia_arrest',
          label: '“梁福生，带民兵进来把这几个外村学生全捆起来送公社，看他们还敢不敢撒野！”',
          correct: false,
          responseLine:
            '（赵卫东顺势大喊，连梁福生都急忙摇头劝阻）“都瞧见了！走资派调武装镇压红卫兵啦！这下全县都保不住你莫有成！”',
        },
        {
          id: 'c66_5_win',
          label: '“把办公室两扇大门彻底敞开！我莫有成干了九年有没有私心、这枚公章该归谁掌，不靠我自吹、也不靠你几张大字报拍板——请窗外黄阿满伯、莫秀英和四百八十户贫下中农当场作主！”',
          correct: true,
          responseLine:
            '（莫有成双手推开木门，秋日暖阳霎时照满屋堂；门外黄阿满、莫秀英与黑压压数百户贫下中农齐声怒吼“红旗的印把子只托付实干人，谁也抢不走”，赵卫东脸色惨白、彻底失了言语！）',
        },
        {
          id: 'c66_5_yield',
          label: '“既然小将们信不过我，这枚支书印章我今天先交到你手里，省得把全村拖进风波。”',
          correct: false,
          responseLine:
            '（赵卫东眼睛骤亮一把抓过印盒，窗外老贫农黄阿满痛心疾首地长叹一声）“支书，你把咱九年心血拱手交出去了啊……”',
        },
      ],
      finalKnockoutLine:
        '“赵卫东同学，听见门外四百八十户贫下中农的声音了吗？！《十六条》写着‘要文斗，不要武斗’，写着‘抓革命，促生产’，更写着要相信绝大多数群众和基层实干干部！九年来，红旗大队哪一斤粮没过双联秤、哪一分钱没进七本账、哪一家弱户五保饿过肚子？有批评我们敞开大门虚心听，农闲晚间随时欢迎辩论——可想靠几句空口号夺走贫下中农自己选出来的印把子，红旗村上下绝不答应！”',
      opponentBreakdownLine:
        '（赵卫东满头冷汗，望着门口站成铜墙铁壁般的数百名贫下中农与老贫农黄阿满，紧握的拳头终于慢慢垂了下来，低声涩然道）“……账是对得上……群众也全站在你这边……今天这交权书，确实签不下去……”',
      audienceCheer:
        '“莫支书硬气！”“红旗村的账清清白白！”扩建院坝里爆发出雷鸣般的掌声与欢呼声！韦尚义灰溜溜缩在墙角大气不敢出，几名年轻的串联学生也收起火气，满脸复杂地望向满桌摊开的红章老账本。',
    },
    crowdChatter: {
      onStart: '“架到晒谷场游村批斗”一出，门外梁福生瞬间横跨一步挡住门框，气氛一触即发！',
      onPress: '听见“要文斗不要武斗”，院外社员齐声怒喝助威，赵卫东额头顿时冒出一层冷汗。',
      onHit: '办公室大门轰然敞开，四百八十户贫下中农山呼海啸般力挺莫有成，全场一锤定音！',
      onMiss: '赵卫东拍桌冷喝：“少拿无关碎纸吓唬人，敢拦我你就拿出中央《十六条》原文来！”',
    },
    validEvidenceIds: ['sixteen'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵卫东同学，请再看一遍《十六条》第六项白纸黑字——‘要文斗，不要武斗’！有分歧摆事实、讲道理，绝不准动手打人、挂牌游村、威逼私罚！你四条指控全被原账原票驳得明明白白，如今恼羞成怒想靠拳头夺权，不仅是违背中央文件，更是在门外四百八十户贫下中农眼里自失公道！”',
      opponentReaction:
        '（赵卫东被喝得浑身一震，满额汗珠滑落，气势霎时垮了大半）“我……我也没真动手！《十六条》确实写了要文斗……可你们总得给联络站一个交代！”',
      audienceReaction:
        '老贫农黄阿满、妇女队长莫秀英与四队社员紧围在门窗外齐声喊道：“文斗摆理已经辩明白了！红旗大队的班子清白干实事，我们贫下中农全认账！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“现在跟我翻老账本晚了！你要拦着不许批斗，就把中央《十六条》的原文拿出来压我！”',
      authorityLoss: 20,
      riskGain: 12,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

export const DEBATE_1966_RED_GUARD_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '凭铁账稳住班子，敞开大门立“农忙抓生产、农闲搞运动”公约',
    subtitle:
      '据《十六条》、四清结案簿与全村贫下中农公议死守印把子，定下白日抢秋收、晚间欢迎监督辩论的明白规矩。',
    immediateConsequence:
      '赵卫东带队悻悻离村，大队部公章与七本账完好保住，但串联联络站必会在公社和县里记上一笔，往后政治风声仍会步步紧逼。',
    longTermConsequence:
      '全村四百八十户见支书顶住狂风护住了实账与秋收，干群凝聚力骤增，为来年应对春耕批斗风波打下最硬底气。',
    epilogueSummary:
      '莫有成以《十六条》原文、四清红章铁账和窗外四百八十户乡亲的力挺，硬生生顶住了这场逼宫夺权的风暴。霜降日头斜照在糊满大字报的队部泥墙上，次日清晨，镰刀刷刷声照常响彻三千亩金黄稻田。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: 6,
    trustDelta: 12,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '主动向社员代表作书面检查，允串联监督员列席队务换取暂缓夺权',
    subtitle:
      '承认在倾听青年意见与政治学习上存在不足，以书面检讨和邀两名监督员列席队务会议缓冲高压，保住秋收不致大乱。',
    immediateConsequence:
      '赵卫东勉强收起交权通牒、留下一名串联监督员盯梢，大队部暂时避过正面冲突，但班子威信与日常排工难免处处受掣肘。',
    longTermConsequence:
      '莫有成转入“检讨自查”状态，重大决策须多一重应付监督的辛苦，好歹没让公章和七本账落入外人之手。',
    epilogueSummary:
      '为了不让山谷在霜降节口彻底撕裂，莫有成当众交出一份书面检查，允诺串联监督员列席大队议事。风暴暂时压低了半尺，可每回开会桌上多出的那双审视眼睛，提醒着每一个人寒冬才刚刚开始。',
    persuasionRequired: 30,
    quotaAdjustmentRatio: 1.05,
    politicalRiskDelta: -4,
    trustDelta: 2,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'partial_inflate',
    title: '迫于高压交出部分主持权，靠边站写检讨待审查',
    subtitle:
      '面对围攻难以顶住，暂退二线交出日常排工与部分签字权，转入靠边反省写检讨，由造反监督小组插手队务。',
    immediateConsequence:
      '串联红卫兵高呼胜利贴出大红喜报，眼前政治风险骤降，但老实干活的社员士气大跌，队部日常排工和秋收秩序顿时混乱。',
    longTermConsequence:
      '莫有成陷入靠边站处境，四队林坡与生产队账务失去主心骨照护，来年春耕与收成将承受沉重代价。',
    epilogueSummary:
      '莫有成提笔在检讨交接单上签下了名字，缓缓摘下挂了九年的公章袋。走出贴满大字报的队部木门，秋风卷着稻叶打在脸上，窗外几位老贫农低下头，一路无声地散回了各自村庄。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.15,
    politicalRiskDelta: -10,
    trustDelta: -14,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

export function createDebate1966RedGuardSession(): DebateSessionState {
  return {
    id: 'debate_1966_red_guard_office',
    debateKey: 'debate_1966_red_guard_office',
    venueStyle: 'brigade_office_redguard',
    title: '大队部办公室对质：风暴压境与铁账底线',
    dateLabel: '1966年10月24日（霜降）',
    location: '广西壮族自治区·红旗生产大队部办公室',
    stage: 'intro',
    introStep: 0,
    introLines: structuredClone(DEBATE_1966_RED_GUARD_INTRO),
    finalDecisions: structuredClone(DEBATE_1966_RED_GUARD_DECISIONS),
    minBrokenRequired: 3,
    currentTestimonyIndex: 0,
    persuasion: 0,
    authority: 100,
    politicalRiskInMeeting: 0,
    lastFeedback: {
      type: null,
      title: '',
      lines: [],
    },
    selectedDecisionId: null,
    testimonies: structuredClone(DEBATE_1966_RED_GUARD_TESTIMONIES).map((t) => ({
      ...t,
      broken: false,
      pressed: false,
      counterStage: 'none',
    })),
  };
}
