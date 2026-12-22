import {
  Download,
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { triggerFileDownload } from '../data/archive';
import { type Mp3PlayerState, formatAudioTime } from '../utils/mp3Player';

interface AudioDockProps {
  player: Mp3PlayerState;
}

const SPEEDS = [0.75, 1.0, 1.25, 1.5];

export function AudioDock({ player }: AudioDockProps) {
  const { activeTrack, activeIndex, playlist, isPlaying, isLoading, currentTime, duration, error } =
    player;
  if (!activeTrack) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(player.playbackRate);
    player.setPlaybackRate(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 bg-white/97 backdrop-blur border-t border-[#E2E5E9] shadow-[0_-4px_20px_rgba(17,24,39,0.06)]"
      role="region"
      aria-label="Audio Player"
    >
      {/* Interactive Scrub Bar */}
      <div className="relative h-1.5 bg-[#EFF1F4] group">
        <div
          className="absolute inset-y-0 left-0 bg-[#1D3557] pointer-events-none"
          style={{ width: `${progressPct}%` }}
        />
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 1}
          step={0.1}
          value={Math.min(currentTime, duration > 0 ? duration : 1)}
          onChange={(e) => player.seek(parseFloat(e.target.value))}
          aria-label="Seek audio position"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Track Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-[#6B7280] font-mono tabular-nums">
            <span className="shrink-0">HSK {activeTrack.level}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">Lesson {String(activeTrack.lesson).padStart(2, '0')}</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline shrink-0">
              {activeIndex + 1}/{playlist.length}
            </span>
          </div>
          <div className="text-sm font-medium text-[#111827] truncate">
            {activeTrack.label}
            <span className="ml-2 text-xs font-mono text-[#6B7280]">{activeTrack.fileName}</span>
          </div>
          {error && <p className="text-[11px] text-[#B91C1C] truncate">{error}</p>}
        </div>

        {/* Transport Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={player.prevTrack}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] transition-colors"
            aria-label="Previous track"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={player.togglePlayPause}
            className="w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#1D3557] text-white hover:bg-[#152842] transition-colors"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={player.nextTrack}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4] transition-colors"
            aria-label="Next track"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <div className="hidden md:flex items-center gap-1 pl-2 text-xs font-mono tabular-nums text-[#6B7280]">
            <span>{formatAudioTime(currentTime)}</span>
            <span>/</span>
            <span>{formatAudioTime(duration)}</span>
          </div>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleSpeed}
            className="hidden sm:inline-flex items-center justify-center h-8 px-2 rounded-md border border-[#E2E5E9] text-xs font-mono tabular-nums text-[#374151] hover:bg-[#EFF1F4]"
            title="Playback speed"
          >
            {player.playbackRate.toFixed(2).replace(/\.00$/, '.0')}x
          </button>

          <button
            type="button"
            onClick={player.toggleLoop}
            className={`hidden md:inline-flex w-8 h-8 items-center justify-center rounded-md border transition-colors ${
              player.loopTrack
                ? 'border-[#1D3557] text-[#1D3557] bg-[#1D3557]/8'
                : 'border-[#E2E5E9] text-[#6B7280] hover:text-[#111827]'
            }`}
            title={player.loopTrack ? 'Loop current track: On' : 'Loop current track: Off'}
            aria-label="Toggle loop"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={player.toggleMute}
            className="hidden lg:inline-flex w-8 h-8 items-center justify-center rounded-md text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F4]"
            aria-label={player.isMuted ? 'Unmute' : 'Mute'}
          >
            {player.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => triggerFileDownload(activeTrack.url, activeTrack.fileName)}
            className="hidden sm:inline-flex w-8 h-8 items-center justify-center rounded-md border border-[#E2E5E9] text-[#4B5563] hover:text-[#1D3557] hover:border-[#1D3557] transition-colors"
            title={`Download ${activeTrack.fileName}`}
            aria-label={`Download ${activeTrack.fileName}`}
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={player.closePlayer}
            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#EFF1F4]"
            aria-label="Close player"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
