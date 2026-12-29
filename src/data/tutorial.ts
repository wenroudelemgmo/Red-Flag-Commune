/**
 * 1957年秋白露入职引导四步剧情对话（承接《初到红旗社：堂屋迎新与四队交底》茶叙序章）
 */

export interface TutorialDialogueStep {
  step: 1 | 2 | 3 | 4;
  id: 'briefing' | 'assembly' | 'sandbox_run' | 'briefcase_and_ledger';
  title: string;
  speakerName: string;
  speakerRole: string;
  portrait: string;
  spotlightTarget: 'chalkboard' | 'dock_assembly' | 'speed_controls' | 'dock_briefcase';
  lines: string[];
  actionHint: string;
}

export const TUTORIAL_STEPS: TutorialDialogueStep[] = [
  {
    step: 1,
    id: 'briefing',
    title: '堂屋茶叙散场：核清黑板报家底实数',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    spotlightTarget: 'chalkboard',
    lines: [
      '“有成支书，刚在堂屋听完四队和各摊骨干交底，我已把全社的紧要数字抄上了顶头这块大黑板报——六百全劳力、三百五十名能下地的半劳力，另有一百五十名姐妹还被夜舂和奶娃绊着脚。”',
      '“仓里二十一万斤干原粮刚够全村撑七十来天（两万八千斤稻种牛料另封不动），铁皮匣里两千六百块现钱分作八百公积金、三百公益金和一千五百生产费。今儿白露，离霜降开镰还有四个节气，支书随时瞄一眼黑板报，家底盈亏便都在心头了。”',
    ],
    actionHint: '核对上方黑板报中的口粮天数、资金分项与劳力底数，有谱后继续。',
  },
  {
    step: 2,
    id: 'assembly',
    title: '主持首次社员代表大会：定下秋收排工盘子',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    spotlightTarget: 'dock_assembly',
    lines: [
      '“支书，晒谷场那边铜钟敲响啦！韦树根、陆桂兰、潘寿山、蒙庆云四位队长，还有阿满叔、莫秀英和覃国兴他们二十一位社员代表全坐齐了，等着定今秋排工盘子呢！”',
      '“点开下方【社员代表大会】拨定农田、水利与副业比例——记住留出一成机动工防秋雨塌渠或抢晒急活；按社章凑够三分之二（十四席）赞成票再落红章，哪方有顾虑就当面跟他们算细账！”',
    ],
    actionHint: '点开下方【社员代表大会】，排好人手、算细账凑足三分之二赞成票并盖章。',
  },
  {
    step: 3,
    id: 'sandbox_run',
    title: '散会下地干活：启动沙盘看节气运转',
    speakerName: '梁福生',
    speakerRole: '红旗高级社社主任',
    portrait: '/assets/portraits/liang_fusheng.png',
    spotlightTarget: 'speed_controls',
    lines: [
      '“红章落定，四个队的社员扛起锄头扁担下地咯！支书点开顶栏【1×】推进（赶农时也可切 2×、3×），就能瞧见河谷稻浪、干渠走水和晒坪劳作随节气运转。”',
      '“路上凡遇寒露秋雨返潮、晒场争牛扯皮，或是区乡、县里送来红头急件，沙盘都会自动停住请支书拿主意。”',
    ],
    actionHint: '点击顶栏【1×】开启节气运转，留心田埂、水渠与突发事件。',
  },
  {
    step: 4,
    id: 'briefcase_and_ledger',
    title: '收好支书档案袋，静待霜降秋收决算',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    spotlightTarget: 'dock_briefcase',
    lines: [
      '“支书，头一桩返潮复秤办得亮堂，双联底单我已替你压进牛皮纸袋！往后随时点开下方【支书档案袋】查阅攒下的秤票、仓尺、走水记和同期政策——日后去公社或县里开大会交锋，全靠这些铁证撑腰！”',
      '“等霜降晚稻晒干归仓，咱再开【集体大账本】，把公粮、种饲、口粮和工分分值一笔笔算清封账。”',
    ],
    actionHint: '点开下方【支书档案袋】核看实据底单，霜降秋收后前往【集体大账本】决算。',
  },
];
