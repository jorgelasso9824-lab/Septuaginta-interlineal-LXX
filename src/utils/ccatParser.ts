import type {
  BookCorpus,
  CompactWord,
  TbesgAll,
  VariantBlock,
  WordData,
} from '../types/lxx';

const POS_MAP: Record<string, string> = {
  N: 'Sustantivo',
  A: 'Adjetivo',
  RA: 'Artículo determinado',
  RD: 'Pronombre demostrativo',
  RI: 'Pronombre interrogativo/indefinido',
  RP: 'Pronombre personal/posesivo',
  RR: 'Pronombre relativo',
  RX: 'Pronombre relativo indefinido (ὅστις)',
  C: 'Conjunción',
  X: 'Partícula',
  I: 'Interjección',
  M: 'Numeral indeclinable',
  P: 'Preposición',
  D: 'Adverbio',
  V: 'Verbo',
  // STEPBible TAGNT codes
  CONJ: 'Conjunción',
  PREP: 'Preposición',
  ADV: 'Adverbio',
  PRT: 'Partícula',
  INJ: 'Interjección',
  HEB: 'Palabra hebrea/aramea transliterada',
  ARAM: 'Palabra aramea transliterada',
  COND: 'Partícula condicional',
};

const CASE_MAP: Record<string, string> = {
  N: 'nominativo',
  G: 'genitivo',
  D: 'dativo',
  A: 'acusativo',
  V: 'vocativo',
};

const NUM_MAP: Record<string, string> = {
  S: 'singular',
  D: 'dual',
  P: 'plural',
};

const GEN_MAP: Record<string, string> = {
  M: 'masculino',
  F: 'femenino',
  N: 'neutro',
};

const TENSE_MAP: Record<string, string> = {
  P: 'presente',
  I: 'imperfecto',
  F: 'futuro',
  A: 'aoristo',
  X: 'perfecto',
  Y: 'pluscuamperfecto',
  R: 'perfecto',
  L: 'pluscuamperfecto',
};

const VOICE_MAP: Record<string, string> = {
  A: 'voz activa',
  M: 'voz media (o media/pasiva en formas ambiguas)',
  P: 'voz pasiva',
  D: 'voz deponente (media/pasiva en forma, activa en sentido)',
  E: 'voz media o pasiva (forma idéntica)',
  O: 'deponente pasivo',
  N: 'deponente medio/pasivo',
};

const MOOD_MAP: Record<string, string> = {
  I: 'indicativo',
  D: 'imperativo',
  M: 'imperativo',
  S: 'subjuntivo',
  O: 'optativo',
  N: 'infinitivo',
  P: 'participio',
};

const VERB_STEM_NOTES: Record<string, string> = {
  V2: 'verbo contracto en -έω',
  V3: 'verbo contracto en -άω',
  V4: 'verbo contracto en -όω',
  VB: 'aoristo 2.º',
  VZ: 'aoristo 2.º irregular',
  V9: 'verbo εἰμί / εἶμι',
  V5: 'verbo en -μι',
  V6: 'verbo en -μι (tema en -α)',
  V7: 'verbo en -μι (tema en -ε)',
  V8: 'verbo en -μι (tema en -ο)',
};

