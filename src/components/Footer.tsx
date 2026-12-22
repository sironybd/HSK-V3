import { ARCHIVE } from '../data/archive';

export function Footer() {
  return (
    <footer className="border-t border-[#E2E5E9] bg-[#F6F7F8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
        <div>
          <span className="font-serif text-sm text-[#111827]">HSK 3.0 Archive</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums">
            Levels 1–4 · {ARCHIVE.totals.audioCount} MP3 · {ARCHIVE.totals.pdfCount} PDF
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <a href="#about" className="hover:text-[#111827] transition-colors">
            About HSK 3.0
          </a>
          <a href="#levels" className="hover:text-[#111827] transition-colors">
            Levels
          </a>
          <a href="#audio" className="hover:text-[#111827] transition-colors">
            Audio
          </a>
          <a href="#pdfs" className="hover:text-[#111827] transition-colors">
            PDFs
          </a>
        </div>
      </div>
    </footer>
  );
}
