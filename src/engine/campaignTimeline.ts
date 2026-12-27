import type { CampaignChapterDef, GameState } from './types'
import { getSolarTerm, getSolarTermForYearSeason } from '../data/solarTerms'

export const CAMPAIGN_CHAPTERS:CampaignChapterDef[]=[
  {id:'1957_autumn',act:1,title:'秋收核账',seasons:[[1957,'autumn']]},
  {id:'1957_winter',act:1,title:'冬修',seasons:[[1957,'winter']]},
  {id:'1958_spring',act:1,title:'配对试种',seasons:[[1958,'spring']]},
  {id:'1958_summer',act:1,title:'双抢',seasons:[[1958,'summer']]},
  {id:'1958_autumn',act:1,title:'旧章换新章',seasons:[[1958,'autumn']]},
  {id:'1959_autumn',act:1,title:'食堂与口粮',seasons:[[1959,'summer'],[1959,'autumn']]},
  {id:'1962_spring',act:1,title:'退赔到队',seasons:[[1962,'spring']]},
  {id:'1963_winter',act:2,title:'冬修评工',seasons:[[1963,'winter']]},
  {id:'1964_autumn',act:2,title:'通电与蔗田',seasons:[[1964,'spring'],[1964,'autumn']]},
  {id:'1965_winter',act:2,title:'开门清账',seasons:[[1965,'winter']]},
  {id:'1966_summer',act:3,title:'田头议事',seasons:[[1966,'summer']]},
  {id:'1967_spring',act:3,title:'春耕复工',seasons:[[1967,'spring']]},
  {id:'1969_autumn',act:3,title:'同吃同住同劳动',seasons:[[1968,'winter'],[1969,'autumn']]},
  {id:'1972_summer',act:4,title:'良种与底肥',seasons:[[1971,'spring'],[1972,'summer']]},
  {id:'1976_autumn',act:4,title:'山里办厂',seasons:[[1974,'winter'],[1976,'autumn']]},
  {id:'1983_act5',act:5,title:'分田到户',seasons:[[1979,'spring'],[1983,'spring']]},
]
export const featuredSeasons=CAMPAIGN_CHAPTERS.flatMap((chapter,chapterIndex)=>
  chapter.seasons.map(([year,season])=>({year,season,chapterIndex,index:getSolarTermForYearSeason(year,season,0).index})))

export function enterTerm(s:GameState,index:number) {
  const t=getSolarTerm(index)
  const date=t.year*10000+t.month*100+t.day
  s.solarTermIndex=index
  s.season=t.season
  s.year=t.year
  s.act=getAct(t.year)
  s.industrialEra=t.year<1964?1:t.year<1971?2:3
  s.provinceTitle=date<19580305?'广西省':date<19651012?'广西僮族自治区':'广西壮族自治区'
  s.orgEra=date<19580901?'advanced_coop':t.year<1962?'commune_brigade':'team_accounting'
  if(t.seasonStep===0){
    s.zhugeliangMeetingHeldThisSeason=false
    if(t.season==='spring'){
      Object.assign(s.harvest,{year:t.year,earlyRiceActualJin:0,lateRiceActualJin:0,lateRiceEstimateJin:0,
        cornSweetPotatoJin:0,sugarcaneFreshJin:0,tungAndStarAniseYuan:0,statePurchaseQuotaJin:t.year===1959?(s.storyFlags.over_quota_warning?135000:95000):20000})
      s.granary.resaleQuotaAvailableJin=420000
      s.granary.moldLossYtdJin=0
      s.storyFlags.resale_frozen=s.storyFlags.spring_seed_short=s.storyFlags.late_seed_short=false
      s.trialPlot.active=false
      if(t.year===1964){
        Object.assign(s.machinery.permits,{pump:1,electricMill:1,fertilizer:2})
        for(const key of ['公社水利钢钎炸药批条','县农机电动排灌批条','县农机电动碾米机批条','公社武装部备案']) s.storyFlags[key]=true
      }
      if(t.year===1971){
        Object.assign(s.machinery.permits,{tractor:1,cement:3,fertilizer:5})
        for(const key of ['县水电局机电指标','县水利水泥石灰批条','县农建水泥指标','县农机机床指标','县人武部战备核准']) s.storyFlags[key]=true
        s.highYield.lodgingRisk=s.highYield.lateGreenRisk=true
      }
    }
    if(t.season==='winter'&&t.year===1965) s.fourCleanups.triggered=true
    if(t.season==='winter'&&t.year===1968&&!s.youth.arrived){
      Object.assign(s.youth,{arrived:true,count:24})
      s.population.totalPeople+=24
      s.population.cohorts.find(c=>c.id==='average')!.population+=24
    }
  }
}
function getAct(year:number){return year<1963?1:year<1966?2:year<1971?3:year<1979?4:5}
