import { useEffect, useMemo, useState } from 'react';
import { TermTooltip } from './TermTooltip';
import {
  ACT5_TRANSITION_PREAMBLE as pre,
  ACT5_CUT1_LAND_SPLIT as land,
  ACT5_CUT2_FACTORY_DISPOSAL as factory,
  ACT5_CUT3_WELFARE_DIRECTIVES as relief,
  ACT5_CUT4_FINAL_ASSEMBLY as assembly,
  type Act5SpeakerQuote,
} from '../data/act5Archive';
import type { Directives } from '../engine/actions';
import { modalGateBlocked, useGameStore } from '../store/gameStore';
import { audioManager } from '../utils/audioManager';
import { CharacterArt } from './EventModal';
import { transact } from './EraPoliciesModal';
import { RectStamp } from './RedSeal';

const folios = [land, factory, relief, assembly] as const;
export const factoryNames = {
  sell_divide: '折价变卖，清债分款',
  contract_director: '交厂长承包经营',
  keep_collective: '保留集体统营',
};
export const directiveKeys = ['fiveGuarantee', 'medicalStation', 'reservoirDredging'] as const;
const money = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Voices({ items }: { items: Act5SpeakerQuote[] }) {
  return (
    <div className="grid gap-3">
      {items.map((v) => (
        <figure key={v.speakerName} className="witness" style={{ alignItems: 'start', margin: 0 }}>
          <CharacterArt
            name={v.speakerName}
            fallback={v.portrait}
            className="pixel-art w-[76px] h-[76px] object-contain shrink-0 rounded-sm border border-[#8C7451]/60 bg-[#F4ECD8]"
          />
          <div style={{ flex: '1 1 180px' }}>
            <figcaption className="mb-1">
              <strong>{v.speakerName}</strong>　<small>{v.speakerRole}</small>
            </figcaption>
            <blockquote className="font-fangsong leading-7">{v.quote}</blockquote>
          </div>
        </figure>
      ))}
    </div>
  );
}

