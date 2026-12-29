import { useLayoutEffect, useRef } from 'react';
import { getRedHeaderDocById } from '../data';
import { useGameStore } from '../store/gameStore';
import { RedSeal } from './RedSeal';
import { audioManager } from '../utils/audioManager';

export function RedHeaderDocModal() {
  const { game, activeRedHeaderDocId, acknowledgeRedHeaderDoc, eventFeedback } = useGameStore();
  const doc = getRedHeaderDocById(activeRedHeaderDocId ?? '');
  const mourning = doc?.id === 'doc_1976_mao_passing';
  const rang = useRef(false);
  useLayoutEffect(() => {
    if (mourning && !rang.current) {
      rang.current = true;
      audioManager.playSfx('mourning_bell', 0.9);
    }
  }, [eventFeedback, mourning]);
  if (!doc || eventFeedback) return null;
  const preview = game.readRedHeaderDocIds.includes(doc.id);
  const records = game.evidenceBag.filter(c => c.unlocked && doc.linkedEvidenceIds?.includes(c.id));
  return <div role="dialog" aria-modal="true" aria-labelledby="dispatch-title" tabIndex={-1}
    className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3 text-[#291B13] outline-none">
    <article data-mourning={mourning} className="vintage-stationery w-full max-w-3xl max-h-[94dvh] !flex flex-col !overflow-hidden !border-2 !border-[#A92420]">
      <div tabIndex={0} className="min-h-0 !overflow-y-auto overscroll-contain px-4 py-5 sm:px-10">
        <header className="text-center text-[#A92420] border-b-4 border-double border-[#B92B27] pb-2">
          {mourning && <div className="bg-black text-white text-xl tracking-[.45em] py-2 mb-3">沉痛悼念</div>}
          <span className="inline-block rounded-full border border-current px-3 py-1 text-xs">{doc.actLabel}</span>
          <div className="my-3 font-serif font-black text-2xl sm:text-3xl tracking-[0.12em]">{doc.eraBanner}</div>
          <div className="flex flex-wrap justify-between gap-1 text-sm text-[#563626]"><span>{doc.docNumber}</span><span>{doc.dateLabel}</span></div>
        </header>
        <h2 id="dispatch-title" className="my-4 text-center text-balance font-bold !text-xl sm:!text-2xl">{doc.title}</h2>
        <p className="font-bold">{doc.salutation}</p>
        {doc.excerpts.map(line => <p key={line} className="text-[18px] sm:text-[19px] leading-9 font-fangsong indent-8 mt-2">{line}</p>)}
        <aside className="mt-4 p-4 bg-[#EBD7AB]/70 border-l-4 border-[#905029] text-[16px] leading-7">
          <strong className="text-[#80201A]">支书阅办批注 · 对红旗大队的直接影响</strong>
          <ul className="list-disc pl-5">{doc.brigadeImpact.map(line => <li key={line}>{line}</li>)}</ul>
        </aside>
        {!!records.length && <p className="inline-block mt-3 border border-[#A92420] text-[#92251E] text-sm px-2 py-1">
          已收入支书档案袋 · {records.map(c => c.title).join('、')}</p>}
      </div>
      <footer className="shrink-0 border-t border-[#A92420]/40 px-3 sm:px-10 py-2 flex items-center justify-between gap-3">
        <RedSeal orgEra={game.orgEra} size={58} />
        <button className="btn-red-seal font-bold px-5 py-3" onClick={acknowledgeRedHeaderDoc}>
          {preview ? '合卷返回' : doc.stampText}
        </button>
      </footer>
    </article>
  </div>;
}
