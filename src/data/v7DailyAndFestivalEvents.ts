/**
 * 《红旗公社：生产大队》（1957—1983）V7 乡村日常群像、传统/革命节日庆典与时代广播词库
 *
 * 导出：
 * 1. V7_FESTIVAL_EVENTS   — 6 个农村俱乐部与重大节日庆典事件（category: 'festival'）
 * 2. V7_DAILY_EVENTS      — 12 个桂北喀斯特乡村烟火气日常对话事件（category: 'daily'）
 * 3. V7_BROADCAST_TICKERS — 10 种时代政治气候的大队高音喇叭播报词
 */

import type {
  DialogueBeat,
  EventChoice,
  EventChoiceEffect,
  FestivalType,
  GameEvent,
  GameState,
  MeetingVenue,
  PoliticalClimateMode,
  Season,
} from '../engine/types';
import type { TimeOfDay, FestivalVenue } from '../engine/types';
import { getSolarTermForYearSeason } from './solarTerms';

type ChoiceSpec = [
  label: string,
  hint: string,
  effect: EventChoiceEffect,
  outcomeText: string,
];

interface V7EventSpec {
  id: string;
  year: number;
  season: Season;
  step: number;
  category: 'festival' | 'daily';
  festivalType?: FestivalType;
  venue: MeetingVenue;
  timeOfDay?: TimeOfDay;
  festivalVenue?: FestivalVenue;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  title: string;
  body: string[];
  dialogueBeats: DialogueBeat[];
  choices: ChoiceSpec[];
}

import { V12_EXPANDED_FESTIVAL_BEATS } from './v12LiuDengAndFestivals';

function buildV7Event(spec: V7EventSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  const choices: EventChoice[] = spec.choices.map(([label, hint, effect, outcomeText], i) => ({
    id: `${spec.id}_${i}`,
    label,
    hint,
    effect,
    outcomeText,
  }));

  const event: GameEvent = {
    id: spec.id,
    title: spec.title,
    venue: spec.venue,
    timeOfDay: spec.timeOfDay,
    festivalVenue: spec.festivalVenue,
    triggerSolarTermIndex: term.index,
    speakerName: spec.speakerName,
    speakerRole: spec.speakerRole,
    portrait: spec.portrait,
    body: spec.body,
    choices,
    category: spec.category,
    dialogueBeats: V12_EXPANDED_FESTIVAL_BEATS[spec.id] ?? spec.dialogueBeats,
  };

  if (spec.festivalType) {
    event.festivalType = spec.festivalType;
  }

  return event;
}

// ============================================================================
// 一、农村俱乐部与重大节日庆典事件（6 个，category: 'festival'）
// ============================================================================

