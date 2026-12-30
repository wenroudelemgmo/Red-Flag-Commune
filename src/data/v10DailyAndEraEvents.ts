/**
 * 《红旗公社：生产大队》（1957—1983）V10 剧情剧本库·模块 A
 * 第 1、2、4、5 幕桂北乡村日常烟火、时代政治运动与各地传闻（共 28 个事件：A01–A28）
 *
 * 严格遵循 docs/v10_master_contract.md 与 docs/v10_history_research_dossier.md 史料红线：
 * - 1957秋–1958立春为“广西省”，1958-03-05起为“广西僮族自治区”，1965-10-12起为“广西壮族自治区”
 * - 1958-09-15前为“红旗高级农业生产合作社”，其后为“红旗人民公社·红旗生产大队”
 * - 所有节气名、公文时间线、器物细节、立绘路径与数值安全范围均已核验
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
  category: 'daily' | 'politics';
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

function buildV10Event(spec: V10EventSpec): GameEvent {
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

export const V10_DAILY_AND_ERA_EVENTS: GameEvent[] = [
  // ==================== A01: (1957, 'winter', 0) 立冬 [daily] ====================
  buildV10Event({
    id: 'v10_a01_autumn_market_tung',
    year: 1957,
    season: 'winter',
    step: 0,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '蒙庆云',
    speakerRole: '四队（山坳林坡）生产队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    title: '立冬圩日挑油籽与镇上的新风声',
    body: [
      '1957年立冬一早，霜气微凉，四队队长蒙庆云带着几个脚力壮实的后生，在山坳路口扎好扁担竹箩，准备挑着秋后晒透的油桐籽和几筐干辣椒下镇上供销社收购站卖钱，再顺道扯盐、打煤油。',
      '正巧出纳罗安和赶来复核过秤单子，一队队长韦树根也托他们捎买两盘耕牛用的麻绳。路上碰见走村串巷的补锅货郎，蹲在石桥头抽着旱烟神秘兮兮地咬起耳朵，说起省城和县城这两月正热闹的“大鸣大放”与“反右”风声。',
    ],
    dialogueBeats: [
      {
        speakerName: '蒙庆云',
        speakerRole: '四队（山坳林坡）生产队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'normal',
        text: '安和哥，你再盯一眼这张出货条：箩里装的是连壳带仁的干桐籽四百二十斤，不是榨好的清桐油！到了镇上收购站卖了现钱，才能按各队需求买粗盐和灯用煤油。',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗高级社出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '条子写得清清楚楚！供销社称重收款都要拿两联红印收据回来。如今煤油金贵得很，买回来得按各队夜巡和记账灯盏定量配，不能白白浪费一滴。',
      },
      {
        speakerName: '韦树根',
        speakerRole: '一队（河谷近田）生产队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'happy',
        text: '庆云顺便替我一队带两卷好麻绳和半斤黄烟叶！哎，方才桥头挑担卖针线的老货郎说，县城里这两月贴满了大字报，叫啥“反右”斗争，吵得天翻地覆呢。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（敲了敲旱烟袋）山外头写文章、贴大字报的事咱们乡下人摸不着边，可广西省这几天广播里也在喊农村搞“大辩论”了。庆云下镇少蹲茶铺听闲话，卖了桐籽赶紧买盐回来要紧！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级农业生产合作社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '阿满叔说得在理。咱们高级社眼下头一桩事是抓紧立冬收晒归仓、冬修清渠与整地种冬绿肥。庆云带着人早去早回，货郎带回来的风声我记在心里，大伙儿把账目工分摆得稳稳当当，外头风大也吹不乱阵脚。',
      },
    ],
    choices: [
      [
        '按账定量打煤油买粗盐，余钱全部缴回出纳铁皮匣',
        '嘱咐蒙庆云办完盐油采买直接拿回供销社正规票据找罗安和入账，多余的现金一分不留全数存进社里现金匣。',
        { cashDeltaYuan: 48, trustDelta: 3, moraleDelta: 2, auditRiskDelta: -2 },
        '傍晚山雾刚落，蒙庆云一行挑着雪白粗盐、两铁桶煤油和结实麻绳踏着晚霞进村。四百二十斤桐籽按牌价卖得清亮，两联红印收购票当场交给罗安和核销，四十八块结余现款叮当落进铁皮钱匣，各队当晚便按户分上了灯油与食盐。',
      ],
      [
        '多买两盏省油玻璃罩马灯，顺道让蒙庆云多打听些镇上收购价和政策风向',
        '除了社员紧缺的粗盐和农具绳索，批了十几块钱添置防风马灯供夜巡与记账用，也请蒙庆云跟供销社老熟人多探听秋粮交售新口径。',
        { cashDeltaYuan: 32, trustDelta: 2, moraleDelta: 3, literacyDelta: 1 },
        '两盏新玻璃罩马灯一擦亮，社部土屋里的账桌顿时亮堂了不少。蒙庆云不仅拿回了桐籽收购单，还跟供销社老熟人仔细打听清今秋甘蔗、八角和稻谷的分级牌价，连同镇上反右风声一并记在笔记本上，社里几名当家人心里更有底数。',
      ],
      [
        '借这次赶圩挑两担新草鞋去镇上顺手换成现钱，多添一笔机动零用',
        '号召后生顺道捎上各队冬闲编织的结实稻草鞋摆在圩场边换零钱，能多挣几个是一分，给社里添点过秋周转活钱。',
        { cashDeltaYuan: 65, moraleDelta: 2, fatigueDelta: 2 },
        '山里人编的双鼻稻草鞋厚实耐磨，在圩场上格外抢手，不到晌午便换回了一叠毛票和盐巴煤油，还引得邻村货郎直打听下趟圩期。只是后生们为了多挑两担货来回赶了三十里山路，傍晚进村时个个肩膀头上都勒出了红印子。',
      ],
    ],
  }),

  // ==================== A02: (1957, 'winter', 2) 大雪 [politics] ====================
  buildV10Event({
    id: 'v10_a02_socialist_debate_ox_debt',
    year: 1957,
    season: 'winter',
    step: 2,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    title: '晒谷场大辩论与牛价旧欠账',
    body: [
      '1957年大雪这天，冷风卷着枯竹叶掠过晒谷场。自打八月广西省农村掀起社会主义大辩论、十一月县里又紧锣密鼓开展整风，各高级社都在摆“两条道路”的账。',
      '晒坪上几户早年带着大牲口入社的富裕中农红了脖子——有人埋怨前年入社时折价进社的耕牛款至今还没清完，赌气嚷着“要单干”；也有性急的后生嚷嚷要给他们扣上“走回头路”的帽子。老会计覃德全捧着两本账册挤到八仙桌前，喊大伙儿先听算盘响。',
    ],
    dialogueBeats: [
      {
        speakerName: '潘寿山',
        speakerRole: '三队（高坡远田）生产队长',
        portrait: '/assets/portraits/pan_shoushan_angry.png',
        mood: 'angry',
        text: '吵什么吵！三队坡上那头老黄牯牛是前年李家湾老四牵入社的，说好分三年折价还钱，到如今第二年尾款还差二十六块没结清，人家心里能不嘀咕吗？',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '团支部委员',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'angry',
        text: '现在广西省各地都在搞社会主义大辩论，批的就是“富裕中农闹退社”！可人家要是真占着理儿来要旧欠款，咱们硬扣一顶“走资本主义道路”的大帽子过去，大伙儿服气吗？',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗高级社老会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '都静一静！我把红木算盘端出来当众敲明：前年入社耕牛农具折价款是一栏，今年各队按劳分红是另一栏！两笔账绝不能混成一锅粥，社里认账、绝不赖账！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '退社单干那条路走不通——没咱合作社集中修通干渠、凑齐八十头牛轮换耙田，遇上去年那种旱情，单家独户早就卖田了！可社里欠社员的牛价分期款，也必须一分不少地写明兑付期！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '老辈人最看重“白纸黑字说话算话”。把合作社修渠增产的甜头掰扯清，再把欠的牛价按期还上，谁还傻到去走单干那条独木桥？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '讲理比扣帽子管用！今天晒谷场大辩论不搞乱戴帽子那一套，先把去年单干户与合作社亩产账摆开对比，再把入社牛价欠款逐户写清还期、当场贴榜！',
      },
    ],
    choices: [
      [
        '牛价欠款与今年分配分开立榜，从现款抽出部分先行按约兑付一期',
        '让覃德全当众把入社牛价折款和今年年终分红分成两栏张榜，先从现金账按期偿付三十五块钱头批牛款，其余写明来秋兑付日期。',
        { cashDeltaYuan: -35, trustDelta: 5, moraleDelta: 3, politicalRiskDelta: -2, auditRiskDelta: -4 },
        '几户原本红着脖子嚷着要牵牛退社的富裕中农，见晒坪木板上贴出白纸黑字的清欠分期榜，手里又实打实捏到了现洋票子，顿时熄了火气。老四当场承认今年合作社修干渠确实多打了不少谷，还主动去牛棚添了一捆干稻草。',
      ],
      [
        '只摆水利增产对比账以理服人，牛价尾款依原定三年契约明年秋后一并结清',
        '大辩论会上用算盘把合作社抵御旱涝的实产账一笔笔算透，说明社里现金要留着买种子农具，请老少爷们按原契约缓到明年秋后兑付牛价。',
        { trustDelta: 2, moraleDelta: 2, politicalRiskDelta: -1 },
        '老会计用红木算盘一五一十把合作社修渠抗旱的增产账摆出来，说服力十足，闹退社的声音顿时散了大半。不过散场时仍有几户急着过年买布匹的旧牛主回头多看了两眼账榜，私下嘀咕只盼明年秋后社里说话算话、莫再拖欠。',
      ],
      [
        '顺着乡里运动口径严辞批驳退社言论，将欠款问题暂压到整风后再议',
        '先把大辩论的政治气势立住，在晒坪上严肃批评了想退社单干的思想苗头，至于耕牛折价旧欠待运动告一段落再由社委会核处。',
        { politicalRiskDelta: -3, trustDelta: -4, moraleDelta: -3, movementIntensityDelta: 4 },
        '高声严批一顿后，晒谷场上再也没人敢高声提“退社”二字，整风风声算是应付过去了。可那几户心存委屈的人家一路闷头走回巷子里，接下来几天连牲口棚的夜草都懒得顺手多添一把，干群之间无形中隔了一层薄冰。',
      ],
    ],
  }),

  // ==================== A03: (1957, 'winter', 4) 小寒 [daily] ====================
  buildV10Event({
    id: 'v10_a03_winter_sweetpotato_hearth',
    year: 1957,
    season: 'winter',
    step: 4,
    category: 'daily',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '黄阿满',
    speakerRole: '红旗高级社老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    title: '火塘烤红薯与老兵的炭笔字',
    body: [
      '1958年1月初，小寒夜风顺着喀斯特山口呼呼往屋檐下灌。牛棚旁值夜的土屋火塘里松柴劈啪作响，泥钵旁边烤着几个裂开蜜皮的红心番薯，湿漉漉的稻草鞋正架在火边烤着热气。',
      '退伍老兵兼社主任梁福生陪着老贫农黄阿满守夜查牛，十三岁的放牛娃阿禾缩着脖子蹲在火塘边，捏着半截烧熄的松木炭头，在平滑的杉木板上歪歪扭扭描着自己的名字和耕牛数目。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'happy',
        text: '阿满爷爷，福生叔！您瞧我用松木炭在木板上描的“水牛”两个字像不像？火灰边烤的红薯流油了，最甜的那半块留给守夜的福生叔垫肚子！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '好小子，这两笔竖弯钩还真有点模样！这小寒冻得人骨头缝发凉，想当年五〇年冬天我在桂北大山里剿匪修路，那会儿连一口热红薯都捞不着，嚼着生苞谷面蹲在雪窝里守山口哩。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '解放前那阵子更苦咯，土地改革前我替村东头财主扛长活，连穿双整草鞋都舍不得，大冬天踩着冻泥巴挑谷子。后来分了田、又大伙儿凑进合作社，总算不用再受地主老财的窝囊气。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '（往火塘添了两根硬柴）夜巡回来隔老远就闻见红薯香了。阿禾能趁守夜的空当用炭笔练认字，比光坐着打盹强得多！咱村里像阿满叔这样一辈子吃够不识字苦头的老人多，往后夜校可得常开着。',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'happy',
        text: '支书叔，等我认全了三百个字、学会打算盘，往后牛棚里的饲草账、喂牛工分我就能自己帮福生叔记下来，再不拿炭灰在门板上画道道了！',
      },
    ],
    choices: [
      [
        '多拨几块松木板和粉笔头送进牛棚夜校角，勉励阿禾和青年们轮流练字',
        '趁冬闲把社部剩下的几盒半截粉笔和刷白木板送到牛棚值夜房，嘱咐阿禾每天照牛的功夫多认三个农具字、记两笔草料数。',
        { literacyDelta: 2, moraleDelta: 3, trustDelta: 3, fatigueDelta: -2 },
        '松柴火光噼啪跳动，十三岁的小阿禾捧着两截白粉笔宝贝似的包进旧蓝布帕里，连湿草鞋烤干了都舍不得移开木板。这年小寒过后，牛棚西墙小木板上整整齐齐记满了八十头耕牛的草料消耗与病健状况，字迹虽歪却一笔不苟。',
      ],
      [
        '叫阿满叔和福生再添两块红薯烤透，让守夜社员和放牛娃早点歇乏养神',
        '外头寒风割脸，莫有成把大伙儿烤透的红薯掰成均等几份，让大家吃热乎了早早轮班合眼，省得大冷天冻出咳喘耽误开春农活。',
        { fatigueDelta: -5, trustDelta: 3, moraleDelta: 2 },
        '火灰里煨出的红心番薯又甜又烫，一老一少捧在手里哈着气吃得鼻尖冒汗。听完梁福生讲述战后修路往事，大伙儿心里暖透了，各自裹紧旧棉袄轮班打起盹来。整宿寒风呼啸，牛棚门闩严实，八十头耕牛安安静静未受一点风寒。',
      ],
    ],
  }),

  // ==================== A04: (1958, 'spring', 0) 立春 [daily] ====================
  buildV10Event({
    id: 'v10_a04_lichun_waterwheel_seeds',
    year: 1958,
    season: 'spring',
    step: 0,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    title: '立春修水车与借牛轮班单',
    body: [
      '1958年2月4日正是立春，广西省山谷里的早晨仍带着刺骨春寒。距离广西僮族自治区成立还有整整一个月，红旗高级社河滩边已经响起了木匠凿斧修龙骨水车的“叮当”声。',
      '竹槽裂了三条口子需要桐油麻丝嵌缝，偏巧一队韦树根和二队陆桂兰为开春谁先牵健牛犁秧田、谁先用东头大水车车水蓄田拌起了嘴；性急的农技骨干覃国兴还想趁早两天把早稻谷种全下水浸泡，梁福生连忙伸手拦住。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦树根',
        speakerRole: '一队（河谷近田）生产队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'angry',
        text: '桂兰妹子，咱一队六百亩河谷田地势平、吃水快，开春头一轮十六头大水牯牛当然得紧着一队先翻耕！你们二队缓坡田等牛空了再上不行吗？',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '二队（丘陵缓坡）生产队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'angry',
        text: '好个韦树根！二队八百亩半望天田要是立春不趁着龙骨水车修好先把冬水拦蓄进坡塘，到了惊蛰春旱一来，土皮裂得能塞进拳头，到时候你一队分水给我们吗？',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '团支部委员 / 青年农技骨干',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '两位队长先别争！我寻思今天已经立春了，干脆明天一早把一、二、三队的早稻谷种全挑去水塘浸种催芽，早一天下秧早一天抢春光！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗高级社社主任',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（一巴掌拍在裂开的竹水槽上）胡闹！现在才立春二月初，山风冷得手发僵，倒春寒随时能把嫩秧冻成一锅稀糊！高田低田海拔气温不一样，哪能立春同一天齐刷刷浸种？眼下先把竹槽水车拿桐油麻丝修紧实！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗高级社放牛娃',
        portrait: '/assets/portraits/herdboy_xiaohe.png',
        mood: 'normal',
        text: '福生叔说得对！牛棚里头几头老母牛刚过小寒还没养足膘，真要连轴转给一队二队拼命拉犁，开春没过惊蛰就得累趴窝。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '水车和谷种两码事分开办：立春先集中修好水车竹槽、备齐桐油麻丝；浸种必须按海拔温度分开等雨水、惊蛰看天定，耕牛轮班则白纸黑字排个一二三队轮次牌挂在牛棚门口！',
      },
    ],
    choices: [
      [
        '立春专修水车竹槽、备足桐油麻丝，依高低田顺序排定借牛轮班牌',
        '花少量现金买足修水车用的桐油和麻丝，先保二队蓄水防旱、同时定死耕牛“耕二歇一”轮换牌；严令各队立春一律不准抢早浸种。',
        { cashDeltaYuan: -18, canalDurabilityDelta: 4, trustDelta: 4, moraleDelta: 2 },
        '木匠连夜用桐油拌石灰麻丝把裂开的龙骨水车竹槽嵌得滴水不漏，一二三队盯着牛棚门前那块白纸黑字的借牛轮班牌也全没了怨言。安稳避开二月料峭冷风后，各队按海拔先后落谷育秧，这年早稻谷种一粒没在冷水中烂芽。',
      ],
      [
        '先做小样十斤谷种温水试芽，两队抽壮汉合力先修水车再轮用耕牛',
        '既不叫全社盲目浸种，也不让青年白费心思——准覃国兴先拿十斤谷种做发芽率小试，一二队合派劳力先修好河滩大水车，水车水先引到蓄水难的二队塘坝。',
        { trustDelta: 3, moraleDelta: 3, canalDurabilityDelta: 2, fatigueDelta: 2 },
        '十斤谷种小样温水催芽的对比很快让性急的覃国兴心服口服，不再嚷着早春齐刷刷浸种。河滩大水车“咯吱咯吱”把清亮溪水车进了二队山塘，韦树根见二队抢水吃力，倒也爽快让出两头备用健牛先替丘陵缓坡地拉了第一道犁。',
      ],
    ],
  }),

  // ==================== A05: (1958, 'spring', 4) 清明 [politics] ====================
  buildV10Event({
    id: 'v10_a05_qingming_graves_rumor',
    year: 1958,
    season: 'spring',
    step: 4,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '黄阿满',
    speakerRole: '红旗高级社老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    title: '清明山坡的两兄弟与“破旧俗”传闻',
    body: [
      '1958年4月5日清明节，广西僮族自治区挂牌刚好满一个月，村里仍是红旗高级社。前两天不知谁从邻乡带回一句风声，说外面正提倡“移风易俗、破除迷信”，传言邻村连人家屋里的旧香案神龛都拆了。',
      '清早山坡上薄雾未散，一户社员家的两兄弟却在秧田埂上红了脸——哥哥拎着柴刀要去后山祖坟割草培土、烧纸插竹幡，弟弟听信了风声不敢去，生怕被记成“落后迷信”还扣出勤工分；老贫农黄阿满蹲在田埂边替老人家发起了愁。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗高级社老贫农代表',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '有成支书，山坡上韦家老大老二吵了半宿！老大说清明祖坟长满荆棘不去砍几刀，老人闭眼都不安心；老二听说邻乡有人拆了神龛，死活拦着不让哥哥带香烛上山。',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '团支部委员',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '最近《广西日报》确实提倡移风易俗、防山火、别铺张搞大吃大喝，可报纸上也没下什么“全县禁止清明扫墓”的命令呀！只不过正赶上清明抢耕，出勤不能耽误是真的。',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '三队（高坡远田）生产队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'angry',
        text: '我最烦这种半截传闻！谁亲眼见着公家下文不准清明割坟草了？只要别在山林干燥处乱放炮仗烧荒山、别大摆宴席请客，老少趁歇晌扫个坟尽点孝心，天还能塌下来？',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '社妇联主任',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '（手里攥着草帽）两兄弟倒不如搭个伙儿：早上一人先守在秧田管水，另一人赶露水重、林子润的时候上山割草培新土、折枝青松插坟头，既不放火也不误半日农活工分！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗高级社党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '秀英这个法子稳妥。咱红旗社不听信没影儿的吓人传闻，也不搞一刀切拆老人念想的硬动作。定两条明白规矩：一不准带明火进干燥松林、严防山火；二按出勤记工，错峰轮流上山，谁也别互相指指点点！',
      },
    ],
    choices: [
      [
        '严禁带明火入松林，允准社员错峰清晨或歇晌折青扫墓、不乱扣思想帽子',
        '向全社说清既要防山火、保清明春耕出勤，也体谅老人念祖情分——两兄弟或左邻右舍轮班看护秧田与上山割草，折青松培土替代烧纸炮仗。',
        { trustDelta: 4, moraleDelta: 3, politicalRiskDelta: -1 },
        '韦家两兄弟一听心里顿时松了大半，清早赶着露水润湿林草时轮流上了后山，拔净祖坟杂草、培上新土、折了青松枝插在坟头，晌午便双双准时回到秧田扶犁。老人们心里熨帖，全社松坡上不仅一点火星没见着，春耕出勤还比往日更齐。',
      ],
      [
        '趁清明农闲午后号召青年给村边烈士墓和孤老新坟统一培土献青枝',
        '顺势引导青年团员带头移风易俗，先去后山把早年剿匪牺牲老兵和村里无后五保老人的荒坟除草培土、插上青松枝，既敬先人又立下文明新风。',
        { moraleDelta: 4, trustDelta: 3, politicalRiskDelta: -2, fatigueDelta: 1 },
        '清明午后，几十名团员青年扛着锄头来到后山烈士坟冢和几座无后五保老人的荒坟前，仔细铲净荆棘、培起厚实黄土并敬献了青松枝。几位原先提心吊胆怕挨拆神龛的老农见状直抹眼角，逢人便夸合作社既懂礼数又守得住春耕出勤。',
      ],
    ],
  }),

  // ==================== A06: (1958, 'autumn', 3) 秋分 [politics] ====================
  buildV10Event({
    id: 'v10_a06_autumn_newspaper_satellite',
    year: 1958,
    season: 'autumn',
    step: 3,
    category: 'politics',
    venue: 'meal_meeting',
    speakerName: '覃德全',
    speakerRole: '红旗大队主管会计',
    portrait: '/assets/portraits/qin_dequan.png',
    title: '报上的“高产卫星”与三双眼睛对秤单',
    body: [
      '1958年9月23日秋分，并社挂起“红旗人民公社·红旗生产大队”木牌刚满八天。中午饭场歇晌时，邻队支书韦尚义兴冲冲晃着一张五天前的《人民日报》跑进晒谷场，大声念起报纸第7版刊登桂西北环江红旗公社“亩产十三万斤”的惊人消息。',
      '场坪上一下子嗡嗡议论开了，几个年轻社员听得两眼放光，盘算着这回是不是真能像传闻说的“放开肚皮吃饭不要钱”。可老会计覃德全默默掏出老花镜凑近报纸，保管员黄月珍和一队队长韦树根也抱来了本队的禾把、过秤单与田亩册。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '石潭生产大队党支部书记',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'happy',
        text: '老莫！快看九月十八号《人民日报》！人家桂西北也叫红旗公社，都放出“一亩地十三万斤”的卫星啦！照这个劲头，往后大伙儿还用得着斤斤计较那几升口粮？早晚敞开肚皮吃饭不要钱！',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'shocked',
        text: '十三万斤？！韦支书，我韦树根种了二十年河谷最肥的双季稻，一亩地密得连风都钻不进也才打五六百斤干谷！十三万斤干谷堆在一亩地上，那得叠出一人多高的谷山，禾秆拿铁柱子撑啊？',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '（指着报纸字行）你们别光听大标题吓唬人，仔细念念下面小字！报纸自己都白纸黑字写着，那是把好几块成熟田的禾苗密密麻麻并移栽进一亩多点地里去……这就好比十口锅的米倒进一口大缸，再喊缸里一口气长出了十倍米！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '（拍着怀里的秤单和湿谷筐）要算产，拿三样东西当众对质：一要看原田亩册一共占了几亩地；二要看割下来的湿禾把晒干打净没有；三要拿大队双联过秤单逐斤复磅！虚吹出来的数字可喂不饱一张嘴！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '（沉声压住晒谷场喧哗）环江不是咱桂北，传闻归传闻，“吃饭不要钱”也不是咱们说敞开就能敞开的！红旗大队往后还是老老实实认禾把、认晒场、认过秤实数——谁想跟着盲目移并毁了晚稻，我第一个不答应！',
      },
    ],
    choices: [
      [
        '当众用禾把、过秤单、田亩册给大伙儿算出实账，严禁大队效仿移苗并田',
        '让覃德全和黄月珍用一亩实收禾把当场脱粒折干算给全村听，明确红旗大队不搞“并田放卫星”，口粮仍需按实产细水长流。',
        { trustDelta: 4, moraleDelta: 2, politicalRiskDelta: 2, auditRiskDelta: -3 },
        '晒谷场上几百双眼睛死死盯着大秤星和禾把堆，听老会计一笔一笔把原田亩数和湿干折率算透，大伙儿心头那股“敞开肚皮吃饭”的虚火顿时凉了半截，老实点着头端起饭碗。韦尚义讪讪卷起《人民日报》，嘴里咕哝了两句便溜出了晒坪。',
      ],
      [
        '按实收报账但保留青年试种积极性，劝大家踏实管好眼前待熟晚稻',
        '既点破移田并产不是正常单产、也稳住社员别幻想“吃饭不要钱”，同时鼓励年轻社员把这股冲劲用到秋分防倒伏和精耕细作上。',
        { trustDelta: 3, moraleDelta: 3, politicalRiskDelta: 1 },
        '原本蠢蠢欲动想跟着邻乡学“并田移苗”的几个后生听了这番实话算盘，总算收起了不切实际的幻想，转身扛起锄头去给一队晚稻开沟排水。社员们饭后摆谈也透亮得多：真要想日子宽裕，还得指望田里一粒一粒长出来的干谷。',
      ],
    ],
  }),

  // ==================== A07: (1958, 'autumn', 5) 霜降 [daily] ====================
  buildV10Event({
    id: 'v10_a07_night_school_workpoints',
    year: 1958,
    season: 'autumn',
    step: 5,
    category: 'daily',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '霜降夜校的煤油灯与工分票',
    body: [
      '1958年霜降夜晚，大队部东厢房两盏煤油灯被擦得锃亮。前阵子公社广播念过桂东南北流办扫盲夜校和读报认字的消息，莫秀英回村就跟支部请了命，专在晚上把识字不多、甚至不认得自家姓名的女社员全拢到一块儿。',
      '长条木凳上坐得满满当当，连二队队长陆桂兰、粮仓保管员黄月珍也挤在里头。大伙儿手里攥的不是诗书画册，而是一张张印着红格子的记工票——因为大队里同姓“莫”“陆”“韦”的姐妹多，去年真发生过认错票根闹红脸的岔子。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '姐妹们把工分票全摊在灯底下！今天不讲别的，先认牢自家的姓和名——你看这“韦秀兰”和“韦秀英”只差尾巴那一个字，不看清楚，十个工分就糊里糊涂记到别人门上咯！',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '可不是嘛！前几天二队发工分票，有三个同姓“陆”的媳妇儿认不准中间那个字，拿回家全叫婆婆数落了半天，非得找队部核账才对清。女人会写自己名字、认准数码字，才不受冤枉气！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'happy',
        text: '（递上一叠旧麻袋片做练习纸）我拿旧仓单纸背面的白茬给大伙儿裁好了本子！除了名字，我还把“斤、两、稻、薯、牛”这几个庄稼字写上黑板，学了马上就能核领粮票！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'happy',
        text: '莫大姐办这个工分识字班最实惠！往后每个生产队记工员发票，妇女社员自己看一遍核一遍数，我这总账房对账也能少跑多少冤枉腿！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗生产大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '大伙儿白天割稻捆禾累得腰酸，夜里还凑在煤油灯下认字核工分，这股精气神难得！支委会多挤出半壶煤油供夜校点亮堂，不摆虚名头、不瞎报识字率，教一个算会一个！',
      },
    ],
    choices: [
      [
        '从公用杂支挤出煤油和铅笔头供夜校，按“认姓名、识数码、核工分”三关实打实教',
        '批出十二块钱买铅笔、旧练习纸和照明煤油，定下先教会全大队同姓女社员认清自己名字和壹贰叁肆大写数字的实在目标。',
        { cashDeltaYuan: -12, literacyDelta: 2, trustDelta: 4, moraleDelta: 3, auditRiskDelta: -2 },
        '霜降过后的半个多月里，大队东厢房夜夜两盏煤油灯亮到二更。姐妹们在旧仓单背面把“壹贰叁肆”和自家名字写得工工整整，哪怕同姓只差一笔偏旁也分得一清二楚。往后再去生产队领工分票时，个个伸手接过票根自己核对，腰杆挺得笔直。',
      ],
      [
        '鼓励识字女骨干一帮一在各队饭场歇晌时教工友认名字，省灯油又解乏',
        '不用每晚熬到深更，由莫秀英、黄月珍和陆桂兰挑头，趁午休晒谷场树荫下用树枝在沙地上教同姓姐妹认清名字和常用工分符号。',
        { literacyDelta: 1, trustDelta: 3, moraleDelta: 3, fatigueDelta: -2 },
        '晒谷场榕树荫下每天晌午都能看见几个大姑娘小媳妇蹲成半圈，拿着竹枝在沙地上歪歪扭扭练写自家姓名，边写边笑闹成一片。既省下夜里金贵的灯油、又没让大伙儿熬夜伤神，不到十来天便教会了三十多名妇女社员认准票根签名。',
      ],
    ],
  }),

  // ==================== A08: (1959, 'summer', 4) 小暑 [daily] ====================
  buildV10Event({
    id: 'v10_a08_xiaoshu_mugwort_flood_gauge',
    year: 1959,
    season: 'summer',
    step: 4,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '黄阿满',
    speakerRole: '红旗大队社员代表（老贫农）',
    portrait: '/assets/portraits/huang_aman.png',
    title: '端午剩的艾绳与小暑河滩水尺',
    body: [
      '1959年7月7日小暑，热浪裹着水汽压在漓江支流河谷上。离上个月六月端午节早已过去近一月，河边几户人家门楣上还挂着端午节剩下来的干枯艾草绳，引得老少不由想起那日偷偷分尝的两个小素粽。',
      '可眼前真正火烧眉毛的，是河滩桥墩上那根漆着红白刻度的老水尺——今夏桂北几场前汛急雨来得邪性，邻县已有洪灾消息，河水浑黄涨到了警戒红线旁，眼看双抢开镰在即，一队青年覃国兴急着拆老木水车抢修双抢排灌，老农黄阿满却盯着水尺生怕泄洪慢了淹了低洼早稻。',
    ],
    dialogueBeats: [
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（指着屋檐下干黄的艾草绳叹气）端午那会儿大家还能捆两把艾草、包个素糯米粽祭一祭老祖宗求风调雨顺；这才小暑，上游几场暴雨就把水涨到水尺黑三格上，真悬乎啊！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'angry',
        text: '阿满爷爷，老辈儿光指望端午挂艾绳求天老爷哪管用！前头河滩水车脚架被急流冲歪了两根木栓，咱们得先趁午后把水车木梁敲紧、保住高田灌水，晚稻秧田可等着水呢！',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '国兴说得对，修水车是为了蓄水；可阿满叔看着水尺急也有理！低洼河谷一队那几百亩早稻正金黄低头，要是不先挖通东岸泄洪排水沟，万一夜里上游再来一阵黑云雨，熟谷全泡水里了！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '别在河滩空拌嘴了！水尺读数摆在眼前——既要排涝保低谷早稻开镰，又不能把二队山塘的蓄水白白放跑光，得把排水闸口和修水车分成两班人同时抓！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '对！不问鬼神看水尺。青壮小伙立刻带锄头疏通低洼排水口、盯住水尺过线就开闸泄洪；木匠带人修紧河滩水车保二队蓄水，抢在小暑暴雨前把早稻安全收进晒坪！',
      },
    ],
    choices: [
      [
        '分派两班人：一班清淤开沟保低谷排涝，一班加固水车木栓保坡地蓄水',
        '以水尺红线为准，立即抽调一二队青壮清理东岸泄洪沟保障低谷早稻不致内涝，同时由木匠加固河滩龙骨水车。',
        { canalDurabilityDelta: 4, trustDelta: 4, moraleDelta: 3, fatigueDelta: 3 },
        '两班人马顶着小暑闷热一口气干到日落西山，东岸泄洪沟哗啦啦吐出浑黄积水，河滩水尺稳稳退下一大格，二队龙骨水车也重新咬紧了木栓齿轮。没过两日上游再下急雨，河谷千亩早稻安然挺过夏汛，准准时时挥镰开割。',
      ],
      [
        '先集中劳力抢修排水口和低谷护堤，二队水车缓两天待双抢空隙再补',
        '小暑急雨当前先保眼看熟透的低谷早稻不被水泡，优先加高堤岸、挖深排水沟，二队坡田暂靠山塘存水支撑到雨水稳下来。',
        { canalDurabilityDelta: 2, trustDelta: 2, moraleDelta: 2, fatigueDelta: 1 },
        '低谷河湾稻田外围很快筑起一圈结实防洪子堤，排水口也挖得深阔通畅，两天后上游洪峰过境，河谷早稻安然无恙。只是二队靠河高处几块丘陵田稍微缺了点润水，陆桂兰记在心里，趁着双抢开镰空隙带着青年连夜车水补救了回来。',
      ],
      [
        '趁水势猛直接放水车水进二队山塘蓄满，同时派人日夜轮值盯守水尺',
        '见小暑雨后水源难得，让青年们先趁高水位抢车水灌满二队半山塘坝，再由老农带民兵两小时看一次水尺、见势不对即刻开闸。',
        { moraleDelta: 2, trustDelta: 1, fatigueDelta: 3 },
        '二队半山塘坝趁着小暑高水位蓄得满满当当，连高坡旱稻都跟着解了渴。晚上水尺稍微往上爬半格，值夜民兵手脚麻利立刻提起木闸泄洪，虽有几丘最靠河床的田淹了半寸田埂，好在及时退水，全大队早稻并未受大损。',
      ],
    ],
  }),

  // ==================== A09: (1959, 'autumn', 4) 寒露 [politics] ====================
  buildV10Event({
    id: 'v10_a09_hanlu_anti_right_rumor',
    year: 1959,
    season: 'autumn',
    step: 4,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'dusk',
    speakerName: '罗安和',
    speakerRole: '红旗大队出纳员',
    portrait: '/assets/portraits/luo_anhe.png',
    title: '空油壶、签字笔与“反右倾”风声',
    body: [
      '1959年寒露黄昏，公社里刚开完摸底会，气压低得像要压塌屋檐。村里供销代销点的老油壶见了底，队里几名干部围着一张刚填到一半的秋收预报表，迟迟不敢把笔尖落下去。',
      '邻大队支书韦尚义路过时压低嗓门咬起风声，说刚听说邻近公社有位老支书因为在会上嘀咕了一句食堂缺油水、秋粮要留足种子，竟被人指成“小彭德怀”挨了处分！大伙儿手里攥着今春那份要求“讲实话”的《党内通信》抄件，又望着眼前严厉的新口径，谁也不敢先落笔。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '石潭大队党支部书记',
        portrait: '/assets/portraits/wei_shangyi_awkward.png',
        mood: 'shocked',
        text: '老莫，我跟你掏句真话……这阵子公社查“右倾保守”查得骨头缝发凉！前天小道消息说外头好些干部因为报实减产、说了一句苦话，直接被扣上“小彭德怀”的帽子挨了处分！这秋报表，你敢往低里签吗？',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'sad',
        text: '（提了提空荡荡的煤油壶和油壶）可灶房和社员肚皮不会讲假话啊！油壶里没油就是没油，仓里过秤只有那么多谷子。春夏那会儿上面刚传了《党内通信》叫基层照实说话，怎么转眼秋天风头又变了呢？',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '我这双手抖了一下午……若顺着风声把估算虚填高三成，交完高额征购粮，全大队二千四百口人来年开春喝西北风去？可要照实写减产，今夜这枚公章盖下去谁来担风险？',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（一拳砸在旧木桌上）死就死吧，老子是个庄稼汉，大不了撤了大队长回家摸锄把！可要是虚报了数字饿着村里老弱妇孺，咱们莫梁覃黄罗几张脸往哪儿搁？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '谁也别拿“小彭德怀”的传闻吓唬自己，也别光凭硬顶撞枪口。把春天的《党内通信》精神压在表格底下，所有减产田块附上四个队实打实割秤记录和虫害旱情笔记，有凭有据地照实汇报！',
      },
    ],
    choices: [
      [
        '附全套实测过秤单与受灾地块清册，按实产如实签章上报',
        '不听虚风吓唬，由支书和大队长联名附齐四个队晒场实秤单、天气旱涝记事上报实产，力保村里留足明年口粮和种子。',
        { trustDelta: 5, moraleDelta: 3, politicalRiskDelta: 5, auditRiskDelta: -3 },
        '莫有成一笔一画签下名字盖了公章，把四个队的实秤票根钉得整整齐齐。报表交到公社果然引来好几道惊诧议论，好在账单铁证如山、旁证齐全，上级一时也挑不出半分做假错处，全村乡亲打心眼里敬重支书在风浪里守得住骨头。',
      ],
      [
        '表上略报平产守住底线，另附专项困难说明申请核减额外征购',
        '避免正面顶撞正在风头上的“反右倾”高压，账面暂按常年平产数上报，同时单列一份实事求是的弱户缺油缺粮请示附后争取留粮。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: 2, grainDeltaJin: -600 },
        '报表账面压着常规平产数勉强从公社桌上滑了过去，没在反右倾风头上惹来严厉批判；不过附后的弱户困难核减申请没能全数批下来，大队今年过冬口粮还是绷得紧巴巴的，得靠冬季精细调剂才好撑到明年早熟。',
      ],
      [
        '先由各队队长逐一画押确认留足来年种谷，报表先押后三日再复磅补报',
        '借“晚熟坡地尚在晒场复磅折干”为由暂缓落章，暗地先把全村明年春耕所需的种子谷封存上锁，护住社员活命底线。',
        { trustDelta: 3, moraleDelta: 2, politicalRiskDelta: 3, granaryDurabilityDelta: 2 },
        '黄月珍当天夜里就提着铜锁把来年良种麻袋清点封锁进了最干燥的内仓，还多垫了两层干谷壳防潮。三天后补交实产报表时大队干部虽在公社挨了几句严厉批评，可全村春耕的命根子种子粮牢牢保住了，没人心里后悔。',
      ],
    ],
  }),

  // ==================== A10: (1960, 'winter', 2) 大雪 [politics] ====================
  buildV10Event({
    id: 'v10_a10_famine_relatives_door',
    year: 1960,
    season: 'winter',
    step: 2,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '黄月珍',
    speakerRole: '红旗大队中心粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    title: '寒夜柴门外背着空袋的远房亲戚',
    body: [
      '1960年大雪冬夜，山风像刀子一样刮过泥墙。刚过二更，大队四队一户社员家的柴门外响起有气无力的叩门声——两位面黄肌瘦、裤脚粘满干泥的外乡远亲背着两个空瘪的粗布袋跌跌撞撞扑进屋来，嘴唇起皮泛白，开口只讨半把红薯干垫胃。',
      '消息很快传到大队部。外乡闹荒、浮肿病人的传闻早就顺着公路传进了山谷，红旗大队自己仓底也同样捉襟见肘；保管员黄月珍攥着粮仓铜钥匙站在灯下左右为难，既不忍心眼睁睁看着亲戚饿倒在冬夜门外，又怕破了集体粮仓一斤一两不乱动的铁规矩。',
    ],
    dialogueBeats: [
      {
        speakerName: '外乡远亲',
        speakerRole: '跨山逃荒投亲的外村老乡',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '表兄、干部……实在走投无路了才连夜翻山来找口吃的！我们那边地里绝收得早，家里老人娃娃腿脚都浮肿起亮皮了，不求白拿，借两升红薯干救救急，明年打新粮一定连袋扛还！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（眼眶红了，赶紧端来半碗热米汤）大雪天衣裳单薄成这样，先喝口热汤暖暖气！支书，这人到了咱屋檐下，要是铁石心肠把人往门外冷风里推，咱还算啥红旗村人？',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '救人归救人，账目归账目！咱仓里存粮也要撑过六十天春荒，绝不能随便开大口子白发。真要借，必须当面写清“实借实还”白纸黑字借据、留明来路姓名，别让大队账目糊成一团！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '月珍守得对，外借集体粮若没字据，来年“四清”查起账来谁都说不清。另外大伙儿自家灶膛省下的几把红薯干凑一凑，也比私自掏大队种子粮稳当！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '十二条急信上个月刚下来纠正“共产风”，社里现在紧得像拧干的麻绳。救这两口远亲得讲分寸：先给口热粥暖身歇一宿，借不借公粮听支书一句话定音。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '寒夜上门即是客，绝不能让人冻饿在咱们村头。可公仓存粮关系全村二千四百张嘴，真要借必须写清实名实斤实还借据，再发动干部和宽裕点的人家凑一把自家红薯干帮衬一程！',
      },
    ],
    choices: [
      [
        '干部带头凑自家口粮煮碗热粥暖身，再从集体杂粮按“实借实还”记账借给三十斤红薯干',
        '由莫有成、梁福生先凑自家一点红薯粉煮热汤让亲戚歇脚，黄月珍核开“实借实还”两联借条借出三十斤干杂粮，登记籍贯人名存档。',
        { grainDeltaJin: -30, trustDelta: 4, moraleDelta: 3, auditRiskDelta: -1 },
        '两碗滚烫热腾腾的稀薯粥下肚，远房亲戚哽咽着抹掉眼泪在借条上按下手印，背着那三十斤救命干杂粮连夜磕头谢别。黄月珍把两联红笔借据工工整整夹进往来账册里，社员们听说后都夸支书在荒年里既有血肉情义又守得住集体仓规。',
      ],
      [
        '守死公仓红线不外借公粮，号召社员自愿凑一点红薯干和盐菜助他们渡过今晚',
        '集体粮食连村里五保户都紧巴，一粒不能动；干部和几户口粮尚可的人家各自省出一把干红薯片凑了一小袋，再让亲戚烤火借宿一晚。',
        { trustDelta: 2, moraleDelta: 2, grainDeltaJin: 0 },
        '中心泥砖粮仓铜锁纹丝未动，干部和几户宽裕人家凑出来的十来斤干红薯片装了半布袋，虽然不算丰厚，却实实在在保住了两条翻山远亲的性命。天还没亮透，两人擦干眼泪千恩万谢地推开柴门顶着寒风赶路去了。',
      ],
      [
        '怕引来大批逃荒人潮挤垮本村口粮，仅给一顿热汤歇一宿便婉拒借粮',
        '大队实在自顾不暇，煮了一锅掺野菜的稀米汤让两人暖好身子在柴房过夜，天亮后说清本村也正缺粮，未能外借干粮。',
        { trustDelta: -3, moraleDelta: -3, politicalRiskDelta: -1 },
        '天刚蒙蒙亮，两人沉默地背起空瘪粗布袋推开柴门走了，雪地里留下一串深一脚浅一脚的泥印。虽说替大队省下了本就不多的三十斤杂粮，可院门口围观的几名社员望着寒风里蹒跚远去的背影，半天没说出一句话。',
      ],
    ],
  }),

  // ==================== A11: (1961, 'autumn', 0) 立秋 [politics] ====================
  buildV10Event({
    id: 'v10_a11_borrow_hillside_rumor',
    year: 1961,
    season: 'autumn',
    step: 0,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '潘寿山',
    speakerRole: '第三生产队队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    title: '立秋荒坡坎上的“借地度荒”之议',
    body: [
      '1961年立秋，经历过三年困难最难熬的冬春，桂北山谷里头总算盼来一丝缓气的光景。最近镇上传出外地消息，说安徽那边悄悄搞起了“责任田”，也有风声议论多省有生产队把边角荒坡借给社员种一季杂粮度荒。',
      '晌午歇工时，三队队长潘寿山、二队队长陆桂兰和一队韦树根蹲在石坡田坎上扯草叶子，眼神全瞟向村后那片撂荒的乱石杂草坡——大伙儿心痒痒地盼着开荒自救，可嘴上不敢含糊，一连串实际问题马上砸到了支书面前。',
    ],
    dialogueBeats: [
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'normal',
        text: '有成，我前儿去镇上听跑长途的司机摆龙门阵，说安徽那边都试行“责任田”了，连咱们广西也听说有些山区队在悄悄借荒坡种红薯！咱三队后头百十亩乱石荒坡空长茅草，真不能借给各户挖一季吗？',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'normal',
        text: '老潘别光喊“借”，先把几笔账扯明白！荒坡借多久？谁出劳力去开荒、耽误集体出工怎么算？种出来的秋红薯和木薯，是全归开荒户自己吃，还是交两成给大队抵公粮？',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'sad',
        text: '还有一条更实在的：壮劳力多的强户一把镢头能刨两亩荒坡，可那些弱劳力户、五保户连自家菜地都翻不动，全凭大伙儿分荒坡自救，弱户看着人家吃饱自己干瞪眼怎么办？',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（点头）六月刚发下来的《农业六十条》修正试行文本里，确有允许批准开荒和恢复自留地的条文，但并没说全区已经批准“大包干”！荒坡只能定性为“集体划批、限期度荒、不误集体出勤”。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '外省风声归风声，咱们红旗大队一不搞越界分田，二不准把社员救命口粮掐死！依着六十条试行本的口子，把村边零星荒坡划出界桩批给各队社员趁早晚歇工点播秋薯木薯，但立下三条死规矩——先保集体出工、严禁毁林开荒、留出一定比例帮扶弱户！',
      },
    ],
    choices: [
      [
        '依试行条例划界批荒坡种植秋薯木薯，收成归各户但抽一成助弱户',
        '由各队代表现场划出不毁护坡林的零星荒地，立约借耕两季：社员趁工余开荒种杂粮，收获九成归己、一成入队照顾弱劳力户和五保户。',
        { grainDeltaJin: 950, trustDelta: 5, moraleDelta: 5, politicalRiskDelta: 2, fatigueDelta: 2 },
        '立秋过后每天傍晚，山脚荒坡上到处叮当响起锄头刨石的声音。大伙儿不耽误白天集体稻田农活，趁着天擦黑一寸一寸点下红薯藤和秋荞麦；一成收成照约分给弱劳力户与五保老人，困难户心里也跟着留住了盼头。',
      ],
      [
        '由各生产队集体组织青壮突击开荒、单列杂粮账按人头加劳力分',
        '不搞分户单开，避免弱户吃亏或招来“单干”闲话——四个队各自组织突击班开出荒坡统一撒播秋荞麦和木薯，秋末统一过秤补分口粮。',
        { grainDeltaJin: 700, trustDelta: 3, moraleDelta: 3, politicalRiskDelta: -1, fatigueDelta: 3 },
        '各队集体组织突击班统一开荒点播杂粮，既稳稳躲开了外面传闻“分田单干”的政治风头，又照顾到了弱户没壮劳力开荒的难处。只是没有分到户那么细心，坡边有几块碎石稍多的边角地没翻透，收成略差了一点点。',
      ],
      [
        '先只把山脚十来亩易开荒地划给最缺粮的弱劳力和多口户度荒',
        '口子不开太大，先从紧要处下手：把离村近、土层厚的荒地优先借给口粮吃紧的弱劳力多口户种秋菜和番薯，强户仍全力抓好集体晚稻。',
        { grainDeltaJin: 420, trustDelta: 4, moraleDelta: 2, politicalRiskDelta: 0 },
        '十几户口粮最紧、老小拖累最重的人家眼泪汪汪地接过竹界桩，当夜就打着火把把瓜豆和番薯苗栽进了湿润坡土里。强劳力户见大队只优先照顾真正快断顿的人家，心里既敬佩又踏实，半句闲话都没有。',
      ],
    ],
  }),

  // ==================== A12: (1961, 'autumn', 2) 白露 [daily] ====================
  buildV10Event({
    id: 'v10_a12_wild_roots_edema_care',
    year: 1961,
    season: 'autumn',
    step: 2,
    category: 'daily',
    venue: 'meal_meeting',
    speakerName: '梁春莲',
    speakerRole: '红旗大队卫生员',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    title: '苦涩葛蕨与卫生员的浮肿排查簿',
    body: [
      '1961年白露，离秋稻开镰还有个把月，山谷正值青黄不接最苦的当口。灶房门口摆着几筐社员从深山老林掘回来的野生葛根、蕨根和晒干磨粉的杂根，村里老辈人说旧年桂北闹荒时也靠这些撑过命，有人试着泡洗脱涩拿来充饥，可谁也不敢保证吃多了伤不伤肠胃。',
      '卫生员梁春莲拎着半旧药箱和一本红皮排查簿，一户户蹲下来按五保老人小腿上的坑印。眼看着几名弱户社员眼皮发肿、腿肚一按一个深窝，梁春莲急得红了眼圈，堵住支书和保管员非要替病号争取救济口粮与公社诊治。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（端起一碗黑褐色蕨粉糊）支书你尝一口，苦涩得拉嗓子眼儿！上山挖葛根蕨根必须清水漂洗七八遍去掉野毒涩气，只能充个饿、垫垫肚子，可好些人传瞎话说这野根能“治浮肿”，这不是耽误人吗？',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队卫生员',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'angry',
        text: '（拍着病例簿）绝对胡扯！营养性浮肿是长久缺粮缺油水饿出来的重症，野葛根蕨粉顶多充一顿饥，绝不是治浮肿的药！五保户里头已经有三位老人脚踝肿得穿不上布鞋，再不给实打实的粮食调养和送公社卫生院救治，要出人命的！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '春莲丫头说得透亮。老辈人逃荒嚼树皮草根只是吊着一口气别断，哪能当仙丹治病？这几个孤寡老人一辈子苦熬过来的，咱们大伙儿一口稀的匀给他们一口干的，也不能眼睁睁看着肿垮呀！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'sad',
        text: '我也早憋着这话了……前仓口还有三百斤备着急用的糙米和几十斤黄豆，一直等支书批条子。可真要是按人头救济，也只够最重的十几名浮肿病号和五保老人撑到新谷下场。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '立刻由春莲拿病例簿带路逐户复查！第一，把野根去毒泡洗法张贴明白，讲死“代食品只能充饥不是药”；第二，重度浮肿病号马上开单转公社卫生院；第三，启用那批糙米和黄豆先救五保老人与重病弱户！',
      },
    ],
    choices: [
      [
        '开仓动用救济糙米黄豆照簿精准补给浮肿病号，重患立刻安排平板车送医',
        '花上几十块公用款买了些糖盐补液药，由梁春莲和黄月珍拿着实名病例簿把救济糙米黄豆按病号逐户送到锅边，重患由青年用板车护送公社诊治。',
        { cashDeltaYuan: -28, grainDeltaJin: -450, trustDelta: 6, moraleDelta: 4, fatigueDelta: 2 },
        '梁春莲连续七天背着半旧木药箱一家家盯着熬黄豆糙米汤、督促重度浮肿病号坐板车去公社转诊，把“野根只能充饥不是药”喊进了每座灶屋。白露末尾，三位危重五保老人脚踝上的深坑终于消了大半，总算保住了一口气。',
      ],
      [
        '优先向公社申请营养补助返销粮指标，同时安排轻症病号停重活休养',
        '先把现存豆米紧着五保老人，由梁春莲出具真实病情簿连夜赶往公社申请救济返销指标，并豁免全村二十多名浮肿社员的出工任务回家静养。',
        { grainDeltaJin: 300, trustDelta: 4, moraleDelta: 3, politicalRiskDelta: 2, fatigueDelta: -3 },
        '公社卫生与民政干部翻看着梁春莲手里实名详尽、症状清清楚楚的病情登记簿，实在不敢耽搁，当场批下了三百斤急用救济杂粮。全村二十多名轻度浮肿社员停了重活回家静养十天，总算咬牙撑到了早熟玉米棒子掰下来救荒。',
      ],
    ],
  }),

  // ==================== A13: (1961, 'autumn', 4) 寒露 [politics] ====================
  buildV10Event({
    id: 'v10_a13_fact_finding_team',
    year: 1961,
    season: 'autumn',
    step: 4,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '周振华',
    speakerRole: '县委农村救灾调查组长',
    portrait: '/assets/portraits/zhou_workteam.png',
    title: '寒露夜调查组进村摸实底',
    body: [
      '1961年寒露傍晚，县工作组长周振华披着一件半旧蓝布棉袄，没事先鸣锣放炮，独自背着挎包悄悄步行进了红旗大队部。这两年县里陆续收到基层缺粮减产风声，上级派调查组下乡暗访，要摸清各队粮食库存、耕牛掉膘和浮肿病号的真实底细。',
      '油灯下摊开三本账册：死牛账、仓粮实盘账、还有一份重报病户的花名册。前年“反右倾”留下的寒意还没彻底散净，三队队长潘寿山盯着桌上花名册直吞吐，不知这回讲实话会不会又惹出祸，也不敢随便替病户家属在调查单上画押。',
    ],
    dialogueBeats: [
      {
        speakerName: '周振华',
        speakerRole: '县委农村救灾调查组长',
        portrait: '/assets/portraits/zhou_workteam.png',
        mood: 'normal',
        text: '老莫，老覃，我是来找实账的，不是来挑错戴帽子的。前些年报上数字虚高把基层压得太狠，县委急着摸清真实减产、牛棚掉膘数和营养不足人数——你们敢不敢把三本真账摊到灯底下？',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '周组长，不是俺们不信您……五九年寒露那场“反右倾”吓破了胆，邻队说实话的干部被挂成典型，谁晓得今天交上去的病户花名册，过两天会不会变成挨整的把柄？再说，病户家属愿不愿把名字写进调查册，也得问过本人吧！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '死牛倒毙三头都在棚外埋账里记着呢，仓底实盘干谷剩多少我也一两没虚报！要是调查组真能把实情带回县里调减征购，哪怕叫我月珍当众查仓过磅，我也认！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'normal',
        text: '我的算盘珠子最认实话。只要组长答应病户名册只作救济依据、不许当作政治审查凭据，我就把这两年真收实支的清册全端出来！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '老百姓苦到这步田地，再瞒下去才是对不起乡亲！不过依规矩办：仓账和牛账由大队干部核实交账；至于困难病户花名册，先挨户问清家属愿不愿具名，不愿具名的只报实有户数和症状数！',
      },
    ],
    choices: [
      [
        '三本实账如实交组长复核，病户名册征得本人同意才具名、不愿具名只报总数',
        '打开中心粮仓让周振华亲手插钎验实底、核清耕牛死病实账，同时派莫秀英和梁春莲征询病户意见，尊重不愿上名册的人家仅报汇总实数。',
        { trustDelta: 5, moraleDelta: 4, politicalRiskDelta: 2, grainDeltaJin: 500, auditRiskDelta: -4 },
        '周振华踩着粮仓垫脚凳亲手拿钎子量完底仓库存，又一页页看清了征得家属同意才落笔的实情分册，眼里泛出泪光，当场在救济调拨单上签了字。没过几天，五百斤平价返销杂粮便随着马车一路颠簸运进了红旗村口。',
      ],
      [
        '只上报大队实盘粮食与耕牛实数，病户人数匿名汇总保护社员隐私',
        '照实向县调查组敞开仓库和牛棚账目，至于村里浮肿弱户名单则由支部担起责任只汇总人数和所需口粮数，不将具体社员姓氏写成呈报单。',
        { trustDelta: 4, moraleDelta: 3, politicalRiskDelta: 1, grainDeltaJin: 300 },
        '周振华很体谅基层干部的难处与前些年的余悸，郑重收下了盖着红旗大队公章的匿名病户汇总表和实盘仓账，次日一早便连夜赶回县里向书记汇报，顺利替红旗大队核减了一截今冬沉重的征购余粮指标。',
      ],
    ],
  }),

  // ==================== A14: (1962, 'spring', 1) 雨水 [daily] ====================
  buildV10Event({
    id: 'v10_a14_new_hearth_rice_wine',
    year: 1962,
    season: 'spring',
    step: 1,
    category: 'daily',
    venue: 'meal_meeting',
    timeOfDay: 'dusk',
    speakerName: '潘寿山',
    speakerRole: '第三生产队队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    title: '泥灶烟火与潘寿山的那碗浑米酒',
    body: [
      '1962年2月雨水时节，前些日子散食堂的余韵还没退去，村里各屋陆续自己架锅重垒泥灶。二月中旬刚传下基本核算单位下放的新文风，虽离惊蛰正式办理退赔划界尚有十余天，各队已经按自愿退伙的老规矩先把菜园小种子拆袋分到户。',
      '黄昏细雨绵绵，村头泥瓦屋檐下升起成片带着松柴甜味的白烟。向来脾气最倔的三队队长潘寿山趁雨歇拎着半小坛自家早年存下的陈米酒，红着眼圈拦住正巡查各户锅灶的莫有成，硬要请支书进屋喝口暖肚。',
    ],
    dialogueBeats: [
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'happy',
        text: '有成！你快进屋蹲火边烘烘蓑衣！俺老婆子昨晚刚用三块青砖把旧铁锅重新垒回灶膛上，今早熬了一锅冒热气的番薯稀饭，连屋梁上的蜘蛛网都熏得暖和起来了！来，喝半碗俺压箱底的浑米酒！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '哈哈，老潘你这口宝贝陈米酒三年饥荒都没舍得动一滴，今天倒舍得搬出来了？我看各家门前都堆起柴垛、领了瓜菜籽，这村里头一回有了过日子的烟火响动！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '（拎着一兜菜籽走进门檐）支书，各队领回的丝瓜、茄子、苦麦菜籽全发妥了！就是东巷头两户孤老手脚抖，还不会和灰泥垒灶膛，我跟几个姐妹等会儿带泥刀过去搭把手！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '灶火升起来是好兆头，可退赔农具、划定自留地埂界这些细活咱们千万别急在一夜乱分——先叫月珍和老覃叔把各队旧火印台账对清楚，等惊蛰正式开大会逐队核签！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'happy',
        text: '福生放心！俺三队等得起那十几天规矩，今儿就是高兴——有口自家锅灶热腾腾炖着菜叶，往后哪怕再苦再累，腰杆子也能稳稳当当直起来！干碗！',
      },
    ],
    choices: [
      [
        '陪老潘喝半碗浑米酒暖身，顺道带人帮缺劳力户垒好土灶并分好菜籽',
        '高兴接过粗瓷碗陪潘寿山抿了两口米酒，随后拉上梁福生和莫秀英去帮孤寡老人和缺劳力户和泥砌灶膛、送去菜籽。',
        { trustDelta: 4, moraleDelta: 5, fatigueDelta: -3 },
        '雨水黄昏里，孤寡老人的破泥瓦屋顶也终于冒出了久违的袅袅白烟。潘寿山拎着泥刀、糊得满手草灰泥帮着砌完最后一口灶膛，忙到天擦黑收工回屋时，嘴角竟难得哼起了好多年没听过的桂北山歌调子。',
      ],
      [
        '谢过好意浅尝一口，借热乎劲召集四位队长把惊蛰退赔划界筹备单先对一遍',
        '浅抿一口浑米酒表了心意，趁着大伙儿心情松快，把四个队长拉到火边提前商量好惊蛰正式大会退赔清册的核对法子，免得到时扯皮。',
        { trustDelta: 3, moraleDelta: 3, auditRiskDelta: -3 },
        '一盏粗茶半碗陈米酒下肚，平日里最容易拌嘴的四位生产队长难得心平气和地围着火塘，把惊蛰正式大会上各队旧农具火印认领和自留地肥瘦搭配的初步规矩定了个七七八八，为十几天后的正会省去了好一场争执。',
      ],
    ],
  }),

  // ==================== A15: (1963, 'winter', 1) 小雪 [politics] ====================
  buildV10Event({
    id: 'v10_a15_leifeng_comics_wufan',
    year: 1963,
    season: 'winter',
    step: 1,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '覃国兴',
    speakerRole: '红旗大队农技试验组长',
    portrait: '/assets/portraits/qin_guoxing.png',
    title: '小雪夜糊纸窗、旧画报与城里“五反”风声',
    body: [
      '1963年小雪夜，桂北山寒水冷。十八岁的阿禾已经告别孩童模样，和青年农技骨干覃国兴拎着浆糊桶，趁黑帮几位独居五保老人糊好漏风的后窗。忙完活蹲在社部火炉边烤手时，阿禾从怀里摸出一本卷了边角的旧连环画——那是今春三四月间全国学雷锋热潮里从县城换来的画页。',
      '正翻着旧画报，几人说起刚从公社听来的新风声：城里机关和供销部门今年也在搞“五反”，查贪污盗窃和投机倒把，农村里也在提整顿社风与清理账目，听得大家既有几分敬佩又添了几分警醒。',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队饲养与农技骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '国兴哥，五保刘阿婆屋后那扇窗糊了三层厚报纸，今晚风再大也吹不进霜气咯！我顺便把今年四月从镇上攒下的这本学雷锋旧画报翻出来大伙儿轮着看，里头画他半夜补鞋、护公物，真带劲！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'happy',
        text: '（眯眼凑近灯花看画）小阿禾去年还是放牛娃，今年都会拎浆糊桶帮五保户修门窗了！做好事不图虚名、把集体牛棚和孤老照顾实诚，比光喊口号强一百倍。',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'normal',
        text: '支书，我昨儿去镇上买农药，听人议论县城机关、供销社这几个月也在紧锣密鼓搞“五反”，查的是贪占公款、投机倒把。有人还猜，这阵风开春会不会也刮进村里查咱们生产队账本？',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '城里机关的“五反”跟咱们农村社教清理账、仓、财、工分虽说两码事，可道理是一条：手脚干净、一分钱不乱摸、一粒谷不乱拿，上面怎么查心里都不慌！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '秀英抓到根上了！学雷锋不是摆在橱窗里让人夸的，是像今晚替五保老人糊纸窗、把每一张工分票贴实名这样干出来。至于外头整风反贪的风声，咱干部先把自家的账匣、谷仓摆得清清白白，比打听十句风声都管用。',
      },
    ],
    choices: [
      [
        '号召团员青年结对包干照顾五保老人过冬，顺带自查各队零星收支小账',
        '由覃国兴、阿禾带着青年团员分片帮五保户备齐冬柴补好门窗，同时请老会计帮各生产队把年内零星修补、废品换款小单据提前晒账核清。',
        { trustDelta: 4, moraleDelta: 4, auditRiskDelta: -3, fatigueDelta: 1 },
        '小雪夜的暖心善举很快在村巷里传开，五保老人屋檐下齐刷刷堆起了劈好的干松柴。各生产队也把年内修补农具、废品换款的小纸单据逐一抄上大队公示黑板，原本外头传来的风言风语顿时在清白实账前没了市场。',
      ],
      [
        '把雷锋旧画报借给夜校扫盲班传阅，让青年边看图边练认字、晚睡歇足精神',
        '珍惜这本翻卷边的旧画报，交给扫盲夜校轮流传看兼做认字教材，糊完窗户后早早催阿禾和青年们回屋歇息保重身子。',
        { literacyDelta: 2, moraleDelta: 3, fatigueDelta: -3, trustDelta: 2 },
        '这本卷边的旧连环画立刻成了扫盲夜校里最抢手的活教材，原本怕枯燥打瞌睡的青年姑娘小伙挤在煤油灯下，指着画页里的短句念得有滋有味。夜里大家早早歇足了精神，山谷风冷，屋里人心里却热乎乎的。',
      ],
    ],
  }),

  // ==================== A16: (1964, 'spring', 3) 春分 [daily] ====================
  buildV10Event({
    id: 'v10_a16_chunfen_folksong_plowing',
    year: 1964,
    season: 'spring',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '莫秀英',
    speakerRole: '红旗大队妇女队长',
    portrait: '/assets/portraits/mo_xiuying.png',
    title: '春分秧田山歌与少年扶犁',
    body: [
      '1964年3月春分，桂北河谷暖风吹绿了田埂，河滩秧田里正忙着施足基肥、匀播抢育早稻秧苗。高坡旱田还没到大规模插秧的谷雨时节，低谷一队却已经把几块水田灌水泡软，准备让十九岁的青年阿禾头一回独立扶着木犁下水田学驾老水牛耙地。',
      '田埂上，妇女队长莫秀英正带姐妹们扎齐谷种秧把，二队队长陆桂兰递过一捆麻绳，顺嘴哼起两句桂北干活调子；对面泥田里的男社员听见立刻接上了腔，清亮的山歌惊飞了一群白鹭。',
    ],
    dialogueBeats: [
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'happy',
        text: '（递过一束泡发均匀的谷种秧把，清亮开口）“春分雨水润泥香咧，姐妹扎把下河湾——那厢扶犁的愣后生哟，犁沟莫要歪过山！”',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'happy',
        text: '咯咯咯！秀英姐这一嗓子山歌把全河湾的鸟都叫醒咯！快看阿禾那小子，往年只骑在牛背上吹竹笛，今天头一回手抓木犁把下水田，腿肚子紧得像木桩子！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队饲养与农机骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'shocked',
        text: '哎呀别笑话我！水田烂泥没到膝盖弯，老黑牛一迈步我就觉得犁头往右偏，福生叔您快教教我左手该压多少斤力！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'happy',
        text: '“右肘别死拧，眼盯前头牛屁股沟，犁尖贴着硬泥底轻滑过去！”当年我十九岁学扶犁时也踩摔过两回泥巴！好在咱先在低谷秧田练手，高坡三队那些干田还得等春雨透了才好动。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'happy',
        text: '（挽起裤脚踏下水田搭一把手）唱得好、扶得稳！春分育秧讲的是泥平水浅、匀撒细护，不像高坡瞎抢时节。你们山歌接着对、阿禾犁沟接着稳，今年早稻准保苗齐苗壮！',
      },
    ],
    choices: [
      [
        '陪阿禾多走两趟直犁沟打牢基本功，顺手和女社员赛两支春分山歌鼓劲',
        '莫有成和梁福生下泥田手把手把着犁辕走完两圈，待阿禾掌稳劲头再放手；田埂上妇女们趁递秧把接连唱起山歌，整片河谷春气盎然。',
        { moraleDelta: 5, trustDelta: 4, fatigueDelta: -2 },
        '在老把式的喊口令和田埂山歌一问一答的拍子里，十九岁的阿禾渐渐摸准了木犁和水牛的脾气，翻出的泥浪又直又匀。春分太阳落山时，河谷低洼十来亩早稻秧床平整得就像一面映着霞光的大镜子。',
      ],
      [
        '夸过山歌热闹劲后提醒各队分清育秧节律，高田绝不跟风抢早插秧',
        '既鼓励河谷秧田唱着山歌欢喜备耕，同时叮嘱陆桂兰、潘寿山盯牢高坡湿度，按海拔分批浸种育秧，别被一队秧苗绿得早带乱节奏。',
        { trustDelta: 3, moraleDelta: 3, canalDurabilityDelta: 1 },
        '山歌笑声归笑声，各生产队长心里却都装着一本明白账：河谷育秧热火朝天，二队三队高田却沉住气把塘坎蓄足春水，没盲目跟风赶早抢插，全大队这年春耕的步点一步都没有踩乱。',
      ],
    ],
  }),

  // ==================== A17: (1964, 'autumn', 2) 白露 [politics] ====================
  buildV10Event({
    id: 'v10_a17_dazhai_visit_terraces',
    year: 1964,
    season: 'autumn',
    step: 2,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '潘寿山',
    speakerRole: '第三生产队队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    title: '学大寨参观归来与石堰坡的“自报公议”',
    body: [
      '1964年白露，广西僮族自治区到处响起“农业学大寨”的号召。公社组织各队代表去外地参观石堰梯田回来后，石潭大队支书韦尚义兴冲冲带回一整套“一年评一次标兵工分”的听闻，催着红旗大队也照着改章程。',
      '众人站上三队刚垒起一半石堰的喀斯特斜坡。三队队长潘寿山盯着碎石堆满脸狐疑，妇女队长莫秀英也当场替队里姐妹算起了白天出工、夜里照护老幼与家务的两头工分账。',
    ],
    dialogueBeats: [
      {
        speakerName: '韦尚义',
        speakerRole: '石潭大队党支部书记',
        portrait: '/assets/portraits/wei_shangyi_boast.png',
        mood: 'happy',
        text: '老莫，外头学大寨的经验可神啦！人家不记死分小段定额，全凭“标兵工分、自报公议”，听说有的地方还拉长到半年、一年才总评一回，省了多少记工扯皮功夫！',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'angry',
        text: '（一脚踩在石堰边块大青石上）拉倒吧韦支书！我问清了，人家山西大寨是从头做起、十来户几十号人天天在一块石坡干活互相摸得透，还是熬了好些年才慢慢拉长评议期的！咱们大队四百八十户、平地坡地差远了，敢一下子搞一年一评，秋天谁还记得春分谁挑石多谁偷懒？',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '水土条件也不一样。大寨是北方旱坡筑坝保土，咱桂北喀斯特石头缝底下漏水又易冲刷，修石堰当然要学人家的硬骨头；可工分计酬若学空架子，二队旱田灌水谁顶班都算不清！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '更紧要的一条！咱们姐妹白天跟男人一样下水田插秧、背石块，半夜回家还得照看娃娃、磨米缝衣，第二天早晨往往比男壮工晚进半袋烟功夫的田。要是搞大呼隆“自报公议”，谁替妇女讲清这半袋烟的家务难处？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng.png',
        mood: 'normal',
        text: '学大寨要学人家自力更生改坡治水的真劲头，不能生吞活剥！三队石堰修得好不好、活路扎不扎实，先拿小块坡田试对比、坚持半月一议或定额验收，把女社员与老弱户两头实际工情写明在评议单上！',
      },
    ],
    choices: [
      [
        '学修石堰改坡治水真功夫，评工仍按短期结清并单列妇女照护与远坡路程补贴',
        '定下“治坡学大寨硬气、记工按本村实情”两条腿走路：各队继续高质量垒石堰梯田，工分维持月结或小段定额验收，另加护幼与高坡远路脚力折算。',
        { trustDelta: 4, moraleDelta: 4, canalDurabilityDelta: 2, politicalRiskDelta: 1 },
        '潘寿山听完把扁担往石头上一顿大笑出声，妇女队长莫秀英也当场点头叫好。三队社员照着大寨“先打牢石堰基础再垫厚熟土”的扎实法子苦干半个月，白露过后再也不用担心大雨把坡泥冲进河沟了。',
      ],
      [
        '只在三队石堰工程队试行半月“自报公议”，其余日常农活仍守小段定额',
        '折中回应公社学大寨风声，圈出三队修石堰一班青壮做短期试验，半月一评当场亮分、由群众互验石方质量，其余田间照旧定额记工。',
        { trustDelta: 2, moraleDelta: 2, politicalRiskDelta: -1, fatigueDelta: 2 },
        '半个月试评时大伙儿当着面验完垒石严实度，虽为了几个工分红了两次脸却也评得服服气气。公社检查组下来调研时，既看见了石堰试验记录，全大队社员也没挨盲目照搬“一年一评”大呼隆的亏。',
      ],
    ],
  }),

  // ==================== A18: (1965, 'winter', 1) 小雪 [politics] ====================
  buildV10Event({
    id: 'v10_a18_zhuang_rename_four_cleanups',
    year: 1965,
    season: 'winter',
    step: 1,
    category: 'politics',
    venue: 'evening_committee',
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    title: '新报头“广西壮族自治区”与四清风声',
    body: [
      '1965年小雪，公社党委书记陆明德揣着一叠墨香尚存的《广西日报》急匆匆走进红旗大队部。打上个月十月十二日国务院批复起，自治区已正式把“僮族”改称“壮族”，报头红字赫然印着“广西壮族自治区”，可桌上用的大队收发旧木戳刻的还是老字号。',
      '刚换过眼神，众人话题很快沉到了眼前——年初发过《二十三条》，去年以来邻公社早就掀起面上“四清”运动。最近传出邻公社有工作队进村先一把扣走全部账本、甚至“关起门来让老干部交代问题”，老会计覃德全和保管员黄月珍把一摞账册抱到桌上，气氛顿时绷紧。',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'normal',
        text: '老莫，你看新报纸报头——从十月十二日起全区正式改称“广西壮族自治区”了！咱公社跟大队的旧木印戳也得抽空重刻换掉，在过渡期旧票证上暂先并存着，可千万别弄错称呼。',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'sad',
        text: '（把七本账册工整摆上桌）陆书记，名称改得顺耳，可大伙儿心里悬着另一件事……听说邻近公社前些天来了“四清”工作队，进门先把老会计和队长的账本全锁走，还把人关在队部写交代！是不是交了账本就先矮三分、先被当贪污分子看？',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'angry',
        text: '（拍着一沓双联入库单）我们粮仓几百张种谷出纳票都在这儿，哪怕去年借给二队那三百斤谷种没及时过磅，也有双方画押的借据摆着！查清实账、补齐手续我们一百个愿意，可不能拿“乱关人交代”当政策！',
      },
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'normal',
        text: '《二十三条》明文讲究清政治、清经济、清组织、清思想，团结百分之九十五以上的干部和群众，从来没有发过“进村就关人逼供”的条文！个别地方执行过火那是基层走样。你们只要账实清楚，怕什么？',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '那敢情好！今儿趁着陆书记在座，咱们先自己关起门把红旗大队七本账、铁皮钱匣和历年票根对照一遍，漏过秤的补过秤、少签字的当场补齐，亮亮堂堂迎检查！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_stern.png',
        mood: 'normal',
        text: '新印信马上登记刻换，旧票据封存立档；至于大四清前哨自查，红旗大队坚持“核实票据不冤枉一个好人、不放过一笔糊涂账”，先让社员代表大会推选几名清白贫农老农旁听对账！',
      },
    ],
    choices: [
      [
        '当众在晒坪摊开七本账和种谷借据请社员代表旁听复核，并办新木戳换印登记',
        '请陆明德见证，由覃德全、黄月珍和罗安和把当年未及复磅的几笔种谷借单逐笔当众过秤补票，同时出资六元重刻“广西壮族自治区”新印戳。',
        { cashDeltaYuan: -6, trustDelta: 5, moraleDelta: 3, auditRiskDelta: -5, politicalRiskDelta: -2 },
        '在几名贫农代表的当场注视下，那几张原本让大伙儿捏一把冷汗的旧种谷借单半晌便复秤核清、补齐了双方手印。陆明德看着清清爽爽的七本大账，临迈出大队门坎时忍不住冲莫有成默默竖了根大拇指。',
      ],
      [
        '先在支委会内部逐页自查现金账与仓账错漏，新旧印戳过渡期内暂用红墨备注更正',
        '为免社员听见风声恐慌，先在大队部由账粮钱三摊干部闭门逐页排查往年零星白条和漏签单据，旧木戳暂用红笔手改字样留档待换。',
        { trustDelta: 2, moraleDelta: 1, auditRiskDelta: -3, politicalRiskDelta: 0 },
        '账粮钱三摊老伙计点着煤油灯关门查了整整两宿，把前两年零星几张经手人漏签字的修车、买煤油小收据全数找回补齐了签名手续，新旧印信过渡也写清了红字备注，大伙儿悬在嗓子眼的心终于落回半截。',
      ],
    ],
  }),

  // ==================== A19: (1971, 'spring', 3) 春分 [daily] ====================
  buildV10Event({
    id: 'v10_a19_tractor_nozzle_buffalo',
    year: 1971,
    season: 'spring',
    step: 3,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '阿禾',
    speakerRole: '红旗大队农机与牛棚骨干',
    portrait: '/assets/portraits/ahe_youth.png',
    title: '春分拆修喷油嘴与牛棚喂料单',
    body: [
      '1971年春分细雨绵绵，村头修配小屋的木板桌上铺开了一大块沾满柴油渍的旧麻布。听闻区里灵山那边已经办起农机巡回检修服务，县农机站派来巡回指导的技术员正借着借调过来试点的手扶拖拉机，手把手教二十六岁的阿禾拆洗喷油嘴和登记零件簿。',
      '可门口路过的大队长梁福生却拧着眉头往牛棚那边指——春耕水田急着翻耕，眼前这台试机铁牛油路堵了还没配齐垫片，牛棚里那批老水牛可是一顿干草都不能断！',
    ],
    dialogueBeats: [
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机与牛棚骨干',
        portrait: '/assets/portraits/ahe_youth.png',
        mood: 'happy',
        text: '（拿着沾油的棉纱擦拭小铜零件）国兴哥、师傅您瞧，这手扶拖拉机柴油泵喷油嘴堵塞，原来只要拧松三颗定位螺丝、拿细铜丝蘸煤油掏通就能恢复雾化！可那只橡胶密封圈老化裂了，零件登记簿上写着县站下周才带备件来。',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '好样的阿禾！灵山那边的报道也讲，农机光靠买不行，全靠村里自己出懂拆会修的徒弟！等你摸熟了柴油机脾气，往后咱们红旗大队自己买了手扶拖拉机，也不用干瞪眼趴窝在田坎上！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'angry',
        text: '嗨，你们两个小伙子别光围着铁疙瘩兴奋得忘了本！今天才春分，拖拉机垫片没到还得趴窝四五天，可一队、二队水田下周就要开犁！你们谁要是忘了给牛棚拌草料、一堂检修课顶得了一个老牛把式吗？',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'normal',
        text: '福生叔这话算说到骨子里了！拖拉机跑得快是真，可山路坡陡、零件难等也是真。咱红旗山谷现阶段还得“铁牛水牛一条心”——机器坏了牛能顶上，切不能顾着摸扳手冷落了牛槽！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '两头抓才稳当！阿禾记牢零件登记簿、把油嘴清洗和密封换件的笔记写清楚，白天照样按排班把健牛照顾得油光水滑。等修配间备齐易损垫片、培训出一套熟练手，春耕就能两不误！',
      },
    ],
    choices: [
      [
        '拨钱买齐备用油嘴垫片建起农机零件台账，同时定死“机停牛顶、牛料足额”排班',
        '花上十五块钱随县巡回师傅多订一批常用油嘴垫片和细滤网立好台账，并明文规定阿禾上午侍弄牛棚、午后专心跟师傅学拆修，不偏废一头。',
        { cashDeltaYuan: -15, trustDelta: 4, moraleDelta: 4, literacyDelta: 1, fatigueDelta: 1 },
        '阿禾把喷油嘴结构和常见故障工整抄在硬壳笔记本上，又赶回牛棚把八十头水牛喂得膘肥体壮。四天后备用胶垫片随着县站班车送到，他独自拧紧油嘴一次拉响柴油机，连一向挑剔的梁福生都笑眯眯竖起大拇指。',
      ],
      [
        '先由老牛把式包干牛棚春耕调配，给阿禾放三天脱产专心跟师傅吃透拆修手艺',
        '难得县巡回检修师傅下村一趟，安排老饲养员暂代三天牛棚喂料，让阿禾跟两名青年抓住机会跟着师傅从头拆装一遍柴油机。',
        { trustDelta: 3, moraleDelta: 3, fatigueDelta: -1 },
        '三天脱产苦学下来，阿禾跟着县巡回检修师傅把喷油嘴清洗、皮带松紧调节、空滤保养摸了个门儿清，笔记记了满满十页纸；牛棚那边在老牛把式精心照料下，也照旧稳稳当当开犁下了水田。',
      ],
    ],
  }),

  // ==================== A20: (1971, 'autumn', 1) 处暑 [daily] ====================
  buildV10Event({
    id: 'v10_a20_osmanthus_barefoot_night_call',
    year: 1971,
    season: 'autumn',
    step: 1,
    category: 'daily',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '梁春莲',
    speakerRole: '红旗大队卫生室负责人（赤脚医生）',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    title: '八月桂花夜与山路背药箱的赤脚医生',
    body: [
      '1971年处暑刚过，桂北山坳里满树早桂悄然吐蕊，甜香顺着夜风飘进村庄。半夜三更刚过，大队卫生室的门板就被三队一名喘着粗气的汉子拍响——山坳深处一户产妇突发高热寒战，家里老人急得直想灌两碗生草药汤。',
      '三十九岁的赤脚医生梁春莲抓起磨得发亮的木药箱和手电筒就往门外冲。这两年自治区推动农村合作医疗忽冷忽热、各处起伏不定，村里药箱里的西药片和记账本都紧巴巴的，可人命关天，莫有成和莫秀英立刻提着马灯跟着摸黑往三队山路跑去。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'normal',
        text: '（在门坎上边扣紧木药箱铁扣边急喊）千万别乱喂来历不明的生草药！高热产褥风不是普通伤风，我先带听诊器、退热针和清热草药上山稳住体温——要是半夜还没退烧，家属愿不愿意我立刻开单转送公社卫生院？',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '（提着马灯照亮碎石山路）这户人家男人在外头修水库，家里老婆婆怕花大钱一直扛着不敢送公社！好在咱们大队合作医疗还撑着没散摊，药费怎么记账、担架谁来抬，今晚咱们得给人家兜个底！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '早两年周边有些大队办合作医疗一窝蜂挂牌、没半年缺药少钱就垮了摊子；幸亏咱春莲丫头一分一厘按药方记账本，土药草配西药省着花，才撑住这口救命药箱！',
      },
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'happy',
        text: '（天微亮走下山坡，袖口沾满露水与泥点）呼……烧退下来了！幸亏退热针打得及时，又熬了自采的金银花和鱼腥草汤，家属答应天亮就抬竹椅送去公社卫生院复查！刚出门，老婆婆硬往我布兜里塞了两颗染红的喜鸡蛋……',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '熬了一整宿救回一条命，这两颗鸡蛋是老人家心意，咱大队医药箱里的本子也得记清每一分出药成本。合作医疗不在牌子响不响，就在三更半夜有人敲门时，真能有把药箱背得出门、救得了人的好医生！',
      },
    ],
    choices: [
      [
        '按合作医疗账本核销本次急救药品，加派两个后生抬竹椅陪送产妇去公社复查',
        '照制度在大队公益账记实补药费用，派两名壮劳力用竹滑竿一路护送产妇去公社卫生院详查消炎，同时拨款补充卫生室常用退热药与草药架。',
        { cashDeltaYuan: -22, trustDelta: 5, moraleDelta: 4, fatigueDelta: 2 },
        '产妇抬到公社卫生院消炎住了两天便平安出了院，母子安康。全村社员亲眼见着梁春莲半夜冒露水跑山路救命、大队还按章兜底转诊，年底大伙儿凑合作医疗互助费和采草药工分时格外齐心。',
      ],
      [
        '褒奖梁春莲夜出诊辛劳，记下她自采常用土方草药的本领替卫生室省开支',
        '按章登记好昨夜消耗药物和转诊记录，鼓励梁春莲趁八月秋凉带两个识字姑娘上山采晒金银花、黄柏和车前草备用，减轻卫生室现金压力。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: -1 },
        '几天后，梁春莲带着卫生室几个识字姑娘趁着八月桂花清香上山采回了几大竹匾金银花、黄柏和车前草，整整齐齐晾晒在卫生室院坪里。既替村里省下宝贵药费，往后夜里背箱出诊的底气也越发足了。',
      ],
    ],
  }),

  // ==================== A21: (1972, 'summer', 4) 小暑 [politics] ====================
  buildV10Event({
    id: 'v10_a21_nixon_old_paper_fertilizer',
    year: 1972,
    season: 'summer',
    step: 4,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '罗安和',
    speakerRole: '红旗大队出纳员',
    portrait: '/assets/portraits/luo_anhe.png',
    title: '重读春天旧报与供销社的化肥订货单',
    body: [
      '1972年7月小暑，蝉鸣震耳。公社供销代销点阴凉的青石台阶上，青年骨干覃国兴和知青陈文静正帮着大伙儿翻看一份压在旧报摞底下的二月底《人民日报》——上头印着美国总统尼克松二月访华与《上海公报》的新闻。',
      '正值夏季双抢缺肥节骨眼，晒坪边几个汗流浃背的壮汉凑过来打听，猜着外事破了冰、大洋彼岸的化肥厂机器是不是很快就能顺水运进广西供销社、让尿素价钱降一降；管现款和订货单的罗安和苦笑一声，翻开了手里那本干巴巴的采购薄。',
    ],
    dialogueBeats: [
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '文静你看这张二月二十八号压箱底的旧报！尼克松访华、公报都发了好几个月了，昨儿公社高音喇叭也照旧在念国际形势。大伙儿都问呢：是不是外事松动了，咱供销社很快就能多来几吨进口尿素、化肥也能便宜点？',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'happy',
        text: '要是真能多来两吨碳铵尿素，今年晚稻追肥就不用光指望满山铲青草沤肥啦！听说城里工人干活都比前两年松活些了呢！',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '（敲了敲手里的供销社调拨单）你们呐，新闻当菜吃可填不饱肚皮！国家发了一份公报离正式建交还隔着山海呢，我前天刚去镇上供销社核过夏收农资单——化肥订货单上压根还没加一斤！该排队的批条照样得排队！',
      },
      {
        speakerName: '陈文静',
        speakerRole: '下乡知识青年',
        portrait: '/assets/portraits/chen_zhiqing.png',
        mood: 'normal',
        text: '安和叔说得实在。这几个月公社“批林整风”学习会一场没少开，外头风向虽有微澜，可农村田地里的一颗化肥、一尺布票还得按老老实实的计划指标算。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '报纸长见识可以，千万别把远方外交大新闻当成咱仓库里的化肥单！眼下小暑双抢紧要关头，供销社指望不上的那半截肥分，还得靠各队照旧多积猪栏粪、割绿肥压青！',
      },
    ],
    choices: [
      [
        '按实情向社员交底不盲等化肥，趁小暑组织半劳力进山割青压肥补晚稻底肥',
        '让罗安和亮明供销社实际订货单打消空等念头，趁晴天安排各队老少割野草、捞河塘泥堆沤绿肥，实打实补足晚稻追肥缺口。',
        { trustDelta: 4, moraleDelta: 3, fatigueDelta: 2, politicalRiskDelta: -1 },
        '社员们听出纳亮明订货单实底后，不再傻等天上掉进口尿素，老老实实挑着竹箕、拎着镰刀钻进山坳割青草、捞河塘肥泥堆沤绿肥。小暑双抢收尾时，大队晚稻秧苗照旧长得油绿敦实、根系扎得极深。',
      ],
      [
        '托罗安和先拿现金去镇上把现存那批磷肥和石灰指标落袋为安，再议农家肥',
        '不等虚无缥缈的后期外援指标，趁镇供销社还有点剩余过磷酸钙和生石灰，先花钱买回仓库稳住低产田底肥。',
        { cashDeltaYuan: -30, trustDelta: 3, moraleDelta: 3 },
        '三十块钱现款买回来的过磷酸钙和生石灰没耽误功夫，当天下午便及时撒进了二队三队的冷浸酸泥田里。虽说比不上进口尿素来劲那么猛，可秋前禾苗分蘖却比往年明显壮了一圈，老把式们点头称是。',
      ],
    ],
  }),

  // ==================== A22: (1974, 'winter', 2) 大雪 [daily] ====================
  buildV10Event({
    id: 'v10_a22_winter_school_canal_math',
    year: 1974,
    season: 'winter',
    step: 2,
    category: 'daily',
    venue: 'evening_committee',
    speakerName: '陈文静',
    speakerRole: '红旗农中教员（下乡知青）',
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    title: '村校冬班的水尺算术与实测收据',
    body: [
      '1974年大雪，寒风贴着村小砖墙呼啸而过，可挂着“红旗农中冬班”木牌的土砖教室里却传出朗朗的念算术声。二十六岁的陈文静已经在红旗村扎下根来，这几年跟着老会计和农技组长跑遍全村田埂，如今正站在黑板前教十六七岁的农村少年怎么用竹竿、水尺算水渠坡降。',
      '课桌上是刚抄好的简易收据格式与亩产换算例题。窗外正巧路过已成农机老师傅的阿禾和老会计覃德全，两人扒在木窗框外听得连连点头，却也在黑板公式前叮嘱起一句实在话。',
    ],
    dialogueBeats: [
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'happy',
        text: '同学们把水尺和竹竿画到草纸上！记住咱们上回沿二队干渠实地量的数：每推进一百米，渠底要降零点零八米，水才流得畅、不倒灌！再拿长乘宽除以六百六十六点七平方，才能算出到底合几亩几分地！',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'happy',
        text: '陈老师这堂农技算术课顶大用！以前各队修土渠全凭老把式眯着一只眼打水平，常常挖半截水才发现流不过那道坎；如今娃儿们会画坡度比、会复核实测亩产，往后再也不会挨“估数”的骗！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（倚着门框插了一句）陈老师教得细，不过也要顺便提醒娃们：草纸上算出了水坡度、写出了亩产数，不等于水渠里的泥石已经清通、水闸已经放水！算术本得带到真田埂上去量才算真本事！',
      },
      {
        speakerName: '覃德全',
        speakerRole: '红旗大队主管会计',
        portrait: '/assets/portraits/qin_dequan.png',
        mood: 'happy',
        text: '说得好！我还叫文静在黑板末行加了一堂“学开两联收据与大写数字”——去年外村有个年轻记工员分不清“叁”和“伍”，差点闹大笑话。咱们山里娃头一回能把账本和水利算到一处去！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '（往炭火盆添了把锯末）大雪天让娃们在冬班学开收据、算坡度，明年开春修干渠、办机耕站咱们就有一茬接班的明白人！教具草纸不够了尽管找安和批条子！',
      },
    ],
    choices: [
      [
        '拨钱添置测水竹尺、木三角架和算术收据簿，带学生去干渠实地量一次',
        '花十块钱请木匠打两套简易水平木三角架与刻度竹尺，让陈文静和覃国兴带着农中冬班学生实地重测一遍二队干渠坡降并整理入账。',
        { cashDeltaYuan: -10, literacyDelta: 2, canalDurabilityDelta: 3, trustDelta: 4, moraleDelta: 4 },
        '第二天清早，十几个背着木三角架和竹尺的农中少年跟着陈文静沿着寒风里的干渠一路测过去，当真查出三处暗淤泥高坡并记进了冬修单。路过的老少社员驻足围观，直夸“山沟村小念出了真状元”。',
      ],
      [
        '把农中优秀生编成各队小记工助手，随老会计和保管员实战核一季盘仓账',
        '不用另花现钱，直接把算术过关的几名大孩子分配给覃德全和四个生产队记工员当帮手，一边开收据一边对照红木算盘练实务。',
        { literacyDelta: 2, auditRiskDelta: -4, trustDelta: 3, moraleDelta: 3 },
        '老会计身边顿时多了几个算账麻利、书写工整的年轻帮手，大写“壹贰叁肆”和谷物折干小数点半点不错。大队那年冬末年终盘点核账的速度比往年足足快了两天，四张复核桌前干干净净。',
      ],
    ],
  }),

  // ==================== A23: (1976, 'spring', 0) 立春 [politics] ====================
  buildV10Event({
    id: 'v10_a23_zhou_mourning_paper_flowers',
    year: 1976,
    season: 'spring',
    step: 0,
    category: 'politics',
    venue: 'field_meeting',
    speakerName: '陈文静',
    speakerRole: '红旗农中教员（下乡知青）',
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    title: '寒春白纸花与报纸版面的反差',
    body: [
      '1976年2月立春，山风冷得刺骨。上个月一月八日周恩来总理逝世的噩耗传遍全国以来，山谷里气氛一直沉甸甸的。村里人翻看一月九日那张《广西日报》，头版印着沉痛的讣告黑框，可另几版却依然登着喜气洋洋的生产报道——那股说不出的别扭劲堵在每个人胸口。',
      '清早河滩风口屋檐底下，陈文静、莫秀英和几位老人悄悄裁开几张白麻纸，默默折着一朵朵素白纸花、自发在袖口缝起一截黑布条；一旁大队长梁福生却望着还没清理的水闸皱眉，生怕有人拿“耽误立春农事”说事。',
    ],
    dialogueBeats: [
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '（指尖轻轻抚平白纸花瓣）你们看一月九日那张《广西日报》……头版黑框印着周总理逝世讣告，翻过去别版还排着敲锣打鼓欢庆的版面，看得人心里发堵、眼睛酸。',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'sad',
        text: '上面又没下文件说不许心里难受！咱农村人不会写悼词，女社员们自己凑了两张白麻纸折几朵小白花、缝截黑纱布戴在臂弯上，权当替恩人送一程。',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'sad',
        text: '（磕掉半锅熄了的旱烟，垂头低声说）六〇年大荒最苦那会儿，多少干部替老百姓冒死写信求调返销粮……周总理走得早咯，这春风吹在脸上怎么冷得跟腊月一样。',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '唉……大伙儿心里有数。可外面风向复杂得很，公社前几天电话里口风支支吾吾只说“抓好当前排工、不要搞大规模串连停工”。咱们要是大张旗鼓停工摆灵堂，万一有人抓把柄说是借机消极怠工怎么办？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'sad',
        text: '不搭台、不喧哗、也不阻拦社员自备黑纱白花！大伙儿戴着黑纱照常去河滩修好水闸蓄春水、清净干活，把那朵小白花插在屋檐下或渠碑石缝里——守住庄稼人的良心，也守住立春的农时。',
      },
    ],
    choices: [
      [
        '默许社员自备黑纱白花寄托哀思，众人默默清淤蓄水、把白花敬在老水闸石碑前',
        '不搞停工集会免留政治把柄，尊重每位社员自己戴黑纱或折白花的心意；大伙儿话很少，却把立春水闸修清理得比哪年都稳妥整齐。',
        { trustDelta: 5, moraleDelta: 3, canalDurabilityDelta: 2, politicalRiskDelta: 1 },
        '整个立春清晨山谷里静得出奇，没人高声喧哗喊号子，只有铁锹刮过渠道青石的嚓嚓声。河滩老水闸石碑缝里静静插着一排被风轻轻吹动的素白纸花，全村老少噙着泪埋头干活，立春农事一点没误。',
      ],
      [
        '提醒干部带头按点收工后才在各自院里悼念，白天出工切勿聚堆落人口实',
        '顾及公社复杂的政治风声，嘱咐队干部白天照常督工不扎堆议论报纸版面，待傍晚收工各自回屋点盏灯默默追念。',
        { trustDelta: 2, moraleDelta: 1, politicalRiskDelta: -1 },
        '大伙儿听懂了支书压在话底下的苦衷与护村心思，白天沉默着修完了河滩水闸、蓄稳了春水，直到黄昏薄雾降临收工回家，好些泥瓦屋檐门楣下才悄然挂起了几朵随风轻摇的素白小纸花。',
      ],
    ],
  }),

  // ==================== A24: (1976, 'spring', 2) 惊蛰 [politics] ====================
  buildV10Event({
    id: 'v10_a24_spring_criticism_vs_seedlings',
    year: 1976,
    season: 'spring',
    step: 2,
    category: 'politics',
    venue: 'evening_committee',
    speakerName: '陆明德',
    speakerRole: '红旗人民公社党委书记',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    title: '批判栏旁的排工簿与倒春寒护秧',
    body: [
      '1976年3月惊蛰，天公偏偏作美不成，冷雨夹着倒春寒一阵阵往桂北山谷倒灌，二队、一队刚刚催芽落谷的早稻秧田冻得发颤。大队部墙外新糊上了公社催办的“反击右倾翻案风”大批判栏，而木桌正中却摊着一本湿透了角的春耕排工簿。',
      '公社党委书记陆明德冒雨赶来催大队交批判“唯生产力论”的发言稿和学习点名表；大队长梁福生与两位生产队长却急得直拍大腿——夜会点名写批判稿抽人、白天护秧防寒抢水又缺劳力，两本账怎么都凑不匀人手！',
    ],
    dialogueBeats: [
      {
        speakerName: '陆明德',
        speakerRole: '红旗人民公社党委书记',
        portrait: '/assets/portraits/lu_mingde_stern.png',
        mood: 'angry',
        text: '老莫！你看昨日《广西日报》和自治区报刊，哪一篇不是把春耕抗旱和“反击右倾翻案风”并排登在头版？公社点名要各队出批判专栏、今晚还要抽骨干写批“唯生产力论”材料，你们红旗大队黑板报怎么还空着半边？',
      },
      {
        speakerName: '韦树根',
        speakerRole: '第一生产队队长',
        portrait: '/assets/portraits/wei_shugen.png',
        mood: 'angry',
        text: '陆书记，您出大门摸摸风凉得有多刺骨！今早一队早稻秧田水上都结了薄冷雾，不赶紧安排劳力深夜灌“拦腰温水”护秧、盖草帘防倒春寒，要是秧苗全烂在泥里，拿黑板报贴的批判稿插田吗？',
      },
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'sad',
        text: '二队老少全去拦春旱补水沟了，连识字记工员都下了田。白天干一天湿冷泥活，晚上政治学习还要死盯点名写长文章，社员眼皮都睁不开了！',
      },
      {
        speakerName: '梁福生',
        speakerRole: '红旗大队大队长',
        portrait: '/assets/portraits/liang_fusheng.png',
        mood: 'normal',
        text: '（把排工簿往桌边一挪）政治大批判要摆样子交差，保春耕护秧是真吃饭！陆书记，咱们能不能把写专栏的任务交由农中识字青年轮班趁雨天凑齐交卷，壮劳力白天黑夜全腾出来守秧田防倒春寒？',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '就按“抓革命、促春耕”老办法排班：宣传栏由支委和农中骨干在工余轮值出齐两版报、绝不缺席点名；所有农田青壮一律照排工簿紧盯倒春寒护秧灌水，绝不许用夜间漫长空会拖垮春耕人手！',
      },
    ],
    choices: [
      [
        '用骨干雨隙代笔出齐黑板报应卯，全力保住壮劳力深夜灌水盖草护秧',
        '由莫有成、陈文静和覃国兴趁午休夜隙把公社要求的批判栏照报纸摘抄写工整交差，全大队劳力一丝不抽，全力抢护秧田抵御倒春寒。',
        { trustDelta: 4, moraleDelta: 4, fatigueDelta: 2, politicalRiskDelta: -1 },
        '第二天清晨，公社检查组来村转了一圈，既看见墙外字迹工整的大批判专栏，又亲眼见着全村早稻秧苗盖着厚实稻草帘嫩绿生机。陆明德默不作声站在田埂点点头，没再额外催抽大队春耕劳力。',
      ],
      [
        '干脆把夜会搬到秧田坎边开短会，讲两句报纸口径立即分散巡田守水',
        '不另外耗神写长稿，趁晚间大伙儿在田坎点起马灯巡秧田时顺口念一段当日报刊社论点完名，十分钟散会各自回班看水护秧。',
        { trustDelta: 3, moraleDelta: 2, fatigueDelta: -1, politicalRiskDelta: 2 },
        '火把和玻璃马灯沿秧田坎亮成一长串，短短十分钟点完名念完当日报纸口径，社员们便就地分散沿着沟渠巡查水温。虽因批判专栏字数略少挨了句口头批评，可红旗大队三千亩春耕秧苗一棵都没受冻。',
      ],
    ],
  }),

  // ==================== A25: (1976, 'spring', 4) 清明 [politics] ====================
  buildV10Event({
    id: 'v10_a25_qingming_beijing_rumors',
    year: 1976,
    season: 'spring',
    step: 4,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '陈文静',
    speakerRole: '红旗农中教员（下乡知青）',
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    title: '清明夜半的邮信与京城花圈风声',
    body: [
      '1976年4月清明节过后几日，夜风静得只听见水渠微响。县运输站拉化肥回来的顺风车司机在村口歇脚喝茶，同时送来一封从北京亲友辗转寄进广西山谷的薄薄家书。',
      '煤油灯芯拨得小小的，陈文静和覃国兴把大队部木门掩紧，压低嗓子念起信里和司机听来的只言片语——说起京城清明时节广场上堆成山的小白花圈、抄满诗句的纸条，以及随后突然变得紧绷的风声。消息刚传进大山沟，大家面面相觑，谁也猜不透往后风向会刮向何方。',
    ],
    dialogueBeats: [
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'shocked',
        text: '（声音压得几乎听不见）国兴、支书……北京亲戚四月初匆匆寄出的这封信刚翻山转进咱们邮路！信里隐晦写着清明节广场上摆满了老百姓送去的白花圈和悼念诗抄，可没两天广场那边就风声骤紧、连夜清空了……',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing_activist.png',
        mood: 'shocked',
        text: '连县城跑运输的老师傅刚才歇脚喝水也悄悄跟我说，这两天县里高音喇叭口径突然绷得死紧，市面街头贴出了追查传言的大标语！这到底是怎么回事啊？',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'sad',
        text: '（赶紧起身把木窗缝拉严实）哎哟我的小姑奶奶和小伙子，这种家书和路边传闻咱自己关起门心里有数就得了，可千万别拿到晒坪茶摊上去传！现下风头摸不准，一句话说走嘴就能引来大祸！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '安和说得极对。京城隔着几千里地，邮件传到咱们桂北都隔了好多天，外头公报和本地正式说法一时半会儿也未必齐整。把那封家书仔细收妥锁好，绝不向外乱传抄、不胡乱议论猜测。',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '我明白轻重，决不给大队添乱。只是……看着那么多不认识的人连夜送花圈的心意被当成“风波”，这夜里总觉着心里沉甸甸的，不知什么时候天才能彻底放晴。',
      },
    ],
    choices: [
      [
        '收好家书守口如瓶，叮嘱知青和青年千万莫抄传闲话、安稳度过清明春插',
        '由莫有成当面劝稳陈文静与覃国兴把家书折妥锁好，提醒大伙儿管住嘴、护住自己，一心抓紧清明过后的早稻移栽。',
        { trustDelta: 4, moraleDelta: 1, politicalRiskDelta: -2 },
        '煤油灯吹熄后，桂北山谷的春夜沉沉落下来。知青们把那份牵挂藏在了心底最深处，没让半句道听途说的传闻漏出村口，稳稳当当避开了接下来几个月外面越来越紧绷的谣言追查风声。',
      ],
      [
        '让青年骨干照常读报看准公开口径，同时暗中护住收到京城来信的陈文静',
        '嘱咐覃国兴多留神公社新发风向好提前预警，若后续上级追问外地信件，由支书和大队部出面担待说明只是寻常家信问安。',
        { trustDelta: 5, moraleDelta: 2, politicalRiskDelta: 2 },
        '陈文静眼圈微红地谢过支书周全护佑，转身把薄薄信纸锁进了农中教案木箱最底层。几天后镇上果然盘查得越来越严，红旗大队知青和乡亲却因为早早守住分寸、彼此遮风挡雨而毫发无损。',
      ],
    ],
  }),

  // ==================== A26: (1976, 'autumn', 1) 处暑 [politics] ====================
  buildV10Event({
    id: 'v10_a26_tangshan_quake_relief',
    year: 1976,
    season: 'autumn',
    step: 1,
    category: 'politics',
    venue: 'meal_meeting',
    speakerName: '梁春莲',
    speakerRole: '红旗大队赤脚医生',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    title: '唐山震讯后的晒坪捐粮与交运收据',
    body: [
      '1976年8月处暑，秋阳还带着烤人的暑气。七月二十八日唐山大地震的惨讯传来半个多月，这几天《人民日报》刚报道了咱们广西也派出医疗队奔赴北方灾区救灾的消息。',
      '消息刚由收音机和大喇叭播进山谷，晒谷场里一下子聚满了好多人——老贫农黄阿满抱着一床半新棉被走过来，赤脚医生梁春莲提着包好的消炎土药包，连妇女们也拎着几升省下来的干谷，大伙儿都想凑点实实在在的口粮棉衣支持灾区。可保管员黄月珍拿着秤杆子站在竹筐前，先得替全村老小算明白口粮底线。',
    ],
    dialogueBeats: [
      {
        speakerName: '梁春莲',
        speakerRole: '红旗大队赤脚医生',
        portrait: '/assets/portraits/barefoot_doctor_lian.png',
        mood: 'sad',
        text: '报纸上刚登出来，咱们广西医务人员都组织医疗队奔唐山抢救伤员去了！人家北方老乡房子全塌在瓦砾里、天快凉了没吃没盖，咱们红旗大队虽然远在桂北山沟里，也能省出几床棉被、包点消毒药纱布寄去吧！',
      },
      {
        speakerName: '黄阿满',
        speakerRole: '红旗大队社员代表（老贫农）',
        portrait: '/assets/portraits/huang_aman.png',
        mood: 'normal',
        text: '（把干净旧棉絮捆得整整齐齐）我这把老骨头当年熬过荒年知道饿肚子、冻寒夜有多难受！我家人口少，今年早稻新米先匀出二十斤好干米、外加这床半新棉被，大伙儿凑一凑交到公社去！',
      },
      {
        speakerName: '莫秀英',
        speakerRole: '红旗大队妇女队长',
        portrait: '/assets/portraits/mo_xiuying.png',
        mood: 'normal',
        text: '各队女社员这两天夜里都在赶纳布鞋底、补旧棉衣呢！不过也要嘱咐弱劳力多口户量力而行——千万别学虚头巴脑的排场，把自己孩子冬衣口粮掏空了！',
      },
      {
        speakerName: '黄月珍',
        speakerRole: '红旗大队中心粮仓保管员',
        portrait: '/assets/portraits/huang_yuezhen.png',
        mood: 'normal',
        text: '（手拿两联登记簿）捐归捐，大队过秤和账目必须透明！第一，先核实每户留下足额秋前口粮才许登记捐出；第二，所有凑起来的谷物、棉被全交公社民政救灾站，必须拿回盖好红印的交运收据贴榜——这只能证明咱们实实在在捐出去了，切莫虚夸东西直飞进了唐山城！',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'happy',
        text: '月珍办事踏实。大家这份千里送温情的心意顶金贵！今天晒谷场现场登记过秤，全村自愿量力、弱户不强摊，下午由青年驾拖拉机或板车连同药纱布护送公社汇总转运，把交运回执当众张榜！',
      },
    ],
    choices: [
      [
        '按户留足口粮后统筹自愿捐粮捐被，大队另凑一笔救灾款连药品拿回红印收据',
        '先由黄月珍逐户核准留粮余地再登记捐助，大队从机动杂费挤出三十块钱添置新棉衣和急救药纱，统一送交公社救灾站换回交运回执张榜公示。',
        { cashDeltaYuan: -30, grainDeltaJin: -600, trustDelta: 5, moraleDelta: 5, politicalRiskDelta: -2 },
        '晒谷场上一袋袋晒透的新谷和扎得结实的棉被很快堆成小山。黄月珍仔细核清件数送至公社民政站，拿回盖着红印收讫章的两联交运回执贴在大队部墙头，全村乡亲看着单子心里热乎乎的。',
      ],
      [
        '只集聚大队公仓匀出的结余粮和社员自愿捐出的衣物棉被，弱户一粒不收',
        '体谅多口弱户过冬本来紧巴，明令弱劳力与五保户一粒米都不许出，由大队集体匀出五百斤储备余粮加上宽裕户几床富余棉被汇总送交公社。',
        { grainDeltaJin: -500, trustDelta: 4, moraleDelta: 4, politicalRiskDelta: -1 },
        '中心粮仓清点出五百斤干净标准谷，加上宽裕人家凑出来的十来床厚棉被与药包一并装车送往镇上汇总，弱劳力户没被摊派一粒米。几户多口家庭感激支书体恤，秋管出工时比平日更卖力气。',
      ],
    ],
  }),

  // ==================== A27: (1976, 'winter', 2) 大雪 [daily] ====================
  buildV10Event({
    id: 'v10_a27_winter_market_basket_eggs',
    year: 1976,
    season: 'winter',
    step: 2,
    category: 'daily',
    venue: 'field_meeting',
    speakerName: '蒙庆云',
    speakerRole: '第四生产队队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    title: '大雪圩日竹篮里试探风向的几枚鸡蛋',
    body: [
      '1976年大雪，山间寒气凛冽，却是镇上的赶圩日。自打十月份粉碎“四人帮”的喜讯传遍城乡、各地敲锣打鼓庆祝之后，憋了十来年的村口悄悄有了新动静——清晨去赶圩的路上，几户农妇竹篮子底下垫着干稻草，悄没声放进了十来枚自家攒下的土鸡蛋和几截黑皮甘蔗。',
      '大伙儿嘴上不说，心里都在打鼓。有人顺着谣传咕哝“往后集市兴许不会像前年那样挨割尾巴抓罚了吧”，三队潘寿山和出纳罗安和却坐在路边老樟树下直摇头，提醒大家白纸黑字放开圩市的区里新政策可还没影儿呢！',
    ],
    dialogueBeats: [
      {
        speakerName: '陆桂兰',
        speakerRole: '第二生产队队长',
        portrait: '/assets/portraits/lu_guilan.png',
        mood: 'normal',
        text: '庆云，你看早起去镇上的大嫂二婶，篮子盖布底下藏着鸡蛋、甘蔗和一小把红薯干呢！这十月大喜事过后，街坊邻里都在传风声，说集市上查得松动多了，去摆两斤鸡蛋换针头线脑兴许没人敢像前两年那样没收了！',
      },
      {
        speakerName: '蒙庆云',
        speakerRole: '第四生产队队长',
        portrait: '/assets/portraits/meng_qingyun.png',
        mood: 'normal',
        text: '前些年动不动说“割资本主义尾巴”，连老母鸡多下俩蛋提上街换盐巴都要挨批判、罚没收！大伙儿攒了一肚子委屈，这回总算想试探试探水温，看镇上市场管委会还抓不抓。',
      },
      {
        speakerName: '潘寿山',
        speakerRole: '第三生产队队长',
        portrait: '/assets/portraits/pan_shoushan.png',
        mood: 'sad',
        text: '话别说满！前阵子是有庆祝游行，可我昨儿进镇打听过，全广西并没白纸黑字发文件说“取消集市限制”！万一镇上市管员还按老章程拦篮子怎么办？咱村里还是得有人稳着点。',
      },
      {
        speakerName: '罗安和',
        speakerRole: '红旗大队出纳员',
        portrait: '/assets/portraits/luo_anhe.png',
        mood: 'normal',
        text: '正是这话！鸡蛋放不放进篮子里，各家自己拿主意：胆子大点的带几枚去镇上供销站边上悄悄问价试探试探，胆子小的宁肯先摆在家里留着给老人娃娃补身子，谁也别替上面打“绝不挨罚”的保票。',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_1966.png',
        mood: 'normal',
        text: '（望着山路口缓缓走向圩场的几个身影）只要不误大队冬修出勤、不拿集体一粒谷一棵蔗去私卖，各户自家屋檐下喂几只母鸡、种点边角甜蔗换几个零花钱，咱们大队干部绝不带头去堵路掀篮子！大伙儿小心探探路，有情况回头碰头。',
      },
    ],
    choices: [
      [
        '不堵路不拦篮、让各户自主决定带少许家禽甘蔗试探赶圩，提醒注意市管规矩',
        '尊重社员意愿，只要是自留地和家庭喂养且不误集体冬修，大队概不干涉也不替虚无保证背书，嘱咐乡亲上街量力谨慎、莫与市管员硬顶。',
        { trustDelta: 4, moraleDelta: 4, cashDeltaYuan: 30, politicalRiskDelta: 1 },
        '晌午日头刚过，去赶圩的几位嫂子红光满面地拎着盐包、红糖和几尺花布进了村——她们兴奋地说镇上市管员只是蹲在圩口抽烟看热闹，真没上来翻篮子！全村人压在心底多年的紧绷劲头悄悄松了一扣。',
      ],
      [
        '先派蒙庆云以副业收购名义向镇供销社代销点集中交售部分零星蛋禽，稳妥试水',
        '担心社员散卖冒风险，由四队队长蒙庆云统一带着大家零星鸡蛋和甘蔗先找镇供销社正规柜台按牌价交售探口气，探清风向再说。',
        { trustDelta: 3, moraleDelta: 2, cashDeltaYuan: 25, politicalRiskDelta: -1 },
        '镇供销社老收购员笑眯眯地照着牌价收下了蒙庆云送去的这批鸡蛋和甘蔗，临交钱时悄悄递了句准话：“上头这阵子鼓励社员养鸡鸭贴补家用呢！”乡亲们揣着稳当现钱回来，心里踏实了不少。',
      ],
    ],
  }),

  // ==================== A28: (1979, 'spring', 1) 雨水 [politics] ====================
  buildV10Event({
    id: 'v10_a28_gaokao_letters_truth_criterion',
    year: 1979,
    season: 'spring',
    step: 1,
    category: 'politics',
    venue: 'evening_committee',
    timeOfDay: 'night',
    speakerName: '陈文静',
    speakerRole: '红旗农中教员（下乡知青）',
    portrait: '/assets/portraits/chen_zhiqing_mature.png',
    title: '雨水灯下的校友来信与真理标准剪报',
    body: [
      '1979年2月雨水夜雨绵绵，距离全区一月传达工作重心转移、二月召开知青工作会议布置逐步返城刚刚过去没多久。大队部木桌上摆着两件教人热泪盈眶的东西：一叠从桂林、南宁寄来的校友来信，和一张翻得起了毛边的去年五月《人民日报》剪报——上头印着《实践是检验真理的唯一标准》。',
      '三十一岁的陈文静捏着昔日同窗寄来的信纸，手里微微发颤——前年一九七七年底恢复高考和去年夏天那两届，好几位曾在邻队插队的同学已经陆续考进了广西师院等学堂，来信催她也赶今年夏天报名拼一把，或者等今年大队逐步办返城手续。农中讲台、修配厂图纸、和山外大学的校门，正同时摊在这位扎根十一年知青的夜灯下。',
    ],
    dialogueBeats: [
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'sad',
        text: '（轻轻摊开信纸）支书、国兴、阿禾……前年七七年恢复高考、去年七八年又考了一回，我那两个去临桂和兴安插队的旧同学全考进广西师院了！他们写信来劝我趁着今年备考再拼一搏，说如今风向彻底变了，凭本事考学、或者按今年全区新会逐步安排返城，路都通了……',
      },
      {
        speakerName: '覃国兴',
        speakerRole: '红旗大队农技试验组长',
        portrait: '/assets/portraits/qin_guoxing.png',
        mood: 'happy',
        text: '（拍着桌上那张剪报）可不是嘛！去年五月《光明日报》和《人民日报》登出《实践是检验真理的唯一标准》，咱们夜校读了又读——这几十年到底是谁凭实数吃饭、谁拿空口号坑人，老百姓心里那杆秤早就量出来咯！文静姐，你当年书念得好，想备考进城我们打心底替你高兴！',
      },
      {
        speakerName: '阿禾',
        speakerRole: '红旗大队农机修理骨干',
        portrait: '/assets/portraits/ahe_adult.png',
        mood: 'normal',
        text: '（低头抠着桌子缝，心里既舍不得又盼她好）陈老师……可农机厂新进的绘图尺、农中冬班这批算术娃子都是您一把一把带出来的。您要是这批备考或者跟着政策返城走了，村里这群学画图记账的后生真像断了拐杖……',
      },
      {
        speakerName: '陈文静',
        speakerRole: '红旗农中教员（下乡知青）',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        mood: 'normal',
        text: '我心里也在打架呀！十一年前下乡时连木犁把都握不住，是潘大伯连夜给我刨光锄把、大伙儿拿一碗热稀饭把我养大的。现在我一边舍不得村里这群娃子和修配间，一边又忍不住夜晚摸出那本发黄的高中数理化……',
      },
      {
        speakerName: '莫有成',
        speakerRole: '红旗大队党支部书记',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        mood: 'happy',
        text: '（花白鬓角映着灯影，微笑点头）真理越辩越明，人心也该顺顺畅畅走正道！文静，咱们红旗大队绝不拿“留人”当枷锁捆住年轻人的前程——你想备考冲今年高考或等后续返城安置，大队部照旧算你的工分口粮、把煤油灯给你点亮堂；要是你哪天舍不得这片山水、愿留下来带完徒弟办厂子，大伙儿更永远拿你当自家人！',
      },
    ],
    choices: [
      [
        '全力支持陈文静兼顾农中教学与复习备考，同时请她带出两名本地接班教员',
        '由大队免除陈文静部分繁重田间劳役、只留农中教课和晚上自己点煤油灯看书备考，并挑选两名村里高中回乡青年跟她学完收据、农技测绘与算术教案。',
        { trustDelta: 6, moraleDelta: 5, literacyDelta: 2, politicalRiskDelta: -3 },
        '雨水夜窗外雨声淅沥，屋内一师两徒在灯下抄写着教案和数理化习题。陈文静含泪收好校友来信，无论将来考场落笔或是留守山村，她都先把这颗求真识字的火种稳稳留在了红旗村。',
      ],
      [
        '结合“实践是检验真理的唯一标准”在村里开场实事求是恳谈会，允许去留自主',
        '趁着春前农闲把这期《人民日报》讨论搬进社员夜谈，大伙儿敞开心扉聊过去二十年实话实干的甘苦，郑重表态知青考学返城或自愿留村均由个人做主、大队一视同仁办妥手续。',
        { trustDelta: 5, moraleDelta: 4, literacyDelta: 1, politicalRiskDelta: -3 },
        '恳谈会上，老农和插队知青围着炭盆敞开心扉聊起二十年来讲实话、干实事的甘苦，大队部郑重表态：知青考学返城或自愿留村均由个人做主，手续一视同仁办妥。几名知青卸下心防，夜里连灯下翻书的劲头都亮了许多。',
      ],
    ],
  }),
];
