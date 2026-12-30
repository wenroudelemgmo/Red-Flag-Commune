/**
 * 《红旗公社：生产大队》（1957—1983）V12 时代风云（刘少奇、邓小平起伏与时代日常）、
 * 1976 晒谷场追悼大会深度剧情、原有六大温暖节日扩写及新增两场时代节庆
 *
 * 史料遵循 `docs/v12_history_research_dossier.md` 三只钟原则（文件形成、消息入村、社员当场可知）：
 * 1. V12_LIU_DENG_AND_ERA_EVENTS — 9 个桂北乡村视角下的时代剧情与日常事件
 * 2. V12_MOURNING_MEMORIAL_EVENT — 1976年9月18日全村晒谷场追悼大会专属多代际深度剧情
 * 3. V12_EXPANDED_FESTIVAL_BEATS — 原有 6 个温暖节日的 13–14 句烟火气扩写对白
 * 4. V12_NEW_FESTIVAL_EVENTS     — 2 个新增温暖时代节庆（1972大暑河滩甜瓜夜、1981重唱莲花山歌会）
 */

import type {
  DialogueBeat,
  EventChoice,
  EventChoiceEffect,
  FestivalType,
  FestivalVenue,
  GameEvent,
  MeetingVenue,
  Season,
  TimeOfDay,
} from '../engine/types';
import { getSolarTermForYearSeason } from './solarTerms';

type ChoiceSpec = [
  label: string,
  hint: string,
  effect: EventChoiceEffect,
  outcomeText: string,
];

interface V12EventSpec {
  dateLabel?: string;
  id: string;
  year: number;
  season: Season;
  step: number;
  category: 'politics' | 'daily' | 'festival' | 'farming';
  festivalType?: FestivalType;
  festivalVenue?: FestivalVenue;
  timeOfDay?: TimeOfDay;
  venue: MeetingVenue;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  title: string;
  body: string[];
  dialogueBeats: DialogueBeat[];
  choices: ChoiceSpec[];
}

function buildV12Event(spec: V12EventSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  const choices: EventChoice[] = spec.choices.map(([label, hint, effect, outcomeText], idx) => ({
    id: `${spec.id}_${idx}`,
    label,
    hint,
    effect,
    outcomeText,
  }));

  const event: GameEvent = {
    id: spec.id,
    dateLabel: spec.dateLabel,
    title: spec.title,
    venue: spec.venue,
    timeOfDay: spec.timeOfDay,
    festivalVenue: spec.festivalVenue,
    category: spec.category,
    triggerSolarTermIndex: term.index,
    speakerName: spec.speakerName,
    speakerRole: spec.speakerRole,
    portrait: spec.portrait,
    body: spec.body,
    dialogueBeats: spec.dialogueBeats,
    choices,
  };

  if (spec.festivalType) {
    event.festivalType = spec.festivalType;
  }

  return event;
}

// ============================================================================
// 模块一：V12_LIU_DENG_AND_ERA_EVENTS（9 个重磅时代剧情 + 日常事件）
// ============================================================================