export const V7_FESTIVAL_EVENTS: GameEvent[] = [
  // -------------------- 1. 1958春节·大寒/除夕：(1957, 'winter', 5) --------------------
  buildV7Event({
    id: 'v7_fest_1958_spring_festival',
    year: 1957,
    season: 'winter',
    step: 5,
    category: 'festival',
    festivalType: 'spring_festival',
    timeOfDay: 'night',
    festivalVenue: 'square',
    venue: 'meal_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '红旗社的头一回俱乐部春节',
    body: [
      '大寒腊月，桂北山谷难得放晴。红旗高级社头一回在晒谷场办起农村俱乐部新春联欢，青石臼里蒸腾着糯米白汽，木槌起落声伴着黄豆粉和红糖香飘遍了半个河湾；廊檐底下铺开大红宣纸，老会计覃德全正给社员们挥毫写春联。',
      '大伙儿热热闹闹往晒坪拢的时候，十二岁的放牛娃阿禾却背着草筐站在牛棚边直咽口水——八十头耕牛大过年也离不了温水热草，老牛把式和饲养员根本脱不开身。',
      '社主任梁福生笑着走过来按住阿禾的肩膀，转头朝莫有成递了个眼色：“支书，咱俩早就盘算妥了，今天干脆由干部上牛棚顶班，让老饲养员和放牛娃换上干净衣裳，痛痛快快去晒坪吃糍粑、看彩调！”',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '社妇联主任',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '晒坪东头两大石臼糯米刚蒸透，两个壮小伙正举着木槌“嘿哟嘿哟”打糍粑呢！刚搓出来的糍粑滚一圈炒黄豆面和红糖渣，香得连后山喜鹊都围着屋檐转！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社老会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'happy',
        text: '我这边裁好的三十副红春联也快写圆满了！今年头一回把老祠堂前坪收拾成社里俱乐部，挂上红纸灯笼，全社老少总算能热热闹闹凑一块儿迎个新年。',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'normal',
        text: '秀英姑，我闻着红糖糍粑香得直咽口水……可牛棚里八十头水牛今儿还得拌米糠、添干稻草、饮温水，我跟老牛把式实在走不开呀。',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '哈哈，阿禾你把草筐放下！我跟有成支书早就商量妥当了——今儿腊月过年，我俩亲自上牛棚替你们顶一天班！铡草拌糠、扫栏饮水全归咱俩，你跟老饲养员只管洗净手去晒坪吃热糍粑、听山歌！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '大伙儿辛辛苦苦干了一整年，喂牛的、放牛的更是天不亮就起身，哪有大过年还拴在牛槽边上的理？福生，走，咱俩扛稻草捆去，别耽误阿禾抢头一锅红糖糍粑！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '哎呀，这才是咱穷苦人自己的合作社！旧社会大年三十，长工替东家喂完牲口连口热米汤都捞不着；今儿支书和主任替放牛娃顶班，这顿糍粑吃得暖到骨头缝里咯！',
      },
    ],
    choices: [
      [
        '莫有成与梁福生亲上牛棚顶班一天，再多蒸两笼糍粑送给五保老人',
        '支书和社主任挽起袖子包下牛棚全天添草饮水，让老饲养员和阿禾安心过节，并从公益金里匀出一点糯米红糖，把热糍粑亲手送到三十位五保老人灶头。',
        {
          fatigueDelta: -28,
          moraleDelta: 6,
          trustDelta: 6,
          publicWelfareDelta: -25,
          cadreCorruptionDelta: -5,
          triggerFestival: {
            type: 'spring_festival',
            title: '红旗社新春俱乐部联欢',
            herderRelievedByCadre: true,
          },
        },
        '红灯笼在晒谷场挑得高高的，桂北彩调山歌唱了大半夜。阿禾嘴角沾着黄豆粉满场撒欢，五保老人们捧着热乎乎的红糖糍粑笑得合不拢嘴；牛棚里，莫有成和梁福生一边拌米糠一边听着远处锣鼓声，全社积了一年的累劲一扫而空。',
      ],
      [
        '社委骨干分两班轮替守牛棚，让饲养员和干部都能轮流上晒坪同乐',
        '把社部骨干和几个青年团员排成上下午两班去牛棚照料耕牛，给饲养员和放牛娃放足整天假，干部们也能错开时辰回到晒坪和乡亲们贴春联、吃糍粑。',
        {
          fatigueDelta: -24,
          moraleDelta: 5,
          trustDelta: 5,
          cadreCorruptionDelta: -3,
          triggerFestival: {
            type: 'spring_festival',
            title: '红旗社新春俱乐部联欢',
            herderRelievedByCadre: true,
          },
        },
        '牛棚两班无缝交接，八十头水牛吃得肚圆膘亮；老饲养员换上新布褂在晒坪拉起二胡，阿禾追着舞纸狮的青年跑遍了晒场。乡亲们边吃糍粑边夸，社里的干部真没架子。',
      ],
    ],
  }),

  // -------------------- 2. 1958夏·双抢与八一前：(1958, 'summer', 2) --------------------
  buildV7Event({
    id: 'v7_fest_1958_august_first',
    year: 1958,
    season: 'summer',
    step: 2,
    category: 'festival',
    festivalType: 'august_first',
    timeOfDay: 'night',
    festivalVenue: 'riverbank',
    venue: 'field_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '河滩凉茶与八一民兵练兵夜',
    body: [
      '芒种刚过，桂北河谷晚风带着稻花清香，再过阵子便是连轴转的夏季双抢，八一建军节也紧跟着在后头。社里的民兵排趁着夏忙前的喘息空当，在河滩宽阔的沙洲上插起红旗、架起气灯，办了一场迎八一民兵汇演与军民纳凉夜。',
      '卫生员梁春莲早早支起两只竹壳大桶，熬了满锅加着薄荷叶和罗汉果的清甜凉茶；村里两位退伍伤残老兵和烈属陈大娘被乡亲们簇拥着请到了最前排的竹椅上。',
      '河风拂过晒场和沙洲，年轻民兵喊着整齐的口号走过队列，娃娃们举着细竹竿在后头学得有模有样，连连日奔忙备耕的紧张气也松快了下来。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '芒种刚过，眼瞅着双抢就要压上来，八一建军节也近在眼前。今晚趁河滩晚风凉快，咱们民兵排先拉一场夜间练兵汇演，顺道把村里两位退伍老兵和烈属陈大娘请到头排，全社乡亲一块儿敬他们一碗茶！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '社保健卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '我刚把两大桶罗汉果金银花凉茶挑到河滩啦，里头还拍了几片新鲜薄荷叶！小伙子们跑完步、练完刺杀操，一人灌一大海碗，既解暑气又护着肠胃不闹肚子！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '团支部委员',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '刚才老退伍兵陆大哥手把手教我们匍匐和夜间传口令，老兵的动作比小册子上画的还利落！你看河湾那边，十几个娃娃排成歪歪扭扭的一队，也扛着竹竿跟着学敬礼呢！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '我带几个老伙计白天已替两位退伍老哥和陈大娘挑满了水缸、码齐了十担干松柴，秀英还领着姐妹们赶纳了两双千层底布鞋。人家早年拼着命打天下，咱在山谷里安生种稻，啥时候也不能忘了本。',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '社妇联主任',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '说得在理！双抢马上要开镰，大伙儿绷了整整一春的弦。今晚喝口甜凉茶、听老兵讲讲当年渡江剿匪的故事、对两首拉歌，比闷头多加一晚夜班还提气！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '春莲，先把头三碗凉茶端给两位老兵和陈大娘！福生，今晚不念冗长稿子，汇演完大伙儿围着沙洲唱响拉歌、把慰问送到家，养足精神好迎双抢！',
      },
    ],
    choices: [
      [
        '举办河滩军民联欢，从公益金置办布鞋与红糖慰问退伍老兵和烈属',
        '气灯照亮河滩沙洲，民兵汇演完接着拉歌讲战史，由支书和妇联主任当众送上新纳布鞋与红糖茶叶，向军烈属和退伍老兵道一声谢。',
        {
          fatigueDelta: -24,
          moraleDelta: 6,
          trustDelta: 5,
          publicWelfareDelta: -20,
          triggerFestival: {
            type: 'august_first',
            title: '河滩凉茶与八一军民夜',
          },
        },
        '河滩上歌声与拍手声阵阵回荡。烈属陈大娘捧着细针密线的千层底布鞋连声抹泪，两位退伍老兵挺直腰板向全社乡亲敬了个端端正正的军礼，满场社员干劲腾地涨了起来。',
      ],
      [
        '听完老兵故事便组织青壮帮军烈属挑水劈柴，大家趁夜凉早早歇息',
        '练兵汇演利落收尾，让民兵小伙顺道帮军烈属检修屋瓦和水缸，其余社员喝完凉茶聊完家常便散场安睡，为紧接而来的双抢蓄足体力。',
        {
          fatigueDelta: -26,
          moraleDelta: 4,
          trustDelta: 5,
          triggerFestival: {
            type: 'august_first',
            title: '河滩凉茶与八一军民夜',
          },
        },
        '凉茶沁甜，河风宜人。军烈属家的水缸挑得满满当当、柴垛码得齐齐整整，全社乡亲舒舒服服睡了个安稳夏夜，第二日出工脚步个个轻快。',
      ],
    ],
  }),

  // -------------------- 3. 1961荒年春节：(1960, 'winter', 5) --------------------
  buildV7Event({
    id: 'v7_fest_1961_famine_spring_festival',
    year: 1960,
    season: 'winter',
    step: 5,
    category: 'festival',
    festivalType: 'spring_festival',
    timeOfDay: 'night',
    festivalVenue: 'square',
    venue: 'meal_meeting',
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    title: '腊月寒夜的红薯热粥与牛棚炭火',
    body: [
      '大寒腊月，桂北连降严霜，这是一九六一年新春前夕，也是全村度荒最艰苦的一个年关。仓里挤不出肉和酒，晒谷场上没有往年的喧天鞭炮，可大队部廊下却架起两口冒着滚滚热气的大铁锅。',
      '黄月珍和莫秀英把大伙儿秋天一点点晒干存下的红薯片、碎米和几把黑豆细火慢熬，煮出了稠腾腾的甜香热粥；妇女队的嫂子们一早便挨家给三十位五保老人挑满了水缸，把干松柴码到灶洞边。',
      '西北风顺着山坳灌进牛棚，老饲养员熬了一冬咳得直不起腰。莫有成、梁福生和潘寿山二话不说，扛起两筐烧得通红的木炭和草捆走向牛棚，要把这个最冷的除夕夜替乡亲们扛下来。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '霜风吹得窗纸直响。今年度荒，大队实在挤不出肉和米酒……我跟秀英把大伙晒存的红薯干、碎米和黑豆凑一块熬了两大锅热粥，还炒了两簸箕盐炒瓜子，好歹让娃们过个有热乎气的年。',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '支书，我们妇女队刚把全村三十位五保老人的水缸全挑满了，屋角漏风的泥墙也糊了厚稻草。独居的陈婆婆拉着我的手直掉泪，说荒年里只要大伙儿还互相惦记着，心里就不发慌。',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '牛棚东头正冲着山风口，老饲养员熬了一冬，昨儿夜里咳得话都接不上气。今夜我跟福生扛两筐硬杂木炭过去生盆旺火、轮流添草，让他回屋喝两碗热红薯粥睡个整觉。',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队放牛少年',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'sad',
        text: '潘大伯，我也去牛棚守夜！大黑母牛前阵子掉膘瘦得肋条都看清了，今夜这么冷，我不盯着它吃草心里不踏实……',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '阿禾听话，今夜牛棚有我、福生和你潘大伯三个大人顶着，炭火盆烧得旺旺的，少不了老牛一口温水和嫩竹叶。你快回去趁热喝了红薯稠粥、钻进暖被窝睡足觉，开春还指望你带着牛下田呢！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '乡亲们，都把腰杆直起来！旧社会碰上这种灾荒，村里早家家背着破席逃荒要饭去了；今天咱们碗里虽清苦，可一家没散、一口热粥匀着喝、老牛没冻垮、孤老没人落单！扛过这阵霜风，开春地里就又返青咯！',
      },
    ],
    choices: [
      [
        '干部彻夜顶班守牛棚添草生炭火，挨户给五保户与弱户送去红薯热粥',
        '莫有成带队替老饲养员和阿禾守足整夜牛棚，妇女队提着瓦罐把热腾腾的红薯黑豆粥送到五保老人和弱劳力户手里，全村相依暖过年关。',
        {
          fatigueDelta: -26,
          moraleDelta: 6,
          trustDelta: 7,
          cadreCorruptionDelta: -5,
          triggerFestival: {
            type: 'spring_festival',
            title: '腊月寒夜互助过年',
            famineQuiet: true,
            herderRelievedByCadre: true,
          },
        },
        '红灯笼映着满地白霜，牛棚里的炭火盆通红发亮，老水牛安安稳稳反刍过夜。晒坪和各家土灶飘起阵阵红薯甜香，老饲养员和阿禾头一回睡了个安生觉，全村人都觉得心里有了主心骨。',
      ],
      [
        '支委轮班替饲养员顶夜班，晒坪燃起两堆松木篝火大伙围坐唱山歌驱寒',
        '干部排好轮值替下饲养员与放牛少年，在晒谷场燃起两大堆暖融融的松枝火堆，乡亲们捧着热粥围火清唱山歌，用精气神把腊月寒气顶出去。',
        {
          fatigueDelta: -22,
          moraleDelta: 7,
          trustDelta: 6,
          cadreCorruptionDelta: -4,
          triggerFestival: {
            type: 'spring_festival',
            title: '腊月寒夜互助过年',
            famineQuiet: true,
            herderRelievedByCadre: true,
          },
        },
        '松木噼啪作响，火星顺着山风直蹿夜空。没有酒肉的春节，乡亲们围着篝火一人端一碗烫手热粥，你一句我一句把山歌唱得越发响亮，荒年的阴霾竟被歌声融化了不少。',
      ],
    ],
  }),

  // -------------------- 4. 1964春节：(1963, 'winter', 5) --------------------
  buildV7Event({
    id: 'v7_fest_1964_spring_song',
    year: 1963,
    season: 'winter',
    step: 5,
    category: 'festival',
    festivalType: 'spring_festival',
    timeOfDay: 'night',
    festivalVenue: 'square',
    venue: 'meal_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗大队年轻放牛把式',
    portrait: '/assets/portraits/ahe_youth.png',
    title: '走过荒年后的头一场山歌锣鼓',
    body: [
      '一九六四年大寒，熬过艰难岁月的红旗山谷终于见了缓和。仓里稻谷渐实，各家灶台重新飘出腊味香，前阵子停学帮工的十几个村里丫头也刚背着补丁书包回到了村校课堂。',
      '腊月年关将近，已经长成十九岁精神后生的阿禾从队部库房翻出尘封三年的大铜锣，拿稻草灰擦得黄澄澄锃亮，“哐哐哐”敲响了走过荒年后的头一场新春锣鼓。',
      '晒谷场上大红灯笼高挂，刚复课的丫头们换上洗净的碎花褂子排开队形，清亮脆生的桂北彩调山歌一出口，围在坪边的老少乡亲眼眶都不由自主热了起来。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队年轻放牛把式',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '哐——哐——哐！有成叔！我把库房里落了三年灰的大铜锣擦得能照出人影啦！这一锤敲下去，连后山竹林里栖着的斑鸠都惊得满天飞咯！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '慢点敲，震得我耳朵直嗡嗡响！你快看晒坪东头——村校刚复课那十来个大丫头，换上洗得干干净净的碎花褂子，拉着纸扇排成排练桂北彩调山歌呢，嗓音亮得像百灵鸟！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '“哎——山歌不唱忘记多，大路不走生青草……”好几年没听见山谷里这么爽朗的笑声咯！熬过那两载荒月，如今日子缓过劲，仓里有谷、丫头能念书，真是换了新气象！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '不光有彩调山歌，我们青年队还排了一出小活报剧，演的就是去年大伙儿挑石修干渠、用新法选稻种的趣事！一会儿请潘大伯坐前排打分，看我们演得像不像！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'happy',
        text: '哼，只要你们这群猴小子别把老汉我编成个光会吹胡子瞪眼的顽固头就行！来来来，二胡拉起来、铜锣敲起来，大伙儿把憋了三年的闷气全喊出去！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '挑起红灯笼，点亮松明火把！今晚全大队卸下担子痛痛快快热闹一场，歇足了身子骨，开春咱们铆足劲把电线和水渠一路接进红旗山谷！',
      },
    ],
    choices: [
      [
        '高挂红灯笼办通宵彩调山歌会，给村校孩子们发红纸新作业本作年礼',
        '大队部拿出一点公益金买来铅笔和红皮本子奖给复课读书的娃娃们，晒坪上锣鼓彩调唱个痛快，让苦尽甘来的喜气传遍四个生产队。',
        {
          fatigueDelta: -28,
          moraleDelta: 7,
          trustDelta: 5,
          literacyDelta: 1,
          publicWelfareDelta: -25,
          triggerFestival: {
            type: 'spring_festival',
            title: '甲辰新春山歌锣鼓会',
          },
        },
        '彩调山歌一浪高过一浪，丫头们捧着簇新的红皮作业本笑弯了眼，连平日最倔的潘寿山看了青年的活报剧都拍着大腿直乐。那一夜，红旗山谷重新找回了久违的欢腾。',
      ],
      [
        '各队轮番上台对山歌、演活报剧，热热闹闹乐到二更便安稳散场歇息',
        '让四个生产队和村校娃娃轮番登台亮绝活，不铺张花钱、不熬坏身子，热热闹闹唱够笑够，二更后各自踏着月色回家睡个踏实年觉。',
        {
          fatigueDelta: -30,
          moraleDelta: 6,
          trustDelta: 5,
          triggerFestival: {
            type: 'spring_festival',
            title: '甲辰新春山歌锣鼓会',
          },
        },
        '歌声、笑声、二胡声把冬夜照得暖洋洋的。全大队老少尽兴而归，积攒了整年的疲惫一扫而空，开春的精神头足得像刚蓄满水的山塘。',
      ],
    ],
  }),

  // -------------------- 5. 1969中秋丰收夜：(1969, 'autumn', 4) --------------------
  buildV7Event({
    id: 'v7_fest_1969_mid_autumn',
    year: 1969,
    season: 'autumn',
    step: 4,
    category: 'festival',
    festivalType: 'mid_autumn_harvest',
    timeOfDay: 'night',
    festivalVenue: 'square',
    venue: 'meal_meeting',
    speakerName: '陈文静',
    speakerRole: '下乡知识青年',
    portrait: '/assets/portraits/chen_zhiqing.png',
    title: '晒坪沙田柚、山歌与知青团圆夜',
    body: [
      '桂北秋高气爽，一轮浑圆澄澈的明月悬在青峰石山尖上。农忙收尾，新谷归仓，红旗大队把中秋团圆与秋收欢聚并成一场晒坪月夜茶话会，专程请二十四名头一回离家过节的下乡知识青年坐在最当中。',
      '老贫农黄阿满双手托出四队山坳里采下来的老树沙田柚，妇女队长莫秀英端来刚捣好的三大盆艾叶糯米糍粑和红糖柚皮糖，连平日忙得脚不沾地的赤脚医生梁春莲也笑着端出了刚剥好的晶莹柚子瓣。',
      '刚收到城里母亲家书、心里正犯思乡病的陈文静捧着沉甸甸的沙田柚，听着满场桂北山歌与爽朗笑语，眼角微湿却露出了落户山谷以来最舒展的笑容。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '来来来，文静闺女，快尝尝咱们四队山坳老树结的沙田柚！水灵脆甜得像蜜罐子！头一回离家千百里在山沟里过中秋，可不许自己躲屋里对着家书抹眼泪！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'happy',
        text: '阿满伯，您这大柚子沉得像只小冬瓜！前几天收到我妈寄来的信，我是有点想城里的小巷子……可一踏出屋门闻见晒谷场的桂花和糯米香，看见大伙儿笑脸，心里一下子就不空落了！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '哪能让你们二十四个城里娃冷冷清清过团圆节？我跟几个嫂子晌午就捣好了三大盆艾叶糯米糍粑，还把剥下来的白柚瓤切丝拿红糖熬成了糖条，甜得粘牙，快趁热吃！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '我刚替大伙儿瞧过，秋收忙完这一阵，好几个小伙子和知青肩膀都压肿了。今晚我这个医生下道令——不许算工分、不许背条文，只管赏月、吃沙田柚、听文静教咱们唱城里的新歌！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验与修配组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '对头！文静领头唱完，咱们桂北山歌立刻接茬对上去！今年晚稻晒干入仓，东厢房的农具修配组也开了张，正是全村和知青欢聚庆丰收的好光景！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '大伙儿搬长条凳围成个大圆圈坐！红旗山谷虽说山高路远，可只要乡亲和知青心往一处贴，一瓣沙田柚分着吃，天南海北来的人都是一家人！',
      },
    ],
    choices: [
      [
        '晒坪摆长桌分沙田柚、打糍粑，请乡亲与知青结对拉家常对山歌',
        '趁月色澄明在晒谷场支起长木桌，大队置办些炒花生和红糖茶水，乡亲们与二十四名知青你唱我和、欢笑满坪，彻底化开城乡隔阂。',
        {
          fatigueDelta: -26,
          moraleDelta: 7,
          trustDelta: 6,
          publicWelfareDelta: -20,
          triggerFestival: {
            type: 'mid_autumn_harvest',
            title: '晒坪沙田柚与知青团圆夜',
          },
        },
        '明月清辉洒满晒谷场，柚香与糍粑香久久不散。陈文静清唱了一支城里校园歌，阿满伯和莫秀英立刻拿桂北山歌和了上去，连平时害羞的小知青都笑得前仰后合。',
      ],
      [
        '邀各队老乡先把本队知青请回屋檐下吃团圆饭，饭后齐聚晒坪赏月',
        '让四个生产队的老贫农和社员户把分到本队的知青邀进自家堂屋添副碗筷，吃完热腾腾的秋收家常饭，再一道拎着沙田柚上晒谷场赏月歇息。',
        {
          fatigueDelta: -28,
          moraleDelta: 6,
          trustDelta: 6,
          triggerFestival: {
            type: 'mid_autumn_harvest',
            title: '晒坪沙田柚与知青团圆夜',
          },
        },
        '四百八十户的灶火暖透了离乡年轻人的心。吃过老乡家里热乎乎的酸笋焖鸭和芋头饭，知青们与乡亲挽着胳膊坐上晒坪石阶，这轮山谷明月从此真正成了他们的第二个家。',
      ],
    ],
  }),

  // -------------------- 6. 1975春节露天电影：(1974, 'winter', 5) --------------------
  buildV7Event({
    id: 'v7_fest_1975_open_air_cinema',
    year: 1974,
    season: 'winter',
    step: 5,
    category: 'festival',
    festivalType: 'national_day_cinema',
    timeOfDay: 'night',
    festivalVenue: 'square',
    venue: 'meal_meeting',
    speakerName: '覃国兴',
    speakerRole: '红旗大队农机修配厂负责人',
    portrait: '/assets/portraits/qin_guoxing_activist.png',
    title: '白炽灯下晒谷场头一回放露天电影！',
    body: [
      '一九七五年大寒，紧接在峡谷小水电合闸亮灯之后的第一个春节，红旗大队迎来了建社以来最轰动的喜事——县电影放映队听说红旗村自己通了稳当交流电、扩建后的大晒谷场挂起了亮堂堂的白炽灯，专程扛着16毫米放映机翻山进村，给乡亲们连放新春露天电影！',
      '大喇叭刚试音喊了一嗓子，全村男女老少便扛着小木凳、揣着炒花生和烤红薯潮水般涌进晒谷场，连隔壁石潭大队的娃娃也打着竹火把顺河埂跑来凑热闹。',
      '两根青毛竹把雪白银幕绷得笔直，白炽灯渐渐熄下，放映机“嗒嗒嗒”转起，一束雪亮光柱破开桂北冬夜——深山村几代人头一回守着自家山塘发出的电，在村口看上了会动会说话的银幕大戏！',
    ],
    dialogueBeats: [
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机修配厂负责人',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '支书！快看晒谷场！峡谷小水电稳稳通上电以后，县放映队听说咱们大晒坪接好了白炽灯、电压又足，专程扛着16毫米放映机翻山进村，今晚给全村放春节专场露天电影啦！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机与畜力骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'happy',
        text: '哈哈！方才大喇叭刚报完片名，连隔壁石潭大队的娃娃都举着竹火把顺河埂跑过来了！两根大毛竹把银幕绷得雪白笔直，前三排全是搬着小木凳抢座的小不点！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'happy',
        text: '我刚叫两个后生把仓门口几条厚长凳搬出来，垫上干稻草席给五保老人搭了靠背座，免得阿满伯他们坐久了腿冷发麻。大伙儿兜里揣满炒花生、烤红薯，晒坪里比赶圩还热闹！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '活了七十八岁，头一回在自家晒谷场看见会动会说话的影戏！从前想看场电影得摸黑走二十里山路去县城；今天守着咱们自己修的山塘发出来的电，就在村口看《地道战》和《南征北战》咯！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '听见放映机“嗒嗒嗒”一转起来，我浑身热乎乎的！前些年大伙儿顶着冬霜垒石堰、架电杆、苦修小水电，累得腰杆子都直不起来——今夜看见满场娃娃笑成这样，值！太值了！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '放映员同志还悄悄告诉我，咱们红旗村供电稳、茶水热，正片放完要是大伙儿还没看够，还能再加映半部农技科教短片呢！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '国兴，水电房盯着点电压表，稳稳当当保住整场不闪屏！今晚全大队彻底歇工，把白炽灯和雪亮银幕留给红旗村这个最红火的春节！',
      },
    ],
    choices: [
      [
        '水电房专人稳电加映科教短片，熬热姜糖茶暖手款待全村与邻队乡亲',
        '安排电工守好小水电机组保电压平稳，顺道在晒坪角支起姜糖茶锅免费给看电影的老少和串门来的邻队乡亲驱寒，正片后加映农技科教短片。',
        {
          fatigueDelta: -30,
          moraleDelta: 8,
          trustDelta: 6,
          literacyDelta: 1,
          publicWelfareDelta: -25,
          triggerFestival: {
            type: 'national_day_cinema',
            title: '亮灯新春·晒谷场露天电影夜',
          },
        },
        '银幕光影映亮了千百张仰起的笑脸，欢呼与掌声传遍了整个喀斯特河谷。加映的农技短片看得后生们直呼过瘾，连隔壁石潭大队的乡亲捧着热姜茶回村时，一路都在夸红旗大队越过越亮堂！',
      ],
      [
        '稳保正片痛快放完，派民兵打灯护送老幼回家、留足库水保明早农用',
        '确保两部新春正片画面清晰、声音响亮地演完，散场后由民兵打手电护送老人和娃娃走稳石阶路，水电房按时收闸蓄水以备次日农用。',
        {
          fatigueDelta: -26,
          moraleDelta: 7,
          trustDelta: 5,
          triggerFestival: {
            type: 'national_day_cinema',
            title: '亮灯新春·晒谷场露天电影夜',
          },
        },
        '两场好戏一气呵成没跳一回闸。散场时满村白炽灯齐亮，娃娃们模仿着电影里的台词一路蹦跳回家，这个红火亮堂的新春夜深深印进了全村人心里。',
      ],
    ],
  }),
];

