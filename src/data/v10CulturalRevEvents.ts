/**
 * 《红旗公社：生产大队》（1957—1983）V10 模块 B 剧本与历史公文库
 *
 * 涵盖：
 * 1. V10_CULTURAL_REV_EVENTS（24 个事件）：
 *    - 第 3 幕（1966—1969）广西/桂林文革派系分化、极度不对称权力镇压真相、血火惨案传闻与农村日常（B01–B20）
 *    - 第 5 幕（1981—1983）迟归知青返城、宜山合寨村委会传闻、广西“处遗”前夜与二十六年山谷回望（B21–B24）
 * 2. V10_EXTRA_RED_HEADER_DOCS（4 份）：
 *    - 1967秋《九·五命令》
 *    - 1968夏《七三布告》原件要点与地方传达落差
 *    - 1976春 公社春耕与学习工作笔记
 *    - 1981秋 公社秋末工作备忘与复查传达
 */

import type {
  DialogueBeat,
  EventChoice,
  EventChoiceEffect,
  GameEvent,
  MeetingVenue,
  Season,
  TimeOfDay,
} from '../engine/types';
import type { RedHeaderDoc } from './redHeaderDocs';
import { getSolarTermForYearSeason } from './solarTerms';

type ChoiceSpec = [
  label: string,
  hint: string,
  effect: EventChoiceEffect,
  outcomeText: string,
];

interface V10EventSpec {
  id: string;
  year: number;
  season: Season;
  step: number;
  category: 'politics' | 'daily';
  venue: MeetingVenue;
  timeOfDay?: TimeOfDay;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  title: string;
  body: string[];
  dialogueBeats: DialogueBeat[];
  choices: ChoiceSpec[];
}

function buildCulturalRevEvent(spec: V10EventSpec): GameEvent {
  const term = getSolarTermForYearSeason(spec.year, spec.season, spec.step);
  const choices: EventChoice[] = spec.choices.map(([label, hint, effect, outcomeText], i) => ({
    id: `${spec.id}_${i}`,
    label,
    hint,
    effect,
    outcomeText,
  }));

  return {
    id: spec.id,
    title: spec.title,
    venue: spec.venue,
    timeOfDay: spec.timeOfDay,
    category: spec.category,
    triggerSolarTermIndex: term.index,
    speakerName: spec.speakerName,
    speakerRole: spec.speakerRole,
    portrait: spec.portrait,
    body: spec.body,
    dialogueBeats: spec.dialogueBeats,
    choices,
  };
}

// ============================================================================
// 一、V10 模块 B 24 个深度剧情事件（B01–B24）
// ============================================================================