export const V12_LIU_DENG_AND_ERA_EVENTS: GameEvent[] = [
  // -------------------- 1. (1964, 'spring', 0) 立春 [daily] --------------------
  buildV12Event({
    id: 'v12_daily_1964_pig_farm',
    year: 1964,
    season: 'spring',
    step: 0,
    category: 'daily',
    venue: 'field_meeting',
    timeOfDay: 'day',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '立春猪圈新声：“猪多肥多，肥多粮多”',
    body: [
      '一九六四年立春，桂北山谷薄雾初散，红旗大队坡脚新砌成排的石块猪圈里传出阵阵欢实的哼唧声。按照前年底再修订的《六十条》精神，大队一面办起集体养猪场喂养桂北黑花土猪，一面鼓励社员户公养私养并举，帮家里腾出一点边角饲料地种红薯藤和青菜。',
      '清早刚过，饲养员挑着刚割回的鲜绿嫩猪草迈进圈门，灶房大铁锅里咕嘟咕嘟煮着切碎的菜叶薯藤猪潲，热腾腾的草香漫出半条村道。老贫农黄阿满、妇女队长莫秀英与老会计覃德全围在圈门口，掰着指头算起了猪粪起圈积肥顶化肥、年底生猪出栏补队里现款的细账。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队年轻饲养骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '有成叔、秀英姑，快来瞧这窝刚满双月的桂北黑花猪仔！今早我挎竹篮去河滩割了两担鲜绿嫩猪草，混着红薯藤切碎下大锅煮熟，倒进石槽里抢得连尾巴都甩成风车咯！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '这排石砌新猪圈背风向阳，前天下冷雨，我叫嫂子们勤换了干稻草垫圈，圈里既干爽又能多攒好圈肥。社员们看见队里先树起样板，这几天十来户都来打听开春抓猪仔和划点零星饲料地的事呢。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '庄稼人最认“猪多肥多，肥多粮多”这句实在话！咱山里买化肥要指标又要现钞，可一头壮猪天天吃草攒下的农家圈肥，到了春耕起圈时用粪耙装进竹箕挑进稻田，既松土又保墒，比光撒冷冰冰的化肥耐劲多了！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '话先讲在头里——公养私养都好，可交肥入账绝不能靠站在圈门口瞄一眼、喊两句口号就估算工分！等到了起圈季节，每担农家肥必须挑到田头指定堆沤场过秤验干湿、开两联收条，干草多还是实粪多得分清档次。',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '我正要提这三本明白账：领了集体多少米糠和饲料地是一笔账，社员交进集体水田多少担优质圈肥是一笔账，年底肉猪养肥出栏交售给食品站换回多少现款又是另一笔账。账清了，公养不亏本、私养也不吃闷亏。',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '出栏卖猪换回的现款，队里开春修农具、买柴油和良种全指望它周转！不过妇女们白天还要下田，夜里要煮猪潲、割草，队里若能把割草和交肥工分算实，家家院里很快就能听见猪哼哼。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '就照《六十条》公养私养两条腿走路的规矩办！集体猪场专配细心饲养员保种育仔、给各队平价供猪苗；社员自家喂的猪，饲料、交肥、出栏售款三笔单据明明白白分开记，让大伙儿实打实看见甜头！',
      },
    ],
    choices: [
      [
        '立起“过秤验肥、按质计分”三联单规矩，集体猪场平价向各户供应猪仔与切草机',
        '明文写清集体猪场负责育仔供苗、社员户交售圈肥按干湿过秤发条计分，年底肉猪出栏所得归各户与对应账目分明，农忙时允许妇女错峰轮换割猪草。',
        {
          cashDeltaYuan: 65,
          grainDeltaJin: 450,
          trustDelta: 5,
          moraleDelta: 5,
          fatigueDelta: -2,
        },
        '立春过后，红旗大队石砌猪圈里的黑花土猪长得油光水滑，十余户农家也陆续从队里平价抱回了壮实猪苗。黄月珍在堆肥坪支起公秤验肥发条，社员交一担实粪记一笔明白账，开春稻田底肥比往年足了一大截，队里对年底生猪出栏添现款也更有底气了。',
      ],
      [
        '优先把精料和人力集中在集体大猪场冲刺规模，家庭散养暂按旧例各自摸索',
        '把大队匀出的糠麸精料和两名壮劳力先投到新建的集体猪场，确保大队年底能集中出一批大肥猪交售食品站换现款，社员自家养猪则不另划饲料地与专门收肥标准。',
        {
          cashDeltaYuan: 90,
          grainDeltaJin: 200,
          trustDelta: 1,
          moraleDelta: 2,
          fatigueDelta: 2,
        },
        '集体石砌猪场在精料和专人照料下很快成了规模，白花花的米糠香气引得邻队干部都来观摩，年底集中出栏确为大队换回了一笔可观现钱。只是几户想靠喂头家猪攒点年货钱的农妇见队里未配饲料地与收肥细则，心里多少觉得还欠着半截劲头。',
      ],
      [
        '把猪场余下的米糠先折价贷给弱劳力多口户养家猪，秋后凭交肥与出栏款分期还本',
        '体谅多口弱户手头紧、买不起猪仔和起步糠料，由大队集体猪场先赊一头壮猪苗和两斗粗糠，写好借款字据，待秋天交肥记工、年底肉猪出栏后再平价归还本钱。',
        {
          cashDeltaYuan: 40,
          grainDeltaJin: 350,
          trustDelta: 6,
          moraleDelta: 4,
          fatigueDelta: -1,
        },
        '消息传开，七八户原本连猪仔本钱都凑不齐的弱劳力人家眼圈一下子红了。他们挨个按手印领回欢蹦乱跳的小黑花猪，每天起早摸黑割鲜草、勤换干垫草，不仅给二队三队高坡田攒出了几十担滚烫好圈肥，腊月出栏后各家还头一回手里有了活钱。',
      ],
    ],
  }),

  // -------------------- 2. (1966, 'autumn', 5) 霜降 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1966_bombard_hq',
    year: 1966,
    season: 'autumn',
    step: 5,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'day',
    speakerName: '赵卫东',
    speakerRole: '城里回村串联青年',
    portrait: '/assets/portraits/red_guard_leader.png',
    title: '“一张大字报”的抄件与不点名的风浪',
    body: [
      '一九六六年霜降，寒露风刚掠过收割后的稻茬，队部灰砖墙下却围满了神色紧绷的社员。刚从县城和桂林串联回村的青年赵卫东，从帆布挎包里抽出一张折得起了毛边的钢笔手抄件，扬手贴在了此前公开张贴的《十六条》旁边。',
      '手抄件抬头写着《炮打司令部——我的一张大字报》，落款是八月五日。此时全国报纸并未全文刊发此文，抄件正文里一个具体人名也没有写，可城里街头却早已跟着抄件传遍了指向中央某几位领导人的耳语。队部廊下，老会计、农技员与大队干部盯着纸上“资产阶级司令部”几个字，心头骤然沉得像压了块青石。',
    ],
    dialogueBeats: [
      {
        speakerName: '赵卫东',
        speakerRole: '城里回村串联青年',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '大伙儿都凑过来看！这是八月五号毛主席在八届十一中全会上写下的《炮打司令部——我的一张大字报》手抄本！虽说报上还没登出来，可城里学校和街头全传开了，矛头对准的就是派工作组镇压群众的“资产阶级司令部”！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技骨干',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'shocked',
        text: '（凑近砖墙一行行细看，眉头拧成了川字）卫东，你且停一停！这张抄件通篇两百来字，从头到尾并没有写出刘主席还是邓总书记的姓名啊——你刚才口头上点出人名，是原文里写的，还是城里抄件的人另添上去的眉批？',
      },
      {
        speakerName: '赵卫东',
        speakerRole: '城里回村串联青年',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '城里贴满街的大字报都是这么点透的！五十多天派工作组、还有前两年搞的那些条条框框，明眼人一读就明白在指谁！你们大队前几年不也照着工作队的要求核账、定规矩吗？现在该好好查查站哪条路线了！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'shocked',
        text: '（攥紧了衣角，老花镜滑到鼻梁上）天爷啊……前两年县里派工作队进村搞“四清”，叫我把历年粮仓湿谷折干和白条逐笔对清，那是照上级公文办的正经账务！怎么城里一传手抄件，连咱乡下实打实查账的会计都悬在半空了？',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '这风吹得叫庄稼人心里直打鼓！上头高墙深院里的事咱山民哪晓得底细？可咱清清楚楚记得，六二年过后照《六十条》稳住自留地、清掉糊涂账，红旗村才算把饿肚子那口气喘匀回来啊！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '支书，如今墙上一边是正式印发的《十六条》，一边是没盖红章、出处说不清的手抄件。要是任由大伙儿顺着城里口风在村里互相猜疑戴帽，霜降这批晚稻晒场和秋收决算非乱套不可！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '大伙儿先静一静！正式见报的《十六条》明明白白写着“要文斗，不用武斗”，也写着农村要抓革命、促生产。手抄件谁写的、公开发表没有、上面没正式点谁的名，咱们基层既不妄加臆测乱添字，也不许拿道听途说的传言去株连队里踏实核账的干部和老实社员！',
      },
    ],
    choices: [
      [
        '照正式见报的《十六条》稳住晒场秩序，手抄件既不撕毁也不加批注点名、更不株连旧账人员',
        '向回村青年和社员摊明公开发表文件与私下传抄的边界：墙上的学习专栏以报纸正式刊载为准，不乱议论未公开点名的中央领导人，更不许借口风去翻老会计和四清工作队的查账旧账。',
        {
          trustDelta: 5,
          moraleDelta: 2,
          politicalRiskDelta: 1,
          movementIntensityDelta: 4,
        },
        '莫有成把《十六条》全文指给大伙儿看，语气沉稳得像河滩青石。赵卫东虽觉得村干部“跟不上城里步子”，却也挑不出半点违背《十六条》的错处；老会计覃德全松开攥出汗的算盘袋，当夜照常亮灯把霜降入仓的最后一车干谷过秤记实。',
      ],
      [
        '连夜召开支委与老贫农碰头会，把前几年查账凭证和《六十条》原件一并封存备核',
        '既不与城里回乡青年正面顶撞，也不任由流言扩散；当晚召集骨干把历年农事、工分与核账凭证核清封存，嘱咐社员遇到外头风声先听正式公报、手头秋收活计一刻不松。',
        {
          trustDelta: 4,
          moraleDelta: 1,
          politicalRiskDelta: -2,
          fatigueDelta: 2,
          movementIntensityDelta: 3,
        },
        '油灯底下，黄月珍与覃德全将几箱凭证按年份贴好封条，每一笔进出都清清楚楚写着见证人手印。虽说霜降夜风吹得人后背发凉，可大队干部们把底账托在了阳光下，社员们看见粮仓和账本安稳如初，悬着的心总算落回半截。',
      ],
      [
        '顺着风声把抄件抄上大队黑板报领读讨论，暂让老会计退到后排避避风头',
        '怕被城里来的串联青年贴上“压制大字报”的标签，干脆允许把不点名抄件全文抄上大队黑板报供晚间学习，同时劝覃德全近期少在人前露面，专在里屋核对工分底册。',
        {
          trustDelta: -2,
          moraleDelta: -3,
          politicalRiskDelta: -3,
          movementIntensityDelta: 8,
        },
        '黑板报粉笔字一落，赵卫东满意地背起书包去了邻队，可村里的气氛却一下子紧绷起来。社员们路过砖墙时都放慢脚步偷瞄那几行字，老会计覃德全默默坐在里屋算盘旁一夜没怎么说话，连晒谷场上的谈笑声也比往年冷清了不少。',
      ],
    ],
  }),

  // -------------------- 3. (1967, 'autumn', 1) 处暑 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1967_criticize_liudeng',
    year: 1967,
    season: 'autumn',
    step: 1,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'day',
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    title: '大喇叭点名批“刘邓”与“三自一包”的账',
    body: [
      '一九六七年处暑，距离八月五日《人民日报》首次公开发表《炮打司令部》全文已过去十余日，广西区内外的大字报与公社高音喇叭早已公开点名批判刘少奇、邓小平以及所谓“三自一包”“桃园经验”。',
      '骄阳底下，公社大批判专栏的抄报贴满了红旗大队砖墙，高音喇叭一遍遍回响着严厉的口号声。晚稻田埂边歇脚的社员们却听得一头雾水：大荒之后家家靠着几分自留地和《六十条》喘过气，前几年工作队进村核清仓账也是照公文来的，怎么转眼之间，这些救命的实在办法全被捆成一个黑标签拿来狠批？',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '老莫，八月五号《人民日报》已经全文登出《炮打司令部》了！今年打年初南宁街头的标语到如今全区广播，公社要求各大队立刻办批判专栏，把刘少奇、邓小平那套所谓“三自一包”和河北“桃园经验”批深批透！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'shocked',
        text: '（蹲在田坎上猛抽一口旱烟，憋得满脸通红）陆书记，咱庄稼汉识字少，我就敢问一句实在话——啥叫“三自一包”？六一年大荒饿得眼冒金星那阵，上面发《六十条》让社员种三分自留地填肚子、养几只鸡换盐巴，那是救了三队老小命的呀，咋如今就成了罪名？',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'sad',
        text: '大喇叭里还天天批河北抚宁那个“桃园经验”，骂当年工作队搞四清打击一大片。可咱村那回查仓账、退赔糊涂工分，明明把几笔白条对清了呀！二队好几个记工员听完广播，这几天手都抖得不敢碰工分簿了！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '就是这话！“桃园经验”是河北工作队搞社教的范例，跟咱桂北山沟里按《六十条》发口粮、晒干谷入仓挨得着吗？要是把正经管自留地、清糊涂账全扣上“刘邓黑路线”的帽子，往后这粮仓钥匙谁敢拿？',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '（声音沙哑，默默摘下老花镜）大伙儿别嚷了……上面大报把“自留地、自由市场、自负盈亏、包产到户”捆一块儿叫“三自一包”来批，那是上头的政治运动定性。咱小小生产队辩不清大报社论，只怕下面有人趁机借题发挥，真把社员手里那点菜园子一刀砍干净！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '老天爷保佑，自留地里种的青菜红薯可是老人孩子每日添碗的活命菜！高音喇叭震得人脑仁疼，支书，你快拿个准主意，这批判栏要怎么写，各家的菜地和账本到底还能不能保住？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '（目光扫过墙上的抄报和满脸惶惑的乡亲）陆书记，公社要的读报学习和大批判专栏，大队照公开发表的报纸原文组织，绝不缺席；但有一条我莫有成得把丑话说在前头——上级没有下红头文件宣布没收《六十条》划定的合法自留地，也没有说查清仓账算犯法，红旗大队绝不趁运动胡乱收地、更不许借批判整死咱村的老会计和庄稼人！',
      },
    ],
    choices: [
      [
        '按见报原文出齐批判栏应付公社检查，同时明文稳住合法自留地界线与财会人员',
        '由支委严格照《人民日报》公开措辞办好墙报与晚间读报，绝不自行加码扣帽；私下向四个生产队和老会计托底，只要不耽误集体晚稻田活，各户合法自留地一寸不动、旧核账单据概不翻算。',
        {
          trustDelta: 5,
          moraleDelta: 3,
          politicalRiskDelta: 2,
          movementIntensityDelta: 4,
        },
        '公社检查员来村里扫了一眼字迹工整的大批判专栏，点了点头没挑毛病。陆明德离开时意味深长地拍了拍莫有成的肩膀，没再提收自留地的事。当天傍晚，潘寿山和乡亲们扛着锄头照常给屋前菜园浇水，覃德全也在灯下稳稳守住了七本明白账。',
      ],
      [
        '在田头读报会上细细把“集体主业”与“少量家庭菜地”讲清，既表态支持集体又护住社员口菜',
        '趁处暑田头歇晌召开简短读报会，把集体晚稻追肥除草摆在首位以示大方向坚定，同时公开讲明各户房前屋后种菜喂鸡属于政策允许的补充，消除乡亲们的满心恐慌。',
        {
          trustDelta: 4,
          moraleDelta: 4,
          grainDeltaJin: 200,
          politicalRiskDelta: 1,
          movementIntensityDelta: 2,
        },
        '大喇叭的声浪虽还响彻山谷，可田埂上的议论声渐渐踏实下来。社员们听懂了支书护着大家过日子的苦心，不仅没因风浪荒了晚稻追肥除草，反而把一队二队的田埂修得越发齐整，连几户差点吓得拔掉红薯藤的人家也把锄头稳稳放回了屋檐下。',
      ],
      [
        '紧跟公社风声召开全村批判会，暂时收回各队边角零星开荒地以避政治风头',
        '担心风头正盛时被邻队抓把柄说成包庇“三自一包”，决定按公社最严口径办一场热火朝天的全村批判会，并宣布暂将各队山边零星开荒菜地统一归队管理。',
        {
          trustDelta: -4,
          moraleDelta: -5,
          politicalRiskDelta: -4,
          movementIntensityDelta: 10,
        },
        '批判会口号喊得震天响，公社简报很快表扬红旗大队“立场鲜明、紧跟形势”。可散会后山谷里静得发冷，几户靠山边零星红薯地贴补孩子的弱户嫂子红着眼眶默默拔掉了嫩藤，晚稻田里干活的脚步明显比前几天沉重了许多。',
      ],
    ],
  }),

  // -------------------- 4. (1969, 'autumn', 5) 霜降夜 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1969_deng_down_liu_fate',
    year: 1969,
    season: 'autumn',
    step: 5,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '陆老兵',
    speakerRole: '红旗大队退伍老兵',
    portrait: '/assets/portraits/pan_shoushan.png',
    title: '霜降夜话：开除公报与下放江西的邓老总',
    body: [
      '一九六九年霜降深秋，寒雾漫进桂北河谷。大队部油灯拨得豆大，桌角压着去年底扩大的八届十二中全会公报旧报——上面印着撤销刘少奇党内外一切职务、永远开除党籍的冰冷铅字；而刚从镇上探亲回村的退伍老兵陆大哥，又带来一条叫满屋人久久无语的新风声：没被开除党籍的邓小平，这个月也被下放到江西新建县一家拖拉机修造厂劳动去了。',
      '窗外竹叶沙沙作响，陆老兵往灶膛里添了两根枯松柴，缓缓讲起了早年部队老政委提过的一桩陈年旧事——原来早在一九三三年江西中央苏区反所谓“罗明路线”时，邓老总就曾头一回被撤职靠边站。火光映在几张布满风霜的脸上，没人敢预言将来，只觉得这几十年的革命风云起伏莫测。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆老兵',
        speakerRole: '红旗大队退伍老兵',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '（轻轻叹了口气，盯着桌角那张去年的公报旧报）去年十二中全会公报下来，把刘少奇开除出党、撤销一切职务，当时公社连夜敲锣游行；这几天我进镇探望旧战友，又听见风声说邓小平这个月下放到江西新建县的拖拉机修造厂干钳工劳动去了……',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'shocked',
        text: '下放到县里的拖拉机修造厂做工？可我记得去年全会公报里，并没有像开除刘少奇那样开除邓小平的党籍啊……同样在六六、六七年挨了猛批，怎么两人的处分和落脚处竟隔着这么远？',
      },
      {
        speakerName: '陆老兵',
        speakerRole: '红旗大队退伍老兵',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '这我就想起当年在部队听江西老首长摆过的旧龙门阵咯。早在一九三三年中央苏区批所谓“罗明路线”那会儿，邓小平就受过一回大牵连——先是撤了会昌中心县委的职务调去省委当宣传部长，五月又再被撤职，背了个党内最后严重警告！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'shocked',
        text: '还有这桩早年旧闻？那后来怎么又领着千军万马打过淮海、渡过长江的？',
      },
      {
        speakerName: '陆老兵',
        speakerRole: '红旗大队退伍老兵',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '那时候也没什么一张纸的“平反令”，是毛主席和总政叫他先到红军总政治部干具体活，八月编起《红星》报，三四年底当了中央秘书长，到三五年一月遵义会议才重新挑起大梁。算上如今下放江西厂里劳动，这已是他革命半生第二回跌进低谷啦……',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '（指节敲了敲桌面，声音压得很低）哎……公报上白纸黑字定的处分，咱小老百姓不敢妄议是非，可前几年乡下连带着批判邓子恢老前辈的农业旧账、又批刘邓，好些糊涂人连姓氏名字都分不清就乱扣帽。两位从战争年代走过来的老领导，一个开除党籍不知近况，一个六十五岁去厂里锉铁块，真教人唏嘘。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（磕掉烟灰）大江大河走弯路，哪段没有暗礁急浪哟！今夜这话关起门在油灯底下叹一声也就罢了，千万别往外瞎传给文静这些娃惹祸。咱桂北山谷里的人，管不了北京城的风雷，只管把粮仓锁严、把水渠砌牢！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '阿满伯说得透彻。这灯下的旧闻，听过记在心里，绝不拿到大庭广众下去嚼舌头。世事起伏谁也看不穿十年后的光景，可有一桩理儿什么时候都不会变——不管台上风往哪边吹，亏了社员口粮、坏了良心的事，红旗大队一桩也不干！',
      },
    ],
    choices: [
      [
        '熄灯前叮嘱众人守口如瓶，把这份对世事起伏的警醒化作护好村档与实干修渠的定力',
        '向陆老兵和知青郑重交底：夜话止于这间土屋，不添油加醋外传以免引火烧身；同时借老革命起落沉浮的教训，嘱咐干部们做事留底账、待人留余地，切莫趁风头落井下石。',
        {
          trustDelta: 5,
          moraleDelta: 2,
          politicalRiskDelta: -2,
          fatigueDelta: -1,
        },
        '火塘里的松柴慢慢化成一盆暖红余烬。陈文静和几个年轻干部听着老兵讲完苏区旧事，眼里少了许多盲目狂热，多了几分深沉的思量。此后大队里凡遇外头刮来严厉风声，大伙儿都学会了先稳住脚跟、守好良心，再不轻易跟着墙头草乱伤乡邻。',
      ],
      [
        '请老会计和保管员悄悄留存全队历年公文与处分原件底本，免得日后是非无凭可查',
        '联想到这几年风向屡屡反转，莫有成低声嘱咐覃德全与黄月珍把大队每一份工分册、人员处理单和上级来函都原样归档锁箱，不篡改不销毁，留待历史和后人检验。',
        {
          trustDelta: 4,
          moraleDelta: 1,
          auditRiskDelta: -4,
          politicalRiskDelta: 1,
        },
        '覃德全戴上老花镜点点头，取来防潮油纸把大队历年凭证和来往文书一一包妥，锁进了中心粮仓最干燥的铁皮箱底层。夜深人静时，陆老兵拍了拍莫有成的肩背低声说，不管将来世道怎么变，手里握着实打实的原账和清白底子，睡梦才踏实。',
      ],
    ],
  }),

  // -------------------- 5. (1976, 'spring', 1) 雨水 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1976_criticize_deng_third_fall',
    year: 1976,
    season: 'spring',
    step: 1,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'day',
    speakerName: '覃国兴',
    speakerRole: '红旗大队农机修配厂负责人',
    portrait: '/assets/portraits/qin_guoxing_activist.png',
    title: '雨水风向骤转：从七三年整顿到“反击右倾翻案风”',
    body: [
      '一九七六年雨水，桂北细雨连绵。乡亲们还没忘了这三年的转机——一九七三年三月恢复邓小平党的组织生活与国务院副总理职务，年底又参加中央和军委工作；去年他主持日常整顿铁路、工业和科教秩序，连桂北公社的化肥车皮和农机配件都顺畅了不少，红旗大队修配厂也趁势立起了考工定额和领料签字规矩。',
      '谁料打去年底起风云陡然逆转，今春雨水刚到，“批邓、反击右倾翻案风”的声浪铺天盖地涌进了山谷。大喇叭和公社学习简报一夜之间调转枪口，指责抓生产纪律是“唯生产力论”、严管配件考勤是“管卡压”与“右倾回潮”，把正攥着维修记录本的干部和青年全都震懵了。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '老莫、国兴，公社刚转下来学习材料——眼下全国都在“反击右倾翻案风”，批判那个不肯改悔的走资派去年搞的所谓“全面整顿”和“三项指示为纲”！你们修配厂去年刚挂上墙的考工罚则和定额表，上面检查组看了直皱眉头，说有“唯生产力论”和“管卡压”的苗头！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机修配厂负责人',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'angry',
        text: '（啪地把沾着机油的维修记录本拍在桌上）陆书记，您评评这个理！七三年邓副总理恢复工作、七五年抓铁路和工厂整顿以前，咱们买个手扶拖拉机喷油嘴等半年都发不出货，厂里领零件不签名丢得乱七八糟！去年立了领料簿、定死检修质量，春耕机子一台没趴窝，怎么转眼就成了“右倾回潮”？',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'sad',
        text: '就是啊！前天修脱粒机齿轮，我按去年的规程叫学徒先量好间隙再试车，隔壁队来串门的学习积极分子就在门口酸溜溜地说我搞“专家治厂”“管卡压”。要是不讲技术规程，齿轮咬崩了伤着人算谁的？',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '不止修配厂呢！这两天连农中办学和农技站都绕不开路线帽子。去年刚把数学、农艺育种和病虫害防治记录拾掇得井井有条，外头又在批“智育第一”，逼着把好好的实验田记录改成大批判体会……叫学生下田实践我赞成，可不记防虫数据、不学真本事，虫子难道听得懂批判稿吗？',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（看着窗外越下越密的春雨，重重叹气）七三年刚见点亮光，七五年刚顺过一口气，谁料到才过个年风向就掉转一百八十度！好在眼下公报也还没宣布把人一棍子打死，咱基层可千万不能跟着瞎折腾，把好不容易理顺的修配厂和春耕纪律自个儿拆散架了！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '我琢磨着，墙上那些写着“罚款”“扣工”的硬牌子先收进抽屉，免得检查组进来当现成靶子；可领配件的出入库账本、机子检修的验收签字，改叫“爱护集体财产互助簿”，实打实的纪律一点不能丢！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '德全叔的法子老到！陆书记，学习会我们按公社要求照开，绝不顶撞上面；可修配厂的机油账、配件签收单和农中防虫记录本，那是保红旗村三千亩春耕命根子的东西，换个平实名头照旧一本不落记下去！',
      },
    ],
    choices: [
      [
        '摘下惹眼的考工硬牌子，把领料与检修纪律改名为“互助爱机公约”暗中全套保留',
        '照覃德全的稳妥办法，把墙上容易招来“管卡压”指责的条文收起，换上朴实贴合集体口吻的操作记录簿，同时由支书亲自向修配厂和农中骨干撑腰，实实在在的检修标准分毫不降。',
        {
          trustDelta: 5,
          moraleDelta: 4,
          politicalRiskDelta: 1,
          fatigueDelta: 1,
        },
        '修配厂墙上撤下了刺眼的奖惩条文，换上了红漆木牌“群策群力爱护铁牛操作簿”，检查组再来翻看时果然没抓到任何把柄。暗地里，覃国兴与阿禾依旧严丝合缝地验收每一个齿轮和喷油嘴，陈文静的农中实验记录本也在油灯下工工整整续写到了惊蛰。',
      ],
      [
        '据理在公社汇报会上摆出去年修配厂少坏机、多打粮的实账，顶住压力保住原规程',
        '带着修配厂去年全年零事故、春耕多抢出七天农时的实测数字去跟陆明德据理力争，说明规章制度是全体机手举手表决通过的，并非脱离群众的“管卡压”。',
        {
          trustDelta: 6,
          moraleDelta: 5,
          politicalRiskDelta: 4,
          cashDeltaYuan: 30,
        },
        '陆明德盯着那叠密密麻麻摁着机手手印的实测账单，沉默了好半晌，终究压低声音叮嘱莫有成“嘴上口号要跟紧，厂里的真规矩别声张”。红旗大队修配厂成了全公社少有的没散架的车间，开春连邻队坏了的抽水机都悄悄拉来请阿禾修。',
      ],
      [
        '暂缓修配厂严格考工与农中测验，按公社步调抽出半周时间补齐大批判学习笔记',
        '顾及今春“反击右倾翻案风”势头极猛，决定暂缓执行容易挨批的定额考勤和课业测验，安排机手和教员先安心把公社要求的学习批判记录补全交差。',
        {
          trustDelta: -2,
          moraleDelta: -4,
          politicalRiskDelta: -3,
          cashDeltaYuan: -35,
        },
        '大批判学习笔记整整齐齐交上了公社，红旗大队躲过了风口浪尖的批评。可不过半月，修配间就丢了两把扳手、一台脱粒机因没按规程复检烧坏了轴承，阿禾蹲在车间门口搓着满手油泥直叹气，大伙儿都盼着这股怪风早些刮过去。',
      ],
    ],
  }),

  // -------------------- 6. (1976, 'spring', 5) 谷雨 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1976_april_resolution',
    year: 1976,
    season: 'spring',
    step: 5,
    category: 'politics',
    venue: 'field_meeting',
    timeOfDay: 'day',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_1966.png',
    title: '谷雨公报：撤销一切职务，保留党籍',
    body: [
      '一九七六年谷雨，桂北水田水光潋滟，正值早稻移栽最紧要的时节。前些日子四月七日中央政治局作出决议，撤销邓小平党内外一切职务、保留党籍，以观后效。高音喇叭里浑厚而肃杀的广播声一遍遍掠过青峰与秧田。',
      '水田里没有欢呼，也没有喧哗。满身泥点的老农黄阿满、退伍老兵陆大哥、知青陈文静和年轻机手阿禾停下了一瞬手里的青秧，望向老樟树顶上的铁皮喇叭。想起三〇年代苏区那回、六九年江西那回，如今已是第三回跌进谷底——大伙儿彼此对望一眼，默默弯下腰，把手里翠绿的早稻秧一兜兜插进了泥水深处。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'sad',
        text: '（站在田埂上，等老樟树上的高音喇叭播完四月七日政治局决议，才缓缓开口）大伙儿都听清了……公社刚通知完，决议撤销邓小平党内外一切职务，保留党籍，以观后效。这阵子外头还要组织表态集会，咱们先把公报精神听到心里。',
      },
      {
        speakerName: '陆老兵',
        speakerRole: '红旗大队退伍老兵',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '（手里攥着一把湿漉漉的早稻秧，嗓音沉得像压了铅）三十年代江西苏区反“罗明路线”那是头一回，六九年下放江西新建拖拉机厂是第二回，如今七六年谷雨……这已是整整第三回被撤下来了。可你听清那最后四个字没有——“保留党籍”。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（七十九岁的老汉弯腰把一兜青秧按稳在泥里）唉……开年先走了周总理，清明京城又闹了一场大风波，转眼谷雨连去年领着整顿的那位也撤了职。咱活了快八十岁，头一回觉得这春天的风怎么刮得人心里发空哟！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '（低头理齐手里秧苗，声音轻得只有近旁听见）去年好不容易看见工厂、学校和农科站重新讲起规矩和实事求是，大伙儿都以为苦日子要透亮了……没想到春雨还没下透，一切又像一夜倒回从前。',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（抹了一把额头的汗与泥点）撤职是北京城里的大事，咱山里人拧不动天上的云。可去年修好那两台抽水机、把三队水渠补牢，实打实多收的谷子进了乡亲肚皮——这些好法子错不了，我心里认这本真账！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '阿禾说得有骨气！大伙儿别在田埂上愣着叹气了，谷雨插秧差一天，早稻收成就差一成！外头天塌下来有高个子顶着，咱四百八十户两千多张嘴，得先把这一丘丘绿秧插齐插稳！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '支书，公社催着各队报拥护决议的简报和集会人数呢。咱们是把正在插秧的全队人抽上去晒谷场走个形式，还是趁晌午歇脚在田头简短表个态，下午接着抢插完这三百亩水田？',
      },
    ],
    choices: [
      [
        '趁晌午田头歇脚简短宣读公报完成表态，全大队寸步不离水田抢插谷雨早稻秧',
        '由莫有成和梁福生在田头大榕树下简短宣读两项公报并由骨干签写拥护简报交公社，不把两千名社员从齐膝泥水里拉去晒坪空喊口号，守住今年最金贵的谷雨农时。',
        {
          grainDeltaJin: 400,
          trustDelta: 5,
          moraleDelta: 3,
          politicalRiskDelta: 0,
        },
        '晌午大榕树下，社员们擦干泥脚端着凉茶静静听完公报，支委把简报送去公社后便各自扛起秧担重返水田。高音喇叭仍在山谷间回响，可一队二队波光粼粼的水田里，一行行翠绿整齐的秧苗在沉默中迅速铺满了整片河谷。',
      ],
      [
        '按公社步调在晒谷场办一场简短严肃的拥护集会，散会后干部带头下田补足缺工',
        '为免在风声最紧的关头遭公社点名，组织各队代表在晒谷场举手完成规定流程，随即由莫有成、梁福生和青年骨干带头赤脚跳进泥田赶工，把耽误的半晌抢插进度补回来。',
        {
          grainDeltaJin: 150,
          trustDelta: 2,
          moraleDelta: 1,
          fatigueDelta: 3,
          politicalRiskDelta: -3,
        },
        '晒谷场的队列站得整整齐齐，公社联络员记完人数便满意离去。散会哨一响，莫有成头一个卷起裤脚跳进一队泥田，大队干部们弓着腰一直插秧插到暮色四合，既挡住了外头的严厉风声，也没让谷雨早稻误下半分农时。',
      ],
    ],
  }),

  // -------------------- 7. (1976, 'winter', 0) 立冬傍晚 [daily] --------------------
  buildV12Event({
    id: 'v12_rumor_1976_october_whisper',
    year: 1976,
    season: 'winter',
    step: 0,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'dusk',
    speakerName: '唐货郎',
    speakerRole: '走乡串寨的赶圩货郎',
    portrait: '/assets/portraits/wei_shugen.png',
    title: '立冬茶摊低语：听说京城那一夜动了警卫队？',
    body: [
      '一九七六年立冬傍晚，夕阳把桂北村口老茶摊染得橘红。距离十月下旬全县敲锣打鼓庆祝粉碎“四人帮”已经过去了十多天，欢呼的爆竹皮还零星粘在青石板缝里。可大伙儿端着粗瓷大碗喝热茶时，村口却飘起了一阵压低嗓门的民间耳语。',
      '刚从县城圩市挑担回来的唐货郎和赶圩社员神秘兮兮地凑近知青，说起街面茶馆里私下流传的没头没尾的传闻——听说十月六号夜里北京中南海怀仁堂那边突然动了中央警卫队，连夜把江青、张春桥他们一锅端了，甚至有人顺嘴瞎嘀咕是不是上头动了警卫队搞了“政变”。茶摊另一头，莫有成和老贫农黄阿满听见了，笑着放下茶碗按住了大伙儿。',
    ],
    dialogueBeats: [
      {
        speakerName: '唐货郎',
        speakerRole: '走乡串寨的赶圩货郎',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'shocked',
        text: '（放下货郎担子，拿草帽遮着半张嘴压低声）哎哟各位，我刚从县城圩场歇脚回来！外头茶馆里都在私下咬耳朵呢——说十月六号夜里，北京怀仁堂那边突然动了中央警卫队，连夜把江青、张春桥、王洪文、姚文元四个一锅端啦！',
      },
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'shocked',
        text: '（把茶碗顿在木桌上，左右瞅了一眼）我也听跑车的老表转述了一耳朵，可传话的人连那晚几个人到底是在同一间屋里还是分头抓的都说不齐！街角还有个嘴碎的瞎嘀咕，说这么夜半动警卫队抓人，算不算上头搞了场“政变”……听得我脊背直冒凉气！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'normal',
        text: '唐师傅、蒙队长，这种路边转了七八道手的耳语可得打住！报纸和公社十月下旬正式传达的，是党中央一举粉碎王、张、江、姚反党集团篡党夺权的阴谋。隔着几千里山海，圩场茶馆里谁亲眼见着中南海的门槛了？把没影的揣测往外传，纯属给自己添乱。',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '文静说得在理！我才不管京城高墙里头那天夜里怎么下的手、谁开的门——我就认一个实在事：前两年天天逼着割自留地、批修配厂考工、夜里不让人安睡的那股邪风，总算是彻底刮断气了！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '（哈哈一笑，抬手按住唐货郎晃悠的胳膊）货郎兄弟，快喝口热姜茶润润嗓子吧！咱山沟里种田的老百姓，隔着千山万水哪看得清中南海高墙里的细情？那些真假难辨的野话听个风影就散了，别当真事拿去逢人嚼舌根！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '阿满伯活得通透！咱庄稼汉只认一条死理——报纸公报白纸黑字宣告十年折腾画了句号，大局稳稳当当、没人再半夜敲锣拉人去斗老实巴交的乡邻，往后能安生种田修渠、多打几担干谷，就是咱老百姓天大的福分！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '说得好！听正式广播，信实打实的公报，不传街巷里的胡乱猜度。来来来，立冬风凉，大伙儿把这碗热茶喝完各自回家添柴做饭——明天一早咱们趁着好晴天，高高兴兴把冬修水渠和甘蔗砍运的活排个清清爽爽！',
      },
    ],
    choices: [
      [
        '笑着劝散茶摊闲言、申明以正式公报为准，顺势招呼大伙儿聊起今年冬修和甘蔗好收成',
        '不拿上纲上线的帽子吓唬货郎和社员，只是和颜悦色点破民间耳语隔山传话多有失真，提醒莫乱传瞎猜，随手把话题引回立冬修渠、留肥和过冬口粮上。',
        {
          trustDelta: 5,
          moraleDelta: 5,
          fatigueDelta: -3,
          politicalRiskDelta: -2,
        },
        '唐货郎讪讪笑着挠了挠头，端起大碗一口气喝干了热茶，随即顺着莫有成的话头夸起今年镇上甘蔗和山货收购价稳当。暮色下的村口茶摊很快散去了那股神秘惶恐的耳语气，重新响起了庄稼人盘算冬修与过冬年货的踏实笑语。',
      ],
      [
        '提醒干部和知青近期多留心公社正式传达精神，防止村里把没影的传闻越传越走样',
        '茶摊散后把几位生产队长和知青留了片刻，再次叮嘱眼下虽已欢庆粉碎“四人帮”，但各项政策复核还在逐步推进，村里只认正式文件和广播，绝不听信也不传播街面野话。',
        {
          trustDelta: 3,
          moraleDelta: 3,
          politicalRiskDelta: -3,
        },
        '几位队长和知青深以为然，第二天出工时便把大伙儿的心思全拢回到了砍甘蔗和清淤冬修上。邻村曾有几户因跟着圩场胡猜乱传惹来公社批评，红旗大队却因为莫有成和黄阿满早早按住了闲言，整个立冬过得安稳舒心、一步未乱。',
      ],
    ],
  }),

  // -------------------- 8. (1979, 'spring', 0) 立春 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1979_rehab_deng_liu',
    year: 1979,
    season: 'spring',
    step: 0,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    title: '立春新风：三起复出与平反的盼头',
    body: [
      '一九七九年立春，寒意犹在，桂北山谷却吹进了一股二十年来少见的温润春风。自从前年七月十届三中全会邓小平第三次复出、恢复原任领导职务，历经恢复高考与真理标准大讨论，去年十二月党的十一届三中全会终于作出把工作重点转移到社会主义现代化建设上来的历史性决定，一月中旬广西区党委和县里三级干部会刚刚层层传达完毕。',
      '大队部明晃晃的白炽灯下，鬓发已斑白的莫有成把县里领回的三中全会公报与农村工作文件摊在木桌上。听说全会已开始实事求是纠正一大批历史冤假错案，老会计覃德全和当年在运动中受过委屈的乡亲们捧着茶碗，眼底终于燃起了实实在在的盼头。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（扶了扶老花镜，声音里带着掩不住的喜气）乡亲们，上个月县里刚开完三级干部会传达十一届三中全会公报！公报明明白白写着：不再天天搞政治运动折腾，从今年起全党工作重点正式转到生产建设上来，还要保护生产队自主权、提高粮食统购价！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'happy',
        text: '（一巴掌拍在膝盖上大笑）七七年夏天邓老总第三次复出出来挑大梁那会儿，我就跟老陆说过，经得起三起三落还能把话讲在实处的人，准能把咱国家领回干实事的正道！如今看这三中全会公报，真是说到了庄稼人心坎里！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技与修配负责人',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '可不是嘛！前年恢复高考、去年真理标准大讨论，再到今年提高粮食收购价、肯定自留地和集市贸易是合法补充——咱们修配厂讲定额、农技组讲良种，往后总算再不用提心吊胆怕戴“唯生产力论”的帽子咯！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'sad',
        text: '（摩挲着微微发颤的枯瘦手指，眼眶微红）支书，我刚才细细读到公报后面一段……全会平反了彭德怀、陶铸等老同志的冤案，还说凡是过去运动里整错的、冤枉的，都要实事求是复查纠正。那……当年戴在刘主席头上那顶天大的帽子，还有咱基层因为“执行刘邓路线、照工作队查账”背了十来年黑材料的老实人，往后是不是也有指望翻过身来？',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'happy',
        text: '覃老伯，一定会有那一天的！您看这步子是一步接一步往前迈的：先推倒“两个凡是”、把实践检验真理立起来，再把错案一桩桩查实改正。虽然今天报上还没登出那份最终决议，可风向已经彻底转正了，真相绝不会永远埋在纸堆里！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'happy',
        text: '是啊老会计！前十来年您夹着算盘挨过冷眼、背过黑话，咱全村四百八十户眼睛雪亮着呢！您把当年那几张旧处分纸和账目底单都收好，等县里复查组一启动，我第一个替您按手印作证！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '八十二岁还能熬到这么个立春，老汉我值咯！外头现在也开始议论怎么搞生产责任制，但步子得按公社和省里政策一步步走稳；眼下头一桩好事，就是提了粮价、放宽了副业，还让冤枉人见着了平反的亮光！',
      },
    ],
    choices: [
      [
        '在村口黑板报全文抄录三中全会利农要点，并着手整理村内历年受株连人员的复查申诉底册',
        '先把提高粮价、尊重生产队自主权与保护正当家庭副业的条文贴满宣传栏鼓舞士气；同时由莫有成牵头，替覃德全及曾因“刘邓路线”受委屈的教员和社员预先备齐原始核账证明，静待上级进一步平反部署。',
        {
          trustDelta: 6,
          moraleDelta: 6,
          literacyDelta: 1,
          politicalRiskDelta: -3,
        },
        '立春清晨的太阳照在焕然一新的黑板报上，乡亲们挤在墙根下听陈文静一句句念完提高粮价与保护副业的实惠政策，欢呼声几乎掀翻了屋檐。覃德全捧着支书亲笔签名的原始核账证明，对着东方泛白的山脊深深吐出了一口憋了十几年的浊气。',
      ],
      [
        '趁立春暖意先召开四个生产队生产恳谈会，把工作重心彻底拉回良种、修配和增产增收',
        '顺应工作重点转移的大势，在恳谈会上取消繁琐空洞的政治表态会，让各队队长和农技骨干甩开膀子商量早稻良种、甘蔗扩种与工分联系产量的试探办法，同时安慰受过委屈的老同志安心等待复查。',
        {
          grainDeltaJin: 500,
          cashDeltaYuan: 80,
          trustDelta: 5,
          moraleDelta: 5,
          fatigueDelta: -3,
        },
        '屋里的白炽灯一直亮到半夜，桌上不再是大批判稿，而是翻得起毛边的农艺册子和甘蔗账本。各队队长头一回不用顾忌被扣“唯生产力论”的帽子，吵得热火朝天却满眼是光，连老会计覃德全也重新把红木算盘打得噼啪响亮。',
      ],
    ],
  }),

  // -------------------- 9. (1981, 'autumn', 1) 处暑 [politics] --------------------
  buildV12Event({
    id: 'v12_ld_1981_liu_rehab_echo',
    year: 1981,
    season: 'autumn',
    step: 1,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'dusk',
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan_elder.png',
    title: '处暑读旧报：五中全会平反决议与当年的大字报',
    body: [
      '一九八一年处暑，桂北晚稻泛绿。去年二月二十九日，党的十一届五中全会正式通过为刘少奇同志平反的决议，撤销了一九六八年错误的审查报告和开除党籍处分，并明确凡因该案受到株连的错案一律复查平反；今年六月十一届六中全会又通过了历史决议。经过一年多逐级核对原卷、查实档案，县复查组盖着鲜红大印的平反落实通知，终于在这个处暑傍晚送到了红旗大队。',
      '大队部木桌上，并排摊开着三样隔了十几载春秋的纸页：一九六六年那张泛黄发脆的手抄《炮打司令部》、一九六七年处暑点名批“刘邓”与“桃园经验”的旧报，以及一九八〇年五中全会平反公报与县里刚发下的清退黑材料通知书。七十八岁的老会计覃德全和当年同受株连的村校老教员捧着那张薄纸，压在心头十四年的巨石终于彻底落了地。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（双手捧过那张盖着县委复查组鲜红大印的公文，郑重递到老会计手里）德全叔、还有村校吴老教员，等了一年多逐级核卷，县里正式的复查平反通知终于落到咱村啦！当年强安在你们头上所谓“紧跟刘邓黑路线、替桃园经验站台”的处分结论，今儿全部撤销、黑材料当面清退销毁！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'sad',
        text: '（满布老人斑的手微微发抖，老泪滴在通知书边缘，竟笑了出来）十四年……打六七年处暑大喇叭点名批判算起，整整十四年啊！去年二月底听广播说十一届五中全会彻底给刘少奇同志平反恢复名誉，我夜里就睡不着觉，盼着基层这桩株连账也能查清——可知道规矩是一步步核出来的，不敢催，今天总算亲手摸着这枚红印了！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '（从铁皮箱里取出两张发脆的旧纸摆在平反决议旁边）大伙儿瞧瞧这桌上摆的三张纸——一张是六六年城里青年贴上墙的不点名手抄件，一张是六七年批“三自一包”的旧报，旁边是去年五中全会恢复刘主席名誉的公报。当年多少老实人就因为按章程核一笔账、护着三分救命菜地，白白背了十几年冤屈！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（拍了拍覃德全瘦削的肩背）德全叔，不光名誉恢复了，你当年被停发记过那几个月漏算的补贴工分，公社和县里复查文件也说了要按实核补。咱们大队账房明儿就照原底簿给你一分不差算清爽！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '好哇！国家大人物平了反，咱山沟里守着一把算盘的老实会计也摘了冤帽，这才叫真正的公道落地！我活到八十四岁，亲眼看着是非颠倒过，又亲眼看着是非一点点掰回正道，往后闭眼也安心咯！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（看着桌上发黄的旧大字报抄件，轻声说道）覃叔、有成叔，我觉得这几张旧报和今天的平反通知书别全烧了——把当年错加在个人头上的黑材料按规定毁掉，把那几张旧报和五中全会公报留在大队档案柜里，让咱村娃娃长大了也晓得，实事求是四个字有多金贵！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'happy',
        text: '阿禾这话说到骨头里了！德全叔，今儿晚饭别自个儿回屋热冷粥了，大伙儿把这桩十四年大喜事往村口一传，乡亲们早就提着自家酿的糯米甜酒在晒坪外头等着向您道喜呢！',
      },
    ],
    choices: [
      [
        '当众宣读平反通知、按原账补清当年漏算补贴，并将旧报与五中全会公报一并封存入村档',
        '在大队部外坪当着全村老少念出县复查组的平反落实决定，给老会计覃德全和村校老教员彻底洗清冤屈、补发历年核实欠账，并按阿禾提议把正反两段时代的报纸一并留作历史见证。',
        {
          cashDeltaYuan: -45,
          trustDelta: 6,
          moraleDelta: 6,
          literacyDelta: 1,
          politicalRiskDelta: -4,
        },
        '暮色微凉，晒谷场边却响起了久违而长久的掌声。七十八岁的覃德全扶正圆框老花镜，朝着四百八十户乡亲深深鞠了一躬，浑浊的眼里闪着孩童般清亮的光。那夜，那只装着十四年旧报与五中全会公报的木档案箱被稳稳合上，红旗村终于真正走出了那段动荡岁月。',
      ],
      [
        '按规定当面销毁强加的黑材料、妥善补齐待遇，邀老同志与青年骨干围坐长谈记取教训',
        '尊重老人不愿过多张扬的心意，在大队部院里摆几张竹凳，当面将当年不实检查材料投入炭盆烧尽，同时让老一辈向阿禾和覃国兴细讲这些年走过的弯路，嘱咐后人永守实事求是底线。',
        {
          cashDeltaYuan: -35,
          trustDelta: 5,
          moraleDelta: 5,
          fatigueDelta: -2,
          politicalRiskDelta: -3,
        },
        '炭盆里火光一闪，那几页曾压得老会计整夜睡不着觉的荒唐指控转瞬化作灰烬。大伙儿端起莫秀英送来的温热甜米酒，对着处暑初升的星月静静坐了半宿，没有怨恨与喧嚣，只有洗净尘埃后的平静与彼此相守半生的暖意。',
      ],
    ],
  }),
];

