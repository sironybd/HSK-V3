import {
  Bookmark,
  BookOpen,
  Download,
  FileText,
  Pause,
  Play,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LESSON_PACKS } from '../data/lessons';
import type { HskLevelNumber, LessonPack } from '../data/types';
import type { AudioPlayerState } from '../utils/audioEngine';
import {
  downloadLessonLrc,
  downloadLessonSrt,
  downloadLessonTranscriptTxt,
} from '../utils/downloads';

interface AudioPdfLibraryProps {
  levelFilter: HskLevelNumber | 'all';
  onLevelFilterChange: (level: HskLevelNumber | 'all') => void;
  player: AudioPlayerState;
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
  onOpenReader: (lesson: LessonPack) => void;
}

const TOPICS = ['All Topics', 'Daily Life', 'Travel', 'Work & Study', 'Society & Culture', 'Health & Dining'];

export function AudioPdfLibrary({
  levelFilter,
  onLevelFilterChange,
  player,
  bookmarkedIds,
  onToggleBookmark,
  onOpenReader,
}: AudioPdfLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('All Topics');
  const [savedOnly, setSavedOnly] = useState(false);
  const [openDownloadId, setOpenDownloadId] = useState<string | null>(null);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LESSON_PACKS.filter((lesson) => {
      if (levelFilter !== 'all' && lesson.level !== levelFilter) return false;
      if (topicFilter !== 'All Topics' && lesson.topic !== topicFilter) return false;
      if (savedOnly && !bookmarkedIds.includes(lesson.id)) return false;
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.chineseTitle.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q) ||
        lesson.topic.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, topicFilter, savedOnly, searchQuery, bookmarkedIds]);

  const handleResetFilters = () => {
    onLevelFilterChange('all');
    setTopicFilter('All Topics');
    setSearchQuery('');
    setSavedOnly(false);
  };

  return (
    <section id="library" className="no-print py-14 lg:py-20 bg-white border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E5E9]">
          <div>
            <p className="text-xs font-mono text-[#6B7280]">Audio &amp; Companion PDF</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Listening library &amp; reading sheets
            </h2>
          </div>
          <p className="text-sm font-mono tabular-nums text-[#6B7280]">
            Showing {filteredLessons.length} of {LESSON_PACKS.length} units
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Level Segmented Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFF1F4] rounded-md w-fit"
            role="tablist"
            aria-label="Filter lessons by HSK level"
          >
            {(['all', 1, 2, 3, 4] as const).map((lvl) => {
              const active = levelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onLevelFilterChange(lvl)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : `HSK ${lvl}`}
                </button>
              );
            })}
          </div>

          {/* Search & Secondary Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[210px]">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or topic..."
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-[#E2E5E9] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D3557]"
              />
            </div>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by topic"
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E2E5E9] rounded-md text-[#374151] focus:outline-none focus:border-[#1D3557]"
            >
              {TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              className={`h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                savedOnly
                  ? 'bg-[#1D3557] text-white border-[#1D3557]'
                  : 'bg-white text-[#374151] border-[#E2E5E9] hover:bg-[#F6F7F8]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
              <span>Saved</span>
            </button>
          </div>
        </div>

        {/* Clean Archival Lesson List */}
        {filteredLessons.length === 0 ? (
          <div className="mt-8 py-14 text-center border border-[#E2E5E9] rounded-md bg-[#F9FAFB]">
            <p className="text-sm font-medium text-[#111827]">
              No lesson units match these filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1D3557] border border-[#E2E5E9] bg-white rounded-md hover:bg-[#EFF1F4]"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 border-t border-[#E2E5E9] divide-y divide-[#E2E5E9]">
            {filteredLessons.map((lesson) => {
              const isCurrent = player.activeLesson?.id === lesson.id;
              const isPlayingThis = isCurrent && player.isPlaying;
              const isBookmarked = bookmarkedIds.includes(lesson.id);

              return (
                <article
                  key={lesson.id}
                  className={`py-5 px-2 -mx-2 rounded-md flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-colors ${
                    isCurrent ? 'bg-[#1D3557]/[0.035]' : 'hover:bg-[#F9FAFB]'
                  }`}
                >
                  {/* Left: Index + Editorial Details */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="w-12 shrink-0 pt-0.5 text-xs font-mono tabular-nums text-[#6B7280]">
                      L{lesson.level}-{String(lesson.unitNumber).padStart(2, '0')}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-serif text-lg font-medium text-[#111827]">
                          {lesson.title}
                        </h3>
                        <span className="font-zh text-sm text-[#4B5563]">
                          {lesson.chineseTitle}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280] font-mono tabular-nums">
                        <span>HSK {lesson.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.durationLabel} audio</span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.pdfPages} pp PDF</span>
                      </div>

                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed max-w-[68ch]">
                        {lesson.summary}
                      </p>
                    </div>
                  </div>

                  {/* Right: Functional Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pl-16 lg:pl-0">
                    <button
                      type="button"
                      onClick={() =>
                        isCurrent
                          ? player.togglePlayPause()
                          : player.playLesson(lesson, 0)
                      }
                      className={`inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        isPlayingThis
                          ? 'bg-[#1D3557] text-white border-[#1D3557]'
                          : 'bg-white text-[#111827] border-[#E2E5E9] hover:border-[#1D3557] hover:text-[#1D3557]'
                      }`}
                    >
                      {isPlayingThis ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{isPlayingThis ? 'Pause' : 'Listen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenReader(lesson)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md border border-[#E2E5E9] bg-white text-[#111827] hover:bg-[#EFF1F4] transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(lesson.id)}
                      className={`w-9 h-9 inline-flex items-center justify-center rounded-md border transition-colors ${
                        isBookmarked
                          ? 'border-[#1D3557] text-[#1D3557] bg-[#1D3557]/5'
                          : 'border-[#E2E5E9] text-[#6B7280] bg-white hover:text-[#111827] hover:bg-[#EFF1F4]'
                      }`}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Save lesson'}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDownloadId((prev) => (prev === lesson.id ? null : lesson.id))
                        }
                        className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#E2E5E9] bg-white text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] transition-colors"
                        aria-label={`Download options for ${lesson.title}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      {openDownloadId === lesson.id && (
                        <div className="absolute right-0 mt-1.5 w-48 bg-white border border-[#E2E5E9] rounded-md shadow-lg py-1 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDownloadId(null);
                              onOpenReader(lesson);
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#4B5563]" />
                            <span>Open PDF / Print</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              downloadLessonTranscriptTxt(lesson);
                              setOpenDownloadId(null);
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
                              setOpenDownloadId(null);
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
                              setOpenDownloadId(null);
                            }}
                            className="w-full px-3.5 py-2 text-left text-xs text-[#111827] hover:bg-[#F6F7F8] flex items-center gap-2"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#4B5563]" />
                            <span>Synced lyrics (.lrc)</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
