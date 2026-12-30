/**
 * 全五幕历次干部与社员大会举证交锋剧本（1959 / 1962 / 1964 / 1967 / 1974 / 1983）
 * 严格承接 1958 年秋《红旗人民公社筹备干部大会》的《逆转裁判》式追问改口、拍证交锋与反咬绝杀节奏：
 * - 1959 年秋末：公社秋粮核实与食堂定量工作会（灶上一锅、仓里几成，分栏实报与过桥托底）
 * - 1962 年春末：落实〈农业六十条〉退赔与核算下放大队会（清退平调、一牛两债与跨队水利五保）
 * - 1964 年秋：公社/县秋季农业工作会（抵制“单一抓粮”砍蔗毁桐，捍卫“以粮为纲，全面发展”）
 * - 1967 年春：县春耕督导组驻点评议大会（保春耕农时、背靠背核账、为老队长潘寿山争取“将功补过”复工）
 * - 1974 年冬：县委农业机械化现场会（与县委书记赵建国逐项过账，以自力更生实绩申领全套农机指标）
 * - 1983 年春末：联产承包与二十六年集体家底处置大辩论（统分结合，把承包、厂产、水渠与照护逐项谈妥）
 */

import type {
  DebateFinalDecision,
  DebateIntroLine,
  DebateSessionState,
  DebateTestimony,
} from '../engine/types';
import { createDebate1958Session } from './debate1958';
import { createDebate1966RedGuardSession } from './debate1966RedGuard';

import { createV12DebateSession, type V12DebateKey } from './v12DebatesAndNightMeetings';

