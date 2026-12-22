export function Footer() {
  return (
    <footer className="no-print border-t border-[#E2E5E9] bg-[#F6F7F8]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
        <div>
          <span className="font-serif text-sm text-[#111827]">HSK 3.0 Archive</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>Open study reference for Levels 1 to 4</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <a href="#levels" className="hover:text-[#111827] transition-colors">
            Levels
          </a>
          <a href="#library" className="hover:text-[#111827] transition-colors">
            Audio &amp; PDF
          </a>
          <a href="#vocabulary" className="hover:text-[#111827] transition-colors">
            Vocabulary
          </a>
          <a href="#repository" className="hover:text-[#111827] transition-colors">
            Repository
          </a>
        </div>
      </div>
    </footer>
  );
}
