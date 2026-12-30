/**
 * 第五幕（1979–1983）体制转轨“四刀”纪实文稿与 1983–1990 年代四维历史遗产档案
 * 保留 `archive` 导出供引擎结算调用，同时提供四刀全流程文稿、群众大会多方发言与四维终章档案。
 */

import type { Act5LegacyEndingId, TransitionDisposalState } from '../engine/types';

// ============================================================================
// 一、引擎结算主档案表（严格保留原导出名与元组签名，供 actions.ts 直接读取）
// ============================================================================

export const archive: Record<Act5LegacyEndingId, [string, string]> = {
  unified_township_enterprise: [
    '分田不分厂：山坳里的灯火',
    '一九八四年后，大队修配厂换挂乡办企业新牌，照旧承接本村河谷双季稻农忙机耕、电碾与干渠岁修，也开始往县城和邻乡接铸件、农具与红砖订单。当年跟着陈文静、覃国兴在油灯下学车床与记账的本地青年成了领班师傅，不用背井离乡也能在家门口领到稳当工钱；村小学翻修了红砖瓦房，五保老人与旧卫生室在厂里上交的提留中守住了底线。九十年代的桂北山坳里，渠水声、车床嗡鸣与晒谷场上的稻香接续成了一条难得的就地工业化生路。',
  ],
  sturdy_water_migration: [
    '渠水犹丰，儿女远行',
    '八十年代至九十年代，二十六年冬修攒下的峡谷水库、青石干渠与石堰梯田依旧硬朗。清淤名册换了好几轮新名字，河谷与缓坡年年稳打双季稻，家家米缸再没见过底。只是田块拆细之后、作坊未成气候，几亩山地喂得饱肚皮却拴不住长大的儿女。八十年代末起，在村校和农中识得字、算得清账的年轻人一批批背起蛇皮袋，在公社路口搭上南去广东、福建的长途班车。腊月里寄回的汇款单在村口起起了头一批红砖楼，晒谷场上却渐渐只剩老人、妇孺和依旧清亮流淌的青石渠水。',
  ],
  hollow_factory_privatized: [
    '厂门还在，账本换了主人',
    '机具与厂房名义上留在了村里，可少了公开核账与社员约束，承包合同几年一改，上交集体的租金越来越薄，大修欠账与坏账却全挂在村账头上。九十年代初，承包人靠着公家留下的车床、熟客和外县订单发了家，在乡街口盖起了贴白瓷砖的新楼，随后借口连年亏损低价买断了全套设备；老机手被拖欠着工钱散了伙，电碾磨房断了电，五保老人与村卫生室再没等来当初写进合同的分红明细。两千四百人一担一锄攒出来的集体家底，终究在糊涂账里悄悄换了门庭。',
  ],
  fragmented_decline: [
    '窄埂荒渠，各奔前程',
    '连片水田和石堰梯田划作无数条窄埂碎地，农机变卖散尽，水牛重新拉起了木犁。没了冬修清淤的统管班子，几场暴雨下来，二队渠尾与三队高坡的支渠陆续淤塞断流，好些远坡望天田干脆撂了荒。村卫生室锁上木门后，遇上急病只能抬着竹担架翻山去乡医院；弱劳力户与留守老人守着几分薄田勉强糊口，青壮劳力则被迫一波接一波挤上南下打工的绿皮车与长途大巴。桂北群峰依旧青翠，只是红旗村曾热火朝天的晒谷场，在九十年代的暮色里静得听得见风声。',
  ],
};

// ============================================================================
// 二、第五幕（1979–1983）体制转轨“四刀”叙事文稿
// ============================================================================

export interface Act5SpeakerQuote {
  speakerName: string;
  speakerRole: string;
  portrait: string;
  quote: string;
}

export interface Act5CutOptionCopy<T extends string = string> {
  id: T;
  title: string;
  subtitle: string;
  documentNote: string;
  aftermathLine: string;
}

