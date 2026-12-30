/**
 * 红旗社 / 红旗生产大队核心人物档案、跨时代立绘解析、场景画卷映射、广播与 1957 白露迎新序章
 */

import type {
  GameEvent,
  GameState,
  PoliticalClimateMode,
  Season,
} from '../engine/types';
import { getWeatherAwareBroadcastForTerm } from './v7DailyAndFestivalEvents';

export type WeatherState = GameState['weatherState'];

export interface CharacterProfile {
  id: string;
  name: string;
  role1957: string;
  role1958Commune: string;
  faction?: 'captain' | 'poor_peasant_women' | 'youth_tech' | 'superior' | 'village_cadre';
  portrait: string;
  bio: string;
  catchphrase: string;
}

export const CHARACTER_PROFILES: Record<string, CharacterProfile> = {
  chen_zhiqing: {
    id: 'chen_zhiqing',
    name: '陈文静',
    role1957: '学生',
    role1958Commune: '下乡知识青年',
    portrait: '/assets/portraits/chen_zhiqing.png',
    bio: '随同学到红旗大队插队，随身带着一本算术书。',
    catchphrase: '我也跟着大伙下田。',
  },
  zhou_workteam: {
    id: 'zhou_workteam',
    name: '周振华',
    role1957: '县干部',
    role1958Commune: '县工作组长',
    portrait: '/assets/portraits/zhou_workteam.png',
    bio: '进村先找保管员，再找会计。',
    catchphrase: '两联单子分开拿来。',
  },
  county_secretary: {
    id: 'county_secretary',
    name: '赵建国',
    role1957: '县干部',
    role1958Commune: '县委书记',
    portrait: '/assets/portraits/county_secretary.png',
    bio: '常沿着干渠走到最后一丘田。',
    catchphrase: '机子坏了，谁修？',
  },
  mo_youcheng: {
    id: 'mo_youcheng',
    name: '莫有成',
    role1957: '红旗高级农业生产合作社党支部书记',
    role1958Commune: '红旗人民公社·红旗生产大队党支部书记',
    faction: 'village_cadre',
    portrait: '/assets/portraits/mo_youcheng.png',
    bio: '三十六岁，土生土长的桂北河谷农家汉子，识字能看报核账。办事稳重，坚持“六勤”下地，凡遇上报数字和社员争执，必先问清秤票谁签、旁证是谁，再落笔签字。',
    catchphrase: '“先问清哪块地、谁过的秤、谁能旁证，再决定这份表怎么签名。”',
  },
  liang_fusheng: {
    id: 'liang_fusheng',
    name: '梁福生',
    role1957: '红旗高级农业生产合作社社主任',
    role1958Commune: '红旗生产大队大队长',
    faction: 'village_cadre',
    portrait: '/assets/portraits/liang_fusheng.png',
    bio: '四十二岁，敦实黝黑的庄稼把式，熟知全村三千亩地的墒情、坡度和八十头耕牛的脾性。主抓日常排工与农事调度，与莫有成分工配合，最忌讳脱离农时瞎指挥。',
    catchphrase: '“牛排到三队拉石块，明早一队那片早稻秧田拿什么耙得成？”',
  },
  qin_dequan: {
    id: 'qin_dequan',
    name: '覃德全',
    role1957: '红旗高级农业生产合作社老会计',
    role1958Commune: '红旗生产大队主管会计',
    faction: 'village_cadre',
    portrait: '/assets/portraits/qin_dequan.png',
    bio: '五十四岁，村里少有的清瘦老账房，戴一副圆框老花镜。坚持现金账、实物账、往来账分明，对“估数入账”和“白条抵库”极度敏感，宁可熬夜打算盘也不肯糊弄平账。',
    catchphrase: '“稻谷还在晒场上，这是估数。晒干过秤入了仓，我另外起一行写实数。”',
  },
  huang_yuezhen: {
    id: 'huang_yuezhen',
    name: '黄月珍',
    role1957: '红旗高级社粮仓保管员',
    role1958Commune: '红旗大队中心粮仓保管员',
    faction: 'village_cadre',
    portrait: '/assets/portraits/huang_yuezhen.png',
    bio: '三十八岁，心细嘴直，只记实物数量不管现钞，与老会计覃德全平行对账。入库坚持同号两联签收，新旧麻袋分开扣皮，遇漏雨返潮宁可挨骂也要把霉谷单独清出。',
    catchphrase: '“旧麻袋湿水沉两斤，新袋轻半斤，不分开扣皮，秋后盘仓准对不上数！”',
  },
  luo_anhe: {
    id: 'luo_anhe',
    name: '罗安和',
    role1957: '红旗高级社出纳员',
    role1958Commune: '红旗大队出纳员',
    faction: 'village_cadre',
    portrait: '/assets/portraits/luo_anhe.png',
    bio: '四十五岁，与会计分管现金和信用社存折，寸步不离铁皮钱匣。认单不认人，百元以上大项基建开支必见社员代表大会纪要和支书主任联签才肯放款。',
    catchphrase: '“账面上赚了钱不等于匣子里有现钞，不见真收据，我这枚出纳印落不下去。”',
  },
  wei_shugen: {
    id: 'wei_shugen',
    name: '韦树根',
    role1957: '一队（河谷近田）生产队长',
    role1958Commune: '第一生产队队长',
    faction: 'captain',
    portrait: '/assets/portraits/wei_shugen.png',
    bio: '三十九岁，管着全村最肥沃的六百亩河谷双季稻田，代表强劳力与高产队的现实诉求。干活猛、重超产激励，最怕双抢晒谷误了晴天或外队无偿平调一队劳力。',
    catchphrase: '“早稻齐刷刷黄了梢，晒坪就那么巴掌大，误了一场阵雨全队心血都得发芽！”',
  },
  lu_guilan: {
    id: 'lu_guilan',
    name: '陆桂兰',
    role1957: '二队（丘陵缓坡）生产队长',
    role1958Commune: '第二生产队队长',
    faction: 'captain',
    portrait: '/assets/portraits/lu_guilan.png',
    bio: '三十四岁，泼辣务实的农村女队长，管辖八百亩半望天丘陵缓坡田。天天盯着泥土干渠的水位线，坚持有多少水种多少稻，反对不看渠尾旱情盲目强推双季。',
    catchphrase: '“渠头水声哗哗响，可渠尾那三百亩地皮都裂了缝，要不要改一季玉米得今天定！”',
  },
  pan_shoushan: {
    id: 'pan_shoushan',
    name: '潘寿山',
    role1957: '三队（高坡远田）生产队长',
    role1958Commune: '第三生产队队长',
    faction: 'captain',
    portrait: '/assets/portraits/pan_shoushan.png',
    bio: '四十七岁，在九百亩喀斯特高坡“三跑田”摸爬滚打半辈子。脾气倔但护着队里社员，定额包工时总跟大队较真：山高坡陡挑石头挑肥来回耗脚力，不能照平地标准扣死工分。',
    catchphrase: '“上三队坡头走个空手都喘气，挑土挑石头不把来回路算进工分，谁还肯接这包工？”',
  },
  meng_qingyun: {
    id: 'meng_qingyun',
    name: '蒙庆云',
    role1957: '四队（山坳林坡）生产队长',
    role1958Commune: '第四生产队队长',
    faction: 'captain',
    portrait: '/assets/portraits/meng_qingyun.png',
    bio: '三十七岁，熟悉山坳甘蔗、油桐与八角行情，是全社最主要的现金收入当家人。常在大会上据理保住林坡面积，精打细算每担鲜蔗运到糖坊的脚力与榨期。',
    catchphrase: '“砍下来的甘蔗摆两天就掉糖分，这趟牛车赶不上榨期，社里的公积金就得少一截！”',
  },
  huang_aman: {
    id: 'huang_aman',
    name: '黄阿满',
    role1957: '老贫农代表',
    role1958Commune: '红旗大队社员代表（老贫农）',
    faction: 'poor_peasant_women',
    portrait: '/assets/portraits/huang_aman.png',
    bio: '六十岁，头缠青布巾，走过旧社会荒年，全村上下都敬他三分公道。虽不识几个大字，但心算极准，精通旧杆秤扣皮与看天看禾，是弱劳力多口户与五保老人的发声筒。',
    catchphrase: '“社员不是不愿交公粮，可秤砣得压在干谷上，不能压在空话上，开春得让弱户有米下锅。”',
  },
  mo_xiuying: {
    id: 'mo_xiuying',
    name: '莫秀英',
    role1957: '社妇联主任 / 妇女代表',
    role1958Commune: '红旗大队妇女队长',
    faction: 'poor_peasant_women',
    portrait: '/assets/portraits/mo_xiuying.png',
    bio: '三十岁，齐耳短发，素净青布斜襟褂，思路清、敢顶真。不仅替妇女算清夜间舂米和照护幼童的时间账，也同样较真工程质量与男女同工同酬，全村老少都服她讲理。',
    catchphrase: '“一百五十名姐妹不是懒得出工，是夜里舂米白天看娃捆死了手脚；把水碓和照护工算明白，田里立刻多出一支生力军！”',
  },
  qin_guoxing: {
    id: 'qin_guoxing',
    name: '覃国兴',
    role1957: '团支部委员 / 青年农技骨干',
    role1958Commune: '红旗大队农技试验组长',
    faction: 'youth_tech',
    portrait: '/assets/portraits/qin_guoxing.png',
    bio: '二十二岁，高小毕业返乡青年，会画简易地块草图、读得懂县农技小册子。热衷冬修水利、办扫盲夜校和搞密植良种试验，冲劲足，有时嫌老农保守，但只要见到实秤数据便服理。',
    catchphrase: '“老法子稳是稳，可不划出二十亩分开过秤试一回，咱们咋知道密植和石堰到底能不能多打粮？”',
  },
  liang_chunlian: {
    id: 'liang_chunlian',
    name: '梁春莲',
    role1957: '社保健卫生员（半农半医）',
    role1958Commune: '红旗大队卫生员站负责人',
    faction: 'youth_tech',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    bio: '二十五岁，在县防疫站短期培训过三个月，识字会记病例簿。分得清蚊媒疟疾与饮水痢疾，病号误工和家人留家照看两笔账记得清清楚楚，常在双抢时挑着防暑凉茶巡田。',
    catchphrase: '“打摆子和拉肚子不是一回事，不把开水挑到田头、不治积水蚊虫，双抢最缺人的时候准得躺倒一片！”',
  },
  lu_mingde: {
    id: 'lu_mingde',
    name: '陆明德',
    role1957: '红旗乡党委书记',
    role1958Commune: '红旗人民公社党委书记',
    faction: 'superior',
    portrait: '/assets/portraits/lu_mingde_stern.png',
    bio: '四十四岁，穿灰色中山装，在县委高指标催促与基层实情之间左右承压。大会上声色俱厉、动辄以“右倾保守”和扣批条施压，但心里也怕饿着群众交不了差——只要基层拿出铁一样的秤票、尺码与同期政策条文，他也肯退一步复核。',
    catchphrase: '“县委等着各公社报跃进盘子，你要压低指标，就把秤票、仓尺和政策一条条拍到我桌上！”',
  },
  wei_shangyi: {
    id: 'wei_shangyi',
    name: '韦尚义',
    role1957: '石潭高级农业生产合作社党支部书记',
    role1958Commune: '红旗人民公社·石潭生产大队党支部书记',
    faction: 'superior',
    portrait: '/assets/portraits/wei_shangyi_boast.png',
    bio: '四十岁，精明爱抢风头的邻队支书。手头平坝水田比例略高，热衷紧跟报纸风声报高产，意在替本队抢下县里的化肥批条、新农具指标与流动红旗；被邀联合复丈时也会露出尴尬与实话。',
    catchphrase: '“老莫，顺着报高点先把化肥批条和红旗揣进兜里，大伙儿脸上都光彩，何必跟自己较死劲？”',
  },
  ahe: {
    id: 'ahe',
    name: '阿禾',
    role1957: '红旗高级社放牛娃',
    role1958Commune: '红旗大队饲养与农机骨干',
    faction: 'youth_tech',
    portrait: '/assets/portraits/herdboy_xiaohe.png',
    bio: '十二岁起在河滩放看全社八十头耕牛，冬夜跟着扫盲班识字学电工，七十年代成长为大队手扶拖拉机农机手。',
    catchphrase: '“八十头水牛哪头爱泡泥塘，还有大队的铁牛油路，我闭着眼都摸得清！”',
  },
  zhao_weidong: {
    id: 'zhao_weidong',
    name: '赵卫东',
    role1957: '学生',
    role1958Commune: '县中串联红卫兵代表',
    faction: 'superior',
    portrait: '/assets/portraits/red_guard_leader.png',
    bio: '县城中学高年级串联学生，1966年秋带队下乡贴大字报查账，面对铁账与群众公议终不得不退让。',
    catchphrase: '“把你们的账本和政策原件摊出来！”',
  },
};

