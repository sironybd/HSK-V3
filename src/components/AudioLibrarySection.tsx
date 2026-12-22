import {
  Bookmark,
  Download,
  FileText,
  Pause,
  Play,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ARCHIVE,
  type ArchivePdf,
  type ArchiveTrack,
  formatBytes,
  triggerFileDownload,
} from '../data/archive';
import type { HskLevelNumber } from '../data/types';
import type { Mp3PlayerState } from '../utils/mp3Player';

interface AudioLibrarySectionProps {
  activeLevel: HskLevelNumber;
  onLevelChange: (level: HskLevelNumber) => void;
  player: Mp3PlayerState;
  savedTrackIds: string[];
  onToggleSaveTrack: (id: string) => void;
  onOpenPdf: (doc: ArchivePdf) => void;
}

interface LessonGroup {
  lesson: number;
  tracks: ArchiveTrack[];
  totalBytes: number;
  totalSizeLabel: string;
}

export function AudioLibrarySection({
  activeLevel,
  onLevelChange,
  player,
  savedTrackIds,
  onToggleSaveTrack,
  onOpenPdf,
}: AudioLibrarySectionProps) {
  const levelSummary = useMemo(
    () => ARCHIVE.levels.find((l) => l.level === activeLevel)!,
    [activeLevel]
  );

  const [activeCollection, setActiveCollection] = useState<string>(
    levelSummary.collections[0]?.key ?? 'textbook'
  );
  const [selectedLesson, setSelectedLesson] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  // Sync collection & lesson when level changes
  useEffect(() => {
    const firstCol = levelSummary.collections[0]?.key ?? 'textbook';
    setActiveCollection(firstCol);
    setSelectedLesson(1);
    setSearchQuery('');
  }, [levelSummary]);

  const collectionTracks = useMemo(() => {
    return ARCHIVE.audioTracks.filter(
      (t) => t.level === activeLevel && t.collection === activeCollection
    );
  }, [activeLevel, activeCollection]);

  const lessonGroups = useMemo<LessonGroup[]>(() => {
    const map = new Map<number, ArchiveTrack[]>();
    for (const track of collectionTracks) {
      const list = map.get(track.lesson) ?? [];
      list.push(track);
      map.set(track.lesson, list);
    }
    return [...map.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([lesson, tracks]) => {
        const totalBytes = tracks.reduce((s, t) => s + t.sizeBytes, 0);
        return {
          lesson,
          tracks,
          totalBytes,
          totalSizeLabel: formatBytes(totalBytes),
        };
      });
  }, [collectionTracks]);

  // Ensure selected lesson exists in current collection (e.g., HSK 3 workbook only has L1,2,3,4,8,9,13,17)
  useEffect(() => {
    if (lessonGroups.length > 0 && !lessonGroups.some((g) => g.lesson === selectedLesson)) {
      setSelectedLesson(lessonGroups[0].lesson);
    }
  }, [lessonGroups, selectedLesson]);

  const activeGroup = useMemo(
    () => lessonGroups.find((g) => g.lesson === selectedLesson) ?? lessonGroups[0],
    [lessonGroups, selectedLesson]
  );

  // When searching or viewing saved tracks, show flat matches across the active level
  const isFiltering = searchQuery.trim().length > 0 || savedOnly;

  const displayedTracks = useMemo(() => {
    if (!isFiltering) return activeGroup?.tracks ?? [];
    const q = searchQuery.trim().toLowerCase();
    return ARCHIVE.audioTracks.filter((t) => {
      if (savedOnly && !savedTrackIds.includes(t.id)) return false;
      if (!savedOnly && t.level !== activeLevel) return false;
      if (!q) return true;
      return (
        t.fileName.toLowerCase().includes(q) ||
        t.label.toLowerCase().includes(q) ||
        t.collectionLabel.toLowerCase().includes(q) ||
        `lesson ${t.lesson}`.includes(q) ||
        `lesson ${String(t.lesson).padStart(2, '0')}`.includes(q) ||
        `l${t.lesson}`.includes(q)
      );
    });
  }, [isFiltering, activeGroup, searchQuery, savedOnly, savedTrackIds, activeLevel]);

  const levelPdfs = useMemo(
    () => ARCHIVE.pdfDocs.filter((p) => p.level === activeLevel),
    [activeLevel]
  );

  return (
    <section id="audio" className="py-14 lg:py-20 bg-white border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E5E9]">
          <div>
            <p className="text-xs font-mono text-[#6B7280]">Audio Browser</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Listening library ({ARCHIVE.totals.audioCount} MP3s)
            </h2>
          </div>
          <p className="text-xs font-mono tabular-nums text-[#6B7280]">
            HSK {activeLevel} · {levelSummary.audioCount} tracks · {levelSummary.totalSizeLabel}
          </p>
        </div>

        {/* Top Controls Row */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Level Tabs */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex items-center gap-1 p-1 bg-[#EFF1F4] rounded-md"
              role="tablist"
              aria-label="Select HSK Level"
            >
              {([1, 2, 3, 4] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={activeLevel === lvl}
                  onClick={() => {
                    onLevelChange(lvl);
                    setSavedOnly(false);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    activeLevel === lvl && !savedOnly
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  HSK {lvl}
                </button>
              ))}
            </div>

            {/* Collection Sub-Tabs */}
            {!savedOnly && (
              <div className="inline-flex flex-wrap items-center gap-1 border-b border-transparent">
                {levelSummary.collections.map((col) => {
                  const selected = activeCollection === col.key;
                  return (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() => {
                        setActiveCollection(col.key);
                        setSearchQuery('');
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-[#1D3557] text-[#1D3557]'
                          : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {col.label} ({col.trackCount})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Search & Saved Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[210px]">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lesson or filename..."
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-[#E2E5E9] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D3557]"
              />
            </div>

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
              <span>Saved ({savedTrackIds.length})</span>
            </button>
          </div>
        </div>

        {/* Main 2-Pane Browser */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Lesson Selector Grid (hidden during global search/saved mode) */}
          {!isFiltering && (
            <aside className="lg:col-span-4 border border-[#E2E5E9] rounded-md overflow-hidden bg-[#F9FAFB]">
              <div className="px-4 py-3 border-b border-[#E2E5E9] bg-white flex items-center justify-between">
                <span className="text-xs font-medium text-[#111827]">
                  Lessons ({lessonGroups.length})
                </span>
                <span className="text-xs font-mono tabular-nums text-[#6B7280]">
                  {collectionTracks.length} files
                </span>
              </div>

              <div className="max-h-[460px] overflow-y-auto divide-y divide-[#EFF1F4]">
                {lessonGroups.map((group) => {
                  const isActive = group.lesson === activeGroup?.lesson;
                  const isLessonPlaying =
                    player.isPlaying &&
                    player.activeTrack?.level === activeLevel &&
                    player.activeTrack?.collection === activeCollection &&
                    player.activeTrack?.lesson === group.lesson;

                  return (
                    <button
                      key={group.lesson}
                      type="button"
                      onClick={() => setSelectedLesson(group.lesson)}
                      className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                        isActive
                          ? 'bg-white text-[#111827]'
                          : 'hover:bg-white/70 text-[#374151]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`text-xs font-mono tabular-nums ${
                            isActive ? 'text-[#1D3557] font-semibold' : 'text-[#6B7280]'
                          }`}
                        >
                          {String(group.lesson).padStart(2, '0')}
                        </span>
                        <span className={`text-sm truncate ${isActive ? 'font-semibold' : 'font-normal'}`}>
                          Lesson {String(group.lesson).padStart(2, '0')}
                        </span>
                        {isLessonPlaying && (
                          <Volume2 className="w-3.5 h-3.5 text-[#1D3557] shrink-0" />
                        )}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#6B7280] shrink-0">
                        {group.tracks.length} tr · {group.totalSizeLabel}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Companion Level PDFs Shortcut */}
              {levelPdfs.length > 0 && (
                <div className="border-t border-[#E2E5E9] bg-white p-4 space-y-2">
                  <div className="text-xs font-mono text-[#6B7280]">
                    Related HSK {activeLevel} PDFs
                  </div>
                  {levelPdfs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => onOpenPdf(doc)}
                      className="w-full py-1.5 text-left flex items-center justify-between gap-2 text-xs text-[#1D3557] hover:underline"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{doc.title}</span>
                      </span>
                      <span className="font-mono text-[#6B7280] shrink-0">{doc.sizeLabel}</span>
                    </button>
                  ))}
                </div>
              )}
            </aside>
          )}

          {/* Right: Track Listing */}
          <div className={isFiltering ? 'lg:col-span-12' : 'lg:col-span-8'}>
            <div className="border border-[#E2E5E9] rounded-md bg-white overflow-hidden">
              {/* Tracklist Header */}
              <div className="px-5 py-4 border-b border-[#E2E5E9] flex flex-wrap items-center justify-between gap-3 bg-[#F9FAFB]">
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#111827]">
                    {savedOnly
                      ? 'Saved audio tracks'
                      : searchQuery.trim()
                        ? `Search results in HSK ${activeLevel}`
                        : `Lesson ${String(activeGroup?.lesson ?? 1).padStart(2, '0')}`}
                  </h3>
                  <p className="text-xs font-mono tabular-nums text-[#6B7280] mt-0.5">
                    {isFiltering
                      ? `${displayedTracks.length} matching MP3 files`
                      : `${activeGroup?.tracks.length ?? 0} MP3 tracks · ${activeGroup?.totalSizeLabel ?? '0 B'}`}
                  </p>
                </div>

                {displayedTracks.length > 0 && (
                  <div className="flex items-center gap-2">
                    {isFiltering && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSavedOnly(false);
                        }}
                        className="inline-flex items-center gap-1 h-9 px-3 text-xs font-medium rounded-md border border-[#E2E5E9] bg-white text-[#4B5563] hover:text-[#111827]"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => player.playTrack(displayedTracks[0], displayedTracks)}
                      className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-medium rounded-md bg-[#1D3557] text-white hover:bg-[#152842] transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Play all</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Track Rows */}
              {displayedTracks.length === 0 ? (
                <div className="py-14 px-6 text-center text-sm text-[#6B7280]">
                  {savedOnly
                    ? 'No tracks saved yet. Click the bookmark icon next to any MP3 to save it here.'
                    : 'No audio tracks match your search.'}
                </div>
              ) : (
                <ul className="divide-y divide-[#EFF1F4]">
                  {displayedTracks.map((track, idx) => {
                    const isCurrent = player.activeTrack?.id === track.id;
                    const isPlayingThis = isCurrent && player.isPlaying;
                    const isSaved = savedTrackIds.includes(track.id);

                    return (
                      <li
                        key={track.id}
                        className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                          isCurrent ? 'bg-[#1D3557]/[0.05]' : 'hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              isCurrent
                                ? player.togglePlayPause()
                                : player.playTrack(track, displayedTracks)
                            }
                            className={`w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-md border transition-colors ${
                              isPlayingThis
                                ? 'bg-[#1D3557] border-[#1D3557] text-white'
                                : 'bg-white border-[#E2E5E9] text-[#111827] hover:border-[#1D3557] hover:text-[#1D3557]'
                            }`}
                            aria-label={isPlayingThis ? `Pause ${track.fileName}` : `Play ${track.fileName}`}
                          >
                            {isPlayingThis ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 ml-0.5" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-[#111827] truncate">
                              {isFiltering
                                ? `HSK ${track.level} · L${String(track.lesson).padStart(2, '0')} · ${track.label}`
                                : `${String(idx + 1).padStart(2, '0')}. ${track.label}`}
                            </div>
                            <div className="text-xs font-mono text-[#6B7280] tabular-nums truncate">
                              {track.fileName}
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              {track.sizeLabel}
                              {isFiltering && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{track.collectionLabel}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleSaveTrack(track.id)}
                            className={`w-8 h-8 inline-flex items-center justify-center rounded-md transition-colors ${
                              isSaved
                                ? 'text-[#1D3557] bg-[#1D3557]/8'
                                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#EFF1F4]'
                            }`}
                            aria-label={isSaved ? 'Remove saved track' : 'Save track'}
                          >
                            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>

                          <button
                            type="button"
                            onClick={() => triggerFileDownload(track.url, track.fileName)}
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#E2E5E9] bg-white text-xs font-medium text-[#374151] hover:border-[#1D3557] hover:text-[#1D3557] transition-colors whitespace-nowrap"
                            aria-label={`Download ${track.fileName}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">MP3</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
