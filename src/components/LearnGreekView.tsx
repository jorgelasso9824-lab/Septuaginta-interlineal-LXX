import { useState } from 'react';
import {
  BookOpen,
  Layers,
  Compass,
  Activity,
  GitMerge,
  CheckCircle2,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';

interface LearnGreekViewProps {
  onJumpToPassage: (bookId: string, chapter: string, verse: string) => void;
  onOpenModule?: (moduleNum: number) => void;
  activeModule: number;
  onSelectModule: (moduleNum: number) => void;
}

interface AlphabetLetter {
  upper: string;
  lower: string;
  finalForm?: string;
  name: string;
  sound: string;
  translit: string;
  beta: string;
  exampleGreek: string;
  exampleGloss: string;
  exampleRef: string;
}

const ALPHABET: AlphabetLetter[] = [
  { upper: 'Α', lower: 'α', name: 'Alfa', sound: 'a abierta (como en «casa»)', translit: 'a', beta: 'A', exampleGreek: 'ἀρχῇ', exampleGloss: 'principio (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Β', lower: 'β', name: 'Beta', sound: 'b / v suave', translit: 'b', beta: 'B', exampleGreek: 'βίβλος', exampleGloss: 'libro/rollo (Mt 1:1)', exampleRef: 'nt_mat:1:1' },
  { upper: 'Γ', lower: 'γ', name: 'Gamma', sound: 'g suave («gato»); antes de γ/κ/ξ/χ suena n', translit: 'g (ng/nk)', beta: 'G', exampleGreek: 'γῆ', exampleGloss: 'tierra (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Δ', lower: 'δ', name: 'Delta', sound: 'd («dedo»)', translit: 'd', beta: 'D', exampleGreek: 'δὲ', exampleGloss: 'pero / y (Gn 1:2)', exampleRef: 'lxx_gen:1:2' },
  { upper: 'Ε', lower: 'ε', name: 'Épsilon', sound: 'e breve («peso»)', translit: 'e', beta: 'E', exampleGreek: 'ἐν', exampleGloss: 'en (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Ζ', lower: 'ζ', name: 'Dseta', sound: 'ds / z sonora', translit: 'z', beta: 'Z', exampleGreek: 'ζωή', exampleGloss: 'vida (Jn 1:4)', exampleRef: 'nt_jhn:1:4' },
  { upper: 'Η', lower: 'η', name: 'Eta', sound: 'e larga abierta', translit: 'ē', beta: 'H', exampleGreek: 'ἡμέρα', exampleGloss: 'día (Gn 1:5)', exampleRef: 'lxx_gen:1:5' },
  { upper: 'Θ', lower: 'θ', name: 'Theta', sound: 'z española / th inglesa («thin»)', translit: 'th', beta: 'Q', exampleGreek: 'θεός', exampleGloss: 'Dios (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Ι', lower: 'ι', name: 'Iota', sound: 'i («vino»)', translit: 'i', beta: 'I', exampleGreek: 'ἰδού', exampleGloss: 'he aquí (Gn 1:29)', exampleRef: 'lxx_gen:1:29' },
  { upper: 'Κ', lower: 'κ', name: 'Kappa', sound: 'k («casa»)', translit: 'k', beta: 'K', exampleGreek: 'καλόν', exampleGloss: 'bueno (Gn 1:4)', exampleRef: 'lxx_gen:1:4' },
  { upper: 'Λ', lower: 'λ', name: 'Lambda', sound: 'l («luna»)', translit: 'l', beta: 'L', exampleGreek: 'λόγος', exampleGloss: 'palabra (Jn 1:1)', exampleRef: 'nt_jhn:1:1' },
  { upper: 'Μ', lower: 'μ', name: 'Mi (Mu)', sound: 'm («mano»)', translit: 'm', beta: 'M', exampleGreek: 'μία', exampleGloss: 'uno/una (Gn 1:5)', exampleRef: 'lxx_gen:1:5' },
  { upper: 'Ν', lower: 'ν', name: 'Ni (Nu)', sound: 'n («noche»)', translit: 'n', beta: 'N', exampleGreek: 'νύκτα', exampleGloss: 'noche (Gn 1:5)', exampleRef: 'lxx_gen:1:5' },
  { upper: 'Ξ', lower: 'ξ', name: 'Xi', sound: 'ks / x («éxito»)', translit: 'x', beta: 'C', exampleGreek: 'δόξα', exampleGloss: 'gloria/esplendor (Jn 1:14)', exampleRef: 'nt_jhn:1:14' },
  { upper: 'Ο', lower: 'ο', name: 'Ómicron', sound: 'o breve («sol»)', translit: 'o', beta: 'O', exampleGreek: 'ὁ', exampleGloss: 'el (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Π', lower: 'π', name: 'Pi', sound: 'p («pan»)', translit: 'p', beta: 'P', exampleGreek: 'πνεῦμα', exampleGloss: 'soplo / viento (Gn 1:2)', exampleRef: 'lxx_gen:1:2' },
  { upper: 'Ρ', lower: 'ρ', name: 'Rho', sound: 'r vibrante (con espíritu áspero ῥ = rh)', translit: 'r / rh', beta: 'R', exampleGreek: 'οὐρανόν', exampleGloss: 'cielo (Gn 1:1)', exampleRef: 'lxx_gen:1:1' },
  { upper: 'Σ', lower: 'σ', finalForm: 'ς', name: 'Sigma', sound: 's («sal»); «σ» en medio, «ς» al final de palabra', translit: 's', beta: 'S', exampleGreek: 'σκότος', exampleGloss: 'tiniebla (Gn 1:2)', exampleRef: 'lxx_gen:1:2' },
  { upper: 'Τ', lower: 'τ', name: 'Tau', sound: 't («taza»)', translit: 't', beta: 'T', exampleGreek: 'τὸ', exampleGloss: 'lo/la (Gn 1:4)', exampleRef: 'lxx_gen:1:4' },
  { upper: 'Υ', lower: 'υ', name: 'Ípsilon', sound: 'u francesa / ü alemana (en diptongo αυ/ευ/ου = u)', translit: 'u / y', beta: 'U', exampleGreek: 'ὕδατος', exampleGloss: 'agua (Gn 1:2)', exampleRef: 'lxx_gen:1:2' },
  { upper: 'Φ', lower: 'φ', name: 'Fi', sound: 'f («faro»)', translit: 'ph', beta: 'F', exampleGreek: 'φῶς', exampleGloss: 'luz (Gn 1:3)', exampleRef: 'lxx_gen:1:3' },
  { upper: 'Χ', lower: 'χ', name: 'Ji', sound: 'j española suave («ojo»)', translit: 'ch', beta: 'X', exampleGreek: 'διεχώρισεν', exampleGloss: 'separó (Gn 1:4)', exampleRef: 'lxx_gen:1:4' },
  { upper: 'Ψ', lower: 'ψ', name: 'Psi', sound: 'ps («psicología»)', translit: 'ps', beta: 'Y', exampleGreek: 'ψυχή', exampleGloss: 'vida/aliento (Gn 1:20)', exampleRef: 'lxx_gen:1:20' },
  { upper: 'Ω', lower: 'ω', name: 'Omega', sound: 'o larga («oro»)', translit: 'ō', beta: 'W', exampleGreek: 'ἐπάνω', exampleGloss: 'encima de (Gn 1:2)', exampleRef: 'lxx_gen:1:2' },
];

const DIACRITIC_EXAMPLES = [
  {
    word: 'ἀρχῇ',
    translit: 'archēi',
    marks: [
      'ἀ = espíritu suave (᾿): no añade sonido «h», solo indica inicio vocálico.',
      'ῇ = acento circunflejo (῀) sobre vocal larga + iota suscrita (ͅ) debajo de η, marca típica del dativo singular femenino.',
    ],
  },
  {
    word: 'ὕδατος',
    translit: 'hudatos',
    marks: [
      'ὕ = espíritu áspero (῾) + acento agudo (´): añade aspiración inicial «h-» (hudatos).',
      'Toda palabra griega que empieza por vocal o por ρ lleva obligatoriamente espíritu suave o áspero.',
    ],
  },
  {
    word: 'θεὸς',
    translit: 'theos',
    marks: [
      'ὸ = acento grave (ˋ): sustituye al agudo en sílaba final cuando otra palabra sigue inmediatamente sin pausa.',
      'ς = sigma final: la letra σ cambia su trazo a ς al final de palabra.',
    ],
  },
  {
    word: 'πρωί / πρωΐ',
    translit: 'prōi',
    marks: [
      'ΐ = diéresis (¨): indica que ω e ι se pronuncian en dos sílabas separadas («pro-í») y no forman diptongo.',
    ],
  },
  {
    word: 'καθʼ',
    translit: "kath'",
    marks: [
      'ʼ = apóstrofo de elisión: la preposición κατά pierde su α final ante una palabra con espíritu áspero (κατά + ἡμέραν → καθʼ ἡμέραν, τ cambia a θ por aspiración).',
    ],
  },
];

interface MorphemeWord {
  word: string;
  gloss: string;
  refLabel: string;
  target: string;
  summary: string;
  pieces: { part: string; role: string; detail: string }[];
}

const DISSECTED_WORDS: MorphemeWord[] = [
  {
    word: 'ἐποίησεν',
    gloss: 'hizo',
    refLabel: 'Gn 1:1',
    target: 'lxx_gen:1:1',
    summary: 'Verbo contracto en -έω (ποιέω) en 1.er aoristo activo indicativo, 3.ª sg.',
    pieces: [
      { part: 'ἐ-', role: 'Aumento', detail: 'Marca tiempo pasado en modo indicativo.' },
      { part: 'ποι-η-', role: 'Raíz alargada', detail: 'La vocal ε del tema ποιε- se alarga a η ante σ.' },
      { part: '-σ-', role: 'Sufijo de aoristo', detail: 'Señala 1.er aoristo (acción global/puntual).' },
      { part: '-ε(ν)', role: 'Desinencia', detail: '3.ª persona singular + ν efelcística.' },
    ],
  },
  {
    word: 'ἐπεφέρετο',
    gloss: 'se movía / era llevado sobre',
    refLabel: 'Gn 1:2',
    target: 'lxx_gen:1:2',
    summary: 'Verbo compuesto cuyo preverbio ἐπί aparece separado en CCAT (ἐπί + φέρω).',
    pieces: [
      { part: 'ἐπ-', role: 'Prefijo (ἐπί)', detail: 'Pierde la ι (elisión) al entrar delante del aumento ἐ-.' },
      { part: '-ε-', role: 'Aumento', detail: 'Siempre va entre el prefijo y la raíz verbal.' },
      { part: '-φερ-', role: 'Raíz léxica', detail: 'Significa «llevar, conducir, mover» (φέρω).' },
      { part: '-ετο', role: 'Desinencia ambigua', detail: '3.ª sg. imperfecto media o pasiva (forma idéntica).' },
    ],
  },
  {
    word: 'διεχώρισεν',
    gloss: 'separó',
    refLabel: 'Gn 1:4',
    target: 'lxx_gen:1:4',
    summary: 'Verbo compuesto en CCAT (διά + χωρίζω) en 1.er aoristo activo.',
    pieces: [
      { part: 'δι-', role: 'Prefijo (διά)', detail: 'Pierde la α ante el aumento ἐ-; aporta idea de separación/a través.' },
      { part: '-ε-', role: 'Aumento', detail: 'Marca de tiempo pasado en indicativo.' },
      { part: '-χωρι-', role: 'Raíz (χωρίζω)', detail: 'La ζ del presente desaparece ante la σ del aoristo.' },
      { part: '-σ-εν', role: 'Aoristo + desinencia', detail: 'Sufijo sigmático -σ- + 3.ª persona singular -εν.' },
    ],
  },
  {
    word: 'ἀκατασκεύαστος',
    gloss: 'sin orden / sin preparar',
    refLabel: 'Gn 1:2',
    target: 'lxx_gen:1:2',
    summary: 'Adjetivo verbal compuesto de 4 piezas (dos terminaciones: -ος, -ον).',
    pieces: [
      { part: 'ἀ-', role: 'Alfa privativa', detail: 'Equivale al prefijo español «in- / sin-».' },
      { part: '-κατα-', role: 'Preverbio', detail: 'Intensivo o direccional unido a la raíz.' },
      { part: '-σκευασ-', role: 'Raíz (σκευάζω)', detail: 'Preparar, disponer, equipar.' },
      { part: '-τος', role: 'Sufijo adjetival', detail: 'Forma adjetivos verbales de dos terminaciones (sirve para masc. y fem.).' },
    ],
  },
  {
    word: 'γενηθήτω',
    gloss: 'llegue a ser',
    refLabel: 'Gn 1:3',
    target: 'lxx_gen:1:3',
    summary: 'Imperativo de 3.ª persona (yusivo), aoristo pasivo deponente de γίγνομαι.',
    pieces: [
      { part: 'γενη-', role: 'Tema verbal', detail: 'Tema en grado e/alargado de γίγνομαι/γίνομαι (no lleva aumento porque es imperativo).' },
      { part: '-θή-', role: 'Sufijo pasivo', detail: 'Marca de 1.er aoristo pasivo (usado aquí con sentido deponente).' },
      { part: '-τω', role: 'Desinencia imperativa', detail: 'Imperativo de 3.ª persona singular («que llegue a ser»).' },
    ],
  },
  {
    word: 'ἐποιησάμην',
    gloss: 'compuse / hice para mí',
    refLabel: 'Hch 1:1',
    target: 'nt_act:1:1',
    summary: 'Ejemplo del NT (Hechos 1:1): aoristo en voz media (implicación del sujeto).',
    pieces: [
      { part: 'ἐ-', role: 'Aumento', detail: 'Marca de tiempo pasado.' },
      { part: 'ποιη-', role: 'Raíz (ποιέω)', detail: 'Hacer, componer, elaborar.' },
      { part: '-σα-', role: 'Sufijo aoristo', detail: 'Aoristo sigmático.' },
      { part: '-μην', role: 'Desinencia media 1.ª sg.', detail: 'Voz media: el sujeto produce la obra como autor propio («yo redacté»)' },
    ],
  },
];

const CASES_DATA = [
  {
    name: 'Nominativo',
    code: 'N',
    functionEs: 'Sujeto de la oración o atributo tras verbo copulativo (ser/llegar a ser)',
    articleExample: 'ὁ θεός (el Dios) · ἡ γῆ (la tierra)',
    corpusExample: 'ἐποίησεν ὁ θεός — «hizo Dios» (ὁ θεός lleva el artículo nom. sg. masc., por eso sabemos que es el sujeto aunque vaya detrás del verbo).',
  },
  {
    name: 'Genitivo',
    code: 'G',
    functionEs: 'Pertenencia, origen, relación («de…») y régimen de varias preposiciones',
    articleExample: 'τῆς ἀβύσσου (del abismo) · τοῦ ὕδατος (del agua)',
    corpusExample: 'πνεῦμα θεοῦ — «soplo de Dios» (θεοῦ en genitivo expresa pertenencia/procedencia sin necesidad de escribir la palabra «de»).',
  },
  {
    name: 'Dativo',
    code: 'D',
    functionEs: 'Destinatario («a/para»), instrumento («con») o ubicación estática («en»)',
    articleExample: 'τῷ φωτί (a/para la luz) · ἐν ἀρχῇ (en principio)',
    corpusExample: 'ἐν ἀρχῇ — «en principio» (la preposición ἐν exige siempre dativo; aquí se nota por la iota suscrita -ῇ).',
  },
  {
    name: 'Acusativo',
    code: 'A',
    functionEs: 'Objeto directo del verbo, dirección («hacia») o extensión temporal',
    articleExample: 'τὸν οὐρανόν (el cielo) · τὴν γῆν (la tierra)',
    corpusExample: 'ἐποίησεν ... τὸν οὐρανὸν καὶ τὴν γῆν — las terminaciones -ον / -ην indican qué es lo creado (objeto directo).',
  },
  {
    name: 'Vocativo',
    code: 'V',
    functionEs: 'Llamado o interpelación directa a una persona',
    articleExample: '(sin artículo; suele llevar ὦ) · ὦ Θεόφιλε',
    corpusExample: 'ὦ Θεόφιλε (Hch 1:1) — «oh Teófilo» (la terminación -ε del vocativo de 2.ª declinación indica que se dirige directamente al lector).',
  },
];

const CODE_BREAKDOWNS = [
  {
    code: 'N1 DSF',
    system: 'CCAT (LXX)',
    word: 'ἀρχῇ',
    parts: [
      { tok: 'N1', desc: 'Sustantivo de 1.ª declinación' },
      { tok: 'D', desc: 'Caso Dativo' },
      { tok: 'S', desc: 'Número Singular' },
      { tok: 'F', desc: 'Género Femenino' },
    ],
  },
  {
    code: 'VAI AAI3S',
    system: 'CCAT (LXX)',
    word: 'ἐποίησεν',
    parts: [
      { tok: 'VAI', desc: 'Verbo, 1.er aoristo (VA) con aumento (I)' },
      { tok: 'A', desc: 'Aspecto/Tiempo Aoristo' },
      { tok: 'A', desc: 'Voz Activa' },
      { tok: 'I', desc: 'Modo Indicativo' },
      { tok: '3S', desc: '3.ª persona Singular' },
    ],
  },
  {
    code: 'V1I IMI3S',
    system: 'CCAT (LXX)',
    word: 'ἐπεφέρετο',
    parts: [
      { tok: 'V1I', desc: 'Verbo tema regular (V1) con aumento (I)' },
      { tok: 'I', desc: 'Tiempo Imperfecto (durativo)' },
      { tok: 'M', desc: 'Voz Media (formalmente ambigua M/P)' },
      { tok: 'I', desc: 'Modo Indicativo' },
      { tok: '3S', desc: '3.ª persona Singular' },
    ],
  },
  {
    code: 'V-AMI-1S',
    system: 'TAGNT (NT)',
    word: 'ἐποιησάμην',
    parts: [
      { tok: 'V', desc: 'Verbo' },
      { tok: 'A', desc: 'Tiempo Aoristo' },
      { tok: 'M', desc: 'Voz Media' },
      { tok: 'I', desc: 'Modo Indicativo' },
      { tok: '1S', desc: '1.ª persona Singular' },
    ],
  },
  {
    code: 'N-GSM-P',
    system: 'TAGNT (NT)',
    word: 'Ἰησοῦ',
    parts: [
      { tok: 'N', desc: 'Sustantivo' },
      { tok: 'G', desc: 'Caso Genitivo' },
      { tok: 'S', desc: 'Número Singular' },
      { tok: 'M', desc: 'Género Masculino' },
      { tok: 'P', desc: 'Nombre Propio (Person)' },
    ],
  },
];

interface PracticeQuestion {
  id: string;
  prompt: string;
  greekPrompt?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q1',
    prompt: '¿Qué sonido inicial añade el espíritu áspero (῾) en la palabra ὕδατος (Gn 1:2)?',
    greekPrompt: 'ὕδατος',
    options: ['Ninguno (es mudo)', 'Una aspiración «h-» (hudatos)', 'Una «s» inicial'],
    correctIdx: 1,
    explanation: 'El espíritu áspero (῾) siempre produce aspiración inicial (transliterada «h-»), mientras que el espíritu suave (᾿) es mudo.',
  },
  {
    id: 'q2',
    prompt: '¿Por qué el código de CCAT separa la palabra ἐπεφέρετο en FE/RW + E)PI?',
    greekPrompt: 'ἐπεφέρετο',
    options: [
      'Porque el archivo CCAT separa los preverbios (ἐπί) de la raíz verbal (φέρω)',
      'Porque son dos palabras independientes',
      'Porque es un error de transcripción del manuscrito',
    ],
    correctIdx: 0,
    explanation: 'CCAT lxxmorph coloca la raíz simple (φέρω) en la columna del lema y el preverbio (ἐπί) aparte; al reconstruir el lema obtenemos ἐπιφέρω.',
  },
  {
    id: 'q3',
    prompt: 'En τῆς ἀβύσσου (Gn 1:2), ¿qué nos indica el artículo τῆς?',
    greekPrompt: 'τῆς ἀβύσσου',
    options: [
      'Nominativo plural masculino',
      'Genitivo singular femenino',
      'Acusativo singular femenino',
    ],
    correctIdx: 1,
    explanation: 'Aunque ἀβύσσου termina en -ου (que parece masculina de 2.ª decl.), el artículo τῆς revela de inmediato que es genitivo singular femenino.',
  },
  {
    id: 'q4',
    prompt: '¿Cuál es la diferencia fundamental entre el imperfecto (ἦν, ἐπεφέρετο) y el aoristo (ἐποίησεν, εἶπεν)?',
    options: [
      'El imperfecto pinta acción en curso o trasfondo continuo; el aoristo presenta la acción de forma global o puntual',
      'El imperfecto es futuro y el aoristo es presente',
      'No hay diferencia de aspecto en griego',
    ],
    correctIdx: 0,
    explanation: 'El griego organiza el verbo ante todo por aspecto: imperfectivo (proceso en desarrollo) frente a aoristo (evento visto como un todo).',
  },
  {
    id: 'q5',
    prompt: 'En Gn 1:2 leemos ἡ δὲ γῆ («y/pero la tierra»). ¿Por qué δὲ va después de ἡ?',
    greekPrompt: 'ἡ δὲ γῆ',
    options: [
      'Porque es una errata del copista',
      'Porque δέ es una partícula pospositiva que ocupa la segunda posición de la cláusula',
      'Porque γῆ es el objeto directo',
    ],
    correctIdx: 1,
    explanation: 'Las partículas pospositivas (δέ, γάρ, οὖν) nunca van al principio de la oración; siempre se colocan tras la primera palabra.',
  },
  {
    id: 'q6',
    prompt: '¿Qué indica la letra α- al comienzo de ἀόρατος («invisible») y ἀκατασκεύαστος («sin orden»)?',
    greekPrompt: 'ἀόρατος · ἀκατασκεύαστος',
    options: [
      'Aumento de tiempo pasado',
      'Alfa privativa (negación: «sin / no-»)',
      'Marca de caso vocativo',
    ],
    correctIdx: 1,
    explanation: 'Ante adjetivos o sustantivos, el prefijo ἀ- (ἀν- ante vocal) funciona como negación («in- / sin-»).',
  },
  {
    id: 'q7',
    prompt: 'En el código CCAT «N3T GSN» para ὕδατος, ¿qué significa la secuencia GSN?',
    greekPrompt: 'ὕδατος [N3T GSN]',
    options: [
      'Genitivo Singular Neutro',
      'Dativo Plural Masculino',
      'Genitivo Plural Femenino',
    ],
    correctIdx: 0,
    explanation: 'En CCAT los sustantivos codifican Caso (G = Genitivo), Número (S = Singular) y Género (N = Neutro).',
  },
  {
    id: 'q8',
    prompt: '¿Por qué la LXX escribe ἡμέρα μία («día uno») en Gn 1:5 en lugar del ordinal πρώτη («día primero»)?',
    greekPrompt: 'ἡμέρα μία',
    options: [
      'Es un calco sintáctico del hebreo יוֹם אֶחָד (cardinal usado en el primer día de la serie)',
      'Porque en griego no existe la palabra «primero»',
      'Porque μία es un adverbio de tiempo',
    ],
    correctIdx: 0,
    explanation: 'La LXX reproduce literalmente el uso hebreo del numeral cardinal «uno» (אֶחָד → μία) al inicio de la cuenta de los días.',
  },
];