// ============================================================================
// 契约第三节：跨模块 TypeScript 接口实现
// ============================================================================

const CHARACTER_KEY_ALIASES: Record<string, string> = {
  mo_youcheng: 'mo_youcheng',
  mo_youcheng_stern: 'mo_youcheng',
  mo_youcheng_1966: 'mo_youcheng',
  mo_youcheng_1966_stern: 'mo_youcheng',
  mo_youcheng_elder: 'mo_youcheng',
  mo_youcheng_elder_stern: 'mo_youcheng',
  莫有成: 'mo_youcheng',

  liang_fusheng: 'liang_fusheng',
  liang_fusheng_elder: 'liang_fusheng',
  梁福生: 'liang_fusheng',

  qin_dequan: 'qin_dequan',
  qin_dequan_elder: 'qin_dequan',
  覃德全: 'qin_dequan',

  huang_yuezhen: 'huang_yuezhen',
  huang_yuezhen_elder: 'huang_yuezhen',
  黄月珍: 'huang_yuezhen',

  luo_anhe: 'luo_anhe',
  罗安和: 'luo_anhe',

  wei_shugen: 'wei_shugen',
  wei_shugen_elder: 'wei_shugen',
  韦树根: 'wei_shugen',

  lu_guilan: 'lu_guilan',
  lu_guilan_elder: 'lu_guilan',
  陆桂兰: 'lu_guilan',

  pan_shoushan: 'pan_shoushan',
  pan_shoushan_angry: 'pan_shoushan',
  pan_shoushan_elder: 'pan_shoushan',
  潘寿山: 'pan_shoushan',

  meng_qingyun: 'meng_qingyun',
  meng_qingyun_elder: 'meng_qingyun',
  蒙庆云: 'meng_qingyun',

  huang_aman: 'huang_aman',
  huang_aman_elder: 'huang_aman',
  黄阿满: 'huang_aman',

  mo_xiuying: 'mo_xiuying',
  mo_xiuying_elder: 'mo_xiuying',
  莫秀英: 'mo_xiuying',

  qin_guoxing: 'qin_guoxing',
  qin_guoxing_activist: 'qin_guoxing',
  qin_guoxing_elder: 'qin_guoxing',
  覃国兴: 'qin_guoxing',

  liang_chunlian: 'liang_chunlian',
  barefoot_doctor_lian: 'liang_chunlian',
  barefoot_doctor_lian_elder: 'liang_chunlian',
  梁春莲: 'liang_chunlian',

  ahe: 'ahe',
  xiaohe: 'ahe',
  herdboy_xiaohe: 'ahe',
  ahe_youth: 'ahe',
  ahe_adult: 'ahe',
  阿禾: 'ahe',
  小阿禾: 'ahe',
  大阿禾: 'ahe',

  chen_zhiqing: 'chen_zhiqing',
  chen_wenjing: 'chen_zhiqing',
  chen_zhiqing_mature: 'chen_zhiqing',
  陈文静: 'chen_zhiqing',

  zhou_workteam: 'zhou_workteam',
  zhou_zhenhua: 'zhou_workteam',
  zhou_workteam_stern: 'zhou_workteam',
  zhou_workteam_nod: 'zhou_workteam',
  周振华: 'zhou_workteam',

  county_secretary: 'county_secretary',
  zhao_jianguo: 'county_secretary',
  county_secretary_stern: 'county_secretary',
  county_secretary_nod: 'county_secretary',
  赵建国: 'county_secretary',

  lu_mingde: 'lu_mingde',
  lu_mingde_stern: 'lu_mingde',
  lu_mingde_confident: 'lu_mingde',
  lu_mingde_sweat: 'lu_mingde',
  lu_mingde_elder: 'lu_mingde',
  陆明德: 'lu_mingde',

  wei_shangyi: 'wei_shangyi',
  wei_shangyi_boast: 'wei_shangyi',
  wei_shangyi_awkward: 'wei_shangyi',
  韦尚义: 'wei_shangyi',

  red_guard_leader: 'zhao_weidong',
  red_guard_leader_sweat: 'zhao_weidong',
  zhao_weidong: 'zhao_weidong',
  赵卫东: 'zhao_weidong',
};

