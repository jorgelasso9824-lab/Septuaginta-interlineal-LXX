import { useEffect, useState } from 'react';
import {
  X,
  BookOpen,
  GitBranch,
  Layers,
  ArrowUpRight,
  AlertTriangle,
  GraduationCap,
} from 'lucide-react';
import type { TflsjShard, WordData } from '../types/lxx';
import { buildPedagogicalGuide } from '../utils/ccatParser';

const tflsjShardCache = new Map<number, TflsjShard>();

interface WordDetailPanelProps {
  word: WordData | null;
  verseRefDisplay?: string;
  activeBookName?: string;
  onClose: () => void;
  onJumpToRef?: (refString: string) => void;
  onOpenLearnModule?: (moduleNum: number) => void;
  isDesktopSidebar?: boolean;
}

export function WordDetailPanel({
  word,
  verseRefDisplay,
  activeBookName,
  onClose,
  onJumpToRef,
  onOpenLearnModule,
  isDesktopSidebar = false,
}: WordDetailPanelProps) {
  const [lexTab, setLexTab] = useState<'tbesg' | 'tflsj'>('tbesg');
  const [resolvedTflsj, setResolvedTflsj] = useState<{ key: string; text: string } | null>(null);

  useEffect(() => {
    if (!word) return;
    if (!word.lexiconTFLSJ.entry.startsWith('Cargando')) {
      setResolvedTflsj({ key: word.id, text: word.lexiconTFLSJ.entry });
      return;
    }

    const match = word.strongsId.match(/^G0*(\d+)/i);
    if (!match) {
      setResolvedTflsj({
        key: word.id,
        text: 'sin dato en TFLSJ (código Strong no disponible para este lema)',
      });
      return;
    }

    const num = Number(match[1]);
    const shardId = num % 20;
    const cleanStrongs = `G${String(num).padStart(4, '0')}`;
    const exactId = word.strongsId;
    const targetWordId = word.id;

    const lookupInShard = (shard: TflsjShard) => {
      const hit = shard[exactId] || shard[cleanStrongs];
      if (hit) {
        return `${hit.g ? `${hit.g} — ` : ''}${hit.gl ? `[${hit.gl}]\n\n` : ''}${hit.d}`;
      }
      return `sin dato en TFLSJ para ${exactId}`;
    };

    const cached = tflsjShardCache.get(shardId);
    if (cached) {
      setResolvedTflsj({ key: targetWordId, text: lookupInShard(cached) });
      return;
    }

    let cancelled = false;
    fetch(`/data/tflsj/shard_${shardId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Error al cargar TFLSJ');
        return res.json() as Promise<TflsjShard>;
      })
      .then((shard) => {
        tflsjShardCache.set(shardId, shard);
        if (!cancelled) {
          setResolvedTflsj({ key: targetWordId, text: lookupInShard(shard) });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedTflsj({ key: targetWordId, text: 'sin dato (error de carga TFLSJ)' });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [word]);

  if (!word) {
    if (!isDesktopSidebar) return null;
    return (
      <aside className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Inspector filológico
        </p>
        <h2 className="mt-2 font-greek text-xl font-bold text-slate-900 dark:text-slate-100">
          Toca cualquier palabra griega
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Aquí verás el lema reconstruido, la guía paso a paso para principiantes, el análisis
          morfológico, el léxico de STEPBible (TBESG y TFLSJ completo), otras apariciones en el
          libro y las variantes textuales registradas.
        </p>
      </aside>
    );
  }

  const guide = buildPedagogicalGuide(word);
  const tflsjDisplayText =
    resolvedTflsj && resolvedTflsj.key === word.id
      ? resolvedTflsj.text
      : word.lexiconTFLSJ.entry;

  const content = (
    <div className="space-y-6">
      {/* Header block */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {verseRefDisplay && <span className="tabular-nums">{verseRefDisplay}</span>}
            {verseRefDisplay && <span aria-hidden="true">·</span>}
            <span className="tabular-nums">Palabra {word.position}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{word.strongsId}</span>
            {word.editionTag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{word.editionTag}</span>
              </>
            )}
          </div>
          <h2 className="mt-1.5 font-greek text-3xl font-bold tracking-normal text-slate-900 dark:text-slate-50">
            {word.greekForm}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            <span className="italic">{word.transliteration}</span>
            <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {word.corpusSource === 'NT' ? 'TAGNT Unicode' : `Beta: ${word.betaCode}`}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de análisis"
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Lemma, Gloss & Prefix Reconstruction */}
      <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-800/60">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Lema</p>
          <p className="mt-1 font-greek text-xl font-bold text-slate-900 dark:text-slate-100">
            {word.lemma}
          </p>
          {word.prefixReconstructed && word.ccatPrefix && (
            <p className="mt-1 text-xs text-blue-800 dark:text-blue-300">
              Prefijo reconstruido desde CCAT: {word.ccatPrefix} + {word.ccatRoot}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Glosa literal (español)
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
            {word.glossEs}
          </p>
        </div>
      </div>

      {/* Loaded Term Neutrality Warning */}
      {word.isLoadedTerm && word.loadedTermNote && (
        <div className="rounded-xl border border-amber-300/80 bg-amber-50/70 p-4 dark:border-amber-700/60 dark:bg-amber-950/30">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                Control de neutralidad léxica
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/90 dark:text-amber-100/90">
                {word.loadedTermNote}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Beginner Step-by-Step Guide */}
      <section className="space-y-2.5 rounded-xl border border-blue-200/80 bg-blue-50/40 p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-blue-200">
            <GraduationCap className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <h3>Guía para principiantes</h3>
          </div>
          <span className="text-[11px] font-medium text-blue-800 dark:text-blue-300">
            {guide.posCategory}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          {guide.roleExplanation}
        </p>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {guide.structureTip}
        </p>
        {onOpenLearnModule && (
          <button
            type="button"
            onClick={() => onOpenLearnModule(guide.recommendedModule)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-blue-400"
          >
            Estudiar este tema en Aprender (Módulo {guide.recommendedModule})
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </section>

      {/* Morphology & Decomposition */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Layers className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          <h3>Morfología y descomposición</h3>
        </div>
        <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {word.corpusSource === 'NT' ? 'Código TAGNT' : 'Código CCAT'}
            </span>
            <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
              {word.morphCode}
            </span>
          </div>
          <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Análisis gramatical</p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
              {word.morphAnalysisEs}
            </p>
          </div>
          <div className="border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Descomposición (prefijo + raíz + análisis)
            </p>
            <p className="mt-0.5 font-greek text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {word.decomposition}
            </p>
          </div>
        </div>
      </section>

      {/* Lexicon STEPBible TBESG & TFLSJ */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <h3>Léxico STEPBible</h3>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setLexTab('tbesg')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                lexTab === 'tbesg'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              TBESG (breve)
            </button>
            <button
              type="button"
              onClick={() => setLexTab('tflsj')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                lexTab === 'tflsj'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              TFLSJ (LSJ)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          {lexTab === 'tbesg' ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Glosa base TBESG:{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {word.lexiconTBESG.briefEnglishGloss}
                </span>
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {word.lexiconTBESG.entry}
              </pre>
            </div>
          ) : (
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {tflsjDisplayText}
            </pre>
          )}
        </div>
      </section>

      {/* Other occurrences in book */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Otros usos en {activeBookName || 'este libro'}
          </h3>
          <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {word.otherLxxUses.totalInGenesis} apariciones
          </span>
        </div>

        {word.otherLxxUses.sampleRefs.length > 0 ? (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {word.otherLxxUses.sampleRefs.map((occ) => (
              <li key={occ.ref} className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {occ.ref}
                  </span>
                  {onJumpToRef && (
                    <button
                      type="button"
                      onClick={() => onJumpToRef(occ.ref)}
                      className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      Ir al versículo
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-1 font-greek text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {occ.context}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            sin dato en la muestra cargada
          </p>
        )}
      </section>

      {/* Manuscript Variants */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <GitBranch className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          <h3>
            {word.corpusSource === 'NT'
              ? 'Variantes y ediciones críticas (TAGNT)'
              : 'Variantes de manuscritos (CCAT lxxvar)'}
          </h3>
        </div>

        {word.variants && word.variants.length > 0 ? (
          <div className="space-y-3">
            {word.variants.map((vBlock, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Texto base
                  </p>
                  <p className="mt-0.5 font-greek text-base font-bold text-slate-900 dark:text-slate-100">
                    {vBlock.baseReading}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {vBlock.baseWitnesses}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {vBlock.readings.map((r, rIdx) => (
                    <div
                      key={rIdx}
                      className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-greek text-sm font-bold text-slate-900 dark:text-slate-100">
                          {r.readingGreek}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {r.variantType}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-medium">Testigos:</span> {r.witnesses}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Clasificación: {r.classification}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {r.effectOnMeaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {word.variantStatus}
          </p>
        )}
      </section>
    </div>
  );

  if (isDesktopSidebar) {
    return (
      <aside className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        {content}
      </aside>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Análisis de ${word.greekForm}`}
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative z-10 max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white px-5 pb-8 pt-3 shadow-2xl dark:bg-slate-900">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
        {content}
      </div>
    </div>
  );
}