export const V10_CULTURAL_REV_EVENTS: GameEvent[] = [
  // -------------------- B01: (1966, 'summer', 0) 立夏 · 1966年5月6日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b01_guilin_letter_omen',
    year: 1966,
    season: 'summer',
    step: 0,
    category: 'politics',
    venue: 'meal_meeting',
    speakerName: '潘寿山',
    speakerRole: '第三生产队队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    title: '桂林城里寄回的家信',
    body: [
      '1966年立夏，山谷早稻刚返青，三队老队长潘寿山从镇邮电代办所领回侄子从桂林城里寄来的一封家信。信纸上除了问候家里秧苗和几块钱零用，末尾却急急写着几行：报上连日批判《海瑞罢官》和“三家村”，城里中学和几所高校也贴出不少大字报，老师同学争得面红耳赤，课表乱了套。',
      '晒坪午歇的社员们围拢过来听覃国兴念信。山外还没有任何正式文件传进村，可那股隐约压过来的焦躁气息，已叫老一辈庄稼人微微拧紧了眉。',
    ],
    dialogueBeats: [
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“国兴，你识字顺溜，快帮叔再念一遍后头那半张纸！这娃子在桂林读高中，咋满纸尽说些学校贴大字报、老师和学生互相写材料的事？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '“潘叔，信上说这几日城里报纸调门猛然高了起来，先批《海瑞罢官》，又说教育界、文艺界里有‘黑线’。学校里好些课都停了半截，学生们争着写大字报，他怕耽误夏末升学考试呢。”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（抽了口旱烟，神色凝重）“去年刚在咱村清完四本账，怎么城里学堂又闹腾起来？娃子去城里是图认字学本事，老师都不教课了，整天互相写大字报算咋回事？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '“秀才们在城里吵架咱们管不着，可潘叔家这娃好不容易考进桂林念书，千万别傻愣愣跑前头去瞎掺和。回信得嘱咐他安生读书、少惹是非。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '“先别慌，山外报上风向确实在变，但眼下公社也没来新文件。立夏早稻分蘖追肥要紧，家里先把田守住，给在城里读书的娃寄信也叮嘱几句实在话。”',
      },
    ],
    choices: [
      [
        '替老潘家回信叮嘱娃安分守己莫出头，村里照常盯紧早稻返青与干渠巡查',
        '请覃国兴代笔给桂林读书的村娃回一封稳重家信，嘱他少卷入校内纷争、保重身子；队里不传小道风声，照旧按立夏农事抓稳水肥。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: 0 },
        '家信随邮政班车寄往桂林。红旗村田埂上依旧安稳，水牛踩着浅水耙地，只是潘寿山每逢赶圩总爱到邮电代办所门口多望两眼。',
      ],
      [
        '让青年骨干多留心县报动向、备好读报夜校，但严令各队不准耽误农时',
        '叫覃国兴收齐近半个月的公社报刊琢磨风向，农闲晚间照常读报，白日下田仍一寸不让农时，做到心里有数、脚下不乱。',
        { trustDelta: 1, moraleDelta: 1, literacyDelta: 1, politicalRiskDelta: 1 },
        '青年们借着煤油灯把几期报纸翻了个遍，虽还摸不准城里这场风暴会吹多大，大伙儿对山外动静总算留了三分警醒。',
      ],
    ],
  }),

  // -------------------- B02: (1966, 'summer', 3) 夏至 · 1966年6月22日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b02_workteam_student_rumors',
    year: 1966,
    season: 'summer',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    timeOfDay: 'dusk',
    speakerName: '韦树根',
    speakerRole: '第一生产队队长',
    portrait: '/assets/portraits/wei_shugen.png',
    title: '村口纳凉说师院风波',
    body: [
      '夏至前汛雨水渐歇，傍晚晒坪边大榕树下坐满了摇着蒲扇纳凉的社员。一队队长韦树根刚从镇上换盐巴回来，手里攥着一张皱巴巴的半截传单和桂林亲戚托人捎来的口信。',
      '据说是广西师范学院进了上级工作队之后，校内一下子拧成了两股劲——一部分学生写大字报顶撞工作队和院领导，另一部分学生和干部则护着工作队，两边在操场和教学楼里贴满了对骂标语，谁也说服不了谁。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'shocked',
        text: '“大伙儿听说没？镇上茶铺里都在传桂林那所师范学院闹得翻了天！上级派去的工作队本是管事的，偏有学生敢当面顶工作队、批院领导，还分成两拨互相贴大字报呢！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '“前两年咱村搞四清不也来过周振华工作组么？人家工作组查清账目就走，怎么城里大学堂的工作队反倒跟学生掐起来了？到底谁在理？”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“你问谁在理，传单上印的字半文不白，光看落款是哪所学校我都认不全。只是大热天正要灌浆排水、准备小暑双抢，城里学校停了课，别把这股火气吹进咱们田埂来。”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“依我看呐，工作队手里捏着公章和档案，学生娃光凭一张嘴和刷浆糊的大字报，两边真拧到底，吃亏的只怕还是没权没势的平头百姓。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '“城里的争论是非咱们隔着几重山看不真切，别听风就是雨地乱站队。大伙儿早些歇息，明早还得趁凉快把晚稻秧床整利索。”',
      },
    ],
    choices: [
      [
        '收起未署名传单免得引起猜疑，叮嘱各队专心备播晚稻秧床、不议外地派争',
        '把树下传看的半截传单妥善收归队部，向社员说明城里情况尚未明朗，眼下夏至早稻灌浆排涝和晚稻育秧才是两千四百口人的命根子。',
        { trustDelta: 2, moraleDelta: 1, fatigueDelta: -2 },
        '蒲扇轻摇，大榕树下的议论很快转回了早稻穗粒和明早放水次序。山谷里蛙声一片，大伙儿把焦躁压在了夏夜凉风里。',
      ],
      [
        '托经常跑县城的货郎顺道打听在桂林读书村娃的平安，余事暂不多问',
        '请老熟人货郎下回进城时顺路递话问一声潘家侄子和村里出去读书娃的安危，嘱咐他们平安念书，不随大流掺和冲突。',
        { trustDelta: 3, moraleDelta: 0, cashDeltaYuan: -5 },
        '潘寿山和几户在城里有人家的社员心里踏实了不少，次日一早便精神抖擞扛起锄头去疏通秧田排水沟。',
      ],
    ],
  }),

  // -------------------- B03: (1966, 'autumn', 2) 白露 · 1966年9月8日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b03_hungry_liaison_students',
    year: 1966,
    season: 'autumn',
    step: 2,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'night',
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    title: '借宿晒坪的串联学生与锅底稀饭',
    body: [
      '白露夜风渐凉，三个背着褪色帆布包、草鞋底都磨穿了的邻县中学生一路徒步往桂林串联，天黑透了才走到红旗村口。领头的瘦高学生林小军怯生生问能否在村小廊檐晒坪借宿一晚，三个娃走得嘴唇干裂，肚子饿得咕咕直响。',
      '保管员黄月珍站在厨房门边犯了难：大队粮仓每粒谷都要凭两联单出库，外地学生没公社统筹粮票，按规矩动不得集体原粮；可看着几个像自家半大娃娃一样饿得打晃的孩子，锅底刚好还温着半锅稠米汤和红薯。',
    ],
    dialogueBeats: [
      {
        speakerName: '林小军',
        speakerRole: '过路串联中学生',
        portrait: '/assets/portraits/red_guard_leader_sweat.png',
        mood: 'sad',
        text: '“大婶、支书，我们是从邻县中学走路去桂林串联的，前头错过宿站，天黑实在走不动了……能不能借村小晒坪打个地铺，讨口凉水喝就成，明早天亮我们就走！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '（借着门灯看清几个孩子磨破出血的脚踝，嗓音软了下来）“唉，走得嘴皮子都起白壳了……可队里仓粮每一两都有死账，没公社开粮票我不敢私开仓门，只怕委屈你们喝口灶底剩的红薯稀汤。”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '“月珍说得对，集体仓粮不能无单乱支。这样吧，按接待过路人员标准另记一笔零星伙食往来，或者咱们几个干部自家从家里灶头各匀半碗糙米凑上。”',
      },
      {
        speakerName: '林小军',
        speakerRole: '过路串联中学生',
        portrait: '/assets/portraits/red_guard_leader_sweat.png',
        mood: 'normal',
        text: '（捧着碗低头喝了两口热汤，声音发闷）“谢谢大婶……其实路上我们也听说桂林那边闹得凶，前些天‘八七’之后工作队撤了，叫‘老多’的那拨学生跟保护党委的人争得水火不容，还有好些人要去南宁请愿，我们心里也直打鼓……”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '“娃子，先把这碗热稀饭喝暖和了，莫秀英一会儿抱两床旧草席来给你们铺地。明天一早赶路小心些，山外风大，平平安安才最要紧。”',
      },
    ],
    choices: [
      [
        '干部凑自留米配红薯煮满一锅热粥，记清过路借宿登记后妥善安置在村小廊檐',
        '不破集体粮仓规矩，由莫有成、黄月珍和覃德全各自从家里匀出一把糙米熬热粥，借村小廊檐铺上干稻草安顿三个学生过夜。',
        { trustDelta: 3, moraleDelta: 1, fatigueDelta: 1 },
        '三个娃娃捧着滚烫的红薯米粥连声道谢，头一回出门远行的惶恐在热汤里散去大半。次日天未亮，他们把借睡的稻草捆得整整齐齐才上路。',
      ],
      [
        '按接待过路宣传人员名目开出两斤口粮单记入往来，给学生蒸熟饭、备好草鞋',
        '由黄月珍、罗安和当场签妥过路接待往来票，从机动接待粮里拨两斤糙米蒸熟饭，又找了三双旧草鞋替磨破脚的学生换上。',
        { trustDelta: 2, grainDeltaJin: -10, cashDeltaYuan: -3 },
        '两联单据一式两份夹进账本，账实分毫不差。过路学生临走时朝红旗村晒谷场深深鞠了一躬，连称红旗村的贫下中农待人实诚。',
      ],
    ],
  }),

  // -------------------- B04: (1966, 'autumn', 4) 寒露 · 1966年10月9日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b04_hide_old_ledgers',
    year: 1966,
    season: 'autumn',
    step: 4,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '覃德全',
    speakerRole: '红旗大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    title: '抄家风声与夜藏老账本',
    body: [
      '寒露秋雨淅沥，外头“破四旧”与抄家的风声一天紧似一天。傍晚刚听见隔壁公社传出荒唐事——一伙激进青年冲进大队部和农家院里乱翻乱砸，不仅把老人祖传的雕花木箱和分家老契付之一炬，还把生产队前些年积攒的收支底账和退赔清册全当“旧框框”烧成灰。',
      '夜深人静，六十三岁的老会计覃德全守在煤油灯下，把红旗村自1957年建社以来的一摞蓝布面总账、双联秤票存根、水利地界图和社员退赔契约抱上桌面，手心冒汗地等支书拿主意。',
    ],
    dialogueBeats: [
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'shocked',
        text: '“支书！外村昨天烧掉的那堆纸灰里，听说连一九六二年的退赔借据和耕牛折价契都烧没了！咱们这几箱旧总账、地界册和社员往来清册，可是全村四百八十户的身家性命，万万不能毁在一把火里！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '“谁敢烧我这保管员的实物底账，我拿秤杆跟他拼命！没有往年收支清册和借条存根，往后有人趁乱赖账、吞集体粮食，找谁说理去？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“不光队部账本悬，好些老贫农家里压箱底的祖辈铜碗、旧山契，这几天也吓得整宿睡不着，怕外头人闯进门当‘四旧’给砸了！”',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '“现钱匣子和新年度流水账还得摆在明面照常办公，免得落人怀疑藏私；历年结清的旧总账、四清复核底卷和地界图，倒可以分箱封存起来。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“老账册和退赔契约一律按集体机密档案护好，绝不能落进火堆！至于社员屋里的普通家什和旧木箱，咱大队明文挡在村口——谁也不许借‘破四旧’随意闯入贫下中农家门乱抄！”',
      },
    ],
    choices: [
      [
        '当期活账摆明面照常记，历年旧总账与水利退赔清册用油纸包妥另箱封存保管',
        '由覃德全、黄月珍、罗安和三人联名封箱，把历年结案旧账、土地水利清册妥帖藏入干燥内仓夹柜，并立下民兵护院守则严禁外人擅入农家乱抄。',
        { trustDelta: 4, moraleDelta: 2, auditRiskDelta: -4, politicalRiskDelta: 1 },
        '三人连夜用桐油纸把发黄的历年总账和地界图包了三层，锁进内仓防潮夹柜。外头风声虽紧，红旗村老少家里的旧木箱和集体的老账底子却纹丝未动。',
      ],
      [
        '把全部旧账搬上大队部明架公开陈列并派民兵轮流看守，宣示集体档案受法律保护',
        '不搞暗藏，直接依据《十六条》严禁损毁集体财物的条文，将历年账册归档上锁贴封条，由民兵昼夜看护队部与档案柜。',
        { trustDelta: 2, moraleDelta: 1, fatigueDelta: 2, politicalRiskDelta: 2 },
        '红字封条稳稳贴在档案木柜上，民兵排轮班巡夜守住了大队部。几拨路过的串联队伍探头望见这阵仗，终究没敢轻易动手翻箱。',
      ],
      [
        '怕惹来“保旧账防群众审查”的指控，只护住本年新账，其余陈年废纸单据听凭清理',
        '只保住近两年的现行账目和粮仓清单，把早年已结清的零碎旧凭据和老山契搬到院里装筐待查，以免有人借机挑刺。',
        { trustDelta: -3, moraleDelta: -2, auditRiskDelta: 4, politicalRiskDelta: -1 },
        '旧单据搬进偏院后受潮散落了不少，老会计覃德全心疼得整夜翻来覆去叹气，私下悄悄把几份最紧要的水界底页抄进了随身小本。',
      ],
    ],
  }),

  // -------------------- B05: (1967, 'spring', 0) 立春 · 1967年2月4日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b05_seize_seal_seed_delay',
    year: 1967,
    season: 'spring',
    step: 0,
    category: 'politics',
    venue: 'evening_committee',
    speakerName: '蒙庆云',
    speakerRole: '第四生产队队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    title: '“一月夺权”风潮与卡在镇上的公章',
    body: [
      '1967年立春，上海“一月夺权”的风潮迅速卷进广西县乡机关。四队队长蒙庆云连着两天清晨挑着空箩筐去镇上跑早稻补种、油桐苗肥和农具维修批条，结果次次空手而归。',
      '原公社党委的大印刚被一伙“造反大军”抢过去锁进铁箱，另一拨保卫原班子的人又声明新章不算数。两拨人在公社院里吵成一团，盖不出一个管用的公章，供销社的粮种和农资仓库死死锁着门，眼看雨水节气就要到了！',
    ],
    dialogueBeats: [
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'angry',
        text: '“支书！我这腿跑得快抽筋了！镇上公社院里两拨人正抢那枚红胶印呢！这边说旧党委靠边站了不准盖，那边说新抢的章没上级批文不算数，农资站老张头两头不敢放货，咱们的补种早稻全卡在门外！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'angry',
        text: '“天爷！他们抢印把子夺权能夺出谷芽来吗？立春一过就是雨水、惊蛰，高寒谷种浸不下去，难不成让全大队今年改喝西北风？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'sad',
        text: '“别说新买化肥，连二队早先预交过定金的那批抽水机垫片和耐旱玉米种都卡在库里！两拨头头只顾着印传单对骂，根本没人顾得上春耕！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“咱们自己仓里还封存着两万斤备荒种子粮，成色足；就是换种调剂和几样农具配件非过镇供销社不可。支书，这公章僵局咱们咋破？”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“镇上谁掌那枚公社印咱们管不到，可红旗大队的种子和春耕一刻不能等！先把自留种子粮清晒检芽，再去镇上跟供销社老把式商量变通法子。”',
      },
    ],
    choices: [
      [
        '先盘活本队封存良种与自制农家肥顶上备耕，只凭去年旧预付款凭据跟农资站实对账提回急需籽种',
        '不卷入公社抢印派争，由蒙庆云和黄月珍带着去年预付收据与大队介绍信直找供销社保管员核清旧单先把定购籽种领回，同时各队立即互调自留良种。',
        { trustDelta: 3, moraleDelta: 2, fatigueDelta: 2, politicalRiskDelta: 1 },
        '蒙庆云揣着大队介绍信和去年盖妥章的预付回单磨了半天，供销社老仓库员终于松口按旧单先放行了那批玉米种和零件。村里也提前翻晒出自存良种，春耕没误半步。',
      ],
      [
        '由各队凑齐空箩筐直赴镇供销社蹲守说理，两拨夺印头头谁肯担保放种就认哪边签名',
        '带着四位队长直接找上公社院里争吵的两派代表，把春耕误时责任摊在明面，逼着双方都签了“保春耕先行放货”的联名便条。',
        { trustDelta: 1, moraleDelta: 1, fatigueDelta: 3, politicalRiskDelta: 2 },
        '两拨人都不敢当面背上“破坏春耕”的黑锅，各自憋着气在便条上画了押。货虽艰难挑回村里，众人望着镇上乌烟瘴气的公社院子都叹息不已。',
      ],
      [
        '怕无新印信被抓把柄，先收拢人马停手观望，等公社夺权尘埃落定后再去领物',
        '担心在两派抢印节骨眼跑去硬提农资惹上政治麻烦，先令各队暂停外出采购，修整农具静待镇上局面定夺。',
        { trustDelta: -2, moraleDelta: -2, grainDeltaJin: -300, politicalRiskDelta: -1 },
        '红旗村稳住了没惹事端，可二队急需的几味补种和机油垫片足足拖了十多天，眼看立春过去，几个队长心里焦急万分。',
      ],
    ],
  }),

  // -------------------- B06: (1967, 'spring', 4) 清明 · 1967年4月5日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b06_eve_of_split',
    year: 1967,
    season: 'spring',
    step: 4,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    title: '清明山风里的两派传单',
    body: [
      '1967年清明刚过，山谷还没散尽晨雾，县城方向的卡车却沿公路撒下一路雪花般的传单。两拨传单印着截然不同的红黑大字——一拨高呼支持区党委主要领导韦国清“站出来”抓革命促战备；另一拨署名“造反大军”等组织，厉声抨击军区支左“保皇压左”、反对韦国清继续掌权。',
      '此刻“四二二”和“联指”的名号尚未正式定名，可区县之间围绕“保韦”与“反韦”的壁垒已然水火不容。晒谷场边，几个当年扛过枪的退伍老兵捏着两张针锋相对的传单，脸色愈发阴沉。',
    ],
    dialogueBeats: [
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'shocked',
        text: '“支书！你看县里散下来的这两摞传单！听说一·二三夺权没成之后，上头围绕区党委韦国清到底算‘革命领导干部’还是‘走资派’，彻底撕破脸了！这边有区直机关十几个组织保他站出来，那边‘造反大军’和学生誓死不认！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'sad',
        text: '（蹲在田埂上摸着传单，眉头拧成死疙瘩）“前头还都是喊口号、贴大字报，现在连军队表态、机关干部都各自站成了两堵墙。照这么顶下去，城里只怕早晚要闹出真家伙的流血大祸！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'normal',
        text: '“前两天公社就有风声，让各村表个态要不要拥护区党委和军区。大伙儿心里犯嘀咕：咱们这山旮旯生产队要是糊里糊涂往一边签了名，另一边打过来找谁算账？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '“谁掌权、谁保谁，那是省城大礼堂里争的权！咱们清明节正要育秧插早稻，哪个派系能替咱四百八十户挑肥犁田？红旗村决不能为了城里人的官位，自家先分成两半！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“秀英讲到了骨头上！只怕这还只是山雨欲来的前兆——区县手里握着人武部和枪杆子的人一旦卷进派争，后头的风浪怕是不敢想。从今天起，红旗村只认中央二月春耕来信，不签任何派别站队书！”',
      },
    ],
    choices: [
      [
        '紧握二月春耕来信拒签任何派性站队表态，严禁村内青年传抄城里攻击传单',
        '向公社只递交春耕育秧进度表，不附任何派性表态信；对拾回村的传单统一收交队部，避免社员因口舌之争分裂成两派。',
        { trustDelta: 4, moraleDelta: 2, politicalRiskDelta: 2 },
        '清明细雨中，红旗村的秧田绿油油连成一片。四百八十户社员见支书绝不肯把全村绑上城里任何一派的战车，悬着的心稍微稳住了些。',
      ],
      [
        '让各队照旧收听大喇叭传来的官方春耕通知，对两派传单不表态、不转贴',
        '采取沉默稳妥法子，既不公开抵制也不主动附和任何一派宣传，把大队黑板报全部写满清明插秧水位与选种须知。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: 0 },
        '黑板报上清一色的早稻株行距和防寒水层图叫外来串联者也挑不出毛病，红旗村保住了清明插秧头几天宝贵功夫。',
      ],
      [
        '顾忌县人武部和公社威严，悄悄让队部写份拥护上级稳妥表态稿备着以防问责',
        '怕一直不表态反被县机关当作“态度暧昧”追查，拟了一封泛泛拥护军区支左和革筹的短函锁在抽屉里以备应对。',
        { trustDelta: -2, moraleDelta: -1, politicalRiskDelta: -1 },
        '消息虽没张扬，几个心细的队干听见风声后心里暗暗不安：山外风暴还没真正刮进山门，队部先备好了退路纸，不知究竟是福是祸。',
      ],
    ],
  }),

  // -------------------- B07: (1967, 'spring', 5) 谷雨 · 1967年4月21日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b07_night_plow_for_2400',
    year: 1967,
    season: 'spring',
    step: 5,
    category: 'daily',
    venue: 'field_meeting',
    timeOfDay: 'night',
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '谷雨深夜修犁耙，守住两千四百张嘴',
    body: [
      '谷雨前夜，公社方向的高音喇叭直到三更天还在断断续续吼着城里开会的口号。可红旗大队牛棚与农具棚檐下却亮着两盏防风马灯——天亮就要全面抢插早稻、高坡点播春玉米，绝不能让铁犁豁了口、牛轭断了绳。',
      '五十七岁的三队老队长潘寿山、大队长梁福生和二十二岁的饲养骨干阿禾凑在灯光底下，哗哗磨着犁铧，搓着干稻草捆秧绳。不管山外头怎么闹，村里这两千四百张嘴的饭碗，得靠咱们一寸寸耕出来。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队饲养骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'normal',
        text: '“福生叔、潘叔，八十头水牛今夜我都给拌了加盐热糠水，明早五更就能下田拉犁！只是外头喇叭吵得牛群直甩耳朵，镇上那帮人真不睡觉、不插秧啦？”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“哼，城里拿工资吃商品粮的人，喊一天口号粮店照样凭票卖米给他们；咱红旗村两千四百口人，谷雨不把秧插进水田、高坡不点下玉米种，冬天就得全村啃泥巴！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（把打磨得雪亮的铁犁铧装回木犁架）“各队今夜都歇得晚，谁顶哪个水口、谁接哪个班次都已在黑板上排死。大伙儿越是世道乱，越要把这口锅端稳！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '（拎着瓦罐走出灶房）“我烧了一大壶姜茶和几根煮红薯送过来，干完手里这把秧绳赶紧回去睡两钟头，天亮还得涉冷水拔秧呢。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '“有你们这帮天不亮就蹲在棚底下修犁搓绳的老少，山外风再凶，红旗村的根基就垮不了！喝碗热姜茶，明早开秧门！”',
      },
    ],
    choices: [
      [
        '分出机动人手替熬夜修犁的骨干顶明早头班挑肥，让大伙睡足再下秧田',
        '安排各队青年明天五更先接手挑肥送秧，让夜里熬着修犁、拌牛料的福生、老潘和阿禾多歇两小时，保住谷雨抢插头等劳效。',
        { trustDelta: 4, moraleDelta: 4, fatigueDelta: -3 },
        '天刚蒙蒙亮，红旗河谷便响起清脆的叱牛声与插秧山歌。两千四百口人的口粮田一丘接一丘染上新绿，远方公社零星传来的喧嚣声仿佛被山雾隔在了另一个世界。',
      ],
      [
        '喝完热姜茶趁夜把各队备用的十六张木犁和秧绳全点齐，五更准时鸣钟下田',
        '一鼓作气把明早四个队的农具秧绳逐一绑好挂上牛棚木桩，次日清晨五更全村准时开秧门抢墒抢插。',
        { trustDelta: 3, moraleDelta: 3, fatigueDelta: 2, grainDeltaJin: 300 },
        '天亮锣响，十六张修整一新的木犁齐刷刷划开水田。乡亲们看着满田整齐绿秧，心里顿时有了对抗山外乱象的底气。',
      ],
    ],
  }),

  // -------------------- B08: (1967, 'autumn', 0) 立秋 · 1967年8月8日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b08_gun_seizure_freight_delay',
    year: 1967,
    season: 'autumn',
    step: 0,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '蒙庆云',
    speakerRole: '第四生产队队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    title: '货运迟滞与城里抢枪的惊风声',
    body: [
      '1967年立秋，山外广西局势已彻底失控。早自四月下旬反韦一派成立“四二二”、五月拥韦一派组建指挥部并演变为“联指”以来，南宁六月一中武斗已率先流血；到八月初，四队派往县城交货的牛车迟迟才拖着空车转回，本该运进山的煤油与盐巴全压在货场里。',
      '跟着回来的赶圩货郎压低声音，抖出一张盖满改期红印的铁路零担运单，脸色惨白地讲起南宁“四二二”、广西“联指”和桂林“老多”如今连部队枪支弹药都敢动手抢夺了，好几条路段火车发不出去、城里大街日夜响枪！',
    ],
    dialogueBeats: [
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'shocked',
        text: '“支书！车刚进镇口货站就被拦住退了回来！你看这张运单——县里本来往桂林、柳州方向发出的桐油车皮压在站台上动不了，我们要换的灯用煤油、农机柴油全都断了档！”',
      },
      {
        speakerName: '赶圩货郎',
        speakerRole: '桂北行脚货郎',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'shocked',
        text: '（蹲在墙角四下张望，压低嗓门）“何止货物押车！这几天我走县城听拉车的人哭着说，南宁‘四二二’、‘联指’，还有桂林‘老多’那边，好几个县市都在抢部队仓库的步枪机枪了！柳州、桂林有几段铁轨干脆停了班，到底哪些车还能通，车站自己都说不清！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'shocked',
        text: '“抢部队的真枪真炮？！前几个月不是还只抡木棍石头么？真把部队的重机枪抬上街头，那是拿着百姓的命往火坑里填啊！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '“城里打成那样，煤油运不进山还在其次……咱村在桂林、南宁做工和念书的十几个娃儿、外嫁女，往后写信汇款还能不能通啊？”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“货运运单写的是‘待发延误’，城里哪些段真停了、哪些在打仗，没核实前别胡乱吓唬各家亲属。可全村从今天起必须省着用煤油盐巴，民兵排把大队武器库和粮仓的锁看死！”',
      },
    ],
    choices: [
      [
        '按户限量省配煤油盐巴备过难关，民兵排严守大队土枪与粮仓绝不外流一弹',
        '由黄月珍、罗安和立刻盘点库存煤油食盐改行按户定额配给，同时封死民兵排枪械存放室，严防外人或冲动青年进村抢枪闹事。',
        { trustDelta: 3, moraleDelta: 1, politicalRiskDelta: 1 },
        '罗安和给每家发了一小瓶按人头兑出来的煤油和粗盐，嘱咐夜里尽量早熄灯。民兵排日夜轮流守着库房木门，没让山外抢枪的风声在村里掀起半点涟漪。',
      ],
      [
        '派稳重脚夫绕山路去相邻未断线的集镇换盐，四队桐油先封桶入仓等路通再销',
        '不对未核实的铁路传闻慌神，把待运桐油原封退回干爽偏仓保管，另派脚力绕走山路小集市换回紧缺粗盐保住吃食。',
        { trustDelta: 2, moraleDelta: 2, cashDeltaYuan: -15, fatigueDelta: 2 },
        '绕山路挑回来的两大筐粗盐稳住了全村灶头，未运走的桐油也妥妥贴贴封在阴凉土屋里，没淋着半滴秋雨。',
      ],
      [
        '照传闻先停掉大队夜校和全部外销运输，闭村自守静看山外两派打完再说',
        '听说抢枪停运风声骇人，索性叫停全部对外土产贩运，夜间停点煤油灯取消夜校，关紧村口木栅减少往来。',
        { trustDelta: -2, moraleDelta: -2, cashDeltaYuan: -20, politicalRiskDelta: 0 },
        '夜校停了灯，晒谷场黑漆漆一片。村里虽暂时避开外头骚乱，四队滞销在仓里的桐油和八角却叫蒙庆云急得直搓手。',
      ],
    ],
  }),

  // -------------------- B09: (1967, 'autumn', 2) 白露 · 1967年9月8日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b09_quanzhou_rumor_tribunal',
    year: 1967,
    season: 'autumn',
    step: 2,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    title: '白露夜话：邻县“最高法庭”风声',
    body: [
      '1967年白露夜里，一名从桂北边界全州方向连夜赶路逃回娘家探亲的远房亲戚，浑身发抖地叩开了队部旁的老屋门。他喘着粗气讲出一桩令人毛骨悚然的风声：与全州紧挨着的湖南道县那边最近竟闹出集体乱杀人，而这股血腥恐慌正顺着山道传进全州和桂北乡下！',
      '有人居然在鼓动基层大队民兵干部学着私设什么“贫下中农最高法庭”，编造所谓“地富反坏要翻天报复”的谣言，扬言要“先下手为强、铲草除根一扫光”，甚至连无辜妇孺和未成年子女都想株连坑杀！听者无不遍体生寒。',
    ],
    dialogueBeats: [
      {
        speakerName: '逃回亲戚',
        speakerRole: '桂北外县来客',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'shocked',
        text: '“支书！我不敢在路边多留半刻……我亲眼看见邻县路卡设得死紧、有村子整夜关门不开灯；又听逃出来的人哭着说，道县那边真在成批杀地富和他们屋里的娃，全州也有个别公社大队风传要学着立什么‘贫下中农最高法庭’、说谁泄密就当场连坐！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（脸色煞白，猛地拍桌）“‘贫下中农最高法庭’？哪条国法、哪份党章给一个大队民兵排立过私杀满门的权？当年土改都只分田、管教本人，把刚会走路的娃和老弱妇孺往坑里推，那是畜生才干得出的丧天良勾当！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（双手直颤，烟杆差点掉在地上）“造孽啊……我听说那些地方敢动手，都是上头或民兵营长拿‘抓阶级敌人翻天’当幌子撑腰，底下谁敢拦就给谁扣‘包庇地主’帽子！真是人疯了、天黑透了……”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '“来人，你把哪件是你亲眼见的、哪件是道听途说、哪件还没法查实的，一条条分开讲清楚！传假风声把村里吓乱了，或者真有恶人借这股风头想动手，咱们都得防死！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'angry',
        text: '“我莫有成把话立死在这盏灯前：只要红旗大队还有我一口气，绝不许任何人私设半个‘法庭’！任何人不管什么姓氏、什么旧年登记成份，没有国法公判，谁动一根手指头私杀害命，我先押他进县公安局！”',
      },
    ],
    choices: [
      [
        '当众摊开“亲见、听说、未证”三层把谣言压住，立死严禁私审私刑与株连家属的铁规',
        '叫亲戚如实分开说明所见与传言，绝不准借风声吓唬或以姓氏成份替任何家庭定罪；同时召齐民兵班排长立下血誓，红旗村内严禁任何私刑、绑人和株连。',
        { trustDelta: 4, moraleDelta: 2, politicalRiskDelta: 2 },
        '那一夜煤油灯熬到天白。民兵排长们听完后背发凉，齐齐按手印立誓绝不碰私刑。消息传开，红旗村几户历来低着头干活的弱户与旧成份人家，头一回在惶恐岁月中睡了个安稳觉。',
      ],
      [
        '派民兵加强各队夜间巡逻并收拢外来无证人员查验，护住村内老弱各户平安',
        '既严防外村煽动乱杀的人流窜进山谷，也安抚本村老小莫传未核实血案谣言，民兵排夜巡守住村头渡口和旧户门前。',
        { trustDelta: 2, moraleDelta: 1, fatigueDelta: 2, politicalRiskDelta: 1 },
        '巡夜的竹梆声整宿在山谷间回响。虽然山外传闻仍让人心惊肉跳，红旗村内四百八十户鸡犬相闻、井然有序，半滴血也没沾上泥土。',
      ],
      [
        '怕公开驳斥“抓翻天敌人”惹来右倾疑窦，只私下叮嘱各队长守好各自队里莫出乱子',
        '不敢大张旗鼓把外县传言摆上桌面议论，只把四个生产队长叫进屋低声警告管紧本队后生，切莫跟着外村起哄动刀枪。',
        { trustDelta: -2, moraleDelta: -2, politicalRiskDelta: -1 },
        '虽勉强没让村里动手伤人，可街头巷尾小道传言越传越邪乎，几户胆小人家夜里把门闩顶了两道木杠，整日提心吊胆。',
      ],
    ],
  }),

  // -------------------- B10: (1967, 'autumn', 3) 秋分 · 1967年9月24日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b10_protect_widow_house',
    year: 1967,
    season: 'autumn',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '秋雨门口护孤寡',
    body: [
      '秋分细雨打湿了村尾那间低矮漏风的土坯屋。屋里住着七十二岁的孤寡老婆婆周阿婆——早年她已故的丈夫被划过坏成份，如今屋里只剩她一个瞎了半只眼、靠捡拾稻穗和队里一点照顾粮勉强活命的老人。',
      '几个跟着外头“清理坏分子家属”歪风起哄的半大后生，竟扛着长柄锄头堵在门口，嚷着要把她名下的照顾口粮卡掉、再掀掉这间“地主婆住的破屋瓦”，莫秀英和老贫农黄阿满闻声冲过去，横身挡在了滴水的门槛前。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'angry',
        text: '（张开双臂死死拦在土坯门前，雨水顺着短发往下淌）“把锄头给我放下！周阿婆快七十三岁了，只剩一口喘气的劲，她今天的口粮谁签过字停发？你们几个小崽子凭哪张印信敢上房掀寡妇的瓦？！”',
      },
      {
        speakerName: '起哄后生',
        speakerRole: '村里受外风鼓动青年',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'angry',
        text: '“秀英姑你让开！外村都传开了，‘四类分子’的家属一样不能留情面，她屋里占着好几根旧杉木梁，不拆下来怎么显出贫下中农的革命觉悟？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'angry',
        text: '（举起旱烟杆照着门槛重重一敲）“放屁！拿一个快入土的老婆子的房梁显你哪门子觉悟？！旧社会东家逼死穷寡妇才干得出的绝户事，今儿谁敢动一根瓦片，先从我黄阿满这把老骨头上踩过去！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '（怀里护着一袋刚过秤的粮食单）“她的口粮单我今天照旧核准发出去了！大队账本上没一个干部签过停粮单，谁敢半路抢老人的米袋子，咱上晒谷场让全村四百八十户评理！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'angry',
        text: '“全都给我滚回田里清排水沟去！欺负一个七旬孤寡老太婆算什么本事？保住这间屋子、保住她这口粮，只是咱红旗村守住做人底线——山外头的苦难咱们救不尽，可眼前这一口喘气的活人，谁也别想从我手心里拖走！”',
      },
    ],
    choices: [
      [
        '当众训斥起哄后生并责令补好漏瓦，核清周阿婆当季口粮照旧如数送进门',
        '叫那几个羞红脸的后生扛梯子把先前踩松的几片屋瓦重新码好，由黄月珍和莫秀英当场把口粮米袋放进周阿婆米缸里，严申任何人不得停发弱户及老人口粮。',
        { trustDelta: 4, moraleDelta: 3, politicalRiskDelta: 1 },
        '周阿婆枯瘦的手抓着莫秀英湿透的衣袖泣不成声。几个起哄后生低着头把屋瓦补齐才散去，秋雨淅沥的晒谷场上，再没人敢提“拆屋断粮”四个字。',
      ],
      [
        '隔开人群护进老屋安抚，另派妇女队员和民兵顺路照料老阿婆这几日柴米',
        '先硬气挡回起哄后生，再由妇女队排班替周阿婆挑满水缸、备好柴禾，保住老人这一季安稳度日。',
        { trustDelta: 3, moraleDelta: 2, fatigueDelta: 1, politicalRiskDelta: 1 },
        '秋风吹过村尾土坯房，屋顶升起一缕微弱却安稳的青烟。大伙儿心里都明白，这只是护住了自家门口的一户孤老，山外还有无数逃难与受株连的人家正熬在寒风里。',
      ],
    ],
  }),

  // -------------------- B11: (1967, 'autumn', 5) 霜降 · 1967年10月24日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b11_militia_comfort_mobilization',
    year: 1967,
    season: 'autumn',
    step: 5,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '陆明德',
    speakerRole: '红旗人民公社联络干事',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    title: '进城“慰问联指”的急调函',
    body: [
      '1967年霜降夜里，晚稻正一片金黄等着开镰抢收。镇上却送来一份标着“进城慰问”的油印急函，信封落款写着某县“联指”及外地农总联络站，催红旗大队明晨抽调二十五名基干民兵、举着红旗开进桂林城，声援慰问正在与桂林“老多”及“四二二”对峙的“联指”队伍。',
      '支委灯下，莫有成盯着那行“慰问”二字后背发凉：谁都知道，各地“农总”立场其实因县而异（像荔浦修仁农总甚至站在反韦一边），可眼下某些县乡当权派与武装部系统正在暗中组织农民武装进城替“联指”撑场、从人数和声势上压垮造反派！而一旁还压着军区日前传达过“坚决劝阻各县农民进城、在原单位抓革命促生产”的电话记录。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社干部',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'normal',
        text: '“老莫，这份函件上只写‘进城慰问联指、开展大联合声援’，可上面私下透了话：城里‘老多’和‘四二二’闹得凶，需要各县派农村基干队伍进城去壮声威！石潭那边韦尚义已经在点青壮名册了。”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '“壮什么声威！说得好听叫‘慰问’，二十五个拿着木棍梭镖的庄稼汉进了满街枪响的大城，真跟‘老多’、‘四二二’撞上火，死活算谁的？家里二十五户老小谁来割这三千亩霜降晚稻？”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（翻出一张红笔批注的旧抄件）“支书，先看清这份落款！既没有中央文号，也不是县革筹正式统调令；更何况前阵广西军区自己都发过急电，白纸黑字叫各县武装部劝阻农民进城、留乡抓秋收！这函件咱们不能糊涂接！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“外面好些农总其实各站各的派，拉咱庄稼人进城当刀枪使唤，这哪是什么‘慰问’，分明是让咱农民替城里当权派去围压造反派！真出了血案，咱村一辈子洗不掉！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“说得透彻！一来看清它既无正式调兵手续又违背抓秋收指令；二来绝不把红旗村二十五个后生送进城里绞肉场！”',
      },
    ],
    choices: [
      [
        '拿着军区“劝阻农民进城保秋收”传达稿正面顶回急函，全员留村抢收晚稻',
        '当着陆明德的面亮出此前劝阻进城的电话抄件，逐一核对霜降抢收欠工账与各户口粮，严正回绝抽调民兵进城“慰问”。',
        { trustDelta: 4, moraleDelta: 3, politicalRiskDelta: 2 },
        '陆明德盯着那份白纸黑字的电话抄件沉默良久，终究没敢硬逼。次日清晨，红旗大队没有一个后生踏出山谷，二十五名基干民兵全扛着镰刀站进了金黄的稻田。',
      ],
      [
        '以“红旗大队晚稻受霜期紧、二十五户缺劳力”为由写书面缓调禀帖拖过窗口',
        '不正面撕破脸，连夜请老会计列出四百八十户急需秋收决算的劳力缺口单，派人送回镇上恳请准予留村抢收、由公社另筹慰问信代劳。',
        { trustDelta: 2, moraleDelta: 2, politicalRiskDelta: 1 },
        '一纸满是田亩数字和霜降倒计时的缓调单递上去，镇上也一时找不到驳回的话头。红旗村保住了全员劳力，顺顺当当开镰秋收。',
      ],
      [
        '怕得罪县“联指”及背后暗中撑腰人物，咬牙抽五名年长稳重社员举旗到镇口转一圈即返',
        '不敢完全落空，勉强凑了五名老实社员扛着大队锦旗到镇公所露个面签个到便借口水渠巡险火速撤回，绝不许迈进桂林城门半步。',
        { trustDelta: -2, moraleDelta: -2, fatigueDelta: 2, politicalRiskDelta: -1 },
        '五名社员在镇口寒风里站了半天签完名便匆匆赶回村里。虽侥幸没被裹进城里厮杀，大伙儿望着那面被强塞出去的锦旗，心里都堵得慌。',
      ],
    ],
  }),

  // -------------------- B12: (1968, 'summer', 0) 立夏 · 1968年5月5日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b12_nanning_silence_shangshi',
    year: 1968,
    season: 'summer',
    step: 0,
    category: 'politics',
    venue: 'meal_meeting',
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    title: '立夏断信与宁明上石的惨风声',
    body: [
      '1968年立夏，气候本该转暖，桂北山谷却仿佛笼着一层散不去的阴云。这几个月来广西各地彻底失了平衡——“联指”背靠军分区与各级当权派的组织武装优势步步紧逼，四月底五月初更传出消息，竟然动用八个连的部队和民兵，对宁明上石“农总”分部展开血腥武装围剿，打死和迫害死百余人！',
      '与此同时，村里几户在南宁不同机关工厂做工的亲戚，从四月底开始彻底断了音信和汇款。连着两趟邮政班车下来，一封家书也没捎回村口。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '“支书，三队莫二嫂今早又去镇邮电所问了三趟！她女婿在南宁航运那头跑船，往常每月一号准寄十块钱回来买盐，这都五月五号立夏了，连半张信封皮都不见影子！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'shocked',
        text: '“不光南宁断信！刚才镇上有人咬着耳朵说，四月底五月初宁明上石‘农总’那边竟真调了整整八个连的武装和民兵去围打！说打下来抓了三四十号俘虏，一路批斗打死了百把人……老天爷，这哪里还是两派吵架，这是拿正规枪炮单方面清剿啊！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“宁明在桂南边上，可风声都吹进咱们桂北山坳了。这架势一开，往后在城里站错边、哪怕只在‘四二二’或‘老多’大院门口端过一碗水的人，上头真要动用部队和人武部民兵狠杀起来，叫人家往哪儿逃？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“莫二嫂家两个娃还小，全指着南宁女婿寄钱搭手呢。邮路一断，人家在城里是饿着、躲着还是出事了，家里半点准信没有，眼泪都快哭干了。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“莫二嫂和几户南宁断信人家的夏前口粮先由队里兜住，绝不能让家里老小饿垮。往后只怕山外血火更凶，村里上下多照应几分！”',
      },
    ],
    choices: [
      [
        '登记几户南宁断信亲属的实缺，先用照顾工与平价借粮稳住老小生计',
        '由莫秀英逐户安抚南宁、桂林断信的家属，暂按弱户标准先借出半月口粮救急，等后头邮路通了再照实扣还。',
        { trustDelta: 4, moraleDelta: 1, grainDeltaJin: -200, politicalRiskDelta: 1 },
        '莫二嫂接过黄月珍递来的二十斤救济米，哽咽着说不出话。全村人心里沉甸甸的——谁也不敢细想，省城南宁此时此刻究竟正在经历怎样的血夜。',
      ],
      [
        '托经常赴县的货郎与司机多方打听南宁邮路实况，嘱村里断信人家莫盲目进城寻亲',
        '请跑长途的熟人车夫带话打听南宁市区动静，反复叮嘱焦急的家属千万莫自己盲目搭车往枪口撞。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: 0 },
        '莫二嫂忍住进城寻亲的念头，咬牙留在队里帮妇女班编草席挣工分。山谷天色阴沉，人人都盼着一封报平安的旧信封能早日出现在镇邮局窗口。',
      ],
    ],
  }),

  // -------------------- B13: (1968, 'summer', 1) 小满 · 1968年5月21日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b13_anticommunist_corps_rumor',
    year: 1968,
    season: 'summer',
    step: 1,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '韦尚义',
    speakerRole: '石潭生产大队联络员',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    title: '小满肃杀风声：“反共救国团”小报',
    body: [
      '1968年小满，前汛雨水还没停歇，县城却先刮来一股冰冷刺骨的肃杀风声。各处街头突然铺天盖地撒起了各种派性小报与油印通报，声称在广西破获了一个庞大的所谓“中华民国反共救国团广西分团”，还煞有介事地宣称这帮“匪特骨干”全混进了“四二二”和“老多”群众组织里当头头！',
      '石潭大队的韦尚义拿着一叠小报冲进红旗晒坪大声念叨，村里社员有的吓得变了脸色，有的却当场拍案质疑：前年四清都查得底朝天的老百姓和在校学生，怎么一夜之间全成了“反共救国团”？',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '石潭生产大队联络员',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'angry',
        text: '“老莫，县城小报全登炸啦！说南宁那头挖出了个‘反共救国团广西分团’，什么地富反坏、叛徒特务全钻进了反韦的‘四二二’里头！这阵正在到处发通报深挖‘三查’呢，你们红旗村还不赶紧拉人排查一遍？”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'shocked',
        text: '“等等！这张油印小报连个正式公章都没有，说谁是‘特务’全凭两片嘴唇一碰！城里头那些跟着学生喊过几句对立口号的普通工人、教书先生，哪来那么多‘反共救国团’？”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（蹲在廊柱边叹气）“拿这么大顶杀头的政治罪名往成千上万老百姓头上套……一旦坐实了‘敌我矛盾’，后头谁手里捏着枪杆子，就可以名正言顺把一整派人往死里整啊！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'angry',
        text: '“咱红旗村四百八十户前年刚过完‘四清’，底细干干净净！谁要是拿着一张没有真凭实据的派性小报进村乱抓‘反共救国团’，三队社员第一个不答应！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“没有正式调查案卷，光靠派性小报的疯话绝不许在红旗村拿人定罪！大家少听外头风言风语，抓紧巡好前汛干渠、护住早稻田！”',
      },
    ],
    choices: [
      [
        '当众驳回无凭据的派性小报排查要求，重申没有铁证绝不许在村内乱划“反革命”',
        '请韦尚义把话说清——红旗村前年“四清”案卷俱在，绝不照派性小报空名乱抓自己人；同时安抚社员安心生产，严禁背后乱告黑状。',
        { trustDelta: 4, moraleDelta: 2, politicalRiskDelta: 2 },
        '韦尚义见红旗村上下铁板一块，讪讪收起那叠油印小报走了。小满雨雾笼着河谷，社员们嘴上虽不再乱传，眼底却已隐隐看清山外这场“抓特务”风暴背后的残忍杀机。',
      ],
      [
        '收下小报留存备查却按兵不动，以防汛巡渠为重把各队壮劳力稳在田坡上',
        '嘴上不跟石潭来人硬顶，接过小报锁进抽屉里，转头吹哨把全村青壮全部排去检查前汛土渠险段，不给村里腾出半点乱折腾的闲空。',
        { trustDelta: 2, moraleDelta: 1, canalDurabilityDelta: 2, politicalRiskDelta: 0 },
        '大伙儿扛着铁锹沿着干渠夯补了两处滑坡渗水口，满身泥巴回到家倒头便睡，暂时把那股令人窒息的肃杀风声挡在了山谷之外。',
      ],
      [
        '为应付外村和镇上风头，召各队简单核对一遍外来流动人口表报上去交差',
        '虽不肯乱抓本村社员，还是叫老会计把近半年进出村的走亲访友登记抄了一份送到公社，证明红旗村底细清楚、无外敌混入。',
        { trustDelta: -1, moraleDelta: -1, politicalRiskDelta: -1 },
        '名单交去公社后暂时压住了外头催查的声音，只是好几户有亲戚住在外县的社员心里绷紧了弦，叮嘱家里亲友近期千万别乱往村里写信。',
      ],
    ],
  }),

  // -------------------- B14: (1968, 'summer', 2) 芒种 · 1968年6月5日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b14_midnight_knock_fugitive',
    year: 1968,
    season: 'summer',
    step: 2,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '芒种深夜叩柴门',
    body: [
      '1968年芒种，乌云压顶，山雨欲来。半夜二更时分，一阵急促却不敢大声的敲门声响在莫秀英家屋后的柴门上。门外站着的，竟然是她早年进桂林一家修配厂做学徒的堂弟莫文海！',
      '借着半盏油灯，莫有成和莫秀英看得倒吸一口凉气——莫文海满身泥污、左臂裹着一块渗血的破布条，怀里只揣着半封揉皱的旧家书。他颤抖着泣诉：桂林城里如今彻底变了天，“联指”武斗队勾结城里部分当权派与外县抽调上来的武装人员，把“老多/造反大军”据点围得水泄不通，抓到人就往死里打、好些工友逃进暗巷还是被活活打残或枪杀！他拼死钻过荒山小路逃出桂林，只求在村里躲上一宿，天亮前就往深山亲戚家藏！',
    ],
    dialogueBeats: [
      {
        speakerName: '莫文海',
        speakerRole: '从桂林逃出的红旗村外工亲戚',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'shocked',
        text: '（浑身发抖缩在灶膛角落，嗓音嘶哑破裂）“姐……支书……城里不能待了！‘联指’有区县当权派和人武部暗中撑腰，枪炮全压向我们厂里站‘老多’的工人！昨天夜里我们车间被围死，两个工友刚举手跑出门就被乱枪撂倒在街沿……我爬排水沟钻出城墙，不敢走大路，整整走了三天野山！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（眼泪一下子涌出来，手忙脚乱撕干净布条替他包扎）“造孽啊！文海才二十五岁，进厂才学会修两台车床，手里连根铁棍都没拿过，怎么就被人当成敌匪往死里追杀？！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（拉上木窗闩死，低声紧迫地说）“有成，话要说透——镇上今儿白天刚贴了通告，各处设卡搜捕外逃的‘四二二’和‘老多’！他手臂上有枪伤，留宿一宿要是走漏风声，咱全村干部都得背‘窝藏反革命’的死罪！”',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'sad',
        text: '（背着药箱喘气赶来，迅速检查伤口）“只是擦伤没伤着骨头，但再不洗创口抹消炎药，走到深山肯定发炎高烧死在半道上！这可是咱们看着长大的活生生一条人命啊！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'sad',
        text: '（沉默盯着油灯火苗，指节捏得发白）“外面是人武部撑腰的枪口，屋里是喊着‘姐’的自家亲骨肉……今晚这门，我莫有成开还是不开？”',
      },
    ],
    choices: [
      [
        '暗中请梁春莲洗创包扎、喂饱热饭，四更前由梁福生领走后山采药小道送去安全深山亲戚处',
        '对外绝口不提半字，连夜在莫秀英家灶房替莫文海敷药换上农家粗布褂、备足干粮，趁天亮前四更最黑时避开大路送他出谷，既保住人命又不连累村里。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: 2, politicalRiskDelta: 2 },
        '四更山雾浓得伸手不见五指。莫文海换上补丁粗布衣，回身朝立在后山垭口的莫有成与莫秀英重重磕了个头，消失在黑漆漆的喀斯特石林里。次日天明，红旗村如常上工插秧，没人知道柴门曾开过那一夜。',
      ],
      [
        '把人悄悄藏进四队偏远看林老棚暂避风头，等包扎好伤口稳住伤势再择夜送走',
        '不忍叫他带伤连夜爬野山，由蒙庆云妥善藏在人迹罕至的深坳看林草棚里歇息两日、敷药退烧，待卡哨稍松再放行。',
        { trustDelta: 3, moraleDelta: 2, fatigueDelta: 2, politicalRiskDelta: 2 },
        '山坳草棚里蚊虫虽多，总算熬退了高烧。第三夜大雨滂沱，莫文海拎着一袋冷红薯悄然离去，留下了那封浸过血汗的半截旧家书。',
      ],
      [
        '怕连累全村四百八十户遭殃，不敢留宿屋中，只塞给药品干粮让他立刻趁黑走人',
        '咬紧牙关不敢破这个险例——请梁春莲塞了一瓶消炎药粉和布条、莫秀英揣上一包热红薯，流着泪劝文海一刻也不要停留、即刻绕出村界另寻生路。',
        { trustDelta: -3, moraleDelta: -3, politicalRiskDelta: -1 },
        '柴门很快重新闩紧。莫秀英蹲在门坎后头捂着嘴无声哭了半宿，屋里几个人谁也说不清，这样躲过去究竟算对还是算错。',
      ],
    ],
  }),

  // -------------------- B15: (1968, 'summer', 3) 夏至 · 1968年6月21日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b15_county_militia_order',
    year: 1968,
    season: 'summer',
    step: 3,
    category: 'politics',
    venue: 'evening_committee',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    title: '夏至催调民兵进城“清剿”令',
    body: [
      '1968年夏至，早稻正到灌浆紧要当口，一份由县人武部与当地“联指”指挥部联合压下来的紧急调兵通知，还是狠狠砸在了红旗大队部木桌上——限两日内抽调二十名青壮基干民兵，带上大队所有猎枪和梭镖去县城集结，配合武装力量“维持秩序、清剿四二二与反革命残余”！',
      '通知刚落地，队部院外立刻哭成一片：被点名青年的老娘扑通跪在泥地上抓着莫有成的裤脚，追问儿子进了血火连天的城里死了谁管、家里承包的田谁种；梁福生咬着牙低声道出真话——如今城里“联指”正调集武装对“422”与桂林“老多”实施单方面血洗围剿，这趟去了不是维持秩序，是押着村里娃往死人堆里当帮凶！',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长兼民兵连长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '（把那张印着红章的“县调民兵通知”狠狠拍在桌上）“二十个壮劳力带枪进城清剿！有成，风声我都摸清了——水电厅那边这几天火光冲天，他们这是拿农村民兵当外围人墙、强迫咱们跟着去杀城里手无寸铁的学生和工人！我梁福生当兵打过仗，可没学过拿枪对准自己同胞！”',
      },
      {
        speakerName: '社员大娘',
        speakerRole: '民兵家属',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '（声音颤得不成调）“支书，我家大牛才十九岁，一辈子连只野鸡都没打过！真叫他跟着‘联指’往城里枪口下钻，万一打死打残了谁赔我儿子？这夏至早稻灌浆、眼看双抢，他不在家挣工分，全家吃什么啊！”',
      },
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社联络干部',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '“莫有成！这话不是我个人的意思，是县人武部和革筹系统直接点的人头！各公社各队都在派，石潭大队已经点齐十五个人出发了！你今天敢抗令不发兵，明天‘包庇反共救国团’的大帽立刻扣你脑袋上，全红旗村都得跟着倒霉！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“咱红旗村二十个后生进了城，要么被人当枪使、手上沾了无辜百姓的血，一辈子睡不着觉；要么横着抬回山来……支书，这是拿着两千四百口人的良心和性命架在火上烤啊！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'sad',
        text: '（久久望着院外啼哭的母亲和紧攥双拳的青年，喉头干涩）“既不能让娃娃们沾血变成凶手，也不能叫人武部把村口砸烂……这把钢丝，今天我就是赌上这顶乌纱帽也得蹚过去！”',
      },
    ],
    choices: [
      [
        '硬顶抗令拒派一兵一枪！以“防汛抢险与双抢农忙急需劳力”为由，连夜将青壮全数留田护坝',
        '当面驳回陆明德：红旗大队夏至防汛抗涝与早稻双抢人手吃紧，且绝不执行非正式作战的派性清剿令，二十名民兵全部留村护粮护渠，一切政治干系由莫有成一人担下。',
        { trustDelta: 6, moraleDelta: 5, politicalRiskDelta: 3 },
        '莫有成在回执上狠狠签下自己的名字，把陆明德送出了村门。院外哭成一团的母亲们扑上来扶住支书肩膀哭笑交加；那一季红旗村没有一双脚踏进城里染血的街道，莫有成却做好了随时被抓去审查的最坏打算。',
      ],
      [
        '阳奉阴违软磨拖延：挑六名年长老兵不带真枪只扛铁锹赴镇报到“修路护线”，暗嘱见险即退',
        '既不交出半条真枪，也不放半个年轻后生进城厮杀——只派六名老练沉稳的退役老兵随莫有成去镇公所报到修补塌方公路，交差后借口护仓火速撤回，绝不进城沾半点武斗。',
        { trustDelta: 3, moraleDelta: 2, fatigueDelta: 2, politicalRiskDelta: 1 },
        '六名老兵扛着铁锹在镇外公路铲了两天泥巴便趁夜摸回村里，既没沾一滴血，也让镇上凑足了签到名额交差。那张压在抽屉里的调令纸，被莫有成用红笔划得稀烂。',
      ],
      [
        '重压之下不敢彻底抗命，被迫按名册派十名民兵持木棍进驻县郊卡口值守，严令绝不准开枪杀人',
        '顶不住县人武部与公社死命令，流着泪按抽签派十名稳重民兵仅携木棍去县郊外围站卡交差，临行前莫有成与梁福生逐一叮嘱：只站岗放哨，绝不准跟随“联指”入城杀人抢物！',
        { trustDelta: -3, moraleDelta: -3, fatigueDelta: 3, politicalRiskDelta: -2 },
        '十名民兵含泪背着干粮袋走出村口，家属们追在山道后头哭声不断。半月后人虽全须全尾退了回来，那几个汉子在县郊站卡时听见城里传出的彻夜枪声，回来后整整一个月夜里都在做噩梦。',
      ],
    ],
  }),

  // -------------------- B16: (1968, 'summer', 4) 小暑 · 1968年7月7日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b16_seven_three_and_river_bag',
    year: 1968,
    season: 'summer',
    step: 4,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    title: '镇口的《七三布告》与河滩无主书包',
    body: [
      '1968年小暑（7月7日），离中央7月3日发布的《七三布告》才过去四天。镇口墙上刚刷满布告大字，公社大喇叭早晚循环播送，可地方上却硬生生把这纸要求恢复交通、严惩少数凶手的中央布告，曲解成了围剿“四二二”与“反共救国团”的血腥动员令！',
      '恰在这天清晨，去大河浅滩洗衣的村妇哭着从漩涡里挑起一只泡得发胀、沾着暗红污渍的无主旧帆布书包。恰巧一名连夜从南宁逃回来的老乡也颤抖着走到渡口，讲起上个月南宁水电厅“火种”据点被“联指”武装攻破杀害六十二人抛尸江河、如今连解放路据点也被重重围死、抓到人动辄遭毒手的可怕实情！',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（蹲在河滩鹅卵石边，声音哑得像砂纸）“水边芦苇兜住了这只旧帆布书包，里头课本泡烂成糊，带子上粘着暗红印子……哪家去城里念书的娃儿啊，才十几岁……”',
      },
      {
        speakerName: '南宁逃回熟人',
        speakerRole: '从南宁逃离的乡亲',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'shocked',
        text: '（浑身发颤望着浊浪翻滚的河面）“镇口大喇叭天天吼《七三布告》，可你瞧城里真正在发生什么！六月十九日南宁水电厅设计院‘火种’大楼被‘联指’武装攻打，六十二个男女老少活活打死、尸体直接抛进江里！如今部队和‘联指’又把解放路死死围住，布告原件明明没把整个‘四二二’定成反革命，可底下拿着枪的人根本不讲理，抓到人就往绝路上逼！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '（颤抖着拿干布把湿书包摊在石板上，翻开登记簿）“书包上没名字没校徽，咱们只能老老实实记下‘小暑辰时河滩拾得无主破旧书包一只’……不能拿一件漂来的东西瞎猜是哪家的娃，可这一块块干不了的血迹，天底下所有人眼睛都不瞎啊！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（端起半碗糙米酒，缓缓洒进滚滚南去的河水里）“上游飘下来什么，咱不敢想，也不敢问……敬一口清酒给这乱世里没了家的孤魂吧，盼老天爷睁开眼，早点收了这场血灾。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'sad',
        text: '“把镇口贴的那份《七三布告》全文和地方加码的宣传单都抄存一份。书包收妥留作日后万一有人认领的凭据，今天，全村渡口静默半刻，咱们送送远方不知名的娃。”',
      },
    ],
    choices: [
      [
        '按实物登记妥善封存无主书包待后人认领，老少在河滩无声洒酒祭奠、随即咬牙回田抢收早稻',
        '由黄月珍将书包晾干、注明拾得日期地点和外观特征妥存队部仓库，绝不妄断死生归属；全村渡口默默洒酒致哀后，抹干眼泪继续赶小暑双抢保住活人饭碗。',
        { trustDelta: 4, moraleDelta: 1, politicalRiskDelta: 0 },
        '浊浪拍打着沉默的渡口，几十只粗瓷碗里的米酒慢慢倾入江中。没有人敢放声哭喊，只有岸边青竹在夏风里沙沙作响；那只晾干封好的无主旧书包，被静静收进了樟木箱底。',
      ],
      [
        '请莫秀英偷偷把河滩书包特征抄传给邻近几个渡口大队打听，盼万一还有走散的活人能找回东西',
        '只盼只是哪个逃难学生涉水时弄丢了书包、人还活着，把书包款式和暗记悄悄托往来船家向沿岸大队传个口信。',
        { trustDelta: 3, moraleDelta: 1, fatigueDelta: 1, politicalRiskDelta: 1 },
        '口信顺着河道传出几十里，过了一个月却始终没有半点回音。黄月珍叹息一声，仍旧把那只空书包叠整齐锁在柜里。',
      ],
    ],
  }),

  // -------------------- B17: (1968, 'summer', 5) 大暑 · 1968年7月23日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b17_guilin_blackout_dark_clouds',
    year: 1968,
    season: 'summer',
    step: 5,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'dusk',
    speakerName: '莫有成',
    speakerRole: '红旗生产大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_stern.png',
    title: '大暑黑云：断绝的桂林家书',
    body: [
      '1968年大暑，骄阳毒辣，天边却整日堆着铅块似的雷云。这一天，连最后一条勉强绕道传递的桂林邮路也彻底断绝——潘寿山等几户在桂林读书、做工的孩子与亲人已经整整一个多月音讯全无，寄去的十来封挂号信全部原封退回，信封上盖着冰冷的“收件单位停业/投递无门”红戳。',
      '南宁那头传来解放路、百货大楼“四二二”据点已被炮火与大队人马团团围困、街区起火燃烧的惨烈传闻；而近在咫尺的桂林城里，“老多/造反大军”据点也被步步紧逼、全面断水断粮，大战与清剿一触即发。',
    ],
    dialogueBeats: [
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '（手里攥着一沓盖满退信戳的信封，老泪顺着脸上的皱纹往下掉）“有成……六月初我还听过侄子托人捎来的口信，说他学校停课没饭吃……这都七月二十三了，桂林所有信件全退回来了！街上传说桂林城里正把‘老多’往死里围困，这帮娃儿在城里是死是活啊……”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'sad',
        text: '“何止桂林！刚跑镇上的邮递员私下说，南宁解放路和百货大楼那边已经架起炮火连续轰打好多天了，整条街黑烟滚滚……可咱桂林这边乌云压得一样低，不知哪天就要动手全面搜捕清剿。”',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'angry',
        text: '“当年学校工作队和学生才刚争个高低，怎么短短两年就演变成动用重武器围死一座城、逼死成百上千条活生生的性命？那帮在城里掌着枪杆子的当权派和‘联指’头目，真要把桂林和南宁都打成废墟吗？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“三队和一队共五户人家在桂林、南宁有亲人失联了。这几天女人们割晚稻时边割边擦眼泪，家里老人急得饭都咽不下。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'sad',
        text: '“别胡乱派人往桂林城门口撞，那是拿命往火海里送。大伙儿把退回的信封全登记存着，等城里风头一过，无论生死咱们一个个去找！眼下大暑双抢最后一关，把这批晚稻插进泥里，才对得起盼着回家吃饭的亲人！”',
      },
    ],
    choices: [
      [
        '登记全村五户失联亲友名单、稳住家属心神莫轻出，各队互相搭手替哭垮的家属抢插晚稻',
        '由莫秀英组织妇女互助班分担五户失联人家的双抢农活，妥善保管全部退回信封作为线索，嘱咐乡亲严守村界保住自身平安。',
        { trustDelta: 4, moraleDelta: 2, fatigueDelta: 1, politicalRiskDelta: 0 },
        '黄昏血红的晚霞压在山梁上，像泼了一层陈年血水。妇女们挽起裤脚替哭得站不稳的嫂子插完最后两丘晚稻，整座山谷安静得吓人，都在屏息等待风暴究竟何时落幕。',
      ],
      [
        '趁双抢空隙凑齐干粮和盘缠，托敢走夜路的老脚夫沿城郊打听桂林各中学安置点落脚消息',
        '不盲目进交火城区，花一点公益零用凑盘缠托城郊熟人设法去外围探问几个村娃是否已躲回亲戚庄上，至少让村里老少有个盼头。',
        { trustDelta: 3, moraleDelta: 1, cashDeltaYuan: -12, politicalRiskDelta: 1 },
        '老脚夫三天后空手抹汗回来，只说桂林城外路口军警民兵重重设卡、根本递不进信去。潘寿山盯着退回来的家书，咬破嘴唇半天没吭一声。',
      ],
    ],
  }),

  // -------------------- B18: (1968, 'winter', 2) 大雪 · 1968年12月7日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b18_three_checks_class_cleansing',
    year: 1968,
    season: 'winter',
    step: 2,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '覃德全',
    speakerRole: '红旗大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    title: '革委会后的“三查”笔录与翻旧账',
    body: [
      '1968年大雪，自治区和公社革委会都已挂了牌，可那个血火交加的夏天并没有随着红牌子上墙而结束。早在夏季就已经在各地掀起的所谓“三查”和“清理阶级队伍”运动，这个冬天变本加厉地压到了公社和生产大队头顶——一查所谓“走资派”幕后活动，二查“叛徒特务”，三查“地富反坏右”。',
      '刚进公社革委会办事班子的一名外村积极分子，趁着深冬寒冷连夜带着一份写错月份的询问笔录来到红旗队部，硬指二队一名老实本分的挑担汉子去年夏天帮桂林亲戚挑过行李，非说他“接济过四二二逃犯和八二〇在逃人员”，村里也有个曾跟他家争过水口的混混趁机借题翻旧账！',
    ],
    dialogueBeats: [
      {
        speakerName: '公社清查人员',
        speakerRole: '公社革委会“三查”干事',
        portrait: '/assets/portraits/red_guard_leader.png',
        mood: 'angry',
        text: '“莫支书，公社革委会虽成立了，阶级敌人可没睡大觉！区里‘八二〇’和南宁抓出那么多隐藏坏人，上面抓‘三查’深挖狠着呢！二队那个陈大壮前年秋天就去过桂林，我看这次必须停工隔离交代！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'angry',
        text: '（啪地甩出泛黄的1967、1968年二队出工工分簿）“停工交代？你先睁开眼看看白纸黑字！他去年七月八月哪一天不在红旗村双抢割稻、记了整整三十个劳动日？那张询问笔录连他挑担的日期和村名都抄错了，拿一张糊涂纸就想把好人按成‘反革命同伙’？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'angry',
        text: '“陈大壮跟哪门子‘八二〇’沾边？挑事检举他的人，前年分水口的时候被他骂过两句偷水，如今拿‘三查’当公报私仇的杀威棒使，二队八十户社员全能站出来作保！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“今夏外头死伤了多少冤魂还不够？如今‘三查’清队又接着往基层死挖，一个错记工分、一份胡乱拼凑的笔录，随时能把一家老小推进万年坑里，这错记必须当场改清！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '“‘三查’要实事求是重证据，绝不承认糊涂笔录！把老工分册、全队出工旁证和本人当面申辩原话一字不落写进更正复核单，谁也别想在红旗村造假冤案！”',
      },
    ],
    choices: [
      [
        '当众摊出工分簿与十名社员旁证推翻错记笔录，严批借“三查”公报私仇歪风',
        '把1967至1968年全部二队出工工分簿摆上油灯桌，由当事人当面陈述、十余名同组社员按指印旁证，要求干事当场销去错误指控并在清队记录上注明“纯属误传”。',
        { trustDelta: 5, moraleDelta: 3, auditRiskDelta: -3, politicalRiskDelta: 2 },
        '公社清查干事对着铁一般严丝合缝的出工簿和十几个鲜红手印哑口无言，只得灰头土脸提笔划掉了错记。陈大壮蹲在门坎上嚎啕大哭，二队社员们拍手称快。',
      ],
      [
        '依法写清更正声明与工分证明连同笔录一并封送公社复核，暂时留人在本队边劳动边澄清',
        '不跟干事当场翻脸，认真写出附带原始工分页影抄和队长担保的复核申辩书递交公社革委会，保住陈大壮不进隔离室关押，在队里照常干活记工。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: 1 },
        '一叠厚厚的工分旁证送到公社复核桌后，这件事总算慢慢压了下来。陈大壮没有被抓去隔离审讯，但从此逢人便低着头走路，话少了一大半。',
      ],
      [
        '怕惹恼公社革委会招来整个大队的“清队”大查，先让陈大壮写份检讨暂避风头',
        '担心硬顶“三查”反被公社当成包庇坏人，劝陈大壮委屈写份“去过亲戚家缺乏警惕”的认识交上去息事宁人，保住工分不被停扣。',
        { trustDelta: -3, moraleDelta: -3, politicalRiskDelta: -1 },
        '陈大壮咬着嘴唇按手印交了那份莫须有的认识。公社干事满意地走了，二队晒坪上却再没见大伙儿像往常那样凑一块儿大声说笑。',
      ],
    ],
  }),

  // -------------------- B19: (1968, 'winter', 5) 大寒 · 1969年1月20日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b19_hearth_guilin_youth_820',
    year: 1968,
    season: 'winter',
    step: 5,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'night',
    speakerName: '陈文静',
    speakerRole: '下乡知识青年',
    portrait: '/assets/portraits/chen_zhiqing.png',
    title: '火塘夜泣：桂林知青口中的“八二〇”',
    body: [
      '1969年大寒（公历正月二十日），北风呼啸。半个月前小寒刚随全国上山下乡号召来到红旗村的陈文静，与随后转插过来的桂林中学毕业生周明、吴慧围坐在牛棚旁一间暖和灶房的火塘边烤红薯。',
      '压低嗓门聊起大半年前那个血红的八月，吴慧终于忍不住掩面痛哭，向莫有成与村里几个老人断断续续说出了桂林“八二〇”惨案与南宁解放路的血腥真相——原来村里失联的同学和工人亲友，竟真遭遇了如此惨绝人寰的屠杀与迫害。',
    ],
    dialogueBeats: [
      {
        speakerName: '吴慧',
        speakerRole: '新插队桂林知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'sad',
        text: '（拨弄着火塘灰烬，眼泪一颗颗砸在炭灰上滋滋响）“莫支书……您问城里那些失联的朋友？八月五号南宁解放路被彻底攻破后，听说光投降出来的‘四二二’俘虏，就被押到街边成批枪杀！不到半个月，八月二十号桂林城里也刮起了所谓的‘十二级台风’……”',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'shocked',
        text: '（攥紧衣襟，声音发颤）“我有个表哥就在桂林造反大军里当普通联络员，‘八二〇’那天全城搜捕抓人，三百四十五个干部群众活活被打死、杀害或迫害致死……连本来已经进市革委会的二十二个‘造反大军’委员都全部被踢出来抓捕迫害！我舅妈至今不敢去街道领通知单……”',
      },
      {
        speakerName: '周明',
        speakerRole: '新插队桂林知识青年',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'sad',
        text: '“还有桂林汽车修配厂那个工人领袖刘天偿……大家都说他早就被隔离关押起来了，没完没了地遭提审折磨，不知还能不能扛着活到见天日那天。城里‘联指’一派大获全胜、大街上放鞭炮庆祝革委会成立，可我们同学堆里好几个家，从此门前再没挂过灯笼。”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '（老汉默默拿火钳给火塘添了两块干松柴，声音沉得像石头）“难怪……大暑那阵儿寄去桂林的信全给退回来。我的侄儿在学校没出声，不知挨没挨那一阵打……这些话出了这间火塘屋，千万别在外头大声说，当心有人借口‘翻案’把你们几个娃抓走。”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '“城里刀兵血海咱们挡不住，可既然来到红旗村这穷山沟插队，这碗糙米红薯饭大伙儿分着吃！话在火塘边说不全、不敢全写进档案里，可咱穷庄稼人心里都有一本账——记住那三百四十五条人命，往后这世道总有一天要翻账！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'sad',
        text: '“把烤熟的红薯分着吃吧，天冷。红旗村虽小，只要我、福生和大伙儿还在一天，你们这二十几个离家失散的城里娃，在这里就是自家人。”',
      },
    ],
    choices: [
      [
        '替心灰惊悸的新来知青安排可靠老农户结对同住暖屋，严嘱互守口风安心过冬',
        '不让外头的风波再吓着这批劫后余生的青年，把他们稳稳编进黄阿满、莫秀英等和善人家照顾，农闲夜里只谈算术农事与家常，留一处喘息安身之地。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: -2, literacyDelta: 1 },
        '火塘的松柴噼啪爆出两点火星。陈文静和吴慧捧着滚烫的红薯，半年来第一次在夜里不用竖起耳朵听外头急促的脚步声了；她们悄悄把眼泪擦干，心里暗暗记下了红旗村老人们暖厚的掌心。',
      ],
      [
        '派阿禾与莫秀英悄悄替桂林来村的知青带信转寄报平安，勉励大家活下去等天亮',
        '由村里跑镇上的稳重人代为寄出几封只报平安全不提城里血案的家书，宽慰桂林老家长辈的心，让知青们稳住心气跟着生产队干活过日子。',
        { trustDelta: 3, moraleDelta: 2, cashDeltaYuan: -6 },
        '几天后，吴慧手里攥着母亲托人回的半页平安纸条蹲在晒坪墙角笑了又哭。大寒霜雪盖满瓦片，这间小小的山谷成了城里惊惶青年唯一能安稳入睡的地方。',
      ],
    ],
  }),

  // -------------------- B20: (1969, 'autumn', 0) 立秋 · 1969年8月7日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b20_border_war_air_raid_grain',
    year: 1969,
    season: 'autumn',
    step: 0,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗生产大队大队长',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '立秋备战：防空洞与战备粮封仓',
    body: [
      '1969年立秋，自春季珍宝岛边境冲突以来，“备战、备荒、为人民”的战备紧急氛围骤然铺满全国山河。公社刚开完战备动员会，催令各大队立即抽人上山坡挖筑防空隐蔽洞，同时把大队集体存粮划出一大截贴封条“战备封存”，谁也不准随便动。',
      '可眼下正值立秋紧要管水期，晚稻才刚返青分蘖，全村刚熬过几年动荡，仓内原粮还要兜住老弱秋前口粮，基层又传来风声要进一步收紧日常治安与审查，大家顿时为防空洞抽工与战备封仓权力犯了愁。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗生产大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '“支书，县里战备指令下来得急：大队得赶紧选址挖一座能容全村老小的防空洞，公社还让划出一万斤粮封成战备库存！可现在一队二队正管着晚稻返青水，上哪儿抽几十个壮劳力去抡镐凿山石？”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '“要封战备粮我没意见，咱红旗仓里存得住！可封死之后这把钥匙算谁掌、真遇上明年春荒青黄不接，哪一级才能开封条救人？不把权责写进账本，万一封死在仓里长虫发霉也不准动，那是拿社员口粮陪葬！”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '“咱们后山半腰那处天然石灰岩老溶洞口，原本就能遮风挡雨，稍微拿撬棍拓宽排水沟就能躲防空！何必非要在农忙大夏天硬凿一座新石洞废掉几百个工？”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '“这阵子连外县都在严查所谓来历不明人员和战备破坏分子，风声草木皆兵。大家干活归干活，可别借备战又把去年那种乱怀疑人的毛病带回村里来。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '“老潘这主意实在！借山腰老岩洞清障修固当防空洞，既省劳力又坚固；至于战备粮封仓与动用规矩，全队代表当众签好换陈防潮契约！”',
      },
    ],
    choices: [
      [
        '借山腰天然石灰岩洞清整加盖作防空洞省工保农时，战备粮定“推陈储新”明账',
        '由潘寿山、梁福生带少数机动劳力修整加固天然岩洞疏通排水，不误晚稻管水；战备粮单独贴签造册，明确“备战归备战、定期晾晒翻新归保管员”，严禁基层私封私挪。',
        { trustDelta: 4, moraleDelta: 2, fatigueDelta: 1, politicalRiskDelta: 0 },
        '天然溶洞清出乱石垫上木板后，竟能稳稳容纳几百号人遮风避雨，还省下了七成力气保住晚稻返青。黄月珍把战备粮单写得清清楚楚，既合战备规矩也没封死乡亲活路。',
      ],
      [
        '按公社标准抽齐民兵轮班挖筑防空隐蔽壕，仓内战备粮只封足耐储稻谷并逐月检温',
        '老老实实抽调青年民兵利用早晚农隙在村后坡挖防空掩体，同时精选耐存干谷单仓封好，请公社来人验收签字，确保不落话柄。',
        { trustDelta: 2, moraleDelta: 1, fatigueDelta: 3, politicalRiskDelta: -1 },
        '半个月的早晚突击，村后山坡挖出了一条曲折结实的防空掩体。公社战备检查组来转了一圈点头称赞，村里人也踏实继续忙起秋前农活。',
      ],
      [
        '为避战备审查挑刺，大张旗鼓停工三天全队抢挖防空洞并多封一成半余粮表决心',
        '把生产队水口交由老弱看管，集中青壮抢挖高标准防空洞，仓里额外多贴两扇战备封条表决心，确保在战备检查中不出半点纰漏。',
        { trustDelta: -2, moraleDelta: -2, fatigueDelta: 4, grainDeltaJin: -400, politicalRiskDelta: -2 },
        '防空洞修得齐整体面，上头检查得了红旗；可高坡那几块玉米田缺了三天除草培土，草长过膝盖，三个队长心里直嘀咕这本战备账实在划不来。',
      ],
    ],
  }),

  // -------------------- B21: (1981, 'autumn', 0) 立秋 · 1981年8月7日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b21_youth_farewell_and_stay',
    year: 1981,
    season: 'autumn',
    step: 0,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'dusk',
    speakerName: '阿禾',
    speakerRole: '红旗大队农机手',
    portrait: '/assets/portraits/ahe_adult.png',
    title: '立秋送行：迟归知青的帆布包与留村人',
    body: [
      '1981年立秋，离广西全面部署安排知青逐步返城已过去了两年多。当年的二十四名插队知青大多早几年便随招工、考学陆续回城了，如今在红旗大队修配厂和村校留到最后的周明、吴慧两位，也终于捧着户口和粮食关系迁转单，背上磨白了边的旧帆布包准备告别返城。',
      '而同批下乡、已在村里成了家生了娃的另外两名知青却挑水切菜忙着做告别饭，选定留在这座照料了他们半生风雨的山谷里。三十六岁的农机手阿禾和满头银丝的莫有成端出两坛老米酒，晒谷场大榕树下弥漫着离别的不舍与难言的百感交集。',
    ],
    dialogueBeats: [
      {
        speakerName: '吴慧',
        speakerRole: '返城知青（原村校代课教师）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '（摸着包里算清最后一笔工分的蓝色小本和粮食关系单，眼圈红得厉害）“莫叔、阿禾哥……六八年冬天那会儿我们从桂林血水里惊惶失措钻进这山沟，转眼十三个年头快满了！前两年文静她们陆续走的时候我还撑着把农中这届娃教完，今儿我自己真要背着包走了，反倒迈不动腿……”',
      },
      {
        speakerName: '周明',
        speakerRole: '返城知青（修配厂技术工）',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'sad',
        text: '“那时候刚来连扁担都不会架，全靠福生叔、阿满伯一碗红薯一双草鞋拉扯着。回城后哪怕进了大厂踩机器，我也永远记着红旗村的火塘暖过我们这些差点冻死在寒冬里的人。”',
      },
      {
        speakerName: '留村知青大嫂',
        speakerRole: '扎根红旗村的原插队知青',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '（牵着自家六岁娃的手笑了笑）“你们回城去照顾白发老娘、施展本事是正理！我跟孩子他爹商量过了，娃在村校读得挺好、婆家乡亲待我比亲闺女还亲，如今外面都在说包产放活了，我留在这山谷里种田喂猪照样活得踏实！”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'sad',
        text: '“吴老师、周明哥，你们的工分折现、结余口粮折价和粮食转移凭证，老覃叔昨天戴着花镜全对妥了，半厘钱也没差！这袋晒干的八角和两条新搓的麻绳带着路上用，常写信回红旗村啊！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'sad',
        text: '（端起米酒一饮而尽，声音微颤）“十几年苦熬，你们把最水灵的青春抛在了咱红旗山坡、水库和村校黑板前。走的人前程亮堂，留的人是红旗村亲骨肉——来，敬这十三年患难相守！”',
      },
    ],
    choices: [
      [
        '按实结清返城知青工分折款与路费补贴，给留村知青户同样划实宅基自留地不偏不倚',
        '由老会计覃德全把最后一笔工分分红和粮食折款算清放进帆布包，送上大队自产八角桐油伴手礼；同时向留村知青家庭承诺，往后分田分户一视同仁绝不亏待。',
        { trustDelta: 4, moraleDelta: 3, cashDeltaYuan: -20, fatigueDelta: -2 },
        '暮色里手扶拖拉机突突拉着两个大帆布包驶出村口，全村老少一直送到石拱桥头。桥上桥下挥着的手久久没有放下，风吹过八月稻田，吹散了十三年知青岁月的最后一缕硝烟。',
      ],
      [
        '晒谷场设一桌朴素家常酒送行，请返城者回城后帮留村修配厂打听农机配件销路',
        '大家凑一桌红薯焖鸭和自酿米酒暖暖和和吃顿散伙饭，既叙旧情，也托周明、吴慧回城进了厂后替山里的村办修配厂和乡亲牵牵信息线。',
        { trustDelta: 3, moraleDelta: 3, fatigueDelta: -3 },
        '一顿粗茶淡饭吃得笑中有泪。周明拍着胸脯把修配厂所需的车床零配件型号抄进日记本，转身跃上拖拉机车斗时还朝着阿禾挥了挥帽子。',
      ],
    ],
  }),

  // -------------------- B22: (1981, 'autumn', 2) 白露 · 1981年9月8日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b22_yishan_hezai_committee',
    year: 1981,
    season: 'autumn',
    step: 2,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '蒙庆云',
    speakerRole: '第四生产队队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    title: '白露新风：河池宜山合寨选出“村委会”',
    body: [
      '1981年白露，跑山区收山货的蒙庆云从河池方向跑车回来，在晒谷场卸下一捆八角后，顾不上擦汗便把一张刚读到的广西报纸和一桩新鲜事摊在了乡亲们面前——听说早在去年春天，河池宜山县三岔公社合寨大队果作生产队的农民，就因为分田包产后生产队管不了偷牛偷水、放牛啃苗的糟心事，自发凑在一处拿装米用的竹米筒当票箱、撕卷烟纸当选票，自己选出了全国闻名的“村民委员会”（大队里还有果地下村更早摸索的自治法子）！',
      '消息刚传开，红旗村四个队立刻吵翻了天：如今自治区还没正式统一颁布新承包办法，可大家心里都隐约预感分田是迟早的事——真等各家包了田，这水库渠道、放牛赔青和村里公事到底该归谁管？',
    ],
    dialogueBeats: [
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'happy',
        text: '“大伙儿快听这件奇闻！河池那边宜山县三岔公社合寨大队果作生产队——还有他们同大队果地下村更早摸索的那帮庄稼汉——去年早早就搞出新花样啦！包了地以后队长管不住偷水放牛，农民自己拿米筒做票箱、裁卷烟纸写名字，无记名投出一个‘村民委员会’，专门管治安、调水口和村规民约！”',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'normal',
        text: '“用米筒装卷烟纸选当家人？这法子新鲜归新鲜，可我问一句：要是选出村委会来，集体那三千亩水田和山林就归几个人投一票随便拆卖了不成？”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '“想什么呢！土地和山林照旧是集体所有，人家村委会管的是村里治安、放牛不准啃别家青苗、水渠按约轮流放水这些自家公事，又不是新乡政府，更不能卖集体家底！”',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队老贫农代表',
        portrait: '/assets/portraits/huang_aman_elder.png',
        mood: 'happy',
        text: '（拄着竹拐杖连连点头）“我看合寨那些泥腿子想得通透！早晚哪天咱们村真分田到户了，各顾各家灶头，最怕的就是水渠没人清、水牛撒欢踩了邻居田、五保老人断了柴！有个大伙儿亲手选出来的管事班子定死村规民约，强过干瞪眼吵架！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'normal',
        text: '“宜山合寨是咱广西农民自己摸出来的宝贵路子，但自治归自治、分田归分田，两码事不能混在一锅煮。眼下自治区还没下新包产办法，咱们先把这水渠共管、放牛护苗的村规条子摆出来让四百八十户提前议一议！”',
      },
    ],
    choices: [
      [
        '借合寨经验召集四队代表先草拟《红旗护渠护苗与村规公约》草案，提前亮清自治与集体的边界',
        '不盲目抢跑包产，趁白露农隙组织社员认真讨论若日后分田到组到户，干渠放水次序、牲畜看管和五保照料怎么靠群众民主公议守住，把草拟章程贴上黑板报。',
        { trustDelta: 4, moraleDelta: 3, literacyDelta: 1 },
        '晒谷场黑板报前面站满了交头接耳的乡亲。强劳力户赞成定死放牛护苗赔偿规矩，弱户老人见水渠清淤和五保条文写得明白，个个眉开眼笑连连点头。',
      ],
      [
        '派年轻识字的覃国兴和阿禾记下宜山报端要点在夜校读报交流，开阔各队眼界',
        '只把宜山合寨大队的探索作为农村新气象在读报会上讲透，让四个生产队先琢磨各自水口和山林管理的难点，待区里正式政策下来从容应对。',
        { trustDelta: 2, moraleDelta: 2 },
        '大伙儿听完“米筒卷烟纸选村委”的故事啧啧称奇，几个老队长也开始暗暗盘算自己队里那几条毛渠日后究竟该如何轮灌。',
      ],
    ],
  }),

  // -------------------- B23: (1981, 'autumn', 4) 寒露 · 1981年10月8日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b23_chuyi_investigation_letter',
    year: 1981,
    season: 'autumn',
    step: 4,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying_elder.png',
    title: '寒露泪信：中央调查组进驻广西之后',
    body: [
      '1981年寒露夜里，秋风冷清。莫秀英捧着一封从桂林寄来的厚重挂号信匆匆走进队部——寄信的正是1968年夏那个带着血污逃生、或是当年在桂林痛失亲人的老表莫文海！信纸上泪痕斑驳，诉说着一条憋屈了十三年的惊天消息：今年春天到夏天，中央派出的第一轮调查组已经赴桂林、临桂等地实地查证并形成调查报告正式上报了！',
      '可信末却满是沉痛与焦灼：当年在“八二〇”等惨案中靠屠杀“老多/四二二”爬上台的“联指”凶手和保护伞终于开始坐立不安，但如今仍在原单位握着实权的人还在千方百计捂盖子、托关系求饶或威胁证人；甚至连桂林一些旧友也不愿再把名字签进复查笔录里。信里恳求红旗村当年见过那半封染血家书、替逃难亲人作过证的乡亲们站出来交出留存凭据，盼着真正彻底查清冤案！',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'sad',
        text: '（拿着颤巍巍的信纸，老泪横流）“支书！文海托人查清了——中央第一轮赴桂调查组今年上半年已经来过桂林、临桂查实上报了！十三年了！那些手上沾了‘四二二’和桂林‘老多’几百条人命血债的凶手，终于有人算他们的总账了！”',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'angry',
        text: '“报上去了归报上去，你听信尾那几句——现在上面还在反复拉锯呢！当年在镇上逼着咱派民兵的、城里那些联指骨干，好些人如今还安安稳稳坐在办公室里当科长！难怪城里还有好些受苦的旧友，一听要出庭签字还是吓得不敢抬头！”',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '（转身打开大铁皮木柜，捧出一个裹着蓝布的小包袱）“十三年了……六八年芒种夜里文海留下的半封染血旧信，还有小暑渡口打捞登记的那只无主破书包、当年县人武部与‘联指’强令调兵的油印原件，我全原封不动锁在箱底呢……”',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '（声音低沉沙哑）“我那年失了音讯的桂林侄儿……后来只听说六八年八月之后人就没找见，不知埋在哪个山坳里。有人劝我说‘宜粗不宜细、过去就过去了’，可这十三年，嫂子哭瞎了一只眼！要是交出旧证能帮着真正追查真相、给冤死的人落个清白名分，我愿意签字作证！”',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        mood: 'normal',
        text: '“大伙儿别把话说太满——登记、平反名誉、补发遗属待遇、法纪处分凶手，这几样在政策里是一步步走的，不会一封信寄过去今天就全部大白于天下。今儿咱们交不交原件、谁愿意出面签名，全凭各人心甘情愿，绝不强逼害怕的乡亲。”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'sad',
        text: '“说得在理！当年的调令原件、登记底簿和我莫有成亲自经历的一切，我实打实誊清抄正盖印签字交上去；至于不愿公开露面的乡亲，名字绝不硬写进外传名单。哪怕还得多等几年，这笔血火旧账总得等到彻底清算的那一天！”',
      },
    ],
    choices: [
      [
        '莫有成与老潘、莫秀英具名签署亲历证明，连同1968年强调民兵通知与登记原件副本转交复查，替忌惮牵连者隐去姓名',
        '尊重每位乡亲的顾虑：不愿出头者坚决不强制具名；由莫有成、潘寿山、黄月珍、莫秀英四人具实出具书面证言，将1968年强征民兵原件副本与渡口物证登记抄件送交工作复核渠道，盼真相终见天日。',
        { trustDelta: 5, moraleDelta: 3, politicalRiskDelta: 1 },
        '老花镜底下，四双长满茧子的手一笔一划在证言纸上落下了名字和红指印。信封重新封口寄出那晚，秋风虽冷，桂北山谷里压抑了十三年的郁结却仿佛终于透进了一道微弱却坚硬的曙光。',
      ],
      [
        '仔细抄存所有见证证言与旧证清单封入村档并回信桂林亲友，待中央进一步全面部署复核时立刻完整呈交',
        '先把所有原件逐一拍照抄录备份并由支委见证签封妥存，给莫文海回一封沉稳长信承诺红旗村随时准备出面作证，同时保护当年帮过忙的普通群众隐私不被外泄。',
        { trustDelta: 3, moraleDelta: 2, politicalRiskDelta: 0 },
        '厚厚的回信带着红旗村的承诺飞向桂林。乡亲们知道彻底“处遗”平反绝非一日之功，前面的博弈只怕还长着，但至少大伙儿没有选择忘记，也没有选择沉默。',
      ],
    ],
  }),

  // -------------------- B24: (1983, 'spring', 5) 谷雨 · 1983年4月20日 --------------------
  buildCulturalRevEvent({
    id: 'v10_b24_walking_canal_26_years',
    year: 1983,
    season: 'spring',
    step: 5,
    category: 'daily',
    venue: 'field_meeting',
    timeOfDay: 'dusk',
    speakerName: '莫有成',
    speakerRole: '红旗大队党支部书记',
    portrait: '/assets/portraits/mo_youcheng_elder.png',
    title: '谷雨重走青石渡槽与水库大坝',
    body: [
      '1983年谷雨傍晚，春雨细如牛毛，把河谷里新丈量分包的田埂洗得清亮青翠。明早便是最终封存二十六年集体总账、逐项落签处置清单并召开最后一次群众大会的日子了。',
      '六十二岁、两鬓如霜的莫有成，约着六十八岁的梁福生、五十六岁的莫秀英、六十岁的陆桂兰，还有三十八岁的农机手阿禾，撑着旧油纸伞沿着青石渡槽一路缓缓走上水库大坝。二十六个春秋走过荒年、走过血火狂飙、也走到了分田到户的新路口，脚下的青石渠水依旧哗哗流向三千亩春田。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        mood: 'normal',
        text: '（蹲下来用手摸了摸青石渡槽坚硬的水泥勾缝）“这渡槽和石渠，是五八年、六三年、七一年大伙儿一锤一钎啃出来的硬骨头。田分包到各家各户后，各队清淤、按亩分摊水口岁修工，一定得在谷雨大会上白纸黑字钉死！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'happy',
        text: '“看着这满渠清亮亮的春水一直流到我二队渠尾田头，当年争水抢闸的那些日子真像就在昨天。只要水口、机耕道归公管，不管单包还是联营，庄稼人都吃不了亏！”',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        mood: 'sad',
        text: '（站在水库大坝上望着山外渐渐亮起的万家灯火，声音放得很轻）“这两年广西各地已经开始全面抓‘处遗’了……前年寒露咱们寄上去的那些老底片和证词，听说桂林和南宁好多蒙冤二十年、十五年的人终于等到了平反和追责的盼头。只愿往后世世代代，再也别发生六八年那种拿着权力和枪口随便践踏同胞性命的惨事咯。”',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机手',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '“有成叔、福生叔，今年开春我开着手扶机去修水库边机耕道，还看见当年五七年我放过的那头老黑牛的后代在坡上啃青草。这二十六年咱们流过汗、躲过灾、顶过歪风，传到我们这辈手里，绝对不会让渠淤了、厂散了、更不会丢了村里互助的良心！”',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（收拢油纸伞望向雨后初晴的群峰与碧绿河谷）“从一九五七年秋天到一九八三年春天，快二十六个年头过去啦。记住饿过的肚皮、记住流过的血汗、记住山外再也不可重演的疯癫……走吧老伙计们，回晒谷场准备谷雨那场最后的大会！”',
      },
    ],
    choices: [
      [
        '沿途逐一核对各水口岁修责任段与闸门编号，把护渠公约刻石立碑在大坝入口',
        '趁着重走大坝的机会把全线水闸岁修清淤责任段重新登记一遍，商定在谷雨大会后把“水口共管、五保互助、永记岁月”的简单石碑立在大坝旁。',
        { trustDelta: 4, moraleDelta: 4, canalDurabilityDelta: 3, fatigueDelta: -3 },
        '谷雨细雨渐停，一道彩虹隐隐挂在峡谷水库上空。几名白发老伙计和中年阿禾并肩站在大坝石阶上，身后三千亩水田泛着明镜般的水光。',
      ],
      [
        '沿着渡槽巡到河滩渡口，向着南去的江水默默倒半碗清茶告慰过往苦难年代',
        '巡完水库石渠顺脚走回当年的河滩渡口，不搞排场仪式，只在心中默念那些熬过荒年、度过劫波的故人与远方受难者，随后坦然归村迎向新时代。',
        { trustDelta: 3, moraleDelta: 4, fatigueDelta: -4 },
        '江水汤汤东去，洗净了二十六年的风霜尘埃。远方村校传出朗朗下课铃声，新的一代正在和平的春光里跑出教室门。',
      ],
    ],
  }),
];

