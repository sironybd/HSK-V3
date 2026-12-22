import heroCover from '../assets/images/hero_hsk_archive_1797927498872.jpg';
import hsk1Cover from '../assets/images/level_hsk1_cover_1797927499056.jpg';
import hsk2Cover from '../assets/images/level_hsk2_cover_1797927500964.jpg';
import hsk3Cover from '../assets/images/level_hsk3_cover_1797927498134.jpg';
import hsk4Cover from '../assets/images/level_hsk4_cover_1797927501705.jpg';
import type { HskLevelMeta } from './types';

// ES module imports ensure Vite bundles images with relative paths for GitHub Pages subpaths
export const HERO_COVER_IMAGE = heroCover;

export const HSK_LEVELS: HskLevelMeta[] = [
  {
    level: 1,
    title: 'HSK Level 1',
    chineseTitle: '一级基础',
    bandLabel: 'Elementary Band',
    summary:
      'Textbook listening lessons 1–15, full workbook audio tracks, answer key PDF, and writing practice notebook.',
    wordsCumulative: 300,
    recognitionChars: 246,
    handwritingChars: 0,
    grammarPoints: 70,
    handwritingNote: 'Recognition only',
    coverImage: hsk1Cover,
    coverAlt: 'White porcelain teacup beside a pale grey linen notebook and slate inkstone',
    recommendedAudioPath: 'HSK 3.0/HSK 1/',
    recommendedPdfPath: 'HSK 3.0/HSK 1/',
  },
  {
    level: 2,
    title: 'HSK Level 2',
    chineseTitle: '二级日常',
    bandLabel: 'Elementary Band',
    summary:
      'Textbook listening lessons 1–15, full lesson workbook recordings, answer key PDF, and writing practice notebook.',
    wordsCumulative: 500,
    recognitionChars: 371,
    handwritingChars: 100,
    grammarPoints: 78,
    handwritingNote: 'Shared L1–L2 list',
    coverImage: hsk2Cover,
    coverAlt: 'Two matte ceramic teacups beside a folded sheet and aluminum pen on concrete',
    recommendedAudioPath: 'HSK 3.0/HSK 2/',
    recommendedPdfPath: 'HSK 3.0/HSK 2/',
  },
  {
    level: 3,
    title: 'HSK Level 3',
    chineseTitle: '三级进阶',
    bandLabel: 'Elementary Band',
    summary:
      'Textbook listening lessons 1–18, available workbook recordings, answer key PDF, and writing practice notebook.',
    wordsCumulative: 1000,
    recognitionChars: 655,
    handwritingChars: 250,
    grammarPoints: 96,
    handwritingNote: 'Cumulative writing',
    coverImage: hsk3Cover,
    coverAlt: 'Stack of three cloth-bound hardcover notebooks beside reading glasses on pale stone',
    recommendedAudioPath: 'HSK 3.0/HSK 3/',
    recommendedPdfPath: 'HSK 3.0/HSK 3/',
  },
  {
    level: 4,
    title: 'HSK Level 4',
    chineseTitle: '四级中级',
    bandLabel: 'Intermediate Band',
    summary:
      'Complete Part A (Lessons 1–10) and Part B (Lessons 11–20) textbook listening recordings across 160 MP3 tracks.',
    wordsCumulative: 2000,
    recognitionChars: 1096,
    handwritingChars: 400,
    grammarPoints: 95,
    handwritingNote: 'Cumulative writing',
    coverImage: hsk4Cover,
    coverAlt: 'Rolled archival scroll, dark glass ink bottle, and cotton rag folios on pale marble',
    recommendedAudioPath: 'HSK 3.0/HSK 4/',
    recommendedPdfPath: 'HSK 3.0/HSK 4/',
  },
];
