import { ArrowRight, Headphones } from 'lucide-react';
import { useState } from 'react';
import { ARCHIVE } from '../data/archive';
import { HERO_COVER_IMAGE } from '../data/hskLevels';

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="bg-white border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-mono text-[#6B7280] tracking-wide">
                HSK 3.0 · Levels 1 to 4 Study Library
              </p>
              <h1 className="mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-medium tracking-tight text-[#111827] max-w-xl">
                Learn Mandarin with HSK 3.0 audio and practice PDFs.
              </h1>
              <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-[56ch]">
                HSK 3.0 is the updated international standard for Chinese proficiency. Listen to textbook and workbook recordings, read answer keys and writing notebooks, and download materials organized cleanly from Level 1 through Level 4.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#audio"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D3557] rounded-md hover:bg-[#152842] transition-colors whitespace-nowrap shrink-0"
              >
                <Headphones className="w-4 h-4" />
                <span>Browse Audio ({ARCHIVE.totals.audioCount})</span>
              </a>
              <a
                href="#about"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#374151] hover:text-[#111827] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                <span>What is HSK 3.0?</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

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
                    HSK 3.0 · Levels 1–4
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column HSK 3.0 Key Numbers */}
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
            <div className="text-xs text-[#6B7280]">Handwriting characters</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              400
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              0 · 100 · 250 · 400
            </div>
          </div>

          <div>
            <div className="text-xs text-[#6B7280]">Audio &amp; PDF files</div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-medium text-[#111827] tabular-nums">
              {ARCHIVE.totals.totalFiles}
            </div>
            <div className="mt-1 text-xs font-mono text-[#6B7280] tabular-nums">
              {ARCHIVE.totals.audioCount} MP3 · {ARCHIVE.totals.pdfCount} PDF
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