function decodeTagntMorph(raw: string): string {
  const clean = raw.trim();
  if (POS_MAP[clean]) return POS_MAP[clean];

  const segments = clean.split('-');
  const pos = segments[0];
  const rest = segments[1] ?? '';
  const extra = segments[2] ?? '';

  const tagntPos: Record<string, string> = {
    N: 'Sustantivo',
    A: 'Adjetivo',
    T: 'Artículo determinado',
    P: 'Pronombre personal',
    R: 'Pronombre relativo',
    D: 'Pronombre demostrativo',
    C: 'Pronombre recíproco',
    K: 'Pronombre correlativo',
    I: 'Pronombre interrogativo',
    X: 'Pronombre indefinido',
    Q: 'Pronombre/adverbio correlativo',
    F: 'Pronombre reflexivo',
    S: 'Pronombre posesivo',
    V: 'Verbo',
  };

  if (pos === 'V' && rest) {
    // Handle 2AAI, PAI, etc.
    let idx = 0;
    let secondNote = '';
    if (rest[0] === '2') {
      secondNote = ' (2.º)';
      idx = 1;
    }
    const t = TENSE_MAP[rest[idx]] ?? rest[idx] ?? '';
    const v = VOICE_MAP[rest[idx + 1]] ?? rest[idx + 1] ?? '';
    const m = MOOD_MAP[rest[idx + 2]] ?? rest[idx + 2] ?? '';

    if (rest[idx + 2] === 'P' && extra.length >= 3) {
      const c = CASE_MAP[extra[0]] ?? extra[0];
      const n = NUM_MAP[extra[1]] ?? extra[1];
      const g = GEN_MAP[extra[2]] ?? extra[2];
      return `Verbo, participio ${t}${secondNote}, ${v}, ${c} ${n} ${g}`;
    }
    if (rest[idx + 2] === 'N') {
      return `Verbo, infinitivo ${t}${secondNote}, ${v}`;
    }
    if (extra.length >= 2) {
      const p = extra[0];
      const n = NUM_MAP[extra[1]] ?? extra[1];
      return `Verbo, ${t}${secondNote}, ${v}, ${m}, ${p}.ª persona ${n}`;
    }
    return `Verbo, ${t}${secondNote}, ${v}, ${m}`;
  }

  const label = tagntPos[pos];
  if (label && rest.length >= 3) {
    // Handle P-1NS / P-2DS etc.
    if (pos === 'P' && /[123]/.test(rest[0])) {
      const pers = rest[0];
      const c = CASE_MAP[rest[1]] ?? rest[1];
      const n = NUM_MAP[rest[2]] ?? rest[2];
      return `${label}, ${pers}.ª persona, ${c} ${n}`;
    }
    const c = CASE_MAP[rest[0]] ?? rest[0];
    const n = NUM_MAP[rest[1]] ?? rest[1];
    const g = GEN_MAP[rest[2]] ?? rest[2];
    const extraNote =
      extra === 'P'
        ? ' (nombre propio)'
        : extra === 'T'
          ? ' (título)'
          : extra === 'L'
            ? ' (lugar)'
            : extra === 'C'
              ? ' (comparativo)'
              : extra === 'S'
                ? ' (superlativo)'
                : '';
    return `${label}, ${c} ${n} ${g}${extraNote}`;
  }

  return clean;
}

