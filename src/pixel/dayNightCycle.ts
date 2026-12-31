import type { GameState, TimeOfDay } from '../engine/types';
import { eraFlags } from './isoWorld';
import { smoothstep } from './buildingLights';
import { DEFAULT_LIGHTING_SETTINGS, type LightingSettings } from './lightingConfig';

export type TimeSlot = 'dawn' | 'day' | 'golden' | 'dusk' | 'soft_night' | 'deep_night';
export type OverrideReason =
  | 'none'
  | 'user_lock'
  | 'mourning'
  | 'festival'
  | 'night_debate'
  | 'final_assembly'
  | 'story_night'
  | 'story_dusk'
  | 'story_day';

export const TIME_SLOT_LABELS_CN: Record<TimeSlot, string> = {
  dawn: '清晨薄雾',
  day: '明朗正午',
  golden: '黄金午后',
  dusk: '蓝调华灯',
  soft_night: '静谧初夜',
  deep_night: '灯火深宵',
};

export const TRANSITION_DURATION_SEC = 1.4;
export const SOFT_NIGHT_MAX_PHASE = 1.6;
export const DAWN_START_PROGRESS = 0.06;

export interface DayNightState {
  ambientProgress: number;
  effectiveProgress: number;
  currentPhase: number;
  transitionStartPhase: number;
  transitionTargetPhase: number;
  transitionElapsed: number;
  transitionDuration: number;
  transitionActive: boolean;
  lastSeasonKey: string;
  lastOverrideKey: string;
  overrideReason: OverrideReason;
  timeSlot: TimeSlot;
  slotLabelCn: string;
}

export interface AtmosphereGrading {
  shadowTint: [number, number, number];
  highlightTint: [number, number, number];
  contrast: number;
  saturation: number;
  exposure: number;
  godRayStrength: number;
  godRayColor: string;
  moteStrength: number;
  fireflyStrength: number;
  shadowStretch: number;
  skyColor: string;
  mistColor: string;
  ambientVeilTop: string;
  ambientVeilMid: string;
  ambientVeilBot: string;
}

export function speedMultiplier(speed: 0 | 1 | 2 | 3, paused: boolean): number {
  if (paused || speed <= 0) return 0;
  if (speed === 1) return 1.0;
  if (speed === 2) return 1.25;
  return 1.5;
}

/**
 * Maps ambient cycle progress in [0, 1) to visual lightPhase in [0, 1.58].
 * - 0.00..0.12 Dawn: 0.58 -> 0.08
 * - 0.12..0.50 Day: tapers 0.08 -> 0.00 then holds crisp 0.00
 * - 0.50..0.70 Golden Hour: 0.00 -> 0.42
 * - 0.70..0.88 Dusk (Blue Hour): 0.42 -> 1.32
 * - 0.88..1.00 Soft Night: 1.32 -> 1.58 (<= 1.60), seamlessly wrapping 1.58 -> 0.58 over 0.965..1.00
 */
export function progressToAmbientLightPhase(rawProgress: number): number {
  const p = ((rawProgress % 1) + 1) % 1;
  if (p < 0.12) {
    return 0.58 + (0.08 - 0.58) * smoothstep(0.0, 0.12, p);
  }
  if (p < 0.16) {
    return 0.08 * (1 - smoothstep(0.12, 0.16, p));
  }
  if (p < 0.5) {
    return 0.0;
  }
  if (p < 0.7) {
    return 0.42 * smoothstep(0.5, 0.7, p);
  }
  if (p < 0.88) {
    return 0.42 + (1.32 - 0.42) * smoothstep(0.7, 0.88, p);
  }
  if (p < 0.965) {
    return Math.min(SOFT_NIGHT_MAX_PHASE, 1.32 + (1.58 - 1.32) * smoothstep(0.88, 0.965, p));
  }
  return 1.58 + (0.58 - 1.58) * smoothstep(0.965, 1.0, p);
}

export function progressToTimeSlot(
  rawProgress: number,
  effectivePhase: number,
  overrideReason: OverrideReason,
): TimeSlot {
  if (overrideReason === 'mourning') return 'day';
  if (overrideReason === 'final_assembly') return 'dusk';
  if (overrideReason === 'night_debate' || overrideReason === 'story_night') return 'deep_night';
  if (overrideReason === 'festival') {
    return effectivePhase >= 1.65 ? 'deep_night' : effectivePhase >= 0.65 ? 'dusk' : 'day';
  }
  if (overrideReason === 'story_dusk') return 'dusk';
  if (overrideReason === 'story_day') return 'day';

  const p = ((rawProgress % 1) + 1) % 1;
  if (p < 0.12) return 'dawn';
  if (p < 0.5) return 'day';
  if (p < 0.7) return 'golden';
  if (p < 0.88) return 'dusk';
  return 'soft_night';
}

