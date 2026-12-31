import React, { useEffect, useRef, useState } from 'react';
import type { DialogueBeat, EventOutcomeFeedback, GameEvent } from '../engine/types';
import { useGameStore } from '../store/gameStore';
import { audioManager } from '../utils/audioManager';
import { resolveCharacterPortrait, resolveEventSceneBanner } from '../data';

export function SceneArt({src, className = 'scene-strip'}: {src:string; className?:string}) {
  return <div className={className} aria-hidden="true">
    <img key={src} src={src} alt="" style={{visibility:'hidden'}}
      onLoad={e => { e.currentTarget.style.visibility = 'visible'; }}
      onError={e => { e.currentTarget.hidden = true; }}/>
  </div>;
}

export function CharacterArt({name, identity = name, fallback, mood, className = 'pixel-art'}: {
  name:string; identity?:string; fallback?:string; mood?:string; className?:string;
}) {
  const year = useGameStore(s => s.game.year);
  const climate = useGameStore(s => s.game.political?.climate);
  const src = resolveCharacterPortrait(identity, {year, climate, mood, fallbackPortrait:fallback});
  return <img key={src} className={className} src={src} alt={name} style={{visibility:'hidden'}} onError={e => {
    const img = e.currentTarget;
    img.style.visibility = 'hidden';
    if (fallback && img.getAttribute('src') !== fallback) img.src = fallback;
  }} onLoad={e => { e.currentTarget.style.visibility = 'visible'; }}/>;
}

const venues = {
  field_meeting: '田埂地头会 · 不误农时',
  meal_meeting: '晒场端碗饭场会 · 倾听民情',
  evening_committee: '煤油灯晚间支委碰头会',
  red_document: '大队紧急事件',
};

function Frame({ speaker, title, banner, tone, scene, skip, children }: React.PropsWithChildren<{
  scene?: string;
  speaker: Pick<DialogueBeat, 'speakerName' | 'speakerRole' | 'portrait'> & { mood?: string };
  title: string;
  banner: string;
  tone: string;
  skip?: () => void;
}>) {
  return <div className="fixed inset-0 z-[60] outline-none" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
    <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent"/>
    <div className="fixed inset-x-0 bottom-3 flex flex-col items-center px-3 sm:px-5">
      <article className="story-frame wood-frame w-full max-w-[1220px]" data-tone={tone}>
        {scene && <SceneArt src={scene}/>}
        <header>
          <strong>{banner}</strong>
          {skip && <button onClick={skip}>跳过对话直接抉择</button>}
        </header>
        <div className="story-sheet" key={skip ? 'talk' : 'decision'}
          onClick={e => { if (!(e.target as Element).closest('button')) e.currentTarget.querySelector<HTMLButtonElement>('.story-line')?.click(); }}>
          <figure className="story-face w-44 h-52 sm:w-52 sm:h-60">
            <CharacterArt name={speaker.speakerName} mood={speaker.mood} fallback={speaker.portrait}/>
            <figcaption><strong className="text-lg">{speaker.speakerName}</strong>
              <span className="block text-sm">{speaker.speakerRole}</span></figcaption>
          </figure>
          <div className="min-w-0 flex flex-col gap-3">
            <h2 className="text-xl sm:text-2xl font-bold ledger-double-red pb-2">{title}</h2>
            {children}
          </div>
        </div>
      </article>
    </div>
  </div>;
}

function Dialogue({ ev }: { ev: GameEvent }) {
  const game = useGameStore(s => s.game);
  const choose = useGameStore(s => s.chooseEventOption);
  const beats = ev.dialogueBeats?.length ? ev.dialogueBeats : ev.body.map(text => ({
    text, portrait: ev.portrait, speakerName: ev.speakerName, speakerRole: ev.speakerRole,
  }));
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const beat = beats[index];
  const chars = Array.from(beat?.text ?? '');
  const complete = shown >= chars.length;
  const scene = resolveEventSceneBanner(ev, {year:game.year, season:game.season, weatherState:game.weatherState,
    climate:game.political?.climate, halfMastMourning:game.political?.halfMastMourning});
  const mourning = game.political?.halfMastMourning || ev.id === 'v7_pol_1976_mao_passing' ||
    ev.id === 'v12_mourning_1976_memorial' || scene.endsWith('/event_mourning_1976.png');
  const finalAssembly = ev.id === 'v13_final_1983_mass_assembly';
  const nightDebate = ev.id.startsWith('v12_mass_') || ev.id.startsWith('v13_mass_');
  const tone = mourning ? 'mourning' : nightDebate ? 'night-debate'
    : finalAssembly ? 'final-assembly'
    : ev.category ?? (ev.venue === 'red_document' ? 'politics' : 'farming');
  const banner = mourning ? '沉痛悼念'
    : finalAssembly ? '一九八三年春 · 最后一次群众大会'
    : tone === 'festival' ? '节日庆典 · ' + (game.activeFestival?.venue === 'riverbank' ? '大河北岸河滩' : '晒谷场')
    : tone === 'night-debate' ? '晒谷场夜会 · 群众大辩论'
    : tone === 'daily' ? '村头日常 · 乡亲闲话' : ev.category === 'politics' ? '时代风云 · 基层博弈' : venues[ev.venue];
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    if (mourning) audioManager.playSfx('mourning_bell', 0.85);
    else if (tone === 'festival' && !game.activeFestival?.famineQuiet) audioManager.playSfx('festival_gong', 0.85);
  }, [tone, mourning, game.activeFestival?.famineQuiet]);

  useEffect(() => {
    if (complete) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(chars.length);
      return;
    }
    const timer = window.setInterval(() => {
      setShown(n => n + 1);
      audioManager.playSfx('dialogue_tick', 0.45);
    }, 24);
    return () => window.clearInterval(timer);
  }, [index, complete, chars.length]);

  function advance() {
    if (!complete) setShown(chars.length);
    else { setShown(0); setIndex(index + 1); }
  }
  useEffect(() => {
    if (!beat) return;
    function key(e: KeyboardEvent) {
      if (useGameStore.getState().settingsOpen) return;
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (e.target instanceof Element && e.target.closest('button:not(.story-line)')) return;
      e.preventDefault();
      if (!e.repeat) advance();
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, complete, chars.length, !!beat]);

  return <Frame speaker={beat ?? ev} title={ev.title} banner={banner} tone={tone} scene={scene}
    skip={beat ? () => setIndex(beats.length) : undefined}>
    {beat ? <button key={index} className="story-line text-left flex-1 flex flex-col justify-between" onClick={advance} aria-label={beat.text}>
      <span className="text-[20px] sm:text-[22px] leading-[1.78] whitespace-pre-wrap">{chars.slice(0, shown).join('')}</span>
      <span className="self-end font-bold text-base mt-3">{index + 1} / {beats.length}　{complete ? <span className="story-more">▼ 继续</span> : '点击显示全文'}</span>
    </button> : <div className="resolutions grid gap-3">
      {ev.choices.map((choice, i) => {
        const reserve = choice.requiresReserveLabor && game.currentPlan.reservePoolRatio < 5;
        const cash = choice.requiresCashYuan && game.accounts.cashYuan < choice.requiresCashYuan;
        const reason = reserve ? '本季未留机动工' : cash ? '需现款 ¥' + choice.requiresCashYuan : '';
        return <button key={choice.id} data-number={'甲乙丙丁戊己庚辛'[i] ?? i+1}
          disabled={!!reason} onClick={() => choose(choice.id)} className="btn-ink-ticket text-left py-2 pr-3">
          <strong className="text-[18px] sm:text-[19px]">{choice.label}</strong>
          {reason && <span className="text-[15px] ml-2 text-red-900">{reason}</span>}
          <span className="block text-[15px] leading-relaxed text-[#493725]">{choice.hint}</span>
        </button>;
      })}
    </div>}
  </Frame>;
}

