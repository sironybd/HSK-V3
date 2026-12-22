import { Bookmark, Download, Search, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HskLevelNumber } from '../data/types';
import { VOCABULARY_DATA } from '../data/vocabulary';
import { speakSinglePhrase } from '../utils/audioEngine';
import { downloadVocabularyCsv } from '../utils/downloads';

interface VocabularyExplorerProps {
  bookmarkedWordIds: string[];
  onToggleBookmarkWord: (id: string) => void;
}

const POS_OPTIONS = ['All Types', 'Noun', 'Verb', 'Adjective', 'Adverb', 'Conjunction', 'Phrase'];

export function VocabularyExplorer({
  bookmarkedWordIds,
  onToggleBookmarkWord,
}: VocabularyExplorerProps) {
  const [levelFilter, setLevelFilter] = useState<HskLevelNumber | 'all'>('all');
  const [posFilter, setPosFilter] = useState('All Types');
  const [writingFilter, setWritingFilter] = useState<'all' | 'writing' | 'recognition'>('all');
  const [query, setQuery] = useState('');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showExamples, setShowExamples] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCABULARY_DATA.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (posFilter !== 'All Types' && item.pos !== posFilter) return false;
      if (writingFilter === 'writing' && !item.handwritingRequired) return false;
      if (writingFilter === 'recognition' && item.handwritingRequired) return false;
      if (savedOnly && !bookmarkedWordIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.hanzi.includes(q) ||
        item.pinyin.toLowerCase().includes(q) ||
        item.english.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, posFilter, writingFilter, query, savedOnly, bookmarkedWordIds]);

  const handleExportCsv = () => {
    const filename =
      levelFilter === 'all'
        ? 'hsk-3.0-vocabulary-sample-l1-l4.csv'
        : `hsk-3.0-vocabulary-hsk${levelFilter}.csv`;
    downloadVocabularyCsv(filtered, filename);
  };

  return (
    <section id="vocabulary" className="no-print py-14 lg:py-20 border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E5E9]">
          <div>
            <p className="text-xs font-mono text-[#6B7280]">Indexed Wordlist</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Vocabulary explorer
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-[#6B7280]">
              {filtered.length} entries shown
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md border border-[#E2E5E9] bg-white text-[#111827] hover:bg-[#EFF1F4] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E5E8EC] rounded-md w-fit">
            {(['all', 1, 2, 3, 4] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  levelFilter === lvl
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : `HSK ${lvl}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hanzi, pinyin, English..."
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-[#E2E5E9] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D3557]"
              />
            </div>

            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
              aria-label="Filter by part of speech"
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E2E5E9] rounded-md text-[#374151] focus:outline-none focus:border-[#1D3557]"
            >
              {POS_OPTIONS.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>

            <select
              value={writingFilter}
              onChange={(e) =>
                setWritingFilter(e.target.value as 'all' | 'writing' | 'recognition')
              }
              aria-label="Filter by handwriting requirement"
              className="h-9 px-3 text-xs font-medium bg-white border border-[#E2E5E9] rounded-md text-[#374151] focus:outline-none focus:border-[#1D3557]"
            >
              <option value="all">All skills</option>
              <option value="writing">Handwriting required</option>
              <option value="recognition">Recognition only</option>
            </select>
          </div>
        </div>

        {/* Display Checkboxes */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#374151]">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showPinyin}
              onChange={(e) => setShowPinyin(e.target.checked)}
              className="accent-[#1D3557] rounded"
            />
            <span>Show Pinyin</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showExamples}
              onChange={(e) => setShowExamples(e.target.checked)}
              className="accent-[#1D3557] rounded"
            />
            <span>Show example sentences</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
              className="accent-[#1D3557] rounded"
            />
            <span>Saved words only ({bookmarkedWordIds.length})</span>
          </label>
        </div>

        {/* Vocabulary Table */}
        <div className="mt-5 bg-white border border-[#E2E5E9] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F7F8] border-b border-[#E2E5E9] text-xs text-[#4B5563]">
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Hanzi</th>
                  {showPinyin && (
                    <th className="py-3 px-4 font-medium whitespace-nowrap">Pinyin</th>
                  )}
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Meaning</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap hidden sm:table-cell">
                    Level · Type
                  </th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap hidden md:table-cell">
                    Skill
                  </th>
                  <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF1F4] text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={showPinyin ? 6 : 5}
                      className="py-10 text-center text-sm text-[#6B7280]"
                    >
                      No vocabulary entries match your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => {
                    const isSaved = bookmarkedWordIds.includes(entry.id);
                    return (
                      <tr key={entry.id} className="hover:bg-[#F9FAFB] align-top">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-zh text-lg text-[#111827]">{entry.hanzi}</span>
                        </td>
                        {showPinyin && (
                          <td className="py-3 px-4 text-[#374151] whitespace-nowrap">
                            {entry.pinyin}
                          </td>
                        )}
                        <td className="py-3 px-4 text-[#111827]">
                          <div>{entry.english}</div>
                          {showExamples && (
                            <div className="mt-1.5 pt-1.5 border-t border-[#EFF1F4] text-xs space-y-0.5">
                              <div className="font-zh text-sm text-[#374151]">
                                {entry.exampleHanzi}
                              </div>
                              {showPinyin && (
                                <div className="text-[#6B7280]">{entry.examplePinyin}</div>
                              )}
                              <div className="text-[#6B7280]">{entry.exampleEnglish}</div>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs font-mono tabular-nums text-[#6B7280] whitespace-nowrap hidden sm:table-cell">
                          HSK {entry.level} · {entry.pos}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#6B7280] whitespace-nowrap hidden md:table-cell">
                          {entry.handwritingRequired ? 'Read & Write' : 'Recognition'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => speakSinglePhrase(entry.hanzi)}
                              className="w-8 h-8 inline-flex items-center justify-center rounded text-[#4B5563] hover:text-[#1D3557] hover:bg-[#EFF1F4] transition-colors"
                              aria-label={`Play pronunciation for ${entry.hanzi}`}
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleBookmarkWord(entry.id)}
                              className={`w-8 h-8 inline-flex items-center justify-center rounded transition-colors ${
                                isSaved
                                  ? 'text-[#1D3557] bg-[#1D3557]/8'
                                  : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#EFF1F4]'
                              }`}
                              aria-label={
                                isSaved
                                  ? `Remove ${entry.hanzi} from saved words`
                                  : `Save ${entry.hanzi}`
                              }
                            >
                              <Bookmark
                                className="w-3.5 h-3.5"
                                fill={isSaved ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#6B7280]">
          Showing a curated sample core dataset across HSK 1–4. Drop complete official JSON wordlists into <code className="font-mono text-[#374151]">public/data/</code> to expand the archive automatically.
        </p>
      </div>
    </section>
  );
}
