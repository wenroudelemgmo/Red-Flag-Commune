import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { TUTORIAL_STEPS, OPENING_WELCOME_TITLE, OPENING_WELCOME_BANNER, OPENING_WELCOME_SCENE, OPENING_WELCOME_BEATS } from '../data';
import { CharacterArt, SceneArt } from './EventModal';
import { audioManager } from '../utils/audioManager';

function Welcome() {
  const finish = useGameStore(s => s.finishOpeningIntro);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const beat = OPENING_WELCOME_BEATS[index];
  const count = OPENING_WELCOME_BEATS.length;
  const complete = shown >= beat.text.length;
  useEffect(() => {
    if (complete) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(beat.text.length);
      return;
    }
    let n = 0;
    const timer = window.setInterval(() => {
      if (++n % 4 === 1) audioManager.playSfx('dialogue_tick', .32);
      setShown(n);
      if (n >= beat.text.length) window.clearInterval(timer);
    }, 25);
    return () => window.clearInterval(timer);
  }, [beat, complete]);
  function turn(next:number) {
    if (next === count) return finish();
    audioManager.playSfx('paper_flip', .55);
    setShown(0);
    setIndex(next);
  }
  return <div className="welcome fixed inset-0 z-[60] grid place-items-center p-3" role="dialog" aria-modal="true"
    aria-label={OPENING_WELCOME_TITLE} onKeyDown={e => {
      if (e.target === e.currentTarget && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        if (!e.repeat) complete ? turn(index+1) : setShown(beat.text.length);
      }
    }}>
    <article className="wood-frame welcome-book">
      <header><div><strong>{OPENING_WELCOME_TITLE}</strong><small className="block">{OPENING_WELCOME_BANNER}</small></div>
        <button onClick={finish}>跳过寒暄，直接接印视事</button></header>
      <SceneArt src={OPENING_WELCOME_SCENE}/>
      <div className="welcome-page" key={index}>
        <figure><CharacterArt name={beat.speakerName} identity={beat.speakerId} fallback={beat.portrait}/></figure>
        <section>
          <div className="ledger-double-red pb-2" aria-live="polite"><b>{beat.speakerName}</b>　{beat.speakerRole}</div>
          <button className="welcome-line" aria-label={beat.text} onClick={() => complete ? turn(index+1) : setShown(beat.text.length)}>
            {beat.text.slice(0,shown)}<span aria-hidden="true">{complete ? ' ▼' : ' ▏'}</span>
          </button>
        </section>
      </div>
      <footer>
        <button className="btn-ink-ticket" disabled={!index} onClick={() => turn(index-1)}>上一位</button>
        <div><strong>{beat.groupTag}</strong>　{index+1} / {count}
          <div aria-hidden="true">{OPENING_WELCOME_BEATS.map((b,i) => <i key={b.speakerId} data-read={i<=index}/>)}</div>
        </div>
        <button className="btn-red-seal" onClick={() => turn(index+1)}>{index+1 === count ? '接过账匣，正式视事' : '下一位 →'}</button>
      </footer>
    </article>
  </div>;
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * 4 步交互式剧情新手引导（带目标按钮聚光灯高亮 + 右上角“跳过引导”）
 * 由老会计覃德全与社主任梁福生用 1957 年实境口语带玩家走完：
 * 1. 入职交底（指明黑板报家底）
 * 2. 主持首次社员代表大会（高亮底部按钮）
 * 3. 启动沙盘运转（高亮顶部 1x 推进按钮）
 * 4. 查阅支书档案袋与秋收算账（首份实据入袋后高亮档案袋）
 */