function SequentialVoices({
  items,
  done,
  sectionLabel,
  onComplete,
  onReopen,
}: {
  items: Act5SpeakerQuote[];
  done: boolean;
  sectionLabel: string;
  onComplete: () => void;
  onReopen: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);

  const safeIndex = Math.min(index, Math.max(0, items.length - 1));
  const current = items[safeIndex];
  const chars = useMemo(() => Array.from(current?.quote ?? ''), [current?.quote]);
  const complete = shown >= chars.length;

  useEffect(() => {
    if (done || !current || complete) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(chars.length);
      return;
    }
    const timer = window.setInterval(() => {
      setShown((n) => {
        const next = n + 1;
        if (next % 2 === 1) audioManager.playSfx('dialogue_tick', 0.36);
        return next;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [done, current, safeIndex, complete, chars.length]);

  const goTo = (target: number, instant = false) => {
    if (target < 0 || target >= items.length) return;
    audioManager.playSfx('paper_flip', 0.5);
    setIndex(target);
    setMaxVisited((m) => Math.max(m, target));
    setShown(instant ? Array.from(items[target].quote).length : 0);
  };

  const advance = () => {
    if (!current) return;
    if (!complete) {
      setShown(chars.length);
      return;
    }
    if (safeIndex < items.length - 1) {
      goTo(safeIndex + 1, false);
    } else {
      audioManager.playSfx('paper_flip', 0.65);
      onComplete();
    }
  };

  const prev = () => {
    if (safeIndex > 0) goTo(safeIndex - 1, true);
  };

  useEffect(() => {
    if (done || !current) return;
    const onKey = (e: KeyboardEvent) => {
      if (useGameStore.getState().settingsOpen) return;
      if (e.target instanceof Element && e.target.closest('button:not(.cut-quote-btn),input,textarea,select,summary')) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) {
          e.preventDefault();
          prev();
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (!e.repeat) advance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, current, safeIndex, complete, chars.length, items.length]);

  if (!items.length) return null;

  if (done) {
    return (
      <div className="cut-stage-collapsed">
        <span>
          <strong>{sectionLabel}</strong>
          <small>已听完本页 {items.length} 位乡亲发言，以下展开签印底册</small>
        </span>
        <button type="button" className="btn-ink-ticket px-3 py-1 text-sm" onClick={onReopen}>
          重听本页乡亲发言
        </button>
      </div>
    );
  }

  const isLast = safeIndex === items.length - 1;

  return (
    <section className="cut-stage" aria-label={sectionLabel}>
      <header className="cut-stage-bar">
        <div className="cut-stage-progress">
          <strong>{sectionLabel}</strong>
          <span>
            第 {safeIndex + 1} / {items.length} 位发言
          </span>
        </div>
        <button
          type="button"
          className="cut-skip-btn"
          onClick={() => {
            audioManager.playSfx('paper_flip', 0.55);
            onComplete();
          }}
        >
          跳过发言，直接核签
        </button>
      </header>

      <div className="cut-stage-body">
        <figure className="cut-stage-portrait">
          <CharacterArt
            name={current.speakerName}
            fallback={current.portrait}
            className="pixel-art w-[104px] h-[104px] object-contain"
          />
          <figcaption>
            <strong>{current.speakerName}</strong>
            <small>{current.speakerRole}</small>
          </figcaption>
        </figure>

        <button
          type="button"
          className="cut-quote-btn"
          onClick={advance}
          aria-label={current.quote}
        >
          <blockquote className="font-fangsong">{chars.slice(0, shown).join('')}</blockquote>
          <span className="cut-quote-cue">
            {complete ? (
              <span className="story-more">{isLast ? '▼ 轻触或按空格 · 展卷核签' : '▼ 轻触或按空格 · 听下一位'}</span>
            ) : (
              '轻触或按空格显示全文'
            )}
          </span>
        </button>
      </div>

      <footer className="cut-stage-nav">
        <button
          type="button"
          className="btn-ink-ticket px-3 py-1.5 text-sm font-bold"
          disabled={safeIndex === 0}
          onClick={prev}
        >
          ◀ 上一位
        </button>
        <div className="cut-stage-dots" role="tablist" aria-label="发言顺序">
          {items.map((item, i) => (
            <button
              key={item.speakerName + i}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              aria-label={`第 ${i + 1} 位：${item.speakerName}`}
              title={`${i + 1}. ${item.speakerName}`}
              data-current={i === safeIndex}
              data-read={i <= maxVisited}
              onClick={() => goTo(i, i <= maxVisited && i !== safeIndex)}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn-red-seal px-4 py-1.5 text-sm font-bold"
          onClick={advance}
        >
          {!complete
            ? '显示全文'
            : isLast
              ? '展卷核签 →'
              : `下一位 · ${items[safeIndex + 1].speakerName} →`}
        </button>
      </footer>
    </section>
  );
}

function hallVoices(sold: boolean, hasMill: boolean, hadYouth: boolean): Act5SpeakerQuote[] {
  return assembly.speeches.map((v) => {
    if (v.speakerName === '陈文静' && (!hadYouth || sold))
      return {
        ...v,
        speakerRole: hadYouth ? '当年下乡知青 · 青年代表' : '青年代表',
        quote: sold
          ? '“折卖单已经签了字，我不能把卖掉的机子说成还在。可会看图、会记账的这班人还在村里。往后各户送修，能不能给年轻人留个搭手学艺的地儿？”'
          : '“我替年轻人问一句：田包到户以后，识字、看图、修机的本事到哪里学？要留厂就把招徒的办法写下来；各户自己干，也得有人肯带新手。”',
      };
    if (v.speakerName === '莫秀英' && !hasMill)
      return {
        ...v,
        quote:
          '“田可以分开种，可从哪天开上游的闸、渠尾何时才能进水，不是各家关起门来就能定的。农忙的妇女要下田、要推米、还要照看孩子。轮渠、借工这两件事，能不能留下个公道办法？”',
      };
    return v;
  });
}

function Welfare() {
  const g = useGameStore((s) => s.game),
    commit = useGameStore((s) => s.executeAct5Cut3WelfareDirectives);
  const [draft, setDraft] = useState<Partial<Directives>>({});
  const { fiveGuarantee, medicalStation, reservoirDredging } = draft;
  return (
    <section className="grid gap-4">
      <p>
        账面
        <TermTooltip term="公益金" /> {money(g.accounts.publicWelfareYuan)} 元，在册
        <TermTooltip term="五保户" />共 {g.population.fiveGuaranteeCount} 人。三张请示都拟好才联签，落印前可以改。
      </p>
      {directiveKeys.map((k, i) => (
        <fieldset key={k} className="border-t border-stone-400 pt-2">
          <legend className="font-bold">
            请示第 {i + 1} 号 · {relief.items[k].title}
          </legend>
          <p className="mb-2">{relief.items[k].background}</p>
          <div className="choices">
            {relief.items[k].options.map((o) => (
              <button key={o.id} aria-pressed={draft[k] === o.id} onClick={() => setDraft({ ...draft, [k]: o.id })}>
                <strong>
                  {draft[k] === o.id ? '● 拟办　' : ''}
                  {o.title}
                </strong>
                <small className="block mt-1">{o.subtitle}</small>
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <button
        className="btn-red-seal p-3"
        disabled={!fiveGuarantee || !medicalStation || !reservoirDredging}
        onClick={() => {
          if (fiveGuarantee && medicalStation && reservoirDredging)
            transact(() => commit({ fiveGuarantee, medicalStation, reservoirDredging }));
        }}
      >
        三份联签，结清公益账
      </button>
    </section>
  );
}

export function Act5DisposalModal() {
  const s = useGameStore(),
    g = s.game,
    d = g.disposalAct5;
  const step = !d.landSplitSigned
    ? 0
    : !d.factoryDisposalChoice
      ? 1
      : !directiveKeys.every((k) => d.welfareShutdownSigned[k])
        ? 2
        : 3;
  const [inspect, setInspect] = useState(false);
  const [spokenStep, setSpokenStep] = useState<number | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);

  if (modalGateBlocked(s) || g.phase !== 'act5_disposal') return null;

  const f = folios[step],
    fields = Object.values(g.nodes).filter((n) => n.acreageMu > 0);
  const industry = g.nodes.slot_industry.level;
  const keep = industry >= 2 && g.accounts.publicAccumulationYuan >= 5000 && g.trust >= 75;
  const spokenDone = spokenStep === step;

  const f1980 = g.storyFlags.mass_1980_pilot_terrace
    ? '1980年寒露夜会准三队高坡自愿试水包产、余队推行专业承包联产到组'
    : g.storyFlags.mass_1980_steady_group
      ? '1980年寒露夜会定下全村稳行专业承包与联产到组'
      : g.storyFlags.mass_1980_strict_collective
        ? '1980年寒露夜会坚持维持旧队级统一派工'
        : null;
  const f1982 = g.storyFlags.mass_1982_unified_charter
    ? '1982年霜降夜会预立“统分结合”四项底约'
    : g.storyFlags.mass_1982_pragmatic_transition
      ? '1982年霜降夜会先定田界、轮水与五保三件急账'
      : g.storyFlags.mass_1982_full_split_rush
        ? '1982年霜降夜会顺潮拟开春从简分户包干'
        : null;
  const f1983 = g.storyFlags.debate_1983_contract
    ? g.storyFlags.contract_debate_consensus
      ? '1983年雨水干部大会定盘“统分结合”总纲，护住公产路沟与老弱底线'
      : '1983年雨水干部大会偏向先分田清账、公事留待自愿商议'
    : null;
  const priorNotes = [f1980, f1982, f1983].filter(Boolean);

  const cut0Voices: Act5SpeakerQuote[] = [...pre.openingVoices, ...land.voices];
  const cut1Voices: Act5SpeakerQuote[] = industry > 0 ? factory.voices : [factory.voices[1]];
  const cut2Voices: Act5SpeakerQuote[] = relief.voices;

  const handleCompleteVoices = () => setSpokenStep(step);
  const handleReopenVoices = () => {
    setSpokenStep(null);
    setReplayNonce((n) => n + 1);
  };

  if (inspect)
    return (
      <div className="fixed left-1/2 -translate-x-1/2 z-50" style={{ bottom: '14%' }}>
        <button className="btn-red-seal p-3" onClick={() => setInspect(false)}>
          回晒场，继续核签
        </button>
      </div>
    );

  return (
    <div className="folio-backdrop z-40">
      <article
        key={step}
        className="folio vintage-stationery"
        role="dialog"
        aria-modal="true"
        aria-labelledby="turn-folio-title"
      >
        <header>
          <div>
            <small>红旗生产大队　·　转轨卷　1979—1983</small>
            <h2 id="turn-folio-title">生产大队体制转轨资产处置清单</h2>
          </div>
          {d.landSplitSigned && <button onClick={() => setInspect(true)}>查看田界</button>}
        </header>
        <div className="folio-body" key={step}>
          <div className="flex items-center justify-between ledger-double-red pb-2">
            <div>
              <small>{f.tag}</small>
              <h3 className="text-xl font-bold">{f.title}</h3>
            </div>
            <RectStamp text={'第 ' + (step + 1) + ' 页'} />
          </div>

          {step === 0 && (
            <section className="docket">
              <small>
                {pre.dateLabel}　{pre.location}
              </small>
              <h3>{pre.title}</h3>
              <p className="text-sm text-[#5c452b]">{pre.subtitle}</p>
              <p>{pre.paragraphs[0]}</p>
              {priorNotes.length > 0 && (
                <p className="border-l-4 border-[#86241e] pl-3 bg-[#efe4c7]/70 py-1.5 text-sm">
                  <strong>前序转轨纪要：</strong>
                  {priorNotes.join('；')}。
                </p>
              )}
              <SequentialVoices
                key={`cut-0-${replayNonce}`}
                items={cut0Voices}
                done={spokenDone}
                sectionLabel="晒谷场堂前发言 · 第一刀（切分土地）"
                onComplete={handleCompleteVoices}
                onReopen={handleReopenVoices}
              />
            </section>
          )}

          {step > 0 && (
            <details className="docket">
              <summary className="cursor-pointer font-bold">翻阅已签存根</summary>
              <p>田亩承包底册已印，共 {fields.reduce((a, n) => a + n.acreageMu, 0)} 亩。土地仍属集体。</p>
              {d.factoryDisposalChoice && (
                <p>
                  机厂协议：{factoryNames[d.factoryDisposalChoice]}。
                  {d.factoryDisposalChoice === 'sell_divide' && d.distributedYuan != null
                    ? '实分 ' + money(d.distributedYuan) + ' 元。'
                    : ''}
                </p>
              )}
              {step === 3 &&
                directiveKeys.map((k) => (
                  <p key={k}>
                    {relief.items[k].title}：
                    {relief.items[k].options.find((o) => o.id === d.welfareDirectives[k])?.title ?? '未记'}。
                  </p>
                ))}
            </details>
          )}

          {step === 0 && spokenDone && (
            <section className="docket cut-ledger-reveal">
              <h4>{land.documentTitle}</h4>
              <p>{land.narrative[0]}</p>
              <p>
                实行
                <TermTooltip term="联产承包" />，<TermTooltip term="分田到户" />
                只登记承包经营权，不改土地所有权。按肥瘦远近搭配抓阄，田间道和水渠须留公用。
              </p>
              <div className="grid sm:grid-cols-2 gap-1">
                {fields.map((n) => (
                  <p key={n.id}>
                    {n.name}　{n.acreageMu} 亩
                  </p>
                ))}
              </div>
              <p>
                共 {fields.reduce((a, n) => a + n.acreageMu, 0)} 亩，{g.population.totalHouseholds} 户。
                {g.nodes.team3_terrace.level >= 2 ? '三队连片石堰梯田也按丘登记。' : ''}
              </p>
              <button className="btn-red-seal p-3" onClick={() => transact(s.executeAct5Cut1LandSplit)}>
                {land.actionTitle}
              </button>
            </section>
          )}

          {step === 1 && (
            <section className="docket">
              <p>{industry ? factory.narrative[0] : '田分到户，留在大队账上的机具、农具和未结款项还要另开交接清册。'}</p>
              <SequentialVoices
                key={`cut-1-${replayNonce}`}
                items={cut1Voices}
                done={spokenDone}
                sectionLabel="大队部院中发言 · 第二刀（处置农机与社队厂房）"
                onComplete={handleCompleteVoices}
                onReopen={handleReopenVoices}
              />
              {spokenDone && (
                <div className="cut-ledger-reveal grid gap-3 mt-2">
                  <h4>{factory.documentTitle}</h4>
                  <p>
                    工业账面原值 {money(g.industrialBookValue)} 元，<TermTooltip term="公积金" />{' '}
                    {money(g.accounts.publicAccumulationYuan)} 元。手扶拖拉机 {g.machinery.handTractors} 台，中型拖拉机{' '}
                    {g.machinery.mediumTractors} 台，柴油泵 {g.machinery.dieselPumps} 台，电动水泵{' '}
                    {g.machinery.electricPumps} 台。
                  </p>
                  <p>
                    {keep
                      ? '加工坊、周转公积金和社员联签均已具备，统营章程一并列席。'
                      : industry === 0
                        ? '眼下没有投产的工坊可移交承包，本次只核清在册财物。'
                        : '统营联签尚缺' +
                          [
                            industry < 2 ? '成规模的加工场' : null,
                            g.accounts.publicAccumulationYuan < 5000 ? '周转公积金' : null,
                            g.trust < 75 ? '社员认同' : null,
                          ]
                            .filter(Boolean)
                            .join('、') +
                          '。'}
                  </p>
                  <div className="choices">
                    {factory.options
                      .filter((o) => o.id === 'sell_divide' || (o.id === 'contract_director' ? industry >= 1 : keep))
                      .map((o) => (
                        <button key={o.id} onClick={() => transact(() => s.executeAct5Cut2FactoryDisposal(o.id))}>
                          <strong>{o.title}</strong>
                          <small className="block mt-1">{o.subtitle}</small>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {step === 2 && (
            <section className="docket">
              <p>新旧账本摊在一起。公益金拟结清，可养老口粮、看病取药、跨队清渠三件事都不能只留一句“各户自理”。</p>
              <SequentialVoices
                key={`cut-2-${replayNonce}`}
                items={cut2Voices}
                done={spokenDone}
                sectionLabel="暮冬账桌发言 · 第三刀（福利账本归零）"
                onComplete={handleCompleteVoices}
                onReopen={handleReopenVoices}
              />
              {spokenDone && (
                <div className="cut-ledger-reveal grid gap-3 mt-2">
                  <h4>{relief.documentTitle}</h4>
                  <Welfare />
                </div>
              )}
            </section>
          )}

          {step === 3 && (
            <section className="docket">
              <small>
                {assembly.dateLabel}　{assembly.location}
              </small>
              {assembly.narrative.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="my-3 p-3 bg-[#EFE4C7] border-l-4 border-[#86241e] flex flex-wrap items-center justify-between gap-3">
                <span>前三份转轨签册已全部落印归档，四百八十户社员正在晒谷场等候最后一次群众大会。</span>
                <button className="btn-red-seal px-4 py-2 font-bold" onClick={() => s.openFinalAssemblyScene()}>
                  前往晒谷场，召开最后一次群众大会
                </button>
              </div>
              <Voices
                items={hallVoices(
                  d.factoryDisposalChoice === 'sell_divide',
                  Boolean(g.machinery.electricMill || d.soldHadElectricMill),
                  g.youth.arrived,
                )}
              />
              <details>
                <summary className="cursor-pointer">本次交班的四册底账</summary>
                {assembly.closingLedgers.map((l) => (
                  <p key={l.name}>
                    <strong>{l.name}</strong>　{l.scope}
                  </p>
                ))}
              </details>
              <h4>最后一票 · 请把赞成与异议一并记下</h4>
              <div className="choices">
                {assembly.voteOptions.map((o) => (
                  <button key={o.id} onClick={() => transact(() => s.executeAct5Cut4FinalAssembly(o.id))}>
                    <strong>
                      {d.factoryDisposalChoice === 'sell_divide' && o.id === 'unified_collective'
                        ? '统分结合：已分财物不倒账，留下的公事合议统管'
                        : o.title}
                    </strong>
                    <small className="block mt-1">
                      {d.factoryDisposalChoice === 'sell_divide' && o.id === 'unified_collective'
                        ? '各户耕自己的承包田，水路、岁修和以后添置的公用设施另立章程。'
                        : o.subtitle}
                    </small>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