// ============================================================================
// 二、桂北乡村日常群像对话事件（12 个，category: 'daily'）
// ============================================================================

export const V7_DAILY_EVENTS: GameEvent[] = [
  // -------------------- 1. 1957秋：(1957, 'autumn', 3) --------------------
  buildV7Event({
    id: 'v7_daily_1957_herdboy_flute',
    year: 1957,
    season: 'autumn',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗高级社放牛娃',
    portrait: '/assets/portraits/herdboy_xiaohe.png',
    title: '河滩放牛娃阿禾的竹笛与田螺',
    timeOfDay: 'dusk',
    body: [
      '秋分午后阳光斜照在漓江支流的浅河滩上，狗尾草随风翻起银浪。莫有成巡完一队晚稻穗情，远远听见清亮俏皮的竹笛声顺水飘来——十二岁的放牛娃阿禾光着脚丫盘腿坐在老黑水牛背上，腰间还吊着一只沉甸甸的湿竹篓。',
      '社主任梁福生也刚从牛棚草坡巡查过来。小娃一见两人便打起响哨，几头正往田埂边蹭的水牛立刻乖乖调头扎回草洲，灵性得让人忍俊不禁。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'happy',
        text: '有成叔！你刚看完一队的晚稻啦？快听我吹两声口哨——你看那头左耳尖缺一小块的老黑母牛，一听我吹长哨，自己就晓得往水草最嫩的那片沙洲挪步！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '你小子才十二岁，倒比大人还摸得透牛脾气。我瞅你腰上挂着个滴水的竹篓，里头哗啦哗啦响，藏着什么好宝贝？',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'happy',
        text: '嘿嘿，刚趁水牛泡河湾散热的空当，我踩进浅泥滩摸了半篓肥青壳田螺！晚上下工拎回家，叫我娘摘把野紫苏和辣椒焖一锅，够家里添两顿香喷喷的菜哩！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '摸田螺贴补家用挺好，可得盯牢那两头爱顶角的壮牯牛，千万别放它们踩进一队刚齐穗的稻田里！过阵子霜降草黄了，牛棚东头那片茅草坡咱们得提前留出来蓄冬草。',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'normal',
        text: '福生叔放心！全社八十头耕牛哪头馋稻苗、哪头爱泡泥塘，我闭着眼都叫得出小名！就是……东头老牛棚西墙有几处泥缝漏风，夜里露水重，老母牛直打喷嚏。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '好小子，比大人还细心！等新谷打完场，我叫人拉几捆厚稻草把牛棚西墙严严实实堵起来。冬闲扫盲夜校开了课，你也跟着叔去认字，往后不光会吹竹笛，还得会写自己名字！',
      },
    ],
    choices: [
      [
        '记下牛棚漏风处及时修补，约阿禾冬闲来社部夜校认字',
        '把老牛棚西墙漏风记进秋末修缮单子，并跟阿禾拉勾约好，农闲夜校一开班就给他留张前排小凳和半截粉笔。',
        { trustDelta: 3, moraleDelta: 2, literacyDelta: 1, fatigueDelta: -2 },
        '阿禾一听能去夜校写字，高兴得在牛背上又吹了一段欢快的山歌小调。几天后牛棚西墙抹上了厚实的新泥草灰，老黑母牛再没打过喷嚏。',
      ],
      [
        '夸他放牛用心，请梁福生顺道沿河滩插好放牧界桩防牛踏禾',
        '当场表扬阿禾熟悉全社耕牛脾性，顺手和梁福生沿着草坡与稻田交界插上显眼竹桩，把河滩牧草区和稻田分清界限。',
        { trustDelta: 2, moraleDelta: 3, fatigueDelta: -1 },
        '竹桩一插妥，放牛娃们赶牛进出河滩省心了不少，一队队长韦树根路过见稻田边干干净净没踩坏一棵禾，连连朝阿禾竖起大拇指。',
      ],
      [
        '坐上河滩大青石听他再吹一曲山歌，喘口气聊聊各队牛棚家常',
        '难得秋分天朗气清，支书和社主任干脆盘腿坐上河滩大青石，听十二岁的阿禾吹了支桂北小调，顺带把几处草坡水源和老牛体况问了个明白。',
        { fatigueDelta: -4, moraleDelta: 3, trustDelta: 2 },
        '清脆的竹笛声混着流水声飘向青峰深处。阿禾把每头耕牛的牙口、脚伤记得门儿清，聊完半袋烟功夫，两人心里对秋收耕牛调配更有谱了。',
      ],
    ],
  }),

  // -------------------- 2. 1958春：(1958, 'spring', 1) --------------------
  buildV7Event({
    id: 'v7_daily_1958_abacus_beads',
    year: 1958,
    season: 'spring',
    step: 1,
    category: 'daily',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    title: '老会计覃德全的红木算盘珠',
    body: [
      '雨水节气夜雨淅沥，红旗高级社社部土屋里却亮着一盏暖黄煤油灯。五十五岁的老会计覃德全架起圆框老花镜，正把一把磨得油光发亮的红木算盘推到桌当中，手把手教几个识字青年打斤两折干。',
      '算盘珠“噼里啪啦”清脆作响，保管员黄月珍端来热茶，听着老会计讲起解放前被地主双面杆秤盘剥的陈年旧事，满屋后生都握紧了手里削得尖尖的铅笔头。',
    ],
    dialogueBeats: [
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社老会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '手指别僵，跟着口诀走——“一退六二五，二一二五”，再牢记咱们红旗社的折干铁规：湿谷过秤先扣麻袋皮，含水没晒到一成四绝不写进实数！算盘珠错拨一粒，全社四百八十户就得少吃半顿干饭！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '团支部委员',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '覃伯，您这手顺口溜比县里发的算术簿子还好记！您看我刚才连算三张去年秋收的折干旧秤票，一厘一毫都跟总账严丝合缝！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗高级社粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '快趁热喝口粗茶润润嗓子。当年我刚接管粮仓，见着毛重、皮重、折水率脑袋直发晕，全靠覃伯熬着夜一句句教，如今闭着眼都能核对两联单。',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社老会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '你们年轻娃没吃过旧社会双面杆秤的亏。我二十岁在镇上地主粮行做小账房，亲眼瞧着乡亲挑着百斤晒干好谷来交租，东家大拇指往秤星上一压，硬扣成八十五斤——穷人不识字不会拨珠子，只能含泪咽下哑巴亏……',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '所以咱们红旗社的账房门得永远向社员敞着。不光老覃叔一个人会打红木算盘，还得带出一茬懂折干、识秤票的年轻记工员，账目清清爽爽，乡亲才真正当家作主。',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社老会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'happy',
        text: '对！只要村里后生和丫头肯学，我这把红木算盘磨秃了珠子也乐意教！来，国兴，把这张油菜籽折油的旧票再拨一遍给我瞧瞧！',
      },
    ],
    choices: [
      [
        '多买两把木算盘和几刀草纸，支持老会计把农闲夜算班办成常态',
        '花上十几块钱从供销社添置两把结实算盘和草纸墨水，让四个生产队的青年记工员和有心学算的妇女轮流来跟老会计练真功夫。',
        { cashDeltaYuan: -12, literacyDelta: 2, auditRiskDelta: -4, trustDelta: 3 },
        '雨水过后的几个雨夜，社部木屋里每晚都响起清脆整齐的算盘声。不到一月，四个生产队都出了能独立核秤票、算工分折干的明白人，覃德全看着徒弟们笑得合不拢嘴。',
      ],
      [
        '请老会计把斤两折干口诀编成顺口溜抄上黑板，让各队大伙都能背熟',
        '不用额外破费，由覃国兴把老会计的折干口诀和扣皮规矩用工整粉笔字抄在晒谷场大黑板上，出工收工路过都能念两遍、心里有杆明白秤。',
        { literacyDelta: 1, auditRiskDelta: -3, trustDelta: 2, moraleDelta: 2 },
        '晒谷场黑板前天天围着念口诀的社员，连不识几个大字的老人也能顺口背出“湿谷扣皮、晒干入账”的顺口溜，账实清楚得叫人挑不出毛病。',
      ],
    ],
  }),

  // -------------------- 3. 1959夏：(1959, 'summer', 2) --------------------
  buildV7Event({
    id: 'v7_daily_1959_herbal_tea',
    year: 1959,
    season: 'summer',
    step: 2,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '梁春莲',
    speakerRole: '红旗大队卫生员',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    title: '采草药回来的梁春莲',
    body: [
      '芒种刚过，桂北河谷闷热潮湿，沟渠边蚊虫渐密。刚满二十七岁的卫生员梁春莲一大清早就背着竹药篓钻进后山石崖沟，露水浸透了裤脚，却背回了满满一篓带露青蒿、鱼腥草和金银花。',
      '回到晒谷场，她顾不上擦汗便架起大土灶熬起防疟防暑的苦凉茶。向来嘴硬不肯吃药的三队老队长潘寿山闻见苦味直皱眉头，反被嘴甜心细的梁春莲三言两语哄得没了脾气。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '莫支书！刚从后山石崖沟下来，你看这茬野生青蒿长得多肥嫩，里头还搭了满把鱼腥草和金银花，趁鲜熬一大锅凉茶，最压桂北夏天的暑热和打摆子！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '春莲丫头，你天没亮就背镰刀爬石山了？布鞋帮子都叫露水泡湿透咯！快坐条凳喘口气，土灶底下的柴火老汉我替你架旺了。',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'normal',
        text: '歇不得呢阿满伯！芒种湿热一上来，稻田沟里蚊子直扑脸，大伙儿出汗多又爱趴田边喝生凉水。赶紧把这锅苦凉茶熬透挑到田头，比躺炕上盖三床棉被还哆嗦强多了！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '哎哟，春莲丫头这锅黑汤闻着比黄连还苦！老汉我身子骨结实得很，渴了灌两口山泉井水最痛快，可喝不惯你这苦药汤！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '潘大伯您嘴最硬！去年双抢是谁偷喝沟边生水闹肚子、蹲田埂边直冒冷汗的？我特地往锅里抓了一大把甜甘草，回口甘甜着呢！今天您要不当着支书的面干了这碗，明儿我端着药碗追到三队高坡上去！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '哈哈，老潘你就乖乖认输吧，全村谁说得过春莲卫生员？来，我也端一碗陪你一块儿干了！春莲，这锅凉茶分装四个大桶，待会儿叫人挑到各队田头去！',
      },
    ],
    choices: [
      [
        '派轻劳力结伴帮春莲采草药，每天把热熬放凉的凉茶桶挑到四个队田头',
        '抽两位手脚麻利的社员给春莲打下手采晒青蒿金银花、烧锅挑桶，保证下田社员渴了就有干净回甘的草药凉茶喝，绝不再喝生沟水。',
        { fatigueDelta: -6, moraleDelta: 3, trustDelta: 3 },
        '潘寿山闭眼干了那碗苦凉茶，砸吧着嘴嘀咕“还真有点回甜”。往后整月，四队田头榕树荫下天天摆着凉茶大桶，大伙儿中暑闹肚子的比往年少了一大半。',
      ],
      [
        '请春莲把辨草药和防疟防痢常识画成简易图贴上晒坪墙，家家照着煮茶',
        '让春莲和村校老师把青蒿、金银花、鱼腥草的模样和煮沸饮水的道理画在晒坪粉墙上，教会各家主妇顺路采草药熬暑茶。',
        { fatigueDelta: -4, literacyDelta: 1, trustDelta: 2, moraleDelta: 2 },
        '晒坪白墙上的草药图招来一圈又一圈识字看图的乡亲，连放牛娃上坡都会顺手掐两把金银花捎回卫生员站，村里的夏防风气一下子立了起来。',
      ],
    ],
  }),

  // -------------------- 4. 1960冬：(1960, 'winter', 3) --------------------
  buildV7Event({
    id: 'v7_daily_1960_winter_buffalo',
    year: 1960,
    season: 'winter',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗大队放牛少年',
    portrait: '/assets/portraits/herdboy_xiaohe.png',
    title: '老水牛掉膘与阿禾割的冬枯草',
    body: [
      '一九六〇年冬至，霜风如刀，困难年景里人不宽裕，牛棚里的稻草和粗料更见了底。一队那头干了十来年重活的老黑母牛掉膘瘦得脊梁骨发尖，连站起身都显得吃力。',
      '十五岁的放牛少年阿禾没声张，天没亮便顶着白霜背柴刀钻进深山背风沟，割回两大捆还带着青气的嫩竹叶和冬茅草，脸上被草叶拉出好几道红痕，恰好撞上板着脸巡棚的潘寿山。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'sad',
        text: '冬至霜这么重，阿禾你满脸被硬茅草拉出的血道子是哪儿钻出来的？两只手冻得跟红萝卜似的！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队放牛少年',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'normal',
        text: '有成叔，荒年稻草紧巴，棚里大黑母牛瘦得肋条一根根往外冒，夜里卧着直喘粗气。我知道后山背风石沟里还有嫩竹叶和青藤，天麻麻亮钻进去割了两捆，你看它闻见味儿立刻低头嚼开了！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'angry',
        text: '糊涂小子！冬至深山崖沟结着薄冰，石头滑得像抹了桐油，你半大个娃背把柴刀一个人往里钻，摔进石缝里谁去捞你？不要命啦！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队放牛少年',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'sad',
        text: '潘大伯，我走得慢、踩稳了才下脚的……大黑母牛要是冬天垮了，开春一队二队那么多深泥水田拿什么犁得动嘛。',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '哼，傻小子心眼倒实诚！拿着——（从旧棉袄怀里摸出半块还温热的烤红薯硬塞进阿禾手里）趁热啃了暖暖胃！往后不许一个人偷偷钻深沟，明儿天亮叫上我跟梁队长结伴去割！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '有成，这孩子拿队里的老牛当自家人护着。咱们怎么省也得从仓底匀出几把细米糠熬热汤拌着这嫩竹叶喂，绝不能让这批老耕牛在冬里垮下去！',
      },
    ],
    choices: [
      [
        '组织强劳力结伴进山割嫩竹叶、熬热米糠汤护牛，不许阿禾独自冒霜进深沟',
        '由梁福生和潘寿山带队分批进背风山沟割嫩竹叶补草料，牛棚支小灶煮热糠水替瘦牛暖胃，严嘱阿禾只管在近坡看护牛群。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: 2 },
        '阿禾捧着潘大伯塞来的温热烤红薯，一边啃一边看着老黑母牛大口嚼着拌了热糠水的嫩竹叶，眼眶直发热。那一冬，红旗大队的耕牛一头也没倒下。',
      ],
      [
        '给老牛分栏加厚防风稻草帘，并给冒霜割草的阿禾照实补记冬护工分',
        '把瘦弱母牛单独隔出避风暖栏挂上厚草帘，当众夸奖阿禾爱护集体牲口，让记工员给他补记应得的护牛工分，鼓舞全村共度寒冬。',
        { trustDelta: 3, moraleDelta: 4, fatigueDelta: -1 },
        '牛棚里暖和了不少，老黑母牛卧在厚草堆里喘息渐渐平稳。大伙儿听说了阿禾钻深沟割草、潘寿山塞烤红薯的事，荒年里冷冰冰的心窝都跟着暖了一截。',
      ],
    ],
  }),

  // -------------------- 5. 1962春：(1962, 'spring', 3) --------------------
  buildV7Event({
    id: 'v7_daily_1962_stone_mill',
    year: 1962,
    season: 'spring',
    step: 3,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'dusk',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '石磨房外的姐妹私房话',
    body: [
      '一九六二年春分，自愿散了公共食堂后的头一个春天，红旗村傍晚重新飘起家家户户的青色炊烟。石磨房外的青石阶上，莫秀英和黄月珍刚推完半斗谷子，正和几个嫂子甩着发酸的手腕说体己话。',
      '自家灶火重新亮起来固然欢喜，可白天扛锄下田、夜里还得凑在油灯底下踩石碓推石磨舂米，把村里姐妹累得掌心起了厚茧。路过的农技青年覃国兴听见叹气声，顺口说出一个叫大伙儿眼睛发亮的远景。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '月珍姐，散食堂这头一春，你傍晚站坡头望过没？家家瓦顶重新冒起青烟，锅里飘出锅巴和酸菜香，那股踏实劲儿真叫人心里发甜！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '哪能没看着！我家小铁锅重新坐回灶台，昨晚焖了一锅芋头饭，娃们舔了两遍碗底。可就是……你瞧我这掌心贴的布条，白天插秧除草，夜里还得踩石碓推磨舂米，睡不到两个时辰鸡又叫咯！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '可不是嘛！二队陆桂兰和好几个嫂子刚才借筛子时都在揉腰——一斗谷子推到二更天，咱全村一百五十名姐妹一半力气都耗在石磨盘和木杵上了。',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '秀英姐、月珍姐，别愁！县水利站的师傅前些天来测水渠时跟我说过，等咱把水库干渠整牢、将来农电拉进红旗山谷，装上一台铁家伙“电碾米机”，闸刀一推，一麻袋稻谷几分钟就碾得雪白！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '哎哟，真有那么省力的宝贝？那咱全村姐妹可就掰着指头盼通电装电碾那一天啦！莫支书，你听见国兴放的话没？这笔盼头我们可替你记进心账里咯！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '记着呢！眼下先把春耕粮打实、把公积金一点点攒起来。只要县里农电往山谷里一架线，红旗大队头一件就安电碾米机，让姐妹们再也不用半夜熬油灯磨泡！',
      },
    ],
    choices: [
      [
        '先排好各队轮用公用水碓和邻里换工，马上替姐妹减减夜间舂米累劲',
        '趁还没通电，先由大队出面把河沟边旧水碓修利索、按生产队排定轮碾时段，提倡邻里搭伴换工照看娃娃，让夜里少熬两盏灯油。',
        { fatigueDelta: -5, moraleDelta: 4, trustDelta: 3 },
        '修好的公用水碓“咚咚咚”借着溪水转个不停，嫂子们挑着谷子去换米省下大半工夫，石磨房外的叹气声很快换成了盼望通电的欢快议论。',
      ],
      [
        '叫覃国兴和老铁匠趁春闲修整石磨木轴，顺带把盼电碾的账记上规划簿',
        '先替石磨房换上滑溜的硬木磨心省些推磨力气，再叫覃国兴把将来拉电线、安电碾米机的用料和预估费用写进大队远景记事本里。',
        { fatigueDelta: -3, moraleDelta: 3, trustDelta: 2, literacyDelta: 1 },
        '换了新磨心后石磨轻巧了不少。莫秀英看着本子上写得端端正正的“电碾磨坊”四个字，笑着对嫂子们说：“有了奔头，今年春耕干活更有劲！”',
      ],
    ],
  }),

  // -------------------- 6. 1964春：(1964, 'spring', 1) --------------------
  buildV7Event({
    id: 'v7_daily_1964_electric_poles',
    year: 1964,
    season: 'spring',
    step: 1,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗大队青年饲养员',
    portrait: '/assets/portraits/ahe_youth.png',
    title: '通电前夜：阿禾抬头数电线杆',
    timeOfDay: 'dusk',
    body: [
      '一九六四年雨水，山谷里盼了两年的大喜事终于近在眼前——县电工队沿着河谷一路立起了涂满桐油的笔直杉木电线杆，高高架起的铜丝在春阳下闪着亮光。',
      '离惊蛰正式合闸通电只剩半月，十九岁的阿禾带着一帮村里娃娃仰着脖子顺路数电线杆，围着顶上的雪白瓷瓶犯起了嘀咕：这细细的铜丝既不流溪水又不冒煤烟，电到底是怎么从里头钻出来转机器的？',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队青年饲养员',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '二十六、二十七、二十八！一路排到山塘口，每根杉木杆顶上都戴着三个雪白雪亮的瓷瓶子，活像倒扣的小酒盅！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '这细细几根铜丝挂在半空，既不流水又不冒烟，听说闸刀一推就能叫碾米机飞转、叫水泵抽水上坡……我活了快七十岁，真想不明白电是从山塘水里怎么钻进铜丝里的！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '阿满伯、阿禾，娃娃们都蹲过来瞧！（折了根苦楝树枝在泥地上飞快画起线图）这白瓷瓶叫绝缘子，专门拦着电不往木杆上漏；电就像干渠里的水，顺着铜线从县变电站一路流进电机线圈里，推着铁转子呼呼转起来！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队青年饲养员',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '喔——那不就跟溪水冲着水车转是一个理儿吗，只是看不见水花罢了！国兴哥，等惊蛰合了闸，装上电碾和抽水泵，你能不能也教我认认电表和闸刀？',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '哈哈，你小子放了七年牛，心都飞到铁机器上去了！不过有成说得对，往后村里农电农机越来越多，光靠国兴一个人忙不过来，多带几个像阿禾这样眼里有光、手脚勤快的本村后生才踏实！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '通电是百年头一回的好事，安全规矩更得先立在前头！国兴，赶紧给大伙儿讲透防触电的道道，绝不许娃娃拿湿竹竿捅电线、爬木杆；阿禾，你先跟着当个学徒兼护线员！',
      },
    ],
    choices: [
      [
        '请覃国兴趁立杆验收给乡亲和娃娃上堂安全用电课，收阿禾作农电学徒',
        '就在新立的杉木电线杆下开一堂露天科普课，拿泥地画图讲清安全用电顺口溜，并正式让阿禾农闲跟着覃国兴学认线路和电表。',
        { literacyDelta: 2, moraleDelta: 4, trustDelta: 3 },
        '阿禾认真把泥地上的电路图一笔一划抄进了小本子，村里娃娃也背熟了“雨天莫靠杆、湿手莫碰线”的顺口溜。红旗村迎通电的喜气漫满了整条河谷。',
      ],
      [
        '沿线木杆刷上醒目防触电红字木牌，请电工逐段复查跨河拉索稳不稳',
        '请老木匠钉二十多块涂了红字的警示木牌挂在河滩和村校旁电杆上，顺道跟县电工复查跨溪拉线，防备开春大风晃松瓷瓶。',
        { trustDelta: 3, moraleDelta: 2, canalDurabilityDelta: 2 },
        '一块块红字警示牌醒目又贴心，跨河拉索也紧了一遍。老人们拍着木杆连声叹服：“新社会办事细，咱们山沟里头也快用上电老虎咯！”',
      ],
    ],
  }),

  // -------------------- 7. 1966夏：(1966, 'summer', 5) --------------------
  buildV7Event({
    id: 'v7_daily_1966_summer_canteen',
    year: 1966,
    season: 'summer',
    step: 5,
    category: 'daily',
    venue: 'meal_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '八一傍晚的晒场夏风与老兵旧军壶',
    timeOfDay: 'dusk',
    body: [
      '一九六六年大暑傍晚，晚霞烧红了西山石峰，连轴转了半月的夏季双抢刚刚插完最后两亩晚稻。晒谷场泼过两桶凉井水，大伙儿铺开竹席摇着老蒲扇纳凉，眼看再过几日便是八一建军节。',
      '大队长梁福生解下腰间那只磕出浅坑的旧铝制军用水壶，应年轻民兵恳求讲起解放初年在桂北大山剿匪修路的往事。可笑声背后，赶圩归来的后生捎回县城大字报铺天盖地的消息，让夏风隐隐添了几分沉重。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '呼——最后两亩晚稻总算在日头落山前齐刷刷插下去了！大伙儿把竹席摊开乘乘凉，再过几天就是八一建军节，今晚卸了双抢的劲，喝口凉白开拉拉家常！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '福生叔，您腰上这只旧铝军壶用了十几年，壶腰上那个大凹坑一直没舍得敲平！给这几个刚入民兵排的后生讲讲，是不是当年剿匪在老山界磕的？',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '是五〇年冬天在桂北老山界背伤员，冻雨路滑滚下碎石坡，要不是这只军壶垫在腰侧，我这副老骨头早折进山沟了。那会儿咱想得简单——剿完匪、修通山路，让山里乡亲平平安安吃饱饭、娃娃有学上。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '福生啊，方才赶圩回来的娃说，县城大街这几天贴满了大字报，高音喇叭从早喊到黑，好些机关学堂都停了课……前些日子咱村校黑板不也冒出火药味浓的大标语么？这阵风，怕是要吹进山谷里咯。',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '外面风声紧是真，可咱们刚插下去的晚稻才返青，高坡玉米还要追肥培土。要是连村里也跟着天天停工闹腾、乡邻反目，全村两千四百口人冬天吃什么？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '山外刮什么风咱们拦不住，但红旗大队四百八十户的田不能荒、粮仓水渠不能乱、更绝不许村里人抡起拳头往自家人头上砸。大伙儿趁今晚这阵夏风好好歇息，无论往后风浪多大，记着福生这只旧军壶守过的本分！',
      },
    ],
    choices: [
      [
        '嘱咐民兵排八一前后照旧护渠巡仓、守稳村里规矩，不许借风声闹私怨',
        '趁纳凉把民兵骨干和四个队长凑到一起打好招呼：外头风向再变，大队水渠、粮仓和农时绝不能乱，乡邻有意见坐下讲理，严禁动手伤人。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: -8, movementIntensityDelta: -4 },
        '梁福生摸了摸旧军壶重重点头，民兵小伙子们齐声应承。夏夜萤火虫掠过禾苗田埂，社员们心里虽悬着外头的风声，看着支书和大队长稳如磐石，踏实了不少。',
      ],
      [
        '请梁福生和村里老兵给青年多讲几段当年剿匪修路苦日子，让大伙歇透累劲',
        '今晚暂且搁下烦心风声，听退伍老兵慢慢讲述解放初年背米修路、建设家园的艰苦往事，让连干半月双抢的全村乡亲彻彻底底松一口气。',
        { fatigueDelta: -10, moraleDelta: 4, trustDelta: 3 },
        '蒲扇轻摇，夏风吹散了满身暑热。年轻民兵听得入了神，暗暗记住了“好日子是一镐一锄垒出来的”，全村双抢落下的倦意消去了一大半。',
      ],
    ],
  }),

  // -------------------- 8. 1969秋：(1969, 'autumn', 2) --------------------
  buildV7Event({
    id: 'v7_daily_1969_smooth_hoe',
    year: 1969,
    season: 'autumn',
    step: 2,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '陈文静',
    speakerRole: '下乡知识青年',
    portrait: '/assets/portraits/chen_zhiqing.png',
    title: '潘寿山悄悄修好的那把锄头',
    body: [
      '白露晨雾还没散尽，下乡知青陈文静走进农具棚准备出工，拎起自己那把刷了小红漆记号的旧锄头却愣在原地——昨晚还满是粗毛刺、震得虎口生疼的杂木锄柄，竟被人用刨子细细推得滑溜如玉，还细心抹了薄薄一层防裂桐油！',
      '刚想问是谁帮的忙，妇女队长莫秀英便捂着嘴笑出了声，下巴朝棚外那个正扛着锄头装作若无其事往高坡走去的倔老汉努了努。',
    ],
    dialogueBeats: [
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'shocked',
        text: '咦？莫支书、秀英姐！我这把旧锄头昨晚收工时木把还毛刺扎手、铁口松得直晃，今早怎么变得又轻巧又滑溜，连木楔子都重新打得严丝合缝啦？',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '咯咯咯，还用猜嘛？昨儿二更天我去给猪添糠，看见农具棚里亮着小马灯，有人戴着老花镜蹲在长凳边“沙沙沙”推了一宿木工刨，刨花落了一鞋面呢！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'angry',
        text: '莫秀英你胡咧咧啥！我、我是嫌那根苦楝木把长毛刺，摆棚里迟早扎着队里别人，顺手推了两刨子！谁专门替城里丫头修锄头啦！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'happy',
        text: '潘大伯！前两天在坡上您还板着脸嫌我挥锄没力气、连半亩番薯地都翻不透……原来您早看见我虎口磨破皮出血啦！这把锄头拿在手里真趁手，谢谢您！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '哼！三队坡上石头多，钝锄头配粗木柄，壮劳力抡着都震手，何况你这细胳膊！别光站棚口说谢了，白露土硬，待会儿上坡记住借腰劲下锄，别傻傻光拿手腕死砸！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '哈哈，老潘这辈子嘴比山石硬、心比棉絮软。文静，往后干坡地活有不懂的只管问潘大伯，他嘴上念叨两句，一身好庄稼手艺可一点不会藏着掖着！',
      },
    ],
    choices: [
      [
        '把老农帮知青修趁手农具的暖心法子推到各队，给农具棚添两把木工刨',
        '花八块钱添两把趁手木工刨和砂纸摆在农具棚，请各队老把式趁雨天帮知青和女社员把过沉过糙的锄柄、镰把改顺手，干活既少磨泡又提效率。',
        { trustDelta: 4, moraleDelta: 4, cashDeltaYuan: -8, fatigueDelta: -3 },
        '不出三天，四个生产队的农具棚里都飘起了木刨花香。知青们抡着改得轻巧顺手的锄头下地，一天翻出来的土垄又平又深，老农和知青越处越像一家人。',
      ],
      [
        '笑呵呵顺着潘寿山的话茬打圆场留面子，夸赞三队老少传帮带的情分',
        '笑着附和老潘“确是为了大队农具耐使”，顺道在出工前夸了一句三队老把式带知青下地用心细，让倔老汉嘴角藏不住笑。',
        { trustDelta: 3, moraleDelta: 4, fatigueDelta: -2 },
        '潘寿山红着耳朵背手走上了高坡，这回上地竟破天荒放慢步子，手把手教陈文静怎么顺着石缝借力翻地，坡头时不时传来一老一少爽朗的笑声。',
      ],
    ],
  }),

  // -------------------- 9. 1971春：(1971, 'spring', 1) --------------------
  buildV7Event({
    id: 'v7_daily_1971_newborn_calf',
    year: 1971,
    season: 'spring',
    step: 1,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗大队牛棚饲养骨干',
    portrait: '/assets/portraits/ahe_youth.png',
    title: '牛棚添了头小水牛犊！',
    body: [
      '一九七一年雨水，春雨绵绵润透河谷。清晨刚过六点，二十六岁的阿禾顶着细雨一路小跑冲进大队部，裤腿溅满泥点却笑得满脸发亮——一队那头五七年便在河滩拉犁、熬过六〇年大荒的老黑母牛，昨晚后半夜顺顺当当下了一头毛茸茸的小水牛犊！',
      '大喜讯眨眼传遍村口，连修配组里正在准备迎手扶拖拉机进谷、天天摸扳手学开农机的几个小伙子，也扔下油布全跑去牛棚扒着木栅栏看热闹。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队牛棚饲养骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '有成叔！福生叔！大喜事！一队那头缺半只耳尖的老黑母牛，昨晚后半夜顺顺当当生了头毛茸茸、大眼睛亮晶晶的小公水牛犊！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '哎哟喂！咱们大队那头老功臣又添丁咯？母牛产后气顺不？小牛犊摇摇晃晃站起来吃上头口初乳没有？',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队牛棚饲养骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '精神着呢！天刚蒙蒙亮就自己支棱着四条细腿拱娘喝奶，湿毛舔干后灰扑扑软绵绵的！刚才连修配组学开拖拉机的几个小伙听见信儿，扔下扳手全挤在牛棚栅栏外头看热闹哩！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机修配组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '哈哈，我刚也凑过去瞧了一眼，壮实得很！别看咱们眼看就要迎来手扶拖拉机进山谷，可三队高坡石梯田窄巴陡峭，“铁牛”爬不上去，往后十来年还得靠咱这批壮实水牛一步一个蹄印耕出来！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'happy',
        text: '我已经从仓里称了五斤红糖和十斤嫩米糠，叫人拿温水调开送去牛棚给老母牛补身子！这头老牛五七年就拉犁、六〇年熬过荒，今儿又添新丁，咱可得像待功臣一样好好照料它！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '走，一块儿去牛棚看看小家伙！雨水贵如油，开春牛棚添新犊、山脚又要试农机，双喜临门，今年红旗大队的春耕定能打个漂漂亮亮的丰收仗！',
      },
    ],
    choices: [
      [
        '拨红糖米糠好好给老母牛坐月子，再给守了一宿的阿禾记双份夜班工分',
        '照黄月珍的提议给产后老母牛加足温红糖糠水与厚干草，给通宵接生守栏的阿禾记双份夜工，鼓励全村爱护耕牛畜力。',
        { trustDelta: 3, moraleDelta: 5, fatigueDelta: -3 },
        '老黑母牛喝了温红糖糠水很快缓过了神，小牛犊摇着细尾巴凑过来舔莫有成的掌心，逗得围在木栅栏外的老少乡亲和年轻农机手哄堂大笑。',
      ],
      [
        '带着大伙去牛棚认认新牛犊，顺道检查各队春耕前的农具与耕牛排班',
        '一行人热热闹闹到牛棚添了份喜气，随后顺脚巡查了各队牛棚干草和木犁铁耙维修进度，把开春牛耕与农机衔接提前排妥。',
        { trustDelta: 3, moraleDelta: 4, fatigueDelta: -2 },
        '小牛犊很快成了村里娃娃放学必去探望的小明星，各生产队春耕前的农具与耕牛班次也排得井井有条，大伙儿满心欢喜等着开犁。',
      ],
    ],
  }),

  // -------------------- 10. 1971秋：(1971, 'autumn', 5) --------------------
  buildV7Event({
    id: 'v7_daily_1971_cold_dew_pipe',
    year: 1971,
    season: 'autumn',
    step: 5,
    category: 'daily',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    title: '霜降夜里，老农与支书的旱烟袋',
    body: [
      '霜降夜里的桂北山谷格外冷清。九一三事件的密件与大会传达刚刚震动了整座山谷，曾高悬墙头的大标语悄然撤下，几个年轻社员收工后站在墙根底下议论纷纷，空气里漂着说不出的迷茫。',
      '五十岁的莫有成独自坐在晒谷场冰凉的青石阶上望着漆黑山影出神。七十四岁的老贫农黄阿满拄着竹拐杖缓缓走近，挨着他坐下，掏出铜锅旱烟袋划燃一根火柴，在微弱橘光里说出了一句朴素却重逾千斤的真理。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '有成，这几天从公社传达完回来，你晚饭扒拉两口就放筷子，夜里老一个人坐晒坪石阶上发呆。把旱烟袋接过去抽一口，心里堵得慌吧？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'sad',
        text: '阿满伯，九一三这件大事传下来，前几年天天喊得震天响的人一夜之间叛逃出境……昨儿夜里我听见几个后生嘀咕，说以后大喇叭里喊的口号到底还能信几分。我当了十四年支书，今夜头一回觉着肩头沉得发闷。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '（划燃火柴点着旱烟，吐出一团慢慢散进夜雾的白烟）有成啊，我活了七十多岁，见过清末的兵、民国的苛捐、土匪的枪，也见过这十几年一阵接一阵的风。你问我老百姓心里到底信什么？',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '（拿旱烟杆轻轻磕了两下青石板）上面风浪再大，地里的稻子不骗人！你多挑一担清渠水、多沤一担农家肥、过秤时不短社员一两干谷，秋天它就实打实沉甸甸长出黄谷穗。咱们把渠修好、把账算清，日子总得往前过。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '（沉默良久，深深吸了一口清冽秋风，拍住老人枯瘦却温暖的手背）阿满伯，你这一句话，比十篇长文章还叫人清醒。明早天一亮，我就跟四个队长下地查冬修渠坝、核实秋收公秤——不管山外刮什么风，红旗村的稻子和明白账，绝不糊弄！',
      },
    ],
    choices: [
      [
        '陪阿满伯抽完这袋旱烟，下定决心今后少喊空口号、狠抓农田水利与明白账',
        '把老人这句“地里的稻子不骗人”牢牢记进心里，今后大队少搞虚浮表态，把每一份精力都落在修渠、农机、明账和乡亲碗里的实米上。',
        { trustDelta: 5, moraleDelta: 4, fatigueDelta: -6, movementIntensityDelta: -6 },
        '秋风吹散了心头的阴霾。次日清晨，莫有成卷起裤脚准时出现在干渠坝头上，大伙儿看见支书眉眼重新透出踏实劲儿，议论散去，下田的脚步又稳了起来。',
      ],
      [
        '请阿满伯明早一块儿去各队晒场和田头转转，用实在话稳住年轻社员的心神',
        '邀村里最受敬重的黄阿满次日清晨陪着走遍四个生产队，和年轻后生、知青拉拉家常，把“干好农活、过好日子”的实在道理传遍山谷。',
        { trustDelta: 5, moraleDelta: 5, fatigueDelta: -4, movementIntensityDelta: -5 },
        '黄阿满叼着旱烟袋在各队晒坪走了半圈，三言两语便逗笑了愁眉苦脸的后生们。大伙儿重新抡起连枷打谷，清脆的打谷声很快盖过了秋夜的迷茫。',
      ],
    ],
  }),

  // -------------------- 11. 1972夏：(1972, 'summer', 2) --------------------
  buildV7Event({
    id: 'v7_daily_1972_stethoscope',
    year: 1972,
    season: 'summer',
    step: 2,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '梁春莲',
    speakerRole: '红旗大队赤脚医生',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    title: '梁春莲药箱里的新听诊器',
    body: [
      '一九七二年芒种，红旗大队的农村合作医疗已稳稳运转了三年多。四十岁的赤脚医生梁春莲兴冲冲从县卫生院领奖归来，刚进晒谷场便从旧红十字木药箱最里层，小心翼翼捧出一副闪着银光的崭新橡皮管听诊器。',
      '放学路过的几个娃娃立刻团团围上来，梁春莲笑着蹲下身，把听诊器耳塞轻轻戴在一个光头小娃耳朵上，让他听见了自己胸口里“扑通扑通”有力跳动的心跳声。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '莫支书！快瞧我从县卫生院捧回来的宝贝！咱大队合作医疗办得扎实、账目清，县里嘉奖了一笔药械费，我又把攒下的补贴折进去一点，总算给村卫生室换回一副正经听诊器啦！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '哎呀，这银亮亮的小圆片往胸口一贴，就能听清肺里和心里的动静？春莲你快给这几个刚放学跑过来的小馋猫听听，他们眼珠子都快黏上去了！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '来，小虎别动，耳塞戴稳咯——听见没有？“扑通、扑通、扑通！”像不像村口水碓打米一样有劲儿？等你们长大了，也要认真读书学本事，把咱红旗山谷建得比城里还漂亮！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '哈哈，春莲大夫，顺手也给老汉我这副老风箱肺听听呗！过去山里人闹个高烧咳嗽，只能拿手背摸摸额头、灌碗姜汤硬扛；如今咱村有药柜、有草药园、还有了听诊器，连生病心里都有底气咯！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'normal',
        text: '阿满伯呼吸顺畅得很，就是天热了别再光着膀子睡门洞穿堂风！莫支书，趁双抢大忙还没到，我想拿这新听诊器给全村老人和娃娃普查一遍身子，造本村医疗健康簿。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '太好了！当年背着竹篓爬石山采草药的小姑娘，如今真真切切撑起了两千四百口人的健康半边天！卫生室缺纸笔和常备药，尽管报单子，大队全力兜着！',
      },
    ],
    choices: [
      [
        '支持梁春莲趁农闲给全村老少做夏前体检登记，公益金补足常用夏防药品',
        '由大队公益金添置一批夏防退烧药、清凉油和登记簿，支持梁春莲走遍四个生产队给老人娃娃逐个听诊记档，防病在双抢前头。',
        { trustDelta: 4, moraleDelta: 4, fatigueDelta: -5, publicWelfareDelta: -15 },
        '接下来半月，梁春莲脖子上挂着银亮听诊器走遍四队院坝，把每个老人和娃的旧疾过敏记得一清二楚。乡亲们都说，看见春莲大夫的笑脸，病就先好了一半。',
      ],
      [
        '请春莲挑两名识字机灵的村里女青年跟着学听诊识草药，培养医疗接班人',
        '趁着有了新器械，安排两位读过村校高小的细心女青年跟着梁春莲学认中草药、量体温和用听诊器，让合作医疗室人手更宽裕。',
        { trustDelta: 3, moraleDelta: 4, literacyDelta: 2, fatigueDelta: -3 },
        '两名女青年戴上听诊器学得格外认真，没过一月便能帮着熬防暑凉茶、记病例账。卫生室门口天天晒满飘香的草药匾，成了山谷里最叫人安心的地方。',
      ],
    ],
  }),

  // -------------------- 12. 1983春：(1983, 'spring', 3) --------------------
  buildV7Event({
    id: 'v7_daily_1983_banyan_farewell',
    year: 1983,
    season: 'spring',
    step: 3,
    category: 'daily',
    venue: 'meal_meeting',
    speakerName: '莫有成',
    speakerRole: '红旗大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    title: '二十六年，合账前的最后一次晒坪闲话',
    timeOfDay: 'dusk',
    body: [
      '一九八三年春分，春和景明，暖阳洒在晒谷场那棵枝繁叶茂的大榕树下。惊蛰拉起的田埂丈量绳刚刚收起，离谷雨封存二十六年集体总账的日子越来越近。',
      '六十二岁、两鬓花白的莫有成提着旧铁皮茶壶走了过来，石桌边已围坐着八十六岁白发苍苍的黄阿满、六十八岁背微驼却硬朗的梁福生、双鬓添霜的莫秀英、八十岁的老会计覃德全，还有从当年河滩吹笛放牛娃长成结实农机手的三十八岁大阿禾。',
      '一壶粗茶倒满六只粗瓷碗，二十六年的风雨、荒年、灯火与情分，在春风轻拂的老榕树荫下缓缓流淌开来。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '今儿春分天暖，惊蛰田埂丈量绳刚收，离合上最后一本集体总账也没几天了。难得咱们这帮老伙计凑齐了，大榕树下喝壶粗茶、晒晒春阳。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '有成啊，我这老糊涂眼一闭，还清清楚楚记得一九五七年白露那个清晨——那会儿你才三十六岁，一头黑亮短发，卷着裤脚蹲在泥砖粮仓门口一点点核湿谷。一眨眼，二十六年过去咯。',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（拍着身旁大阿禾宽厚的肩膀，眼角发红）谁能想到呢？当年光着脚丫子坐水牛背上吹竹笛、摸田螺的十二岁小阿禾，如今手握方向盘开着大队手扶拖拉机，成了全公社最利索的农机手！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'happy',
        text: '福生叔，我现在每次开“铁牛”经过河滩老牛棚，耳朵里还像听见当年那头缺耳朵老黑牛的铜铃声呢！要不是五七年有成叔叫我去夜校认字、六四年国兴哥蹲在泥地上教我画电线图，我哪有今天这手吃饭的本事！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'sad',
        text: '往后田包到各家各户，乡亲们手脚放开，肯定越过越红火。可我心里头总有点舍不得……等咱们这辈人走不动了，后生们还会记得吗？山上这水库、石渠、电线杆、村校和医疗室，是四百八十户人一担担石头、熬过荒年风浪，手拉手垒起来的。',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队老会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '秀英别落泪，我把一九五七年到一九八三年的二十六本总账、每次大会记事、还有水渠和电线的工程图，全用桐油纸包严实收进木箱了。田可以分户耕，可咱们红旗村二十六年流过的汗、结下的情分，都留在这座山谷、流在这渠水里咯！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（缓缓端起粗瓷茶碗，环顾陪自己走过二十六载风雨的老乡亲，声音微哑却笑得敞亮）来，以茶代酒！敬一九五七年白露那个清晨，敬咱们一起扛过的荒年和风浪，也敬红旗村四百八十户往后越走越宽的日子！',
      },
    ],
    choices: [
      [
        '将二十六年老账簿、水渠图纸与老乡亲的寄语拓存进村档案箱，留给后人作念想',
        '请老会计和陈文静、阿禾一道把二十六年重要工程账簿、干渠走向图和老伙计们的口述录妥帖装进杉木档案箱，让红旗村的来路代代相传。',
        { trustDelta: 5, moraleDelta: 5, fatigueDelta: -10, literacyDelta: 1 },
        '春风穿过老榕树叶，沙沙作响。六只粗瓷茶碗轻轻碰在一处，清澈的茶水映着蓝天青峰——二十六年的苦乐与坚守，化作满谷不散的暖意。',
      ],
      [
        '喝完这碗茶，一行老伙计沿着石渠从河滩走到山塘水口再巡最后一回',
        '趁春光正好，莫有成扶着黄阿满，和大阿禾、梁福生、莫秀英沿着亲手修起来的青石干渠慢慢走了一遍，亲眼看看二十六年攒下的山河家底。',
        { trustDelta: 6, moraleDelta: 6, fatigueDelta: -8, canalDurabilityDelta: 2 },
        '清冽的山塘水顺着石渠哗哗流进绿油油的春田，远处的村校传出朗朗读书声，拖拉机突突驶过机耕道。老人们站在渡槽边相视一笑，这一生没有白忙。',
      ],
    ],
  }),
];