export const TutorialOverlay: React.FC = () => {
  const opening = useGameStore(s => s.openingIntroOpen);
  const game = useGameStore((s) => s.game);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const assemblyModalOpen = useGameStore((s) => s.assemblyModalOpen);
  const ledgerModalOpen = useGameStore((s) => s.ledgerModalOpen);
  const briefcaseOpen = useGameStore((s) => s.briefcaseOpen);
  const eventFeedback = useGameStore((s) => s.eventFeedback);
  const advanceTutorial = useGameStore((s) => s.advanceTutorial);
  const skipTutorial = useGameStore((s) => s.skipTutorial);

  const [spotlightRect, setSpotlightRect] = useState<RectBox | null>(null);

  const currentStep = TUTORIAL_STEPS.find((s) => s.step === tutorialStep);

  // 当玩家在引导第 2 步已经打开代表大会、或引导第 4 步打开档案袋、或处于事件反馈/秋收账本时，不在沙盘层遮挡
  const hiddenByModal =
    !currentStep ||
    game.phase === 'title' ||
    game.phase === 'event_modal' ||
    game.phase === 'autumn_ledger' ||
    ledgerModalOpen ||
    Boolean(eventFeedback) ||
    (tutorialStep === 2 && assemblyModalOpen) ||
    (tutorialStep === 4 && briefcaseOpen);

  useEffect(() => {
    if (hiddenByModal || !currentStep) {
      setSpotlightRect(null);
      return;
    }

    const measure = () => {
      const el = document.querySelector(`[data-tutorial="${currentStep.spotlightTarget}"]`);
      if (!el) {
        setSpotlightRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setSpotlightRect({
        top: r.top - 5,
        left: r.left - 5,
        width: r.width + 10,
        height: r.height + 10,
      });
    };

    measure();
    window.addEventListener('resize', measure);
    const id = window.setInterval(measure, 350);
    return () => {
      window.removeEventListener('resize', measure);
      window.clearInterval(id);
    };
  }, [hiddenByModal, currentStep]);

  if (opening) return <Welcome/>;
  if (hiddenByModal || !currentStep) return null;

  // 决定对话卡片摆放位置，绝不压住高亮目标
  const isTopTarget =
    currentStep.spotlightTarget === 'chalkboard' ||
    currentStep.spotlightTarget === 'speed_controls';

  return (
    <>
      {/* 柔和暗角背景层（不拦截目标按钮点击） */}
      <div className="fixed inset-0 z-[34] pointer-events-none bg-black/30 transition-opacity" />

      {/* 聚光灯高亮框（精准套在目标控件外围，不挡鼠标点击） */}
      {spotlightRect && (
        <div
          className="fixed z-[36] pointer-events-none rounded-sm animate-spotlight-ring transition-all duration-300"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
          }}
        />
      )}

      {/* 复古连环画交底对话卡片 */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-[37] w-[92vw] max-w-2xl transition-all duration-300 ${
          isTopTarget ? 'bottom-28' : 'top-24'
        }`}
      >
        <div key={currentStep.step} className="guide vintage-stationery rounded-sm border-2 border-[#5A3A22] p-4 sm:p-5 relative">
          {/* 内层双红线边角 */}
          <div className="flex items-start gap-4">
            <div className="shrink-0 w-24 sm:w-28 flex flex-col items-center">
              <div className="comic-portrait-frame w-24 h-28 sm:w-28 sm:h-32 rounded-sm border border-[#7A5934] overflow-hidden relative flex items-end justify-center">
                <CharacterArt
                  fallback={currentStep.portrait}
                  name={currentStep.speakerName}
                  className="pixel-art w-full h-full object-contain"
                />
                <div className="absolute bottom-0 inset-x-0 bg-[#231A12]/90 text-[#F6EDD9] text-[11px] font-bold text-center py-0.5 tracking-widest">
                  {currentStep.speakerName}
                </div>
              </div>
              <span className="mt-1 text-[10px] text-[#63513B] text-center leading-tight">
                {currentStep.speakerRole}
              </span>
              <button onClick={skipTutorial} className="mt-3 flex items-center text-xs text-[#633428] border-y border-[#af8d62] py-2">
                <X size={13}/>跳过引导
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 ledger-double-red">
                <h3 className="text-base sm:text-lg font-bold text-[#221A12] tracking-wider">
                  {currentStep.title}
                </h3>
                <div className="flex items-center gap-1 shrink-0">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={n}
                      className={`w-2 h-2 rounded-full ${
                        n === currentStep.step
                          ? 'bg-[#B92B27] scale-110'
                          : n < currentStep.step
                          ? 'bg-[#3A6B4C]'
                          : 'bg-[#C4B494]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-[14px] leading-relaxed text-[#262019] font-fangsong">
                {currentStep.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#8C7451]/35 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#99211D] tracking-wide">
                  ▶ {currentStep.actionHint}
                </span>

                {(currentStep.step === 1 || currentStep.step === 4) && (
                  <button
                    onClick={advanceTutorial}
                    className="btn-red-seal px-4 py-1.5 rounded-sm text-xs font-bold tracking-widest flex items-center gap-1.5"
                  >
                    <span>{currentStep.step === 1 ? '听明白了，下一步' : '记下了，专心治村'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
