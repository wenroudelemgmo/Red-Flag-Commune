import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Droplets, Hammer, Shield, ToggleLeft, ToggleRight, Users, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import type { CropFocus, MapNodeId, MapNodeState } from '../engine/types';
import { getNextBlueprint } from '../data';
import { computeHydraulicEffectiveCoverage } from '../engine';
import { createIsoRenderer, hitIsoNode, getMapAnchor, isNodeVisibleOnMap } from '../pixel/isoRenderer';
import { HD2DPostProcessor } from '../pixel/hd2dPost';
import { preloadIsoSprites, getIsoSpriteProgress } from '../pixel/isoSprites';
import { WORLD_W, WORLD_H, PIGSTY_ZONE, NODE_ANCHORS, eraFlags } from '../pixel/isoWorld';

const CROP_LABEL: Record<CropFocus, string> = {
  double_rice: '双季水稻',
  single_rice_corn: '一季稻与玉米',
  corn_sweetpotato: '玉米红薯',
  cash_sugarcane: '甘蔗桐油八角',
};
function describeWaterStatus(id: MapNodeId, v: number) {
  if (id === 'team1_valley') return v >= 0.7 ? '河谷近水，田沟通畅' : '近田仍有缺水';
  if (id === 'team2_slope')
    return v >= 0.55 ? '渠水可达多数坡田' : v >= 0.25 ? '渠尾来水不稳' : '土渠多漏，坡田靠雨';
  if (id === 'team3_terrace') return v >= 0.35 ? '石堰留住田水' : '薄土易跑水，梯坎尚待修整';
  return '山坳林坡以雨养为主';
}
type Point = { x: number; y: number };
type Camera = { zoom: number; panX: number; panY: number };
type CameraApi = {
  getState: () => Camera;
  setView: (v: Partial<Camera> & { x?: number; y?: number }) => void;
  focusZone: (v: string) => boolean;
};
declare global {
  interface Window {
    __RED_FLAG_MAP_CAMERA__?: CameraApi;
  }
}
const ids = Object.keys(NODE_ANCHORS) as MapNodeId[];
const names: Record<MapNodeId, string> = {
  team1_valley: '一队 · 河谷',
  team2_slope: '二队 · 坡田',
  team3_terrace: '三队 · 梯田',
  team4_forestry: '四队 · 林坡',
  water_reservoir: '峡谷水库',
  water_canal: '输水干渠',
  hq_granary: '社部粮仓',
  slot_education: '村校',
  slot_medical: '卫生室',
  slot_industry: '农具工坊',
  slot_militia: '民兵驻地',
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const safeTop = (height: number) =>
  Math.max(height * 0.13, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0) + 4;
const controls = ['红旗村部', '一队河谷', '二队缓坡', '三队梯田', '四队林坡', '峡谷水库', '输水干渠', '养猪场', '1×', '2×'];
const zone: Record<string, MapNodeId> = {
  输水干渠: 'water_canal', 晒谷场: 'hq_granary', 河谷大田: 'team1_valley',
  红旗村部: 'hq_granary',
  一队河谷: 'team1_valley',
  二队缓坡: 'team2_slope',
  三队梯田: 'team3_terrace',
  四队林坡: 'team4_forestry',
  canal: 'water_canal',
  village: 'hq_granary',
  village_center: 'hq_granary',
  村中心: 'hq_granary',
  valley: 'team1_valley',
  slope: 'team2_slope',
  terrace: 'team3_terrace',
  high_terrace: 'team3_terrace',
  高坡梯田: 'team3_terrace',
  forestry: 'team4_forestry',
  reservoir: 'water_reservoir',
  canyon: 'water_reservoir',
  峡谷水库: 'water_reservoir',
};
export const KarstSandboxMap: React.FC<{ policiesOpen?: boolean }> = ({ policiesOpen = false }) => {
  const policiesOpenRef = useRef(policiesOpen);
  policiesOpenRef.current = policiesOpen;
  const game = useGameStore((s) => s.game),
    selected = useGameStore((s) => s.selectedNodeId);
  const sessionId = useGameStore(s => s.sessionId);
  const feedback = useGameStore(s => s.eventFeedback);
  const festivalId = game.activeFestival?.eventId;
  const venue = game.activeFestival?.venue;
  function squareMeeting(g:typeof game, fb:typeof feedback = null) {
    const flags=eraFlags(g);
    const fbId = fb?.eventId;
    return flags.nightDebate || flags.finalAssembly ||
      fbId === 'v13_final_1983_mass_assembly' ||
      Boolean(fbId?.startsWith('v12_mass_')) ||
      Boolean(fbId?.startsWith('v13_mass_'));
  }
  const nightDebate = squareMeeting(game, feedback);
  const clearMap = nightDebate || !!venue || game.phase === 'festival_scene' || game.phase === 'mourning_scene';
  const { selectNode, toggleNodeBusyIdle, setAssemblyModalOpen, setInfraSupplyModalOpen } =
    useGameStore.getState();
  const selectedNode = selected && isNodeVisibleOnMap(game, selected) ? game.nodes[selected] : null;
  const containerRef = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    badges = useRef<Partial<Record<MapNodeId, HTMLButtonElement | null>>>({});
  const controller = useRef<(v: string) => void>(() => {}),
    [popoverAnchor, setPopoverAnchor] = useState<Point | null>(null);
  const [activeZone, setActiveZone] = useState('红旗村部');
  const [zoomLabel, setZoomLabel] = useState(1);
  const [files, setFiles] = useState(getIsoSpriteProgress);
  useEffect(() => {
    let active = true;
    void preloadIsoSprites((s) => {
      if (active) setFiles(s);
    });
    return () => {
      active = false;
    };
  }, []);
  const open = (id: MapNodeId, p: Point) => {
    setPopoverAnchor(p);
    selectNode(id === useGameStore.getState().selectedNodeId ? null : id);
  };
  useEffect(() => {
    const el = canvas.current!,
      c = el.getContext('2d', { alpha: false });
    if (!c) return;
    setActiveZone('红旗村部');
    const renderer = createIsoRenderer();
    const post = new HD2DPostProcessor();
    const sceneCanvas = document.createElement('canvas');
    const sceneCtx = sceneCanvas.getContext('2d', { alpha: false })!;
    const emissiveCanvas = document.createElement('canvas');
    const emissiveCtx = emissiveCanvas.getContext('2d')!;
    let w = el.clientWidth,
      h = el.clientHeight,
      zoom = 1,
      cx = 1800,
      cy = 1280,
      fx = cx,
      fy = cy,
      focus = false;
    const villageY = () => (zoom === 2 ? 1240 : 1280);
    cy = fy = villageY();
    const limit = () => {
      zoom = Math.max(zoom,Math.ceil(w/WORLD_W),Math.ceil(h/WORLD_H));
      const a = w / (2 * zoom),
        b = h / (2 * zoom);
      cx = clamp(cx, a, WORLD_W - a);
      cy = clamp(cy, b, WORLD_H - b);
    };
    limit();
    const place = (X: number, Y: number) => ({ x: w / 2 + (X - cx) * zoom, y: h / 2 + (Y - cy) * zoom });
    const unplace = (p: Point) => ({ x: cx + (p.x - w / 2) / zoom, y: cy + (p.y - h / 2) / zoom });
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hit = (p: Point) => {
      const st = useGameStore.getState();
      const current = st.game;
      if (current.activeFestival || current.phase === 'festival_scene' || current.phase === 'mourning_scene' || squareMeeting(current, st.eventFeedback)) return null;
      const q = unplace(p);
      return hitIsoNode(current, q.x, q.y);
    };
    const zoomAt = (z: number, p: Point) => {
      focus = false;
      const q = unplace(p);
      zoom = z >= 1.5 ? 2 : 1;
      cx = q.x - (p.x - w / 2) / zoom;
      cy = q.y - (p.y - h / 2) / zoom;
      limit();
      selectNode(null);
    };
    const focusZone = (name: string, offsetY = 0) => {
      const river = name === 'riverbank' || name === '河滩';
      const st = useGameStore.getState();
      const current = st.game;
      const memorial = current.phase === 'mourning_scene';
      const inMeeting = squareMeeting(current, st.eventFeedback);
      const square = name === 'village' && (!!current.activeFestival || memorial || inMeeting);
      const reset = ['overview', '全景', '复位', 'reset', 'all'].includes(name);
      const n = reset
        ? 'hq_granary'
        : (zone[name] ?? (ids.includes(name as MapNodeId) ? (name as MapNodeId) : undefined));
      const farm = name === '养猪场' || name === 'pigsty';
      if (farm || river || square) {
        fx = farm ? (PIGSTY_ZONE.left+PIGSTY_ZONE.right)/2 : river ? 2130 : 1800;
        fy = (farm ? (PIGSTY_ZONE.top+PIGSTY_ZONE.bottom)/2 : river ? 1775 : memorial ? 1260 : 1280) + offsetY;
        if (square && memorial) zoom = w >= 1440 && h >= 960 ? 2 : 1;
        if (square && inMeeting) {
          zoom = 1;
          // Keep the torch tips below the broadcast strip and the last row above the dialogue.
          fy = 1198 + h * .23 - 52;
        }
        // Tall displays can run out of map below the river at 1×.
        if (fy + h / (2 * zoom) > WORLD_H || fx + w / (2 * zoom) > WORLD_W) zoom = 2;
        held.clear();
      } else {
        if (!n || !isNodeVisibleOnMap(useGameStore.getState().game, n)) return false;
        if (reset) zoom = 1;
        const a = getMapAnchor(n);
        fx = n === 'hq_granary' ? 1800 : a.x;
        fy = n === 'hq_granary' ? villageY() : a.y;
      }
      fx = clamp(fx, w / (2 * zoom), WORLD_W - w / (2 * zoom));
      fy = clamp(fy, h / (2 * zoom), WORLD_H - h / (2 * zoom));
      setActiveZone(farm ? "养猪场" : controls.find(label => zone[label] === n && !!n) ?? '');
      focus = true;
      selectNode(null);
      return true;
    };
    const api: CameraApi = {
      getState: () => {
        const st = useGameStore.getState();
        return squareMeeting(st.game, st.eventFeedback)
          ? {zoom:meetingScale,panX:1800,panY:1198+(h/2-meetingCentre)/meetingScale}
          : { zoom, panX: cx, panY: cy };
      },
      setView: (v) => {
        focus = false;
        const X = v.panX ?? v.x,
          Y = v.panY ?? v.y;
        if (Number.isFinite(X)) cx = X!;
        if (Number.isFinite(Y)) cy = Y!;
        if (Number.isFinite(v.zoom)) zoom = v.zoom! >= 1.5 ? 2 : 1;
        limit();
        selectNode(null);
      },
      focusZone,
    };
    window.__RED_FLAG_MAP_CAMERA__ = api;
    controller.current = (name) => {
      if (name === '1×' || name === '2×') zoomAt(name === '1×' ? 1 : 2, { x: w / 2, y: h / 2 });
      else {
        const state = useGameStore.getState();
        const covered = squareMeeting(state.game, state.eventFeedback) || (state.game.activeFestival && (state.game.phase === 'event_modal' || state.eventFeedback));
        focusZone(name, covered ? 130 : 0);
      }
    };
    const abort = new AbortController(),
      opts = { signal: abort.signal },
      obs = new ResizeObserver(() => {
        w = el.clientWidth;
        h = el.clientHeight;
        limit();
      });
    obs.observe(el);
    let pointer: Point | null = null,
      dragged = false,
      start: Point = { x: 0, y: 0 },
      base: Point = start;
    const fingers = new Map<number, Point>();
    let pinch: { dist: number; zoom: number; world: Point } | null = null;
    const pair = () => {
      const [a, b] = Array.from(fingers.values());
      return {
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      };
    };
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoomAt(e.deltaY < 0 ? 2 : 1, local(e));
      },
      { ...opts, passive: false },
    );
    el.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0) return;
        el.setPointerCapture(e.pointerId);
        const p = local(e);
        fingers.set(e.pointerId, p);
        focus = false;
        if (fingers.size === 1) {
          start = p;
          base = { x: cx, y: cy };
          dragged = false;
        } else if (fingers.size === 2) {
          const b = pair();
          pinch = { dist: b.dist, zoom, world: unplace(b.mid) };
          dragged = true;
          selectNode(null);
        }
      },
      opts,
    );
    el.addEventListener(
      'pointermove',
      (e) => {
        const p = local(e);
        pointer = p;
        if (!fingers.has(e.pointerId)) return;
        fingers.set(e.pointerId, p);
        if (pinch && fingers.size >= 2) {
          const b = pair();
          zoom = (pinch.zoom * b.dist) / pinch.dist >= 1.45 ? 2 : 1;
          cx = pinch.world.x - (b.mid.x - w / 2) / zoom;
          cy = pinch.world.y - (b.mid.y - h / 2) / zoom;
          limit();
        } else if (fingers.size === 1) {
          const dx = p.x - start.x,
            dy = p.y - start.y;
          if (!dragged && Math.hypot(dx, dy) < 5) return;
          if (!dragged) selectNode(null);
          dragged = true;
          cx = base.x - dx / zoom;
          cy = base.y - dy / zoom;
          limit();
        }
      },
      opts,
    );
    const release = (e: PointerEvent, clicked: boolean) => {
      if (!fingers.has(e.pointerId)) return;
      const p = local(e);
      if (clicked && !dragged && fingers.size === 1 && Math.hypot(p.x - start.x, p.y - start.y) < 7) {
        const id = hit(p);
        if (id) open(id, p);
        else selectNode(null);
      }
      fingers.delete(e.pointerId);
      pinch = null;
      if (fingers.size === 1) {
        start = Array.from(fingers.values())[0];
        base = { x: cx, y: cy };
      }
      if (!fingers.size) {
        dragged = false;
        if (e.pointerType === 'touch') pointer = null;
      }
    };
    el.addEventListener('pointerup', (e) => release(e, true), opts);
    el.addEventListener('pointercancel', (e) => release(e, false), opts);
    el.addEventListener('lostpointercapture', (e) => release(e, false), opts);
    el.addEventListener(
      'pointerleave',
      () => {
        if (!fingers.size) pointer = null;
      },
      opts,
    );
    const held = new Set<string>();
    const releaseKeys = () => held.clear();
    window.addEventListener('blur', releaseKeys, opts);
    window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()), opts);
    window.addEventListener(
      'keydown',
      (e) => {
        const st = useGameStore.getState();
        if (
          e.altKey ||
          e.metaKey ||
          e.ctrlKey ||
          st.settingsOpen ||
          st.assemblyModalOpen ||
          st.ledgerModalOpen ||
          st.infraSupplyModalOpen ||
          st.briefcaseOpen ||
          st.eventFeedback ||
          st.game.activeEvent ||
          (e.target instanceof HTMLElement &&
            e.target.closest('input,textarea,select,[contenteditable=true],[role=dialog]'))
        )
          return;
        if (e.key === '+' || e.key === '-') {
          controller.current(e.key === '+' ? '2×' : '1×');
          return;
        }
        const k = e.key.toLowerCase();
        if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
          e.preventDefault();
          held.add(k);
          focus = false;
          if (st.selectedNodeId) selectNode(null);
        }
      },
      opts,
    );
    let lastSig = '';
    function layoutLabels() {
      const current = useGameStore.getState().game,
        minY = safeTop(h),
        maxY = (containerRef.current?.querySelector('nav')?.getBoundingClientRect().top ?? h - 110) - 6,
        L = 8,
        R = w - 8;
      const present = ids.filter((id) => isNodeVisibleOnMap(current, id) && badges.current[id]);
      const sig = [round3(cx), round3(cy), round3(zoom), w, h, minY, present.join(',')].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      const used: { x: number; y: number; w: number; h: number }[] = [];
      for (const id of present) {
        const b = badges.current[id]!,
          world = getMapAnchor(id),
          p = place(world.x, world.y),
          size = zoom;
        b.style.visibility = 'hidden';
        b.style.display = 'block';
        const box = b.getBoundingClientRect(),
          bw = Math.ceil(box.width),
          bh = Math.ceil(box.height);
        if (
          p.x < L - 32 ||
          p.x > R + 32 ||
          p.y < minY - 34 ||
          p.y > maxY + 45 ||
          R - L < bw ||
          maxY - minY < bh
        ) {
          b.style.display = 'none';
          continue;
        }
        const dx = (id.startsWith('slot_') ? 14 : 0) * size,
          dy = (id === 'water_reservoir' ? -14 : id === 'hq_granary' ? 10 : 6) * size;
        let found = false;
        for (const off of [0, -1, 1, 2, -2, 3, -3, 4, -4]) {
          for (const sx of [0, 1, -1]) {
            const x = clamp(p.x - bw / 2 + dx + sx * (bw * 0.54), L, R - bw),
              y = clamp(p.y + dy + off * (bh + 4), minY, maxY - bh);
            if (
              used.some((a) => x < a.x + a.w + 4 && x + bw + 4 > a.x && y < a.y + a.h + 3 && y + bh + 3 > a.y)
            )
              continue;
            used.push({ x, y, w: bw, h: bh });
            b.style.left = round3(x) + 'px';
            b.style.top = round3(y) + 'px';
            b.style.visibility = 'visible';
            found = true;
            break;
          }
          if (found) break;
        }
        if (!found) b.style.display = 'none';
      }
    }
    // The story panel resizes as the speaker and choices change. Frame the whole
    // assembly in the remaining strip, including the top of the podium and last row.
    let meetingScale=1, meetingCentre=0;
    let raf = 0,
      last = performance.now(),
      clock = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!w || !h || document.hidden) {
        last = now;
        return;
      }
      const dt = clamp((now - last) / 1000, 0, 0.09);
      last = now;
      clock += dt;
      const axis = (a: string, b: string) => Number(held.has(a) || held.has(b));
      const dx = axis('d', 'arrowright') - axis('a', 'arrowleft'),
        dy = axis('s', 'arrowdown') - axis('w', 'arrowup');
      if (dx || dy) {
        const step = (dt * 550) / zoom / Math.hypot(dx, dy);
        cx += step * dx;
        cy += step * dy;
      }
      if (focus) {
        const ease = 1 - Math.exp(-11 * dt);
        cx += (fx - cx) * ease;
        cy += (fy - cy) * ease;
        if (Math.hypot(fx - cx, fy - cy) < 0.4) {
          cx = fx;
          cy = fy;
          focus = false;
        }
      }
      limit();
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      if (el.dataset.zoom !== String(zoom)) {
        el.dataset.zoom = String(zoom);
        setZoomLabel(zoom);
      }
      if (!getIsoSpriteProgress().ready) return;
      const s = useGameStore.getState(),
        over = pointer && !fingers.size ? hit(pointer) : null;
      el.style.cursor = dragged ? 'grabbing' : over ? 'pointer' : 'grab';
      const meeting=squareMeeting(s.game, s.eventFeedback);
      if(meeting){
        const header=document.querySelector('.village-radio') ?? document.querySelector('header.notice');
        const panel=document.querySelector('[role="dialog"] .story-frame');
        const upper=(header?.getBoundingClientRect().bottom??60)+5;
        const lower=(panel?.getBoundingClientRect().top??h)-6;
        const minWorldScale = Math.max(w / WORLD_W, h / WORLD_H);
        meetingScale=Math.max(minWorldScale, Math.min(1,w/740,Math.max(1,lower-upper)/444));
        meetingCentre=(upper+lower)/2;
      }
      const scale = meeting ? meetingScale : s.game.phase==='mourning_scene' && zoom===1 ? Math.min(1,Math.max(w/700,h/2400)) : zoom;
      const left = meeting
        ? Math.round(clamp(1800 * scale - w / 2, 0, Math.max(0, WORLD_W * scale - w)))
        : Math.round(cx * scale - w / 2);
      const top = meeting
        ? Math.round(clamp(1198 * scale - meetingCentre, 0, Math.max(0, WORLD_H * scale - h)))
        : Math.round(cy * scale - h / 2);
      const fbId = s.eventFeedback?.eventId;
      const isFinalReceipt = fbId === 'v13_final_1983_mass_assembly';
      const isMassReceipt = Boolean(fbId?.startsWith('v12_mass_') || fbId?.startsWith('v13_mass_'));
      const effectiveTimeOfDay = isFinalReceipt
        ? 'dusk'
        : isMassReceipt
          ? 'night'
          : (s.eventFeedback?.timeOfDay ?? s.game.timeOfDay);
      const renderGame = isFinalReceipt
        ? { ...s.game, phase: 'final_assembly_scene' as const, timeOfDay: 'dusk' as const }
        : isMassReceipt
          ? { ...s.game, phase: 'event_modal' as const, activeEvent: s.game.activeEvent ?? ({ id: fbId! } as NonNullable<typeof s.game.activeEvent>), timeOfDay: 'night' as const }
          : effectiveTimeOfDay === s.game.timeOfDay
            ? s.game
            : { ...s.game, timeOfDay: effectiveTimeOfDay };
      const lightingSettings = s.lighting;
      const activeBackend = post.resolveActiveBackend(lightingSettings);
      const mapPaused =
        s.settingsOpen ||
        policiesOpenRef.current ||
        s.eventFeedback !== null ||
        s.activeRedHeaderDocId !== null ||
        s.openingIntroOpen ||
        s.assemblyModalOpen ||
        s.ledgerModalOpen ||
        s.infraSupplyModalOpen ||
        s.briefcaseOpen;
      const explicitEventTime = isFinalReceipt
        ? ('dusk' as const)
        : isMassReceipt
          ? ('night' as const)
          : s.eventFeedback
            ? s.eventFeedbackExplicitTime
            : s.game.phase === 'event_modal' && s.game.activeEvent
              ? (s.game.activeEvent.timeOfDay ?? (s.game.activeEvent.venue === 'evening_committee' ? 'night' : null))
              : null;

      if (!lightingSettings.enabled || activeBackend === 'off') {
        if (meeting) {
          c.resetTransform();
          c.fillStyle = '#26251e';
          c.fillRect(0, 0, w, h);
        }
        c.imageSmoothingEnabled = false;
        c.setTransform(scale, 0, 0, scale, -left, -top);
        renderer(
          c,
          renderGame,
          clock,
          left / scale,
          top / scale,
          w / scale,
          h / scale,
          s.upgradeCelebration?.nodeId ?? null,
          {
            lightingSettings,
            emissiveCtx: null,
            paused: mapPaused,
            explicitEventTime,
            hasEventFeedback: s.eventFeedback !== null,
            activeBackend: 'off',
          },
        );
      } else {
        const ew = Math.max(2, Math.ceil(w * 0.5));
        const eh = Math.max(2, Math.ceil(h * 0.5));
        if (sceneCanvas.width !== w || sceneCanvas.height !== h) {
          sceneCanvas.width = w;
          sceneCanvas.height = h;
        }
        if (emissiveCanvas.width !== ew || emissiveCanvas.height !== eh) {
          emissiveCanvas.width = ew;
          emissiveCanvas.height = eh;
        }
        if (meeting) {
          sceneCtx.resetTransform();
          sceneCtx.fillStyle = '#26251e';
          sceneCtx.fillRect(0, 0, w, h);
        }
        sceneCtx.imageSmoothingEnabled = false;
        sceneCtx.setTransform(scale, 0, 0, scale, -left, -top);

        emissiveCtx.resetTransform();
        emissiveCtx.clearRect(0, 0, ew, eh);
        emissiveCtx.imageSmoothingEnabled = false;
        emissiveCtx.setTransform(scale * 0.5, 0, 0, scale * 0.5, -left * 0.5, -top * 0.5);

        const frameInfo = renderer(
          sceneCtx,
          renderGame,
          clock,
          left / scale,
          top / scale,
          w / scale,
          h / scale,
          s.upgradeCelebration?.nodeId ?? null,
          {
            lightingSettings,
            emissiveCtx,
            paused: mapPaused,
            explicitEventTime,
            hasEventFeedback: s.eventFeedback !== null,
            activeBackend,
          },
        );
        post.render(c, sceneCanvas, emissiveCanvas, lightingSettings, frameInfo.atmos);
      }
      layoutLabels();
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      abort.abort();
      obs.disconnect();
      post.dispose();
      if (window.__RED_FLAG_MAP_CAMERA__ === api) delete window.__RED_FLAG_MAP_CAMERA__;
      delete (window as unknown as { __RED_FLAG_LIGHTING_DEBUG__?: unknown }).__RED_FLAG_LIGHTING_DEBUG__;
    };
  }, [selectNode, sessionId]);
  useEffect(() => {
    if (game.phase === 'mourning_scene' || nightDebate) controller.current('village');
    else if (venue && (game.phase === 'event_modal' || game.phase === 'festival_scene' || feedback)) {
      controller.current(venue === 'riverbank' ? 'riverbank' : 'village');
    }
  }, [festivalId, venue, game.phase, feedback, sessionId, nightDebate]);
  return (
    <main
      ref={containerRef}
      className="absolute inset-0 w-screen h-screen overflow-hidden select-none"
      aria-label="桂北生产大队沙盘"
    >
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="桂北等距沙盘，可拖动，滚轮缩放，WASD 或方向键平移"
        style={{
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated',
          touchAction: 'none',
          display: 'block',
        }}
      />
      {!clearMap && ids
        .filter((id) => isNodeVisibleOnMap(game, id))
        .map((id) => (
          <button
            key={id}
            ref={(b) => {
              badges.current[id] = b;
            }}
            data-map-node={id}
            aria-label={'查勘' + (game.nodes[id].name || names[id])}
            onClick={(e) => {
              const a = e.currentTarget.getBoundingClientRect(),
                r = containerRef.current!.getBoundingClientRect();
              open(id, { x: a.left + a.width / 2 - r.left, y: a.top + a.height / 2 - r.top });
            }}
            className="absolute rounded-sm border border-[#735235] text-[#3d2d20] bg-[#ebd9ae] px-1.5 py-0.5 font-bold shadow-sm hover:bg-[#fff0c6] focus-visible:outline-[#a6312b]"
            style={{
              visibility: 'hidden',
              fontFamily: 'serif',
              fontSize: 'clamp(9px,.82vw,13px)',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              boxShadow: 'inset 0 -2px 0 #b99b6c, 1px 2px 0 #403a3f55',
            }}
          >
            {id === 'hq_granary' && game.orgEra !== 'advanced_coop' ? '大队部粮仓' : names[id]}
            {game.nodes[id].underConstruction ? ' · 修建' : ''}
          </button>
        ))}
      {!clearMap && <nav
        aria-label="沙盘镜头"
        className="absolute left-2 flex flex-wrap gap-0.5 p-1 rounded-sm border border-[#806142] text-[#fff2cb] shadow-md"
        style={{
          bottom: 'max(95px, 11vh)',
          maxWidth: '95vw',
          background: '#443d31ec',
          fontSize: 'clamp(10px,.86vw,13px)',
        }}
      >
        {controls.map((n) => (
          <button
            key={n}
            className="px-1.5 py-1 hover:bg-[#806447] focus-visible:outline-amber-200"
            aria-label={n}
            aria-pressed={n.endsWith('×') ? n === zoomLabel + '×' : n === activeZone}
            style={{ background: n === activeZone ? '#a33e2c' : n === zoomLabel + '×' ? '#997141' : undefined }}
            onClick={() => controller.current(n)}
          >
            {n}
          </button>
        ))}
      </nav>}
      {!files.ready && (
        <span
          role="status"
          className="absolute right-3 text-xs bg-[#ecdcb4] text-[#44382a] px-2 py-1"
          style={{ top: '17%' }}
        >
          {files.failed ? '村图加载失败' : '正在铺开村图'} {files.loaded + files.failed}/{files.total}
        </span>
      )}
      {!clearMap && selectedNode && popoverAnchor && (
        <NodeStickyPopover
          node={selectedNode}
          anchor={popoverAnchor}
          containerEl={containerRef.current}
          hydraulics={computeHydraulicEffectiveCoverage(game.nodes)}
          industrialEra={game.industrialEra}
          canOpenAssembly={game.phase === 'assembly'}
          onClose={() => selectNode(null)}
          onToggleBusyIdle={() => toggleNodeBusyIdle(selectedNode.id)}
          onOpenAssembly={() => {
            selectNode(null);
            setAssemblyModalOpen(true);
          }}
          onOpenInfra={() => {
            selectNode(null);
            setInfraSupplyModalOpen(true, 'infra');
          }}
        />
      )}
    </main>
  );
};
const round3 = (v: number) => Math.round(v * 1000) / 1000;