export const ACT5_TRANSITION_PREAMBLE: {
  dateLabel: string;
  location: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  openingVoices: Act5SpeakerQuote[];
} = {
  dateLabel: '1983年春 · 政社分设与家庭联产承包转轨清册',
  location: '红旗生产大队部（原红旗高级社旧址）',
  title: '风向已变：生产大队体制转轨资产处置清单',
  subtitle: '一九五七年白露到一九八三年春，二十六年集体台账行至交接关口',
  paragraphs: [
    '自一九七九年夏粮调价起，桂北山乡的风声一年紧过一年。县委工作组长周振华再次住进红旗大队部，摊在木桌上的不再是农建冬修计划，而是一叠盖着县农委红印的《生产大队体制转轨资产处置清单》。',
    '一九八二年中央《全国农村工作会议纪要》写明土地承包经营归户，土地集体所有权不变，大型农机、水利与社队企业可因地制宜统一管理或合理处置，严禁任意拆毁公共财产。可真落到红旗村四百八十户、三千亩地、二十六年攒下的家底头上，每一笔签字都像一刀落在肉上——田怎么划、厂和机子怎么留、公益金归零后老人病人和干渠谁来管，最后全村老少又该往哪条路走？',
  ],
  openingVoices: [
    {
      speakerName: '周振华',
      speakerRole: '县委农村体制转轨工作组长',
      portrait: '/assets/portraits/zhou_workteam.png',
      quote:
        '“莫有成，从六五年四清到六七年春耕，咱们打了一辈子交道。今天我不是来逼你一刀砍光的——县里要求今年春耕前落实家庭承包，同时把集体财产、债权债务、五保医疗和水渠养护一件件立下字据。怎么签、留什么、分什么，必须经你这个支书和全村社员亲手过堂。”',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队老会计（即将退账）',
      portrait: '/assets/portraits/qin_dequan_elder.png',
      quote:
        '“五七年你接手那天，社里只有泥砖漏仓、八十头牛、两千六百块现钱。如今二十六年七本账全在架上码着，每一块石堰、每一台机子都有原始凭单。分与留都是历史，只求咱们封账这一天，一分不糊涂、一笔不留冤债。”',
    },
  ],
};

/** 第一刀：切分土地（承包经营权到户，连片田块拆碎，大型农机退回场院） */
export const ACT5_CUT1_LAND_SPLIT = {
  cutNumber: 1,
  tag: '第一刀 · 切分土地',
  title: '按人头肥瘦远近搭配，包干到户丈量签印',
  documentTitle: '《红旗大队三千亩耕地家庭承包丈量底册》',
  narrative: [
    '四个生产队的社员挤满了晒谷场，老会计与各队代表拉着皮尺走了整整七天。三千亩耕地按人口与劳力兼顾、肥瘦远近搭配抓阄签册：每户手里都同时分到了一队河谷两三丘肥水田、二队半坡几条缓坡地，外加三队远坡几分红薯玉米地。',
    '分的是承包经营和交够国家、留足集体后的余粮自主权，土地所有权仍归集体。可当四百八十户各自垒起窄窄的新田埂、插上竹片界桩，二十六个冬天肩挑背扛推平的连片方田，一夜之间重新碎成密密麻麻的细长条块。',
    '田埂变窄、地块变碎，工农-12手扶拖拉机进一块七分田掉个头就耽误半晌，更碾不过邻户刚插好秧的田界。机手们默不作声地把拖拉机倒出了河谷水田，一字排开停回大队部空院里。',
  ],
  voices: [
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng_elder.png',
      quote:
        '“老莫，你看河谷那片六百亩好田，五八年到七六年咱们硬把一百多条曲里拐弯的田埂拉直连成了大块。今天一户划成三四条，往后各家照料自家禾苗准比从前细心十倍，可大机子再想一口气犁穿整个河谷，怕是不容易了。”',
    },
    {
      speakerName: '黄月珍',
      speakerRole: '红旗大队粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen_elder.png',
      quote:
        '“按户签完《分田丈量底册》，往后秋收打下的稻谷各自挑回自家谷仓。大队中心仓只收公粮和提留，我这串挂了二十六年的铜钥匙，头一回觉得轻得发慌。”',
    },
  ] as Act5SpeakerQuote[],
  actionTitle: '在《分田丈量底册》落笔盖章',
  actionSubtitle: '确认全村四百八十户肥瘦远近搭配方案，保留公用田间道与水渠通行权，机车退回场院待议。',
};

