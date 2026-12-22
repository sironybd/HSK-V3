export type HskLevelNumber = 1 | 2 | 3 | 4;

export interface HskLevelMeta {
  level: HskLevelNumber;
  title: string;
  chineseTitle: string;
  bandLabel: string;
  summary: string;
  wordsCumulative: number;
  recognitionChars: number;
  handwritingChars: number;
  grammarPoints: number;
  handwritingNote: string;
  coverImage: string;
  coverAlt: string;
  recommendedAudioPath: string;
  recommendedPdfPath: string;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  speakerEn: string;
  hanzi: string;
  pinyin: string;
  english: string;
  startSec: number;
  durationSec: number;
}

export interface LessonKeyWord {
  hanzi: string;
  pinyin: string;
  pos: string;
  english: string;
}

export interface GrammarNote {
  pattern: string;
  title: string;
  explanation: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleEnglish: string;
}

export interface ComprehensionQuestion {
  id: string;
  questionZh: string;
  questionEn: string;
  answerEn: string;
}

export interface LessonPack {
  id: string;
  level: HskLevelNumber;
  unitNumber: number;
  title: string;
  chineseTitle: string;
  topic: 'Daily Life' | 'Travel' | 'Work & Study' | 'Society & Culture' | 'Health & Dining';
  format: 'Dialogue' | 'Monologue' | 'Listening Passage';
  durationLabel: string;
  totalDurationSec: number;
  pdfPages: number;
  pdfFileName: string;
  audioFileName: string;
  /** Optional relative URL when real hosted MP3 files are placed in /public/audio/ */
  audioUrl?: string;
  /** Optional relative URL when real hosted PDF files are placed in /public/pdfs/ */
  pdfUrl?: string;
  summary: string;
  lines: DialogueLine[];
  keyWords: LessonKeyWord[];
  grammarNotes: GrammarNote[];
  questions: ComprehensionQuestion[];
}

export type PartOfSpeech =
  | 'Noun'
  | 'Verb'
  | 'Adjective'
  | 'Adverb'
  | 'Pronoun'
  | 'Measure'
  | 'Conjunction'
  | 'Preposition'
  | 'Phrase';

export interface VocabEntry {
  id: string;
  level: HskLevelNumber;
  hanzi: string;
  pinyin: string;
  pos: PartOfSpeech;
  english: string;
  handwritingRequired: boolean;
  exampleHanzi: string;
  examplePinyin: string;
  exampleEnglish: string;
}
