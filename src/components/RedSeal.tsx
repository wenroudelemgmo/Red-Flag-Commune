import React from 'react';
import type { OrgEra } from '../engine/types';

interface RedSealProps {
  orgEra?: OrgEra;
  customTopText?: string;
  customBottomText?: string;
  size?: number;
  className?: string;
  animate?: boolean;
}

/**
 * 复古革命红圆形公章组件
 * 底层直接叠加 Dots 制作的做旧印泥纯矢量外框与中心五角星（/assets/ui/seal_circle_frame.svg），
 * 上层以纯 SVG <textPath> 精准排版简体汉字，随历史年代自动切换高级社章 / 人民公社生产大队章。
 */
export const RedSeal: React.FC<RedSealProps> = ({
  orgEra = 'advanced_coop',
  customTopText,
  customBottomText,
  size = 112,
  className = '',
  animate = false,
}) => {
  const topText =
    customTopText ??
    (orgEra === 'advanced_coop'
      ? '桂北红旗高级农业生产合作社'
      : '红旗人民公社红旗生产大队');
  const bottomText =
    customBottomText ?? (orgEra === 'advanced_coop' ? '管委会印' : '支部公章');

  const pathId = React.useId().replace(/:/g, '');

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none pointer-events-none ${
        animate ? 'animate-stamp-slam' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${topText} ${bottomText}`}
    >
      {/* Dots 纯矢量做旧印泥圆章框与中心五角星 */}
      <img
        src="/assets/ui/seal_circle_frame.svg"
        alt=""
        className="absolute inset-0 w-full h-full object-contain opacity-95"
      />
      <svg
        viewBox="0 0 240 240"
        className="relative w-full h-full drop-shadow-[0_1px_1px_rgba(185,43,39,0.22)]"
      >
        <defs>
          <path id={`sealArc-${pathId}`} d="M 42,135 A 80,80 0 1,1 198,135" fill="none" />
        </defs>
        {/* 沿上半圆弧排列的准确简体汉字 */}
        <text
          fill="#B92B27"
          fontSize="18.5"
          fontWeight="700"
          letterSpacing="3.2"
          fontFamily='"Songti SC", "SimSun", "Noto Serif SC", serif'
          opacity="0.94"
        >
          <textPath href={`#sealArc-${pathId}`} startOffset="50%" textAnchor="middle">
            {topText}
          </textPath>
        </text>
        {/* 底部横向副字 */}
        <text
          x="120"
          y="190"
          textAnchor="middle"
          fill="#B92B27"
          fontSize="18.5"
          fontWeight="700"
          letterSpacing="5"
          fontFamily='"Songti SC", "SimSun", "Noto Serif SC", serif'
          opacity="0.93"
        >
          {bottomText}
        </text>
      </svg>
    </div>
  );
};

interface RectStampProps {
  text: string;
  className?: string;
}

export const RectStamp: React.FC<RectStampProps> = ({ text, className = '' }) => (
  <span
    className={`relative inline-flex items-center justify-center px-5 py-1.5 min-w-[104px] -rotate-2 select-none shrink-0 ${className}`}
  >
    <img
      src="/assets/ui/seal_rect_approved.svg"
      alt=""
      className="absolute inset-0 w-full h-full object-fill pointer-events-none opacity-95"
    />
    <span className="relative text-[#B92B27] font-serif font-bold tracking-[0.16em] text-xs whitespace-nowrap">
      {text}
    </span>
  </span>
);
