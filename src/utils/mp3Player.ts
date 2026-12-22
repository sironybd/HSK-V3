import { useCallback, useEffect, useRef, useState } from 'react';
import type { ArchiveTrack } from '../data/archive';

export interface Mp3PlayerState {
  playlist: ArchiveTrack[];
  activeTrack: ArchiveTrack | null;
  activeIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;
  isMuted: boolean;
  loopTrack: boolean;
  autoAdvance: boolean;
  playTrack: (track: ArchiveTrack, queue?: ArchiveTrack[]) => void;
  togglePlayPause: () => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setPlaybackRate: (rate: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleLoop: () => void;
  toggleAutoAdvance: () => void;
  closePlayer: () => void;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function useMp3Player(): Mp3PlayerState {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [playlist, setPlaylist] = useState<ArchiveTrack[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRateState] = useState<number>(1.0);
  const [volume, setVolumeState] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [loopTrack, setLoopTrack] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);

  const playlistRef = useRef<ArchiveTrack[]>([]);
  const indexRef = useRef<number>(-1);
  const loopRef = useRef<boolean>(false);
  const autoAdvanceRef = useRef<boolean>(true);

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    indexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    loopRef.current = loopTrack;
    if (audioRef.current) audioRef.current.loop = loopTrack;
  }, [loopTrack]);

  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  const loadAndPlay = useCallback((track: ArchiveTrack) => {
    if (!audioRef.current) return;
    const el = audioRef.current;
    setError(null);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);
    el.src = track.url;
    el.playbackRate = playbackRate;
    el.volume = isMuted ? 0 : volume;
    el.loop = loopRef.current;
    el.play().catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Unable to play this audio file.';
      if (!msg.toLowerCase().includes('abort')) {
        setError('Playback could not start. Click play again or download the MP3.');
      }
      setIsPlaying(false);
      setIsLoading(false);
    });
  }, [isMuted, playbackRate, volume]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handlePlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setError(null);
    };
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const handleError = () => {
      setError('This MP3 file could not be loaded. Check hosting path or download directly.');
      setIsPlaying(false);
      setIsLoading(false);
    };
    const handleEnded = () => {
      if (loopRef.current) return;
      const list = playlistRef.current;
      const idx = indexRef.current;
      if (autoAdvanceRef.current && idx >= 0 && idx + 1 < list.length) {
        const nextIdx = idx + 1;
        setActiveIndex(nextIdx);
        audio.src = list[nextIdx].url;
        setCurrentTime(0);
        setDuration(0);
        setIsLoading(true);
        audio.play().catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
        });
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const activeTrack =
    activeIndex >= 0 && activeIndex < playlist.length ? playlist[activeIndex] : null;

  const playTrack = useCallback(
    (track: ArchiveTrack, queue?: ArchiveTrack[]) => {
      const targetQueue = queue && queue.length > 0 ? queue : [track];
      const idx = Math.max(0, targetQueue.findIndex((t) => t.id === track.id));
      setPlaylist(targetQueue);
      setActiveIndex(idx);
      loadAndPlay(targetQueue[idx]);
    },
    [loadAndPlay]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (audio.paused) {
      setError(null);
      audio.play().catch(() => {
        setError('Playback could not resume. Try clicking play again.');
      });
    } else {
      audio.pause();
    }
  }, [activeTrack]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || seconds, seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  const nextTrack = useCallback(() => {
    if (playlist.length === 0) return;
    const nextIdx = activeIndex + 1 < playlist.length ? activeIndex + 1 : 0;
    setActiveIndex(nextIdx);
    loadAndPlay(playlist[nextIdx]);
  }, [activeIndex, loadAndPlay, playlist]);

  const prevTrack = useCallback(() => {
    if (playlist.length === 0) return;
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const prevIdx = activeIndex - 1 >= 0 ? activeIndex - 1 : playlist.length - 1;
    setActiveIndex(prevIdx);
    loadAndPlay(playlist[prevIdx]);
  }, [activeIndex, currentTime, loadAndPlay, playlist]);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.volume = next ? 0 : volume || 0.8;
      return next;
    });
  }, [volume]);

  const toggleLoop = useCallback(() => setLoopTrack((prev) => !prev), []);
  const toggleAutoAdvance = useCallback(() => setAutoAdvance((prev) => !prev), []);

  const closePlayer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    setIsPlaying(false);
    setIsLoading(false);
    setError(null);
    setActiveIndex(-1);
    setPlaylist([]);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  return {
    playlist,
    activeTrack,
    activeIndex,
    isPlaying,
    isLoading,
    error,
    currentTime,
    duration,
    playbackRate,
    volume,
    isMuted,
    loopTrack,
    autoAdvance,
    playTrack,
    togglePlayPause,
    seek,
    nextTrack,
    prevTrack,
    setPlaybackRate,
    setVolume,
    toggleMute,
    toggleLoop,
    toggleAutoAdvance,
    closePlayer,
  };
}
