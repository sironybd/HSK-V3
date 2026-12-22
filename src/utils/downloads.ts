import { HSK_LEVELS } from '../data/hskLevels';
import { LESSON_PACKS } from '../data/lessons';
import type { HskLevelNumber, LessonPack, VocabEntry } from '../data/types';
import { VOCABULARY_DATA } from '../data/vocabulary';

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatSrtTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},000`;
}

function formatLrcTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.00`;
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadLessonTranscriptTxt(lesson: LessonPack) {
  const header = [
    `HSK 3.0 Archive — Level ${lesson.level}, Unit ${String(lesson.unitNumber).padStart(2, '0')}`,
    `${lesson.title} (${lesson.chineseTitle})`,
    `Topic: ${lesson.topic} | Format: ${lesson.format} | Duration: ${lesson.durationLabel}`,
    '='.repeat(60),
    '',
    'TRANSCRIPT',
    '',
  ];

  const body = lesson.lines.flatMap((line, idx) => [
    `${idx + 1}. ${line.speaker} (${line.speakerEn})`,
    `   ${line.hanzi}`,
    `   ${line.pinyin}`,
    `   ${line.english}`,
    '',
  ]);

  const vocab = [
    'KEY VOCABULARY',
    '-'.repeat(40),
    ...lesson.keyWords.map((w) => `${w.hanzi} (${w.pinyin}) [${w.pos}] — ${w.english}`),
    '',
  ];

  const grammar = [
    'GRAMMAR NOTES',
    '-'.repeat(40),
    ...lesson.grammarNotes.flatMap((g) => [
      `${g.pattern} — ${g.title}`,
      `${g.explanation}`,
      `Example: ${g.exampleHanzi} (${g.examplePinyin}) — ${g.exampleEnglish}`,
      '',
    ]),
  ];

  triggerDownload(
    [...header, ...body, ...vocab, ...grammar].join('\n'),
    `hsk${lesson.level}-unit-${String(lesson.unitNumber).padStart(2, '0')}-transcript.txt`,
    'text/plain;charset=utf-8'
  );
}

export function downloadLessonSrt(lesson: LessonPack) {
  const srt = lesson.lines
    .map((line, idx) => {
      const start = formatSrtTime(line.startSec);
      const end = formatSrtTime(line.startSec + line.durationSec);
      return `${idx + 1}\n${start} --> ${end}\n${line.hanzi}\n${line.pinyin}\n${line.english}`;
    })
    .join('\n\n');

  triggerDownload(
    srt,
    `hsk${lesson.level}-unit-${String(lesson.unitNumber).padStart(2, '0')}.srt`,
    'text/plain;charset=utf-8'
  );
}

export function downloadLessonLrc(lesson: LessonPack) {
  const meta = [
    `[ti:${lesson.title} (${lesson.chineseTitle})]`,
    `[ar:HSK 3.0 Level ${lesson.level}]`,
    `[al:HSK 3.0 Archive]`,
  ];

  const lines = lesson.lines.map(
    (line) => `[${formatLrcTime(line.startSec)}]${line.hanzi} | ${line.pinyin} | ${line.english}`
  );

  triggerDownload(
    [...meta, ...lines].join('\n'),
    `hsk${lesson.level}-unit-${String(lesson.unitNumber).padStart(2, '0')}.lrc`,
    'text/plain;charset=utf-8'
  );
}

export function downloadVocabularyCsv(entries: VocabEntry[], filename = 'hsk-3.0-vocabulary.csv') {
  const headers = [
    'Level',
    'Hanzi',
    'Pinyin',
    'Part of Speech',
    'English',
    'Handwriting Required',
    'Example Hanzi',
    'Example Pinyin',
    'Example English',
  ];

  const rows = entries.map((entry) =>
    [
      `HSK ${entry.level}`,
      entry.hanzi,
      entry.pinyin,
      entry.pos,
      entry.english,
      entry.handwritingRequired ? 'Yes' : 'Recognition Only',
      entry.exampleHanzi,
      entry.examplePinyin,
      entry.exampleEnglish,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  // Prefix UTF-8 BOM so Microsoft Excel renders Chinese characters cleanly
  const csv = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
  triggerDownload(csv, filename, 'text/csv;charset=utf-8');
}

export function downloadLevelJson(level: HskLevelNumber | 'all') {
  const payload =
    level === 'all'
      ? {
          archive: 'HSK 3.0 Archive',
          exportedAt: new Date().toISOString().split('T')[0],
          levels: HSK_LEVELS.map(({ coverImage: _unused, ...rest }) => rest),
          lessons: LESSON_PACKS,
          vocabulary: VOCABULARY_DATA,
        }
      : {
          archive: 'HSK 3.0 Archive',
          exportedAt: new Date().toISOString().split('T')[0],
          level: HSK_LEVELS.filter((l) => l.level === level).map(({ coverImage: _unused, ...rest }) => rest)[0],
          lessons: LESSON_PACKS.filter((l) => l.level === level),
          vocabulary: VOCABULARY_DATA.filter((v) => v.level === level),
        };

  const filename = level === 'all' ? 'hsk-3.0-archive-l1-l4.json' : `hsk-3.0-level-${level}.json`;
  triggerDownload(JSON.stringify(payload, null, 2), filename, 'application/json;charset=utf-8');
}

export function downloadManifestTemplate() {
  const manifest = {
    archiveName: 'HSK 3.0 Archive',
    standard: 'International Chinese Language Education Chinese Proficiency Grading Standards (HSK 3.0)',
    levels: HSK_LEVELS.map((l) => ({
      level: l.level,
      wordsCumulative: l.wordsCumulative,
      recognitionCharacters: l.recognitionChars,
      handwritingCharacters: l.handwritingChars,
      grammarPoints: l.grammarPoints,
      audioDirectory: `./audio/hsk${l.level}/`,
      pdfDirectory: `./pdfs/hsk${l.level}/`,
      dataFile: `./data/hsk${l.level}.json`,
    })),
  };

  triggerDownload(JSON.stringify(manifest, null, 2), 'manifest.json', 'application/json;charset=utf-8');
}

export function downloadAllTranscriptsBundle(level: HskLevelNumber | 'all') {
  const packs = level === 'all' ? LESSON_PACKS : LESSON_PACKS.filter((l) => l.level === level);
  const sections = packs.map((lesson) => {
    const header = `### HSK ${lesson.level} · Unit ${String(lesson.unitNumber).padStart(2, '0')}: ${lesson.title} (${lesson.chineseTitle})\n`;
    const body = lesson.lines
      .map((line, i) => `${i + 1}. ${line.speaker}: ${line.hanzi}\n   ${line.pinyin}\n   ${line.english}`)
      .join('\n\n');
    return `${header}\n${body}`;
  });

  const filename =
    level === 'all' ? 'hsk-3.0-all-transcripts-l1-l4.txt' : `hsk-3.0-level-${level}-transcripts.txt`;
  triggerDownload(sections.join('\n\n' + '—'.repeat(60) + '\n\n'), filename, 'text/plain;charset=utf-8');
}

export function triggerExternalOrPdfDownload(lesson: LessonPack, onPrintFallback: () => void) {
  if (lesson.pdfUrl) {
    const anchor = document.createElement('a');
    anchor.href = lesson.pdfUrl;
    anchor.download = lesson.pdfFileName;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return;
  }
  onPrintFallback();
}