const EXPRESSIVE_PORTRAIT_BASENAMES = new Set([
  'mo_youcheng_stern',
  'mo_youcheng_1966_stern',
  'mo_youcheng_elder_stern',
  'zhou_workteam_stern',
  'zhou_workteam_nod',
  'county_secretary_stern',
  'county_secretary_nod',
  'pan_shoushan_angry',
  'lu_mingde_stern',
  'lu_mingde_confident',
  'lu_mingde_sweat',
  'wei_shangyi_boast',
  'wei_shangyi_awkward',
  'red_guard_leader_sweat',
]);

function extractPortraitBasename(pathOrId?: string): string {
  if (!pathOrId) return '';
  const trimmed = pathOrId.trim();
  const match = trimmed.match(/\/([^/]+)\.png$/i);
  if (match) return match[1];
  return trimmed.replace(/\.png$/i, '');
}

function canonicalCharacterKey(idOrName: string): string {
  const raw = idOrName.trim();
  if (!raw) return '';
  if (CHARACTER_KEY_ALIASES[raw]) return CHARACTER_KEY_ALIASES[raw];
  const base = extractPortraitBasename(raw);
  if (CHARACTER_KEY_ALIASES[base]) return CHARACTER_KEY_ALIASES[base];
  for (const [alias, target] of Object.entries(CHARACTER_KEY_ALIASES)) {
    if (/[\u4e00-\u9fa5]/.test(alias) && raw.includes(alias)) {
      return target;
    }
  }
  return base;
}

