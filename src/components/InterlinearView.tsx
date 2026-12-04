import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  ArrowUpRight,
} from 'lucide-react';
import type {
  BibleBookMeta,
  BookCorpus,
  TbesgAll,
  VerseData,
  WordData,
} from '../types/lxx';
import {
  buildPedagogicalGuide,
  compactWordToWordData,
  type PedagogicalGuide,
} from '../utils/ccatParser';

interface InterlinearViewProps {
  batchVerses: VerseData[];
  catalog: BibleBookMeta[];
  activeBook: BookCorpus | null;
  activeBookId: string;
  loadingBook: boolean;
  onSelectBook: (bookId: string) => void;
  tbesgAll: TbesgAll | null;
  selectedWordId: string | null;
  onSelectWord: (word: WordData, verseRef: string) => void;
  mode: 'batch1' | 'corpus';
  onModeChange: (mode: 'batch1' | 'corpus') => void;
  activeChapterKey: string;
  activeVerseKey: string;
  onNavigate: (chapterKey: string, verseKey: string) => void;
  onOpenLearnModule: (moduleNum: number) => void;
}

type TestamentFilter = 'ALL' | 'LXX' | 'NT';

const CATEGORY_TEXT_COLOR: Record<PedagogicalGuide['posCategory'], string> = {
  'Verbo': 'text-blue-700 dark:text-blue-400',
  'Sustantivo / Artículo': 'text-emerald-700 dark:text-emerald-400',
  'Adjetivo / Pronombre': 'text-amber-700 dark:text-amber-400',
  'Conector / Invariable': 'text-slate-500 dark:text-slate-400',
};

const CATEGORY_SHORT_LABEL: Record<PedagogicalGuide['posCategory'], string> = {
  'Verbo': 'Verbo',
  'Sustantivo / Artículo': 'Sust·Art',
  'Adjetivo / Pronombre': 'Adj·Pron',
  'Conector / Invariable': 'Conector',
};

