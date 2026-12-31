import { useEffect, useMemo, useRef, useState } from 'react';
import { modalGateBlocked, useGameStore } from '../store/gameStore';
import {
  buildCharacterEpilogues,
  buildTwentySixYearChronicle,
  resolveCharacterPortrait,
  resolveEndingTapestry,
  type CharacterEpilogue,
} from '../data';
import { audioManager } from '../utils/audioManager';
import { SceneArt } from './EventModal';
import type { GameState } from '../engine/types';
import {
  ACT5_CUT3_WELFARE_DIRECTIVES as relief,
  ACT5_LEGACY_DIMENSIONS as dimensions,
  getAct5EndingArchive,
  type LegacyDimensionKey,
  type Act5EndingArchiveDetail,
} from '../data/act5Archive';
import { directiveKeys, factoryNames } from './Act5DisposalModal';
import { RedSeal } from './RedSeal';

const yuan = (n: number) => n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function resolveAgedEpiloguePortrait(person: CharacterEpilogue): string {
  return resolveCharacterPortrait(person.id, {
    year: 1983,
    climate: 'reform_transition',
    fallbackPortrait: person.portrait,
  });
}

function yearbook(g: GameState, a: Act5EndingArchiveDetail) {
  const d = g.disposalAct5,
    w = d.welfareDirectives;
  const scenes = a.timelineSnapshots.map((x) => ({ ...x }));
  let lead = a.leadParagraph,
    epitaph = a.closingEpitaph;
  if (a.id === 'sturdy_water_migration' && w.reservoirDredging !== 'water_fee') {
    lead =
      '村口的青石水道没有因为一纸签字就消失。山塘和石堰还在，干渠却没续聘常年渠工。近水人家先灌上秧，尾水户过了春分还得商量谁先锄开堵口。靠几亩田能抵住荒月，留不住想找工钱的年轻人。';
    scenes[0].scene =
      '春灌时，各户照前议各管田口，过去一起清干渠的渠工没再整队。旧石堰仍挡得住水，上下游却要为哪一段先挖、谁来出工重新商量。';
  }
  if (a.id === 'fragmented_decline') {
    const factory =
      d.factoryDisposalChoice === 'sell_divide'
        ? '变卖款照册分了，留下的窄田由各户自己张罗农具。'
        : d.factoryDisposalChoice === 'contract_director'
          ? '工坊交了个人承包，小户要用机具，须等承包人排活。'
          : '工坊仍在公账名下，但散开的地块与逐户派工，让一台机器跑几趟也干不完往日一片田。';
    const water =
      w.reservoirDredging === 'water_fee'
        ? '水费契约仍在，渠首渠尾轮流出工；可旧堰底子薄，几段漏水渠年年要补。'
        : '各家只清自家田口，雨季带进干渠的泥沙没人统筹，先吃亏的是尾田。';
    const care =
      w.medicalStation === 'private_clinic'
        ? '原卫生员自筹药费把诊所办下去，小病仍能就近看，重病的车钱和药钱却由各户现凑。'
        : '卫生室交回钥匙后，有急病得翻山去乡里，叫不动车的只能等家人来背。';
    lead =
      '旧渠、田亩、账房分别交到了不同的人手里。' +
      factory +
      water +
      '雨季和农忙一到，老弱户最先感到从前大家分担的差事如今压在了几双手上。';
    scenes[0].scene = factory + water;
    scenes[1].scene = care + '几场秋旱下来，远坡收成不稳。晒场上商量起到县城做工，先走的给后来人捎信。';
    epitaph = '田埂一道一道隔开，渠水还得一路往下走。各家的新日子并不一样，哪一家受了难，村里人仍记得。';
  }
  return { lead, scenes, epitaph };
}