interface NodeStickyPopoverProps {
  node: MapNodeState;
  anchor: { x: number; y: number };
  containerEl: HTMLElement | null;
  hydraulics: Record<'team1_valley' | 'team2_slope' | 'team3_terrace', number>;
  industrialEra: 1 | 2 | 3;
  canOpenAssembly: boolean;
  onClose: () => void;
  onToggleBusyIdle: () => void;
  onOpenAssembly: () => void;
  onOpenInfra: () => void;
}

const NodeStickyPopover: React.FC<NodeStickyPopoverProps> = ({
  node,
  anchor,
  containerEl,
  hydraulics,
  industrialEra,
  canOpenAssembly,
  onClose,
  onToggleBusyIdle,
  onOpenAssembly,
  onOpenInfra,
}) => {
  const nextBp = getNextBlueprint(node);
  const card = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ cardH: 310, cw: 0, ch: 0 });
  useLayoutEffect(() => {
    if (!containerEl) return;
    const observer = new ResizeObserver(() =>
      setSize({
        cardH: card.current?.offsetHeight ?? 310,
        cw: containerEl.clientWidth,
        ch: containerEl.clientHeight,
      }),
    );
    observer.observe(card.current!);
    observer.observe(containerEl);
    return () => observer.disconnect();
  }, [containerEl]);
  const { cardH } = size;
  const cw = size.cw || containerEl?.clientWidth || 1200;
  const ch = size.ch || containerEl?.clientHeight || 700;
  const cardW = Math.min(312, cw - 28);

  // 智能避开边界与底部桌面主菜单
  const preferRight = anchor.x + 24 + cardW < cw - 16;
  const left = Math.max(14, Math.min(cw - cardW - 14, preferRight ? anchor.x + 22 : anchor.x - cardW - 22));
  const top = Math.max(safeTop(ch), Math.min(ch - cardH - 96, anchor.y - 80));

  const coverage =
    node.id === 'team1_valley' || node.id === 'team2_slope' || node.id === 'team3_terrace'
      ? hydraulics[node.id]
      : node.irrigationCoverage;

  const supportsBusyIdle =
    node.id === 'slot_education' || node.id === 'slot_industry' || node.id === 'team4_forestry';

  const pct =
    node.underConstruction && node.constructionRequired > 0
      ? Math.min(100, Math.round((node.constructionProgress / node.constructionRequired) * 100))
      : 0;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      ref={card}
      style={{ left, top, width: cardW, maxHeight: Math.max(130, ch - safeTop(ch) - 94), overflowY: 'auto' }}
      className="absolute z-20 sticky-straw-card rounded-sm border-2 border-[#6B4E2A] p-3.5 text-[#241D15]"
    >
      {/* 红色图钉小圆点装饰 */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#B92B27] border border-[#5A1412] shadow" />

      <div className="flex items-start justify-between gap-2 pb-1.5 ledger-double-red">
        <div>
          <h3 className="font-bold text-[15px] text-[#221A12] leading-tight">
            {node.level === 0 && node.underConstruction ? nextBp?.name : node.name}
          </h3>
          <div className="text-[11px] text-[#5F4F3B] mt-0.5 font-fangsong">
            {node.acreageMu > 0
              ? `地籍 ${node.acreageMu} 亩 · ${node.cropFocus ? CROP_LABEL[node.cropFocus] : ''}`
              : node.level === 0
                ? node.underConstruction
                  ? '正在兴建'
                  : '天然溪谷'
                : `已建成使用（第 ${node.level} 期）`}
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-[#5A3A22]/15 text-[#5A3A22] transition"
          aria-label="关闭便签"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 地块核心情况 */}
      <div className="mt-2.5 space-y-2 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
            <div className="text-[10px] text-[#66543E] flex items-center gap-1">
              <Shield className="w-3 h-3 text-[#6B4E2A]" /> 完好程度
            </div>
            <div className="font-mono font-bold text-sm text-[#1B365D]">{Math.round(node.durability)}%</div>
          </div>

          {node.category === 'farmland' ? (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#2B6E82]" /> 灌溉水情
              </div>
              <div className="font-mono font-bold text-sm text-[#1B365D]">{Math.round(coverage * 100)}%</div>
            </div>
          ) : (
            <div className="px-2 py-1.5 bg-[#EFE4C7]/85 rounded-sm border border-[#9E855F]/50">
              <div className="text-[10px] text-[#66543E] flex items-center gap-1">
                <Hammer className="w-3 h-3 text-[#6B4E2A]" /> 建设状况
              </div>
              <div className="font-bold text-xs text-[#1B365D] mt-0.5">
                {node.underConstruction ? `施工 ${pct}%` : node.level > 0 ? '正常运转' : '待开工'}
              </div>
            </div>
          )}
        </div>

        {node.category === 'farmland' && (
          <p className="text-[11px] font-kaiti text-[#4E3E2C] bg-[#EFE4C7]/70 px-2.5 py-1.5 rounded-sm border-l-2 border-[#7A542E] leading-relaxed">
            {describeWaterStatus(node.id, coverage)}；土壤肥力 {Math.round(node.soilFertility)}。
          </p>
        )}

        {node.underConstruction && (
          <div className="px-2.5 py-1.5 bg-[#E6EFE2] border border-[#3A6B4C]/60 rounded-sm text-[11px] text-[#1E3329]">
            正在赶工：已完成 {Math.round(node.constructionProgress)} / {node.constructionRequired} 劳动日（
            {pct}%）
          </div>
        )}

        {supportsBusyIdle && (
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#E8EFE3] border border-[#3A6B4C]/50 rounded-sm">
            <span className="text-[11px] font-bold text-[#1E3329]">农忙双抢自动回田</span>
            <button onClick={onToggleBusyIdle} aria-label="切换农忙自动回田">
              {node.busyIdleAutoPause ? (
                <ToggleRight className="w-7 h-7 text-[#2F6846]" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-[#7B6D57]" />
              )}
            </button>
          </div>
        )}

        {/* 下一步修整/改建便签 */}
        {nextBp && nextBp.requiredEra <= industrialEra && !node.underConstruction && (
          <div className="px-2.5 py-2 bg-[#FCF8EC]/90 border border-[#9E855F]/60 rounded-sm space-y-1">
            <div className="font-bold text-xs text-[#1B365D]">拟建：{nextBp.name}</div>
            <div className="text-[11px] text-[#4E3E2C] leading-snug font-fangsong">{nextBp.description}</div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[#7A4E2D] pt-0.5">
              <span>料款 ¥{nextBp.requiredCashYuan}</span>
              <span>义务工 {nextBp.requiredLaborDays} 日</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            onClick={onOpenInfra}
            className="btn-ink-ticket px-2.5 py-1 rounded-sm text-[11px] font-bold"
          >
            查基建总表
          </button>
          {canOpenAssembly && (
            <button
              onClick={onOpenAssembly}
              className="btn-red-seal px-2.5 py-1 rounded-sm text-[11px] font-bold flex items-center gap-1"
            >
              <Users className="w-3 h-3" /> 去大会排工
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
