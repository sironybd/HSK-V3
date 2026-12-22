import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { type ArchivePdf, triggerFileDownload } from '../data/archive';

interface PdfViewerModalProps {
  doc: ArchivePdf;
  onClose: () => void;
}

export function PdfViewerModal({ doc, onClose }: PdfViewerModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#EFF1F4] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
    >
      <header className="h-16 shrink-0 bg-white border-b border-[#E2E5E9] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium text-[#374151] hover:bg-[#EFF1F4] hover:text-[#111827] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="hidden sm:inline text-[#D1D5DB]" aria-hidden="true">
            |
          </span>
          <div className="min-w-0 hidden sm:block">
            <h2 className="text-sm font-medium text-[#111827] truncate">{doc.title}</h2>
            <p className="text-xs font-mono text-[#6B7280] tabular-nums truncate">
              {doc.level === 0 ? 'Shared Resource' : `HSK ${doc.level}`} · {doc.category} ·{' '}
              {doc.fileName} · {doc.sizeLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#E2E5E9] bg-white text-xs font-medium text-[#111827] hover:bg-[#EFF1F4] transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open tab</span>
          </a>
          <button
            type="button"
            onClick={() => triggerFileDownload(doc.url, doc.fileName)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#1D3557] text-white text-xs font-medium hover:bg-[#152842] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      <div className="flex-1 p-3 sm:p-5 overflow-hidden">
        <div className="w-full h-full max-w-[1100px] mx-auto bg-white border border-[#D8DDE3] rounded-md overflow-hidden shadow-xs">
          <object
            data={doc.url}
            type="application/pdf"
            className="w-full h-full"
            aria-label={doc.title}
          >
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <p className="text-sm font-medium text-[#111827]">
                Inline PDF preview is not available in this browser.
              </p>
              <p className="mt-1 text-xs text-[#6B7280] max-w-sm">
                Download or open the file in a new tab to read {doc.fileName} ({doc.sizeLabel}).
              </p>
              <div className="mt-5 flex items-center gap-3">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs font-medium border border-[#E2E5E9] rounded-md text-[#111827] hover:bg-[#EFF1F4]"
                >
                  Open in new tab
                </a>
                <button
                  type="button"
                  onClick={() => triggerFileDownload(doc.url, doc.fileName)}
                  className="px-4 py-2 text-xs font-medium rounded-md bg-[#1D3557] text-white hover:bg-[#152842]"
                >
                  Download PDF
                </button>
              </div>
            </div>
          </object>
        </div>
      </div>
    </div>
  );
}
