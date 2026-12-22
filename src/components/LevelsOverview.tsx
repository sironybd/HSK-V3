import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { ARCHIVE } from '../data/archive';
import { HSK_LEVELS } from '../data/hskLevels';
import type { HskLevelNumber } from '../data/types';

interface LevelsOverviewProps {
  activeLevel: HskLevelNumber;
  onSelectLevel: (level: HskLevelNumber) => void;
}

export function LevelsOverview({ activeLevel, onSelectLevel }: LevelsOverviewProps) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  return (
    <section id="levels" className="py-14 lg:py-20 bg-white border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2E5E9]">
          <div>
            <p className="text-xs font-mono text-[#6B7280]">Organized by Level</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Browse HSK 1 through HSK 4
            </h2>
          </div>
          <p className="text-sm text-[#4B5563] max-w-md leading-relaxed">
            Pick a level to jump directly to its textbook audio, workbook recordings, answer keys, and writing notebooks.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HSK_LEVELS.map((item) => {
            const stats = ARCHIVE.levels.find((l) => l.level === item.level);
            const isSelected = activeLevel === item.level;

            return (
              <article
                key={item.level}
                className={`group flex flex-col bg-white border rounded-md overflow-hidden transition-colors ${
                  isSelected ? 'border-[#1D3557]' : 'border-[#E2E5E9] hover:border-[#BFC6D0]'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#EFF1F4] overflow-hidden border-b border-[#EFF1F4]">
                  {!failedImages[item.level] ? (
                    <img
                      src={item.coverImage}
                      alt={item.coverAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.level]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#EFF1F4]">
                      <span className="font-zh text-3xl text-[#1D3557]/80">
                        {item.chineseTitle}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-mono text-[#6B7280] tabular-nums">
                    Level 0{item.level} · {item.bandLabel}
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg font-medium text-[#111827]">
                      {item.title}
                    </h3>
                    <span className="font-zh text-sm text-[#6B7280] shrink-0">
                      {item.chineseTitle}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed flex-1">
                    {item.summary}
                  </p>

                  <dl className="mt-5 pt-4 border-t border-[#EFF1F4] grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                    <div>
                      <dt className="text-[#6B7280]">Audio tracks</dt>
                      <dd className="font-mono font-medium text-[#111827] tabular-nums">
                        {stats?.audioCount ?? 0} MP3
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7280]">Documents</dt>
                      <dd className="font-mono font-medium text-[#111827] tabular-nums">
                        {stats?.pdfCount ?? 0} PDF
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7280]">Total size</dt>
                      <dd className="font-mono font-medium text-[#111827] tabular-nums">
                        {stats?.totalSizeLabel ?? '0 B'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7280]">Vocabulary</dt>
                      <dd className="font-mono font-medium text-[#111827] tabular-nums">
                        {item.wordsCumulative.toLocaleString()} words
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => onSelectLevel(item.level)}
                    className="mt-5 w-full inline-flex items-center justify-between px-3.5 py-2 text-xs font-medium text-[#1D3557] border border-[#E2E5E9] rounded-md hover:bg-[#1D3557] hover:text-white hover:border-[#1D3557] transition-colors whitespace-nowrap"
                  >
                    <span>Open HSK {item.level}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
