/**
 * 第二、三、四幕三场核心上级干部大会举证交锋剧本（1964 / 1967 / 1974）
 * 严格承接 1958 年秋《红旗人民公社筹备干部大会》的叙事张力与举证节奏：
 * - 1964 年秋：公社/县秋季农业工作会（抵制“单一抓粮”砍蔗毁桐，捍卫“以粮为纲，全面发展”）
 * - 1967 年春：县春耕督导组驻点评议大会（保春耕农时、背靠背核账、为老队长潘寿山争取“将功补过”复工）
 * - 1974 年冬：县委农业机械化现场会（与县委书记赵建国逐项过账，以自力更生实绩申领全套农机指标）
 */

import type {
  DebateFinalDecision,
  DebateIntroLine,
  DebateSessionState,
  DebateTestimony,
} from '../engine/types';
import { createDebate1958Session } from './debate1958';

type DebateKey = DebateSessionState['debateKey'];
type LaterDebateKey = Exclude<DebateKey, 'debate_1958_leap'>;

interface LaterDebateBlueprint {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  minBrokenRequired: number;
  introLines: DebateIntroLine[];
  testimonies: DebateTestimony[];
  finalDecisions: DebateFinalDecision[];
}

// ============================================================================
// 第二幕 · 干部大会 #2：1964年10月24日 公社/县秋季农业工作会（保住四队甘蔗与油桐林坡）
// ============================================================================

const DEBATE_1964_INTRO: DebateIntroLine[] = [
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_confident.png',
    mood: 'confident',
    text: '“同志们都坐稳！今日霜降，公社召开秋季农业片区工作会，传达县里冬播与明年种植盘子。经历前几年困难，全县头一条硬任务就是把粮食总产顶上去——明年春播前，各生产大队要把能种粮的坡地统统清出来，不能让经济作物占着好坡挡了口粮的路！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“陆书记这话说到点子上了！咱们石潭大队上星期已经动手，把东坳两百多亩宿根甘蔗和杂木坡翻了出来，明春全改种玉米红薯！县里听说我们抓粮决心大，明年春耕的电动抽水机和化肥指标已经口头给我们留了号。莫支书，你们红旗大队四队还守着七百亩蔗林坡，这回可别再犯保守！”',
  },
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    mood: 'stern',
    text: '“莫有成，你们红旗大队一至三队这几年水土修得不赖，公社看在眼里。可四队那七百亩山坳林坡年年种甘蔗、油桐、八角，眼下风声紧，有人已经反映你们大队‘重副轻粮、只顾赚现钱’。今天把账讲清：林坡到底改不改粮田？不改，公社怎么替你向县里交代？”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'stern',
    text: '（压低声音凑到莫有成耳边）“有成，四队蒙庆云急得眼圈都红了！那七百亩坡地土层浅、底下全是石灰岩缝，好不容易熬了七八年才长成片的油桐树和宿根甘蔗，一斧头砍下去，明年坡面冲成白石碴，稻子种不活、油桐也断了根！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（轻轻摩挲怀里的牛皮纸档案袋）“我把四队交售鲜蔗和桐籽的供销社秤单、粮站奖售粮回单，还有全队买农具、买化肥、垫补公益金的现款流水全装齐了。一至三队的米缸要稳，四队这口活钱井更不能一锄头填死。”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（敲了敲旱烟袋轻声道）“前几年挨过饿，谁比咱老百姓更晓得粮食金贵？可桂北石山有桂北的脾气——河谷平田打双季稻，石灰岩坡长油桐甘蔗，各走各的道才养得活人。强把桐坡改水田，那是往筛子里泼水！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（稳步走上片区会发言台，解开档案袋棉绳）“陆书记，红旗大队从没轻看过一粒粮食。今天我们不空喊口号，也不跟公社顶牛——请把‘砍蔗改粮’的几条理由一条条摆上桌，咱们照自治区文件、供销社秤单、渠尾量水记和逐户过桥粮单，一笔一笔核明白！”',
  },
];