// ============================================================================
// 三、10 种时代政治气候的大队高音喇叭播报词与【季节 × 天气 × 时代】100% 自洽选择器
// ============================================================================

export const V7_BROADCAST_TICKERS: Record<PoliticalClimateMode, string[]> = {
  normal_construction: [
    '勤俭办社、账目公开，把每担公粮称准、把每条水渠修牢，靠双手过上红火日子！',
    '农闲夜校今晚七点半准时开课，老会计教斤两折干珠算口诀，欢迎青年和妇女同志踊跃参加！',
    '各生产队抓紧巡查干渠与水口轮灌次序，田头干活注意劳逸结合、及时护好耕牛！',
    '严格落实“六勤”下地与同号双联过秤制度，粮仓账实公开，让四百八十户社员心里有底！',
  ],
  leap_frenzy: [
    '鼓足干劲，力争上游，多快好省地建设社会主义！各生产队掀起农田水利建设高潮！',
    '红旗人民公社广播：公社号召各大队比学赶帮超，苦战五十天，实打实把水利水肥抓上去！',
    '大队部紧急通知：农忙与修渠劳力统一调度，请各生产队长晚饭后速到大队部核对任务！',
    '公共食堂开饭钟声已响，请社员带齐饭票有序打饭，厉行节约，绝不浪费一粒粮食！',
  ],
  adjustment_recovery: [
    '传达中央《十二条》紧急指示：彻底纠正“共产风”，坚决退赔平调财物，尊重生产队所有权！',
    '贯彻《农村人民公社工作条例》：三级所有，队为基础，按劳分配，办好社员自留地！',
    '齐心互助保民生：各队照顾好五保老人与弱劳力多口户，把每斤口粮实实在在分到户！',
    '生产第一线！各生产队抓紧修渠蓄水、精选良种、大积农家肥，打好粮食翻身仗！',
  ],
  four_cleanups: [
    '开展社会主义教育运动：清账目、清仓库、清财物、清工分，账单张榜公布接受贫下中农监督！',
    '工作组与大队部联合通知：干部坚持同吃、同住、同劳动，逐笔核实历年往来账目！',
    '发扬实事求是作风：有错必纠、账实相符，既不隐瞒护短，也不乱扣帽子冤枉好人！',
    '广西壮族自治区生产通知：清账促生产、清工鼓干劲，稳步推进山坡石堰梯田建设！',
  ],
  red_guard_storm: [
    '抓革命，促生产！严格遵守文斗纪律，坚决反对武斗，绝不许耽误农时与水渠管护！',
    '传达中央重要通知：一切下乡串连人员不得干扰生产队耕作、放水与粮仓看守！',
    '各生产队注意：午休组织读报学习，早晚按时出工护渠保粮，保证集体财产安全！',
    '团结大多数群众和好干部：大队账册、水渠和农具属集体所有，任何人不得哄抢损毁！',
  ],
  lin_biao_shock: [
    '党支部传达通知：坚持实事求是，把精力集中到田间管理、水利岁修和农机生产上来！',
    '各生产队注意：反对空头形式与浮夸作风，田间管理讲科学，工分考核看实效！',
    '农机修配组广播：手扶拖拉机已完成保养，请各队提前清好机耕道并核对农机排班！',
    '赤脚医生梁春莲提醒：早晚温差大，请老人幼儿注意添衣保暖，有发烧咳嗽及时来合作医疗室！',
  ],
  criticize_tail: [
    '农业学大寨，苦干加巧干！各队建好高标准石堰梯田，力争粮食稳产再上新台阶！',
    '公社会议精神传达：加强集体副业统一管理，规范自留地与家庭副业边界，壮大集体经济！',
    '喜讯！峡谷小水电并网运行稳当，严禁在电线杆下堆放柴草，注意农电安全！',
    '夜校与农技扫盲班今晚开讲：学完报端精神后，由覃国兴讲授电动水泵与农机保养！',
  ],
  national_mourning: [
    '沉痛悼念伟大领袖和导师毛主席……大队部下半旗志哀，请全体社员肃静默哀。',
    '红旗大队治丧通知：追悼大会将在晒谷场举行，请各队佩戴黑纱白花有序入场。',
    '化悲痛为力量：追悼期间停止一切娱乐活动，各生产队坚守岗位，照常做好管水与守仓。',
    '山谷静默，旗降半杆：老少乡亲互相照应，稳住农田生产，不负二十年建设家园的心血。',
  ],
  post_gang_turn: [
    '特大喜讯！党中央一举粉碎“四人帮”反革命集团！各生产队敲锣打鼓、热烈欢庆伟大胜利！',
    '大队广播：拨乱反正抓生产，恢复农活定额验收与技术考工制度，凭真本事上岗进厂！',
    '峡谷小水电与排灌站高效调度中，电碾磨坊照常开放，方便全村社员安心生产！',
    '春风送暖山谷清：大队俱乐部重新排演桂北彩调山歌，农闲夜晚晒谷场与乡亲同乐！',
  ],
  reform_transition: [
    '传达党的十一届三中全会精神：国家大幅提高夏粮统购价格，减轻社队负担，鼓励多种经营！',
    '大队部通知：各生产队组织社员讨论联产计酬与责任制方案，充分听取四百八十户乡亲意见！',
    '田间水利与农机提醒：科学种田不松懈，干支渠水口与机耕道归集体共用，严禁私挖阻断！',
    '二十六年集体家底清账公示中：五保老人供养、合作医疗室与水库岁修方案交群众大会公决！',
  ],
};