type DebateKey = DebateSessionState['debateKey'];
type LaterDebateKey = Exclude<DebateKey, V12DebateKey | 'debate_1958_leap' | 'debate_1966_red_guard_office'>;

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
    shoutText: '请看全文！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，抓粮是头等大事一点不假。可今年开春发下来的指导文件，还有自治区按平原、丘陵、山地分区安排生产的报道，对咱们桂北山地的油桐、甘蔗是怎么定调的？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“文件虽顺口提过全面发展，眼下县里催粮正急，林副业就得统统给粮田让路，文件哪会拦着咱们扩种粮食！”',
      },
      {
        speaker: 'crowd',
        name: '山区大队支书们',
        text: '（会场东侧几个靠山吃山的支书小声议论）“‘以粮为纲’后面明明紧跟着‘全面发展’，单掐前头半句念，山区油桐甘蔗还种不种啦？”',
      },
    ],
    crowdChatter: {
      onStart: '“唱反调”三个字一落地，礼堂里好几个种油桐八角的大队支书瞬间绷紧了背脊。',
      onPress: '听莫有成追问分区安排生产的全文，陆明德下意识扶了扶桌上的文件夹。',
      onHit: '“粮林分算、因地制宜本来就是国家计划！”台下林区代表纷纷直起腰板。',
      onMiss: '陆明德敲了敲桌面：“讲政策就拿政策原件说话，别绕弯子！”',
    },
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
    shoutText: '请验实账！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“鲜蔗扣完牛车运脚压榨折耗剩不下几个现钱，奖售粮更是糖厂和粮站两家衙门的空头收条，谁见过你们四队真领回过一粒奖售粮！”',
      highlightPhrase: '谁见过你们四队真领回过一粒奖售粮',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，你咬定甘蔗换不回一粒米，可翻过供销社的鲜蔗秤单、桐籽收据，还有粮站凭交蔗实数开的奖售粮回单？七八年才挂果的油桐砍倒了，新苗又要等几年？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（嗤笑一声甩甩手）“扣完运脚折耗剩几个子儿？奖售粮更是糖厂和粮站两家衙门的空头收条，谁见过你们四队真领回过一粒奖售粮！”',
      },
      {
        speaker: 'crowd',
        name: '红旗大队老会计覃德全',
        text: '（气得直推老花镜，轻拍账袋）“粮站红章回单一页页压在清册里呢，他竟敢说成空头收条！”',
      },
    ],
    crowdChatter: {
      onStart: '“甘蔗下不了饭锅”引来几个平坝大队一片哄笑，四队代表听得面红耳赤。',
      onPress: '韦尚义脱口咬定奖售粮全是“空头收条”，台下几位懂账的会计纷纷探头看戏。',
      onHit: '红章盖满的粮站奖售粮回单一亮相，礼堂顿时一片啧啧称奇。',
      onMiss: '韦尚义仰头哈哈一笑：“拿不出糖坊秤单和粮站回单，嘴上再硬也不顶事！”',
    },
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
    shoutText: '请看水簿！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，八月二日报载那五千三百多处工程，是石山挑水吃的‘人畜饮水工程’，还是灌双季稻的大水库？您上次视察干渠，走到了二队渠尾没有？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“我上回确实只瞧了塘口和渠头，水势哗哗的挺足！把毛渠接长几百丈引上四队坡，洼地怎么就不能蓄水插双季稻？”',
      },
      {
        speaker: 'crowd',
        name: '二队队长陆桂兰',
        text: '（在台下急得连连摆手）“四队底下全是石灰岩漏水缝！往那儿引水，一二队保命的渠水都得漏进暗河里！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“喀斯特坡地漏水是老眼光！兄弟县在石山上敢凿五千多处工程、硬向石头缝要水要粮，你们红旗大队光抱着一本枯水走水记喊难，是不是安于现状、不敢改天换地？”',
      protagonistPrompt:
        '陆明德拿“安于现状、不敢改天换地”激将反咬！既不能顺口说出“石山永远改不了”的丧气话，更不能被激着瞎挖石缝毁林，得把顺水土规律的实招亮出来！',
      validFollowupEvidenceIds: ['ev_a_land_ledger', 'ev_f_canal_flow'],
      rebuttalChoices: [
        {
          id: 'c64_3_win',
          label: '“石头山要改，但得顺着水土脾气改！八月报的是人畜饮水工程不是稻田水库；保住一至三队稳水粮田、四队石缝坡留给耐旱的油桐甘蔗，才是真向山区要实效！”',
          correct: true,
          responseLine:
            '（陆明德脸色一敛，低头再看那行喀斯特岩缝渗漏记录）“……人畜饮水工程确不是稻田水库，把一二队保命水拖干，反倒两头落空……”',
        },
        {
          id: 'c64_3_quit',
          label: '“喀斯特石头山天生就治不好，往后我们连一二队干渠的补漏清淤也不必折腾了。”',
          correct: false,
          responseLine:
            '（陆明德眉头骤锁，厉声拍桌）“什么话！连老祖宗留下的干渠都不愿治，全公社水利冬修还怎么开展？”',
        },
        {
          id: 'c64_3_gamble',
          label: '“既然陆书记非要试，明春我们干脆把四队一半油桐砍了引水灌灌看，漏光了再报灾。”',
          correct: false,
          responseLine:
            '（陆明德冷哼一声）“说气话算什么干部担当？真砍坏了成林又收不着粮，最后账还是记在你们红旗头上！”',
        },
      ],
      finalKnockoutLine:
        '“陆书记，红旗村七年冬修一锤一钎凿山塘、补泥渠，从没躲过一天苦活！正因亲手量过每一寸水头，才更晓得喀斯特地貌的脾气——把宝贵渠水紧着一二队稳产双季稻，四队石缝瘦坡靠油桐宿根蔗保土换钱换奖售粮，粮袋子和钱袋子才都兜得住！”',
      opponentBreakdownLine:
        '（陆明德扶了扶额角，终于缓缓点头叹气）“……是我只看了渠头水势，没走到渠尾量水筒边看实数。喀斯特石坡蓄不住稻田水，这条我认。”',
      audienceCheer:
        '台下几个石山片区的老队长忍不住齐声喝彩：“就缺这句实在话！往筛子里灌水不是改天换地，顺水土种田才是真本事！”',
    },
    crowdChatter: {
      onStart: '陆明德举起八月报纸一念“五千三百多处工程”，平坝代表席上响起一阵赞叹。',
      onPress: '一听陆书记承认自己只看过塘口没到渠尾，二队队长陆桂兰立刻竖起了眉毛。',
      onHit: '“人畜饮水工程不是稻田水库！”台下几个石山片区干部听得频频点头。',
      onMiss: '陆明德抖了抖报纸：“连水头和地籍实数都拿不出，拿什么驳我？”',
    },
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
    shoutText: '账在明处！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“四队留着七百亩林坡不种粮，谁敢保证开春青黄不接时你们不会伸手向公社喊缺粮？弱劳力户和三十位五保老人的肚子，根本没见着托底的实账！”',
      highlightPhrase: '弱劳力户和三十位五保老人的肚子，根本没见着托底的实账',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记挂念社员米缸，这点我们一样当命看！可红旗大队几时靠四队甘蔗去赌过口粮？您核过一至三队的逐户口粮底账，又核过弱户医药和五保现款是谁挣回来的吗？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“没见着实账之前，谁敢拍胸脯保证开春青黄不接不喊缺粮？弱劳力户和三十位五保老人的肚子，我这儿根本没见着托底的实账！”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满',
        text: '（轻轻敲着旱烟袋接话）“陆书记，咱三十位老人的过桥粮天数和医药贴补，每季都贴在村部黑板上呢，拿上来让书记过目！”',
      },
    ],
    crowdChatter: {
      onStart: '陆明德问出“弱户和五保老人找谁要米”，全礼堂顿时静了下来，这句确实问到点子上了。',
      onPress: '听见陆书记点名要看弱户与五保托底实账，莫秀英和覃德全齐齐朝莫有成点头。',
      onHit: '“一至三队兜口粮，四队现款撑农资和公益！”全场响起一片心服口服的低赞。',
      onMiss: '陆明德合上钢笔盖：“过桥粮单和弱户饭簿拿不出来，这口子我不敢放。”',
    },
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
    shoutText: '照章核验！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，今年是一九六四年，不是五八年！六二年以后人民公社的基本核算单位是哪一级？不经四队社员大会商议，谁能一纸命令强砍一个生产队养了七八年的油桐坡？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“生产队不都在大队公社管着么？为完成片区扩粮指标，上面下硬计划四队服从就是了，哪能事事等社员举手！”',
      },
      {
        speaker: 'crowd',
        name: '各生产队代表',
        text: '（会场里炸开一阵不满的嗡嗡声）“这话听着耳熟！六二年才退赔完，韦支书又想重开一平二调的头啦？”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！少拿六十条当挡箭牌！生产队再是基本核算单位，也得服从全公社一盘棋！你纵容四队守着林坡抗拒片区统一扩粮，这不是放任自发本位主义是什么？”',
      protagonistPrompt:
        '韦尚义眼看理亏，拿“全公社一盘棋”反咬四队搞本位主义！怎么把尊重队为基础与服从国家计划严丝合缝拧成一股绳？',
      validFollowupEvidenceIds: ['diverse', 'sixty'],
      rebuttalChoices: [
        {
          id: 'c64_5_isolate',
          label: '“四队的事归四队自己说了算，大队和公社以后谁也别去管他们种什么！”',
          correct: false,
          responseLine:
            '（韦尚义眼睛一亮，立刻朝主席台一指）“陆书记听见了吧！他亲口说公社管不着生产队，这不就是摆明了不要统一领导？”',
        },
        {
          id: 'c64_5_win',
          label: '“服从公社一盘棋，靠的是按六十条同四队社员商量、按自治区山区分区规划算清粮钱两本账，绝不是重拾五八年一纸命令强砍成林的强迫命令！”',
          correct: true,
          responseLine:
            '（韦尚义张着嘴半天接不上茬，脸色一阵青一阵白）“我……我也没说非要强砍，这不是替片区扩粮着急么……”',
        },
        {
          id: 'c64_5_bribe',
          label: '“既然韦支书讲一盘棋，不如我们四队把今年一半甘蔗款匀给石潭大队平分，息事宁人算了。”',
          correct: false,
          responseLine:
            '（陆明德当场喝止）“胡闹！各队独立核算哪能拿现款私下匀来匀去？这不反倒违了六十条！”',
        },
      ],
      finalKnockoutLine:
        '“韦支书，四队的鲜甘蔗交国家糖厂、桐籽交供销社，每一担都是国家计划要的紧俏物资；一至三队稳打稳收保公粮口粮，同样是在下全公社一盘棋！按六十条守住‘三级所有、队为基础’，因地制宜、同群众商量办事，才能叫社员心齐力足！”',
      opponentBreakdownLine:
        '（韦尚义讪讪坐回长凳，把茶缸往桌里推了推再不敢抬头）“……六十条我自然晓得……陆书记既认你们的分队账，我不插嘴便是……”',
      audienceCheer:
        '陆明德合上笔记本站起身，一锤定音：“说到底，按六十条办事、按本地水土种田才能长久稳产！红旗大队这份保蔗稳粮的实账，通过！”全场顿时掌声雷动。',
    },
    crowdChatter: {
      onStart: '韦尚义高声叫嚷让大队直接下硬令划地，几个生产队长气得齐齐直翻白眼。',
      onPress: '“队为基础”四字一砸出来，台下各队队长纷纷鼓掌叫好。',
      onHit: '“按六十条办事、按本地水土种田！”陆明德亲口拍板，会场气氛彻底明朗。',
      onMiss: '韦尚义拍案大笑：“拿不出正经章程，就少在这儿替四队护短！”',
    },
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
    portrait: '/assets/portraits/zhou_workteam_stern.png',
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
    portrait: '/assets/portraits/pan_shoushan_angry.png',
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
    portraitDefault: '/assets/portraits/zhou_workteam_stern.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam_nod.png',
    statement:
      '“检举材料牵扯面不小，场外情绪又正冲。我看不如先停几天春耕，全大队集中到晒谷场把旧账和干部问题查清辩透，等尘埃落定了再排牛班下田。”',
    pressQuestion:
      '“周组长，谷雨节气一过，桂北早稻插秧和高坡春播的窗口就关上了！二月底刚由县里传达到全村、印在头版的那封中央致农村贫下中农和各级干部的信，对春耕生产到底是怎么指示的？”',
    pressResponse:
      '“二月那封通知我自然收到了，上头确实催着各队抓紧下田。可如今村里矛盾摆在眼皮底下，暂停几天春耕先开大会，难道就违背通知精神了吗？”',
    pressRevealsHint:
      '停工开会耽误农时，正是中央二月来信严厉制止的！翻出档案袋里的《二月春耕指示》，把“抓革命，促生产，农时不等人”的原话摆上条桌！',
    shoutText: '请看来信！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“周组长，谷雨一过早稻插秧和高坡春播的窗口就关死！二月底刚传到村的中央致全国农村来信，对春耕到底是怎么批示的？”',
      },
      {
        speaker: 'opponent',
        name: '周振华',
        text: '“二月来信我是收到了，可眼下几封检举信顶着牛，暂歇几天春耕先把旧账辨清，难道就不行？”',
      },
      {
        speaker: 'crowd',
        name: '一队、三队老把式',
        text: '（蹲在晒坪边的庄稼汉急得直挠头）“秧田里的早稻秧子都快发老了！再停工开会，真要误掉一整季口粮！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“先停几天春耕”，场外起哄声顿时高了半截，场内庄稼汉脸色齐齐发紧。',
      onPress: '“中央二月来信”一出口，周振华立刻收起了桌上散落的检举纸。',
      onHit: '“白天下田抢农时，晚上摆事实讲道理！”晒谷场上立刻爆出一片叫好。',
      onMiss: '周振华推回单据：“停不停工，得拿今年二月那封正式春耕文件说话！”',
    },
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
    shoutText: '红印在此！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“三队那封联名信撑死了也就几个老把式替他敷衍两句罢了，犯过错的人哪有资格再站回田埂上排牛班，必须一撸到底靠边站！”',
      highlightPhrase: '犯过错的人哪有资格再站回田埂上排牛班',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦尚义，你一口咬定三队没人肯跟老潘出工，昨晚三队跨房支按满红指印的联名信你瞧过没有？二月中央来信对犯过错误的同志又是怎么定政策的？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（脖子一梗，扯着嗓门喊）“那封信撑死了也就几个老把式敷衍两句！犯过错的人哪有资格再站回田埂上排牛班，必须一撸到底靠边站！”',
      },
      {
        speaker: 'crowd',
        name: '三队社员席',
        text: '（十几户三队男女哗地一下站了起来）“谁敷衍啦？那红指印是咱昨晚在油灯底下一个个亲手按上去的！”',
      },
    ],
    crowdChatter: {
      onStart: '潘寿山气得握紧双拳，旁边的梁福生赶紧一把按住他胳膊。',
      onPress: '韦尚义脱口骂出“犯过错的人哪有资格排牛班”，三队社员顿时怒不可遏。',
      onHit: '满纸鲜红指印加上中央“将功补过”原话一摊开，晒谷场爆出响亮掌声！',
      onMiss: '韦尚义冷笑抱胸：“嘴上帮老潘开脱，你的群众凭据和中央原话在哪儿？”',
    },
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
    portraitDefault: '/assets/portraits/zhou_workteam_stern.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam_nod.png',
    statement:
      '“话不能说满。信里有人举报粮仓对不上账、还有同姓人联名告另一房支私分公物。俗话说无风不起浪，既然有人递了状子，说明账上十有八九有亏空，先把相关经手人统统停职关着查！”',
    pressQuestion:
      '“周组长，六五年冬天正是您带队在咱们村搞的四清查账，您当年最讲究一句‘两联单子分开拿来’！这回有人递状子，工作组可曾把保管员黄月珍那一联实物账，和老会计覃德全那一联流水账背靠背碰过头？”',
    pressResponse:
      '“检举信昨晚刚塞进公社信箱，我还没来得及让保管员和会计背靠背核对……可群众递了材料，不先停职，万一真有贪占跑了账怎么办？”',
    pressRevealsHint:
      '抓到要害了！周振华自己都还没核保管员和会计的背靠背账簿，怎能凭一纸转述和房支旧怨直接定罪？立刻呈上《保管与会计分头核账簿》或《同号两联与湿谷复秤底单》！',
    shoutText: '双联对账！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“周组长，六五年冬四清查账是您亲自带队，您当年头一句便是‘两联单子分开拿来’！昨晚塞进信箱的举报信，您可曾把保管员和会计的两联原账背靠背碰过头？”',
      },
      {
        speaker: 'opponent',
        name: '周振华',
        text: '（微滞了一瞬，仍板着脸）“信昨晚才到，确还没来得及分头核对……可群众递了状子，不先把经手人停职看住，跑了账谁兜底？”',
      },
      {
        speaker: 'crowd',
        name: '保管员黄月珍',
        text: '（高举起两本蓝布面实物账）“我黄月珍就在这儿站着！箱子钥匙和同号两联全在桌上，谁要核账现在就当众过秤！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“两联底单是早些年立的规矩，可眼下这几封检举信白纸黑字按了手印，场外群众正瞪着眼看工作组敢不敢碰硬！要是不先把被举报的人停职隔离，群众说我们捂盖子、包庇贪占，这责任你莫有成担得起吗？”',
      protagonistPrompt:
        '周振华怕背“捂盖子”的黑锅，想靠先停职隔离表态——既不能轻率否定检举、更不能未审先抓毁掉清白人和春耕班子，得立一条谁都挑不出刺的公开查案铁规！',
      validFollowupEvidenceIds: ['audit', 'ev_c_weigh_slips'],
      rebuttalChoices: [
        {
          id: 'c67_3_freeze',
          label: '“既然外头风声这么紧，那就把三队和粮仓经手人先全停职看管起来，等秋收后再慢慢审。”',
          correct: false,
          responseLine:
            '（黄月珍与覃德全齐齐变色，周振华亦皱起眉头）“把保管员和会计全关到秋后，明天谁开仓发谷种？”',
        },
        {
          id: 'c67_3_burn',
          label: '“红旗大队历年账清如水，那些检举信全是胡说八道，干脆当场撕了省得添乱！”',
          correct: false,
          responseLine:
            '（周振华一拍条桌厉声喝止）“莫有成！群众检举信岂能不查就撕？你这是真要给我坐实捂盖子的罪名！”',
        },
        {
          id: 'c67_3_win',
          label: '“不捂盖子靠的不是先抓人再找罪，是当场封箱、背靠背核两联实账！真贪占的铁面追赔，过失核清的许他补过，房支诬告的当众平反——经得起阳光晒，才叫对群众负责！”',
          correct: true,
          responseLine:
            '（周振华推了推眼镜，眼里重新浮现出老四清组长的冷静神色）“……封箱核两联，真贪、过失、诬告三条线分开办，这才是我认识的查账章法！”',
        },
      ],
      finalKnockoutLine:
        '“周组长，红旗大队不怕查账，最怕的是不核实据、把房支旧怨当铁证！请您现在就主持封存两联原件，白天下田保春耕，晚间当着各房支代表一笔一笔背靠背复核——查出一分真贪占我莫有成头一个押他退赔；查出是借机诬告，也得当众还清白乡亲一个公道！”',
      opponentBreakdownLine:
        '（周振华郑重扶了扶眼镜，朝桌上蓝布账册微微颔首）“……是我被几封急信带乱了章法。两联原件分明摆在阳光下，真贪、过失、诬告绝不能一锅煮，今晚就按老规矩背靠背核清！”',
      audienceCheer:
        '老会计覃德全和黄月珍长舒一口气，台下被谣言吓得缩脖子的几户乡亲忍不住鼓起掌来：“真贪追赔、冤枉平反，这法子最公道！”',
    },
    crowdChatter: {
      onStart: '“先把经手人停职关着查”一出口，晒谷场上顿时一阵骚动，几个干部脸色发青。',
      onPress: '听周振华亲口承认还没背靠背碰过两联账，人群里立时传出几声议论。',
      onHit: '“真贪、过失、诬告三条线分开办！”老会计和保管员腰杆顿时挺得笔直。',
      onMiss: '周振华合上检举袋：“拿不出双联账簿，凭空说没亏空我没法向群众交代！”',
    },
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
    shoutText: '且慢动手！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“运动浪头起来了，推推搡搡、把人架上台、扣几天工分吓唬一下还能算犯法？不来点狠的，谁肯老老实实听招呼！”',
      highlightPhrase: '推推搡搡、把人架上台、扣几天工分吓唬一下还能算犯法',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦尚义，你当着周组长的面鼓动抡扁担架人、因提意见乱扣工分——去年八月和十二月发下来的两份中央正式文件，对文斗武斗和扣工分定的是什么死规矩？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（一瞪眼，挥起手臂大叫）“浪头起来了，推推搡搡、把人架上台、扣几天工分吓唬一下还能算犯法？不来点狠的谁听招呼！”',
      },
      {
        speaker: 'crowd',
        name: '基干民兵与社员',
        text: '（守在场口的梁福生猛地向前跨出半步，场内妇女老幼齐齐倒吸一口凉气）“动粗打人还算有理？这不成了毁村子！”',
      },
    ],
    crowdChatter: {
      onStart: '场外竹竿扁担碰撞的咔嗒声传进晒坪，空气瞬间像绷紧的弓弦。',
      onPress: '韦尚义亲口嚷出“把人架上台、扣工分不算犯法”，连周振华都骤然变了脸色！',
      onHit: '“要文斗，不要武斗！”周振华拍案喝止，场外起哄声顿时散了一大半！',
      onMiss: '韦尚义冷笑指着场口：“少拿无关碎纸吓唬人，把十六条和农村十条拿出来再说！”',
    },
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
    portraitDefault: '/assets/portraits/zhou_workteam_stern.png',
    portraitPressed: '/assets/portraits/zhou_workteam.png',
    portraitBroken: '/assets/portraits/zhou_workteam_nod.png',
    statement:
      '“最后还有一桩难处：好几个队提议，春耕期间干脆取消派活验收和清渠排班，只要每天早上来会场表过决心，人人都记满分，免得再为定额和工分闹出矛盾。你们红旗大队要不要顺着这个办法走？”',
    pressQuestion:
      '“周组长，口号喊得再响，能把淤堵的尾渠疏通、能替弱劳力户把秧插进田里吗？要是不分出工实绩、不验耕作质量，到秋收仓里少了谷，最先挨饿的是哪几户人家？”',
    pressResponse:
      '“我也担心不验工出岔子……可如今风声里有人骂排工验收是‘工分挂帅’、‘管卡压’，你们红旗大队真顶得住，又能怎么把活派服众？”',
    pressRevealsHint:
      '政治口号代替不了田间管理！拿出《三户饭簿及病工复核》《渠头到渠尾走水记》《农业六十条》或《二月春耕指示》，证明只有民主商议派活、实在清渠护田，才能保住弱户和全村的饭碗！',
    shoutText: '实据在此！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“周组长，早上表个决心就人人打满分——口号喊得再震天，能把堵死的尾渠清通、能替大伙把秧插进泥田吗？秋收少了谷，最先断顿的是谁家？”',
      },
      {
        speaker: 'opponent',
        name: '周振华',
        text: '（轻轻叹了口气）“我何尝不知不验工要坏事！可如今外头动不动扣‘工分挂帅’‘管卡压’的帽子，你们怎么把活派服众？”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满',
        text: '（高声接腔）“插秧的拿十分、晒太阳喊两嗓子的也拿十分，那才真寒了庄稼人的心！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，话我听明白了，可如今外头口号喊得震天响，不少人正等着抓你‘工分挂帅’‘管卡压’的辫子！你坚持要按实派活、要验清渠和插秧质量，明天真有人堵在田埂上吵起来，你拿什么让全村心服口服？”',
      protagonistPrompt:
        '周振华问出了基层最棘手的死结：既不能放任喊口号打满分毁掉春耕，也不能靠干部居高临下硬压惹起对立——得拿出让群众自己当家、谁都挑不出刺的派工验活法子！',
      validFollowupEvidenceIds: ['plow', 'sixty'],
      rebuttalChoices: [
        {
          id: 'c67_5_win',
          label: '“不靠干部一言堂压人，靠开田头‘诸葛亮会’！请老贫农、青年和各队社员一块定农活工序、轮流当验收员，白天下田抢谷雨、晚上摆理核账，人人敞亮，谁挑得起对立？”',
          correct: true,
          responseLine:
            '（周振华眼中顿现光亮，重重一拍记录本）“田头诸葛亮会，群众自定工序、轮流验收！既有规矩又合民主，谁还扣得上‘管卡压’的帽子！”',
        },
        {
          id: 'c67_5_force',
          label: '“谁敢在田埂上挑刺提意见，就让民兵连直接记他的名、扣他全家的口粮票！”',
          correct: false,
          responseLine:
            '（周振华脸色一沉）“刚才才念过农村十条不准乱扣工分报复社员，你转头就要拿口粮票压人？”',
        },
        {
          id: 'c67_5_giveup',
          label: '“要真怕惹是非，春耕这半个月就先顺着外头风声，早上报个到一律记满分吧。”',
          correct: false,
          responseLine:
            '（周振华摇头叹道）“连你莫有成都松了口，那三队九百亩坡地今年谷雨可真要荒喽……”',
        },
      ],
      finalKnockoutLine:
        '“周组长，开会开不出渠水，喊口号长不出稻穗！红旗大队靠《二月春耕指示》保农时、靠双联原账查真贪、靠民兵连守文斗底线、靠田头‘诸葛亮会’让社员自己排工验活——天亮咱们就鸣钟套牛下田，请您亲自来田埂上验这一季实绩！”',
      opponentBreakdownLine:
        '（周振华长长吐出一口气，合上笔记本郑重起身）“……莫有成，你把中央来信、双联核账、文斗铁律和田头实情串成了一条铁链。红旗大队这盘春耕，我签字认账！”',
      audienceCheer:
        '晒谷场上爆发出压抑许久的欢呼声！潘寿山大步走向牛栏的方向，各生产队队长已经围拢在一起商议明早五更套牛下田的班次。',
    },
    crowdChatter: {
      onStart: '听见“早起表决心就记满分”，场上立刻分成两股嗡嗡声，老实下田的社员满脸气愤。',
      onPress: '周振华反问“怎么把活派服众”，全场目光齐齐落回了莫有成身上。',
      onHit: '“田头诸葛亮会，大伙儿自己定工序、轮流当验收员！”晒谷场顿时掌声四起。',
      onMiss: '周振华摇头：“光靠嘴顶回去不行，拿出本队弱户实情或春耕规章来服众！”',
    },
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
    portrait: '/assets/portraits/county_secretary_stern.png',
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
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    mood: 'confident',
    text: '（捧着一摞沾着机油印的试机记录与点名册低声道）“莫支书，小水电站试机电压表、渡槽过水实测、修配组自己车出来的农机零件交工单，还有咱们二十四名知青和农中毕业生这六年的实操考评册全理齐了！”',
  },
  {
    speakerName: '覃国兴',
    speakerRole: '红旗大队农技与机耕筹备组长',
    portrait: '/assets/portraits/qin_guoxing_activist.png',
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
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“你们红旗大队藏在喀斯特石山坳里，枯水季连人畜挑水都曾发紧。山上既没稳水又没稳电，拿什么带得动抽水机、电碾磨房和修配车间？”',
    pressQuestion:
      '“赵书记，听说您常沿着干渠走到最后一丘田——敢问您上回进咱们红旗村，沿着水渠走到哪一段？枯水季峡谷水口的水头、渡槽过水实测，以及白天提水、夜间碾米错峰用电的台账，您可曾核过？”',
    pressResponse:
      '“上回赶去邻社，我确实只走到山脚旧渠段就折返了。可就算你们修了水口和渡槽，枯水季流量一降，抽水机和电碾能同时硬顶着开吗？”',
    pressRevealsHint:
      '赵书记没走上峡谷水口和渠尾，最看重枯水实测与错峰排班！翻出《小水电站试机单》《跨沟渡槽通水记录》或《渠头到渠尾走水与气温记》，拿实测水量与水电排班证明咱们绝不空画水电大饼！',
    shoutText: '请验实测！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，全县都晓得您常沿着干渠走到最后一丘田。上回来咱们红旗，您走到哪一段？枯水季峡谷水头和白天提水、夜里碾米的错峰台账，您看过没有？”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '“上回赶去邻社确实只到山脚旧渠段就折返了。可枯水季来水一掉，抽水机和电碾哪能同时硬顶着开？”',
      },
      {
        speaker: 'crowd',
        name: '县水利技术员',
        text: '（会场侧席两位技术员悄悄竖起耳朵）“哟，连枯水季错峰排班都提上了？山沟里真有这本实测单吗？”',
      },
    ],
    crowdChatter: {
      onStart: '赵书记头一句就直戳石山枯水要害，韦尚义在平坝席上露出早有所料的冷笑。',
      onPress: '听莫有成说出“错峰排班”，赵建国身体微微前倾，神色变得格外认真。',
      onHit: '“连枯水净水头和错峰时辰都写得清清楚楚！”县水利农电技术员齐声称赞。',
      onMiss: '赵建国淡淡推回材料：“水电是硬物理，对不上号的纸我这儿通不过。”',
    },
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
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“水电过了关，我再问最要命的一句：工农-12手扶拖拉机开进水田烂泥，刀片、皮带、轴承哪有不磨不坏的？真要坏在双抢半道上，连个会拆会焊的本地师傅也没有，难不成把机器晾在晒谷场干等县农机厂救火？”',
    pressQuestion:
      '“赵书记，您这一句问到了农机化的命门上！可县里查考过我们大队农中技术班、下乡知青与本地青年一道拉起来的修配组名册，验过我们从旧厢房两把铁锤干起来的交工单没有？”',
    pressResponse:
      '“我只听说你们派过几个青年去县农机厂跟班学艺，大队自己有没有正经技术班名册和修配试切交工单，我桌上还没见过原件。”',
    pressRevealsHint:
      '赵书记的口头禅就是“机子坏了，谁修”！把档案袋里的《技术班点名册》或《农机修配厂交工单》亮上桌面，给他看看咱们六年磨出来的本地技术骨干和修配家底！',
    shoutText: '名册在此！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“我只听说你们派过几个青年去县农机厂跟班学艺，大队自己有没有正经技术班名册和修配试切交工单，我桌上压根没见过原件！”',
      highlightPhrase: '大队自己有没有正经技术班名册和修配试切交工单，我桌上压根没见过原件',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，您那句‘机子坏了谁修’问到了根子上！可县里查过我们大队知青与农中青年合办的修配技术班名册、验过我们自己车出来的农机零件交工单没有？”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '“派去跟班学艺倒是听过一嘴，可大队自己有没有正经技术班名册和修配试切交工单，我桌上压根没见过原件！”',
      },
      {
        speaker: 'crowd',
        name: '技术员陈文静',
        text: '（轻轻举起沾着机油印的工单台账，眼里闪着光）“莫支书，六年学徒点名册和县农机站检验员签字的交工单全在这儿！”',
      },
    ],
    crowdChatter: {
      onStart: '“机子坏了谁修？”——全县干部都听出赵书记动了真格，会议室瞬间落针可闻。',
      onPress: '听赵书记直说桌上没见过原件，陈文静和覃国兴立刻挺直了胸膛。',
      onHit: '“先育人、再建修配组，还分清队修与外购！”赵建国难得露出笑意，全场纷纷动笔记录。',
      onMiss: '赵建国敲了敲桌面：“没见着技术班名册和修配交工单，机器我可不敢往山里批。”',
    },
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
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“再算钱账！一台手扶机连带犁耙拖车、柴油机油、配件折旧和机手补贴，笔笔都是硬开销。全县不少大队光抢着要批条，年底信用社贷款还不上、反过来挤占社员口粮钱——你们的购机款、油钱和工钱从哪儿来？”',
    pressQuestion:
      '“赵书记，口说自力更生不算数，您允许老会计覃德全把红旗大队十七年粮钱总册和四队林副现款清册摊在会议桌上，咱们逐笔念、逐项核吗？”',
    pressResponse:
      '“只要你们真敢把历年公积金、固定财产、现金流水和机修开销原原本本摊出来不藏掖，今天我就听你逐条念！”',
    pressRevealsHint:
      '老会计十七年一分不差的账本就是红旗大队最硬的底气！快亮出《大队历年粮钱总册》或《四队交蔗与奖售粮清册》，把公积金、林副现款和机修摊销摊在阳光下！',
    shoutText: '请看总册！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，空口夸自力更生您不信，您准不准老会计把咱们从五七年白露到今年冬至的十七年粮钱总册、连同四队蔗油现款单摊在桌上逐笔念？”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '“真敢把历年公积金、现金流水、固定财产和机修开销原样摊出来不藏掖，今天我就坐着听你念！”',
      },
      {
        speaker: 'crowd',
        name: '老会计覃德全',
        text: '（轻轻捧起那本磨圆了边角的红漆壳大总册）“十七年七本账，现金与专款分文不差，请赵书记随便抽哪一年查！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“十七年旧账清是清，可一口气买下三台工农-12手扶机、连带水泥水泵和常年柴油配件，不是一笔小钱！万一明后年遇上大旱、四队甘蔗减产，你们拿什么填机修折旧坑，会不会反过来挪用社员口粮款或向信用社赖账？”',
      protagonistPrompt:
        '赵建国追问的是“灾年风险兜底”！不能指望信用社兜死账，更不能动社员分红与口粮底线——得把专款购机与以机养机的硬办法讲实！',
      validFollowupEvidenceIds: ['books', 'cane'],
      rebuttalChoices: [
        {
          id: 'c74_3_loan',
          label: '“县里既批了指标，真遇灾年资金周转不开，再请信用社把贷款往后多延几年就是。”',
          correct: false,
          responseLine:
            '（赵建国眉峰一挑，冷声摇头）“靠信用社延期兜底，那还是变相‘等靠要’！”',
        },
        {
          id: 'c74_3_win',
          label: '“购机只动已落袋的专用公积金，绝不透支社员分红与口粮！另立机耕折旧大修专户，农闲有偿代耕加修配加工滚动保本，遇旱优先停非生产开支，绝不留死账！”',
          correct: true,
          responseLine:
            '（赵建国手掌重重拍在红漆总册封面上，神色动容）“购机不透支分红，折旧专户靠代耕加工滚动保本——这账算到骨子里了！”',
        },
        {
          id: 'c74_3_cut',
          label: '“真缺柴油配件钱，大不了年底把全队社员的现金分红先扣留一半拿去修机器。”',
          correct: false,
          responseLine:
            '（赵建国立刻摆手否决）“挤占社员口粮和分红买机器，那是拿人心换铁疙瘩，万万要不得！”',
        },
      ],
      finalKnockoutLine:
        '“赵书记，十七年红旗大队没向国家赖过一分农贷，更没动过社员一口救命粮！买机器花的每一元都是自己攒下的公积金，修机器留的是单独折旧专户，农闲还能帮平坝邻队有偿代耕、给社员磨粉加工——以机养机、以副养农，红旗村兜得住这笔账！”',
      opponentBreakdownLine:
        '（赵建国合上厚厚的总册，朝满鬓霜白的覃德全郑重点头）“十七年平账如一，灾年退路也想在前头！这才是真正的自力更生，不是空手套批条！”',
      audienceCheer:
        '会议室里爆出一片由衷的掌声，连邻社几个素来挑剔的老会计都起身冲着红旗大队竖起大拇指！',
    },
    crowdChatter: {
      onStart: '一提信用社死账和挤占口粮钱，台下好几个曾盲目买机的大队干部顿时红了脸低头。',
      onPress: '老会计捧出那本十七年红漆大总册，全场代表不约而同探长了脖子。',
      onHit: '“十七年七本账分文不差，还立了折旧专户！”礼堂掌声久久不息。',
      onMiss: '赵建国摇头：“算购机和折旧，得拿出历年总册或林副现款账来说话。”',
    },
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
    shoutText: '请看地籍！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“不是全大队三千亩都能机耕，三队高坡田埂窄得只能过牛，拖拉机根本开不上坡，批给你们好几台手扶机回来岂不是白白摆样子！”',
      highlightPhrase: '批给你们好几台手扶机回来岂不是白白摆样子',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，谁说山区办机耕就要把拖拉机硬开上悬崖？我们三千亩分河谷、缓坡、石堰和林坡，你可问过我们机耕与耕牛怎么搭配、农闲拖拉机跑什么活？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（冷笑一声）“三队高坡田埂窄得只能过牛，拖拉机开不上去，批给你们好几台手扶机回来岂不是白白摆样子！”',
      },
      {
        speaker: 'crowd',
        name: '机耕组长覃国兴',
        text: '（在台下攥着皮尺冷哼）“一队六百亩河谷、二队拓宽的机耕道、主路拉肥拉石料加固定脱粒，每一台机时早排满了！”',
      },
    ],
    crowdChatter: {
      onStart: '韦尚义冷不防甩出“石头山开不了拖拉机”，平坝几个代表跟着低声笑起来。',
      onPress: '听见韦尚义咬定机器去了山村只能“摆样子”，好几个山区大队长都替红旗捏了把汗。',
      onHit: '“河谷通机、高坡留牛、主路运肥带脱粒！”赵建国忍不住拍案插话点赞。',
      onMiss: '韦尚义一摊手：“三千亩地籍和水渠图都没拿出来，还不是空话！”',
    },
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
    portraitDefault: '/assets/portraits/county_secretary_stern.png',
    portraitPressed: '/assets/portraits/county_secretary.png',
    portraitBroken: '/assets/portraits/county_secretary_nod.png',
    statement:
      '“最后一桩，我要问到人头上：外头常有人报喜说装一部电碾机就凭空变出一百五十个壮劳力，还有群众议论有些大队招机手、进修配厂全是干部亲戚近水楼台。你们红旗大队的用工账和用人账，禁得起当众翻吗？”',
    pressQuestion:
      '“赵书记，您这两句问得太实在了！装电碾到底省下了什么人工、妇女们夜里歇下来和学文化算不算实惠，咱们女社员的用时饭簿记得清清楚楚；至于谁当机手、谁进修配班，红旗大队靠的是什么规矩？”',
    pressResponse:
      '“省下推磨功夫自然是好事，可挑粮、排队、值机和看护老人娃儿不都得花功夫？至于修配班和机手这些好岗位，村里四百八十户社员真个个服气吗？”',
    pressRevealsHint:
      '实事求是就是最好的反驳！翻出《三户饭簿及病工复核》《大队历年粮钱总册》《技术班点名册》或《农机修配厂交工单》，把妇女解放的真实时间账和“张榜考工、亲属回避”的规矩摊给赵书记看！',
    shoutText: '账在明处！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“赵书记，装电碾到底省下什么功夫、妇女夜里睡整觉和上夜校算不算实惠，饭簿记得明明白白；至于招机手、进修配班，红旗大队靠的是什么规矩？”',
      },
      {
        speaker: 'opponent',
        name: '赵建国',
        text: '“省下推磨是实事，可挑粮排队值机一样费功夫；至于修配班和机手这些好岗位，四百八十户社员真能个个服气？”',
      },
      {
        speaker: 'crowd',
        name: '妇女队长莫秀英',
        text: '（轻轻抹了抹眼角，朗声道）“夜里再不用守着石磨熬红眼，村里还有几位姑娘凭真本事考过了保养机手！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“老莫，张榜考工、亲属回避说来好听！可如今山里谁不想进修配厂摸方向盘、离泥巴地？真要是你支书或大队长的亲侄子考了第二、外姓穷户娃考了第一，或者有女青年考过了机手，队里老辈人念叨‘姑娘开铁牛不稳妥’，你当场怎么拍板？”',
      protagonistPrompt:
        '赵书记抛出了最考干部筋骨的最后一关！亲情面子与旧俗偏见摆在面前，怎么定下让全村四百八十户心服口服的铁规矩？',
      validFollowupEvidenceIds: ['tech', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c74_5_oldway',
          label: '“为免老辈人心里犯嘀咕，机手还是先挑几个老实听话的男劳力顶上更稳妥。”',
          correct: false,
          responseLine:
            '（莫秀英与陈文静神色一暗，赵建国也微微摇头）“口口声声讲解放妇女，真考过了却把姑娘拦在门外？”',
        },
        {
          id: 'c74_5_nepotism',
          label: '“大队干部操心十七年，自家娃儿进修配厂当个学徒照应一下，大伙儿也能体谅。”',
          correct: false,
          responseLine:
            '（赵建国脸色一沉，把钢笔拍回桌面）“干部亲属开了一道后门，往后全大队四百八十户谁还信你的考工榜？”',
        },
        {
          id: 'c74_5_win',
          label: '“考场只认实操工件和笔试分，不认姓氏、不认亲疏、更不限男女！考第一的上岗、干部亲属主动避嫌，女青年考过保养实操照样领机手同酬！”',
          correct: true,
          responseLine:
            '（赵建国霍然起身，目光灼灼地望向全场）“只认实操工件，不认亲疏、不限男女！同志们，这话够硬气！”',
        },
      ],
      finalKnockoutLine:
        '“赵书记，十七年前红旗村穷得只有几把木犁，靠的是账清、心齐、干部不占一分便宜！今天办电碾、买铁牛、开修配厂，规矩更不能松半寸——电碾先让一百五十名姐妹歇下熬红的眼，考工榜只认手艺不认亲疏，规矩守得住，机器进了山才能真正造福全村！”',
      opponentBreakdownLine:
        '（赵建国长久凝视着莫有成，缓缓抬笔落墨签章）“不吹假劳力、不搞走后门、账清路实、人机齐备！红旗大队这五本账给全县山区打了个真样板——全套农机、水泥、水泵、电碾和化肥指标，我当场足额签批！”',
      audienceCheer:
        '会议室里骤然响起雷鸣般的掌声！老会计覃德全摘下花镜悄悄拭去泪花，莫秀英与陈文静紧握双手，全场代表纷纷起立鼓掌！',
    },
    crowdChatter: {
      onStart: '赵书记直点“报假喜”与“干部亲戚走后门”，全场鸦雀无声，人人都在等红旗怎么答。',
      onPress: '听见莫秀英说出村里已有女青年考过保养机手，会场里响起一阵惊叹。',
      onHit: '“不吹假劳力、不搞走后门！”赵书记亲手签批全套农机指标，全场沸腾！',
      onMiss: '赵建国合上笔帽：“用工和用人账得拿饭簿、总册或技术班名册说话。”',
    },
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
// 第一幕续 · 干部大会 #2：1959年11月18日 公社秋粮核实与食堂定量工作会
// ============================================================================

