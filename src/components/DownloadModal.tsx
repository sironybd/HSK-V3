import { Download, FileJson, FileSpreadsheet, FileText, X } from 'lucide-react';
import { useEffect } from 'react';
import { LESSON_PACKS } from '../data/lessons';
import { VOCABULARY_DATA } from '../data/vocabulary';
import {
  downloadAllTranscriptsBundle,
  downloadLevelJson,
  downloadManifestTemplate,
  downloadVocabularyCsv,
} from '../utils/downloads';

interface DownloadModalProps {
  onClose: () => void;
}

export function DownloadModal({ onClose }: DownloadModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#111827]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Download HSK 3.0 Study Packs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E2E5E9] rounded-md shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E2E5E9] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-[#111827]">
              Download archive packs
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Clean static exports ready for offline study, Anki import, or GitHub hosting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#EFF1F4]"
            aria-label="Close download modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Complete Bundles */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-mono text-[#6B7280]">Complete L1–L4 bundles</h3>

            <button
              type="button"
              onClick={() => downloadLevelJson('all')}
              className="w-full p-3.5 border border-[#E2E5E9] rounded-md hover:border-[#1D3557] hover:bg-[#F9FAFB] flex items-center justify-between gap-4 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileJson className="w-4 h-4 text-[#1D3557] shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#111827]">Full Archive Dataset (.json)</div>
                  <div className="text-xs text-[#6B7280]">
                    Syllabus specs, {LESSON_PACKS.length} audio units, and {VOCABULARY_DATA.length} vocabulary entries
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-[#6B7280] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => downloadVocabularyCsv(VOCABULARY_DATA, 'hsk-3.0-vocabulary-l1-l4.csv')}
              className="w-full p-3.5 border border-[#E2E5E9] rounded-md hover:border-[#1D3557] hover:bg-[#F9FAFB] flex items-center justify-between gap-4 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileSpreadsheet className="w-4 h-4 text-[#1D3557] shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#111827]">Vocabulary Spreadsheet (.csv)</div>
                  <div className="text-xs text-[#6B7280]">
                    UTF-8 with BOM for Excel &amp; Anki flashcard import
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-[#6B7280] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => downloadAllTranscriptsBundle('all')}
              className="w-full p-3.5 border border-[#E2E5E9] rounded-md hover:border-[#1D3557] hover:bg-[#F9FAFB] flex items-center justify-between gap-4 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-[#1D3557] shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#111827]">All Transcripts (.txt)</div>
                  <div className="text-xs text-[#6B7280]">
                    Combined Hanzi, Pinyin, and English dialogues for Levels 1–4
                  </div>
                </div>
              </div>
              <Download className="w-4 h-4 text-[#6B7280] shrink-0" />
            </button>
          </div>

          {/* Per-Level JSON */}
          <div>
            <h3 className="text-xs font-mono text-[#6B7280] mb-2.5">Individual level packs (.json)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([1, 2, 3, 4] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => downloadLevelJson(lvl)}
                  className="py-2.5 px-3 border border-[#E2E5E9] rounded-md text-xs font-medium text-[#111827] hover:border-[#1D3557] hover:text-[#1D3557] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>HSK {lvl}</span>
                  <Download className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E5E9] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={downloadManifestTemplate}
              className="text-xs font-medium text-[#1D3557] hover:underline"
            >
              Download manifest.json template
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#374151] hover:text-[#111827]"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
