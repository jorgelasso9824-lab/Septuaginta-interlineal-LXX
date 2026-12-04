import { useState, type ChangeEvent } from 'react';
import { Copy, Check, Download, Shuffle, Upload, ArrowUpRight } from 'lucide-react';
import type { BatchData, BookCorpus, RandomVerseSample } from '../types/lxx';
import { parseUploadedMlxxPreview, type ParsedMlxxVersePreview } from '../utils/ccatParser';

interface VerificationViewProps {
  batch: BatchData;
  initialRandom20: RandomVerseSample[];
  activeBook: BookCorpus | null;
  onJumpToBookVerse: (bookId: string, chapterKey: string, verseKey: string) => void;
}

interface SampleMeta {
  bookId: string;
  chapterKey: string;
  verseKey: string;
  sample: RandomVerseSample;
}

export function VerificationView({
  batch,
  initialRandom20,
  activeBook,
  onJumpToBookVerse,
}: VerificationViewProps) {
  const [copiedJson, setCopiedJson] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const [samples, setSamples] = useState<SampleMeta[]>(() =>
    initialRandom20.map((s) => {
      const m = s.refGreek.match(/Gn\s+(\d+):(\d+)/);
      return {
        bookId: 'lxx_gen',
        chapterKey: m ? m[1] : '1',
        verseKey: m ? m[2] : '1',
        sample: s,
      };
    }),
  );
  const [sampleSourceName, setSampleSourceName] = useState('Génesis (CCAT lxxmorph)');
  const [uploadedPreview, setUploadedPreview] = useState<ParsedMlxxVersePreview[] | null>(null);
  const [uploadedName, setUploadedName] = useState<string>('');

  const batchJsonString = JSON.stringify(batch, null, 2);

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(batchJsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResample20 = () => {
    if (!activeBook) return;
    const pool: { cIdx: number; vIdx: number; c: string; vs: (typeof activeBook.chapters)[0]['vs'][0] }[] = [];
    activeBook.chapters.forEach((ch, cIdx) => {
      ch.vs.forEach((vs, vIdx) => {
        if (activeBook.id === 'lxx_gen' && ch.c === '1' && ['1', '2', '3', '4', '5'].includes(vs.v)) {
          return;
        }
        pool.push({ cIdx, vIdx, c: ch.c, vs });
      });
    });

    const picked: typeof pool = [];
    const used = new Set<number>();
    while (picked.length < 20 && used.size < pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      if (!used.has(idx)) {
        used.add(idx);
        picked.push(pool[idx]);
      }
    }
    picked.sort((a, b) => a.cIdx - b.cIdx || a.vIdx - b.vIdx);

    setSampleSourceName(`${activeBook.nameEs} (${activeBook.source})`);
    setSamples(
      picked.map(({ c, vs }) => ({
        bookId: activeBook.id,
        chapterKey: c,
        verseKey: vs.v,
        sample: {
          refGreek: `${activeBook.nameEs} ${vs.gr}`,
          refSpanish: `${activeBook.nameEs} ${vs.sp}`,
          tvtmsNote: vs.tv,
          greekText: vs.w.map((w) => w.f).join(' '),
          wordCount: vs.w.length,
          words: vs.w.map((w) => ({
            form: w.f,
            beta: w.b ?? '',
            translit: w.t,
            lemma: w.l,
            ccatRoot: w.r ?? w.l,
            ccatPrefix: w.p ?? '',
            prefixReconstructed: Boolean(w.p),
            morph: w.m,
          })),
        },
      })),
    );
  };

  const handleMlxxUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setUploadedName(file.name);
    setUploadedPreview(parseUploadedMlxxPreview(text, 25));
  };

  return (
    <div className="space-y-6">
      {/* 1. Structured JSON for Batch 1 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Datos estructurados (JSON) · Tanda 1: Génesis 1:1–5
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {batch.status} · {batch.totalWords} palabras analizadas desde fuentes verificadas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {copiedJson ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copiedJson ? 'Copiado' : 'Copiar JSON'}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadJson('genesis_1_1_5.json', batchJsonString)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Download className="h-4 w-4" />
              Descargar JSON
            </button>
          </div>
        </div>

        <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
          {batch.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowRawJson((v) => !v)}
            className="min-h-[38px] text-xs font-semibold text-blue-700 underline underline-offset-2 dark:text-blue-400"
          >
            {showRawJson ? 'Ocultar vista previa JSON' : 'Mostrar vista previa JSON completa'}
          </button>
          {showRawJson && (
            <pre className="mt-3 max-h-96 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {batchJsonString}
            </pre>
          )}
        </div>
      </section>

      {/* 2. Discrepancies with CCAT */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
          Discrepancias entre análisis filológico y CCAT (Tanda 1)
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Diferencias documentadas al contrastar 01.Gen.1.mlxx con la sintaxis griega, TBESG y
          TFLSJ. El texto griego original no se ha alterado; los casos dudosos llevan marca [?].
        </p>

        <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {batch.ccatDiscrepancies.map((d) => (
            <div key={d.id} className="p-4 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {d.ref}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="font-greek text-base font-bold text-blue-700 dark:text-blue-400">
                    {d.form}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  CCAT: {d.ccatCode}
                </span>
              </div>
              <p className="mt-1.5 font-medium text-slate-800 dark:text-slate-200">
                Análisis: {d.philologicalAnalysis}
              </p>
              <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                {d.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Random 20-verse sample for human review */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Muestra aleatoria de 20 versículos para revisión humana
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Fuente actual de muestra: {sampleSourceName}. Pulsa «Nueva muestra» para sortear 20
              versículos del libro abierto en el lector ({activeBook?.nameEs ?? 'Génesis'}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResample20}
              disabled={!activeBook}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Shuffle className="h-4 w-4" />
              Nueva muestra ({activeBook?.nameEs ?? 'libro'})
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownloadJson(
                  'muestra_20_versiculos.json',
                  JSON.stringify(
                    samples.map((s) => s.sample),
                    null,
                    2,
                  ),
                )
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Exportar muestra
            </button>
          </div>
        </div>

        <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {samples.map(({ bookId, chapterKey, verseKey, sample }, idx) => (
            <div key={`${sample.refGreek}-${idx}`} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 text-xs">
                  <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">
                    {idx + 1}. {sample.refGreek}
                    {sample.refSpanish && sample.refSpanish !== sample.refGreek
                      ? ` (${sample.refSpanish})`
                      : ''}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {sample.wordCount} palabras
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToBookVerse(bookId, chapterKey, verseKey)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
                >
                  Inspeccionar
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 font-greek text-base leading-relaxed text-slate-900 dark:text-slate-100">
                {sample.greekText}
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {sample.words
                  .slice(0, 8)
                  .map((w) => `${w.form}[${w.morph}]`)
                  .join(' · ')}
                {sample.words.length > 8 ? ' …' : ''}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Local .mlxx CCAT File Uploader */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Cargar archivo CCAT lxxmorph adicional (.mlxx)
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Si deseas inspeccionar un archivo .mlxx propio sin modificar el corpus integrado,
              cárgalo aquí para convertir su Beta Code a Unicode politónico al instante.
            </p>
          </div>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
            <Upload className="h-4 w-4" />
            <span>Seleccionar .mlxx</span>
            <input type="file" accept=".mlxx,.txt" onChange={handleMlxxUpload} className="sr-only" />
          </label>
        </div>

        {uploadedPreview && (
          <div className="mt-4 space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Vista previa de «{uploadedName}» (primeros {uploadedPreview.length} versículos)
            </p>
            <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {uploadedPreview.map((v) => (
                <div key={v.ref} className="border-t border-slate-100 pt-2 dark:border-slate-800">
                  <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                    {v.ref}
                  </span>
                  <p className="mt-0.5 font-greek text-sm text-slate-900 dark:text-slate-100">
                    {v.greekText}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