// ============================================================================
// 模块二：V12_MOURNING_MEMORIAL_EVENT（1976年9月18日全村晒谷场追悼大会深度剧情）
// ============================================================================

export const V12_MOURNING_MEMORIAL_EVENT: GameEvent = buildV12Event({
  id: 'v12_mourning_1976_memorial',
  dateLabel: '1976年9月18日',
  year: 1976,
  season: 'autumn',
  step: 3,
  category: 'politics',
  venue: 'field_meeting',
  timeOfDay: 'day',
  speakerName: '莫有成',
  speakerRole: '红旗生产大队党支部书记',
  portrait: '/assets/portraits/mo_youcheng_1966.png',
  title: '九月十八日三时整：晒谷场上的三分钟静默',
  body: [
    '一九七六年九月十八日下午三时整，自九月九日四时发布《告全党全军全国各族人民书》及四机关《公告》下半旗停娱十日以来，桂北山谷迎来了最肃穆的一刻。全县十三万二千名干部群众分作十个会场同步收听北京追悼大会实况转播，红旗大队扩建后的晒谷场上，青石台前摆满了乡亲与村校娃娃亲手扎起的一圈素白松枝花圈，红旗低垂在半杆。',
    '除水库看闸、合作医疗值班室、牛棚守槽与照料卧床重病五保老人的留守岗位外，四百八十户男女老少臂缠黑纱、胸佩白花，在老樟树高音喇叭传来的低沉哀乐中垂首肃立三分钟。风过三千亩抽穗扬花的晚稻田，几代人在灵台前默默倾诉着各不相同却同样沉重的心声。',
  ],
  dialogueBeats: [
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng_1966.png',
      mood: 'sad',
      text: '（抬腕看准老怀表指针指向下午三时整，嗓音低沉而清晰）乡亲们，北京天安门广场追悼大会开始了，全县十三万两千乡亲正分作十个会场一道收听转播。请全体社员脱帽，向毛主席遗像、向半旗与花圈灵台，就地肃立默哀三分钟！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队社员代表（老贫农）',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'sad',
      text: '（七十九岁的老汉紧紧扶着竹拐杖，泪水顺着深深的沟壑滴在青石板上）旧社会咱穷人连片巴掌大能葬老娘的地都没有，讨饭躲壮丁熬了半辈子……是老人家领着分了田、扫了匪、让穷棒子能抬头挺胸当家作主。这三分钟我站得住，我要站得笔直送老人家最后一程！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'sad',
      text: '（眼眶红肿，轻轻牵着身旁两个低头戴白花的小丫头）解放前山里闺女连名字都不配记上族谱，夜里推磨白天受气；如今咱红旗村姐妹进了夜校识了字、下田同工同酬，娃娃都能背书包念书。大娘嫂子们这几天夜里手扎了几十个松枝白花圈，一针一线都是实打实的念想。',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'sad',
      text: '（垂首看着脚下踩了十九年的晒谷场石板，声音发紧）水库闸口留了老潘值守，牛棚留了两个细心后生照料牲口，按中央公告规定，不能中断的农水看护岗位一刻没停。可站在这儿听见哀乐一响，我这铁打的汉子心里头还是像空了一大块……',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队主管会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'sad',
      text: '（缓缓摘下圆框老花镜拭去泪雾，声音轻而重）哀痛是真的，心里发沉也是真的。这十来年外头风风雨雨一直没停过，如今开年先走了周总理，夏天走了朱老总，今儿又送走了毛主席……往后国家这盘大棋谁来掌舵、咱村这十九年攒下的水渠粮仓往哪边走，谁心里也没个底啊。',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队赤脚医生',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'sad',
      text: '（臂缠黑纱，肩上仍斜挎着那只磨白了边的红十字药箱）方才在医疗站把陈阿婆的退烧药喂妥、托徒弟守着病房我才赶上晒坪。前些年要是没有那句“把医疗卫生工作的重点放到农村去”，山沟里多少乡亲发个疟疾痢疾就只能硬扛着……无论往后怎么变，这间一块钱合作医疗室我一定替乡亲守牢！',
    },
    {
      speakerName: '陈文静',
      speakerRole: '红旗农中教员（下乡知青）',
      portrait: '/assets/portraits/chen_zhiqing_mature.png',
      mood: 'sad',
      text: '（看着站在前排的农中少年们，眼中既有悲戚也有沉思）我们这一代从红领巾、袖章一路走到桂北山谷，把最滚烫的青春都押进了这个时代。今天站在这片晒谷场上默哀，满心悲伤里又夹着说不清的茫然——明天太阳升起来，历史到底要翻开哪一页呢？',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队农机修理骨干',
      portrait: '/assets/portraits/ahe_adult.png',
      mood: 'sad',
      text: '（三十一岁的汉子红着眼圈，望向远处青石渡槽与小水电电杆）十二岁放牛那会儿我还不识自己名字，是社里夜校教会我写字、修水泵、开手扶拖拉机。不管外头将来刮什么风，红旗村田里的水不能断，修配厂的机子不能锈，老人们冬天的口粮一斤也不能少！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队社员代表（老贫农）',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'normal',
      text: '（三分钟静默礼毕，高音喇叭里传来追悼会终曲，老汉长长吐出一口气）三分钟过去了……天没塌，青山还在，田里的晚稻穗子还沉甸甸低着头等咱们去管水呢。',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'normal',
      text: '支书，照四机关公告，今夜过后九天十日的停娱悼念期就满啦。先前咱一直按规矩没搞全村停产十天，水口和庄稼都保住了；明天九月十九号起，晚稻灌浆管水和秋收清场还得加把劲跟上，不能辜负这片山谷！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'normal',
      text: '几位上了年纪的五保大娘方才哭得腿发软，我和春莲这就扶她们回屋喝口热粥歇着；青壮们听支书一句话，把悲痛收进心底，咱们稳稳当当往下过日子！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng_1966.png',
      mood: 'sad',
      text: '（深深向灵台再鞠一躬，回身面向两千余名静默的乡亲）乡亲们，礼毕！这十天咱们按规矩降半旗、停锣鼓、守哀思，没有误过一天水口管护；从明天起，收起悲泣、挺直腰杆，抓紧晚稻灌浆和秋收备仓——守住咱们十九年亲手修起来的水库、渡槽、村校、医疗室和粮仓，就是对逝者最实在的告慰！',
    },
  ],
  choices: [
    [
      '礼毕妥善护送高龄老人回屋歇息，次日有序转入晚稻灌浆管水与秋收清仓',
      '安排妇女队和赤脚医生照料伤心过度的孤寡老人，把花圈规整安放妥当；九月十九日起各生产队按原排工表平稳恢复晚稻管水和晒场修整，既全礼数又不误秋收农时。',
      {
        trustDelta: 6,
        moraleDelta: 4,
        grainDeltaJin: 300,
        politicalRiskDelta: -3,
        setPoliticalClimate: 'national_mourning',
      },
      '三分钟静默的余韵久久回荡在喀斯特峰林之间。散场后没有喧嚣，乡亲们轻手轻脚搀扶着黄阿满和五保大娘走下石阶；次日清晨，一队二队的稻田埂上重新出现了扛锄巡水的身影，沉痛却有条不紊，三千亩晚稻在秋阳下稳稳挺过了灌浆关。',
    ],
    [
      '追悼会后组织支委、老农与青年骨干在晒坪石阶短聚交心，把秋收与民生底线逐项钉牢',
      '趁大伙儿心潮激荡之际，不唱高调只讲实在话，当场把秋收过秤、水库冬修、五保冬粮和医疗站药备逐项压实到人头，让老中青三代心里都重新踏实下来。',
      {
        trustDelta: 5,
        moraleDelta: 5,
        fatigueDelta: -2,
        politicalRiskDelta: -2,
        setPoliticalClimate: 'national_mourning',
      },
      '傍晚的晒谷场安静而肃穆，灵台旁的松枝散发着微苦的清香。莫有成和老中青几代骨干围坐石阶，把水口、粮仓、村校和医疗站四件大事一件件钉死了责任人。大家心里明白，无论山外将要迎来怎样的巨变，红旗村这两千四百人的脊梁散不了。',
    ],
  ],
});