function Receipt({ feedback }: { feedback: EventOutcomeFeedback }) {
  const mourning = useGameStore(s => s.game.political?.halfMastMourning) || feedback.eventId === 'v7_pol_1976_mao_passing';
  const dismiss = useGameStore(s => s.dismissEventFeedback);
  const festival = useGameStore(s => s.game.phase === 'festival_scene');
  const memorial = useGameStore(s => s.game.phase === 'mourning_scene');
  const finalAssembly = feedback.eventId === 'v13_final_1983_mass_assembly';
  const nightDebate = Boolean(feedback.eventId?.startsWith('v12_mass_') || feedback.eventId?.startsWith('v13_mass_'));
  const tone = mourning ? 'mourning' : finalAssembly ? 'final-assembly' : nightDebate ? 'night-debate' : 'receipt';
  const finalArchive = useGameStore(s => s.game.phase === 'final_archive') || finalAssembly;
  const d = feedback.deltas;
  const notes = [
    d.grainDeltaJin && (d.grainDeltaJin > 0 ? '仓粮多保住约 ' : '折损粮谷约 ') + Math.abs(Math.round(d.grainDeltaJin)).toLocaleString() + ' 斤',
    d.cashDeltaYuan && (d.cashDeltaYuan > 0 ? '增收现款 ¥' : '支出现款 ¥') + Math.abs(Math.round(d.cashDeltaYuan)),
    d.canalDurabilityDelta && (d.canalDurabilityDelta > 0 ? '输水干渠得到加固修补' : '输水干渠渗漏有所加重'),
    d.granaryDurabilityDelta && (d.granaryDurabilityDelta > 0 ? '粮仓防潮维护到位' : '粮仓潮损加剧'),
    Math.abs(d.trustDelta ?? 0) >= 4 && ((d.trustDelta ?? 0) > 0 ? '社员对班子的信任加深了' : '村里议论声渐起，干群生了些隔阂'),
    (d.fatigueDelta ?? 0) >= 6 && '社员连轴赶工，体力明显见累',
    (d.politicalRiskDelta ?? 0) >= 4 && '乡里风声略紧，须留心后续汇报',
    feedback.unlockedEvidenceTitle && '《' + feedback.unlockedEvidenceTitle + '》已装入支书档案袋。',
  ].filter(Boolean);
  return <Frame speaker={feedback} title={feedback.choiceLabel} banner={'大队执行回执 · ' + feedback.eventTitle} tone={tone}>
    <div className="receipt-body">
    <p className="text-[19px] sm:text-[21px] leading-[1.7]">{feedback.outcomeText}</p>
    {!!notes.length && <ul className="text-[15px] list-disc pl-6">{notes.map((n,i) => <li key={i}>{n}</li>)}</ul>}
    </div>
    <button className="btn-red-seal self-end px-6 py-3 text-lg font-bold" onClick={dismiss}>{finalArchive ? '封存卷宗，翻阅《红旗村志》' : memorial ? '知悉，前往晒谷场肃立追悼' : festival ? '知悉，观赏庆典' : '知悉，继续推进'}</button>
  </Frame>;
}

export function EventModal() {
  const ev = useGameStore(s => s.game.phase === 'event_modal' ? s.game.activeEvent : null);
  const feedback = useGameStore(s => s.eventFeedback);
  const doc = useGameStore(s => s.activeRedHeaderDocId);
  if (feedback) return <Receipt feedback={feedback}/>;
  return ev && !doc ? <Dialogue key={ev.id} ev={ev}/> : null;
}
