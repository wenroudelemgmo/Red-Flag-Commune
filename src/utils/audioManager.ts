export type SfxKind = keyof typeof effects;
export type AmbientKind = 'village_day' | 'rain_monsoon' | 'meeting_murmur' | 'none';
type Loop = Exclude<AmbientKind, 'none'>;

const effects = {
  tractor_soft: 'sfx_tractor_soft_v4', harvest_chime: 'sfx_harvest_chime_v4',
  loudspeaker_bell: 'sfx_loudspeaker_bell_v4', paper_flip: 'sfx_paper_flip_v3',
  abacus: 'sfx_wood_click_v3', wood_click: 'sfx_wood_click_v3', chalk: 'sfx_wood_click_v3',
  stamp: 'sfx_stamp_thud_v3', desk_slam: 'sfx_stamp_thud_v3', bell: 'sfx_bell_soft_v3',
} as const;
const loops = {
  village_day: 'amb_village_breeze_v3', rain_monsoon: 'amb_rain_soft_v3',
  meeting_murmur: 'amb_meeting_soft_v3',
} as const;
type Clip = typeof effects[SfxKind] | typeof loops[Loop];
const crossfade = 1.2;

function fade(param: AudioParam, now: number, to: number, duration: number) {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    const current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
  }
  param.linearRampToValueAtTime(to, now + duration);
}

class VillageAudioManager {
  private ctx?: AudioContext;
  private masterGain!: GainNode;
  private sfxGain!: GainNode;
  private ambientGain!: GainNode;
  private muted = false;
  private muteVersion = 0;
  private desired: AmbientKind = 'none';
  private active?: { source: AudioBufferSourceNode; gain: GainNode; kind: Loop };
  private buffers = new Map<Clip, AudioBuffer>();
  private pending = new Map<Clip, Promise<AudioBuffer | undefined>>();

  // App registers this on pointerdown and keydown in the capture phase.
  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Context = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      try { this.ctx = new Context(); } catch { return; }
      const ctx = this.ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(ctx.destination);
      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.value = .72;
      this.sfxGain.connect(this.masterGain);
      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.value = .48;
      this.ambientGain.connect(this.masterGain);
      for (const clip of new Set([...Object.values(effects), ...Object.values(loops)])) {
        void this.load(clip);
      }
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    this.syncAmbient();
  }

  private load(clip: Clip) {
    const pending = this.pending.get(clip);
    if (pending) return pending;
    const ctx = this.ctx!;
    const request = fetch('/assets/audio/' + clip + '.wav')
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => {
        this.buffers.set(clip, buffer);
        if (this.desired !== 'none' && loops[this.desired] === clip) this.syncAmbient();
        return buffer;
      })
      .catch(error => {
        console.warn('Could not load audio', clip, error);
        return undefined;
      })
      .finally(() => this.pending.delete(clip));
    this.pending.set(clip, request);
    return request;
  }

  setMuted(muted: boolean) {
    if (this.muted === muted) return;
    this.muted = muted;
    this.muteVersion++;
    if (this.ctx) fade(this.masterGain.gain, this.ctx.currentTime, muted ? 0 : 1, .035);
  }

  isMuted() { return this.muted; }

  setAmbient(kind: AmbientKind) {
    this.desired = kind;
    this.syncAmbient();
  }

  private syncAmbient() {
    const ctx = this.ctx, kind = this.desired;
    if (!ctx || this.active?.kind === kind) return;
    // Keep the old room audible until the latest requested loop is ready.
    const buffer = kind === 'none' ? undefined : this.buffers.get(loops[kind]);
    if (kind !== 'none' && !buffer) {
      void this.load(loops[kind]);
      return;
    }
    const now = ctx.currentTime;
    if (this.active) {
      const { source, gain } = this.active;
      fade(gain.gain, now, 0, crossfade);
      source.stop(now + crossfade);
      this.active = undefined;
    }
    if (kind === 'none' || !buffer) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(this.ambientGain);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + crossfade);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(now);
    this.active = { source, gain, kind };
  }

  playSfx(kind: SfxKind, scale = 1) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !Number.isFinite(scale) || scale <= 0) return;
    const clip = effects[kind], version = this.muteVersion;
    const play = (buffer?: AudioBuffer) => {
      if (!buffer || version !== this.muteVersion) return;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer;
      if (clip === effects.abacus || clip === effects.paper_flip) {
        source.playbackRate.value = .96 + Math.random() * .08;
      }
      gain.gain.value = Math.min(1, scale);
      source.connect(gain).connect(this.sfxGain);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start();
    };
    const buffer = this.buffers.get(clip);
    if (buffer) play(buffer);
    else void this.load(clip).then(play);
  }
}

export const audioManager = new VillageAudioManager();
