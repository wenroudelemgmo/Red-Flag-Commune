/**
 * 《红旗公社：生产大队》（1957—1983）V12 核心政治剧本库
 *
 * 严格遵循 docs/v12_history_research_dossier.md 史料红线、年代称谓与证据边界：
 * - 1957 称“广西省·红旗乡·红旗高级农业生产合作社”，绝不出现“公社党委”或“大队”
 * - 1958-03-05 起称“广西僮族自治区”，1965-10-12 起称“广西壮族自治区”
 * - 1966 立秋《十六条》传抵时《炮打司令部》原文未点名，不提前摆出 1967 报刊或 1968 决议
 * - 1968《七三布告》不虚构“按派交名单、家属连坐”条款，留出待查下落与现实沉重感
 * - 1971 九一三严守中发 57/60/65/67 号分层传达与 67 号“不登报、不广播、不刷标语”纪律，广西目标为 11 月中旬左右
 * - 1974 冬至不提前搬用 1975-02-22 理论学习材料、1975 宪法或 1975-06 广西学大寨《十条》
 * - 1976 秋粉碎“四人帮”后严守收件核旧案权限，不越权一夜平反十年全案，不翻烧饼株连青年
 * - 1979 春紧扣 3 月 15 日与 3 月 30 日两期《人民日报》交锋，区分包产到组、包产到户与土地私有，不穿越 1981/1982 细则
 *
 * 导出两大模块：
 * 1. V12_LATER_DEBATE_BLUEPRINTS & createV12DebateSession（4 场中后期政治路线干部大会辩论）
 * 2. V12_NIGHT_MASS_DEBATES（5 场夜间晒谷场群众大辩论，含 2 场文革前马列农村实践大辩论）
 */

import type {
  DebateFinalDecision,
  DebateIntroLine,
  DebateSessionState,
  DebateTestimony,
  DialogueBeat,
  EventChoiceEffect,
  GameEvent,
  MeetingVenue,
  Season,
  TimeOfDay,
} from '../engine/types';
import { getSolarTermForYearSeason } from './solarTerms';

// ============================================================================
// 模块 1：中后期四场核心政治干部大会辩论（1968 / 1971 / 1976 / 1979）
// ============================================================================

export type V12DebateKey =
  | 'debate_1968_seven_three'
  | 'debate_1971_lin_biao'
  | 'debate_1976_post_gang'
  | 'debate_1979_reform_road';

export interface V12DebateBlueprint {
  id: V12DebateKey;
  title: string;
  dateLabel: string;
  location: string;
  venueStyle: NonNullable<DebateSessionState['venueStyle']>;
  minBrokenRequired: number;
  introLines: DebateIntroLine[];
  testimonies: DebateTestimony[];
  finalDecisions: DebateFinalDecision[];
}

// ----------------------------------------------------------------------------
// 干部大会 #1：1968年夏 · 《七三布告》与守村护民干部紧急会
// ----------------------------------------------------------------------------

const DEBATE_1968_INTRO: DebateIntroLine[] = [
  {
    speakerName: '赵卫东',
    speakerRole: '县“联指”下乡急调联络人',
    portrait: '/assets/portraits/red_guard_leader.png',
    mood: 'stern',
    text: '（大暑前夜的闷雷滚过山坳，他把一张折皱的油印急信和一张手抄人名纸重重拍在廊下长桌上）“莫有成！七月三日中央《七三布告》已经下来半个月了，全区都在肃清对立面！明天鸡叫前，红旗大队基干民兵连必须挑出三十名壮汉背枪进城听调，再把这张单子上的对立面人员和他们留在村里的亲属统统交出来！”',
  },
  {
    speakerName: '陆明德',
    speakerRole: '公社革筹应急调派代表',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    mood: 'stern',
    text: '（擦着额角热汗，压低嗓音却步步紧逼）“老莫，县城和邻公社这阵子打得凶，西边乡道连夜都在设卡查人。布告里把形势定得极严，强调要服从区革筹领导——公社里几个大队已经表了态，你红旗大队要是不交名册不派民兵，上面问下来我怎么替你圆场？”',
  },
  {
    speakerName: '莫秀英',
    speakerRole: '红旗生产大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    mood: 'stern',
    text: '（紧紧攥着两户社员递来的查人纸条，声音发颤却寸步不让）“单子上写的几个娃儿是去县里挑桐油赶圩失了音讯，家里只剩白发老娘和吃奶娃！你们连他们到底做了什么都说不出个子丑寅卯，凭一张没头没尾的抄纸就要进院捆亲属？！”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长（兼民兵指导）',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'stern',
    text: '（按住腰间铜哨，死死盯着院外黑压压聚拢的乡亲）“有成，民兵连的步枪全锁在队部库房里，钥匙在我身上。咱们练民兵是防土匪、护粮仓、抢水库险段的，绝不能带着乡里娃儿进城朝同胞开枪！更何况眼下大暑将至，早稻黄熟透了，抽走三十条壮汉，三千亩双抢立马垮台！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（把档案袋摊在马灯旁，逐份抚平边角）“《十六条》报载、《农村十条》传达摘录、去年春耕中央来信、三队联名核查簿、四清核账单、双联工账和三户病工复核全在桌头。谁敢拿一张没盖红章的抄纸在红旗村乱抓人，咱们就一字一句把政策底线和实账亮出来！”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（旱烟杆抵在青石台阶上，老眼泛红却亮得惊人）“外头乱成啥样，山里人听得心惊肉跳。可咱红旗村四百八十户是一口锅里熬过荒年的乡亲，今夜门坎守不住，明早全村就得见血！支书，拿稳布告全文和红章账本，替乡亲们顶住！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_1966.png',
    mood: 'stern',
    text: '（伸手将马灯拨亮三分，目光迎上赵卫东与陆明德）“赵同志，陆书记，红旗大队拥护中央《七三布告》止斗安民！可你要调我的民兵进城、要押我村里的老小亲属，光甩一张无章口信和空帽子不行——请把你们的依据一条条摆上桌，咱们照中央明文和本队实账当众对清！”',
  },
];

const DEBATE_1968_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1968_t1_no_armed_raid',
    index: 0,
    speakerName: '赵卫东',
    speakerRole: '县“联指”下乡急调联络人',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“《七三布告》已经定调要坚决打击破坏分子！公社各大队基干民兵连就该立刻带枪进城配合清剿，你莫有成把步枪锁在库房不肯放行，就是抗拒布告、消极怠工！”',
    pressQuestion:
      '“赵同志，你一口一个《七三布告》，请问布告全文到底是怎么写武斗与外地串联的？哪一条授权你拿一张口头急信，把农村生产大队的民兵成连成排调进城里打武斗？！”',
    pressResponse:
      '“布告强调要服从区革筹领导、打击坏人！眼下城里势头紧，调你们三十名基干民兵带枪进城助威清场，大方向对了，哪用逐字去抠什么止斗条文！”',
    pressRevealsHint:
      '赵卫东掐头去尾歪曲中央明文！《七三布告》明令“立即停止武斗、到外地串联人员返回本地”，而档案袋里的《十六条》与《农村十条（草案）》更白纸黑字写死“要文斗，不要武斗”、严禁外人包办调动农村生产队——拍出来当场戳穿他！',
    shoutText: '请看明文！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同志，请把《七三布告》全文背一遍！布告是不是明令立即停止武斗、叫外地串联的人各回本地？哪一条让你拿无章口信调农村基干民兵背枪进城打仗？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（脸色微沉，硬着嗓子拔高音量）“布告要大家服从区革筹打击坏人！进城助威清场大方向对了，谁有工夫跟你抠那两句止斗字眼！”',
      },
      {
        speaker: 'crowd',
        name: '民兵连汉子们',
        text: '（院外几十名青壮民兵齐刷刷往前迈了一步，议论纷纷）“原来布告写的是停止武斗、各回本地！他骗咱背枪进城打派仗，差点叫咱们违了中央布告！”',
      },
    ],
    crowdChatter: {
      onStart: '“抗拒布告”四字压下来，廊下几户民兵家眷瞬间攥紧了衣角。',
      onPress: '听莫有成逐条追问《七三布告》原句，赵卫东下意识把那张无章油印纸往回缩了半寸。',
      onHit: '“要文斗不要武斗、严禁调农兵打派仗！”廊外民兵齐声叫好，梁福生按紧了腰间库房钥匙。',
      onMiss: '赵卫东冷笑拍桌：“讲大政方针就拿出白纸黑字的中央文斗明文，拿旁的单子糊弄谁呢！”',
    },
    validEvidenceIds: ['sixteen', 'ten'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵同志，请看《十六条》第六项与《农村十条》第七项，再对照《七三布告》正文！从六六年到今年七月三日，中央反复铁律就是‘停止武斗、坚持文斗、外地串联者各回本地’，严禁动粗私罚，更绝不允许拿一纸无正规公章的派性口信擅调农村民兵进城厮杀！我们锁紧枪库、守村护粮，恰恰是执行停止武斗；你催着农家娃儿背枪进城趟血水，才是公然违背布告！”',
      opponentReaction:
        '（赵卫东盯着两份中央条文摘录喉结一滚，额头冒出一层油汗）“……止斗和回本地原话是有……可就算民兵先留着，名单上那几个沾边的户头和亲属，你们总得给我交出来！”',
      audienceReaction:
        '院坝里紧绷的乡亲们长长吐出一口气，几名民兵母亲当场抹着眼角直念叨：“多亏支书读得清，娃儿不用背枪进城拼命了！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成，我跟你说的是中央布告和武斗文斗的大原则，你递来一张不相干的账纸顶什么用！”',
      authorityLoss: 18,
      riskGain: 9,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1968_t2_no_family_blacklist',
    index: 1,
    speakerName: '陆明德',
    speakerRole: '公社革筹应急调派代表',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“老莫，退一步讲民兵不调，可上面催着要各村‘对立面与逃难亲属名册’！纸上点到的这七户人家，趁今晚先统统捆送公社收押过筛，省得留隐患！”',
    pressQuestion:
      '“陆书记，我请教两件事：第一，《七三布告》哪一段写着‘每村必须按派别交人名册、凡属另一派及其家属即有罪’？第二，您手里这张手抄名单是谁签发的、盖了哪级公章、每户人家究竟被指认犯了什么实证罪行？”',
    pressResponse:
      '“嗨，名册是县里下来人口头抄转的，哪来得及一一盖章查证据！这节骨眼宁可先按亲属关系一锅端了再慢慢筛，反正沾亲带故谁也脱不了干系！”',
    pressRevealsHint:
      '陆明德亲口露出致命破绽——无章转抄、毫无证据就想搞亲属连坐一锅端！《七三布告》末段明确区分组织与个别人、严厉处置须有证据按规定办；翻出本队《三队联名核查记录》《四清复查结案簿》或《十六条》，把“重证据、反株连”砸上桌面！',
    shoutText: '绝不株连！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“名册虽是口头转抄没盖公章、也没来得及逐条核实罪证，但这节骨眼宁可先按亲属关系一锅端了再慢慢筛，沾亲带故谁也脱不了干系！”',
      highlightPhrase: '宁可先按亲属关系一锅端了再慢慢筛',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，请问《七三布告》哪一条规定每村要交派别黑名单、家属一并顶罪？您这张抄纸谁签的字、哪级盖的章、被点名的老娘和娃儿究竟做了什么违法事？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（被问得一时语塞，擦把汗强压道）“口头转抄哪来得及盖章核证！眼下宁可先按亲属关系一锅端了再慢慢筛，沾亲带故谁也脱不了干系！”',
      },
      {
        speaker: 'crowd',
        name: '妇女队长莫秀英与社员家属',
        text: '（人群顿时炸了锅，一位头发花白的大娘颤声哭喊）“我儿子上月挑桐油出门至今没信儿，老太婆天天在队里拔秧挣工分，凭啥按亲属关系一锅端啊？！”',
      },
    ],
    crowdChatter: {
      onStart: '“七户亲属今晚统统捆送”一出，廊外几户妇孺吓得直往黄阿满和莫秀英身后缩。',
      onPress: '陆明德脱口承认名册没章没证却想“按亲属关系一锅端”，全场义愤瞬间沸腾！',
      onHit: '“区别组织与个别人、重证据不株连！”社员们齐声拍手叫绝，家属泣不成声。',
      onMiss: '陆明德眉头紧锁：“你光靠嘴劝挡不住上面催单，拿出核查规矩和反株连的硬凭据来！”',
    },
    validEvidenceIds: ['pan', 'audit', 'sixteen'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请睁眼看《七三布告》原旨，再看我们档案袋里《三队联名核查记录》与《四清复查结案簿》！布告白纸黑字要求‘区别组织与其中个别人’，对个人作严厉处置必须‘确有证据、按规定办理’，全篇没有半个字叫山村按派别交名单、更没有‘家属连坐’！去年三队宗族诬告案我们尚且逐户核实、不以全族定性，今日岂能凭一张无章抄纸把无辜老小捆走？！”',
      opponentReaction:
        '（陆明德盯着那份按满十八户红指印的核查记录，握纸的手慢慢垂下来，嘴唇微颤）“……是我慌了神说重了话……无章转抄确是拿不出手，布告里也确实没写株连家属这一条……”',
      audienceReaction:
        '廊外几位老人扶着墙长舒一口气，莫秀英把那两张家属查人条郑重收进蓝布兜里：“没罪证、没公章，谁也别想从红旗村带走一个无辜人！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成，我问的是名册核查与连坐定性的规矩，你递这张单子可解不了这七户的围！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1968_t3_work_ledger_not_guilt',
    index: 2,
    speakerName: '赵卫东',
    speakerRole: '县“联指”下乡急调联络人',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“你们说没证据？我刚才翻过三队墙头的出工榜！社员覃四旺从芒种到小暑整整少了十四天工分！无故缺工半个月，铁定是偷偷钻进城里替对立面扛枪武斗去了，凭这本工账就能直接押人！”',
    pressQuestion:
      '“赵同志，工分簿上少了十四天工，只能证明这十四天没在本队记上农活工。请问你找卫生员核过病假单没有？找他邻里核过外出售货误雨滞留没有？凭半页缺工数就能直接定成扛枪武斗？”',
    pressResponse:
      '“少跟我玩文字游戏！兵荒马乱的时候人不见影、工分断档，不是跑去参加对立面还能去干嘛？有这本缺工账就够先押回公社审了！”',
    pressRevealsHint:
      '工账只能证明少记了工，绝不能单凭缺工给活人定政治罪责！拿出《三户饭簿及病工复核》或《同号两联复秤底单》（佐证任何账差均须独立核实、不可瞎扣罪名），狠狠拍醒他！',
    shoutText: '核账辨真！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同志，工分账少记十四天工，只说明这十四天没在本队出勤！你查过卫生员的疟疾病工簿吗？问过同路去县供销社送桐油遭大水阻断渡口的见证人吗？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（冷哼一声指着墙角）“乱哄哄的年景人不在村、工分空着，不是进城参加另一派还能干啥？缺工账就是现成铁证，先抓起来审再说！”',
      },
      {
        speaker: 'crowd',
        name: '老会计覃德全与保管员黄月珍',
        text: '（老会计推紧眼镜急声开口）“荒唐！账本上少工只能查人去哪儿了、病没病，几时轮到拿半页缺工纸直接给人扣武斗死罪的？！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！就算工账单凭自身定不了罪，覃四旺如今人还没回村，他究竟有没有在城里掺和武斗你也不知道！你不让我先押他家里人，难道你敢拿党籍担保他在城里一步没走偏？！”',
      protagonistPrompt:
        '赵卫东反将一军，逼你拿党籍替下落不明者打包票——一旦空口担保，对方立刻就能反咬你“包庇”；一旦认怂交人，无辜家属立遭厄运！该怎么立于不败之地？',
      validFollowupEvidenceIds: ['ten', 'pan'],
      rebuttalChoices: [
        {
          id: 'c68_3_vouch_blind',
          label: '“我拿我莫有成的党籍和全家性命担保！覃四旺绝不可能在城里碰过半根棍棒，出了事全冲我来！”',
          correct: false,
          responseLine:
            '（赵卫东冷笑拍案，陆明德急得直使眼色）“好！话是你亲口说的！人还没找着你就盲目打包票，明摆着是跟对立面串通包庇！”',
        },
        {
          id: 'c68_3_win',
          label: '“我不凭空替谁包庇担保，也绝不容你凭缺工账乱抓家属！大队当场把覃四旺离村日期、缺工天数与家属查人申请双双登记在册，下落待查、凭实据按法定程序办，绝不签无据指证！”',
          correct: true,
          responseLine:
            '（赵卫东张口结舌，想扣“包庇”却根本找不到由头，脸涨得通红）“你……不担保也不交人，把下落待查写进底册……倒叫我拿什么复命！”',
        },
        {
          id: 'c68_3_hand_over_one',
          label: '“既然人确实没回村说不清，那就先把他弟弟送去公社问两天话，总比连累全村强吧。”',
          correct: false,
          responseLine:
            '（莫秀英当场红着眼拦在门前）“弟弟天天在三队挑粪干活，哥哥失联凭啥押弟弟顶缸？开了这个头，明天全村谁敢睡安稳觉！”',
        },
      ],
      finalKnockoutLine:
        '“赵同志，工账写的是出勤，不是判决书！覃四旺为何未归、如今身在何处，我们比你更急着查清下落——大队把出工缺勤单、同路脚夫证词和家属查人申请一并立卷留存，真有违法实据自有法定机关依法查办；在没查明实据前，谁也别想拿半页缺工簿去捆他屋里的老母妻儿！”',
      opponentBreakdownLine:
        '（赵卫东咬着牙把那张抄纸揉出一道死褶，悻悻后退半步）“……立卷待查、不签指证……莫有成，你这张铁嘴算把规矩卡死了……”',
      audienceCheer:
        '廊下社员们齐声长舒一口浊气，覃四旺的老母亲颤巍巍朝莫有成深鞠一躬，黄阿满重重一拍大腿：“既不胡乱担保，也不交无辜乡亲，这才叫铁肩担道义！”',
    },
    crowdChatter: {
      onStart: '赵卫东拿十四天缺工账直接给人扣上“进城扛枪”罪名，三队社员个个气得咬牙。',
      onPress: '听他扬言“缺工账就够抓人审”，老会计覃德全气得算盘珠子啪啪直响。',
      onHit: '“工账只记出勤、下落立卷待查、绝不签无据指证！”全场瞬间安静下来，随即爆出低沉有力的认同声！',
      onMiss: '赵卫东冷哼道：“拿不出病工复核或查账规程，怎么反驳这十四天缺工？”',
    },
    validEvidenceIds: ['ev_c_weigh_slips', 'ev_g_three_households', 'audit'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵同志，请看《三户饭簿及病工复核》与《双联复秤查账规程》！本大队十年规矩清清楚楚：少了一斤谷要查含水折干和漏雨霉损，少了十四天工要查疟疾病假、照护陪工与渡口阻水！工账只能说明覃四旺少记了工，单凭缺工既证明不了他犯了罪、也否定不了他中途遭难。拿半页工分缺勤单就当定罪铁证去捆家属，天下没有这种荒唐办案法！”',
      opponentReaction:
        '（赵卫东脸色铁青，死死盯着病工复核簿却辩驳不出半字，突然眼神一厉准备反咬）“……好！你说缺工定不了罪，那我反问你一句……”',
      audienceReaction:
        '梁春莲在人群里大声佐证：“夏至前后山谷疟疾刚起，好几户壮劳力躺了七八天，拿缺工当罪证那还了得！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，我拿的是工分缺勤账说话，你掏出这份不相干的纸头可洗不掉他的缺工！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1968_t4_double_rush_lifeline',
    index: 3,
    speakerName: '陆明德',
    speakerRole: '公社革筹应急调派代表',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“就算亲属名单先压着待查，公社那边总得见着红旗大队支援的人影！明天一早，先抽三十名基干民兵不带枪去县城路口帮着执勤站岗十天，双抢农活让老少妇孺顶几天也就过去了！”',
    pressQuestion:
      '“陆书记，今天是七月十八，离大暑只剩五天！红旗大队三千亩耕地、一千四百多亩双季稻全压在这十来天抢割早稻、犁耙抢插晚稻、抢守山塘放水上——抽走三十名最能挑担扶犁的青壮汉子走十天，请问落粒发芽、错过立秋插秧期，明年全村两千四百人吃什么？”',
    pressResponse:
      '“嗨，红旗大队劳力底子厚嘛！抽三十个人出去站十天岗算什么大不了的？早稻晚割几天、晚稻晚插几天，绝耽误不了红旗大队一粒粮食！”',
    pressRevealsHint:
      '陆明德竟然说出大暑抽走三十条壮劳力“绝耽误不了红旗大队一粒粮食”这种外行硬话！《四队田亩与早晚造分册》《渠头到渠尾走水与气温记》和《中央春耕来信》全是硬邦邦的桂北双抢农时铁账——立刻亮出来！',
    shoutText: '农时如火！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“红旗大队劳力底子厚，大暑前后抽走三十名青壮出去站十天岗，早稻晚割几日、晚稻迟插几日，绝耽误不了红旗大队一粒粮食！”',
      highlightPhrase: '绝耽误不了红旗大队一粒粮食',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，再过五天就是大暑！咱桂北双抢抢的是立秋前插完晚稻、避开九月底寒露风！抽走三十条最壮的挑谷扶犁好汉离村十天，山谷早稻落粒、二队渠尾误水谁扛得起？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（挥着手急于交差）“红旗大队劳力底子厚，抽三十个青壮去站十天岗，晚割几日迟插几日，绝耽误不了红旗大队一粒粮食！”',
      },
      {
        speaker: 'crowd',
        name: '各生产队长',
        text: '（一队韦树根、二队陆桂兰齐声急喊）“大暑误十天，立秋插不下秧，九月寒露风一吹全变瘪谷！陆书记您忘了五九年迟插减产的惨教训啦？”',
      },
    ],
    crowdChatter: {
      onStart: '“抽三十名青壮去县城路口站岗十天”一说出口，各生产队长脸色唰地全白了。',
      onPress: '听陆明德硬撑“绝耽误不了一粒粮食”，满院庄稼人忍不住齐声倒吸凉气。',
      onHit: '田亩分册与寒露风气温记齐齐拍上桌面，陆明德彻底没了反驳的底气！',
      onMiss: '陆明德摇头摆手：“拿不出田亩双抢账和气温走水实录，光喊农忙交不了差！”',
    },
    validEvidenceIds: ['ev_a_land_ledger', 'ev_f_canal_flow', 'plow'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请看《四队田亩与早晚造分册》与《渠头到渠尾走水与气温记》！一队河谷六百亩、二队缓坡八百亩的双季稻全指望大暑到立秋这十来天抢割、抢耙、抢插，多拖五天插下晚稻，九月下旬寒露风一来日均温跌破二十二度，扬花授粉全毁、千亩稻田尽成空壳！中央早有明训‘抓革命，促生产’，把三十名主力抽离双抢去城口卷进派系是非，耽误的不是一粒粮，是全村两千四百人明年的活命饭！”',
      opponentReaction:
        '（陆明德低头看着气温曲线和双季稻农时表，长叹一声松了肩膀）“……大暑误了立秋秧，寒露风一来真要毁半季收成……县里要公粮的时候，可没人管你当年去哪儿站过岗……”',
      audienceReaction:
        '各队队长和社员们频频点头，二队队长陆桂兰朗声道：“支书算得一分不差！咱们守在田头把公粮口粮抢到手，比啥空架子都顶事！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“老莫，口说双抢误不得没凭据，把你们田亩、走水农时或抓生产的中央明文摆出来！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1968_t5_guard_village_bottomline',
    index: 4,
    speakerName: '赵卫东',
    speakerRole: '县“联指”下乡急调联络人',
    portraitDefault: '/assets/portraits/red_guard_leader.png',
    portraitPressed: '/assets/portraits/red_guard_leader.png',
    portraitBroken: '/assets/portraits/red_guard_leader_sweat.png',
    statement:
      '“说破天我也不跟你扯庄稼账！全县各乡风声都这么紧，今天你们红旗大队一不派民兵进城、二不交亲属名单、三不签表态抓人单，回去我照实上报你莫有成消极抗命、动摇军心，到时候谁也保不住你！”',
    pressQuestion:
      '“赵同志，请问你是怕全村不守纪律，还是怕拿不回一张顺你心意的抓人单？我们四百八十户要守的是《七三布告》停止武斗、保障生产和人民生命财产安全的根本底线——连老弱病残和五保户的活路都要掀翻，这叫哪门子革命秩序？”',
    pressResponse:
      '“哼，秩序是靠铁腕立出来的！你守着这几本老皇历和民生账本不肯交投名状，出了政治责任你莫有成担得起吗？！”',
    pressRevealsHint:
      '赵卫东理屈词穷，只剩最后一句政治恐吓！把《三户饭簿及病工复核》《农业六十条》《农村十条》或《中央春耕来信》拍上桌，堂堂正正亮出红旗大队守村护民的铁骨底线！',
    shoutText: '守村护民！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵同志，红旗大队拥护停止武斗、严守粮仓水库、逐户登记待查失联人员，哪一条违抗了中央布告？你非要逼着山村交无辜乡亲、派娃儿背枪进城，究竟是谁在破坏农村秩序？”',
      },
      {
        speaker: 'opponent',
        name: '赵卫东',
        text: '（面色涨红，抓起桌角纸张嘶声威胁）“少拿民生老账当挡箭牌！今天你不交投名状不签抓人单，政治责任你莫有成担得起吗？！”',
      },
      {
        speaker: 'crowd',
        name: '全村社员与梁福生',
        text: '（院坝里四百八十户代表齐刷刷往前拥了一步，梁福生沉声喝道）“红旗村的责任，大队班子和全村两千四百人一块儿担！不害无辜人、不进城打武斗，天塌下来我们顶着！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“好啊！好一个‘一块儿担’！你们大队既然自称执行《七三布告》，那空口无凭——要是真有外地武装流窜进山谷抢粮抢枪，或者公社追究你们为何不听急调，你莫有成拿什么书据向上交代？！”',
      protagonistPrompt:
        '最后关头，既要堵死他诬告红旗大队“抗拒布告”的借口，又要给全村留住滴水不漏的合法护身符！怎么当场立下铁证？',
      validFollowupEvidenceIds: ['sixteen', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c68_5_burn_notice',
          label: '“把你这张无章急信当场烧了！以后县里公社来什么文件，红旗村一概闭门不接！”',
          correct: false,
          responseLine:
            '（赵卫东大喜过望，陆明德脸色大变）“大伙儿听见了吧！他公然扬言闭门抗拒上级文件，这回可是铁板钉钉的反抗布告！”',
        },
        {
          id: 'c68_5_secret_bribe',
          label: '“不如我们大队悄悄凑两千斤稻谷送去给你们联络站当伙食费，求你们高抬贵手别来催人了。”',
          correct: false,
          responseLine:
            '（黄月珍和覃德全同时变色）“私动集体粮送人情既犯大忌，胃口一喂大下回还要得更凶！”',
        },
        {
          id: 'c68_5_win',
          label: '“当场写一份红旗大队党支部与民兵连联署正式书面报告报公社革筹：明载遵照《七三布告》坚决停止武斗、民兵连就地值守护库护双抢、严防任何派系入村抢粮夺枪、失联人员登记待依法核查——盖上红章一式两份，你带走一份，我们留存一份！”',
          correct: true,
          responseLine:
            '（陆明德眼睛一亮连连点头，赵卫东盯着那份有理有据有红章的正式方案，彻底哑口无言）“……既写了拥护布告止斗护仓，又写清了失联待查……这报告送上去，谁也挑不出刺……”',
        },
      ],
      finalKnockoutLine:
        '“赵同志，陆书记！红旗大队的民兵枪支一枝不丢、一弹不发，就地守护水库、粮仓与四百八十户人命；双抢三千亩稻田一亩不误；几户失联乡亲的下落记明收件、交由正规机关依法核查，无据指证一个字不签！这份盖了红章的书面报告你尽管带回县社——只要还有一口气，红旗村绝不流无辜乡亲的一滴血！”',
      opponentBreakdownLine:
        '（赵卫东死死抿紧嘴唇，接过那份盖满鲜红公章的正式报告塞进挎包，不敢再看廊下上百双沉静的眼睛，转身匆匆消失在夜色山道里）“……话我带到了，报告我照转……你们自己好自为之……”',
      audienceCheer:
        '山谷夜风骤然一轻，没有欢呼锣鼓，只有四百八十户乡亲默默围拢过来。梁福生重重拍了拍莫有成的肩膀，莫秀英轻声道：“失联的几个娃儿往后咱一家家接着打听，今夜，村里两千四百条人命算是保住了。”',
    },
    crowdChatter: {
      onStart: '赵卫东甩出“上报抗命”的最后恐吓，廊下马灯火苗被夜风吹得剧烈摇晃。',
      onPress: '梁福生和四百八十户社员挺身站在支书身后，满院静得只听见山风与喘息声。',
      onHit: '一份盖满鲜红公章的“止斗护村、依法待查”书面报告拍在桌上，赵卫东彻底无计可施！',
      onMiss: '赵卫东冷笑摇头：“拿不出护民守村的正经规章和民情实底，空口白话谁听你的！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'sixty', 'ten', 'plow'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵同志，看看《三户饭簿及病工复核》《农业六十条》与《农村十条》！这四百八十户里有三十位无依无靠的五保老人，有百十户靠双抢续命的弱劳力人家。停止武斗、严禁无据抓人、保住人命与农时，就是对中央《七三布告》最实在的贯彻！红旗大队盖章立据守村护仓、对失联者留档待查而不签无据黑名单，这笔担当我们全支部扛得起！”',
      opponentReaction:
        '（赵卫东脸色由青转白，仍不死心般冷冷盯着莫有成）“……哼，好听的话谁都会讲，空口无凭你拿什么向公社和县里交代？！”',
      audienceReaction:
        '陆明德缓缓站起身，望向院里紧紧挨在一起的乡亲们，轻声插话：“有成，只要你们肯盖章出正式书面汇报保住粮仓不出事、双抢不减产，公社那边我去替你们把报告递上去。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出农村政策底线和本村老弱民情账，凭什么顶回县里的紧急调令！”',
      authorityLoss: 18,
      riskGain: 9,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1968_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '盖章立据守村护民：拒派民兵进城、不签无据黑名单',
    subtitle: '以正式书面报告报公社备案，民兵连就地值守护库护双抢，失联乡亲登记待查而不押送家属。',
    immediateConsequence: '赵卫东拿着盖章报告空手离村，陆明德勉强带回公社周旋；全村免于卷入城中武斗血火，大暑双抢准时开镰。',
    longTermConsequence: '虽仍有几户外出失联亲属下落尚待日后多方寻访，且公社对红旗大队颇有微词，但全村守住了不杀一人、不误双抢的生死底线。',
    epilogueSummary:
      '一九六八年大暑前夜的闷雷最终没有劈进红旗山谷。莫有成以《七三布告》止斗原旨与本队实账顶住了无章调兵与亲属连坐风暴；那一夜没有欢呼，只有几户失联家属在灯下攥紧待查收条的泪眼，和次日清晨三千亩田埂上准时响起的镰刀声。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: 6,
    trustDelta: 10,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '折中派十名徒手民兵赴公社路口执勤，压下亲属名单待查',
    subtitle: '为免公社点名追究，抽十名民兵不带枪赴乡道站岗一周应付催调，同时坚持把亲属黑名单压在队里不交人。',
    immediateConsequence: '公社催调压力暂缓，亲属名单总算未交出，但被抽走的十户人家彻夜提心吊胆，双抢劳力也陡然吃紧。',
    longTermConsequence: '虽未酿成流血大祸，但乡亲们对无章口信仍心有余悸，早稻抢收进度被拖慢了数日。',
    epilogueSummary:
      '次日清晨，十名没背枪的基干民兵揣着干粮沉默地走出了山谷。亲属名单最终留在了大队部抽屉里，可双抢田埂上的气氛沉闷了许多，直到十天后那十条汉子平安归村，全村悬着的心才算落了半截。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.02,
    politicalRiskDelta: -2,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
];