const DEBATE_1959_INTRO: DebateIntroLine[] = [
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    mood: 'stern',
    text: '“同志们把账本摆上桌！十一月七日报纸清清楚楚登着，咱们广西僮族自治区截至十月底已经超额完成全年粮食征购任务！桂林专区各公社都在加紧核清秋粮进仓进度，八月全会以后县里再三强调要反右倾、鼓干劲——今天把红旗大队请来，就是当众核清截至今日的进仓数与食堂定量，把任务盘子敲实！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '公社片区食堂管事兼石潭大队支书',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“莫支书，前天报上还登了梧州按人定量、桂林提高加工出粮率的经验呢！咱们公共食堂现在推行粮菜混吃、多搭红薯青菜，每天大铁锅咕嘟冒泡，既省粮又管饱。你只要把秋粮任务爽快签了，灶上那点零碎出入，添两筐薯叶就匀平了！”',
  },
  {
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    mood: 'stern',
    text: '（把一串沉甸甸的铜锁钥匙往棉袄兜里按紧，低声道）“支书，主仓和分仓钥匙都在我手心攥着。已晒干过秤入仓的是实数，后山还没收齐晒透的晚稻在途待验，仓里实有几担米，菜筐变不成干谷！”',
  },
  {
    speakerName: '梁春莲',
    speakerRole: '红旗大队半农半医卫生员',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    mood: 'stern',
    text: '（背着药箱低声汇报）“莫支书，后村有两户弱劳力户和独居老人这两天找我瞧病，说几顿没领齐饭票，脚面刚见些虚肿。单看脚肿我不敢胡断病因，但无论啥病，缺饭饿肚子都扛不住，得赶紧当面复核、先把热饭送到病弱手边！”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（手里捏着几张折得齐整的食堂旧饭票）“支书，庄稼人晓得秋征紧，也肯照实过秤交公粮。可今天这锅里漂的红薯叶算不得仓里的谷，白条写得再花俏也填不饱断炊户的肚子！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（轻拍牛皮纸档案袋，压低嗓音）“县委转抄的四月二十九日《党内通信》还在袋里压着——‘收获多少，就讲多少’。眼下反右倾风声紧，照实报难有风险，可咱们只把尚未核实的粮从交粮数里分出来、把断炊弱户写进复查单，有凭有据谁也诬不得！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（解开旧牛皮纸档案袋棉绳，平静走上长条桌前）“陆书记，红旗大队照章领秋征任务，绝不藏一粒实谷。可今天请把灶上这口锅、仓里这把秤和全村四百八十户的饭票一笔一笔分开核——已收归已收，待验归待验，缺粮户进复查，咱们拿原单说话！”',
  },
];