/** 1. 根据角色ID或中文姓名 + 年份 + 政治气候 + 情绪，返回最贴合历史与年龄阶段的立绘 URL */
export function resolveCharacterPortrait(
  idOrName: string,
  opts?: {
    year?: number;
    climate?: PoliticalClimateMode;
    mood?: string;
    fallbackPortrait?: string;
  },
): string {
  const year = opts?.year ?? 1957;
  const mood = (opts?.mood ?? '').toLowerCase();
  const rawBase = extractPortraitBasename(idOrName);
  const fbBase = extractPortraitBasename(opts?.fallbackPortrait);
  const explicitExpr = EXPRESSIVE_PORTRAIT_BASENAMES.has(rawBase)
    ? rawBase
    : EXPRESSIVE_PORTRAIT_BASENAMES.has(fbBase)
      ? fbBase
      : '';

  const key = canonicalCharacterKey(idOrName) || canonicalCharacterKey(opts?.fallbackPortrait ?? '');

  const isSternOrAngry =
    mood === 'angry' ||
    mood === 'stern' ||
    mood === 'hit' ||
    mood === 'knockout' ||
    mood === 'slam';
  const isHappyOrNod =
    mood === 'happy' ||
    mood === 'nod' ||
    mood === 'approve' ||
    mood === 'broken';
  const isSweatOrAwkward =
    mood === 'sweat' ||
    mood === 'awkward' ||
    mood === 'shocked' ||
    mood === 'broken';

  const isElder = year >= 1979 || opts?.climate === 'reform_transition';
  const isMidEra =
    (year >= 1966 && year <= 1978) ||
    opts?.climate === 'red_guard_storm' ||
    opts?.climate === 'lin_biao_shock' ||
    opts?.climate === 'criticize_tail' ||
    opts?.climate === 'national_mourning' ||
    opts?.climate === 'post_gang_turn';

  switch (key) {
    case 'wei_shugen':
      return isElder
        ? '/assets/portraits/wei_shugen_elder.png'
        : '/assets/portraits/wei_shugen.png';
    case 'lu_guilan':
      return isElder
        ? '/assets/portraits/lu_guilan_elder.png'
        : '/assets/portraits/lu_guilan.png';
    case 'meng_qingyun':
      return isElder
        ? '/assets/portraits/meng_qingyun_elder.png'
        : '/assets/portraits/meng_qingyun.png';
    case 'luo_anhe':
      return '/assets/portraits/luo_anhe.png';
    case 'liang_chunlian':
      return isElder
        ? '/assets/portraits/barefoot_doctor_lian_elder.png'
        : '/assets/portraits/barefoot_doctor_lian.png';
    case 'huang_yuezhen':
      return isElder
        ? '/assets/portraits/huang_yuezhen_elder.png'
        : '/assets/portraits/huang_yuezhen.png';

    case 'pan_shoushan':
      if (isElder) return '/assets/portraits/pan_shoushan_elder.png';
      if (explicitExpr === 'pan_shoushan_angry' || mood === 'angry') {
        return '/assets/portraits/pan_shoushan_angry.png';
      }
      return '/assets/portraits/pan_shoushan.png';

    case 'ahe':
      if (year >= 1974) return '/assets/portraits/ahe_adult.png';
      if (year >= 1963) return '/assets/portraits/ahe_youth.png';
      return '/assets/portraits/herdboy_xiaohe.png';

    case 'chen_zhiqing':
      if (year >= 1974) return '/assets/portraits/chen_zhiqing_mature.png';
      return '/assets/portraits/chen_zhiqing.png';

    case 'qin_guoxing':
      if (isElder) return '/assets/portraits/qin_guoxing_elder.png';
      if (year >= 1966 && year <= 1978) {
        return '/assets/portraits/qin_guoxing_activist.png';
      }
      return '/assets/portraits/qin_guoxing.png';

    case 'mo_youcheng': {
      const wantsStern =
        explicitExpr === 'mo_youcheng_stern' ||
        explicitExpr === 'mo_youcheng_1966_stern' ||
        explicitExpr === 'mo_youcheng_elder_stern' ||
        isSternOrAngry;
      if (isElder) {
        return wantsStern
          ? '/assets/portraits/mo_youcheng_elder_stern.png'
          : '/assets/portraits/mo_youcheng_elder.png';
      }
      if (isMidEra) {
        return wantsStern
          ? '/assets/portraits/mo_youcheng_1966_stern.png'
          : '/assets/portraits/mo_youcheng_1966.png';
      }
      return wantsStern
        ? '/assets/portraits/mo_youcheng_stern.png'
        : '/assets/portraits/mo_youcheng.png';
    }

    case 'liang_fusheng':
      if (isElder) {
        return '/assets/portraits/liang_fusheng_elder.png';
      }
      return '/assets/portraits/liang_fusheng.png';

    case 'qin_dequan':
      if (isElder) {
        return '/assets/portraits/qin_dequan_elder.png';
      }
      return '/assets/portraits/qin_dequan.png';

    case 'mo_xiuying':
      if (isElder) {
        return '/assets/portraits/mo_xiuying_elder.png';
      }
      return '/assets/portraits/mo_xiuying.png';

    case 'huang_aman':
      if (isElder) {
        return '/assets/portraits/huang_aman_elder.png';
      }
      return '/assets/portraits/huang_aman.png';

    case 'zhou_workteam':
      if (explicitExpr === 'zhou_workteam_stern' || explicitExpr === 'zhou_workteam_nod') {
        return `/assets/portraits/${explicitExpr}.png`;
      }
      if (isHappyOrNod) return '/assets/portraits/zhou_workteam_nod.png';
      if (isSternOrAngry) return '/assets/portraits/zhou_workteam_stern.png';
      return '/assets/portraits/zhou_workteam.png';

    case 'county_secretary':
      if (explicitExpr === 'county_secretary_stern' || explicitExpr === 'county_secretary_nod') {
        return `/assets/portraits/${explicitExpr}.png`;
      }
      if (isHappyOrNod) return '/assets/portraits/county_secretary_nod.png';
      if (isSternOrAngry) return '/assets/portraits/county_secretary_stern.png';
      return '/assets/portraits/county_secretary.png';

    case 'lu_mingde':
      if (isElder) return '/assets/portraits/lu_mingde_elder.png';
      if (
        explicitExpr === 'lu_mingde_stern' ||
        explicitExpr === 'lu_mingde_confident' ||
        explicitExpr === 'lu_mingde_sweat'
      ) {
        return `/assets/portraits/${explicitExpr}.png`;
      }
      if (isSweatOrAwkward) return '/assets/portraits/lu_mingde_sweat.png';
      if (mood === 'confident' || mood === 'happy') {
        return '/assets/portraits/lu_mingde_confident.png';
      }
      return '/assets/portraits/lu_mingde_stern.png';

    case 'wei_shangyi':
      if (explicitExpr === 'wei_shangyi_awkward' || explicitExpr === 'wei_shangyi_boast') {
        return `/assets/portraits/${explicitExpr}.png`;
      }
      if (isSweatOrAwkward) return '/assets/portraits/wei_shangyi_awkward.png';
      return '/assets/portraits/wei_shangyi_boast.png';

    case 'zhao_weidong':
      if (explicitExpr === 'red_guard_leader_sweat' || isSweatOrAwkward) {
        return '/assets/portraits/red_guard_leader_sweat.png';
      }
      return '/assets/portraits/red_guard_leader.png';

    default:
      if (opts?.fallbackPortrait) return opts.fallbackPortrait;
      if (idOrName.startsWith('/assets/portraits/')) return idOrName;
      if (rawBase) return `/assets/portraits/${rawBase}.png`;
      return '/assets/portraits/mo_youcheng.png';
  }
}

