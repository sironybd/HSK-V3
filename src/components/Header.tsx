import { Headphones, Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '#about', label: 'About HSK 3.0' },
  { href: '#levels', label: 'Levels' },
  { href: '#audio', label: 'Audio' },
  { href: '#pdfs', label: 'PDFs' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-serif text-lg font-medium tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D3557] rounded-sm"
        >
          HSK 3.0 Archive
        </a>

        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#111827] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#audio"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1D3557] rounded-md hover:bg-[#152842] transition-colors whitespace-nowrap shrink-0"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Listen Now</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-md text-[#374151] hover:bg-[#EFF1F4]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E5E9] bg-white px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 text-sm font-medium text-[#374151] hover:text-[#111827] border-b border-[#F3F4F6]"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#audio"
            onClick={() => setMobileOpen(false)}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D3557] rounded-md"
          >
            <Headphones className="w-4 h-4" />
            <span>Listen Now</span>
          </a>
        </div>
      )}
    </header>
  );
}
