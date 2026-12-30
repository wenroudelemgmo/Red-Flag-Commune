/**
 * 《红旗公社：生产大队》（1957—1983）V13 第五幕改革转轨与终章群众大会剧本库
 *
 * 严格遵循 docs/v13_reform_research.md 全部史料考据与年代红线：
 * 1. 1980 秋处暑（8月23日）：中发〔1980〕75号尚未印发，严禁提前亮出 75 号文件；
 *    严格区分 1979 夏粮统购提价 20% 与超购部分再加 50%（旧 100 → 新 120 → 超购 180，绝不混算成亩产增 20%），
 *    仅提 1979 年 11 月《人民日报》广西武宣争论“能不能分作业组”及本队高坡户私议试包产。
 * 2. 1980 秋寒露夜（10月8日）：9月27日印发之中发〔1980〕75号已于9月28日传抵本队，
 *    严禁预知 1980 年 10 月 22 日自治区党委工作会议结论，严禁提前引用 1981 广西两办法或 1982 一号文件；
 *    戏眼落在“哪一队有条件先试”而非简单投票赞成/反对单干。
 * 3. 1982 秋白露（9月8日）与霜降夜（10月24日）：1982年1月1日中央一号文件《全国农村工作会议纪要》
 *    及 1981年10月28日广西两项承包试行办法已落地；严禁提前宣读 1982年12月4日宪法、1983年一号文件、
 *    厂长承包与政社分设条文，严禁称“乡镇企业”，严禁给拼合摘要加原句引号，严禁把 1982 年底事后统计塞进秋会人物口中。
 *    戏眼落在“田包到户后哪几件事还得合起来办”与核查邻村石潭传闻真相。
 * 4. 1983 春谷雨（4月）：最后一次社员群众大会动态呼应本局前序抉择、工厂处置、暮冬三单与陈文静连贯履历，
 *    仍沿用公社/大队/社队企业旧称，不提前称“已全面撤社建乡”或“乡镇企业”；最终表决选项 ID 严格固定为
 *    `unified_collective` 与 `split_household`，原四维结局算分公式零改动。
 */

import type {
  DialogueBeat,
  EventChoice,
  EventChoiceEffect,
  GameEvent,
  GameState,
  MeetingVenue,
  Season,
  TimeOfDay,
} from '../engine/types';
import type { RedHeaderDoc } from './redHeaderDocs';
import { getSolarTermForYearSeason } from './solarTerms';

// ============================================================================
// 一、V13 改革转轨红头文件（2 份：1980 中发75号、1982 中央一号文件暨广西两办法）
// ============================================================================

export const V13_REFORM_RED_HEADER_DOCS: RedHeaderDoc[] = [
  {
    id: 'doc_1980_doc75',
    triggerDate: 19800928,
    minYear: 1980,
    actLabel: '第五幕 · 七十五号文件与包产试水（1980秋）',
    eraBanner: '中共中央文件 · 公社党委传达摘录',
    docNumber: '中发〔1980〕75号公社传达摘录',
    dateLabel: '1980年9月28日（公社传达；中央印发于9月27日）',
    title: '传达中共中央《关于进一步加强和完善农业生产责任制的几个问题》摘录',
    salutation: '各生产大队党支部、大队管委会暨各生产队：',
    excerpts: [
      '中共中央于一九八〇年九月十四日至二十二日召开各省、市、自治区党委第一书记座谈会，并于九月二十七日以中发〔1980〕75号正式印发《关于进一步加强和完善农业生产责任制的几个问题》。公社连夜抄录要点，请各大队立即组织干部社员结合本队实际认真领会。',
      '文件明确区分不同地区与队情，绝不搞“一刀切”：在边远山区和贫困落后地区，长期“吃粮靠返销、生产靠贷款、生活靠救济”的生产队，群众对集体丧失信心，因而要求包产到户的，应当支持群众的要求，可以包产到户，也可以包干到户，并在一个较长的时间内保持稳定。',
      '在一般地区，集体经济比较稳定，生产有所发展，现行生产责任制群众满意或经过改进可以使群众满意的，就不要搞包产到户，不宜另起炉灶，可因地制宜办好专业承包联产计酬、联产到组等多种责任制；对已经实行包产到户、群众不要求改变的队，也不要强行纠偏倒回去。',
      '无论实行何种形式的生产责任制，都须经生产队群众充分讨论、自愿选择，不得强迫命令，并须妥善保管集体农机、耕牛与水利工程，落实公粮征购、必要公共提留及五保户、困难户照料。',
    ],
    brigadeImpact: [
      '文件把两条杠划得清清楚楚：哪一队具备先试包产到户的条件，不能凭嘴上嚷嚷，也不能听风就是雨，得摊开返销借款账、售粮收据和水利灌溉图，看队情、听多数社员真意愿。',
      '一队、二队、四队集体底子较稳，专业承包、联产到组仍是实在路子；三队高坡薄田虽有几户心思浮动，究竟够不够试点条件、耕牛水口与老弱怎么托底，寒露夜晒谷场上须把账摊透。',
    ],
    stampText: '已阅抄存，备齐账图召开寒露夜会',
  },
  {
    id: 'doc_1982_no1_doc',
    triggerDate: 19820810,
    minYear: 1982,
    actLabel: '第五幕 · 一号文件与分田前夜（1982秋）',
    eraBanner: '中共中央一号文件暨自治区两试行办法传达汇总',
    docNumber: '中发〔1982〕1号 · 桂两试行办法汇总传达',
    dateLabel: '1982年8月10日（公社汇总传达；中央批转于1982年1月1日）',
    title: '传达中央《全国农村工作会议纪要》暨广西两项生产责任制试行办法要点',
    salutation: '各人民公社党委、各生产大队党支部、各生产队社员大会：',
    excerpts: [
      '一九八二年一月一日，中共中央以中发〔1982〕1号批转一九八一年十二月全国农村工作会议形成的《纪要》（此系改革开放以来第一份以农村工作为主题的中央一号文件）。现连同一九八一年十月二十八日自治区党委、政府印发的《广西壮族自治区农村生产队统一经营联产承包责任制试行办法》和《广西壮族自治区农村生产队统一管理包干到户责任制试行办法》一并整理传达。',
      '《纪要》第一部分明确肯定：目前农村实行的包产到户、包干到户、联产到组、专业承包等多种责任制，在土地公有、农户与集体保持承包关系的前提下，都是社会主义集体经济的生产责任制。包产通常定产量、按超减产计酬并可参与集体分配；包干通常明确对国家和集体应交任务、剩余由户支配，具体条款悉依本队合同为准——土地仍归集体所有，严禁买卖、出租，绝非分尽公产。',
      '《纪要》同时指明实行包干到户后的集体统管职责：土地、大型农机具和水利设施仍应由集体统一管用；各队须按实留足一定公共提留，统筹安排烈军属、五保户和困难户生活，并切实保护集体土地上的公共建筑、生产设施、树木与水利工程，坚决反对强占、私分和破坏。',
      '各地落实承包方案时，承包田块应尽量连片便利耕作，并由生产队同社员充分协商签订书面合同，把农田基本建设劳务、清淤管水、护林与五保供养等双方权责明明白白落到纸上。',
    ],
    brigadeImpact: [
      '“双包”的姓氏与定性已经板上钉钉：去年年底全区实行双包到户的生产队便已超过六成，今年桂北十里八乡大势已成，红旗大队再不能把分包当成“走回头路”来堵。',
      '眼下最紧要的不是空争分不分田，而是把田包到户以后必须合起来办的事提前算清：青石干渠轮水清淤怎么定合同、大队农机与修配作坊怎么核资产卡片、三十位五保老人与卫生室怎么落着落。',
    ],
    stampText: '已阅传达，提前核清公产与水渠合同',
  },
];

// ============================================================================
// 内部事件构造工具
// ============================================================================

