export interface VariantReading {
  readingGreek: string;
  readingBeta: string;
  witnesses: string;
  classification: string;
  variantType: string;
  effectOnMeaning: string;
}

export interface VariantBlock {
  baseReading: string;
  baseWitnesses: string;
  readings: VariantReading[];
}

export interface OtherLxxUse {
  ref: string;
  form: string;
  context: string;
}

export interface WordData {
  id: string;
  position: number;
  greekForm: string;
  betaCode: string;
  transliteration: string;
  lemma: string;
  ccatRoot: string;
  ccatPrefix: string | null;
  prefixReconstructed: boolean;
  morphCode: string;
  morphAnalysisEs: string;
  decomposition: string;
  glossEs: string;
  isLoadedTerm: boolean;
  loadedTermNote: string | null;
  strongsId: string;
  lexiconTBESG: {
    entry: string;
    briefEnglishGloss: string;
  };
  lexiconTFLSJ: {
    entry: string;
  };
  otherLxxUses: {
    totalInGenesis: number;
    sampleRefs: OtherLxxUse[];
    corpusNote: string;
  };
  variants: VariantBlock[] | null;
  variantStatus: string;
  corpusSource?: 'LXX' | 'NT';
  editionTag?: string;
}

export interface HebrewComparison {
  parallelSource: string;
  hebrewSegment: string;
  hebrewTranslit: string;
  notes: string;
}

export interface VerseData {
  book: string;
  bookGreek: string;
  chapter: number;
  verseGreek: number;
  verseSpanish: number;
  refDisplay: string;
  tvtmsNote: string;
  greekText: string;
  continuousTranslationEs: string;
  syntaxNotes: string[];
  lxxFeatures: string[];
  hebrewComparison: HebrewComparison;
  textualCriticismSummary: string;
  words: WordData[];
}

export interface DiscrepancyItem {
  id: string;
  ref: string;
  form: string;
  ccatCode: string;
  philologicalAnalysis: string;
  explanation: string;
}

export interface BatchData {
  batchId: string;
  title: string;
  status: string;
  sources: string[];
  totalWords: number;
  verses: VerseData[];
  ccatDiscrepancies: DiscrepancyItem[];
}

export interface BibleBookMeta {
  id: string;
  testament: 'LXX' | 'NT';
  group: string;
  nameEs: string;
  nameGreek: string;
  source: string;
  chaptersCount: number;
  versesCount: number;
  wordsCount: number;
}

export interface CompactWord {
  f: string;
  t: string;
  l: string;
  m: string;
  b?: string;
  r?: string;
  p?: string;
  s?: string;
  g?: string;
  ed?: string;
  wit?: string;
  var?: string;
}

export interface CompactVerse {
  v: string;
  gr: string;
  sp: string;
  tv: string;
  w: CompactWord[];
}

export interface CompactChapter {
  c: string;
  vs: CompactVerse[];
}

export interface BookCorpus {
  id: string;
  testament: 'LXX' | 'NT';
  nameEs: string;
  nameGreek: string;
  source: string;
  chapters: CompactChapter[];
}

export interface TbesgAllEntry {
  g: string;
  gl: string;
  d: string;
}

export interface TbesgAll {
  byStrongs: Record<string, TbesgAllEntry>;
  lemmaToStrongs: Record<string, string>;
  looseToStrongs: Record<string, string>;
}

export interface TflsjEntry {
  g: string;
  gl: string;
  d: string;
}

export type TflsjShard = Record<string, TflsjEntry>;

export interface LemmaConcordanceEntry {
  l: string;
  s: string;
  lxx: number;
  nt: number;
  books: string[];
}

export interface RawCcatWord {
  form: string;
  beta: string;
  translit: string;
  lemma: string;
  ccatRoot: string;
  ccatPrefix: string;
  prefixReconstructed: boolean;
  morph: string;
}

export interface RandomVerseSample {
  refGreek: string;
  refSpanish: string;
  tvtmsNote: string;
  greekText: string;
  wordCount: number;
  words: RawCcatWord[];
}

export type AppTab = 'interlinear' | 'learn' | 'manuscript' | 'search' | 'verification';
