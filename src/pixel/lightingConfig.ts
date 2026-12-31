export type DayNightMode = 'auto' | 'day' | 'golden' | 'dusk';
export type RenderBackend = 'auto' | 'webgl2' | 'canvas2d';
export type ActiveRenderBackend = 'webgl2' | 'canvas2d' | 'off';

export interface LightingSettings {
  enabled: boolean;
  dayNightMode: DayNightMode;
  cycleDurationSec: number;
  bloomIntensity: number;
  godRaysIntensity: number;
  shadowContrast: number;
  colorGrading: number;
  vignetteIntensity: number;
  renderBackend: RenderBackend;
}

export const LIGHTING_STORAGE_KEY = 'hongqi.lighting.v16';
export const TILT_SHIFT_DOF_SUPPORTED = false as const;

export const DEFAULT_LIGHTING_SETTINGS: Readonly<LightingSettings> = Object.freeze({
  enabled: true,
  dayNightMode: 'auto',
  cycleDurationSec: 180,
  bloomIntensity: 1.0,
  godRaysIntensity: 1.0,
  shadowContrast: 1.0,
  colorGrading: 1.0,
  vignetteIntensity: 0.35,
  renderBackend: 'auto',
});

const VALID_MODES: ReadonlySet<string> = new Set<DayNightMode>(['auto', 'day', 'golden', 'dusk']);
const VALID_BACKENDS: ReadonlySet<string> = new Set<RenderBackend>(['auto', 'webgl2', 'canvas2d']);

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeLightingSettings(raw: unknown): LightingSettings {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const enabled = typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_LIGHTING_SETTINGS.enabled;
  const dayNightMode =
    typeof src.dayNightMode === 'string' && VALID_MODES.has(src.dayNightMode)
      ? (src.dayNightMode as DayNightMode)
      : DEFAULT_LIGHTING_SETTINGS.dayNightMode;
  const renderBackend =
    typeof src.renderBackend === 'string' && VALID_BACKENDS.has(src.renderBackend)
      ? (src.renderBackend as RenderBackend)
      : DEFAULT_LIGHTING_SETTINGS.renderBackend;

  return {
    enabled,
    dayNightMode,
    cycleDurationSec: Math.round(
      clampNum(src.cycleDurationSec, 120, 300, DEFAULT_LIGHTING_SETTINGS.cycleDurationSec),
    ),
    bloomIntensity:
      Math.round(clampNum(src.bloomIntensity, 0, 1.6, DEFAULT_LIGHTING_SETTINGS.bloomIntensity) * 100) / 100,
    godRaysIntensity:
      Math.round(clampNum(src.godRaysIntensity, 0, 1.6, DEFAULT_LIGHTING_SETTINGS.godRaysIntensity) * 100) / 100,
    shadowContrast:
      Math.round(clampNum(src.shadowContrast, 0, 1.6, DEFAULT_LIGHTING_SETTINGS.shadowContrast) * 100) / 100,
    colorGrading:
      Math.round(clampNum(src.colorGrading, 0, 1.6, DEFAULT_LIGHTING_SETTINGS.colorGrading) * 100) / 100,
    vignetteIntensity:
      Math.round(clampNum(src.vignetteIntensity, 0, 1.0, DEFAULT_LIGHTING_SETTINGS.vignetteIntensity) * 100) / 100,
    renderBackend,
  };
}

export function loadLightingSettings(): LightingSettings {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_LIGHTING_SETTINGS };
    const raw = localStorage.getItem(LIGHTING_STORAGE_KEY);
    if (!raw || raw.trim() === '') return { ...DEFAULT_LIGHTING_SETTINGS };
    return sanitizeLightingSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_LIGHTING_SETTINGS };
  }
}

export function saveLightingSettings(settings: LightingSettings): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LIGHTING_STORAGE_KEY, JSON.stringify(sanitizeLightingSettings(settings)));
  } catch {
    /* Storage can be disabled in private mode. */
  }
}