function marginNote(g: GameState, key: LegacyDimensionKey, value: number) {
  const d = g.disposalAct5,
    w = d.welfareDirectives,
    meta = dimensions.find((x) => x.key === key)!;
  if (key === 'landAndWater' && w.reservoirDredging === 'unmaintained')
    return '当年修下的水利没有随分田消失。但干渠、尾渠各归谁清，已经不能照旧名册派工。';
  if (key === 'industryAndMachinery' && d.factoryDisposalChoice === 'sell_divide')
    return '固定财产已按处置协议出账。如今各户要请机手、碾米或送修，都须另找门路。';
  if (key === 'educationAndHealth')
    return (
      '封账时识字率 ' +
      g.population.literacyRate.toFixed(1) +
      '%。' +
      (w.medicalStation === 'private_clinic'
        ? '医疗室转由医生自办，药费没有集体统付。'
        : w.medicalStation === 'dissolve'
          ? '原医疗室撤销，往后的就诊与医药费用另行安排。'
          : '医药去向尚待查。')
    );
  if (key === 'cohesionAndTrust' && w.fiveGuarantee === 'stop_support')
    return '五保统一供养单停签。乡亲间虽还有照应，老弱户的口粮却不再有旧章可循。';
  return value >= 70 ? meta.highNote : value >= 40 ? meta.midNote : meta.lowNote;
}

type ArchiveStage = 'ending' | 'epilogues' | 'archive';

