import type { AtmosphereGrading } from './dayNightCycle';
import type { ActiveRenderBackend, LightingSettings } from './lightingConfig';

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  // Flip Y so HTML Canvas top-left (0,0) maps directly to WebGL texture coordinates.
  vUv = vec2((p.x + 1.0) * 0.5, 1.0 - (p.y + 1.0) * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

// Kawase Dual-Filter Downsample (5-tap box+center kernel)
const DOWNSAMPLE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uHalfPixel;
out vec4 fragColor;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec4 sum = texture(uTex, uv) * 4.0;
  sum += texture(uTex, uv - uHalfPixel);
  sum += texture(uTex, uv + uHalfPixel);
  sum += texture(uTex, uv + vec2(uHalfPixel.x, -uHalfPixel.y));
  sum += texture(uTex, uv - vec2(uHalfPixel.x, -uHalfPixel.y));
  fragColor = sum * 0.125;
}
`;

// Prefilter emissive canvas directly into mip0 (boosts luminous energy softly while preserving alpha)
const PREFILTER_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uEmissiveTex;
uniform vec2 uTexel;
out vec4 fragColor;
void main() {
  vec4 c = texture(uEmissiveTex, vUv) * 0.5;
  c += texture(uEmissiveTex, vUv + vec2( uTexel.x,  uTexel.y)) * 0.125;
  c += texture(uEmissiveTex, vUv + vec2(-uTexel.x,  uTexel.y)) * 0.125;
  c += texture(uEmissiveTex, vUv + vec2( uTexel.x, -uTexel.y)) * 0.125;
  c += texture(uEmissiveTex, vUv + vec2(-uTexel.x, -uTexel.y)) * 0.125;
  vec3 rgb = c.rgb * c.a;
  float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  float boost = smoothstep(0.05, 0.95, luma);
  fragColor = vec4(rgb * (0.95 + 0.55 * boost), 1.0);
}
`;

