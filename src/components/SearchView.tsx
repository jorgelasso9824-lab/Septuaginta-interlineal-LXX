import { useMemo, useState } from 'react';
import { Search, ArrowUpRight, Globe2, BookOpen } from 'lucide-react';
import type {
  BibleBookMeta,
  BookCorpus,
  LemmaConcordanceEntry,
  TbesgAll,
} from '../types/lxx';
import { decodeCcatMorphToSpanish, stripGreekDiacritics } from '../utils/ccatParser';

interface SearchViewProps {
  catalog: BibleBookMeta[];
  activeBook: BookCorpus | null;
  activeBookId: string;
  onSelectBook: (bookId: string) => void;
  tbesgAll: TbesgAll | null;
  lemmaIndex: LemmaConcordanceEntry[] | null;
  onJumpToBookVerse: (bookId: string, chapterKey: string, verseKey: string) => void;
}

type SearchScope = 'global' | 'book';
type BookSearchMode = 'lemma' | 'form' | 'morph';

export function SearchView({
  catalog,
  activeBook,
  activeBookId,
  onSelectBook,
  tbesgAll,
  lemmaIndex,
  onJumpToBookVerse,
}: SearchViewProps) {
  const [scope, setScope] = useState<SearchScope>('global');
  const [query, setQuery] = useState('');
  const [bookSearchMode, setBookSearchMode] = useState<BookSearchMode>('lemma');

  const bookMetaMap = useMemo(() => {
    const map = new Map<string, BibleBookMeta>();
    for (const b of catalog) map.set(b.id, b);
    return map;
  }, [catalog]);

  // Global concordance across all 86 books (16,056 lemmas)
  const globalResults = useMemo(() => {
    const q = query.trim();
    if (scope !== 'global' || !lemmaIndex || q.length < 2) return [];
    const qNorm = stripGreekDiacritics(q);
    const qUpper = q.toUpperCase();
    const hits: {
      entry: LemmaConcordanceEntry;
      glossEn: string;
      total: number;
    }[] = [];

    for (const entry of lemmaIndex) {
      const matchLemma = stripGreekDiacritics(entry.l).includes(qNorm);
      const matchStrongs = entry.s && entry.s.toUpperCase().includes(qUpper);
      if (matchLemma || matchStrongs) {
        const cleanS = entry.s.replace(/[A-Za-z]+$/, '');
        const tEntry = tbesgAll?.byStrongs[entry.s] || tbesgAll?.byStrongs[cleanS];
        hits.push({
          entry,
          glossEn: tEntry?.gl ?? 'sin dato',
          total: entry.lxx + entry.nt,
        });
        if (hits.length >= 50) break;
      }
    }
    return hits;
  }, [scope, lemmaIndex, tbesgAll, query]);

  // Deep verse search inside the currently loaded book
  const bookResults = useMemo(() => {
    const q = query.trim();
    if (scope !== 'book' || !activeBook || q.length < 2) return [];
    const qNorm = stripGreekDiacritics(q);
    const qUpper = q.toUpperCase();
    const matches: {
      chapterKey: string;
      verseKey: string;
      gr: string;
      sp: string;
      matchedForm: string;
      matchedLemma: string;
      matchedMorph: string;
      matchedStrongs: string;
      verseText: string;
      glossDisplay: string;
    }[] = [];

    for (const ch of activeBook.chapters) {
      for (const vs of ch.vs) {
        for (const w of vs.w) {
          let isHit = false;
          if (bookSearchMode === 'lemma') {
            isHit =
              stripGreekDiacritics(w.l).includes(qNorm) ||
              w.t.toLowerCase().includes(q.toLowerCase());
          } else if (bookSearchMode === 'form') {
            isHit =
              stripGreekDiacritics(w.f).includes(qNorm) ||
              (w.b ? w.b.toUpperCase().includes(qUpper) : false) ||
              w.t.toLowerCase().includes(q.toLowerCase());
          } else {
            isHit = w.m.toUpperCase().includes(qUpper);
          }

          if (isHit) {
            const strongs =
              w.s ||
              tbesgAll?.lemmaToStrongs[w.l] ||
              tbesgAll?.looseToStrongs[stripGreekDiacritics(w.l)] ||
              '';
            const cleanS = strongs.replace(/[A-Za-z]+$/, '');
            const tb = strongs
              ? tbesgAll?.byStrongs[strongs] || tbesgAll?.byStrongs[cleanS]
              : undefined;
            matches.push({
              chapterKey: ch.c,
              verseKey: vs.v,
              gr: vs.gr,
              sp: vs.sp,
              matchedForm: w.f,
              matchedLemma: w.l,
              matchedMorph: w.m,
              matchedStrongs: strongs || 'sin dato',
              verseText: vs.w.map((x) => x.f).join(' '),
              glossDisplay: w.g || (tb ? `TBESG: ${tb.gl}` : 'sin dato'),
            });
            break;
          }
        }
        if (matches.length >= 60) break;
      }
      if (matches.length >= 60) break;
    }
    return matches;
  }, [scope, activeBook, tbesgAll, query, bookSearchMode]);

  const quickExamples =
    scope === 'global'
      ? ['πνεῦμα', 'δικαιοσύνη', 'διαθήκη', 'χριστός', 'G3056']
      : bookSearchMode === 'lemma'
        ? ['πνεῦμα', 'γίγνομαι', 'λόγος', 'κύριος']
        : bookSearchMode === 'form'
          ? ['ἐποίησεν', 'ἐγένετο', 'E)POI/HSEN', 'λόγος']
          : ['AMI3S', 'V-AAI-3S', 'N3', 'A1B'];

  const handleDrillDownBook = (bookId: string, lemma: string) => {
    onSelectBook(bookId);
    setQuery(lemma);
    setBookSearchMode('lemma');
    setScope('book');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Búsqueda y concordancia bíblica completa
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Consulta los {lemmaIndex?.length.toLocaleString('es-ES') ?? '16.056'} lemas de toda la
              Biblia griega (59 libros LXX + 27 NT) o busca versículo a versículo en cualquier libro.
            </p>
          </div>

          {/* Scope switcher */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                scope === 'global'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" />
              Toda la Biblia (86)
            </button>
            <button
              type="button"
              onClick={() => setScope('book')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors ${
                scope === 'book'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              En un libro
            </button>
          </div>
        </div>

        {/* Book selector & submode when searching inside a book */}
        {scope === 'book' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="search-book-select" className="text-xs font-medium text-slate-500">
                Libro activo:
              </label>
              <select
                id="search-book-select"
                value={activeBookId}
                onChange={(e) => onSelectBook(e.target.value)}
                className="min-h-[40px] max-w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {catalog.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.testament} · {b.nameEs}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['lemma', 'form', 'morph'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setBookSearchMode(m)}
                  className={`min-h-[34px] whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                    bookSearchMode === m
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {m === 'lemma' ? 'Por lema' : m === 'form' ? 'Por forma' : 'Código morf.'}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              scope === 'global'
                ? 'Busca por lema griego (con o sin tildes) o Strong (ej. πνεῦμα, λόγος, G3056)…'
                : bookSearchMode === 'lemma'
                  ? 'Ej.: πνεῦμα, πνευμα, pneuma, λόγος…'
                  : bookSearchMode === 'form'
                    ? 'Ej.: ἐπεφέρετο, γενηθήτω, E)POI/HSEN…'
                    : 'Ej.: AMI3S, V-AAI-3S, N3M, A1B…'
            }
            className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Ejemplos:</span>
          {quickExamples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setQuery(ex)}
              className="min-h-[32px] rounded-lg border border-slate-200 px-2.5 font-greek text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {ex}
            </button>
          ))}
        </div>
      </section>

      {/* Results: Global Concordance */}
      {scope === 'global' && (
        <>
          {!lemmaIndex ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Cargando concordancia global de 86 libros…
            </div>
          ) : query.trim().length < 2 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Introduce al menos 2 caracteres para buscar en los 16.056 lemas de toda la
              Septuaginta y el Nuevo Testamento.
            </div>
          ) : globalResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Sin coincidencias globales para «{query}».
            </div>
          ) : (
            <div className="space-y-3">
              <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                Mostrando {globalResults.length} lemas{globalResults.length === 50 ? ' (límite 50)' : ''} ordenados por frecuencia bíblica total
              </p>
              {globalResults.map(({ entry, glossEn, total }) => (
                <article
                  key={`${entry.l}-${entry.s}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
                        {entry.l}
                      </h3>
                      {entry.s && (
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {entry.s}
                        </span>
                      )}
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        TBESG: {glossEn}
                      </span>
                    </div>
                    <div className="tabular-nums text-xs text-slate-600 dark:text-slate-400">
                      Total: <strong>{total.toLocaleString('es-ES')}</strong> (LXX {entry.lxx} · NT{' '}
                      {entry.nt})
                    </div>
                  </div>

                  {entry.books.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Ver versículos en:
                      </span>
                      {entry.books.map((bId) => {
                        const meta = bookMetaMap.get(bId);
                        return (
                          <button
                            key={bId}
                            type="button"
                            onClick={() => handleDrillDownBook(bId, entry.l)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
                          >
                            {meta?.nameEs ?? bId}
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Results: Inside Active Book */}
      {scope === 'book' && (
        <>
          {!activeBook ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Cargando texto de {bookMetaMap.get(activeBookId)?.nameEs ?? activeBookId}…
            </div>
          ) : query.trim().length < 2 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Introduce al menos 2 caracteres para buscar dentro de {activeBook.nameEs}.
            </div>
          ) : bookResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Sin coincidencias en {activeBook.nameEs} para «{query}».
            </div>
          ) : (
            <div className="space-y-3">
              <p className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                Mostrando {bookResults.length} versículos
                {bookResults.length === 60 ? ' (límite 60)' : ''} en {activeBook.nameEs}
              </p>
              {bookResults.map((r) => (
                <article
                  key={`${r.chapterKey}:${r.verseKey}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 text-xs">
                      <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        {activeBook.nameEs} {r.gr}
                        {r.sp && r.sp !== r.gr ? ` (${r.sp})` : ''}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="font-greek font-semibold text-blue-700 dark:text-blue-400">
                        {r.matchedForm}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="font-greek text-slate-600 dark:text-slate-300">
                        lema {r.matchedLemma}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {r.matchedMorph}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToBookVerse(activeBook.id, r.chapterKey, r.verseKey)}
                      className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Abrir versículo
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 font-greek text-base leading-relaxed text-slate-800 dark:text-slate-200">
                    {r.verseText}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {decodeCcatMorphToSpanish(r.matchedMorph)} · {r.glossDisplay}
                  </p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
