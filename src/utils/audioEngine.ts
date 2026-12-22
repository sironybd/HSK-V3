import { useCallback, useEffect, useRef, useState } from 'react';
import type { LessonPack } from '../data/types';

export function speakSinglePhrase(text: string, rate = 0.92) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) utterance.voice = zhVoice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful no-op when browser synthesis is unavailable
  }
}

export interface AudioPlayerState {
  activeLesson: LessonPack | null;
  currentLineIndex: number;
  isPlaying: boolean;
  playbackRate: number;
  isExternalAudio: boolean;
  elapsedSec: number;
  playLesson: (lesson: LessonPack, startLineIndex?: number) => void;
  togglePlayPause: () => void;
  playLine: (lineIndex: number) => void;
  nextLine: () => void;
  prevLine: () => void;
  setPlaybackRate: (rate: number) => void;
  stopAndClose: () => void;
}

export function useAudioPlayer(): AudioPlayerState {
  const [activeLesson, setActiveLesson] = useState<LessonPack | null>(null);
  const [currentLineIndex, setCurrentLineIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRateState] = useState<number>(0.95);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const playSessionRef = useRef<number>(0);
  const activeLessonRef = useRef<LessonPack | null>(null);
  const rateRef = useRef<number>(0.95);

  useEffect(() => {
    activeLessonRef.current = activeLesson;
  }, [activeLesson]);

  useEffect(() => {
    rateRef.current = playbackRate;
    if (audioElRef.current) {
      audioElRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const clearPlaybackHandles = useCallback(() => {
    playSessionRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation failures
      }
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  }, []);

  const speakLineSequentially = useCallback(
    (lesson: LessonPack, index: number) => {
      if (index < 0 || index >= lesson.lines.length) {
        setIsPlaying(false);
        return;
      }

      clearPlaybackHandles();
      const sessionId = playSessionRef.current;
      const line = lesson.lines[index];

      setActiveLesson(lesson);
      setCurrentLineIndex(index);
      setElapsedSec(line.startSec);
      setIsPlaying(true);

      // If an authentic hosted MP3 URL is provided on the lesson record, stream it natively
      if (lesson.audioUrl) {
        if (!audioElRef.current) {
          audioElRef.current = new Audio();
        }
        const el = audioElRef.current;
        if (el.src !== new URL(lesson.audioUrl, window.location.href).href) {
          el.src = lesson.audioUrl;
        }
        el.currentTime = line.startSec;
        el.playbackRate = rateRef.current;
        el.ontimeupdate = () => {
          if (playSessionRef.current !== sessionId) return;
          const t = el.currentTime;
          setElapsedSec(t);
          const matched = lesson.lines.findIndex(
            (l) => t >= l.startSec && t < l.startSec + l.durationSec
          );
          if (matched !== -1) setCurrentLineIndex(matched);
        };
        el.onended = () => {
          if (playSessionRef.current === sessionId) setIsPlaying(false);
        };
        el.play().catch(() => {
          setIsPlaying(false);
        });
        return;
      }

      // Built-in Mandarin speech reader with automatic sequential fallback timing
      const estimatedMs = Math.max(2200, (line.durationSec * 1000) / rateRef.current);
      let advanced = false;

      const advance = () => {
        if (advanced || playSessionRef.current !== sessionId) return;
        advanced = true;
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        if (index + 1 < lesson.lines.length) {
          speakLineSequentially(lesson, index + 1);
        } else {
          setIsPlaying(false);
        }
      };

      const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
      if (canSpeak) {
        try {
          const utterance = new SpeechSynthesisUtterance(line.hanzi);
          utterance.lang = 'zh-CN';
          utterance.rate = rateRef.current;
          const voices = window.speechSynthesis.getVoices();
          const zhVoice =
            voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
            voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
          if (zhVoice) utterance.voice = zhVoice;

          utterance.onend = () => {
            timerRef.current = window.setTimeout(advance, 320);
          };
          utterance.onerror = () => {
            timerRef.current = window.setTimeout(advance, estimatedMs * 0.6);
          };

          window.speechSynthesis.speak(utterance);

          // Safety timer in case a headless browser never fires onend
          timerRef.current = window.setTimeout(advance, estimatedMs + 1800);
          return;
        } catch {
          // Fall through to timer-based progression
        }
      }

      timerRef.current = window.setTimeout(advance, estimatedMs);
    },
    [clearPlaybackHandles]
  );

  const playLesson = useCallback(
    (lesson: LessonPack, startLineIndex = 0) => {
      speakLineSequentially(lesson, startLineIndex);
    },
    [speakLineSequentially]
  );

  const togglePlayPause = useCallback(() => {
    const lesson = activeLessonRef.current;
    if (!lesson) return;
    if (isPlaying) {
      clearPlaybackHandles();
      setIsPlaying(false);
    } else {
      speakLineSequentially(lesson, currentLineIndex);
    }
  }, [clearPlaybackHandles, currentLineIndex, isPlaying, speakLineSequentially]);

  const playLine = useCallback(
    (lineIndex: number) => {
      const lesson = activeLessonRef.current;
      if (!lesson) return;
      const clamped = Math.max(0, Math.min(lesson.lines.length - 1, lineIndex));
      speakLineSequentially(lesson, clamped);
    },
    [speakLineSequentially]
  );

  const nextLine = useCallback(() => {
    const lesson = activeLessonRef.current;
    if (!lesson) return;
    const nextIdx = Math.min(lesson.lines.length - 1, currentLineIndex + 1);
    speakLineSequentially(lesson, nextIdx);
  }, [currentLineIndex, speakLineSequentially]);

  const prevLine = useCallback(() => {
    const lesson = activeLessonRef.current;
    if (!lesson) return;
    const prevIdx = Math.max(0, currentLineIndex - 1);
    speakLineSequentially(lesson, prevIdx);
  }, [currentLineIndex, speakLineSequentially]);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
  }, []);

  const stopAndClose = useCallback(() => {
    clearPlaybackHandles();
    setIsPlaying(false);
    setActiveLesson(null);
    setCurrentLineIndex(0);
    setElapsedSec(0);
  }, [clearPlaybackHandles]);

  useEffect(() => {
    return () => {
      clearPlaybackHandles();
    };
  }, [clearPlaybackHandles]);

  return {
    activeLesson,
    currentLineIndex,
    isPlaying,
    playbackRate,
    isExternalAudio: Boolean(activeLesson?.audioUrl),
    elapsedSec,
    playLesson,
    togglePlayPause,
    playLine,
    nextLine,
    prevLine,
    setPlaybackRate,
    stopAndClose,
  };
}