// ----------------------------------------------------------------------------
// 干部大会 #2：1971年秋 · 九一三文件逐级传达与“批林整风”干部会
// ----------------------------------------------------------------------------

const DEBATE_1971_INTRO: DebateIntroLine[] = [
  {
    speakerName: '韦尚义',
    speakerRole: '公社“批林整风”巡查宣讲代表',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '（十一月初的寒风卷过夜校门廊，他把一叠白纸标语样本拍在桌上）“莫支书，十月二十四日中发六十七号文件已经扩大传达到农村贫下中农了，自治区十月二十九日也发了通知要求十一月中旬左右宣讲完！我建议红旗大队今晚就把文件搬上村口高音喇叭向全山谷广播，大路边刷满大标语，再连开半个月批林大会，狠挖村里的‘林彪代理人’！”',
  },
  {
    speakerName: '周振华',
    speakerRole: '县委“批林整风”驻片督导员',
    portrait: '/assets/portraits/zhou_workteam_stern.png',
    mood: 'stern',
    text: '（合上笔记本，神色凝重而审慎）“莫有成同志，九一三事件震动极大，社员听完传达之后震惊、沉默甚至私下犯嘀咕都是实情。今天开这场干部会，一是要把中发五十七、六十、六十五、六十七号逐级传达的纪律守死，二是要把‘批林整风’落到实处——你们红旗大队成天钻水电修农机，到底怎么肃清林彪的空头政治流毒，得摆出实在章程！”',
  },
  {
    speakerName: '陈文静',
    speakerRole: '下乡知青（夜校教员）',
    portrait: '/assets/portraits/chen_zhiqing.png',
    mood: 'sweat',
    text: '（手里捧着一本早年公社统一配发的旧学习小册子，声音发轻）“支书，刚才韦代表进夜校一翻抽屉，说我箱子里还留着往年要求背诵的旧书就是‘思想有问题’……可这些书当年都是按通知人手一册发下来的，我哪敢擅自撕烧啊……”',
  },
  {
    speakerName: '覃国兴',
    speakerRole: '红旗大队农机修配厂负责人',
    portrait: '/assets/portraits/qin_guoxing.png',
    mood: 'stern',
    text: '（手里还沾着柴油味，凑到莫有成身旁低声道）“支书，咱们老队长潘寿山听完第一场传达后整整两天没敢跟邻队熟人说一句话；二队还有几户家里有病人昨晚没赶上分片会，韦尚义转头就要给人扣帽子！更要命的是晚稻正抢收、甘蔗等着砍榨，真停工开十五天长会，全村吃什么？”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'neutral',
    text: '“九月十八号五十七号先传高层、九月底六十号传地师、十月初六十五号传到咱们支部书记、十月二十四六十七号才扩大到规定群众范围——中央步步严谨，就是怕乱了阵脚！怎么到了韦尚义嘴里，反倒要拿高音喇叭满山乱嚷嚷？”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（慢慢磕去旱烟灰，神色沉静）“那位喊‘顶峰’最响的人自己坐飞机跑了，乡亲们心里冷半截是真话。这回要是还拿假大空长会和抓冤枉人来折腾庄稼人，那不又走了林彪的老歪道吗？”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_1966.png',
    mood: 'neutral',
    text: '（拍了拍桌上码放整齐的分片签到簿、田亩分册与水利农机台账）“周督导员，韦代表，红旗大队坚决拥护中央批林整风！可传达有传达的铁纪，肃清流毒有肃清的实法——咱们把每条主张放上桌面，照六十七号规定与红旗大队的农时实账，一项项辩明白！”',
  },
];