export function InterlinearView({
  batchVerses,
  catalog,
  activeBook,
  activeBookId,
  loadingBook,
  onSelectBook,
  tbesgAll,
  selectedWordId,
  onSelectWord,
  mode,
  onModeChange,
  activeChapterKey,
  activeVerseKey,
  onNavigate,
  onOpenLearnModule,
}: InterlinearViewProps) {
  const [showTranslit, setShowTranslit] = useState(true);
  const [showGloss, setShowGloss] = useState(true);
  const [showMorph, setShowMorph] = useState(true);
  const [showBeginnerTags, setShowBeginnerTags] = useState(false);
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('ALL');
  const [expandedNotes, setExpandedNotes] = useState<Record<number, boolean>>({ 1: true });
  const [showVerseSyntaxHelper, setShowVerseSyntaxHelper] = useState(true);

  const toggleNotes = (vs: number) => {
    setExpandedNotes((prev) => ({ ...prev, [vs]: !prev[vs] }));
  };

  const filteredCatalog = useMemo(() => {
    if (testamentFilter === 'ALL') return catalog;
    return catalog.filter((b) => b.testament === testamentFilter);
  }, [catalog, testamentFilter]);

  const groupedCatalog = useMemo(() => {
    const groups: { label: string; books: BibleBookMeta[] }[] = [];
    const byGroup = new Map<string, BibleBookMeta[]>();
    for (const b of filteredCatalog) {
      const label = `${b.testament === 'LXX' ? 'AT LXX' : 'NT'} · ${b.group}`;
      const list = byGroup.get(label) ?? [];
      list.push(b);
      byGroup.set(label, list);
    }
    for (const [label, books] of byGroup.entries()) {
      groups.push({ label, books });
    }
    return groups;
  }, [filteredCatalog]);

  const chapters = activeBook?.chapters ?? [];
  const currentChapterIdx = chapters.findIndex((c) => c.c === activeChapterKey);
  const safeChapterIdx = currentChapterIdx >= 0 ? currentChapterIdx : 0;
  const currentChapterObj = chapters[safeChapterIdx];

  const versesInChapter = currentChapterObj?.vs ?? [];
  const currentVerseIdx = versesInChapter.findIndex((v) => v.v === activeVerseKey);
  const safeVerseIdx = currentVerseIdx >= 0 ? currentVerseIdx : 0;
  const currentVerseRaw = versesInChapter[safeVerseIdx];

  const corpusWords: WordData[] = useMemo(() => {
    if (!activeBook || !currentChapterObj || !currentVerseRaw) return [];
    return currentVerseRaw.w.map((w, idx) =>
      compactWordToWordData(
        w,
        activeBook,
        currentChapterObj.c,
        currentVerseRaw.v,
        idx,
        tbesgAll,
      ),
    );
  }, [activeBook, currentChapterObj, currentVerseRaw, tbesgAll]);

  const verseBeginnerStats = useMemo(() => {
    if (corpusWords.length === 0) return null;
    const verbs: WordData[] = [];
    let nounsOrArts = 0;
    let connectors = 0;
    for (const w of corpusWords) {
      const g = buildPedagogicalGuide(w);
      if (g.posCategory === 'Verbo') verbs.push(w);
      else if (g.posCategory === 'Sustantivo / Artículo') nounsOrArts += 1;
      else if (g.posCategory === 'Conector / Invariable') connectors += 1;
    }
    return { verbs, nounsOrArts, connectors };
  }, [corpusWords]);

  const isAtFirstVerse = safeChapterIdx === 0 && safeVerseIdx === 0;
  const isAtLastVerse =
    safeChapterIdx === chapters.length - 1 &&
    safeVerseIdx === versesInChapter.length - 1;

  const handlePrevVerse = () => {
    if (!chapters.length) return;
    if (safeVerseIdx > 0) {
      const prevV = versesInChapter[safeVerseIdx - 1];
      onNavigate(currentChapterObj.c, prevV.v);
    } else if (safeChapterIdx > 0) {
      const prevCh = chapters[safeChapterIdx - 1];
      const lastV = prevCh.vs[prevCh.vs.length - 1];
      if (lastV) onNavigate(prevCh.c, lastV.v);
    }
  };

  const handleNextVerse = () => {
    if (!chapters.length) return;
    if (safeVerseIdx < versesInChapter.length - 1) {
      const nextV = versesInChapter[safeVerseIdx + 1];
      onNavigate(currentChapterObj.c, nextV.v);
    } else if (safeChapterIdx < chapters.length - 1) {
      const nextCh = chapters[safeChapterIdx + 1];
      const firstV = nextCh.vs[0];
      if (firstV) onNavigate(nextCh.c, firstV.v);
    }
  };

  const activeBookMeta = catalog.find((b) => b.id === activeBookId);

  const verseDisplayRef = currentVerseRaw
    ? `${activeBook?.nameEs ?? ''} ${currentVerseRaw.gr}${
        currentVerseRaw.sp && currentVerseRaw.sp !== currentVerseRaw.gr
          ? ` (${currentVerseRaw.sp})`
          : ` (${currentVerseRaw.gr})`
      }`
    : '';

  const isBatch1EligibleVerse =
    activeBookId === 'lxx_gen' &&
    activeChapterKey === '1' &&
    ['1', '2', '3', '4', '5'].includes(activeVerseKey);

  return (
    <div className="space-y-6">
      {/* Toolbar: Scope Switch, Full 86-Book Selector & Layer Toggles */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary Scope Toggle */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onModeChange('batch1')}
              className={`min-h-[40px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'batch1'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Tanda 1: Gn 1:1–5
            </button>
            <button
              type="button"
              onClick={() => onModeChange('corpus')}
              className={`min-h-[40px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'corpus'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Corpus completo ({catalog.length || 86} libros)
            </button>
          </div>

          {/* Layer Visibility Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTranslit((v) => !v)}
              aria-pressed={showTranslit}
              className={`min-h-[36px] whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                showTranslit
                  ? 'border-blue-700/30 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              Transliteración
            </button>
            <button
              type="button"
              onClick={() => setShowGloss((v) => !v)}
              aria-pressed={showGloss}
              className={`min-h-[36px] whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                showGloss
                  ? 'border-blue-700/30 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              Glosa
            </button>
            <button
              type="button"
              onClick={() => setShowMorph((v) => !v)}
              aria-pressed={showMorph}
              className={`min-h-[36px] whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                showMorph
                  ? 'border-blue-700/30 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              Morfología
            </button>
            <button
              type="button"
              onClick={() => setShowBeginnerTags((v) => !v)}
              aria-pressed={showBeginnerTags}
              className={`inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                showBeginnerTags
                  ? 'border-emerald-700/30 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Guía visual
            </button>
          </div>
        </div>

        {/* Full Corpus Selector (AT LXX 59 + NT 27 = 86 books) */}
        <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="mr-1 font-medium text-slate-500 dark:text-slate-400">
                Testamento:
              </span>
              {(['ALL', 'LXX', 'NT'] as const).map((tf) => {
                const label =
                  tf === 'ALL'
                    ? `Todo (${catalog.length || 86})`
                    : tf === 'LXX'
                      ? 'AT Septuaginta (59)'
                      : 'NT Griego (27)';
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      setTestamentFilter(tf);
                      if (
                        tf !== 'ALL' &&
                        activeBookMeta &&
                        activeBookMeta.testament !== tf
                      ) {
                        const firstInFilter = catalog.find((b) => b.testament === tf);
                        if (firstInFilter) {
                          onSelectBook(firstInFilter.id);
                          onModeChange('corpus');
                        }
                      }
                    }}
                    className={`min-h-[34px] whitespace-nowrap rounded-lg px-2.5 font-medium transition-colors ${
                      testamentFilter === tf
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {activeBookMeta && (
              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {activeBookMeta.chaptersCount} caps. · {activeBookMeta.versesCount} vers. ·{' '}
                {activeBookMeta.wordsCount.toLocaleString('es-ES')} palabras
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="select-book" className="text-xs font-medium text-slate-500">
                Libro
              </label>
              <select
                id="select-book"
                value={activeBookId}
                onChange={(e) => {
                  onSelectBook(e.target.value);
                  onModeChange('corpus');
                }}
                className="min-h-[42px] max-w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {groupedCatalog.map((grp) => (
                  <optgroup key={grp.label} label={grp.label}>
                    {grp.books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nameEs} · {b.nameGreek}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {mode === 'corpus' && activeBook && chapters.length > 0 && (
                <>
                  <label htmlFor="select-chapter" className="ml-1 text-xs font-medium text-slate-500">
                    Cap.
                  </label>
                  <select
                    id="select-chapter"
                    value={currentChapterObj?.c ?? activeChapterKey}
                    onChange={(e) => {
                      const chosen = chapters.find((c) => c.c === e.target.value);
                      const firstV = chosen?.vs[0]?.v ?? '1';
                      onNavigate(e.target.value, firstV);
                    }}
                    className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {chapters.map((ch) => (
                      <option key={ch.c} value={ch.c}>
                        {ch.c === 'Prolog' ? 'Prólogo' : ch.c}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="select-verse" className="ml-1 text-xs font-medium text-slate-500">
                    Vers.
                  </label>
                  <select
                    id="select-verse"
                    value={currentVerseRaw?.v ?? activeVerseKey}
                    onChange={(e) =>
                      onNavigate(currentChapterObj?.c ?? activeChapterKey, e.target.value)
                    }
                    className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {versesInChapter.map((v) => (
                      <option key={v.v} value={v.v}>
                        {v.sp && v.sp !== v.gr ? `${v.gr} (${v.sp})` : v.v}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            {mode === 'corpus' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevVerse}
                  disabled={isAtFirstVerse || !activeBook}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={handleNextVerse}
                  disabled={isAtLastVerse || !activeBook}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Legend as unboxed inline metadata */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>Marcas textuales:</span>
          <span>
            <strong className="font-mono text-blue-700 dark:text-blue-400">*</strong> variante
            registrada
          </span>
          <span>
            <strong className="font-mono text-slate-700 dark:text-slate-300">+</strong> prefijo
            reconstruido
          </span>
          <span>
            <strong className="font-mono text-amber-700 dark:text-amber-400">†</strong> término
            cargado
          </span>
        </div>
      </div>

      {/* Mode 1: Verified Batch 1 (Gn 1:1-5) */}
      {mode === 'batch1' && (
        <div className="space-y-6">
          {batchVerses.map((verse) => {
            const notesOpen = Boolean(expandedNotes[verse.verseGreek]);
            return (
              <article
                key={verse.verseGreek}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Verse Heading with TVTMS dual numbering */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="tabular-nums text-base font-bold text-slate-900 dark:text-slate-50">
                      {verse.refDisplay}
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {verse.bookGreek}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{verse.tvtmsNote}</p>
                </div>

                {/* Interlinear Flow */}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {verse.words.map((w) => {
                    const isSelected = selectedWordId === w.id;
                    const hasVariant = Boolean(w.variants && w.variants.length > 0);
                    const guide = showBeginnerTags ? buildPedagogicalGuide(w) : null;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSelectWord(w, verse.refDisplay)}
                        className={`group flex min-h-[44px] flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                          isSelected
                            ? 'border-blue-700 bg-blue-50/90 dark:border-blue-400 dark:bg-blue-950/60'
                            : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        {guide && (
                          <span
                            className={`mb-0.5 text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_TEXT_COLOR[guide.posCategory]}`}
                          >
                            {CATEGORY_SHORT_LABEL[guide.posCategory]}
                          </span>
                        )}
                        <span className="flex items-baseline gap-1 font-greek text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50">
                          {w.greekForm}
                          {hasVariant && (
                            <span
                              title="Tiene variantes en CCAT lxxvar"
                              className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400"
                            >
                              *
                            </span>
                          )}
                          {w.prefixReconstructed && (
                            <span
                              title="Prefijo verbal reconstruido desde CCAT"
                              className="font-mono text-xs text-slate-500 dark:text-slate-400"
                            >
                              +
                            </span>
                          )}
                          {w.isLoadedTerm && (
                            <span
                              title="Término marcado para control léxico"
                              className="font-mono text-xs text-amber-700 dark:text-amber-400"
                            >
                              †
                            </span>
                          )}
                        </span>
                        {showTranslit && (
                          <span className="mt-0.5 text-xs italic text-slate-500 dark:text-slate-400">
                            {w.transliteration}
                          </span>
                        )}
                        {showGloss && (
                          <span className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                            {w.glossEs}
                          </span>
                        )}
                        {showMorph && (
                          <span className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {w.morphCode}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Continuous Literal Translation */}
                <div className="mt-5 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Traducción continua literal (desde el griego)
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {verse.continuousTranslationEs}
                  </p>
                </div>

                {/* Expandable Verse Philology & Apparatus */}
                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => toggleNotes(verse.verseGreek)}
                    className="flex min-h-[44px] w-full items-center justify-between text-left text-xs font-semibold text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                  >
                    <span>
                      Sintaxis, rasgos de la LXX, paralelo hebreo (TM) y síntesis textual
                    </span>
                    {notesOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    )}
                  </button>

                  {notesOpen && (
                    <div className="mt-3 space-y-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                          Sintaxis griega
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4">
                          {verse.syntaxNotes.map((n, i) => (
                            <li key={i}>{n}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                          Rasgos propios de la Septuaginta
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4">
                          {verse.lxxFeatures.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                            Comparación con el Texto Masorético (información aparte, sin juicio)
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {verse.hebrewComparison.parallelSource}
                          </span>
                        </div>
                        <p
                          dir="rtl"
                          lang="he"
                          className="mt-2 font-serif text-base text-slate-900 dark:text-slate-100"
                        >
                          {verse.hebrewComparison.hebrewSegment}
                        </p>
                        <p className="mt-1 text-[11px] italic text-slate-500 dark:text-slate-400">
                          {verse.hebrewComparison.hebrewTranslit}
                        </p>
                        <p className="mt-2">{verse.hebrewComparison.notes}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                          Crítica textual (testigos principales)
                        </h4>
                        <p className="mt-1">{verse.textualCriticismSummary}</p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mode 2: Full 86-Book Biblical Corpus Navigator */}
      {mode === 'corpus' && (
        <div className="space-y-4">
          {loadingBook || !activeBook || !currentVerseRaw ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Cargando texto morfológico y léxico de {activeBookMeta?.nameEs ?? activeBookId}…
            </div>
          ) : (
            <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="tabular-nums text-base font-bold text-slate-900 dark:text-slate-50">
                    {verseDisplayRef}
                  </h2>
                  <span className="font-greek text-xs text-slate-500 dark:text-slate-400">
                    {activeBook.nameGreek}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {activeBook.source}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentVerseRaw.tv}
                </p>
              </div>

              {isBatch1EligibleVerse && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                  <span>
                    Este versículo pertenece a la Tanda 1 verificada con aparato Wevers y análisis
                    filológico completo.
                  </span>
                  <button
                    type="button"
                    onClick={() => onModeChange('batch1')}
                    className="font-semibold underline underline-offset-2"
                  >
                    Ver en Tanda 1
                  </button>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                {corpusWords.map((w) => {
                  const isSelected = selectedWordId === w.id;
                  const hasVariant = Boolean(w.variants && w.variants.length > 0);
                  const guide = showBeginnerTags ? buildPedagogicalGuide(w) : null;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSelectWord(w, verseDisplayRef)}
                      className={`flex min-h-[44px] flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                        isSelected
                          ? 'border-blue-700 bg-blue-50/90 dark:border-blue-400 dark:bg-blue-950/60'
                          : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      {guide && (
                        <span
                          className={`mb-0.5 text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_TEXT_COLOR[guide.posCategory]}`}
                        >
                          {CATEGORY_SHORT_LABEL[guide.posCategory]}
                        </span>
                      )}
                      <span className="flex items-baseline gap-1 font-greek text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-50">
                        {w.greekForm}
                        {hasVariant && (
                          <span
                            title="Tiene variantes o diferencias entre ediciones"
                            className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400"
                          >
                            *
                          </span>
                        )}
                        {w.prefixReconstructed && (
                          <span
                            title="Prefijo verbal reconstruido desde CCAT"
                            className="font-mono text-xs text-slate-500"
                          >
                            +
                          </span>
                        )}
                        {w.isLoadedTerm && (
                          <span
                            title="Término marcado para control léxico"
                            className="font-mono text-xs text-amber-700 dark:text-amber-400"
                          >
                            †
                          </span>
                        )}
                      </span>
                      {showTranslit && (
                        <span className="mt-0.5 text-xs italic text-slate-500 dark:text-slate-400">
                          {w.transliteration}
                        </span>
                      )}
                      {showGloss && (
                        <span className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                          {w.glossEs}
                        </span>
                      )}
                      {showMorph && (
                        <span className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {w.morphCode}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Beginner structural summary of the current verse */}
              {verseBeginnerStats && (
                <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowVerseSyntaxHelper((v) => !v)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <GraduationCap className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                      <span>Desglose estructural del versículo (para principiantes)</span>
                      {showVerseSyntaxHelper ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLearnModule(5)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                    >
                      Curso de sintaxis
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {showVerseSyntaxHelper && (
                    <div className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      <p>
                        <strong className="text-slate-800 dark:text-slate-200">
                          Composición ({corpusWords.length} palabras):
                        </strong>{' '}
                        {verseBeginnerStats.verbs.length} verbo(s) · {verseBeginnerStats.nounsOrArts}{' '}
                        sustantivo(s)/artículo(s) · {verseBeginnerStats.connectors} conector(es) o
                        partícula(s).
                      </p>
                      {verseBeginnerStats.verbs.length > 0 && (
                        <p>
                          <strong className="text-slate-800 dark:text-slate-200">
                            Verbo(s) eje:
                          </strong>{' '}
                          {verseBeginnerStats.verbs.map((v, i) => (
                            <span key={v.id}>
                              {i > 0 ? ' · ' : ''}
                              <button
                                type="button"
                                onClick={() => onSelectWord(v, verseDisplayRef)}
                                className="font-greek font-semibold text-blue-700 hover:underline dark:text-blue-400"
                              >
                                {v.greekForm}
                              </button>{' '}
                              ({v.glossEs})
                            </span>
                          ))}
                        </p>
                      )}
                      <p>
                        Consejo: localiza primero el verbo principal y después busca los
                        sustantivos en nominativo (sujeto) y acusativo (objeto directo) sin importar
                        el orden en que aparezcan.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {activeBook.testament === 'LXX'
                  ? 'Fuente directa: CCAT/CATSS lxxmorph (Rahlfs) + STEPBible TBESG/TFLSJ + TVTMS. Las variantes detalladas de Wevers están integradas en Tanda 1 (Gn 1:1–5).'
                  : 'Fuente directa: STEPBible TAGNT (NA28/TR/Byz) + glosas literales neutras en español + STEPBible TBESG/TFLSJ + TVTMS.'}
              </p>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