/** 2. 根据辩论 key、原 venueStyle 与年份，返回对应的 960x360 舞台实景背景 URL */
export function resolveDebateBackdrop(
  debateKey: string,
  venueStyle?: string,
  year?: number,
): string {
  switch (debateKey) {
    case 'debate_1958_leap':
    case 'debate_1959_canteen':
      return '/assets/scenes/venue_commune_hall_leap.png';
    case 'debate_1962_sixty':
    case 'debate_1964_sugarcane':
      return '/assets/scenes/venue_commune_hall_sober.png';
    case 'debate_1966_red_guard_office':
      return '/assets/scenes/venue_brigade_office_redguard.png';
    case 'debate_1967_spring_plow':
      return '/assets/scenes/venue_threshing_struggle.png';
    case 'debate_1974_mechanization':
      return '/assets/scenes/venue_county_site.png';
    case 'debate_1983_contract':
      return '/assets/scenes/venue_commune_hall_reform.png';
    default:
      break;
  }

  if (venueStyle === 'brigade_office_redguard') {
    return '/assets/scenes/venue_brigade_office_redguard.png';
  }
  if (venueStyle === 'county_site') {
    return '/assets/scenes/venue_county_site.png';
  }
  if (venueStyle === 'threshing_struggle') {
    return (year ?? 0) >= 1979
      ? '/assets/scenes/venue_commune_hall_reform.png'
      : '/assets/scenes/venue_threshing_struggle.png';
  }
  if ((year ?? 0) >= 1979) {
    return '/assets/scenes/venue_commune_hall_reform.png';
  }
  if ((year ?? 0) >= 1962) {
    return '/assets/scenes/venue_commune_hall_sober.png';
  }
  return '/assets/scenes/venue_commune_hall_leap.png';
}