function FinalArchiveContent() {
  const { game: g, saveToLocal, enterVillageOffice } = useGameStore();
  const [stage, setStage] = useState<ArchiveStage>('ending');
  const [epilogueIndex, setEpilogueIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  const d = g.disposalAct5;
  const detail = d.endingId ? getAct5EndingArchive(d.endingId) : undefined;
  const folio = detail ? yearbook(g, detail) : undefined;
  const works = Object.values(g.nodes).filter((n) => n.level >= 2 || (n.id.startsWith('slot_') && n.level > 0));
  const people = useMemo(() => buildCharacterEpilogues(g), [g]);
  const chronicle = useMemo(() => buildTwentySixYearChronicle(g), [g]);

  const safeIndex = Math.min(epilogueIndex, Math.max(0, people.length - 1));
  const currentPerson = people[safeIndex];
  const bioChars = useMemo(() => Array.from(currentPerson?.biography ?? ''), [currentPerson?.biography]);
  const bioComplete = shown >= bioChars.length;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [stage, safeIndex]);

  useEffect(() => {
    if (stage !== 'epilogues' || !currentPerson || bioComplete) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(bioChars.length);
      return;
    }
    const timer = window.setInterval(() => {
      setShown((n) => {
        const next = n + 1;
        if (next % 2 === 1) audioManager.playSfx('dialogue_tick', 0.3);
        return next;
      });
    }, 22);
    return () => window.clearInterval(timer);
  }, [stage, currentPerson, safeIndex, bioComplete, bioChars.length]);

  const openEpilogueAt = (idx: number, instant = false) => {
    const clamped = Math.max(0, Math.min(people.length - 1, idx));
    audioManager.playSfx('paper_flip', 0.55);
    setEpilogueIndex(clamped);
    setMaxVisited((m) => Math.max(m, clamped));
    setShown(instant ? Array.from(people[clamped].biography).length : 0);
    setStage('epilogues');
  };

  const advanceEpilogue = () => {
    if (!bioComplete) {
      setShown(bioChars.length);
      return;
    }
    if (safeIndex < people.length - 1) {
      openEpilogueAt(safeIndex + 1, false);
    } else {
      audioManager.playSfx('paper_flip', 0.65);
      setStage('archive');
    }
  };

  const prevEpilogue = () => {
    if (safeIndex > 0) openEpilogueAt(safeIndex - 1, true);
  };

  useEffect(() => {
    if (stage !== 'epilogues') return;
    const onKey = (e: KeyboardEvent) => {
      if (useGameStore.getState().settingsOpen) return;
      if (e.target instanceof Element && e.target.closest('button:not(.epilogue-prose-btn),input,textarea,select')) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) {
          e.preventDefault();
          prevEpilogue();
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) advanceEpilogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, safeIndex, bioComplete, bioChars.length, people.length]);

  return (
    <main className="folio-backdrop archive z-40" role="dialog" aria-modal="true" aria-label="红旗村志">
      <article className="folio vintage-stationery">
        {stage === 'ending' && (
          <>
            <div className="folio-body" ref={bodyRef}>
              <SceneArt src={resolveEndingTapestry(d.endingId)} />
              <div className="flex items-center justify-between ledger-double-red pb-3">
                <div>
                  <small>广西 · 桂北乡村档案　永久留存</small>
                  <h1 className="text-xl sm:text-2xl text-[#86241e] font-bold">红旗村志 · 卷首定格</h1>
                </div>
                <RedSeal orgEra={g.orgEra} size={76} animate />
              </div>

              <section className="docket ending-prologue">
                <small>{detail?.eraTag ?? '红旗村 · 旧卷续记'}</small>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#2b1a10]">
                  {detail?.headline ?? d.endingHeadline ?? '旧簿待考'}
                </h2>
                {folio ? (
                  <p className="font-fangsong text-lg leading-8">{folio.lead}</p>
                ) : (
                  d.endingChronicle?.map((p, i) => (
                    <p key={i} className="font-fangsong text-lg leading-8">
                      {p}
                    </p>
                  ))
                )}

                {folio && (
                  <div className="ending-snapshots">
                    <h3>一九八四年以后 · 山谷岁影</h3>
                    <ol>
                      {folio.scenes.map((x) => (
                        <li key={x.year}>
                          <strong>{x.year}</strong>
                          <p className="font-fangsong leading-7">{x.scene}</p>
                        </li>
                      ))}
                    </ol>
                    <p className="ending-epitaph ledger-double-red pt-3">{folio.epitaph}</p>
                  </div>
                )}
              </section>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-500 p-3">
              <button
                type="button"
                className="btn-ink-ticket px-4 py-2 text-sm"
                onClick={() => {
                  audioManager.playSfx('paper_flip', 0.55);
                  setStage('archive');
                }}
              >
                直览全卷档案
              </button>
              <button
                type="button"
                className="btn-red-seal px-5 py-2.5 font-bold"
                onClick={() => openEpilogueAt(0, false)}
              >
                翻开人物后记 · 听听老伙计们的往后岁月（{people.length}位） →
              </button>
            </footer>
          </>
        )}

        {stage === 'epilogues' && currentPerson && (
          <>
            <header className="epilogue-topbar">
              <div>
                <small>红旗村志 · 人物后记（一九八三 — 一九九〇年代）</small>
                <h2>
                  第 {safeIndex + 1} / {people.length} 位 · {currentPerson.name}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('paper_flip', 0.45);
                    setStage('ending');
                  }}
                >
                  回卷首定格
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('paper_flip', 0.55);
                    setStage('archive');
                  }}
                >
                  直览全卷总览
                </button>
              </div>
            </header>

            <div className="folio-body epilogue-stage" ref={bodyRef}>
              <nav className="epilogue-dots" aria-label="人物后记目录">
                {people.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`第 ${i + 1} 位：${p.name}`}
                    aria-current={i === safeIndex ? 'step' : undefined}
                    title={`${i + 1}. ${p.name}`}
                    data-current={i === safeIndex}
                    data-read={i <= maxVisited}
                    onClick={() => openEpilogueAt(i, i <= maxVisited && i !== safeIndex)}
                  >
                    <span>{i + 1}</span>
                  </button>
                ))}
              </nav>

              <article key={currentPerson.id} className="epilogue-spread">
                <figure className="epilogue-portrait-frame">
                  <img
                    src={resolveAgedEpiloguePortrait(currentPerson)}
                    alt={currentPerson.name}
                    width={128}
                    height={128}
                    className="pixel-art"
                  />
                  <figcaption>{currentPerson.yearsLabel}</figcaption>
                </figure>

                <div className="epilogue-page">
                  <div className="epilogue-heading ledger-double-red pb-2">
                    <div>
                      <h3>{currentPerson.name}</h3>
                      <p className="epilogue-role">{currentPerson.roleTitle}</p>
                    </div>
                    <strong className="epilogue-stamp">{currentPerson.fateTag}</strong>
                  </div>

                  <button
                    type="button"
                    className="epilogue-prose-btn"
                    onClick={advanceEpilogue}
                    aria-label={currentPerson.biography}
                  >
                    <p className="font-fangsong">{bioChars.slice(0, shown).join('')}</p>
                    <span className="epilogue-cue">
                      {bioComplete ? (
                        <span className="story-more">
                          {safeIndex < people.length - 1
                            ? `▼ 轻触或按空格 · 翻阅下一位（${people[safeIndex + 1].name}）`
                            : '▼ 轻触或按空格 · 合上人物志，翻阅二十六年全卷留念'}
                        </span>
                      ) : (
                        '轻触或按空格显示全文'
                      )}
                    </span>
                  </button>
                </div>
              </article>
            </div>

            <footer className="epilogue-nav-footer">
              <button
                type="button"
                className="btn-ink-ticket px-4 py-2 font-bold"
                disabled={safeIndex === 0}
                onClick={prevEpilogue}
              >
                ◀ 上一位
              </button>
              <span className="epilogue-nav-label">
                第 {safeIndex + 1} / {people.length} 位 · {currentPerson.name}
              </span>
              <button type="button" className="btn-red-seal px-5 py-2 font-bold" onClick={advanceEpilogue}>
                {!bioComplete
                  ? '显示全文'
                  : safeIndex < people.length - 1
                    ? `下一位 · ${people[safeIndex + 1].name} →`
                    : '合上人物志 · 翻阅二十六年全卷留念 →'}
              </button>
            </footer>
          </>
        )}

        {stage === 'archive' && (
          <>
            <div className="folio-body" ref={bodyRef}>
              <SceneArt src={resolveEndingTapestry(d.endingId)} />
              <div className="flex items-center justify-between ledger-double-red pb-3">
                <div>
                  <small>广西 · 桂北乡村档案　永久留存</small>
                  <h1 className="text-xl sm:text-2xl text-[#86241e] font-bold">红旗村志 · 二十六年全卷留念</h1>
                </div>
                <RedSeal orgEra={g.orgEra} size={76} animate />
              </div>

              <article className="docket">
                <small>{detail?.eraTag ?? '红旗村 · 旧卷续记'}</small>
                <h2 className="text-2xl font-bold">{detail?.headline ?? d.endingHeadline ?? '旧簿待考'}</h2>
                {folio ? (
                  <p className="font-fangsong leading-7">{folio.lead}</p>
                ) : (
                  d.endingChronicle?.map((p, i) => <p key={i}>{p}</p>)
                )}
              </article>

              <section className="docket">
                <h3>一九八三年 · 晒谷场签字存根</h3>
                <p>
                  {d.landSplitSigned ? '土地集体所有，承包经营到户。' : '土地底册未见签印。'} 机厂：
                  {d.factoryDisposalChoice ? factoryNames[d.factoryDisposalChoice] : '未记'}。
                  {d.distributedYuan != null && '折卖实分 ' + yuan(d.distributedYuan) + ' 元。'}
                </p>
                {directiveKeys.map((k) => (
                  <p key={k}>
                    <strong>{relief.items[k].title}</strong>　
                    {relief.items[k].options.find((o) => o.id === d.welfareDirectives[k])?.title ?? '未记'}
                  </p>
                ))}
                <p>
                  最后表决：
                  {d.finalAssemblyVote === 'split_household'
                    ? '各户自主经营'
                    : d.finalAssemblyVote === 'unified_collective'
                      ? '分田到户，余下公事合议统管'
                      : '未记'}
                  。
                </p>
              </section>

              <section className="docket">
                <h3>四笔家底 · 封账人旁注</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {dimensions.map((m) => {
                    const v = d.legacyDimensions?.[m.key];
                    return (
                      <section key={m.key} className="border-t border-stone-400 pt-1">
                        <h4>{m.title}</h4>
                        <small>{m.subtitle}</small>
                        <p>{typeof v === 'number' ? marginNote(g, m.key, v) : '此项旧册未载，暂不定论。'}</p>
                      </section>
                    );
                  })}
                </div>
              </section>

              {folio && (
                <section className="docket">
                  <h3>一九八四年以后 · 村志剪影</h3>
                  <ol>
                    {folio.scenes.map((x) => (
                      <li key={x.year} className="mb-3">
                        <strong>{x.year}</strong>
                        <p className="font-fangsong leading-7">{x.scene}</p>
                      </li>
                    ))}
                  </ol>
                  <p className="ledger-double-red pt-2 ink-text">{folio.epitaph}</p>
                </section>
              )}

              <section className="docket village-history">
                <h3>
                  红旗村志 · 二十六年大事记回放<span>（1957—1983）</span>
                </h3>
                <ol className="archive-years">
                  {chronicle.map((entry) => (
                    <li key={entry.yearLabel} data-tone={entry.tone}>
                      <strong>{entry.yearLabel}</strong>
                      <div>
                        <h4>{entry.heading}</h4>
                        <p>{entry.decisionNote}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="docket village-history">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3>
                    红旗村人物列传 · 八九十年代个人归宿<span>（共 {people.length} 位）</span>
                  </h3>
                  <small className="text-[#6d4f32]">点击任意人物卡可单独展卷重温</small>
                </div>
                <div className="archive-people">
                  {people.map((person, idx) => (
                    <article key={person.id}>
                      <button
                        type="button"
                        className="epilogue-card-btn"
                        onClick={() => openEpilogueAt(idx, true)}
                        aria-label={`单独展卷阅读 ${person.name} 后记`}
                      >
                        <div className="archive-identity">
                          <img src={resolveAgedEpiloguePortrait(person)} alt="" width="80" height="80" />
                          <div>
                            <h4>{person.name}</h4>
                            <div>{person.roleTitle}</div>
                            <small>{person.yearsLabel}</small>
                          </div>
                        </div>
                        <strong>{person.fateTag}</strong>
                        <p>{person.biography}</p>
                      </button>
                    </article>
                  ))}
                </div>
              </section>

              <details className="docket">
                <summary className="cursor-pointer font-bold">翻查村库实物、现款与工程底单</summary>
                <p>
                  识字率 {g.population.literacyRate.toFixed(1)}%　仓粮{' '}
                  {Math.round(g.granary.edibleGrainJin).toLocaleString('zh-CN')} 斤　现款 {yuan(g.accounts.cashYuan)} 元
                </p>
                <p>
                  固定财产 {yuan(g.accounts.fixedAssetsYuan)} 元；留村手扶机 {g.machinery.handTractors} 台、中型拖拉机{' '}
                  {g.machinery.mediumTractors} 台、柴油泵 {g.machinery.dieselPumps} 台、电动水泵{' '}
                  {g.machinery.electricPumps} 台。
                </p>
                <p>存续工程：{works.map((x) => x.name).join('、') || '无在册扩建工程'}。</p>
              </details>
            </div>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-500 p-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-ink-ticket px-3 py-2 font-bold"
                  onClick={() => openEpilogueAt(0, false)}
                >
                  重温人物后记（逐位展卷）
                </button>
                <button type="button" className="btn-ink-ticket px-3 py-2" onClick={saveToLocal}>
                  封存本卷
                </button>
              </div>
              <button type="button" className="btn-red-seal px-5 py-2 font-bold" onClick={enterVillageOffice}>
                另启新卷（一九五七年秋）
              </button>
            </footer>
          </>
        )}
      </article>
    </main>
  );
}

export function FinalArchiveScreen() {
  const phase = useGameStore((s) => s.game.phase);
  const blocked = useGameStore(modalGateBlocked);
  if (blocked || phase !== 'final_archive') return null;
  return <FinalArchiveContent />;
}
