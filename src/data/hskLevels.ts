import type { HskLevelMeta } from './types';

export const HERO_COVER_IMAGE = '/src/assets/images/hero_hsk_archive_1797927498872.jpg';

export const HSK_LEVELS: HskLevelMeta[] = [
  {
    level: 1,
    title: 'HSK Level 1',
    chineseTitle: '一级基础',
    bandLabel: 'Elementary Band',
    summary:
      'Essential greetings, numbers, time expressions, shopping, and simple everyday sentences with high-frequency spoken Mandarin.',
    wordsCumulative: 300,
    recognitionChars: 246,
    handwritingChars: 0,
    grammarPoints: 70,
    handwritingNote: 'Recognition only',
    coverImage: '/src/assets/images/level_hsk1_cover_1797927499056.jpg',
    coverAlt: 'White porcelain teacup beside a pale grey linen notebook and slate inkstone',
    recommendedAudioPath: 'public/audio/hsk1/',
    recommendedPdfPath: 'public/pdfs/hsk1/',
  },
  {
    level: 2,
    title: 'HSK Level 2',
    chineseTitle: '二级日常',
    bandLabel: 'Elementary Band',
    summary:
      'Expanded daily interactions covering directions, weather, appointments, food ordering, and short connected dialogues.',
    wordsCumulative: 500,
    recognitionChars: 371,
    handwritingChars: 100,
    grammarPoints: 78,
    handwritingNote: 'Shared L1–L2 list',
    coverImage: '/src/assets/images/level_hsk2_cover_1797927500964.jpg',
    coverAlt: 'Two matte ceramic teacups beside a folded sheet and aluminum pen on concrete',
    recommendedAudioPath: 'public/audio/hsk2/',
    recommendedPdfPath: 'public/pdfs/hsk2/',
  },
  {
    level: 3,
    title: 'HSK Level 3',
    chineseTitle: '三级进阶',
    bandLabel: 'Elementary Band',
    summary:
      'Confident communication across travel, study routines, health, work tasks, and expressing reasons, plans, and preferences.',
    wordsCumulative: 1000,
    recognitionChars: 655,
    handwritingChars: 250,
    grammarPoints: 96,
    handwritingNote: 'Cumulative writing',
    coverImage: '/src/assets/images/level_hsk3_cover_1797927498134.jpg',
    coverAlt: 'Stack of three cloth-bound hardcover notebooks beside reading glasses on pale stone',
    recommendedAudioPath: 'public/audio/hsk3/',
    recommendedPdfPath: 'public/pdfs/hsk3/',
  },
  {
    level: 4,
    title: 'HSK Level 4',
    chineseTitle: '四级中级',
    bandLabel: 'Intermediate Band',
    summary:
      'Fluent discussions on culture, society, education, career choices, and structured spoken or written opinion passages.',
    wordsCumulative: 2000,
    recognitionChars: 1096,
    handwritingChars: 400,
    grammarPoints: 95,
    handwritingNote: 'Cumulative writing',
    coverImage: '/src/assets/images/level_hsk4_cover_1797927501705.jpg',
    coverAlt: 'Rolled archival scroll, dark glass ink bottle, and cotton rag folios on pale marble',
    recommendedAudioPath: 'public/audio/hsk4/',
    recommendedPdfPath: 'public/pdfs/hsk4/',
  },
];

export const TOTAL_GRAMMAR_POINTS = HSK_LEVELS.reduce((acc, lvl) => acc + lvl.grammarPoints, 0);