const DEBATE_1971_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1971_t1_doc67_discipline',
    index: 0,
    speakerName: '韦尚义',
    speakerRole: '公社“批林整风”巡查宣讲代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“广西区里催着十一月中旬左右完成宣讲，你们红旗大队分什么场次错峰传达，慢吞吞的！干脆今晚接上高音喇叭朝全山谷大声念一遍六十七号文件，大路墙上再刷满大标语，一晚上全村就传达完了！”',
    pressQuestion:
      '“韦代表，请你想清楚再说话！中发六十七号文件白纸黑字定的保密纪律和受众范围是什么？不登报、不广播、不刷墙上标语，而且有明确排除对象——你搬上高音喇叭满山广播、大路刷标语，是想替谁泄密？！”',
    pressResponse:
      '“嗨，全村早晚都得知道嘛！借个高音喇叭省得大家摸黑走山路、省得大队长老潘连私下都不敢跟听过的人说话，赶个早报功有什么不好！”',
    pressRevealsHint:
      '韦尚义竟然连中发67号“不登报、不广播、不得用墙上标语公开、按规定受众分场传达”的铁纪都敢违背，还把广西兼顾农忙的错峰安排当成拖拉！拿出《三户民情名册》《四队田亩分册》或《走水与气温记》，把受众分场、允许听过人群内部讨论与农忙错峰三件事一次拍透！',
    shoutText: '严守密纪！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦代表，中发五十七号到六十五号层层保密，到了十月二十四日六十七号文件虽扩大到贫下中农和中农，可文件明文规定哪三条不准做？你敢搬上村口高音喇叭广播、大路刷标语？！”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（挥着标语稿纸不以为然）“早晚都要宣讲完，接个喇叭省事省力、趁早向公社报功！连你们老队长听过传达都不敢跟旁人吭声，不放开喇叭怎么造声势？”',
      },
      {
        speaker: 'crowd',
        name: '大队长梁福生与周督导员',
        text: '（周振华眉头一皱，梁福生连忙插话）“老潘不敢乱说是不晓得听过的群众内部能讨论、对外不能传！韦尚义叫上高音喇叭刷标语，那是公然违犯六十七号保密纪律！”',
      },
    ],
    crowdChatter: {
      onStart: '听见要把中央密件搬上露天高音喇叭广播，周振华的眉头瞬间拧成了一个疙瘩。',
      onPress: '莫有成一口气点破从57号到67号的分层红线，台下党员们齐齐点头。',
      onHit: '“不登报、不广播、不刷标语，按受众分片错峰宣讲！”周振华郑重在笔记本上画了勾！',
      onMiss: '韦尚义仰头冷笑：“拿不出分户受众或农忙排班的实据，别怪我催你赶进度！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'ev_a_land_ledger', 'ev_f_canal_flow'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦代表，请看本队《分户民情底册》与《农时田亩分册》，对照中发六十七号与自治区十月二十九日通知！中央明文定死：扩大传达只面向规定群众范围，严禁登报、严禁广播、严禁上墙刷标语，可在听过传达的人群内部实事求是讨论，既纠正不敢在内部开口的顾虑，更绝不准拿高音喇叭满山泄密！自治区更专门顾及秋收农忙，要求十一月中旬左右分片稳妥完成——你图省事刷标语上喇叭，才是砸了中央纪律！”',
      opponentReaction:
        '（周振华冷冷瞥了韦尚义一眼，韦尚义顿时缩了脖子，慌忙把标语稿纸折进兜里）“……我、我一时糊涂忘了不广播不刷标语那条……那按户分场就分场吧……”',
      audienceReaction:
        '周振华沉声肯定：“莫有成同志传达纪律吃得准！不广播、不刷标语、听过的群众内部可以讨论、按广西通知兼顾农忙在十一月中旬左右稳妥分片讲完，这才合章法。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“光嘴上说分片错峰，把你们按户排班和农忙安排的实据摊出来再谈！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1971_t2_no_witchhunt',
    index: 1,
    speakerName: '韦尚义',
    speakerRole: '公社“批林整风”巡查宣讲代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“纪律归纪律，可‘批林整风’不能光念文件不抓人！你们夜校教员陈文静抽屉里还留着早年印有林彪序言的旧书，二队又有三户昨晚没赶来听第一场传达——这不明摆着村里藏着‘林彪代理人’么？！”',
    pressQuestion:
      '“韦代表，这话说得太吓人了！陈文静桌里那本小册子是前几年哪一级统一印发的？九月十八日中发五十七号还曾嘱咐保密期内原有画像读物不得擅动！至于二队那三户昨晚没来，你问过他们是家里有病号陪护，还是排在今晚第二场吗？”',
    pressResponse:
      '“管它当年是谁统一印发的书、管他昨晚是不是照顾病人还是看水！没把旧书烧光又缺席昨晚头一场会，就先按隐蔽同党挂牌查办，宁抓错三个不放跑一个！”',
    pressRevealsHint:
      '韦尚义要把全村当年照官方要求领过书、或者因病工轮值未到场的普通社员打成“林彪代理人”！拿出《技术班点名册》或《三户饭簿及病工复核》，戳破他搞扩大化抓替罪羊的荒唐！',
    shoutText: '严防扩大！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“管它当年是谁统一印发的旧读物、管他昨晚是不是照看病号守渠！没把旧纸烧光又缺席头场会，就先按隐蔽同党挂牌查办！”',
      highlightPhrase: '没把旧纸烧光又缺席头场会，就先按隐蔽同党挂牌查办',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦代表，那本旧读物当年是上面统一配发、要求人手一册的！你反问教员为什么留着，请问半个月前没传达六十七号时谁敢私自销毁？二队昨晚未到的社员，你翻过病工陪护簿和农忙轮值表吗？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（恼羞成怒拍案大叫）“管它当年是谁发的书、管他是不是照看病号！没把旧纸烧光又缺席头场会，就先按隐蔽同党挂牌查办！”',
      },
      {
        speaker: 'crowd',
        name: '知青陈文静与二队社员',
        text: '（陈文静眼眶发红却脊背笔直，台下哗然）“书是当年按要求发的，昨天二队李婶娃儿高烧请了假排在第二场！凭这个就抓‘代理人’，那全公社每家柜子里谁没两本旧书？！”',
      },
    ],
    crowdChatter: {
      onStart: '“村里藏着林彪代理人”一出口，夜校里几十名教员和曾读过旧书的社员脸色全变了。',
      onPress: '韦尚义竟叫嚷把留有官方旧书和请病假未到者挂牌查办，连周振华都沉下了脸！',
      onHit: '“旧书按规上交回收，病假轮值有簿可查，绝不搞扩大化抓好人！”全场顿时响起热烈掌声！',
      onMiss: '韦尚义歪着嘴冷笑：“拿不出考勤名册和病工轮值实账，少替他们打掩护！”',
    },
    validEvidenceIds: ['tech', 'ev_g_three_households', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦代表，请核看《技术班与知青点名册》及《三户饭簿病工复核》！陈文静和社员柜里的旧读物是往年按统一安排配发的，如今传达已到，按规程统一收缴处理便是，怎能反过来给老实人定罪？二队缺席头场的三户，两户是卫生员签过字的病患陪护、一户是排在今晚第二场补听的守渠员，清清楚楚记在轮值簿上！把留存旧书、听过昔日宣传或因病缺席当成政治罪证乱抓‘林彪代理人’，那是自己把水搅浑！”',
      opponentReaction:
        '（韦尚义脸色一阵白一阵红，看见周振华冷眼望过来，急忙赔笑收声）“……咳，按规统一收书、查过轮值簿就行……我这不是防着坏人钻空子嘛……”',
      audienceReaction:
        '陈文静松开紧紧攥着的书角，轻轻舒了口气；台下几个曾背过旧语录的后生不再低着头躲闪，目光重新亮了起来。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“没凭没据替缺席的人和藏旧书的人开脱，拿点名册和病工轮值实录来说话！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1971_t3_real_work_vs_empty_politics',
    index: 2,
    speakerName: '周振华',
    speakerRole: '县委“批林整风”驻片督导员',
    portraitDefault: '/assets/portraits/zhou_workteam_stern.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam_nod.png',
    statement:
      '“莫有成同志，不乱抓人、严守密纪这两条我赞成。可我也要严肃问一句：红旗大队这几年一门心思修石渠、装水轮机、办修配厂，会不会借‘抓生产’冷落了思想整风？你们拿什么证明自己是在实打实肃清林彪的空头政治流毒？”',
    pressQuestion:
      '“周督导员，请问林彪那一套最祸害基层的是什么？恰恰是脱离实际、只喊‘政治可以冲击一切’的空头政治！红旗大队每一尺石渠、每一盏水电灯、每一张修配工单，都是顶着空口号一锤一凿干出来的——难道批空头政治，反倒要停了实干去比谁口号响吗？”',
    pressResponse:
      '“道理不错，但县委要看的是硬事实：你们的水利农机究竟是真顶用、真增产，还是摆给上面看的空花架子？另外，听完九一三传达后不少干部群众心里发空、不愿再开学习会，这股思想疙瘩怎么解？”',
    pressRevealsHint:
      '周督导员问在点子上了！用《渠头到渠尾走水记》（或已建成的《小水电试机记录》《青石渡槽验收》《修配厂工单》）证明红旗大队半点不搞假大空花架子，再迎接他的深度追问！',
    shoutText: '实绩为证！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“周督导员，林彪流毒最伤庄稼人心的，正是‘空头政治可以冲击一切’、拿假话压实活！咱红旗大队不吹牛皮不放空炮，每一笔水利和修配账都经得起实地量水试机！”',
      },
      {
        speaker: 'opponent',
        name: '周振华',
        text: '（扶了扶眼镜，目光锐利）“是不是真顶用、不是花架子，把实测账本摆给我看！另外，大伙儿听完九一三震惊之后对政治学习生了迟疑，你怎么把实事求是的风气重新树起来？”',
      },
      {
        speaker: 'crowd',
        name: '农机厂覃国兴与老贫农黄阿满',
        text: '（覃国兴举起厚厚的验收本，黄阿满点头道）“咱队里连枯水季电碾让水灌溉的实测数都记着，一点虚头巴脑没有！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“水利农机实绩我认了！可我刚在晒场边听见几个老社员悄悄嘀咕：‘连书上印的接班人都能坐飞机叛逃，往后开会听报告还能信谁？’面对大伙儿的震惊、沉默和迟疑，你莫有成既不准强压表态，又怎么把大队班子和乡亲们的精气神聚回来？”',
      protagonistPrompt:
        '周督导员抛出了九一三之后最真实、最沉重的人心之问！硬逼表态只会加剧反感，放任不管又会涣散队伍——什么话才能真正落进桂北农民心里？',
      validFollowupEvidenceIds: ['ev_a_land_ledger', 'cane'],
      rebuttalChoices: [
        {
          id: 'c71_3_force_oath',
          label: '“立刻发下统一表态稿，要求全村四百八十户明天上午人人上台高喊口号、写保证书，谁沉默就扣谁工分！”',
          correct: false,
          responseLine:
            '（周振华连连摇头，黄阿满沉下脸）“逼着沉默的乡亲背假话、用扣工分压人表态，这不正是刚刚批判过的空头政治老一套吗！”',
        },
        {
          id: 'c71_3_win',
          label: '“允许大家心里先缓一缓、在分片小会上把困惑讲实话！不逼人写假表态，干脆借‘批林整风’把过去那些误农时的虚浮形式全砍掉——往后红旗大队说话只认三条：田里打出的干谷、渠里流到尾的水、墙上分文不差的七本账！”',
          correct: true,
          responseLine:
            '（周振华盯着莫有成良久，眼底严厉化作深深的敬佩，缓缓合笔点头）“……允许人震惊沉默，靠砍虚浮、晒干谷、亮实账重新赢回信服……莫有成，你这话说到庄稼人心坎里了！”',
        },
        {
          id: 'c71_3_cancel_all_meetings',
          label: '“干脆以后大队部再也不开任何学习会和传达会了，上面发什么文件锁进抽屉里，大伙儿闷头种田就行！”',
          correct: false,
          responseLine:
            '（周振华脸色一肃）“取消党组织正常传达和实事求是的学习，那还叫什么农村党支部？走到另一个极端一样不行！”',
        },
      ],
      finalKnockoutLine:
        '“周督导员，老百姓眼睛雪亮，寒心寒的是假大空两面派，从没寒过修水渠、打粮食、办实事的心！我们不逼沉默的老农喊虚口号，而是分片讲清中央通报、立规矩砍掉空洞长会，把‘批林整风’的劲头全拧到保晚稻、护水渠、精修农机上来——干出真成绩，人心自然重新热起来！”',
      opponentBreakdownLine:
        '（周振华郑重颔首，在调研本上重重写下一行评语）“……不回避震惊、不逼写假表态，拿实干治空头政治。这一条，我回县委原原本本替红旗大队反映！”',
      audienceCheer:
        '夜校里先前低头沉默的老队长潘寿山缓缓抬起头，朝莫有成重重点了下脑袋；人群里爆发出一阵沉实而真挚的掌声。',
    },
    crowdChatter: {
      onStart: '周督导员直问“怎样治空头政治、怎么安抚震惊迟疑的人心”，全场屏息静听。',
      onPress: '听见要把水利农机实绩和人心迟疑一并摆上桌，覃国兴与黄阿满精神一振。',
      onHit: '“砍虚浮形式，只认干谷、活水与明白账！”周督导员点头记下，全场掌声厚重而真挚！',
      onMiss: '周振华摇头：“讲实干治空头政治，得拿出走水、水电、渡槽或修配厂的实测底账来！”',
    },
    validEvidenceIds: ['ev_f_canal_flow', 'hydro', 'arch', 'repair'],
    rebuttalDialogue: {
      protagonistLine:
        '“周督导员，请验看《渠头到渠尾走水记》及本大队水利农机实测验收底账！每一段渠尾实到水量、每一回检修台时和枯水错峰安排全都记清实数、半点不吹虚产。林彪集团搞的是架空生产的空头政治，红旗大队一锤一凿治水修机、从不放空卫星，恰恰就是跟假大空对着干的真整风！”',
      opponentReaction:
        '（周振华细细翻看实测底账，神色缓和了大半，却仍抬眼抛出一道更深的难题）“……实绩确是硬的。可我再问你一句心里话……”',
      audienceReaction:
        '覃国兴轻声对身旁的陈文静笑道：“周督导员是懂行的人，真账摆上去他一眼就认！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，要证明你们不是空花架子，得拿水利走水、水电渡槽或修配实测底账说话！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1971_t4_protect_autumn_harvest',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '公社“批林整风”巡查宣讲代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“就算你们水电修配干得不赖，这半个月也必须把生产往后挪！从明天立冬前夕起，全大队停收晚稻、停砍四队甘蔗，全天候开足十五天批林批判大会，每人凑够三张大批判稿才准下地！”',
    pressQuestion:
      '“韦代表，十月二十八日自治区党委讨论六十七号文件时，专门指出要顾及农村秋收农忙！眼下十一月六日正是霜降过后的晚稻抢收扫尾与四队甘蔗开砍榨期——停工半个月，烂在地里的晚稻和错过糖厂榨期的甘蔗，你来赔还是公社来赔？”',
    pressResponse:
      '“区里虽顺嘴提了句农忙，可政治学习压倒一切！晚稻和甘蔗晚半月收割照样粒粒满仓，少拿农忙当借口推三阻四！”',
    pressRevealsHint:
      '韦尚义居然大言不惭说立冬停工半月“晚稻和甘蔗晚半月收割照样粒粒满仓”！拍出《四队田亩与早晚造分册》《四队交蔗秤单清册》或《走水与气温记》，教教他桂北晚秋节气不等人！',
    shoutText: '立冬不等！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“区里虽提过农忙，可全天开足十五天批判会最要紧！晚稻和甘蔗晚半月收割照样粒粒满仓，少拿农时当借口！”',
      highlightPhrase: '晚稻和甘蔗晚半月收割照样粒粒满仓',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦代表，自治区十月二十八日会议明文顾及农村农忙，才定出十一月中旬左右分片稳妥宣讲！十一月初晚稻已熟透、甘蔗糖厂马上开榨，停工半个月烂谷掉糖谁担责？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（一挥袖子满不在乎）“政治学习压倒一切！晚稻和甘蔗晚半月收割照样粒粒满仓，少拿农时推三阻四！”',
      },
      {
        speaker: 'crowd',
        name: '四队队长蒙庆云与一队韦树根',
        text: '（四队蒙庆云急得站起身喊道）“甘蔗过霜掉糖分、糖厂接货期一过烂在坡上！熟晚稻遇一场秋风冷雨全趴泥里发芽，他说得倒轻巧！”',
      },
    ],
    crowdChatter: {
      onStart: '“停工十五天全天写批判稿”一落地，满屋各生产队长齐齐变了脸色。',
      onPress: '听韦尚义吹牛说“晚收半月照样粒粒满仓”，会场里顿时响起一片嗤笑与叹息。',
      onHit: '田亩分册与糖厂接货期清册一拍上桌，韦尚义彻底涨红了老脸！',
      onMiss: '韦尚义冷哼：“没见着田亩和糖厂榨期实账，别拿农忙搪塞我！”',
    },
    validEvidenceIds: ['ev_a_land_ledger', 'cane', 'ev_f_canal_flow'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦代表，睁眼看看《四队田亩与早晚造分册》《四队交蔗与糖厂接货清册》和《气温记》！眼下立冬将至，一至三队晚熟晚稻穗头低垂，再耽误半月遇一场冷风冷雨就要大面积落粒倒伏；四队七百亩鲜甘蔗更卡着糖厂开榨接货期，误期一旬糖分大跌、奖售粮全悬！自治区十月二十八日特意叮嘱照顾农村农忙，正是叫咱们白天抢收归仓、夜间分片宣讲——停工半月凑废纸，那是拿全村饭碗和国家粮糖开玩笑！”',
      opponentReaction:
        '（韦尚义盯着糖厂接货期红章回单哑口无言，尴尬地摸着后颈退回座位）“……糖厂接货期倒确实误不得……那、那就白天抢收、晚上分片讲吧……”',
      audienceReaction:
        '四队队长蒙庆云重重吁出一口气，周振华亦点头插话：“农忙误不得！白天抢收晚稻甘蔗、晚间按规定受众分片宣讲，十一月中旬前稳妥收口，两不耽误！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出田亩农时、气温记或糖厂交蔗接货单，口说晚收半月会减产谁信你！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1971_t5_report_to_county',
    index: 4,
    speakerName: '周振华',
    speakerRole: '县委“批林整风”驻片督导员',
    portraitDefault: '/assets/portraits/zhou_workteam_stern.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam_nod.png',
    statement:
      '“好，不广播、不抓替罪羊、白天抢收、晚上分片讲，我都记下了。最后一道关：回县委汇总结算‘批林整风’成效，石潭大队已经报上去一厚摞批判稿和几条深挖线索，你们红旗大队交不出‘清查线索名单’，我怎么替你们向上交代？”',
    pressQuestion:
      '“周督导员，咱们批林彪批的是他玩弄阴谋、搞假大空那一套，还是比哪个村编出来的‘清查线索’多？一个扎扎实实保住秋收、严守保密纪律、把水利农机干出实绩的山区大队，难道交真账反倒不如交假名单光彩？”',
    pressResponse:
      '“话虽如此，可向上汇报总得有实实在在、查得着对得上的材料。红旗大队既然不交胡编的线索名单，那你们打算交哪几份硬材料作结案凭据？”',
    pressRevealsHint:
      '周督导员已经在等你拿出最终的硬核结案清单！拍出《三户民情复核》《田亩分册》（或《技术点名册》《修配工单》），再用三选一重锤定音！',
    shoutText: '实账结案！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“周督导员，批林彪的假大空，绝不能再用假线索去凑汇报！您要能经得起县委复查的硬材料，红旗大队早备齐了！”',
      },
      {
        speaker: 'opponent',
        name: '周振华',
        text: '（轻轻敲着笔记本封面，目光带着最后的考较）“说来听听！不交韦尚义那一套虚表态和假线索，红旗大队拿哪几样硬底单向县委交卷？”',
      },
      {
        speaker: 'crowd',
        name: '老会计覃德全与大队长梁福生',
        text: '（覃德全捧起三本整整齐齐的蓝布面簿册递上桌）“分片签到和保密纪要、旧书统一收缴单、秋收农机实绩册，本本清白无水分！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，我最后再提醒一句——邻队韦尚义已经放话，说红旗大队‘线索报零、步子偏软’，这份实绩汇报递到县委会上，万一有人追问你们是不是护短捂盖子，你顶不顶得住？”',
      protagonistPrompt:
        '韦尚义还想拿“线索报零就是捂盖子”来给红旗大队穿小鞋！怎样堂堂正正立住实事求是的硬骨头？',
      validFollowupEvidenceIds: ['ev_f_canal_flow', 'cane'],
      rebuttalChoices: [
        {
          id: 'c71_5_fake_two_names',
          label: '“为了不显得扎眼，那就挑两个平时爱发牢骚的社员凑进线索名单里充个数，回头咱悄悄压下来不处分便是。”',
          correct: false,
          responseLine:
            '（黄阿满气得直拍桌子，周振华亦沉下脸）“凑假名单塞进档案，哪天风向一紧就害人家一辈子！这种亏心事红旗村绝不能干！”',
        },
        {
          id: 'c71_5_win',
          label: '“有则查实、无则报零！交三份硬底单：一是严守六十七号不广播不泄密的分片宣讲与旧书统一清收记录；二是听过传达后的群众真实思想反映纪要；三是砍掉空洞长会后的晚稻归仓、甘蔗交售与水利农机实绩表——县委随时派人下村核账！”',
          correct: true,
          responseLine:
            '（周振华朗声大笑，重重握住莫有成的手）“好一句‘有则查实、无则报零’！这三份硬底单摆上县委桌子，比一百张空口号大字报都有分量！”',
        },
        {
          id: 'c71_5_blame_neighbor',
          label: '“我们立刻写封检举信告石潭大队瞎编线索，先下手为强把韦尚义掀翻再说！”',
          correct: false,
          responseLine:
            '（周振华摆手止住）“咱管好自家实事求是的底线就够了，搞互相咬人的派性那一套，反倒掉进了林彪的坏风气里！”',
        },
      ],
      finalKnockoutLine:
        '“周督导员，九一三给全村人上的最大一课，就是再华丽的假话终究藏不住，只有实打实的粮食、水渠和老实话才经得起岁月！红旗大队有错就改、无错绝不冤枉一个好人，这三本实绩底单请您带回县委，欢迎随时下村复秤核账！”',
      opponentBreakdownLine:
        '（周振华收起红蓝铅笔，朝满屋干部社员郑重鞠了一躬；韦尚义灰溜溜把未用完的白纸塞进麻袋，低头再不敢多言）“……实事求是，才是批林整风最好的答卷！红旗大队的方案，我全票签字上报！”',
      audienceCheer:
        '夜校礼堂里先是一静，随即爆发出久违的坦荡掌声。梁福生笑出声来：“天亮开镰抢晚稻，明晚第二场分片宣讲准点点马灯！”',
    },
    crowdChatter: {
      onStart: '周督导员问出“线索报零拿什么向县委交卷”，屋里众人都替支书捏了把汗。',
      onPress: '覃德全捧上三本厚厚的实绩簿，夜校里灯火明亮得照见每个人的眼神。',
      onHit: '“有则查实、无则报零，交三份硬底单随时迎核！”周振华亲自签字上报，全场喝彩！',
      onMiss: '周振华摇头：“交卷靠的是实实在在的民情、农时和生产底账，拿出来对对看！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'ev_a_land_ledger', 'tech', 'repair'],
    rebuttalDialogue: {
      protagonistLine:
        '“周督导员，请看《三户民情复核》《四队田亩分册》与本队生产技术台账！我们不靠胡编‘林彪代理人’邀功，而是交出按六十七号逐户分片传达的签到簿、旧书统一收缴单、群众思想实录，以及保住晚稻抢收、甘蔗交售与水电修配的硬实绩——实干肃流毒，每一笔都经得起县委核查！”',
      opponentReaction:
        '（周振华眼里透出赞许，却仍抛出邻队风言风语作最后试探）“……话够硬气！不过我还要替你把最后一关问透……”',
      audienceReaction:
        '台下老贫农黄阿满轻声笑道：“咱们莫支书这几本真账一摊，任谁也挑不出半个假字！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“向县委汇报得交出实打实的民情、农时或技术生产底账，空口承诺过不了关！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1971_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '严守六十七号密纪、分片错峰宣讲、绝不乱抓“代理人”并力保秋收',
    subtitle: '坚决不上广播不刷标语，十一月中旬前按规定受众分片讲透，旧书按规收缴不罪好人，全力抢收晚稻甘蔗与冬修水电。',
    immediateConsequence: '周振华签字认可红旗大队实事求是的整风方案；韦尚义收起标语草稿离村，全村社员卸下心头重石，抢收晚稻进度不降反升。',
    longTermConsequence: '红旗大队以真干实账走出九一三后的信念震荡，既守牢中央保密红线，又保护了知青教员与水利农机骨干队伍。',
    epilogueSummary:
      '一九七一年十一月的桂北山谷里，村口高音喇叭没有违纪乱嚷，田埂上却准时响起收割晚稻的刷刷声。夜幕降临，夜校马灯下分片传完六十七号文件，众人沉默良久后齐心回归实干——真庄稼与明白账，再次托住了红旗村的人心。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -2,
    trustDelta: 9,
    bonusFertilizerPermit: true,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '加开五天全队脱产批判会并逐户登记旧书，延后晚稻扫尾',
    subtitle: '为应付公社巡查催促，停下五天田活集中搞大批判写稿，对家藏旧书与未到场社员逐一登记备查。',
    immediateConsequence: '公社巡查组勉强满意交差，但全村弥漫起一股小心翼翼的沉闷气息，晚稻扫尾遇雨损耗了一批湿谷。',
    longTermConsequence: '知青与青年骨干对政治学习心生戒备，干群之间多了几分无形隔阂。',
    epilogueSummary:
      '脱产大会连开了五天，厚厚一摞批判稿送去了公社。可收完会再下田时，一场秋雨打趴了二队渠尾的熟稻，陈文静和几个青年默默弯腰拾穗，谁也没再多说一句话。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.04,
    politicalRiskDelta: -4,
    trustDelta: -4,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ----------------------------------------------------------------------------
// 干部大会 #3：1976年秋 · 粉碎“四人帮”后清查平反与团结生产干部会
// ----------------------------------------------------------------------------

const DEBATE_1976_INTRO: DebateIntroLine[] = [
  {
    speakerName: '潘寿山',
    speakerRole: '第三生产队老队长',
    portrait: '/assets/portraits/pan_shoushan_angry.png',
    mood: 'stern',
    text: '（十月下旬霜降刚过，县城二十四日刚开完两万多人的庆祝集会，他一巴掌拍在红漆桌上震得茶盖乱跳）“莫支书！中央把王洪文、张春桥、江青、姚文元一锅端了，全县锣鼓都敲破了天！我今儿把话撂这儿：头一件，把当年给咱贴过大字报、起哄折腾的那十来个村里后生统统拉上台批斗停工出气；第二件，把十年里压在咱们头上的冤假旧案今晚就全撕了平反！”',
  },
  {
    speakerName: '陆明德',
    speakerRole: '公社驻片联络干部',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    mood: 'stern',
    text: '（紧锁眉头摆手压场，语气透着浓重的戒备）“老潘你先别上头！中央十月十八日刚发传达，公社还没接到统一复查十年旧案的细则呢！这时候你们红旗大队要是敞开口子收什么历史申诉、翻十年老账，把当年经手干部的威信全掀翻，霜降晚稻还收不收了？照我看，旧账一概压着不接！”',
  },
  {
    speakerName: '陈文静',
    speakerRole: '红旗大队农中教员（下乡知青）',
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    mood: 'neutral',
    text: '（手里抱着两户受过委屈社员递来的旧处分通知与缺发粮款单，轻声道）“陆干部，乡亲们并没逼大队今晚越权盖‘已平反’的章，可大家熬了这么多年，连一张写清收件日期的登记条都不让收，往后谁还信实事求是？再说潘叔要拉跟风青年上台批斗出气，那岂不是又把咱们刚熬出头的山谷拉回互相撕咬的老坑里？”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队老会计',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    mood: 'neutral',
    text: '（满头霜白的老会计推了推老花镜，翻开厚重的《历年总册》）“十年旧案里头复杂着呢：有纯属政治诬指乱扣帽子的，也有口供满篇却缺财物清点单、真假账混在一块儿的！既不能一概捂着不接，也不能瞎起哄一风吹——得一笔一笔核原件、分清真假！”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队老队长',
    portrait: '/assets/portraits/liang_fusheng_elder.png',
    mood: 'neutral',
    text: '“大伙儿苦了十年，盼的就是敞敞亮亮干活、公公平平计分！当年极左风把咱们的按劳验收和修配厂考工纪律搅得七零八落，今晚这场转折会，咱们要把旧案申诉、清查界线、按劳规章和秋收全理顺！”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman_elder.png',
    mood: 'neutral',
    text: '（七十九岁的老人拄着竹杖，声音微颤却字字沉稳）“欢喜归欢喜，路要一步步踩稳。该收的冤屈单子咱接住，受蒙蔽瞎起哄的自家娃儿别往死里整——冤冤相报何时了啊！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    mood: 'stern',
    text: '（两鬓已见花白，稳步走到晒谷场议事台前）“陆干部，老潘，各位乡亲！粉碎‘四人帮’是咱庄稼人盼了十年的大转折。今夜咱们既不捂旧账盖子，也绝不翻烧饼搞新一轮内耗——请把双方的顾虑和火气都摊上桌，咱们照实账、照权限、照按劳纪律一条条立规矩！”',
  },
];

const DEBATE_1976_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1976_t1_receive_appeals',
    index: 0,
    speakerName: '陆明德',
    speakerRole: '公社驻片联络干部',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“眼下刚过十月下旬，上面还没下达全区统一平反历史旧案的红头文件！红旗大队干脆宣布一律拒收申诉材料，省得大队越权生事、把基层班子的权威和秋收秩序全搞散！”',
    pressQuestion:
      '“陆干部，大队确实无权越级一夜替县社正式撤销旧处分——可‘先按程序登记收件、写清收件日期、核对原件与经办人后上报有权机关’和‘冷冰冰拒收捂盖子’，难道是一回事吗？”',
    pressResponse:
      '“今天只要收下第一张申诉条，明天全村受过委屈的都堵到大队部喊平反！你们一个生产大队既没权立刻发回补款、又压不住大家期望，何必自找麻烦？”',
    pressRevealsHint:
      '陆明德把“严守复查权限”当成“拒收群众申诉”的借口！把《历年总册》与《三户饭簿》拍上桌：明确登记收件日、逐笔核对缺发粮款原件并按级上报，不提前乱盖“已平反”也不冷漠拒之门外！',
    shoutText: '照章收件！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆干部，我们晓得正式撤销县社旧处分要等有权机关复核，大队绝不越权提前盖‘已平反’的章！可乡亲拿着旧处分纸和两年缺发单求大队登记收件，您叫我们把门一关推出去吗？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（摊手皱眉）“收下第一张条子，全村旧账都翻上来，大队既没权拍板撤销、又怕搅乱秋收，多一事不如少一事嘛！”',
      },
      {
        speaker: 'crowd',
        name: '申诉社员与陈文静',
        text: '（台下几名含冤多年的老社员红着眼圈开口）“咱晓得大队说了不算全数，咱只求大队把原件和收件日期白纸黑字记上册，叫我们晓得这冤屈有人肯接、不再石沉大海！”',
      },
    ],
    crowdChatter: {
      onStart: '听见陆明德说“一律拒收申诉”，台下好几户攥着旧纸条的社员眼里的光瞬间暗了下去。',
      onPress: '莫有成把“登记收件核原件”与“越权撤销”一刀切清，老会计覃德全频频点头。',
      onHit: '“封面先写收件日期，核清原件逐级报审，绝不捂盖子也不越权！”台下响起压抑不住的掌声！',
      onMiss: '陆明德摇头：“拿不出当年记实的总账和受委屈乡亲的实情单，我可不敢放开收件口子！”',
    },
    validEvidenceIds: ['books', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆干部，请看《历年总册》与《三户饭簿》！谁家哪年被错扣过工分、少发过几笔补贴，本队历年实账上留着清晰底根。大队不越权一夜宣告十年旧案全撤，但必须敞开大门设申诉登记簿——封面写明收件日期、核验原件与经办人、附本队实账证明逐级上报有权机关复查！帮群众把合理诉求接住，班子的威信只会更稳，捂着盖子拖着不收才会失尽人心！”',
      opponentReaction:
        '（陆明德叹了口气，脸色松动下来）“……不提前越权盖‘已平反’，只按程序写明收件日、核原件登记备报……倒确实合情合规，公社也挑不出毛病。”',
      audienceReaction:
        '几位熬白了头发的老社员双手颤抖着把泛黄的旧通知递到登记桌前，覃德全提笔郑重写下：“一九七六年十月二十九日收件。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“空口说有实账可核不够数，把历年总账和民生实情簿拿出来看看再谈收件！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1976_t2_no_revenge_struggle',
    index: 1,
    speakerName: '潘寿山',
    speakerRole: '第三生产队老队长',
    portraitDefault: '/assets/portraits/pan_shoushan_angry.png',
    portraitPressed: '/assets/portraits/pan_shoushan_angry.png',
    portraitBroken: '/assets/portraits/pan_shoushan.png',
    statement:
      '“光慢慢登记申诉太窝囊了！当年咱们三队和村里那十来个跟风写大字报、喊口号起哄的小子，今天必须全按老名册连同他们家里人拉上晒谷场台子批斗停工，不杀杀这股邪气，我这口恶气咽不下！”',
    pressQuestion:
      '“老潘！你冷静想想！那十来个当年才十七八岁的本村后生，哪个贪了公款、哪个拿棍子打残过人？他们听着当年满天高音喇叭受蒙蔽写过两张纸，如今你凭旧派别名册连人家亲戚一块拉上台批斗停工，跟过去极左那一套有什么两样？！”',
    pressResponse:
      '“我不管他们当年几岁、动没动过拳头！反正沾过当年那一派名册的全家都脱不了干系，今天拉上台一起批斗出气才算痛快！”',
    pressRevealsHint:
      '潘寿山气昏了头，竟然要把当年受蒙蔽跟风的普通青年连同全家按派别名册批斗出气！拍出《三户民情饭簿》《四队田亩分册》或《技术班点名册》，用全村和睦与实绩教育压住这股复仇内耗火头！',
    shoutText: '绝不翻饼！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“管他当年几岁、有没有动手打人贪污！凡是沾过当年那一派名册的全家都脱不了干系，今晚拉上台批斗停工出气才痛快！”',
      highlightPhrase: '凡是沾过当年那一派名册的全家都脱不了干系',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“老潘！六七年你险些被无据诬告停工，是谁拿着十八户跨房支联名红指印把你保下来的？那十来个跟风写过纸的娃儿既没打人也没贪公款，你如今按派别名册连人家全家一块儿拉上台斗，咱红旗村这十年苦白吃了？！”',
      },
      {
        speaker: 'opponent',
        name: '潘寿山',
        text: '（脖子青筋暴起，怒火攻心）“我咽不下这口气！凡是沾过当年那一派名册的全家都脱不了干系，今晚拉上台批斗停工出气才痛快！”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满与莫秀英',
        text: '（黄阿满拐杖重重顿地，莫秀英急声劝道）“寿山！莫糊涂啊！当年你最恨的便是株连全家、拉人上台挂牌，如今刚见太阳，怎么自己倒拾起那根旧鞭子抽自家娃儿？！”',
      },
    ],
    crowdChatter: {
      onStart: '老潘要拉十来个跟风青年全家上台批斗，场边几户青年父母吓得脸色发白、抱团发抖。',
      onPress: '听潘寿山喊出“沾过名册全家都脱不了干系”，黄阿满连连痛心顿杖。',
      onHit: '“严查极左破坏首恶，团结教育受蒙蔽普通青年，绝不翻烧饼搞内耗！”几个当年跟风的后生红着眼主动低头认错！',
      onMiss: '潘寿山憋着火气吼道：“拿不出实在民情和干活实绩，你劝不熄我心里这把火！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'ev_a_land_ledger', 'tech'],
    rebuttalDialogue: {
      protagonistLine:
        '“老潘，低头看看《三户饭簿》《田亩分册》和《青年技术班点名册》！咱们红旗村熬过十年动荡没散架，靠的就是从不搞宗族派别株连！清查要严查极左打砸抢与贪腐破坏的实证罪责，绝不放过真坏人；可当年受形势蒙蔽写过两张大字报、如今在田里和车间挥汗干活的普通青年，是咱们自己的子弟！对他们重在谈心教育、认清错处、团结生产，绝不能翻烧饼再掀一轮批斗内耗，把刚安宁的山谷又撕成两半！”',
      opponentReaction:
        '（场边两名二十出头的青年噗通走出来朝老潘深深鞠躬：“潘叔，当年咱年轻糊涂乱写纸对不住您，今年三队晚稻最沉的担子我们全挑！”潘寿山盯着年轻人满手老茧，紧攥的拳头终于慢慢松开，长叹一声红了眼圈）“……唉！罢了罢了……咱吃够了斗人的苦，不能再叫山谷里互相咬了……”',
      audienceReaction:
        '紧绷的晒谷场顿时涌起一阵暖流，几户担惊受怕的青年父母抹着眼泪连声道谢，黄阿满含泪笑道：“这才是粉碎‘四人帮’该有的敞亮气象！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，没把这帮青年的出勤实绩和全村生计大局摆清楚，光讲大道理消不了乡亲们的怨气！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1976_t3_separate_slander_from_accounts',
    index: 2,
    speakerName: '陆明德',
    speakerRole: '公社驻片联络干部',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“好，既然要收旧申诉，我倒要考考你！这儿有份七二年的旧处分卷宗，当年批的是‘走资翻案兼损公肥私’，卷里塞满三大页口供检讨，却连一张财物清点单都没有！这种糊涂卷，要么全推翻、要么全维持，你大队怎么查？”',
    pressQuestion:
      '“陆干部，恰恰是这种‘只有口供、没有财物清点单’的旧卷最要睁大眼睛！同一件案卷里，既可能掺着当年扣上去的政治诬指，又可能夹着真要对账核验的经手财物争议——不拿七本账和原收据一笔笔分开查，凭什么要么一风吹、要么全维持？”',
    pressResponse:
      '“陈年旧账隔了四五年，口供上本人又按了指印，硬去翻四五年前的糖坊收据、修配料单和总账，吃力不讨好！翻出当年经办人办错的事，谁担得起这笔风波？”',
    pressRevealsHint:
      '面对“只有口供没有财物清点单”的混合旧案，最忌走两个极端！拿出《历年总册》《交蔗清册》或《修配工单》，讲透“政治诬指如实澄清、经济账差逐笔核原件”的铁规矩！',
    shoutText: '账案分明！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆干部，只有逼出来的口供、没有保管复称单和现金收据，这能叫铁案吗？当年把一笔经手未销的旧料单硬扣成‘反革命损公’，如今就该把政治帽子摘归政治，把料单数额放回七本账里实盘核清！”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（连连摇头压低声）“四五年前的旧卷本人按过指印，翻出经办人当年的纰漏，既费劲又容易惹是非！”',
      },
      {
        speaker: 'crowd',
        name: '老会计覃德全',
        text: '（推起眼镜斩钉截铁）“咱们红旗大队的《历年总册》从五七年留到今儿，少一毛钱、差一根木料全查得出底根！凭啥怕查原件？”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！你把每桩混合旧卷都拆开查原件、记经办人，万一核实清白后公社暂时还批不下来平反文件，或者查出真有几十块钱未退的公款却让当事人寒了心，你两头落埋怨怎么办？”',
      protagonistPrompt:
        '陆明德指出最棘手的现实两难：上级正式批文需要时间，而混合旧案里又真可能既有冤帽子又有小账差！该怎样既守公道又经得起检验？',
      validFollowupEvidenceIds: ['books', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c76_3_wipe_all_debts',
          label: '“既然吃过极左的苦，那不管卷里有没有真欠公款，统统当冤案一笔勾销，连公款也不用退了！”',
          correct: false,
          responseLine:
            '（覃德全急忙摇头拦住）“政治冤帽必须摘，可真欠集体的公款一风吹，那对老老实实守账的四百八十户公平吗？”',
        },
        {
          id: 'c76_3_hide_ledger',
          label: '“那就只挑没经济争议的案子报上去，凡是牵扯到旧料单和当年经办人的复杂卷宗全锁柜底，免得两头得罪人。”',
          correct: false,
          responseLine:
            '（陈文静忍不住叹息）“专挑好办的报、把最难的冤案锁柜底，那十年里受委屈最深的人等到哪年才能见天日？”',
        },
        {
          id: 'c76_3_win',
          label: '“实事求是两不糊弄！逐笔核对《历年总册》原单：无据政治诬指在复核意见里白纸黑字澄清报请上级撤销；若确有经手未结的实账差额，按实数退补结清不扣政治帽子——公私分明，乡亲们和经办人心里都服气！”',
          correct: true,
          responseLine:
            '（陆明德怔了半晌，终于服气地竖起大拇指）“……政治诬指澄清上报，经济实账分毫不乱、退补不戴帽……莫有成，你这把尺子端得比铁还平！”',
        },
      ],
      finalKnockoutLine:
        '“陆干部，一纸没有清点单的口供定不了真罪，一句笼统平反也顶不了实账！把每份申诉按原件拆清：政治诬指实事求是写明意见报上级复核，经济实账照七本账有清还清、有欠补欠而不扣帽子。不怕慢、不怕难，公道二字经得起十年二十年回头看！”',
      opponentBreakdownLine:
        '（陆明德郑重把那份七二年旧卷交到覃德全的登记桌上，彻底收起推诿神色）“……好！这卷我也签个名一道收档核对，绝不压在手里！”',
      audienceCheer:
        '议事厅里响起一片心悦诚服的掌声，连先前拍桌发火的潘寿山也连连点头：“有冤申冤、有账算账，这才叫真青天！”',
    },
    crowdChatter: {
      onStart: '“只有口供没有财物清点单的混合旧卷”一亮相，屋里顿时鸦雀无声。',
      onPress: '覃德全拍着保存完好的历年总册高声喊话，全场顿时有了底气。',
      onHit: '“政治诬指澄清报审、经济实账照单核清不戴帽！”陆明德亲手把旧卷交上登记桌！',
      onMiss: '陆明德摇头：“空口说能分开查不行，把历年总账、交蔗或修配原单拿出来看看！”',
    },
    validEvidenceIds: ['books', 'cane', 'repair'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆干部，请看《红旗大队历年总册》及《交蔗清册》《修配厂工单》！我们十七年的七本账收付分明、原单俱全。对这种只有口供却无清点单的旧卷，绝不能糊涂一风吹，更绝不能捂着维持原判——拿总账原单逐项复核，把政治诬指与待核经济争议截然分开，该澄清的据实写意见上报，该结账的按实数办清！”',
      opponentReaction:
        '（陆明德接过总册翻了几页，眉心渐舒却仍抛出一句担忧）“……你们账留得真全！可真这么拆开查，两头落埋怨怎么办？”',
      audienceReaction:
        '几名老党员频频点头：“老覃留下的历年总册就是硬底气，不怕查原件！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“没有历年总账和经手原单摆在桌上，怎么把政治诬指和经济实账分得开？”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1976_t4_restore_discipline',
    index: 3,
    speakerName: '潘寿山',
    speakerRole: '第三生产队老队长',
    portraitDefault: '/assets/portraits/pan_shoushan_angry.png',
    portraitPressed: '/assets/portraits/pan_shoushan_angry.png',
    portraitBroken: '/assets/portraits/pan_shoushan.png',
    statement:
      '“好吧，人不乱斗了、旧案也登记了！可这几年被极左路线搅得工分验收形同虚设、修配厂也有人磨洋工，现在刚粉碎‘四人帮’，大家正高兴着呢，先把欢庆和旧案忙完，验收考工规章拖到明年开春再整也不迟！”',
    pressQuestion:
      '“老潘，眼下正是霜降晚稻抢收脱粒和冬修农机保养的要紧口子！极左流毒最害人的就是‘干好干坏一个样、谁抓质量谁就是管卡压’——趁大伙儿这股敞亮劲头不立刻恢复按劳验收与考工规矩，拖到明年开春，今年秋收返潮和冬修窝工谁来兜底？”',
    pressResponse:
      '“大喜日子一上来就卡工分验收、严查修配考工，怕乡亲们嫌咱们太严苛败了兴致嘛！晚稻验收和修配考工拖到明年开春也无所谓，今年先顺顺当当过去再说！”',
    pressRevealsHint:
      '老潘刚消了斗人气，又犯起松劲老毛病！拿出《历年总册》《农机修配厂工单》《技术班点名册》或《四队田亩分册》，说明立刻恢复按劳验收与考工纪律才是送给乡亲最实在的定心丸！',
    shoutText: '立复规章！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“大喜日子别急着拿规矩卡人，晚稻验收和修配考工拖到明年开春也无所谓，今年先顺顺当当过去再说！”',
      highlightPhrase: '晚稻验收和修配考工拖到明年开春也无所谓',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“老潘！过去几年一抓质量验收就被扣‘管卡压’帽子，辛辛苦苦干活的好社员最憋屈！眼下霜降割稻、冬修机具就在眼前，恢复按劳验收和公开考工怎么能拖到明年开春？”',
      },
      {
        speaker: 'opponent',
        name: '潘寿山',
        text: '（挠着头皮嘟囔）“刚敲完锣鼓，一上来就严抓验收怕败兴嘛！晚稻验收和修配考工拖到明年开春也无所谓！”',
      },
      {
        speaker: 'crowd',
        name: '修配厂覃国兴与保管员黄月珍',
        text: '（覃国兴和黄月珍齐齐举手）“哪能等明年！昨天还有人把湿稻草混进晒场想糊弄记满工，车床试切不验收明春双抢铁牛就得趴窝！大伙儿盼恢复严明按劳验收盼了十年啦！”',
      },
    ],
    crowdChatter: {
      onStart: '老潘说“验收考工拖到明年开春”，修配厂师傅和一队勤快社员立马急了。',
      onPress: '听黄月珍点出湿谷糊弄记工的隐患，全场勤劳社员纷纷出声力挺立复规章！',
      onHit: '“今晚就恢复按劳验收与考工明章！”台下勤快社员拍掌叫好，潘寿山笑着认了输！',
      onMiss: '潘寿山摆手：“空口说等不得，把修配工单、总账或田亩收晒底册拿出来服我！”',
    },
    validEvidenceIds: ['books', 'repair', 'tech', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“老潘，请看《历年总册》《修配厂工单》《技术班点名册》与《田亩分册》！过去极左破坏最伤勤快人的心，就是把‘按劳取酬、质量验收、考工定岗’污蔑成‘管卡压’！眼下霜降晚稻过秤入仓容不得半点潮谷充数，修配厂冬修机具更容不得半点敷衍。今晚趁粉碎‘四人帮’的敞亮东风立刻重申按劳验收、公开考工与明账分配，绝不是败乡亲们的兴，而是让出力流汗的老实人头一回扬眉吐气！”',
      opponentReaction:
        '（潘寿山听完一拍大腿，满脸爽朗笑意）“哈哈，支书这话说到根上了！谁怕严验收？偷懒耍滑的才怕！我三队明天第一个按老章程称干谷、验工分！”',
      audienceReaction:
        '覃国兴和各队勤快劳力轰然叫好：“往后再不怕抓质量被扣‘管卡压’帽子，咱们放心大胆干！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“没拿总账、修配工单或田亩考工实据摆在眼前，哪晓得今晚就得紧抓规章？”',
      authorityLoss: 16,
      riskGain: 5,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1976_t5_unite_for_new_era',
    index: 4,
    speakerName: '陆明德',
    speakerRole: '公社驻片联络干部',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“好，旧案照章收件、不搞翻烧饼批斗、按劳规章也立刻恢复。我问最后一句实话：粉碎‘四人帮’之后百废待兴，全村人心里既盼着松绑又怕反复，红旗大队十九年攒下的水库、渡槽、五保医疗和秋收盘子，拿什么稳稳接住这个大转折？”',
    pressQuestion:
      '“陆干部，大伙儿怕反复，是因为过去十年风向一变就折腾田地、折腾饭碗、折腾老弱！红旗大队十九年没垮，靠的是什么？正是无论上面刮什么风，水脉、账本和老弱托底这三根桩子一步没挪！”',
    pressResponse:
      '“可眼下刚转折，受过委屈的等着公道，跟风闹过的忐忑不安，想多挣工分的催着改规矩——这几股心思拧在一块儿，你莫有成真有把握叫四百八十户齐心稳住？”',
    pressRevealsHint:
      '把十九年最硬的三根压舱桩——《渠头走水记》《三户民情饭簿》《历年总册》（或《渡槽验收》）拍上桌，给红旗大队的新起点定下最稳的压舱锚！',
    shoutText: '人心归齐！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆干部，乡亲们最盼的不是空喊欢庆，而是实打实看见三件事：冤屈有门可申、流汗有分可拿、老弱水脉有人兜底！”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（目光扫过老潘、陈文静和几个低头的青年，沉吟道）“受过委屈的、跟风犯错的、盼着抓生产的都在这晒谷场上，你怎么叫这三拨人明早心平气和走上同一条田埂？”',
      },
      {
        speaker: 'crowd',
        name: '老队长梁福生与莫秀英',
        text: '（梁福生朗声笑道）“全村两千四百人抬头不见低头见，把规矩立在明面上，谁也没闲心再搞内耗！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，光靠一句团结劝话，怕还压不住十年积下来的心结！当年带头写大字报的青年明天照旧领工分、进车间，老潘和受过委屈的老社员心里真能完全平顺吗？”',
      protagonistPrompt:
        '如何在“不搞报复翻烧饼”与“让受委屈者心气平顺”之间走出一条既讲是非、又聚人心的正道？',
      validFollowupEvidenceIds: ['ev_a_land_ledger', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c76_5_silence_all_past',
          label: '“从今晚起谁也不准再提过去十年的半个字，受过委屈的咽进肚子，犯过错的也不用认错，装作什么都没发生过！”',
          correct: false,
          responseLine:
            '（潘寿山和几名老社员顿时沉了脸）“是非黑白都不分一句，叫受冤十年的老实人白咽苦水，这哪能服众！”',
        },
        {
          id: 'c76_5_win',
          label: '“是非分明而不搞报复！受冤旧案件件登记收条、附账上报还清白；跟风犯错的青年当众诚恳认错、主动扛起秋收和冬修清淤最重的担子用汗水还账；同时重开正当家庭副业、稳住水渠与五保医疗——有理有节，全村才能真拧成一股绳！”',
          correct: true,
          responseLine:
            '（潘寿山重重点头，那几名青年立刻挺身答应扛起冬修最重石方；陆明德长舒一口气笑道）“……是非讲清、错者认改、实干还账、老弱托底！红旗大队这第一脚，踩得比谁都稳！”',
        },
        {
          id: 'c76_5_expel_youth',
          label: '“干脆把那几个跟风青年统统调去最远的荒坡单独劳动一年，省得在村里晃悠惹老社员心烦。”',
          correct: false,
          responseLine:
            '（黄阿满连连摇头）“另划一群人冷落孤立，那不还是变相贴标签分亲疏吗？团结人得把心往一处拉！”',
        },
      ],
      finalKnockoutLine:
        '“乡亲们！十年铅云终于散了！我们不清算无辜、不翻烧饼，但大是大非明明白白：受屈的登记收件逐级还公道，犯错的认错实干挣回乡亲信任，按劳验收、考工纪律和正当家庭副业即刻归位，水库渡槽和三十位五保老人照旧稳稳兜底！明早天亮，红旗村四百八十户一道迎新天！”',
      opponentBreakdownLine:
        '（陆明德合上公文夹，满怀感慨地向台下深深点头）“……十月这股春雷，算是真落进红旗山谷的泥土里了！公社全力支持你们把方案落下去！”',
      audienceCheer:
        '议事厅内外骤然爆发出经久不息的欢呼与掌声，老潘主动走过去拍了拍认错青年的肩膀：“明早三队抢割，别叫我这老头子甩在后头！”两代人在秋夜灯火下笑出了满眼热泪。',
    },
    crowdChatter: {
      onStart: '“拿什么接住十年后的大转折”，全场四百八十户代表都屏息望着满头霜白的支书。',
      onPress: '水脉、总账与民生三根压舱桩稳稳摆上桌，人群里渐渐升起笃定的笑意。',
      onHit: '“是非分明、实干还账、按劳归位、老弱托底！”全场欢呼雷动，两代人冰释前嫌！',
      onMiss: '陆明德轻叹：“拿不出水渠、民情和十九年总账作底气，怎么安得住全村心？”',
    },
    validEvidenceIds: ['ev_f_canal_flow', 'ev_g_three_households', 'books', 'arch'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆干部，请看《渠头走水记》《三户饭簿》与《历年总册》！十九年来红旗大队靠什么顶过风浪？靠的是渠水长流、账目透明、老弱病残绝不掉队！如今严查极左、登记申诉、团结多数、重振按劳纪律与副业，正是把这三根压舱桩砸得更牢！”',
      opponentReaction:
        '（陆明德看着三本厚实卷宗颔首叹服，仍忍不住追问最后一道心结）“……话虽如此，两拨人积了十年的心结真能说解就解吗？”',
      audienceReaction:
        '莫秀英挽着陈文静轻声道：“把理讲透、把路指明，庄稼人谁不盼着安安稳稳过好日子！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，要稳住十九年家底，得把水利走水、民情饭簿和历年总册摆出来让大伙儿踏实！”',
      authorityLoss: 16,
      riskGain: 5,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1976_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '照章收件核旧案、立复按劳考工纪律、团结教育跟风青年',
    subtitle: '严查实证破坏，敞开登记历史申诉逐级报审，立复验收考工与正当副业，对受蒙蔽青年认错实干不搞翻烧饼。',
    immediateConsequence: '陆明德与全村代表一致签认，十数份积年申诉郑重写下收件日期建档，受委屈老社员与认错青年携手抢收霜降晚稻。',
    longTermConsequence: '红旗大队未掀新一轮内耗便平稳走出十年动荡，按劳验收与修配厂纪律迅速复原，集体家底与干群同心度双双跃升。',
    epilogueSummary:
      '一九七六年十月底，红旗大队部木桌上摆开了崭新的申诉收件簿，墙上贴回了白纸黑字的按劳验收与考工规章。没有新一轮批斗喧嚣，只有霜降田野上齐心抢收的歌声——十载风波，终于在这片喀斯特山谷里稳稳翻过一页。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -6,
    trustDelta: 10,
    bonusFertilizerPermit: true,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '折中责令跟风青年停工写检讨、暂缓登记历史旧案申诉',
    subtitle: '为平息部分激愤情绪责令数名跟风青年停工检讨一周，历史申诉则待来年上级细则下达再行收件。',
    immediateConsequence: '潘寿山暂息怒火，但几户青年家庭陷入冷落不安，几位揣着旧通知盼了多年的老人默默收起纸条黯然离场。',
    longTermConsequence: '旧心结未彻底化解，秋收与修配厂配合仍有隔阂，村里人心恢复慢了半拍。',
    epilogueSummary:
      '欢庆锣鼓散尽后，大队部院坝显得有些冷清。几名青年低头在厢房写检讨，而几位白发老人揣着没送出去的旧通知，望着秋雨叹息着走回屋檐下。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -2,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
];

