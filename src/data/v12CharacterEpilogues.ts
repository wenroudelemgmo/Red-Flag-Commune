/**
 * 《红旗公社：生产大队》（1957—1983）V12 阶段六：《红旗村志》终章人物列传与二十六年大事记
 *
 * 严格遵循：
 * 1. 纯展示与档案生成模块，绝不改动原有四维结局判定公式或任何引擎状态。
 * 2. 全部命运分支与大事记回放均依据本局真实 `GameState`（`storyFlags`、`disposalAct5`、
 *    `nodes`、`youth`、`machinery`、`population`、`massVerdict`、`fourCleanups`、
 *    `cadreTrack`、`accounts`、`communeTransition`、`triggeredEventIds`）动态生成，
 *    未经历或未立记的节点均按实兜底，绝不凭空编造未选过的分支。
 * 3. 全部立绘路径均为 `public/assets/portraits/` 下经磁盘核验的合法 PNG 文件。
 */

import type { GameState } from '../engine/types';

// ============================================================================
// 一、终章人物列传（1983 — 1990 年代桂北十六位核心人物独立后记，一人一篇，绝不合并）
// ============================================================================

export interface CharacterEpilogue {
  id: string;
  name: string;
  roleTitle: string;
  yearsLabel: string;
  portrait: string;
  fateTag: string;
  biography: string;
}

function hasFlag(g: GameState, flag: string): boolean {
  return Boolean(g.storyFlags?.[flag]);
}

function hasTriggered(g: GameState, eventId: string): boolean {
  return Array.isArray(g.triggeredEventIds) && g.triggeredEventIds.includes(eventId);
}