const DEBATE_1959_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1959_t1_greens_for_grain',
    index: 0,
    speakerName: '韦尚义',
    speakerRole: '公社片区食堂管事兼石潭大队支书',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“莫支书别老盯着谷仓底哭穷！昨天往食堂挑进整整一百斤红薯叶和青菜，照斤算账，前几天少拨的那一百斤干谷就算补齐了，全堂口粮一分没亏！”',
    pressQuestion:
      '“韦管事，菜篮子挑进灶房那一百斤鲜薯叶，请问在哪一联谷仓出入账上写作了干谷？昨天傍晚那一口大铁锅里，照全堂饭票应下多少升米、实际又少舀了几升米？”',
    pressResponse:
      '“嗨，菜叶确实没进谷仓过秤，是在伙房门口称的竹菜筐嘛！反正都是下锅填肚子的东西，鲜菜一百斤顶干谷一百斤，大伙儿喝得满嘴热汤，怎么就算亏了账？”',
    pressRevealsHint:
      '鲜菜筐和干谷仓根本不是一笔账！四月《党内通信》讲薯菜搭配是吃法，不是一斤鲜菜抵一斤干谷的仓库折率！翻出《湿谷复秤底单》《逐户过桥粮单》或《党内通信》，把菜账和谷账拆回各自栏里！',
    shoutText: '慢着！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦管事，昨天挑进伙房的一百斤红薯叶，在哪一联粮仓底单上记作了干谷？昨天锅里少舀了几升米？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“没进谷仓，是在灶门口称的菜筐！反正都下锅填肚子，一百斤鲜菜顶一百斤谷，账上抹平不就行了？”',
      },
      {
        speaker: 'crowd',
        name: '食堂炊事员与老贫农',
        text: '（黄阿满端着碗直摇头）“鲜薯叶大半是水，一筐菜叶顶一百斤干谷，这账越算米缸越空！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“一百斤薯叶顶一百斤干谷”，坐在墙边的炊事员立刻低下了头不敢看人。',
      onPress: '韦尚义亲口承认菜叶“没进谷仓，只称了菜筐”，台下各队会计顿时一阵窃笑。',
      onHit: '“菜照吃，谷账还给谷账！”连公社统计干事都忍不住拿红笔在台账上划开两栏。',
      onMiss: '韦尚义拍着菜筐笑嚷：“你嫌菜不好吃，莫非反对粮菜搭配节约？”',
    },
    validEvidenceIds: ['ev_c_weigh_slips', 'ev_e_bridge_ration', 'letter'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦管事，请看《同号两联复秤底单》《逐户过桥粮单》与县委转抄的《党内通信》！菜筐称的是鲜菜带水毛重，入仓干谷须核扣皮重与含水率；《党内通信》讲薯菜搭配是荒月省粮吃法，绝不是一斤鲜菜顶一斤干谷的仓库折率！菜照吃、食堂办法照旧留，但菜蔬薯块和原粮必须分栏记账，饭票应领与实领差了多少干谷，立刻重开未兑栏！”',
      opponentReaction:
        '（韦尚义脸色涨红，支吾着放下手里算盘）“这……菜筐确实含水，算成同重干谷是不大合账理……我这就叫司务把菜蔬和干谷分两行写……”',
      audienceReaction:
        '老贫农黄阿满重重一拍膝盖：“对！青菜照吃，可饭票欠下的干谷得记在明栏上，不能拿菜叶一笔勾销！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“莫有成，你递这张纸跟伙房鲜菜干谷分栏有啥相干？莫不是你嫌青菜不好，反对食堂节约？”',
      authorityLoss: 16,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1959_t2_estimate_as_actual',
    index: 1,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_confident.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“伙房菜账分栏归分栏，秋粮大盘今晚必须定死！全区征购进度都已经超额了，你们红旗大队四队共三千亩地，照一队河谷的收成乘上去就是全年实数，莫支书今晚就把交粮单签了！”',
    pressQuestion:
      '“陆书记，今天已是十一月中下旬，一队河谷早晚稻有入仓秤票；可四队七百亩油桐甘蔗林坡的谷票您找得出来吗？后山三队旱坡和还没晒干待验的晚稻批次，哪一块已经过了仓秤？”',
    pressResponse:
      '“那是秋前公社按河谷长势核下来的估数，各坡的入仓谷票确实还没收齐——可别的队都照估数报上去了，你们红旗大队不按三千亩一块儿乘，完不成全社进度怎么交代？”',
    pressRevealsHint:
      '陆书记亲口承认那是“秋前估数，票还没齐”！林坡和旱坡怎能套水田单产，未验批次怎能冒充今日实收？拿出《四队田亩与早晚造分册》《复秤底单》或《党内通信》，要求把已收与待验分签两栏！',
    shoutText: '请看原账！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“那是秋前按河谷长势核下的估数，后山和四队的谷票确实还没齐！可别队都照这盘子报上去了，今晚你们就先按三千亩乘出来签字！”',
      highlightPhrase: '那是秋前按河谷长势核下的估数，后山和四队的谷票确实还没齐',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，您让三千亩统统乘河谷单产——烦请把四队甘蔗油桐坡那一笔的稻谷入仓票找出来！后山晚稻哪几块已经晒干过秤了？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（微微一顿，声音发硬）“那是秋前按河谷长势核下的估数，后山和四队的谷票确实还没齐！可别队都报上去了，就你红旗要搞右倾保守？”',
      },
      {
        speaker: 'crowd',
        name: '红旗大队老会计覃德全',
        text: '（扶稳老花镜低声接话）“全区报的是任务进度，不是咱四队桐坡变出稻谷的凭据啊！”',
      },
    ],
    crowdChatter: {
      onStart: '陆明德把交粮单重重推到桌心，“反右倾”的风声压得整个会议室鸦雀无声。',
      onPress: '陆明德一说出“秋前估数，票还没齐”，后排几名记账干事立刻悄悄放下了钢笔。',
      onHit: '“愿领任务，已收与待验各签一栏！”既不抗任务也不签空账，全场暗暗称绝。',
      onMiss: '陆明德冷眼看着桌上的单子：“全社等着上报，别拿对不上号的纸磨洋工！”',
    },
    validEvidenceIds: ['ev_a_land_ledger', 'ev_c_weigh_slips', 'letter'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，红旗大队愿领秋征任务，绝不擅自减免征购！但请看《四队田亩分册》《同号复秤底单》与县委转抄的《党内通信》：‘收获多少，就讲多少’！全队三千亩里早晚造分列，三队旱坡和四队七百亩蔗林坡套不上河谷水田单产；全区报纸报的是汇总进度，不是本队实仓。凡晒干过秤的，我们照实入账起运；秋前估数和途中待验的，恳请另签一栏待实秤核补！”',
      opponentReaction:
        '（陆明德盯着《党内通信》划红杠的那句原话，眉头拧成川字，良久才沉声吐气）“……林坡确实产不出稻谷，秋前估数没见秤票也确实不能硬写成实收。好，表上加划‘已收过秤’与‘在途待验’两栏，限期复秤补齐！”',
      audienceReaction:
        '黄月珍紧攥着仓门钥匙的手指缓缓松开，覃德全在台下悄然点了点头。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“别队都按公社大数报上去了，你递这份不相干的单据想压征购盘子，是不是右倾保守？”',
      authorityLoss: 18,
      riskGain: 10,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1959_t3_refuse_resale',
    index: 2,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“就算按实收分栏，你们红旗大队全队总粮一除人口，人均口粮数明明够吃！前几天还往公社递弱户缺粮申购单——人都够吃了还报返销，公社的脸往哪儿搁？”',
    pressQuestion:
      '“陆书记，您除的是大队账面总粮，扣没扣掉封存稻种、耕牛精料和已发到户的存粮？全村四百八十户里，哪几户弱户到下次领粮那天还能开火？上月申购的返销粮，是有批件还是已经挑到了断炊户家门口？”',
    pressResponse:
      '“公社管粮员只拿全大队总粮除人口算了均数，具体哪几户没米下锅、返销送粮回单见没见到，我这儿确实没逐户翻过。”',
    pressRevealsHint:
      '拿全队人均大数掩盖断炊弱户，是最要命的账面错觉！把《逐户过桥粮单》和《三户饭簿及病工复核》亮上桌，证明已有弱户揭不开锅，逼出会场逐户核查与过桥托底！',
    shoutText: '实据在此！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，您算的人均数扣掉稻种、牛料和重算的户粮没有？弱劳力户到下回领粮前还能不能开火？申购返销粮的送达回单您见过没有？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“我只看了全大队均数够线，各户送粮回单确实没见……可大数够吃还递缺粮单，公社怎么向上汇报？”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满',
        text: '（攥紧旧饭票红了眼眶）“十户里九户有半缸米，那一户断了炊，拉均数能替他锅里生出米来吗？”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！全县今年六月发过水、秋粮各社都紧巴，偏你红旗大队盯着自己几户弱户伸手要返销、不顾公社大局，这不是赤裸裸的本位主义、拆公社台吗？”',
      protagonistPrompt:
        '陆明德拿“本位主义、拆公社台”扣帽子反压！既绝不能为了公社脸面把断炊户藏在均数底下，也不能胡乱夸大成全村绝收——必须用最硬的核查程序守住人命底线！',
      validFollowupEvidenceIds: ['letter', 'ev_e_bridge_ration'],
      rebuttalChoices: [
        {
          id: 'c59_3_hide',
          label: '“既然公社面上为难，那份弱户缺粮复查单我们先撤回来，队里自己硬撑着熬过冬天。”',
          correct: false,
          responseLine:
            '（陆明德立刻收起表格）“这就懂事了嘛！早撤回早省心，大家都体面！”（黄阿满在台下沉重地低下了头。）',
        },
        {
          id: 'c59_3_win',
          label: '“请公社与大队逐户会签！已批未到、待批申购分开实报，决不虚夸全队比例，但必须先给断炊户留出过桥粮、保留申购与送粮两道回执！”',
          correct: true,
          responseLine:
            '（陆明德神色陡然一凝，盯着“两道回执”与“逐户会签”几字沉吟不语）“……已批未到与待批分开、送粮留回执，倒是把虚实全钉死了……”',
        },
        {
          id: 'c59_3_overclaim',
          label: '“不止这三户！红旗全村两千四百人全断炊了，公社不把秋征全免了，谁也别想调走一粒粮！”',
          correct: false,
          responseLine:
            '（陆明德拍案喝道）“你刚拿出的底单上明明写着多数户还有存粮，转眼竟敢编造全村断炊抗交公粮？这才是真讲假话！”',
        },
      ],
      finalKnockoutLine:
        '“陆书记，我们没凭三户饭簿去胡估全队缺粮比例，也没要求擅免公粮！可只要有一户老人娃儿断了炊，‘人均够吃’就站不住脚！逐户会签核实、把已批未到与待批返销分开列账、先给断炊户留住过桥米，保住人命，才是保住公社真正的脸面！”',
      opponentBreakdownLine:
        '（陆明德额角渗出细汗，默默接过逐户过桥单签下复查批注）“……是我只看全队均数，疏忽了断炊弱户。按你说的办：逐户会签进复查名单，先保过桥粮，申购与送粮双回执归档。”',
      audienceCheer:
        '卫生员梁春莲与老贫农黄阿满同时长舒了一口气，台下几名社员代表眼眶微热、齐齐点头称好。',
    },
    crowdChatter: {
      onStart: '“人均够吃还报返销”让会场陷入死寂，几个知道后村断炊实情的队长捏紧了拳头。',
      onPress: '听陆书记承认“只算均数、没见回单”，会场角落里压不住地响起一阵叹息。',
      onHit: '“已批未到与待批分开报，先给断炊户留过桥粮！”公社管粮员赶忙翻本记录。',
      onMiss: '陆明德板起脸：“拿不出逐户过桥账和弱户饭簿，休怪公社批你本位主义！”',
    },
    validEvidenceIds: ['ev_e_bridge_ration', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请验《逐户过桥粮单》与《三户饭簿及病工复核》！扣去封存稻种、耕牛精料，排除已发到户又重复计仓的虚数，全队人均均值根本掩不住弱户断炊！这三户实情虽不能用来胡估全队缺粮比例，却足以推翻‘户户有粮’！请公社派人与大队逐户复核，已批未到与待批返销分开报，先给断炊户留过桥粮！”',
      opponentReaction:
        '（陆明德脸色微白，仔细核对过桥缺口栏后沉默良久）“……全队均数确掩住了弱户的窟窿。三户虽不代表全队比例，但断炊户进复查、先保过桥粮，这一条公社批了。”',
      audienceReaction:
        '老贫农黄阿满紧紧攥着旧饭票长出一口气，低声念叨：“总算把均数底下藏着的饿肚子人家翻上台面了。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“拿不出分户过桥实账和弱户饭簿，光嘴上喊缺粮，这就是不顾大局的本位主义！”',
      authorityLoss: 18,
      riskGain: 10,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1959_t4_white_slip',
    index: 3,
    speakerName: '韦尚义',
    speakerRole: '公社片区食堂管事兼石潭大队支书',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“说缺米也是你们自己灶上管理松散！前几天公社来人检查，接待用去那袋白米我都正经写了条子夹进灶簿，月底照全堂实吃一起销了账，白纸黑字清清楚楚，哪个干部多吃了？”',
    pressQuestion:
      '“韦管事，既然你说是正经白纸黑字——那袋米到底是谁去仓里领的、哪位经手人在条子上签了收讫？是从干部小灶指标拨的，还是直接从全村老小饭票里扣下来的？”',
    pressResponse:
      '“那天忙着招待，条子是我顺手替伙房补写的，领袋的人走得急确实没在条上签收！反正米已经下锅了，按全堂实吃销账不就平了嘛！”',
    pressRevealsHint:
      '破绽露出来了——“条子自己补写、收粮人压根没签收”！亮出《同号两联复秤底单》和《三户饭簿》，要求封存无签收白条挂待查、抽对该日锅数与户票，既不认糊涂销账也不凭白条胡乱定罪！',
    shoutText: '对一对票！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“那天忙着招待，条子是我顺手补写的，领米人确实没在上头签收！反正米已下了锅，月底照全堂实吃一起销账不就平了！”',
      highlightPhrase: '条子是我顺手补写的，领米人确实没在上头签收',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦管事，那袋接待米是谁领袋、谁签收？从干部指标拨来，还是从社员老小饭票里扣的？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（目光略微躲闪，硬着头皮辩道）“那天忙得脚打后脑勺，条子是我顺手补写的，领米人确实没在上头签收！照全堂实吃销账不就平了！”',
      },
      {
        speaker: 'crowd',
        name: '保管员黄月珍与炊事员',
        text: '（黄月珍冷哼一声）“无签收的白条也敢往全堂老小头上摊销？传出去反倒叫老实炊事员替人背黑锅！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“接待用米按全堂实吃销账”，台下几户社员顿时气得直咬牙。',
      onPress: '听韦尚义承认“条子自己补写、领米人没签收”，连陆明德都不由得皱起了眉头！',
      onHit: '“封存原条挂待查，既不糊涂销账，也替清白炊事员洗清楚！”陆明德当场点头称是。',
      onMiss: '韦尚义甩着袖子嚷：“莫支书查灶查到干部头上，莫非把公社干部都当贼防？”',
    },
    validEvidenceIds: ['ev_c_weigh_slips', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦管事，请照《同号两联复秤底单》的核账规矩与《三户饭簿》对清楚！同源两联都还要实盘复秤，何况一张领米人没签收的单方白条？咱们现场既不能凭空把这袋米摊进全体社员实吃账，也不能光凭一张白条就断定哪个干部私吞！最公道的法子——当场封存原条挂入待查栏，抽核当日领料、锅数和户票，请经手人和领用人分开说清，顺道也给老实炊事员洗清冤屈！”',
      opponentReaction:
        '（韦尚义张口结舌，擦了把冷汗往椅背缩了缩）“封……封存原条分开查也行，反正我可没揣进自家兜里，回头叫那天经手的人来对签就是……”',
      audienceReaction:
        '陆明德冷声插话：“有条无收讫确实不许往群众头上销账！封条挂账，三日内核清！”台下响起一片称快声。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“你拿这张单子对不上伙房领米和社员饭票，当众查灶岂不是故意把干部当贼？”',
      authorityLoss: 16,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1959_t5_workpoints_no_hunger',
    index: 4,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“最后核一笔病弱账！我翻过你们队里的记工簿，双抢和秋收时病工簿明明给那几户记了照顾工分，户里壮劳力也还能下田——账上既有工分、又能出工，哪来的断顿一说？”',
    pressQuestion:
      '“陆书记，记工簿上记的是工分，可饭碗里吃的是饭！请问记了照顾工分那一晚，是谁去食堂替他家领的饭？行动不便的五保老人和卧床病号走不到食堂门口，又是谁端饭送到炕头的？”',
    pressResponse:
      '“我方才只翻了队里的记工簿，确实没把记工簿和食堂领饭簿一页页对着查……可既然给记了照顾工分，食堂怎么会没发饭？”',
    pressRevealsHint:
      '工分、应领量、实际领饭是三本截然不同的账！亮出《三户饭簿及病工复核》与《逐户过桥粮单》，让走访人与送饭人对清时辰，同时请卫生员复核病弱进食与新肿症状，把热饭先送到断炊人手里！',
    shoutText: '白纸黑字！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，记了照顾工分那一晚，是谁去食堂领的饭？卧床病号和走不动路的老人，又是谁把饭送进屋的？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '（神情微顿）“我只核了记工簿，确实没对照食堂饭簿查……可记了照顾分，饭票还能落空？”',
      },
      {
        speaker: 'crowd',
        name: '卫生员梁春莲',
        text: '（轻声却字字清晰）“病工簿里记着打摆子和拉肚子，可人病在床上起不来、没人代领送饭，票捏在手里照样空着肚子！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！翻来覆去你就捏着这三户饭簿做文章！全公社几千户人家，你拿区区三户的纰漏说一整个公社的食堂办砸了，这是危言耸听、夸大困难！”',
      protagonistPrompt:
        '陆明德质疑“三户代表不了全公社”——这恰恰是证据本身的边界！怎么坦荡承认三户不能推算全社比例，同时一刀扎穿“户户都领到了”的谎话？',
      validFollowupEvidenceIds: ['ev_e_bridge_ration', 'letter'],
      rebuttalChoices: [
        {
          id: 'c59_5_win',
          label: '“三户确实代表不了全公社，但只要有一户没领到饭，就足以驳倒‘家家都吃到’！先派人把热饭送到户、请卫生员复核病弱进食，再按生产队逐户扩核！”',
          correct: true,
          responseLine:
            '（陆明德怔了半晌，缓缓放下手中红蓝铅笔）“……三户不推全社，一户足以驳倒全无纰漏……莫有成，你这理讲得滴水不漏。”',
        },
        {
          id: 'c59_5_exaggerate',
          label: '“这三户只是冰山一角，照这三户往全社一乘，整个公社少说有一半人都快饿浮肿了！”',
          correct: false,
          responseLine:
            '（陆明德立刻抓紧话柄反喝）“刚才还说不凭空估数，转眼就拿三户往全公社硬乘一半浮肿？没有实查凭什么胡报灾情！”',
        },
        {
          id: 'c59_5_ignore',
          label: '“既只有三户偶发漏送，那确实算不得大事，会后我叫队长顺口关照一声就算了。”',
          correct: false,
          responseLine:
            '（梁春莲急得脱口拦话）“支书！后村还有几户走不动道的老人没核完呢，怎么能顺口带过！”',
        },
      ],
      finalKnockoutLine:
        '“陆书记，工分簿、应领量和实际端进嘴的饭，从来是三笔分开的账！《三户饭簿》里记的疟疾痢疾病工我绝不拿来胡充别症，也不拿三户乱估全社——可实实在在有人捧着饭票没吃上饭、脚面见了新肿！请您批准今晚就先把过桥米送到户、由梁春莲当面复核病弱进食，明天按队逐户查清，不让一户老少倒在账面均数底下！”',
      opponentBreakdownLine:
        '（陆明德额上微微渗汗，良久长叹一声合上案卷）“……莫有成，你句句认实数、句句守分寸，没拿空话顶我，也没拿夸大吓我。这五笔账，公社认你核得真！先给断炊病弱送粮到户，已收与待验分栏重报，复查组明早随你下队！”',
      audienceCheer:
        '会议室里响起一片沉稳而滚烫的掌声！黄阿满颤抖着手把旧饭票收进怀兜，梁春莲立刻转身整理起复核名册与药箱。',
    },
    crowdChatter: {
      onStart: '陆明德翻着记工簿质疑“有工分怎会断顿”，气氛再度绷紧。',
      onPress: '“工分、应领、实领是三笔账！”台下妇女代表与炊事员齐齐点头。',
      onHit: '“三户不推全社，一户便驳倒家家吃到！”全场代表听得肃然起敬。',
      onMiss: '陆明德合上记工簿：“拿不出饭簿和过桥实账，休说病号断了顿！”',
    },
    validEvidenceIds: ['ev_g_three_households', 'ev_e_bridge_ration'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，工分、应领量、实际领到嘴的饭，是三笔账！请对照《三户饭簿及病工复核》与《逐户过桥粮单》：记工簿记了照顾分，可病号卧床、老人走不到食堂，没人送饭照样断顿！我们不拿簿里疟疾痢疾病工硬充别症，也不拿三户乱估全公社——请让走访人和送饭人当面对时，卫生员复核新见脚肿的病弱进食，先送粮到户再按队扩大核查！”',
      opponentReaction:
        '（陆明德沉默片刻，缓缓放下红蓝铅笔）“……工分记在纸上，饭要进到嘴里才算数。先送到户、请卫生员核清病弱照顾，再按队逐户复核。”',
      audienceReaction:
        '梁春莲和黄阿满紧绷了一整场的肩膀终于塌了下来，会议室里浮起一阵如释重负的低语。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“你递这份单子跟病工、饭簿两不沾边，拿三户碎事危言耸听，这像什么话！”',
      authorityLoss: 18,
      riskGain: 10,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1959_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '已收与待验分栏实报，逐户核票先保过桥粮',
    subtitle: '坚决把未核实估产和鲜菜筐从干谷交粮账里拿出来，断炊弱户全部登记进复查名单并留足过桥米。',
    immediateConsequence: '公社在重重压力下批准分栏签报并封存待查白条，但把红旗大队列为冬春重点督查点，风声依旧紧绷。',
    longTermConsequence: '弱劳力户、病号与三十位五保老人守住了过冬底粮，灶上和仓里重立了明白分栏账。',
    epilogueSummary:
      '莫有成在反右倾高压的寒风里，硬是把未过秤的估产、顶数的菜筐与无收讫白条一笔笔从秋征干谷账里剥了出来。当晚红旗村断炊户门前送去了热米汤，灶上一锅、仓里几成，总算不再是一笔糊涂账。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 0.85,
    politicalRiskDelta: 12,
    trustDelta: 10,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '接受公社复秤督查，先保弱户过桥再分批补交',
    subtitle: '已收干谷照实先交，弱户复查与过桥米先行落实，待验晚稻与挂账白条限期请公社驻队共同复秤补交。',
    immediateConsequence: '公社当场放行过桥粮并派员进村驻点复秤，村干部需连日迎检核票，劳心费力但稳住了上下关系。',
    longTermConsequence: '既守住弱户不断炊的底线，又避开了正面顶撞反右倾风头，只是后续交粮余地较紧。',
    epilogueSummary:
      '公社复秤组次日便进了红旗村。虽然连日停仓复秤、核对户票折腾得人人熬红了眼，但弱户的过桥米先落了袋，仓门钥匙也清清白白攥回了保管员手心。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 0.96,
    politicalRiskDelta: 4,
    trustDelta: 5,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'partial_inflate',
    title: '迫于反右倾风声，先按公社高数签字交粮',
    subtitle: '把秋前估数照单签进交粮表，弱户缺口与灶房白条先压回队里自行设法消化。',
    immediateConsequence: '会场风声立时缓和，公社口头肯定了红旗大队“觉悟跟得上”，免去了重点督查的麻烦。',
    longTermConsequence: '按虚高数字开出的征购单转眼抽紧了仓底，冬春青黄不接时弱户与五保老人将面临严峻断炊危机。',
    epilogueSummary:
      '钢笔压在高估交粮栏上的那一瞬，会议室里响起几声宽慰的寒暄。走出公社大门时，秋末冷雨打在脸上，老会计覃德全与黄阿满默默走在前头，一路无人说话。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.18,
    politicalRiskDelta: -8,
    trustDelta: -12,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 第二幕起 · 干部大会 #3：1962年4月16日 落实〈农业六十条〉退赔与核算下放大队会
// ============================================================================

const DEBATE_1962_INTRO: DebateIntroLine[] = [
  {
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记（驻队督导）',
    portrait: '/assets/portraits/lu_mingde_confident.png',
    mood: 'confident',
    text: '“红旗大队的四位队长、会计和社员代表都到齐了！去年六月下发试行的《农村人民公社工作条例（修正草案）》、六月十九日彻底纠正平调退赔规定，连同今年二月十三日中央关于改变基本核算单位问题的指示，县里都已经正式转达到咱们队。今天春耕正忙，咱们把核算下放、退赔旧账和划自留地几件事一次议定！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '公社退赔协办代表兼邻队支书',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“要我说，这事办起来痛快得很！各队挂上四本分账便是下放，退赔旧账照欠条一把算清，自留地拿竹竿量够百分之六完事！往后各队管自家钱粮，谁也别替旁队白操心！”',
  },
  {
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    mood: 'stern',
    text: '（抱着两摞不同年头的泛黄清册走上棚前）“痛快不得！五六年高级社折价入社的耕牛旧欠，跟五八年公社平调拉走的财物，压根是两笔账！今儿桌子上摊着两张不同年头的欠据，不逐件核清原主，一头牛能赔成两笔糊涂债！”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    mood: 'neutral',
    text: '（推了推圆框老花镜，翻开四本崭新的生产队账簿）“四个队是拿到新账本了，可粮仓开仓权、食堂退伙口粮和大队总账的批字权还没交清。账头改了、实权没落到队，社员心里还是悬着。”',
  },
  {
    speakerName: '陆桂兰',
    speakerRole: '红旗大队第二生产队队长',
    portrait: '/assets/portraits/lu_guilan.png',
    mood: 'stern',
    text: '（展开一张画满水线的渠尾田图）“还有咱那条跨队干渠！要是核算一下放，上游队只管自家那段水、不管下游和春汛前清淤，二队三队几百亩坡田今年还怎么插秧？”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    mood: 'neutral',
    text: '（领着两位五保老人站在棚边，语气沉缓）“支书，退伙回自家开灶、分自留地是好盼头。可三十位没儿没女的五保老人，总不能因为分了生产队就没人送粮、把石坡荒地当供养打发了吧？”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    mood: 'neutral',
    text: '（把《六十条》试行本、退赔文件辑、二月指示和四队实账平摊在晒坪木桌上）“今天咱们不是来把红旗大队一刀拆散的，是来让每件被调走的财物找回原主、每笔旧欠分清债主、每项跨队水利和五保照护找到实在负责的人！请各位把话摊在桌面上，咱们逐条过账！”',
  },
];

const DEBATE_1962_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1962_t1_ledger_no_power',
    index: 0,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记（驻队督导）',
    portraitDefault: '/assets/portraits/lu_mingde_confident.png',
    portraitPressed: '/assets/portraits/lu_mingde_stern.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“核算下放嘛，咱们红旗大队已经给四个生产队分立了四本分账，这就算落了地！不过为了方便统筹征购和调剂余缺，仓库出粮和秋后分配盘子仍由大队总账这一册统一审批。”',
    pressQuestion:
      '“陆书记，分立四本流水账却不给开仓权和分配权——各队自己欠哪笔、余几担、今年多打的粮归谁商议？二月十三日指示虽允许少数条件适宜且群众愿意的大队保留原形式，可这四个生产队的社员大会，咱们问过他们同不同意留大队统批吗？”',
    pressResponse:
      '“旧总账抓在大队手里好调度嘛！四个队到底愿不愿留旧办法，还没来得及逐队表决，先照大队统批走一年总稳当些。”',
    pressRevealsHint:
      '分队汇总绝不等于分队拥有基本核算权！二月指示允许的少数例外须出于群众自愿，绝不是干部图调度方便的借口！翻出《农业六十条与退赔核算文件辑》或《同号两联复秤底单》，要求实盘期初资产负债、由生产队代表核签开账！',
    shoutText: '且慢！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，分立四本流水账却仍由大队总账批粮分红——各队多打的粮归谁议？四个生产队社员大会都表决同意留大队统批了吗？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“旧总账拢在大队手里调度方便嘛！四个队确实还没逐队问过，但分了账谁保征购、谁管跨队工程？”',
      },
      {
        speaker: 'crowd',
        name: '各生产队队长',
        text: '（潘寿山和韦树根同时皱眉喊道）“只给记账本不给当家权，那不还是大队一口锅吃大锅饭！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“粮和分配仍由大队这一册批”，四个生产队代表席上立刻响起一片骚动。',
      onPress: '陆明德承认“还没问过各队意愿”，台下四队社员顿时交头接耳。',
      onHit: '“生产队做主的收益同公共征购负担分两栏！”老会计覃德全拍手称快。',
      onMiss: '陆明德按住大队总账：“拿不出二月指示和清盘单据，这审批权不能说放就放！”',
    },
    validEvidenceIds: ['sixty', 'ev_c_weigh_slips'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请看《农业六十条与二月核算下放文件辑》及双联盘点规程！分队汇总不等于生产队有了独立核算与分配权；二月十三日指示确允许少数群众自愿的大队保留原形式，但干部图调度方便绝不是群众选择！咱们当场实盘期初资产负债，请四队代表核签开账；国家征购和跨队公共负担单列一栏由大队照章协调，队里多打多得的收益归本队社员当家！”',
      opponentReaction:
        '（陆明德翻了翻二月指示第二部分，轻叹一声松开按着总账的手）“……章程讲的是群众意愿，确不能由我拍板图省事。公共任务单列，期初清盘落到四队代表手里，我签字认账。”',
      audienceReaction:
        '四个生产队队长齐刷刷挺直腰杆，潘寿山咧嘴笑道：“这回账本和印把子才算真落回队里！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“分了账谁保征购、谁保期初盘清？你递这份不相干的单子，解决不了核算权责！”',
      authorityLoss: 16,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1962_t2_quit_no_grain',
    index: 1,
    speakerName: '韦尚义',
    speakerRole: '公社退赔协办代表兼邻队支书',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“食堂的事也别闹得太散！片区里多数人还在灶上搭伙，就算红旗有几户闹着退伙回自家烧饭，也照旧只许领饭票、不许开仓领原粮，免得把食堂存粮一扫而空！”',
    pressQuestion:
      '“韦代表，人家已经退了伙回自家灶膛开火，手里攥着食堂饭票拿到哪口锅去换生米？灶房和仓里压着的存粮，到底归食堂管事还是归各户口粮？”',
    pressResponse:
      '“粮确实还锁在仓里没动，账面上我已经把各户口粮写到户了，退伙的拿饭票在账上划账，就是暂时不许开仓领原粮！各家一分，独居老人谁帮着烧灶？”',
    pressRevealsHint:
      '嘴上说“口粮已写到户”，却把真米锁在仓里“暂时不许开仓领原粮”！去年六月《六十条》修正试行本第36条写死食堂自愿结合、允许退伙，再配《逐户过桥粮单》与《三户饭簿》，既让退伙户按账领实粮，又另议老人自愿搭伙！',
    shoutText: '请看条文！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“粮确实还锁在仓里没动，账面上我已经把各户口粮写到户了，退伙的拿饭票在账上划账，就是暂时不许开仓领原粮！”',
      highlightPhrase: '就是暂时不许开仓领原粮',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦代表，两户社员已经退伙回自家开火，拿张食堂饭票上哪口锅换米？灶里存粮归谁所有？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“粮还锁在仓里，账上我已经写了到户，就是暂时不许开仓领原粮！再说各家一散，独居五保老人谁给烧灶？”',
      },
      {
        speaker: 'crowd',
        name: '妇女队长莫秀英与社员',
        text: '（台下几户刚焊好铁锅的嫂子顿时急红了脸）“拿孤老当由头扣住全村人的口粮？我们早商量好轮流替独居老人送饭搭小灶啦！”',
      },
    ],
    crowdChatter: {
      onStart: '听见“退伙只许领饭票不许领粮”，棚外围观的社员顿时炸开了锅。',
      onPress: '韦尚义自己漏嘴说出“粮锁在仓里、暂时不许开仓”，人群里嘘声四起。',
      onHit: '“愿留的合伙，要出的按账领实粮，老人送饭另记工！”台下欢声一片。',
      onMiss: '韦尚义把锁头往桌上一搁：“不拿试行本条文和分户粮单来，仓门可不能乱开！”',
    },
    validEvidenceIds: ['sixty', 'ev_e_bridge_ration', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦代表，请看一九六一年六月《农业六十条》修正试行本第 36 条，再对《逐户过桥粮单》与《三户饭簿》！第 36 条白纸黑字写明：办不办食堂完全由社员讨论决定，实行自愿结合、允许退伙，绝不是多数否决退出！咱们立刻分清尚存仓、已拨灶、已领户三笔账：愿留灶的自愿合伙，退伙的当场开仓按账领实粮；至于独居病弱老人，愿搭互助小灶的不强拆、邻里帮炊送饭另议记工，绝不能拿一位老人的难处扣住所有退伙户的口粮！”',
      opponentReaction:
        '（韦尚义盯着第 36 条折页搓了搓手，嘿然退步）“……行吧行吧，既是三十六条明文准退伙，仓门钥匙交保管员按账称粮便是……”',
      audienceReaction:
        '黄阿满笑着朝身后老乡摆摆手：“这下各家铁锅都能正经冒烟，咱孤老的互助小灶也有了着落！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“退伙领粮和老人搭伙得照六十条试行本和逐户口粮账定规矩，你拿这张纸说服不了谁！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1962_t3_one_ox_two_debts',
    index: 2,
    speakerName: '韦尚义',
    speakerRole: '公社退赔协办代表（旧欠经手人）',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“退赔最忌讳拖拖拉拉！桌上这头壮水牛的账我替你们理清了：五六年高级社入社时还欠原牛户一笔折价款，后来五八年这牛又被公社调走了，今儿就照整头牛价给原牛户赔上两份，两笔账一风吹！”',
    pressQuestion:
      '“韦代表慢着落印！五六年那头牛当初是折价转归集体所有、还是只借给社里使役？五八年平调牵走的时候，这头牛产权在谁名下？五六年那笔折价旧欠，往年到底付过几回、余欠多少？”',
    pressResponse:
      '“嗨，牛确实是同一头水牛！可当初是折价转入还是借用、平调那年归谁名下、旧牛价付过几回，我经手时压根没翻老册核过——反正两张条子都写着这头牛，一块儿照原牛户赔两份省事！”',
    pressRevealsHint:
      '好一个“一头牛报两遍”的糊涂账！五六年入社未结折价款是高级社旧欠，五八年平调调出另看调出时归属——快拍出《农业六十条与6月19日退赔规定》或《同号两联账实核销单》，当场调出原社折价清册、调拨单和签收簿拆清两笔债！',
    shoutText: '停手核账！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“牛确实是同一头水牛，可当初是折价转入还是借用、平调那年这牛属谁、旧牛价付过几回，我可没翻老册核过！两张欠条照全价赔原牛户两份不就省事了！”',
      highlightPhrase: '我可没翻老册核过',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦代表，且慢盖章！五六年那头牛是折价转入集体还是借用？五八年被调走时牛属谁？旧牛价过去还过几成？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（一愣，脱口而出）“牛是同一头，可债主和还过几回我可没翻老册核过！两张条子一块赔原牛户省得扯皮！”',
      },
      {
        speaker: 'crowd',
        name: '主管会计覃德全',
        text: '（急得直敲算盘框）“天爷！没核清归属就照一张牛照赔两份整牛钱，公家的钱和队的产还不全赔糊涂了！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成！你当众按住我的章不让赔钱，是不是想借口‘牛是同一头’，把入社旧欠和平调退赔两笔账全赖掉、故意拦着不退赔？”',
      protagonistPrompt:
        '经典的“一头牛两笔债”二次反转！既绝不能向同一个人重复付两遍整牛钱，更绝不能借口是同一头牛把正当旧债一笔全销——该怎么把两段权属与两笔债权拆得清清白白？',
      validFollowupEvidenceIds: ['sixty', 'ev_c_weigh_slips'],
      rebuttalChoices: [
        {
          id: 'c62_3_cancel_both',
          label: '“既然查明是同一头牛，那就干脆按平调一笔勾销，五六年那笔入社折价旧欠不再认账了！”',
          correct: false,
          responseLine:
            '（台下几位当年折价入社的老社员顿时哗然起身）“凭什么赖掉五六年没结清的耕牛款？六月十九日规定可没许这么赖账！”',
        },
        {
          id: 'c62_3_pay_double',
          label: '“免得落个拦退赔的闲话，先照韦代表说的给原牛户发双份钱，回头查清了再往回追。”',
          correct: false,
          responseLine:
            '（老会计覃德全连连摆手）“发出去的双份现钱还能追得回来？集体账上平白窟窿一笔，社员岂肯答应！”',
        },
        {
          id: 'c62_3_win',
          label: '“两笔都是正当关系，但债主不同！若牛已折价入社，旧户只领未结清的折价余额；五八年被平调的牛归当时集体，有原物退还生产队、无原物折价归队——先付已查实的、各开领据，绝不重复付整牛，更不两笔都销！”',
          correct: true,
          responseLine:
            '（韦尚义彻底傻了眼，连陆明德都忍不住站起身细听）“……旧户领未结折价余额，平调退赔归当年被调的生产队，一牛两债却不重付、不赖账！”',
        },
      ],
      finalKnockoutLine:
        '“韦代表，六月十九日中发四三二号规定写得明明白白：高级社折价入社旧欠须清还，但不是平调款！立刻现场调齐五六年折价清册、五八年调拨单和签收簿——哪笔查实先付哪笔，有原物退原主、无法退的再议价，两笔各开领据、各找各的债主！谁也不能拿一张欠条领两回整牛，也谁不许借同牛把老百姓的旧债赖掉！”',
      opponentBreakdownLine:
        '（韦尚义额头冒汗，手里的退赔印章啪嗒落在桌上）“……我……我光瞅着两张欠条都写着这头牛，真没拆清归属……按你这套查清册、分债主、各开领据的法子来吧……”',
      audienceCheer:
        '晒谷场里瞬间炸开一片佩服的叫好声！保管员黄月珍拍着老清册连声赞叹：“一头牛拆出两笔明白债，既护了原牛户的旧款，又护住了集体平调的牛！”',
    },
    crowdChatter: {
      onStart: '一听要照整头牛价给同一户赔两份，懂账的社员与老会计同时皱起了眉头。',
      onPress: '韦尚义漏嘴说“债主和还过几回没翻老册核过”，全棚顿时一片哗然！',
      onHit: '“旧欠还旧户余额，平调原物或折价归当时被调的队！”全场轰然叫好！',
      onMiss: '韦尚义瞪着眼喊：“你拿不相干的纸拦着退赔，莫非不想还社员的旧债？”',
    },
    validEvidenceIds: ['sixty', 'ev_c_weigh_slips'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦代表，请看一九六一年六月十九日彻底退赔规定与我队‘一犁一耙’双向核销的盘点规矩！旧犁耙核账只是实盘方法，这头牛必须当场补核原社折价清册、调拨单与签收簿：若当年已折价转归集体而款未结清，原牛户对集体有未结价款债权；五八年再被平调，则另查调出时资产归属！两笔正当关系可并存，但绝不能向同一人重复付两遍整牛钱，也绝不借口同牛两笔全销！”',
      opponentReaction:
        '（韦尚义愣在当场，手里的红印泥盒半天没敢落下）“这……两笔账债主还真可能不是同一个人……那咱们确实得先把老折价册和调拨单翻出来核清……”',
      audienceReaction:
        '老会计覃德全拨响算盘笑道：“这样清账，公家不吃暗亏，社员不丢真债！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“退赔旧牛欠款要拿六月退赔规定和盘点核销规程说话，你递这张纸挡我办事作甚！”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1962_t4_private_plot_acreage',
    index: 3,
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记（驻队督导）',
    portraitDefault: '/assets/portraits/lu_mingde_stern.png',
    portraitPressed: '/assets/portraits/lu_mingde_confident.png',
    portraitBroken: '/assets/portraits/lu_mingde_sweat.png',
    statement:
      '“自留地的账我看不用再折腾了！红旗大队已经按耕地百分之六划够了总亩数，把村边近水好地划给壮劳力户多打瓜菜，给五保老人也在石坡上足额留了一块，亩数一分没短，这够公平了吧？”',
    pressQuestion:
      '“陆书记，请您瞧瞧田图上并排画着的那两块自留地——一块贴着水井能浇粪，一块远在乱石坡上连条平路都没有！七十多岁腿脚不便的五保老人，走得到那块石坡田头吗？那块石坡有水路吗？”',
    pressResponse:
      '“划地小组那几天急着赶春耕，只拿竹竿量了亩数凑够百分之六，压根没记土质地力和到田的水路！再说人人都挑近水好田，集体的公田还种什么？”',
    pressRevealsHint:
      '只量百分比、不记地力水路，还拿走不到的石坡敷衍孤老！亮出《农业六十条》试行本、《四队田亩分册》或《三户饭簿》，说清 5%–7% 的分母是大队耕地、优劣搭配公开备选，更绝不能拿一块耕不动的石坡抵光五保供养！',
    shoutText: '请看田图！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“丈地那两天只拿竹竿量了亩数凑够百分之六，压根没记土质地力和到田的路！人人都挑近水好田，集体的公田还种什么？”',
      highlightPhrase: '只拿竹竿量了亩数凑够百分之六，压根没记土质地力和到田的路',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“陆书记，图上这两块地，一块贴着水沟一块远在无路石坡——腿脚不便的五保老人走得到田头吗？”',
      },
      {
        speaker: 'opponent',
        name: '陆明德',
        text: '“赶春耕只量了亩数凑够百分之六，没记地力和到田的路！可若家家都挑近水好田，集体还种什么？”',
      },
      {
        speaker: 'crowd',
        name: '老贫农黄阿满',
        text: '（拄着拐杖沉声道）“没人敢求家家一块上田！可也不能把肥水近地全塞给强户、拿块走不动的石头坡打发孤老！”',
      },
    ],
    crowdChatter: {
      onStart: '一听“石坡也算足额留了一块”，棚边几位独居老人默默垂下了眼皮。',
      onPress: '陆明德亲口说出“只量了亩数，没记地力和路”，二队队长陆桂兰气得直摇头。',
      onHit: '“优劣搭配公开备选，自留地归使用、五保供养归供养，绝不混抵！”全场掌声四起。',
      onMiss: '陆明德指着亩数表：“百分之六合乎试行本范围，没凭没据怎么说不公？”',
    },
    validEvidenceIds: ['sixty', 'ev_a_land_ledger', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“陆书记，请看一九六一年试行本第 39 条、我队《四队田亩分册》与《三户饭簿》！试行本讲一般占大队耕地百分之五到七，分母是集体总耕地，不能拿一个百分比充选地公平的证明！我们绝不承诺每家一块上田，更要保住集体连片公田；但划地必须对照地类、远近、水路和劳力，优劣搭配公开备选、听本人意愿逐户核领！更要紧的是，自留地使用权与五保供养是两码事，绝不能拿一块老人根本耕不动的石坡抵光五保供养！”',
      opponentReaction:
        '（陆明德看了看棚边年迈的老人，神色软了下来）“……不承诺家家上田、又顾到优劣搭配和老人腿脚，把自留地和五保供养分清两笔，这办法公道，叫划地小组明天按地类重搭备选签！”',
      audienceReaction:
        '棚边几位五保老人和弱劳力嫂子脸上顿时绽开了笑容，陆桂兰也高声应承明早带队重标水路地类。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“划自留地要看六十条规定、地籍分册和弱户实情，递这份不相干的单据可改不了亩数表！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1962_t5_canal_and_elders',
    index: 4,
    speakerName: '韦尚义',
    speakerRole: '公社退赔协办代表兼上游邻队支书',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“好，既然按二月指示核算下放到生产队了，往后就痛痛快快各扫门前雪！各队只留自家钱粮，上游队修自家门口那段渠，下游缺水自己想法；没有工分的五保老人，也统统回各自本户亲房自理！”',
    pressQuestion:
      '“韦支书，同一条山塘干渠从上游流到渠尾，上游塌方堵住谁先吃亏？那三十位无儿无女、没有亲房可依靠的五保老人，账退回给谁？分队的时候，各队可曾商议过共用水渠、春汛前清淤工和孤老供养？”',
    pressResponse:
      '“我们只按地块分清了各队地界，确实还没定共用水、五保供养和春汛前的清淤工……可分了核算单位，谁还肯替别队白干活！”',
    pressRevealsHint:
      '核算下放绝不是拆毁跨队水利和抛下孤寡老人！翻出《农业六十条与二月指示》《社内早期政策汇编》（1956章程第53条是五保供养的历史来处）配《田亩分册》或《过桥粮单/三户饭簿》，既守跨队合作又杜绝无偿平调！',
    shoutText: '实据在此！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦支书，干渠上游一堵谁吃亏？没儿没女无亲可靠的那三十位五保老人，你把他们的账转给谁？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“我们只分了地块，确实未定共用水、五保和春汛清淤工——可如今分队核算了，难道又要拿大局压我们白出工？”',
      },
      {
        speaker: 'crowd',
        name: '二队队长陆桂兰与老贫农黄阿满',
        text: '（陆桂兰展开渠尾田图高声道）“水渠连着四个队的命，孤老更是全村一辈子守过来的良心，哪能一句话甩干！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫有成，说得冠冕堂皇！什么跨队修渠、什么统筹五保，说到底不还是换个好听名目，又要拿一句‘顾全大局’从我们上游队白白平调劳力和钱粮？”',
      protagonistPrompt:
        '过去平调的伤口还没好透，上游队怕白白被拉壮丁是有真顾虑的！既要守住跨队水渠和三十位孤老，又绝不能再走无偿抽工的老路，得把明码实价的共管契约亮出来！',
      validFollowupEvidenceIds: ['sixty', 'ev_e_bridge_ration'],
      rebuttalChoices: [
        {
          id: 'c62_5_command',
          label: '“水利和五保是大局，不管上游队同不同意，由大队直接下硬派工单无偿摊派！”',
          correct: false,
          responseLine:
            '（韦尚义立刻跳脚拍桌）“瞧瞧！二月指示刚念完，莫支书就又要搞无偿派工、重犯平调老毛病！”',
        },
        {
          id: 'c62_5_win',
          label: '“绝不拿‘大局’白调一分钱一个工！逐段列明受益队、按受益亩数约定工粮分担与工期、公示验收结算；五保先列实有人名、口粮与送达责任，各队核认分担！”',
          correct: true,
          responseLine:
            '（韦尚义愣了愣，搓着手再也挑不出半句刺）“……按受益亩数约定工粮、公示验收，不白调工……这倒真不是从前那套平调法子……”',
        },
        {
          id: 'c62_5_abandon',
          label: '“既然大家怕摊工，今年春汛前干渠就先各修各的，五保老人也暂按各房支凑合过一年。”',
          correct: false,
          responseLine:
            '（陆桂兰与黄阿满同时变了脸色）“春汛一垮渠、孤老断了炊，等到秋后还有什么好议的！”',
        },
      ],
      finalKnockoutLine:
        '“韦支书、陆书记，请听清这句——一九五六年章程第五十三条是咱们本社供养五保的历史来处，今年二月十三日指示更明文保留南方塘渠跨队共管与大队协调权责！核算下放是真选择，跨队合作也是真选择！立明受益方、约清工粮工期、公示验收，既彻底断了无偿平调的根，又护住全村的水脉与三十位老人的米缸！”',
      opponentBreakdownLine:
        '（韦尚义挠挠头，终于点头落座）“……把受益范围和工粮写死在榜上、验收结算不白抽人，上游队倒也没话说。春汛前清淤单，我签名！”',
      audienceCheer:
        '陆明德带头鼓起掌来：“核算真落到队，旧欠真清到主，水渠和五保真落到人头！红旗大队这一会，把六十条办活了！”晒谷场内外顿时掌声雷动。',
    },
    crowdChatter: {
      onStart: '“各扫门前雪、五保退回亲房”话音刚落，下游队社员和孤老们脸色齐齐发白。',
      onPress: '听韦尚义承认春汛清淤和五保压根没议定，台下顿时响起一阵急切的议论。',
      onHit: '“列受益队、约工粮工期、公示验收，绝不无偿拉人！”上游下游同时点头叫好！',
      onMiss: '韦尚义一摊手：“拿出二月指示和老章程来，不然休想从我们队抽一个工！”',
    },
    validEvidenceIds: [
      'sixty',
      'ev_h_policy_docs',
      'ev_a_land_ledger',
      'ev_e_bridge_ration',
      'ev_g_three_households',
    ],
    rebuttalDialogue: {
      protagonistLine:
        '“韦支书，请看一九六二年二月十三日中央指示与社内留存的一九五六年示范章程！五六年章程第 53 条是咱们红旗供养五保的历史来处，今年二月指示更在分队核算之外明留南方塘渠跨队共管与大队协调权责！咱们把产权、受益队与管护责任分开议定：先列三十位五保老人的实有人名、口粮与送达责任，再按受益亩数约定春汛清淤工粮和验收，绝不用一句‘大局’无偿平调！”',
      opponentReaction:
        '（韦尚义眨了眨眼，原本绷紧的肩松了下来）“……约明受益队、工粮和验收，不白抽上游队的工？那倒合情合理，我们可以按约出工出粮。”',
      audienceReaction:
        '陆桂兰紧攥的渠尾田图终于舒展开来，棚边几位五保老人彼此搀扶着连连道谢。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“分队核算各留各的钱粮，你拿不出二月指示、老章程或分户账，凭什么叫上游队替别人修渠养人？”',
      authorityLoss: 18,
      riskGain: 8,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1962_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '核算彻底落到生产队，原物清退并立明跨队水渠与五保契约',
    subtitle: '四队实盘核签独立开账，退伙领实粮、牛债分清原主各开领据，自留地优劣搭配，跨队清淤与五保按约分担公示。',
    immediateConsequence: '四本新账和退赔清册当场画押生效，各队自主排工干劲大涨，公社督导亦认可红旗稳而不乱。',
    longTermConsequence: '彻底理顺“三级所有、队为基础”的权责边界，既断了无偿平调之忧，又守住全村跨队水利命脉与三十位孤老底线。',
    epilogueSummary:
      '春耕细雨洒在红旗山谷。四本生产队新账落到了各队代表手中，一牛两债查清了各自债主，自留地优劣搭配进了册，跨队清淤与五保供养榜高高贴在了晒谷场墙头。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 0.92,
    politicalRiskDelta: 2,
    trustDelta: 12,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '先落分队账与已查实退赔，疑难旧欠与跨队分担折中缓议',
    subtitle: '已核清的农具口粮先退到队，跨年牛债与水渠清淤折中暂按旧比例垫支，留待夏收后再二次复议。',
    immediateConsequence: '会场暂时息争散会，各队虽拿到分账，但部分牛债与春汛清淤分担仍留着尾巴。',
    longTermConsequence: '春耕暂未耽误，但悬而未决的跨队用水与旧欠账单在农忙时仍可能反复引发扯皮。',
    epilogueSummary:
      '大队先发下了分队账本与已查实的农具，几笔缠手的旧牛欠款和上游下游清淤分担留到夏收再算。社员们扛起犁耙下了田，心里总算松了一半。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: -2,
    trustDelta: 3,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'partial_inflate',
    title: '大宗财物与调配权暂留大队统筹，各队先挂分账缓行',
    subtitle: '怕骤然放权乱了征购与水利，大队继续捏着粮仓审批和大宗农具调配权，退赔与退伙从缓推进。',
    immediateConsequence: '大队调度表面仍顺手，但四个生产队代表面露失望，退伙与划地怨气暗暗积攒。',
    longTermConsequence: '“队为基础”有名无实，社员生产积极性难以真正调动，往后账务与农时负担愈发吃紧。',
    epilogueSummary:
      '四本新账虽发了下去，仓门钥匙和分配印把子仍锁在大队部抽屉里。散会时，几个生产队长默默卷起渠尾田图，脚步沉重地走回了各自山坳。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.12,
    politicalRiskDelta: -4,
    trustDelta: -10,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 第五幕 · 社员大辩论 #7：1983年2月19日（雨水） 联产承包与二十六年集体家底处置大辩论
// ============================================================================

const DEBATE_1983_INTRO: DebateIntroLine[] = [
  {
    speakerName: '周振华',
    speakerRole: '县委农村工作组长（大会主持）',
    portrait: '/assets/portraits/zhou_workteam.png',
    mood: 'neutral',
    text: '“广西壮族自治区红旗生产大队的全体社员代表，安静一下！去年元旦《全国农村工作会议纪要》已经明确，包产到户、包干到户都是社会主义集体经济的生产责任制，同时仍可统一管理水利、大型农机、安排五保生活；今年一月二日印发的《当前农村经济政策的若干问题》试行草案，更强调既要稳定家庭联产承包，又要保全原社队企业、留出折旧与公共提留！今天雨水定盘这场大辩论，先把路子辩明白再下地丈量，只谈清楚五件事：田怎么包、厂归谁管、渠谁来清、人怎么选、老病靠谁托底！”',
  },
  {
    speakerName: '韦树根',
    speakerRole: '第一生产队社员代表（河谷上游）',
    portrait: '/assets/portraits/wei_shugen.png',
    mood: 'confident',
    text: '“周组长，大伙儿盼包干到户盼得眼睛都亮了！田包到户，哪天浸种、哪天插秧自家拿主意，多打的粮交够国家的、留足集体的，剩下全是自家的！趁今天把田埂切齐、各顾各的家业，咱们明天就下田！”',
  },
  {
    speakerName: '韦尚义',
    speakerRole: '主张彻底分家派代表',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    mood: 'confident',
    text: '“说得痛快！既然田都包到各家各户了，大队那几台拖拉机、农机修配厂、公益金现钱，留着也是便宜少数管厂管账的！依我说不如今天一股脑折卖分光，大家手里揣现钱，干干净净！”',
  },
  {
    speakerName: '陆桂兰',
    speakerRole: '第二生产队渠尾代表',
    portrait: '/assets/portraits/lu_guilan.png',
    mood: 'stern',
    text: '（六十岁的老女队长手里攥着一卷丈量麻绳）“韦树根你一队守在干渠头，自然不怕旱！咱二队三队几百亩渠尾田，要是横切巴掌田不留水口、上游只扫门前渠，明年大旱谁在清淤单上签字？”',
  },
  {
    speakerName: '覃国兴',
    speakerRole: '红旗大队农机修配厂负责人',
    portrait: '/assets/portraits/qin_guoxing.png',
    mood: 'stern',
    text: '（与今年毕业主动调回县农机技术站挂职返乡协助红旗村的陈文静一同捧着今春修配厂设备盘点补页）“二十六年从旧厢房两把铁锤干到今天，车床、电焊机和工农-12手扶机哪一件不是全村一担担省出来的？说称斤拆卖就拆卖，还没还清的农贷和机手代耕款算谁的？”',
  },
  {
    speakerName: '梁春莲',
    speakerRole: '红旗大队赤脚医生',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    mood: 'neutral',
    text: '（双鬓染霜，怀里抱着泛黄的病例药柜簿）“田包到户以后，卫生室停了工分补贴。晴天没人抓药不假，可夏夜娃娃发急惊风、产妇出诊、全村打防疫针和困难户垫药钱，关了卫生室谁来接手？”',
  },
  {
    speakerName: '黄阿满',
    speakerRole: '八十六岁五保老人代表',
    portrait: '/assets/portraits/huang_aman_elder.png',
    mood: 'neutral',
    text: '（拄着磨亮的竹拐杖，轻抚怀里从五七年记到今天的旧饭簿）“乡亲们包了田能把日子过旺，我这把老骨头打心眼里高兴。只请大家今天坐下来把账谈透，莫让我这三十个无亲可靠的孤老，最后连句着落都听不着。”',
  },
  {
    speakerName: '覃德全',
    speakerRole: '红旗大队主管老会计',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    mood: 'neutral',
    text: '（满头白发，在条桌上摊开五七至七四年历年总册、七九年摸底清册及今春增减实盘补页）“旧总册和七九摸底清册是咱二十六年家底的权属基期，七九年到今春的增减、欠款和现款实盘我也逐页补齐了。家底清清楚楚摆在这儿，怎么处，交给全村代表明明白白定！”',
  },
  {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    mood: 'neutral',
    text: '（六十二岁的莫有成最后一次解开磨毛的旧牛皮纸档案袋棉绳，缓步走上晒谷场木台）“乡亲们，从一九五七年白露到今天，二十六年风风雨雨咱们一起熬过来了。今天不是集体和农户只能活一个——请把承包、厂产、水渠、自愿合作和老病照护五本账一件件摆开谈，谈透了，再请全村亲手落笔定这最后四刀！”',
  },
];

const DEBATE_1983_TESTIMONIES: DebateTestimony[] = [
  {
    id: 'debate_1983_t1_sell_factory',
    index: 0,
    speakerName: '韦尚义',
    speakerRole: '主张彻底分家派代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“田都包给各家各户了，社队企业还留着干啥？拖拉机、农机修配厂、砖窑一股脑今儿称斤卖了，换回现钱今晚照人头分光，免得留着肥了管厂的！”',
    pressQuestion:
      '“韦尚义，你张嘴就把全村家底打包叫卖——请问各摊厂房机具是哪一级出的钱？联营户的股金、折旧、未还清的信用社农贷、机手在外未收的代耕款算谁的？更离谱的是，你连本队在册财产卡和邻乡砖窑账都没分清，就敢喊连夜称斤叫卖？”',
    pressResponse:
      '“邻乡那笔砖窑账……我听着顺口混进一锅说了！至于咱本队各级出资、折旧、未还农贷和应收代耕款，我确实没核过清册，只粗算了机器厂房能卖的现钱！”',
    pressRevealsHint:
      '连各级出资、折旧、未还农贷与应收代耕款都没盘清，还把邻乡砖窑账和本队修配厂混为一谈连夜叫卖！翻出《1979年田亩与集体资产摸底清册》和《历年粮钱与农机总册》作权属与折旧基期，结合今春实盘补页，照今年一月文件保全社队企业的精神堵住他！',
    shoutText: '慢着！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦尚义，各级出资、折旧、未还农贷和未收代耕款你盘清了哪一笔？怎么把邻乡砖窑账也跟咱本队修配厂混在一处喊着连夜称斤卖？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '（一时语塞，干咳掩饰）“外乡砖窑是我顺口混一块儿带上的！我只算了机器厂房能卖的现钱，留厂还不是便宜厂长和他亲戚！”',
      },
      {
        speaker: 'crowd',
        name: '修配厂师傅与青年',
        text: '（返乡协助盘账的陈文静和覃国兴齐声反驳）“连本队出资、折旧和农贷都没核清，还把邻乡砖窑账混着叫卖！拆散修配厂，明天插秧拖拉机坏在泥田里找谁修？”',
      },
    ],
    crowdChatter: {
      onStart: '一听“今晚把机器厂房卖了分现钱”，晒谷场上几户急着盖新房的汉子眼睛发亮，修配厂师傅却急红了眼。',
      onPress: '听说韦尚义连出资债务都没核、竟把邻乡砖窑账都混进红旗清册里叫卖，台下顿时爆出一阵哄笑！',
      onHit: '“分清出资债务，把修配承包、共同经营与依法处置失用单机分列算账！”全场连连点头。',
      onMiss: '韦尚义一甩手：“别拿无关碎纸吓唬人，把资产清册和历年总账拿出来对！”',
    },
    validEvidenceIds: ['land', 'books'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦尚义，请看《1979年集体资产摸底清册》《历年粮钱农机总册》连同老会计补齐的今春增减实盘！第一，本队在册财产卡件件有编号、有实账，岂容你把邻乡砖窑账与本队修配厂混作一谈打包叫卖！第二，基期总册与今春补页清清楚楚分列出资归属、折旧、未还农贷与应收代耕款，债没清怎能连夜称斤分现钱！周组长刚宣读的今年一月试行文件更不支持任意拆散社队企业——咱们把承包经营、共同经营、依法处置失用单机的成本和账按季公开，写清修机服务、折旧、亏损和退约规矩，谁也别想白占便宜，再由全村表决！”',
      opponentReaction:
        '（韦尚义涨红了脸，摸着后脑勺嘟囔）“……把邻乡账混进来算我嘴快说岔了……债和折旧按实核清、账按季公开、写死亏损退约不便宜亲戚的话，留厂倒也可以听听方案……”',
      audienceReaction:
        '覃国兴和几名本地青年机修工长舒一口气，连几位原本想分钱的社员也低声议论：“农贷没还清、机器拆卖掉只剩废铁价，确实不划算。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“分厂还是留厂要拿资产出资清册和历年总账来说话，拿别张单子糊弄不住急着分钱的乡亲！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1983_t2_narrow_strips',
    index: 1,
    speakerName: '韦树根',
    speakerRole: '第一生产队社员代表（丈地人）',
    portraitDefault: '/assets/portraits/wei_shugen.png',
    portraitPressed: '/assets/portraits/wei_shugen.png',
    portraitBroken: '/assets/portraits/wei_shugen.png',
    statement:
      '“分田图的就是谁也不吃亏！咱们一队丈地定了个最省事的办法：每家在一丘肥田切一溜、在瘦田切一溜，横埂一刀切齐，人人份量一般大，谁都没话说！”',
    pressQuestion:
      '“树根哥，一丘河谷大田横切成七八条巴掌宽的窄条——工农-12手扶机从哪个入口拐进去？渠尾那头怎么过水？再问一句实在话：你肯不肯让自家分到的田头，年年永远给人当通道踩踏？”',
    pressResponse:
      '“丈地那两天只核了各户亩数把横埂切齐，压根还没留出机耕道和渠尾过水口！可要是为方便拖拉机把肥田成片留给熟人，谁又肯服气？”',
    pressRevealsHint:
      '韦树根承认“只核了亩数、还没留路和过水口”！既不能拿“通拖拉机”当借口把肥田暗留给熟人，也不能一刀切碎堵死路与水！翻出《1979年田亩地力清册》《四队田亩分册》或《走水记》，公示好坏、灌次与路沟，按机型试走入口、窄坡留牛耕、允许自愿并换补差！',
    shoutText: '请看地册！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“丈地那两天只核了亩数把横埂切齐，确实还没留机耕道和渠尾过水口！可要是为拖拉机把肥田成片留给熟人，谁肯服气？”',
      highlightPhrase: '只核了亩数把横埂切齐，确实还没留机耕道和渠尾过水口',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“树根哥，一丘田横切成七八条巴掌宽，手扶机从哪个口进？渠尾怎么过水？你肯让自家田头永远给人踩成路吗？”',
      },
      {
        speaker: 'opponent',
        name: '韦树根',
        text: '（挠着头直言）“只核了亩数把横埂切齐，确实还没留机耕道和过水口！可我怕为通拖拉机，把成片好田偏给熟人！”',
      },
      {
        speaker: 'crowd',
        name: '农机手与各队农户',
        text: '（覃国兴举着皮尺大声接话）“先把好坏、灌次和共用路沟画图公示，再让大家自愿并换补差！谁也占不了熟人便宜！”',
      },
    ],
    crowdChatter: {
      onStart: '“横埂切齐人人一般大”听着痛快，不少普通户起初都跟着点头。',
      onPress: '一听“自家田头要不要永远给人踩成路”，刚才点头的几户瞬间安静下来面面相觑。',
      onHit: '“先公示好坏灌次路沟，按机型试入口、窄坡留牛耕，再自愿并换补差！”大家齐声称善。',
      onMiss: '韦树根挥着丈量绳：“没地力册和走水图摆眼前，咱还是照横埂平切最公道！”',
    },
    validEvidenceIds: ['land', 'ev_a_land_ledger', 'ev_f_canal_flow'],
    rebuttalDialogue: {
      protagonistLine:
        '“树根哥，请看《1979年田亩地力清册》《四队田亩分册》与《渠头到渠尾走水记》！咱们绝不能拿‘方便通机’替代公平把肥田偏给熟人，更不能光图切齐把公用路和水口切死！立刻画两张分块图摆在晒坪比一比：逐块公示肥瘦等级、远近步程、灌水次序和进田净宽；河谷能通机的按具体机型入口留足公用通道，三队窄埂高坡照旧留牛耕；抓阄后再准亲邻自愿并换、补差、记异议，公平和活路两头都保住！”',
      opponentReaction:
        '（韦树根盯着标清入口净宽和灌水次序的地册图，长长吁了口气）“……先把好坏、灌次和公用路沟张榜公示，再自愿并换补差？那我自家田头不用白挨踩，拖拉机进得去、公平也没丢，这法子行！”',
      audienceReaction:
        '陆桂兰连声附和：“把共用路沟和水口红线先刻进承包簿，往后几十年邻里少吵多少架！”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“怎么分丘、留多宽入口和过水沟，得拿田亩地力清册和走水记录来比，这张单子对不上！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1983_t3_upstream_canal',
    index: 2,
    speakerName: '韦树根',
    speakerRole: '第一生产队社员代表（上游受益户）',
    portraitDefault: '/assets/portraits/wei_shugen.png',
    portraitPressed: '/assets/portraits/wei_shugen.png',
    portraitBroken: '/assets/portraits/wei_shugen.png',
    statement:
      '“路沟留出来我没意见，可水渠清淤这事别再全村捆一块儿！水从我一队门口走，往后我只挑自家门口这一段泥就行，下边二队三队缺水，那是他们自己的事，不归我上游管！”',
    pressQuestion:
      '“树根哥，说句掏心窝的——要是总干渠水口和跨沟青石渡槽哪年汛期塌了，你一家两把锄头挑得动吗？你在上游先开闸满灌，渠尾那几十户人家几点钟才能见水？”',
    pressResponse:
      '“总干渠口真塌了，单靠我一户确实挑不动；各家闸门连的也是同一条干渠，硬要说完全分开确实分不开……可我怕换个名目又无偿派工！”',
    pressRevealsHint:
      '承包田能分到户，共用干渠却按户割不断！亮出《渠头到渠尾走水与气温记》与《1979年水利权益清册》，用同次渠首与渠尾到水实录证明干渠一体，并拟出明码公示的轮灌与清淤水费办法！',
    shoutText: '请看水簿！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“树根哥，总干渠口塌了你单户找谁？你在上游先开闸，渠尾末户几点才能见水？”',
      },
      {
        speaker: 'opponent',
        name: '韦树根',
        text: '（摸着额角松了半口）“单户闸门连着同一条总干渠，确实割不断……可我怕集体换个名目又来无偿派工！”',
      },
      {
        speaker: 'crowd',
        name: '二队三队渠尾农户',
        text: '（几十名渠尾社员齐齐发声）“没有轮灌序和清淤账，上游一截水、下游干裂皮，明年村里非为争水打架不可！”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫支书，你说得轻巧！什么按亩收水费、什么清淤义务工，换个名目不还是又要像从前那样无偿派工、收上去的钱糊涂花掉，最后上游出大力还落埋怨？”',
      protagonistPrompt:
        '韦树根怕的不是清淤，怕的是糊涂派工和糊涂水费！怎么把受益范围、收支去向、困难户免减和尾水复核全部摊在阳光下，让上游下游都肯在清淤单上签字？',
      validFollowupEvidenceIds: ['land', 'books'],
      rebuttalChoices: [
        {
          id: 'c83_3_win',
          label: '“把受益范围、水费或工代费去向、困难户免减和尾水不足如何复核全写在渠口大榜上！按实出工折抵水费、逐笔公示，把‘水费专管’与‘按段联户清淤’两套细账算给大家表决！”',
          correct: true,
          responseLine:
            '（韦树根眼睛一亮，拍着膝盖连声道）“……出工能折抵水费、钱花哪儿全贴在渠口榜上、尾水不足当场复核！这账明白！”',
        },
        {
          id: 'c83_3_fine',
          label: '“谁不服从大队派工清淤，就由管水员直接把闸门一锁，罚他家停水一整季！”',
          correct: false,
          responseLine:
            '（韦树根顿时涨红脖子）“刚包产到户你就拿锁水闸吓唬人？这还是动不动卡脖子的老脾气！”',
        },
        {
          id: 'c83_3_wait',
          label: '“今年春水还算足，清淤单和水费先不签了，等哪年真旱裂了田皮大家再凑钱修吧。”',
          correct: false,
          responseLine:
            '（陆桂兰急得红了眼圈）“等到干渠淤死、渡槽渗垮了再凑钱，早误掉两季稻谷啦！”',
        },
      ],
      finalKnockoutLine:
        '“乡亲们，库容再满不代表渠尾田喝得上水！同次渠首到渠尾的走水记录摆在这儿——承包田包给各家，共用水渠绝不能按户割断！咱们把本年实测流量、开闸轮次、清淤工与水费折抵、缺工户减免、尾水复核规矩全刻在渠口木榜上，钱从哪来、花去哪段石缝清清楚楚，谁也不吃暗亏，全村水脉才保得长远！”',
      opponentBreakdownLine:
        '（韦树根大步走到条桌前拿起笔）“莫支书把话说到了我心坎上！只要账贴渠口榜、工能抵费不乱摊，这清淤单我一队头一个签名！”',
      audienceCheer:
        '上游一队和下游二队三队的代表竟然一起鼓起了掌！陆桂兰抹了抹眼角笑道：“上游下游都签了清淤单，这二十六年的石渠总算没白修！”',
    },
    crowdChatter: {
      onStart: '“各扫门前渠”一出口，二队三队几十户渠尾人家顿时炸了锅，晒谷场吵声四起。',
      onPress: '韦树根一松口说“同一条干渠确实分不开”，吵声立时静了下来。',
      onHit: '“把轮灌、水费去向、免减和尾水复核全写渠口榜！”上游下游齐声叫好！',
      onMiss: '韦树根抱起胳膊：“拿不出走水实录和水利权益清册，我凭啥替下游背清淤工？”',
    },
    validEvidenceIds: ['ev_f_canal_flow', 'land'],
    rebuttalDialogue: {
      protagonistLine:
        '“树根哥，请看《渠头到渠尾走水记》与《1979年水利权益清册》！同一次放水里渠首与渠尾见水时辰差得清清楚楚，库里有水不等于末田得水——承包田可分到户，共用干渠绝不能按户割断！咱们结合本年流量与汛前巡检，把开闸轮次、清淤义务工或按亩水费、工代费核销和缺工户商议减免全部摊开拟成明榜，让全村挑明白方案！”',
      opponentReaction:
        '（韦树根低头看着同次放水的渠尾见水时辰，缓缓点头）“……干渠一堵确实上下游一起遭殃。只要不搞糊涂摊派，明码写清轮次和水费去向，我认！”',
      audienceReaction:
        '渠尾二队几户老农长舒一口气，连连称赞：“有水簿和渠口明榜，以后插秧放水不用再扛锄头抢水口了。”',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“干渠走水多少、各户水利权益怎么记的，要拿走水记和权益清册说事，这张纸算不清！”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1983_t4_block_contracting',
    index: 3,
    speakerName: '潘寿山',
    speakerRole: '第三生产队老队长（老干部代表）',
    portraitDefault: '/assets/portraits/pan_shoushan.png',
    portraitPressed: '/assets/portraits/pan_shoushan.png',
    portraitBroken: '/assets/portraits/pan_shoushan.png',
    statement:
      '“你们吵来吵去，我老潘听得心里发慌！水库、渡槽、修配厂是靠大伙儿二十六年一担担统派工垒起来的！依我看谁愿包产到户，就别用集体的水和机器——还是照旧统派工、算工分才稳妥！”',
    pressQuestion:
      '“老潘哥，二十六年你领着三队流了多少汗，全村没人敢忘！可我问你一句贴心话：统一放头水、统一机耕服务，跟谁家哪天插秧、怎么兼顾家里病号娃儿，非得死绑在同一本工分账上管吗？今天晒谷场四百八十户里，你真逐户问过有多少人还愿照旧统派工？”',
    pressResponse:
      '“我只是担心壮劳力都单干走了，往后抽水、农忙和照应弱户没人管、到头又是我垫工操心，倒确实没逐户问过大家到底愿怎么经营！”',
    pressRevealsHint:
      '老潘不是坏心，是守了二十六年集体的老实人怕散架没人管水！亮出《1979年资产清册》《历年总册》或《三户饭簿》：底账能证当年共建，却代替不了今天社员的经营意愿——不许拿用水卡住分户选择，同时立明协调岗位报酬与自愿合作出路！',
    shoutText: '听听社员！',
    requiresPressFirst: true,
    pressAmendsStatement: {
      amendedStatement:
        '“我只是担心壮劳力都单干走了没人管抽水农忙、到头又是老实人白垫工，倒确实没逐户问过大家到底愿怎么经营！”',
      highlightPhrase: '倒确实没逐户问过大家到底愿怎么经营',
    },
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“老潘哥，头水、机耕服务，和谁家哪日插秧照顾老小，非得绑在同一本工分账里管吗？今天场里四百八十户，真有多少人愿照旧统派工？”',
      },
      {
        speaker: 'opponent',
        name: '潘寿山',
        text: '（老汉眼眶微微发红，嗓门低了下来）“我怕壮劳力都走了，抽水和农忙没个照应、到头又是我白垫工，倒确实没逐户问过他们……”',
      },
      {
        speaker: 'crowd',
        name: '普通农户与自愿联户代表',
        text: '（一位中年农妇轻声开口）“老潘叔，我们包到户是为了能腾出空照看家里的老人娃儿；可抽水、机耕和农忙搭帮，只要写清报酬条件，大家照样肯出钱出工请您带头管！”',
      },
    ],
    crowdChatter: {
      onStart: '老队长潘寿山一番硬话出口，晒谷场顿时分成两派：有人急着反驳，也有几位老辈人默默叹气。',
      onPress: '听老潘坦言怕“没人为抽水和农忙兜底、到头又自己白垫工”，原本急躁的年轻人神色也柔和了下来。',
      onHit: '“服务按约统一供，经营由户或自愿联户选，管水协调岗位明写报酬！”全场响起暖心掌声。',
      onMiss: '潘寿山梗着脖子：“二十六年总账和民情簿摆在那儿，你拿别张纸说服不了我！”',
    },
    validEvidenceIds: ['land', 'books', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“老潘哥，请看《资产清册》《历年总册》和《三户饭簿》！历年总账能证明全村二十六年一起修坝办厂的功劳，却代替不了今天一九八三年四百八十户社员自己的选择！家里有病号娃儿的农户盼着分户灵活调农时，不许拿用水卡住人家选经营方式；愿自愿联户合作或保统一服务的，也能拿出合规契约和可退出的办法！更不会叫协调管水的老实人白垫工——先讲清抽水、巡渠、代耕的岗位、报酬和服务条件，谁也不替群众强签字，把选择权交还给大伙儿！”',
      opponentReaction:
        '（潘寿山长长吁了口气，粗糙的大手抹了把脸，缓缓点下头）“……只要统一供水机耕的岗位和报酬立得实、不叫管水人白贴老本，乡亲们按自家难处选包干还是自愿联户，我老潘不拿水卡人！”',
      audienceReaction:
        '晒谷场上爆出温暖而长久的掌声，几位准备包干到户的年轻人主动走过去给老潘递上旱烟。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“二十六年共建的家底和社员家里的难处都在总册、摸底清册和饭簿里，你递这张纸劝不动我！”',
      authorityLoss: 16,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
  {
    id: 'debate_1983_t5_welfare_clinic',
    index: 4,
    speakerName: '韦尚义',
    speakerRole: '主张彻底分家派代表',
    portraitDefault: '/assets/portraits/wei_shangyi_boast.png',
    portraitPressed: '/assets/portraits/wei_shangyi_boast.png',
    portraitBroken: '/assets/portraits/wei_shangyi_awkward.png',
    statement:
      '“最后那点公益金和卫生室也别拖泥带水了！账上剩下的公益钱今天一分光完，三十位五保老人各自找亲房去养；往后看病凭现钱，卫生室晴天没人来抓药，干脆上锁关门！”',
    pressQuestion:
      '“韦尚义，你把公益金分净、把卫生室锁门——那三十位无儿无女、根本没亲房可投靠的五保老人，你教他们找谁？晴天确实没人来买药，可夏夜急诊、全村打防疫针和困难户垫药钱，你算进这笔账里了吗？”',
    pressResponse:
      '“我方才只算了卫生室平时卖药那点收入，确实没算照护孤老、夜里出诊和防疫！可往后按户再收公益提留，岂不是换个口袋摊派、穷户也要硬交？”',
    pressRevealsHint:
      '既不能抹掉三十位无依孤老和全村防疫，也不能空口许诺“永远一律免费”！亮出《1979年清册》《历年总册》与《三户饭簿》，现场点清现有人名、药柜与未付出诊，把五保照护、卫生员劳务和药材周转分三栏算明白！',
    shoutText: '请看名册！',
    pressDialogue: [
      {
        speaker: 'mo',
        name: '莫有成',
        text: '“韦尚义，没亲房可投靠的五保老人找谁？晴天没人来，防疫针、夜里出诊和垫药钱你算过没有？”',
      },
      {
        speaker: 'opponent',
        name: '韦尚义',
        text: '“我只算了平时卖药那点进项，没算照护和防疫……可往后按户再收公益提留，不就是换个口袋乱摊派？”',
      },
      {
        speaker: 'crowd',
        name: '赤脚医生梁春莲',
        text: '（轻轻翻开二十年药柜簿，声音平稳却沉重）“药柜里还有几十种常用药和未收清的困难户赊药单，关了这扇门，大黑天娃儿发高烧往哪儿抬？”',
      },
    ],
    counterAttack: {
      opponentCounterLine:
        '“莫支书，嘴上讲良心谁都会！可今天把田包到户了，大队没了统一工分账，你再按户收五保提留和医疗费，不就是换个口袋强行摊派？穷户交不起也要硬逼着交吗？”',
      protagonistPrompt:
        '韦尚义戳到了承包后最现实的钱袋子难题！绝不能靠虚构“财政包圆、一律免费”哄人，也不能拿“穷户交不起”当借口推掉孤老与卫生室——怎么把透明提留、困难减免和真实缺口摆上桌？',
      validFollowupEvidenceIds: ['land', 'ev_g_three_households'],
      rebuttalChoices: [
        {
          id: 'c83_5_promise_free',
          label: '“乡亲们放心，往后合作医疗照旧全村一律免费抓药，不够的钱大队向上级申请财政全额兜底！”',
          correct: false,
          responseLine:
            '（周振华赶紧咳嗽提醒，台下老会计直摇头）“上级补助可不能提前当现款画饼，真发不出药钱，卫生室撑不过半年！”',
        },
        {
          id: 'c83_5_drop_welfare',
          label: '“穷户既然难交提留，那五保和医疗干脆就不设硬提留了，全靠各家年底高兴了自愿捐几斤米。”',
          correct: false,
          responseLine:
            '（梁春莲眼圈一红）“靠嘴上自愿凑米，丰年还好说，遇个灾年三十位老人靠什么过冬？”',
        },
        {
          id: 'c83_5_win',
          label: '“现场点清现有人名、药柜与未付出诊！把五保供粮照护、卫生员基本劳务、药材周转分三栏，明码摆出提留额、困难户减免、可负担服务与缺口——缺口实报向上申补，绝不把申请当现款！”',
          correct: true,
          responseLine:
            '（韦尚义张了张嘴，环顾四周几十户受过梁春莲半夜救治的乡亲，终于低头哑了火）“……明码算清、困难户减免、不画空饼……那这笔提留我交得服气……”',
        },
      ],
      finalKnockoutLine:
        '“乡亲们，七九年名册和历年实付记录证明的是咱们二十六年守住的责任，不是今天匣子里凭空多出的现钱！现在当众点清实有老人数、药柜存药与未付出诊：把五保供粮照护、卫生员劳务和药材周转分成三栏，按户议定实在提留额与困难户减免，可续办合作医疗也可按约补贴改制，资金缺口如实向上申补绝不吹牛！最后这一句，请阿满伯自己给乡亲们说说心里话！”',
      opponentBreakdownLine:
        '（韦尚义彻底收起气焰，朝白发苍苍的黄阿满微一低头，悄然退回人群）“……阿满伯，方才是我急着分现钱说了混话，老人和卫生室的提留单，我照约认缴……”',
      audienceCheer:
        '晒谷场瞬间静了下来，八十六岁的黄阿满拄着竹拐杖缓缓起身，捧着旧饭簿望向四百八十户乡亲，嗓音苍老却清亮：“大伙儿包田发家，老汉替你们高兴；只要今儿白纸黑字写清哪家送粮、哪日复核、药箱有人守，咱三十把老骨头绝不拖乡亲们后腿！”话音落下，全村掌声经久不息，不少人悄悄红了眼眶。',
    },
    crowdChatter: {
      onStart: '“公益钱分完、卫生室关门”一出，梁春莲和黄阿满身后顿时站起一大片受过照应的乡亲。',
      onPress: '听韦尚义承认“只算卖药钱、没算防疫和夜里出诊”，人群里一片唏嘘。',
      onHit: '“分三栏明码算清提留与减免，最后留给黄阿满本人讲话！”全场静默片刻后掌声雷动！',
      onMiss: '韦尚义摊开双手：“拿不出名册、总账和民情实录，凭啥不把公益金分光？”',
    },
    validEvidenceIds: ['land', 'books', 'ev_g_three_households'],
    rebuttalDialogue: {
      protagonistLine:
        '“韦尚义，请看《1979年摸底清册》《历年总册》与《三户饭簿》！旧名册和既往实付证明的是责任，不是今天现款；咱们当场清点现有人名、药柜存货和未付出诊，把五保供粮照护、卫生员基本劳务与药材周转分三栏落清来源、到户人和复核日！合作医疗可商议保留或按约补贴并给困难户减免，绝不空诺一律免费，缺口实报向上申请而不充现款——明账立住，老人和诊室都不落空！”',
      opponentReaction:
        '（韦尚义看着梁春莲摊开的药柜账与台下默立的老人们，语气彻底软了下去）“……把三栏和减免写清、不糊涂乱摊派的话，这点公益提留我认。”',
      audienceReaction:
        '黄阿满攥紧那本记了二十六年的旧饭簿，冲着四百八十户代表缓缓点了点头，晒谷场上响起厚重而温暖的掌声。',
    },
    wrongEvidencePenalty: {
      opponentLine:
        '“五保名册、历年公益实付和弱户实情都没摆出来，按户收提留岂不是换个口袋摊派？”',
      authorityLoss: 18,
      riskGain: 6,
    },
    persuasionGain: 20,
    broken: false,
    pressed: false,
  },
];

