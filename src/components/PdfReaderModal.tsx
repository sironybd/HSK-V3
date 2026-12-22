import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Pause,
  Play,
  Printer,
  SkipBack,
  SkipForward,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LessonPack } from '../data/types';
import { type AudioPlayerState, speakSinglePhrase } from '../utils/audioEngine';
import {
  downloadLessonLrc,
  downloadLessonSrt,
  downloadLessonTranscriptTxt,
} from '../utils/downloads';

interface PdfReaderModalProps {
  lesson: LessonPack;
  player: AudioPlayerState;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [0.75, 0.95, 1.15, 1.35];

export function PdfReaderModal({
  lesson,
  player,
  isBookmarked,
  onToggleBookmark,
  onClose,
}: PdfReaderModalProps) {
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showAnswers, setShowAnswers] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [viewMode, setViewMode] = useState<'companion' | 'embedded'>(
    lesson.pdfUrl ? 'embedded' : 'companion'
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const isThisLessonActive = player.activeLesson?.id === lesson.id;
  const isPlayingThis = isThisLessonActive && player.isPlaying;
  const activeLineIdx = isThisLessonActive ? player.currentLineIndex : -1;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handlePlayToggle = () => {
    if (isThisLessonActive) {
      player.togglePlayPause();
    } else {
      player.playLesson(lesson, 0);
    }
  };

  const handlePrintPdf = () => {
    setViewMode('companion');
    setMenuOpen(false);
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(player.playbackRate);
    player.setPlaybackRate(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#EFF1F4] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`${lesson.title} PDF and Audio Reader`}
    >
      {/* Top Reader Toolbar */}
      <header className="no-print h-16 shrink-0 bg-white border-b border-[#E2E5E9] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium text-[#374151] hover:bg-[#EFF1F4] hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="hidden sm:inline text-[#D1D5DB]" aria-hidden="true">
            |
          </span>
          <div className="min-w-0 hidden sm:block">
            <div className="text-sm font-medium text-[#111827] truncate">{lesson.title}</div>
            <div className="text-xs text-[#6B7280] font-mono tabular-nums">
              HSK {lesson.level} · Unit {String(lesson.unitNumber).padStart(2, '0')} · {lesson.pdfPages} pages
            </div>
          </div>
        </div>

        {/* Display & Download Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {lesson.pdfUrl && (
            <div className="hidden md:flex items-center gap-1 p-1 bg-[#EFF1F4] rounded-md">
              <button
                type="button"
                onClick={() => setViewMode('companion')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  viewMode === 'companion'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Companion View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('embedded')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  viewMode === 'embedded'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Raw PDF
              </button>
            </div>
          )}

          {viewMode === 'companion' && (
            <div className="hidden lg:flex items-center gap-1 border border-[#E2E5E9] rounded-md p-0.5 bg-white">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(85, z - 10))}
                className="w-8 h-8 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111827] rounded hover:bg-[#EFF1F4]"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono tabular-nums text-[#374151] w-11 text-center">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(125, z + 10))}
                className="w-8 h-8 inline-flex items-center justify-center text-[#4B5563] hover:text-[#111827] rounded hover:bg-[#EFF1F4]"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(lesson.id)}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-md border transition-colors ${
              isBookmarked
                ? 'border-[#1D3557] text-[#1D3557] bg-[#1D3557]/5'
                : 'border-[#E2E5E9] text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4]'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
          >
            <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#1D3557] text-white text-xs font-medium hover:bg-[#152842] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1.5 w-52 bg-white border border-[#E2E5E9] rounded-md shadow-lg py-1 z-50">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                >
                  <Printer className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadLessonTranscriptTxt(lesson);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>Transcript (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadLessonSrt(lesson);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>Subtitles (.srt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadLessonLrc(lesson);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-[#4B5563]" />
                  <span>Synced Lyrics (.lrc)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Reading Toggle Strip */}
      {viewMode === 'companion' && (
        <div className="no-print bg-[#F6F7F8] border-b border-[#E2E5E9] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#374151] select-none">
              <input
                type="checkbox"
                checked={showPinyin}
                onChange={(e) => setShowPinyin(e.target.checked)}
                className="accent-[#1D3557] rounded"
              />
              <span>Show Pinyin</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#374151] select-none">
              <input
                type="checkbox"
                checked={showEnglish}
                onChange={(e) => setShowEnglish(e.target.checked)}
                className="accent-[#1D3557] rounded"
              />
              <span>Show English</span>
            </label>
          </div>
          <p className="text-xs text-[#6B7280]">
            Click any sentence inside the sheet to listen from that line.
          </p>
        </div>
      )}

      {/* Main Reader Canvas */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-10 pb-28">
        {viewMode === 'embedded' && lesson.pdfUrl ? (
          <div className="max-w-[960px] mx-auto h-full min-h-[70vh] bg-white border border-[#E2E5E9] rounded-md overflow-hidden">
            <iframe
              src={lesson.pdfUrl}
              title={lesson.pdfFileName}
              className="w-full h-full min-h-[70vh]"
            />
          </div>
        ) : (
          <div
            className="mx-auto transition-transform origin-top"
            style={{
              maxWidth: '820px',
              transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
              marginBottom: zoom > 100 ? `${(zoom - 100) * 6}px` : undefined,
            }}
          >
            {/* A4 Sheet 1: Transcript */}
            <article className="print-only-sheet bg-white border border-[#D8DDE3] rounded-sm px-7 sm:px-14 py-10 sm:py-14 shadow-xs">
              {/* Sheet Masthead */}
              <div className="flex items-start justify-between gap-6 border-b border-[#E2E5E9] pb-6">
                <div>
                  <p className="text-xs font-mono text-[#6B7280] tabular-nums">
                    HSK 3.0 Archive · Level {lesson.level} · Unit{' '}
                    {String(lesson.unitNumber).padStart(2, '0')}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827] leading-tight">
                    {lesson.title}
                  </h2>
                  <p className="mt-1 font-zh text-lg text-[#4B5563]">{lesson.chineseTitle}</p>
                </div>
                <div className="text-right text-xs text-[#6B7280] font-mono tabular-nums shrink-0">
                  <div>{lesson.format}</div>
                  <div className="mt-1">{lesson.durationLabel}</div>
                  <div className="mt-1">{lesson.topic}</div>
                </div>
              </div>

              <p className="mt-6 text-sm text-[#4B5563] leading-relaxed max-w-[65ch]">
                {lesson.summary}
              </p>

              {/* Dialogue / Passage Lines */}
              <div className="mt-8 divide-y divide-[#EFF1F4]">
                {lesson.lines.map((line, index) => {
                  const isActive = index === activeLineIdx;
                  return (
                    <div
                      key={line.id}
                      onClick={() => player.playLesson(lesson, index)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          player.playLesson(lesson, index);
                        }
                      }}
                      className={`group py-4 -mx-3 px-3 rounded-md cursor-pointer transition-colors ${
                        isActive ? 'bg-[#1D3557]/[0.06]' : 'hover:bg-[#F6F7F8]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-8 shrink-0 pt-1 text-xs font-mono tabular-nums text-[#6B7280] flex items-center gap-1">
                          {isActive && isPlayingThis ? (
                            <Volume2 className="w-3.5 h-3.5 text-[#1D3557]" />
                          ) : (
                            <span>{String(index + 1).padStart(2, '0')}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs text-[#6B7280] mb-1">
                            <span className="font-medium text-[#374151]">{line.speaker}</span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span>{line.speakerEn}</span>
                          </div>
                          <p
                            className={`font-zh text-lg sm:text-xl leading-relaxed ${
                              isActive ? 'text-[#1D3557] font-medium' : 'text-[#111827]'
                            }`}
                          >
                            {line.hanzi}
                          </p>
                          {showPinyin && (
                            <p className="mt-1 text-sm text-[#4B5563] leading-relaxed">
                              {line.pinyin}
                            </p>
                          )}
                          {showEnglish && (
                            <p className="mt-1 text-sm text-[#6B7280] leading-relaxed">
                              {line.english}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sheet 1 Footer */}
              <div className="mt-12 pt-4 border-t border-[#E2E5E9] flex items-center justify-between text-xs font-mono text-[#6B7280] tabular-nums">
                <span>{lesson.pdfFileName}</span>
                <span>Page 1 of 2</span>
              </div>
            </article>

            {/* A4 Sheet 2: Vocabulary, Grammar & Check */}
            <article className="print-only-sheet print-page-break mt-6 bg-white border border-[#D8DDE3] rounded-sm px-7 sm:px-14 py-10 sm:py-14 shadow-xs">
              <div className="flex items-baseline justify-between border-b border-[#E2E5E9] pb-4">
                <h3 className="font-serif text-xl font-medium text-[#111827]">
                  Study Notes &amp; Comprehension
                </h3>
                <span className="text-xs font-mono text-[#6B7280] tabular-nums">
                  HSK {lesson.level} · Unit {String(lesson.unitNumber).padStart(2, '0')}
                </span>
              </div>

              {/* Key Vocabulary Table */}
              <section className="mt-8">
                <h4 className="text-sm font-semibold text-[#111827] mb-3">Key Vocabulary</h4>
                <div className="overflow-x-auto border border-[#E2E5E9] rounded-md">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#F6F7F8] border-b border-[#E2E5E9] text-xs text-[#4B5563]">
                        <th className="py-2.5 px-3 font-medium">Hanzi</th>
                        <th className="py-2.5 px-3 font-medium">Pinyin</th>
                        <th className="py-2.5 px-3 font-medium">Type</th>
                        <th className="py-2.5 px-3 font-medium">Meaning</th>
                        <th className="no-print py-2.5 px-3 font-medium text-right">Listen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF1F4]">
                      {lesson.keyWords.map((word) => (
                        <tr key={word.hanzi} className="hover:bg-[#F9FAFB]">
                          <td className="py-2.5 px-3 font-zh text-base text-[#111827]">
                            {word.hanzi}
                          </td>
                          <td className="py-2.5 px-3 text-[#374151]">{word.pinyin}</td>
                          <td className="py-2.5 px-3 text-xs text-[#6B7280]">{word.pos}</td>
                          <td className="py-2.5 px-3 text-[#374151]">{word.english}</td>
                          <td className="no-print py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => speakSinglePhrase(word.hanzi, player.playbackRate)}
                              className="w-8 h-8 inline-flex items-center justify-center rounded text-[#4B5563] hover:text-[#1D3557] hover:bg-[#EFF1F4] transition-colors"
                              aria-label={`Pronounce ${word.hanzi}`}
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Grammar Notes */}
              <section className="mt-10">
                <h4 className="text-sm font-semibold text-[#111827] mb-4">Grammar Points</h4>
                <div className="space-y-4">
                  {lesson.grammarNotes.map((note) => (
                    <div
                      key={note.pattern}
                      className="p-5 rounded-md border border-[#E2E5E9] bg-[#F9FAFB]"
                    >
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-zh text-base font-semibold text-[#1D3557]">
                          {note.pattern}
                        </span>
                        <span className="text-[#9CA3AF]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-sm font-medium text-[#111827]">{note.title}</span>
                      </div>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                        {note.explanation}
                      </p>
                      <div className="mt-3 pt-3 border-t border-[#E2E5E9]">
                        <p className="font-zh text-base text-[#111827]">{note.exampleHanzi}</p>
                        {showPinyin && (
                          <p className="text-xs text-[#4B5563] mt-0.5">{note.examplePinyin}</p>
                        )}
                        {showEnglish && (
                          <p className="text-xs text-[#6B7280] mt-0.5">{note.exampleEnglish}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Comprehension Check */}
              <section className="mt-10">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-[#111827]">Comprehension Check</h4>
                  <button
                    type="button"
                    onClick={() => setShowAnswers((a) => !a)}
                    className="no-print inline-flex items-center gap-1 text-xs font-medium text-[#1D3557] hover:underline"
                  >
                    <span>{showAnswers ? 'Hide answers' : 'Show answers'}</span>
                    {showAnswers ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <ol className="space-y-3 divide-y divide-[#EFF1F4]">
                  {lesson.questions.map((q, idx) => (
                    <li key={q.id} className={idx > 0 ? 'pt-3' : ''}>
                      <p className="text-sm font-zh text-[#111827]">
                        {idx + 1}. {q.questionZh}
                      </p>
                      {showEnglish && (
                        <p className="text-xs text-[#6B7280] mt-0.5">{q.questionEn}</p>
                      )}
                      {showAnswers && (
                        <p className="mt-1.5 text-xs text-[#1D3557] font-medium">
                          Answer: {q.answerEn}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </section>

              {/* Sheet 2 Footer */}
              <div className="mt-12 pt-4 border-t border-[#E2E5E9] flex items-center justify-between text-xs font-mono text-[#6B7280] tabular-nums">
                <span>HSK 3.0 Archive</span>
                <span>Page 2 of 2</span>
              </div>
            </article>
          </div>
        )}
      </div>

      {/* Synchronized Audio Bar inside Reader */}
      <footer className="no-print h-16 shrink-0 bg-white border-t border-[#E2E5E9] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-[#6B7280] font-mono tabular-nums">
            {isThisLessonActive
              ? `Playing line ${player.currentLineIndex + 1} of ${lesson.lines.length}`
              : `${lesson.audioFileName} · ${lesson.durationLabel}`}
          </div>
          <div className="text-xs text-[#374151] truncate">
            {isThisLessonActive
              ? lesson.lines[player.currentLineIndex]?.hanzi
              : 'Ready to play synchronized transcript audio'}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              isThisLessonActive
                ? player.prevLine()
                : player.playLesson(lesson, 0)
            }
            disabled={isThisLessonActive && player.currentLineIndex === 0}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] disabled:opacity-35"
            aria-label="Previous line"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handlePlayToggle}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-[#1D3557] text-white text-xs font-medium hover:bg-[#152842] transition-colors whitespace-nowrap"
          >
            {isPlayingThis ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlayingThis ? 'Pause' : 'Listen'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              isThisLessonActive
                ? player.nextLine()
                : player.playLesson(lesson, 0)
            }
            disabled={isThisLessonActive && player.currentLineIndex >= lesson.lines.length - 1}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] disabled:opacity-35"
            aria-label="Next line"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            className="hidden sm:inline-flex items-center justify-center h-9 px-2.5 rounded-md border border-[#E2E5E9] text-xs font-mono tabular-nums text-[#374151] hover:bg-[#EFF1F4]"
          >
            {player.playbackRate.toFixed(2).replace(/\.00$/, '.0')}x
          </button>
        </div>
      </footer>
    </div>
  );
}
