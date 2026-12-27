import React, { useRef, useState } from 'react';
import {
  Droplets,
  Hammer,
  Shield,
  ToggleLeft,
  ToggleRight,
  Users,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { CropFocus, MapNodeId, MapNodeState, Season } from '../engine/types';
import { getNextBlueprint, NODE_UPGRADE_BLUEPRINTS } from '../data';
import { computeHydraulicEffectiveCoverage } from '../engine';

/** 四季田块多边形染色（春水光 → 夏浓绿 → 秋金黄 → 冬褐土） */
const SEASON_FIELD_STYLE: Record<
  Season,
  { paddy: string; slope: string; terrace: string; forest: string; filter: string }
> = {
  spring: {
    paddy: 'rgba(116, 178, 172, 0.34)',   // 春耕水光泛青
    slope: 'rgba(130, 176, 98, 0.28)',
    terrace: 'rgba(154, 168, 92, 0.24)',
    forest: 'rgba(62, 124, 78, 0.24)',
    filter: 'saturate(1.08) brightness(1.02)',
  },
  summer: {
    paddy: 'rgba(66, 146, 78, 0.34)',     // 夏绿抽穗
    slope: 'rgba(84, 152, 72, 0.30)',
    terrace: 'rgba(108, 148, 70, 0.26)',
    forest: 'rgba(44, 108, 60, 0.28)',
    filter: 'saturate(1.16) contrast(1.03)',
  },
  autumn: {
    paddy: 'rgba(218, 170, 56, 0.36)',    // 秋收金黄
    slope: 'rgba(204, 156, 58, 0.30)',
    terrace: 'rgba(196, 140, 62, 0.28)',
    forest: 'rgba(128, 118, 54, 0.22)',
    filter: 'sepia(0.16) saturate(1.1) brightness(0.99)',
  },
  winter: {
    paddy: 'rgba(146, 116, 82, 0.32)',    // 冬翻褐土
    slope: 'rgba(138, 112, 82, 0.30)',
    terrace: 'rgba(132, 106, 80, 0.28)',
    forest: 'rgba(72, 92, 70, 0.24)',
    filter: 'saturate(0.76) brightness(0.95) contrast(1.02)',
  },
};

/** 贴合 karst_valley_base.png 真实地形的四生产队交互多边形 */
const FARMLAND_POLYGONS: Record<
  'team1_valley' | 'team2_slope' | 'team3_terrace' | 'team4_forestry',
  { d: string; workerOffsets: Array<[number, number]> }
> = {
  team1_valley: {
    d: 'M 195 515 Q 290 468 425 485 Q 485 520 468 605 Q 390 662 248 648 Q 168 608 195 515 Z',
    workerOffsets: [
      [-55, -18],
      [25, 22],
      [-15, 42],
    ],
  },
  team2_slope: {
    d: 'M 588 386 Q 710 342 872 365 Q 942 408 912 468 Q 775 496 616 468 Q 558 432 588 386 Z',
    workerOffsets: [
      [-64, 10],
      [42, -12],
      [10, 28],
    ],
  },
  team3_terrace: {
    d: 'M 985 186 Q 1125 138 1320 158 Q 1386 218 1335 286 Q 1165 304 995 268 Q 950 228 985 186 Z',
    workerOffsets: [
      [-65, 8],
      [35, -14],
      [55, 24],
    ],
  },
  team4_forestry: {
    d: 'M 1142 360 Q 1270 326 1418 358 Q 1456 435 1412 496 Q 1275 516 1152 478 Q 1112 422 1142 360 Z',
    workerOffsets: [
      [-48, 12],
      [38, -8],
    ],
  },
};

const CROP_LABEL: Record<CropFocus, string> = {
  double_rice: '双季水稻',
  single_rice_corn: '一季稻套种玉米',
  corn_sweetpotato: '高坡玉米红薯',
  cash_sugarcane: '甘蔗油桐八角',
};

function getNodeSprite(node: MapNodeState): string | null {
  if (node.id === 'hq_granary') {
    return node.level >= 2 ? '/assets/map/node_granary_t2.png' : '/assets/map/node_granary_t1.png';
  }
  if (node.id === 'water_reservoir' && node.level >= 1) return '/assets/map/node_reservoir_t1.png';
  if (node.id === 'water_canal' && node.level >= 2) return '/assets/map/node_canal_t2.png';
  if (node.id === 'slot_education' && node.level >= 1) return '/assets/map/node_school_t1.png';
  if (node.id === 'slot_medical' && node.level >= 1) return '/assets/map/node_clinic_t1.png';
  if (node.id === 'slot_industry' && node.level >= 1) return '/assets/map/node_mill_t1.png';
  if (node.id === 'slot_militia' && node.level >= 1) return '/assets/map/node_militia_t1.png';
  if (node.id === 'team3_terrace' && node.level >= 2) return '/assets/map/node_terrace_t2.png';
  if (node.id === 'team4_forestry' && node.level >= 2) return '/assets/map/node_forestry_t2.png';

  const bps = NODE_UPGRADE_BLUEPRINTS[node.id] ?? [];
  const exact = bps.find((b) => b.targetLevel === node.level && b.assetImage);
  return exact?.assetImage ?? null;
}

function describeWaterStatus(nodeId: MapNodeId, coverage: number): string {
  if (nodeId === 'team1_valley') {
    return coverage >= 0.7 ? '靠近河谷溪流，自流引水尚足' : '溪口田埂年久失修，需清淤护渠';
  }
  if (nodeId === 'team2_slope') {
    if (coverage >= 0.55) return '干渠来水顺畅，中上段缓坡能保墒';
    if (coverage >= 0.25) return '土渠沿程渗漏厉害，渠尾旱坡浇水吃紧';
    return '土渠渗漏严重、来水难到渠尾，旱坡多靠望天';
  }
  if (nodeId === 'team3_terrace') {
    if (coverage >= 0.35) return '石堰蓄墒渐见成效，仍须省水种杂粮';
    return '土渠渗漏厉害，山坡高田引不上水，遇旱易跑墒';
  }
  return '山坳林坡以蓄雨保土为主';
}

/**
 * 100% 全屏广西喀斯特动态分层沙盘（彻底砍掉右侧 ERP 栏与灰白丑圆圈）
 * - 统一复古连环画水彩+木刻线条画风 + 四季自然变色多边形
 * - 动态流动水渠线 + 动态移动劳作小人与小红旗 + 竣工落成红绸动效
 * - 点击节点在附近弹出精致手写草纸便签浮卡，点击空白关闭
 */
export const KarstSandboxMap: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const selectedNodeId = useGameStore((s) => s.selectedNodeId);
  const selectNode = useGameStore((s) => s.selectNode);
  const toggleNodeBusyIdle = useGameStore((s) => s.toggleNodeBusyIdle);
  const upgradeCelebration = useGameStore((s) => s.upgradeCelebration);
  const setAssemblyModalOpen = useGameStore((s) => s.setAssemblyModalOpen);
  const setInfraSupplyModalOpen = useGameStore((s) => s.setInfraSupplyModalOpen);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<MapNodeId | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<{ x: number; y: number } | null>(null);
  const [failedSprites, setFailedSprites] = useState<Record<string, boolean>>({});

  const seasonStyle = SEASON_FIELD_STYLE[game.season];
  const hydraulics = computeHydraulicEffectiveCoverage(game.nodes);
  const nodeList = Object.values(game.nodes);
  const isWorking = game.phase === 'season_running' && game.speed > 0;
  const isStoneCanal = game.nodes.water_canal.level >= 2;
  const selectedNode = selectedNodeId ? game.nodes[selectedNodeId] : null;

  const handleNodeClick = (e: React.MouseEvent, node: MapNodeState) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setPopoverAnchor({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    } else {
      setPopoverAnchor({ x: 420, y: 260 });
    }
    selectNode(selectedNodeId === node.id ? null : node.id);
  };

  return (
    <main
      ref={containerRef}
      onClick={() => selectNode(null)}
      className="relative flex-1 w-full h-full overflow-hidden select-none bg-[#CBB992]"
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block transition-all duration-700"
        style={{ filter: seasonStyle.filter }}
      >
        <defs>
          <radialGradient id="parchmentVignette" cx="50%" cy="50%" r="68%">
            <stop offset="68%" stopColor="rgba(42,30,16,0)" />
            <stop offset="100%" stopColor="rgba(42,30,16,0.28)" />
          </radialGradient>
          <filter id="warmWoodblockShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#2A1D10" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* 1. 手绘喀斯特地形底图（保留并作为统一底画） */}
        <image
          href="/assets/map/karst_valley_base.png"
          x="0"
          y="0"
          width="1600"
          height="900"
          preserveAspectRatio="xMidYMid slice"
        />

        {/* 2. 四季自然变色可交互农田多边形区块（悬停/选中柔和描边高亮） */}
        {(['team1_valley', 'team2_slope', 'team3_terrace', 'team4_forestry'] as const).map(
          (fid) => {
            const node = game.nodes[fid];
            const poly = FARMLAND_POLYGONS[fid];
            const fill =
              fid === 'team1_valley'
                ? seasonStyle.paddy
                : fid === 'team2_slope'
                ? seasonStyle.slope
                : fid === 'team3_terrace'
                ? seasonStyle.terrace
                : seasonStyle.forest;
            const active = selectedNodeId === fid || hoveredNodeId === fid;

            return (
              <g
                key={`poly-${fid}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNodeId(fid)}
                onMouseLeave={() => setHoveredNodeId((prev) => (prev === fid ? null : prev))}
                onClick={(e) => handleNodeClick(e, node)}
              >
                <path
                  d={poly.d}
                  fill={fill}
                  stroke={active ? '#FFF1C2' : '#4E3C26'}
                  strokeWidth={active ? 3.5 : 1.5}
                  strokeDasharray={active ? 'none' : '8 6'}
                  strokeOpacity={active ? 0.95 : 0.42}
                  className="transition-all duration-300"
                />

                {/* 三队梯田升级后叠画青石等高堰线 */}
                {fid === 'team3_terrace' && node.level >= 2 && (
                  <g opacity="0.72" pointerEvents="none">
                    <path d="M 1020 198 Q 1165 170 1308 186" fill="none" stroke="#6E7B78" strokeWidth="4" />
                    <path d="M 1005 228 Q 1165 202 1326 218" fill="none" stroke="#6E7B78" strokeWidth="4" />
                    <path d="M 1015 258 Q 1165 236 1315 250" fill="none" stroke="#6E7B78" strokeWidth="4" />
                  </g>
                )}

                {/* 劳作中的简笔农人与挥动小红旗动画 */}
                {poly.workerOffsets.map(([ox, oy], idx) => (
                  <g
                    key={idx}
                    transform={`translate(${node.x + ox}, ${node.y + oy})`}
                    pointerEvents="none"
                  >
                    <g
                      className={isWorking ? 'animate-worker-bob' : ''}
                      style={{ animationDelay: `${idx * 0.45}s` }}
                    >
                      {/* 简笔戴斗笠劳作小人 */}
                      <ellipse cx="0" cy="8" rx="6" ry="2.2" fill="rgba(34,24,14,0.32)" />
                      <line x1="0" y1="7" x2="0" y2="-3" stroke="#233246" strokeWidth="3" strokeLinecap="round" />
                      <line x1="-5" y1="1" x2="6" y2="-2" stroke="#5A3A22" strokeWidth="1.8" strokeLinecap="round" />
                      {/* 竹编斗笠 */}
                      <path d="M -7 -4 L 0 -9 L 7 -4 Z" fill="#E3C47C" stroke="#5A3A22" strokeWidth="1" />
                    </g>
                  </g>
                ))}
              </g>
            );
          },
        )}

        {/* 3. 动态水流河溪与输水干支渠脉络（土渠断续浅色 → 石渠清澈连贯蓝线） */}
        <g pointerEvents="none">
          {/* 左河谷自然溪水微光 */}
          <path
            d="M 188 345 C 148 445, 118 575, 142 715 C 155 775, 225 845, 310 895"
            fill="none"
            stroke="#8FD0DA"
            strokeWidth="4"
            strokeDasharray="14 22"
            strokeLinecap="round"
            opacity="0.55"
            className="animate-water-slow"
          />

          {/* 输水干渠底层渠床：峡谷水口(460,265) -> 输水干线(695,315) -> 三队高坡(1170,215) */}
          <path
            d="M 460 265 Q 575 292 695 315 Q 925 292 1155 222"
            fill="none"
            stroke={isStoneCanal ? '#4C5F66' : '#8A6B43'}
            strokeWidth={isStoneCanal ? 12 : 8}
            strokeLinecap="round"
            opacity="0.82"
          />
          {/* 动态流动水纹线 */}
          <path
            d="M 460 265 Q 575 292 695 315 Q 925 292 1155 222"
            fill="none"
            stroke={isStoneCanal ? '#6EC8DC' : '#C9AE79'}
            strokeWidth={isStoneCanal ? 5.5 : 3.5}
            strokeDasharray={isStoneCanal ? '18 10' : '7 15'}
            strokeLinecap="round"
            opacity={isStoneCanal ? 0.95 : 0.72}
            className={isStoneCanal ? 'animate-water-flow' : 'animate-water-slow'}
          />

          {/* 二队缓坡支渠：输水干线(695,315) -> 二队缓坡(760,415) */}
          <path
            d="M 695 315 Q 726 368 760 415"
            fill="none"
            stroke={hydraulics.team2_slope >= 0.5 ? '#58B9CE' : '#A98A58'}
            strokeWidth={hydraulics.team2_slope >= 0.5 ? 5 : 3.5}
            strokeDasharray={hydraulics.team2_slope >= 0.5 ? '14 8' : '6 12'}
            strokeLinecap="round"
            opacity="0.88"
            className={hydraulics.team2_slope >= 0.5 ? 'animate-water-flow' : 'animate-water-slow'}
          />
        </g>

        {/* 4. 11 个固定拓扑地标（木刻建筑立绘 / 测绘木桩 / 复古木匾 + 施工进度 + 落成红绸） */}
        {nodeList.map((node) => {
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNodeId === node.id;
          const sprite = getNodeSprite(node);
          const showSprite = Boolean(sprite && !failedSprites[sprite]);
          const pct =
            node.underConstruction && node.constructionRequired > 0
              ? Math.min(
                  100,
                  Math.round((node.constructionProgress / node.constructionRequired) * 100),
                )
              : 0;
          const celebrating = upgradeCelebration?.nodeId === node.id;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId((prev) => (prev === node.id ? null : prev))}
              onClick={(e) => handleNodeClick(e, node)}
            >
              {/* 柔和地形选中圈（无白底丑圆，仅淡淡的印泥红描边） */}
              {(isSelected || isHovered) && (
                <ellipse
                  cx="0"
                  cy="6"
                  rx="62"
                  ry="24"
                  fill={isSelected ? 'rgba(185, 43, 39, 0.14)' : 'rgba(255, 241, 194, 0.14)'}
                  stroke={isSelected ? '#B92B27' : '#FFF1C2'}
                  strokeWidth={isSelected ? 2.8 : 2}
                  strokeDasharray="6 4"
                />
              )}

              {/* 节点主体视觉：已建建筑贴图 / 农田红旗木桩 / 未建测绘桩基 */}
              {showSprite && sprite ? (
                <g filter="url(#warmWoodblockShadow)">
                  <ellipse cx="0" cy="10" rx="44" ry="14" fill="rgba(42,28,14,0.28)" />
                  <image
                    href={sprite}
                    x="-54"
                    y="-78"
                    width="108"
                    height="96"
                    preserveAspectRatio="xMidYMid meet"
                    onError={() =>
                      setFailedSprites((prev) => ({ ...prev, [sprite]: true }))
                    }
                  />
                </g>
              ) : node.category === 'farmland' ? (
                /* 农田木刻红旗标桩 */
                <g filter="url(#warmWoodblockShadow)">
                  <ellipse cx="0" cy="6" rx="16" ry="5" fill="rgba(42,28,14,0.32)" />
                  <line x1="0" y1="6" x2="0" y2="-32" stroke="#3B2514" strokeWidth="3.2" strokeLinecap="round" />
                  <g className={isWorking ? 'animate-flag-wave' : ''}>
                    <path
                      d="M 1 -31 L 28 -24 L 22 -18 L 28 -12 L 1 -10 Z"
                      fill="#B92B27"
                      stroke="#6E1613"
                      strokeWidth="1"
                    />
                    <circle cx="10" cy="-21" r="2.2" fill="#F5D37A" />
                  </g>
                </g>
              ) : node.category === 'hydraulic' ? (
                /* 水利闸口木石标桩 */
                <g filter="url(#warmWoodblockShadow)">
                  <ellipse cx="0" cy="6" rx="22" ry="7" fill="rgba(34,48,54,0.34)" />
                  <rect x="-16" y="-18" width="32" height="22" rx="2" fill="#7D725F" stroke="#3A2F24" strokeWidth="2" />
                  <rect x="-7" y="-12" width="14" height="16" fill="#468A9E" stroke="#2C525E" strokeWidth="1.2" />
                  <line x1="-18" y1="-18" x2="18" y2="-18" stroke="#5A3A22" strokeWidth="3.5" strokeLinecap="round" />
                </g>
              ) : (
                /* 未建基建点：手绘木质测绘地桩（彻底告别丑白圆“空槽”！） */
                <g opacity="0.92">
                  <ellipse cx="0" cy="5" rx="24" ry="8" fill="rgba(68,48,26,0.22)" stroke="#6B5133" strokeWidth="1.2" strokeDasharray="4 3" />
                  <line x1="-12" y1="4" x2="-12" y2="-12" stroke="#5A3A22" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="12" y1="4" x2="12" y2="-12" stroke="#5A3A22" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="-14" y1="-8" x2="14" y2="-8" stroke="#B92B27" strokeWidth="1.6" strokeDasharray="3 2" />
                  <polygon points="12,-12 22,-9 12,-6" fill="#C94A38" />
                </g>
              )}

              {/* 在建工地动态劳作小人 + 木框进度牌 */}
              {node.underConstruction && (
                <g pointerEvents="none">
                  <g
                    transform="translate(-38, -6)"
                    className={isWorking ? 'animate-worker-bob' : ''}
                  >
                    <line x1="0" y1="6" x2="0" y2="-4" stroke="#243548" strokeWidth="3" />
                    <path d="M -6 -5 L 0 -10 L 6 -5 Z" fill="#E3C47C" stroke="#5A3A22" strokeWidth="1" />
                    <line x1="-8" y1="-1" x2="8" y2="-3" stroke="#6E4422" strokeWidth="2" />
                  </g>
                  <g transform="translate(0, 44)">
                    <rect
                      x="-52"
                      y="-9"
                      width="104"
                      height="17"
                      rx="2"
                      fill="#182B22"
                      stroke="#E6C97A"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="-50"
                      y="-7"
                      width={(100 * pct) / 100}
                      height="13"
                      rx="1"
                      fill="#C6953B"
                    />
                    <text
                      y="3"
                      textAnchor="middle"
                      fill="#FFF8EC"
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      施工中 {pct}%
                    </text>
                  </g>
                </g>
              )}

              {/* 双抢自动停工回田标识 */}
              {node.pausedForDoubleRush && (
                <g transform="translate(46, -34)" pointerEvents="none">
                  <rect x="-32" y="-10" width="64" height="19" rx="2" fill="#B92B27" stroke="#F6DFB0" strokeWidth="1" />
                  <text y="3" textAnchor="middle" fill="#FFF8EC" fontSize="10" fontWeight="700">
                    回田双抢
                  </text>
                </g>
              )}

              {/* 20亩试验田标牌 */}
              {game.trialPlot.active && game.trialPlot.hostTeamId === node.id && (
                <g transform="translate(-52, -40)" pointerEvents="none">
                  <rect x="-36" y="-10" width="76" height="19" rx="2" fill="#1B365D" stroke="#F4ECD8" strokeWidth="1" />
                  <text x="2" y="3" textAnchor="middle" fill="#F4ECD8" fontSize="10" fontWeight="700">
                    20亩试验田
                  </text>
                </g>
              )}

              {/* 高对比度复古深木名牌（95%实底，绝不因山影看不清） */}
              <g transform="translate(0, 22)">
                <rect
                  x="-64"
                  y="-12"
                  width="128"
                  height="23"
                  rx="2"
                  fill={isSelected ? '#A82420' : '#211811'}
                  fillOpacity="0.95"
                  stroke={isSelected ? '#FFE7B3' : '#D9C091'}
                  strokeWidth="1.3"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#F7F0E0"
                  fontSize="12.5"
                  fontWeight="700"
                >
                  {node.name}
                </text>
              </g>

              {/* 设施竣工落成尘土与红绸动效 */}
              {celebrating && (
                <g className="animate-ribbon-pop" pointerEvents="none">
                  <circle cx="-26" cy="-10" r="14" fill="#EFE4C8" opacity="0.65" />
                  <circle cx="24" cy="-6" r="12" fill="#EFE4C8" opacity="0.6" />
                  <rect
                    x="-54"
                    y="-78"
                    width="108"
                    height="26"
                    rx="2"
                    fill="#B92B27"
                    stroke="#F5D37A"
                    strokeWidth="2"
                  />
                  <text y="-61" textAnchor="middle" fill="#FFF7EA" fontSize="13" fontWeight="900">
                    红绸落成！
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* 羊皮纸四角柔和暗角边框 */}
        <rect width="1600" height="900" fill="url(#parchmentVignette)" pointerEvents="none" />
      </svg>

      {/* 天气氛围覆盖层 */}
      {(game.weatherState === 'monsoon_rain' || game.weatherState === 'typhoon_gust') && (
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'repeating-linear-gradient(108deg, transparent 0px, transparent 15px, rgba(215, 232, 240, 0.45) 16px, transparent 17px)',
          }}
        />
      )}
      {game.weatherState === 'cold_dew_wind' && (
        <div className="pointer-events-none absolute inset-0 bg-[#9BBBD4]/12 mix-blend-multiply" />
      )}

      {/* 节点点击手写草纸便签浮卡（平时隐藏，点击空白关闭） */}
      {selectedNode && popoverAnchor && (
        <NodeStickyPopover
          node={selectedNode}
          anchor={popoverAnchor}
          containerEl={containerRef.current}
          hydraulics={hydraulics}
          industrialEra={game.industrialEra}
          canOpenAssembly={game.phase === 'assembly'}
          onClose={() => selectNode(null)}
          onToggleBusyIdle={() => toggleNodeBusyIdle(selectedNode.id)}
          onOpenAssembly={() => {
            selectNode(null);
            setAssemblyModalOpen(true);
          }}
          onOpenInfra={() => {
            selectNode(null);
            setInfraSupplyModalOpen(true, 'infra');
          }}
        />
      )}
    </main>
  );
};

interface NodeStickyPopoverProps {
  node: MapNodeState;
  anchor: { x: number; y: number };
  containerEl: HTMLDivElement | null;
  hydraulics: Record<'team1_valley' | 'team2_slope' | 'team3_terrace', number>;
  industrialEra: 1 | 2 | 3;
  canOpenAssembly: boolean;
  onClose: () => void;
  onToggleBusyIdle: () => void;
  onOpenAssembly: () => void;
  onOpenInfra: () => void;
}

const NodeStickyPopover: React.FC<NodeStickyPopoverProps> = ({
  node,
  anchor,
  containerEl,
  hydraulics,
  industrialEra,
  canOpenAssembly,
  onClose,
  onToggleBusyIdle,
  onOpenAssembly,
  onOpenInfra,
}) => {
  const nextBp = getNextBlueprint(node);
  const cardW = 312;
  const cardH = 310;
  const cw = containerEl?.clientWidth ?? 1200;
  const ch = containerEl?.clientHeight ?? 700;

  // 智能避开边界与底部桌面主菜单
  const preferRight = anchor.x + 24 + cardW < cw - 16;
  const left = Math.max(
    14,
    Math.min(cw - cardW - 14, preferRight ? anchor.x + 22 : anchor.x - cardW - 22),
  );
  const top = Math.max(14, Math.min(ch - cardH - 96, anchor.y - 80));

  const coverage =
    node.id === 'team1_valley' || node.id === 'team2_slope' || node.id === 'team3_terrace'
      ? hydraulics[node.id]
      : node.irrigationCoverage;

  const supportsBusyIdle =
    node.id === 'slot_education' || node.id === 'slot_industry' || node.id === 'team4_forestry';

  const pct =
    node.underConstruction && node.constructionRequired > 0
      ? Math.min(100, Math.round((node.constructionProgress / node.constructionRequired) * 100))
      : 0;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ left, top, width: cardW }}
      className="absolute z-20 sticky-straw-card rounded-sm border-2 border-[#6B4E2A] p-3.5 text-[#241D15]"
    >
      {/* 红色图钉小圆点装饰 */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#B92B27] border border-[#5A1412] shadow" />

      <div className="flex items-start justify-between gap-2 pb-1.5 ledger-double-red">
        <div>
          <h3 className="font-bold text-[15px] text-[#221A12] leading-tight">{node.name}</h3>
          <div className="text-[11px] text-[#5F4F3B] mt-0.5 font-fangsong">
            {node.acreageMu > 0
              ? `地籍 ${node.acreageMu} 亩 · ${node.cropFocus ? CROP_LABEL[node.cropFocus] : ''}`
              : node.level === 0
              ? '尚未兴建，已预留场地'
              : `已建成使用（第 ${node.level} 期）`}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-[#5A3A22]/15 text-[#5A3A22] transition"
          aria-label="关闭便签"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 地块核心情况 */}
      <div className="mt-2.5 space-y-2 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
            <div className="text-[10px] text-[#66543E] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#6B4E2A]" /> 完好程度
            </div>
            <div className="font-mono font-bold text-sm text-[#1B365D]">
              {Math.round(node.durability)}%
            </div>
          </div>

          {node.category === 'farmland' ? (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#2B6E82]" /> 灌溉水情
              </div>
              <div className="font-mono font-bold text-sm text-[#1B365D]">
                {Math.round(coverage * 100)}%
              </div>
            </div>
          ) : (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Hammer className="w-3 h-3 text-[#6B4E2A]" /> 建设状况
              </div>
              <div className="font-bold text-xs text-[#1B365D] mt-0.5">
                {node.underConstruction ? `施工 ${pct}%` : node.level > 0 ? '正常运转' : '待开工'}
              </div>
            </div>
          )}
        </div>

        {node.category === 'farmland' && (
          <p className="text-[11px] font-kaiti text-[#4E3E2C] bg-[#EFE4C7]/70 px-2.5 py-1.5 rounded-sm border-l-2 border-[#7A542E] leading-relaxed">
            {describeWaterStatus(node.id, coverage)}；土壤肥力 {Math.round(node.soilFertility)}。
          </p>
        )}

        {node.underConstruction && (
          <div className="px-2.5 py-1.5 bg-[#E6EFE2] border border-[#3A6B4C]/60 rounded-sm text-[11px] text-[#1E3329]">
            正在赶工：已完成 {Math.round(node.constructionProgress)} / {node.constructionRequired} 劳动日（{pct}%）
          </div>
        )}

        {supportsBusyIdle && (
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#E8EFE3] border border-[#3A6B4C]/50 rounded-sm">
            <span className="text-[11px] font-bold text-[#1E3329]">农忙双抢自动回田</span>
            <button onClick={onToggleBusyIdle} aria-label="切换农忙自动回田">
              {node.busyIdleAutoPause ? (
                <ToggleRight className="w-7 h-7 text-[#2F6846]" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-[#7B6D57]" />
              )}
            </button>
          </div>
        )}

        {/* 下一步修整/改建便签 */}
        {nextBp && !node.underConstruction && (
          <div className="px-2.5 py-2 bg-[#FCF8EC]/90 border border-[#9E855F]/60 rounded-sm space-y-1">
            <div className="font-bold text-xs text-[#1B365D]">
              拟建：{nextBp.name}
            </div>
            <div className="text-[11px] text-[#4E3E2C] leading-snug font-fangsong">
              {nextBp.description}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[#7A4E2D] pt-0.5">
              <span>料款 ¥{nextBp.requiredCashYuan}</span>
              <span>义务工 {nextBp.requiredLaborDays} 日</span>
            </div>
            {nextBp.requiredEra > industrialEra && (
              <div className="text-[10px] text-[#8F1E1B]">
                县里尚未配发所需机电与水泥材料，眼下暂难动工。
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            onClick={onOpenInfra}
            className="btn-ink-ticket px-2.5 py-1 rounded-sm text-[11px] font-bold"
          >
            查基建总表
          </button>
          {canOpenAssembly && (
            <button
              onClick={onOpenAssembly}
              className="btn-red-seal px-2.5 py-1 rounded-sm text-[11px] font-bold flex items-center gap-1"
            >
              <Users className="w-3 h-3" /> 去大会排工
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
