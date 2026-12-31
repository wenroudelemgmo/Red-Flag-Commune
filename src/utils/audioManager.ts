const v7Effects = {
  objection_slam: 'objection_slam', festival_gong: 'festival_gong',
  mourning_bell: 'mourning_bell', dialogue_tick: 'dialogue_tick',
} as const;
const effects = {
  ...v7Effects,
  tractor_soft:'tractor_soft', harvest_chime:'harvest_chime', loudspeaker_bell:'loudspeaker_bell',
  paper_flip:'paper_flip', abacus:'abacus', wood_click:'wood_click', chalk:'chalk',
  stamp:'stamp', desk_slam:'desk_slam', bell:'bell', hammer:'hammer', latch:'latch', folder:'folder',
} as const;
const loops = {village_day:'village_day', rain_monsoon:'rain_monsoon', meeting_murmur:'meeting_murmur'} as const;
export type SfxKind = keyof typeof effects;
type Loop = keyof typeof loops;
export type AmbientKind = Loop | 'mourning_quiet' | 'none';
const classic = 'bgm_guangxi_village';
export type BgmTrack = typeof classic | 'bgm_spring_rain' | 'bgm_summer_rush'
  | 'bgm_autumn_harvest' | 'bgm_winter_hearth' | 'bgm_festival_joy'
  | 'bgm_storm_debate' | 'bgm_famine_dusk' | 'bgm_reform_dawn';
type MusicVoice = { track: BgmTrack; source: AudioBufferSourceNode; gain: GainNode };
type Clip = SfxKind | Loop | BgmTrack;
const crossfade = 1.2;
const musicFade = 1.4;
const tickInterval = 55;

function musicLevel(kind: AmbientKind, track: BgmTrack) {
  if (kind === 'mourning_quiet') return 0;
  if (kind === 'meeting_murmur') return track === 'bgm_storm_debate' ? .65 : .28;
  return 1;
}

function fade(param: AudioParam, now: number, to: number, duration: number) {
  const current = param.value;
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now);
  } else {
    param.cancelScheduledValues(now);
  }
  // A completed ramp can leave its endpoint in the past. Anchor the new
  // ramp explicitly so elapsed playback time cannot shorten the fade.
  param.setValueAtTime(current, now);
  param.linearRampToValueAtTime(to, now + duration);
}

export const DEFAULT_VOLUMES = Object.freeze({ sfx: 0.74, ambient: 0.55, bgm: 0.36 });
export type AudioVolumes = { bgm: number; ambient: number; sfx: number };

class VillageAudioManager {
  private last = new Map<SfxKind, number>();
  private lastCue = -Infinity;
  private lastTickStart = -Infinity;
  private levels: AudioVolumes = { ...DEFAULT_VOLUMES };

