import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { findGlossaryEntry, GLOSSARY_CATEGORY_LABELS, HISTORICAL_GLOSSARY } from '../data';

export function TermTooltip({ term, children, showIcon = false }: {
  term: string; children?: ReactNode; showIcon?: boolean;
}) {
  const entry = findGlossaryEntry(term);
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'peek' | 'pinned' | null>(null);
  const open = !!mode;
  useLayoutEffect(() => {
    const target = anchor.current, popup = card.current;
    if (!open || !target || !popup) return;
    const position = () => {
      const r = target.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = popup;
      const top = r.bottom + h + 16 <= innerHeight ? r.bottom + 8 : r.top - h - 8;
      popup.style.left = Math.max(8, Math.min(r.left + (r.width - w) / 2, innerWidth - w - 8)) + 'px';
      popup.style.top = Math.max(8, Math.min(top, innerHeight - h - 8)) + 'px';
    };
    const outside = (e: PointerEvent) => {
      if (!target.contains(e.target as Node) && !popup.contains(e.target as Node)) setMode(null);
    };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setMode(null); };
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [open, term]);
  if (!entry) return <>{children ?? term}</>;
  const peek = () => setMode(m => m ?? 'peek');
  return <>
    <span ref={anchor} role="button" tabIndex={0} aria-label={showIcon ? term + '释义' : undefined}
      aria-describedby={open ? id : undefined} aria-expanded={open}
      className={showIcon
        ? 'inline-flex items-center justify-center align-middle rounded-full w-5 h-5 ml-1 border border-[#8C5B2B] bg-[#FFF9EB] text-[#68401C] text-xs cursor-help'
        : 'border-b border-dotted border-[#8C5B2B] cursor-help'}
      onMouseEnter={peek} onMouseLeave={() => setMode(m => m === 'peek' ? null : m)}
      onFocus={peek} onBlur={() => setMode(null)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault(); e.stopPropagation(); e.currentTarget.click();
        }
      }}
      onClick={e => {
        e.stopPropagation(); e.preventDefault();
        setMode(m => m === 'pinned' ? null : 'pinned');
      }}>{showIcon ? '?' : children ?? term}</span>
    {open && createPortal(<div ref={card} id={id} role="tooltip"
      className="fixed z-[95] w-[calc(100vw-16px)] max-w-xs max-h-[calc(100dvh-16px)] overflow-y-auto bg-[#FFF9EB] border-2 border-[#6B4A27] text-[#231A12] shadow-2xl p-3 rounded-sm text-xs leading-relaxed">
      <div className="flex justify-between items-center gap-2 mb-2"><strong className="text-base">{entry.term}</strong>
        <span className="bg-[#743021] text-white px-2 py-0.5">{GLOSSARY_CATEGORY_LABELS[entry.category]}</span></div>
      <p>{entry.summary}</p>
      <p className="mt-2 bg-[#EFE1C2] p-2"><strong>村务实效：</strong>{entry.brigadeImpact}</p>
    </div>, document.body)}
  </>;
}

const words = HISTORICAL_GLOSSARY.flatMap(e => [e.term, ...e.aliases ?? []]).sort((a,b) => b.length - a.length);
const pattern = new RegExp('(' + words.join('|') + ')', 'g');
export function GlossaryText({ text }: { text: string }) {
  return <>{text.split(pattern).map((part, i) => i % 2 ? <TermTooltip key={i} term={part}/> : part)}</>;
}