// ----------------------------------------------------------------------------
// 干部大会 #4：1979年春 · 真理标准讨论与责任制风向干部大会
// ----------------------------------------------------------------------------

const DEBATE_1979_INTRO: DebateIntroLine[] = [
  {
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '（清明清晨，他高举着一张折痕清晰的《人民日报》拍在主席台长桌上）“大伙儿都瞧清楚！这是上个月——一九七九年三月十五日《人民日报》头版的读者来信和编者按！报上明明白白批评了‘包产到组’容易瓦解三级所有、拆散基本核算单位！莫有成，你们红旗大队刚传完十一届三中全会公报，就有人嚷着要联产到组，这不是明目张胆挖集体墙脚、走单干回头路吗？！”',
  },
  {
    speakerName: '赵建国',
    speakerRole: '县委书记（蹲点春耕大讨论）',
    portrait: '/assets/portraits/county_secretary_stern.png',
    mood: 'stern',
    text: '（把另一份同样墨香尚存的《人民日报》平放在桌旁，目光沉稳而锐利）“尚义先别急着扣帽子，你也看看半个月后——三月三十日同一份《人民日报》头版！安徽来稿把联系产量的责任制和分田单干分开讲，河南兰考一位公社干部却也道出实实在在的忧虑：分组以后水渠谁清、弱户谁管、基本核算单位稳不稳？今天县里把现场讨论会放到红旗大队，就是要按‘实践是检验真理的唯一标准’，把这两份报纸上的真问题摆透！”',
  },
  {
    speakerName: '阿禾',
    speakerRole: '红旗大队青年农机手（青壮社员代表）',
    portrait: '/assets/portraits/ahe_adult.png',
    mood: 'stern',
    text: '（手里攥着去年一队两块同地力水田的出勤对比表，嗓音清亮）“赵书记，去年秋天东头两组种的是同一块河谷肥田，勤快组早出晚归亩产多打一百多斤，偷懒组磨洋工到年底工分照拿一样！大伙儿不是要分田私有，是盼着定清责任、联产计酬，让流汗的人别寒心！”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队老队长',
    portrait: '/assets/portraits/liang_fusheng_elder.png',
    mood: 'neutral',
    text: '（敲了敲卷成筒的干渠岁修工单，神色审慎）“阿禾说得有理，可咱守水二十二年的老家伙也有一肚子真愁肠——真把田包到作业组以后，河谷连片机耕路怎么走？上游干渠淤泥、青石渡槽岁修和枯水放水轮次，各组谁肯出义务工？”',
  },
  {
    speakerName: '莫秀英',
    speakerRole: '红旗生产大队老妇女队长',
    portrait: '/assets/portraits/mo_xiuying_elder.png',
    mood: 'neutral',
    text: '“还有屋檐底下那三十位五保老人、合作医疗室梁春莲的药柜，和十几户拖儿带病的弱劳力人家！强劳力抱团组了队跑得飞快，弱劳力户没人肯搭帮，往后怎么托底？”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队老会计',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    mood: 'neutral',
    text: '（将今年开春刚造齐的《1979年田亩地力、水利权益与集体资产摸底清册》与《历年总册》并排推上桌）“莫急莫吵，二十二年攒下的三千亩地力远近、放水轮序、农机厂房出资和夏粮提价口径，一笔不漏全在这两本册子里。用实践标准说话，咱们一桩一桩往明白里辩！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    mood: 'stern',
    text: '（花白双鬓迎着清明山风，目光坦荡地环视两份报纸与满场四百八十户代表）“赵书记，韦支书，乡亲们！实践是检验真理的唯一标准，不看谁嗓门高、不拿旧帽子吓唬人——到底什么叫联产责任制、什么叫掘集体墙脚，咱们把三月十五日和三月三十日两期报纸摆在灯下，拿红旗大队二十二年的田、水、账逐条对质！”',
  },
];