const DEBATE_1983_DECISIONS: DebateFinalDecision[] = [
  {
    id: 'truthful_hold',
    title: '定盘“统分结合”大会总纲，依约进入终章四刀处置',
    subtitle: '确立“土地包干或自愿联户、社队企业保全按约明账、共用水渠明榜清淤、五保与医疗三栏托底”四条总纲，交全村落签终章四刀。',
    immediateConsequence: '周振华与四百八十户代表在大会总纲上画押，包干派与护集体派达成共识，有序转入终章四刀逐项落地处置。',
    longTermConsequence: '既放活了四百八十户家庭经营的精气神，又守住了二十六年攒下的修配厂底盘、石渠水脉与老病托底。',
    epilogueSummary:
      '一九八三年雨水之夜，红旗大队晒谷场上点亮了十几盏汽灯。四百八十户社员在“统分结合”大会总纲上按下指印——承包田、修配厂、清淤单与老人医疗各得其所，惊蛰起将依约有序下地丈量、走向二十六年封账的最后一卷。',
    persuasionRequired: 60,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: 0,
    trustDelta: 12,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'staged_reweigh',
    title: '偏重分户各顾各，先分田清账，厂渠老病留待自愿凑份',
    subtitle: '优先把三千亩田快速丈量包干到户，修配厂去留、干渠清淤与五保医疗不立硬提留，交各户日后自愿商议。',
    immediateConsequence: '急着包干单干的强户拍手称快，分田推进极快，但渠尾农户、修配厂师傅与五保老人忧心忡忡。',
    longTermConsequence: '缺乏明榜契约约束，往后厂房流失、干渠失修与老病照护缺口的风险将陡然升高。',
    epilogueSummary:
      '大会草草定下先分田、后商议公事的章程。次日天亮，田埂上拉满了丈量绳，而修配厂铁门前与五保老人屋檐下，却静得让人心里发沉。',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.0,
    politicalRiskDelta: 0,
    trustDelta: -4,
    bonusFertilizerPermit: false,
    overQuotaWarning: false,
  },
  {
    id: 'partial_inflate',
    title: '强压维持旧大锅饭统派工，暂缓分户承包',
    subtitle: '以保水库、保修配厂和保五保为由，顶住多数社员包干意愿，宣布本年继续由大队统一派工算工分。',
    immediateConsequence: '虽暂保集体旧架子不散，但会场喧哗四起，多数盼望自主经营的社员愤懑离场，县工作组亦提出严肃质疑。',
    longTermConsequence: '脱离群众意愿硬凑统一派工，既违背今春政策精神，更易挫伤社员春耕出工热情。',
    epilogueSummary:
      '大队强压维持旧统派工的决定一公布，晒谷场顿时议论沸腾。周振华合上文件轻叹一声：“保集体靠的是实实在在的服务与契约，靠硬压，留不住人心啊。”',
    persuasionRequired: 0,
    quotaAdjustmentRatio: 1.05,
    politicalRiskDelta: 10,
    trustDelta: -14,
    bonusFertilizerPermit: false,
    overQuotaWarning: true,
  },
];