/** 第二刀：处置农机与社队工厂（折卖分钱 / 厂长承包 / 统分结合集体保留） */
export const ACT5_CUT2_FACTORY_DISPOSAL: {
  cutNumber: number;
  tag: string;
  title: string;
  documentTitle: string;
  narrative: string[];
  voices: Act5SpeakerQuote[];
  options: Act5CutOptionCopy<NonNullable<TransitionDisposalState['factoryDisposalChoice']>>[];
} = {
  cutNumber: 2,
  tag: '第二刀 · 处置农机与社队厂房',
  title: '手扶拖拉机、抽水机、电碾磨房与修配厂归属裁定',
  documentTitle: '《红旗大队固定财产、农机具与社队工厂处置协议》',
  narrative: [
    '土地承包到户，并不意味着大队部院里停着的手扶拖拉机、柴油水泵、电碾磨房和那间从三间旧厢房起步的农机修配厂必须跟着拆散。中央纪要明确写着，大型农机与现有社队企业可以继续统一经营，也可以按股折价或承包运营。',
    '院子里围满了社员：有人攥着空口袋盼着把机具和厂房折价卖掉、先清债再按股分一笔现钱回家买种买肥；有人提议保留集体名义、把工厂包给精明能干的厂长或老机手按年交租金，但老会计直摇头——若没有硬扎的公开查账与维修押金，怕只怕往后公家设备替私活连轴转、租金越交越少、欠账全推回村里；也有人舍不得二十多年一锤一瓦攒出来的家业，盼着田包到户、厂和机耕班仍由集体统管联营。',
  ],
  voices: [
    {
      speakerName: '陈文静',
      speakerRole: '原下乡知青 · 县农机技术站挂职干部',
      portrait: '/assets/portraits/chen_zhiqing_mature.png',
      quote:
        '“莫支书，车间里那台车床和电焊机，是六九年我们跟本地十来个青年一肩一担抬进山坳、靠修锄头打零件一点一点换回来的。我七九年进城深造、今年毕业主动调回县农机站挂职，就是放心不下咱村这摊家业！卖掉分到每户头上不过几十块钱，一转眼就花光了；可要承包给个人，账目不公开、大修谁掏钱，白纸黑字若写不死，不出三年工厂名在实亡！”',
    },
    {
      speakerName: '覃国兴',
      speakerRole: '红旗大队机耕班负责人',
      portrait: '/assets/portraits/qin_guoxing_elder.png',
      quote:
        '“只要大队公积金家底够厚、厂子本身能接得住活、大伙儿信得过咱们这本公账，田归各户种、机耕和电碾由集体统一排班收费，既替弱户留了活路，也让山里娃有个学手艺挣工资的去处。”',
    },
  ],
  options: [
    {
      id: 'sell_divide',
      title: '清债折价变卖，余款按凭证份额分到各户',
      subtitle: '公开估价处置厂房机具，优先清偿贷款与欠薪，实收余款逐户点清签字领走。',
      documentNote: '固定财产逐件核销出账，往后村内不再留存集体机耕与电碾资产。',
      aftermathLine: '折价变卖款按股发放到四百八十户手中，修配厂木门上了大锁，电碾磨房从此静了下来。',
    },
    {
      id: 'contract_director',
      title: '保留集体名义，实行“厂长负责制”承包经营',
      subtitle: '厂房与设备权属留在大队名下，由承包人自主接单用工，按合同定期向村里上交承包费。',
      documentNote: '若集体监督薄弱、审计松弛，公私账目极易混同，面临租金难兑与设备折耗失控之虞。',
      aftermathLine: '厂房与车床按册点交给承包人签字接管，车间烟囱照常冒烟，只是旧账本从大队部搬进了厂长屋。',
    },
    {
      id: 'keep_collective',
      title: '统分结合：田包到户，工厂与农机由集体统一经营',
      subtitle: '坚持账目季季公开、农忙优先低价为本村代耕碾米、农闲对外承接县乡加工订单。',
      documentNote: '须具备成气候的修配工业基础、殷实的公积金底子与深厚的干群凝聚力方可立稳脚跟。',
      aftermathLine: '全村代表在统分结合章程上盖了红印——田由各户精耕细作，厂与机耕班继续挂着红旗村的牌子运转。',
    },
  ],
};