  constructor() {
    try {
      for (const key of ['sfx','ambient','bgm'] as const) {
        const value = localStorage.getItem('hongqi.volume.' + key);
        if (value !== null && value.trim() !== '') {
          const parsed = Number(value);
          if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
            this.levels[key] = parsed;
          }
        }
      }
    } catch { /* Storage can be disabled. */ }
  }

  getVolumes(): AudioVolumes {
    return { ...this.levels };
  }

  resetVolumes(): AudioVolumes {
    for (const key of ['bgm', 'ambient', 'sfx'] as const) {
      this.volume(key, DEFAULT_VOLUMES[key]);
    }
    return this.getVolumes();
  }

  volume(bus: 'sfx'|'ambient'|'bgm', value?: number) {
    if (value !== undefined && Number.isFinite(value)) {
      this.levels[bus] = Math.min(1, Math.max(0,value));
      if (this.ctx) {
        const gains = {sfx: this.sfxGain, ambient: this.ambientGain, bgm: this.bgmGain};
        fade(gains[bus].gain, this.ctx.currentTime, this.levels[bus], .04);
      }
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
  private bgmGain!: GainNode;
  private musicDuck!: GainNode;
  private target: BgmTrack = classic;
  private musicVersion = 0;
  private current?: MusicVoice;
  private outgoing?: MusicVoice;
  private finishingBlend = false;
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
      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.value = this.levels.bgm;
      this.bgmGain.connect(this.masterGain);
      this.musicDuck = ctx.createGain();
      this.musicDuck.gain.value = musicLevel(this.desired, this.target);
      this.musicDuck.connect(this.bgmGain);
      this.syncMusic();
      for (const clip of new Set([...Object.values(effects), ...Object.values(loops)])) {
        void this.load(clip);
      }
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    if (!this.pending.has(this.target)) this.syncMusic();
    this.syncAmbient();
  }

  setBgm(track: BgmTrack) {
    if (this.target !== track) {
      const previous = musicLevel(this.desired, this.target);
      this.target = track;
      this.musicVersion++;
      this.updateDuck(previous);
    } else if (this.pending.has(track)) return;
    this.syncMusic();
  }

  private updateDuck(previous: number) {
    const next = musicLevel(this.desired, this.target);
    if (this.ctx && previous !== next) {
      fade(this.musicDuck.gain, this.ctx.currentTime, next, next === 0 ? .25 : crossfade);
    }
  }

  private syncMusic() {
    const track = this.target, version = this.musicVersion;
    if (!this.ctx || this.current?.track === track) return;
    const cached = this.buffers.get(track);
    if (cached) this.startMusic(track, cached);
    else void this.load(track).then(buffer => {
      if (buffer && version === this.musicVersion) this.startMusic(track, buffer);
    });
  }

  private startMusic(track: BgmTrack, buffer: AudioBuffer) {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    if (this.current?.track === track) return;
    if (this.outgoing && this.current) {
      if (this.finishingBlend) return;
      // Finish the interrupted blend before opening another voice. onended
      // rechecks the latest selection, even if the audio clock was suspended.
      this.finishingBlend = true;
      fade(this.outgoing.gain.gain, now, 0, .06);
      fade(this.current.gain.gain, now, 1, .06);
      this.outgoing.source.stop(now + .06);
      return;
    }
    if (this.current) {
      const old = this.outgoing = this.current;
      fade(old.gain.gain, now, 0, musicFade);
      old.source.onended = () => {
        old.source.disconnect();
        old.gain.disconnect();
        this.outgoing = undefined;
        this.finishingBlend = false;
        if (this.buffers.has(this.target)) this.syncMusic();
      };
      old.source.stop(now + musicFade);
    }
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(this.musicDuck);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + musicFade);
    source.start(now);
    this.current = { source, gain, track };
  }

  private load(clip: Clip) {
    const pending = this.pending.get(clip);
    if (pending) return pending;
    const ctx = this.ctx!;
    const directory = clip.startsWith('bgm_') && clip !== classic ? 'v10' : clip in v7Effects ? 'v7' : 'v6';
    const request = fetch('/assets/audio/' + directory + '/' + clip + '.wav')
      .then(response => {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => {
        this.buffers.set(clip, buffer);
        if (this.desired === clip) this.syncAmbient();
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
    const previous = musicLevel(this.desired, this.target);
    this.desired = kind;
    this.updateDuck(previous);
    this.syncAmbient();
  }

  private syncAmbient() {
    const ctx = this.ctx, kind = this.desired === 'mourning_quiet' ? 'none' : this.desired;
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
    const interval = kind === 'dialogue_tick' ? tickInterval : (kind === 'abacus' || kind === 'chalk' ? 115 : 65);
    if (now - (this.last.get(kind) ?? -Infinity) < interval) return;
    this.last.set(kind,now);
    if (kind !== 'dialogue_tick') this.lastCue = now;
    const clip = effects[kind], version = this.muteVersion;
    const play = (buffer?: AudioBuffer) => {
      if (!buffer || version !== this.muteVersion || this.last.get(kind)!==now) return;
      // A late decode can put the first tick close to the next request.
      if (kind === 'dialogue_tick') {
        const start = performance.now();
        if (start - this.lastTickStart < tickInterval) return;
        this.lastTickStart = start;
      }
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer;
      if (clip === effects.dialogue_tick) {
        source.playbackRate.value = .94 + Math.random() * .12;
      } else if (clip === effects.abacus || clip === effects.paper_flip) {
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