export function decodeCcatMorphToSpanish(morphRaw: string): string {
  if (!morphRaw) return 'sin dato';
  const trimmed = morphRaw.trim();
  if (trimmed.includes('-') || POS_MAP[trimmed]) {
    return decodeTagntMorph(trimmed);
  }

  const parts = trimmed.split(/\s+/);
  const type = parts[0] || '';
  const parse = parts[1] || '';

  if (type.startsWith('R') && POS_MAP[type]) {
    const base = POS_MAP[type];
    if (parse.length >= 3) {
      const c = CASE_MAP[parse[0]] ?? parse[0];
      const n = NUM_MAP[parse[1]] ?? parse[1];
      const g = GEN_MAP[parse[2]] ?? parse[2];
      return `${base}, ${c} ${n} ${g}`;
    }
    return base;
  }

  if (POS_MAP[type]) {
    return POS_MAP[type];
  }

  if (type.startsWith('N')) {
    if (type === 'N') return 'Sustantivo propio indeclinable (transliterado)';
    const decl =
      type.startsWith('N1')
        ? '1.ª decl.'
        : type.startsWith('N2')
          ? '2.ª decl.'
          : type.startsWith('N3')
            ? '3.ª decl.'
            : '';
    if (parse.length >= 3) {
      const c = CASE_MAP[parse[0]] ?? parse[0];
      const n = NUM_MAP[parse[1]] ?? parse[1];
      const g = GEN_MAP[parse[2]] ?? parse[2];
      return `Sustantivo${decl ? ` (${decl})` : ''}, ${c} ${n} ${g}`;
    }
    return `Sustantivo${decl ? ` (${decl})` : ''}`;
  }

  if (type.startsWith('A')) {
    const twoTerm = type === 'A1B' ? ' (de 2 terminaciones)' : '';
    if (parse.length >= 3) {
      const c = CASE_MAP[parse[0]] ?? parse[0];
      const n = NUM_MAP[parse[1]] ?? parse[1];
      const g = GEN_MAP[parse[2]] ?? parse[2];
      const deg = parse[3] === 'C' ? ', comparativo' : parse[3] === 'S' ? ', superlativo' : '';
      return `Adjetivo${twoTerm}, ${c} ${n} ${g}${deg}`;
    }
    return `Adjetivo${twoTerm}`;
  }

  if (type.startsWith('V')) {
    const stemKey = type.slice(0, 2);
    const stemNote = VERB_STEM_NOTES[stemKey] ? ` (${VERB_STEM_NOTES[stemKey]})` : '';
    if (parse.length >= 3) {
      const t = TENSE_MAP[parse[0]] ?? parse[0];
      const v = VOICE_MAP[parse[1]] ?? parse[1];
      const m = MOOD_MAP[parse[2]] ?? parse[2];
      if (parse[2] === 'P' && parse.length >= 6) {
        const c = CASE_MAP[parse[3]] ?? parse[3];
        const n = NUM_MAP[parse[4]] ?? parse[4];
        const g = GEN_MAP[parse[5]] ?? parse[5];
        return `Verbo${stemNote}, participio ${t}, ${v}, ${c} ${n} ${g}`;
      }
      if (parse[2] === 'N') {
        return `Verbo${stemNote}, infinitivo ${t}, ${v}`;
      }
      if (parse.length >= 5) {
        const p = parse[3];
        const n = NUM_MAP[parse[4]] ?? parse[4];
        return `Verbo${stemNote}, ${t}, ${v}, ${m}, ${p}.ª persona ${n}`;
      }
      return `Verbo${stemNote}, ${t}, ${v}, ${m}`;
    }
    return `Verbo${stemNote}`;
  }

  return trimmed;
}

export function stripGreekDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export interface PedagogicalGuide {
  posCategory: 'Sustantivo / Artículo' | 'Verbo' | 'Adjetivo / Pronombre' | 'Conector / Invariable';
  roleExplanation: string;
  structureTip: string;
  recommendedModule: number;
}