/** 第三刀：福利账本归零（公益金结清，逐一签署五保、合作医疗与水库清淤三份请示单） */
export const ACT5_CUT3_WELFARE_DIRECTIVES: {
  cutNumber: number;
  tag: string;
  title: string;
  documentTitle: string;
  narrative: string[];
  voices: Act5SpeakerQuote[];
  items: {
    fiveGuarantee: {
      title: string;
      background: string;
      options: Act5CutOptionCopy<'household_levy' | 'stop_support'>[];
    };
    medicalStation: {
      title: string;
      background: string;
      options: Act5CutOptionCopy<'private_clinic' | 'dissolve'>[];
    };
    reservoirDredging: {
      title: string;
      background: string;
      options: Act5CutOptionCopy<'water_fee' | 'unmaintained'>[];
    };
  };
} = {
  cutNumber: 3,
  tag: '第三刀 · 福利账本归零',
  title: '集体公益金结清，逐一签批三份暮冬请示单',
  documentTitle: '《红旗大队公益金清户及三项公共事务交接请示单》',
  narrative: [
    '大队账桌上那本写满二十六年油渍的《专用基金·公益金》账页，今天画上了最后一道双红收尾线。不再统收统分之后，往年按比例提留的集体公益金已无固定进项，账面余额全数拨付末期医药与救济，自此归零。',
    '公益金可以归零，可村里活着的人和流着水的渠不会跟着销账。桌上并排摆着三份沉甸甸的暮冬请示单：三十位无儿无女的五保老人下个月灶头上的口粮、合作医疗室里那排药柜和卫生员的去留、以及峡谷水库与青石干渠每年开春的清淤补漏。每一份，都等着支书落笔签字。',
  ],
  voices: [
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying_elder.png',
      quote:
        '“这三十位五保老人里，有五七年挑土修塘闪过腰的老光棍，也有儿子早年没了的孤寡阿婆。从前合作社章程第五十三条保着他们一口热饭，如今公益金清了零，白纸黑字不把送粮照护落到人头上，这个冬天他们怎么熬？”',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队赤脚医生',
      portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
      quote:
        '“合作医疗室这排木药柜我守了二十六年，哪家老人犯老慢支、哪家娃娃半夜容易发急烧，摸黑伸手都能找着药格。工分补贴停了，我也没指望集体白养我一辈子；可三更半夜听见乡亲敲柴门喊‘梁医生救娃’，我实在舍不得熄掉这盏药灯。只要给大伙儿留个抓药看病的口子，自负盈亏我也愿守下去。”',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman_elder.png',
      quote:
        '“还有咱们那条青石干渠！从五七年挖到八三年，两千四百人扛石砌坎才把水引到二队渠尾、三队高坡。往后没了冬修派工班，要是连清淤管水也没个硬章程，不出三年汛期泥沙就得把干渠堵死，到那时上下游抢水打架，寒露风一来谁来担这个责？”',
    },
  ],
  items: {
    fiveGuarantee: {
      title: '请示单一：三十位五保老人供养与照护',
      background:
        '全村三十名五保对象年迈无依，已无法独立耕种承包田。集体粮仓停止统发口粮后，须明确下月起由谁供粮、谁上门照看。',
      options: [
        {
          id: 'household_levy',
          title: '订立村规按户摊派供养粮，分片落实邻里照护',
          subtitle: '将三十位老人逐名造册，各承包户按田亩比例交纳供养稻谷与柴火，指定近邻按月送粮探视。',
          documentNote: '写入家庭承包附约，由村里留任干部按季核验到户实粮。',
          aftermathLine: '三十位五保老人的名字抄进了每家每户的承包附约，各队轮流挑粮上门。',
        },
        {
          id: 'stop_support',
          title: '停签集体统保单，转由亲邻自愿帮衬与乡民政候补',
          subtitle: '不再向承包户强制摊派供养粮，结清最后一笔公益金余款后，请亲邻照应并报乡里申请零星救济。',
          documentNote: '集体统保名册就此合卷封存，往后口粮与医药全凭乡级救济与邻里情分。',
          aftermathLine: '最后一份供养单盖上停办红章，几位孤寡老人攥着余款站在寒风里久久未走。',
        },
      ],
    },
    medicalStation: {
      title: '请示单二：合作医疗室与赤脚医生去留',
      background:
        '集体工分补贴取消后，梁春莲等半农半医卫生员失去生活保障，大队合作医疗室的药柜、针筒与草药房何去何从？',
      options: [
        {
          id: 'private_clinic',
          title: '药柜折价移交，卫生员转为自负盈亏个体诊所',
          subtitle: '留住梁春莲等医护人员继续在村里挂牌看诊，药费与出诊费由看病农户按次自付结算。',
          documentNote: '村内仍保留就近求医问药之处，但公共防疫与贫困户免费诊疗不再由集体兜底。',
          aftermathLine: '合作医疗木牌换成了个体卫生所招牌，药柜还亮着灯，只是抓药得先掏现钱。',
        },
        {
          id: 'dissolve',
          title: '清点余药封门撤站，交回合作医疗室钥匙',
          subtitle: '剩余药品按账交回公社卫生院抵账，卫生员回自家承包田务农，医疗室房屋收回另作他用。',
          documentNote: '红旗村自建医疗点就此裁撤，村民看病抓药须步行翻山前往公社或乡卫生院。',
          aftermathLine: '梁春莲仔细擦净最后一个玻璃药瓶，把医疗室铜锁钥匙轻轻放在了大队部桌上。',
        },
      ],
    },
    reservoirDredging: {
      title: '请示单三：峡谷水库与青石干渠岁修清淤',
      background:
        '冬修义务工制取消后，桂北汛期泥沙与杂草极易淤塞干支渠口。按桂林各县实情，无专人管护的渠段不过数载便会大幅缩减实灌面积。',
      options: [
        {
          id: 'water_fee',
          title: '组建管水小组，按受益田亩收水费、排班轮流清淤',
          subtitle: '留用老渠工定时启闭水闸，各受益户按亩交纳水费或折工出勤，确保干渠与尾渠岁岁通水。',
          documentNote: '水费收支张榜公示，渠尾弱户酌情减免，延续二十六年修成的水利命脉。',
          aftermathLine: '各队推举出新任管水员，开春第一场雨前，青石干渠两旁又排起了清淤的队伍。',
        },
        {
          id: 'unmaintained',
          title: '解散常年渠工班，各家田口支渠自管自疏',
          subtitle: '不再统一摊收水费与派工，各承包户自行清理门前毛渠，水库大坝与干渠大修待报乡里统筹。',
          documentNote: '无人统筹清淤的跨队干渠与渡槽接头，将直面汛期泥沙与年久失修的考验。',
          aftermathLine: '常年渠工班散了伙，水库闸房落了灰，上游争水、尾渠积泥的拌嘴一天天多了起来。',
        },
      ],
    },
  },
};