// Kawase Dual-Filter Upsample (8-tap tent kernel, composited additively)
const UPSAMPLE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uHalfPixel;
uniform float uWeight;
out vec4 fragColor;
void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 hp = uHalfPixel;
  vec4 sum = texture(uTex, uv + vec2(-hp.x * 2.0, 0.0));
  sum += texture(uTex, uv + vec2(-hp.x, hp.y)) * 2.0;
  sum += texture(uTex, uv + vec2(0.0, hp.y * 2.0));
  sum += texture(uTex, uv + vec2(hp.x, hp.y)) * 2.0;
  sum += texture(uTex, uv + vec2(hp.x * 2.0, 0.0));
  sum += texture(uTex, uv + vec2(hp.x, -hp.y)) * 2.0;
  sum += texture(uTex, uv + vec2(0.0, -hp.y * 2.0));
  sum += texture(uTex, uv + vec2(-hp.x, -hp.y)) * 2.0;
  fragColor = vec4((sum.rgb / 12.0) * uWeight, 1.0);
}
`;

// Final HD-2D Composite:
// - Strictly 1:1 NEAREST sampling of crisp scene (0% tilt-shift blur, 0% DoF!)
// - Filmic Split-Toning (cool shadows / warm highlights) + subtle micro-contrast
// - Selective Kawase Bloom from emissive channel only
// - Smooth radial Vignette
const COMPOSITE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSceneTex;
uniform sampler2D uBloomTex;
uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;
uniform float uContrast;
uniform float uSaturation;
uniform float uExposure;
uniform float uColorGrading;
uniform float uBloomIntensity;
uniform float uVignette;
out vec4 fragColor;

void main() {
  // 1. Crisp 1:1 scene sample — zero DoF / zero blur!
  vec3 scene = texture(uSceneTex, vUv).rgb;

  // 2. Filmic split-toning & micro-contrast
  float grade = clamp(uColorGrading, 0.0, 1.6);
  float luma = dot(scene, vec3(0.2126, 0.7152, 0.0722));
  float sMask = pow(1.0 - smoothstep(0.06, 0.68, luma), 1.3);
  float hMask = pow(smoothstep(0.30, 0.92, luma), 1.25);

  vec3 tint = mix(vec3(1.0), uShadowTint, sMask) * mix(vec3(1.0), uHighlightTint, hMask);
  vec3 graded = scene * mix(vec3(1.0), tint, grade);

  // Subtle exposure & S-curve micro-contrast centered at 0.46
  float expScale = mix(1.0, uExposure, min(1.25, grade));
  graded *= expScale;
  float cAmt = (uContrast - 1.0) * grade;
  graded = clamp(graded + (graded - 0.46) * cAmt, 0.0, 1.25);

  // Controlled saturation preservation
  float sat = mix(1.0, uSaturation, min(1.3, grade));
  float gLuma = dot(graded, vec3(0.2126, 0.7152, 0.0722));
  graded = mix(vec3(gLuma), graded, sat);

  // 3. Selective Kawase bloom (emissive channel only — zero text/midtone bleed)
  vec2 bloomUv = vec2(vUv.x, 1.0 - vUv.y);
  vec3 bloom = texture(uBloomTex, bloomUv).rgb * (max(0.0, uBloomIntensity) * 0.54);
  // Soft-screen hybrid keeps luminous golden warmth without blowing lamps out to white
  vec3 color = graded + bloom * (vec3(1.0) - clamp(graded, 0.0, 1.0) * 0.52);

  // Gentle highlight shoulder above 0.90
  vec3 over = max(color - vec3(0.90), vec3(0.0));
  color = min(color, vec3(0.90)) + over / (vec3(1.0) + over * 1.85);

  // 4. Smooth radial vignette
  if (uVignette > 0.001) {
    vec2 d = (vUv - 0.5) * vec2(1.16, 1.06);
    float vig = smoothstep(0.36, 0.98, dot(d, d));
    color *= mix(1.0, 1.0 - 0.46 * vig, clamp(uVignette, 0.0, 1.0));
  }

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

interface MipLevel {
  w: number;
  h: number;
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('[hd2dPost] shader compile failed:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[hd2dPost] program link failed:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createTexture(
  gl: WebGL2RenderingContext,
  filter: number,
  w = 1,
  h = 1,
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  return tex;
}

export class HD2DPostProcessor {
  private glCanvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private glAvailable = false;
  private glLost = false;
  private vao: WebGLVertexArrayObject | null = null;
  private prefilterProg: WebGLProgram | null = null;
  private downsampleProg: WebGLProgram | null = null;
  private upsampleProg: WebGLProgram | null = null;
  private compositeProg: WebGLProgram | null = null;
  private uLoc = {
    pfTex: null as WebGLUniformLocation | null,
    pfTexel: null as WebGLUniformLocation | null,
    dsTex: null as WebGLUniformLocation | null,
    dsHp: null as WebGLUniformLocation | null,
    usTex: null as WebGLUniformLocation | null,
    usHp: null as WebGLUniformLocation | null,
    usWeight: null as WebGLUniformLocation | null,
    cpScene: null as WebGLUniformLocation | null,
    cpBloom: null as WebGLUniformLocation | null,
    cpShadow: null as WebGLUniformLocation | null,
    cpHighlight: null as WebGLUniformLocation | null,
    cpContrast: null as WebGLUniformLocation | null,
    cpSat: null as WebGLUniformLocation | null,
    cpExp: null as WebGLUniformLocation | null,
    cpGrade: null as WebGLUniformLocation | null,
    cpBloomInt: null as WebGLUniformLocation | null,
    cpVig: null as WebGLUniformLocation | null,
  };
  private sceneTex: WebGLTexture | null = null;
  private emissiveTex: WebGLTexture | null = null;
  private mips: MipLevel[] = [];
  private width = 0;
  private height = 0;

  // Canvas 2D fallback scratch canvases
  private bloomSmall: HTMLCanvasElement | null = null;
  private bloomWide: HTMLCanvasElement | null = null;

  private onLost = (e: Event) => {
    e.preventDefault();
    this.glLost = true;
  };
  private onRestored = () => {
    this.glLost = false;
    this.initGLResources();
  };

  constructor() {
    if (typeof document !== 'undefined') {
      this.tryInitWebGL2();
    }
  }

  private tryInitWebGL2(): void {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 2;
      canvas.height = 2;
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl) return;
      this.glCanvas = canvas;
      this.gl = gl;
      canvas.addEventListener('webglcontextlost', this.onLost);
      canvas.addEventListener('webglcontextrestored', this.onRestored);
      this.glAvailable = this.initGLResources();
    } catch {
      this.glAvailable = false;
    }
  }

  private initGLResources(): boolean {
    const gl = this.gl;
    if (!gl || gl.isContextLost()) return false;
    this.disposeGLResources();
    this.prefilterProg = createProgram(gl, VERT_SRC, PREFILTER_FRAG);
    this.downsampleProg = createProgram(gl, VERT_SRC, DOWNSAMPLE_FRAG);
    this.upsampleProg = createProgram(gl, VERT_SRC, UPSAMPLE_FRAG);
    this.compositeProg = createProgram(gl, VERT_SRC, COMPOSITE_FRAG);
    this.vao = gl.createVertexArray();
    this.sceneTex = createTexture(gl, gl.NEAREST, 2, 2);
    this.emissiveTex = createTexture(gl, gl.LINEAR, 2, 2);
    if (
      !this.prefilterProg ||
      !this.downsampleProg ||
      !this.upsampleProg ||
      !this.compositeProg ||
      !this.vao ||
      !this.sceneTex ||
      !this.emissiveTex
    ) {
      this.disposeGLResources();
      return false;
    }
    this.uLoc = {
      pfTex: gl.getUniformLocation(this.prefilterProg, 'uEmissiveTex'),
      pfTexel: gl.getUniformLocation(this.prefilterProg, 'uTexel'),
      dsTex: gl.getUniformLocation(this.downsampleProg, 'uTex'),
      dsHp: gl.getUniformLocation(this.downsampleProg, 'uHalfPixel'),
      usTex: gl.getUniformLocation(this.upsampleProg, 'uTex'),
      usHp: gl.getUniformLocation(this.upsampleProg, 'uHalfPixel'),
      usWeight: gl.getUniformLocation(this.upsampleProg, 'uWeight'),
      cpScene: gl.getUniformLocation(this.compositeProg, 'uSceneTex'),
      cpBloom: gl.getUniformLocation(this.compositeProg, 'uBloomTex'),
      cpShadow: gl.getUniformLocation(this.compositeProg, 'uShadowTint'),
      cpHighlight: gl.getUniformLocation(this.compositeProg, 'uHighlightTint'),
      cpContrast: gl.getUniformLocation(this.compositeProg, 'uContrast'),
      cpSat: gl.getUniformLocation(this.compositeProg, 'uSaturation'),
      cpExp: gl.getUniformLocation(this.compositeProg, 'uExposure'),
      cpGrade: gl.getUniformLocation(this.compositeProg, 'uColorGrading'),
      cpBloomInt: gl.getUniformLocation(this.compositeProg, 'uBloomIntensity'),
      cpVig: gl.getUniformLocation(this.compositeProg, 'uVignette'),
    };
    this.width = 0;
    this.height = 0;
    return true;
  }

  private disposeMips(): void {
    const gl = this.gl;
    if (!gl) {
      this.mips = [];
      return;
    }
    for (const m of this.mips) {
      gl.deleteFramebuffer(m.fbo);
      gl.deleteTexture(m.tex);
    }
    this.mips = [];
  }

  private disposeGLResources(): void {
    const gl = this.gl;
    if (!gl) return;
    this.disposeMips();
    if (this.sceneTex) gl.deleteTexture(this.sceneTex);
    if (this.emissiveTex) gl.deleteTexture(this.emissiveTex);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.prefilterProg) gl.deleteProgram(this.prefilterProg);
    if (this.downsampleProg) gl.deleteProgram(this.downsampleProg);
    if (this.upsampleProg) gl.deleteProgram(this.upsampleProg);
    if (this.compositeProg) gl.deleteProgram(this.compositeProg);
    this.sceneTex = null;
    this.emissiveTex = null;
    this.vao = null;
    this.prefilterProg = null;
    this.downsampleProg = null;
    this.upsampleProg = null;
    this.compositeProg = null;
  }

  private ensureSize(w: number, h: number): boolean {
    const gl = this.gl;
    const glCanvas = this.glCanvas;
    if (!gl || !glCanvas || !this.glAvailable || this.glLost) return false;
    if (this.width === w && this.height === h && this.mips.length === 4) return true;
    this.width = w;
    this.height = h;
    glCanvas.width = w;
    glCanvas.height = h;
    this.disposeMips();
    const divs = [2, 4, 8, 16];
    for (const d of divs) {
      const mw = Math.max(2, Math.ceil(w / d));
      const mh = Math.max(2, Math.ceil(h / d));
      const tex = createTexture(gl, gl.LINEAR, mw, mh);
      const fbo = gl.createFramebuffer();
      if (!tex || !fbo) {
        this.disposeMips();
        return false;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        this.disposeMips();
        return false;
      }
      this.mips.push({ w: mw, h: mh, tex, fbo });
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }

  resolveActiveBackend(settings: LightingSettings): ActiveRenderBackend {
    if (!settings.enabled) return 'off';
    if (settings.renderBackend === 'canvas2d') return 'canvas2d';
    if (this.glAvailable && !this.glLost && this.gl && !this.gl.isContextLost()) {
      return 'webgl2';
    }
    return 'canvas2d';
  }

  render(
    targetCtx: CanvasRenderingContext2D,
    sceneCanvas: HTMLCanvasElement,
    emissiveCanvas: HTMLCanvasElement,
    settings: LightingSettings,
    atmos: AtmosphereGrading,
  ): ActiveRenderBackend {
    const backend = this.resolveActiveBackend(settings);
    if (backend === 'off') return 'off';
    const w = sceneCanvas.width;
    const h = sceneCanvas.height;
    if (w <= 0 || h <= 0) return backend;

    if (backend === 'webgl2' && this.renderWebGL2(targetCtx, sceneCanvas, emissiveCanvas, settings, atmos, w, h)) {
      return 'webgl2';
    }
    this.renderCanvas2D(targetCtx, sceneCanvas, emissiveCanvas, settings, atmos, w, h);
    return 'canvas2d';
  }

  private renderWebGL2(
    targetCtx: CanvasRenderingContext2D,
    sceneCanvas: HTMLCanvasElement,
    emissiveCanvas: HTMLCanvasElement,
    settings: LightingSettings,
    atmos: AtmosphereGrading,
    w: number,
    h: number,
  ): boolean {
    const gl = this.gl;
    const glCanvas = this.glCanvas;
    if (!gl || !glCanvas || !this.ensureSize(w, h)) return false;

    gl.bindVertexArray(this.vao);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    // Upload crisp 1:1 scene texture (NEAREST)
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);

    // Upload selective emissive texture (LINEAR)
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.emissiveTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, emissiveCanvas);

    const doBloom = settings.bloomIntensity > 0.005;
    if (doBloom) {
      // Pass 1: Prefilter emissive -> mip0
      const m0 = this.mips[0];
      gl.bindFramebuffer(gl.FRAMEBUFFER, m0.fbo);
      gl.viewport(0, 0, m0.w, m0.h);
      gl.useProgram(this.prefilterProg);
      gl.uniform1i(this.uLoc.pfTex, 1);
      gl.uniform2f(
        this.uLoc.pfTexel,
        1 / Math.max(1, emissiveCanvas.width),
        1 / Math.max(1, emissiveCanvas.height),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: 3 Kawase Downsamples (mip0 -> mip1 -> mip2 -> mip3)
      gl.useProgram(this.downsampleProg);
      gl.uniform1i(this.uLoc.dsTex, 0);
      for (let i = 0; i < 3; i++) {
        const src = this.mips[i];
        const dst = this.mips[i + 1];
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
        gl.viewport(0, 0, dst.w, dst.h);
        gl.uniform2f(this.uLoc.dsHp, 0.5 / src.w, 0.5 / src.h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // Pass 3: 3 Additive Kawase Upsamples (mip3 -> mip2 -> mip1 -> mip0)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(this.upsampleProg);
      gl.uniform1i(this.uLoc.usTex, 0);
      const weights = [0.42, 0.48, 0.52];
      for (let i = 3; i > 0; i--) {
        const src = this.mips[i];
        const dst = this.mips[i - 1];
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
        gl.viewport(0, 0, dst.w, dst.h);
        gl.uniform2f(this.uLoc.usHp, 0.5 / src.w, 0.5 / src.h);
        gl.uniform1f(this.uLoc.usWeight, weights[3 - i]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disable(gl.BLEND);
    } else {
      // Clear mip0 to black so bloom contribution is strictly 0.
      const m0 = this.mips[0];
      gl.bindFramebuffer(gl.FRAMEBUFFER, m0.fbo);
      gl.viewport(0, 0, m0.w, m0.h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    // Pass 4: Final Composite (crisp scene + split-toning + selective bloom + vignette)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.compositeProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.mips[0].tex);
    gl.uniform1i(this.uLoc.cpScene, 0);
    gl.uniform1i(this.uLoc.cpBloom, 1);
    gl.uniform3fv(this.uLoc.cpShadow, atmos.shadowTint);
    gl.uniform3fv(this.uLoc.cpHighlight, atmos.highlightTint);
    gl.uniform1f(this.uLoc.cpContrast, atmos.contrast);
    gl.uniform1f(this.uLoc.cpSat, atmos.saturation);
    gl.uniform1f(this.uLoc.cpExp, atmos.exposure);
    gl.uniform1f(this.uLoc.cpGrade, settings.colorGrading);
    gl.uniform1f(this.uLoc.cpBloomInt, settings.bloomIntensity);
    gl.uniform1f(this.uLoc.cpVig, settings.vignetteIntensity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Blit WebGL2 output 1:1 onto the visible Canvas 2D surface.
    targetCtx.save();
    targetCtx.resetTransform();
    targetCtx.globalCompositeOperation = 'copy';
    targetCtx.globalAlpha = 1;
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.drawImage(glCanvas, 0, 0, w, h);
    targetCtx.restore();
    return true;
  }

  private renderCanvas2D(
    targetCtx: CanvasRenderingContext2D,
    sceneCanvas: HTMLCanvasElement,
    emissiveCanvas: HTMLCanvasElement,
    settings: LightingSettings,
    atmos: AtmosphereGrading,
    w: number,
    h: number,
  ): void {
    targetCtx.save();
    targetCtx.resetTransform();
    targetCtx.globalCompositeOperation = 'copy';
    targetCtx.globalAlpha = 1;
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.drawImage(sceneCanvas, 0, 0, w, h);

    // 1. Subtle split-tone color grading overlay
    if (settings.colorGrading > 0.01) {
      const gAmt = Math.min(1.6, settings.colorGrading);
      const [sr, sg, sb] = atmos.shadowTint;
      const [hr, hg, hb] = atmos.highlightTint;
      // Cool shadow wash (multiply)
      targetCtx.globalCompositeOperation = 'multiply';
      targetCtx.globalAlpha = 0.14 * gAmt;
      targetCtx.fillStyle = `rgb(${Math.round(sr * 220)},${Math.round(sg * 225)},${Math.round(sb * 240)})`;
      targetCtx.fillRect(0, 0, w, h);

      // Warm key highlight wash (screen / soft-light)
      targetCtx.globalCompositeOperation = 'soft-light';
      targetCtx.globalAlpha = 0.18 * gAmt;
      const grad = targetCtx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(
        0,
        `rgb(${Math.min(255, Math.round(hr * 240))},${Math.min(255, Math.round(hg * 225))},${Math.min(255, Math.round(hb * 200))})`,
      );
      grad.addColorStop(
        1,
        `rgb(${Math.min(255, Math.round(sr * 190))},${Math.min(255, Math.round(sg * 205))},${Math.min(255, Math.round(sb * 235))})`,
      );
      targetCtx.fillStyle = grad;
      targetCtx.fillRect(0, 0, w, h);
    }

    // 2. Selective multi-scale bloom from emissiveCanvas only
    if (settings.bloomIntensity > 0.01 && emissiveCanvas.width > 0 && emissiveCanvas.height > 0) {
      const sw = Math.max(4, Math.ceil(w / 4));
      const sh = Math.max(4, Math.ceil(h / 4));
      const ww = Math.max(4, Math.ceil(w / 12));
      const wh = Math.max(4, Math.ceil(h / 12));
      this.bloomSmall ??= document.createElement('canvas');
      this.bloomWide ??= document.createElement('canvas');
      if (this.bloomSmall.width !== sw || this.bloomSmall.height !== sh) {
        this.bloomSmall.width = sw;
        this.bloomSmall.height = sh;
      }
      if (this.bloomWide.width !== ww || this.bloomWide.height !== wh) {
        this.bloomWide.width = ww;
        this.bloomWide.height = wh;
      }
      const sCtx = this.bloomSmall.getContext('2d')!;
      sCtx.clearRect(0, 0, sw, sh);
      sCtx.imageSmoothingEnabled = true;
      sCtx.filter = 'blur(3px)';
      sCtx.drawImage(emissiveCanvas, 0, 0, sw, sh);
      sCtx.filter = 'none';

      const wCtx = this.bloomWide.getContext('2d')!;
      wCtx.clearRect(0, 0, ww, wh);
      wCtx.imageSmoothingEnabled = true;
      wCtx.filter = 'blur(4px)';
      wCtx.drawImage(this.bloomSmall, 0, 0, ww, wh);
      wCtx.filter = 'none';

      targetCtx.globalCompositeOperation = 'lighter';
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.globalAlpha = Math.min(1, 0.55 * settings.bloomIntensity);
      targetCtx.drawImage(this.bloomSmall, 0, 0, w, h);
      targetCtx.globalAlpha = Math.min(1, 0.45 * settings.bloomIntensity);
      targetCtx.drawImage(this.bloomWide, 0, 0, w, h);
    }

    // 3. Smooth radial vignette
    if (settings.vignetteIntensity > 0.005) {
      targetCtx.globalCompositeOperation = 'source-over';
      targetCtx.globalAlpha = 1;
      const r = Math.hypot(w, h) * 0.56;
      const vig = targetCtx.createRadialGradient(w * 0.5, h * 0.5, r * 0.42, w * 0.5, h * 0.5, r);
      vig.addColorStop(0, 'rgba(8, 12, 22, 0)');
      vig.addColorStop(1, `rgba(8, 12, 22, ${(0.46 * settings.vignetteIntensity).toFixed(3)})`);
      targetCtx.fillStyle = vig;
      targetCtx.fillRect(0, 0, w, h);
    }

    targetCtx.restore();
  }

  dispose(): void {
    if (this.glCanvas) {
      this.glCanvas.removeEventListener('webglcontextlost', this.onLost);
      this.glCanvas.removeEventListener('webglcontextrestored', this.onRestored);
    }
    this.disposeGLResources();
    this.glCanvas = null;
    this.gl = null;
    this.bloomSmall = null;
    this.bloomWide = null;
    this.glAvailable = false;
  }
}
