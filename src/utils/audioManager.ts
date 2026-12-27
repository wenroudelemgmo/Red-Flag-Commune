export type SfxKind = keyof typeof effects;
export type AmbientKind = 'village_day' | 'rain_monsoon' | 'meeting_murmur' | 'none';
type Loop = Exclude<AmbientKind, 'none'>;
const effects = {
  tractor_soft: 'sfx_tractor_soft_v4', harvest_chime: 'sfx_harvest_chime_v4', loudspeaker_bell: 'sfx_loudspeaker_bell_v4',
  paper_flip: 'sfx_paper_flip', abacus: 'sfx_wood_click', chalk: 'sfx_wood_click',
  stamp: 'sfx_stamp_thud', desk_slam: 'sfx_stamp_thud', bell: 'sfx_bell_soft',
} as const;
const loops = {
  village_day: 'amb_village_breeze', rain_monsoon: 'amb_rain_soft', meeting_murmur: 'amb_meeting_soft',
} as const;
type Effect = typeof effects[SfxKind];
type Clip = Effect | typeof loops[Loop];
const sfxLevel = 0.85;
const tau = Math.PI * 2;

// One-pole filters keep synthesis synchronous, including on the very first gesture.
function lowPass(hz: number, rate: number) {
  const k = 1 - Math.exp(-tau * hz / rate);
  let value = 0;
  return (sample: number) => value += k * (sample - value);
}

function synthesize(ctx: AudioContext, clip: Clip): AudioBuffer {
  const durations: Record<Effect, number> = {
    sfx_tractor_soft_v4: .78, sfx_harvest_chime_v4: .53, sfx_loudspeaker_bell_v4: .72,
    sfx_paper_flip: .13, sfx_wood_click: .05, sfx_stamp_thud: .14, sfx_bell_soft: .46,
  };
  const ambient = clip.startsWith('amb_');
  const rate = ambient ? 12000 : ctx.sampleRate;
  const duration = ambient ? 8 : durations[clip as Effect];
  const buffer = ctx.createBuffer(1, Math.round(rate * duration), rate);
  const data = buffer.getChannelData(0);
  const cutoff = { sfx_tractor_soft_v4: 320, sfx_harvest_chime_v4: 1450, sfx_loudspeaker_bell_v4: 1100,
    sfx_paper_flip: 1600, sfx_wood_click: 1400, sfx_stamp_thud: 480,
    sfx_bell_soft: 1200, amb_village_breeze: 520, amb_rain_soft: 900, amb_meeting_soft: 420 }[clip];
  const lp = lowPass(cutoff, rate), lp2 = lowPass(cutoff, rate);
  const bass = lowPass(clip === 'sfx_paper_flip' ? 400 : clip === 'amb_meeting_soft' ? 240 : 55, rate);
  let a = 0, b = 0, c = 0, phase = 0, peak = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate, u = t / duration;
    const white = Math.random() * 2 - 1;
    a = .99765 * a + white * .099046;
    b = .963 * b + white * .2965164;
    c = .57 * c + white * 1.0526913;
    const pink = a + b + c + white * .1848;
    let sample: number;
    if (clip === 'sfx_paper_flip') {
      const sweep = u < .44 ? u / .44 : (u - .44) / .56;
      sample = .38 * (pink - bass(pink)) * Math.sin(Math.PI * sweep);
    } else if (clip === 'sfx_wood_click') {
      const p = t % .025;
      sample = .34 * (Math.sin(tau * 420 * p) + .42 * Math.sin(tau * 820 * p))
        * Math.exp(-112 * p) * Math.min(1, p * 1200, (.025 - p) * 800);
    } else if (clip === 'sfx_stamp_thud') {
      phase += tau * 155 * (56 / 155) ** u / rate;
      sample = .45 * (Math.sin(phase) * Math.exp(-3 * u) + .18 * pink * Math.exp(-130 * t));
    } else if (clip === 'sfx_tractor_soft_v4') {
      phase += tau * (62 + 32*u) / rate;
      sample = (.32*Math.sin(phase) + .055*pink) * (.6 + .4*Math.cos(phase/9)) * Math.sin(Math.PI*u);
    } else if (clip === 'sfx_harvest_chime_v4' || clip === 'sfx_loudspeaker_bell_v4') {
      const f = clip === 'sfx_harvest_chime_v4' ? 554 : 349;
      sample = .26*(Math.sin(tau*f*t) + .26*Math.sin(tau*f*2.03*t))*Math.exp(-4*u);
    } else if (clip === 'sfx_bell_soft') {
      sample = .30 * (Math.sin(tau * 392 * t) + .32 * Math.sin(tau * 784 * t)) * Math.exp(-3.2 * u);
    } else {
      const noise = clip === 'amb_rain_soft' ? white : pink;
      const swell = .72 + .16 * Math.sin(tau * u * 3) + .12 * Math.sin(tau * u * 5);
      sample = (noise - bass(noise)) * swell;
    }
    const edge = Math.min(1, t * 750, (duration - t) / (ambient ? .015 : duration * .07));
    data[i] = lp2(lp(sample)) * edge;
    peak = Math.max(peak, Math.abs(data[i]));
  }
  if (ambient && peak) {
    const gain = clip === 'amb_meeting_soft' ? .05 : clip === 'amb_rain_soft' ? .075 : .065;
    for (let i = 0; i < data.length; i++) data[i] *= gain / peak;
  }
  return buffer;
}

