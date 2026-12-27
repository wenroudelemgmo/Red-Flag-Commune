/**
 * 1957年秋白露入职引导四步剧情对话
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
    title: '白露入职交底：盘清红旗社家底',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    spotlightTarget: 'chalkboard',
    lines: [
      '“有成支书，快进屋！我把社里的账匣全抱来了，墙上这块大黑板报刚抄好咱红旗高级社的实底——四百八十户、两千四百口人，四个生产队合起来三千亩坡谷田地。”',
      '“人手这边，全社有六百名全劳力、三百五十名能下地的半劳力；另有一百五十名妇女姐妹，夜里守着碓臼舂米推磨、白天拖着奶娃，眼下抽不开身出全勤。”',
      '“仓里头存着二十一万斤干原粮，刚够全村撑七十来天，储备粮眼下还是空的；另封着两万八千斤来年稻种和耕牛精料，这笔死粮万万动不得。钱匣子里合共两千六百元——八百公积金、三百公益金、一千五百生产费。”',
      '“今儿已是白露，晚稻抽穗在即，离霜降秋收入仓还有四个节气。支书先对着黑板报把这笔家底记牢，心里才好拿主意。”',
    ],
    actionHint: '核对上方黑板报中的人口、劳力、存粮与资金底数，心里有谱后继续。',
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
      '“支书，可算找着你了！四个生产队长、黄阿满老伯、莫秀英和覃国兴他们，二十一位社员代表全在晒场等着开季初大会、定今年秋收排工盘子呢！”',
      '“快点开下方【社员代表大会】，统筹好农田、水利和副业人手——听我一句，最好留出一成机动工，防桂北秋雨滑坡或抢晒急活；边拨滑块边瞅右边黑板报上的试算，别把耕牛和农时绷断了。”',
      '“按咱社章，这方案得攒足三分之二赞成票才算数！哪位代表心里有顾虑，你就当面找他们算细账讲明白，票数够了再落红章、散会下地干活！”',
    ],
    actionHint: '点开下方【社员代表大会】，排好本季人手、说服代表凑足三分之二赞成票并落章。',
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
      '“红章一落，大会散啦！各队社员扛着锄头扁担都已经下地干活去了。”',
      '“支书你点开顶栏的【1x 推进】，赶农时也可调到 2x 或 3x，让节气顺顺当当往前走；顺道多留意沙盘上各队田埂的活计、干渠流势和劳作人影。”',
      '“放心，路上要是碰上寒露秋雨返潮、地头抢晒扯皮，或是乡里公社来红头文件，沙盘都会自己停下来等你拿主意。”',
    ],
    actionHint: '点击顶栏【1x 推进】开启本季运转，随时盯紧田埂、水渠与突发事件。',
  },
  {
    step: 4,
    id: 'briefcase_and_ledger',
    title: '管好支书档案袋，静待霜降秋收算账',
    speakerName: '覃德全',
    speakerRole: '红旗高级社老会计',
    portrait: '/assets/portraits/qin_dequan.png',
    spotlightTarget: 'dock_briefcase',
    lines: [
      '“支书，头一桩返潮核账和地头事办妥，底单我也替你压进牛皮纸袋啦。”',
      '“往后你随时点开下方【支书档案袋】，翻一翻咱们攒下的复秤单、仓梁尺、走水记和民情底账——日后上乡里、去公社开会汇报，腰杆硬不硬全靠这些一笔一划的实据！”',
      '“等霜降晚稻打完收进仓，咱再点开【集体大账本】，把公粮、种饲、社员口粮和工分分值一笔笔算个明明白白。”',
    ],
    actionHint: '点开下方【支书档案袋】查阅已收存的实据底单，秋收后前往【集体大账本】决算。',
  },
];