/** 第四刀：最后的群众大会（强劳力户 vs 弱劳力/老人/妇女/知青的真实撕裂与历史投票） */
export const ACT5_CUT4_FINAL_ASSEMBLY: {
  cutNumber: number;
  tag: string;
  title: string;
  dateLabel: string;
  location: string;
  narrative: string[];
  speeches: Act5SpeakerQuote[];
  voteOptions: Act5CutOptionCopy<NonNullable<TransitionDisposalState['finalAssemblyVote']>>[];
  closingLedgers: Array<{ name: string; scope: string }>;
} = {
  cutNumber: 4,
  tag: '第四刀 · 最后的群众大会',
  title: '一九八三年春 · 红旗生产大队最后一次社员群众大会',
  dateLabel: '1983年4月',
  location: '红旗村青石板晒谷场',
  narrative: [
    '四月的春风带着油桐花味掠过青石板晒谷场。大喇叭最后一次把四百八十户社员喊到一块儿——老人拄着竹杖坐在前排石阶上，壮劳力蹲在稻场东头，妇女和青年围在老榕树下。',
    '没有人说谁是坏人，也没有谁能替别人过一辈子。一队的强劳力想趁着身子骨硬朗早出晚归多打余粮，盼了半辈子自己当家作主；可弱劳力户、五保老人、渠尾妇女和在村里熬出头的技术青年，眼里盯着的是明天断了水、病了人、停了机之后无处着落的日子。',
    '二十六年并肩挑石、抢收、算账的乡亲们，在这片亲手铺平的青石板晒谷场上，面对面吐出了心里最实在的话。',
  ],
  speeches: [
    {
      speakerName: '韦树根',
      speakerRole: '一队强劳力户代表',
      portrait: '/assets/portraits/wei_shugen_elder.png',
      quote:
        '“莫支书，大伙儿一块干了二十六年，谁偷过懒谁流过汗咱心里都有数！我家五个全劳力，从前天天早起半个时辰下地，到头来分红还得等大队拉平。如今包干到户，交够国家的、留足集体的，剩下全是自家饭锅里的！我不是不顾大伙儿，柴油价贵、水渠要修我都认摊钱——可地，我要彻底包回自家手上自己干！”',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '老贫农代表（年逾八旬，代弱劳力户与五保老人发言）',
      portrait: '/assets/portraits/huang_aman_elder.png',
      quote:
        '“树根说得实在，壮劳力想多挣口干饭不犯法。可我老汉活过五七年、熬过六零年，只问大伙儿一句掏心窝子的话：全村九十户老弱病残、三十位无儿无女的五保老人，往后农忙雇不起牛、生了大病借不着钱、连挑一担水都直不起腰，彻底拆散了各顾各，谁去推开他们那扇漏风的门？”',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '妇女代表（二队渠尾农户）',
      portrait: '/assets/portraits/mo_xiuying_elder.png',
      quote:
        '“田可以分到各户种，我没意见！可二队渠尾几百亩田靠的是大家伙一起清渠轮灌，全村一百五十个姐妹靠的是那座电碾磨房才腾出手带娃认字。要是连水利、电碾和村里这口公锅底子全拆个精光，明儿个放水打架、夜里重新推石磨，受苦最深的还是咱们女人和娃儿！”',
    },
    {
      speakerName: '陈文静',
      speakerRole: '原下乡知青 · 县农机技术站挂职干部',
      portrait: '/assets/portraits/chen_zhiqing_mature.png',
      quote:
        '“六八年冬天我背着一本算术书走进红旗村，七九年考学进城深造、八一年回村与大家重唱山歌，今年毕业主动申请调回县农机技术站挂职返乡协助红旗村。农中带出来的几十个孩子会画图、会修机、会记复式账——如果把厂子和机耕班留住，实行统分结合，山里的年轻人不用背井离乡也能靠手艺养家；要是今天把厂卖散了，不出几年，这些识字的娃怕是要全走出大山去谋生了。”',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '三队老队长',
      portrait: '/assets/portraits/pan_shoushan_elder.png',
      quote:
        '“我守了三队九百亩石堰梯田一辈子。包产到户，各家锄自家地里的草肯定比大呼隆干净；可一场山洪下来冲垮二十丈石堰，靠一户人家几把锄头，累死在坡上也砌不回去！田分人手、水电农机留个主心骨，才对得起这片山。”',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng_elder.png',
      quote:
        '（环视晒谷场上四百八十户熟悉的面孔，声音低沉而清亮）“乡亲们，从一九五七年白露推开社部木门，到今天一九八三年春，咱们一起扛过荒年、算过七本账、砌过青石渠、办过夜校和修配厂。今天这最后一票，谁的赞成、谁的异议，咱们一字不落全记进《大会异议与复议簿》，连同《田亩簿》《机厂账》《暮冬三单》一起封存交班。来吧，为红旗村往后的路，举手表决！”',
    },
  ],
  voteOptions: [
    {
      id: 'unified_collective',
      title: '统分结合：土地包干到户，水利、农机与社队工厂继续统管联营',
      subtitle: '尊重各户自主耕作积极性，同时以公开章程与民主查账保住集体机耕、社队企业与公共水利命脉。',
      documentNote: '四百八十户现场举手表决，附少数户异议备忘与下季复议条款一并归档。',
      aftermathLine: '老榕树下举起一片粗糙而坚定的手臂——地分给了各家，红旗村的渠水与厂房灯火被大伙儿留了下来。',
    },
    {
      id: 'split_household',
      title: '全面分户自主：耕地包干到户，社队事务按前议清册交割完结',
      subtitle: '彻底解除集体统一派工与经营束缚，按前三刀签定清册完成土地、机厂与公共事务移交，各户自主谋生。',
      documentNote: '二十六年生产大队集体台账就此正式封卷，政社分设后转由村委会按约接管。',
      aftermathLine: '表决落定，大喇叭缓缓停了声响。社员们各自揣着分田底册和结算单，踏着暮色沿着田埂走回自家灶火旁。',
    },
  ],
  closingLedgers: [
    { name: '《红旗村田亩承包底册》', scope: '逐块写明权属、承包户、肥瘦等级、灌溉轮次与公用机耕道。' },
    { name: '《农机与社队工厂交接总账》', scope: '列明原值折耗、出资归属、未结债权债务及大修责任人。' },
    { name: '《暮冬三单签批合卷》', scope: '归档三十位五保老人供养、卫生室药柜及水库干渠清淤去向。' },
    { name: '《一九八三年群众大会异议簿》', scope: '保留每一户不同意见、当日实账凭据及乡级复议回执。' },
  ],
};

