import { useEffect, useRef, useState } from 'react';
import {
  BookOpenText,
  GraduationCap,
  FileImage,
  Search,
  FileJson,
  Moon,
  Sun,
} from 'lucide-react';
import batch1Raw from './data/genesis_1_1_5.json';
import random20Raw from './data/genesis_random_20.json';
import type {
  AppTab,
  BatchData,
  BibleBookMeta,
  BookCorpus,
  LemmaConcordanceEntry,
  RandomVerseSample,
  TbesgAll,
  WordData,
} from './types/lxx';
import { InterlinearView } from './components/InterlinearView';
import { LearnGreekView } from './components/LearnGreekView';
import { ManuscriptView } from './components/ManuscriptView';
import { SearchView } from './components/SearchView';
import { VerificationView } from './components/VerificationView';
import { WordDetailPanel } from './components/WordDetailPanel';

const batch1 = batch1Raw as BatchData;
const initialRandom20 = random20Raw as RandomVerseSample[];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('interlinear');
  const [interlinearMode, setInterlinearMode] = useState<'batch1' | 'corpus'>('batch1');
  const [activeBookId, setActiveBookId] = useState<string>('lxx_gen');
  const [activeChapterKey, setActiveChapterKey] = useState<string>('1');
  const [activeVerseKey, setActiveVerseKey] = useState<string>('1');
  const [learnModule, setLearnModule] = useState<number>(1);

  const [selectedWord, setSelectedWord] = useState<WordData | null>(
    batch1.verses[0]?.words[0] ?? null,
  );
  const [selectedVerseRef, setSelectedVerseRef] = useState<string>(
    batch1.verses[0]?.refDisplay ?? 'Gn 1:1 (1:1)',
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [catalog, setCatalog] = useState<BibleBookMeta[]>([]);
  const [activeBook, setActiveBook] = useState<BookCorpus | null>(null);
  const [loadingBook, setLoadingBook] = useState<boolean>(true);
  const [tbesgAll, setTbesgAll] = useState<TbesgAll | null>(null);
  const [lemmaIndex, setLemmaIndex] = useState<LemmaConcordanceEntry[] | null>(null);
  const [corpusError, setCorpusError] = useState<string | null>(null);

  const bookCacheRef = useRef<Map<string, BookCorpus>>(new Map());
  const pendingJumpRef = useRef<{ bookId: string; chapterKey: string; verseKey: string } | null>(
    null,
  );

  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Initial load: 86-book catalog, complete TBESG lexicon, and global 16k-lemma index
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/data/bible_catalog.json').then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar bible_catalog.json');
        return res.json() as Promise<BibleBookMeta[]>;
      }),
      fetch('/data/tbesg_all.json').then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar tbesg_all.json');
        return res.json() as Promise<TbesgAll>;
      }),
      fetch('/data/lemma_index.json').then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar lemma_index.json');
        return res.json() as Promise<LemmaConcordanceEntry[]>;
      }),
    ])
      .then(([catalogData, tbesgData, indexData]) => {
        if (!cancelled) {
          setCatalog(catalogData);
          setTbesgAll(tbesgData);
          setLemmaIndex(indexData);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setCorpusError(
            err instanceof Error ? err.message : 'Error al cargar los índices del corpus.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Lazy-load the selected biblical book with in-memory caching
  useEffect(() => {
    let cancelled = false;
    const cached = bookCacheRef.current.get(activeBookId);
    if (cached) {
      setActiveBook(cached);
      setLoadingBook(false);
      const pending = pendingJumpRef.current;
      if (pending && pending.bookId === activeBookId) {
        setActiveChapterKey(pending.chapterKey);
        setActiveVerseKey(pending.verseKey);
        pendingJumpRef.current = null;
      } else {
        const firstCh = cached.chapters[0];
        const firstV = firstCh?.vs[0];
        if (firstCh && firstV) {
          setActiveChapterKey((prev) =>
            cached.chapters.some((c) => c.c === prev) ? prev : firstCh.c,
          );
          setActiveVerseKey((prev) =>
            cached.chapters.some((c) => c.vs.some((v) => v.v === prev)) ? prev : firstV.v,
          );
        }
      }
      return;
    }

    setLoadingBook(true);
    fetch(`/data/books/${activeBookId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`No se pudo cargar /data/books/${activeBookId}.json`);
        return res.json() as Promise<BookCorpus>;
      })
      .then((bookData) => {
        bookCacheRef.current.set(activeBookId, bookData);
        if (!cancelled) {
          setActiveBook(bookData);
          setLoadingBook(false);
          const pending = pendingJumpRef.current;
          if (pending && pending.bookId === activeBookId) {
            setActiveChapterKey(pending.chapterKey);
            setActiveVerseKey(pending.verseKey);
            pendingJumpRef.current = null;
          } else {
            const firstCh = bookData.chapters[0];
            const firstV = firstCh?.vs[0];
            if (firstCh && firstV) {
              setActiveChapterKey(firstCh.c);
              setActiveVerseKey(firstV.v);
            }
          }
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadingBook(false);
          setCorpusError(
            err instanceof Error ? err.message : 'Error al cargar el libro seleccionado.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeBookId]);

  const handleSelectWord = (word: WordData, verseRef: string) => {
    setSelectedWord(word);
    setSelectedVerseRef(verseRef);
    setMobileSheetOpen(true);
  };

  const handleSelectBook = (bookId: string) => {
    pendingJumpRef.current = null;
    setActiveBookId(bookId);
  };

  const handleNavigateInBook = (chapterKey: string, verseKey: string) => {
    setActiveChapterKey(chapterKey);
    setActiveVerseKey(verseKey);
    if (
      activeBookId === 'lxx_gen' &&
      chapterKey === '1' &&
      ['1', '2', '3', '4', '5'].includes(verseKey) &&
      interlinearMode === 'batch1'
    ) {
      setInterlinearMode('batch1');
    }
  };

  const handleJumpToBookVerse = (bookId: string, chapterKey: string, verseKey: string) => {
    if (bookId !== activeBookId) {
      pendingJumpRef.current = { bookId, chapterKey, verseKey };
      setActiveBookId(bookId);
    } else {
      setActiveChapterKey(chapterKey);
      setActiveVerseKey(verseKey);
    }

    if (
      bookId === 'lxx_gen' &&
      chapterKey === '1' &&
      ['1', '2', '3', '4', '5'].includes(verseKey)
    ) {
      setInterlinearMode('batch1');
    } else {
      setInterlinearMode('corpus');
    }
    setActiveTab('interlinear');
    setMobileSheetOpen(false);
  };

  const handleJumpFromRefString = (refString: string) => {
    // Supports "Gn 1:2 (1:2)", "Génesis 1:2 (1:2)", "Mateo 1:1 (1:1)", "Salmos (1–151) 22:1 (23:1)"
    const m = refString.match(/(Prolog|\d+):([0-9]+[a-z]?)(?:\s*\(|$)/);
    if (m) {
      const targetBook = refString.startsWith('Gn ') ? 'lxx_gen' : activeBookId;
      handleJumpToBookVerse(targetBook, m[1], m[2]);
    }
  };

  const handleOpenLearnModule = (moduleNum: number) => {
    setLearnModule(moduleNum);
    setActiveTab('learn');
    setMobileSheetOpen(false);
  };

  const showInspector = activeTab === 'interlinear' || activeTab === 'manuscript';

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'interlinear', label: 'Interlineal' },
    { id: 'learn', label: 'Aprender' },
    { id: 'manuscript', label: 'Manuscrito' },
    { id: 'search', label: 'Búsqueda' },
    { id: 'verification', label: 'Verificación' },
  ];

  const activeBookMeta = catalog.find((b) => b.id === activeBookId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar: 3 zones separated by gap-8, single row, 56px height */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand wordmark (1 line) */}
          <button
            type="button"
            onClick={() => handleJumpToBookVerse('lxx_gen', '1', '1')}
            className="whitespace-nowrap shrink-0 font-greek text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700 dark:text-slate-50"
          >
            Septuaginta LXX
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav className="hidden items-center gap-5 md:flex" aria-label="Navegación principal">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`min-h-[44px] whitespace-nowrap shrink-0 border-b-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-blue-700 text-blue-700 dark:border-blue-400 dark:text-blue-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Claro' : 'Oscuro'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        {/* Compact scholarly context header */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-greek text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50">
              {activeTab === 'interlinear' &&
                (interlinearMode === 'batch1'
                  ? 'Génesis 1:1–5 · Interlineal griego–español'
                  : `${activeBookMeta?.nameEs ?? 'Corpus bíblico'} · Interlineal griego–español`)}
              {activeTab === 'learn' && 'Aprender griego bíblico desde cero'}
              {activeTab === 'manuscript' && 'Vista fotografía y transcripción uncial'}
              {activeTab === 'search' && 'Concordancia y búsqueda bíblica (86 libros)'}
              {activeTab === 'verification' && 'JSON estructurado, discrepancias y muestra'}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              CCAT/CATSS lxxmorph (59 libros LXX) · STEPBible TAGNT (27 NT) · TBESG y TFLSJ ·
              Numeración TVTMS
            </p>
          </div>
          {corpusError && (
            <p className="text-xs text-red-700 dark:text-red-400">{corpusError}</p>
          )}
        </div>

        <div
          className={
            showInspector
              ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-8'
              : ''
          }
        >
          <div>
            {activeTab === 'interlinear' && (
              <InterlinearView
                batchVerses={batch1.verses}
                catalog={catalog}
                activeBook={activeBook}
                activeBookId={activeBookId}
                loadingBook={loadingBook}
                onSelectBook={handleSelectBook}
                tbesgAll={tbesgAll}
                selectedWordId={selectedWord?.id ?? null}
                onSelectWord={handleSelectWord}
                mode={interlinearMode}
                onModeChange={setInterlinearMode}
                activeChapterKey={activeChapterKey}
                activeVerseKey={activeVerseKey}
                onNavigate={handleNavigateInBook}
                onOpenLearnModule={handleOpenLearnModule}
              />
            )}

            {activeTab === 'learn' && (
              <LearnGreekView
                activeModule={learnModule}
                onSelectModule={setLearnModule}
                onJumpToPassage={handleJumpToBookVerse}
              />
            )}

            {activeTab === 'manuscript' && (
              <ManuscriptView
                verses={batch1.verses}
                selectedWordId={selectedWord?.id ?? null}
                onSelectWord={handleSelectWord}
              />
            )}

            {activeTab === 'search' && (
              <SearchView
                catalog={catalog}
                activeBook={activeBook}
                activeBookId={activeBookId}
                onSelectBook={handleSelectBook}
                tbesgAll={tbesgAll}
                lemmaIndex={lemmaIndex}
                onJumpToBookVerse={handleJumpToBookVerse}
              />
            )}

            {activeTab === 'verification' && (
              <VerificationView
                batch={batch1}
                initialRandom20={initialRandom20}
                activeBook={activeBook}
                onJumpToBookVerse={handleJumpToBookVerse}
              />
            )}
          </div>

          {/* Desktop Persistent Right Inspector */}
          {showInspector && (
            <div className="hidden lg:block">
              <WordDetailPanel
                word={selectedWord}
                verseRefDisplay={selectedVerseRef}
                activeBookName={
                  interlinearMode === 'batch1' ? 'Génesis' : activeBook?.nameEs ?? 'Génesis'
                }
                onClose={() => setSelectedWord(null)}
                onJumpToRef={handleJumpFromRefString}
                onOpenLearnModule={handleOpenLearnModule}
                isDesktopSidebar
              />
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Sheet for Word Analysis */}
      {mobileSheetOpen && showInspector && (
        <WordDetailPanel
          word={selectedWord}
          verseRefDisplay={selectedVerseRef}
          activeBookName={
            interlinearMode === 'batch1' ? 'Génesis' : activeBook?.nameEs ?? 'Génesis'
          }
          onClose={() => setMobileSheetOpen(false)}
          onJumpToRef={handleJumpFromRefString}
          onOpenLearnModule={handleOpenLearnModule}
        />
      )}

      {/* Mobile Fixed Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('interlinear')}
            className={`flex min-h-[44px] flex-col items-center justify-center ${
              activeTab === 'interlinear'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpenText className="h-[21px] w-[21px]" />
            <span className="mt-1 text-[10px] font-medium tracking-tight">Interlineal</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className={`flex min-h-[44px] flex-col items-center justify-center ${
              activeTab === 'learn'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <GraduationCap className="h-[21px] w-[21px]" />
            <span className="mt-1 text-[10px] font-medium tracking-tight">Aprender</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manuscript')}
            className={`flex min-h-[44px] flex-col items-center justify-center ${
              activeTab === 'manuscript'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileImage className="h-[21px] w-[21px]" />
            <span className="mt-1 text-[10px] font-medium tracking-tight">Manuscrito</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`flex min-h-[44px] flex-col items-center justify-center ${
              activeTab === 'search'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Search className="h-[21px] w-[21px]" />
            <span className="mt-1 text-[10px] font-medium tracking-tight">Buscar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('verification')}
            className={`flex min-h-[44px] flex-col items-center justify-center ${
              activeTab === 'verification'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileJson className="h-[21px] w-[21px]" />
            <span className="mt-1 text-[10px] font-medium tracking-tight">Datos</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