const DEBATE_1979_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1979_t1_two_newspapers',
    index: 0,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“三月十五日《人民日报》墨迹还没干呢！只要把生产队分成作业组搞联产计酬，就是包产到户、分田私有，就是把咱们二十二年辛辛苦苦建起来的人民公社集体墙脚挖空走回头路！”',
    pressQuestion:
      '“韦支书，请你把三月十五日和三月三十日两期《人民日报》并排念一念！三月三十日安徽来稿说得清清楚楚：作业组联系产量责任制、包产到户、土地私有是三件截然不同的事！谁在红旗大队提过分田卖地搞私有了？”',
    pressResponse:
      '“甭管你叫到组还是到户，只要按小组打的粮食多少算报酬、不再全队大呼隆一起评底分，那就是拆集体所有制的台、走资本主义回头路！”',
    pressRevealsHint:
      '韦尚义把“作业组联产计酬”“包产到户”“土地私有”三件完全不同的事混作一团扣大帽！拍出《1979年田亩地力与集体资产摸底清册》或《历年总册》，阐明土地水库农机所有权稳归集体、生产队统一核算不动摇，按实绩联产计酬恰恰是解放生产力！',
    shoutText: '明辨三事！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，你单攥着三月十五日那期报，怎么不念半个月后三月三十日同一份《人民日报》头版？安徽来稿明明白白把生产队领导下的联产责任制同分田单干分开！田归谁所有、水库农机归谁所有，你翻过我们开春的摸底清册没有？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（拍桌梗颈）“甭管你起什么花名，不搞全队大呼隆统派工、改按小组产量算工分，那就是拆集体所有制的台、走回头路！”',
      },
      {
        speaker: 'crowd',
        name: '青年代表阿禾与社员们',
        text: '（台下哄然议论）“田是集体的、牛是集体的、核算归生产队，就因为多打谷子多记分，怎么就成走回头路啦？实践检验真理，大呼隆养懒汉才真叫挖集体墙脚！”',
      },
    ],
    crowdChatter: {
      onStart: '韦尚义高举三月十五日报纸扣下“挖集体墙脚”大帽，几名原本支持责任制的队长顿时捏紧了汗。',
      onPress: '莫有成把三月十五日与三月三十日两期《人民日报》对照点明，全场议论声霎时翻涌起来！',
      onHit: '“承包到组、包产到户、土地私有本是三回事！”赵建国目光微亮，暗暗颔首！',
      onMiss: '韦尚义冷哼一声：“空口辩白顶啥用？拿出你们的摸底产权清册和总账来证明没挖墙脚！”',
    },
    validEvidenceIds: ['land', 'books'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请看《1979年摸底清册》与《历年总册》！三千亩耕地、峡谷水库、青石渡槽、修配厂与大型农机的集体所有权分毫未动，生产队基本核算单位和统一分配权也稳稳攥在手里！三月三十日《人民日报》讲得再明白不过：生产队领导下的作业组联产计酬，既不是普遍包产到户，更不是土地私有！实践是检验真理的唯一标准——让流汗的人多得实惠、把死气沉沉的大呼隆改成责权明晰的联产责任，是给集体壮筋骨，绝不是挖墙脚！”',
      opponentReaction:
        '（韦尚义盯着摸底清册上明明白白的“集体所有权属”栏，一时语塞）“……所有权是没改……可就算不叫私有，三千亩地形千差万别，你们真改分组联产，还不是照样乱套？”',
      audienceReaction:
        '赵建国轻敲桌面赞许道：“区分所有权归属与经营计酬办法，把联产到组、包产到户和土地私有三条线划清楚，这个讨论才算站到了三中全会实事求是的立场上！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“你拿这张单子证明不了土地和集体资产归属没动摇，把摸底清册或历年总账拿出来！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1979_t2_terrain_and_incentive',
    index: 1,
    speakerName: '赵建国',
    speakerRole: '县委书记（蹲点春耕大讨论）',
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“好，所有权辨清了，咱们聊桂北山村的真地势！红旗大队一队是连片河谷机耕田，三队是喀斯特高坡远田，四队是油桐甘蔗坡——真要推责任制，如果把河谷大块机耕田切得七零八碎，手扶拖拉机转不开弯；可要是不动计酬老办法，坡远活散的田块又管不过来。莫有成，你打算怎么破这个局？”',
    pressQuestion:
      '“赵书记，您这话正点出为何不能一刀切！河谷平田和陡坡远田水土农艺完全不同，如果逼着一至四队全照同一个老模子统派工评底分，或者全切成一个模子的零碎小块，哪一样符合实践标准？”',
    pressResponse:
      '“我故意反问你一句：既然地形这么复杂、搞不好还耽误连片机耕，那为了省事防乱，是不是干脆都按老法子大呼隆统派工最省心，别动责任制了？”',
    pressRevealsHint:
      '赵书记在用激将法考较你有没有“因地制宜、分类定责”的真本事！拍出《1979年田亩地力与通机摸底清册》或《四队田亩与早晚造分册》，拿出河谷连片机耕统作+联产考核、高坡远田与林坡划组包工包产的桂北实招！',
    shoutText: '因地定责！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“既然河谷机耕田怕切碎、高坡远田又零散，为了省事防乱，干脆都按老法子大呼隆统派工最省心，何必动责任制？”',
      highlightPhrase: '干脆都按老法子大呼隆统派工最省心',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，去年三队高坡两块同地力玉米田，同样记十分工，用心除草施肥的亩产比糊弄出工的高出近三成！河谷平田要保机耕，高坡远田要治窝工，怎能用一个死模子套全村？”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '（眼中藏着考较之色，故意激道）“既然怕切碎机耕田、又怕分组出乱，那干脆都按老法子大呼隆统派工最省心，何必动责任制？”',
      },
      {
        speaker: 'crowd',
        name: '三队潘寿山与一队阿禾',
        text: '（潘寿山和阿禾齐声接话）“大呼隆哪省心啦！三队走一趟远坡半个钟头，队长盯不住就窝工！河谷统一机耕、远坡分组包产，两全其美才合咱山里脾气！”',
      },
    ],
    crowdChatter: {
      onStart: '赵建国把河谷连片机耕与高坡远田窝工的矛盾一针见血挑明，全场鸦雀无声。',
      onPress: '听赵书记故意抛出一句“干脆照旧大呼隆最省心”，三队和四队社员顿时急得直摆手！',
      onHit: '“河谷统机耕联产、高坡林坡分组包产！”台下四个生产队的代表齐齐拍掌称善！',
      onMiss: '赵建国摇头：“因地定责得拿三千亩地力、通机路宽和田亩底册说话，不能凭嘴画图！”',
    },
    validEvidenceIds: ['land', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请验看《1979年田亩地力与通机摸底清册》及《四队田亩分册》！我们早把三千亩按肥瘦远近、田埂净宽逐块丈清：一队河谷连片水田绝不切碎，保持大队统一机耕、统一育秧排灌，田间管护和收割分段划组联产奖罚；二三队高坡远田与四队油桐甘蔗坡，路远活细难盯工，按作业组定产、定工、定投资、超产奖减产赔！既不搞一刀切大呼隆，也不毁掉二十二年建起的机耕好田！”',
      opponentReaction:
        '（赵建国眉峰一展，满意地连点三下头）“……河谷保连片机耕统作、远坡林地分组包产计酬！你莫有成把三千亩摸得跟掌纹一样清，这才是真懂实践标准！”',
      audienceReaction:
        '阿禾、潘寿山和四队蒙庆云纷纷笑着点头，台下议论声一片热络：“照地势分开定责，河谷铁牛照跑、高坡再没人磨洋工！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“光讲因地制宜太虚，把你们摸底的三千亩地力、通机路宽和田亩分册拿上来看！”',
      authorityLoss: 16,
      riskGain: 5,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1979_t3_canal_and_dredging',
    index: 2,
    speakerName: '赵建国',
    speakerRole: '县委书记（蹲点春耕大讨论）',
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“好，田地分类过了关，我再拿三月三十日《人民日报》上河南兰考那位公社干部的真忧虑来问你！咱们喀斯特山谷全靠峡谷水库、石拱渡槽和十二里干渠续命——分组联产之后，各组只盯着自家承包田的穗子，上游干渠清淤、渡槽岁修和耕牛轮次，谁还肯听招呼出工？”',
    pressQuestion:
      '“赵书记，梁福生老队长和渠长们担心的，究竟是反对给田块定生产责任，还是怕合同里‘只写了打粮分奖，漏写了修渠清淤、轮水排牛的硬责任’？”',
    pressResponse:
      '“话虽如此，桂北石山一遇秋旱水贵如油！如果每个作业组为了保本组超产奖各扫门前雪，甚至为了抢水闹起来，你们那份联产合同管得住闸口吗？”',
    pressRevealsHint:
      '这正是兰考公社干部和红旗村老渠长共同的揪心事！拿出《渠头到渠尾走水记》或《1979年水利权益摸底清册》，把“放水轮序、干渠岁修工日写进联产合同”的硬办法摊上桌，再迎接赵书记的抢水追问！',
    shoutText: '水脉入约！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，老队长和渠长怕的不是定责任，是怕只包打谷不包护渠！咱们《走水记》和《摸底清册》把每丘田的放水轮序和干渠清淤工日全算清了，白纸黑字写进各组联产合同！”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '（身体微微前倾，神情无比认真）“清淤工日写进纸上不难，可真到七月大旱水贵如油、上游组眼看稻子抽穗缺水时，一纸作业组合同管得住有人半夜去偷扒闸口吗？”',
      },
      {
        speaker: 'crowd',
        name: '二队陆桂兰与老队长梁福生',
        text: '（渠尾二队陆桂兰急忙点头，梁福生拍着工单插话）“赵书记问到根子上了！水闸和渡槽万万不能拆给小组各管各的！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，你自己听见渠尾陆桂兰的担心了！一遇旱季，上游作业组为了多拿那两成超产奖励偷偷堵闸截水，下游三队高坡田旱死了找谁哭？光靠嘴上讲风格，能守住这十二里干渠吗？”',
      protagonistPrompt:
        '桂北喀斯特水脉牵一发而动全身！怎样把“统”的刚性管水权与“分”的作业组奖罚严丝合缝咬在一起？',
      validFollowupEvidenceIds: ['books', 'ev_a_land_ledger'],
      rebuttalChoices: [
        {
          id: 'c79_3_split_canal',
          label: '“干脆把干渠也按长度切段分给各个作业组自己管闸放水，谁的地盘谁做主，大队省得操心！”',
          correct: false,
          responseLine:
            '（梁福生和陆桂兰齐声惊呼）“主干渠切段归小组管闸，上游一落板下游全干死，二十二年水库渡槽立马废掉！”',
        },
        {
          id: 'c79_3_win',
          label: '“主水库、青石渡槽、干渠闸口与耕牛大修权严归大队和生产队统一掌管绝不拆散！同时把干渠清淤义务工与轮灌水规写死在联产合同里——清淤不达标、私扒闸口抢水者，当季扣减超产奖并罚补水工，让‘统’护住水脉、让‘分’催出干劲！”',
          correct: true,
          responseLine:
            '（赵建国重重一拍膝盖，朗声叫好，梁福生与陆桂兰同时眉开眼笑）“……统管闸口水脉、清淤违闸挂钩超产奖罚！既解了兰考干部的忧虑，又没掐死作业组的活气！”',
        },
        {
          id: 'c79_3_free_choice_water',
          label: '“清淤和放水全凭各组自愿凑人，不写进扣奖条款，免得青壮社员觉得规矩太死不愿签合同。”',
          correct: false,
          responseLine:
            '（赵建国连连摇头）“好听却不顶用！旱年抢水时靠自愿凑人清淤，第一个吃亏的就是渠尾和老实人！”',
        },
      ],
      finalKnockoutLine:
        '“赵书记，乡亲们！咱们推联产到组绝不是一散了之！水库、渡槽、主干渠闸口和大型农机归集体统一调度，放水轮序、清淤工日与耕牛保养一条条写进作业组联产合同——按约护渠保水者超产全奖，私扒闸口欠清淤者照章扣奖补工！水脉统得住，田活才分得活！”',
      opponentBreakdownLine:
        '（赵建国拿起钢笔在笔记本上快速记下这几句，朝梁福生笑道）“……老梁，这份‘统水脉、分田责’的法子，连你这老渠长也挑不出毛病了吧？”',
      audienceCheer:
        '梁福生朗声笑道：“闸口归公、清淤入约、违闸扣奖，这回上游下游谁也占不着谁便宜！”全晒谷场二三队社员鼓掌叫好！',
    },
    crowdChatter: {
      onStart: '赵建国搬出三月三十日报纸兰考干部的担忧直指干渠清淤，全场老农无不点头。',
      onPress: '听见“水脉入约、旱季防偷扒闸口”，渠尾二三队代表全都竖起了耳朵。',
      onHit: '“统管水闸渡槽、清淤违闸挂钩超产奖罚！”赵书记亲笔记录，渠长老梁满脸喜色！',
      onMiss: '赵建国摇头：“谈水利轮序和清淤工日底数，得拿《走水记》或《1979年摸底清册》作据！”',
    },
    validEvidenceIds: ['ev_f_canal_flow', 'land'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请看《渠头到渠尾走水记》与《1979年水利权益摸底清册》！十二里干渠每段渗漏点、二三队放水轮次和岁修清淤用工底数历历在目。老渠长担心的不是定责任，是怕只包田产不包护渠——我们把干渠清淤工日、耕牛轮次和轮灌顺序一并写进作业组联产合同，绝不留半分糊涂空当！”',
      opponentReaction:
        '（赵建国点头称是，却马上又顺着旱季抢水逼出一记硬考题）“……纸上写清还不够，旱年水贵如油时我再考你一句……”',
      audienceReaction:
        '老队长梁福生轻轻碰了碰覃德全的胳膊：“支书早把放水轮次和清淤底数算进清册里了，真周全！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“水利轮序和清淤底数都在《走水记》和《1979年摸底清册》里，拿错单子说不服老渠长！”',
      authorityLoss: 16,
      riskGain: 5,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1979_t4_grain_price_reality',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“就算你们把田和水说圆了，今年也用不着折腾什么联产到组！十一届三中全会公报已经定啦，国家要提高粮食统购价两成、超购再加价五成！照我看，趁今春直接按涨价多出的现钱先预分给全村社员，大伙儿拿了现钱自然拼命干活，何必改什么责任制！”',
    pressQuestion:
      '“韦支书，你把十一届三中全会公报的粮价条文再看仔细一遍！统购提价两成、超购加价五成是从哪一季粮食上市才起算的？社员自家吃的口粮和留种能不能照统购价折成现钱？现在才四月清明，夏粮还没插秧，你拿什么现钱预分？！”',
    pressResponse:
      '“哎呀，公报白纸黑字定了涨价还会跑了不成？把全队所有口粮和未熟夏粮现在按新价折现提前分红，账上先垫着，秋后总能补平，哪会出窟窿！”',
    pressRevealsHint:
      '韦尚义竟然连三中全会提价口径都算糊涂了——把自食口粮和尚未插秧的夏粮提前按新价折现预分，那是会把集体周转现款掏空的糊涂账！拍出《1979年摸底清册》或《历年总册》，当场拆穿这笔空头账！',
    shoutText: '核明口径！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“国家公报已经定了提价不会跑，把全队所有口粮和未熟夏粮现在按新价折现提前分红，账上先垫着哪会出窟窿！”',
      highlightPhrase: '全队所有口粮和未熟夏粮现在按新价折现提前分红',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，三中全会公报写明自一九七九年夏粮上市起才执行统购提价两成、超购再加五成！那是指卖给国家的商品粮，社员自家下锅的口粮和留种能折现吗？四月刚播早稻谷种，哪来的夏粮现款提前分？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（大手一挥嘴硬到底）“公报定了涨价跑不了！把全队所有口粮和未熟夏粮现在按新价折现提前分红，账上先垫着哪会出窟窿！”',
      },
      {
        speaker: 'crowd',
        name: '老会计覃德全',
        text: '（气得把算盘敲得啪啪响）“荒唐透顶！口粮不卖给粮站换不来一分钱，未熟夏粮提前分光生产费，夏收前买化肥修水泵找谁借钱去？！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“趁春耕先把涨价现钱分下来”，场边几个急性子社员先是一乐，老会计却立刻变了脸色。',
      onPress: '韦尚义大放厥词要拿口粮和未熟夏粮按新价提前折现分红，赵建国忍不住失笑摇头！',
      onHit: '“夏粮上市才起算、口粮留种不折现、多打超购粮才真享实惠！”台下社员恍然大悟！',
      onMiss: '韦尚义叉腰冷笑：“拿不出记录公报口径的摸底清册或总账，别拦着大伙儿算涨价喜账！”',
    },
    validEvidenceIds: ['land', 'books'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请逐字核看《1979年摸底清册》所载三中全会公报口径与《历年总册》！第一，提价两成、超购加价五成自今年夏粮上市起执行，绝不能在春耕四月挪用生产费预支画饼；第二，涨价只按交售给国家的商品粮和超购粮实秤结款，自家吃的口粮与种子绝不折现！要想真正把国家加价五成的超购实惠挣进红旗村口袋，靠的不是挪空生产费分空钱，而是靠联产责任制把粮食真多打出来、多交实打实的超购粮！”',
      opponentReaction:
        '（韦尚义涨红着脸缩回手，听见台下社员一片善意哄笑，尴尬地把报纸折成小方块揣进衣袋）“……咳、咳……原来口粮不能照提价折现，还得靠多打超购粮才落袋……我把账估宽了……”',
      audienceReaction:
        '覃德全笑着合上账本，社员们纷纷点头：“还是支书和老会计明白！把地种好了多打超购粮，加价五成才是咱手心里的真现钱！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“要纠正我这笔粮价账，得把写清公报口径的《1979年摸底清册》或《历年总册》摊上桌！”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1979_t5_protect_weak_and_collective',
    index: 4,
    speakerName: '赵建国',
    speakerRole: '县委书记（蹲点春耕大讨论）',
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“好，红旗大队算账真不含糊。现在我问你最后一道、也是最牵动人心的一道大题：推了作业组联产计酬，阿禾这样的青壮强手抱团肯定多打粮、多挣钱；可村里十几户弱劳力多口户、三十位五保老人、合作医疗室和修配厂二十二年的公积累，往后会不会被丢在半道上没人管？”',
    pressQuestion:
      '“赵书记，这正是妇女队长莫秀英和老会计最惦记的一根底线！请问生产队作为基本核算单位，推行作业组联产计酬，是否意味着取消队级公益金提留、拆散五保供养和合作医疗？”',
    pressResponse:
      '“制度上虽说不取消，可真落到地头，强劳力户嫌带弱户拖后腿、怕多交提留吃亏，弱劳力户又怕没人肯组队、怕没了托底——这道良心账与利益账，你怎么摆平？”',
    pressRevealsHint:
      '把《三户饭簿及病工复核》《历年总册》和《1979年摸底清册》一齐亮出！既守住强劳力多劳多得的鲜活干劲，又用队级公益提留、自愿搭帮与集体修配厂盈余稳稳兜住弱户和三十位五保老人！',
    shoutText: '勤富老安！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，大锅饭最害人，可撇下老弱病残不管更寒全村人的心！咱《三户饭簿》和《历年总册》记着二十二年公益金与五保实付底数，谁也没说推责任制就能丢下这三十位老人！”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '（神情庄重，目光扫过强劳力阿禾和满头白发的黄阿满）“话好说，账难平！强劳力不愿白背拖累，弱户怕组不上好帮手、怕五保和药柜断粮——你拿什么规矩叫强户、弱户、老人三方都点头？”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满与青年阿禾',
        text: '（黄阿满静静望着主席台，阿禾立刻大声开口）“只要多打的超产粮实在归咱流汗的人拿，大队按历年明白账提留五保粮和医疗费，咱青壮汉子绝不皱一下眉头！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，阿禾这一句痛快话我听见了！可光凭一时热心不够——如果往后遇到荒年减产，或者有几个组不愿接纳家里有病号的弱劳力户，咱们红旗大队的试点章程里写不写得出实打实的兜底办法？”',
      protagonistPrompt:
        '这是1979年春改革探路最见格局的一锤！既不能退回拉平吃大锅饭，又绝不能把弱户和公共福利推下沟——该怎样立下三方都服气的铁章程？',
      validFollowupEvidenceIds: ['ev_g_three_households', 'ev_f_canal_flow'],
      rebuttalChoices: [
        {
          id: 'c79_5_equalize_again',
          label: '“干脆规定超产组多打的粮食拿出一半平摊给弱户和没完成任务的组，这样大家收入照样齐平，谁也不用愁！”',
          correct: false,
          responseLine:
            '（阿禾和几名青壮顿时苦了脸）“超产一半拿去平摊，那不又绕回干多干少一个样的大锅饭里去了？谁还起早贪黑下苦力！”',
        },
        {
          id: 'c79_5_leave_to_self',
          label: '“弱劳力户和五保老人自己编成一个单独小组去种坡地，自负盈亏，强劳力组不用替他们出一斤粮、一分钱。”',
          correct: false,
          responseLine:
            '（莫秀英和黄阿满齐齐变色，赵建国重重叹气）“把老弱病残单独甩出去自生自灭，二十二年修水库攒集体的情分全凉透了！”',
        },
        {
          id: 'c79_5_win',
          label: '“基本核算单位稳在生产队，包产指标内按旧有明白账统一提留公积金、公益金、五保粮与合作医疗费，并拿修配厂与副业盈余反哺；超产奖励归作业组按劳全得不平调！对弱劳力户按轻重活合理搭配编组、另设大队机动帮扶工，让勤快人放心致富、让老弱病残稳有依靠！”',
          correct: true,
          responseLine:
            '（赵建国站起身带头鼓起掌来，黄阿满、莫秀英、阿禾三方代表相视一笑齐齐点头）“……包产内统一提留保公共、超产归组按劳全得不平调、厂盈余反哺老弱！既有活水又有堤坝，这才是桂北山区摸出来的真道！”',
        },
      ],
      finalKnockoutLine:
        '“赵书记，四百八十户乡亲！一九七九年春风吹进桂北山谷，我们既不守着大呼隆死耗人心，也绝不拆散二十二年修起的水库渡槽、修配厂和老弱托底！生产队统一核算管水保公益，作业组因地联产计酬不平调——让流汗的人先得实惠，让三十位五保老人和弱劳力户照旧稳吃定心丸，拿今年夏秋两季的实产来检验咱红旗大队的真理！”',
      opponentBreakdownLine:
        '（赵建国收起两份《人民日报》与调研笔记，笑容舒展而沉毅；韦尚义也彻底收起敌意，低头朝覃德全借起那份《摸底清册》细细翻看）“……拿夏秋实产来检验真理！红旗大队这份试点章程，县委批准先试一年，秋后我亲自来过秤看果子！”',
      audienceCheer:
        '清明春风拂过扩建后的大晒谷场，四百八十户社员爆发出一阵阵滚烫的掌声。从白发苍苍的黄阿满到满手油渍的阿禾，每个人脸上都浮出了久违的亮光与盼头。',
    },
    crowdChatter: {
      onStart: '赵建国问出弱劳力户、三十位五保老人与合作医疗的托底难题，全场瞬间静了下来。',
      onPress: '听阿禾表态拥护明白提留、黄阿满期盼稳守托底，会场两代人的心慢慢靠拢。',
      onHit: '“包产内统提公益、超产归组全奖、厂盈反哺老弱！”赵建国亲口批准试点，全场掌声雷动！',
      onMiss: '赵建国提醒：“要服三方众心，得拿《三户饭簿》《历年总册》和《摸底清册》的实账说话！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'books', 'land'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请看《三户饭簿》《历年总册》与《1979年摸底清册》！二十二年来公益金、三十位五保供养和合作医疗药柜每一笔都清清楚楚记在总册上。推行作业组联产计酬，生产队基本核算与统一提留绝不动摇——包产指标内稳留公益与五保，超产奖励全归流汗的作业组，绝不叫强手吃亏，也绝不把老弱病残撇在半道！”',
      opponentReaction:
        '（赵建国赞许地点点头，随即抛出最后一道极端情况考题）“……原则很稳，可真遇上灾年或没人愿搭弱户怎么办？”',
      audienceReaction:
        '莫秀英眼里含着笑意，轻轻拍了拍身旁梁春莲的手背：“听支书这话，咱卫生室药柜和三十位老人心里踏实了！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“老弱托底和公益提留不是空话，拿出《三户饭簿》《历年总册》或《摸底清册》核清底数！”',
      authorityLoss: 16,
      riskGain: 5,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1979_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '立足实践定案试点：队为基础、统管水脉机耕、分组联产计酬、队级公益托底',
    subtitle: '以夏秋实产检验真理：河谷保连片机耕统作、远坡林地分组联产奖罚，水闸清淤入约、五保医疗在包产内统一提留。',
    immediateConsequence: '赵建国当场拍板批准红旗大队作为县级春耕责任制试点；阿禾等青壮摩拳擦掌，老渠长与五保老人亦放下了心头大石。',
    longTermConsequence: '红旗大队稳稳踏上改革新路的头一步——既放活了四百八十户干劲，又守住了集体水利、修配厂与公共福祉底盘。',
    epilogueSummary:
      '一九七九年清明，三月十五日与三月三十日两期《人民日报》静静平摊在红旗大队晒谷场木桌上。莫有成没有盲从旧帽、也没有鲁莽拆散二十二年家底，而是带着四百八十户立下“统水脉、分田责、保老弱”的春耕试点契约——春雨落下，桂北山谷迎来了崭新的生机。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -2,
    trustDelta: 11,
    bonusFertilizerPermit: true,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '顾虑报纸风向暂缓全面联产到组，仅在三队远坡试行小段定额包工',
    subtitle: '因三月十五日报纸仍有批评声音，稳妥起见全队暂维持原评工办法，仅划三队部分远坡试行小段包工观望。',
    immediateConsequence: '韦尚义暗松一口气，老保守派不再吵嚷，但阿禾等青壮社员明显泄了气，春耕出工热劲远不如预期。',
    longTermConsequence: '虽然避开了路线风声风险，但大呼隆窝工的老毛病仍未除根，今年早晚两造增产空间受限。',
    epilogueSummary:
      '清明讨论会最终选择了最保守的观望步子。两期《人民日报》被折起收进档案箱，阿禾叹了口气扛起锄头走回田埂——山谷外头的春风已经吹动，而红旗村决定再等上一季看看风色。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -4,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
];