/** 3. 根据事件属性 + 当前年份/季节/天气/政治状态，返回对应的 960x240 事件情境画卷 URL */
export function resolveEventSceneBanner(
  ev: Pick<GameEvent, 'id' | 'venue' | 'category' | 'festivalType' | 'title'>,
  opts: {
    year: number;
    season: Season;
    weatherState: WeatherState;
    climate?: PoliticalClimateMode;
    halfMastMourning?: boolean;
  },
): string {
  const title = ev.title ?? '';
  const id = ev.id ?? '';

  // 1) 1976 年 9 月国丧优先
  if (
    opts.halfMastMourning ||
    opts.climate === 'national_mourning' ||
    id === 'v7_pol_1976_mao_passing' ||
    id === 'v12_mourning_1976_memorial' ||
    /九月九日|哀乐|逝世|追悼/.test(title)
  ) {
    return '/assets/scenes/event_mourning_1976.png';
  }

  // 2) 1975 露天电影与峡谷亮灯夜
  if (
    ev.festivalType === 'national_day_cinema' ||
    id === 'v7_fest_1975_open_air_cinema' ||
    /露天电影|亮灯那一夜/.test(title)
  ) {
    return '/assets/scenes/event_cinema_night_1975.png';
  }

  if (id === 'v13_mass_1980_contract_pilot') return '/assets/scenes/event_v13_1980_contract_debate.png';
  if (id === 'v13_mass_1982_split_eve') return '/assets/scenes/event_v13_1982_eve_assembly.png';
  if (id === 'v13_final_1983_mass_assembly') return '/assets/scenes/event_v13_1983_final_assembly.png';
  if (id.startsWith('v12_mass_')) return '/assets/scenes/event_v12_night_debate.png';
  if (id === 'v12_daily_1964_pig_farm' || id === 'v12_era_1964_pig_farm') return '/assets/scenes/event_v12_pig_farm.png';
  if (id.startsWith('v12_ld_')) return '/assets/scenes/event_v12_liu_deng_wall.png';
  if (ev.festivalType === 'spring_festival') return '/assets/scenes/event_v12_spring_festival.png';
  if (ev.festivalType === 'august_first' || id === 'v12_fest_1972_double_rush_victory') return '/assets/scenes/event_v12_august_first.png';
  if (ev.festivalType === 'mid_autumn_harvest' || id === 'v12_fest_1981_lianhua_mid_autumn') return '/assets/scenes/event_v12_mid_autumn.png';

  // 3) 其他节庆联欢与粉碎四人帮锣鼓欢庆
  if (
    ev.category === 'festival' ||
    Boolean(ev.festivalType) ||
    id === 'v7_pol_1976_gang_of_four' ||
    /春节|八一|中秋|山歌锣鼓|十月锣鼓/.test(title)
  ) {
    return '/assets/scenes/event_festival_celebration.png';
  }

  // 4) 1958 并社换章或堂屋迎新
  if (/公社新牌|并社|旧章换新章/.test(title)) {
    return '/assets/scenes/commune_transition_1958.png';
  }
  if (/堂屋迎新|初到红旗社/.test(title)) {
    return '/assets/scenes/event_office_welcome_1957.png';
  }

  // 5) 暴雨、台风、山洪、雨夜抢砍/返潮抢险
  const isStormEvent =
    /暴雨|台风|山洪|冲垮|雨夜抢砍|风过稻田|倒伏/.test(title) ||
    ((opts.weatherState === 'monsoon_rain' || opts.weatherState === 'typhoon_gust') &&
      ev.venue === 'field_meeting');
  if (isStormEvent) {
    return '/assets/scenes/event_field_rain_storm.png';
  }

  // 6) 晚间支委煤油灯会 / 绝密传达 / 红头文件夜议
  if (
    ev.venue === 'evening_committee' ||
    ev.venue === 'red_document' ||
    /夜校|算盘珠|旱烟袋|绝密传达|匿名条|复核桌|进厂的便条|旧厢房/.test(title)
  ) {
    if (ev.venue === 'red_document' && /春旱考渠/.test(title)) {
      return '/assets/scenes/event_field_spring_summer.png';
    }
    return '/assets/scenes/event_evening_lamp_office.png';
  }

  // 7) 晒坪大榕树端碗饭场会
  if (ev.venue === 'meal_meeting') {
    return '/assets/scenes/event_meal_banyan_square.png';
  }

  // 8) 田头事件按季节分派（春夏翠稻 / 金秋开镰 / 寒冬修渠）
  if (opts.season === 'winter') {
    return '/assets/scenes/event_field_winter_canal.png';
  }
  if (opts.season === 'autumn') {
    return '/assets/scenes/event_field_autumn_harvest.png';
  }
  return '/assets/scenes/event_field_spring_summer.png';
}