export function createDayNightState(initialProgress = DAWN_START_PROGRESS): DayNightState {
  const progress = ((initialProgress % 1) + 1) % 1;
  const phase = progressToAmbientLightPhase(progress);
  const slot = progressToTimeSlot(progress, phase, 'none');
  return {
    ambientProgress: progress,
    effectiveProgress: progress,
    currentPhase: phase,
    transitionStartPhase: phase,
    transitionTargetPhase: phase,
    transitionElapsed: TRANSITION_DURATION_SEC,
    transitionDuration: TRANSITION_DURATION_SEC,
    transitionActive: false,
    lastSeasonKey: '',
    lastOverrideKey: 'none',
    overrideReason: 'none',
    timeSlot: slot,
    slotLabelCn: TIME_SLOT_LABELS_CN[slot],
  };
}

export interface StepDayNightOptions {
  paused?: boolean;
  explicitEventTime?: TimeOfDay | null;
  hasEventFeedback?: boolean;
}

export function resolveExplicitEventTime(
  g: GameState,
  explicitEventTime?: TimeOfDay | null,
  hasEventFeedback?: boolean,
): TimeOfDay | null {
  if (explicitEventTime) return explicitEventTime;
  if (g.phase === 'event_modal' && g.activeEvent) {
    if (g.activeEvent.timeOfDay) return g.activeEvent.timeOfDay;
    if (g.activeEvent.venue === 'evening_committee') return 'night';
    if (g.timeOfDay && g.timeOfDay !== 'day') return g.timeOfDay;
    return null;
  }
  if (hasEventFeedback && g.timeOfDay && g.timeOfDay !== 'day') {
    return g.timeOfDay;
  }
  return null;
}

function beginTransition(state: DayNightState, target: number, duration = TRANSITION_DURATION_SEC): void {
  state.transitionStartPhase = state.currentPhase;
  state.transitionTargetPhase = target;
  state.transitionElapsed = 0;
  state.transitionDuration = duration;
  state.transitionActive = Math.abs(target - state.currentPhase) > 0.005;
  if (!state.transitionActive) {
    state.currentPhase = target;
  }
}