// ============================================================================
// 二、V10 扩展历史红头文件与地方工作笔记（严格 4 份）
// ============================================================================

export const V10_EXTRA_RED_HEADER_DOCS: RedHeaderDoc[] = [
  // ==================== 1. 1967年9月5日：《九·五命令》 ====================
  {
    id: 'doc_1967_nine_five',
    triggerDate: 19670906,
    minYear: 1967,
    actLabel: '第三幕 · 派系裂变与护村（1967秋）',
    eraBanner: '中共中央、国务院、中央军委、中央文革小组命令',
    docNumber: '中发〔1967〕288号（九·五命令）',
    dateLabel: '1967年9月5日',
    title: '关于不准抢夺人民解放军武器装备和各种军用物资的命令',
    salutation: '各省、市、自治区革委会（筹备小组）、各大军区、省军区暨各群众组织：',
    excerpts: [
      '中国人民解放军是无产阶级专政的柱石，人民解放军的武器装备和军用物资绝对不准侵犯。任何群众组织和任何个人，不管以什么借口，一律不准抢夺人民解放军的武器、弹药、装备、车辆、器材和各种军用物资，一律不准冲击人民解放军的领导机关和仓库。',
      '凡已经抢夺了人民解放军武器、弹药和军用物资的群众组织和个人，必须立即自动封存、按期全部上交当地驻军或军分区；任何地方交通铁路干线必须保持畅通，严禁拦截军车、阻断铁路与抢劫援外物资。',
      '自命令下达之日起，各地驻军、军分区和人武部必须坚守纪律、坚决收缴非法流散武器，广大农村社队务须坚守生产岗位，抓革命、促生产、保秋收，严禁任何农村民兵与群众擅自携带武器进城参加武斗。',
    ],
    brigadeImpact: [
      '八月以来广西十九个县市相继传出抢枪、铁路梗阻消息，如今中央四机关联署下达《九·五命令》，白纸黑字严禁夺枪与农民进城武斗。',
      '现实中两派上交枪支各怀戒心、仍有私藏与续抢，但这份铁令正是红旗大队守牢民兵武器柜、顶回外头拉人进城“慰问”的硬凭据。',
    ],
    stampText: '已阅严守，封存武器、拒不进城',
  },

  // ==================== 2. 1968年7月3日：《七三布告》原件要点与地方落差 ====================
  {
    id: 'doc_1968_seven_three',
    triggerDate: 19680706,
    minYear: 1968,
    actLabel: '第三幕 · 血火之夏（1968夏）',
    eraBanner: '中共中央、国务院、中央军委、中央文革小组布告（附地方传达对照）',
    docNumber: '一九六八年七月三日布告（地方加码传达对照）',
    dateLabel: '1968年7月3日（小暑前四日颁发）',
    title: '《七三布告》原件要点与地方执行落差摘录',
    salutation: '广西各革命群众组织、驻军、革筹小组及各地县乡基层单位：',
    excerpts: [
      '【中央四方布告原件要点】鉴于广西柳州、桂林、南宁地区铁路交通长时间中断、援越物资遭抢劫及冲击军队机关抢夺武器之严重事态，中共中央、国务院、中央军委、中央文革小组发布六条布告：第一，立即停止武斗，拆除工事，撤离据点；第二，无条件迅速恢复柳州铁路局全线交通与邮电畅通；第三，立即归还抢劫的援越物资；第四，交回全部抢夺的解放军武器装备；第五，对确有证据的杀人放火、破坏交通、冲击监狱及偷窃机密现行反革命分子依法惩办；第六，严格区分两类不同性质矛盾，区分一小撮坏人与广大受蒙蔽群众，对两派群众组织一律按政策办事。',
      '【地方贯彻执行实情落差】布告原件并未将“四二二”或桂林“老多”整派定罪，更从未授权杀害在押人员与无辜家属。然而在随后的实际贯彻中，广西区革筹、部分军分区、县人武部与占据组织和武装优势的“联指”系统，却将“贯彻《七三布告》”演变成联合重兵全面围剿“四二二”据点及大规模非法杀害俘虏、甚至株连地方群众的血腥清剿行动。',
    ],
    brigadeImpact: [
      '大喇叭早晚连轴广播着布告条文，可公文原文与山谷外实际落下的血雨腥风之间隔着一道触目惊心的鸿沟。',
      '记住这两张截然不同的脸：一张是纸面上写着“区分矛盾、停止武斗”的布告原件，另一张是借它之名对失去反抗能力的对手和普通百姓大开杀戒的残酷现实——红旗村更须守死“绝不杀人、绝不派兵进城沾血”的底线。',
    ],
    stampText: '已阅深记，严守底线不沾血',
  },

  // ==================== 3. 1976年春：公社春耕与学习工作笔记 ====================
  {
    id: 'doc_1976_spring_notes',
    triggerDate: 19760306,
    minYear: 1976,
    actLabel: '第四幕 · 寒春转折（1976春）',
    eraBanner: '剧情合成 · 公社春耕与学习工作笔记',
    docNumber: '公社春耕例会手抄备忘（无中央发文号）',
    dateLabel: '1976年3月（惊蛰前后）',
    title: '公社春耕抗旱护秧与“反击右倾翻案风”学习工作笔记',
    salutation: '红旗生产大队党支部暨各生产队记录备忘：',
    excerpts: [
      '【春耕农时急项】今春桂北倒春寒与阶段性春旱并见，河谷与丘陵缓坡急需节约用水、修固渗水土渠、备好防寒护秧草帘薄膜；早稻浸种育秧不得盲目抢早致低温烂秧，各队高坡旱作务必抢墒备足底肥。',
      '【公社学习传达口径】公社传达要求各大队农隙办好学习班与批判专栏，围绕报刊当前批判“唯生产力论”与“反击右倾翻案风”展开学习讨论；同时重申一月周总理逝世后各地刊发讣告既定口径，严禁私自传抄未核实外地政治谣言。',
    ],
    brigadeImpact: [
      '大田里的秧苗等不得夜校批判栏写满才长叶，老百姓碗里的口粮更经不起白天停工开会瞎折腾。',
      '公社笔记把学习任务和抗旱护秧硬拴在一本簿子上，支书与各队长只能在排工表上费尽心思腾挪——白日抓牢水肥保秧苗，晚间照章完成读报记名，不让任何无谓政治风暴掀翻春耕底盘。',
    ],
    stampText: '已阅抄存，统筹夜间学习与春耕',
  },

  // ==================== 4. 1981年秋：公社秋末工作备忘与复查传达 ====================
  {
    id: 'doc_1981_chuyi_rural_notes',
    triggerDate: 19811010,
    minYear: 1981,
    actLabel: '第五幕 · 转轨与复查（1981秋）',
    eraBanner: '剧情合成 · 公社秋末工作备忘与复查传达',
    docNumber: '公社秋末三项摸底传达笔记（地方口头口径）',
    dateLabel: '1981年10月（寒露后）',
    title: '关于返城知青收尾安置、农村生产责任制摸底与历史遗留案件复查线索备忘',
    salutation: '各大队党支部、生产队负责人暨档案经办员：',
    excerpts: [
      '【返城知青与责任制摸底】自1979年自治区部署知青逐步返城以来，各队须逐户结清极少数迟归知青之工分折款与粮食关系，对自愿扎根留村成家者确保土地及口粮分配一视同仁；同时抓紧摸清各生产队对联产计酬、包干到户试行意向与水利共管难点，备报公社汇总（自治区统一双包试行办法将于十月底另文下达）。',
      '【广西文革历史遗留问题复查动态】1981年春夏第一轮中央调查组赴桂林、临桂等地实地核查工作已结束并形成调查报告上报。近期各地陆续启动受冤人员及遗属情况登记梳理；基层若存1966至1976年间调令、死亡失踪线索或旧案旁证，须如实妥善封存待复查组核验，严守证人自愿原则，切勿擅自销毁或强逼具名。',
    ],
    brigadeImpact: [
      '寒露风吹过二十四载岁月，这本薄薄的工作备忘同时牵着三件大事：送走最后两位返城知青、准备分田护渠的新章程，以及为当年血火中含冤失联的亲友保留下翻案复查的微光。',
      '真正全面推进的广西“处遗”和全盘分田包干还要等到一九八二至一九八三年，但至少今夜，老百姓手里攒了十多年的那把证据钥匙，总算快要等来开锁的人了。',
    ],
    stampText: '已阅归档，护存旧证、平稳备秋',
  },
];