interface V13EventSpec {
  id: string;
  year: number;
  season: Season;
  step: number;
  category: NonNullable<GameEvent['category']>;
  venue: MeetingVenue;
  timeOfDay: TimeOfDay;
  dateLabel?: string;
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

function buildV13Event(spec: V13EventSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  return {
    id: spec.id,
    title: spec.title,
    venue: spec.venue,
    timeOfDay: spec.timeOfDay,
    category: spec.category,
    dateLabel: spec.dateLabel ?? `${term.dateLabel} · ${term.name}`,
    triggerSolarTermIndex: term.index,
    speakerName: spec.speakerName,
    speakerRole: spec.speakerRole,
    portrait: spec.portrait,
    body: spec.body,
    dialogueBeats: spec.dialogueBeats,
    choices: spec.choices,
  };
}

// ============================================================================
// 二、V13 改革转轨关键过渡剧情事件（2 个：1980 处暑、1982 白露）
// ============================================================================

export const V13_REFORM_TRANSITION_EVENTS: GameEvent[] = [
  // --------------------------------------------------------------------------
  // 过渡事件 #1：(1980, 'autumn', 1) 1980年8月23日 · 处暑傍晚
  // 严守红线：此时中发〔1980〕75号尚未印发（9月27日才发），绝口不提75号文件！
  // --------------------------------------------------------------------------
  buildV13Event({
    id: 'v13_era_1980_pilot_harvest',
    year: 1980,
    season: 'autumn',
    step: 1,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'dusk',
    dateLabel: '1980年8月23日 · 处暑傍晚',
    title: '售粮收据上的两笔账',
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    body: [
      '1980年处暑傍晚，夕阳斜照在晒谷场老榕树下的竹桌上。七十七岁的老会计覃德全摘下布袖套，把去年夏秋两季和今年刚结算的几张粮站收购凭证摊开在粗糙木板面上——自一九七九年夏粮上市起，国家把粮食统购价提高两成、超购部分在提高后的统购价上再加五成，村里头一回见到这么多簇新的票子。',
      '可同一张售粮收据摊在桌上，各队乡亲眼里看到的却是两码事：一队河谷余粮足，算着提价加超购进了活钱满面欢喜；三队高坡薄田却因早年缺水返销还挂着旧欠，根本没多少余粮可享超购加价。饭场边又传开邻县武宣早先争论分作业组的报纸旧闻，几户三队社员私下正嘀咕着想在远坡悄悄试包产。',
    ],
    dialogueBeats: [
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '（戴稳老花镜，用钢笔杆一栏栏点着粮站红色复写联）“乡亲们别光听传话瞎算！去年夏粮上市起，国家是把统购价提了百分之二十，符合超购任务的那部分再在新统购价上加百分之五十——好比旧价一百块，新统购价是一百二，超购那截才是一百八。这是提价，不是亩产凭空多两成，两档价更不能叠在一块儿重复算！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        mood: 'happy',
        text: '（六十二岁的一队老队长笑得合不拢嘴，拍了拍一队那张厚实的结算联）“老覃叔算得清亮！咱一队河谷六百亩早稻实打实过了秤，交够公粮和统购指标后，还多卖出一万多斤超购谷！光超购加价这一项，队里账上就多进了一笔现钱，大伙儿盼着秋后工分分值往上涨一大截呢！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'sad',
        text: '（七十岁的老潘捏着三队那张薄纸片，脸色发沉）“树根，你河谷田肥水足，自然见着超购的现钱欢喜！可你翻翻我们三队的凭证——高坡薄田九百亩，往年闹旱还吃过返销粮、欠着农贷旧账，交完统购公粮仓底都刮得见木板了，哪来多少余粮去吃那百分之五十的超购加价？”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen_elder.png',
        mood: 'normal',
        text: '（把等级扣水复秤单也摆到桌沿）“而且收据上不光分统购超购，还得看干湿等级！一队谷子晒得透、定了一等干谷；三队远坡挑下山淋了两场阵雨，折完水又扣了队上种子化肥费，最后落到社员手里的实得，两队差出老远一截。”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        mood: 'normal',
        text: '“老潘哥急我也懂。前阵子我去公社开会，听说去年底《人民日报》登过广西武宣那边为了生产队能不能分作业组吵得热火朝天；这几天赶圩又听山外有人嘀咕，说有些穷山坳偷偷把瘦坡包给几户人去种了。咱们三队高坡有几户后生，昨儿傍晚也在坡脚问我这事能不能打听打听。”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'angry',
        text: '“桂兰，话别藏着掖着——就是我三队北坡那五户！他们说高坡离村三里半，大呼隆上坡磨蹭半个钟头，回来歇工又耗半个钟头；要是划几块瘦坡悄悄包产试试，把草除干净、肥挑上坡，兴许明年也能卖点超购谷还掉旧欠！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'normal',
        text: '（放低手中竹碗，眼神既谨慎又实在）“想多打粮还旧欠，大伙儿都理解。可眼下上面还没发新文准许包产到户呢！要是三队几户私底下各割各的、不打招呼就把耕牛和水口先占了，那队里缺劳力的人家和五保老人怎么办？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'normal',
        text: '（八十三岁的老汉磕着旱烟灰，慢悠悠开口）“同一张售粮收据，富队看着现钱笑，瘦队看着旧欠愁。去年三中全会后风向松动了，这股心思靠堵是堵不住的——账要晒透，高坡的难处也要摆到台面上，别逼得乡亲背着大队偷偷摸摸干。”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '“有成，处暑晚稻正分蘖追肥，三队高坡玉米也快熟了。收据上这两笔账一摊开，四个队的心思全动起来了——眼下上面政策口子究竟怎么开咱们还没见到正式红头文，今儿傍晚先给大伙儿表个什么准话？”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（把一队、三队两张售粮凭证并排压在青石镇纸下，目光沉稳扫过饭场）“提价是真好政策，瘦队卖不出超购谷也是真难处。咱不把收据糊涂混算，也不瞎猜上面没发的文——今儿就在老榕树下定个章程，把账理清、把高坡的话听实！”',
      },
    ],
    choices: [
      {
        id: 'v13_1980_ledger_transparent',
        label: '张榜晒透四队售粮、等级、超购与返销旧欠明细，各队先按现有政策办好作业组定额记账，静候上级新文',
        hint: '请覃德全和黄月珍把四个队的统购、超购、扣费和返销借款全部抄上大队黑板报，避免误传；允许各队按去年试点规矩完善作业组定额记工，三队私试包产暂缓并留案待秋后再议。',
        effect: {
          trustDelta: 4,
          moraleDelta: 2,
          auditRiskDelta: -3,
          setFlag: 'v13_1980_ledger_transparent',
        },
        outcomeText: '次日一早，黑板报上把统购一百二、超购一百八和各队扣费返销账写得一清二楚，原本以为“亩产凭空多两成现钱”的误会顿时消散。三队那五户社员看老账确实摊在明处，也按下私分心思，只是仍频频往公社大路望风，盼着秋后能下来准许瘦队试水的新章程。',
      },
      {
        id: 'v13_1980_support_terrace',
        label: '体恤三队高坡薄田难处，准其先划北坡几块远旱地分小组定产记酬试跑，大队从生产费垫借一批磷肥帮扶',
        hint: '不越政策线私分到户，而由大队牵头帮三队把离村最远的几块高坡旱地划成双户小作业组试行联产计酬，同时酌拨少量周转现款购肥补坡，核清返销旧账留作秋后评议底据。',
        effect: {
          cashDeltaYuan: -120,
          grainDeltaJin: 600,
          trustDelta: 3,
          moraleDelta: 4,
          politicalRiskDelta: 2,
          setFlag: 'v13_1980_support_terrace',
        },
        outcomeText: '潘寿山长舒一口浊气，连夜领着三队社员把北坡几块最远玉米地编成小作业组，垫借的磷肥一挑上坡，草锄得比往年干净了三分。一队韦树根见大队没乱平调一队现钱也没偏心，只笑着打趣“等秋收过秤看看三队能不能也卖出一担超购谷”。',
      },
      {
        id: 'v13_1980_hold_line',
        label: '严令三队打消私下包产念头，售粮凭证由大队会计室存档不另细拆张榜，免得富队瘦队攀比伤和气',
        hint: '担心把一队超购进款和三队返销旧欠并排张榜反而勾起社员分家心思，要求四个队照旧按老办法统一出工交粮，严禁私议包产或分作业组。',
        effect: {
          trustDelta: -4,
          moraleDelta: -3,
          politicalRiskDelta: -2,
          setFlag: 'v13_1980_hold_line',
        },
        outcomeText: '饭场上的喧闹冷了半截。潘寿山默不作声收起三队薄薄的回执走了，几户憋着劲想在远坡多干点活的社员一路都在叹气。账虽然没贴上墙，可赶圩传回的外地风声却在田埂间越传越快，只等入秋一场大争论彻底挑开。',
      },
    ],
  }),

