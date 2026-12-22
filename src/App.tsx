/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AudioDock } from './components/AudioDock';
import { AudioPdfLibrary } from './components/AudioPdfLibrary';
import { DownloadModal } from './components/DownloadModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LevelsOverview } from './components/LevelsOverview';
import { PdfReaderModal } from './components/PdfReaderModal';
import { RepositorySection } from './components/RepositorySection';
import { VocabularyExplorer } from './components/VocabularyExplorer';
import type { HskLevelNumber, LessonPack } from './data/types';
import { useAudioPlayer } from './utils/audioEngine';

const LESSON_BOOKMARKS_KEY = 'hsk3_archive_saved_lessons';
const WORD_BOOKMARKS_KEY = 'hsk3_archive_saved_words';

function loadSavedIds(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [levelFilter, setLevelFilter] = useState<HskLevelNumber | 'all'>('all');
  const [readerLesson, setReaderLesson] = useState<LessonPack | null>(null);
  const [downloadsOpen, setDownloadsOpen] = useState(false);

  const [savedLessonIds, setSavedLessonIds] = useState<string[]>(() =>
    loadSavedIds(LESSON_BOOKMARKS_KEY)
  );
  const [savedWordIds, setSavedWordIds] = useState<string[]>(() =>
    loadSavedIds(WORD_BOOKMARKS_KEY)
  );

  const player = useAudioPlayer();

  useEffect(() => {
    try {
      window.localStorage.setItem(LESSON_BOOKMARKS_KEY, JSON.stringify(savedLessonIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedLessonIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WORD_BOOKMARKS_KEY, JSON.stringify(savedWordIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedWordIds]);

  const toggleLessonBookmark = (id: string) => {
    setSavedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleWordBookmark = (id: string) => {
    setSavedWordIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectLevelCard = (level: HskLevelNumber) => {
    setLevelFilter(level);
    const el = document.getElementById('library');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#111827]">
      <Header onOpenDownloads={() => setDownloadsOpen(true)} />

      <main className={`flex-1 ${player.activeLesson && !readerLesson ? 'pb-16' : ''}`}>
        <HeroSection />

        <LevelsOverview
          activeLevelFilter={levelFilter}
          onSelectLevel={handleSelectLevelCard}
        />

        <AudioPdfLibrary
          levelFilter={levelFilter}
          onLevelFilterChange={setLevelFilter}
          player={player}
          bookmarkedIds={savedLessonIds}
          onToggleBookmark={toggleLessonBookmark}
          onOpenReader={setReaderLesson}
        />

        <VocabularyExplorer
          bookmarkedWordIds={savedWordIds}
          onToggleBookmarkWord={toggleWordBookmark}
        />

        <RepositorySection />
      </main>

      <Footer />

      {player.activeLesson && !readerLesson && (
        <AudioDock player={player} onOpenReader={setReaderLesson} />
      )}

      {readerLesson && (
        <PdfReaderModal
          lesson={readerLesson}
          player={player}
          isBookmarked={savedLessonIds.includes(readerLesson.id)}
          onToggleBookmark={toggleLessonBookmark}
          onClose={() => setReaderLesson(null)}
        />
      )}

      {downloadsOpen && <DownloadModal onClose={() => setDownloadsOpen(false)} />}
    </div>
  );
}