// ============================================================================
// 模块三：V12_EXPANDED_FESTIVAL_BEATS（现有 6 大温暖节日 13–14 句烟火气深度扩写）
// ============================================================================

export const V12_EXPANDED_FESTIVAL_BEATS: Record<string, DialogueBeat[]> = {
  // -------------------- 1. 1958春节·红旗高级社头一回俱乐部新春（13 句） --------------------
  v7_fest_1958_spring_festival: [
    {
      speakerName: '黄月珍',
      speakerRole: '红旗高级社粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'happy',
      text: '大伙儿快挪挪脚，蒸笼掀盖喽！今年新收的晚糯米颗颗雪白油润，我跟大嫂们守着土灶烧旺松柴蒸了足足两炷香，刚端出屋檐，这股糯米甜香就飘过河湾去了！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '社妇联主任',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '晒坪东头两大青石臼早就烫热刷净啦！两个壮小伙举着枣木槌“嘿哟嘿哟”轮着捶，我和桂兰蹲在臼边沾着山泉水翻糯米团——刚揪下来的热糍粑往炒黄豆面和红糖渣里一滚，香得连后山喜鹊都围着瓦檐打转！',
    },
    {
      speakerName: '陆桂兰',
      speakerRole: '二队（丘陵缓坡）生产队长',
      portrait: '/assets/portraits/lu_guilan.png',
      mood: 'happy',
      text: '哎哟喂，那几个光屁股小毛娃又挤到石臼边偷舔木槌上的糯米糊啦！别挤别挤，刚压平的头一簸箕留给五保爷爷奶奶，下一锅管够你们这些馋猫一人抓两块烫手的！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗高级社老会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'happy',
      text: '（拎起毛笔蘸足浓墨，笑眯眯抖开一张大红纸）我廊檐下这三十副新春对联也快写圆满咯！头一回把老祠堂前坪拾掇成红旗高级社自己的农村俱乐部，挂上红纸灯笼，全社四百八十户老少总算能热热闹闹凑一块儿迎个团圆年！',
    },
    {
      speakerName: '覃国兴',
      speakerRole: '团支部委员',
      portrait: '/assets/portraits/qin_guoxing.png',
      mood: 'happy',
      text: '覃老伯，您那副“修渠筑堰千仓满，入社同心万户春”墨汁刚干，我已经让青年团小伙子挂到俱乐部正梁上去了！大红纸糊的狮头也点好了睛，一会儿锣鼓一响就绕着晒坪舞两圈！',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '社保健卫生员',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'happy',
      text: '大伙儿乐归乐，我这个卫生员可要多叮嘱一句：热糍粑粘牙又顶饱，给五保老人和小娃送过去时记得切小块，旁边配碗热姜茶顺顺气，吃得暖烘烘还不积食！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗高级社放牛娃',
      portrait: '/assets/portraits/herdboy_xiaohe.png',
      mood: 'normal',
      text: '（背着草筐站在牛棚篱笆边，望着晒坪红灯笼直咽口水）秀英姑，这红糖黄豆面糍粑闻得我都迈不动腿……可牛棚里八十头水牛大过年还得铡干草、拌温米糠、添热饮水，我跟老牛把式实在走不开身呀。',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗高级社社主任',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '哈哈，阿禾你把草筐放下！我跟有成支书早就背地里商量妥当了——今儿腊月大寒迎年关，咱俩亲自上牛棚替你们顶一天全班！铡草拌糠、清粪垫草、提温水饮牛全归咱俩包圆，你跟老牛把式只管洗净手换件干净褂子，上晒坪抢热糍粑、看彩调去！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗高级社党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'happy',
      text: '大伙儿辛辛苦苦修渠种稻干了一整年，喂牛放牛的更是天蒙蒙亮就踩着霜起身，哪有大过年还把半大孩子和老饲养员拴在牛槽边上的理？福生，走，咱俩扛干稻草捆去，别耽误阿禾听头一段山歌！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗高级社放牛娃',
      portrait: '/assets/portraits/herdboy_xiaohe.png',
      mood: 'happy',
      text: '（眼睛一下子亮得像点着了灯，冲着两人深深鞠一躬）真的吗有成叔、福生叔！东槽第二头老黑母牛爱挑食，米糠要多拌两瓢温水才肯吃！那我去洗干净手，回来一定给两位叔带两大块最厚实的红糖糍粑！',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '三队（高坡远田）生产队长',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'happy',
      text: '哈哈哈哈！瞧那小子撒腿往晒坪跑得比山麂子还快！老饲养员也乐得胡子直翘，刚才拎起二胡调弦呢，说今晚非拉一曲拿手的《喜迎春》助兴不可！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗高级社老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '哎呀，这才是咱穷苦人自己的合作社！旧社会大年三十，长工替地主东家喂完牲口连口热米汤都捞不着，还得挨管家白眼；今儿支书和社主任亲手替放牛娃顶班，还惦记着给三十位五保老人灶头送热糍粑，这年过得暖到骨头缝里咯！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗高级社党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'happy',
      text: '（扛起一捆金黄干稻草朝晒坪挥挥手，笑着迈进牛棚）红灯笼点起来，锣鼓敲起来！大伙儿把一年的辛劳全卸在今晚，吃饱喝暖唱痛快，咱们开春好再把红旗社的稻谷种得更金亮！',
    },
  ],

  // -------------------- 2. 1958夏·河滩凉茶与八一民兵夜（13 句） --------------------
  v7_fest_1958_august_first: [
    {
      speakerName: '梁福生',
      speakerRole: '红旗高级社社主任',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '芒种刚过，桂北河谷晚风带着稻花清香，再过阵子就是连轴转的夏季双抢，八一建军节也紧跟着在后头。今晚趁夏忙前难得喘口气，民兵排在河滩宽沙洲上架起汽灯拉一场练兵汇演，顺道把退伍伤残老兵和烈属陈大娘请到最前排，全社乡亲一块敬他们碗凉茶！',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '社保健卫生员',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'happy',
      text: '两大竹壳桶清甜凉茶挑到河滩喽！里头熬了罗汉果、金银花，还拍了几把水沟边刚摘的新鲜薄荷叶！小伙子们跑完步、练完刺杀操，一人灌一大海碗，既解桂北暑气又护着肠胃不闹肚子！',
    },
    {
      speakerName: '覃国兴',
      speakerRole: '团支部委员',
      portrait: '/assets/portraits/qin_guoxing.png',
      mood: 'happy',
      text: '刚才退伍老兵陆大哥手把手教我们夜间传口令和隐蔽匍匐，那身利落劲儿比小册子上画的还带风！你瞅沙洲边上，十几个光脚娃娃排成歪歪扭扭的一队，扛着细竹竿跟在后头学敬礼，严肃得连蚊子咬脸都不肯挠！',
    },
    {
      speakerName: '陆老兵',
      speakerRole: '红旗高级社退伍老兵',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'happy',
      text: '（拍去裤腿上的沙子，笑声爽朗）哈哈，这群娃子精气神足着呢！当年咱渡江剿匪那会儿，做梦都盼着老家山谷能安安稳稳种两季稻、晚上娃娃能在河滩上吹风唱戏——今晚瞧见这一河湾灯火，咱这条受过伤的腿半点也不觉白疼！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '社妇联主任',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '陆大哥快坐竹椅上歇歇！姐妹们这几晚凑着煤油灯赶纳了两双厚实千层底布鞋，针脚密得踩碎石路都不硌脚，一双给您，一双给烈属陈大娘！还有几包红糖茶叶，全是大伙儿一点心意。',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗高级社老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'normal',
      text: '拥军优属不能光停在列队喊口号上！今早我带几个老伙计去陈大娘和陆老哥院里转了一圈：陈大娘西屋檐角漏雨的几片青瓦咱们爬梯子换好了，水缸挑得满满当当，后檐也码齐了十担干松柴！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗高级社老会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'normal',
      text: '我顺手也把优待工账本核了一遍！按社章规矩，烈军属优待工分、五保户供养和一般困难户救济，三本名册分开记、不能混为一谈。陈大娘上季漏记的那十二个优待劳动日，我刚才当场补写进总账盖了红印，秋收一斤粮也不短她的！',
    },
    {
      speakerName: '黄月珍',
      speakerRole: '红旗高级社粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'happy',
      text: '陈大娘方才听见漏瓦修妥、优待工也一笔不落补齐了，摸着新纳的千层底布鞋直抹眼泪，说自己儿子虽然牺牲在前方，可红旗社四百八十户全是她的亲儿女！',
    },
    {
      speakerName: '蒙庆云',
      speakerRole: '四队（山坳林坡）生产队长',
      portrait: '/assets/portraits/meng_qingyun.png',
      mood: 'happy',
      text: '河风正好！我跟韦树根从晒坪扛来十几领大竹席铺在沙洲干沙地上，大伙儿都别拘着，老人小孩往前排坐，后生姑娘围成圈，咱们跟民兵排来一场拉歌赛！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗高级社放牛娃',
      portrait: '/assets/portraits/herdboy_xiaohe.png',
      mood: 'happy',
      text: '国兴哥，让我吹一段竹笛给你们起调行不行？我刚才跟陆伯伯偷学了半首《解放军进行曲》，吹起来脆生生的，连河对面竹林都跟着回音呢！',
    },
    {
      speakerName: '韦树根',
      speakerRole: '一队（河谷近田）生产队长',
      portrait: '/assets/portraits/wei_shugen.png',
      mood: 'happy',
      text: '哈哈，阿禾吹笛，陆老哥领唱！一队二队的小伙子嗓门亮开来，别叫三队四队把风头全压下去咯！今晚唱畅快、喝透凉茶，再过几天双抢开镰咱们个个像小老虎！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗高级社党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'happy',
      text: '春莲，头三海碗甜凉茶先双手捧给两位退伍老兵和陈大娘！福生，今晚不念冗长稿子，把老兵的故事听足、把沙洲的拉歌唱响，散场前早点歇息，给即将压上来的双抢养足精神！',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗高级社社主任',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '得令！一、二、三——“向前向前向前！”来喽乡亲们，拍起巴掌跟着老兵一块唱，让整个桂北河谷听听咱红旗社的精气神！',
    },
  ],

  // -------------------- 3. 1961荒年春节·腊月寒夜热粥与牛棚炭火（13 句） --------------------
  v7_fest_1961_famine_spring_festival: [
    {
      speakerName: '黄月珍',
      speakerRole: '红旗大队中心粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'sad',
      text: '严霜顺着窗缝往屋里钻。今年度荒，大队仓底见了青砖，实在挤不出一块年肉和半斤米酒……我跟秀英把大伙儿秋天一点点晒干存下的红薯片、碎米和几把黑豆凑在一处，细火慢熬了两大铁锅稠腾腾的甜香热粥，还炒了两簸箕盐瓜子，好歹让娃娃们过个嘴里有热乎气的除夕。',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'normal',
      text: '支书，妇女队姐妹一早就分头把全村三十位五保老人的水缸挑满了，屋角漏风的泥墙糊了厚厚一层新稻草泥。独居的陈婆婆攥着我的手掉眼泪，说这么重的荒年，只要大伙儿还互相走动惦记着，夜里听见风声就不发慌。',
    },
    {
      speakerName: '陆桂兰',
      speakerRole: '第二生产队队长',
      portrait: '/assets/portraits/lu_guilan.png',
      mood: 'normal',
      text: '（从棉袄襟里掏出几个用草纸包着还烫手的烤红薯，悄悄塞给蹲在廊下搓手的小娃）快拿着捂捂小手再剥皮吃！咱队几户凑了半升糯米，用小石臼捣出一小盘薄薄的杂粮糯米片，虽比不得丰年大糍粑，让娃娃咬一口甜丝丝的也算见了年味。',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队卫生员站负责人',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'sad',
      text: '刚给东头牛棚老饲养员和三户弱劳力老人把完脉，熬了锅老姜红糖水给他们灌下去暖身子。老饲养员熬了一冬，夜里咳得腰都直不起来，可嘴上还硬撑着说牛棚不能没人守火防冻……',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '第三生产队队长',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'normal',
      text: '牛棚东头正冲着喀斯特山风口，今夜寒潮更重！我跟福生早就劈好两筐硬杂木炭生旺了炭盆，连夜扛去牛棚替老饲养员守通宵、轮流添干草饮温水，硬逼着老汉回屋喝两碗热红薯粥睡个整觉！',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'normal',
      text: '老饲养员被我俩连推带劝才肯走，临出门还三步一回头。哼，大队八十头耕牛是明年开春翻身的命根子，他守了一冬，这最冷的除夕夜合该由咱干部替他顶下来！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队放牛少年',
      portrait: '/assets/portraits/herdboy_xiaohe.png',
      mood: 'sad',
      text: '潘大伯、福生叔，我也提着马灯跟你们去牛棚守夜吧！大黑母牛前阵子草料紧、瘦得肋条都数得清，今夜霜这么厚，我不亲眼看着它嚼完草料、盖稳草帘子，躺被窝里也睡不着……',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'normal',
      text: '（轻轻拍落阿禾肩头的寒霜，把一碗冒着热气的红薯黑豆稠粥塞进少年手里）阿禾听话，今夜牛棚有我、福生和你潘大伯三个壮汉顶着，炭火盆烧得旺旺的，少不了大黑母牛一口温水和嫩竹叶。你才十六岁正在长骨头，乖乖把这碗稠粥喝净钻被窝睡足觉，开春犁田还指望你带着牛领头呢！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队主管会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'normal',
      text: '乡亲们听我报个实在底数：我跟月珍刚刚把公仓余粮和县里批下来的开春平价返销粮指标重新合过一遍算盘——省着细水长流、弱户按人头优先兜底，全村四百八十户咬牙撑到明年早春菜青薯熟，稳稳当当绝不断炊！',
    },
    {
      speakerName: '韦树根',
      speakerRole: '第一生产队队长',
      portrait: '/assets/portraits/wei_shugen.png',
      mood: 'normal',
      text: '听见老会计这句准话，大伙儿心口那块冰化了一半！来，我抱了几捆干松明枝在晒坪背风处生起暖火堆，家里冷的老人孩子全端着碗凑过来烤火喝粥，咱们不放鞭炮，照样热热乎乎守岁！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'normal',
      text: '乡亲们，都把腰杆挺起来！旧社会碰上这种大灾大荒，村里早家家卷着破草席背井离乡讨饭去了，冻死饿倒在路边没人收；今儿咱们碗里虽清苦，可四百八十户一户没散、热粥匀着喝、老牛没冻垮、五保孤老没人落单！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '说得真提气！大伙儿围紧松枝火堆，趁着热粥暖腹，我起个头清唱一段咱们桂北的春耕调——把这腊月最冷的一宿唱暖，把荒年的寒气顶出山谷外去！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'happy',
      text: '好！熬过今夜严霜，开春河谷就返青！福生、老潘，咱仨提着炭筐去牛棚换班；月珍、秀英照看大伙儿把锅底热粥分干净，愿咱红旗村老老少少平平安安迈进新一年！',
    },
  ],

  // -------------------- 4. 1964春节·走过荒年后的头一场山歌锣鼓（13 句） --------------------
  v7_fest_1964_spring_song: [
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队年轻饲养与放牛把式',
      portrait: '/assets/portraits/ahe_youth.png',
      mood: 'happy',
      text: '哐——哐——哐！有成叔！我把队部库房里落了整整三年灰的大铜锣抱出来，拿稻草灰擦得黄澄澄能照出人影啦！这一锤敲下去，连后山毛竹林里打盹的斑鸠都惊得满天飞咯！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '慢点敲，震得我耳根直嗡嗡响！你快往晒坪东头瞧——前阵子村校刚复课那十来个大丫头，换上浆洗得干干净净的碎花褂子，手里摇着红纸扇排成排练桂北彩调山歌呢，嗓音清亮得像刚出窝的百灵鸟！',
    },
    {
      speakerName: '陆桂兰',
      speakerRole: '第二生产队队长',
      portrait: '/assets/portraits/lu_guilan.png',
      mood: 'happy',
      text: '刚才我家二丫捧着簇新的语文课本跑过来拉着我直转圈，说两年前荒年停学在家割猪草时以为这辈子再进不了学堂门了，如今不光重回了教室，过年还能上晒坪唱彩调！我听着听着眼角直发热。',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '“哎——山歌不唱忘记多，大路不走生青草——”足足三四年没听见红旗山谷里回荡这么爽朗痛快的笑声咯！熬过那两载苦荒，如今日子缓过劲，仓里有干谷、圈里有黑花猪、丫头重新背上书包，真是苦尽甘来换了新气象！',
    },
    {
      speakerName: '蒙庆云',
      speakerRole: '第四生产队队长',
      portrait: '/assets/portraits/meng_qingyun.png',
      mood: 'happy',
      text: '四队今年甘蔗和八角收成争气，我跟乡亲们用自家土糖锅熬了两大簸箕老姜红糖块和炒花生，刚抬上晒坪就快被娃娃们围成三层圈！老人家抿一块姜糖，嗓子润了山歌才唱得起高腔！',
    },
    {
      speakerName: '罗安和',
      speakerRole: '红旗大队出纳员',
      portrait: '/assets/portraits/luo_anhe.png',
      mood: 'happy',
      text: '我铁皮钱匣子平日管得紧，可今晚大伙儿一致点头，从公益账里匀出一点零钱去镇供销社捎回来五十本红皮新作业本和削尖的中华铅笔，一会儿亲自发给村校复课的娃娃们作压岁年礼！',
    },
    {
      speakerName: '覃国兴',
      speakerRole: '红旗大队农技试验组长',
      portrait: '/assets/portraits/qin_guoxing.png',
      mood: 'happy',
      text: '不光有彩调山歌和糖块，我们青年队还偷着排了一出桂北小活报剧，演的就是去年大伙儿挑石修干渠、在二十亩对比田里用新法选稻种过公秤的趣事！一会儿请潘大伯坐头排长凳打分，瞧我们演得像不像！',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '第三生产队队长',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'happy',
      text: '（捋着胡须乐得直拍大腿）哼！只要你们这群猴小子别把老汉我编成一个光会吹胡子瞪眼、不认新法子的顽固老倔头就行！要是演得地道，今晚我自家那坛藏了三年的米酒也搬出来请大家伙儿沾沾喜气！',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队卫生员站负责人',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'happy',
      text: '（把二胡架在膝上拉出一段轻快滑音）弦早就定准喽！这几年给大伙儿看病熬药，最盼望见到的就是今天晒坪上满脸红光、精气神十足的模样！比喝十服补药都管用！',
    },
    {
      speakerName: '黄月珍',
      speakerRole: '红旗大队中心粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'happy',
      text: '今年各户灶头都飘出了久违的腊肉香和糯米香，连五保院里几位阿公阿婆也穿上新浆洗的蓝布褂子，搬着竹椅坐在火堆边磕瓜子等开锣呢！',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '阿禾敲起大铜锣，春莲拉起二胡！听着这阵声响，我浑身骨头都透着轻快——去年石堰砌起来了、坡脚新猪圈也刚落成，开春咱还能指望把电杆和水渠一步步接进咱红旗山谷！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队主管会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'happy',
      text: '哈哈，今晚我也不打算盘了！把账本合上，端碗清茶坐到阿满老哥身旁，痛痛快快听丫头们把憋了三年的桂北彩调唱个响彻青峰！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng.png',
      mood: 'happy',
      text: '挑高红灯笼，添旺松明篝火！乡亲们，苦难的日子已经甩在身后了——今晚全大队卸下担子痛痛快快唱山歌、看活报剧，养足精气神，开春咱们一起把红旗村越过越红火！',
    },
  ],

  // -------------------- 5. 1969中秋丰收夜·晒坪柚香与知青团圆（14 句） --------------------
  v7_fest_1969_mid_autumn: [
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '来来来，文静闺女，快接稳咱们四队山坳老树头批透黄熟透的大柚子！寒露风一吹，这几株早熟老树柚甜得像蜜罐子！头一回离家千百里在桂北山沟里过秋夜团圆节，可不许躲在知青屋里对着家书偷偷抹眼泪哟！',
    },
    {
      speakerName: '陈文静',
      speakerRole: '下乡知识青年',
      portrait: '/assets/portraits/chen_zhiqing.png',
      mood: 'happy',
      text: '（双手托住沉甸甸的大柚子，眼角微湿却笑得舒展）阿满伯，这只大柚子沉得像个小冬瓜！前两天收到我妈从城里寄来的家书，我确实躲在被窝里想了半宿老巷子和桂花糕……可一推开门闻见晒谷场的糍粑香和柚子清气，看见大伙儿的笑脸，心里一下子就不空落了！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '哪能让你们二十四个城里娃冷冷清清过团圆节？我跟各队嫂子晌午就捣好了三大盆翠绿喷香的艾叶糯米糍粑，还把剥下来的白厚柚皮切细丝、用红糖小火熬成了亮晶晶的柚皮糖条，甜中带点清苦回甘，快趁热抓一把尝尝！',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '第三生产队队长',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'happy',
      text: '（提着一只保温粗陶钵笑呵呵走上晒坪）别光吃甜的！我家老婆子特意炖了一大钵酸笋焖老鸭，还蒸了半笼粉糯的荔浦大芋头，专叫我端给分到三队那几个还没学会炒菜的知青娃！前阵子秋收挑谷，你们几个书生肩膀磨破皮也没喊半声苦，老汉我打心底服气！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队年轻农机骨干',
      portrait: '/assets/portraits/ahe_youth.png',
      mood: 'happy',
      text: '（举起一只镂刻着花纹、插满小细香和油灯芯的翠绿柚皮灯笼）哈哈，快看我照老辈法子削的桂北柚子灯！明月一照满地清辉，一帮小娃娃正提着我削的柚皮灯绕着晒坪捉迷藏呢，连平时最害羞的城里小周都笑得追着娃娃跑！',
    },
    {
      speakerName: '黄月珍',
      speakerRole: '红旗大队中心粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'happy',
      text: '（拉着两位站在坪边有点拘束的小知青往长木桌里头坐）小姑娘别站在外圈吹晚风，快挨着大姐坐！今年新晚稻已经稳稳晒干过秤进了仓，这碗刚剥好的水灵柚子瓣全挑的最甜那半边，快尝一瓣润润喉咙！',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队赤脚医生',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'happy',
      text: '我刚挨个摸过脉瞧过肩头，秋收忙完这一仗，好几个知青和本村后生肩膀都压红肿了。今晚我这个赤脚医生下道铁医嘱——谁也不许算工分、不许念枯燥条文，只管赏明月、分柚子、揉揉发酸的肩胛骨，听文静领头唱支城里新歌！',
    },
    {
      speakerName: '覃国兴',
      speakerRole: '红旗大队农技试验与修配组长',
      portrait: '/assets/portraits/qin_guoxing_activist.png',
      mood: 'happy',
      text: '对头！文静领头唱完城里的校园歌，咱们桂北山歌立刻接茬对上去！如今晚稻归仓，东厢房的农具修配组也刚敲锣开了张，过两天还要请懂几何制图的知青来帮咱们画水泵零件图呢！',
    },
    {
      speakerName: '陆桂兰',
      speakerRole: '第二生产队队长',
      portrait: '/assets/portraits/lu_guilan.png',
      mood: 'happy',
      text: '我替二队老乡说句掏心话：刚听说城里娃下乡那会儿，我们还犯嘀咕怕养不惯娇客；这一年一起插秧、割稻、夜校认字下来，知青们识文断字教娃算术，半夜还帮着抄工分榜，早就成了咱红旗村离不得的自家人！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队主管会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'happy',
      text: '（抿了一口米酒，望着青峰尖上的圆月微微颔首）明月几时有，把酒问青天……古人离家赏月总叹冷清，可今晚咱们四百八十户凑在一块晒谷场，老少知青同吃一盘柚子、同唱一台山歌，清风明月全沾着人情暖味！',
    },
    {
      speakerName: '陈文静',
      speakerRole: '红旗大队下乡知识青年',
      portrait: '/assets/portraits/chen_zhiqing.png',
      mood: 'happy',
      text: '（清了清嗓子，眼眸映着月光微笑起身）那我就不推辞了！我先和几位同学清唱一首《让我们荡起双桨》，唱完之后，莫大姐和阿满伯可得把最地道的那首桂北丰收山歌教给我们这群城里学生哟！',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '好嘞！唱完歌谁家还没吃饱，各队队长把本队知青领回堂屋添副碗筷喝碗热鸭汤！这山高路远的日子，大伙儿贴心护着走，就没有熬不过去的难关！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '（拍着巴掌乐呵呵起调）听见清亮歌声飘过河湾没有？文静闺女，明儿回信给你娘写明白——红旗山谷的月亮又圆又亮，乡亲们待你们比亲闺女亲儿子还亲，叫城里老娘放心宽心！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng_1966.png',
      mood: 'happy',
      text: '大伙儿搬长条凳围成个大圆圈坐齐！红旗山谷虽说峰峦重叠、离城百里，可只要乡亲和知青心往一处贴，一瓣甜柚分着吃，天南海北来的人便是一家人——今晚咱们赏透这轮山谷明月！',
    },
  ],

  // -------------------- 6. 1975春节·白炽灯下晒谷场头一回露天电影（14 句） --------------------
  v7_fest_1975_open_air_cinema: [
    {
      speakerName: '覃国兴',
      speakerRole: '红旗大队农机修配厂负责人',
      portrait: '/assets/portraits/qin_guoxing_activist.png',
      mood: 'happy',
      text: '支书！快出大门瞧晒谷场！自从咱峡谷小水电稳稳合闸通上交流电，县电影放映队听说红旗村大晒坪架起白炽灯、电压又足，专程扛着十六毫米放映机翻山进村，今晚给全村老少连放新春专场露天电影啦！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队农机与水电骨干',
      portrait: '/assets/portraits/ahe_adult.png',
      mood: 'happy',
      text: '哈哈！方才高音喇叭刚试完音报出片名，全村男女老少扛着小木凳、揣着烤红薯潮水般涌进了晒坪，连隔壁石潭大队的娃娃都打着竹火把顺着河埂跑来凑热闹！两根大青毛竹把雪白银幕绷得笔直，前三排早被抢座的小不点坐满咯！',
    },
    {
      speakerName: '黄月珍',
      speakerRole: '红旗大队中心粮仓保管员',
      portrait: '/assets/portraits/huang_yuezhen.png',
      mood: 'happy',
      text: '我刚叫两个后生从粮仓廊下抬出几条厚木长凳，厚厚垫上干稻草席给三十位五保老人搭了挡风靠背座，免得阿满伯他们大寒夜里坐久了腿脚发凉。你瞧这人山人海，比镇上过年赶圩还红火十倍！',
    },
    {
      speakerName: '梁春莲',
      speakerRole: '红旗大队赤脚医生',
      portrait: '/assets/portraits/barefoot_doctor_lian.png',
      mood: 'happy',
      text: '山谷冬夜霜露重，我跟医疗站小徒弟在晒坪背风角支起两口大铜锅，熬了满锅滚烫的老姜红糖茶！不管是咱红旗村乡亲还是翻山来看影戏的邻队老乡，冻着耳朵手脚的都来免费舀一碗暖暖胃！',
    },
    {
      speakerName: '陈文静',
      speakerRole: '红旗农中教员（下乡知青）',
      portrait: '/assets/portraits/chen_zhiqing_mature.png',
      mood: 'happy',
      text: '农中班里几个懂事的半大小子正帮放映员同志拉紧牵绳、看着电线不叫娃娃绊倒呢！一会儿电影开演，我和几个学生就坐在五保老人长凳旁边，给不识字听不清普通话的阿公阿婆轻声念字幕、讲剧情！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '（裹紧棉袄搓着通红双手，笑得连胡须都在抖）活了七十八岁，头一回在自家村口晒谷场看见会动会说话的影戏！早年听人讲影戏多神气，想看一场得摸黑翻二十里石山路去县城；今天守着咱们自己修的山塘发出来的电，就在家门口看《地道战》和《南征北战》咯！',
    },
    {
      speakerName: '潘寿山',
      speakerRole: '第三生产队队长',
      portrait: '/assets/portraits/pan_shoushan.png',
      mood: 'happy',
      text: '（抓了一大把炒香的花生递给身旁石潭大队串门来的老乡）老伙计，快抓一把垫垫嘴！刚才我还听放映队老师傅夸咱们呢——说走遍十几个山沟公社，就数红旗村这小水电电压最稳、晒坪最宽敞、热茶端得最快！',
    },
    {
      speakerName: '梁福生',
      speakerRole: '红旗生产大队大队长',
      portrait: '/assets/portraits/liang_fusheng.png',
      mood: 'happy',
      text: '（听见放映机试转发出“嗒嗒嗒”的清脆声响，眼眶微微泛热）前些年冬修，大伙儿顶着寒霜垒峡谷石堰、一肩一肩把水泥电杆抬上青峰山腰，累得直不起腰板……今晚瞧见满场娃娃仰着小脸笑成这副模样，值！受过的所有苦都太值了！',
    },
    {
      speakerName: '阿禾',
      speakerRole: '红旗大队农机与水电骨干',
      portrait: '/assets/portraits/ahe_adult.png',
      mood: 'happy',
      text: '福生叔，您还记得五七年我在河滩放牛、夜里点豆大煤油灯在扫盲班认字那会儿不？那时候做梦也想不到，十几年后咱红旗村白炽灯亮得像白天，我自个儿还能守着水电站配电盘，给全村老少送亮光看电影！',
    },
    {
      speakerName: '莫秀英',
      speakerRole: '红旗大队妇女队长',
      portrait: '/assets/portraits/mo_xiuying.png',
      mood: 'happy',
      text: '放映员同志刚才悄悄跟我交了底：咱们村电压稳得像城里礼堂，两部正片演完要是乡亲们精神头足、还没看够，他们还能顺道加映半部水田选种和农机保养的科教短片呢！',
    },
    {
      speakerName: '覃德全',
      speakerRole: '红旗生产大队主管会计',
      portrait: '/assets/portraits/qin_dequan.png',
      mood: 'happy',
      text: '哈哈，大队里今夜也安排好了轮值班：水电房小电工和两位民兵轮流值守水闸和仓库，等放完头一场咱干部去替他们换一班，让值班小伙也能赶上后半场好戏，一个都不落单！',
    },
    {
      speakerName: '陆桂兰',
      speakerRole: '第二生产队队长',
      portrait: '/assets/portraits/lu_guilan.png',
      mood: 'happy',
      text: '嘘——白炽灯慢慢暗下去啦！快叫前排站起来的娃娃坐稳小木凳，别挡住后面老人视线！哎哟，那束雪亮亮的大光柱打到白布上喽！',
    },
    {
      speakerName: '莫有成',
      speakerRole: '红旗生产大队党支部书记',
      portrait: '/assets/portraits/mo_youcheng_1966.png',
      mood: 'happy',
      text: '国兴、阿禾，水电房盯牢电压表，稳稳当当保住整场不闪屏不跳闸！今晚全大队彻底歇工，把这片亮堂堂的白炽灯和雪白银幕，留给红旗村最红火暖心的新春之夜！',
    },
    {
      speakerName: '黄阿满',
      speakerRole: '红旗大队老贫农代表',
      portrait: '/assets/portraits/huang_aman.png',
      mood: 'happy',
      text: '（银幕乐声大作，全场骤然爆出震天欢呼与掌声，老人笑得眯起眼睛）开演喽！快看银幕上动起来啦！红旗山谷真是一年比一年亮堂咯！',
    },
  ],
};