  // --------------------------------------------------------------------------
  // 过渡事件 #2：(1982, 'autumn', 2) 1982年9月8日 · 白露
  // 严守红线：白露传闻，核查真相！把暴雨冲毁、无人清淤、拆渠抢水与卖配件/换保管人逐一分清；
  // 严禁引用 1982-12-04 宪法、1983 一号文件或“乡镇企业”！
  // --------------------------------------------------------------------------
  buildV13Event({
    id: 'v13_era_1982_neighbor_canal_warning',
    year: 1982,
    season: 'autumn',
    step: 2,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'day',
    dateLabel: '1982年9月8日 · 白露',
    title: '赶圩传回的石潭警钟：断水渠与贱卖机',
    speakerName: '陆桂兰',
    speakerRole: '第二生产队队长',
    portrait: '/assets/portraits/lu_guilan_elder.png',
    body: [
      '1982年白露，秋阳透亮。公社八月十日汇总传达中央一号文件与广西两项试行办法后，周边生产队实行“双包到户”的浪潮已扑面而来。晌午刚过，几个赶完乡圩的社员气喘吁吁跑回红旗大队田头，带回一则令全村心头一沉的消息——听说邻村石潭一刀切分田到户后，“把手扶拖拉机卖了，渠尾连泥水都没有”！',
      '消息像一阵秋风瞬间刮遍三千亩稻田：急着分田的社员脸色僵住，守着二队渠尾和修配间的乡亲更是炸开了锅。六十一岁的莫有成没有凭半句赶圩传闻轻易下断语，立刻喊来渠尾代表、机手和老会计，请来石潭渠尾亲戚与知情脚夫，当着田埂乡亲的面，把传闻一条条核个水落石出。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        mood: 'shocked',
        text: '（蹲在田埂边刚放下竹筐，惊得站直了身）“啥？赶圩传回来说石潭那头分了田，把手扶机卖了、渠尾连泥水都没有？前两年韦尚义还拍着胸脯夸他石潭平坝好种呢，怎么一包到户就闹成这副模样？！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        mood: 'angry',
        text: '（五十九岁的女队长手里紧攥着二队分水簿，额角急出细汗）“莫支书！要是分完田就真变成石潭那样，咱二队渠尾这三百亩晚稻正在抽穗灌浆，断了水立马颗粒无收！我刚托嫁去石潭的表嫂捎口信问清楚了，她家男人这会儿就在路口带着石潭分水簿等着呢，咱赶紧当面核问核问！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（摆手稳住七嘴八舌的社员，神色沉静）“乡亲们别先自乱阵脚！赶圩嘴传嘴，十句话里往往五句真、五句走样。咱们一查水、二查机——先问清石潭渠尾断水，究竟是今年五月汛期暴雨冲垮了渠口豁口、还是分田后无人清淤，抑或真有人拆渠抢水！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（摊开刚对过的口信纸条，眉头紧锁）“问明白了，有成！传闻算坐实一半、撤回一半——今年五月桂北几场特大暴雨，县里好几个公社一口气冲毁了百来处水利豁口，石潭上游那截土渠本就被山洪撕开两丈口子。可真正叫渠尾断水的，是他们分田前没签清淤合同，暴雨过后上游几户各补各田口、谁也不肯白出工修公共干渠，这才越淤越死，最后真有人半夜偷偷拆埂抢水！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（三十七岁的农机手也拿着打听回来的机修单接话）“手扶机那件事我也跟石潭的老机手核对过设备存根和过秤收据了！整台好拖拉机并没真被私卖掉——卖出去的是库房里两箱早年报废的旧铁配件，收款也入了大队账；只是原机手回自家包田了，机子换了个外行亲戚看管，油路没保养，这会儿趴窝在院里发不了火，赶圩人瞧见往外拉废铁就传成了‘把机子贱卖了’！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '（推了推老花镜，叹息一声）“听见没有？同一个断水、停机，查清前后才晓得不是谁天生爱拆公产，而是分田图快、合同漏了硬条款！其实管水收费、集体清淤压根不是分田以后才冒出来的事——去年报上刚登过咱们桂林阳朔绿迪水库打六六年起就按田分水按方收费，全州灌江清淤补漏后灌面从三万一增到四万四千八百亩。有规矩就有水，没规矩、没人管，再好的渠也会枯！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机与修配负责人',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        mood: 'angry',
        text: '“整机没卖却趴窝生锈，跟卖散了也差不了多少！石潭这口警钟敲得太及时了——一号文件白纸黑字写着大型农机具和水利设施由集体统一管用，可要是只挂在嘴上、不把谁保管、谁修机、柴油维修费怎么收写死，开春咱院里的家当照样要趴窝！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'sad',
        text: '“你们看石潭，田是一纸签字分下去了，可暴雨豁口没人补、机子没人养，连村里几个孤寡老人的柴米也推来推去。说到底，分田真不难，难的是田分了以后，水、机、老弱这三件事怎么办！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'normal',
        text: '“去年年底全区双包到户的生产队已经过了六成，今年十里八乡几乎全动起来了。咱红旗村迟早也要迈这道门槛，绝不能学石潭那样先一刀切分田、等明年旱季断水趴机了再对着干渠哭！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（目光缓缓扫过身旁碧波微漾的青石干渠，声音沉稳有力）“传闻查清了，警钟也听见了。趁霜降秋收大会还没开，咱们红旗大队先把石潭这堂课吃透——接下来怎么核账、怎么立护渠护机草案，今天就拿定主意！”',
      },
    ],
    choices: [
      {
        id: 'v13_1982_verify_facts',
        label: '把石潭核查实情抄上公告栏辟谣警示，立即启动全村固定财产卡片复核与水利险段普查，备齐霜降夜会实据',
        hint: '如实向全村说明石潭系暴雨豁口叠加无人清淤致断水、整机未卖但失管趴窝，既防恐慌抢分又敲响警钟；由覃德全、黄月珍、阿禾和梁福生分头核清每台机具编号与每段干渠岁修清单。',
        effect: {
          trustDelta: 4,
          moraleDelta: 3,
          canalDurabilityDelta: 3,
          auditRiskDelta: -3,
          setFlag: 'v13_1982_verify_facts',
        },
        outcomeText: '白露下午，黑板报贴出了“水因无人清淤断、机因失管失修停”的核查实情，村里一阵蠢蠢欲动想先下手分公物的躁气顿时冷了下来。老会计与阿禾扛着固定财产卡走进库房逐件核对机身号码，梁福生和陆桂兰也沿青石干渠量出了三处待补渗缝，全村上下心里有了底。',
      },
      {
        id: 'v13_1982_draft_canal_pact',
        label: '当场邀四队队长和机手起草《护渠轮水与农机统管试行约》，参照阳朔全州水账经验先立公草供各户传阅',
        hint: '不等霜降大会临阵磨枪，立刻由莫有成、陆桂兰、覃国兴和阿禾拟出按亩摊水费/清淤工、公用机耕道红线和农机折旧专账的试行草约，挨队贴出征求修改意见。',
        effect: {
          trustDelta: 3,
          moraleDelta: 4,
          canalDurabilityDelta: 4,
          fatigueDelta: 2,
          setFlag: 'v13_1982_draft_canal_pact',
        },
        outcomeText: '三页写得密密麻麻的《护渠轮水与农机统管草约》三天后便贴到了四个生产队墙头。渠尾户看得直点头，强劳力户虽对水费折工标准仍有几句讨价还价，却没人再说“分完田就各顾各不管渠”，为霜降夜会省下了大半空吵的工夫。',
      },
      {
        id: 'v13_1982_pause_split',
        label: '借石潭教训暂压本村分田议论，强调“水渠农机未稳前绝不轻言包干到户”，先抓紧眼前晚稻秋收',
        hint: '认为周边一刀切分田教训太惨，干脆在队里降温压住包干呼声，要求大家安心先把今年晚稻收割归仓，分户之事等明年上面催急了再说。',
        effect: {
          grainDeltaJin: 500,
          trustDelta: -3,
          moraleDelta: -3,
          politicalRiskDelta: 2,
          setFlag: 'v13_1982_pause_split',
        },
        outcomeText: '田埂上的喧哗一时压了下去，晚稻管护照常推进。可好些盼着一号文件落地的社员心里憋了疙瘩，私底下嘀咕“公社都传了一号文件，红旗村还要硬拖到几时”，霜降夜会的火药味反而暗暗攒得更足了。',
      },
    ],
  }),
];

// ============================================================================
// 三、V13 晒粮场夜间群众大辩论（2 场：ID 严格以 `v13_mass_` 开头）
// ============================================================================