/** 4. 根据终章结局 ID 返回对应的 960x360 结局画卷 URL */
export function resolveEndingTapestry(endingId?: string | null): string {
  switch (endingId) {
    case 'unified_township_enterprise':
      return '/assets/scenes/ending_township_enterprise.png';
    case 'sturdy_water_migration':
      return '/assets/scenes/ending_water_migration.png';
    case 'hollow_factory_privatized':
      return '/assets/scenes/ending_privatized_factory.png';
    case 'fragmented_decline':
    default:
      return '/assets/scenes/ending_fragmented_decline.png';
  }
}

/** 5. 供销社物资 ID -> supply_icons_v8.png (4x4, 64x64) 索引 0..15 */
export const SUPPLY_ICON_INDEX: Record<string, number> = {
  sup_iron_wood_tools: 0,
  sup_double_plow: 1,
  double_plow: 1,
  sup_waterwheel: 2,
  waterwheel: 2,
  sup_resale_grain: 3,
  resale_grain: 3,
  sup_trial_fertilizer: 4,
  trial_fertilizer: 4,
  sup_thresher: 5,
  thresher: 5,
  sup_diesel_pump: 6,
  diesel_pump: 6,
  sup_electric_pump: 7,
  electric_pump: 7,
  sup_electric_mill: 8,
  electric_mill: 8,
  sup_mid_fertilizer: 9,
  mid_fertilizer: 9,
  sup_cement: 10,
  cement: 10,
  sup_bulk_fertilizer: 11,
  bulk_fertilizer: 11,
  sup_hand_tractor: 12,
  hand_tractor: 12,
  sup_medium_tractor: 13,
  medium_tractor: 13,
  sup_bulk_fertilizer_cement: 14,
  bulk_fertilizer_cement: 14,
  blueprint: 15,
  blueprint_construction: 15,
};

/** 6. 季节 + 天气 + 政治气候 100% 自洽的大队高音喇叭实时广播词选择器 */
export function getWeatherAwareBroadcast(
  game: Pick<
    GameState,
    'year' | 'season' | 'solarTermIndex' | 'weatherState' | 'political' | 'storyFlags'
  >,
): string {
  return getWeatherAwareBroadcastForTerm({
    year: game.year,
    season: game.season,
    solarTermIndex: game.solarTermIndex,
    weatherState: game.weatherState,
    climate: game.political?.climate ?? 'normal_construction',
    halfMastMourning: game.political?.halfMastMourning ?? false,
    storyFlags: game.storyFlags,
  });
}

// ============================================================================
// 7. 1957年秋·白露开局《初到红旗社：堂屋迎新与四队交底》多角色自我介绍序章数据
// ============================================================================

export interface OpeningIntroBeat {
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  groupTag: string;
  text: string;
}

export const OPENING_WELCOME_TITLE = '初到红旗社：堂屋迎新与四队交底';
export const OPENING_WELCOME_BANNER = '一九五七年九月八日 · 白露 · 桂北红旗高级农业生产合作社堂屋';
export const OPENING_WELCOME_SCENE = '/assets/scenes/event_office_welcome_1957.png';