// ============================================================================
// 六场通用剧本与 1958、1966 两场独立剧本共用入口
// ============================================================================

const LATER_DEBATES: Record<LaterDebateKey, LaterDebateBlueprint> = {
  debate_1959_canteen: {
    id: 'debate_1959_canteen',
    title: '公社秋粮核实与食堂定量工作会：灶上一锅，仓里几成',
    dateLabel: '1959年10月24日（霜降）',
    location: '广西僮族自治区桂林专区·红旗人民公社会议室',
    minBrokenRequired: 3,
    introLines: DEBATE_1959_INTRO,
    testimonies: DEBATE_1959_TESTIMONIES,
    finalDecisions: DEBATE_1959_DECISIONS,
  },
  debate_1962_sixty: {
    id: 'debate_1962_sixty',
    title: '落实〈农业六十条〉退赔与核算下放大队会：牛债、口粮与共用水渠',
    dateLabel: '1962年4月20日（谷雨）',
    location: '广西僮族自治区·红旗生产大队部晒谷场议事棚',
    minBrokenRequired: 3,
    introLines: DEBATE_1962_INTRO,
    testimonies: DEBATE_1962_TESTIMONIES,
    finalDecisions: DEBATE_1962_DECISIONS,
  },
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
  debate_1983_contract: {
    id: 'debate_1983_contract',
    title: '联产承包与二十六年集体家底处置大辩论：田包到户以后，谁在清淤单上签名',
    dateLabel: '1983年2月19日（雨水）',
    location: '广西壮族自治区·红旗生产大队晒谷场社员代表大会',
    minBrokenRequired: 3,
    introLines: DEBATE_1983_INTRO,
    testimonies: DEBATE_1983_TESTIMONIES,
    finalDecisions: DEBATE_1983_DECISIONS,
  },
};

export function createDebateSession(key: DebateKey): DebateSessionState {
  if (key === 'debate_1968_seven_three' || key === 'debate_1971_lin_biao' ||
      key === 'debate_1976_post_gang' || key === 'debate_1979_reform_road') return createV12DebateSession(key);
  if (key === 'debate_1958_leap') return {...createDebate1958Session(), venueStyle: 'commune_hall'};
  if (key === 'debate_1966_red_guard_office') return createDebate1966RedGuardSession();
  const blueprint = LATER_DEBATES[key];
  return {
    id: blueprint.id,
    debateKey: key,
    venueStyle: key === 'debate_1974_mechanization' ? 'county_site' :
      key === 'debate_1967_spring_plow' || key === 'debate_1983_contract' ? 'threshing_struggle' : 'commune_hall',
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
