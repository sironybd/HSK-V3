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
