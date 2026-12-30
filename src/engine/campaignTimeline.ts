import type { CampaignChapterDef, GameState, PoliticalState, PoliticalClimateMode } from './types'
import { getWeatherAwareBroadcastForTerm } from '../data/v7DailyAndFestivalEvents'
import { getSolarTerm, getSolarTermForYearSeason } from '../data/solarTerms'

export const CAMPAIGN_CHAPTERS:CampaignChapterDef[]=[
  {id:'1957_autumn',act:1,title:'秋收核账',seasons:[[1957,'autumn']]},
  {id:'1957_winter',act:1,title:'冬修与春节',seasons:[[1957,'winter']]},
  {id:'1958_spring',act:1,title:'配对试种',seasons:[[1958,'spring']]},
  {id:'1958_summer',act:1,title:'双抢与八一',seasons:[[1958,'summer']]},
  {id:'1958_autumn',act:1,title:'旧章换新章',seasons:[[1958,'autumn']]},
  {id:'1959_autumn',act:1,title:'食堂与反右倾',seasons:[[1959,'summer'],[1959,'autumn']]},
  {id:'1960_winter',act:1,title:'十二条抗荒',seasons:[[1960,'winter']]},
  {id:'1961_autumn',act:1,title:'渡荒借地',seasons:[[1961,'autumn']]},
  {id:'1962_spring',act:1,title:'退赔到队',seasons:[[1962,'spring']]},
  {id:'1963_winter',act:2,title:'冬修评工',seasons:[[1963,'winter']]},
  {id:'1964_autumn',act:2,title:'通电与蔗田',seasons:[[1964,'spring'],[1964,'autumn']]},
  {id:'1965_winter',act:2,title:'开门清账',seasons:[[1965,'winter']]},
  {id:'1966_summer',act:3,title:'风雨欲来',seasons:[[1966,'summer']]},
  {id:'1966_autumn',act:3,title:'红卫兵进村',seasons:[[1966,'autumn']]},
  {id:'1967_spring',act:3,title:'批斗与复工',seasons:[[1967,'spring']]},
  {id:'1967_autumn',act:3,title:'派系风雷',seasons:[[1967,'autumn']]},
  {id:'1968_summer',act:3,title:'血火之夏',seasons:[[1968,'summer']]},
  {id:'1969_autumn',act:3,title:'三同与作坊',seasons:[[1968,'winter'],[1969,'autumn']]},
  {id:'1971_autumn',act:4,title:'铁牛与九一三',seasons:[[1971,'spring'],[1971,'autumn'],[1972,'summer']]},
  {id:'1974_winter',act:4,title:'批林与亮灯',seasons:[[1974,'winter']]},
  {id:'1976_spring',act:4,title:'丙辰寒春',seasons:[[1976,'spring']]},
  {id:'1976_autumn',act:4,title:'巨星陨落与转折',seasons:[[1976,'autumn'],[1976,'winter']]},
  {id:'1979_spring',act:5,title:'风向已变',seasons:[[1979,'spring']]},
  {id:'1980_autumn',act:5,title:'七五试水',seasons:[[1980,'autumn']]},
  {id:'1981_autumn',act:5,title:'返城与处遗',seasons:[[1981,'autumn']]},
  {id:'1982_autumn',act:5,title:'分田前夜',seasons:[[1982,'autumn']]},
  {id:'1983_act5',act:5,title:'终章分合',seasons:[[1983,'spring']]},
]
export const featuredSeasons=CAMPAIGN_CHAPTERS.flatMap((chapter,chapterIndex)=>
  chapter.seasons.map(([year,season])=>({year,season,chapterIndex,index:getSolarTermForYearSeason(year,season,0).index})))

const intensity:Record<PoliticalClimateMode,number>={
  normal_construction:18,leap_frenzy:76,adjustment_recovery:32,four_cleanups:60,
  red_guard_storm:86,lin_biao_shock:54,criticize_tail:63,national_mourning:40,
  post_gang_turn:28,reform_transition:22,
}

// 用节气所在的公历月划界，小寒、大寒已跨入下一年。
const SCHEDULED_WEATHER_BY_LOCAL_TERM: Record<number, GameState['weatherState']> = {
  4: 'monsoon_rain',
  14: 'spring_drought',
  15: 'spring_drought',
  19: 'monsoon_rain',
  20: 'monsoon_rain',
  21: 'typhoon_gust',
}

export function politicalAt(
  index:number,
  flags:GameState['storyFlags'],
  prior?:PoliticalState,
  weatherStateOverride?:GameState['weatherState'],
):PoliticalState {
  const {year,month,season,seasonStep}=getSolarTerm(index)
  const ym=year*100+month
  const mourning=year===1976&&season==='autumn'&&Boolean(flags.mao_passing_1976_announced)&&!flags.mao_memorial_1976_completed
  const turn=ym>197610||(ym===197610&&seasonStep===5)
  const climate:PoliticalClimateMode=year>=1979?'reform_transition':turn?'post_gang_turn':
    mourning?'national_mourning':year>=1974?'criticize_tail':ym>=197108?'lin_biao_shock':
    ym>=196811?'normal_construction':ym>=196605?'red_guard_storm':ym>=196511?'four_cleanups':
    ym>=196011?'adjustment_recovery':ym>=195805?'leap_frenzy':'normal_construction'
  const base=intensity[climate]
  const previous=prior?.movementIntensity??base
  const movementIntensity=prior?.climate===climate
    ? previous+Math.sign(base-previous)*Math.min(2,Math.abs(base-previous)) : base
  let cadreStanding=prior?.cadreStanding??'active'
  if(ym===196811&&seasonStep===0&&cadreStanding!=='active')cadreStanding='reinstated_revcom'
  const localIndex=((Math.floor(index)%24)+24)%24
  const inferredWeather:GameState['weatherState']=weatherStateOverride
    ?? ((year===1957||year===1958)?(SCHEDULED_WEATHER_BY_LOCAL_TERM[localIndex]??'clear'):'clear')
  // 文件按名单当面传达，广播按季节、天气与政治气候严格自洽生成。
  const broadcastTicker=getWeatherAwareBroadcastForTerm({
    year,
    season,
    solarTermIndex:index,
    weatherState:inferredWeather,
    climate,
    halfMastMourning:mourning,
    storyFlags:flags,
  })
  return {climate,movementIntensity,cadreStanding,broadcastTicker,
    redGuardPresence:ym>=196608&&ym<=196808,bigCharacterPosters:ym>=196605&&!turn,
    struggleStageActive:(year===1966&&season==='autumn')||(year===1967&&season==='spring'),
    halfMastMourning:mourning,tailCuttingStrict:ym>=197411&&!turn&&!!prior?.tailCuttingStrict,
    sloganEfficiencyPenalty:climate==='lin_biao_shock'&&!flags.lin_biao_1971_pragmatic&&!flags.lin_biao_1971_steady?.14:0}
}

export function enterTerm(s:GameState,index:number) {
  s.activeFestival=null
  s.activeMourning=null
  s.timeOfDay='day'
  const t=getSolarTerm(index)
  const date=t.year*10000+t.month*100+t.day
  s.political=politicalAt(index,s.storyFlags,s.political)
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