// ============================================================================
// 模块四：V12_NEW_FESTIVAL_EVENTS（2 个新增温暖时代节庆）
// ============================================================================

export const V12_NEW_FESTIVAL_EVENTS: GameEvent[] = [
  // -------------------- 1. (1972, 'summer', 5) 大暑河滩双抢庆功夜（13 句） --------------------
  buildV12Event({
    id: 'v12_fest_1972_double_rush_victory',
    year: 1972,
    season: 'summer',
    step: 5,
    category: 'festival',
    festivalType: 'august_first',
    festivalVenue: 'riverbank',
    timeOfDay: 'night',
    venue: 'field_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '大暑河滩双抢庆功夜与井水甜瓜',
    body: [
      '一九七二年大暑，连轴苦战了半个多月的桂北“双抢”终于迎来了最后收尾——三千亩早稻晒干过秤归仓，最后一丘晚稻嫩秧也在夕阳落山前稳稳插进了水田。虽然农忙后并没有什么统一放假数日的硬规矩，明早田头管水还得照常，但红旗大队决定趁这大暑清风夜，在宽阔的河滩沙洲上给熬干了一身汗的乡亲们办一场歇脚庆功纳凉夜。',
      '青石板旁，几个竹筐里盛着清晨便沉进深水井里冰透了的大甜瓜与青皮西瓜，菜刀刚一落下去便“咔嚓”脆响、清甜瓜香四溢。正当老老少少围坐沙洲吃瓜摇扇时，莫有成和梁福生却悄悄拎起玻璃马灯与铁锹，准备替连熬了几宿夜班的看水老把式去守今夜的水口。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'happy',
        text: '（一屁股坐上河滩被晚风吹凉的大青石，长舒一口气）痛快！最后一丘晚稻秧赶在太阳落峰前全插齐啦！这半个月割早稻、打谷、抢插晚秧，我这腰杆子酸得差点直不起来，今夜可算能把草帽甩一边歇口长气咯！',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'happy',
        text: '姐妹们腿肚子上的泥巴刚在浅水湾洗净，一阵河风吹过来凉丝丝的！快瞧庆云和国兴抬着什么大竹筐下来了——莫不是三队沙坡地今年头批长成的大甜瓜？',
      },
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'happy',
        text: '没错！今早天没亮我就挑了二十来只最沙甜的青皮西瓜和白沙甜瓜，用麻绳网兜坠进老井凉水里镇了整整一天！来来来，黄大姐一刀切下去，听这“咔嚓”脆响，瓜瓤红得流蜜汁，冰牙透心凉！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'happy',
        text: '排好队莫挤莫抢！先挑最嫩无籽的瓜心分给五保爷爷奶奶和光脚满滩跑的小娃娃，后生姑娘一人两大块！今年早稻湿谷抢在两场阵雨前全摊晒干透入了仓，多亏大伙儿拼着命抢出了晴天！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'happy',
        text: '（捧着一大块冰凉瓜瓤，嘴角沾了颗黑瓜籽笑出声）从前在城里过夏天吃过冰棍，可哪有像今晚这样——干完半个月双抢，光着脚踩在晚风习习的桂北河滩上，咬一口深井水冰透的甜瓜这么舒坦过瘾！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '大伙儿吃甜瓜解暑好得很，就是刚收工一身热汗的小伙子别猛啃太急免得闹肚子！我旁边还温着一桶淡淡的盐开水，配着吃最养元气！今年双抢天这么毒，全大队竟没躺倒几个中暑拉肚子的，真教我这医生松了口气！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机与畜力骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '这回咱修配组修妥的那两台柴油抽水机和脚踏脱粒机可立了大功！一队二队少挑了几百担水、少摔了半场稻，连八十头老水牛都没像往年双抢那样累掉膘，正泡在下游清河湾里舒舒服服打响鼻呢！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '大伙儿尽管吃瓜吹风，就是我心里还牵挂着一桩事：刚插下去的晚稻嫩秧头两夜最娇贵，水深了淹苗、浅了晒干皮。管水老把式老李头连熬了四宿没合眼，今夜总得有人替他盯着石渠水口才行。',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '（笑着拎起一盏亮堂玻璃马灯和铁锹）老潘你踏实坐着啃甜瓜吧！刚才有成支书早就去干渠闸口把老李头硬拉下来了——今晚水口上半夜归我守，下半夜归有成顶班，咱俩拎块大西瓜带去渠边啃，顺道听着河滩上的山歌解闷！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '老李头守水口守得眼泡都肿了，今晚必须让他坐在沙洲头排吃瓜听戏、早点回屋睡个囫囵觉！明天一早各队还得照常安排田间返青管水，今晚就趁河滩风凉，大伙儿把累劲全散进水声里！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '（端来两块最厚实的红瓤大瓜递到莫有成和梁福生手里）支书、队长，带上这两大块顶甜的瓜再去守水口！看把老李头乐的，捧着甜瓜坐到阿满伯旁边直夸咱红旗干部贴心哩！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '（摇着蒲扇仰望满河星斗，慢悠悠哼起桂北夏夜小调）甜瓜脆、晚风凉，早谷进仓晚秧绿，支书队长替守水……咱这双抢苦是真苦，可收尾这一口甜，够全村乡亲记到秋收开镰喽！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技与修配负责人',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '星光落进河湾里亮晶晶的！大伙儿拍起巴掌，让文静、阿禾带着娃娃们唱支清亮夏夜歌，顺着晚风送给在石渠闸口替咱们守水口的支书和大队长！',
      },
    ],
    choices: [
      [
        '莫有成与梁福生彻夜替看水老把式值守干渠水口，河滩尽兴分瓜歇凉到二更',
        '由支书与大队长包下今夜干渠水口放水巡闸，让疲惫的看水员和老少社员在河滩沙洲痛快分食井水甜瓜、纳凉对歌，次日清晨照常按序展开晚稻返青管护。',
        {
          fatigueDelta: -30,
          moraleDelta: 6,
          trustDelta: 6,
          cadreCorruptionDelta: -4,
          triggerFestival: {
            type: 'august_first',
            title: '大暑河滩双抢庆功夜',
            venue: 'riverbank',
            timeOfDay: 'night',
            herderRelievedByCadre: true,
          },
        },
        '河滩上甜瓜飘香、星光映水，娃娃们啃得满脸瓜汁追着萤火虫跑遍沙洲，连熬四宿的看水老李头靠着竹椅舒服地打起了呼噜。远处石渠闸口一点马灯稳稳亮到天明，三千亩刚插下的晚稻嫩秧喝足了匀净活水，迎着晨露齐刷刷挺直了腰杆。',
      ],
      [
        '支委青年分两班轮替守水口与牛棚，沙洲简单分完甜瓜早早歇息保明早精力',
        '安排干部和青年骨干轮值顶下辛苦半月的看水员与牛棚夜班，河滩上大伙儿趁晚风吃透冰凉甜瓜、拉完家常便各自回屋沉沉安睡，把体能彻底养回满格。',
        {
          fatigueDelta: -32,
          moraleDelta: 5,
          trustDelta: 5,
          cadreCorruptionDelta: -3,
          triggerFestival: {
            type: 'august_first',
            title: '大暑河滩双抢庆功夜',
            venue: 'riverbank',
            timeOfDay: 'night',
            herderRelievedByCadre: true,
          },
        },
        '凉丝丝的井水甜瓜驱散了连日酷暑，两班干部和青年接力守稳了干渠闸门与牛棚槽口。全村两千余名社员美美睡上了双抢以来最沉稳的一觉，次日天刚蒙蒙亮，田埂上巡田管水的脚步声又重新轻快响彻了整条喀斯特河谷。',
      ],
    ],
  }),

  // -------------------- 2. (1981, 'autumn', 5) 霜降明月夜·重唱莲花山歌会（14 句） --------------------
  buildV12Event({
    id: 'v12_fest_1981_lianhua_mid_autumn',
    year: 1981,
    season: 'autumn',
    step: 5,
    category: 'festival',
    festivalType: 'mid_autumn_harvest',
    festivalVenue: 'square',
    timeOfDay: 'night',
    venue: 'meal_meeting',
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman_elder.png',
    title: '霜降明月夜：重唱莲花山歌会',
    body: [
      '一九八一年霜降，桂北晚稻归仓，四队山坳老树上的正宗沙田柚也在霜降风里彻底透黄熟透、甜润满枝。去年九月下旬，恭城莲花恢复举办停歇多年的中秋山歌大会，三四万乡亲云集对歌的盛况传遍了桂北山乡——老人记得早在解放后的一九五六年莲花坪岭村就曾办过头一回山歌大会，而村里七八岁的小娃娃却只知去年与今年这一回。',
      '清辉洒满扩建后的大晒谷场，白炽灯与红纸灯笼交相辉映，更教满村乡亲惊喜万分的是，前年考学进城的陈文静趁着秋假特意坐班车翻山赶回了红旗村。眼看着山外包产到户的新浪潮一天天走近，老中青三代围坐在满桌金黄沙田柚与热糍粑旁，用一场久违的桂北长歌，温柔致敬并告别这二十四载风雨相守的集体春秋。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '（八十四岁的老人拄着磨亮竹杖，笑得合不拢嘴）去秋莲花恢复山歌大会，三四万人挤满山坪对唱，连咱山谷里顺风都听见喜气！好多后生以为去年是头一回，哼，我老汉记性可亮堂着呢——早在一九五六年解放后头一回莲花坪岭山歌会，我就领着乡亲翻山去唱过整夜！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'happy',
        text: '（满鬓花白却嗓音依旧清亮）老歌手记得五六年头一回，咱村里那群扎羊角辫的小丫头只知去年和今年这一回！正好今年霜降晚稻归仓、四队老树沙田柚也彻底熟透甜脆了，咱们红旗大队就在自家晒谷场办一场“重唱莲花山歌会”！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '返乡探亲的原下乡知青',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'happy',
        text: '（背着鼓囊囊的帆布包快步走上晒坪，笑着冲大伙儿挥手）莫大姐、阿满伯、有成叔！我没来晚吧？在城里收到阿禾来信说今年霜降晒谷场要重唱莲花山歌会，我特意请了两天假坐早班车翻山赶回来，给大伙儿带了城里的绿豆糕和几本新农技书！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'happy',
        text: '（三十六岁的农机手一把接过陈文静的帆布包，笑得眼角挤出深纹）陈老师！你可算回来喽！农中当年跟你学算术画图那批娃，有两个已经顶上修配厂大梁了，听说你回来赶山歌会，早早把最好的沙田柚留在了最前排！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'happy',
        text: '（捧出一大竹箕剥得金黄透亮的霜降沙田柚瓣和热乎糍粑）文静妹子快坐下喘口气！今年霜降风透，这批正宗老树沙田柚水分足、甜得掉渣，比六九年那回秋夜还香甜！五保老人们早就端好热茶等着听你和秀英再对一回歌呢！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '（轻轻调好二胡琴弦，眼里满是温柔笑意）瞧瞧这满坪老老少少——二十四年前我刚从县防疫站学完回来时，阿禾还是个光脚放牛的十二岁小娃；如今他都成了带徒弟的老师傅，村里的娃娃也一茬茬长高了！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'happy',
        text: '（摘下老花镜擦了擦，望着明月轻声微笑）前阵子县里平反通知落地，我这把老骨头总算卸下了十四年石头。今夜不碰算盘不翻账册，就守着一瓣霜降沙田柚，听满村老小把这二十四年的酸甜苦辣唱成一首长歌！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '（端起粗瓷酒碗，目光缓缓扫过远处青石渡槽与亮着灯的修配厂）外头风声大伙儿都听见了，公社明年兴许就要真格试行包产到户、分田单干了。说句掏心窝的话——往后各户各顾各家田，四百八十户还能像今夜这样整整齐齐坐在一块晒谷场上听山歌的日子，只怕屈指可数咯……',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（拍了拍老潘厚实的肩膀，眼眶微微泛润）老潘别犯愁！田就算往后分到各户手里去种，可咱们流了二十四年汗垒起来的峡谷水库、青石干渠、村校教室、合作医疗室，还有大伙儿患难相守的这份交情，哪一样会随风散掉？',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机与修配负责人',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '对极了！哪怕将来各家包了田，拖拉机照样要修配厂保养，水渠照样要全村一条心清淤放水，五保老人照样归咱全村照应！这二十四年不是白熬的，它替咱红旗村攒下了往后几十年都能站稳脚跟的家底！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '返乡探亲的原下乡知青',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'happy',
        text: '（拉住身旁两位村里小丫头的手，声音轻柔而明亮）孩子们，来，站在阿满爷爷和莫奶奶旁边！今晚姐姐不唱城里的歌，咱们老少三代一起跟着老歌手，把这首桂北莲花山歌唱给清峰、唱给水库、唱给咱们红旗山谷！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'happy',
        text: '（亮开嗓门起腔，清越山歌如山泉般洒满明月下的晒谷场）“哎——山歌唱过青峰岭嘞，一弯清渠连千丘；荒年同喝一锅粥哟，明月长照红旗洲——”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '（高举着一瓣金黄沙田柚，满场老幼齐声应和）“哎——老辈栽竹后辈乘凉嘞，好水好田传千秋！不管明天风往哪边吹哟，红旗乡亲手牵手——”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（满头银丝在月色与白炽灯下闪着温润的光，缓缓举起温热甜米酒望向两千余名乡亲）二十四年风雨同舟，谢谢四百八十户乡亲一程程陪着走到了今天！来，敬这轮霜降明月，敬咱们亲手修出的水渠和粮仓，也敬红旗村更加亮堂的新明天！',
      },
    ],
    choices: [
      [
        '点亮满坪灯火分食霜降沙田柚，老中青三代把莲花山歌唱彻喀斯特明月夜',
        '让老歌师、返乡知青和村里娃娃轮番登台对唱莲花山歌，大伙儿围坐晒谷场分沙田柚、吃热糍粑、叙二十四年并肩旧情，在温柔深沉的歌声里珍藏这份集体团圆。',
        {
          fatigueDelta: -30,
          moraleDelta: 6,
          trustDelta: 6,
          literacyDelta: 1,
          triggerFestival: {
            type: 'mid_autumn_harvest',
            title: '霜降明月·重唱莲花山歌会',
            venue: 'square',
            timeOfDay: 'night',
          },
        },
        '明月清辉如水倾泻在青峰石山与晒谷场上，沙田柚的甜香混着温热糯米酒气久久萦绕。八十四岁的黄阿满与扎羊角辫的娃娃手拉手应和着山歌，陈文静悄悄用钢笔把今晚的唱词记进了本子——二十四年集体长歌在最温柔的夜色里回响不绝。',
      ],
      [
        '边对山歌边请阿禾与陈文静替全村老少拍下合影、录抄村史唱词，把这段共同记忆留给后人',
        '趁返乡探亲的陈文静带回一台借来的老相机和笔记本，在晒谷场白炽灯与明月下给老干部、老贫农、妇女和娃娃留影，并把二十四年修渠建村的山歌唱词工整誊入村志。',
        {
          fatigueDelta: -26,
          moraleDelta: 6,
          trustDelta: 6,
          literacyDelta: 2,
          triggerFestival: {
            type: 'mid_autumn_harvest',
            title: '霜降明月·重唱莲花山歌会',
            venue: 'square',
            timeOfDay: 'night',
          },
        },
        '快门轻响，满坪笑脸在桂北霜降明月下定格成了一幅永不褪色的画卷。陈文静和村校娃娃一笔一划抄下了满场老歌手对唱的莲花山歌，乡亲们捧着甜润的沙田柚彼此叮嘱：往后无论田怎么包、日子怎么新，红旗村这份手牵手的情义绝不散场。',
      ],
    ],
  }),
];
