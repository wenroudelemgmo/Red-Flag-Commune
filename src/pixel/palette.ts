/**
 * 《红旗公社：生产大队》2D 像素风分层沙盘 — 统一色彩板与确定性伪随机工具
 * 配色取自 1950–70 年代广西桂北山水连环画与《星露谷》级温暖像素审美观：
 * 暖厚、清晰、层次分明、绝不刺眼。
 */

import type { Season } from '../engine/types';

export const TILE_SIZE = 32;
export const MAP_COLS = 52;
export const MAP_ROWS = 32;
export const WORLD_W = MAP_COLS * TILE_SIZE; // 1664
export const WORLD_H = MAP_ROWS * TILE_SIZE; // 1024

export interface SeasonPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainFar: string;
  mountainFarHi: string;
  mountainMid: string;
  mountainMidHi: string;
  grassBase: string;
  grassLight: string;
  grassDark: string;
  grassAccent: string;
  treeLeafDark: string;
  treeLeafMid: string;
  treeLeafLight: string;
  roadBase: string;
  roadEdge: string;
  roadHighlight: string;
  riverDeep: string;
  riverMid: string;
  riverFoam: string;
  paddySoil: string;
  paddyWater: string;
  paddyCropA: string;
  paddyCropB: string;
  slopeSoil: string;
  slopeCropA: string;
  slopeCropB: string;
  terraceSoil: string;
  terraceStone: string;
  terraceStoneDark: string;
  forestLeafA: string;
  forestLeafB: string;
  caneStalk: string;
  ambientTint: string;
}

export const SEASON_PALETTES: Record<Season, SeasonPalette> = {
  spring: {
    skyTop: '#9EC5CE',
    skyMid: '#C7DFE0',
    skyHorizon: '#E7E9D7',
    mountainFar: '#6C9493',
    mountainFarHi: '#85ABA8',
    mountainMid: '#4E7A69',
    mountainMidHi: '#67947E',
    grassBase: '#78A358',
    grassLight: '#8FB867',
    grassDark: '#618B46',
    grassAccent: '#A9CB75',
    treeLeafDark: '#36613A',
    treeLeafMid: '#4D7F49',
    treeLeafLight: '#6EA15A',
    roadBase: '#C8AE7E',
    roadEdge: '#A98D5E',
    roadHighlight: '#DCC59A',
    riverDeep: '#377E91',
    riverMid: '#4FA0B2',
    riverFoam: '#AEE1E8',
    paddySoil: '#698D87',
    paddyWater: '#5AA4B3',
    paddyCropA: '#79BC56',
    paddyCropB: '#9CD168',
    slopeSoil: '#99A15C',
    slopeCropA: '#7CA854',
    slopeCropB: '#9AC268',
    terraceSoil: '#B48458',
    terraceStone: '#9E9B8E',
    terraceStoneDark: '#6D6A60',
    forestLeafA: '#3B6F43',
    forestLeafB: '#538C4F',
    caneStalk: '#6FA952',
    ambientTint: 'rgba(220, 245, 232, 0.05)',
  },
  summer: {
    skyTop: '#7DB2CA',
    skyMid: '#AFD3DE',
    skyHorizon: '#E5E4CB',
    mountainFar: '#578384',
    mountainFarHi: '#6E9A98',
    mountainMid: '#3B6B56',
    mountainMidHi: '#52856A',
    grassBase: '#639448',
    grassLight: '#77AA56',
    grassDark: '#4D7B37',
    grassAccent: '#8BBF61',
    treeLeafDark: '#264E2E',
    treeLeafMid: '#3B6E3C',
    treeLeafLight: '#58904B',
    roadBase: '#C5A572',
    roadEdge: '#9E7F50',
    roadHighlight: '#D9BC8C',
    riverDeep: '#2C7287',
    riverMid: '#4495AA',
    riverFoam: '#9FD9E3',
    paddySoil: '#4C7A46',
    paddyWater: '#4B93A1',
    paddyCropA: '#4C923E',
    paddyCropB: '#6BB04E',
    slopeSoil: '#7E9648',
    slopeCropA: '#5A9B43',
    slopeCropB: '#77B552',
    terraceSoil: '#A9784B',
    terraceStone: '#969386',
    terraceStoneDark: '#67645A',
    forestLeafA: '#2D5E36',
    forestLeafB: '#447C42',
    caneStalk: '#569A44',
    ambientTint: 'rgba(255, 244, 200, 0.04)',
  },
  autumn: {
    skyTop: '#A8B8BD',
    skyMid: '#D8CEB3',
    skyHorizon: '#F0DEC0',
    mountainFar: '#6C8083',
    mountainFarHi: '#859696',
    mountainMid: '#566F5D',
    mountainMidHi: '#718A72',
    grassBase: '#8D9852',
    grassLight: '#A4AD60',
    grassDark: '#737F42',
    grassAccent: '#C0BA68',
    treeLeafDark: '#4B5E34',
    treeLeafMid: '#6E7F3E',
    treeLeafLight: '#B69A47',
    roadBase: '#CCA976',
    roadEdge: '#A38152',
    roadHighlight: '#E0C394',
    riverDeep: '#3A7485',
    riverMid: '#5392A2',
    riverFoam: '#B3D9DE',
    paddySoil: '#B99242',
    paddyWater: '#6F9A9B',
    paddyCropA: '#D5A338',
    paddyCropB: '#EBC254',
    slopeSoil: '#AE8E4D',
    slopeCropA: '#CC9A3B',
    slopeCropB: '#E1B752',
    terraceSoil: '#B78151',
    terraceStone: '#A19B8B',
    terraceStoneDark: '#6F6A5E',
    forestLeafA: '#4E6B3A',
    forestLeafB: '#778A42',
    caneStalk: '#8AA44C',
    ambientTint: 'rgba(245, 198, 108, 0.06)',
  },
  winter: {
    skyTop: '#9BA9B2',
    skyMid: '#C5CBD0',
    skyHorizon: '#DFE0D8',
    mountainFar: '#6A7B84',
    mountainFarHi: '#82939B',
    mountainMid: '#516362',
    mountainMidHi: '#687B78',
    grassBase: '#838866',
    grassLight: '#979B78',
    grassDark: '#6C7154',
    grassAccent: '#ABA884',
    treeLeafDark: '#3B4E3C',
    treeLeafMid: '#50654D',
    treeLeafLight: '#6A7D5E',
    roadBase: '#B9A382',
    roadEdge: '#958062',
    roadHighlight: '#CEBC9D',
    riverDeep: '#3B6678',
    riverMid: '#538294',
    riverFoam: '#B8D4DC',
    paddySoil: '#886E51',
    paddyWater: '#6B8B96',
    paddyCropA: '#9B7F5C',
    paddyCropB: '#765D42',
    slopeSoil: '#927858',
    slopeCropA: '#856C4E',
    slopeCropB: '#A38A68',
    terraceSoil: '#9E7452',
    terraceStone: '#99978E',
    terraceStoneDark: '#68665F',
    forestLeafA: '#3D573F',
    forestLeafB: '#546E4E',
    caneStalk: '#76834E',
    ambientTint: 'rgba(180, 200, 218, 0.09)',
  },
};

export function hash2D(x: number, y: number, seed = 1337): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