export const OPENING_WELCOME_BEATS: OpeningIntroBeat[] = [
  {
    speakerId: 'liang_fusheng',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    groupTag: '社委当家',
    text: '“有成！快坐八仙桌上首喝碗粗瓷热茶！乡党委刚批下任命，从今儿白露起，你就正式挑起咱红旗高级社党支部书记的重担了！全社四百八十户、两千四百口人，三千亩坡谷田地外加八十头耕牛，往后咱俩一个抓总拿主意、一个主抓排工下地，今天叫齐各摊骨干先跟你认认门、交个实底！”',
  },
  {
    speakerId: 'qin_dequan',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    groupTag: '账粮钱三管',
    text: '“有成支书，我这把老骨头管着社里的红木算盘和七本大账。咱社规矩严——收付来源四本账、现款实物固定财产三本账，珠子拨到哪儿都得试算平衡；没晒干入仓的稻谷我绝不写进实收数，半张白条也休想混进我的账格子里！”',
  },
  {
    speakerId: 'huang_yuezhen',
    speakerName: '黄月珍',
    speakerRole: '红旗高级社粮仓保管员',
    portrait: '/assets/portraits/huang_yuezhen.png',
    groupTag: '账粮钱三管',
    text: '“我是管中心泥砖粮仓的黄月珍，只认斤两不摸现钞，跟老覃叔两本账平行核对！丑话说在前头：刚打下场的湿谷含水两成四，不晒到一成四安全线、不按同号双联秤单分开扣净新旧麻袋皮重，哪怕是社主任签条子，我这把铜锁也绝不开仓！”',
  },
  {
    speakerId: 'luo_anhe',
    speakerName: '罗安和',
    speakerRole: '红旗高级社出纳员',
    portrait: '/assets/portraits/luo_anhe.png',
    groupTag: '账粮钱三管',
    text: '“支书好，我是出纳罗安和，铁皮钱匣子和信用社存折归我贴身守着，账钱分管、认单不认人。眼下社里家底紧巴得很——仓里二十一万斤干原粮刚够全村撑七十来天，匣子里现款合共两千六百块，大项开支没代表大会纪要和您联签，我一分钱也不放！”',
  },
  {
    speakerId: 'wei_shugen',
    speakerName: '韦树根',
    speakerRole: '一队（河谷近田）生产队长',
    portrait: '/assets/portraits/wei_shugen.png',
    groupTag: '四大生产队长',
    text: '“有成哥，我是一队韦树根！手里管着河谷最肥的六百亩双季稻田，队里壮汉多、干活猛！我只求两条：一是秋收抢晒别让晒谷场卡了脖子，误一场阵雨全队稻谷都得捂芽；二是别动不动无偿平调我们一队的壮劳力和耕牛去填外队窟窿！”',
  },
  {
    speakerId: 'lu_guilan',
    speakerName: '陆桂兰',
    speakerRole: '二队（丘陵缓坡）生产队长',
    portrait: '/assets/portraits/lu_guilan.png',
    groupTag: '四大生产队长',
    text: '“支书，二队女队长陆桂兰来报个到！咱二队八百亩丘陵缓坡田全是半望天田，命根子就拴在那条泥土干渠上——渠头水声哗哗响，半道渗漏完流到咱渠尾地皮还裂着缝！有多少水种多少稻，往后冬修不把土渠漏口治住，二队可不敢瞎报双季高产！”',
  },
  {
    speakerId: 'pan_shoushan',
    speakerName: '潘寿山',
    speakerRole: '三队（高坡远田）生产队长',
    portrait: '/assets/portraits/pan_shoushan.png',
    groupTag: '四大生产队长',
    text: '“我是三队潘寿山，说话直你莫见怪！三队九百亩喀斯特高坡全是跑水、跑土、跑肥的‘三跑田’，空手爬坡都喘粗气！往后定额派工挑石头垒梯田，要是不把山高坡陡的来回脚力折进工分、硬拿平地尺子死扣，我手下弟兄可接不起这亏本包工！”',
  },
  {
    speakerId: 'meng_qingyun',
    speakerName: '蒙庆云',
    speakerRole: '四队（山坳林坡）生产队长',
    portrait: '/assets/portraits/meng_qingyun.png',
    groupTag: '四大生产队长',
    text: '“支书，四队蒙庆云给您添茶！咱山坳七百亩石缝瘦坡蓄不住稻田水，却是全社的现钱命脉——甘蔗、油桐、八角全指着这片坡！等霜降立冬甘蔗开砍，牛车运脚和乡糖坊榨期可得替四队留足班次，误了榨期掉糖分，全社明年买犁修渠的公积金就得缩水！”',
  },
  {
    speakerId: 'huang_aman',
    speakerName: '黄阿满',
    speakerRole: '红旗高级社老贫农代表',
    portrait: '/assets/portraits/huang_aman.png',
    groupTag: '乡亲与农技卫生骨干',
    text: '“有成娃，你打小在河谷长大，阿满伯信得过你的良心。全社四百八十户里头，有九十户劳力弱娃儿多、还有三十位无儿无女的五保老人；不管往后上面刮啥风，秤砣得压在实打实的干谷上，千万别拿全村平均大数盖住弱户见底的米缸啊。”',
  },
  {
    speakerId: 'mo_xiuying',
    speakerName: '莫秀英',
    speakerRole: '社妇联主任 / 妇女代表',
    portrait: '/assets/portraits/mo_xiuying.png',
    groupTag: '乡亲与农技卫生骨干',
    text: '“支书，我是妇联莫秀英。社里总念叨一百五十名妇女半劳力出勤不齐，可姐妹们夜里守着木砻石碓舂米推磨、白天还得背着奶娃，手脚全叫家务捆死了！往后要是能借溪水修起公用水碓、办起老人轮流看娃记工，田里立马就能多出一支娘子军！”',
  },
  {
    speakerId: 'qin_guoxing',
    speakerName: '覃国兴',
    speakerRole: '团支部委员 / 青年农技骨干',
    portrait: '/assets/portraits/qin_guoxing.png',
    groupTag: '乡亲与农技卫生骨干',
    text: '“支书！我是团支部管农技的覃国兴，平时爱翻县农技站的小册子、画地块水线草图！老法子种田稳当，可我想趁冬闲领着青年突击队修山塘石渠、办起扫盲珠算夜校，等开春在一队划出二十亩配对对比试验田，用分开过秤的实数试试良种和合理密植！”',
  },
  {
    speakerId: 'liang_chunlian',
    speakerName: '梁春莲',
    speakerRole: '社保健卫生员（半农半医）',
    portrait: '/assets/portraits/barefoot_doctor_lian.png',
    groupTag: '乡亲与农技卫生骨干',
    text: '“支书好，我是刚从县防疫站培训回来的卫生员梁春莲！桂北河谷一到夏秋湿热，田沟蚊子叮人闹‘打摆子’（疟疾），渴极了趴沟边喝生水又爱闹痢疾，一人躺倒全家都得留人陪护误工——往后农忙我天天熬熟水草药凉茶挑上田埂，替全社把防病关守牢！”',
  },
  {
    speakerId: 'mo_youcheng',
    speakerName: '莫有成',
    speakerRole: '红旗高级农业生产合作社党支部书记',
    portrait: '/assets/portraits/mo_youcheng.png',
    groupTag: '新任支书定调',
    text: '（双手接过沉甸甸的牛皮纸档案袋与七本账清册，目光扫过满堂乡亲）“大伙儿交的实底，我莫有成字字记在心里了！碗里热茶喝干，咱们先去核清墙上黑板报的家底细数，紧接着敲钟开第一次社员代表大会——把今年秋收冬修的人手公公道道排定！”',
  },
];
