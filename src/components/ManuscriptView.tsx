import { useState, type ChangeEvent, type MouseEvent } from 'react';
import { ImagePlus, Trash2, Link2 } from 'lucide-react';
import type { VerseData, WordData } from '../types/lxx';
import { stripGreekDiacritics } from '../utils/ccatParser';

interface ManuscriptViewProps {
  verses: VerseData[];
  selectedWordId: string | null;
  onSelectWord: (word: WordData, verseRef: string) => void;
}

interface ImageHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  wordId: string;
  greekForm: string;
  verseRef: string;
}

function toUncialToken(word: WordData, useNominaSacra: boolean): { text: string; isNomenSacrum: boolean } {
  if (useNominaSacra) {
    if (word.greekForm === 'θεὸς' || word.greekForm === 'θεός') {
      return { text: 'ΘΣ', isNomenSacrum: true };
    }
    if (word.greekForm === 'θεοῦ') {
      return { text: 'ΘΥ', isNomenSacrum: true };
    }
    if (word.greekForm === 'πνεῦμα') {
      return { text: 'ΠΝΑ', isNomenSacrum: true };
    }
    if (word.greekForm === 'οὐρανὸν') {
      return { text: 'ΟΥΝΟΝ', isNomenSacrum: true };
    }
  }
  const plain = stripGreekDiacritics(word.greekForm)
    .replace(/ς/g, 'C')
    .replace(/σ/g, 'C')
    .toUpperCase();
  return { text: plain, isNomenSacrum: false };
}

