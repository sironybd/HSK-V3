import { ArrowRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { HERO_COVER_IMAGE, TOTAL_GRAMMAR_POINTS } from '../data/hskLevels';

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="no-print bg-white border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-mono text-[#6B7280] tracking-wide">
                Open Syllabus Archive · Levels 1–4
              </p>
              <h1 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-medium tracking-tight text-[#111827] max-w-xl">
                HSK 3.0 study materials, organized for listening and reading.
              </h1>
              <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-[56ch]">
                A static, GitHub Pages-ready repository indexing official HSK 3.0 requirements across Levels 1 through 4. Stream synchronized Mandarin audio, read companion A4 PDF booklets, search vocabulary, and download clean study packs anytime.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#library"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D3557] rounded-md hover:bg-[#152842] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1D3557]"
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Audio &amp; PDF</span>
              </a>
              <a
                href="#repository"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#374151] hover:text-[#111827] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                <span>GitHub structure</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Balanced Right Editorial Image */}
          <div className="lg:col-span-6">
            <div className="relative w-full h-64 sm:h-80 lg:h-full min-h-[300px] rounded-md overflow-hidden border border-[#E2E5E9] bg-[#EFF1F4]">
              {!imgError ? (
                <img
                  src={HERO_COVER_IMAGE}
                  alt="Open archival Mandarin study notebooks, paper sheets, and navy fountain pen on pale stone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFF1F4] to-[#E2E5E9]">
                  <span className="font-zh text-5xl text-[#1D3557]/80">汉语</span>
                  <span className="mt-3 text-xs font-mono text-[#6B7280]">
                    HSK 3.0 Archive · Levels 1–4
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Syllabus Summary Bar */}
        <div className="mt-10 pt-8 border-t border-[#E2E5E9] grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          <div>
            <div className="text-xs text-[#6B7280]">Cumulative words (L1–L4)</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              2,000
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              300 · 500 · 1,000 · 2,000
            </div>
          </div>

          <div>
            <div className="text-xs text-[#6B7280]">Character recognition</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              1,096
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              246 · 371 · 655 · 1,096
            </div>
          </div>

          <div>
            <div className="text-xs text-[#6B7280]">Handwriting requirement</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              400
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              0 · 100 · 250 · 400
            </div>
          </div>

          <div>
            <div className="text-xs text-[#6B7280]">Official grammar points</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              {TOTAL_GRAMMAR_POINTS}
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              70 · 78 · 96 · 95
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
