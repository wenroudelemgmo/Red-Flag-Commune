import type { GameState, Season } from '../engine/types';
import { SEASON_PALETTES, type SeasonPalette } from './palette';

type Weather = GameState['weatherState'];
export interface IsoPalette extends SeasonPalette {
  soilDry:string; soilWet:string; warmRock:string; coolRock:string; mortar:string;
  wetStone:string; shadow:string; moss:string; mossDark:string; coping:string;
  stone:string; stoneHi:string; stoneShade:string; plotRidge:string; plotPatch:string;
  grainGold:string; windowLight:string;
}
const shared = {
  soilDry:'#C59F73',soilWet:'#6B6255',warmRock:'#A89881',coolRock:'#687783',mortar:'#716F67',
  wetStone:'#485F66',shadow:'#495264',moss:'#78905B',mossDark:'#506C50',coping:'#CDC3A9',
  stone:'#A7A59B',stoneHi:'#D4CDB7',stoneShade:'#827F78',plotRidge:'#A38861',plotPatch:'#B8AE7B',
  grainGold:'#DDA648',windowLight:'#F0CF87',
};
const seasonal:Record<Season,Partial<IsoPalette>> = {
  spring:{paddyWater:'#93BABC',paddySoil:'#7F9D8E',paddyCropA:'#9AB678',paddyCropB:'#C9D79B',
    soilWet:'#6A7569',plotPatch:'#8EAC85',moss:'#8CA374',warmRock:'#ABA48E',coolRock:'#78888B'},
  summer:{paddyCropA:'#658E53',paddyCropB:'#87A762',forestLeafA:'#406A4A',forestLeafB:'#668754',
    caneStalk:'#92A95C',moss:'#72935C',soilWet:'#586A5B',plotPatch:'#809356',wetStone:'#425C60'},
  autumn:{paddySoil:'#B48F48',paddyCropA:'#D9A94E',paddyCropB:'#ECC97C',grainGold:'#E9B657',
    warmRock:'#B6A083',coolRock:'#727C87',moss:'#7B895B',plotPatch:'#C2A366',plotRidge:'#927748',shadow:'#555367'},
  winter:{paddySoil:'#806956',slopeSoil:'#8F7560',paddyCropA:'#956F4E',paddyCropB:'#B28C65',
    soilDry:'#B49A7B',soilWet:'#685D57',moss:'#788370',mossDark:'#556759',stone:'#A0A199',
    stoneShade:'#7B8083',coolRock:'#77828C',plotRidge:'#73604F',plotPatch:'#95795E',windowLight:'#F4C774'},
};
const weathering:Record<Weather,Partial<IsoPalette>> = {
  clear:{},
  spring_drought:{skyHorizon:'#EADAB4',soilDry:'#C1A079',soilWet:'#918169',paddyWater:'#A2AD9B',
    paddySoil:'#B29D7D',paddyCropA:'#A3AA71',riverMid:'#759DA1',plotRidge:'#8B7159'},
  monsoon_rain:{skyTop:'#899CA9',skyMid:'#A4B8BC',skyHorizon:'#D4D7C8',mountainFar:'#809999',
    mountainMid:'#647F74',riverDeep:'#4C7376',riverMid:'#719597',riverFoam:'#CCDDCF',roadBase:'#AC9A79',
    soilWet:'#5F675A',wetStone:'#3F5659',stoneShade:'#6E7674'},
  typhoon_gust:{skyTop:'#718491',skyMid:'#92A3A7',skyHorizon:'#BFC6B9',mountainFar:'#748B8E',
    mountainMid:'#536B67',riverDeep:'#566F70',riverMid:'#81918A',riverFoam:'#E0DFCA',
    coolRock:'#5F7079',grassDark:'#48694D',wetStone:'#394F56',windowLight:'#E4BD7D'},
  cold_dew_wind:{skyTop:'#9BAAB9',skyMid:'#BAC4C9',skyHorizon:'#D9D9CE',mountainFar:'#7D9298',
    coolRock:'#778493',riverFoam:'#D5E0DB',grassLight:'#A6AC7A',paddyCropB:'#CAD1A0'},
};
const cache=new Map<string,IsoPalette>();
/** Authored material ramps. No filter or tint is applied to the completed image. */
export function getIsoPalette(season:Season,weather:Weather='clear'):IsoPalette {
  const key=season+':'+weather; let p=cache.get(key);
  if(!p){p=Object.freeze({...SEASON_PALETTES[season],...shared,...seasonal[season],...weathering[weather]});cache.set(key,p);}
  return p;
}
