/**
 * 《红旗公社：生产大队》V7 时代政治与重大历史事件剧本库（共 12 个重磅政治事件）
 *
 * 严格遵守 docs/v7_master_contract.md 第 2 节类型契约与第 4 节节气排期防冲突表，
 * 彻底打破“世外桃源”假象，让 1958—1976 的全国政治洪流真实撞击桂北红旗生产大队：
 *   1. (1958, 'autumn', 1) 处暑：《土高炉与社员的铁锅》
 *   2. (1959, 'autumn', 2) 白露：《庐山来风：谁还敢喊“缺粮”？》
 *   3. (1960, 'winter', 1) 小雪：《十二条急信与荒年救命粮》
 *   4. (1966, 'autumn', 1) 处暑：《破四旧：老祠堂木匾与陈年族谱》
 *   5. (1966, 'autumn', 3) 秋分：《六五式军装进村：队部墙上的大字报》
 *   6. (1967, 'spring', 2) 惊蛰：《晒谷场批斗会前夜的扁担与哨声》
 *   7. (1968, 'winter', 0) 立冬：《革委会挂牌与“三结合”名单》
 *   8. (1971, 'autumn', 2) 秋夜：《绝密传达室：九一三那封让人手抖的文件》
 *   9. (1971, 'autumn', 4) 寒露：《社员大会传达九一三与“批林整风”》
 *  10. (1974, 'winter', 0) 立冬：《批林批孔夜校与“割资本主义尾巴”》
 *  11. (1976, 'autumn', 2) 白露后：《九月九日，高音喇叭里的哀乐》
 *  12. (1976, 'autumn', 5) 霜降：《十月锣鼓：粉碎“四人帮”急电进村》
 */

import type {
  DialogueBeat,
  EventChoiceEffect,
  GameEvent,
  MeetingVenue,
  Season,
} from '../engine/types';
import type { TimeOfDay } from '../engine/types';
import { getSolarTermForYearSeason } from './solarTerms';

interface PoliticalEventSpec {
  dateLabel?: string;
  id: string;
  year: number;
  season: Season;
  step: number;
  venue: MeetingVenue;
  timeOfDay?: TimeOfDay;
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
    requiresCashYuan?: number;
    effect: EventChoiceEffect;
    outcomeText: string;
  }>;
}