export function LearnGreekView({
  onJumpToPassage,
  activeModule,
  onSelectModule,
}: LearnGreekViewProps) {
  const [selectedLetter, setSelectedLetter] = useState<AlphabetLetter>(ALPHABET[0]);
  const [selectedDissect, setSelectedDissect] = useState<MorphemeWord>(DISSECTED_WORDS[0]);
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [selectedCodeIdx, setSelectedCodeIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const modules = [
    { id: 1, label: '1. Alfabeto y acentos', icon: BookOpen },
    { id: 2, label: '2. Composición de palabras', icon: Layers },
    { id: 3, label: '3. Casos y artículo', icon: Compass },
    { id: 4, label: '4. Verbos y códigos', icon: Activity },
    { id: 5, label: '5. Estructura y sintaxis', icon: GitMerge },
    { id: 6, label: '6. Práctica guiada', icon: CheckCircle2 },
  ];

  const jumpTarget = (target: string) => {
    const [b, c, v] = target.split(':');
    if (b && c && v) onJumpToPassage(b, c, v);
  };

  const correctCount = PRACTICE_QUESTIONS.reduce(
    (acc, q) => (answers[q.id] === q.correctIdx ? acc + 1 : acc),
    0,
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      {/* Module Step Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Ruta de aprendizaje desde cero · Sin conocimientos previos de griego
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {modules.map((m) => {
            const Icon = m.icon;
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModule(m.id)}
                className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="leading-snug">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODULE 1: Alphabet & Polytonic Diacritics */}
      {activeModule === 1 && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Módulo 1 · Las 24 letras del alfabeto griego
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Toca cualquier letra para ver su nombre, pronunciación orientativa, transliteración y
              una palabra real de la Biblia griega.
            </p>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
              {ALPHABET.map((l) => {
                const isSel = selectedLetter.name === l.name;
                return (
                  <button
                    key={l.name}
                    type="button"
                    onClick={() => setSelectedLetter(l)}
                    className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl border p-2 transition-colors ${
                      isSel
                        ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                        : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-greek text-xl font-bold">
                      {l.upper} {l.lower}
                      {l.finalForm ? `/${l.finalForm}` : ''}
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {l.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-800/60">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedLetter.name} · Transliteración: <span className="font-semibold">{selectedLetter.translit}</span> · Beta Code: <span className="font-mono">{selectedLetter.beta}</span>
                  </p>
                  <p className="mt-1 font-greek text-3xl font-bold text-slate-900 dark:text-slate-50">
                    {selectedLetter.upper} {selectedLetter.lower}
                    {selectedLetter.finalForm ? ` (final: ${selectedLetter.finalForm})` : ''}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                    Sonido: {selectedLetter.sound}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Ejemplo bíblico</p>
                  <p className="mt-0.5 font-greek text-xl font-bold text-blue-700 dark:text-blue-400">
                    {selectedLetter.exampleGreek}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {selectedLetter.exampleGloss}
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpTarget(selectedLetter.exampleRef)}
                    className="mt-2 inline-flex min-h-[34px] items-center gap-1 text-xs font-medium text-blue-700 underline underline-offset-2 dark:text-blue-400"
                  >
                    Ver en interlineal <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Signos politónicos: espíritus, acentos, iota suscrita y diéresis
            </h3>
            <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {DIACRITIC_EXAMPLES.map((item) => (
                <div key={item.word} className="p-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-greek text-2xl font-bold text-slate-900 dark:text-slate-50">
                      {item.word}
                    </span>
                    <span className="text-xs italic text-slate-500 dark:text-slate-400">
                      {item.translit}
                    </span>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {item.marks.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* MODULE 2: Word Composition (Morphological Anatomy) */}
      {activeModule === 2 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
            Módulo 2 · Cómo se construye una palabra griega
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            En griego una sola palabra combina varias piezas con significado propio: prefijo +
            aumento + raíz + sufijo de tiempo o modo + terminación personal o de caso. Selecciona
            una palabra real para desmontarla.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {DISSECTED_WORDS.map((dw) => (
              <button
                key={dw.word}
                type="button"
                onClick={() => setSelectedDissect(dw)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 font-greek text-base font-bold transition-colors ${
                  selectedDissect.word === dw.word
                    ? 'border-blue-700 bg-blue-50 text-blue-900 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-100'
                    : 'border-slate-200 text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {dw.word}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4 rounded-xl bg-slate-100/80 p-4 sm:p-5 dark:bg-slate-800/60">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-greek text-3xl font-bold text-slate-900 dark:text-slate-50">
                  {selectedDissect.word}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  «{selectedDissect.gloss}» · {selectedDissect.refLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => jumpTarget(selectedDissect.target)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                Abrir en {selectedDissect.refLabel} <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {selectedDissect.summary}
            </p>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {selectedDissect.pieces.map((pc, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900"
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {idx + 1}. {pc.role}
                  </p>
                  <p className="mt-1 font-greek text-2xl font-bold text-blue-700 dark:text-blue-400">
                    {pc.part}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {pc.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MODULE 3: Cases, Declensions & Article */}
      {activeModule === 3 && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Módulo 3 · Los 5 casos y la brújula del artículo (ὁ, ἡ, τό)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              En español el orden de palabras decide quién hace la acción («Dios vio la luz» vs «la
              luz vio a Dios»). En griego eso lo decide el <strong>caso</strong> en la terminación
              de la palabra y su artículo.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {CASES_DATA.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedCaseIdx(idx)}
                  className={`min-h-[42px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    selectedCaseIdx === idx
                      ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c.name} ({c.code})
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Caso {CASES_DATA[selectedCaseIdx].name}
              </h3>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {CASES_DATA[selectedCaseIdx].functionEs}
              </p>
              <p className="mt-2 font-greek text-lg font-bold text-blue-700 dark:text-blue-400">
                {CASES_DATA[selectedCaseIdx].articleExample}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {CASES_DATA[selectedCaseIdx].corpusExample}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Tabla completa del artículo determinado (memorízala como brújula)
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Casi todos los sustantivos de 1.ª y 2.ª declinación imitan exactamente estas mismas
              terminaciones.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3 font-medium">Caso</th>
                    <th className="py-2 px-3 font-medium">Masc. Sg. / Pl.</th>
                    <th className="py-2 px-3 font-medium">Fem. Sg. / Pl.</th>
                    <th className="py-2 px-3 font-medium">Neutro Sg. / Pl.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-greek text-base dark:divide-slate-800">
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-xs font-semibold">Nominativo</td>
                    <td className="py-2.5 px-3">ὁ / οἱ</td>
                    <td className="py-2.5 px-3">ἡ / αἱ</td>
                    <td className="py-2.5 px-3">τό / τά</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-xs font-semibold">Genitivo</td>
                    <td className="py-2.5 px-3">τοῦ / τῶν</td>
                    <td className="py-2.5 px-3">τῆς / τῶν</td>
                    <td className="py-2.5 px-3">τοῦ / τῶν</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-xs font-semibold">Dativo</td>
                    <td className="py-2.5 px-3">τῷ / τοῖς</td>
                    <td className="py-2.5 px-3">τῇ / ταῖς</td>
                    <td className="py-2.5 px-3">τῷ / τοῖς</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-xs font-semibold">Acusativo</td>
                    <td className="py-2.5 px-3">τόν / τούς</td>
                    <td className="py-2.5 px-3">τήν / τάς</td>
                    <td className="py-2.5 px-3">τό / τά</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* MODULE 4: Verbal System & Code Decoder */}
      {activeModule === 4 && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
              Módulo 4 · El verbo griego: aspecto, voz y modo
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  1. Aspecto (cómo ocurre)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>
                    <strong>Imperfectivo (Presente / Imperfecto):</strong> proceso en curso o
                    repetido (<span className="font-greek">ἦν</span>,{' '}
                    <span className="font-greek">ἐπεφέρετο</span>).
                  </li>
                  <li>
                    <strong>Aoristo:</strong> acción vista de manera global/completa, sin enfocar su
                    duración (<span className="font-greek">ἐποίησεν</span>,{' '}
                    <span className="font-greek">εἶπεν</span>).
                  </li>
                  <li>
                    <strong>Estativo (Perfecto):</strong> acción pasada cuyo efecto permanece vigente.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  2. Voz (relación con el sujeto)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>
                    <strong>Activa:</strong> el sujeto realiza la acción (<span className="font-greek">ἐκάλεσεν</span>).
                  </li>
                  <li>
                    <strong>Media:</strong> el sujeto participa en el resultado o actúa sobre sí (<span className="font-greek">ἐποιησάμην</span>).
                  </li>
                  <li>
                    <strong>Pasiva:</strong> el sujeto recibe la acción. En presente e imperfecto
                    las formas media y pasiva son idénticas (<span className="font-greek">-ετο</span>).
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  3. Modos y formas no finitas
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <li>
                    <strong>Indicativo:</strong> afirmación real (único modo con aumento de tiempo pasado).
                  </li>
                  <li>
                    <strong>Imperativo:</strong> mandato/exhortación (<span className="font-greek">γενηθήτω</span>).
                  </li>
                  <li>
                    <strong>Subjuntivo / Optativo:</strong> posibilidad, propósito o deseo.
                  </li>
                  <li>
                    <strong>Infinitivo y Participio:</strong> verbo usado como sustantivo o adjetivo.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-greek text-lg font-bold text-slate-900 dark:text-slate-50">
              Cómo leer cualquier código morfológico (CCAT y TAGNT)
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {CODE_BREAKDOWNS.map((cb, idx) => (
                <button
                  key={cb.code}
                  type="button"
                  onClick={() => setSelectedCodeIdx(idx)}
                  className={`min-h-[42px] rounded-xl border px-3 font-mono text-xs font-medium transition-colors ${
                    selectedCodeIdx === idx
                      ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {cb.code}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-slate-100/80 p-4 dark:bg-slate-800/60">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-greek text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {CODE_BREAKDOWNS[selectedCodeIdx].word}
                </p>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Sistema: {CODE_BREAKDOWNS[selectedCodeIdx].system}
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {CODE_BREAKDOWNS[selectedCodeIdx].parts.map((pt, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <p className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400">
                      {pt.tok}
                    </p>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* MODULE 5: Sentence Structure & Biblical Syntax */}
      {activeModule === 5 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
            Módulo 5 · Estructura de la oración y rasgos de la LXX y el NT
          </h2>
          <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  1. Orden verbal inicial (V-S-O) y parataxis con καί
                </h3>
                <button
                  type="button"
                  onClick={() => jumpTarget('lxx_gen:1:1')}
                  className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2 dark:text-blue-400"
                >
                  Ver Gn 1:1 <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5">
                En griego clásico el orden es flexible para dar énfasis. En la Septuaginta abunda el
                orden <strong>Verbo – Sujeto – Objeto</strong> (<span className="font-greek">ἐποίησεν ὁ θεὸς τὸν οὐρανόν</span>) y el encadenamiento de cláusulas con <span className="font-greek">καί</span> («y»), reproduciendo la sintaxis narrativa hebrea.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  2. Partículas pospositivas (δέ, γάρ, μέν)
                </h3>
                <button
                  type="button"
                  onClick={() => jumpTarget('lxx_gen:1:2')}
                  className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2 dark:text-blue-400"
                >
                  Ver Gn 1:2 <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5">
                Aunque en español traducimos «pero» o «en efecto» al inicio de la oración, el griego
                coloca <span className="font-greek">δέ</span> o <span className="font-greek">γάρ</span> en segunda posición, a menudo separando el artículo del sustantivo (<span className="font-greek">ἡ δὲ γῆ</span>).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  3. Cláusulas nominales sin verbo y prolepsis
                </h3>
                <button
                  type="button"
                  onClick={() => jumpTarget('lxx_gen:1:4')}
                  className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2 dark:text-blue-400"
                >
                  Ver Gn 1:4 <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5">
                Tanto en la LXX como en el NT se omite a menudo el verbo copulativo «ser/estar»
                (<span className="font-greek">καὶ σκότος ἐπάνω τῆς ἀβύσσου</span>; <span className="font-greek">ὅτι καλόν</span>). También aparece la <strong>prolepsis</strong>: anticipar el sujeto de la subordinada como objeto del verbo principal (<span className="font-greek">εἶδεν ὁ θεὸς τὸ φῶς ὅτι καλόν</span>).
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  4. Infinitivo articular y genitivo absoluto
                </h3>
                <button
                  type="button"
                  onClick={() => jumpTarget('lxx_gen:2:4')}
                  className="inline-flex items-center gap-1 font-medium text-blue-700 underline underline-offset-2 dark:text-blue-400"
                >
                  Ver Gn 2:4 <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5">
                Colocar el artículo neutro <span className="font-greek">τό / τοῦ / τῷ</span> delante
                de un infinitivo lo convierte en una frase temporal o final (p. ej.{' '}
                <span className="font-greek">ἐν τῷ + infinitivo</span> = «cuando / al + infinitivo»,
                calco del hebreo <span dir="rtl">בְּ + infinitivo constructo</span>). El{' '}
                <strong>genitivo absoluto</strong> (sustantivo + participio ambos en genitivo)
                expresa una circunstancia de fondo independiente del sujeto principal.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* MODULE 6: Interactive Practice Lab */}
      {activeModule === 6 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-greek text-xl font-bold text-slate-900 dark:text-slate-50">
                Módulo 6 · Laboratorio práctico desde cero
              </h2>
              <p className="mt-1 tabular-nums text-xs text-slate-600 dark:text-slate-400">
                Puntuación: {correctCount} / {PRACTICE_QUESTIONS.length} ({answeredCount} respondidas)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar práctica
            </button>
          </div>

          <div className="mt-5 space-y-5">
            {PRACTICE_QUESTIONS.map((q, qIdx) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              const isRight = picked === q.correctIdx;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  {q.greekPrompt && (
                    <p className="mt-1.5 font-greek text-2xl font-bold text-blue-700 dark:text-blue-400">
                      {q.greekPrompt}
                    </p>
                  )}

                  <div className="mt-3 grid gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = picked === oIdx;
                      const correctOpt = oIdx === q.correctIdx;
                      let btnStyle =
                        'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800';
                      if (isAnswered) {
                        if (correctOpt) {
                          btnStyle =
                            'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
                        } else if (chosen) {
                          btnStyle =
                            'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/50 dark:text-red-200';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <strong>{isRight ? 'Correcto:' : 'Revisa:'}</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