export function buildCharacterEpilogues(g: GameState): CharacterEpilogue[] {
  const d = g.disposalAct5;
  const w = d.welfareDirectives;
  const endingId = d.endingId;
  const factoryChoice = d.factoryDisposalChoice;
  const nodes = g.nodes;
  const cadreScore = g.cadreTrack?.score ?? 0;
  const cadreStage = g.cadreTrack?.stage ?? 'clean';
  const cleanCadre = cadreScore < 40 && (cadreStage === 'clean' || cadreStage === 'lazy');

  const liveIndustryLevel = nodes.slot_industry?.level ?? 0;
  const effectiveIndustryLevel = Math.max(
    liveIndustryLevel,
    d.soldIndustryLevel ?? (factoryChoice === 'sell_divide' && (d.distributedYuan ?? 0) > 0 ? 1 : 0),
  );
  const liveTractors = (g.machinery?.handTractors ?? 0) + (g.machinery?.mediumTractors ?? 0);
  const effectiveHadTractors =
    liveTractors > 0 || Boolean(d.soldHadTractors) || hasFlag(g, 'tractors_withdrawn');
  const effectiveHadElectricMill =
    Boolean(g.machinery?.electricMill) || Boolean(d.soldHadElectricMill);

  // 1. 莫有成（1957年36岁 → 1983年62岁）
  const moEpilogue: CharacterEpilogue = (() => {
    const heldTruth59 = hasFlag(g, 'lushan_1959_held_truth');
    const bowed59 = hasFlag(g, 'lushan_1959_bowed');
    const reconciled76 = hasFlag(g, 'post_gang_1976_reconciled');
    const retaliated76 = hasFlag(g, 'post_gang_1976_retaliated');

    if (endingId === 'unified_township_enterprise' && cleanCadre) {
      const memoryClause = heldTruth59
        ? '五九年顶压报实数的硬骨头'
        : reconciled76
          ? '七六年化怨息争的公道心'
          : '二十六年不落私账的清白身';
      return {
        id: 'mo_youcheng',
        name: '莫有成',
        roleTitle: '原红旗生产大队党支部书记',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        fateTag: '卸任守公，灯下清白',
        biography: `一九八三年封账交班后，六十二岁的他退任村委顾问，仍常披着洗白蓝布褂子踱到联营修配厂核看公开栏、沿青石干渠巡视水口。乡亲们一直记得他${memoryClause}，逢水费分摊或厂里分红起拌嘴，仍爱来他小院坐坐。九十年代末在晚稻归仓时安然辞世，抽屉里只留着一叠盖满指印的旧秤票。`,
      };
    }

    if (endingId === 'hollow_factory_privatized' || !cleanCadre || retaliated76) {
      const scarClause =
        endingId === 'hollow_factory_privatized'
          ? '瞧着当年大伙儿合攒的厂房在承包糊涂账里换了门庭'
          : retaliated76
            ? '念着七六年秋后村里积下的旧怨始终未散'
            : bowed59
              ? '想起五九年风头里低头改过的一笔虚账与晚年渐宽的私心'
              : '自知后些年作风渐松、失了早年下田流汗的本色';
      return {
        id: 'mo_youcheng',
        name: '莫有成',
        roleTitle: '原红旗生产大队党支部书记',
        yearsLabel: '1983 — 1995',
        portrait: '/assets/portraits/mo_youcheng_elder.png',
        fateTag: '封箱藏卷，暮年长叹',
        biography: `政社分设后他早早交出旧公章，深居土坯老屋不再过问村事。${scarClause}，老人总在冬夜灶边闷抽旱烟、话越来越少。八十年代末，他把二十六年记满会议和账数的旧笔记整整齐齐锁进杉木箱底，直至九十年代中叶病逝，才由孙辈在泛黄纸页间读懂祖父半生沉浮。`,
      };
    }

    const steadyNote = heldTruth59
      ? '当年五九年敢按实秤写账的底气仍在'
      : reconciled76
        ? '七六年秋后替村里稳住人心的体面犹在'
        : '二十六年守着红旗山谷的劳碌身影乡亲都记着';
    return {
      id: 'mo_youcheng',
      name: '莫有成',
      roleTitle: '原红旗生产大队党支部书记',
      yearsLabel: '1983 — 1997',
      portrait: '/assets/portraits/mo_youcheng_elder.png',
      fateTag: '退居田垄，青石为证',
      biography: `一九八四年起他卸下职务回归河谷水田，与老伴侍弄着三亩责任田，农闲替年轻村委拟护渠公约、核对各户交粮条。${steadyNote}。九十年代看着一批批识字儿女背着行囊搭班车南下广东，白发苍苍的他常独自站在村口老樟树下，久久望着那条流了几十年的青石水渠。`,
    };
  })();

  // 2. 梁福生（1957年42岁 → 1983年68岁）
  const fushengEpilogue: CharacterEpilogue = (() => {
    const strongWater = (nodes.water_reservoir?.level ?? 0) >= 2 || (nodes.water_canal?.level ?? 0) >= 2;
    const keptDredging = w.reservoirDredging === 'water_fee';
    const stoppedViolence67 = hasFlag(g, 'prevented_1967_violence');

    if (keptDredging && strongWater) {
      const courageLine = stoppedViolence67
        ? '全村既服他六七年拼身拦下批斗的硬骨头，更服他摸透全村水脉的老把式眼力'
        : '大伙儿都服他摸透全村三千亩水脉与耕牛脾性的老把式眼力';
      return {
        id: 'liang_fusheng',
        name: '梁福生',
        roleTitle: '原红旗生产大队大队长',
        yearsLabel: '1983 — 1996',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        fateTag: '巡闸白首，清流长润',
        biography: `一九八四年全村高票推举六十九岁的他出任管水小组老组长。${courageLine}，此后八年无论前汛暴雨还是秋旱枯水，总见他扛着长柄铁锹沿着青石干渠与峡谷水库启闭水闸、领众清淤。九十年代中叶把闸房钥匙稳稳交到青年手中时，河谷两岸又是连片金黄双季稻。`,
      };
    }

    if (w.reservoirDredging === 'unmaintained') {
      return {
        id: 'liang_fusheng',
        name: '梁福生',
        roleTitle: '原红旗生产大队大队长',
        yearsLabel: '1983 — 1994',
        portrait: '/assets/portraits/liang_fusheng_elder.png',
        fateTag: '独锄淤渠，犹记农时',
        biography: `常年渠工班解散之后，全村最坐不住的便是这位一辈子操心排工的老队长。八十年代末两场暴雨冲淤二队渠尾，年过七旬的他独自扛锄头清了三天稀泥，硬是把红着脸争水的上下游几户喊回渠坎合砌了石口。九十年代初腿风发作再走不动远坡，仍常趴在窗台望天色算农时。`,
      };
    }

    return {
      id: 'liang_fusheng',
      name: '梁福生',
      roleTitle: '原红旗生产大队大队长',
      yearsLabel: '1983 — 1995',
      portrait: '/assets/portraits/liang_fusheng_elder.png',
      fateTag: '躬耕河谷，农书留香',
      biography: `卸下二十六年大队长担子后，他回到一队河谷陪老伴种好自家几丘肥水田，农闲用粗铅笔把二十四节气浸种、看穗与放水顺序抄成一本厚厚的《红旗农事备忘》。逢春旱或寒露风临近，村里年轻后生总爱拎茶登门讨教，老人就在晒场石阶上笑眯眯讲上一整个傍晚。`,
    };
  })();

  // 3. 覃德全（1957年54岁 → 1983年80岁）
  const dequanEpilogue: CharacterEpilogue = (() => {
    const strict57 = hasFlag(g, 'audit_1957_strict');
    const cleanAudit = !g.accounts?.custodyDiscrepancyUnresolved;
    const noFourCleanupPenalty = (g.fourCleanups?.penaltiesApplied?.length ?? 0) === 0;
    const liuRehab81 = hasTriggered(g, 'v12_ld_1981_liu_rehab_echo');

    if (cleanAudit && noFourCleanupPenalty && (strict57 || liuRehab81)) {
      const rehabLine = liuRehab81
        ? '八一年处暑平反红印落地后，压在心头十四年的巨石早已卸净，晚年眉眼格外豁亮'
        : '自五七年秋立下折干不掺水铁规以来，二十六年经手数万笔收付竟无一纸糊涂白条';
      return {
        id: 'qin_dequan',
        name: '覃德全',
        roleTitle: '原红旗生产大队主管会计',
        yearsLabel: '1983 — 1993',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        fateTag: '七账清白，算盘传人',
        biography: `八十岁画完二十六年七本账最后一道双红封线，他把磨出红亮包浆的算盘与历年原始单据装入防潮杉木箱交予新村委。${rehabLine}。此后十年他在村校义务带出三名农家年轻会计，九十年代初九十高龄安然辞世，乡亲们合写的挽联只有四字：一生清账。`,
      };
    }

    if (!cleanAudit || !noFourCleanupPenalty) {
      const noteText = g.fourCleanups?.verdictSummary
        ? '想起当年四清核查留下的整改批注与账实差额'
        : '念及旧年几笔未能彻底销平的账实差额';
      return {
        id: 'qin_dequan',
        name: '覃德全',
        roleTitle: '原红旗生产大队主管会计',
        yearsLabel: '1983 — 1991',
        portrait: '/assets/portraits/qin_dequan_elder.png',
        fateTag: '补账余生，谨守秤星',
        biography: `封账那夜，老人摘下圆框老花镜反复擦了三遍。${noteText}，始终是他半生放不下的心结。八十年代里，年过八旬的他仍常在冬夜伏案重抄往来旧凭单，替新村委一笔笔厘清陈年超支欠款；九十年代初离世前把红木算盘郑重交予徒弟，反复叮嘱后辈：宁熬通宵，莫平糊涂账。`,
      };
    }

    return {
      id: 'qin_dequan',
      name: '覃德全',
      roleTitle: '原红旗生产大队主管会计',
      yearsLabel: '1983 — 1992',
      portrait: '/assets/portraits/qin_dequan_elder.png',
      fateTag: '一杆清秤，两袖秋风',
      biography: `退账离桌后，八十岁老会计仍改不了早起去村口看公示栏的习惯。八十年代里每逢村办作坊核折旧、或各户争执水费提留算法，大伙儿总请他戴上老花镜坐到竹桌正中列清收付两栏。九十年代初平静走完一生，红旗村逢年算总账的规矩里，仍留着他立下的老章法。`,
    };
  })();

  // 4. 黄月珍（1957年38岁 → 1983年64岁）
  const yuezhenEpilogue: CharacterEpilogue = (() => {
    const strict57 = hasFlag(g, 'audit_1957_strict');
    const strongGranary = (nodes.hq_granary?.level ?? 0) >= 2;
    const unresolved = Boolean(g.accounts?.custodyDiscrepancyUnresolved) || hasFlag(g, 'audit_1957_covered');

    if (strict57 && strongGranary && !unresolved) {
      return {
        id: 'huang_yuezhen',
        name: '黄月珍',
        roleTitle: '原红旗大队中心粮仓保管员',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/huang_yuezhen_elder.png',
        fateTag: '铜钥清风，仓底无尘',
        biography: `腰间叮当响了二十六年的粮仓铜钥匙交回村委那天，六十四岁的她仍把砖瓦防潮中心仓扫得见木纹。五七年秋立下的湿谷折干、麻袋分皮规矩成了全村口碑，分田后这座结实的中心仓转为乡公粮代收点，大伙儿照旧请她坐在磅秤旁抓谷验湿、防潮熏囤，十里八乡交粮户无一不服她这双“铁手秤”。`,
      };
    }

    if (unresolved) {
      return {
        id: 'huang_yuezhen',
        name: '黄月珍',
        roleTitle: '原红旗大队中心粮仓保管员',
        yearsLabel: '1983 — 1996',
        portrait: '/assets/portraits/huang_yuezhen_elder.png',
        fateTag: '复秤补痕，慎守微毫',
        biography: `旧年仓底留过一笔没彻底说清的账实盘差，成了她守仓二十六年最耿耿于怀的心病。一九八三年摘下铜钥匙交班后，她常帮乡邻校旧杆秤、补粗麻袋，每逢双抢抢晴晒谷，总挨家挨户叮嘱“潮谷多晒半日再入囤，莫让霉虫糟蹋了一季汗水”，九十年代中叶带着满屋新谷香安然谢世。`,
      };
    }

    return {
      id: 'huang_yuezhen',
      name: '黄月珍',
      roleTitle: '原红旗大队中心粮仓保管员',
      yearsLabel: '1983 — 1997',
      portrait: '/assets/portraits/huang_yuezhen_elder.png',
      fateTag: '验谷知寒，旧钥留声',
      biography: `一九八三年分田到户，往后秋收谷子归各家自储，挂了二十六年的那串黄铜钥匙交出去时，她直说腰身轻得发慌。八十年代里她受乡粮站托付在红旗村代收公粮、看守防潮草席与石灰缸，哪家稻谷晒透了、哪家还带着两分露水，她伸手进麻袋一抓便准，守了半辈子粮仓到老都没丢这份细致。`,
    };
  })();

  // 5. 罗安和（1957年45岁 → 1983年71岁）
  const anheEpilogue: CharacterEpilogue = (() => {
    const noFourCleanupPenalty = (g.fourCleanups?.penaltiesApplied?.length ?? 0) === 0;
    const cleanAudit = !g.accounts?.custodyDiscrepancyUnresolved;

    if (noFourCleanupPenalty && cleanAudit && cleanCadre) {
      return {
        id: 'luo_anhe',
        name: '罗安和',
        roleTitle: '原红旗大队出纳员',
        yearsLabel: '1983 — 1995',
        portrait: '/assets/portraits/luo_anhe.png',
        fateTag: '铁匣清音，见单落印',
        biography: `二十六年守着大队部那只磨掉绿漆的铁皮钱匣，任谁来支款都须见老会计签单、当面点清落印，四清复核竟分文不差。一九八三年封账后，七十一岁的他顾不得歇脚，又陪着新村委与信用社把陈年往来暂付、社员股金结存逐笔核平；九十年代中叶安然离世，乡亲们最常念起他那句口头禅：“公家一毛钱，白条不进匣。”`,
      };
    }

    if (!noFourCleanupPenalty || !cleanAudit) {
      return {
        id: 'luo_anhe',
        name: '罗安和',
        roleTitle: '原红旗大队出纳员',
        yearsLabel: '1983 — 1993',
        portrait: '/assets/portraits/luo_anhe.png',
        fateTag: '紧锁钱匣，警钟长鸣',
        biography: `经历过旧年风波核查与账实风声，这位一辈子胆小慎微的老出纳晚年越发看重白纸黑字。八三年把铁皮钱匣锁进档案柜后，他仍主动帮各生产队核清陈年农贷赊欠和信用社零头存单，逢村里年轻出纳上任，总要反复拉着手交代：经手公款宁慢半拍、不可省一道复核印。`,
      };
    }

    return {
      id: 'luo_anhe',
      name: '罗安和',
      roleTitle: '原红旗大队出纳员',
      yearsLabel: '1983 — 1994',
      portrait: '/assets/portraits/luo_anhe.png',
      fateTag: '分文不苟，桑榆静好',
      biography: `交出大队铁皮钱匣与旧红印后，七十一岁的老罗被公社信用社返聘去代办点帮农户核对存折与汇款单。八九十年代村里外出打工的年轻人往家寄钱，老人总戴着老花镜替不识字的老嫂子一张张点清面额、折好放进布帕，一辈子跟现钱打交道，清清静静走完桑榆岁月。`,
    };
  })();

  // 6. 黄阿满（1957年60岁 → 1983年86岁）
  const amanEpilogue: CharacterEpilogue = (() => {
    const savedFamine60 = hasFlag(g, 'famine_1960_allout_saved');
    const keptFourOlds = hasFlag(g, 'four_olds_1966_preserved');

    if (w.fiveGuarantee === 'household_levy') {
      const legacyHook = keptFourOlds
        ? '农闲总翻出六六年护下的旧族谱抄本给曾孙念来路'
        : savedFamine60
          ? '逢人仍爱念叨六〇年大荒全村匀喝一锅粥的救命情'
          : '遇谁家拌嘴，拄着竹杖说两句公道话便能劝和';
      return {
        id: 'huang_aman',
        name: '黄阿满',
        roleTitle: '红旗村老贫农代表',
        yearsLabel: '1983 — 1991',
        portrait: '/assets/portraits/huang_aman_elder.png',
        fateTag: '仗义护孤，稻香寿终',
        biography: `八十六岁卸下代表差事后，见三十位五保老人的供养稻谷写进了各户承包附约，他才真正放宽了心。此后数年，老汉仍爱拄着磨亮竹杖在晒坪边帮着看秤验新谷，${legacyHook}。一九九一年秋分晚稻吐穗时，九十四岁的老人在自家堂屋里安详睡去，四百八十户自发来送了最后一程。`,
      };
    }

    if (w.fiveGuarantee === 'stop_support') {
      const reliefHook = savedFamine60
        ? '常叹六〇年那么重的荒月都没落下孤老，如今倒断了旧章'
        : '嘴上不多怨谁，心里却总惦着巷尾几扇漏风的木门';
      return {
        id: 'huang_aman',
        name: '黄阿满',
        roleTitle: '红旗村老贫农代表',
        yearsLabel: '1983 — 1989',
        portrait: '/assets/portraits/huang_aman_elder.png',
        fateTag: '念念孤老，留米邻窗',
        biography: `暮冬五保统保单盖上停办红章那晚，老汉攥着发毛边的旧社章在寒风里坐了半宿。他${reliefHook}，八十年代中叶每逢秋收，总颤巍巍叫孙儿挑半斗新米送去隔壁孤寡阿婆灶头，又托识字人两次往乡民政站递了救济条子。八十年代末寿终正寝，临去前犹嘱后人莫忘照应无依邻里。`,
      };
    }

    const oldHook = keptFourOlds
      ? '六六年护住的老祠堂木匾和碑文让他引以为傲了一辈子'
      : '从五七年算细账到八三年分田，他这杆心秤从没偏向过势利人';
    return {
      id: 'huang_aman',
      name: '黄阿满',
      roleTitle: '红旗村老贫农代表',
      yearsLabel: '1983 — 1990',
      portrait: '/assets/portraits/huang_aman_elder.png',
      fateTag: '榕荫听风，乡里长记',
      biography: `一九八三年封账过后，年逾八旬的老人不再远走田埂，夏夜总搬张矮竹椅坐到村口老榕树下摇蒲扇。${oldHook}。听着村里新老两辈拉扯杂交稻收成与山外行情，老汉只是眯眼笑。九〇年初春无疾而终，留给红旗村的是一声历久弥新的公道口碑。`,
    };
  })();

  // 7. 莫秀英（1957年30岁 → 1983年56岁）
  const xiuyingEpilogue: CharacterEpilogue = (() => {
    const millTrial58 = hasFlag(g, 'women_mill_trial_approved');
    const strictTail74 = hasFlag(g, 'tail_cutting_1974_strict') || hasFlag(g, 'mass_1974_strict_tail_cut');

    if (effectiveHadElectricMill && factoryChoice !== 'sell_divide') {
      const originLine = millTrial58
        ? '从五八年替一百五十名姐妹争下公用水碓与照护工起，走到如今电碾轰鸣'
        : '熬过早年深更半夜推石磨的苦，如今总算守住了村里这座电碾磨房';
      return {
        id: 'mo_xiuying',
        name: '莫秀英',
        roleTitle: '原红旗大队妇女队长',
        yearsLabel: '1983 — 1997',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        fateTag: '解放手脚，巾帼长青',
        biography: `政社分设后她兼管村妇联与电碾磨房排班。${originLine}，她又领着留守在家的嫂子们办起桂北竹编与红薯干加工小组，让丈夫外出务工的家庭照样手里攥着活钱。九十年代中叶满鬓银丝仍声音亮堂，每逢霜降莲花山歌会，晒谷场头排总留着她的竹凳。`,
      };
    }

    if (factoryChoice === 'sell_divide' && effectiveHadElectricMill) {
      return {
        id: 'mo_xiuying',
        name: '莫秀英',
        roleTitle: '原红旗大队妇女队长',
        yearsLabel: '1983 — 1996',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        fateTag: '合资续碾，巷口暖灯',
        biography: `一九八三年大队电碾磨房按协议折卖拆散后，怕一百五十名姐妹重新陷回深更半夜推石磨的老苦，五十六岁的她硬是挨家串联十几户凑份买回一台小型柴油碾米机，摆在巷口只收油费平价替大伙儿脱壳碾米。八十年代末青壮南下后，她又替留守媳妇带娃、代写家信，把散开的灶火重新拢出了暖气。`,
      };
    }

    if (strictTail74 || factoryChoice === 'sell_divide') {
      const repairLine = strictTail74
        ? '想起七四年严割家庭副业曾伤过不少姐妹的心，她分户后主动挨家赔话牵头帮扶'
        : '公产分清后，怕弱户和年轻媳妇在农忙捉襟见肘，她牵头在各队立下农忙互助换工簿';
      return {
        id: 'mo_xiuying',
        name: '莫秀英',
        roleTitle: '原红旗大队妇女队长',
        yearsLabel: '1983 — 1996',
        portrait: '/assets/portraits/mo_xiuying_elder.png',
        fateTag: '补缝聚心，巷口暖灯',
        biography: `一九八四年后她脱下干部名头，仍是二队渠尾最热心肠的“老莫姐”。${repairLine}。八十年代末起村里青壮陆续南下打工，她一肩揽下替留守媳妇看娃、代写广东家信和调解水口拌嘴的琐事，把一村零散灶火重新拢出几分暖气。`,
      };
    }

    return {
      id: 'mo_xiuying',
      name: '莫秀英',
      roleTitle: '原红旗大队妇女队长',
      yearsLabel: '1983 — 1997',
      portrait: '/assets/portraits/mo_xiuying_elder.png',
      fateTag: '记账持家，春风满院',
      biography: `一辈子认准“农村妇女手里得有识字算账的真本事”，一九八四年后她带头在缓坡试种沙田柚与早熟蔬菜，赶圩卖菜从来不被人短秤。农闲时她把当年扫盲夜校学会的记账法子和桂北彩调山歌一并传给村里年轻媳妇，九十年代仍是全村婆媳最信服的贴心大姐。`,
    };
  })();

  // 8. 韦树根（1957年39岁 → 1983年65岁）
  const shugenEpilogue: CharacterEpilogue = (() => {
    const unified82 = hasFlag(g, 'mass_1982_unified_charter');
    const pilot80 = hasFlag(g, 'mass_1980_pilot_terrace');
    const rushed82 = hasFlag(g, 'mass_1982_full_split_rush');
    const keptWater = w.reservoirDredging === 'water_fee';

    if (unified82 || (pilot80 && keptWater)) {
      return {
        id: 'wei_shugen',
        name: '韦树根',
        roleTitle: '原第一生产队队长',
        yearsLabel: '1983 — 1997',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        fateTag: '领耕河谷，言出必行',
        biography: `分田到户头三年，六十五岁的韦树根领着家里五个壮劳力在河谷水田精耕杂交双季稻，年年粮囤冒尖，头一个在河岸边起起了亮堂青砖瓦房。更叫四邻佩服的是，当年在晒谷场上拍胸脯认下的国家公粮、渠水费与五保供养谷，他年年开秤头一个挑到村口交清，没半句推三阻四。`,
      };
    }

    if (rushed82 || w.reservoirDredging === 'unmaintained') {
      return {
        id: 'wei_shugen',
        name: '韦树根',
        roleTitle: '原第一生产队队长',
        yearsLabel: '1983 — 1995',
        portrait: '/assets/portraits/wei_shugen_elder.png',
        fateTag: '单干见苦，重念同渠',
        biography: `起初盼着甩开集体派工大干一场，分户头两年河谷水田确实叫他家挣出了厚实余粮。可没过几载，上游支渠无人清淤、窄埂把机耕路挤得水牛都难转身，遇旱几户抢水险些动了锄头，老汉这才拍着大腿感慨“单干能打粮，却修不起一整条渠”，九十年代初反倒带头张罗起河谷联户修水口。`,
      };
    }

    return {
      id: 'wei_shugen',
      name: '韦树根',
      roleTitle: '原第一生产队队长',
      yearsLabel: '1983 — 1996',
      portrait: '/assets/portraits/wei_shugen_elder.png',
      fateTag: '勤耕厚土，稻穗压弯',
      biography: `交出第一生产队队长印把子后，六十五岁的他专心侍弄自家河谷责任田，头一个从乡农技站引来威优杂交稻种试种。八九十年代每逢晚稻灌浆，老人总爱背着手蹲在河谷田埂上听风声看穗色，遇哪家年轻后生不会调秧水，照旧热心撸起裤脚下田手把手教。`,
    };
  })();

  // 9. 陆桂兰（1957年34岁 → 1983年60岁）
  const guilanEpilogue: CharacterEpilogue = (() => {
    const keptWater = w.reservoirDredging === 'water_fee';
    const strongCanal = (nodes.water_canal?.level ?? 0) >= 2;

    if (keptWater && strongCanal) {
      return {
        id: 'lu_guilan',
        name: '陆桂兰',
        roleTitle: '原第二生产队队长',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        fateTag: '渠尾长清，巾帼护水',
        biography: `替二队八百亩缓坡争了二十六年渠尾水，一九八三年终于看着按亩收费、轮序启闸写进了全村合同。六十岁卸下队长担子后，她接过管水小组的水账本，把头水、尾水放水时辰工工整整抄上晒坪墙头；此后十余年二队再没为抢水红过脸，连邻村管水员都专程翻山来抄她的轮灌表。`,
      };
    }

    if (w.reservoirDredging === 'unmaintained') {
      return {
        id: 'lu_guilan',
        name: '陆桂兰',
        roleTitle: '原第二生产队队长',
        yearsLabel: '1983 — 1996',
        portrait: '/assets/portraits/lu_guilan_elder.png',
        fateTag: '奔走调水，磨破布鞋',
        biography: `常年渠工班散伙后，最煎熬的便是守着二队渠尾的她。每逢秋旱泥沙堵死分水口、上下游户主拎着锄头在渠坎对峙，年过六旬的陆桂兰总揣着那本卷了边的旧分水簿跑在最前头，一家家敲门劝和、喊人搭伙挖淤泥；嘴皮磨破、布鞋跑穿，硬是靠一村老交情护住了半坡晚稻不绝收。`,
      };
    }

    return {
      id: 'lu_guilan',
      name: '陆桂兰',
      roleTitle: '原第二生产队队长',
      yearsLabel: '1983 — 1997',
      portrait: '/assets/portraits/lu_guilan_elder.png',
      fateTag: '细理水脉，缓坡年丰',
      biography: `卸任二队队长后，六十岁的她仍义务替村里管水小组记清淤出工单，农闲领着二队几户媳妇在缓坡田埂间套种花生、豆角与冬菜。凭着一辈子摸透二队高高低低水口地势的细心劲，她把早年常喊渴的半望天坡收拾得四季常青，九十年代末满头银发仍走得一身轻快。`,
    };
  })();

  // 10. 潘寿山（1957年47岁 → 1983年73岁，全部分支均用老年立绘）
  const shoushanEpilogue: CharacterEpilogue = (() => {
    const dismissed67 = g.massVerdict?.veteran_captain === 'dismiss';
    const highTerrace = (nodes.team3_terrace?.level ?? 0) >= 2;
    const reducedCane = hasFlag(g, 'reduce_cane');

    if (dismissed67) {
      return {
        id: 'pan_shoushan',
        name: '潘寿山',
        roleTitle: '原第三生产队老队长',
        yearsLabel: '1983 — 1992',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        fateTag: '倔骨归坡，石堰为碑',
        biography: `六七年那场群众裁断撤了他的队长职，倔脾气老汉心里憋了好几年闷火，直到七十年代末才渐渐释怀。一九八三年分田到户，七十三岁的他照旧一头扎进三队高坡，凭一双铁脚把自家几分瘦坡重新垒起齐整保土石坎；九十年代初辞世前仍叮嘱儿子：高坡不砌堰，雨一冲就剩白石头。`,
      };
    }

    if (highTerrace) {
      const slopeLine = !reducedCane
        ? '又借着早年保住林坡副业的门路，教三队后生在坡坎套种油桐、八角与沙田柚'
        : '又趁着八十年代政策放活，领着三队乡邻把当年荒过的坡角重新种满油桐与沙田柚';
      return {
        id: 'pan_shoushan',
        name: '潘寿山',
        roleTitle: '原第三生产队老队长',
        yearsLabel: '1983 — 1994',
        portrait: '/assets/portraits/pan_shoushan_elder.png',
        fateTag: '梯田苍翠，老骥伏枥',
        biography: `当年留任三队、带乡亲一冬天一冬天垒起的青石梯田，成了八十年代高坡农户最厚实的底子。分户包干后，七十多岁的他不仅将自家坡地打理得草木不侵，${slopeLine}。九十年代中叶安眠于三队山坳，层层苍翠梯田至今仍按他定下的排水沟路稳稳蓄水。`,
      };
    }

    return {
      id: 'pan_shoushan',
      name: '潘寿山',
      roleTitle: '原第三生产队老队长',
      yearsLabel: '1983 — 1993',
      portrait: '/assets/portraits/pan_shoushan_elder.png',
      fateTag: '半生护坎，山坳长眠',
      biography: `在九百亩喀斯特三跑田里摸爬滚打了一辈子，分田那年老汉最放不下的就是山洪冲堰后单户难补。八十年代里，每逢春汛前后，七十多岁的他总先扛撬杠沿三队高坡走一圈排水沟，吆喝几户壮汉搭伙修补险坎；虽嘴上依旧倔强爱较真，全村老少却都感念他守了一辈子的坡地。`,
    };
  })();

  // 11. 蒙庆云（1957年37岁 → 1983年63岁）
  const qingyunEpilogue: CharacterEpilogue = (() => {
    const keptCane = !hasFlag(g, 'reduce_cane');
    const strongForestry = (nodes.team4_forestry?.level ?? 0) >= 2;

    if (keptCane && strongForestry) {
      return {
        id: 'meng_qingyun',
        name: '蒙庆云',
        roleTitle: '原第四生产队老队长',
        yearsLabel: '1983 — 1997',
        portrait: '/assets/portraits/meng_qingyun_elder.png',
        fateTag: '青山不负，蔗林兴业',
        biography: `早年顶着风头据理护下的四队七百亩甘蔗、油桐与八角林坡，在八十年代成了山坳里最稳当的活钱来源。六十三岁退下队长职后，他领着四队订下联户护林禁火约，榨季合雇拖拉机抢运鲜蔗进糖厂；漫山白桐花开了一茬又一茬，四队家家靠林果现款盖起了亮堂新瓦房。`,
      };
    }

    if (!keptCane) {
      return {
        id: 'meng_qingyun',
        name: '蒙庆云',
        roleTitle: '原第四生产队老队长',
        yearsLabel: '1983 — 1995',
        portrait: '/assets/portraits/meng_qingyun_elder.png',
        fateTag: '补苗复林，重翠山坳',
        biography: `当年被削减改种旱粮的半面桐坡始终是他心头一道疤。一九八三年山林分包政策放活后，六十三岁的老队长背起竹篓上苗圃赊苗，带着四队后生在石缝坡角一棵棵补栽油桐与八角幼树；苦等了七个春秋，终于在古稀之年重新听见榨季漫山甘蔗牛车吱呀作响。`,
      };
    }

    return {
      id: 'meng_qingyun',
      name: '蒙庆云',
      roleTitle: '原第四生产队老队长',
      yearsLabel: '1983 — 1996',
      portrait: '/assets/portraits/meng_qingyun_elder.png',
      fateTag: '守山知性，桐花岁岁',
      biography: `一辈子摸透桂北石山土性，一九八三年分包林坡时，他挨块叮嘱四队后生“砍蔗不伤根，留桐莫贪快”。此后十余年老人仍改不了清晨揣着镰刀上山巡防火线的习惯，每逢八角挂果、桐籽入仓，总爱在老屋檐下请乡邻喝一碗自家熬的甘蔗姜茶。`,
    };
  })();

  // 12. 梁春莲（1957年25岁 → 1983年51岁，全部分支均用老年立绘）
  const chunlianEpilogue: CharacterEpilogue = (() => {
    const strongClinic = (nodes.slot_medical?.level ?? 0) >= 2;
    const protectedRush = hasFlag(g, 'double_rush_health_protected');

    if (w.medicalStation === 'private_clinic' && strongClinic) {
      const trustLine = protectedRush
        ? '当年双抢挑凉茶巡田、严防疟疾痢疾攒下的金字口碑十里八乡闻名'
        : '二十六年守着合作医疗室攒下的口碑十里八乡闻名';
      return {
        id: 'liang_chunlian',
        name: '梁春莲',
        roleTitle: '红旗村赤脚医生 · 乡村卫生员',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
        fateTag: '药箱常暖，仁心守灯',
        biography: `一九八四年合作医疗牌匾换作个体乡村卫生室，她靠自筹药费把那排木药柜稳稳守了下来。${trustLine}，八十年代末她考取乡村医生执业证，对五保老人和弱劳力户仍只收草药成本、常年赊账不催。九十年代末满头霜白，卫生室夜里那盏小灯依旧是全村最安神的亮光。`,
      };
    }

    if (w.medicalStation === 'dissolve') {
      return {
        id: 'liang_chunlian',
        name: '梁春莲',
        roleTitle: '原红旗大队赤脚医生',
        yearsLabel: '1983 — 1997',
        portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
        fateTag: '卸牌留药，夜叩必应',
        biography: `把合作医疗室铜锁钥匙交回大队部那晚，她在廊檐下站了很久。回自家承包田务农后，山里夜半娃发高烧、老人闹痢疾，乡亲们仍习惯摸黑敲响她家柴门——她拗不过半辈子情分，总自费常备退烧片与急救纱布，遇急症便连夜招呼拖拉机送乡卫生院，一生没真放下那只红十字药箱。`,
      };
    }

    return {
      id: 'liang_chunlian',
      name: '梁春莲',
      roleTitle: '红旗村乡村卫生员',
      yearsLabel: '1983 — 1998',
      portrait: '/assets/portraits/barefoot_doctor_lian_elder.png',
      fateTag: '半农半医，护佑山乡',
      biography: `集体工分补贴停发后，五十一岁的她白天侍弄自家几丘责任田，早晚便在堂屋药柜旁替乡亲量体温、配草药。八十年代末起她细心替村里新生娃娃建起免疫接种簿，又把当年在县防疫站学来的防疟防痢土洋法子传给了村里年轻媳妇，九十年代仍是山谷最靠得住的“梁医生”。`,
    };
  })();

  // 13. 覃国兴（1957年22岁 → 1983年48岁，独立成篇！）
  const guoxingEpilogue: CharacterEpilogue = (() => {
    const learnedWelding = hasFlag(g, 'welding');

    if (factoryChoice === 'keep_collective' && (effectiveIndustryLevel >= 2 || effectiveHadTractors)) {
      const craftLine = learnedWelding
        ? '把当年从一把电焊枪练起的硬功夫和二十亩对比试验田的较真劲全带进了车间'
        : '把在铁木农具间和试验田里磨出的扎实本事全带进了车间';
      return {
        id: 'qin_guoxing',
        name: '覃国兴',
        roleTitle: '原红旗大队农机与社队作坊负责人',
        yearsLabel: '1983 — 1999',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        fateTag: '守厂育徒，山坳铁骨',
        biography: `接过红旗村联营修配厂厂长担子后，四十八岁的他${craftLine}。农忙带机手替本村平价代耕，农闲跑县城揽下铸件、农具与蔗机配件单，每逢季末照旧把收支明细贴上晒谷场公示栏；九十年代带出二十多名本地师傅，硬是在喀斯特山坳里守出一方红火实业。`,
      };
    }

    if (factoryChoice === 'contract_director') {
      return {
        id: 'qin_guoxing',
        name: '覃国兴',
        roleTitle: '原红旗大队农机与社队作坊负责人',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        fateTag: '不入浑账，另兴农技',
        biography: `修配厂改由个人承包头两年，他原想留在车间替全村看住车床与大修质量；可待公私订单渐浑、承包租金越拖越薄，性子耿直的他愤然交回车间钥匙，转头去乡农技站跑遍桂北推广杂交良种与测土施肥。每回进村望见冷清旧厂门，这位老实汉子总忍不住长叹一声。`,
      };
    }

    if (factoryChoice === 'sell_divide' && effectiveIndustryLevel >= 1) {
      const weldNote = learnedWelding ? '与早年亲手架起来的电焊台' : '与半生攒下的修配工具';
      return {
        id: 'qin_guoxing',
        name: '覃国兴',
        roleTitle: '原红旗大队农机与社队作坊负责人',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/qin_guoxing_elder.png',
        fateTag: '炉凉艺在，转战农技',
        biography: `看着亲手一锤一瓦凑起来的作坊厂房${weldNote}按协议折价分款上了大锁，四十八岁的他蹲在门墩上闷抽完半包烟。次年他凭过硬的对比试验田经验与机修功夫进乡农技站推广杂交良种，农忙回到红旗村，谁家抽水机卡壳、稻田闹虫害，他拎起扳手依旧分文不取。`,
      };
    }

    return {
      id: 'qin_guoxing',
      name: '覃国兴',
      roleTitle: '原红旗大队农技与机耕骨干',
      yearsLabel: '1983 — 1998',
      portrait: '/assets/portraits/qin_guoxing_elder.png',
      fateTag: '良种兴农，心系田间',
      biography: `虽未能在集体年代办起成规模的社队大厂房，但他二十多年来在二十亩对比试验田里攒下的良种选育与农具改良功夫远近闻名。八十年代中叶被乡农技站聘为特约辅导员，骑着旧单车跑遍桂北推广矮秆良种与科学施底肥，成了十里八乡庄稼人最信服的“土专家”。`,
    };
  })();

  // 14. 阿禾（1957年12岁 → 1983年38岁，独立成篇！）
  const aheEpilogue: CharacterEpilogue = (() => {
    if (factoryChoice === 'keep_collective' && (effectiveHadTractors || effectiveIndustryLevel >= 2)) {
      return {
        id: 'ahe',
        name: '阿禾',
        roleTitle: '昔日河滩放牛娃 · 农机与机电骨干',
        yearsLabel: '1983 — 1999',
        portrait: '/assets/portraits/ahe_adult.png',
        fateTag: '铁牛生烟，扎根故土',
        biography: `从五七年十二岁光脚在河滩吹笛放牛，到冬夜在扫盲夜校一笔一画识字画电路、接过方向盘开遍河谷，红旗村一路托举着他长大。厂房与铁牛留在了集体联营名下，三十八岁的他出任村机耕队长兼电工，九十年代守着机鸣水声带出一拨年轻机手，把故乡山谷越修越亮堂。`,
      };
    }

    if (factoryChoice === 'contract_director') {
      return {
        id: 'ahe',
        name: '阿禾',
        roleTitle: '昔日河滩放牛娃 · 农机与机电骨干',
        yearsLabel: '1983 — 1998',
        portrait: '/assets/portraits/ahe_adult.png',
        fateTag: '街口修机，本色未改',
        biography: `大队修配厂承包走样后，不肯糊弄乡亲修车钱的阿禾扛着工具箱离开了老车间，在公社街口租起半间瓦房挂出“阿禾农机修理部”。凭着当年夜校学来的识字算账本事和过硬手艺，十里八乡的手扶机、柴油泵坏了全认他这块实在招牌，靠一双机油手稳稳撑起了一个家。`,
      };
    }

    if (factoryChoice === 'sell_divide' && effectiveHadTractors) {
      return {
        id: 'ahe',
        name: '阿禾',
        roleTitle: '昔日河滩放牛娃 · 农机与机电骨干',
        yearsLabel: '1983 — 1999',
        portrait: '/assets/portraits/ahe_adult.png',
        fateTag: '铁牛散尽，南下成师',
        biography: `亲手擦得锃亮的拖拉机按协议折卖分款那日，三十八岁的阿禾摸着冷透的铁牛机盖红了眼眶。八十年代末他背起工具包带着几名同村后生南下广东五金厂当上机修领班，每次腊月返乡总爱先去河滩走一遭，蹲在青石阶上给村里娃讲当年放牛、识字和开铁牛的滚烫旧时光。`,
      };
    }

    return {
      id: 'ahe',
      name: '阿禾',
      roleTitle: '昔日河滩放牛娃 · 农机与机电骨干',
      yearsLabel: '1983 — 1999',
      portrait: '/assets/portraits/ahe_adult.png',
      fateTag: '夜校起家，机电走四方',
      biography: `十二岁在河滩放牛时连自家名字都不会写，全靠大队扫盲夜校和农技班教会了他识字、算账与机电维修。八十年代末山坳里留不住满身手艺，他搭长途班车南下珠三角厂区站稳脚跟，逢年寄回汇款单，还总惦着托人替村小学添置新灯泡与电风扇。`,
    };
  })();

  // 15. 陈文静（1968年底插队20岁 → 1983年35岁，全分支与79考学→81返乡→83县农机站挂职自洽）
  const wenjingEpilogue: CharacterEpilogue = (() => {
    const transformed = Boolean(g.youth?.transformed);
    const strongSchool = (nodes.slot_education?.level ?? 0) >= 2;
    const keptFactory = factoryChoice === 'keep_collective';

    if (keptFactory && transformed) {
      return {
        id: 'chen_zhiqing',
        name: '陈文静',
        roleTitle: '原下乡知青 · 县农机技术站挂职干部',
        yearsLabel: '1983 — 1999',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        fateTag: '扎根山海，薪火两地',
        biography: `六八年冬背着算术书走进山谷、七九年考学深造、八一年返乡重唱山歌、八三年毕业后主动申请调回县农机技术站挂职协助红旗村。此后十余年她隔三差五骑着永久牌自行车翻山回联营修配厂帮徒弟校图纸、揽配件单，九十年代寄回的几箱新课本与绘图尺一直摆在翻新的红砖村小书架上。`,
      };
    }

    if (strongSchool || transformed) {
      return {
        id: 'chen_zhiqing',
        name: '陈文静',
        roleTitle: '原下乡知青 · 县农机技术站挂职干部',
        yearsLabel: '1983 — 1999',
        portrait: '/assets/portraits/chen_zhiqing_mature.png',
        fateTag: '青衫执教，念念红旗',
        biography: `一九八三年从院校毕业回县农机技术站挂职送别红旗大队后，她在县里带了两届农技培训班，后调回桂林中专执教。八九十年代里，凡红旗村考进县中、中专或南下求学的农家子弟，总在车站见过拎着热包子接站的“陈老师”；霜降得空她仍坐早班车翻山回村，与白发乡亲同吃一瓣老树沙田柚。`,
      };
    }

    return {
      id: 'chen_zhiqing',
      name: '陈文静',
      roleTitle: '原下乡知青 · 县农机技术站挂职干部',
      yearsLabel: '1983 — 1998',
      portrait: '/assets/portraits/chen_zhiqing_mature.png',
      fateTag: '挂职送别，旧卷余温',
      biography: `七九年考学离村、八一年返乡探望、八三年毕业回县农机站挂职并翻山送别红旗生产大队最后一程后，她不久调回桂林一家国营厂从事统计与技术档案工作，把当年插队磨破肘部的蓝布褂子和旧算术本压进了樟木箱底。九十年代中叶重返红旗山谷，临走前悄悄替村小学添置了一批新课桌。`,
    };
  })();

  // 16. 陆明德（1957年44岁 → 1983年70岁）
  const mingdeEpilogue: CharacterEpilogue = (() => {
    const heldTruth59 = hasFlag(g, 'lushan_1959_held_truth');
    const bowed59 = hasFlag(g, 'lushan_1959_bowed');

    if (heldTruth59 || (cleanCadre && !bowed59)) {
      return {
        id: 'lu_mingde',
        name: '陆明德',
        roleTitle: '原红旗人民公社党委书记',
        yearsLabel: '1983 — 1994',
        portrait: '/assets/portraits/lu_mingde_elder.png',
        fateTag: '退居二线，常赞实账',
        biography: `七十岁在政社分设前夕退居县里二线顾问，终于卸下当年层层压指标的沉重担子。老来在县城茶馆闲坐，每逢有人提起五八、五九年那段浮夸风潮，他总拍着大腿向晚辈感叹：“当年是我催得太急，全公社只有红旗村莫有成敢拿秤票、仓尺和实账跟我硬顶——保住四百八十户灶火，真是个难得的老实人！”`,
      };
    }

    if (bowed59 || !cleanCadre) {
      return {
        id: 'lu_mingde',
        name: '陆明德',
        roleTitle: '原红旗人民公社党委书记',
        yearsLabel: '1983 — 1993',
        portrait: '/assets/portraits/lu_mingde_elder.png',
        fateTag: '回首风涛，深愧基层',
        biography: `一九八三年交出公社党委书记担子后搬进县城老院养病。回首二十六年间层层加码与运动反复，老人常对着发黄的公社旧简报彻夜难眠；每逢红旗村旧部进城办事，他总拉着人反复致歉，唏嘘当年风头太紧、苦了埋头种地的基层干部和庄稼乡亲。`,
      };
    }

    return {
      id: 'lu_mingde',
      name: '陆明德',
      roleTitle: '原红旗人民公社党委书记',
      yearsLabel: '1983 — 1994',
      portrait: '/assets/portraits/lu_mingde_elder.png',
      fateTag: '旧印归档，山乡回望',
      biography: `一九八三年政社分设在即，七十岁的他把红旗人民公社那枚磨圆边角的老公章交回县档案馆。九十年代初坐班车路过红旗山谷，望着当年争辩不休的晒谷场、峡谷水库与成片青绿晚稻，在车窗边久久无言，只向身边年轻人低声说了句：“风来风去，到底还是庄稼人的实秤最靠得住。”`,
    };
  })();

  return [
    moEpilogue,
    fushengEpilogue,
    dequanEpilogue,
    yuezhenEpilogue,
    anheEpilogue,
    amanEpilogue,
    xiuyingEpilogue,
    shugenEpilogue,
    guilanEpilogue,
    shoushanEpilogue,
    qingyunEpilogue,
    chunlianEpilogue,
    guoxingEpilogue,
    aheEpilogue,
    wenjingEpilogue,
    mingdeEpilogue,
  ];
}