export function buildPedagogicalGuide(word: WordData): PedagogicalGuide {
  const analysis = word.morphAnalysisEs.toLowerCase();
  const code = word.morphCode.toUpperCase();

  let roleExplanation =
    'Palabra invariable o conector que enlaza ideas o precisa circunstancias dentro de la cláusula.';
  let structureTip =
    'No cambia de terminación según caso o número; observa qué palabras van inmediatamente después.';
  let posCategory: PedagogicalGuide['posCategory'] = 'Conector / Invariable';
  let recommendedModule = 5;

  if (analysis.includes('verbo')) {
    posCategory = 'Verbo';
    recommendedModule = 4;
    if (analysis.includes('aoristo')) {
      roleExplanation =
        'Acción presentada de forma global o puntual (aoristo). En griego, el aoristo indica el evento completo sin detallar su duración interna.';
    } else if (analysis.includes('imperfecto')) {
      roleExplanation =
        'Acción pasada en curso, repetida o descriptiva (imperfecto). Pinta el trasfondo continuo de la escena.';
    } else if (analysis.includes('presente')) {
      roleExplanation =
        'Acción en desarrollo o habitual (aspecto imperfectivo). En participios o infinitivos expresa simultaneidad o proceso.';
    } else if (analysis.includes('perfecto')) {
      roleExplanation =
        'Acción pasada cuyo resultado permanece vigente en el presente (aspecto estativo).';
    } else if (analysis.includes('futuro')) {
      roleExplanation = 'Acción proyectada hacia adelante o expectativa en el tiempo.';
    }

    if (analysis.includes('participio')) {
      structureTip =
        'Un participio funciona como puente entre verbo y adjetivo: tiene tiempo/voz y a la vez caso/número/género para concordar con un sustantivo.';
    } else if (analysis.includes('infinitivo')) {
      structureTip =
        'El infinitivo expresa la acción verbal sin persona; si va precedido del artículo neutro (τὸ / ἐν τῷ), actúa como sustantivo verbal.';
    } else if (word.prefixReconstructed && word.ccatPrefix) {
      structureTip = `Verbo compuesto: une el preverbio «${word.ccatPrefix}» con la raíz «${word.ccatRoot}». Al conjugarse en pasado, el aumento (ἐ-) se coloca entre el prefijo y la raíz.`;
    } else {
      structureTip =
        'Observa el final del verbo para reconocer persona y número, y el inicio para detectar aumento (ἐ-/η-) o reduplicación.';
    }
  } else if (analysis.includes('sustantivo') || analysis.includes('artículo')) {
    posCategory = 'Sustantivo / Artículo';
    recommendedModule = 3;
    if (analysis.includes('nominativo')) {
      roleExplanation =
        'Caso nominativo: señala normalmente al sujeto que realiza la acción o al atributo tras verbos como «ser/estar» (εἰμί, γίγνομαι).';
    } else if (analysis.includes('genitivo')) {
      roleExplanation =
        'Caso genitivo: indica pertenencia, origen, relación («de...») o va regido por ciertas preposiciones de separación/lugar.';
    } else if (analysis.includes('dativo')) {
      roleExplanation =
        'Caso dativo: indica destinatario («a/para»), instrumento («con») o ubicación estática («en», p. ej. con ἐν).';
    } else if (analysis.includes('acusativo')) {
      roleExplanation =
        'Caso acusativo: señala el objeto directo que recibe la acción del verbo o dirección hacia un destino.';
    } else if (analysis.includes('vocativo')) {
      roleExplanation = 'Caso vocativo: sirve para llamar o dirigirse directamente a alguien.';
    }
    structureTip =
      'En griego la terminación (no el orden en la frase) te dice quién hace la acción y quién la recibe. El artículo (ὁ, ἡ, τό) siempre concuerda en caso, número y género.';
  } else if (analysis.includes('adjetivo') || analysis.includes('pronombre')) {
    posCategory = 'Adjetivo / Pronombre';
    recommendedModule = 3;
    roleExplanation =
      'Modifica o sustituye a un sustantivo concordando con él en caso, número y género.';
    structureTip =
      'Si empieza por ἀ- (alfa privativa, p. ej. ἀόρατος), suele significar negación («sin / no-»).';
  } else if (code.startsWith('P') || code === 'PREP') {
    roleExplanation =
      'Preposición: establece una relación espacial, temporal o lógica, y exige un caso específico (genitivo, dativo o acusativo) en la palabra que rige.';
    structureTip =
      'El mismo término preposicional puede cambiar de matiz según el caso que lleve detrás.';
  } else if (code === 'X' || code === 'PRT' || word.lemma === 'δέ') {
    roleExplanation =
      'Partícula o conector discursivo que organiza el hilo del relato (contraste, transición o énfasis).';
    structureTip =
      'Las partículas pospositivas como δέ o γάρ nunca aparecen como primera palabra de la frase, sino en segunda posición.';
  }

  return {
    posCategory,
    roleExplanation,
    structureTip,
    recommendedModule,
  };
}

const LOADED_LEMMAS = new Set([
  'ἐκκλησία',
  'πίστις',
  'βαπτίζω',
  'δικαιοσύνη',
  'λόγος',
  'πνεῦμα',
  'χριστός',
  'μεσσίας',
  'διαθήκη',
  'κύριος',
]);