function buildPoliticalEvent(spec: PoliticalEventSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  return {
    id: spec.id,
    dateLabel: spec.dateLabel,
    title: spec.title,
    venue: spec.venue,
    timeOfDay: spec.timeOfDay,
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

export const V7_POLITICAL_EVENTS: GameEvent[] = [
  // ==================== 1. (1958, 'autumn', 1) 处暑：《土高炉与社员的铁锅》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1958_steel_pots',
    year: 1958,
    season: 'autumn',
    step: 1,
    venue: 'field_meeting',
    title: '土高炉与社员的铁锅',
    speakerName: '陆明德',
    speakerRole: '红旗乡党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    body: [
      '1958年处暑，全县大炼钢铁的急令吹进了桂北山谷。乡党委书记陆明德带着石潭社支书韦尚义赶到红旗高级社晒谷场，限三日内交出一千五百斤废铁料，还要抽三十名壮劳力进山砍木烧炭、连夜在河滩砌土高炉。',
      '山村里本就没多少废机器，有人顺口盯上了各家灶膛上的大铁锅和四队林坡的成材松杉。晚稻正值分蘖追肥要紧节口，妇女代表莫秀英和老贫农黄阿满当场红了眼眶，守在灶屋与山坡前等支书拿定主意。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗乡党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '“老莫，县委下了死令，钢铁元帅升帐，每乡每社必须放卫星！红旗社三日内交齐一千五百斤废铁，再抽三十个壮劳力上山砍木烧炭，河滩土高炉后天就要点火！”',
      },
      {
        speakerName: '韦尚义',
        speakerRole: '石潭高级社党支部书记',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'happy',
        text: '“莫支书，咱石潭昨晚已经走在头里啦！社员们觉悟高，连家里闲置的大铁锅、旧火钳全砸了装箩筐，东坡松林也开了斧，乡里夸我们冲劲足！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗高级社妇联主任',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '“韦支书说得轻巧！咱社里哪有几口闲锅？把灶台上的大铁锅砸去炼成一坨坨黑铁渣，乡亲们往后拿泥瓦罐煮饭吗？抽走三十个壮汉，晚稻除草追肥谁来干？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（旱烟杆重重磕在石碾沿上）“还有四队山坳那片护坡林！砍光大树烧木炭，明年夏汛一场暴雨下来，山泥糊满河谷稻田，那可不是丢几口锅的事啊！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“陆书记，红旗社拥护国家工业化，可铁锅是乡亲煮饭的家伙什，晚稻和山林是明年的命根子。这批废铁和炭窑人手，容我跟大伙儿算清轻重再报盘子！”',
      },
    ],
    choices: [
      {
        id: 'steel_protect_pots_forest',
        label: '只收废犁铧破铁片凑数、严禁砸社员活锅，仅派小班砍杂灌枯枝烧炭',
        hint: '挨户清出断犁铧、破铁桶和废锄头过秤上交，另从社里现款贴补几件废铁凑任务；死守灶台活锅与成材山林，只派十名闲散劳力砍山脚枯木杂灌烧炭。',
        effect: {
          cashDeltaYuan: -45,
          trustDelta: 5,
          moraleDelta: 4,
          politicalRiskDelta: 8,
          movementIntensityDelta: 4,
          setPoliticalClimate: 'leap_frenzy',
          setFlag: 'steel_1958_protected_pots',
        },
        outcomeText: '莫有成带着铁匠把全社断掉的犁铧、烂铁皮桶翻了个底朝天，凑出九百多斤实铁送去河滩，又死死拦住了伸向灶房铁锅和油桐林的锤斧。陆明德黑着脸批评红旗社“步子迈得太保守”，可四百八十户的灶台和山坡大树全保了下来。',
      },
      {
        id: 'steel_half_compromise',
        label: '交齐废铁并借出两口公灶破锅，抽十五名青壮轮班上山烧炭',
        hint: '不动社员自家日用铁锅，从旧公房和铁木铺拆两口裂底老锅凑足大半铁料，抽十五名青壮分两班轮流烧炭炼铁，尽量不让晚稻彻底丢荒。',
        effect: {
          grainDeltaJin: -450,
          fatigueDelta: 5,
          trustDelta: -1,
          moraleDelta: -2,
          politicalRiskDelta: 2,
          movementIntensityDelta: 9,
          setPoliticalClimate: 'leap_frenzy',
        },
        outcomeText: '河滩上冒起了红彤彤的土高炉烟柱，十五名青壮连夜拉风箱烧炭，累得眼睛熬得通红，晚稻田的追肥晚了三五日。好歹各家煮饭的锅没被掀走，陆明德也勉强点了头。',
      },
      {
        id: 'steel_full_mobilize',
        label: '响亮响应钢铁元帅升帐，动员各户交出铁锅、抽三十名壮手突击砍林烧炭',
        hint: '照乡党委满额指标办事，发动家家户户把备用铁锅铁器全部献出来，鸣钟抽齐三十名头等壮劳力上山伐木烧炭、昼夜守土高炉。',
        effect: {
          grainDeltaJin: -1100,
          fatigueDelta: 9,
          trustDelta: -8,
          moraleDelta: -7,
          politicalRiskDelta: -5,
          movementIntensityDelta: 16,
          setPoliticalClimate: 'leap_frenzy',
          setFlag: 'steel_1958_smashed_pots',
        },
        outcomeText: '几日工夫，几十口黑铁锅砸碎填进了土高炉，炼出几堆敲一锤就碎的蜂窝铁渣；东坳一片青翠松林砍得光秃秃。乡里奖了一面红布旗，可收工回村时，社员们看着空荡荡的副灶台一路无话。',
      },
    ],
  }),

  // ==================== 2. (1959, 'autumn', 2) 白露：《庐山来风：谁还敢喊“缺粮”？》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1959_lushan_wind',
    year: 1959,
    season: 'autumn',
    step: 2,
    venue: 'evening_committee',
    timeOfDay: 'night',
    title: '庐山来风：谁还敢喊“缺粮”？',
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    body: [
      '1959年白露刚过，庐山会议反右倾的急风吹彻公社。大队部煤油灯下，公社党委书记陆明德把一封石潭大队递上去的检举材料重重拍在桌上——有人状告红旗大队“宣扬缺粮右倾保守、借四月来信顶撞公社秋征盘子”。',
      '老会计覃德全攥着四月二十九日〈党内通信〉抄件手直发凉，保管员黄月珍抱着空了一大半的粮仓底簿眼圈发红。三天后就是公社反右倾对照会，这一纸表态关乎全大队两千四百口人冬春生死，更压着支书自己的政治身家。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '“莫有成，你自己瞧瞧公社收到的反映材料！外头都在反右倾鼓干劲，有人却检举你们红旗大队天天喊缺粮、嫌食堂米少，还拿春天的旧信挡秋征！县委已经点名问起这事了！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'shocked',
        text: '（攥紧〈党内通信〉翻印件，嗓音发颤）“陆书记，四月二十九日那封信可是县委亲自翻印下发的啊！上头明明白白写着‘收获多少就讲多少’，怎么才过四个月，说实数就成了右倾保守？”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '“石潭大队韦尚义连我粮仓门都没进过，凭什么瞎告状！早稻折干进仓就这么些斤两，食堂天天按票下锅，米缸照得见木底，难道捂住眼睛喊丰收，锅里就能冒出干饭来？”',
      },
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_sweat.png',
        mood: 'normal',
        text: '（压低声音，神色复杂）“老莫，我不是不晓得你们账清！可眼下风头是什么架势你看不见吗？县里刚撤了两个喊缺粮的公社干部！三天后对照会，你今天不拿出个表态，我怎么向县委交代？”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“陆书记，风声大我晓得，可丢了乌纱帽是我莫有成一个人受过，胡乱把晚稻估产往上虚拔两成，饿着的是两千四百条人命。这笔表态账，我得掂清楚分量！”',
      },
    ],
    choices: [
      {
        id: 'lushan_hold_real_grain',
        label: '只检讨鼓劲不足，摊开双联实秤单与过桥粮簿，死守实产绝不虚拔',
        hint: '在对照会上主动担下“发动群众鼓劲不够”的批评，但把早稻实秤单、食堂消耗簿和弱户底粮原封不动呈交公社，硬顶着压力拒绝抬高秋征估产。',
        effect: {
          trustDelta: 6,
          moraleDelta: 4,
          politicalRiskDelta: 12,
          movementIntensityDelta: 6,
          setPoliticalClimate: 'leap_frenzy',
          setCadreStanding: 'self_review',
          setFlag: 'lushan_1959_held_truth',
        },
        outcomeText: '对照会上，莫有成背了一顿“思想偏保守、须写检查反省”的严厉通报批评，脸皮挂不住、风声紧得像绷弦。可那一叠实秤单到底压住了盲目加码的手，全大队晚稻征购没被硬生生再刮去两成。',
      },
      {
        id: 'lushan_written_review_buffer',
        label: '先交书面检讨缓冲风头，动员工地加种秋菜瓜豆补锅，晚稻待开镰复秤',
        hint: '在对照会上顺着风头交一份深刻检讨表态坚决反右倾，暂把火气稳住；回村赶紧抢种秋萝卜青菜搭锅，晚稻征购死扣到开镰过秤后再按实数报。',
        effect: {
          fatigueDelta: 4,
          trustDelta: 1,
          moraleDelta: -1,
          politicalRiskDelta: 4,
          movementIntensityDelta: 8,
          setPoliticalClimate: 'leap_frenzy',
          setCadreStanding: 'self_review',
        },
        outcomeText: '一份措辞诚恳的书面检讨暂时挡住了工作组进驻的风声。回村后全队连夜在田埂坡脚播满了秋萝卜与大叶青菜，总算替冬春食堂多攒下几成填肚子的菜汤。',
      },
      {
        id: 'lushan_bow_inflate_quota',
        label: '慑于高压低头认错，顺公社口径把晚稻估产拔高两成、严禁村里再喊缺粮',
        hint: '怕在反右倾浪头里被拔白旗撤职，在对照会上当众检讨“右倾保守”，顺势把晚稻估产往上拔两成，并下令各队不准再在饭场上议论缺粮。',
        effect: {
          grainDeltaJin: -1600,
          trustDelta: -10,
          moraleDelta: -8,
          auditRiskDelta: 12,
          politicalRiskDelta: -6,
          movementIntensityDelta: 14,
          setPoliticalClimate: 'leap_frenzy',
          setFlag: 'lushan_1959_bowed',
        },
        outcomeText: '公社对照会上掌声一片，红旗大队摘掉了“右倾保守”的帽子。可走出礼堂那一刻，老会计覃德全攥着被强改的估产表老泪纵横，社员们回到村里也彻底闭紧了嘴。',
      },
    ],
  }),

  // ==================== 3. (1960, 'winter', 1) 小雪：《十二条急信与荒年救命粮》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1960_twelve_articles',
    year: 1960,
    season: 'winter',
    step: 1,
    venue: 'meal_meeting',
    title: '十二条急信与荒年救命粮',
    speakerName: '梁春莲',
    speakerRole: '红旗大队卫生员',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    body: [
      '1960年小雪，这是红旗村记忆里最湿冷、最熬人的一场寒冬。早晚霜重，食堂锅里照得见人影，卫生员梁春莲背着药箱一路小跑进队部，报出后村已有十二位老人和带娃农妇出现小腿浮肿。',
      '恰在这生死关口，中央《十二条》紧急指示信与代食品急电连夜传进了山谷——彻底纠正“共产风”退赔、开放少量自留地与代食品、如实申报返销粮。如何把这纸红头救命信变成锅里实打实的米汤，全看今晚这一拍板。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'sad',
        text: '“支书，出大事了！我刚查完后村和三队，十二位老人和两个奶娘脚背小腿肿得发亮，手指一按就是一个坑！这哪是什么风寒，分明是连月缺油少粮闹出的水肿病！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '“仓里只剩留种稻和最后一点底谷了，加上红薯干匀着下锅，撑不过大寒！乡亲们饿得去山里刨树根挖野芋，我真怕有人误吃毒草出人命……”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '（高高举起连夜带回的中央红头急信）“都别慌！中央《十二条》紧急指示信到了！白纸黑字叫彻底反‘共产风’退赔、叫休整劳力、叫开放少量自留地，还准据实向国家申领返销救济粮！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“退赔和自留地能救明年春，可眼下浮肿病号等不得青菜长出叶啊！咱得立刻把重活停下来保人命，还要连夜套牛车去县粮站叩门求粮！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“支书，老一辈荒年熬过苦：米糠炒熟磨粉、芭蕉心切细、葛根洗粉能顶饿，可山里野草好些带毒！春莲和老农把着关做代食品，再给浮肿老人熬点稠米汤，咱红旗村绝不能饿死一个人！”',
      },
    ],
    choices: [
      {
        id: 'twelve_save_lives_allout',
        label: '动公积金急购返销粮、单设浮肿病号稠粥灶，连夜立退赔榜并验毒制代食品',
        hint: '立刻叫停一切非农重活，带着空仓实单和现金去县粮站死磕返销粮；单支一口病号稠米汤锅救住十二位水肿乡亲，由梁春莲和老农把关制作米糠、葛根粉等安全代食品，同时贴出《十二条》退赔清册。',
        requiresCashYuan: 160,
        effect: {
          cashDeltaYuan: -160,
          grainDeltaJin: 2200,
          trustDelta: 9,
          moraleDelta: 6,
          fatigueDelta: 4,
          politicalRiskDelta: 2,
          movementIntensityDelta: -12,
          setPoliticalClimate: 'adjustment_recovery',
          setCadreStanding: 'active',
          unlockEvidenceId: 'twelve_articles',
          setFlag: 'famine_1960_allout_saved',
        },
        outcomeText: '莫有成和梁福生连夜赶着牛车在县粮站门前蹲到天亮，凭着实打实的仓底账和《十二条》急件，硬生生拉回两千多斤救命返销粮。梁春莲熬起加了糠粉与米油的浓粥端进病号屋，那一年冬天，红旗村十二位水肿乡亲全挺了过来。',
      },
      {
        id: 'twelve_rest_and_relief',
        label: '先停重活休养生息、按《十二条》分菜地退农具，据实上报县里待拨救济粮',
        hint: '手头公积金紧巴，先全面停掉冬修重活减少社员体力消耗，立刻把平调农具退回各队、划出屋边冬种菜地，并照实填报浮肿荒情静候县里下拨返销粮。',
        effect: {
          grainDeltaJin: 1300,
          trustDelta: 5,
          moraleDelta: 4,
          fatigueDelta: -8,
          movementIntensityDelta: -10,
          setPoliticalClimate: 'adjustment_recovery',
          setCadreStanding: 'active',
          unlockEvidenceId: 'twelve_articles',
        },
        outcomeText: '各队收起了沉重的石锤扁担，社员们得以窝在家里省着气力熬过严寒；半月后县里批下的平价返销粮拉进山谷，虽仍旧顿顿稀粥搭红薯藤，好歹稳住了全村四百八十户的灶火。',
      },
      {
        id: 'twelve_hide_edema',
        label: '怕报出浮肿人数丢掉大队体面，压低实情缓报，让各户自行上山寻野菜凑合',
        hint: '担心上报水肿病号会让公社追查大队干部失职，只轻描淡写报了轻微缺粮，先让社员自行采野菜树皮熬过年关再说。',
        effect: {
          grainDeltaJin: -600,
          trustDelta: -12,
          moraleDelta: -10,
          auditRiskDelta: 10,
          politicalRiskDelta: -3,
          movementIntensityDelta: 4,
          setPoliticalClimate: 'adjustment_recovery',
          unlockEvidenceId: 'twelve_articles',
          setFlag: 'famine_1960_hidden_crisis',
        },
        outcomeText: '返销粮迟迟没批下来，三队两户社员误食了没漂净毒水的野芋头，半夜上吐下泻险些送命，多亏梁春莲灌盐水抢救过来。大雪压在茅草屋顶上，全村人心寒透了骨头。',
      },
    ],
  }),

  // ==================== 4. (1966, 'autumn', 1) 处暑：《破四旧：老祠堂木匾与陈年族谱》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1966_destroy_four_olds',
    year: 1966,
    season: 'autumn',
    step: 1,
    venue: 'field_meeting',
    title: '破四旧：老祠堂木匾与陈年族谱',
    timeOfDay: 'dusk',
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portrait: '/assets/portraits/red_guard_leader.png',
    body: [
      '1966年处暑，北京接见红卫兵的广播声刚传遍山乡，“破四旧、立四新”的滚滚浪潮立刻冲进了红旗村。十几个佩戴鲜红袖章的县中串联学生，领着村里几个按捺不住的后生，扛着竹梯长棍堵在了村中老祠堂门口。',
      '这座青砖老祠堂早在1958年便改成了大队托儿屋与备荒偏仓，梁上还留着半块旧漆木匾，墙角樟木箱里封着几本记有解放前山界水渠老账的陈年族谱。火把已经点亮，老贫农黄阿满一步挡在了门槛前。',
    ],
    dialogueBeats: [
      {
        speakerName: '赵卫东',
        speakerRole: '县中串联红卫兵代表',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '“横扫一切牛鬼蛇神！都往后退！这座封建老祠堂还挂着旧社会牌匾、藏着宣扬宗族血统的破族谱，今天必须砸烂烧光，彻底破除四旧！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'angry',
        text: '（拄着旱烟杆硬生生挡在门前）“小同志，放慢手！这屋子早就不祭祖了，里头一半是托儿屋、一半堆着咱大队的防潮谷袋！烧几张旧香纸我不管，砸坏梁瓦掀了房顶，下雨天娃娃和稻谷往哪搁？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'shocked',
        text: '“里头哭闹的都是两三岁奶娃！再说那几口箱子里的老簿子，夹着咱们山谷百十年来各沟山界、泉眼放水先后记事，一把火烧成灰，往后修渠勘界拿啥核对？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'normal',
        text: '（夹在两拨人中间急得满头汗）“赵同学，咱村早就不搞封建迷信了！把旧牌匾摘下来换上为人民服务的标语牌行不行？房梁和公家谷仓可砸不得啊！”',
      },
      {
        speakerName: '赵卫东',
        speakerRole: '县中串联红卫兵代表',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '（冷眼横扫人群，手指向走上前的莫有成）“你就是支书莫有成吧？外头都在破四旧，你今天是护着封建老窟窿挡革命小将的路，还是自己动手把旧匾旧谱清干净？”',
      },
    ],
    choices: [
      {
        id: 'four_olds_save_hall_and_records',
        label: '亲手摘下旧木匾改挂托儿屋新牌，死守公房梁瓦，将旧谱封箱交档案室留查水界',
        hint: '大声宣布老祠堂已是贫下中农的托儿屋和集体偏仓，按规摘掉旧漆匾额改贴革命标语；同时寸步不让护住梁柱门窗，将夹有山界水渠记录的旧册贴封条锁进大队档案室不准焚毁。',
        effect: {
          trustDelta: 4,
          moraleDelta: 2,
          granaryDurabilityDelta: 2,
          politicalRiskDelta: 5,
          movementIntensityDelta: 8,
          setPoliticalClimate: 'red_guard_storm',
          setFlag: 'four_olds_1966_preserved',
        },
        outcomeText: '莫有成亲自登梯取下斑驳的旧匾，换挂上大红底色的“红旗大队托儿室”木牌，又叫保管员贴上封条把旧山界册抬进了档案室。赵卫东冷哼一声记下了莫有成的名字，可青砖公房的瓦片和几十个娃娃的午睡床安然无恙。',
      },
      {
        id: 'four_olds_burn_papers_keep_roof',
        label: '护住祠堂公房不许拆砸，当众烧毁几本旧祭礼单息火，夜里着人抄录水界旧记',
        hint: '劝住学生绝不碰集体公房和托儿屋，当场清出几本封建香火礼单烧掉平息场外火气，另悄悄把涉及水利山界的几页抽出来让老会计连夜抄存。',
        effect: {
          trustDelta: 1,
          moraleDelta: 0,
          politicalRiskDelta: 2,
          movementIntensityDelta: 10,
          setPoliticalClimate: 'red_guard_storm',
        },
        outcomeText: '院坝里燃起一堆纸灰，串联学生高呼着口号散去。屋里娃娃们止住了哭声，覃德全夜里戴着老花镜，把幸存下来的那几页百年山泉水界抄进了大队水利志。',
      },
      {
        id: 'four_olds_let_them_smash',
        label: '怕惹上包庇四旧的罪名不敢拦阻，放手让串联队砸匾焚谱、拆掉旧木隔断',
        hint: '见串联学生来势汹汹，生怕出面阻拦被戴上“保旧”大帽，示意大队干部退到一旁，由着他们砸匾烧箱、撬拆屋里旧木雕隔断。',
        effect: {
          trustDelta: -7,
          moraleDelta: -5,
          granaryDurabilityDelta: -10,
          politicalRiskDelta: -4,
          movementIntensityDelta: 18,
          setPoliticalClimate: 'red_guard_storm',
          setFlag: 'four_olds_1966_destroyed',
        },
        outcomeText: '一阵噼里啪啦的敲打与浓烟过后，偏仓木隔断被撬得七零八落，几口老箱连同百年水界记全化成了灰烬。黄阿满弯腰从灰堆里捡起半截烧焦的竹尺，头也不回地走了。',
      },
    ],
  }),

  // ==================== 5. (1966, 'autumn', 3) 秋分：《六五式军装进村：队部墙上的大字报》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1966_red_guard_posters',
    year: 1966,
    season: 'autumn',
    step: 3,
    venue: 'field_meeting',
    title: '六五式军装进村：队部墙上的大字报',
    speakerName: '赵卫东',
    speakerRole: '县中串联红卫兵代表',
    portrait: '/assets/portraits/red_guard_leader.png',
    body: [
      '1966年秋分清晨，一队身着洗得泛白的六五式军装、臂缠鲜红袖章的县中串联红卫兵踏着军步开进了红旗村。领头的赵卫东提着大桶浆糊，带着石潭大队的韦尚义，转眼将红旗大队部土墙与晒谷场戏台糊满了墨汁淋漓的大字报。',
      '醒目黑字直指支书莫有成“重生产轻阶级斗争、搞工分挂帅、包庇四队资本主义林坡”。赵卫东更当众放出通牒：霜降那天要进大队部办公室面对面算总账、审查领导权！',
    ],
    dialogueBeats: [
      {
        speakerName: '赵卫东',
        speakerRole: '县中串联红卫兵代表',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '“红旗大队的贫下中农们都来看一看！《炮轰大队部走资派莫有成》《清算工分挂帅修正主义黑账》！大字报就贴在队部正墙上，谁敢撕一张，就是压制群众革命！”',
      },
      {
        speakerName: '韦尚义',
        speakerRole: '石潭大队串联跟风代表',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'happy',
        text: '“赵代表说得痛快！去年四清红旗村自吹账清如水，谁知道是不是关起门来官官相护？还有四队那七百亩赚现钱的蔗林坡，早该查个底朝天啦！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '（气得捏紧拳头，额角青筋毕露）“韦尚义你少借外村娃娃的势泼脏水！小暑双抢咱们流着汗抢回口粮，怎么到你嘴里成了罪状？支书，一句话，我叫民兵把这帮乱涂墙的人请出村去！”',
      },
      {
        speakerName: '赵卫东',
        speakerRole: '县中串联红卫兵代表',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '“哟，大队长还要动民兵镇压革命小将？好得很！莫有成，你听清了——霜降那天，我们串联联络站要进你大队部办公室当面算总账！把你的账本、秤票和检讨书全备好了！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'shocked',
        text: '（拉住梁福生，低声急劝莫有成）“支书，这阵风冲着你和大队班子正面压过来了！离霜降只剩一个月，千万不能跟学生动粗落人口实——咱们得拿稳章程和铁账迎战！”',
      },
    ],
    choices: [
      {
        id: 'posters_welcome_prepare_ledger',
        label: '严禁撕大字报、热茶安排串联学生食宿，连夜理齐《十六条》与四清铁账静候霜降对质',
        hint: '按住火冒三丈的民兵，绝不撕毁任何一张大字报；按接待标准给串联学生安排住处与糙米饭，同时把《十六条》公报、四清结案簿、双联秤单、三户饭簿与交蔗清册逐件备齐。',
        effect: {
          trustDelta: 4,
          moraleDelta: 3,
          politicalRiskDelta: 4,
          movementIntensityDelta: 12,
          setPoliticalClimate: 'red_guard_storm',
          unlockEvidenceId: 'sixteen',
          setFlag: 'red_guard_1966_prepared',
        },
        outcomeText: '队部墙上密密麻麻的大字报一张未动，莫有成亲自给串联学生送去了热水和铺草。赵卫东本以为能激出个“镇压学生”的把柄，反倒扑了个空；而队部油灯连夜长明，一本本红章铁账已码齐待战。',
      },
      {
        id: 'posters_reply_and_tour',
        label: '在旁贴出《欢迎监督、不误秋收》大字报回应，派青年骨干陪学生下田看实情',
        hint: '也在队部白墙上端端正正贴一张大字报，欢迎革命小将查账监督，同时邀他们跟着覃国兴下田看看三队高坡和四队石缝林坡的真实水土。',
        effect: {
          fatigueDelta: 2,
          trustDelta: 3,
          moraleDelta: 2,
          politicalRiskDelta: 2,
          movementIntensityDelta: 9,
          setPoliticalClimate: 'red_guard_storm',
          unlockEvidenceId: 'sixteen',
        },
        outcomeText: '几名串联学生跟着覃国兴爬了一趟三队乱石坡，累得气喘吁吁，对桂北穷山的难处私下松了些口风。只有领头的赵卫东仍咬紧牙关，盯着日历上的霜降。',
      },
      {
        id: 'posters_tear_and_block',
        label: '气不过叫民兵连夜揭掉谩骂大字报，将串联学生拦在大队部院门外',
        hint: '忍不下这口恶气，夜里派人把写着“走资派”的几张大字报全撕进沟里，次日叫民兵站岗把串联学生挡在大队部铁门外不准进院。',
        effect: {
          trustDelta: -3,
          moraleDelta: -2,
          politicalRiskDelta: 14,
          movementIntensityDelta: 18,
          setPoliticalClimate: 'red_guard_storm',
          unlockEvidenceId: 'sixteen',
          setFlag: 'red_guard_1966_gate_clash',
        },
        outcomeText: '天一亮，撕碎的纸片反倒成了“毁灭罪证、对抗运动”的铁口实！赵卫东当场派人骑车往公社和县造反总站告急，大队部院墙外一时围得水泄不通，霜降那场硬仗凶险倍增。',
      },
    ],
  }),

  // ==================== 6. (1967, 'spring', 2) 惊蛰：《晒谷场批斗会前夜的扁担与哨声》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1967_struggle_eve',
    year: 1967,
    season: 'spring',
    step: 2,
    venue: 'evening_committee',
    timeOfDay: 'night',
    title: '晒谷场批斗会前夜的扁担与哨声',
    speakerName: '梁福生',
    speakerRole: '红旗大队大队长兼民兵连长',
    portrait: '/assets/portraits/liang_fusheng.png',
    body: [
      '1967年惊蛰前夜，浓雾压低了晒谷场。场中央已被两派造反人马连夜架起两尺高的批斗木讲台，两块漆黑木牌歪斜靠在桌腿边——上面赫然写着村校老教员和三队老队长潘寿山的名字。',
      '民兵连长梁福生提着马灯匆匆撞进队部报急：外村拉起的一派扬言天亮就要给两人挂黑牌游村批斗，三队护着老潘的几十名庄稼汉则悄悄把枣木扁担藏进了牛棚草垛，只待明晨一声竹哨响便要拼命！',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长兼民兵连长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'shocked',
        text: '“支书，要出人命了！晒谷场木台子搭起来了，那帮人刷了两块黑木牌，明早五更就要给村校老教员和老潘挂牌游村！三队几十个后生红着眼把扁担藏进了牛棚，明早一声哨响两派就要血拼！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“老教员教了村里十年娃，身子弱得一阵风都能吹倒；老潘又是个宁折不弯的硬骨头！真要挂黑牌推搡游村，不打出人命也得逼出惨祸来啊！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'angry',
        text: '（站在门外阴影里，嗓音沙哑发颤）“有成，我老潘骂过街、算错过两笔工时，上台检讨我认！可要是谁敢把黑牌子挂我脖子上、把老教员往死里打，三队弟兄手里的扁担可不认人！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'angry',
        text: '“老潘你给我把扁担全收回去！外县已经闹出武斗死人的惨事了，红旗村绝不能开这个血口子！《十六条》和中央二月春耕来信都在我手上——明早谁敢动一根指头，我拿这把老骨头挡前头！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长兼民兵连长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“基干民兵连三十个最稳重的弟兄全在院外候命！支书，天亮前这把钢丝怎么走，你下死令吧！”',
      },
    ],
    choices: [
      {
        id: 'struggle_militia_disarm_both',
        label: '民兵连连夜收缴两派扁担木棍、把守晒坪四角，明晨宣读中央文件严禁挂牌体罚',
        hint: '连夜亲赴牛棚劝下三队汉子缴出扁担，同时叫民兵连撤掉黑木牌、四面排开隔离人群；天亮后大声宣读《十六条》“要文斗不要武斗”与中央二月春耕信，只准口头评议、不准游村动粗。',
        effect: {
          fatigueDelta: 4,
          trustDelta: 6,
          moraleDelta: 4,
          politicalRiskDelta: 5,
          movementIntensityDelta: -8,
          setFlag: 'prevented_1967_violence',
        },
        outcomeText: '天刚放亮，基干民兵连整齐站在晒谷场四边，两派谁手里也没有一根木棍。莫有成把中央二月春耕信与《十六条》高举过顶朗声宣读，原本剑拔弩张的批斗场硬生生被拉回成了摆理评议会，红旗村守住了未见一滴血的底线。',
      },
      {
        id: 'struggle_three_pacts_mediate',
        label: '连夜邀两派头人定“不动手、不游村、不误春耕”三约，由民兵居中隔开开评议会',
        hint: '连夜把两派能说话的人请到队部茶桌上磨破嘴皮，各自签下不带器械、不挂黑牌、晌午前散会下田的三条口头君子约，民兵居中隔开护住老教员和老潘。',
        effect: {
          fatigueDelta: 3,
          trustDelta: 3,
          moraleDelta: 2,
          politicalRiskDelta: 2,
          movementIntensityDelta: -4,
        },
        outcomeText: '熬到鸡叫三遍，两派领头总算勉强点了头。次日晒谷场上虽吵得面红耳赤、口号震天，到底没人敢掀黑牌动粗，老教员和潘寿山平平安安走下了木台。',
      },
      {
        id: 'struggle_retreat_watch',
        label: '怕卷入派争引火烧身，命民兵连退守粮仓与队部，听凭晒谷场自行开会',
        hint: '眼下公社自身都两派扯皮，生怕派民兵拦场反被扣上压制群众的帽子，叫梁福生只看紧粮仓和公章，不去插手晒谷场的批斗会。',
        effect: {
          trustDelta: -10,
          moraleDelta: -8,
          politicalRiskDelta: -3,
          movementIntensityDelta: 16,
          setFlag: 'allowed_1967_struggle_abuse',
        },
        outcomeText: '次日清晨，晒谷场瞬间乱成一锅粥！老教员被推搡着跌伤了额角，三队护人的社员冲上去夺黑牌，混乱中扁担齐飞、伤了七八个乡亲，整个惊蛰春耕牛班足足耽误了五天。',
      },
    ],
  }),

  // ==================== 7. (1968, 'winter', 0) 立冬：《革委会挂牌与“三结合”名单》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1968_revcom_list',
    year: 1968,
    season: 'winter',
    step: 0,
    venue: 'evening_committee',
    timeOfDay: 'night',
    title: '革委会挂牌与“三结合”名单',
    speakerName: '覃德全',
    speakerRole: '红旗生产大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    body: [
      '1968年立冬，刷着红漆的“红旗生产大队革命委员会”新木牌已经靠在队部廊下，可筹建“三结合”班子的协商会却在油灯下吵到了深夜。',
      '刚从公社开会回来的造反派代表硬要挤掉大队长梁福生和老会计覃德全，要求把财权和排工权统统交给造反团新进班子。五十五岁的老会计默默把算盘和七本账推到了桌心，全村上下都在屏息观望。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '公社革委会筹备联络员',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '“老莫，大队革委会挂牌不是换张旧皮！造反团几位代表说了，梁福生、覃德全都是旧班子里的老保守，整天只认牛屁股和旧算盘，这回‘三结合’名单里必须把他们拿掉，换新人掌账管排工！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '（缓缓摘下圆框老花镜压在蓝布账册上）“我覃德全可以不当什么革委会委员。可这七本账、两千四百人的分红往来和农贷息钱，谁连借贷平衡都拨不拢就敢签白条，不出半年，全村都得乱了套！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '“让我回一队扛锄头犁田我二话不说！可三千亩地哪丘先放水、八十头水牛哪头病了腿，靠喊口号能排得出冬修班子吗？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '“县革委会通知里明写着‘老中青三结合、落实干部政策’！老梁和老覃经四清查过是清白人，把实干老人一脚踢开，四百八十户贫下中农能服气吗？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'normal',
        text: '“支书，青年和群众代表进班子学着担担子是好事，可绝不能把懂农时、管铁账的老师傅轰走！这份名单你今天拍板，我们大伙儿给你撑腰！”',
      },
    ],
    choices: [
      {
        id: 'revcom_true_three_in_one',
        label: '坚持真“三结合”：力保梁福生与覃德全留任管生产财账，同时吸纳覃国兴、莫秀英和守纪群众代表',
        hint: '拿着县革委会通知原文据理力争，把经群众公认清白的梁福生、覃德全留在核心班子分管农事与财务，同时吸纳青年骨干、妇女队长和一名踏实的群众代表共组革委会。',
        effect: {
          trustDelta: 6,
          moraleDelta: 5,
          politicalRiskDelta: 4,
          movementIntensityDelta: -6,
          setCadreStanding: 'reinstated_revcom',
          setFlag: 'revcom_1968_balanced',
        },
        outcomeText: '新挂牌的红旗大队革委会既有老把式兜底、又有朝气蓬勃的青年和妇女骨干。挂牌仪式上，四百八十户社员见梁福生和覃德全的名字稳稳写在公告榜上，掌声比鞭炮声还响亮。',
      },
      {
        id: 'revcom_compromise_titles',
        label: '请梁福生、覃德全转任生产财务实干小组掌实务，让出两个副主任虚衔稳住局势',
        hint: '为避免与公社联络员闹僵，明面上给造反派代表留出两个副主任名额挂名，但把生产调度和现金七本账实权牢牢留在老梁、老覃领衔的实务小组手里。',
        effect: {
          trustDelta: 1,
          moraleDelta: 0,
          auditRiskDelta: 3,
          politicalRiskDelta: -2,
          movementIntensityDelta: 2,
          setCadreStanding: 'reinstated_revcom',
        },
        outcomeText: '牌子顺顺当当挂了上去，各方勉强收了火气。虽说队部开会多了些扯皮绕弯的虚话，好在真管稻谷和钱匣子的还是老实人，冬修水利没掉链子。',
      },
      {
        id: 'revcom_purge_veterans',
        label: '迫于压力把覃德全与梁福生剔出新班子靠边劳动，由激进代表接管财账排工',
        hint: '担心顶撞联络员丢掉大队革委会主任位子，咬牙同意将老梁与老覃撤下班子回队劳动，把会计账簿和排工权交给了缺乏经验的造反代表。',
        effect: {
          cashDeltaYuan: -120,
          trustDelta: -9,
          moraleDelta: -8,
          auditRiskDelta: 14,
          politicalRiskDelta: -6,
          movementIntensityDelta: 12,
          setCadreStanding: 'self_review',
          setFlag: 'revcom_1968_purged_veterans',
        },
        outcomeText: '梁福生和覃德全默默交出了钥匙和算盘，转身扛起锄头回了田间。不出两个月，新班子便把冬修石方和农贷利息算成一团乱麻，出纳罗安和急得整宿睡不着觉。',
      },
    ],
  }),

  // ==================== 8. (1971, 'autumn', 2) 秋夜：《绝密传达室：九一三那封让人手抖的文件》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1971_lin_biao_secret',
    year: 1971,
    season: 'autumn',
    step: 2,
    venue: 'evening_committee',
    timeOfDay: 'night',
    title: '绝密传达室：九一三那封让人手抖的文件',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    body: [
      '1971年九月下旬一个漆黑无月的深夜，公社紧急摇电话召各大队支书连夜赴社听绝密传达。归途二十里山路，莫有成手心全是冷汗，回村后立刻闩紧队部木门、糊严窗缝，在摇曳的煤油灯下向支部党员口头传达那份令人天旋地转的中发密件。',
      '当“林彪九月十三日乘飞机叛逃出国、在蒙古温都尔汗机毁人亡”这几句话出口时，整间土坯屋陷入了死一般的沉寂，搪瓷缸落地声清脆刺耳，全支部党员彻夜难眠。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'shocked',
        text: '（反手插紧门闩，低声逐字念出公社绝密传达提纲）“同志们，今晚的话出了这扇门一个字不准外泄……中央中发57号、60号文件通报：九月十三日凌晨，林彪伙同叶群、林立果乘飞机叛逃出国，在蒙古温都尔汗摔死了！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技修配厂负责人（青年党员）',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'shocked',
        text: '（手里搪瓷缸“哐当”砸在泥地上，猛地站起身）“支书！你是不是听错公社传达了？！党章上明写着他是接班人，上星期夜校咱们还在念他写的序言，怎么会……怎么会坐飞机叛国？！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员（党员）',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '“天爷啊……我这脑子里嗡嗡直响。前几年有人拿高音喇叭天天喊‘顶峰’‘绝顶’，喊得最响亮的人自己背地里搞政变外逃，这叫老百姓往后怎么想啊？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长（党员）',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'shocked',
        text: '“屋里这些年贴的标语、发的小册子全得撤下来……支书，离向全体社员大会公开传达还有一阵子，大伙儿心里跟打翻了五味瓶似的，这保密期咱们怎么熬？”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长（党员）',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（狠狠抽了两口旱烟，烟头明灭不定）“震归震，可三千亩晚稻等着灌浆，修配厂车床还在转。支书，咱们党支部今天必须先把自家人的心按稳，绝不能自乱阵脚！”',
      },
    ],
    choices: [
      {
        id: 'lin_biao_secret_steady_discipline',
        label: '严明绝密纪律、逐句讲透中央通报，定下“不传谣、不互相猜疑、先抓稳秋收水电”铁纪',
        hint: '把中发文件精神再逐条核对清楚，要求全支部党员严守“先党内后党外”纪律，不散布小道猜疑，天亮照常带头下田管水修农机，拿稳实事等中央下一步通知。',
        effect: {
          fatigueDelta: 4,
          trustDelta: 5,
          moraleDelta: -3,
          politicalRiskDelta: -3,
          movementIntensityDelta: -10,
          setPoliticalClimate: 'lin_biao_shock',
          unlockEvidenceId: 'lin_biao_briefing',
          setFlag: 'lin_biao_branch_steady',
        },
        outcomeText: '煤油灯熬干了一整壶油，直到鸡鸣破晓，支部党员才红着眼丝陆续拉开门。没人往村里漏过半句风声，田埂上和修配厂里照旧井井有条，只是每个人心里都沉甸甸地记下了这一夜。',
      },
      {
        id: 'lin_biao_secret_open_heart',
        label: '关起门让党员把满肚子困惑与委屈倒干净，互相托底打气再约定守口如瓶',
        hint: '不搞生硬训话，让覃国兴、莫秀英和老党员们借这盏孤灯把十年来憋在心里的疑惑讲痛快，理清“真干实事”和“假喊口号”的区别，再郑重拉钩严守机密。',
        effect: {
          fatigueDelta: 5,
          trustDelta: 6,
          moraleDelta: -1,
          politicalRiskDelta: 2,
          movementIntensityDelta: -12,
          setPoliticalClimate: 'lin_biao_shock',
          unlockEvidenceId: 'lin_biao_briefing',
        },
        outcomeText: '那一夜屋里头既有拍桌的震惊，也有压低声音的长叹。把心底疙瘩说破之后，大伙儿反倒清亮了许多——覃国兴抹了把脸说：“往后咱只信真庄稼、真机器、真账本！”',
      },
      {
        id: 'lin_biao_secret_rigid_silence',
        label: '怕党员动摇惹出政治是非，只照本宣科念完便散会，严令谁也不准多议论半句',
        hint: '担心党员议论过头走漏风声或说错话，匆匆照本念完中央提纲便宣布散会，警告众人只管埋头干活、绝不许私下交头接耳。',
        effect: {
          trustDelta: -4,
          moraleDelta: -6,
          politicalRiskDelta: -4,
          movementIntensityDelta: -4,
          setPoliticalClimate: 'lin_biao_shock',
          unlockEvidenceId: 'lin_biao_briefing',
        },
        outcomeText: '党员们揣着满肚子的震惊与问号走出黑夜，谁也没敢再问第二句。往后半个月，大队部开会时气氛格外沉闷，大伙儿互相看眼神都多了三分小心。',
      },
    ],
  }),

  // ==================== 9. (1971, 'autumn', 4) 寒露：《社员大会传达九一三与“批林整风”》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1971_lin_biao_assembly',
    year: 1971,
    season: 'autumn',
    step: 4,
    venue: 'field_meeting',
    title: '社员大会传达九一三与“批林整风”',
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    body: [
      '1971年十月中下旬，遵照中央扩大传达通知，红旗大队在晒谷场召开全体社员大会，正式向四百八十户公开传达林彪叛党叛国事件。消息如惊雷落地，全场一片哗然，昔日高喊空口号的积极分子呆立原地哑了火。',
      '信仰剧烈震动之下，乡亲们陷入了前所未有的茫然与倦怠。寒露晚稻眼看开镰，高音喇叭里空喊口号再也提不起大伙儿的精神头，莫有成必须在这片沉默中重新聚拢人心。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（人群先是死寂，随后嗡嗡炸开；老汉慢慢敲了两下竹烟锅）“早几年我就犯嘀咕——天天把好话喊得震山响、把人捧到云端上，不见得就是真心替庄稼人谋活路。现如今可好，嗓门最亮的那位自己坐飞机跑了！”',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年（夜校教员）',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'shocked',
        text: '（望着台上呆立失神的几名青年积极分子，声音发轻）“支书，你看大伙儿的眼神……大家不是不肯跟着集体干，是这几年听太多真假难辨的高调，突然心里空了一大块，不晓得往后该信什么话了。”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“老莫，我三队几个后生方才悄悄问我：既然上面都出这么大的假话精，咱们还起早贪黑开政治早会背语录顶啥用？还不如早半个钟头下田割晚稻实在！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“支书，看得出来，从今往后拿高音喇叭空喊口号再也催不动工分了！寒露晚稻就要开镰，今天这场‘批林整风’大会怎么落脚，全村人正盯着你呢！”',
      },
    ],
    choices: [
      {
        id: 'lin_biao_assembly_pragmatic_turn',
        label: '当众撤掉虚浮口号形式，宣布“批林整风”落到实干——以后只认稻谷、机器与明白账',
        hint: '向全村四百八十户讲一句掏心窝子的实在话：林彪搞的是假大空两面派，咱们红旗村偏要反着来——精简空洞早晚形式会，往后不比谁口号响，只看谁田种得稳、农机修得牢、账本晒得清。',
        effect: {
          trustDelta: 7,
          moraleDelta: 4,
          politicalRiskDelta: 3,
          movementIntensityDelta: -15,
          setPoliticalClimate: 'lin_biao_shock',
          setFlag: 'lin_biao_1971_pragmatic',
        },
        outcomeText: '莫有成话音一落，压抑满场的晒谷场长长吐出一口浊气，不知谁先拍起了巴掌，转眼响成一片。次日清晨，高音喇叭停了空洞套话，换成了准点播报寒露气温与各队收割班次，乡亲们扛起镰刀的步子重新踏实下来。',
      },
      {
        id: 'lin_biao_assembly_protect_youth',
        label: '稳妥开展“批林整风”，护住跟风喊过口号的普通青年不搞追责，动员专心秋收',
        hint: '按中央精神组织各队开展批判，同时当场表态不追究昔日受蒙蔽喊过口号的普通社员和青年，卸下大伙儿的思想包袱，尽快把精力收回到秋收冬修上来。',
        effect: {
          trustDelta: 4,
          moraleDelta: 1,
          politicalRiskDelta: -2,
          movementIntensityDelta: -10,
          setPoliticalClimate: 'lin_biao_shock',
          setFlag: 'lin_biao_1971_steady',
        },
        outcomeText: '先前吓得面无血色的几名积极分子松了一口气，默默抄起扁担走回生产队干活。村里风波平稳过渡，只是大伙儿对开大会喊口号这件事，打心底里再也热络不起来了。',
      },
      {
        id: 'lin_biao_assembly_more_slogans',
        label: '靠高音喇叭连夜播报批判社论、加开表态会人人过关，试图用政治声势拉回士气',
        hint: '生怕社员思想滑坡被公社批评抓路线不力，决定连开五晚全队批判表态大会，高音喇叭早晚连轴转，要求人人上台高声表态划清界限。',
        effect: {
          fatigueDelta: 6,
          trustDelta: -6,
          moraleDelta: -7,
          politicalRiskDelta: -4,
          movementIntensityDelta: 8,
          setPoliticalClimate: 'lin_biao_shock',
          setFlag: 'lin_biao_1971_empty_slogans',
        },
        outcomeText: '高音喇叭喊破了喉咙，晒谷场坐得黑压压一片，可台下大伙儿低着头打瞌睡、敷衍着举手附和。白天抢收晚稻时，磨洋工和叹气声明显多了起来，空口号彻底失了灵。',
      },
    ],
  }),

  // ==================== 10. (1974, 'winter', 0) 立冬：《批林批孔夜校与“割资本主义尾巴”》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1974_pilin_cut_tail',
    year: 1974,
    season: 'winter',
    step: 0,
    venue: 'meal_meeting',
    title: '批林批孔夜校与“割资本主义尾巴”',
    timeOfDay: 'night',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    body: [
      '1974年立冬，公社“批林批孔”督查组踏霜进村。政治夜校里刚批完“上智下愚”、乡亲们正听得提气，督查员话锋一转，拍出一张红框整顿单：三日内收回社员屋后零星开荒菜地，限户养母鸡不超三只，严禁冬闲赶圩卖竹编与鸡蛋！',
      '这一刀直奔四百八十户买盐打油、交娃娃学费的活命钱，妇女队长莫秀英与三队社员当场激动反弹，邻队石潭却已率先动了剪子。严割还是护生计，全看今晚这一道抉择。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '公社冬训督查代表',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '“夜校批完孔老二，更要联系实际堵死资本主义路！全大队屋后零星开的石缝菜地三日内统统收归集体，每户养鸡不准超过三只，竹箕鸡蛋一律不准挑去乡圩卖钱——这叫坚决割掉‘资本主义尾巴’！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（啪地拍案站起身，眼圈通红）“督查同志！屋后巴掌大那几块石缝地，耕牛进不去、铁牛转不开，是姐妹们拿小锄头一寸寸抠出来种青菜的！多养两只母鸡下蛋换点盐巴灯油、给娃交两块钱学费，怎么就成资本主义复辟了？！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'angry',
        text: '“〈农业六十条〉白纸黑字写着家庭副业是集体经济的补充！冬闲山冷不能下水田，老老少少编两只竹箕换几毛钱过年，连这点活路都要一刀剪光，大伙儿还过不过日子？”',
      },
      {
        speakerName: '韦尚义',
        speakerRole: '公社冬训督查代表',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'normal',
        text: '“石潭大队昨天就把自留荒坡全收归队里种冬豆了，县冬训会点名表扬路线觉悟高！莫支书，大伙儿看着你呢——这条‘资本主义尾巴’，你红旗大队今天割还是不割？”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“夜校批‘上智下愚’长劳动人民志气，咱红旗大队打头阵！可社员锅里的盐巴钱和老母鸡是不是资本主义，我这当支书的，得凭良心把这把尺子量准！”',
      },
    ],
    choices: [
      {
        id: 'tail_refuse_protect_livelihood',
        label: '顶住督查压力护住社员活命副业！夜校照办，但绝不收屋后菜畦、不杀母鸡、不禁竹编赶圩',
        hint: '当面回绝过激清查：重申严守“不妨碍集体出工”底线，社员利用工余打理屋后石缝菜地、养几只鸡鸭、冬闲编竹箕赶圩换盐油学费，合情合理合法，绝不拿剪子伤乡亲心。',
        effect: {
          cashDeltaYuan: 160,
          trustDelta: 7,
          moraleDelta: 6,
          politicalRiskDelta: 11,
          movementIntensityDelta: -6,
          setPoliticalClimate: 'criticize_tail',
          setTailCuttingStrict: false,
          setFlag: 'tail_cutting_1974_refused',
        },
        outcomeText: '韦尚义甩袖离村，没过两天公社冬训会果然不点名批评了红旗大队“堵资本主义路不够彻底”。可入冬后的桂北山谷里，各家竹笼里鸡鸭咯咯欢叫，老少赶圩换回了过冬的盐巴布匹，人人见了莫有成都竖大拇指。',
      },
      {
        id: 'tail_soft_surface_compliance',
        label: '明紧暗松：收回大路边几块显眼开荒地种集体绿肥应付检查，屋后菜畦与鸡鸭竹编暗中保住',
        hint: '只把靠近公路最扎眼的几亩零星荒坡统一收归生产队种越冬紫云英，写进整顿汇报交差；背巷屋后的自留菜地、母鸡和悄悄赶圩卖的竹编鸡蛋，大队睁一只眼闭一只眼。',
        effect: {
          cashDeltaYuan: 60,
          trustDelta: 2,
          moraleDelta: 1,
          politicalRiskDelta: 4,
          movementIntensityDelta: 4,
          setPoliticalClimate: 'criticize_tail',
          setTailCuttingStrict: false,
          setFlag: 'tail_cutting_1974_soft',
        },
        outcomeText: '公路边的绿肥地齐齐整整，督查组巡过一圈找不到大岔子便走了。各家屋后的青菜和鸡笼安稳过冬，只是乡亲们挑着竹箕鸡蛋上山道赶圩时，总还得提心吊胆绕开大路。',
      },
      {
        id: 'tail_strict_cut_all',
        label: '严格照整顿单执行“割资本主义尾巴”：收回全部零星荒地、限养三只鸡、民兵守口禁赶圩',
        hint: '为免在冬训会上挨路线批评，派工作班逐户清丈收回全部屋后开荒菜地归集体，超出三只的母鸡限期处理，民兵在村口查拦私自挑竹编鸡蛋赶圩的社员。',
        effect: {
          cashDeltaYuan: -180,
          trustDelta: -10,
          moraleDelta: -9,
          politicalRiskDelta: -8,
          movementIntensityDelta: 16,
          setPoliticalClimate: 'criticize_tail',
          setTailCuttingStrict: true,
          setFlag: 'tail_cutting_1974_strict',
        },
        outcomeText: '红旗大队在公社冬训会上得了“大步迈向社会主义”的口头通报表扬。可村口一片鸡飞狗跳，几户弱劳力妇人蹲在被翻平的屋后菜畦边抹着眼泪，年关连给娃买双胶鞋的现钱都没了着落。',
      },
    ],
  }),

  // ==================== 11. (1976, 'autumn', 2) 白露后：《九月九日，高音喇叭里的哀乐》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1976_mao_passing',
    dateLabel: '1976年9月9日',
    year: 1976,
    season: 'autumn',
    step: 2,
    venue: 'field_meeting',
    title: '九月九日，高音喇叭里的哀乐',
    speakerName: '黄阿满',
    speakerRole: '红旗大队老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    body: [
      '1976年9月9日下午四时，白露刚过两天，挂在红旗大队老樟树上的铁皮高音喇叭骤然传出低沉哀乐，播报了毛泽东主席在北京逝世的沉痛噩耗。三千亩晚稻田里千把镰刀同时定格，整座喀斯特山谷仿佛静止。',
      '大队部、村校与修配厂缓缓降下半旗，四百八十户男女老少臂缠黑纱、胸佩白花，无声汇集到扩建后的大晒谷场。老贫农黄阿满老泪纵横，哀恸之余，全村人心头更浮起一股前所未有的迷茫：毛主席走了，咱们熬了十九年的集体化往哪儿走？',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'sad',
        text: '（望着缓缓降至半杆的红旗，嗓音低沉发哑）“乡亲们，都听见广播了……毛主席他老人家，今天零时十分在北京逝世了。全大队停下一切锣鼓欢笑，降半旗，佩戴黑纱白花，在晒谷场隆重追悼。”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（七十九岁的老汉由莫秀英扶着，老泪顺着皱纹汹涌滑落）“我活到快八十岁，挨过旧社会的鞭子饿过荒……是毛主席领着穷苦人分了田、修了山塘、办起一块钱合作医疗，咱才头一回挺直腰杆活得像个人啊！老人家一走，往后这世道还能稳得住吗……”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（用袖口频频拭泪，扶稳身旁抽泣的几位五保大娘）“全村老老少少都哭红了眼。九月十八日下午三点北京开追悼大会，咱们四百八十户全部站齐晒谷场，陪老人家走完最后一程。”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗生产大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '（摘下老花镜擦净雾气，轻声叹道）“支书，沉痛是真沉痛，大伙儿心里更是发虚啊。外头风声本就诡谲，毛主席走了，咱熬了十九年建起的水库、青石渡槽、修配厂和集体家底，往后到底要往哪条道上走？”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'sad',
        text: '“越是天大的惊变，红旗村越不能散了脊梁！支书，晒谷场上两千多号乡亲正望着你，你给大家定句撑住天的话吧。”',
      },
    ],
    choices: [
      {
        id: 'mourning_dignified_and_steady',
        label: '庄严主持全村追悼大会、守哀十日，随即定心承诺：守牢水渠粮仓与五保医疗，就是最好的纪念',
        hint: '规范降半旗、组织四百八十户佩戴黑纱肃立三分钟收听追悼实况；同时在追悼会上沉稳鼓励乡亲化悲痛为力量，不误晚稻灌浆管水，把十九年攒下的水利、粮仓与民生底线稳稳护住。',
        effect: {
          trustDelta: 8,
          moraleDelta: 4,
          politicalRiskDelta: -4,
          movementIntensityDelta: -10,
          setPoliticalClimate: 'national_mourning',
          unlockEvidenceId: 'mourning_edict',
          setFlag: 'mourning_1976_dignified',
        },
        outcomeText: '九月十八日下午三时整，扩建后的大晒谷场上两千余人垂首肃立，三分钟静默里只有桂北山风拂过稻穗的沙沙声。追悼礼毕，四百八十户乡亲擦干眼泪扛起锄头走向田埂，沉痛却再不慌乱。',
      },
      {
        id: 'mourning_night_reassurance',
        label: '追悼肃立后连夜召支委、老贫农与青年骨干碰头安神，明示不管外头风向如何红旗村一步不乱',
        hint: '办好庄严追悼之后，连夜把各生产队长、老贫农和修配厂青年骨干聚在油灯下交底安神，把账本、水库和秋收班次逐项钉牢，稳住全大队核心主心骨。',
        effect: {
          fatigueDelta: 3,
          trustDelta: 6,
          moraleDelta: 2,
          politicalRiskDelta: 0,
          movementIntensityDelta: -8,
          setPoliticalClimate: 'national_mourning',
          unlockEvidenceId: 'mourning_edict',
        },
        outcomeText: '黑纱缀在每个干部的左臂上，灯下的交心却让大伙儿重新找回了主心骨。老农、知青与机手各自回到岗位，冷灰哀悼的山谷里，小水电的灯光依旧彻夜安稳。',
      },
      {
        id: 'mourning_full_stop_ten_days',
        label: '悲恸之下决定全大队停工守灵十日、日夜轮流守在灵堂诵读哀告',
        hint: '觉得此时下田显得心不诚，下令自九月九日至十八日整整十天全大队停止农田管水与修配生产，轮班守灵朗读告全党全军全国各族人民书。',
        effect: {
          grainDeltaJin: -900,
          trustDelta: 2,
          moraleDelta: -5,
          politicalRiskDelta: -5,
          movementIntensityDelta: 4,
          setPoliticalClimate: 'national_mourning',
          unlockEvidenceId: 'mourning_edict',
        },
        outcomeText: '十日守灵肃穆沉重，可正值晚稻抽穗灌浆要紧关头，二队渠尾几百亩田缺水晒裂了泥皮。十八日解哀下田时，陆桂兰摸着发白的稻穗，眼泪又掉了下来。',
      },
    ],
  }),

  // ==================== 12. (1976, 'autumn', 5) 霜降：《十月锣鼓：粉碎“四人帮”急电进村》 ====================
  buildPoliticalEvent({
    id: 'v7_pol_1976_gang_of_four',
    year: 1976,
    season: 'autumn',
    step: 5,
    venue: 'field_meeting',
    title: '十月锣鼓：粉碎“四人帮”急电进村',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_1966.png',
    body: [
      '1976年10月23日霜降清晨，大队部手摇老电话机急促响起——公社传来震撼天地的特大喜讯：党中央一举粉碎王洪文、张春桥、江青、姚文元“四人帮”反党集团！',
      '铜锣声骤然炸响晒谷场，压在桂北山谷头顶整整十年的铅云一夜散尽。全村老少欢呼雀跃，而欢庆之后，如何平反错案、重整被折腾乱的工分验收与修配厂纪律，正是新岁月头一步大棋。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '（冲出大队部木门，一把抓起廊下铜锣连敲三声）“乡亲们！公社刚摇来特大喜讯——党中央一举粉碎王洪文、张春桥、江青、姚文元‘四人帮’反党集团啦！这十年动荡熬到头啦！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '（拉着陈文静和村校老教员，笑中带泪）“可算盼到这一天了！往后再不用担惊受怕开批斗会，再不用半夜藏着两只母鸡怕被割尾巴，娃娃们也能安安稳稳读书算术啦！”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农机修配厂负责人',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '（擦着满手黑机油大步跑进人群）“支书！趁全村这股敞亮劲头，赶紧把这些年搞乱的工分质量验收、修配厂考工纪律和受委屈老同志的旧账彻底理顺吧！”',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'happy',
        text: '“听说城里工厂学校也都在敲锣打鼓！我娘要是知道山里也安稳了，下封家书一定写得格外轻快！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（笑着摆手压下欢呼，又凑到莫有成耳边低声道）“大喜归大喜，场边有几个脾气冲的后生吵着要把当年写过大字报、跟风闹腾过的那几个本村人拉上台出气——这转折关头的头一脚，咱可千万踩稳当！”',
      },
    ],
    choices: [
      {
        id: 'post_gang_reconcile_and_reform',
        label: '敲锣欢庆后立刻平反十年冤错旧案、重整按劳验收与考工规章，对跟风青年重在团结不搞报复',
        hint: '全村敲锣欢庆半晌，随即在晒谷场正式为十年间蒙受冤屈的老教员、老队长与社员彻底平反销案，恢复严明的生产验收、公开考工与正当家庭副业；对当年跟风喊过口号的普通青年教育团结，绝不掀新一轮折腾。',
        effect: {
          cashDeltaYuan: 120,
          trustDelta: 9,
          moraleDelta: 9,
          politicalRiskDelta: -10,
          movementIntensityDelta: -25,
          setPoliticalClimate: 'post_gang_turn',
          setCadreStanding: 'active',
          setTailCuttingStrict: false,
          setFlag: 'post_gang_1976_reconciled',
        },
        outcomeText: '大红喜报盖住了斑驳的旧标语墙，老教员和几位受过委屈的乡亲拿着平反销案纸条热泪盈眶，当年跟风闹过的几个青年也低头认了错、主动扛起扁担下了晚稻田。红旗山谷十载风云终于平息，人心拧成了一股亮堂绳。',
      },
      {
        id: 'post_gang_feast_and_unlock_sideline',
        label: '大办晒谷场欢庆加餐、立刻解除“割尾巴”禁令，放开自留地竹编赶圩并全力抢收霜降晚稻',
        hint: '从队仓匀出三百斤新米杀两头肥猪请全村热热闹闹吃顿欢庆饭，当场宣布废除限养母鸡与禁赶圩的死规定，大伙儿欢庆完立刻齐心把霜降晚稻颗粒归仓。',
        effect: {
          grainDeltaJin: -300,
          cashDeltaYuan: 200,
          trustDelta: 7,
          moraleDelta: 8,
          politicalRiskDelta: -8,
          movementIntensityDelta: -22,
          setPoliticalClimate: 'post_gang_turn',
          setCadreStanding: 'active',
          setTailCuttingStrict: false,
        },
        outcomeText: '晒谷场上肉香飘出三里地，老少乡亲举着粗瓷碗笑着碰出脆响。第二天乡圩集市上，红旗大队的竹编筐和鲜鸡蛋重新摆满长街，霜降秋收干劲比往年足了一大截。',
      },
      {
        id: 'post_gang_retaliate_posters',
        label: '趁势将当年积极串联、写过大字报的几名村里后生统统点名批斗停工，以泄十年积怨',
        hint: '觉得十年来大队班子受够了憋屈，趁粉碎“四人帮”的东风，把村里曾带头贴过大字报、起过哄的几个年轻人揪上晒谷场台子轮番批评停工。',
        effect: {
          trustDelta: -4,
          moraleDelta: -3,
          politicalRiskDelta: 4,
          movementIntensityDelta: 6,
          setPoliticalClimate: 'post_gang_turn',
          setCadreStanding: 'active',
          setTailCuttingStrict: false,
          setFlag: 'post_gang_1976_retaliated',
        },
        outcomeText: '晒谷场上的欢庆锣鼓没敲两下便又变了味。几个年轻人低着头挨了半晌训，几户亲戚脸色顿时沉了下来；黄阿满叹了口气摇头道：“冤冤相报何时了，好不容易盼来消停日子，咋又折腾起来了呢？”',
      },
    ],
  }),
];
