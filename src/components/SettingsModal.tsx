import React, { useEffect, useState } from 'react';
import { RotateCcw, Settings, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { audioManager } from '../utils/audioManager';
import type { DayNightMode, RenderBackend } from '../pixel/lightingConfig';
import type { IsoLightingDebugSnapshot } from '../pixel/isoRenderer';

const VOLUME_ROWS: readonly { key: 'bgm' | 'ambient' | 'sfx'; label: string; hint: string }[] = [
  { key: 'bgm', label: '配乐音量', hint: '四季竹笛、二胡与会场主题曲' },
  { key: 'ambient', label: '环境声景', hint: '村社虫鸣、风雨与大会人声' },
  { key: 'sfx', label: '动作拟音', hint: '算盘、盖章、翻卷与拍案提示音' },
];

const DAY_NIGHT_MODES: readonly { id: DayNightMode; label: string; desc: string }[] = [
  { id: 'auto', label: '自动循环', desc: '清晨·正午·黄金·暮色·初夜平滑流转' },
  { id: 'day', label: '锁定正午', desc: '保持明朗清透的日光' },
  { id: 'golden', label: '锁定黄金午后', desc: '金色斜阳、光束与微尘' },
  { id: 'dusk', label: '锁定华灯暮色', desc: '靛蓝暮色、窗灯与河面灯影' },
];

const RENDER_BACKENDS: readonly { id: RenderBackend; label: string }[] = [
  { id: 'auto', label: '自动优选' },
  { id: 'webgl2', label: 'WebGL2' },
  { id: 'canvas2d', label: 'Canvas 2D' },
];

interface SliderSpec {
  key: 'bloomIntensity' | 'godRaysIntensity' | 'shadowContrast' | 'colorGrading' | 'vignetteIntensity';
  label: string;
  min: number;
  max: number;
  step: number;
  desc: string;
}

const LIGHTING_SLIDERS: readonly SliderSpec[] = [
  {
    key: 'bloomIntensity',
    label: '选择性泛光强度',
    min: 0,
    max: 1.6,
    step: 0.05,
    desc: '仅作用于窗灯、路灯、火把与水面高光，不糊文字与像素轮廓',
  },
  {
    key: 'godRaysIntensity',
    label: '体积光束与微粒',
    min: 0,
    max: 1.6,
    step: 0.05,
    desc: '清晨与黄金午后斜射光柱、暖尘微粒及夏秋暮色萤火',
  },
  {
    key: 'shadowContrast',
    label: '阴影冷暖与立体感',
    min: 0,
    max: 1.6,
    step: 0.05,
    desc: '靛蓝冷影、建筑落地接触暗影与斜阳拉长深度',
  },
  {
    key: 'colorGrading',
    label: '电影级冷暖调色',
    min: 0,
    max: 1.6,
    step: 0.05,
    desc: '暖阳高光与冷青暗部的分层色调与微对比度',
  },
  {
    key: 'vignetteIntensity',
    label: '柔和边缘暗角',
    min: 0,
    max: 1.0,
    step: 0.05,
    desc: '四边轻度收暗聚焦村社沙盘（拉至 0% 完全关闭）',
  },
];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${sec}秒（${m}分${s ? `${s}秒` : '整'}）`;
}

function describeBackend(debug: IsoLightingDebugSnapshot | null, enabled: boolean): string {
  if (!enabled) return '已关闭 · 原版像素';
  const b = debug?.activeBackend;
  if (b === 'webgl2') return 'WebGL2 实时后期';
  if (b === 'canvas2d') return 'Canvas 2D 兼容';
  return '实时后期就绪';
}

function describeTimeCue(debug: IsoLightingDebugSnapshot | null, enabled: boolean, mode: DayNightMode): string {
  if (!enabled) return '原版固定光照';
  const slot = debug?.slotLabelCn ?? (mode === 'golden' ? '黄金午后' : mode === 'dusk' ? '蓝调华灯' : '明朗正午');
  const reason = debug?.overrideReason;
  if (reason && reason !== 'none' && reason !== 'user_lock') {
    return `${slot} · 剧情接管中`;
  }
  if (mode !== 'auto') {
    return `${slot} · 手动锁定`;
  }
  return `${slot} · 自动流转`;
}

export const SettingsModal: React.FC = () => {
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const muted = useGameStore((s) => s.game.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const audioVolumes = useGameStore((s) => s.audioVolumes);
  const setAudioVolume = useGameStore((s) => s.setAudioVolume);
  const resetAudioSettings = useGameStore((s) => s.resetAudioSettings);
  const lighting = useGameStore((s) => s.lighting);
  const updateLighting = useGameStore((s) => s.updateLighting);
  const resetLighting = useGameStore((s) => s.resetLighting);

  const [debugSnap, setDebugSnap] = useState<IsoLightingDebugSnapshot | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const read = () => {
      const dbg = (window as unknown as { __RED_FLAG_LIGHTING_DEBUG__?: { getState: () => IsoLightingDebugSnapshot } })
        .__RED_FLAG_LIGHTING_DEBUG__;
      setDebugSnap(dbg ? dbg.getState() : null);
    };
    read();
    const timer = window.setInterval(read, 250);
    return () => window.clearInterval(timer);
  }, [settingsOpen, lighting.enabled, lighting.dayNightMode, lighting.renderBackend]);

  if (!settingsOpen) return null;

  const backendLabel = describeBackend(debugSnap, lighting.enabled);
  const timeCueLabel = describeTimeCue(debugSnap, lighting.enabled, lighting.dayNightMode);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 bg-[#0c1411cc]"
      style={{ backdropFilter: 'blur(2px)' }}
      role="dialog"
      aria-modal="true"
      aria-label="系统设置"
      data-modal="settings"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) setSettingsOpen(false);
      }}
    >
      <section className="vintage-stationery w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden text-[#231910]">
        {/* 顶栏黑板风标题 */}
        <header className="flex items-center justify-between gap-3 px-5 py-3 bg-[#173f39] text-[#fff1cd] border-b-4 border-double border-[#d9b875] flex-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings className="w-5 h-5 text-[#ecc17a] flex-none" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-widest leading-tight">系统设置</h2>
              <p className="text-xs text-[#e8d7ae] leading-snug">
                声音控制 · 八方光影与昼夜循环（独立保存，不影响大队旧档）
              </p>
            </div>
          </div>
          <button
            type="button"
            data-action="close-settings-x"
            aria-label="关闭设置"
            onClick={() => setSettingsOpen(false)}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold border border-[#e7c782] text-[#fff3d2] bg-[#0f2b26] hover:bg-[#22544b]"
          >
            <X className="w-4 h-4" />
            <span>关闭</span>
          </button>
        </header>

        {/* 主体滚动画卷 */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4 text-sm">
          {/* 第一节：声音与音量控制 */}
          <div className="docket space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b-[3px] border-double border-[#bd8b6b] pb-2">
              <div className="flex items-center gap-2">
                {muted ? <VolumeX className="w-4 h-4 text-[#962b20]" /> : <Volume2 className="w-4 h-4 text-[#173f39]" />}
                <h3 className="!border-0 !pb-0 text-base font-bold text-[#173f39]">一、声音与音量控制</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-action="settings-mute-toggle"
                  aria-pressed={muted}
                  onClick={toggleMute}
                  className={`px-2.5 py-1 text-xs font-bold border ${
                    muted
                      ? 'bg-[#962b20] text-[#fff4dc] border-[#6d1911]'
                      : 'bg-[#f4e5c3] text-[#173f39] border-[#7f6440]'
                  }`}
                >
                  {muted ? '当前：已总静音（点击恢复）' : '总开关：声音开启'}
                </button>
                <button
                  type="button"
                  data-action="reset-audio"
                  onClick={resetAudioSettings}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold btn-ink-ticket"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  恢复默认音量
                </button>
              </div>
            </div>

            <div className="grid gap-2.5">
              {VOLUME_ROWS.map((row) => {
                const pct = Math.round(audioVolumes[row.key] * 100);
                return (
                  <label key={row.key} className="grid grid-cols-1 sm:grid-cols-[120px_1fr_48px] items-center gap-1.5 sm:gap-3">
                    <div>
                      <span className="font-bold text-[#2b2015] block">{row.label}</span>
                      <span className="text-xs text-[#6c5538] block">{row.hint}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={pct}
                      data-volume-bus={row.key}
                      aria-label={row.label}
                      onChange={(e) => setAudioVolume(row.key, e.target.valueAsNumber / 100)}
                      onPointerUp={() => {
                        if (row.key === 'sfx') audioManager.playSfx('abacus');
                      }}
                      className="w-full accent-[#af301f]"
                    />
                    <span className="font-mono font-bold text-right text-[#173f39]">{pct}%</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 第二节：八方光影与昼夜循环 */}
          <div className="docket space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b-[3px] border-double border-[#bd8b6b] pb-2">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#a8511e]" />
                <h3 className="!border-0 !pb-0 text-base font-bold text-[#173f39]">二、八方光影与昼夜循环</h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span
                  data-status="render-backend"
                  className="px-2 py-0.5 border border-[#8e744e] bg-[#efe0bc] text-[#173f39] font-bold"
                >
                  引擎：{backendLabel}
                </span>
                <span
                  data-status="time-slot"
                  className="px-2 py-0.5 border border-[#8e744e] bg-[#f7ebd0] text-[#7a3519] font-bold"
                >
                  时辰：{timeCueLabel}
                </span>
              </div>
            </div>

            {/* 大号直观总开关 */}
            <div className="flex items-center justify-between gap-3 p-3 bg-[#f5e7c6] border border-[#b49668]">
              <div>
                <div className="font-bold text-base text-[#1b362f] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#b8501c]" />
                  <span>八方 HD-2D 实时光影总开关</span>
                </div>
                <p className="text-xs text-[#5d462b] mt-0.5">
                  开启后启用实时冷暖调色、选择性窗灯泛光、斜阳体积光束与平滑昼夜流转；关闭即刻回归原版 V15 纯净像素渲染。
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={lighting.enabled}
                data-setting="lighting-enabled"
                onClick={() => {
                  audioManager.playSfx('wood_click', 0.7);
                  updateLighting({ enabled: !lighting.enabled });
                }}
                className={`flex-none px-4 py-2 font-bold text-sm border-2 transition-colors ${
                  lighting.enabled
                    ? 'bg-[#173f39] text-[#ffefc8] border-[#d9b265]'
                    : 'bg-[#d8cbb0] text-[#4b3c2c] border-[#8b7657]'
                }`}
              >
                {lighting.enabled ? '已开启 · ON' : '已关闭 · OFF'}
              </button>
            </div>

            {/* 昼夜模式选择 */}
            <div className={`space-y-2 ${!lighting.enabled ? 'opacity-55' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#2b2015]">昼夜流转模式</span>
                <span className="text-xs text-[#6a5235]">庆典、追悼与夜会仍由剧情自动接管</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DAY_NIGHT_MODES.map((m) => {
                  const active = lighting.dayNightMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={!lighting.enabled}
                      aria-pressed={active}
                      data-daynight-mode={m.id}
                      title={m.desc}
                      onClick={() => {
                        audioManager.playSfx('wood_click', 0.6);
                        updateLighting({ dayNightMode: m.id });
                      }}
                      className={`px-2.5 py-2 text-xs font-bold border text-center ${
                        active
                          ? 'bg-[#173f39] text-[#fff2cf] border-[#d6b267] shadow-sm'
                          : 'bg-[#faf1d9] text-[#2c2116] border-[#a58a62] hover:bg-[#f2dfba]'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 昼夜周期时长滑块 */}
            <label
              className={`grid grid-cols-1 sm:grid-cols-[150px_1fr_132px] items-center gap-1.5 sm:gap-3 pt-1 ${
                !lighting.enabled || lighting.dayNightMode !== 'auto' ? 'opacity-55' : ''
              }`}
            >
              <div>
                <span className="font-bold text-[#2b2015] block">昼夜周期时长</span>
                <span className="text-xs text-[#6c5538] block">高倍速自动限幅防频闪</span>
              </div>
              <input
                type="range"
                min={120}
                max={300}
                step={15}
                value={lighting.cycleDurationSec}
                disabled={!lighting.enabled || lighting.dayNightMode !== 'auto'}
                data-setting="cycleDurationSec"
                aria-label="昼夜周期时长"
                onChange={(e) => updateLighting({ cycleDurationSec: e.target.valueAsNumber })}
                className="w-full accent-[#173f39]"
              />
              <span className="font-mono font-bold text-right text-xs text-[#173f39]">
                {formatDuration(lighting.cycleDurationSec)}
              </span>
            </label>
          </div>

          {/* 第三节：光影详细参数 */}
          <div className={`docket space-y-3 ${!lighting.enabled ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between gap-2 flex-wrap border-b-[3px] border-double border-[#bd8b6b] pb-2">
              <div>
                <h3 className="!border-0 !pb-0 text-base font-bold text-[#173f39]">三、光影详细参数</h3>
                <span className="text-xs font-bold text-[#1f5646]">零移轴模糊 · 全屏 1:1 像素锐利</span>
              </div>
              <button
                type="button"
                data-action="reset-lighting"
                onClick={resetLighting}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold btn-ink-ticket"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                恢复默认光影
              </button>
            </div>

            <div className="grid gap-3">
              {LIGHTING_SLIDERS.map((s) => {
                const val = lighting[s.key];
                const pct = Math.round(val * 100);
                return (
                  <label
                    key={s.key}
                    className="grid grid-cols-1 sm:grid-cols-[150px_1fr_52px] items-center gap-1 sm:gap-3"
                  >
                    <div>
                      <span className="font-bold text-[#2b2015] block">{s.label}</span>
                      <span className="text-xs text-[#6c5538] block">{s.desc}</span>
                    </div>
                    <input
                      type="range"
                      min={Math.round(s.min * 100)}
                      max={Math.round(s.max * 100)}
                      step={Math.round(s.step * 100)}
                      value={pct}
                      disabled={!lighting.enabled}
                      data-setting={s.key}
                      aria-label={s.label}
                      onChange={(e) => updateLighting({ [s.key]: e.target.valueAsNumber / 100 })}
                      className="w-full accent-[#173f39]"
                    />
                    <span className="font-mono font-bold text-right text-[#173f39]">{pct}%</span>
                  </label>
                );
              })}
            </div>

            {/* 渲染引擎选择 */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-dashed border-[#bfa47a]">
              <div>
                <span className="font-bold text-[#2b2015] block">渲染引擎模式</span>
                <span className="text-xs text-[#6c5538]">默认自动启用 WebGL2；老旧显卡可切换 Canvas 2D 兼容模式</span>
              </div>
              <div className="flex items-center gap-1.5">
                {RENDER_BACKENDS.map((b) => {
                  const active = lighting.renderBackend === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={!lighting.enabled}
                      aria-pressed={active}
                      data-render-backend={b.id}
                      onClick={() => {
                        audioManager.playSfx('wood_click', 0.6);
                        updateLighting({ renderBackend: b.id });
                      }}
                      className={`px-2.5 py-1 text-xs font-bold border ${
                        active
                          ? 'bg-[#173f39] text-[#fff2cf] border-[#d6b267]'
                          : 'bg-[#faf1d9] text-[#2c2116] border-[#a58a62]'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 底部栏 */}
        <footer className="flex items-center justify-between gap-3 px-5 py-3 bg-[#e9d5ac] border-t-[3px] border-double border-[#8f683a] flex-none">
          <span className="text-xs font-bold text-[#5d4022]">提示：按 Esc 键可随时打开或关闭系统设置</span>
          <button
            type="button"
            data-action="close-settings"
            onClick={() => setSettingsOpen(false)}
            className="px-5 py-1.5 text-sm font-bold btn-red-seal"
          >
            确定并返回
          </button>
        </footer>
      </section>
    </div>
  );
};