export const V13_MASS_MEETINGS: GameEvent[] = [
  // --------------------------------------------------------------------------
  // 晒谷场夜会 #6：(1980, 'autumn', 4) 1980年10月8日 · 寒露夜
  // 严守红线：9月27日印发之75号文件已于9月28日传抵；严禁预知10月22日自治区会议，
  // 严禁引用1981广西两办法或1982一号文件！
  // --------------------------------------------------------------------------
  buildV13Event({
    id: 'v13_mass_1980_contract_pilot',
    year: 1980,
    season: 'autumn',
    step: 4,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'night',
    dateLabel: '1980年10月8日 · 寒露夜',
    title: '寒露夜会晒谷场：七十五号文件与“哪一队有条件先试”大辩论',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    body: [
      '1980年寒露之夜，秋风已带凉意。红旗大队青石板晒谷场上亮起两盏高挂的白炽灯，石坎边还支起几支松明火把。公社九月二十八日传抵的中发〔1980〕75号文件摘录压在长桌正中，旁边并排摊着三样硬家伙：一队售粮收据、三队返销与借款账、以及四队共用的全村水利灌溉图。',
      '全村四百八十户的当家男女挤满了晒谷场。今晚不是笼统表决“赞不赞成单干”，而是照着中央七十五号文件划出的政策尺子，摆开红旗村的真实家底与四队实账，当面辩清“哪一队有条件先试包产、哪几队更宜办专业承包或联产到组，以及试起来以后谁管水、谁顶病工、谁顾老人”。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（轻轻拍了拍桌上的红头抄件与三本大账）“乡亲们静一静！九月二十七日中央印发了七十五号文件，公社刚把摘录传到咱大队。文件讲得很透：长期靠返销粮、贷款、救济且群众要求的困难队，支持包产或包干到户；集体经济稳固、生产有发展的队不宜一刀切另起炉灶，可以办专业承包、联产到组。今晚咱们不吵空架，对照这三样实账，好好辩一辩咱红旗村哪一队有条件先试！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长（强劳力户代表）',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        mood: 'happy',
        text: '（举起一本画满圆圈和日期的草纸本子走近灯光）“支书，我把今秋薅过三遍草、清过两遍稗子的田块记录带来了！去年夏粮提价后，咱一队这张售粮收据大伙儿都瞧见了——同样六百亩河谷田，肯早起半个钟头的户跟磨洋工的户，一季能差出百来斤谷！不管是包到组还是包到户，咱强劳力就盼一句话：多流一份汗，实打实多拿一份谷！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'normal',
        text: '（环顾满场点头与皱眉两拨人，嗓音亮而实在）“树根哥的话只说对了一半——别以为壮劳力个个都一门心思要单干！咱们队里那对刚添了二胎的年轻夫妻，两口子都是全劳力，昨晚还在灯下愁着算账：真包到户各自单跑，双抢时屋里两个吃奶娃谁照看？倒是有几户自家劳力齐的姐妹支持联产包干，但她们只提一条硬要求：水口轮灌次序必须贴上墙，叫女人自己看得懂、认得准，别让人欺负！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长（二队渠尾代表）',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        mood: 'angry',
        text: '（伸手点住桌上那张一队售粮凭证，一句问得全场寂静）“树根，这张票子是队上卖粮的钱；我问的是明年谷子不够，担子落在哪家？！咱二队八百亩缓坡半望天，去年有两户壮汉突然打摆子躺了半个月，全靠队里调工顶上才没荒了秧田。要是一窝蜂散开到户，谁家男主人秋忙病倒了，谁去替他扶犁抢水？！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'angry',
        text: '（七十岁的老队长站起身，指着三队那本发毛边的返销借款账）“桂兰，你们河谷缓坡不敢轻动我明白，可三队九百亩高坡远田跟一队二队不是一回事！爬坡挑肥来回耗掉半条腿，大呼隆出工窝工最重！前些年旱季俺三队吃过返销、借过农贷，账上清清楚楚挂着！我不敢吹说中央点名准了咱们，可三队大伙儿真想按七十五号精神，划几片远坡先自愿试一回包产，试试能不能靠勤快把旧欠挣回来！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '（推稳老花镜，把三队返销借款账逐页翻开亮在灯光下）“寿山先莫急，咱们得把公账看准！高坡田瘦是试点线索，可不是现成资格证——账本上写着，三队六〇年代旱年确吃过返销，但这几年修起石堰后已基本保住口粮，如今挂在往来账上的是农贷旧欠与四户困难户借支。真要让三队先试，先得查明三队多数社员愿不愿意、旧欠按几年清还、队里耕牛和石堰归谁管！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'sad',
        text: '（八十三岁的老汉把旱烟杆往青石板上一磕，声音不高却压住全场）“各队算各队的余粮和旧欠，老汉我只问一句最底下的话：红旗村三十位无儿无女的五保老人，既扛不动犁也爬不上坡。往年口粮从生产队大仓里按月过秤领；要是哪一队包产包干到户了，明年他们的口粮从谁的仓里领？柴火油盐从哪笔账里出？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机与修配负责人',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        mood: 'normal',
        text: '（展开桌上那幅青蓝笔描就的全村水利灌溉图）“大伙儿再看这张灌溉图！峡谷水库下来的青石干渠串着一队、二队，连带三队下沿好几丘田。一队河谷刚能跑开手扶拖拉机，要是各家把水口各挖各的、连片田拆得七零八落，咱们二十多年冬修的石渠和机耕班全要卡死！一二四队完全可以先走专业承包、联产到组——水库农机集体统一调度，田间管护责任落到小组！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（三十五岁的农机手紧跟着接腔）“国兴哥说在点子上了！我开手扶机下田最清楚，河谷连片犁耙省一半柴油；高坡三队本来铁牛上不去，靠的是一锄一牛精耕细作。一队联产到组保机耕、三队高坡看群众意愿议试包产，两下里各有各的章法，不犯冲！”',
      },
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun_elder.png',
        mood: 'normal',
        text: '（六十岁的四队老队长抽口烟，慢条斯理开口）“我替四队山坳七百亩林坡也说两句：甘蔗、油桐、八角讲究成片育林、统一牛车赶榨期，绝不能分到户各自乱砍。我们四队拥护七十五号里写的专业承包——林坡包给熟悉山性的专业组管护，按产值定奖赔，既出活钱又护青山！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen_elder.png',
        mood: 'normal',
        text: '“不管到组还是试点到户，我这把粮仓铜锁只认白纸黑字的合同！国家公粮、下年种子、水库岁修工和三十位五保老人的口粮，哪一队试点就先签死在合同头三行，秋收过秤先留足再算超产归谁，绝不能秋后赖账！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '“乡亲们，听一圈下来心里都亮堂了吧？七十五号文件没逼咱们一窝蜂单干，也没把死路堵死。眼下全区风向刚动，县里也在看各村实效，咱红旗大队得拿出一套既合政策尺子、又对得起四个队实账的稳当法子！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'normal',
        text: '（朝黄阿满和黄月珍重重点头）“阿满伯、月珍放心！哪怕三队真准试包产，头一件事先把队里五保口粮、旧欠分期和耕牛公用写进合同，哪个敢赖五保一斤谷，我潘寿山第一个掀他桌子！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（将七十五号摘录、售粮收据、三队借账和灌溉图齐齐拢到灯心）“话已辩透，账已亮明！今夜晒谷场四百八十户在此，关于红旗大队如何落实七十五号文件、哪一队先试怎么试，请大伙儿拿定主意！”',
      },
    ],
    choices: [
      {
        id: 'mass_1980_pilot_terrace',
        label: '分类试水：三队高坡薄田核实意愿后自愿试点包产到户，一二四队推行专业承包联产到组、水利农机集体统管',
        hint: '依据七十五号区别对待精神，允许有旧欠和远坡苦处的三队经本队社员多数同意先行包产试点，并在合同中写死耕牛公管、旧欠分期与五保口粮提留；一、二、四队实行专业承包与联产到组，水口轮灌次序公开上墙。',
        effect: {
          grainDeltaJin: 900,
          trustDelta: 6,
          moraleDelta: 5,
          politicalRiskDelta: 3,
          canalDurabilityDelta: 2,
          setFlag: 'mass_1980_pilot_terrace',
        },
        outcomeText: '寒露夜的晒谷场响起一阵实在的掌声。潘寿山连夜回三队召集全队社员核账签了头一批远坡包产合同，并把五保口粮和耕牛轮班写在了头两页；一队韦树根和四队蒙庆云也趁热把河谷作业组与林坡专业承包排妥，陆桂兰亲手把透明轮灌表贴上了二队墙头。公社起初对三队试点略捏把汗，见账目合同井井有条，终也默许红旗大队先看一季实效。',
      },
      {
        id: 'mass_1980_steady_group',
        label: '稳中求进：全村暂不急包到户，四个队统一推行专业承包与联产到组，农水机具与五保托底全部集体统一调度',
        hint: '认定红旗大队整体集体经济较稳、三队尚非完全靠返销维生，全村四队统一划分联产作业组与林坡农机专业承包，定产定工超产奖励，水口次序透明公示并保留互助照护与病工顶班。',
        effect: {
          grainDeltaJin: 600,
          trustDelta: 3,
          moraleDelta: 3,
          politicalRiskDelta: -2,
          canalDurabilityDelta: 3,
          setFlag: 'mass_1980_steady_group',
        },
        outcomeText: '老弱多口户、年轻宝妈和渠尾社员纷纷松了口气，觉得联产到组既治了大呼隆磨洋工，又不至于把病工和五保老人的依靠拆散。韦树根和蒙庆云顺手把小组定额签了下去，唯有三队潘寿山看着那九百亩陡坡暗暗叹气，嘱咐队里几户心急的后生再耐心干上一季看明年风色。',
      },
      {
        id: 'mass_1980_strict_collective',
        label: '严守集体阵脚：暂不松口包产到户也不拆作业组，维持生产队统一派工核算以防人心浮动',
        hint: '担心一旦开了包产或分组口子会引得各队攀比拆散二十多年修成的水利与集体家底，决定全村继续沿用原生产队级统一派工与年终核算，待上级再有明确新指示再议。',
        effect: {
          grainDeltaJin: -500,
          trustDelta: -5,
          moraleDelta: -4,
          politicalRiskDelta: -3,
          setFlag: 'mass_1980_strict_collective',
        },
        outcomeText: '火把渐渐燃尽，晒谷场上的脚步声显得格外沉重。强劳力户和三队高坡社员揣着没用上的田块记录默默离去，连一向稳重的覃国兴也低声念叨“怕是堵不住山外的风”。秋收大忙照旧按老钟点出工，只是田埂上的吆喝声比往年疏落了不少。',
      },
    ],
  }),

  // --------------------------------------------------------------------------
  // 晒谷场夜会 #7：(1982, 'autumn', 5) 1982年10月24日 · 霜降夜
  // 严守红线：1982年1月1日一号文件与1981年10月28日广西两办法已落地；
  // 严禁提前宣读1982年12月4日宪法、1983年一号文件/厂长承包/政社分设或称“乡镇企业”；
  // 严禁把1982年底“96.3%”事后统计塞进10月人物嘴里！
  // --------------------------------------------------------------------------
  buildV13Event({
    id: 'v13_mass_1982_split_eve',
    year: 1982,
    season: 'autumn',
    step: 5,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'night',
    dateLabel: '1982年10月24日 · 霜降夜',
    title: '霜降夜会晒谷场：一号文件落地，田包到户后哪几件事还得合起来办？',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    body: [
      '1982年霜降之夜，明月清亮，桂北晚稻归仓。红旗大队公告墙上并排贴着中央一号文件《全国农村工作会议纪要》摘录与广西两项承包责任制试行办法。去年年底全区实行双包到户的生产队已超过六成，今年入秋十里八乡几乎都在拟订开春包干合同，大势已如江水东流。',
      '白炽灯下，大队木桌上整整齐齐码着四本硬账：三千亩田块连片草图、固定财产卡片与机具存根、青石干渠轮水清淤簿、以及三十位五保老人与卫生室供养底册。白露那场石潭断水停机的警钟犹在耳边，今夜四百八十户要提前把“田包到户之后哪几件事还得合起来办”一项项摸清定调，绝不稀里糊涂跨进明年春天。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（指着墙上鲜红的一号文件抄本，声音浑厚清晰）“乡亲们！今年元旦中央批转了《全国农村工作会议纪要》，去年十月广西也发了两项试行办法。双包到户是社会主义集体经济的生产责任制，土地归集体所有、不是‘土地还家’，明年开春咱红旗大队也得顺着大势落实到户。可石潭的教训摆在眼前——今晚咱们不争分不分田，咱们一笔笔定明白：田包到户后，哪几件事必须合起来办！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长（强劳力户代表）',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        mood: 'normal',
        text: '（把田块草图转给渠尾几户看，嗓门敞亮）“我头一个说田怎么分！《纪要》第四点明讲承包地尽量连片。远坡我肯走，少拿一块近田也行，千万莫图省事把一块水田切成五片碎条，连牛都调不过头！肥瘦搭配可以当众抓阄，可机耕道得留够宽，哪天轮我开水口，合同上也得写明白！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长（渠尾妇女代表）',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        mood: 'angry',
        text: '（哗啦摊开写满日期的二队轮水簿）“树根哥说到水口，我正憋着一肚子实话！昨夜我守在二队渠口直守到鸡叫，水才慢吞吞过头一道田坎！分的是田，不是叫我往后半夜挨家敲门借水！阳朔绿迪水库打六六年起就能按田分水按方收费，全州灌江清淤后灌面还多出一万多亩——咱红旗大队这二十多年修起来的青石干渠，谁守闸、尾水不到怎么办、上游岁修谁出工，开春前必须白纸黑字写死进合同！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'normal',
        text: '“我替家里拖着娃、男人外出或体弱的妇女补一条硬杠：清淤出工可以按亩算、无力出工的户可以议帮工或折水费，但绝不能因为家里一时出不了全劳力，就把照护娃娃的妇女户和五保老人自动排出水册外头去！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        mood: 'normal',
        text: '（七十二岁的老潘拍了拍旱烟管点头附和）“三队高坡也一样！今年五月县里几处暴雨冲垮百来处水利，咱三队九百亩石堰梯田靠的是大伙儿合修排水沟。田包到户后各家锄草准勤快，可大水冲塌十丈石堰，靠一户人几把锄头累死也砌不回来，跨户险段还得留队级岁修章程！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'sad',
        text: '（八十五岁的老汉颤巍巍递上那本旧领粮折，轻轻放在灯下）“田你们各人作，我不拦。我扛不动一袋谷，全村三十位五保老人也扛不动。今年二月《人民日报》刚登了咱们恭城县走访八百多户五保社员，生活供给基本兑现到九成六——听说广西不少队把互助粮款写进承包合同、由专人归集送到户，也有留供养田包给人耕的。我不求大富大贵，只问一句：上回送到屋门的是哪个？这回册上也写个人！”',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
        mood: 'normal',
        text: '（五十岁的梁春莲摸着旧红十字药箱，语气温和却字字实在）“还有村里的合作医疗室。大伙儿别一听包干到户，就以为合作医疗非散伙不可！寻常感冒开药各户现结不难，难的是春季灭蚊防疟、娃儿种痘这些公共防疫出勤怎么算酬、药柜周转本钱谁先垫。今夜也得先摸个底，别等开春断了药！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '（抱出一叠厚厚的蓝色固定财产卡片，与黄月珍并肩站到桌前）“大伙儿别光议田和水，还有二十五年攒下来的农机和作坊！可先说一句公道话：账上有台机，不等于院里停着的两台都是我们的——有一台是邻队送来修的！机身标记、折旧原值、未结借款、欠修配件，今晚先按财产卡逐件核实，千万别把账面原价当成手头现钱瞎估价！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen_elder.png',
        mood: 'normal',
        text: '（手指逐项对过器材存根与机身钢印）“没错！大队部公房、中心粮仓、水泵电机和仓库农具都在卡上编着号。《纪要》第二点、第四点清清楚楚要求大型农机集体统一管用、保护公共建筑和生产设施，反对强占私分和破坏——谁也别打趁乱低价拆卖公产的主意！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（用粗茧手指在田块草图上划出几条进田主线）“拖拉机我开得动，可拖到哪家的田头得有条够宽的机耕路！还有一笔实在账得请大伙儿算：往后农忙按亩收上来的机耕钱，是只够买柴油，还是也留一份换皮带、修齿轮？留不出大修钱，机子跑两年照样趴窝！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机与修配负责人',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        mood: 'normal',
        text: '“台钻、电焊和修配工具是谁出钱买的，账上笔笔有数！就算明年田包到户，耕犁坏了、水泵漏了、农具要打刃，全村还是少不了这摊手艺。厂房设备究竟集体统营还是另有章程，咱们先把财产卡和债务核清，留待开春社员大会堂堂正正公决！”',
      },
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun_elder.png',
        mood: 'angry',
        text: '“我再敲一句四队林坡的警钟！《纪要》第四点特意点了保护集体土地上的树木！最近山外听说有村子分地前夜有人上山偷砍油桐杉木，咱四队七百亩林坡二十多年攒下多少公积金，今晚必须立规：敢抢砍公树一棵，照价加倍赔、绝不姑息！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（望着白炽灯下密密麻麻的四百八十户面孔，眼眶微热）“大伙儿听听，这哪像散伙？这是把一大家子二十五年的硬骨头清清楚楚盘上桌面！先按各生产队原权属清点，大队管好跨队的总干渠、林木红线和公共资产账，开春下田丈量才不会乱成一锅粥！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        mood: 'normal',
        text: '“只要账本亮堂、合同公平，田包到我手上我肯出死力，该交的水费、五保粮和护渠工，我韦树根头一个按时按斤交齐！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '（拿起蘸满红墨的毛笔，郑重悬在霜降夜会决议簿上）“田界连片留机耕道、固定财产核卡保公产、干渠轮水清淤入合同、五保供养与防疫落人头——这四本硬账今夜定什么基调，关系到红旗村明年春天怎么接这最后一棒！乡亲们，咱们定规矩！”',
      },
    ],
    choices: [
      {
        id: 'mass_1982_unified_charter',
        label: '预立“统分结合”四项底约：连片搭阄留机耕道、财产卡逐件核实、轮水清淤与五保防疫全入承包合同，筹备开春签册',
        hint: '把田块尽量连片兼顾肥瘦、公用机耕道与林木禁伐红线、按亩轮灌清淤折工、三十位五保老人专人送粮和公共防疫药费全部写进预备合同样本，同时核清固定财产卡待开春大会公决厂机去留。',
        effect: {
          trustDelta: 6,
          moraleDelta: 5,
          canalDurabilityDelta: 4,
          auditRiskDelta: -4,
          setFlag: 'mass_1982_unified_charter',
        },
        outcomeText: '霜降月色下，四百八十户代表对着四项预备底约齐齐点了头。黄阿满颤巍巍摸着写有“专人送粮到户”字样的合同草样连声叫好，陆桂兰把二队轮水簿贴到了协议附页，覃德全与黄月珍也把固定财产卡逐件封箱留底。全村头一回觉得，明年开春分田不再是人心惶惶的散伙，而是有章有法的转场。',
      },
      {
        id: 'mass_1982_pragmatic_transition',
        label: '先定三件急账：田界连片规矩、轮水清淤次序与五保到户合同提前敲定，农机作坊与医疗站去留待开春盘账再议',
        hint: '优先将群众最牵挂的田块丈量原则、青石干渠轮灌清淤和五保老人供养契约定下来稳住春耕底盘；至于大型农机、社队作坊与合作医疗室怎么处置，先封存财产卡留待明年春天全体社员大会一并拍板。',
        effect: {
          trustDelta: 3,
          moraleDelta: 3,
          canalDurabilityDelta: 2,
          setFlag: 'mass_1982_pragmatic_transition',
        },
        outcomeText: '田界、水口和五保老人的心头大石总算落了地，各队社员领着合同草样三三两两散去商量起开春耕作计划。只是修配作坊和合作医疗室的前程仍悬在半空，覃国兴、阿禾与梁春莲在散场后的路灯下久久站着，心里盘算着明年春天那场最后的定盘大会。',
      },
      {
        id: 'mass_1982_full_split_rush',
        label: '顺应周边大潮拟开春全面分户包干各管各，公共提留与合办条框尽量从简，让各户放开手脚',
        hint: '觉得周边村庄大多干脆分户包干、条框太多反易扯皮，决定开春按户把耕地分清、公产作价待议、水渠与公事尽量交由邻里自行协商，不给各户提前捆上繁重提留契约。',
        effect: {
          grainDeltaJin: 400,
          trustDelta: -4,
          moraleDelta: 1,
          canalDurabilityDelta: -3,
          politicalRiskDelta: -2,
          setFlag: 'mass_1982_full_split_rush',
        },
        outcomeText: '几户性急的强劳力听说开春不捆那么多条框，连声叫好；可陆桂兰默默合上了二队轮水簿，梁春莲轻轻叹了口气，黄阿满盯着手里那本泛黄领粮折半晌没作声。霜降夜风掠过空旷的晒谷场，大伙儿都明白，开春那场封账交班只怕不会轻松。',
      },
    ],
  }),
];

