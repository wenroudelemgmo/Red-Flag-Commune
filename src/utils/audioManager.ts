/**
 * 极克制物理拟真音效管理器（V2.1 铁律 6 重构版）
 * 优先播放 Dots 严格低通滤波（<750Hz）与低峰值（peak ≤ 0.132）校验通过的 3 个物理拟真 WAV：
 *   1. paper_flip -> /assets/audio/sfx_paper_flip_v2.wav（60ms，483Hz，peak 0.112）
 *   2. abacus / chalk / bell -> /assets/audio/sfx_wood_click_v2.wav（25ms，280Hz，peak 0.115）
 *   3. stamp / desk_slam -> /assets/audio/sfx_stamp_thud_v2.wav（80ms，62Hz，peak 0.132）
 * 若浏览器解码或加载受限，无缝回退至同等低通滤波（<750Hz）且 Gain ≤ 0.14 的 Web Audio 物理拟真合成。
 */

export type SfxKind = 'abacus' | 'stamp' | 'desk_slam' | 'bell' | 'paper_flip' | 'chalk';
export type AmbientKind = 'village_day' | 'rain_monsoon' | 'meeting_murmur' | 'none';

const MAX_GAIN = 0.14;

const V2_SFX_URL: Record<SfxKind, string> = {
  paper_flip: '/assets/audio/sfx_paper_flip_v2.wav',
  abacus: '/assets/audio/sfx_wood_click_v2.wav',
  chalk: '/assets/audio/sfx_wood_click_v2.wav',
  bell: '/assets/audio/sfx_wood_click_v2.wav',
  stamp: '/assets/audio/sfx_stamp_thud_v2.wav',
  desk_slam: '/assets/audio/sfx_stamp_thud_v2.wav',
};

class VillageAudioManager {
  private muted = false;
  private ctx: AudioContext | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.065);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 0.10526913;
      const pink = (b0 + b1 + b2 + white * 0.1848) * 0.11;
      const t = i / len;
      data[i] = pink * Math.sin(Math.PI * t) * Math.exp(-t * 1.4);
    }
    this.pinkNoiseBuffer = buffer;
    return buffer;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** 环境底噪保持静默，杜绝噪音污染 */
  public setAmbient(_kind: AmbientKind, _volume = 0): void {
    // Intentionally silent
  }

  public playSfx(kind: SfxKind, scale = 1): void {
    if (this.muted || typeof window === 'undefined') return;
    const url = V2_SFX_URL[kind];
    const safeVol = Math.max(0.25, Math.min(1, scale));

    try {
      const el = new Audio(url);
      // WAV 自身峰值已限幅在 0.11~0.13，此处再乘 safeVol 保持极其柔和克制
      el.volume = safeVol;
      el.play().catch(() => {
        this.playLowPassFallback(kind, scale);
      });
    } catch {
      this.playLowPassFallback(kind, scale);
    }
  }

  private playLowPassFallback(kind: SfxKind, scale: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clampedGain = Math.min(MAX_GAIN, Math.max(0.02, MAX_GAIN * scale));

    try {
      if (kind === 'paper_flip') {
        const src = ctx.createBufferSource();
        src.buffer = this.getPinkNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(520, now);
        bp.Q.setValueAtTime(0.9, now);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(750, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(clampedGain * 0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
        src.connect(bp);
        bp.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.062);
        return;
      }

      if (kind === 'stamp' || kind === 'desk_slam') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.078);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(320, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(clampedGain, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.082);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.085);
        return;
      }

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.024);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(clampedGain * 0.72, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.025);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.027);
    } catch {
      // silent
    }
  }
}

export const audioManager = new VillageAudioManager();
