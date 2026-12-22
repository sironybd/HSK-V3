/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AudioDock } from './components/AudioDock';
import { AudioLibrarySection } from './components/AudioLibrarySection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HskIntroSection } from './components/HskIntroSection';
import { LevelsOverview } from './components/LevelsOverview';
import { PdfLibrarySection } from './components/PdfLibrarySection';
import { PdfViewerModal } from './components/PdfViewerModal';
import type { ArchivePdf } from './data/archive';
import type { HskLevelNumber } from './data/types';
import { useMp3Player } from './utils/mp3Player';

const SAVED_TRACKS_KEY = 'hsk3_archive_saved_mp3_ids';

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_TRACKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeLevel, setActiveLevel] = useState<HskLevelNumber>(1);
  const [activePdf, setActivePdf] = useState<ArchivePdf | null>(null);
  const [savedTrackIds, setSavedTrackIds] = useState<string[]>(loadSavedIds);

  const player = useMp3Player();

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_TRACKS_KEY, JSON.stringify(savedTrackIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedTrackIds]);

  const toggleSaveTrack = (id: string) => {
    setSavedTrackIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectLevel = (level: HskLevelNumber) => {
    setActiveLevel(level);
    const el = document.getElementById('audio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#111827]">
      <Header />

      <main className={`flex-1 ${player.activeTrack ? 'pb-20' : ''}`}>
        <HeroSection />
        <HskIntroSection />
        <LevelsOverview activeLevel={activeLevel} onSelectLevel={handleSelectLevel} />
        <AudioLibrarySection
          activeLevel={activeLevel}
          onLevelChange={setActiveLevel}
          player={player}
          savedTrackIds={savedTrackIds}
          onToggleSaveTrack={toggleSaveTrack}
          onOpenPdf={setActivePdf}
        />
        <PdfLibrarySection onOpenPdf={setActivePdf} />
      </main>

      <Footer />

      {player.activeTrack && <AudioDock player={player} />}

      {activePdf && <PdfViewerModal doc={activePdf} onClose={() => setActivePdf(null)} />}
    </div>
  );
}
