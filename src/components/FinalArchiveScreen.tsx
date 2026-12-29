import { modalGateBlocked, useGameStore } from '../store/gameStore';
import { resolveEndingTapestry } from '../data';
import { SceneArt } from './EventModal';
import type { GameState } from '../engine/types';
import { ACT5_CUT3_WELFARE_DIRECTIVES as relief, ACT5_LEGACY_DIMENSIONS as dimensions, getAct5EndingArchive, type LegacyDimensionKey, type Act5EndingArchiveDetail } from '../data/act5Archive';
import { directiveKeys, factoryNames } from './Act5DisposalModal';
import { RedSeal } from './RedSeal';

const yuan=(n:number)=>n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
function yearbook(g:GameState,a:Act5EndingArchiveDetail){
  const d=g.disposalAct5,w=d.welfareDirectives;
  const scenes=a.timelineSnapshots.map(x=>({...x}));
  let lead=a.leadParagraph,epitaph=a.closingEpitaph;
  if(a.id==='sturdy_water_migration'&&w.reservoirDredging!=='water_fee'){
    lead='村口的青石水道没有因为一纸签字就消失。山塘和石堰还在，干渠却没续聘常年渠工。近水人家先灌上秧，尾水户过了春分还得商量谁先锄开堵口。靠几亩田能抵住荒月，留不住想找工钱的年轻人。';
    scenes[0].scene='春灌时，各户照前议各管田口，过去一起清干渠的渠工没再整队。旧石堰仍挡得住水，上下游却要为哪一段先挖、谁来出工重新商量。';
  }
  if(a.id==='fragmented_decline'){
    const factory=d.factoryDisposalChoice==='sell_divide'?'变卖款照册分了，留下的窄田由各户自己张罗农具。':d.factoryDisposalChoice==='contract_director'?'工坊交了个人承包，小户要用机具，须等承包人排活。':'工坊仍在公账名下，但散开的地块与逐户派工，让一台机器跑几趟也干不完往日一片田。';
    const water=w.reservoirDredging==='water_fee'?'水费契约仍在，渠首渠尾轮流出工；可旧堰底子薄，几段漏水渠年年要补。':'各家只清自家田口，雨季带进干渠的泥沙没人统筹，先吃亏的是尾田。';
    const care=w.medicalStation==='private_clinic'?'原卫生员自筹药费把诊所办下去，小病仍能就近看，重病的车钱和药钱却由各户现凑。':'卫生室交回钥匙后，有急病得翻山去乡里，叫不动车的只能等家人来背。';
    lead='旧渠、田亩、账房分别交到了不同的人手里。'+factory+water+'雨季和农忙一到，老弱户最先感到从前大家分担的差事如今压在了几双手上。';
    scenes[0].scene=factory+water;scenes[1].scene=care+'几场秋旱下来，远坡收成不稳。晒场上商量起到县城做工，先走的给后来人捎信。';
    epitaph='田埂一道一道隔开，渠水还得一路往下走。各家的新日子并不一样，哪一家受了难，村里人仍记得。';
  }
  return {lead,scenes,epitaph};
}
function marginNote(g:GameState,key:LegacyDimensionKey,value:number){
  const d=g.disposalAct5,w=d.welfareDirectives,meta=dimensions.find(x=>x.key===key)!;
  if(key==='landAndWater'&&w.reservoirDredging==='unmaintained')return '当年修下的水利没有随分田消失。但干渠、尾渠各归谁清，已经不能照旧名册派工。';
  if(key==='industryAndMachinery'&&d.factoryDisposalChoice==='sell_divide')return '固定财产已按处置协议出账。如今各户要请机手、碾米或送修，都须另找门路。';
  if(key==='educationAndHealth')return '封账时识字率 '+g.population.literacyRate.toFixed(1)+'%。'+(w.medicalStation==='private_clinic'?'医疗室转由医生自办，药费没有集体统付。':w.medicalStation==='dissolve'?'原医疗室撤销，往后的就诊与医药费用另行安排。':'医药去向尚待查。');
  if(key==='cohesionAndTrust'&&w.fiveGuarantee==='stop_support')return '五保统一供养单停签。乡亲间虽还有照应，老弱户的口粮却不再有旧章可循。';
  return value>=70?meta.highNote:value>=40?meta.midNote:meta.lowNote;
}
export function FinalArchiveScreen(){
  const {game:g,saveToLocal,enterVillageOffice}=useGameStore();
  const blocked = useGameStore(modalGateBlocked);
  if (blocked || g.phase !== 'final_archive') return null;
  const d=g.disposalAct5, detail=d.endingId?getAct5EndingArchive(d.endingId):undefined;
  const folio=detail?yearbook(g,detail):undefined;
  const works=Object.values(g.nodes).filter(n=>n.level>=2||(n.id.startsWith('slot_')&&n.level>0));
  return <main className="folio-backdrop archive z-40" role="dialog" aria-modal="true" aria-label="红旗村志"><article className="folio vintage-stationery"><div className="folio-body">
    <SceneArt src={resolveEndingTapestry(d.endingId)}/>
    <div className="flex items-center justify-between ledger-double-red pb-3"><div><small>广西 · 桂北乡村档案　永久留存</small><h1 className="text-xl sm:text-2xl text-[#86241e] font-bold">红旗村志 · 二十六年封账与后记</h1></div><RedSeal orgEra={g.orgEra} size={76} animate/></div>
    <article className="docket"><small>{detail?.eraTag??'红旗村 · 旧卷续记'}</small><h2 className="text-2xl font-bold">{detail?.headline??d.endingHeadline??'旧簿待考'}</h2>
      {folio?<p className="font-fangsong leading-7">{folio.lead}</p>:d.endingChronicle?.map((p,i)=><p key={i}>{p}</p>)}</article>
    <section className="docket"><h3>一九八三年 · 晒谷场签字存根</h3><p>{d.landSplitSigned?'土地集体所有，承包经营到户。':'土地底册未见签印。'} 机厂：{d.factoryDisposalChoice?factoryNames[d.factoryDisposalChoice]:'未记'}。{d.distributedYuan!=null&&'折卖实分 '+yuan(d.distributedYuan)+' 元。'}</p>
      {directiveKeys.map(k=><p key={k}><strong>{relief.items[k].title}</strong>　{relief.items[k].options.find(o=>o.id===d.welfareDirectives[k])?.title??'未记'}</p>)}
      <p>最后表决：{d.finalAssemblyVote==='split_household'?'各户自主经营':d.finalAssemblyVote==='unified_collective'?'分田到户，余下公事合议统管':'未记'}。</p>
    </section>
    <section className="docket"><h3>四笔家底 · 封账人旁注</h3><div className="grid md:grid-cols-2 gap-3">{dimensions.map(m=>{
      const v=d.legacyDimensions?.[m.key];
      return <section key={m.key} className="border-t border-stone-400 pt-1"><h4>{m.title}</h4><small>{m.subtitle}</small><p>{typeof v==='number'?marginNote(g,m.key,v):'此项旧册未载，暂不定论。'}</p></section>;
    })}</div></section>
    {folio&&<section className="docket"><h3>一九八四年以后 · 村志剪影</h3><ol>{folio.scenes.map(x=><li key={x.year} className="mb-3"><strong>{x.year}</strong><p className="font-fangsong leading-7">{x.scene}</p></li>)}</ol><p className="ledger-double-red pt-2 ink-text">{folio.epitaph}</p></section>}
    <details className="docket"><summary className="cursor-pointer font-bold">翻查村库实物、现款与工程底单</summary>
      <p>识字率 {g.population.literacyRate.toFixed(1)}%　仓粮 {Math.round(g.granary.edibleGrainJin).toLocaleString('zh-CN')} 斤　现款 {yuan(g.accounts.cashYuan)} 元</p>
      <p>固定财产 {yuan(g.accounts.fixedAssetsYuan)} 元；留村手扶机 {g.machinery.handTractors} 台、柴油泵 {g.machinery.dieselPumps} 台。</p><p>存续工程：{works.map(x=>x.name).join('、')||'无在册扩建工程'}。</p></details>
    </div>
    <footer className="flex flex-wrap justify-between gap-2 border-t border-stone-500 p-3"><button className="btn-ink-ticket p-2" onClick={saveToLocal}>封存本卷</button><button className="btn-red-seal px-5 py-2" onClick={enterVillageOffice}>另启新卷（一九五七年秋）</button></footer>
  </article></main>;
}