// Match full-clip RMS after the effects bus. Soft saturation preserves transients
// without applying the old WAV volume reduction a second time.
function masterEffect(buffer: AudioBuffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const target = .218;
  let low = 0, high = 128;
  for (let pass = 0; pass < 15; pass++) {
    const scale = (low + high) / 2;
    let power = 0;
    for (const data of channels) for (const v of data) power += (.45 * Math.tanh(v * scale)) ** 2;
    if (power < target ** 2 * buffer.length * channels.length) low = scale;
    else high = scale;
  }
  for (const data of channels) {
    for (let i = 0; i < data.length; i++) data[i] = .45 * Math.tanh(data[i] * high) / sfxLevel;
  }
}

function fade(param: AudioParam, now: number, to: number, duration: number) {
  const current = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(current, now);
  param.linearRampToValueAtTime(to, now + duration);
}

class VillageAudioManager {
  private ctx?: AudioContext;
  private masterGain!: GainNode;
  private sfxGain!: GainNode;
  private ambientGain!: GainNode;
  private muted = false;
  private desired: AmbientKind = 'none';
  private active?: { source: AudioBufferSourceNode; gain: GainNode; kind: Loop };
  private buffers = new Map<Clip, AudioBuffer>();
  private requested = new Set<Clip>();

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
      this.sfxGain.gain.value = sfxLevel;
      this.sfxGain.connect(this.masterGain);
      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.value = .35;
      this.ambientGain.connect(this.masterGain);
      for (const clip of Object.values(effects)) void this.load(clip);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    this.syncAmbient();
  }

  private async load(clip: Clip) {
    const ctx = this.ctx;
    if (!ctx || this.requested.has(clip)) return;
    this.requested.add(clip);
    try {
      const response = await fetch('/assets/audio/' + clip + (clip.endsWith('_v4') ? '.wav' : '_v3.wav'));
      if (!response.ok) return;
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (clip.startsWith('sfx_')) masterEffect(buffer);
      this.buffers.set(clip, buffer);
      if (this.active && loops[this.active.kind] === clip) this.syncAmbient();
    } catch {
      // A missing or undecodable file leaves the already playing synthesis intact.
    }
  }

  private buffer(clip: Clip) {
    let buffer = this.buffers.get(clip);
    if (!buffer) {
      buffer = synthesize(this.ctx!, clip);
      if (clip.startsWith('sfx_')) masterEffect(buffer);
      this.buffers.set(clip, buffer);
    }
    return buffer;
  }

  setMuted(muted: boolean) {
    if (this.muted === muted) return;
    this.muted = muted;
    if (this.ctx) fade(this.masterGain.gain, this.ctx.currentTime, muted ? 0 : 1, .035);
  }

  isMuted() { return this.muted; }

  setAmbient(kind: AmbientKind) {
    this.desired = kind;
    this.syncAmbient();
  }

  private syncAmbient() {
    const ctx = this.ctx, kind = this.desired;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (this.active) {
      const { source, gain } = this.active;
      if (kind === this.active.kind && source.buffer === this.buffers.get(loops[kind])) return;
      fade(gain.gain, now, 0, .6);
      source.stop(now + .61);
      this.active = undefined;
    }
    if (kind === 'none') return;
    void this.load(loops[kind]);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = this.buffer(loops[kind]);
    source.loop = true;
    source.connect(gain).connect(this.ambientGain);
    gain.gain.value = 0;
    fade(gain.gain, now, 1, .6);
    source.start();
    this.active = { source, gain, kind };
  }

  playSfx(kind: SfxKind, scale = 1) {
    if (!this.ctx || this.muted || scale <= 0) return;
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
    source.buffer = this.buffer(effects[kind]);
    gain.gain.value = effects[kind].endsWith('_v4') ? .55 * Math.min(1,scale) : .85 + .15 * Math.min(1, scale);
    source.connect(gain).connect(this.sfxGain);
    source.start();
  }
}

export const audioManager = new VillageAudioManager();