// ============================================================================
// 二、二十六年红旗村大事记（1957 秋 — 1983 春，按真实存档回放 13 个关键断面）
// ============================================================================

export interface ChronicleMilestone {
  yearLabel: string;
  heading: string;
  decisionNote: string;
  tone: 'steady' | 'scar' | 'turn';
}

export function buildTwentySixYearChronicle(g: GameState): ChronicleMilestone[] {
  const milestones: ChronicleMilestone[] = [];
  const d = g.disposalAct5;
  const w = d.welfareDirectives;

  // 1. 1957秋：初立七本账与合作社起步
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'steady';
    if (hasFlag(g, 'audit_1957_strict')) {
      parts.push('坚持湿谷折干、新旧麻袋分开扣皮，逐笔查清七本账底数');
    } else if (hasFlag(g, 'audit_1957_covered')) {
      parts.push('初秋账实差额曾一时遮掩平账，埋下日后核查隐患');
      tone = 'scar';
    } else if (hasFlag(g, 'audit_1957_deferred')) {
      parts.push('秋收急务当前，账实复核暂缓待冬闲续清');
    }

    if (hasFlag(g, 'weak_households_protected')) {
      parts.push('守住七成人头基本口粮与五保兜底');
    } else if (hasFlag(g, 'weak_households_neglected')) {
      parts.push('分配偏重强劳力工分，弱户过冬口粮一度吃紧');
      tone = 'scar';
    }

    if (hasFlag(g, 'women_mill_trial_approved')) {
      parts.push('试办水碓与互助托儿，解开百余名妇女手脚');
    } else if (hasFlag(g, 'women_mill_rejected')) {
      parts.push('未设公用水碓照护，妇女劳力仍多困于灶间夜磨');
    }

    if (hasFlag(g, 'mass_1957_marxism_fair_ledger')) parts.push('晒坪夜议定下男女同工同酬，牛具欠款分期还');
    else if (hasFlag(g, 'mass_1957_marxism_water_focus')) parts.push('夜会先议合力修渠，牛具旧款缓议');
    else if (hasFlag(g, 'mass_1957_marxism_hardline')) {
      parts.push('夜会上压下了追问牛具欠款的声音');
      tone = 'scar';
    }
    milestones.push({
      yearLabel: '1957秋',
      heading: '初立七账与合作社立规',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '接手红旗高级农业生产合作社，清点泥砖粮仓与八十头耕牛，本卷立规核账按常例行过。',
      tone,
    });
  }

  // 2. 1958秋：大炼钢铁、并社转轨与公社干部大会
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'steel_1958_protected_pots')) {
      parts.push('顶住风头护下四百八十户做饭铁锅，只收废铁旧犁凑数');
      tone = 'steady';
    } else if (hasFlag(g, 'steel_1958_smashed_pots')) {
      parts.push('为凑土高炉指标砸锅献铁，社员灶头元气大伤');
      tone = 'scar';
    }

    if (g.communeTransition?.executed) {
      parts.push('九月并入红旗人民公社生产大队，粮牛田债原数交割入册');
    }

    // over_quota_warning 会被后续干部会覆盖，不能倒推五八年的签字。
    if (hasFlag(g, 'debate_1958_leap')) parts.push('跃进大会商议估产与征购指标');

    if (hasFlag(g, 'mass_1958_three_guards')) parts.push('夜会议定秋收优先，外调木铁须打条');
    else if (hasFlag(g, 'mass_1958_rotation')) parts.push('夜会排下白天下田、夜里守炉的轮班表');
    else if (hasFlag(g, 'mass_1958_full_leap')) {
      parts.push('夜会决定增派壮劳力炼铁，木铁无偿调出');
      tone = 'scar';
    }
    if (hasTriggered(g, 'v7_fest_1958_spring_festival')) parts.push('这一年社里头回在俱乐部过春节');
    if (hasTriggered(g, 'v7_fest_1958_august_first')) parts.push('八一练兵夜，河滩摆开凉茶桶');
    milestones.push({
      yearLabel: '1958秋',
      heading: '铁锅高炉与并社转轨',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '高级社改制为红旗人民公社生产大队，旧章换新印，本卷并社与秋收按常例行过。',
      tone,
    });
  }

  // 3. 1959秋：庐山风声与公社食堂
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'lushan_1959_held_truth')) {
      parts.push('庐山反右倾风浪中咬牙守住实产秤票，拒绝虚报浮夸');
      tone = 'steady';
    } else if (hasFlag(g, 'lushan_1959_bowed')) {
      parts.push('畏于政治高压顺势抬高估产，加重了次年征购负担');
      tone = 'scar';
    }

    if (g.canteenPolicy === 'ration_ticket') {
      parts.push('食堂改行定额粮票，遏住敞开肚皮浪食');
    } else if (g.canteenPolicy === 'melon_veg_sub') {
      parts.push('以瓜菜代粮精打细算度日');
    } else if (g.canteenPolicy === 'open_feast') {
      parts.push('公共食堂放开饱食，仓底损耗骤增');
      tone = 'scar';
    }

    milestones.push({
      yearLabel: '1959秋',
      heading: '庐山风向与实报底线',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '公社高产催报声紧，本卷秋收估产与公共食堂按常例处置，未另留特记。',
      tone,
    });
  }

  // 4. 1960—1962：度荒救命、散食堂与《六十条》退赔
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'famine_1960_allout_saved')) {
      parts.push('十二条急信进村后全力抢调返销粮、匀粥保孤，稳住全村烟火');
      tone = 'steady';
    } else if (hasFlag(g, 'famine_1960_hidden_crisis')) {
      parts.push('荒月初期一度瞒报缺口，弱劳力户苦熬严冬');
      tone = 'scar';
    }

    if (g.canteenPolicy === 'dissolved') {
      parts.push('停办大食堂恢复各家灶火');
    }
    if (g.privatePlotsRestored) {
      parts.push('重划合法自留地与家庭副业');
    }
    if (hasFlag(g, 'sixty_debate_settled') || hasFlag(g, 'debate_1962_sixty')) {
      parts.push('落实《六十条》三级所有、队为基础与退赔清册');
    }

    if (hasTriggered(g, 'v7_fest_1961_famine_spring_festival')) parts.push('腊月牛棚边生起炭火，锅里熬着红薯粥');
    milestones.push({
      yearLabel: '1960—1962',
      heading: '荒月救灾与《六十条》回调',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '熬过艰难荒月，随着农村政策回调与生产队基本核算确立，山谷生计逐步缓过劲来。',
      tone,
    });
  }

  // 5. 1964春夏：集体养猪、护蔗与农田基建复苏
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'steady';
    if (hasFlag(g, 'mass_1963_four_pillars')) parts.push('冬夜议定同质同分，干部下地、补贴逐季上榜');
    else if (hasFlag(g, 'mass_1963_quota_first')) parts.push('冬夜议定先抓定额验收，男女记分由各队商议');
    else if (hasFlag(g, 'mass_1963_soft_eval')) parts.push('冬夜议罢仍沿用死分活评，干部出勤未另张榜');
    if (hasTriggered(g, 'v7_fest_1964_spring_song')) parts.push('荒年过后，山歌锣鼓又响起来');
    if (hasTriggered(g, 'v12_daily_1964_pig_farm')) {
      parts.push('立春在猪场商议养猪积肥的办法');
    }
    if (hasFlag(g, 'debate_1964_sugarcane')) {
      if (hasFlag(g, 'reduce_cane')) {
        parts.push('山坳甘蔗林坡被削减改种，现金副业一度收缩');
        tone = 'scar';
      } else {
        parts.push('据理保住四队甘蔗油桐林坡，稳住集体公积金现款来源');
      }
    }
    if (g.machinery?.electricMill) {
      parts.push('引入电碾磨房，省出大批农妇劳力');
    }

    milestones.push({
      yearLabel: '1963—1964',
      heading: '猪肥兴农与林坡保收',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '休养生息初见气象，各生产队照常清渠育肥、恢复村校，本卷按常例行过。',
      tone,
    });
  }

  // 6. 1965冬：工作队进村“四清”核账
  if (g.fourCleanups?.triggered || g.accounts?.custodyDiscrepancyUnresolved || hasFlag(g, 'subsidy_excess')) {
    const penalties = g.fourCleanups?.penaltiesApplied ?? [];
    const cleanPassed = g.fourCleanups?.completed && penalties.length === 0 && !g.accounts?.custodyDiscrepancyUnresolved;
    const note = cleanPassed
      ? '县工作队进村逐页抽核七本账、仓秤与干部补贴红线，全大队账实相符清白过关。'
      : penalties.length > 0
        ? `县工作队进村复核工分与仓库底账，对“${penalties.join('、')}”作出整改处分并立卷归档。`
        : g.fourCleanups?.verdictSummary
          ? `工作队进村清查账目与作风：${g.fourCleanups.verdictSummary}。`
          : '四清风声入村，大队对历年仓账与社务工分补贴开展自查复核。';
    milestones.push({
      yearLabel: '1965冬',
      heading: '工作队进村“四清”查账',
      decisionNote: note,
      tone: cleanPassed ? 'steady' : 'scar',
    });
  }

  // 7. 1966秋冬：破四旧与红卫兵大字报进村
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'four_olds_1966_preserved')) {
      parts.push('巧妙护下老祠堂木匾与陈年族谱，免遭焚毁');
      tone = 'steady';
    } else if (hasFlag(g, 'four_olds_1966_destroyed')) {
      parts.push('破四旧风潮中老匾族谱被砸毁，乡土旧物星散');
      tone = 'scar';
    }

    if (hasFlag(g, 'red_guard_1966_prepared')) {
      parts.push('提前封存原账迎检，以白纸黑字稳住队部大院');
    } else if (hasFlag(g, 'red_guard_1966_gate_clash')) {
      parts.push('队部门口与串联学生正面冲撞，风波骤紧');
      tone = 'scar';
    }

    if (hasFlag(g, 'debate_1966_red_guard_office')) {
      parts.push(
        hasFlag(g, 'red_guard_office_held')
          ? '队部辩论亮出铁账与《十六条》，化解夺章风波'
          : '队部风波中被迫退让，大队日常管事一度受掣',
      );
      if (!hasFlag(g, 'red_guard_office_held')) tone = 'scar';
    }

    if (hasFlag(g, 'mass_1966_civil_rules')) parts.push('晒坪夜会立下文斗规矩，禁抄家，护晚稻');
    else if (hasFlag(g, 'mass_1966_compromise_plaque')) parts.push('夜会议定收工再贴报，摘匾换标语，不进民宅');
    else if (hasFlag(g, 'mass_1966_storm_unleashed')) {
      parts.push('夜会后停工两日，大字报无据点名');
      tone = 'scar';
    }
    if (hasTriggered(g, 'v12_ld_1966_bombard_hq')) parts.push('《炮打司令部》的抄件传到村里');
    milestones.push({
      yearLabel: '1966秋',
      heading: '破四旧与队部大字报风浪',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '山外运动风浪涌进桂北山谷，大队部照公开《十六条》稳住秋收晒场，未另留冲突特记。',
      tone,
    });
  }

  // 8. 1967—1968：文斗春耕、群众裁断与革委会挂牌
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'prevented_1967_violence')) {
      parts.push('严禁捆绑武斗、守住晒坪文斗底线');
      tone = 'steady';
    } else if (hasFlag(g, 'allowed_1967_struggle_abuse')) {
      parts.push('晒谷场批斗失控伤及乡邻，干群裂痕难弥');
      tone = 'scar';
    }

    if (hasFlag(g, 'spring_committee')) {
      parts.push('春耕会上顶住派性干扰，保住早稻抢插农时');
    }
    if (g.massVerdictCompleted && g.massVerdict) {
      parts.push(
        g.massVerdict.veteran_captain === 'reinstate'
          ? '群众大会裁断留任老队长抓春耕'
          : '群众大会撤换老队长，春耕排工一度迟滞',
      );
      if (g.massVerdict.veteran_captain === 'dismiss') tone = 'scar';
    }

    if (hasTriggered(g, 'v12_ld_1967_criticize_liudeng')) parts.push('喇叭点名批“刘邓”，旧年的分配账又被翻出来');
    if (hasFlag(g, 'debate_1968_seven_three_held')) parts.push('七三布告传来，干部会拒派民兵进城，不签无据名单');
    else if (hasFlag(g, 'debate_1968_seven_three_limited_patrol')) parts.push('七三布告传来，十名民兵徒手守路口，名单留待查证');
    if (hasFlag(g, 'revcom_1968_balanced')) {
      parts.push('革委会挂牌顾全老中青平衡，稳住大队班子');
    } else if (hasFlag(g, 'revcom_1968_purged_veterans')) {
      parts.push('革委会改组排挤老骨干，基层老手大量靠边');
      tone = 'scar';
    }

    milestones.push({
      yearLabel: '1967—1968',
      heading: '春耕护村与革委会挂牌',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '动荡两年间全村咬牙护住春插秋收，基层组织变动按公社常例行过。',
      tone,
    });
  }

  // 9. 1969—1972：知青扎根、九一三传达与农机试水
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (g.youth?.arrived) {
      parts.push(
        g.youth.transformed
          ? '下乡知青与社员同吃同住融入山谷，补齐村校与修配人手'
          : '接收下乡知识青年安家落户，田间与夜校多了一群城里娃',
      );
    }

    if (hasTriggered(g, 'v7_fest_1969_mid_autumn')) parts.push('中秋知青和社员在晒坪分柚唱山歌');
    if (hasTriggered(g, 'v12_ld_1969_deng_down_liu_fate')) parts.push('霜降夜谈起刘少奇的处分和邓小平下放江西的消息');
    if (hasFlag(g, 'debate_1971_lin_biao_pragmatic')) {
      parts.push('九一三文件分片错峰传达，给晚稻秋收让路');
      tone = 'steady';
    } else if (hasFlag(g, 'debate_1971_lin_biao_extended_meetings')) {
      parts.push('干部会加开五天脱产批判会，推迟晚稻扫尾');
      tone = 'scar';
    } else if (hasFlag(g, 'lin_biao_1971_pragmatic')) {
      parts.push('九一三事件逐级传达后借势纠偏空头口号，把心思拉回种田');
      tone = 'steady';
    } else if (hasFlag(g, 'lin_biao_1971_empty_slogans')) {
      parts.push('九一三传达后仍陷漫长表态会，农事精力多有耗损');
      tone = 'scar';
    } else if (hasFlag(g, 'lin_biao_1971_steady') || hasFlag(g, 'lin_biao_branch_steady')) {
      parts.push('严守保密分级传达九一三文件，全村震惊却秩序未乱');
    }

    if (hasFlag(g, 'welding')) {
      parts.push('修配组添置电焊手艺，农机故障得以就地自修');
    }

    if (hasTriggered(g, 'v12_fest_1972_double_rush_victory')) parts.push('七二年双抢收工，河滩庆功分吃井水冰过的甜瓜');
    milestones.push({
      yearLabel: '1969—1972',
      heading: '知青入村与九一三震动',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '知青插队与九一三事件逐级传达先后入村，全大队按常例稳守农事与修配走过。',
      tone,
    });
  }

  // 10. 1974冬：批林“割尾巴”与峡谷小水电
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'tail_cutting_1974_refused')) {
      parts.push('顶住“割资本主义尾巴”压力，护住社员屋前菜园与家猪活路');
      tone = 'steady';
    } else if (hasFlag(g, 'tail_cutting_1974_soft')) {
      parts.push('以软法应付夜校批判，暗里替乡亲留住家庭副业余地');
      tone = 'steady';
    } else if (hasFlag(g, 'tail_cutting_1974_strict')) {
      parts.push('从严收缴自留地与家庭副业，农家零花现钱骤断');
      tone = 'scar';
    }

    if ((g.nodes.water_reservoir?.level ?? 0) >= 3) {
      parts.push('峡谷小水电合闸亮灯，深山晒谷场迎来雪亮白炽灯');
    } else if (hasFlag(g, 'debate_1974_mechanization')) {
      parts.push('县农机水利现场会商议山村机械化');
    }

    if (hasFlag(g, 'mass_1974_protected_sideline')) parts.push('冬至夜会准许屋后养猪鸡，守渠户可请假');
    else if (hasFlag(g, 'mass_1974_coop_sideline')) parts.push('冬至夜会议定家养队收，竹编交供销社代销');
    else if (hasFlag(g, 'mass_1974_strict_tail_cut')) {
      parts.push('冬至夜会限养猪鸡，竹编不准自行赶圩');
      tone = 'scar';
    }
    milestones.push({
      yearLabel: '1974冬',
      heading: '割尾巴风声与山谷亮灯',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '批林批孔与农田冬修并行，大队在副业尺度与水利建设间按常例行过。',
      tone,
    });
  }

  // 11. 1976秋冬：全村追悼大会与粉碎“四人帮”
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasTriggered(g, 'v7_fest_1975_open_air_cinema')) parts.push('七五年晒坪头回放了露天电影');
    if (hasTriggered(g, 'v12_ld_1976_criticize_deng_third_fall')) parts.push('雨水时节，村里传达“反击右倾翻案风”的消息');
    if (hasTriggered(g, 'v12_ld_1976_april_resolution')) parts.push('谷雨读到撤销邓小平职务、保留党籍的公报');
    if (hasFlag(g, 'mao_memorial_1976_completed')) {
      parts.push('九月降半旗在晒谷场肃立默哀三分钟，礼毕有序恢复晚稻管水秋收');
    } else if (hasFlag(g, 'mao_passing_1976_announced')) {
      parts.push('九月广播传来毛主席逝世的讣告');
    }

    // 十月的村内冲突与后来干部会的处置分开记，避免后一次签字抹掉前情。
    if (hasFlag(g, 'post_gang_1976_retaliated')) {
      parts.push('十月欢庆过后村内爆发翻旧账报复，新伤叠加旧怨');
      tone = 'scar';
    }
    if (hasFlag(g, 'debate_1976_post_gang_pragmatic')) {
      parts.push('十月后干部会议定逐件核查申诉，恢复按劳考工');
      if (tone !== 'scar') tone = 'steady';
    } else if (hasFlag(g, 'debate_1976_post_gang_deferred_review')) {
      parts.push('干部会暂缓登记旧案申诉，跟风青年停工写检讨');
      tone = 'scar';
    } else if (hasFlag(g, 'post_gang_1976_reconciled')) {
      parts.push('十月粉碎“四人帮”后平反错案、重整纪律，不搞新一轮报复株连');
      tone = 'steady';
    } else if (!hasFlag(g, 'post_gang_1976_retaliated')) {
      parts.push('十月锣鼓喜报传遍山谷，十年动荡画上句号');
    }

    if (hasTriggered(g, 'v12_rumor_1976_october_whisper')) parts.push('立冬茶摊有人低声猜测京城警卫调动，传闻未获证实');
    milestones.push({
      yearLabel: '1975—1976',
      heading: '九月追悼与十月转折',
      decisionNote: `${parts.join('；')}。`,
      tone,
    });
  }

  // 12. 1979—1981：三中全会春风、七十五号试水、冤案平反与莲花山歌
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'steady';
    if (hasTriggered(g, 'v12_ld_1979_rehab_deng_liu')) {
      parts.push('传达十一届三中全会公报，全村重心转回生产建设与增收');
    }
    if (hasFlag(g, 'debate_1979_reform_road_steady')) parts.push('干部会定下分组联产计酬，水渠机耕仍由队里统管');
    else if (hasFlag(g, 'debate_1979_reform_road_limited_trial')) parts.push('干部会只在三队远坡试行小段定额包工');
    if (hasFlag(g, 'mass_1980_pilot_terrace')) {
      parts.push('八〇年寒露夜照中发七十五号文件准三队高坡自愿试水包产、余队推行专业承包联产到组');
    } else if (hasFlag(g, 'mass_1980_steady_group')) {
      parts.push('八〇年寒露夜全村稳行专业承包与联产到组、水利农机集体统管');
    } else if (hasFlag(g, 'mass_1980_strict_collective')) {
      parts.push('八〇年寒露夜严守旧生产队统一派工，暂未松口包产试点');
      tone = 'turn';
    }
    if (hasTriggered(g, 'v12_ld_1981_liu_rehab_echo')) {
      parts.push('处暑重读为刘少奇平反的决议，乡亲们又谈起当年的大字报');
    }
    if (hasTriggered(g, 'v12_fest_1981_lianhua_mid_autumn')) {
      parts.push('霜降月夜重唱莲花山歌会，老中青与返乡知青共话二十四年风雨');
    }
    parts.push(`封账前夕全村识字率达 ${g.population.literacyRate.toFixed(1)}%`);

    milestones.push({
      yearLabel: '1979—1981',
      heading: '春风试水与山歌重响',
      decisionNote: `${parts.join('；')}。`,
      tone,
    });
  }

  // 13. 1982秋：一号文件落地、石潭警钟与分田前夜摸底
  if (
    hasFlag(g, 'mass_1982_unified_charter') ||
    hasFlag(g, 'mass_1982_pragmatic_transition') ||
    hasFlag(g, 'mass_1982_full_split_rush') ||
    hasTriggered(g, 'v13_era_1982_neighbor_canal_warning') ||
    hasTriggered(g, 'v13_mass_1982_split_eve')
  ) {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'v13_1982_verify_facts')) {
      parts.push('白露核清邻村石潭断水停机实情，提前复核固定财产卡片与干渠险段');
    } else if (hasFlag(g, 'v13_1982_draft_canal_pact')) {
      parts.push('白露引石潭警钟提前拟出《护渠轮水与农机统管试行约》');
    } else if (hasFlag(g, 'v13_1982_pause_split')) {
      parts.push('白露借石潭教训暂压分田议论，先抢晚稻归仓');
    }
    if (hasFlag(g, 'mass_1982_unified_charter')) {
      parts.push('霜降夜会预立“统分结合”四项底约，将连片搭阄、财产核卡、轮水清淤与五保防疫写入预备合同');
      tone = 'steady';
    } else if (hasFlag(g, 'mass_1982_pragmatic_transition')) {
      parts.push('霜降夜会先敲定田界连片、轮水清淤与五保供养三件急账，机厂医疗留待开春公决');
    } else if (hasFlag(g, 'mass_1982_full_split_rush')) {
      parts.push('霜降夜会顺潮拟开春从简分户包干，公共提留条框大幅放松');
      tone = 'scar';
    }
    milestones.push({
      yearLabel: '1982秋',
      heading: '一号文件与分田前夜',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '中央一号文件暨广西两项承包试行办法传抵红旗村，四队提前盘点公产与水渠底数。',
      tone,
    });
  }

  // 14. 1983春：雨水定盘大会、体制转轨四刀与最后群众大会封账
  {
    const parts: string[] = [];
    let tone: ChronicleMilestone['tone'] = 'turn';
    if (hasFlag(g, 'debate_1983_contract')) {
      if (hasFlag(g, 'contract_debate_consensus')) {
        parts.push('雨水干部大会定盘“统分结合”四条总纲，护住公产、路沟与五保底线');
      } else {
        parts.push('雨水干部大会未能就统分硬契达成共识，先分田清账后各议公事');
        tone = 'scar';
      }
    }
    if (d.landSplitSigned) {
      parts.push('三千亩耕地按肥瘦远近搭配包干到户');
    }
    if (d.factoryDisposalChoice === 'keep_collective') {
      parts.push('修配厂与农机留归集体统管联营');
      tone = 'steady';
    } else if (d.factoryDisposalChoice === 'contract_director') {
      parts.push('厂房设备签交厂长个人承包经营');
      tone = 'scar';
    } else if (d.factoryDisposalChoice === 'sell_divide') {
      parts.push('厂房机具清债折卖、余款按份分户');
    }

    const welfareNotes: string[] = [];
    if (w.fiveGuarantee === 'household_levy') welfareNotes.push('五保按户摊粮');
    else if (w.fiveGuarantee === 'stop_support') welfareNotes.push('停签集体五保单');
    if (w.medicalStation === 'private_clinic') welfareNotes.push('卫生室转个体诊所');
    else if (w.medicalStation === 'dissolve') welfareNotes.push('合作医疗室封门撤站');
    if (w.reservoirDredging === 'water_fee') welfareNotes.push('按亩收水费续保清淤');
    else if (w.reservoirDredging === 'unmaintained') welfareNotes.push('常年渠工班解散');

    if (welfareNotes.length > 0) {
      parts.push(`暮冬三单签定${welfareNotes.join('、')}`);
    }
    if (w.fiveGuarantee === 'stop_support' || w.reservoirDredging === 'unmaintained') {
      tone = 'scar';
    }

    if (d.finalAssemblyVote === 'unified_collective') {
      parts.push('最后群众大会表决走统分结合之路');
    } else if (d.finalAssemblyVote === 'split_household') {
      parts.push('最后群众大会表决全面分户自主，二十六年集体台账正式封卷');
    }

    milestones.push({
      yearLabel: '1983春',
      heading: '晒谷场封账与体制转轨',
      decisionNote:
        parts.length > 0
          ? `${parts.join('；')}。`
          : '红旗生产大队二十六年集体台账行至交接封卷关口，待签各册归档留存。',
      tone,
    });
  }

  return milestones;
}