export function compactWordToWordData(
  w: CompactWord,
  book: BookCorpus,
  chapterKey: string,
  verseKey: string,
  index: number,
  tbesgAll: TbesgAll | null,
): WordData {
  const morphAnalysisEs = decodeCcatMorphToSpanish(w.m);
  const strongsId =
    w.s ||
    tbesgAll?.lemmaToStrongs[w.l] ||
    tbesgAll?.looseToStrongs[stripGreekDiacritics(w.l)] ||
    'sin dato';

  // Lookup TBESG by exact strongs or stripped disambiguation suffix (e.g. G2424G -> G2424)
  const cleanStrongs = strongsId.replace(/[A-Za-z]+$/, '');
  const tbesgEntry =
    tbesgAll?.byStrongs[strongsId] ||
    tbesgAll?.byStrongs[cleanStrongs] ||
    (tbesgAll?.lemmaToStrongs[w.l] ? tbesgAll.byStrongs[tbesgAll.lemmaToStrongs[w.l]] : undefined);

  // Scan occurrences within the loaded book
  let totalInBook = 0;
  const sampleRefs: { ref: string; form: string; context: string }[] = [];
  for (const ch of book.chapters) {
    for (const vs of ch.vs) {
      let matched = false;
      for (const item of vs.w) {
        if (item.l === w.l) {
          totalInBook += 1;
          if (!matched && sampleRefs.length < 5) {
            matched = true;
            sampleRefs.push({
              ref: `${book.nameEs} ${vs.gr} (${vs.sp})`,
              form: item.f,
              context: vs.w.map((x) => x.f).join(' '),
            });
          }
        }
      }
    }
  }

  let variants: VariantBlock[] | null = null;
  if (book.testament === 'NT' && (w.var || (w.ed && w.ed !== 'NKO'))) {
    variants = [
      {
        baseReading: `${w.f} (${w.wit || 'ediciones principales'})`,
        baseWitnesses: `Testimonio TAGNT: ${w.ed || 'NKO'} · ${w.wit || 'sin dato'}`,
        readings: [
          {
            readingGreek: w.var || `Diferencia editorial (${w.ed})`,
            readingBeta: w.ed || 'TAGNT',
            witnesses: w.var ? 'Aparato de ediciones STEPBible TAGNT (NA28 / TR / Byz / WH)' : (w.wit || 'TAGNT'),
            classification: 'Ediciones críticas NT (NA28 / TR / Bizantino)',
            variantType: w.var ? 'variante registrada en TAGNT' : 'diferencia entre ediciones',
            effectOnMeaning: w.var
              ? `Registro literal de TAGNT: ${w.var}`
              : 'Solo presente en un subconjunto de ediciones críticas del NT.',
          },
        ],
      },
    ];
  }

  const isLoaded = LOADED_LEMMAS.has(w.l.toLowerCase()) || LOADED_LEMMAS.has(stripGreekDiacritics(w.l));

  return {
    id: `${book.id}:${chapterKey}:${verseKey}:${index + 1}`,
    position: index + 1,
    greekForm: w.f,
    betaCode: w.b ?? 'N/A (fuente Unicode TAGNT)',
    transliteration: w.t,
    lemma: w.l,
    ccatRoot: w.r ?? w.l,
    ccatPrefix: w.p ?? null,
    prefixReconstructed: Boolean(w.p),
    morphCode: w.m,
    morphAnalysisEs,
    decomposition: w.p
      ? `${w.p} (prefijo separado en CCAT) + ${w.r ?? w.l} (raíz)`
      : `Lema base: ${w.l} · análisis: ${morphAnalysisEs}`,
    glossEs: w.g ? w.g : tbesgEntry ? `[TBESG: ${tbesgEntry.gl}]` : 'sin dato',
    isLoadedTerm: isLoaded,
    loadedTermNote: isLoaded
      ? 'Término marcado para control de neutralidad léxica: revisa el rango completo de sentidos en TBESG y TFLSJ antes de fijar una lectura confesional.'
      : null,
    strongsId,
    lexiconTBESG: {
      entry: tbesgEntry?.d ?? 'sin dato',
      briefEnglishGloss: tbesgEntry?.gl ?? 'sin dato',
    },
    lexiconTFLSJ: {
      entry: 'Cargando entrada TFLSJ (LSJ completo)…',
    },
    otherLxxUses: {
      totalInGenesis: totalInBook,
      sampleRefs,
      corpusNote: `Ocurrencias verificadas dentro de ${book.nameEs} (${book.source}).`,
    },
    variants,
    variantStatus:
      book.testament === 'NT'
        ? 'sin variante textual significativa registrada en TAGNT para esta palabra'
        : 'variante no verificada en esta vista rápida (aparato Wevers detallado cargado en Tanda 1: Gn 1:1–5)',
    corpusSource: book.testament,
    editionTag: w.ed,
  };
}