// ============================================================================
// 三、1983 → 1990 年代四维历史遗产档案与结局详解
// ============================================================================

export type LegacyDimensionKey = keyof NonNullable<TransitionDisposalState['legacyDimensions']>;

export interface LegacyDimensionMeta {
  key: LegacyDimensionKey;
  title: string;
  subtitle: string;
  highNote: string;
  midNote: string;
  lowNote: string;
}

export const ACT5_LEGACY_DIMENSIONS: LegacyDimensionMeta[] = [
  {
    key: 'landAndWater',
    title: '土地与水利底盘',
    subtitle: '峡谷水库、青石干渠、石堰梯田与枯水季渠尾实灌保障',
    highNote: '水库大坝坚固，石渠渡槽贯通，岁修清淤不断，遇旱年河谷与缓坡仍能稳收双季稻。',
    midNote: '骨干水利尚存，近田保收无虞，但远坡支渠与尾水田在枯水季偶有争水缺灌。',
    lowNote: '年久失修兼地块碎裂，干支渠淤塞渗漏，高坡远田重回看天吃饭，部分瘦地渐渐撂荒。',
  },
  {
    key: 'industryAndMachinery',
    title: '工业与机械化水平',
    subtitle: '手扶拖拉机、修配机床、电碾动力、本地技工与订单造血能力',
    highNote: '机具配套齐全，修配与建材作坊站稳市场，成功转为乡镇企业，实现家门口就业与农忙机耕反哺。',
    midNote: '尚留部分农机与电碾或转入个体承包，农忙仍可付费代耕，但难以支撑成规模的本地工业吸纳。',
    lowNote: '集体农机与作坊解体散失，田间退回水牛木犁耕作，村里除了种粮再无本地务工去处。',
  },
  {
    key: 'educationAndHealth',
    title: '教育与医疗水平',
    subtitle: '全村识字率、村小与农中存续、诊疗可及性与妇幼防疫底线',
    highNote: '识字与农技人才成批涌现，村校朗朗书声不断，卫生所与防疫底子扎实，外出或留乡皆有一技傍身。',
    midNote: '基础识字普及，个体诊所维系寻常看诊，但大病自付沉重，村校与公共防疫投入日渐吃紧。',
    lowNote: '卫生室关门、农中停办，村民看病翻山跋涉，青壮年缺少文化与技能，在外打工只得卖苦力。',
  },
  {
    key: 'cohesionAndTrust',
    title: '政治与干群凝聚力',
    subtitle: '七本账清廉度、民主复议传统、五保兜底兑现与宗族邻里和睦',
    highNote: '二十六年清账廉政与开门议事深入人心，水费清淤与五保供养言出必行，遇大事全村仍能拧成一股绳。',
    midNote: '分户之后各谋生计，邻里大体和睦，但村集体号召力转弱，公共事务协调往往几经周折。',
    lowNote: '旧账疑云、资产流失或弱户断保伤了人心，村里议事再难齐心，各户守着自家门庭渐行渐远。',
  },
];

