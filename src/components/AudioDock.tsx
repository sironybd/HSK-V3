import { BookOpen, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { LessonPack } from '../data/types';
import type { AudioPlayerState } from '../utils/audioEngine';

interface AudioDockProps {
  player: AudioPlayerState;
  onOpenReader: (lesson: LessonPack) => void;
}

const SPEED_OPTIONS = [0.75, 0.95, 1.15, 1.35];

export function AudioDock({ player, onOpenReader }: AudioDockProps) {
  const { activeLesson, currentLineIndex, isPlaying, playbackRate } = player;
  if (!activeLesson) return null;

  const currentLine = activeLesson.lines[currentLineIndex] ?? activeLesson.lines[0];
  const progressPct = ((currentLineIndex + 1) / activeLesson.lines.length) * 100;

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    player.setPlaybackRate(next);
  };

  return (
    <div
      className="no-print fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-[#E2E5E9]"
      role="region"
      aria-label="Audio Player"
    >
      {/* Thin hairline progress track */}
      <div className="h-0.5 w-full bg-[#EFF1F4]">
        <div
          className="h-full bg-[#1D3557] transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Track Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-[#6B7280] font-mono tabular-nums">
            <span className="shrink-0">HSK {activeLesson.level}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">
              Line {currentLineIndex + 1}/{activeLesson.lines.length}
            </span>
          </div>
          <div className="text-sm font-medium text-[#111827] truncate font-zh">
            {currentLine ? currentLine.hanzi : activeLesson.title}
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={player.prevLine}
            disabled={currentLineIndex === 0}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] disabled:opacity-35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3557]"
            aria-label="Previous line"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={player.togglePlayPause}
            className="w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#1D3557] text-white hover:bg-[#152842] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D3557]"
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={player.nextLine}
            disabled={currentLineIndex >= activeLesson.lines.length - 1}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] disabled:opacity-35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3557]"
            aria-label="Next line"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleSpeed}
            className="hidden sm:inline-flex items-center justify-center h-9 px-2.5 rounded-md border border-[#E2E5E9] text-xs font-mono tabular-nums text-[#374151] hover:bg-[#EFF1F4] transition-colors whitespace-nowrap shrink-0"
            title="Change playback speed"
          >
            {playbackRate.toFixed(2).replace(/\.00$/, '.0')}x
          </button>

          <button
            type="button"
            onClick={() => onOpenReader(activeLesson)}
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#E2E5E9] text-xs font-medium text-[#111827] hover:bg-[#EFF1F4] transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read PDF</span>
          </button>

          <button
            type="button"
            onClick={player.stopAndClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#EFF1F4] transition-colors"
            aria-label="Close audio player"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