// ============================================================================
// 四、1983 春 · 红旗生产大队最后一次社员群众大会专属特殊事件
// ============================================================================

/**
 * 动态生成 1983 年春（谷雨晒谷场）红旗生产大队最后一次社员群众大会特殊事件。
 *
 * 严格约束：
 * - 动态读取本局真实 `storyFlags`、`disposalAct5`、`nodes`、`machinery`、`youth`、
 *   `population`，绝不编造未建工厂/砖窑或未做过的决定；
 * - 全员老年立绘路径 + 1983 年精准人物年龄；
 * - 陈文静经历 100% 自洽（1968插队 → 1979考学进城 → 1981返乡唱山歌 → 1983调回县农机站挂职送行）；
 * - 严格守住 1983 年春年代红线（仍用公社/大队/社队企业，不提前称“乡镇企业”或“已全国撤社建乡”）；
 * - 最终表决选项 ID 严格固定为 `unified_collective` 与 `split_household`，
 *   由引擎无缝接入原 `executeAct5Cut4FinalAssembly`，保证四维结局公式 100% 零改动。
 */
export function buildFinalAssemblySpecialEvent(g: GameState): GameEvent {
  const term = getSolarTermForYearSeason(1983, 'spring', 5); // 1983年4月20日 · 谷雨
  const flags = g.storyFlags ?? {};
  const d = g.disposalAct5;
  const w = d.welfareDirectives;
  const factoryChoice = d.factoryDisposalChoice;
  const liveIndustryLevel = g.nodes?.slot_industry?.level ?? 0;
  const effectiveIndustryLevel = Math.max(
    liveIndustryLevel,
    d.soldIndustryLevel ?? (factoryChoice === 'sell_divide' && (d.distributedYuan ?? 0) > 0 ? 1 : 0),
  );
  const terraceLevel = g.nodes?.team3_terrace?.level ?? 0;
  const medicalLevel = g.nodes?.slot_medical?.level ?? 0;
  const reservoirLevel = g.nodes?.water_reservoir?.level ?? 0;
  const canalLevel = g.nodes?.water_canal?.level ?? 0;
  const liveTractors = (g.machinery?.handTractors ?? 0) + (g.machinery?.mediumTractors ?? 0);
  const effectiveHadTractors =
    liveTractors > 0 || Boolean(d.soldHadTractors) || Boolean(flags.tractors_withdrawn);
  const tractorLabel =
    (g.machinery?.mediumTractors ?? 0) > 0
      ? (g.machinery?.handTractors ?? 0) > 0
        ? '工农-12手扶拖拉机和中型拖拉机'
        : '中型轮式拖拉机'
      : '工农-12手扶拖拉机';
  const effectiveHadElectricMill = Boolean(g.machinery?.electricMill) || Boolean(d.soldHadElectricMill);
  const hadYouth = Boolean(g.youth?.arrived);
  const totalHouseholds = g.population?.totalHouseholds ?? 480;
  const fiveGuaranteeCount = g.population?.fiveGuaranteeCount ?? 30;
  const totalMu = Object.values(g.nodes ?? {}).reduce((sum, n) => sum + (n.acreageMu ?? 0), 0) || 3000;

  // --- 动态串联前序晒谷场大会与定盘记忆 ---
  const priorPathRecall = (() => {
    const parts: string[] = [];
    if (flags.mass_1980_pilot_terrace) {
      parts.push('八〇年寒露夜咱们照七十五号文件准三队高坡先试包产、余队联产到组');
    } else if (flags.mass_1980_steady_group) {
      parts.push('八〇年寒露夜咱们稳着步子先推了专业承包和联产到组');
    } else if (flags.mass_1980_strict_collective) {
      parts.push('八〇年寒露夜咱们一度守紧旧队级派工，直到后来顺着一号文件才松开口子');
    }

    if (flags.mass_1982_unified_charter) {
      parts.push('去年霜降夜大伙儿又早早预立了“统分结合”四项底约');
    } else if (flags.mass_1982_pragmatic_transition) {
      parts.push('去年霜降夜先定下了田界、轮水与五保三件急账');
    } else if (flags.mass_1982_full_split_rush) {
      parts.push('去年霜降夜不少乡亲盼着开春干脆放开手脚分户包干');
    }

    if (flags.contract_debate_consensus) {
      parts.push('今春雨水干部大会更把公产不拆散的底线辩了个清清楚楚');
    }

    if (parts.length === 0) {
      return '从七九年春风初起、八〇年读七十五号文件，到去年传阅一号文件、今春雨水开定盘会，咱们一步一个脚印走到了今天';
    }
    return parts.join('，');
  })();

  // --- 动态生成各角色贴合本局实情的 15 句对白 ---

  // Beat 1: 莫有成（62岁）开场
  const beat01MoOpen: DialogueBeat = {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记（62岁）',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    mood: 'normal',
    text: `（暖春暮光洒满青石板晒谷场，油桐白花随风轻落。六十二岁、两鬓如霜的莫有成扶着红布长桌，目光缓缓掠过${totalHouseholds}户熟悉的面孔）“乡亲们！从一九五七年白露推开合作社木门，到今天一九八三年谷雨，整整二十六个年头过去啦！${priorPathRecall}。眼下田亩丈量底册、农机作坊交接协议和暮冬三单都已当众签字画押，今天按生产大队老办法开这最后一次社员群众大会——可丑话说在前头，最后一次按旧章开大会，不等于往后红旗村有公事就没人开会！大家还有什么肺腑话、什么异议，全摊在春风里说透！”`,
  };

  // Beat 2: 覃德全（80岁）四册底账交班
  const factoryLedgerPhrase =
    effectiveIndustryLevel === 0
      ? '在册农具机具与债权债务交接总账'
      : factoryChoice === 'sell_divide'
        ? '农机作坊清债折价与分款交接总账'
        : factoryChoice === 'contract_director'
          ? '集体作坊承包合同与折旧押金交接总账'
          : '农机与社队工厂统管联营交接总账';

  const beat02Dequan: DialogueBeat = {
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计（80岁）',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    mood: 'normal',
    text: `（八十岁的老会计捧着四册系着棉线的牛皮纸卷宗，戴稳老花镜一册册摆到红布桌上）“大伙儿亲眼验一验：第一册《${totalMu}亩田亩承包底册》，第二册《${factoryLedgerPhrase}》，第三册《暮冬三单签批合卷》，第四册《一九八三年群众大会异议簿》！五七年建社起咱就是两千六百块现钱、八十头耕牛起步，二十六年七本账收付试算平衡，今天画完这最后一道双红封线，账上不留一分冤债——哪户对哪条有不同意见，我照样一笔不落抄进异议簿封存！”`,
  };

  // Beat 3: 黄月珍（64岁）粮仓铜钥匙与实件核验
  const beat03Yuezhen: DialogueBeat = {
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员（64岁）',
    portrait: '/assets/portraits/huang_yuezhen_elder.png',
    mood: 'normal',
    text: `（六十四岁的黄月珍摘下腰间磨得发亮的铜钥匙串，轻轻放在固定财产卡旁）“这串铜钥匙在我腰上叮当响了二十六年。早年刚打下场的湿谷含水两成四，新旧麻袋分开扣皮，同号两联秤单从没差过半斤。包干到户后，各家秋收谷子挑回自家仓，大队中心仓往后只收国家公粮和留足集体的提留，仓库存粮和在册公物我都逐件对过钢印，交得清清白白！”`,
  };

  // Beat 4: 韦树根（65岁）一队强劳力户代表
  const beat04Shugen: DialogueBeat = {
    speakerName: '韦树根',
    speakerRole: '第一生产队队长 · 强劳力户代表（65岁）',
    portrait: '/assets/portraits/wei_shugen_elder.png',
    mood: 'normal',
    text: `（六十五岁的韦树根从晒坪东头站起，古铜脸上皱纹深刻却目光明亮）“莫支书，大伙儿一块流了二十六年汗，我韦树根说句敞亮话！我家壮劳力多，盼包干到户盼了好些年——交够国家的、留足集体的，剩下全是自家饭锅里的，这股干劲谁也挡不住！可经了去年石潭警钟，我也想得明白：远坡我肯走，少拿一块近田行，只要田块莫切碎得牛都调不过头、轮灌次序和公摊水费写得明明白白，我头一个认账照交！”`,
  };

  // Beat 5: 陆桂兰（60岁）二队渠尾代表，动态呼应 reservoirDredging
  const waterLineGuilan =
    w.reservoirDredging === 'water_fee'
      ? `刚签下的暮冬请示单三写明了组建管水小组、按受益田亩收水费排班轮流清淤，我这颗悬了两年的心总算落地了！只要头水、尾水和守闸人全钉死在合同里，咱二队渠尾妇女往后再不用半夜挨家敲门借水，青石干渠能接着润咱红旗村几十年！`
      : `可刚才签下的暮冬三单把常年渠工班散了、叫各户自管门前支渠，我老太婆心里实在发紧！昨夜春水过渠尾还顺畅，是因为前二十六年咱们年年冬修清淤；往后汛期泥沙一淤、上游拆埂抢水，单靠渠尾几户人家喊破嗓子谁来管？我这条异议，请老覃叔一定原话记进异议簿！`;

  const beat05Guilan: DialogueBeat = {
    speakerName: '陆桂兰',
    speakerRole: '第二生产队队长 · 渠尾代表（60岁）',
    portrait: '/assets/portraits/lu_guilan_elder.png',
    mood: w.reservoirDredging === 'water_fee' ? 'happy' : 'sad',
    text: `（六十岁的陆桂兰手里仍捏着那本卷了边的二队轮水簿）“田包到各家种，我双手赞成！${waterLineGuilan}”`,
  };

  // Beat 6: 潘寿山（73岁）三队高坡老队长，动态呼应 1980试点 & terraceLevel
  const terraceOrigin = flags.mass_1980_pilot_terrace
    ? '八〇年寒露夜大伙儿准我们三队高坡先试包产，这两年远坡草锄得干干净净，几户还把陈年借款还清了，这说明包干真能长出庄稼人的心气！'
    : '咱三队九百亩高坡远田爬上去空手都喘气，包干到户后各家照料自家坡地，肯定比从前大呼隆精细得多！';
  const terraceStoneNote =
    terraceLevel >= 2
      ? '可这八九阶青石堰梯田是咱们一冬天一冬天撬石头垒起来的，一场山洪冲垮二十丈石堰，靠一户人家几把锄头累死也砌不回去——高坡排水沟和险段石堰，往后还是得搭伙共修！'
      : '只是高坡薄土怕山洪冲刷，单户种田勤快归勤快，遇到暴雨塌坎滑坡，邻里搭把手互助修埂的老交情千万不能断！';

  const beat06Shoushan: DialogueBeat = {
    speakerName: '潘寿山',
    speakerRole: '第三生产队老队长（73岁）',
    portrait: '/assets/portraits/pan_shoushan_elder.png',
    mood: 'normal',
    text: `（七十三岁满头银发的潘寿山稳稳站起，腰杆依旧挺得笔直）“${terraceOrigin}${terraceStoneNote}”`,
  };

  // Beat 7: 蒙庆云（63岁）四队林坡老队长
  const beat07Qingyun: DialogueBeat = {
    speakerName: '蒙庆云',
    speakerRole: '第四生产队老队长（63岁）',
    portrait: '/assets/portraits/meng_qingyun_elder.png',
    mood: 'normal',
    text: `（六十三岁的蒙庆云遥指东边苍翠山坳）“咱四队七百亩林坡上的甘蔗、油桐、八角，二十六年替全大队攒下了多少公积金现款，老会计账上笔笔有数！如今分包到户也好、联营护林也好，我只叮嘱大伙儿一句：树是二十年才成材的活家底，砍甘蔗要抢榨期联运，山上的油桐松竹可千万护严实，别让分包变了滥砍乱伐！”`,
  };

  // Beat 8: 莫秀英（56岁）妇女队长，动态呼应 effectiveHadElectricMill & factoryChoice
  const xiuyingMillText =
    effectiveHadElectricMill && factoryChoice !== 'sell_divide'
      ? '全村一百五十个姐妹当年熬到半夜推石磨，好不容易盼来这座电碾磨房才腾出手带娃认字、下田挣满工！眼下电碾没拆散，大伙儿把排班收费章程立公道，女人们才不用重新跌回石磨盘边受苦！'
      : factoryChoice === 'sell_divide' && effectiveHadElectricMill
        ? '刚才第二刀把机具磨房折卖分款签了字，已分的账咱不翻；可姐妹们往后农忙又要下田又要照娃又要舂米，我还是得替全村妇女讨个准话——轮渠、帮工和以后大伙儿凑份修公用碾房这些公事，能不能留下个合议的好规矩？'
        : '田可以各家包着种，可农忙时村里带娃的妇女要下田、要推米、还要守渠尾放水。轮水次序、农忙换工和妇女在村里议事的份儿，千万别因为分了户就让咱姐妹没处说话！';

  const beat08Xiuying: DialogueBeat = {
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长（56岁）',
    portrait: '/assets/portraits/mo_xiuying_elder.png',
    mood: effectiveHadElectricMill && factoryChoice !== 'sell_divide' ? 'normal' : 'sad',
    text: `（五十六岁的莫秀英站在前排女社员中间，声音清亮而恳切）“${xiuyingMillText}”`,
  };

  // Beat 9: 黄阿满（86岁）老贫农/五保老人代表，动态呼应 fiveGuarantee
  const amanText =
    w.fiveGuarantee === 'household_levy'
      ? `田你们各人作，我不拦！我八十六岁扛不动一袋谷，全村${fiveGuaranteeCount}位无儿无女的五保老人也扛不动。刚才支书在暮冬第一单上落印，把按户摊派供养粮和专人送米到户写进了每家的承包附约——上回挑米进院的是哪个，这回册上真给咱写清了人名！老汉我熬过五七年、熬过六〇年，今儿能眼睁睁看着乡亲没丢下孤老，这辈子值啦！`
      : `田你们各人作，我不拦！可我八十六岁扛不动一袋谷，全村${fiveGuaranteeCount}位五保老人也扛不动……刚才暮冬第一单盖上了停签集体统保的红章，往后全靠乡里零星救济和邻里情分。老汉我走过六〇年大荒，那时全村匀喝一锅粥都没饿死一个孤老；今儿我只求各位年轻当家的摸着良心记着巷尾那几十扇漏风木门，冬夜有空替老人捎半斗米、抱一捆柴吧……`;

  const beat09Aman: DialogueBeat = {
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农 · 五保老人代表（86岁）',
    portrait: '/assets/portraits/huang_aman_elder.png',
    mood: w.fiveGuarantee === 'household_levy' ? 'happy' : 'sad',
    text: `（八十六岁的黄阿满拄着磨亮竹杖缓缓起身，怀里还揣着从一九五七年记到今天的旧领粮折）“${amanText}”`,
  };

  // Beat 10: 梁春莲（51岁）赤脚医生，动态呼应 medicalStation & medicalLevel
  const clinicLabel = medicalLevel >= 2 ? '合作医疗室' : '卫生员站';
  const chunlianText =
    w.medicalStation === 'private_clinic'
      ? `五七年我从县防疫站学了三个月回来，在红旗村守了二十六年药箱。刚才暮冬第二单准我接下${clinicLabel}的药柜改办个体乡村诊所，看病取药虽然改由各户现付，可那盏夜里亮着的药灯总算没熄！我当着四百八十户表个态：公共防疫打针出勤只要村里合议定下工钱，我照旧挨户跑；五保老人和困难户急病拿药，我宁可先赊账也绝不把乡亲拦在门外！`
      : `二十六年前我背着红十字药箱走进稻田送凉茶治疟疾，今天亲手擦净最后一个玻璃药瓶，把${clinicLabel}的铜钥匙交回了队部。药柜封门了、牌子摘了，我明儿也回自家承包田种地去。只求大伙儿记住——往后夜半娃娃高烧、产妇难产，别嫌山路远早点送乡卫生院；真遇上救急，我梁春莲屋里照旧常备草药纱布，敲门我就应！`;

  const beat10Chunlian: DialogueBeat = {
    speakerName: '梁春莲',
    speakerRole: '红旗大队赤脚医生（51岁）',
    portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
    mood: w.medicalStation === 'private_clinic' ? 'normal' : 'sad',
    text: `（五十一岁、双鬓已添微霜的梁春莲轻按着旧药箱搭扣，眼眶泛红却神情坚毅）“${chunlianText}”`,
  };

  // Beat 11: 覃国兴（48岁）农机/作坊骨干，严格依据 effectiveIndustryLevel & factoryChoice（绝不虚构厂房或砖窑！）
  const guoxingText = (() => {
    if (effectiveIndustryLevel === 0) {
      return `咱大队这些年把心血多花在了水库、田地和农技良种上，没来得及办起成规模的社队工厂，刚才第二刀清点的都是在册农具与公用家当。可咱搞过二十亩对比试验田、换过矮秆良种，这股讲科学、守公账的劲儿不能散——田包到户后，买良种、防虫害、修农具，谁家有难处我覃国兴照旧免费搭把手！`;
    }
    const workshopName = effectiveIndustryLevel >= 2 ? '大队农机修配厂' : '铁木农具社与作坊';
    if (factoryChoice === 'keep_collective') {
      return `大伙儿在第二刀上盖了红印，把咱们一锤一瓦攒起来的${workshopName}留归集体统一经营，我覃国兴和车间师傅们心里热乎极了！今年一号文件也明文保护社队企业——往后农忙咱们优先平价替本村代耕修具，农闲接县乡加工单，账目按季贴上晒谷场公告栏，绝不辜负四百八十户这份托付！`;
    }
    if (factoryChoice === 'contract_director') {
      return `第二刀定下把${workshopName}保留集体名义、交厂长承包经营。今年一号文件确实允许有的社队企业试办厂长承包，可也写死了企业及其积累仍归集体、绝不能叫少数人垄断！我当着全村撂句硬话：承包费按季核、设备大修押金专户存、坏件算谁的白纸黑字写清楚，全村社员随时有权查账，千万莫让大伙儿的家底变成糊涂账！`;
    }
    return `第二刀已经签字把${workshopName}和在册机具清债折价分款到户了。已分的财物绝不倒账，我也不说卖掉的机床还在；可台钻车床卖得出，咱们这帮师傅一身修农机、打铁件的手艺卖不掉！往后各家犁铧坏了、水泵卡壳了，只要村里留得出几间公用偏房，咱们照旧帮乡亲修活、带徒弟！`;
  })();

  const beat11Guoxing: DialogueBeat = {
    speakerName: '覃国兴',
    speakerRole: effectiveIndustryLevel >= 1 ? '红旗大队农机与社队作坊负责人（48岁）' : '红旗大队农技与机耕骨干（48岁）',
    portrait: '/assets/portraits/qin_guoxing_elder.png',
    mood: factoryChoice === 'keep_collective' ? 'happy' : 'normal',
    text: `（四十八岁的覃国兴搓着沾满机油与老茧的双手站起身，沉稳如山）“${guoxingText}”`,
  };

  // Beat 12: 阿禾（38岁）当年放牛娃 → 农机手，严格依据 effectiveHadTractors & factoryChoice
  const aheText = (() => {
    if (effectiveHadTractors && factoryChoice !== 'sell_divide') {
      return `一九五七年白露我才十二岁，光着脚丫在河滩放看全社八十头水牛；如今三十八岁，我开着大队的${tractorLabel}跑遍河谷！机子我开得动，拖到哪家的田头得有条留足宽度的机耕道；农忙收上来的代耕钱，除了买柴油也得按账留出一份换皮带、做保养。只要大伙儿还信得过，铁牛在红旗村就能一直突突跑下去！`;
    }
    if (effectiveHadTractors && factoryChoice === 'sell_divide') {
      return `五七年我十二岁在河滩吹笛放牛，后来跟着有成叔进夜校认字、跟着国兴哥学开手扶机，一晃三十八岁了。院里的铁牛刚按协议折卖分款，我摸着冰凉的机盖心里真不是滋味……可水牛还在、田路还在、咱一身修机接电的手艺还在，不管往后留乡修农具还是去外头跑活，我都记着是红旗村四百八十户把放牛娃供成了手艺人！`;
    }
    return `五七年我十二岁在河滩放看八十头耕牛，冬夜在煤油灯下跟老会计和农技组学认字、画电路、学修抽水机，今年都三十八岁了。田分到户以后，水闸机电还得靠人懂行维护，山谷里这二十六年传下来的互助良心，到了我们这辈人手里绝不能断！`;
  })();

  const beat12Ahe: DialogueBeat = {
    speakerName: '阿禾',
    speakerRole: '红旗大队农机与机电骨干（38岁）',
    portrait: '/assets/portraits/ahe_adult.png',
    mood: effectiveHadTractors && factoryChoice !== 'sell_divide' ? 'happy' : 'normal',
    text: `（三十八岁的阿禾眼里闪着泪光，却笑得黝黑结实）“${aheText}”`,
  };

  // Beat 13: 陈文静（35岁，严格自洽履历）或本地农中青年代表（当 !hadYouth）
  const beat13Youth: DialogueBeat = hadYouth
    ? {
        speakerName: '陈文静',
        speakerRole: '原下乡知青 · 县农机技术站挂职干部（35岁）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'normal',
        text: (() => {
          const craftCommitment =
            effectiveIndustryLevel >= 1 && factoryChoice === 'keep_collective'
              ? '看着红旗村留住了社队作坊和机耕班，我打心眼里替山里的年轻人高兴！往后每逢月底，我照旧骑车翻山回来帮厂里校图纸、带本地后生学车床和复式记账，让山坳娃在家门口就能凭手艺吃饭！'
              : effectiveIndustryLevel >= 1 && factoryChoice === 'contract_director'
                ? '厂子改由厂长承包后，账目核查和技术更新更离不得年轻人。只要乡亲们用得着，我在县农机站照旧帮红旗村引订单、带徒弟，也盼着承包章程把学徒工钱与公开核账守牢！'
                : effectiveIndustryLevel >= 1 && factoryChoice === 'sell_divide'
                  ? '哪怕作坊机具已经按协议折价分清，这些年在村小和农中学会认字、算账、看图纸的几十个后生都在村里！我在县农机站挂职，往后照旧帮红旗村的年轻人牵线学修机、学农技——山外的路越走越宽，红旗村的书声和手艺永远不断！'
                  : '哪怕村里没来得及办起大厂房，这些年在村小和农中学会认字、算账、看图纸的几十个后生都在村里！我在县农机站挂职，往后照旧帮红旗村的年轻人牵线学修机、学农技——山外的路越走越宽，红旗村的书声和手艺永远不断！';
          return `（三十五岁的陈文静背着那只熟悉的旧帆布包，站在晒谷场老榕树下眼眶微润）“有成叔、阿满伯、莫大姐！六八年冬天我背着一本算术书走进红旗村，七九年承蒙大队支持考学进城深造，前年霜降还特意赶回来跟大家重唱了莲花山歌；今年毕业后我主动申请调回县农机技术站挂职，今天就是专程翻山回来，送红旗生产大队最后一程的！${craftCommitment}”`;
        })(),
      }
    : {
        speakerName: '红旗农中青年代表',
        speakerRole: '本村回乡高中毕业生与记工员',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: (() => {
          const localFuture =
            effectiveIndustryLevel >= 1 && factoryChoice === 'keep_collective'
              ? '大队留住了社队作坊和机耕班，我们这批识得字、会画图的后生不用急着背井离乡，在家门口就能跟着国兴叔、阿禾哥学真本事！'
              : '田包到户后各家吃饱饭不愁了，可几亩山地拴不住我们这代识字青年。只求村里不管怎么分，把村校书声留住、把水渠和公账留清，叫我们出门闯荡心里也有个稳当老家！';
          return `（十几名在扫盲夜校和村校里读过书的本地青年并肩站起身）“各位叔伯婶娘！五七年全村识字的还不到一成，全靠老一辈咬牙办夜校、修村校，我们才看得懂合同、算得清收据！${localFuture}”`;
        })(),
      };

  // Beat 14: 梁福生（68岁）大队长深情收束
  const fushengWaterNote =
    reservoirLevel >= 2 || canalLevel >= 2
      ? '峡谷那座青石大坝和跨沟石渠，是两千四百人肩挑背扛二十六年砌在山上的脊梁。'
      : '山塘、干渠和三千亩地里的每一条田埂，都浸着全村老少二十六年的汗水。';

  const beat14Fusheng: DialogueBeat = {
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长（68岁）',
    portrait: '/assets/portraits/liang_fusheng_elder.png',
    mood: 'normal',
    text: `（六十八岁背已微驼的梁福生大步走到莫有成身侧，粗糙的大手重重按在红布桌角）“老莫，五七年白露咱俩在堂屋喝那碗粗茶时，我才四十二、你才三十六！转眼二十六年，一个抓总守公账，一个排工下泥田，荒年熬过来了，风雨扛过来了！${fushengWaterNote}不管待会儿举手表决选哪条道，咱这辈老把式，把红旗村清清白白的底子交给四百八十户了！”`,
  };

  // Beat 15: 莫有成（62岁）终章举手表决号召（严守1983春年代红线：不提前称“乡镇企业”或“已全国撤社建乡”）
  const beat15MoClose: DialogueBeat = {
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记（62岁）',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    mood: 'normal',
    text: `（暮春斜阳把晒谷场上四百八十户老中青三代人的影子拉得很长，高音喇叭在微风里静静垂着。莫有成双手端起那四册封妥的底账，嗓音微哑却清亮如钟）“乡亲们！今年中央一号文件下来了，去年底新宪法也写明了村民委员会，往后公社和大队迟早要有步骤地实行政社分设。渠是各队一道挖的，田是各队一道耕的；今儿咱们先把头水、尾水、机厂和五保那担谷的去向当众验明，连同每一句赞成与异议一字不落锁进档案箱！现在，请红旗生产大队四百八十户社员——为咱们红旗村往后的路，举手表决！”`,
  };

  const dialogueBeats: DialogueBeat[] = [
    beat01MoOpen,
    beat02Dequan,
    beat03Yuezhen,
    beat04Shugen,
    beat05Guilan,
    beat06Shoushan,
    beat07Qingyun,
    beat08Xiuying,
    beat09Aman,
    beat10Chunlian,
    beat11Guoxing,
    beat12Ahe,
    beat13Youth,
    beat14Fusheng,
    beat15MoClose,
  ];

  // --- 2 个最终表决选项（ID 严格固定为 `unified_collective` 与 `split_household`） ---
  const soldFactory = factoryChoice === 'sell_divide';

  const choices: EventChoice[] = [
    {
      id: 'unified_collective',
      label: soldFactory
        ? '统分结合：已分财物不倒账，留下的水路公事合议统管'
        : '统分结合：土地包干到户，水利、农机与社队工厂继续统管联营',
      hint: soldFactory
        ? '各户自主耕种承包田，已按清册变卖分讫的财物绝不翻旧账；青石干渠岁修、公用机耕道、五保核验与日后合添的公用设施，由全村另立公开章程民主统管。'
        : '尊重各户精耕细作的自主经营积极性，同时以公开账目、按季复核与明文合同，保住集体水利、农机代耕与既有社队作坊的公共命脉。',
      effect: {},
      outcomeText: soldFactory
        ? '四百八十户在晚风与油桐花影中缓缓举起粗糙的手臂——已分的账清清楚楚不倒算，留下的青石渠水、公用机耕道与合议守望的乡规被大伙儿郑重留了下来。'
        : '老榕树下举起一片粗糙而坚定的手臂——三千亩良田包给了各家精耕，红旗村二十六年攒下的渠水、铁牛与厂房灯火被全村留在了公开公账里。',
    },
    {
      id: 'split_household',
      label: '全面分户自主：耕地包干到户，社队事务按前议清册交割完结',
      hint: '解除集体统一派工与经营束缚，按前三份签批清册完成田亩、机具财物与公共事务交割封卷，少数户异议照录异议簿归档，各户自主谋生。',
      effect: {},
      outcomeText:
        '表决落定，挂在老樟树上的高音喇叭缓缓停了声响。四百八十户社员各自揣着分田底册和结算单，踏着四月温暖的暮色，沿着熟悉的水渠田埂走回自家亮起灯火的灶台旁。',
    },
  ];

  const body: string[] = [
    `一九八三年四月谷雨傍晚，四月暖阳带着油桐花香洒满青石板晒谷场。大喇叭最后一次把红旗生产大队${totalHouseholds}户社员喊到老榕树下——白发老人拄杖坐在前排石阶，壮劳力、妇女与青年围满晒坪四周。`,
    `桌上整整齐齐码着二十六年集体台账的最后四册底卷：《田亩承包底册》《${factoryLedgerPhrase}》《暮冬三单签批合卷》与《一九八三年群众大会异议簿》。六十二岁的老支书莫有成与一路并肩走过二十六个春秋的老伙计们，迎来了最后一次举手表决。`,
  ];

  return {
    id: 'v13_final_1983_mass_assembly',
    title: '一九八三年春：红旗生产大队最后一次社员群众大会',
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'dusk',
    dateLabel: '1983年4月 · 谷雨晒谷场',
    triggerSolarTermIndex: term.index,
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    body,
    dialogueBeats,
    choices,
  };
}