export function stepDayNightCycle(
  state: DayNightState,
  g: GameState,
  settings: LightingSettings = DEFAULT_LIGHTING_SETTINGS,
  dtRaw: number,
  options: StepDayNightOptions = {},
): DayNightState {
  const dt = Number.isFinite(dtRaw) && dtRaw > 0 ? Math.min(0.25, dtRaw) : 0;
  const paused = Boolean(options.paused);
  const flags = eraFlags(g);
  const seasonKey = `${g.year}-${g.season}`;
  const isFirstFrame = state.lastSeasonKey === '';

  // Reset ambient clock smoothly to dawn when a new season/year begins.
  if (!isFirstFrame && state.lastSeasonKey !== seasonKey) {
    state.ambientProgress = DAWN_START_PROGRESS;
  }
  state.lastSeasonKey = seasonKey;

  // Determine 3-tier arbitration target.
  let overrideReason: OverrideReason = 'none';
  let targetPhase = 0;
  let effectiveProgress = state.ambientProgress;
  let overrideKey = 'auto';

  // --- Tier 1: Hard Scene Lock ---
  if (flags.mourning) {
    overrideReason = 'mourning';
    targetPhase = 0.0;
    effectiveProgress = 0.3;
    overrideKey = 'tier1:mourning';
  } else if (flags.finalAssembly) {
    overrideReason = 'final_assembly';
    targetPhase = 1.05;
    effectiveProgress = 0.8;
    overrideKey = 'tier1:final_assembly';
  } else if (flags.nightDebate) {
    overrideReason = 'night_debate';
    targetPhase = 2.0;
    effectiveProgress = 0.92;
    overrideKey = 'tier1:night_debate';
  } else if (flags.festival || g.phase === 'festival_scene') {
    const festTod = g.activeFestival?.timeOfDay ?? g.timeOfDay ?? 'night';
    overrideReason = 'festival';
    targetPhase = festTod === 'dusk' ? 1.0 : festTod === 'day' ? 0.0 : 2.0;
    effectiveProgress = festTod === 'dusk' ? 0.8 : festTod === 'day' ? 0.3 : 0.94;
    overrideKey = `tier1:festival:${g.activeFestival?.eventId ?? festTod}`;
  } else {
    // --- Tier 2: Story Event Override + Phase Handoff ---
    const inStoryModal = g.phase === 'event_modal' || Boolean(options.hasEventFeedback);
    const explicitTod = inStoryModal
      ? resolveExplicitEventTime(g, options.explicitEventTime, options.hasEventFeedback)
      : null;

    if (inStoryModal && explicitTod) {
      const eventKey = `tier2:${explicitTod}:${g.activeEvent?.id ?? 'feedback'}`;
      const enteringOverride = state.lastOverrideKey !== eventKey;
      if (explicitTod === 'night') {
        overrideReason = 'story_night';
        targetPhase = 2.0;
        if (enteringOverride) {
          // Phase handoff: advance ambient pointer to Soft Night (0.90) so closing flows smoothly into dawn.
          state.ambientProgress = 0.9;
        }
        effectiveProgress = 0.92;
      } else if (explicitTod === 'dusk') {
        overrideReason = 'story_dusk';
        targetPhase = 1.05;
        if (enteringOverride) {
          // Phase handoff: align ambient pointer to Blue-Hour Dusk (0.78).
          state.ambientProgress = 0.78;
        }
        effectiveProgress = 0.78;
      } else {
        overrideReason = 'story_day';
        targetPhase = 0.0;
        if (enteringOverride && (state.ambientProgress >= 0.72 || state.ambientProgress < 0.06)) {
          // Phase handoff: advance ambient pointer to Morning (0.14).
          state.ambientProgress = 0.14;
        }
        effectiveProgress = state.ambientProgress;
      }
      overrideKey = eventKey;
    } else {
      // --- Tier 3: Routine Ambient Cycle or User Lock ---
      const mode = settings.dayNightMode;
      if (mode === 'day') {
        overrideReason = 'user_lock';
        effectiveProgress = 0.3;
        targetPhase = progressToAmbientLightPhase(effectiveProgress);
        overrideKey = 'tier3:day';
      } else if (mode === 'golden') {
        overrideReason = 'user_lock';
        effectiveProgress = 0.6;
        targetPhase = progressToAmbientLightPhase(effectiveProgress);
        overrideKey = 'tier3:golden';
      } else if (mode === 'dusk') {
        overrideReason = 'user_lock';
        effectiveProgress = 0.8;
        targetPhase = progressToAmbientLightPhase(effectiveProgress);
        overrideKey = 'tier3:dusk';
      } else {
        overrideReason = 'none';
        overrideKey = 'tier3:auto';
        const isAmbientTicking = !paused && g.phase === 'season_running';
        const mult = speedMultiplier(g.speed, !isAmbientTicking);
        const duration = Math.max(120, Math.min(300, settings.cycleDurationSec || 180));
        if (mult > 0 && dt > 0) {
          state.ambientProgress = (state.ambientProgress + (dt * mult) / duration) % 1;
        }
        effectiveProgress = state.ambientProgress;
        targetPhase = progressToAmbientLightPhase(effectiveProgress);
      }
    }
  }

  // Smooth 1.4s transition whenever arbitration tier/lock changes or target jumps noticeably.
  if (isFirstFrame) {
    state.currentPhase = targetPhase;
    state.transitionStartPhase = targetPhase;
    state.transitionTargetPhase = targetPhase;
    state.transitionElapsed = TRANSITION_DURATION_SEC;
    state.transitionActive = false;
  } else if (state.lastOverrideKey !== overrideKey) {
    beginTransition(state, targetPhase, TRANSITION_DURATION_SEC);
  } else if (state.transitionActive) {
    state.transitionTargetPhase = targetPhase;
    state.transitionElapsed += dt;
    const u = smoothstep(0, state.transitionDuration, state.transitionElapsed);
    state.currentPhase =
      state.transitionStartPhase + (state.transitionTargetPhase - state.transitionStartPhase) * u;
    if (state.transitionElapsed >= state.transitionDuration) {
      state.transitionActive = false;
      state.currentPhase = targetPhase;
    }
  } else if (Math.abs(targetPhase - state.currentPhase) > 0.08) {
    beginTransition(state, targetPhase, TRANSITION_DURATION_SEC);
  } else {
    state.currentPhase = targetPhase;
  }

  state.lastOverrideKey = overrideKey;
  state.overrideReason = overrideReason;
  state.effectiveProgress = effectiveProgress;
  state.timeSlot = progressToTimeSlot(effectiveProgress, state.currentPhase, overrideReason);
  state.slotLabelCn = TIME_SLOT_LABELS_CN[state.timeSlot];
  return state;
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  u: number,
): [number, number, number] {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

function hexLerp(a: string, b: string, uRaw: number): string {
  const u = Math.min(1, Math.max(0, uRaw));
  const len = Math.min(a.length, b.length);
  let out = '#';
  for (let i = 1; i < len; i += 2) {
    const s = parseInt(a.slice(i, i + 2), 16);
    const e = parseInt(b.slice(i, i + 2), 16);
    out += Math.round(s + (e - s) * u)
      .toString(16)
      .padStart(2, '0');
  }
  return out;
}

interface PaletteStop {
  p: number;
  shadowTint: [number, number, number];
  highlightTint: [number, number, number];
  contrast: number;
  saturation: number;
  exposure: number;
  godRayStrength: number;
  godRayColor: string;
  moteStrength: number;
  fireflyStrength: number;
  shadowStretch: number;
  skyColor: string;
  mistColor: string;
  veilTop: string;
  veilMid: string;
  veilBot: string;
}

const CYCLE_STOPS: readonly PaletteStop[] = [
  {
    // 0.00 Dawn start (rose-gold mist over cool valley)
    p: 0.0,
    shadowTint: [0.87, 0.92, 1.09],
    highlightTint: [1.08, 0.97, 0.90],
    contrast: 1.05,
    saturation: 1.02,
    exposure: 0.98,
    godRayStrength: 0.42,
    godRayColor: '#ffd4a2',
    moteStrength: 0.18,
    fireflyStrength: 0.15,
    shadowStretch: 1.24,
    skyColor: '#d9a48c',
    mistColor: '#dfc0b0',
    veilTop: '#b0786c36',
    veilMid: '#7d5f782c',
    veilBot: '#464d7430',
  },
  {
    // 0.07 Peak Dawn (fresh apricot sunbeams)
    p: 0.07,
    shadowTint: [0.90, 0.95, 1.07],
    highlightTint: [1.07, 1.01, 0.92],
    contrast: 1.05,
    saturation: 1.03,
    exposure: 1.01,
    godRayStrength: 0.56,
    godRayColor: '#ffe0a8',
    moteStrength: 0.35,
    fireflyStrength: 0.0,
    shadowStretch: 1.18,
    skyColor: '#d2c8ba',
    mistColor: '#e2d7c8',
    veilTop: '#dfae7c20',
    veilMid: '#c4967416',
    veilBot: '#6a789416',
  },
  {
    // 0.16 Clear Midday (crisp Octopath daylight)
    p: 0.16,
    shadowTint: [0.93, 0.97, 1.05],
    highlightTint: [1.04, 1.02, 0.96],
    contrast: 1.06,
    saturation: 1.04,
    exposure: 1.02,
    godRayStrength: 0.16,
    godRayColor: '#fff0c4',
    moteStrength: 0.14,
    fireflyStrength: 0.0,
    shadowStretch: 1.0,
    skyColor: '#bcd8cf',
    mistColor: '#cfe5dc',
    veilTop: '#ffe8b800',
    veilMid: '#ffe2a800',
    veilBot: '#60789000',
  },
  {
    // 0.48 Late Midday
    p: 0.48,
    shadowTint: [0.92, 0.96, 1.06],
    highlightTint: [1.05, 1.02, 0.94],
    contrast: 1.06,
    saturation: 1.05,
    exposure: 1.02,
    godRayStrength: 0.24,
    godRayColor: '#ffe8ae',
    moteStrength: 0.26,
    fireflyStrength: 0.0,
    shadowStretch: 1.04,
    skyColor: '#c4dac8',
    mistColor: '#d4e2cf',
    veilTop: '#ffd98a08',
    veilMid: '#f2b86a06',
    veilBot: '#5c6a8406',
  },
  {
    // 0.60 Peak Golden Hour (hero daytime HD-2D look!)
    p: 0.6,
    shadowTint: [0.83, 0.89, 1.11],
    highlightTint: [1.14, 1.02, 0.82],
    contrast: 1.10,
    saturation: 1.08,
    exposure: 1.03,
    godRayStrength: 0.92,
    godRayColor: '#ffda82',
    moteStrength: 0.88,
    fireflyStrength: 0.0,
    shadowStretch: 1.28,
    skyColor: '#e6b874',
    mistColor: '#e8c488',
    veilTop: '#df8c342e',
    veilMid: '#be6c2e22',
    veilBot: '#4c466e1e',
  },
  {
    // 0.72 Dusk onset (amber horizon meeting blue twilight)
    p: 0.72,
    shadowTint: [0.80, 0.87, 1.13],
    highlightTint: [1.12, 0.96, 0.82],
    contrast: 1.09,
    saturation: 1.06,
    exposure: 0.99,
    godRayStrength: 0.26,
    godRayColor: '#ffbb66',
    moteStrength: 0.25,
    fireflyStrength: 0.45,
    shadowStretch: 1.24,
    skyColor: '#d9884c',
    mistColor: '#c97e54',
    veilTop: '#bf652c44',
    veilMid: '#8a4c3c48',
    veilBot: '#38395e4c',
  },
  {
    // 0.82 Peak Blue-Hour Dusk (hero dusk HD-2D look: indigo twilight + glowing amber lamps!)
    p: 0.82,
    shadowTint: [0.76, 0.85, 1.16],
    highlightTint: [1.08, 0.96, 0.86],
    contrast: 1.08,
    saturation: 1.04,
    exposure: 0.97,
    godRayStrength: 0.0,
    godRayColor: '#ffbe70',
    moteStrength: 0.0,
    fireflyStrength: 0.82,
    shadowStretch: 1.12,
    skyColor: '#485d86',
    mistColor: '#3f547a',
    veilTop: '#24356470',
    veilMid: '#1d2d5874',
    veilBot: '#18244a76',
  },
  {
    // 0.92 Translucent Soft Night (moonlit, always readable, <= 1.60 phase!)
    p: 0.92,
    shadowTint: [0.78, 0.87, 1.14],
    highlightTint: [0.98, 1.00, 1.06],
    contrast: 1.06,
    saturation: 0.96,
    exposure: 0.98,
    godRayStrength: 0.0,
    godRayColor: '#b8d4ff',
    moteStrength: 0.0,
    fireflyStrength: 0.92,
    shadowStretch: 1.0,
    skyColor: '#364b74',
    mistColor: '#2c4068',
    veilTop: '#16254d7e',
    veilMid: '#14224880',
    veilBot: '#121d4082',
  },
  {
    // 1.00 Wrap back to Dawn
    p: 1.0,
    shadowTint: [0.87, 0.92, 1.09],
    highlightTint: [1.08, 0.97, 0.90],
    contrast: 1.05,
    saturation: 1.02,
    exposure: 0.98,
    godRayStrength: 0.42,
    godRayColor: '#ffd4a2',
    moteStrength: 0.18,
    fireflyStrength: 0.15,
    shadowStretch: 1.24,
    skyColor: '#d9a48c',
    mistColor: '#dfc0b0',
    veilTop: '#b0786c36',
    veilMid: '#7d5f782c',
    veilBot: '#464d7430',
  },
];

export function evaluateAtmosphere(
  state: DayNightState,
  g: GameState,
): AtmosphereGrading {
  const p = ((state.effectiveProgress % 1) + 1) % 1;
  let a = CYCLE_STOPS[0];
  let b = CYCLE_STOPS[CYCLE_STOPS.length - 1];
  for (let i = 0; i < CYCLE_STOPS.length - 1; i++) {
    if (p >= CYCLE_STOPS[i].p && p <= CYCLE_STOPS[i + 1].p) {
      a = CYCLE_STOPS[i];
      b = CYCLE_STOPS[i + 1];
      break;
    }
  }
  const u = b.p > a.p ? smoothstep(a.p, b.p, p) : 0;

  let shadowTint = lerp3(a.shadowTint, b.shadowTint, u);
  let highlightTint = lerp3(a.highlightTint, b.highlightTint, u);
  let contrast = lerp(a.contrast, b.contrast, u);
  let saturation = lerp(a.saturation, b.saturation, u);
  let exposure = lerp(a.exposure, b.exposure, u);
  let godRayStrength = lerp(a.godRayStrength, b.godRayStrength, u);
  let godRayColor = hexLerp(a.godRayColor, b.godRayColor, u);
  let moteStrength = lerp(a.moteStrength, b.moteStrength, u);
  let fireflyStrength = lerp(a.fireflyStrength, b.fireflyStrength, u);
  let shadowStretch = lerp(a.shadowStretch, b.shadowStretch, u);
  let skyColor = hexLerp(a.skyColor, b.skyColor, u);
  let mistColor = hexLerp(a.mistColor, b.mistColor, u);
  let ambientVeilTop = hexLerp(a.veilTop, b.veilTop, u);
  let ambientVeilMid = hexLerp(a.veilMid, b.veilMid, u);
  let ambientVeilBot = hexLerp(a.veilBot, b.veilBot, u);

  // Deep Night override (Tier 1 Festival Night / Night Debates / Tier 2 Story Night)
  if (state.currentPhase > 1.62) {
    const deepU = smoothstep(1.62, 2.0, state.currentPhase);
    const moon = g.activeFestival?.type === 'mid_autumn_harvest';
    const nightHex = moon ? '#14204894' : g.season === 'winter' ? '#0c1638a3' : '#101a3e9e';
    shadowTint = lerp3(shadowTint, [0.75, 0.84, 1.15], deepU);
    highlightTint = lerp3(highlightTint, moon ? [0.98, 1.02, 1.1] : [1.08, 0.97, 0.86], deepU);
    contrast = lerp(contrast, 1.08, deepU);
    exposure = lerp(exposure, 0.96, deepU);
    godRayStrength *= 1 - deepU;
    moteStrength *= 1 - deepU;
    skyColor = hexLerp(skyColor, '#30426a', deepU);
    mistColor = hexLerp(mistColor, '#26365a', deepU);
    ambientVeilTop = hexLerp(ambientVeilTop, nightHex, deepU);
    ambientVeilMid = hexLerp(ambientVeilMid, nightHex, deepU);
    ambientVeilBot = hexLerp(ambientVeilBot, nightHex, deepU);
  }

  // Seasonal subtle tuning (fireflies ONLY in summer & autumn!)
  if (g.season === 'winter') {
    fireflyStrength = 0;
    moteStrength *= 0.25;
    highlightTint = lerp3(highlightTint, [0.98, 1.0, 1.06], 0.22);
    shadowTint = lerp3(shadowTint, [0.88, 0.95, 1.08], 0.25);
  } else if (g.season === 'spring') {
    fireflyStrength *= 0.25;
    highlightTint = lerp3(highlightTint, [1.02, 1.04, 0.96], 0.16);
  } else if (g.season === 'autumn') {
    highlightTint = lerp3(highlightTint, [1.09, 1.01, 0.88], 0.2);
  }

  // Weather & Mourning Modulation
  const flags = eraFlags(g);
  const rain = g.weatherState === 'monsoon_rain' || g.weatherState === 'typhoon_gust';
  if (flags.mourning) {
    godRayStrength = 0;
    moteStrength = 0;
    fireflyStrength = 0;
    shadowStretch = 1.0;
    shadowTint = [0.92, 0.95, 1.02];
    highlightTint = [0.96, 0.97, 0.98];
    saturation = 0.62;
    contrast = 1.02;
    exposure = 0.95;
  } else if (rain) {
    godRayStrength = 0;
    moteStrength = 0;
    fireflyStrength = 0;
    shadowStretch = 1.0;
    shadowTint = lerp3(shadowTint, [0.84, 0.93, 1.08], 0.55);
    highlightTint = lerp3(highlightTint, [0.93, 0.98, 1.04], 0.55);
    saturation *= 0.88;
    contrast = Math.min(contrast, 1.04);
    exposure *= 0.96;
  } else if (g.weatherState === 'cold_dew_wind') {
    godRayStrength *= 0.25;
    moteStrength = 0;
    fireflyStrength = 0;
    shadowTint = lerp3(shadowTint, [0.86, 0.94, 1.09], 0.4);
    highlightTint = lerp3(highlightTint, [0.96, 0.99, 1.05], 0.35);
    saturation *= 0.94;
  } else if (g.weatherState === 'spring_drought') {
    highlightTint = lerp3(highlightTint, [1.10, 1.00, 0.85], 0.28);
    moteStrength = Math.min(1, moteStrength + 0.18);
  }

  return {
    shadowTint,
    highlightTint,
    contrast,
    saturation,
    exposure,
    godRayStrength,
    godRayColor,
    moteStrength,
    fireflyStrength,
    shadowStretch,
    skyColor,
    mistColor,
    ambientVeilTop,
    ambientVeilMid,
    ambientVeilBot,
  };
}