export function ManuscriptView({
  verses,
  selectedWordId,
  onSelectWord,
}: ManuscriptViewProps) {
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [hotspots, setHotspots] = useState<ImageHotspot[]>([]);
  const [linkingWordId, setLinkingWordId] = useState<string>('');
  const [scriptioContinua, setScriptioContinua] = useState(true);
  const [nominaSacra, setNominaSacra] = useState(true);

  const allWords = verses.flatMap((v) =>
    v.words.map((w) => ({ word: w, verseRef: v.refDisplay })),
  );

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedImageUrl) {
      URL.revokeObjectURL(uploadedImageUrl);
    }
    const url = URL.createObjectURL(file);
    setUploadedImageUrl(url);
    setUploadedFileName(file.name);
    setHotspots([]);
  };

  const handleClearImage = () => {
    if (uploadedImageUrl) {
      URL.revokeObjectURL(uploadedImageUrl);
    }
    setUploadedImageUrl(null);
    setUploadedFileName('');
    setHotspots([]);
  };

  const handleImageClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!linkingWordId) return;
    const target = allWords.find((item) => item.word.id === linkingWordId);
    if (!target) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    setHotspots((prev) => [
      ...prev.filter((h) => h.wordId !== linkingWordId),
      {
        id: `hs-${linkingWordId}`,
        xPercent,
        yPercent,
        wordId: linkingWordId,
        greekForm: target.word.greekForm,
        verseRef: target.verseRef,
      },
    ]);
    setLinkingWordId('');
  };

  return (
    <div className="space-y-6">
      {/* Reserved Manuscript Photo Slot (License-Respecting) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Vista fotografía / facsímil de manuscrito
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Tipo de imagen: sin especificar · Espacio reservado hasta cargar una fotografía con
              licencia de uso verificada (p. ej. P. Amherst 3 / 912 o Codex Alexandrinus).
            </p>
          </div>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-blue-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800">
            <ImagePlus className="h-4 w-4" />
            <span>Cargar imagen con licencia</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
        </div>

        {!uploadedImageUrl ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Espacio reservado para fotografía de manuscrito
            </p>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              No se ha incluido ninguna imagen externa sin licencia verificada. Cuando cargues una
              fotografía de papiro o códice, podrás tocar sobre la imagen para enlazar cada palabra
              manuscrita con su entrada en la interlineal.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <Link2 className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Enlazar palabra sobre «{uploadedFileName}»:
                </span>
                <select
                  value={linkingWordId}
                  onChange={(e) => setLinkingWordId(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-greek text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">Selecciona palabra para marcar en la foto…</option>
                  {allWords.map(({ word, verseRef }) => (
                    <option key={word.id} value={word.id}>
                      {verseRef} · {word.greekForm} ({word.glossEs})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleClearImage}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Quitar imagen
              </button>
            </div>

            {linkingWordId && (
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Toca el punto exacto de la fotografía donde aparece la palabra seleccionada para fijar
                el enlace interactivo.
              </p>
            )}

            <div
              onClick={handleImageClick}
              className={`relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 ${
                linkingWordId ? 'cursor-crosshair' : ''
              }`}
            >
              <img
                src={uploadedImageUrl}
                alt="Facsímil de manuscrito cargado por el usuario"
                referrerPolicy="no-referrer"
                className="max-h-[540px] w-full object-contain bg-slate-950/5"
              />
              {hotspots.map((hs) => {
                const match = allWords.find((w) => w.word.id === hs.wordId);
                const isSelected = selectedWordId === hs.wordId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    style={{ left: `${hs.xPercent}%`, top: `${hs.yPercent}%` }}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      if (match) onSelectWord(match.word, match.verseRef);
                    }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute min-h-[36px] rounded-lg border px-2 py-1 font-greek text-sm font-bold shadow-md transition-transform hover:scale-105 ${
                      isSelected
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-white/90 bg-slate-900/85 text-white'
                    }`}
                  >
                    {hs.greekForm}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Interactive Diplomatic Uncial Transcription (Scriptio Continua + Nomina Sacra) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Esquema diplomático uncial interactivo (Gn 1:1–5)
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Representación tipográfica de lectura continua en mayúsculas lunares (C = sigma lunar)
              y convención de nomina sacra con supralínea. Toca cualquier palabra para abrir su
              análisis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScriptioContinua((v) => !v)}
              aria-pressed={scriptioContinua}
              className={`min-h-[38px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                scriptioContinua
                  ? 'border-blue-700/30 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              Scriptio continua
            </button>
            <button
              type="button"
              onClick={() => setNominaSacra((v) => !v)}
              aria-pressed={nominaSacra}
              className={`min-h-[38px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                nominaSacra
                  ? 'border-blue-700/30 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              Nomina sacra (ΘΣ, ΠΝΑ)
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-950">
          <div
            className={`flex flex-wrap items-baseline font-greek text-lg tracking-wider sm:text-xl ${
              scriptioContinua ? 'gap-x-0.5 gap-y-2' : 'gap-x-3 gap-y-2.5'
            }`}
          >
            {allWords.map(({ word, verseRef }) => {
              const { text, isNomenSacrum } = toUncialToken(word, nominaSacra);
              const isSelected = selectedWordId === word.id;
              return (
                <button
                  key={word.id}
                  type="button"
                  onClick={() => onSelectWord(word, verseRef)}
                  title={`${verseRef}: ${word.greekForm} (${word.glossEs})`}
                  className={`min-h-[40px] rounded px-1 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-900 hover:bg-blue-100/80 dark:text-slate-100 dark:hover:bg-blue-900/50'
                  } ${isNomenSacrum ? 'overline decoration-1' : ''}`}
                >
                  {text}
                </button>
              );
            })}
          </div>
        </div>

        {/* Verified Witness Summary from 01Gen-Wevers-Intro.html */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Papiro 912 (P. Amherst 3 · s. III–IV)
            </p>
            <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
              Testimonio más antiguo de Gn 1:1–5 en el verso del fragmento (conserva dos versiones:
              LXX = 912¹ y Áquila = 912²). En Gn 1:5, 912¹ omite 12 palabras por homoioteleuton.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-800">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Grandes unciales (A, B, S · ss. IV–V)
            </p>
            <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
              Según 01Gen-Wevers-Intro: B (Vaticano, s. IV) inicia en Gn 46:28 (Gn 1–46 es suplemento
              del s. XV, Bˢ); S (Sinaítico, s. IV) solo conserva Gn 23:19–24:4; A (Alejandrino, s.
              V) tiene restauradas por mano posterior las 4 primeras líneas de p.1a.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
