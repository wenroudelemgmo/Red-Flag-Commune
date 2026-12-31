import React, { useEffect, useRef, useState } from 'react';
import { modalGateBlocked, useGameStore } from '../store/gameStore';
import { resolveDebateBackdrop } from '../data';
import { CharacterArt, SceneArt } from './EventModal';
import { RedSeal } from './RedSeal';
import { audioManager } from '../utils/audioManager';

function Meter({ name, value, color }: { name: string; value: number; color: string }) {
  return <div className="hall-meter">
    {name} <strong style={{ color }}>{value}%</strong>
    <div><div style={{ background: color, width: value + '%' }}/></div>
  </div>;
}

function renderHighlightedText(fullText: string, revealedCount: number, phrase?: string | false) {
  const chars = Array.from(fullText);
  const shown = chars.slice(0, revealedCount).join('');
  if (!phrase) return shown;
  const at = fullText.indexOf(phrase);
  if (at < 0) return shown;
  const end = at + phrase.length;
  if (shown.length <= at) return shown;
  return <>
    {shown.slice(0, at)}
    <mark>{shown.slice(at, Math.min(shown.length, end))}</mark>
    {shown.length > end ? shown.slice(end) : ''}
  </>;
}

export function CadreDebateModal() {
  const {
    game, nextDebateIntro, skipDebateIntro, pickDebateTestimony, pressDebateTestimony,
    setBriefcaseOpen, finalizeDebateDecision, answerDebateCounterChoice, clearDebateQueue,
    debateCutIn: flash, debateQueue, briefcaseOpen,
  } = useGameStore();
  const blocked = useGameStore(modalGateBlocked);

  const [queueIndex, setQueueIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const lastBeatSfxKey = useRef('');

  const d = game.debate;
  const active = !blocked && game.phase === 'cadre_debate' && Boolean(d);
  const queueBeats = debateQueue?.beats ?? [];
  const playingQueue = active && queueBeats.length > 0;
  const activeBeat = playingQueue ? queueBeats[Math.min(queueIndex, queueBeats.length - 1)] : null;

  const testimonies = d?.testimonies ?? [];
  const index = d?.currentTestimonyIndex ?? 0;
  const t = testimonies[index];
  const intro = active && d?.stage === 'intro' ? d.introLines[d.introStep] ?? d.introLines[0] : null;
  const counter = active && !playingQueue && d?.stage === 'cross_exam' && t?.counterStage === 'active'
    ? t.counterAttack : null;

  // Determine the single active text stream for Ace Attorney typewriter output.
  const currentStreamKey = !active || !d ? ''
    : playingQueue ? `q:${debateQueue!.nonce}:${queueIndex}`
    : intro ? `intro:${d.id}:${d.introStep}`
    : d.stage === 'cross_exam' && !counter && t ? `stmt:${t.id}:${t.pressed ? 1 : 0}:${t.statement}`
    : '';
  const currentStreamText = !active || !d ? ''
    : activeBeat ? activeBeat.text
    : intro ? intro.text
    : d.stage === 'cross_exam' && !counter && t ? t.statement
    : '';
  const totalChars = Array.from(currentStreamText).length;
  const complete = shown >= totalChars;

  // Reset queue cursor whenever a new debate beat sequence arrives.
  useEffect(() => {
    setQueueIndex(0);
  }, [debateQueue?.nonce]);

  // Reset typewriter when active utterance changes, and fire per-beat impact SFX once.
  useEffect(() => {
    if (!currentStreamKey) {
      setShown(0);
      return;
    }
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShown(reduced ? totalChars : 0);
    if (activeBeat?.sfx && lastBeatSfxKey.current !== currentStreamKey) {
      lastBeatSfxKey.current = currentStreamKey;
      audioManager.playSfx(activeBeat.sfx, 0.92);
    }
  }, [currentStreamKey, totalChars, activeBeat?.sfx]);

  // Character-by-character typewriter with Ace Attorney dialogue tick.
  useEffect(() => {
    if (!currentStreamKey || complete || briefcaseOpen) return;
    const timer = window.setInterval(() => {
      setShown((n) => n + 1);
      audioManager.playSfx('dialogue_tick', 0.42);
    }, 22);
    return () => window.clearInterval(timer);
  }, [currentStreamKey, complete, briefcaseOpen]);

  function advanceLine() {
    if (!complete) {
      setShown(totalChars);
      return;
    }
    if (playingQueue) {
      if (queueIndex + 1 < queueBeats.length) {
        audioManager.playSfx('paper_flip', 0.45);
        setQueueIndex((i) => i + 1);
      } else {
        audioManager.playSfx('paper_flip', 0.55);
        clearDebateQueue();
      }
      return;
    }
    if (intro) {
      nextDebateIntro();
    }
  }

  // Space / Enter keyboard control (strictly paused while briefcase or settings modal is open).
  useEffect(() => {
    if (!active || briefcaseOpen) return;
    if (!playingQueue && !intro && !(d?.stage === 'cross_exam' && !counter && !complete)) return;
    function onKey(e: KeyboardEvent) {
      if (useGameStore.getState().settingsOpen) return;
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (e.target instanceof Element && e.target.closest('button:not(.hall-court-line),details,summary')) return;
      e.preventDefault();
      if (!e.repeat) advanceLine();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, briefcaseOpen, playingQueue, intro, d?.stage, counter, complete, queueIndex, queueBeats.length, totalChars]);

  if (!active || !d || !t) return null;

  const broken = testimonies.filter((item) => item.broken).length;
  const phrase = t.pressed && t.pressAmendsStatement?.highlightPhrase;
  const crowd = t.crowdChatter;

  // Stage speaker & mood dynamically track every single beat (Mo vs Opponent vs Crowd!).
  const stageSide: 'mo' | 'opponent' | 'crowd' | 'inner' = activeBeat ? activeBeat.side
    : intro ? (intro.speakerName === '莫有成' ? 'mo' : 'opponent')
    : 'opponent';
  const stageSpeakerName = activeBeat
    ? (activeBeat.side === 'crowd' ? t.speakerName : activeBeat.speakerName)
    : (intro?.speakerName ?? t.speakerName);
  const stageIdentity = activeBeat ? activeBeat.identity
    : (intro?.speakerName ?? t.speakerName);
  const stageFallback = activeBeat ? activeBeat.fallbackPortrait
    : (intro?.portrait ?? (t.broken ? t.portraitBroken : t.pressed || counter ? t.portraitPressed : t.portraitDefault));
  const stageMood = activeBeat ? activeBeat.mood
    : intro ? intro.mood
    : t.broken ? 'broken'
    : counter ? 'angry'
    : t.pressed && t.speakerName.includes('潘寿山') ? 'angry'
    : undefined;
  const stageRecoil = Boolean(activeBeat?.recoil) || Boolean(flash && ['hit', 'knockout', 'counter'].includes(flash.tone));

  const reaction = activeBeat?.crowdLine
    ?? (intro ? crowd?.onStart
      : t.counterStage === 'cleared' && t.counterAttack ? t.counterAttack.audienceCheer
      : t.broken || counter ? crowd?.onHit ?? t.rebuttalDialogue.audienceReaction
      : t.pressed ? crowd?.onPress ?? '台下的人往前探了探身子，等着听他怎么答。'
      : crowd?.onStart);

  const boxSpeakerName = activeBeat ? activeBeat.speakerName : (intro?.speakerName ?? t.speakerName);
  const boxSpeakerRole = activeBeat ? activeBeat.speakerRole : (intro?.speakerRole ?? t.speakerRole);

  const pick = (i: number) => {
    pickDebateTestimony((i + testimonies.length) % testimonies.length);
  };

  const showFinalSign = d.stage === 'final_sign' && !playingQueue;

  return <div className="debate-hall fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={d.title}>
    <header className="hall-board">
      <div><span>{d.location}</span>　{d.dateLabel}<h2>{d.title}</h2></div>
      <Meter name="会场信服程度" value={d.persuasion} color="#b3e6ae"/>
      <Meter name="发言底气" value={d.authority} color={d.authority <= 30 ? '#ff9588' : '#ffda84'}/>
      <nav aria-label="大会发言">
        {testimonies.map((item, i) => <button key={item.id} disabled={d.stage !== 'cross_exam' || playingQueue}
          aria-pressed={index === i} onClick={() => pick(i)}>
          发言 {i + 1} · {item.broken ? '已辨明 ✓' : item.counterStage === 'active' ? '反咬待破' :
            item.pressed ? item.pressAmendsStatement ? '已改口' : '已追问' : '待质询'}
        </button>)}
      </nav>
    </header>

    <section className="hall-stage" data-venue={d.venueStyle ?? 'commune_hall'} data-side={stageSide}>
      <SceneArt className="hall-backdrop" src={resolveDebateBackdrop(d.debateKey, d.venueStyle, game.year)}/>
      <CharacterArt
        key={`${currentStreamKey || stageIdentity}-${stageMood ?? ''}-${flash?.nonce ?? 0}`}
        className={'pixel-art hall-speaker ' + (stageRecoil ? 'hit ' : '') + (stageSide === 'mo' || stageSide === 'inner' ? 'is-mo ' : '') + (stageSide === 'crowd' ? 'is-crowd ' : '') + (flash?.tone ?? '')}
        name={stageSpeakerName}
        identity={stageIdentity}
        mood={stageMood}
        fallback={stageFallback}
      />
      <div className="hall-rostrum" aria-hidden="true"/>
      <div className="hall-crowd" aria-live="polite"><b>台下议论</b>{reaction || '会场渐渐静了下来。'}</div>
    </section>

    <article className={'wood-frame hall-script w-full max-w-[1320px]' + (counter || activeBeat?.tag?.includes('反咬') ? ' challenged' : '')} data-side={stageSide}>
      <header>
        <div className="hall-speaker-meta">
          <strong>{boxSpeakerName} · {boxSpeakerRole}</strong>
          {activeBeat?.tag && <em className={'hall-tag ' + activeBeat.side}>{activeBeat.tag}</em>}
        </div>
        <div className="hall-header-right">
          <span>
            {playingQueue ? `交锋 ${queueIndex + 1} / ${queueBeats.length}`
              : intro ? `开场发言 ${d.introStep + 1} / ${d.introLines.length}`
              : counter ? '对方反咬一口！'
              : `已辨明 ${broken} / ${testimonies.length} 处 · 须核明 ${d.minBrokenRequired} 处`}
          </span>
          {playingQueue && <button type="button" onClick={clearDebateQueue}>快进本段 ⏭</button>}
          {intro && <button type="button" onClick={skipDebateIntro}>跳过开场直接质询</button>}
        </div>
      </header>

      <div className="hall-pages" key={[d.stage, d.introStep, t.id, debateQueue?.nonce ?? 0, queueIndex, t.counterStage, t.broken].join('-')}>
        {/* 1. 统一单句对峙演出（追问、拍证反驳、反咬、绝杀、举证落空） */}
        {playingQueue && activeBeat && (
          <button
            type="button"
            className={'hall-court-line ' + activeBeat.side}
            onClick={advanceLine}
            aria-label={activeBeat.text}
          >
            <span className="hall-court-text">
              {Array.from(activeBeat.text).slice(0, shown).join('')}
            </span>
            <span className="hall-court-prompt">
              {queueIndex + 1} / {queueBeats.length}
              {complete
                ? <span className="story-more">{queueIndex + 1 < queueBeats.length ? '▼ 听下一句' : '▼ 回到会场'}</span>
                : <span className="ml-2">点击 / 空格补全本句</span>}
            </span>
          </button>
        )}

        {/* 2. 开场发言（逆转裁判式逐句打字机） */}
        {!playingQueue && intro && (
          <button
            type="button"
            className={'hall-court-line ' + stageSide}
            onClick={advanceLine}
            aria-label={intro.text}
          >
            <span className="hall-court-text">
              {Array.from(intro.text).slice(0, shown).join('')}
            </span>
            <span className="hall-court-prompt">
              {d.introStep + 1} / {d.introLines.length}　
              {complete
                ? <span className="story-more">{d.introStep + 1 < d.introLines.length ? '▼ 听下一句' : '▼ 走上发言席，逐句核对！'}</span>
                : '点击 / 空格补全本句'}
            </span>
          </button>
        )}

        {/* 3. 反咬一口应对面板（仅在反咬交锋台词逐句演完后出现） */}
        {!playingQueue && d.stage === 'cross_exam' && counter && (
          <>
            <p className="hall-counter-quote"><b>{t.speakerName}反咬：</b>{counter.opponentCounterLine}</p>
            <p className="hall-inner-hint">莫有成暗忖　{counter.protagonistPrompt}</p>
            <div className="hall-answers">
              {counter.rebuttalChoices.map((choice, i) => (
                <button className="btn-ink-ticket" key={choice.id} onClick={() => answerDebateCounterChoice(choice.id)}>
                  <b>{'甲乙丙丁'[i]}　</b>{choice.label}
                </button>
              ))}
              {!!counter.validFollowupEvidenceIds?.length && (
                <button className="btn-red-seal" onClick={() => setBriefcaseOpen(true, true)}>
                  再拍补证 · 当场压死！
                </button>
              )}
            </div>
          </>
        )}

        {/* 4. 证词质询主面（逐字呈现证词 + 改口高亮 + 可展开暗忖线索） */}
        {!playingQueue && d.stage === 'cross_exam' && !counter && (
          <>
            <div className="hall-arrows">
              <button type="button" onClick={() => pick(index - 1)}>◀ 上一段</button>
              <b>第 {index + 1} 段{t.broken ? ' · 已辨明 ✓' : phrase ? ' · 已追问改口' : t.pressed ? ' · 已追问' : ''}</b>
              <button type="button" onClick={() => pick(index + 1)}>下一段 ▶</button>
            </div>
            <button
              type="button"
              className="hall-court-line statement"
              onClick={() => { if (!complete) setShown(totalChars); }}
              aria-label={t.statement}
            >
              <span className="hall-court-text font-bold">
                {renderHighlightedText(t.statement, shown, phrase)}
              </span>
              {!complete && <span className="hall-court-prompt">点击 / 空格显示整句</span>}
            </button>
            {t.pressed && !t.broken && (
              <details className="hall-clue-note" open>
                <summary>莫有成暗忖线索（已追问破绽）</summary>
                <p>{t.pressRevealsHint}</p>
              </details>
            )}
            {t.broken && (
              <p className="hall-cleared-banner">✓ 此段证言已当场辨明，可切换其余发言或落笔签字定盘。</p>
            )}
          </>
        )}

        {/* 5. 落笔签字表（仅在最后一句绝杀对白演完后出现） */}
        {showFinalSign && (
          <>
            <div className="flex items-center justify-between">
              <b>{d.title} · 签字表</b>
              <RedSeal orgEra={game.orgEra} size={58}/>
            </div>
            <div className="hall-answers">
              {d.finalDecisions
                .filter((dec) => d.persuasion >= (dec.persuasionRequired ?? 0))
                .map((dec) => (
                  <button key={dec.id} className="btn-ink-ticket" onClick={() => finalizeDebateDecision(dec.id)}>
                    <b>{dec.title}　·　以此案落笔签字 →</b>
                    <span className="block text-base">{dec.subtitle}</span>
                  </button>
                ))}
            </div>
          </>
        )}
      </div>

      {playingQueue && (
        <footer>
          <button type="button" className="btn-red-seal" onClick={advanceLine}>
            {!complete ? '显示整句' : queueIndex + 1 < queueBeats.length ? '继续交锋 →' : '回到发言席 →'}
          </button>
        </footer>
      )}

      {!playingQueue && intro && (
        <footer>
          <button type="button" className="btn-red-seal" onClick={advanceLine}>
            {!complete ? '显示整句' : d.introStep + 1 < d.introLines.length ? '继续听取发言 →' : '走上发言席，逐句核对！'}
          </button>
        </footer>
      )}

      {!playingQueue && d.stage === 'cross_exam' && !counter && (
        <footer>
          <button type="button" disabled={t.broken} onClick={() => pressDebateTestimony()}>
            {t.pressed ? '再次追问细节' : '追问细节'}
          </button>
          <button type="button" disabled={t.broken} className="btn-red-seal" onClick={() => setBriefcaseOpen(true, true)}>
            翻开档案袋 · 拍证反驳！
          </button>
          {broken >= d.minBrokenRequired && (
            <button type="button" className="hall-sign" onClick={() =>
              useGameStore.setState({ game: { ...game, debate: { ...d, stage: 'final_sign' } }, debateQueue: null })
            }>
              落笔签字定盘 →
            </button>
          )}
        </footer>
      )}
    </article>

    {flash && <div key={flash.nonce} className={'debate-flash ' + flash.tone} aria-hidden="true">
      <div className="impact-rays"/>
      <div className="impact-band">
        <CharacterArt name="莫有成" mood="slam" fallback="/assets/portraits/mo_youcheng.png"/>
        <b>{flash.text}</b>
      </div>
      <div className="impact-ring"/>
      {(flash.tone === 'hit' || flash.tone === 'knockout') && <strong>证物拍案</strong>}
    </div>}
  </div>;
}