const DEBATE_1964_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1964_t1_policy',
    index: 0,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“如今全区都在狠抓粮食过关！要讲政治大局，就得把四队那七百亩甘蔗、油桐坡统统清净改种粮食，留着大块林副业坡地，就是跟上级抓粮的方针唱反调！”',
    pressQuestion:
      '“陆书记，您说抓粮是头等大事，这话一点没错。可我请问一句：今年开春发下来的指导文件，还有广西僮族自治区按平原、丘陵、山地分区安排生产的报道，对山区的油桐、甘蔗和林副业到底是怎么定调的？”',
    pressResponse:
      '“文件虽顺口提过一句全面发展，可那都是风调雨顺时候的宽话！眼下县里催粮催得急，林副业统统给粮食让路，难道文件还拦着咱们扩种粮田不成？”',
    pressRevealsHint:
      '陆书记把“以粮为纲”掐去了后半句！开春刚存档的《以粮为纲，全面发展》和社内留存政策汇编里白纸黑字写着粮田与林副业分别核算、因地制宜发展甘蔗油料——快从档案袋翻出来摆到桌上！',
    validEvidenceIds: ['diverse', 'ev_h_policy_docs'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请看今年二月存档的《以粮为纲，全面发展》与社内章程汇编！政策讲的是‘以粮为纲，全面发展’，把粮田和林副业分开核算、因地安排，绝不是砍树毁蔗搞‘单一抓粮’！自治区早按平原、丘陵、山地分区定过盘子，桂北石山发展油桐、甘蔗、八角本就是国家计划里明列的一环，怎能说成唱反调？”',
      opponentReaction:
        '（陆明德接过文件折页看了两行，语气缓了半拍）“……政策原话确是两句连着讲的，粮林分算也合章程。可文件归文件，你们四队留着七百亩蔗林坡，总得说出它到底值不值当！”',
      audienceReaction:
        '台下几个同样靠山吃山的林区大队支书纷纷直起腰板，低声交换着眼神。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成，我跟你讲的是上级抓粮的政策口径，你递这张不相干的单子，答非所问！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1964_t2_cane_ledger',
    index: 1,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“莫支书，道理说得再甜，甘蔗和桐籽也下不了饭锅！你们四队起早贪黑砍甘蔗、摘桐果，折腾一整年换不回一粒米，不如趁冬闲砍平种玉米，一亩收百把斤也是实粮！”',
    pressQuestion:
      '“韦支书，你一口咬定甘蔗换不回一粒米，可曾看过供销社的鲜蔗过秤单、桐籽收购单，还有粮站凭交蔗实数开出的奖售粮回单？另外，七八年才挂果的油桐树一斧头砍掉，往后想补种得等多少年？”',
    pressResponse:
      '“嗨，鲜蔗拉到糖坊扣完牛车运脚、压榨折耗还能剩几个现钱？再说奖售粮那是糖厂和粮站两家衙门的事，空口一张收条，谁见过你们四队真领回过奖售粮！”',
    pressRevealsHint:
      '韦尚义根本没翻过四队的实账！咱们把鲜蔗收购款、牛车运脚、桐籽实收和粮站奖售粮回单分栏列得一清二楚——翻出《四队交蔗与奖售粮清册》拍到他眼前！',
    validEvidenceIds: ['cane'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请逐行验看《四队交蔗与奖售粮清册》！鲜蔗按鲜重交糖坊、桐籽按净重交供销社，牛车运脚单栏扣清，半点不拿成糖成品价冒充原料。交售完毕，粮站另有一本实打实的奖售粮回单！再说油桐砍倒容易，新苗重新挂果得熬五到七年——毁掉七百亩成材林坡换几垄瘦玉米，是把全队买抽水机、买化肥的活钱连同奖售粮一块儿扔进沟里！”',
      opponentReaction:
        '（韦尚义盯着粮站红章回单哑了半晌，干笑一声缩回手）“嘿……你们四队连运脚和奖售粮都分两栏对得这么严丝合缝……倒是我把鲜蔗和成糖估混了，也没留神粮站这本回单……”',
      audienceReaction:
        '会场里几名会计探头瞧了瞧清册，低声赞叹：“连运脚扣耗和粮站回单都齐全，这笔经济账算得硬气！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出交蔗秤单和粮站奖售回单，光嘴上说林坡值钱，谁信它能顶口粮？”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1964_t3_karst_water',
    index: 2,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“就算林坡有笔现钱，你们也不能年年拿山地缺水挡箭！今年八月报纸清清楚楚报了，全区石山地区刚建成五千三百多处工程！你们红旗大队也有山塘干渠，把水引上四队坡，一样能改出双季稻田！”',
    pressQuestion:
      '“陆书记，八月二日报纸上那五千三百多处，您再核一眼标题——那是解决石山群众挑水的‘人畜饮水工程’，还是能灌双季稻田的大水库？另外，您视察咱们干渠时，可曾到过渠尾量过枯水季实际下田水量，又查过四队石灰岩坡渗不渗水？”',
    pressResponse:
      '“我上回走马观花只看过塘口和渠头，水声哗哗的挺足嘛！既然石山都能修出五千多处水池，你们把毛渠往四队山坳接长几百丈，坡面洼地怎么就不能蓄水插双季？”',
    pressRevealsHint:
      '破绽就在这儿！人畜饮水工程不是稻田水库，渠头有水也不等于渠尾和石缝山坡保得住水！拿出《渠头到渠尾走水与气温记》《四队田亩与早晚造分册》或《逐户过桥粮单》，用实测水账讲清桂北喀斯特地貌！',
    validEvidenceIds: ['ev_f_canal_flow', 'ev_e_bridge_ration', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，八月报纸报的是五千三百多处石山‘人畜饮水工程’，解的是老百姓挑水吃之难，不是五千多座稻田水库！请看《渠头到渠尾走水记》与《四队田亩分册》：枯水季从塘口放到渠尾，连二队缓坡尾田都在等水；四队七百亩全是喀斯特石缝瘦坡，土浅漏水，强行挖埂灌双季，水全从岩隙渗进地下暗河，非但收不成稻谷，反把一二队保命的灌溉水拖干！”',
      opponentReaction:
        '（陆明德扶了扶额角，缓缓点头）“……人畜饮水工程和农田灌面确是两码事，我只看了渠头水势，没下到你们渠尾量水筒边看实数。喀斯特石坡蓄不住稻田水，这条我承认没摸透。”',
      audienceReaction:
        '二队队长陆桂兰在台下忍不住接了半句：“就是这话！二队尾田还指着干渠续命呢，往石缝坡引水那是两头落空！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“渠水够不够、坡地保不保水，要拿沿程走水记录和地籍分册说话！递这张纸算怎么回事？”',
      authorityLoss: 20,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1964_t4_ration_floor',
    index: 3,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“好，就算四队坡地改不了双季水田，我再问一句掏心窝子的话：万一糖厂榨季压秤、收购款拖到年根，粮站返销又一时紧俏，靠林副业合同填得饱社员肚子吗？缺粮户和三十位五保老人到时候找谁要米？”',
    pressQuestion:
      '“陆书记担心的正是我们最不敢马虎的底线！可咱们红旗大队真靠四队甘蔗去赌米缸吗？您看一眼一至三队眼下的口粮底账，再看一眼弱劳力户买盐、看病、遇灾购返销粮的现款是从哪儿来的！”',
    pressResponse:
      '“口粮底账没亮出来之前，谁敢保证你们留着七百亩林坡，开春青黄不接时不会再伸手向公社喊缺粮？弱劳力户和五保户的日子到底靠什么托底？”',
    pressRevealsHint:
      '陆书记问到实处了——光说林坡赚钱压不住缺粮担忧，得亮出《下次收获前的逐户过桥粮单》《三户饭簿及病工复核》或《四队交蔗与奖售粮清册》，证明口粮由一至三队稳兜、现款反过来护着弱户与五保老人！',
    validEvidenceIds: ['ev_e_bridge_ration', 'ev_g_three_households', 'cane'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，红旗大队绝不拿社员肚子赌合同！请看《逐户过桥粮单》与《三户饭簿》：全村两千四百口人、包括弱劳力多口户和三十位五保老人的口粮底线，全靠一至三队稳水稳肥的稻田和玉米坡兜着，按户核算天数一目了然。反过来，正是四队交蔗、卖桐油挣回的现款，支撑着全队买化肥、修石渠、贴补五保医药和旱年申购平价返销粮——砍了四队林坡，弱户才真没了后盾！”',
      opponentReaction:
        '（陆明德翻看四类户群的过桥天数栏，眉头彻底舒展了大半）“……一至三队保口粮，四队林坡补农资和公益，两本账互相咬着牙。你们倒不是光图挣现钱不管老弱。”',
      audienceReaction:
        '老贫农黄阿满和妇女队长莫秀英在台下齐齐点头，大礼堂里响起一阵低声认同。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“全村两千四百张嘴的过桥口粮和弱户饭簿摆不出来，空谈以副养农我可不敢替你签字！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1964_t5_team_accounting',
    index: 4,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（邻队）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“照我看也别扯这么多细账！全公社一盘棋，公社既然发了话，大队干脆直接下令把四队那片林坡划出来改种杂粮，省得一个生产队成天拿着本队算盘讨价还价！”',
    pressQuestion:
      '“韦支书，今年是 1964 年，不是 1958 年！经过六二年整顿定型，如今人民公社的基本核算单位是哪一级？不经四队社员大会商议，公社和大队能凭一句话把生产队的种植自主权和多年林木家底一刀平调了吗？”',
    pressResponse:
      '“嗨，生产队不都在大队和公社管着嘛？为了完成片区扩粮指标，上面统一下个硬计划，四队服从就是了，哪能事事等社员举手！”',
    pressRevealsHint:
      '韦尚义还拿 1958 年“一平二调”的老一套来压人！六二年颁行的《农业六十条修正草案讨论稿》明定“三级所有、队为基础”，再配《以粮为纲，全面发展》或《四队田亩分册》，正好堵住他强迫命令的嘴！',
    validEvidenceIds: ['sixty', 'diverse', 'ev_a_land_ledger'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请温习《农业六十条修正草案》！如今实行‘三级所有，队为基础’，生产队才是独立的基本核算单位！四队七百亩山坳林坡的种植安排、多年林木权益与收益分配，必须尊重四队社员大会的民主商议，哪能再搞五八年那种一纸命令硬压硬砍的强迫命令？真要试种杂粮，也只能在荒隙试作对照，绝不能毁林夺坡！”',
      opponentReaction:
        '（韦尚义脸色一阵青一阵白，坐回长凳嘟囔道）“……六十条我当然知道……我这不是替公社赶进度着急么，既然陆书记认你们的分队账，那我就不多嘴了……”',
      audienceReaction:
        '陆明德合上笔记本，抬手压了压会场：“说到底，按六十条办事、按本地水土种田，才能长久稳产。红旗大队这份保蔗稳粮的实账，我看站得住脚！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫支书，讲核算权限和种植自主得拿出正经规章或地籍底册，随手抽张纸可挡不住公社计划！”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1964_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '照旧保住四队蔗林坡，分队定产核粮',
    subtitle: '坚持河谷缓坡稳抓稻谷玉米、山坳林坡留蔗护桐，附上四队交蔗与渠尾量水原件报公社备案。',
    immediateConsequence: '陆明德在片区会上点头签章，认可红旗大队按地类分队核算，并照计划配发排灌与农资批条。',
    longTermConsequence: '四队七百亩甘蔗与油桐守住根基，一至三队集中水肥稳产，全队粮食与现款两条腿都站得稳。',
    epilogueSummary:
      '莫有成以分区政策、交蔗奖售清册、渠尾走水记与六十条规章顶住了“单一抓粮”的风头。四队山坳里成片的油桐和宿根甘蔗免于斧斤，一至三队的双季稻也保住了珍贵的山塘水源。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1,
    politicalRiskDelta: 3,
    trustDelta: 5,
    bonusFertilizerPermit: true,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '划出部分林坡改种杂粮，承接公社加报粮额',
    subtitle: '照片区会第二份草案从四队缓坡拔除部分蔗茬改播玉米红薯，逐队登记交代表复核。',
    immediateConsequence: '片区会当场收表签字，会场风声顿缓，但公社同时按扩种面积把红旗大队的粮食交售基数调高了一截。',
    longTermConsequence: '四队蔗油现款缩水，而喀斯特瘦坡改种的杂粮产量起伏极大，秋后交粮与来年农资周转都将更紧。',
    epilogueSummary:
      '为免在片区会上与上级僵持，大队退了一步，划出部分林坡改种杂粮。秋风吹过被锄开的蔗地，四队社员蹲在田埂边沉默了许久。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.1,
    politicalRiskDelta: -3,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 第三幕 · 干部大会 #3：1967年4月21日 县春耕督导组驻点评议大会（保春耕与老队长复工）
// ============================================================================

const DEBATE_1967_INTRO: DebateIntroLine[] = [
  {
    speakerName: '周振华',
    speakerRole: '县委春耕督导工作组长',
    portrait: '/assets/portraits/zhou_workteam.png',
    mood: 'stern',
    text: '“红旗大队的干部、社员代表都静下来。今天已是谷雨，外头往县里递了好几封检举信，说你们三队老队长潘寿山脾气暴躁、压制群众，还扯上前年工时和粮仓旧账。两派意见正顶着牛，我受县里指派来把这桩事核明白——到底先停工查账，还是先排牛班下田？”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '邻队串联发言代表',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“周组长，路线不清种什么田！石潭那边早把几个犯过错的老队长全都挂起来批透了！三队潘寿山前年报过错工时，现在又有人联名告他，必须全大队停下春耕集中开十天大会，把他彻底靠边站，谁敢替他说情就是保皇！”',
  },
  {
    speakerName: '潘寿山',
    speakerRole: '红旗大队第三生产队队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    mood: 'stern',
    text: '（满脚干泥，脖子涨得通红）“我潘寿山是个粗人，前年嫌记工表没算山坡脚程，在晒谷场骂过街、也糊涂多报过两笔挑石工！该我认的错我照章检讨、照数退分！可谁说我偷了仓里一粒米、欺压了哪家贫农，站出来当面指证！三队九百亩坡地眼看错过谷雨墒情，再不套牛翻犁，今年秋后拿风填肚子吗？”',
  },
  {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    mood: 'stern',
    text: '（神色凝重地低声道）“有成，基干民兵连已经守住晒谷场四个路口，谁也不准带扁担木棍进场。可三队牛栏里二十多头壮水牛空拴了三天，外头还有人鼓动不干活也按全工打满分。今天这一场要是稳不住，整个春耕盘子就散了！”',
  },
  {
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    mood: 'stern',
    text: '（紧紧抱着两本蓝布面实物账）“写检举信的人连我粮仓门槛都没迈过！前年四清查过的账、两联复秤底单全在箱里压着，真有人贪占一分钱，照证据追赔；拿道听途说和房支旧怨扣帽子，我保管员第一个不答应！”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '“莫支书，三队四十几户老少昨晚挤在油灯底下按了红指印。老潘脾气是像石头，可三队九百亩梯田哪丘先浸水、哪头牛能拉重犁，除了他没人摸得准。错归错、田归田，不能拿大伙儿的活命春耕去陪葬！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（将档案袋稳稳放到周振华面前的条桌上）“周组长，红旗大队不捂盖子，更不包庇真贪占！可今天是谷雨，地里的秧苗不等人。请把几条质疑一条条摊在阳光下——咱们凭中央二月春耕来信、两联背靠背核账簿、三队联名红指印和中央明文规章，一件一件分清是非！”',
  },
];

const DEBATE_1967_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1967_t1_spring_directive',
    index: 0,
    speakerName: '周振华',
    speakerRole: '县委春耕督导工作组长',
    portraitDefault: '/assets/portraits/zhou_workteam.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam.png',
    statement:
      '“检举材料牵扯面不小，场外情绪又正冲。我看不如先停几天春耕，全大队集中到晒谷场把旧账和干部问题查清辩透，等尘埃落定了再排牛班下田。”',
    pressQuestion:
      '“周组长，谷雨节气一过，桂北早稻插秧和高坡春播的窗口就关上了！二月底刚由县里传达到全村、印在头版的那封中央致农村贫下中农和各级干部的信，对春耕生产到底是怎么指示的？”',
    pressResponse:
      '“二月那封通知我自然收到了，上头确实催着各队抓紧下田。可如今村里矛盾摆在眼皮底下，暂停几天春耕先开大会，难道就违背通知精神了吗？”',
    pressRevealsHint:
      '停工开会耽误农时，正是中央二月来信严厉制止的！翻出档案袋里的《二月春耕指示》，把“抓革命，促生产，农时不等人”的原话摆上条桌！',
    validEvidenceIds: ['plow'],
    rebuttalDialogue: {
      protagonistLine:
        '“周组长，请看二月底传达到村的《二月春耕指示》！中央给全国贫下中农和各级干部的信里白纸黑字写着：春耕开始，要‘认真地抓革命，促生产’，马上动员一切力量整队下田，绝不能耽误农时！白天下田抢播抢犁，有意见利用农闲和晚间摆事实讲道理——停工十天开大会，误了一季收成，谁来替两千四百口人补这锅粮？”',
      opponentReaction:
        '（周振华手指在红头文件折痕上顿了顿，沉声开口）“……中央二月来信确实把春耕压在了最前头。谷雨不等人，全队停工开大会这一条，确实站不住理。”',
      audienceReaction:
        '晒谷场边蹲着的几十名壮劳力齐齐抬起头，有人忍不住喊出声：“就是！秧苗在秧田里都快老了，再不下田全得误！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成，你递这份旧材料管不了眼下停不停工的事，要驳我就拿出今年春耕的正式文件！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1967_t2_pan_reinstatement',
    index: 1,
    speakerName: '韦尚义',
    speakerRole: '邻队串联发言代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“就算明天照常下田，三队那个潘寿山也绝不能放回去！他脾气硬、前年还出过工时差错，在三队早就孤立无援、没人肯跟他干活了，犯过错的干部必须一撸到底靠边站！”',
    pressQuestion:
      '“韦尚义，你口口声声说三队没人肯跟老潘出工——昨晚三队社员按满红指印递到工作组的联名信，你可曾看过一眼？还有，中央二月春耕来信里，对‘犯过错误的同志’到底是怎么定政策的？”',
    pressResponse:
      '“三队那封联名信里，撑死了也就几个老把式替他说两句好话罢了！犯过错的人哪有资格再站回田埂上排牛班，我看就是要叫他靠边站到底！”',
    pressRevealsHint:
      '韦尚义在睁着眼说瞎话！既有《三队春耕联名信》证明老把式和社员盼着老潘排牛班，又有《二月春耕指示》明文号召犯过错误的同志在春耕中“将功补过”——亮出原件砸实他！',
    validEvidenceIds: ['pan', 'plow'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦尚义，睁眼看清楚这份《三队春耕联名信》和《二月春耕指示》！三队四十几户贫下中农和老把式亲手按了红指印，点名要熟知山水脾性的老潘出来把牛班排起来！中央二月信里更是明明白白写着：‘犯过错误的同志，也应该努力在春耕生产中将功补过’！该查的旧账照查不误，队长的去留由三队社员大会按章程选定，可春耕当下让他回田带班将功补过，合情、合理、更合中央政策！”',
      opponentReaction:
        '（韦尚义瞅见纸上密密麻麻的红指印，气势顿时泄了半截，嘴硬着退后半步）“哼……三队社员自己按的指印我管不着，反正他要真有贪污旧账，我也照样盯着！”',
      audienceReaction:
        '潘寿山站在场边虎目微红，重重抱了下拳；三队社员席间响起一片响亮的拍巴掌声。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“光替老潘空口说情不行，三队群众的亲笔凭据或上头政策原话在哪儿？”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1967_t3_back_to_back_audit',
    index: 2,
    speakerName: '周振华',
    speakerRole: '县委春耕督导工作组长',
    portraitDefault: '/assets/portraits/zhou_workteam.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam.png',
    statement:
      '“话不能说满。信里有人举报粮仓对不上账、还有同姓人联名告另一房支私分公物。俗话说无风不起浪，既然有人递了状子，说明账上十有八九有亏空，先把相关经手人统统停职关着查！”',
    pressQuestion:
      '“周组长，六五年冬天正是您带队在咱们村搞的四清查账，您当年最讲究一句‘两联单子分开拿来’！这回有人递状子，工作组可曾把保管员黄月珍那一联实物账，和老会计覃德全那一联流水账背靠背碰过头？”',
    pressResponse:
      '“检举信昨晚刚塞进公社信箱，我还没来得及让保管员和会计背靠背核对……可群众递了材料，不先停职，万一真有贪占跑了账怎么办？”',
    pressRevealsHint:
      '抓到要害了！周振华自己都还没核保管员和会计的背靠背账簿，怎能凭一纸转述和房支旧怨直接定罪？立刻呈上《保管与会计分头核账簿》或《同号两联与湿谷复秤底单》！',
    validEvidenceIds: ['audit', 'ev_c_weigh_slips'],
    rebuttalDialogue: {
      protagonistLine:
        '“周组长，请看《保管与会计分头核账簿》和《同号两联与湿谷复秤底单》！咱们红旗大队历年粮仓实盘、含水折干、犁耙台账与干部社务补贴红线，全有保管员与会计双联互核，每一分钱都在账面上！咱们把三类事清清楚楚分开办：经背靠背复核确有真贪占的，铁面无私追赔到底；像老潘那样过失已核清的，许他在春耕将功补过；纯属宗族积怨诬告的，查实便当众平反退还扣分——绝不拿莫须有的状子毁了清白人！”',
      opponentReaction:
        '（周振华戴上眼镜仔细核对两联编号，缓缓吐出一口长气）“……是我被几封急信带乱了章法。两联原件分明摆在这儿，真贪、过失、诬告确实不能一锅煮，应当背靠背逐件核实！”',
      audienceReaction:
        '老会计覃德全和保管员黄月珍相视一笑，场下几位被流言吓得不敢出声的社员终于长舒一口气。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“查账要讲双联实据！你举这张纸既不是核账簿也不是秤票底单，怎么证明账上没亏空？”',
      authorityLoss: 20,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1967_t4_no_violence',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '邻队串联发言代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“哼，摆什么臭账本！场外头不少人已经拎着扁担候着了，喊着要把不服气的人架上高台、谁敢擅自下田犁地就扣谁全家工分！我看群众怒火起来就该放手干，红旗大队民兵凭什么横在场口拦人？”',
    pressQuestion:
      '“韦尚义，你当着县工作组长的面鼓动拿扁担动手、扬言因提意见乱扣社员工分——去年八月和冬天发到农村的两份中央正式指示，对‘文斗还是武斗’、对‘能不能乱扣工分’是怎么定下死规矩的？”',
    pressResponse:
      '“运动浪头起来了，推推搡搡、扣几天工分吓唬一下还能算犯法？不来点狠的，谁肯老老实实听招呼！”',
    pressRevealsHint:
      '绝不能容忍半点武斗与私罚苗头！档案袋里躺着《十六条传达记录》和《农村十条传达记录》，上面写死“要文斗，不要武斗”、摆事实讲道理，严禁因提意见乱扣帽子扣工分——立刻拍出来镇住会场！',
    validEvidenceIds: ['sixteen', 'ten'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦尚义，把耳朵竖起来听清《十六条传达记录》和《农村十条传达记录》！中央白纸黑字立下铁律：‘坚持文斗，不要武斗’，有争议的事只能摆事实、讲道理，严禁任何人因不同意见殴打群众、乱扣帽子、乱扣工分！红旗大队的基干民兵连守在场口，不偏帮任何一派，只死守一条人命底线——谁敢动一根指头打乡亲，民兵连当场缴他的扁担、护住双方安全说话！”',
      opponentReaction:
        '（韦尚义被喝得一激灵，脸色骤白，赶紧摆手撇清）“我……我也就是随口转述场外听来的话，可没叫人真动手啊！周组长作证，文斗、文斗！”',
      audienceReaction:
        '周振华一拍桌子站起身：“莫有成说得对！红旗民兵连守得稳、守得正，今天谁敢在晒谷场挑起武斗，我直接报县里追究！”场外骚动瞬间压了下去。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“少拿田间杂账来压群众运动！你要说不准动手、不准扣工分，把中央十六条或农村十条的原话拿出来！”',
      authorityLoss: 20,
      riskGain: 10,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1967_t5_field_management',
    index: 4,
    speakerName: '周振华',
    speakerRole: '县委春耕督导工作组长',
    portraitDefault: '/assets/portraits/zhou_workteam.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam.png',
    statement:
      '“最后还有一桩难处：好几个队提议，春耕期间干脆取消派活验收和清渠排班，只要每天早上来会场表过决心，人人都记满分，免得再为定额和工分闹出矛盾。你们红旗大队要不要顺着这个办法走？”',
    pressQuestion:
      '“周组长，口号喊得再响，能把淤堵的尾渠疏通、能替弱劳力户把秧插进田里吗？要是不分出工实绩、不验耕作质量，到秋收仓里少了谷，最先挨饿的是哪几户人家？”',
    pressResponse:
      '“我也担心不验工出岔子……可如今风声里有人骂排工验收是‘工分挂帅’、‘管卡压’，你们红旗大队真顶得住，又能怎么把活派服众？”',
    pressRevealsHint:
      '政治口号代替不了田间管理！拿出《三户饭簿及病工复核》《渠头到渠尾走水记》《农业六十条》或《二月春耕指示》，证明只有民主商议派活、实在清渠护田，才能保住弱户和全村的饭碗！',
    validEvidenceIds: ['ev_g_three_households', 'ev_f_canal_flow', 'sixty', 'plow'],
    rebuttalDialogue: {
      protagonistLine:
        '“周组长，请看《三户饭簿》《渠头到渠尾走水记》和《农业六十条》！尾渠堵着不会自己出水，秧苗插歪了不会自己结穗！要是来开会喊两嗓子就给满分、真下烂泥田插秧的反倒吃亏，不出半月大家全散了心，秋后最先揭不开锅的就是弱劳力户和三十位五保老人！我们不搞干部一言堂——春耕前开田头‘诸葛亮会’，老农社员一块定工序、轮流当验收员，活干得实在、账算得公道，谁也挑不出刺！”',
      opponentReaction:
        '（周振华长长吐出一口气，合上记录本郑重颔首）“……开会不出水，喊口号长不出谷子。莫有成，你把中央二月信、双联核账、文斗底线和田头实情全串成了一条铁链。红旗大队这盘春耕，我信你们稳得住！”',
      audienceReaction:
        '晒谷场上爆出一阵压抑许久的欢呼，各生产队队长已经开始低声商量明早五更套牛下田的班次。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“光靠嘴说不搞平均满分，可拿不出本村渠水、弱户实账或政策条文，怎么说服吵着要改规矩的人？”',
      authorityLoss: 18,
      riskGain: 7,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1967_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '立排春耕牛班，老潘复工带班，三类旧案逐件核查',
    subtitle: '附上中央二月春耕来信、双联核账簿与三队联名红指印签字定案，明晨全队整队下田，民兵严守不准武斗。',
    immediateConsequence: '周振华在评议纪要上签章认可，宣布晒谷场散会复工，旧案按真贪追赔、过失补过、诬告平反三条线公开结案。',
    longTermConsequence: '潘寿山重回三队高坡调度牛班与灌水，全大队赶在谷雨窗口抢回春耕农时，人心和生产秩序一并稳住。',
    epilogueSummary:
      '莫有成以二月春耕来信、背靠背双联核账与三队社员的红指印稳住了乱局。民兵连隔开了剑拔弩张的人群，次日天未亮，八十头水牛的铜铃声重新响彻红旗村的梯田。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1,
    politicalRiskDelta: 3,
    trustDelta: 5,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '暂缓老潘复工，另推临时带班人边查边耕',
    subtitle: '照工作组第二份预案先将三队原有班子挂起复核，由大队临时抽人代排牛班，待结案后再议。',
    immediateConsequence: '场外起哄声暂时平息，工作组收卷备案，但三队九百亩高坡的耕牛与放水交接一时陷入生疏。',
    longTermConsequence: '临时带班人不熟三队地头墒情与牛性，春耕整地与插秧进度难免延误，秋征压力亦随之加重。',
    epilogueSummary:
      '为免会场继续胶着，大队暂且把潘寿山搁在一旁另推临时带班。谷雨细雨淋在三队尚未翻透的石坡田上，老潘蹲在牛栏外抽了半宿闷烟。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.1,
    politicalRiskDelta: -3,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 第四幕 · 干部大会 #4：1974年12月22日 县委农业机械化现场会（自力更生山区农机化）
// ============================================================================

const DEBATE_1974_INTRO: DebateIntroLine[] = [
  {
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portrait: '/assets/portraits/county_secretary.png',
    mood: 'stern',
    text: '“同志们，今天冬至，县委把农业机械化现场会开到基层，就是不听空头汇报！今年自治区的工农-12型手扶拖拉机加紧赶产，县里好不容易攒下一批手扶机、水泥、水泵和化肥指标——话我撂在前头：机器绝不按关系撒胡椒面，更不批给‘等、靠、要’的伸手大队！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（平坝代表）',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“赵书记，这话我们石潭平坝大队最拥护！平坝水田一眼望到头，机器开下去就能见效。红旗大队大半是喀斯特石头山，既怕没水没电、又怕坏了没人修，把金贵的工农-12和水泥批进山坳里，岂不是白白糟蹋国家钢材？我看山区老老实实使牛最稳妥！”',
  },
  {
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portrait: '/assets/portraits/county_secretary.png',
    mood: 'neutral',
    text: '（目光平静地转向莫有成）“莫有成，你当红旗大队支书十七年了，账清粮稳我知道。可搞农业机械化不是写决心书——我常沿着干渠走到最后一丘田，今天当着全县大队长的面只问五件事：山上水电稳不稳、机子坏了谁来修、油钱配件哪儿出、碎田石坡怎么干、女劳力和机手账怎么算？答得实在，批条我当场签；答虚了，就请县站按季给你们派代耕！”',
  },
  {
    speakerName: '陈文静',
    speakerRole: '红旗大队农中教员兼修配班技术员',
    portrait: '/assets/portraits/chen_zhiqing.png',
    mood: 'confident',
    text: '（捧着一摞沾着机油印的试机记录与点名册低声道）“莫支书，小水电站试机电压表、渡槽过水实测、修配组自己车出来的农机零件交工单，还有咱们二十四名知青和农中毕业生这六年的实操考评册全理齐了！”',
  },
  {
    speakerName: '覃国兴',
    speakerRole: '红旗大队农技与机耕筹备组长',
    portrait: '/assets/portraits/qin_guoxing.png',
    mood: 'confident',
    text: '“一队六百亩河谷连片田和二队拓宽的机耕道我拿皮尺全丈过，手扶机进得去、掉得了头；三队石堰梯田照旧留耕牛，拖拉机拖车帮着往主路拉肥拉石料、农忙带脱粒机，绝不吹大话！”',
  },
  {
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    mood: 'neutral',
    text: '“全村妇女夜里舂米磨粉的用时簿我也带来了。机器不是拿来撑门面的，电碾一转，一百五十名姐妹夜里不用再守着石磨熬红眼，几位女青年还考过了保养机手！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（双鬓已斑白，稳稳拍着厚厚的红漆壳总册）“从五七年白露到七四年冬至，十七年粮钱总册一分不差。买机器、买水泥用的是咱们自己攒下的公积金和四队林副现款，绝不空口赊账。”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（步履沉稳地上前，把陪伴十七年的旧牛皮纸档案袋平放在桌心）“赵书记，红旗大队从不伸手搞‘等靠要’，也不敢夸海口。您问的五笔实账，请容我们拿十七年总册、水电试机单和修配名册，逐项给全县代表验明正身！”',
  },
];

const DEBATE_1974_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1974_t1_water_power',
    index: 0,
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portraitDefault: '/assets/portraits/county_secretary.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary.png',
    statement:
      '“你们红旗大队藏在喀斯特石山坳里，枯水季连人畜挑水都曾发紧。山上既没稳水又没稳电，拿什么带得动抽水机、电碾磨房和修配车间？”',
    pressQuestion:
      '“赵书记，听说您常沿着干渠走到最后一丘田——敢问您上回进咱们红旗村，沿着水渠走到哪一段？枯水季峡谷水口的水头、渡槽过水实测，以及白天提水、夜间碾米错峰用电的台账，您可曾核过？”',
    pressResponse:
      '“上回赶去邻社，我确实只走到山脚旧渠段就折返了。可就算你们修了水口和渡槽，枯水季流量一降，抽水机和电碾能同时硬顶着开吗？”',
    pressRevealsHint:
      '赵书记没走上峡谷水口和渠尾，最看重枯水实测与错峰排班！翻出《小水电站试机单》《跨沟渡槽通水记录》或《渠头到渠尾走水与气温记》，拿实测水量与水电排班证明咱们绝不空画水电大饼！',
    validEvidenceIds: ['hydro', 'arch', 'ev_f_canal_flow'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请验看咱们的沿渠量水记、跨沟渡槽与小水电试机原件！十几年冬修，咱们从山脚土渠一步步修到峡谷蓄水与沿线查漏，渠尾几时见水、枯水季水头剩几米、能出多少千瓦，电工和管水员联名记在簿上。我们从不拿一台机组的瓦数重复算两份活——农忙白天错峰提水、夜里合闸碾米照明，枯水优先保秧田，靠的是实打实的测算和排班！”',
      opponentReaction:
        '（赵建国翻看联名试机与渠尾量水日期，眼里闪过一丝赞许）“……连枯水季错峰排班和渠尾到水时辰都写实了，不是那种挂个空铭牌报喜的架势。这第一关，算你们过得硬！”',
      audienceReaction:
        '县水利局和农电局两名技术员凑近细看试机数字，低声交谈：“山里能把水头和渠尾流量算到这一步，底子真不薄！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“水电和渠水实测是硬物理，递一份对不上号的材料，怎么能证明山上供得上稳水稳电？”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1974_t2_repair_talent',
    index: 1,
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portraitDefault: '/assets/portraits/county_secretary.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary.png',
    statement:
      '“水电过了关，我再问最要命的一句：工农-12手扶拖拉机开进水田烂泥，刀片、皮带、轴承哪有不磨不坏的？真要坏在双抢半道上，连个会拆会焊的本地师傅也没有，难不成把机器晾在晒谷场干等县农机厂救火？”',
    pressQuestion:
      '“赵书记，您这一句问到了农机化的命门上！可县里查考过我们大队农中技术班、下乡知青与本地青年一道拉起来的修配组名册，验过我们从旧厢房两把铁锤干起来的交工单没有？”',
    pressResponse:
      '“我只听说你们派过几个青年去县农机厂跟班学艺，大队自己有没有正经技术班名册和修配试切交工单，我桌上还没见过原件。”',
    pressRevealsHint:
      '赵书记的口头禅就是“机子坏了，谁修”！把档案袋里的《技术班点名册》或《农机修配厂交工单》亮上桌面，给他看看咱们六年磨出来的本地技术骨干和修配家底！',
    validEvidenceIds: ['tech', 'repair'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请过目《技术班点名册》与《农机修配厂交工单》！咱们没搞‘白手起家就不准买配件’的蛮干，更没搞坐等县厂救火的懒汉作风！六九年起，下乡知青陈文静和本地农中毕业生先在田里同社员同吃同住同劳动，再分批送县农机厂学徒半年，腾出旧厢房一步步建起修配组。寻常拆洗、焊接、磨刃、车小件队里当晚修好不误农时；精密轴承照实核库按计划申购，修试合格才准出厂！”',
      opponentReaction:
        '（赵建国逐行翻过技术班学员名单和试切交工签字，嘴角终于露出一丝笑意）“好啊！不是一拍脑袋要机器，是先育了人、建了修配组，还懂得自修与外购分清边界——湖北刘集的经验，你们桂北山沟也摸出门道了！”',
      audienceReaction:
        '陈文静与覃国兴在台下悄悄交换了一个欣慰的眼神，几位公社主任频频点头记笔记。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“机子坏了谁来修，要看实打实的技术班名册和修配交工单！这张材料答不上我的问！”',
      authorityLoss: 20,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1974_t3_funds_accounting',
    index: 2,
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portraitDefault: '/assets/portraits/county_secretary.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary.png',
    statement:
      '“再算钱账！一台手扶机连带犁耙拖车、柴油机油、配件折旧和机手补贴，笔笔都是硬开销。全县不少大队光抢着要批条，年底信用社贷款还不上、反过来挤占社员口粮钱——你们的购机款、油钱和工钱从哪儿来？”',
    pressQuestion:
      '“赵书记，口说自力更生不算数，您允许老会计覃德全把红旗大队十七年粮钱总册和四队林副现款清册摊在会议桌上，咱们逐笔念、逐项核吗？”',
    pressResponse:
      '“只要你们真敢把历年公积金、固定财产、现金流水和机修开销原原本本摊出来不藏掖，今天我就听你逐条念！”',
    pressRevealsHint:
      '老会计十七年一分不差的账本就是红旗大队最硬的底气！快亮出《大队历年粮钱总册》或《四队交蔗与奖售粮清册》，把公积金、林副现款和机修摊销摊在阳光下！',
    validEvidenceIds: ['books', 'cane'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，请查验《大队历年粮钱总册》与《四队交蔗与奖售粮清册》！十七年来，粮食按标准干重入账、现款按实收平账、七本账分文不差！买农机和水泥，只动大队历年攒下的专用公积金和四队蔗油、作坊加工净收入，绝不挪一分社员分红现款，也不拿预计贷款先充账！油钱、配件和大修费单列机耕成本，农闲替邻队有偿代耕还能贴补折旧，绝不叫信用社背死账！”',
      opponentReaction:
        '（赵建国合上厚厚的总册，重重拍了拍红漆封面）“十七年平账如一，公积金和机修摊销拎得清清爽爽！这才是真正的自力更生，不是空手套批条！”',
      audienceReaction:
        '礼堂里响起一阵由衷的掌声，连邻社几个原本怀疑红旗大队的老会计都竖起了大拇指。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“购机钱、油钱和折旧开销要拿历年总册和林副现款账来核，递这张单子可算不清大队家底！”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1974_t4_terrain_zoning',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队党支部书记（平坝代表）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“账再清、师傅再能干，石头山还是石头山！红旗大队三千亩里大半是喀斯特陡坡碎田，手扶拖拉机进不去、转不开弯！难不成两只铁轮子一响，你们真能把九百亩高坡梯田全翻过来？”',
    pressQuestion:
      '“韦支书，谁告诉你山区农机化就是要把拖拉机硬开上悬崖峭壁？我们红旗大队三千亩地籍分作河谷平田、丘陵缓坡、高坡石堰和山坳林坡——你可曾听过我们机耕与耕牛怎么分区搭配、拖拉机农忙农闲各顶什么活？”',
    pressResponse:
      '“不是全大队三千亩都能机耕，买好几台手扶拖拉机回来岂不是有一大半田白搭？三队高坡田埂窄得只能过牛，拖拉机开不上坡难道不是摆设？”',
    pressRevealsHint:
      '韦尚义拿“全坡通机”来设圈套！红旗大队从不吹嘘全山机耕——亮出《四队田亩与早晚造分册》《渠头到渠尾走水记》或《跨沟渡槽通水记录》，用实测地块分区和“机牛结合”拆穿他的挑刺！',
    validEvidenceIds: ['ev_a_land_ledger', 'ev_f_canal_flow', 'arch'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请看《四队田亩分册》和沿线地块水系图！我们从来不拿全县平均数糊弄本村地块：一队六百亩连片河谷水田和二队拓宽机耕道的缓坡，正适合工农-12手扶机抢双抢农时，把人牛从高热烂泥里解放出来；三队九百亩石堰梯田和四队林坡照样保留八十头健壮耕牛，拖拉机挂拖车沿主路拉肥拉石料、收割时作固定动力带脱粒机！机牛结合、因地制宜，哪有一台机器闲置摆样子？”',
      opponentReaction:
        '（韦尚义一时语塞，干咳两声低头翻茶杯盖）“……合着你们早把能通机的谷地、拉货的主路和留牛的石梯田分门别类算好了……那倒真不是乱抢机器撑门面……”',
      audienceReaction:
        '赵建国点头插话：“山里搞农机就该这个思路——不盲目弃牛，也不因有山坡就放弃河谷和运输脱粒！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“三千亩地哪些通机、哪些留牛，得拿你们四队田亩分册和水渠地块图来说话，莫要拿别的文件绕弯子！”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1974_t5_women_and_fairness',
    index: 4,
    speakerName: '赵建国',
    speakerRole: '县委书记',
    portraitDefault: '/assets/portraits/county_secretary.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary.png',
    statement:
      '“最后一桩，我要问到人头上：外头常有人报喜说装一部电碾机就凭空变出一百五十个壮劳力，还有群众议论有些大队招机手、进修配厂全是干部亲戚近水楼台。你们红旗大队的用工账和用人账，禁得起当众翻吗？”',
    pressQuestion:
      '“赵书记，您这两句问得太实在了！装电碾到底省下了什么人工、妇女们夜里歇下来和学文化算不算实惠，咱们女社员的用时饭簿记得清清楚楚；至于谁当机手、谁进修配班，红旗大队靠的是什么规矩？”',
    pressResponse:
      '“省下推磨功夫自然是好事，可挑粮、排队、值机和看护老人娃儿不都得花功夫？至于修配班和机手这些好岗位，村里四百八十户社员真个个服气吗？”',
    pressRevealsHint:
      '实事求是就是最好的反驳！翻出《三户饭簿及病工复核》《大队历年粮钱总册》《技术班点名册》或《农机修配厂交工单》，把妇女解放的真实时间账和“张榜考工、亲属回避”的规矩摊给赵书记看！',
    validEvidenceIds: ['ev_g_three_households', 'books', 'tech', 'repair'],
    rebuttalDialogue: {
      protagonistLine:
        '“赵书记，我们绝不报‘一部电碾凭空多出一百五十个壮汉’的假喜！请看妇女们的《三户饭簿》和《技术班点名册》《历年总册》：扣去挑谷、排队和值班人时，电碾磨房首先把一百五十名妇女从半夜舂米推磨的重活里解放出来——让她们睡得上整觉、照顾得了娃儿、上得了夜校，愿意下田或进机班的照实记工分拿同酬，绝不当大队白使的劳力！至于机手和修配学员，一律张榜同题考实操、干部亲属主动回避，考中才上岗，全村男女都服气！”',
      opponentReaction:
        '（赵建国长久凝视着莫有成，缓缓站起身朗声道）“不吹假劳力、不搞走后门、账清路实、人机齐备！同志们，红旗大队这五本账给全县山区打了个真样板——今年这批手扶拖拉机、水泥、水泵、电碾和化肥指标，我同意按红旗大队的具结清册足额签批！”',
      audienceReaction:
        '会议室里顿时响起雷鸣般的掌声。老会计覃德全摘下花镜悄悄拭了拭眼角，莫秀英与年轻的陈文静紧握住了双手。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“用工实账和用人规矩得拿饭簿、总册或技术班名册说话，拿不相干的单子可搪塞不过去。”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1974_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '由大队自办修配与机耕班，具结申领全套农机指标',
    subtitle: '附上十七年粮钱总册、水电试机单与技术班名册具结签章，向县委申领手扶机、水泥、排灌及化肥指标。',
    immediateConsequence: '赵建国当场在批复栏落笔签字，将红旗大队列为全县山区自力更生机械化重点单位，全套计划指标随单下达。',
    longTermConsequence: '工农-12手扶拖拉机、成批水泥与农资陆续调入山村，大队修配厂、水电与农机班真正扎下了根。',
    epilogueSummary:
      '赵建国亲手签批了全套农机、水泥与化肥指标。走出县委大院时，冬至寒风清冽，莫有成、覃德全与年轻一代的技术骨干望向桂北群峰，十七年一锄一担攒下的家底，终于接上了机器轰鸣的新时代。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1,
    politicalRiskDelta: 3,
    trustDelta: 5,
    bonusFertilizerPermit: true,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '暂缓大队自购大机，请县农机站按季派机下乡代耕',
    subtitle: '照第二份草案暂不具结申领成套大机指标，仍以耕牛为主，农忙按季向县农机站预约有偿代耕。',
    immediateConsequence: '县委收回重点农机批条改拨他队，为红旗大队登记了按季排班代耕名册，会场当即结案。',
    longTermConsequence: '虽避开了购机折旧与大修开支，但往后双抢抢时须听外站排班调度，本村社队工业底盘也随之放缓。',
    epilogueSummary:
      '红旗大队暂且选了稳妥的县站代耕路子。回村途中，大伙儿听见村部旧厢房里仍传来叮叮当当的敲铁声——山里人自己的机修手艺，还得一步一个脚印慢慢攒。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.1,
    politicalRiskDelta: -3,
    trustDelta: -3,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 三场大会注册表与工厂函数
// ============================================================================

const LATER_DEBATES: Record<LaterDebateKey, LaterDebateBlueprint> = {
  debate_1964_sugarcane: {
    id: 'debate_1964_sugarcane',
    title: '秋季农业片区工作会：林坡要不要改粮田',
    dateLabel: '1964年10月24日',
    location: '红旗人民公社礼堂（县农业工作片区会）',
    minBrokenRequired: 3,
    introLines: DEBATE_1964_INTRO,
    testimonies: DEBATE_1964_TESTIMONIES,
    finalDecisions: DEBATE_1964_DECISIONS,
  },
  debate_1967_spring_plow: {
    id: 'debate_1967_spring_plow',
    title: '县春耕督导组驻点评议大会：谁来排春耕牛班',
    dateLabel: '1967年4月21日',
    location: '红旗生产大队晒谷场临时会场',
    minBrokenRequired: 3,
    introLines: DEBATE_1967_INTRO,
    testimonies: DEBATE_1967_TESTIMONIES,
    finalDecisions: DEBATE_1967_DECISIONS,
  },
  debate_1974_mechanization: {
    id: 'debate_1974_mechanization',
    title: '县委农业机械化现场会：山里能不能办机耕',
    dateLabel: '1974年12月22日',
    location: '县委农机化现场会会议室',
    minBrokenRequired: 3,
    introLines: DEBATE_1974_INTRO,
    testimonies: DEBATE_1974_TESTIMONIES,
    finalDecisions: DEBATE_1974_DECISIONS,
  },
};

export function createDebateSession(key: DebateKey): DebateSessionState {
  if (key === 'debate_1958_leap') return createDebate1958Session();
  const blueprint = LATER_DEBATES[key];
  return {
    id: blueprint.id,
    debateKey: key,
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
    testimonies: blueprint.testimonies.map((t) => ({
      ...t,
      validEvidenceIds: [...t.validEvidenceIds],
      rebuttalDialogue: { ...t.rebuttalDialogue },
      wrongEvidencePenalty: { ...t.wrongEvidencePenalty },
      broken: false,
      pressed: false,
    })),
  };
}