export interface BroadcastTermOptions {
  year: number;
  season: Season;
  solarTermIndex: number;
  weatherState: GameState['weatherState'];
  climate: PoliticalClimateMode;
  halfMastMourning?: boolean;
  storyFlags?: Record<string, boolean>;
}

function pickByIndex(pool: readonly string[], idx: number): string {
  const safe = ((Math.floor(idx) % pool.length) + pool.length) % pool.length;
  return pool[safe];
}

/**
 * 季节 + 天气 + 政治气候 100% 自洽的大队高音喇叭播报词选择器：
 * - 冬季（立冬至大寒）绝不出现“天气转热 / 喝生沟水 / 翻晒稻谷 / 双抢”；
 * - 雨天（monsoon_rain / typhoon_gust）绝不出现“明天晴好 / 抓紧翻晒”；
 * - 旱天（spring_drought）播报分水轮灌、守闸护苗与保墒抗旱；
 * - 1976.09 国丧期播报降半旗与肃穆追悼；
 * - 1971 秋九一三保密期绝不泄露任何林案或“批林”内容；
 * - 1979–1983 改革开放期绝不残留文革批斗口号。
 */
export function getWeatherAwareBroadcastForTerm(opts: BroadcastTermOptions): string {
  const termMod = ((Math.floor(opts.solarTermIndex) % 24) + 24) % 24;
  const isDoubleRush = opts.season === 'summer' && termMod >= 22;
  const isCoopEra =
    opts.year < 1958 ||
    (opts.year === 1958 &&
      (opts.season === 'winter' || opts.season === 'spring' || opts.season === 'summer'));
  const isReformEra = opts.year >= 1979 || opts.climate === 'reform_transition';
  const isContractEra = opts.year >= 1983;
  const orgUnit = isCoopEra ? '红旗社' : '红旗大队';
  const hqName = isCoopEra ? '社部' : '大队部';
  const isRain = opts.weatherState === 'monsoon_rain' || opts.weatherState === 'typhoon_gust';
  const isDrought = opts.weatherState === 'spring_drought';
  const isColdDewWind = opts.weatherState === 'cold_dew_wind';
  const isMourning = Boolean(opts.halfMastMourning) || opts.climate === 'national_mourning';
  const is1971Autumn = opts.year === 1971 && opts.season === 'autumn';

  // 1) 1976年9月国丧期（兼顾天气与季节边界）
  if (isMourning) {
    if (isRain) {
      return '山谷静默，旗降半杆：追悼期间停止一切娱乐活动，各生产队冒雨抢收晒席、用桐油布苫盖谷垛，照常巡渠守仓。';
    }
    if (isDrought) {
      return '山谷静默，旗降半杆：追悼期间停止一切娱乐活动，各生产队照常守闸抗旱保苗、守护粮仓与水口。';
    }
    if (opts.season === 'winter') {
      return '沉痛悼念伟大领袖和导师毛主席：追悼期间停止一切娱乐活动，各生产队照常做好牛棚防寒、守仓与冬修水利。';
    }
    return pickByIndex(
      [
        '沉痛悼念伟大领袖和导师毛主席……大队部下半旗志哀，请全体社员肃静默哀。',
        '红旗大队治丧通知：请各队佩戴黑纱白花有序前往晒谷场参加追悼大会，停止一切娱乐活动。',
        '山谷静默，旗降半杆：追悼期间各生产队坚守岗位，照常做好秋收管水与粮仓看守。',
      ],
      opts.solarTermIndex,
    );
  }

  // 2) 1971秋九一三保密纪律期（绝不公开广播林案或“批林”）
  if (is1971Autumn) {
    if (isRain) {
      return '大队广播：秋雨来袭，各队抓紧抢收晒席、用桐油布苫盖谷垛并巡渠防涝；今晚支部安排学习，值班同志另行补课。';
    }
    if (isDrought) {
      return '大队广播：各队按序分水轮灌、守闸保墒；今晚支部安排学习，值班护渠同志另行补课。';
    }
    if (isColdDewWind) {
      return '大队广播：寒露风至，晚稻灌浅水护穗保温，守好仓门和水口；今晚支部安排学习，值班同志另行补课。';
    }
    return pickByIndex(
      [
        '各生产队按序收割过秤、轮班抢晒晚稻，守好仓门和水口，严禁无单出谷。',
        '今晚党支部安排学习，请党员按时到齐，各队值班守仓护水同志另行补课。',
        '秋收农忙期间请各队抓紧工时验收与水渠巡检，四队林坡按班次照常采收油桐八角。',
      ],
      opts.solarTermIndex,
    );
  }

  // 3) 暴雨 / 台风天气覆盖（严禁出现“晴好 / 翻晒”）
  if (isRain) {
    if (opts.season === 'winter') {
      if (isReformEra) {
        return pickByIndex(
          [
            '冬雨防涝广播：各户注意清疏排水沟、巡查共用水库干渠险段防渗滑，农机具入棚苫盖防雨锈蚀！',
            '冬雨连绵，请照看五保老人与弱户屋瓦防漏、粮草防潮，大队修配厂与电碾磨坊照常服务。',
          ],
          opts.solarTermIndex,
        );
      }
      return pickByIndex(
        [
          `${orgUnit}广播：冬雨绵绵，各队巡查干渠与山塘溢洪口防洪防塌，用桐油布压石苫盖草料与粮垛，关严仓门防潮！`,
          `${hqName}提醒：雨天山道湿滑，四队暂停冒雨砍蔗挑运，牛棚垫足干稻草防寒防湿，冬夜扫盲夜校照常开课！`,
        ],
        opts.solarTermIndex,
      );
    }
    if (isContractEra) {
      return pickByIndex(
        [
          '雨天急报：各承包户抓紧抢收晒席、用桐油布压石苫盖谷垛，管水小组立即巡查干渠渡槽防洪排涝！',
          '风雨交加，请各户关严粮垛防返潮霉变、清通田间排水沟，农机具及时入棚苫盖避雨！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isReformEra) {
      return pickByIndex(
        [
          '雨天急报：各生产队与作业组抓紧抢收晒席、用桐油布压石苫盖谷垛，管水员立即巡查干渠渡槽防洪排涝！',
          '风雨交加，请各队关严仓门防返潮霉变、清通田间排水沟，大队农机具及时入棚苫盖避雨！',
        ],
        opts.solarTermIndex,
      );
    }
    return pickByIndex(
      [
        `${orgUnit}紧急广播：阴雨来袭，各队立即抢收晒席，用桐油布压石苫盖谷垛，绝不让粮食淋雨返潮！`,
        `${hqName}巡渠通知：降雨水位上涨，民兵与管水员分班巡查干渠防洪排涝，泥砖粮仓关严门窗防返潮！`,
        '风雨提醒：各生产队及时清通田埂排水沟防涝渍倒伏，待晒湿谷先垫高通风严防捂芽发霉！',
      ],
      opts.solarTermIndex,
    );
  }

  // 4) 旱情天气覆盖
  if (isDrought) {
    if (opts.season === 'winter') {
      return pickByIndex(
        [
          `${orgUnit}抗旱广播：冬旱少雨，各队抓紧封堵山塘干渠渗漏点、蓄水保墒，优先保住越冬作物与人畜饮水！`,
          `${hqName}水利通知：枯水期旱情露头，管水员盯紧水位严禁私挖截流，集中修固保水石堰！`,
        ],
        opts.solarTermIndex,
      );
    }
    if (isContractEra) {
      return pickByIndex(
        [
          '旱情播报：管水小组按契约轮次开闸分水，各承包户守闸护苗、保墒抗旱，严禁私自截断共用水渠！',
          '春旱提醒：抽水机错峰提水补灌，优先保住河谷与缓坡秧田底墒，渠尾弱户按轮次照常分水！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isReformEra) {
      return pickByIndex(
        [
          '旱情播报：管水员按各队轮灌次序开闸分水，各生产队作业组守闸护苗、保墒抗旱，严禁私自截断共用水渠！',
          '春旱提醒：抽水机错峰提水补灌，优先保住河谷与缓坡秧田底墒，二队渠尾按班次照常分水！',
        ],
        opts.solarTermIndex,
      );
    }
    return pickByIndex(
      [
        `${orgUnit}抗旱广播：旱情吃紧，各生产队严格按上游下游分水轮灌、守闸护苗，绝不许私挖堵截！`,
        `${hqName}水利通知：二队渠尾与三队高坡抓紧保墒抗旱，沿干渠排查暗渗漏口，抽水机优先保住关键秧田！`,
        '农技提醒：旱情期间无水保墒高坡切忌盲目抢插双季稻，改播耐旱玉米红薯保住全社口粮！',
      ],
      opts.solarTermIndex,
    );
  }

  // 5) 寒露冷风覆盖
  if (isColdDewWind) {
    return pickByIndex(
      [
        '气象急报：寒露冷风来袭，晚稻扬花灌浆田块请及时灌浅水保温护穗，防止低温空秕减产！',
        '卫生室提醒：寒露风起早晚寒凉，请老人与幼童注意添衣保暖，有发烧咳嗽及时来卫生室就诊！',
      ],
      opts.solarTermIndex,
    );
  }

  // 6) 晴好天气：按【季节 × 时代/政治气候】精确匹配
  if (opts.season === 'winter') {
    if (isReformEra) {
      return pickByIndex(
        [
          '冬修水利通知：各户按约轮班清淤砌石、检修共用水库干渠，农机修配厂冬季保养农机随时开单！',
          '村务公示：冬春五保老人供养、合作医疗室周转与水库岁修方案张榜公开，欢迎四百八十户随时核查！',
          '冬闲科普夜校今晚开讲科学种田与农机保养，各户合理管护山坡油桐林地，准备开春备耕！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isCoopEra) {
      return pickByIndex(
        [
          '红旗社冬修通知：趁枯水期清淤砌石修固干渠与山塘，四队排定甘蔗砍运榨期，照实记工记石方！',
          '牛棚防寒保暖：请饲养员加厚防风稻草帘、熬热米糠汤保牛过冬，核查五保老人与弱户过冬口粮！',
          '扫盲珠算夜校今晚七点半准时开课，老会计覃德全教斤两折干珠算口诀，欢迎社员踊跃学算！',
        ],
        opts.solarTermIndex,
      );
    }
    switch (opts.climate) {
      case 'leap_frenzy':
        return pickByIndex(
          [
            '红旗大队冬修动员：趁枯水期清淤砌石筑山塘，牛棚加草防寒保膘，护好来年春耕畜力！',
            '公共食堂冬季通知：备足干柴防寒、做好薯菜冬储，按票有序打饭，保障老人娃儿喝上热粥！',
            '四队冬管广播：抓紧砍运宿根甘蔗赶榨期，农闲夜校继续扫盲学算，积肥备耕迎新春！',
          ],
          opts.solarTermIndex,
        );
      case 'adjustment_recovery':
        return pickByIndex(
          [
            '寒冬度荒齐心互助：大队干部顶班守牛棚添炭保膘，各队照顾好三十位五保老人与弱劳力多口户！',
            '贯彻《农业六十条》：趁枯水冬闲清淤补砌青石干渠，盘点耕牛农具、堆沤冬肥并保护社员自留地！',
            '腊月农村俱乐部排演彩调山歌与扫盲夜算班，各队算清全年工分分值，迎春备耕养足精神！',
          ],
          opts.solarTermIndex,
        );
      case 'four_cleanups':
        return pickByIndex(
          [
            '开展四清社教与冬修并进：账目、仓库、财物、工分张榜公布，干部同社员同吃同住同挑石砌堰！',
            '冬至枯水施工通知：三队高坡石堰梯田按实测坡度记工验收，牛棚加草防寒确保壮牛过冬！',
          ],
          opts.solarTermIndex,
        );
      case 'red_guard_storm':
        return pickByIndex(
          [
            '抓革命，促生产！冬季农闲严守文斗纪律，水库石渠清淤砌石与牛棚防寒保暖照常推进！',
            '大队部冬季通知：翻检封存稻种防潮防蛀，四队砍蔗榨糖保现款，农闲读报学习不误备耕！',
          ],
          opts.solarTermIndex,
        );
      case 'lin_biao_shock':
        return pickByIndex(
          [
            '批林整风见实效：各队集中精力冬修石堰、清淤干渠，修配班趁冬闲全面检修手扶拖拉机与水泵！',
            '寒冬保畜与保健通知：牛棚加厚防风草帘防冻，赤脚医生提醒老人幼童添衣防寒，预防冬咳！',
          ],
          opts.solarTermIndex,
        );
      case 'criticize_tail':
        return pickByIndex(
          [
            '农业学大寨冬修会战：各队砌筑高标准石堰梯田、清淤干渠，保障峡谷小水电冬夜稳压供电！',
            '夜校与农技班通知：今晚讲授电动水泵与小水电安全规程，严禁在电线杆下堆放柴草，注意冬季防火！',
          ],
          opts.solarTermIndex,
        );
      case 'post_gang_turn':
        return pickByIndex(
          [
            '拨乱反正抓备耕：各生产队恢复冬修石方定额验收，修配厂公开考工保养机具，牛棚做好防寒保暖！',
            '冬夜山谷气象一新：大队俱乐部重新排演桂北彩调山歌，扫盲珠算夜校与农技讲座如期开课！',
          ],
          opts.solarTermIndex,
        );
      default:
        return pickByIndex(
          [
            `${orgUnit}冬修通知：趁枯水期清淤砌石加固干渠与山塘，四队抓紧砍蔗榨糖保现款！`,
            '牛棚防寒保暖与夜校通知：加厚防风草帘护牛过冬，扫盲珠算夜校今晚七点半准时开课！',
          ],
          opts.solarTermIndex,
        );
    }
  }

  if (opts.season === 'spring') {
    if (isContractEra) {
      return pickByIndex(
        [
          '春耕丈量与管水提醒：干支渠轮灌与共用机耕道归集体统筹，相邻田块提倡预约手扶机连片代耕！',
          '春播广播：三队高坡抢墒点播春玉米红薯，四队管护油桐八角春梢，水库岁修与五保供养按约核验！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isReformEra) {
      return pickByIndex(
        [
          '传达十一届三中全会精神：国家提高夏粮统购价格，各生产队科学浸种育秧、联产到组抓稳春耕！',
          '春耕广播：干支渠轮灌与农机代耕由大队统一调度，三队高坡抢墒点播玉米红薯，四队管护油桐八角春梢！',
          '集体家底摸底公示中：各队按实际地力排定春耕责任与超产奖励，鼓励正当发展多种经营！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isCoopEra) {
      return pickByIndex(
        [
          '红旗社春耕通知：立春雨水后按海拔分批浸种催芽，气温未稳前切忌过早落谷烂秧，排定耕牛班次！',
          '一队二十亩配对试验田开春插桩，老农与青年共同见证过秤；三队高坡抢墒点播春玉米！',
          '春荒预防提醒：各队复查弱户青黄不接存粮，修理木犁铁耙、关闸蓄春水保秧田！',
        ],
        opts.solarTermIndex,
      );
    }
    if (opts.year === 1976 && opts.climate === 'criticize_tail') {
      return pickByIndex(
        [
          '反击右倾翻案风、狠抓春耕生产两手都不松！各队抗春旱、防倒春寒护紧早稻秧田，田头学习与排工照常！',
          '公社春播通知：倒春寒夜里加盖稻草护秧苗，大批判专栏按农闲排班出墙报，绝不误了河谷插秧农时！',
        ],
        opts.solarTermIndex,
      );
    }
    if (opts.climate === 'red_guard_storm') {
      return pickByIndex(
        [
          '抓革命，促生产！落实中央春耕指示，白天下田抢农时犁耙插秧，绝不干扰生产队排班放水！',
          '严守文斗纪律护春耕：田头“诸葛亮会”照常排工验活，高坡玉米与河谷早稻抢墒播栽！',
        ],
        opts.solarTermIndex,
      );
    }
    if (opts.climate === 'adjustment_recovery') {
      return pickByIndex(
        [
          '贯彻《农业六十条》：队为基础排稳春耕牛班，公道划好社员自留地并抓紧修渠蓄春水！',
          '春耕生产第一线！各生产队精选良种、大积农家肥，高坡无水田块切忌盲目强插双季稻！',
        ],
        opts.solarTermIndex,
      );
    }
    return pickByIndex(
      [
        `${orgUnit}春耕广播：按节气浸种炼秧、犁耙水田，施足底肥并试用矮秆良种，防盲目偏施晚氮！`,
        `${hqName}春管通知：清疏秧田排水沟并关闸蓄水，农机班与老牛把式按地势分区配合下田！`,
      ],
      opts.solarTermIndex,
    );
  }

  if (opts.season === 'summer') {
    if (opts.year === 1968 && opts.climate === 'red_guard_storm') {
      return pickByIndex(
        [
          '公社紧急广播：抓革命、促生产、严守山村水口与粮仓秩序！各队双抢照常排工，严禁擅自离队卷入外头纠纷！',
          '大队高音喇叭播报：盛夏炎热切勿喝生沟水，田头凉茶桶照常送达；山外风声紧，全村互照家门、先保稻谷归仓！',
        ],
        opts.solarTermIndex,
      );
    }
    if (isDoubleRush) {
      if (isReformEra) {
        return pickByIndex(
          [
            '双抢紧要关头：早稻抢收脱粒、晚稻抢插不误农时！天气转热切勿喝生沟水，田头防暑凉茶桶已备妥！',
            '农忙护航广播：修配厂手扶机与电碾全天待命支援双抢，注意清积水灭蚊防疟疾、保劳逸结合！',
          ],
          opts.solarTermIndex,
        );
      }
      return pickByIndex(
        [
          `${orgUnit}双抢急令：小暑大暑抢收早稻、抢插晚稻分秒必争！基建工地农忙停工回援大田！`,
          '卫生站夏防急告：天气转热，下田切勿喝生沟水！各队田头金银花青蒿防暑凉茶桶已送达，灭蚊防疟疾！',
          `${hqName}抢收提醒：早稻割净脱粒须摊晒干透再过同号双联秤入仓，严禁将刚打湿谷直接封进主仓！`,
        ],
        opts.solarTermIndex,
      );
    }
    if (isReformEra) {
      return pickByIndex(
        [
          '夏管广播：早稻拔节孕穗科学管水施肥，电灌站与修配班全力保障灌溉与脱粒机检修迎双抢！',
          '夏防卫生提醒：入夏湿热，清扫沟渠积水灭蚊防疟疾，喝熟水凉茶、不喝生沟水，备足晒席迎早稻！',
        ],
        opts.solarTermIndex,
      );
    }
    return pickByIndex(
      [
        `${orgUnit}夏管通知：早稻分蘖拔节抓紧除草追肥，管水员沿干渠巡查暗渗漏口并做好前汛排涝准备！`,
        '卫生站夏季提醒：天气渐热，切勿趴沟喝生沟水！清扫积水灭蚊防疟疾，提前备妥晒席脱粒机迎双抢！',
      ],
      opts.solarTermIndex,
    );
  }

  // opts.season === 'autumn' && clear
  if (opts.year === 1980 && isReformEra) {
    return pickByIndex(
      [
        '秋收通知：趁晴抢晒晚稻干谷归仓，各队核清统购超购售粮收据与作业组联产实账，按时过双联秤！',
        '大队广播：青石干渠轮灌与农机保养由大队统一调度，四队油桐八角有序采收过磅，秋后账册公开张榜！',
      ],
      opts.solarTermIndex,
    );
  }
  if (opts.year === 1981 && isReformEra) {
    return pickByIndex(
      [
        '秋收通知：趁晴抢晒晚稻干谷归仓，同时各生产队就水渠共管与生产责任制办法充分听取社员意见！',
        '公社广播：留村与返城知青工分账目逐户核清，四队油桐八角有序过磅，秋后账册公开张榜！',
      ],
      opts.solarTermIndex,
    );
  }
  if (opts.year === 1982 && isReformEra) {
    return pickByIndex(
      [
        '秋收与清产广播：趁秋晴抢晒晚稻归仓，各队同步核对固定财产卡片、干渠清淤责任与五保供养底册！',
        '大队广播：贯彻落实中央一号文件与广西两项试行办法，专业承包、联产到组与护渠护林各守章程！',
      ],
      opts.solarTermIndex,
    );
  }
  if (isContractEra) {
    return pickByIndex(
      [
        '秋高气爽，各承包户抓紧晴好天翻晒晚稻、晒干归仓；大队电碾磨坊错峰开放，公粮提留按契约过秤结清！',
        '集体家底与秋收清账公示中：水库清淤与五保供养按约核验，四队油桐八角有序采收过磅！',
      ],
      opts.solarTermIndex,
    );
  }
  if (isReformEra) {
    return pickByIndex(
      [
        '秋高气爽，各生产队与作业组抓紧晴好天翻晒晚稻归仓；大队电碾磨坊错峰开放，公粮统购按实过秤结清！',
        '秋收清账公示中：水库干渠岁修、农机保养与五保供养由大队统筹核验，四队油桐八角有序采收过磅！',
      ],
      opts.solarTermIndex,
    );
  }
  if (isCoopEra) {
    return pickByIndex(
      [
        '红旗社广播通知：明天晴好，各生产队抓紧翻晒晚稻至一成四安全含水率，新旧麻袋分开扣皮过双联秤！',
        '秋管与林坡提醒：四队点清成熟八角与油桐株数准备采收，各队护牛防踏稻穗，霜降后公开核账决算！',
      ],
      opts.solarTermIndex,
    );
  }
  return pickByIndex(
    [
      `${orgUnit}秋收通知：趁秋晴抓紧翻晒晚稻、清疏水口，严格执行湿谷折干、新旧麻袋扣皮与双联复秤！`,
      `${hqName}秋管广播：一二三队按块看穗抢收晚稻，四队组织采收八角油桐，秋收决算张榜公布接受社员监督！`,
      opts.climate === 'leap_frenzy'
        ? '公社秋收通知：劳力优先保晚稻抢收过秤归仓，各队长每晚核对实收进度，厉行节约不浪费一粒粮！'
        : opts.climate === 'post_gang_turn'
          ? '拨乱反正庆丰收！电碾磨坊与排灌站高效运转，各队凭实秤实绩决算分配！'
          : '勤俭办社、账目公开，把每担公粮称准、把每条水渠护牢，靠双手过上红火日子！',
    ],
    opts.solarTermIndex,
  );
}
