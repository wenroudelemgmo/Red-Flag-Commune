const effects = {
  tractor_soft:'tractor_soft', harvest_chime:'harvest_chime', loudspeaker_bell:'loudspeaker_bell',
  paper_flip:'paper_flip', abacus:'abacus', wood_click:'wood_click', chalk:'chalk',
  stamp:'stamp', desk_slam:'desk_slam', bell:'bell', hammer:'hammer', latch:'latch', folder:'folder',
} as const;
const loops = {village_day:'village_day', rain_monsoon:'rain_monsoon', meeting_murmur:'meeting_murmur'} as const;
export type SfxKind = keyof typeof effects;
type Loop = keyof typeof loops;
export type AmbientKind = Loop | 'none';
type Clip = SfxKind | Loop;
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
  private last = new Map<SfxKind, number>();
  private lastCue = -Infinity;
  private levels = {sfx: .74, ambient: .55};

  constructor() {
    try {
      for (const key of ['sfx','ambient'] as const) {
        const value = localStorage.getItem('hongqi.volume.' + key);
        if (value !== null && +value >= 0 && +value <= 1) this.levels[key] = +value;
      }
    } catch { /* Storage can be disabled. */ }
  }

  volume(bus: 'sfx'|'ambient', value?: number) {
    if (value !== undefined && Number.isFinite(value)) {
      this.levels[bus] = Math.min(1, Math.max(0,value));
      if (this.ctx) fade((bus==='sfx'?this.sfxGain:this.ambientGain).gain,this.ctx.currentTime,this.levels[bus],.04);
      try { localStorage.setItem('hongqi.volume.' + bus,String(this.levels[bus])); } catch { /* session only */ }
    }
    return this.levels[bus];
  }

  // React handlers can supply a more specific cue before the click reaches window.
  buttonFeedback() {
    if (performance.now()-this.lastCue > 85) this.playSfx('wood_click',.48);
  }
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
      this.sfxGain.gain.value = this.levels.sfx;
      this.sfxGain.connect(this.masterGain);
      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.value = this.levels.ambient;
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
    const request = fetch('/assets/audio/v6/' + clip + '.wav')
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
    gain.gain.linearRampToValueAtTime(kind==='village_day'?1.45:kind==='meeting_murmur'?.65:1, now + crossfade);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(now);
    this.active = { source, gain, kind };
  }

  playSfx(kind: SfxKind, scale = 1) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !Number.isFinite(scale) || scale <= 0) return;
    const now = performance.now();
    if(now - (this.last.get(kind) ?? -Infinity) < (kind==='abacus'||kind==='chalk'?115:65)) return;
    this.last.set(kind,now);
    this.lastCue = now;
    const clip = effects[kind], version = this.muteVersion;
    const play = (buffer?: AudioBuffer) => {
      if (!buffer || version !== this.muteVersion || this.last.get(kind)!==now) return;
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