// ----------------------------------------------------------------------------
// 导出 V12 四场干部大会蓝图与会话构造器
// ----------------------------------------------------------------------------

export const V12_LATER_DEBATE_BLUEPRINTS: Record<V12DebateKey, V12DebateBlueprint> = {
  debate_1968_seven_three: {
    id: 'debate_1968_seven_three',
    title: '〈七三布告〉与守村护民干部紧急会：不派民兵进城，不签无据黑名单',
    dateLabel: '1968年7月23日（大暑）',
    location: '广西壮族自治区·红旗生产大队部晒谷场廊下（紧急干部会）',
    venueStyle: 'brigade_office_redguard',
    minBrokenRequired: 3,
    introLines: DEBATE_1968_INTRO,
    testimonies: DEBATE_1968_TESTIMONIES,
    finalDecisions: DEBATE_1968_DECISIONS,
  },
  debate_1971_lin_biao: {
    id: 'debate_1971_lin_biao',
    title: '九一三文件逐级传达与“批林整风”干部会：严守密纪，实干保秋收',
    dateLabel: '1971年10月24日（霜降）',
    location: '广西壮族自治区·红旗生产大队部夜校礼堂',
    venueStyle: 'commune_hall',
    minBrokenRequired: 3,
    introLines: DEBATE_1971_INTRO,
    testimonies: DEBATE_1971_TESTIMONIES,
    finalDecisions: DEBATE_1971_DECISIONS,
  },
  debate_1976_post_gang: {
    id: 'debate_1976_post_gang',
    title: '粉碎“四人帮”后清查平反与团结生产干部会：照章核旧案，绝不翻烧饼',
    dateLabel: '1976年10月23日（霜降）',
    location: '广西壮族自治区·红旗生产大队部大议事厅',
    venueStyle: 'threshing_struggle',
    minBrokenRequired: 3,
    introLines: DEBATE_1976_INTRO,
    testimonies: DEBATE_1976_TESTIMONIES,
    finalDecisions: DEBATE_1976_DECISIONS,
  },
  debate_1979_reform_road: {
    id: 'debate_1979_reform_road',
    title: '真理标准讨论与责任制风向干部大会：两份〈人民日报〉与桂北出路',
    dateLabel: '1979年4月21日（谷雨）',
    location: '广西壮族自治区·红旗生产大队大晒谷场主席台',
    venueStyle: 'county_site',
    minBrokenRequired: 3,
    introLines: DEBATE_1979_INTRO,
    testimonies: DEBATE_1979_TESTIMONIES,
    finalDecisions: DEBATE_1979_DECISIONS,
  },
};

export function createV12DebateSession(key: V12DebateKey): DebateSessionState {
  const blueprint = V12_LATER_DEBATE_BLUEPRINTS[key];
  return {
    id: blueprint.id,
    debateKey: key,
    venueStyle: blueprint.venueStyle,
    title: blueprint.title,
    dateLabel: blueprint.dateLabel,
    location: blueprint.location,
    stage: 'intro',
    introStep: 0,
    introLines: structuredClone(blueprint.introLines),
    finalDecisions: structuredClone(blueprint.finalDecisions),
    minBrokenRequired: blueprint.minBrokenRequired,
    currentTestimonyIndex: 0,
    persuasion: 0,
    authority: 100,
    politicalRiskInMeeting: 0,
    lastFeedback: { type: null, title: '', lines: [] },
    selectedDecisionId: null,
    testimonies: structuredClone(blueprint.testimonies).map((t) => ({
      ...t,
      broken: false,
      pressed: false,
      counterStage: 'none',
    })),
  };
}

// ============================================================================
// 模块 2：五场夜间晒谷场群众大辩论（含两场文革前马列农村实践大辩论）
// ============================================================================

interface NightMassDebateSpec {
  id: string;
  year: number;
  season: Season;
  step: number;
  title: string;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  body: string[];
  dialogueBeats: DialogueBeat[];
  choices: Array<{
    id: string;
    label: string;
    hint: string;
    effect: EventChoiceEffect;
    outcomeText: string;
  }>;
}

function buildNightMassDebate(spec: NightMassDebateSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  const venue: MeetingVenue = 'evening_committee';
  const timeOfDay: TimeOfDay = 'night';
  return {
    id: spec.id,
    title: spec.title,
    venue,
    timeOfDay,
    category: 'politics',
    triggerSolarTermIndex: term.index,
    speakerName: spec.speakerName,
    speakerRole: spec.speakerRole,
    portrait: spec.portrait,
    body: spec.body,
    dialogueBeats: spec.dialogueBeats,
    choices: spec.choices,
  };
}