// Beta Code -> Unicode converter for user-uploaded .mlxx files
const BETA_MAP: Record<string, string> = {
  A: 'α', B: 'β', G: 'γ', D: 'δ', E: 'ε',
  Z: 'ζ', H: 'η', Q: 'θ', I: 'ι', K: 'κ',
  L: 'λ', M: 'μ', N: 'ν', C: 'ξ', O: 'ο',
  P: 'π', R: 'ρ', S: 'σ', T: 'τ', U: 'υ',
  F: 'φ', X: 'χ', Y: 'ψ', W: 'ω',
};
const COMBINING: Record<string, string> = {
  ')': '\u0313',
  '(': '\u0314',
  '/': '\u0301',
  '\\': '\u0300',
  '=': '\u0342',
  '+': '\u0308',
  '|': '\u0345',
};

export function betaCodeToPolytonicUnicode(beta: string): string {
  if (!beta) return '';
  const out: string[] = [];
  let i = 0;
  while (i < beta.length) {
    const ch = beta[i];
    if (ch === '*') {
      i += 1;
      const before: string[] = [];
      while (i < beta.length && COMBINING[beta[i]]) {
        before.push(COMBINING[beta[i]]);
        i += 1;
      }
      if (i < beta.length && BETA_MAP[beta[i]]) {
        const upper = BETA_MAP[beta[i]].toUpperCase();
        i += 1;
        const after: string[] = [];
        while (i < beta.length && COMBINING[beta[i]]) {
          after.push(COMBINING[beta[i]]);
          i += 1;
        }
        out.push(upper + before.join('') + after.join(''));
      } else {
        out.push(before.join(''));
      }
    } else if (BETA_MAP[ch]) {
      const base = BETA_MAP[ch];
      i += 1;
      const diacs: string[] = [];
      while (i < beta.length && COMBINING[beta[i]]) {
        diacs.push(COMBINING[beta[i]]);
        i += 1;
      }
      out.push(base + diacs.join(''));
    } else if (ch === "'") {
      out.push('ʼ');
      i += 1;
    } else if (COMBINING[ch]) {
      out.push(COMBINING[ch]);
      i += 1;
    } else {
      out.push(ch);
      i += 1;
    }
  }
  return out
    .join('')
    .replace(/σ(?=$|[\s.,;·])/g, 'ς')
    .normalize('NFC');
}

export interface ParsedMlxxVersePreview {
  ref: string;
  greekText: string;
  words: { form: string; beta: string; morph: string; lemma: string; hasPrefix: boolean }[];
}

export function parseUploadedMlxxPreview(text: string, maxVerses = 25): ParsedMlxxVersePreview[] {
  const lines = text.split(/\r?\n/);
  const verses: ParsedMlxxVersePreview[] = [];
  let current: ParsedMlxxVersePreview | null = null;

  for (const raw of lines) {
    if (!raw.trim()) continue;
    if (/^[A-Za-z0-9/]+\s+\d+:\d+/.test(raw) || (raw.length < 25 && /^[A-Za-z0-9]/.test(raw))) {
      if (current) verses.push(current);
      if (verses.length >= maxVerses) break;
      current = { ref: raw.trim(), greekText: '', words: [] };
    } else if (current) {
      const formBeta = raw.slice(0, 25).trim();
      const morph = raw.slice(25, 36).trim();
      const rest = raw.slice(36).trim().split(/\s+/);
      const rootBeta = rest[0] ?? '';
      const prefBeta = rest.slice(1).join(' ');
      const formUni = betaCodeToPolytonicUnicode(formBeta);
      const rootUni = betaCodeToPolytonicUnicode(rootBeta.replace('+', ''));
      const prefUni = prefBeta ? betaCodeToPolytonicUnicode(prefBeta).toLowerCase() : '';
      current.words.push({
        form: formUni,
        beta: formBeta,
        morph,
        lemma: prefUni ? `${prefUni} + ${rootUni}` : rootUni,
        hasPrefix: Boolean(prefUni),
      });
    }
  }
  if (current && verses.length < maxVerses) {
    verses.push(current);
  }
  for (const v of verses) {
    v.greekText = v.words.map((w) => w.form).join(' ');
  }
  return verses;
}