export interface Act5EndingArchiveDetail {
  id: Act5LegacyEndingId;
  headline: string;
  eraTag: string;
  leadParagraph: string;
  timelineSnapshots: Array<{ year: string; scene: string }>;
  closingEpitaph: string;
}

export const ACT5_ENDING_ARCHIVES: Record<Act5LegacyEndingId, Act5EndingArchiveDetail> = {
  unified_township_enterprise: {
    id: 'unified_township_enterprise',
    headline: '分田不分厂：山坳里的灯火',
    eraTag: '1983 — 1990年代 · 统分结合与就地乡镇工业化',
    leadParagraph: archive.unified_township_enterprise[1],
    timelineSnapshots: [
      {
        year: '1984—1986年',
        scene:
          '原红旗大队农机修配厂更名“红旗村农机修配与建材联营厂”，一队河谷按户包产、农忙统一预约手扶机连片代耕，单季亩产与农民手头余粮双双创下新高。',
      },
      {
        year: '1988—1991年',
        scene:
          '当年在农中跟陈文静、覃国兴学过制图与车床的二十多名本地青年成为厂里骨干，开始承接县城水泥预制件、农机配件与甘蔗压榨机维修订单，四队甘蔗也有了就近小糖坊加工。',
      },
      {
        year: '1994—1998年',
        scene:
          '村里用厂房上交利润翻修了青砖村小学，按国家新颁《农村五保供养工作条例》建起村办敬老小院，青石干渠岁岁清淤，晒谷场上傍晚仍能看见下班的青年与推谷的老人并肩而行。',
      },
    ],
    closingEpitaph:
      '二十六年的集体家底没有在转轨一夜散尽，而是在“分田不分厂”的制度接力里，托起了一座桂北山村自己的灯火。',
  },
  sturdy_water_migration: {
    id: 'sturdy_water_migration',
    headline: '渠水犹丰，儿女远行',
    eraTag: '1983 — 1990年代 · 稳产水利护农与南下务工大潮',
    leadParagraph: archive.sturdy_water_migration[1],
    timelineSnapshots: [
      {
        year: '1984—1986年',
        scene:
          '峡谷水库与青石干渠靠着各户签下的水费清淤契约照常通水。分田到户后各家精耕细作，早晚双季稻仓满囤实，村里再也没有出现过开春揭不开锅的荒月。',
      },
      {
        year: '1989—1992年',
        scene:
          '山多地窄、作坊未成规模，家家户户吃得饱饭却攒不下盖房娶亲的大钱。在村小学和农中读过书、懂算术认得图纸的年轻人，正月十六便背着行囊挤上公社路口开往珠三角与闽南的班车。',
      },
      {
        year: '1995—1999年',
        scene:
          '广东电子厂与建筑工地寄回的汇款单，让红旗村河岸边陆续竖起新式砖混楼房；只是平时走进村口，守着青石渠、照看稻田和孙辈的，多半已是鬓发斑白的上一代人。',
      },
    ],
    closingEpitaph:
      '前人用二十六个冬天修下的水利与学校，让后人不再挨饿、也给了他们识字看世界的底气——只是故乡的稻香，从此常要隔着一张南下的车票远远回望。',
  },
  hollow_factory_privatized: {
    id: 'hollow_factory_privatized',
    headline: '厂门还在，账本换了主人',
    eraTag: '1983 — 1990年代 · 承包失管与集体资产暗流失',
    leadParagraph: archive.hollow_factory_privatized[1],
    timelineSnapshots: [
      {
        year: '1984—1986年',
        scene:
          '修配厂与机具按承包合同交由个人打理，头两年尚按期上交租金。可村里再没坚持七本账公开复核，公私订单与配件采购渐渐混在一本私账里，谁也查不清盈亏。',
      },
      {
        year: '1989—1992年',
        scene:
          '承包人凭着大队留下的车床、熟路客户与低廉租金赚得盆满钵满，在乡街口盖起两层贴瓷砖小楼；大队账面上却年年挂着“设备老化、连年亏损”的赊欠条，电碾磨房也因拖欠电费停了机。',
      },
      {
        year: '1994—1997年',
        scene:
          '厂房与余下设备最终以极低折价买断改制，老机手拿着打折欠薪散了伙，村里原先指望靠厂房租金贴补的五保供养与合作诊所彻底断源。提起当年那笔糊涂转轨账，村口老树下至今仍有人叹气。',
      },
    ],
    closingEpitaph:
      '最伤乡亲心的从来不是穷，而是两千四百人一肩一担挣下的公产，在失去监督与透明之后，不知不觉换了主人。',
  },
  fragmented_decline: {
    id: 'fragmented_decline',
    headline: '窄埂荒渠，各奔前程',
    eraTag: '1983 — 1990年代 · 地块碎裂、渠淤失修与外流求生',
    leadParagraph: archive.fragmented_decline[1],
    timelineSnapshots: [
      {
        year: '1984—1986年',
        scene:
          '农机折卖分完，连片田地拆作细碎窄条，耕牛与石磨重新回到田头与灶间。头两年靠着分户干劲收成尚可，可没了统管渠工班，汛期冲下的泥沙悄悄淤浅了支渠与尾水口。',
      },
      {
        year: '1988—1991年',
        scene:
          '几场秋旱与暴雨过后，二队渠尾与三队高坡远田相继失灌，好些零碎瘦坡干脆荒出了杂草；村卫生室闭门后看急病成了难事，弱劳力多口户与留守五保老人的日子愈发拮据。',
      },
      {
        year: '1993—1998年',
        scene:
          '土地守不住生计，村里又无厂房可做工，青壮劳力只好成群结队南下广东、福建打工谋生，不少只读过几年小学的娃早早进了砖窑与流水线。空寂的晒谷场边，只剩老榕树在风里沙沙作响。',
      },
    ],
    closingEpitaph:
      '当连片田水、作坊与互助兜底一齐散去，每户人家的肩膀都必须独自扛起山村的风雨；好在山外世界敞开了门，一代代年轻人终究踩着泥路走了出去。',
  },
};

export function getAct5EndingArchive(id: Act5LegacyEndingId): Act5EndingArchiveDetail {
  return ACT5_ENDING_ARCHIVES[id];
}