export const V12_NIGHT_MASS_DEBATES: GameEvent[] = [
  // ==========================================================================
  // 夜会 #1：(1957, 'autumn', 2) 白露 · 1957年9月8日
  // 文革前马列农村实践大辩论 #1（广西省·红旗乡·红旗高级农业生产合作社）
  // ==========================================================================
  buildNightMassDebate({
    id: 'v12_mass_1957_marxism_rural',
    year: 1957,
    season: 'autumn',
    step: 2,
    title: '火把下的晒谷场：马列主义与合作社两条道路大辩论',
    speakerName: '莫有成',
    speakerRole: '红旗高级社党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    body: [
      '1957年白露夜，广西省各地正照中央八月指示开展农村“两条道路”社会主义教育大辩论。红旗高级农业生产合作社的晒谷场外石坎路口插着几支松明火把照路，场中木桌上摆着三盏煤油马灯，照亮了《高级农业生产合作社示范章程》、秋收预决算草账、牛具作价旧条与一本从乡干部会上抄回的马列摘要薄本。',
      '场子里挤满四百八十户的当家人，有的揣着旱烟袋直挠头，有的心里藏着结账退社的嘀咕，也有人正憋着气要问清按劳取酬、男女工分和统购粮价。这一场夜辩带着鲜明的政治方向，却每一句都扎在红旗社的粮秤、水渠和各家灶锅上。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '“乡亲们往马灯亮处拢一拢！乡里干部会刚辩完合作化与粮食两条道路，今晚咱们红旗高级社把账本、章程和马克思、列宁书里讲的实在道理全搬到晒谷场上。心里有什么疙瘩只管摊开说，咱们照实账掰扯清！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '一队队长（强劳力户代表）',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'angry',
        text: '（一拍膝盖抢先开口）“支书，咱庄稼人不懂洋书名，我就问一条实在的！我哥俩整季在河谷深泥田里扶犁挑百斤担子，要是秋后分粮净顾着按人头平均摊，干多干少拿一样的谷子，那往后谁还肯天不亮下泥塘受累？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗高级社妇联主任',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（抱着记工板站起，嗓音清脆）“树根哥怕吃大锅饭，这话在理！可我也要反问一句：早稻抢收时我跟男社员抬的是同一担九十斤湿谷、走的同一条田埂，为啥他记十分工，女社员顶天只记七分半？去年人大通过的《高级社示范章程》第二条不是白纸黑字写着同工同酬吗？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '二队队长（弱劳力多口户发声）',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'sad',
        text: '“还有咱们二队那几户娃娃多、男主人卧病在床的人家！要是全村打下的谷子一粒不留、全照工分铁面分光，卧床养病的老弱和三十位五保老人，这个冬春找谁支粮活命去？”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（推了推老花镜，指着煤油灯下的油印摘要）“大伙儿别吵，其实马克思《哥达纲领批判》早把这笔大账拆清楚了！共同劳动打下的总谷子，绝不是一拍桌子全按工分分光，也不是大锅饭瞎平摊——头一笔先扣除来年种子、农具折旧、备荒储备和丧失劳力老弱的公共照料；扣清之后分到个人手里的消费口粮和现钱，才铁打不动照劳动多少按劳取酬、男女同工同酬！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '三队队长（曾有牛具入社户）',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'normal',
        text: '（摸出怀里一张发黄的折纸叹气）“道理听着通透，可我替几户心里打鼓的社员问一句掏心话：前年我那头壮水牛作价入社，旧条上的折款还有半截没结清！要是有户人家觉得合着干不如自个儿单干自在，讲自愿互利，咱还能不能结账退社单干？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'angry',
        text: '（旱烟杆重重敲在石凳上）“寿山老弟，你牛具欠款该按年分期结清，这账咱们社里绝不赖！可你要说退社单干更自在，我问你一句：咱们去年两千多人合修那条引水干渠、保住六百亩旱田，单干退社能把公修的水渠切一截扛回家去吗？遇上大旱荒年，一户单干靠一头牛抗得住天灾还是高利贷？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗高级社青年农技骨干',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '“而且乡干部会上念过列宁《论合作制》！列宁讲合作化，头一条强调国家帮扶信贷、农具和识字夜校，更紧要的是让农民从入社里真真切切看见自家物质实惠，靠自愿互利和实实在在的增产留住人心，不是拿行政命令硬捆人！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗高级社粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '（翻开交粮结款流水簿皱眉接话）“说到实惠，场边有几户社员还托我问统购统销呢！今年早稻交了公粮和统购余粮，粮站不是一斤没给钱，可大伙儿拿着卖谷款去供销社一看，这笔钱还换不回一具新犁铧和几尺蓝布，大伙儿念叨这粮价和工业品价差得有点大。”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“月珍问到心窝里了！工业品一时贵、粮价一时紧，是国家刚起步建大工厂、城里工人要吃稳粮、农村又等工业造出抽水机和化肥的实在难处。可咱们社里更要把交售公粮、结款现钱、留足口粮种子这几本账分栏公开晒透，让乡亲们晓得谷子卖去哪儿了、钱花在哪儿了！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '（看着夜色里沉默思索的人群，压低嗓门补了一句）“只是有句话得说在前头，如今风声紧，对牛具作价、工分男女差和粮价提真疑问的乡亲，是来帮社里把账算公道的，咱可千万别随便给人扣反对合作化的帽子。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“阿满伯提醒得极是！今夜这场马列和合作社大辩论，不能光嘴上热热闹闹、散会照旧糊涂！男女同工同酬、强弱户分配、牛具旧条分期兑付和统购晒账这四桩实事，今晚咱们就在马灯下定个实打实的章程！”',
      },
    ],
    choices: [
      {
        id: 'marx57_ledger_and_fair_pay',
        label: '照马列与章程落四条实账：公扣与按劳分栏、立行男女同工同酬、定牛具分期还清表并张榜晒统购账',
        hint: '把再生产、储备与五保公益金同按劳分配分成两栏记账；男女抬谷插秧同质同分；立书面年限分期结清入社牛具欠款，并在晒谷场墙头公布每笔售粮结款与工业农具实价。',
        effect: {
          cashDeltaYuan: -60,
          trustDelta: 6,
          moraleDelta: 5,
          politicalRiskDelta: 2,
          literacyDelta: 1,
          setFlag: 'mass_1957_marxism_fair_ledger',
        },
        outcomeText: '马灯一直亮到半夜，老会计当场把公扣救济与按劳分配拆成两张明细表，潘寿山接过牛具分期还清底条紧锁的眉头顿时舒展开来，妇女们听说抬同一担谷终于同工同酬更是欢喜得直拍手。虽有乡里个别人嫌红旗社给账算得太细、批评不够猛烈，可四百八十户心里彻底亮堂，谁也没再提退社单干的事。',
      },
      {
        id: 'marx57_focus_water_benefit',
        label: '以共修干渠实产算“两条道路”大账，稳住入社大局、优先保强劳力工分与五保口粮，牛具旧款缓议',
        hint: '把重点落到对比修渠前后增产与抗旱实利上，讲清集体合作与国家工农联盟的长远好处；确保秋收工分兑现和五保救济落地，但牛具旧欠与男女记分细则待冬闲再逐队商议。',
        effect: {
          grainDeltaJin: 800,
          trustDelta: 2,
          moraleDelta: 2,
          politicalRiskDelta: -2,
          setFlag: 'mass_1957_marxism_water_focus',
        },
        outcomeText: '黄阿满把修渠前后两季实产一笔笔念完，几户原想打退堂鼓的社员默默收起了念头，晒谷场上响起一阵实在的赞同声。秋收晚稻抢管干劲稳稳保住，只是莫秀英替姐妹们争取的同工同酬细则与潘寿山怀里那张牛具旧条暂时没落下实锤，几户人家散会时仍低头嘀咕了几句。',
      },
      {
        id: 'marx57_hardline_critique',
        label: '紧跟乡里风声狠批“富裕中农单干思想”，压下牛具催账与粮价牢骚，强调服从统购大局',
        hint: '按乡里动员口吻点名批评提退社和抱怨粮价的发言属于资本主义自发倾向，要求大家无条件服从集体与统购大局，不给提旧账留扯皮余地。',
        effect: {
          trustDelta: -5,
          moraleDelta: -4,
          politicalRiskDelta: -5,
          movementIntensityDelta: 8,
          setFlag: 'mass_1957_marxism_hardline',
        },
        outcomeText: '几声严厉点名一出，晒谷场瞬间静得只剩虫鸣和火把噼啪声。潘寿山默不作声把牛具旧条塞回怀里，原本还想问明售粮价差的几户社员也缩回人堆再不敢搭腔。乡里表扬红旗社这场两条道路辩论立场鲜明，可散会后那几段无人答复的实账疙瘩，悄悄沉进了社员心底。',
      },
    ],
  }),

  // ==========================================================================
  // 夜会 #2：(1958, 'autumn', 2) 白露 · 1958年9月8日
  // 大跃进夜会：土高炉、“共产风”与公共食堂大辩论（广西僮族自治区·红旗人民公社红旗生产大队）
  // ==========================================================================
  buildNightMassDebate({
    id: 'v12_mass_1958_commune_steel',
    year: 1958,
    season: 'autumn',
    step: 2,
    title: '大跃进夜会：土高炉、“共产风”与公共食堂大辩论',
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    body: [
      '1958年白露之夜，广西僮族自治区多地刚把原高级社合并挂上人民公社大队新牌子，山谷河滩上几座刚垒起的土高炉正吐着橘红火舌。红旗大队晒谷场远离谷草的檐下挂起两盏借来的汽灯和几盏马灯，路边松明火把明灭晃动，桌上并排放着炉前抽工名册、待割晚稻田块图、铁器木料借条与公共食堂十日领粮底单。',
      '新牌子才挂几天，“一平二调算不算共产主义”“食堂敞开吃饭米缸顶不顶得住”“砸铁炼钢和抢收晚稻谁轻谁重”三股火药味在夜风里轰然撞到了一处。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '石潭生产大队党支部书记（邻队来访）',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'happy',
        text: '（指着远处通红的河滩火光高声叫嚷）“红旗大队的乡亲们！公社牌子挂起来就是步入共产主义大门啦！公社统一调你们几车松木、十张犁铧去河滩支援土高炉，还讲什么你队我队？计较借条收据就是本位主义！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队青年突击队长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '（袖口沾满炭灰，满脸激动）“大伙儿别泄气！咱们年轻人昨晚拉风箱到天亮，河滩炉口已经流出通红铁水了！城里造拖拉机等钢铁，只要咱们再加把劲把炉子烧旺，明年铁牛就能开进咱桂北山沟！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'angry',
        text: '（抖着手里那张炉前抽工名册喊道）“国兴你有冲劲我佩服，可你数数名册！一队六十名最壮的小伙子抽走了大半上山砍柴拉风箱，眼看早茬晚稻穗子垂弯了腰、三队玉米熟透了，光烧石头炼出些一敲就碎的烧结渣，地里的谷子烂了谁割？！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'angry',
        text: '（把一张没签名没折价的白纸条摔上桌）“还有这所谓‘共产主义大协作’！昨天邻队来人二话不说拉走我们三队盖牛棚备的三十根杉木、借走五副好犁铧，连个作价收条都不肯打！辛辛苦苦攒的家底平白调走不给钱，这算哪门子共产主义？！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '（压着嗓门既说公道又带忧色）“大伙儿也别一竿子全骂死。办了公共食堂这半个月，姐妹们晚上不用半夜推磨、白天不用赶回家生火做三顿饭，省下多少烧柴和工夫，这确是真方便！可我心里直打鼓——食堂喊‘放开肚皮吃饭不要钱’，这米缸里的谷子总不是风刮来的吧？”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'shocked',
        text: '（急匆匆摊开公共食堂十日领粮底单，手心直冒汗）“秀英姐说到命门上了！乡亲们看看我手里的领粮单：大锅敞开吃这十天，大队主仓已经比去年同期多支出去两成半口粮！这会儿晚稻还没开镰晒干入仓呢，再照这吃法敞开两个月，开春青黄不接大锅就得煮清水！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（敲着烟袋幽幽长叹）“咱庄稼人分得清两回事：打饭不用当场掏铜板，不等于这碗干饭没有成本！锅里多舀出去的一瓢米，都是田里实打实一滴汗换来的。眼下壮劳力在河滩烧炭炼铁，谁在田头给明年添米进仓？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'angry',
        text: '“还有些人盯上各家灶上的炒菜铁锅，说反正吃食堂用不着自家灶台了！万一哪天家有老人娃娃半夜发烧要熬碗姜汤米粥，连口铁锅都没了，拿什么救急？！”',
      },
      {
        speakerName: '韦尚义',
        speakerRole: '石潭生产大队党支部书记',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '“黄月珍、陆桂兰，你们怎么尽泼冷水算小账！公社大跃进形势一天等于二十年，今年晚稻丰产卫星一放，粮仓装都装不下，哪会缺那两勺口粮！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（翻开账簿沉声回击）“韦支书，晚稻还在田里灌浆没过秤呢！账房规矩是进了仓晒到十四成干重才算实粮，没过秤的估产哪能提前拿去大锅吃光？调走木料铁器更得按价记借条，总不能糊里糊涂抹账！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“支书，河滩炉火还烧着，公社催铁的电话随时会响，食堂明早还要开锅，三千亩晚稻更等着抢收！这一锅滚烫的矛盾，今晚必须立住分寸！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“乡亲们！炼铁支援工业咱不退缩，可人命口粮、农具耕田和家家灶锅更是根基！今夜趁这汽灯亮堂，咱们把抽工、借条和食堂定量的规矩当场定死！”',
      },
    ],
    choices: [
      {
        id: 'leap58_rational_balance',
        label: '定“三保三记”硬规：抽工保秋收优先、外调木铁一律记价打条、食堂改为按人定量节粮并保各家留锅',
        hint: '只留精干小班轮值河滩炼铁，大批壮劳力即刻回田保晚稻秋收；凡外调木料农具必须写清件数估值打借条；公共食堂改按劳定口粮票防止浪费，严禁砸社员自家灶锅。',
        effect: {
          grainDeltaJin: 1200,
          cashDeltaYuan: -40,
          trustDelta: 6,
          moraleDelta: 4,
          politicalRiskDelta: 6,
          movementIntensityDelta: -4,
          setFlag: 'mass_1958_three_guards',
        },
        outcomeText: '莫有成一席“三保三记”刚落地，黄月珍立刻把食堂领粮单改作分人定量账，韦树根连夜把大半壮劳力调回了晚稻田埂，潘寿山也追着邻队把三十根杉木补签了清清楚楚的借条。韦尚义冷着脸向公社告了一状，批评红旗大队放卫星步子小，可全村四百八十户保住了米缸底子和灶台铁锅。',
      },
      {
        id: 'leap58_shift_rotation',
        label: '实行“昼农夜炉”轮班制应付任务，食堂暂行干稀搭配节粮、外调物资登记挂账待秋后核结',
        hint: '白天下田抢管晚稻、夜间换班照看土高炉凑齐炼铁工数；食堂仍维持伙食但悄悄改作早晚稀粥中午干饭控耗粮，外调木铁由覃德全暗自造册挂往来账留底。',
        effect: {
          grainDeltaJin: 300,
          fatigueDelta: 5,
          trustDelta: 2,
          moraleDelta: 0,
          politicalRiskDelta: 1,
          setFlag: 'mass_1958_rotation',
        },
        outcomeText: '河滩土高炉夜里火光不熄，公社电话催问时总算能报出人手与炉次；白天田埂上也勉强留住了主要劳力。只是社员连轴昼夜轮转累得眼眶发青，食堂里干稀搭配刚推行两天便有人嫌稀、也有人暗暗点头说省下了明春的救命米，覃德全那本外调挂账簿悄悄越记越厚。',
      },
      {
        id: 'leap58_full_leap_push',
        label: '顺应高潮加派壮劳力冲炼铁放卫星、无偿调拨木料铁器支援公社，食堂继续敞开鼓劲',
        hint: '响应公社“大协作”号召，不计较借条收据把木料废铁送去河滩，多抽壮劳力昼夜猛冲炼铁任务，食堂照旧敞开管饱提振干劲。',
        effect: {
          grainDeltaJin: -1800,
          cashDeltaYuan: -60,
          fatigueDelta: 6,
          trustDelta: -5,
          moraleDelta: -4,
          politicalRiskDelta: -5,
          movementIntensityDelta: 10,
          setFlag: 'mass_1958_full_leap',
        },
        outcomeText: '河滩炉火映红了半边夜空，韦尚义拍着胸脯把红旗大队夸上了公社快报。可十天过去，炉口扒出的大半是夹炭黑铁渣，三队熟透的高坡玉米和二队早茬晚稻却因缺人抢收落了不少粒，黄月珍望着日渐见底的主粮仓急得整宿睡不着觉，田头叹气声一日比一日沉。',
      },
    ],
  }),

  // ==========================================================================
  // 夜会 #3：(1963, 'winter', 3) 冬至 · 1963年12月22日
  // 文革前马列农村实践大辩论 #2（广西僮族自治区·红旗人民公社红旗生产大队）
  // ==========================================================================
  buildNightMassDebate({
    id: 'v12_mass_1963_marxism_workpoints',
    year: 1963,
    season: 'winter',
    step: 3,
    title: '冬夜晒坪辩真经：按劳分配、同工同酬与干部下地',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    body: [
      '1963年冬至夜，霜气漫过桂北山谷。红旗大队晒谷场避风廊下挑起四盏煤油马灯和一盏汽灯，桌上摊开去年九月八届十中全会通过的《农业六十条》定本、各生产队全年工分总册与干部误工补贴明细表。几户妇女一边纳着厚棉鞋底一边竖耳听辩，一场紧扣社会主义教育、马列按劳分配原理与《六十条》规矩的群众夜辩热火朝天地拉开了帷幕。',
      '经历过三年困难与队为基础的调整，社员们把目光盯准了最实打实的三杆秤：男女同工同酬兑不兑现、定额包工怎样防欺弱又不养懒汉、干部下地和社务误工补贴到底守没守住2%红线。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（啪地亮出秋收过秤挑谷底条，直迎灯光）“大伙儿今晚念马列、对照去年九月通过的《六十条》定本，我先替全大队姐妹问一句真经！马克思《哥达纲领批判》讲按劳动多少领消费品，可二队三队有些记工员仍按旧老规矩，男劳力挑一担谷十分、女劳力挑同样重的一担走同样远只记八分！这算哪门子按劳分配？！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长（强劳力代表）',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'normal',
        text: '（摆手申辩，嗓门洪亮）“秀英姐莫误会！挑谷插秧只要斤两质量一样，我一队头一个举手赞成男女同分！我真正烦的是现在有些活计还搞‘死分活评’大锅饭——出工磨洋工、犁田漏半尺，到年底照样拿八分底分！照我看明年干脆全盘搞小段定额包工，干多少活算多少分，一分不白给！”',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员（代病弱户发声）',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'sad',
        text: '“树根叔，治懒汉大伙儿都赞成，可我替刚退疟疾烧的弱劳力户和家里拖着三个娃的婶子说句实话：全盘硬推纯定额包工，肥活轻松活全叫手脚快的强手抢先干完，剩下远坡难啃的硬土留给弱劳力户，一冬挣不够口粮分，大伙儿还敢不敢生病？”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“春莲这话讲得公道！强劳力怕大锅饭吃亏，弱劳力怕包工被挤到墙角。要是把农活按轻重难易合理分档，强手干重活挣高定额、老弱干细活也有实打实的定额，再另走公益金照应病残困难户，两头不混账不就公道了吗？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '“不仅要看干活，还得看质量验收！去年有后生抢定额插秧像撒豆子一样稀，水一冲漂起半亩！光计件不验质，定额包工也会走偏！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '青年记工员（刚扫盲结业）',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'normal',
        text: '（手里捧着刚抄干净的干部出勤簿，声音清脆却带几分紧张）“各位叔伯婶娘，咱刚才辩完了社员，还有一笔大伙儿私底下议论最多的账——干部的工分！我对照今年《六十条》定本第五十条算了一遍：生产队干部因公误工补贴一般不超总工分百分之一，加上大队半脱产干部补贴合计绝对不能超过百分之二！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'angry',
        text: '（旱烟杆一敲木桌，目光如电扫过干部席）“小阿禾算得灵醒！马列书里早警惕公职人员变成骑在百姓头上的老爷，中央更年年喊干部不脱离劳动！今天当着汽灯面，老会计把今年大队和各生产队干部开会误工补贴占了总工分几厘几毫、有没有人同一上午既记下田工分又报开会补贴，一笔笔亮给乡亲们看！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（坦荡推开红线补贴总账递给场边老农传看）“阿满伯请验！今年全大队加四生产队干部因公误工补贴合计占总工分百分之一点六二，严守百分之二红线没越雷池半步！莫支书、梁队长下田插秧挑石方挣的是实打实的农活工分，同社务补贴分两栏记、绝不重记！唯独上月二队有半天开会漏划出勤考勤，我已红笔更正扣回五分！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队青年农技骨干',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '“红笔更正不擦抹，这才是真亮底！不过我提个建议：往后每季末不仅公示社员工分，把干部亲自下地干了多少天农活、领了多少社务补贴单列一张大榜贴在晒谷场墙上，谁懒谁馋谁想占便宜，四百八十户眼睛雪亮盯着！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '（搓着满手老茧朗声笑道）“好！我梁福生头一个赞成晒干部下地榜！脚底不沾泥，嘴上讲按劳分配腰杆就不硬！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '“干部下地榜立住了，那姐妹们的同工同酬、定额防欺弱和质量验收三条，今晚也请支书一道敲定！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '“马列主义不是挂在墙上的空经文，落到红旗村就是‘按劳公道、男女同酬、老弱有托、干部下地守两厘红线’这四句硬话！大伙儿听好了，今晚咱们就拿定明春新章程！”',
      },
    ],
    choices: [
      {
        id: 'marx63_four_pillars',
        label: '定“按劳四柱”新规：男女同质同分、农活分档定额加质量验收、公益单列托弱、季末张榜晒干部下地与2%补贴',
        hint: '把男女同工同酬写死在各队计分细则里；推行轻重分档小段定额包工并设质检员验收，弱劳力户优先配适宜细活兼走公益金扶助；每季张榜公示干部下田实天数与社务补贴占比。',
        effect: {
          trustDelta: 6,
          moraleDelta: 6,
          auditRiskDelta: -4,
          cadreCorruptionDelta: -6,
          setFlag: 'mass_1963_four_pillars',
        },
        outcomeText: '冬至夜的晒谷场沸腾起来，妇女们笑着拍手，强劳力户和弱劳力户各自算清了明白账，老贫农黄阿满摸着墙上新订的“干部下地公示榜”木框连说三个好字。往后开春评工，男女挑谷插秧同质同分，农活质量立见起色，干部们扛起锄头下泥田的身影也成了红旗村最硬的招牌。',
      },
      {
        id: 'marx63_strict_quota_first',
        label: '优先推行严格定额包工与质检提效，干部补贴照章守2%红线，男女记分与弱户配活交各生产队自议',
        hint: '重点抓紧一至四队小段定额包工与质量扣分奖惩以根治窝工，干部严格守住2%补贴线并坚持下地，但男女记分换算和弱户照顾细则下放各队社员大会自行商定。',
        effect: {
          grainDeltaJin: 900,
          trustDelta: 2,
          moraleDelta: 3,
          auditRiskDelta: -2,
          setFlag: 'mass_1963_quota_first',
        },
        outcomeText: '严明的定额包工与质检很快刹住了出工磨洋工的毛病，一队和四队的冬修及春耕效率明显抬升。只是各生产队自行议定男女记分尺度参差不齐，三队几名妇人仍为半工分的差额心里别扭，莫秀英叹着气决定开春后再逐队替姐妹们据理力争。',
      },
      {
        id: 'marx63_soft_bottom_eval',
        label: '顾虑定额包工引起强弱摩擦，维持温和死分活评与口头表扬，不单列干部下地公示榜免伤和气',
        hint: '担心定额和张榜公示让个别干得慢的社员与部分队干部下不来台，继续沿用旧底分评议办法，只口头要求干部多下地、队里多照看弱户。',
        effect: {
          grainDeltaJin: -600,
          trustDelta: -3,
          moraleDelta: -4,
          auditRiskDelta: 3,
          setFlag: 'mass_1963_soft_eval',
        },
        outcomeText: '散会时表面上和和气气没红脸，可韦树根憋着一肚子气走出晒坪，莫秀英也把秋收挑谷条默默叠回衣袋。到了次年春耕，几个爱躲清闲的社员照旧磨洋工拿底分，勤快人看在眼里渐渐泄了劲，干部出勤不晒榜也让暗地里的猜疑悄悄滋长。',
      },
    ],
  }),

  // ==========================================================================
  // 夜会 #4：(1966, 'autumn', 0) 立秋 · 1966年8月8日后（立秋旬间）
  // 秋夜大字报灯火：《十六条》、破四旧与“要文斗不要武斗”大辩论
  // ==========================================================================
  buildNightMassDebate({
    id: 'v12_mass_1966_big_character_poster',
    year: 1966,
    season: 'autumn',
    step: 0,
    title: '秋夜大字报灯火：〈十六条〉、破四旧与“要文斗不要武斗”大辩论',
    speakerName: '赵卫东',
    speakerRole: '县城回乡串联中学积极分子',
    portrait: '/assets/portraits/red_guard_leader.png',
    body: [
      '1966年立秋刚过数日，广西壮族自治区红旗生产大队晒谷场公告墙前挂起两盏汽灯和煤油马灯，场外石道旁几支松明火把在虫鸣夜风里跳跃。墙上贴着刚从县报剪下的八月八日《十六条》全文，旁边却赫然多出几张墨汁未干的大字报，桌上还摆着一份不知何处转抄进山、被人另添刺眼标题的《炮打司令部》抄件。',
      '城里学校风声刚吹进山谷，年轻积极分子跃跃欲试要掀“走资派”、扫祠堂“四旧”，老农、教员与妇女代表却死死盯着账本、水碑与刚刚返青的晚稻田。这一夜的火光，将决定红旗村能不能守住“要文斗不要武斗”的底线。',
    ],
    dialogueBeats: [
      {
        speakerName: '赵卫东',
        speakerRole: '县城回乡串联中学积极分子',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '（拍着贴满墙的大字报高声宣讲）“乡亲们！八月八日《十六条》登报啦，县城里已经成立文革小组，城里还传抄出中央领导写的大字报《炮打司令部》！听说墙上已经有人点名道姓了——咱们红旗大队前几年照工作队要求查账定工分、留着老祠堂匾额和陈年族谱，今晚必须造反扫四旧、揪出村里的走资派！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队青年骨干（热血上头）',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'angry',
        text: '“对！《十六条》号召放手发动群众大鸣大放！大队干部这些年有没有官僚架子、有没有偏心，今晚就该贴满大字报好好轰一轰，把旧风俗旧牌匾全扫出山谷！”',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员兼夜校代课教员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '（扶稳眼镜走到马灯下，逐字比对那份手抄件，神色沉静）“赵同学慢着！我刚读完你手里那份转抄本——《炮打司令部》正文里明明没写出任何具体姓名，怎么到了你这张抄纸上，抄的人在页眉另添了一行点名标题？公社没发正式文件、报纸也没登全文，拿来路不明的转抄猜测当铁证，合不合《十六条》精神？”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'angry',
        text: '（手按在陈年账匣上朗声发问）“再说前几年社教工作队进村查账，咱们四桌核清一分不差！你说我老覃和莫支书搞走资路线，请指出我这本七本账错在哪一笔、哪一分钱进了干部私兜？拿不出实账错处，纸一贴上墙就能把活人定成走资派吗？”',
      },
      {
        speakerName: '赵卫东',
        speakerRole: '县城回乡串联中学积极分子',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '“群众批判是政治大方向！就算账本上没抓着现钱毛病，平时只顾催工分抓稻谷、留着祠堂老牌匾和各家旧家书族谱，就是保护封资修四旧！明早我们就拿斧头进老祠堂砸匾烧纸！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（颤巍巍站起身，手里攥着一张发黄的旧拓片）“娃娃们要破求神拜佛的旧迷信，老汉我双手赞成！可老祠堂墙上嵌着清末民国修堰分水的石碑、有好几户家里还藏着烈士早年寄回来的老家书和分田地契！把记着水脉和亲人音信的实物统统当‘四旧’一把火烧了，这算哪门子革命？！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '“还有一句话问问大伙儿！刚抢完双抢插下晚稻，立秋正是返青除草追肥的要命节骨眼！刚才有几个毛头小子扬言明天要停工抄家、拉干部戴纸帽游村——《十六条》第六条白纸黑字写着‘要文斗，不要武斗’，白日停工动粗、半夜乱抄乡亲屋，三千亩晚稻减了产谁管两千四百人吃饭？！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '“批评干部作风、提工分水渠意见，贴在墙上让大伙儿看清，咱二队欢迎！可要是不分青红皂白把姓氏家谱扣成政治罪证、拿棍棒绳子捆人动粗，俺第一个站在队部门口挡着！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '“我把话讲透：《十六条》一面号召群众摆事实讲道理提批评，一面严明‘要文斗，不要武斗’、抓革命促生产！这两句话缺一不可——谁要动粗打人、砸毁公家仓库农具和水利碑刻，民兵排绝不答应！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队青年骨干',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '（听完老农、教员和队长的几番交锋，气焰消了大半，挠头低声道）“……阿满伯说的水碑和烈士家书确实烧不得，双抢刚插下的晚稻更误不得……可要是连大字报也不准贴、批评也不让提，大伙儿憋着气又怕上头说咱们压制运动……”',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员兼夜校代课教员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '“群众提批评意见和组织作出处分本来就是两码事！敞开专栏欢迎摆事实写意见，同时守死不抄家、不动粗、不毁实物、不误农时四道闸，才经得住往后回头看！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '“灯下话都摆透了！红旗大队绝不捂群众提意见的嘴，更绝不容无据乱扣帽、动粗武斗毁田产！今晚趁《十六条》墨迹尚新，咱们当众定下四条文斗护村铁律！”',
      },
    ],
    choices: [
      {
        id: 'cr66_civil_rules_protect',
        label: '立“文斗四铁律”：设大字报专栏摆事实提意见，严禁武斗抄家、登记封存旧碑家书免毁、白天照常管晚稻',
        hint: '在晒谷场东墙专设意见专栏接受群众实名摆事实批评；民兵与老农共同清点登记水利石碑和私人信物入库封存防毁；严明“要文斗不要武斗”、白天照常抢管晚稻返青。',
        effect: {
          trustDelta: 6,
          moraleDelta: 4,
          politicalRiskDelta: 5,
          movementIntensityDelta: -4,
          setFlag: 'mass_1966_civil_rules',
        },
        outcomeText: '莫有成当众将《十六条》“要文斗，不要武斗”一句用红笔圈出，东墙开辟出敞亮的大字报意见栏，同时派梁福生与黄阿满将水碑拓片和几户旧信物逐件登记封入档案箱。赵卫东挑不出压制群众的把柄，覃国兴等本村青年也服气收了斧头，天亮后三千亩晚稻田里照旧秩序井然。',
      },
      {
        id: 'cr66_compromise_plaque',
        label: '允许白日收工后贴大字报并摘下祠堂旧匾改挂学习标语，但死守不抄民宅、不动粗、不误农时底线',
        hint: '为避免与回乡串联青年顶牛，同意摘下祠堂外陈旧木匾妥善收进杂物房并换挂新标语，允许晚间贴大字报鸣放，但严令绝不入户搜查私人信物、绝不武斗、绝不停工。',
        effect: {
          trustDelta: 2,
          moraleDelta: 0,
          politicalRiskDelta: 0,
          movementIntensityDelta: 4,
          setFlag: 'mass_1966_compromise_plaque',
        },
        outcomeText: '旧木匾被小心摘下送进队部暗仓，墙头换上了鲜红的《十六条》学习标语，串联青年总算息了砸门冲屋的火头。各户老家书和晚稻农活都平安保住，只是墙上日渐增多的大字报让几名老干部走过晒谷场时总忍不住放轻脚步，夜里的山谷多了几分沉甸甸的静默。',
      },
      {
        id: 'cr66_let_storm_run',
        label: '怕背上“压制运动”罪名放手让串联青年全权发动，停工两日扫四旧、任由无据大字报点名施压',
        hint: '担心出面阻拦被扣“阻挠革命”帽子，听任青年停工两天进祠堂清旧物、满墙张贴未经核实的点名批评大字报。',
        effect: {
          grainDeltaJin: -900,
          trustDelta: -6,
          moraleDelta: -5,
          politicalRiskDelta: -4,
          movementIntensityDelta: 12,
          setFlag: 'mass_1966_storm_unleashed',
        },
        outcomeText: '两日喧嚣过后，祠堂里几块记着旧年分水契约的石碑被敲裂了边角，两户老农藏在箱底的旧家书化成灰烬，几名清白的老队长也被无出处抄纸点得灰头土脸。晚稻除草误了火候，晒谷场上从此少了笑声，人人说话前都要先左右打量一眼墙头。',
      },
    ],
  }),

  // ==========================================================================
  // 夜会 #5：(1974, 'winter', 3) 冬至 · 1974年12月22日
  // 冬至夜会大辩论：批林批孔、“资产阶级法权”与屋后鸡鸭自留地
  // ==========================================================================
  buildNightMassDebate({
    id: 'v12_mass_1974_pilin_bourgeois_right',
    year: 1974,
    season: 'winter',
    step: 3,
    title: '冬至夜会大辩论：批林批孔、“资产阶级法权”与屋后鸡鸭自留地',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    body: [
      '1974年冬至夜，寒星高悬。红旗大队接通峡谷小水电拉起的两盏白炽灯泡把晒谷场照得亮如白昼，场边几位老农仍提着马灯照脚路。区里刚开完第二次贫代会、各地理论骨干正热议批林批孔与限制收入差距和“资产阶级法权”的旧论争，公社冬训巡查员借风进村，把矛头直指社员屋后养猪养鸡、冬闲编竹箕赶圩，还要求每晚加长夜校学习。',
      '黑板上写着冬至夜会日期，木桌上却赫然摊着一本《社员家庭交猪肥验收账》和一张《冬修水库夜间守渠轮班表》。白炽灯下，一场关于正当家庭副业、工分差距与夜校作息的真刀真枪辩论骤然打响。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '公社冬训理论宣讲巡查代表',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '（敲着黑板高声开讲）“红旗大队的社员听真啦！区贫代会刚收听完讲话，批林批孔要挖根子——咱们还要警惕商品交换和收入差距滋生‘资产阶级法权’！听说你们村不少社员屋后养肥猪、多养母鸡、冬闲编竹箕挑去赶圩换现钱，这不就是只顾自家捞钱、助长资本主义尾巴吗？！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队理论学习青年骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（翻着学习笔记犹豫着接话）“韦代表讲限制差距我听懂了一半——公社里确实传着外地有些郊区压副业、怕少数人赶圩挣私钱心散了不爱出集体工。可咱红旗大队今年冬修青石渡槽和农机厂，大家出勤全满了呀……”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（啪地把一本皱巴巴的《交猪肥验收账》拍在白炽灯下）“韦代表别光在黑板前念大词！请你低头看看我这本验收单：我每天天不亮挎竹篮去山脚割嫩猪草、切薯藤煮猪潲、下雨天钻猪圈换干垫草，一担担起圈挑出来的好圈肥，究竟是倒进我自家那巴掌大菜畦了，还是挑去交给了生产队的双季稻田？！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'angry',
        text: '“说得太对了！社员自家出猪草、工余辛辛苦苦喂大一头猪，一头给生产队交了十来担上等农家肥、一头出栏交售给国家食品站补城里肉篮子，家里换回几十块钱买盐巴煤油给娃缴学费！猪肥归了集体、肉猪交了国家，凭啥倒成了资本主义尾巴？！”',
      },
      {
        speakerName: '韦尚义',
        speakerRole: '公社冬训理论宣讲巡查代表',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '“嘴硬！就算交了点猪肥，谁晓得你们有没有白天躲懒去割自家猪草？再说每晚政治夜校必须学满两个半钟头，不把思想武装牢，心就往自留地和竹箕摊子上飘！”',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'sad',
        text: '（举着出诊药箱轻声却坚定地开口）“韦代表，昨晚连开三小时夜校到半夜十一点，三队张大婶家里老人发高烧没人煎药，二队两户壮汉半夜散会回来还要顶着严霜去水库换班守渠，今天白天干活差点栽进水沟！夜校学习难道连守渠、喂猪和照料病人的睡觉工夫都要全挤光吗？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'normal',
        text: '（提着马灯慢悠悠走到桌前，眼神亮堂）“我老汉一辈子听得懂实话：谁要是借口养猪编竹箕白天偷懒不出集体工、偷砍集体竹林、或者倒买倒卖投机，咱老贫农头一个批他！可像秀英、桂兰这样白天在集体田里出满勤、修渡槽流大汗，收工回家借月光割猪草编两只竹箕换盐吃，既壮了集体肥又活了自家灶，到底碍着谁的社会主义了？”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（推了推老花镜，将三样底单并排摊在桌上）“从财务上看更明白！咱年终翻三样底单：队里批的辅助饲料、社员交队的优质圈肥、食品站售猪款，一笔是一笔！一九六二年中央通过的《农业六十条》早就明确，只要不妨碍集体生产，少量自留地和家庭养猪副业本就是集体经济的必要补充，不是挖集体墙脚！”',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗大队夜校教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'normal',
        text: '“而且夜校学批林批孔，本来是帮乡亲识字明理、批掉轻视劳动妇女的旧孔孟之道！如果硬把夜校拉成熬鹰一样的长会，把妇女喂猪看娃、青壮守渠睡觉的时间全耗干，那不是帮社员长志气，是折腾社员！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“我三队社员心里最盼的，就是大队给句准话——明早屋后那口肥猪还准不准喂？这季交队的猪肥工分和肥料款，到底算不算数？”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“支书，白炽灯底下两千多双眼睛全望着你呢！既要顶住外面乱压副业的偏风，又要立住‘先集体后家庭、不耽误出工’的正规矩，今晚这一锤得落稳！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'angry',
        text: '“乡亲们听清了！批林批孔学理论咱认认真真办，可拿‘资本主义尾巴’的帽子去砸庄稼人交肥养猪的活计、拿熬夜长会去毁守渠农活，我莫有成绝不答应！今晚立下明章！”',
      },
    ],
    choices: [
      {
        id: 'pilin74_clear_boundary_protect',
        label: '划清“正当副业”与“投机弃农”红线：保屋后养猪养鸡与交肥兑账，夜校限一小时且准守渠病护户请假',
        hint: '明文规定凡集体出勤达标、不损集体林木者，屋后养猪鸡、按实交肥兑工分款和工余编竹箕换日用一概保护；严禁弃农投机；夜校每晚严控一小时、轮值守渠与照护病号一律免熬夜。',
        effect: {
          cashDeltaYuan: 110,
          trustDelta: 6,
          moraleDelta: 6,
          politicalRiskDelta: 6,
          fatigueDelta: -3,
          setTailCuttingStrict: false,
          setFlag: 'mass_1974_protected_sideline',
        },
        outcomeText: '莫有成一锤敲定“先满集体勤、护实家庭肥、夜校不熬鹰”三条铁规，晒谷场上顿时响起满堂欢呼。莫秀英紧紧攥着交猪肥验收单笑红了眼眶，梁春莲和守渠汉子们也松了大口气。韦尚义黑着脸记了几笔扬长而去，可整个冬天红旗大队稻田攒满了上等圈肥，家家户户也稳稳攒下了过年盐油钱。',
      },
      {
        id: 'pilin74_coop_pig_and_shorter_school',
        label: '推行“家养队收、统一交售”稳妥过渡，保留屋后猪鸡但暂由供销代销竹编，夜校改作隔日轮学',
        hint: '保住社员养猪养鸡和按质兑付交肥款，但为避开赶圩被查风头，冬闲竹编由大队副业组统一代交供销社再按件发款；夜校改隔日开班、避开水库值班时段。',
        effect: {
          cashDeltaYuan: 50,
          trustDelta: 3,
          moraleDelta: 2,
          politicalRiskDelta: 1,
          setTailCuttingStrict: false,
          setFlag: 'mass_1974_coop_sideline',
        },
        outcomeText: '社员屋后的猪圈鸡笼安稳保了下来，交肥验收单照旧一笔不差兑现，冬闲编出的竹箕由队里统交供销社虽少了几毛散卖零钱，却免了乡圩路口被截查的提心吊胆。夜校隔日开班后，陈文静把识字算账融进讲课里，守渠与照料病人的社员终于能睡上安稳觉。',
      },
      {
        id: 'pilin74_strict_ban_and_long_school',
        label: '顺应巡查口径压减家庭养猪鸡数、严禁私自赶圩卖竹编，坚持每晚开足两小时批林批孔理论夜校',
        hint: '为避免公社冬训会点名通报，下令严控各户养殖数量、停发零星自留副业集市通行，要求除重病外全体社员每晚到夜校学满两小时。',
        effect: {
          cashDeltaYuan: -75,
          grainDeltaJin: -700,
          fatigueDelta: 6,
          trustDelta: -6,
          moraleDelta: -6,
          politicalRiskDelta: -5,
          movementIntensityDelta: 10,
          setTailCuttingStrict: true,
          setFlag: 'mass_1974_strict_tail_cut',
        },
        outcomeText: '白炽灯下没人再高声争辩，几户妇女默默攥着交猪肥验收单低头走出晒谷场。半个月后，韦尚义在公社冬训简报里夸红旗大队堵路彻底，可生产队春耕缺了大批优质猪圈肥，不少人家寒冬连给孩子扯尺棉布的现钱都没了着落，熬夜听会的社员白天在田埂上连连打着哈欠。',
      },
    ],
  }),
];
