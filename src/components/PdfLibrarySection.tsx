import { Download, Eye, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ARCHIVE, type ArchivePdf, triggerFileDownload } from '../data/archive';

interface PdfLibrarySectionProps {
  onOpenPdf: (doc: ArchivePdf) => void;
}

const GROUP_META: { level: 1 | 2 | 3 | 4 | 0; title: string; subtitle: string }[] = [
  { level: 1, title: 'HSK Level 1', subtitle: 'Textbooks, workbooks, answers, and writing notebook' },
  { level: 2, title: 'HSK Level 2', subtitle: 'Textbooks, workbooks, answers, and writing notebook' },
  { level: 3, title: 'HSK Level 3', subtitle: 'Textbooks, workbooks, answers, and writing notebook' },
  { level: 4, title: 'HSK Level 4', subtitle: 'Textbooks, workbooks, and study documents' },
  { level: 0, title: 'General Practice', subtitle: 'Shared writing grid template across levels' },
];

export function PdfLibrarySection({ onOpenPdf }: PdfLibrarySectionProps) {
  const [filterLevel, setFilterLevel] = useState<'all' | 1 | 2 | 3 | 4 | 0>('all');

  const availableLevels = useMemo(() => {
    const present = new Set(ARCHIVE.pdfDocs.map((d) => d.level));
    return GROUP_META.filter((g) => present.has(g.level));
  }, []);

  const visibleGroups = useMemo(() => {
    return availableLevels
      .filter((g) => filterLevel === 'all' || g.level === filterLevel)
      .map((g) => ({
        ...g,
        docs: ARCHIVE.pdfDocs.filter((d) => d.level === g.level),
      }))
      .filter((g) => g.docs.length > 0);
  }, [availableLevels, filterLevel]);

  const hasHsk4Pdfs = ARCHIVE.pdfDocs.some((d) => d.level === 4);

  return (
    <section id="pdfs" className="py-14 lg:py-20 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E5E9]">
          <div>
            <p className="text-xs font-mono text-[#6B7280]">PDF Documents by Level</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Textbooks, workbooks &amp; writing PDFs
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFF1F4] rounded-md w-fit">
            <button
              type="button"
              onClick={() => setFilterLevel('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                filterLevel === 'all'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              All Levels
            </button>
            {availableLevels.map((group) => (
              <button
                key={group.level}
                type="button"
                onClick={() => setFilterLevel(group.level)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  filterLevel === group.level
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {group.level === 0 ? 'Practice' : `HSK ${group.level}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-8">
          {visibleGroups.map((group) => (
            <div key={group.level}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#E2E5E9]">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="font-serif text-lg font-medium text-[#111827]">{group.title}</h3>
                  <span className="text-xs text-[#6B7280]">{group.subtitle}</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#6B7280]">
                  {group.docs.length} {group.docs.length === 1 ? 'file' : 'files'}
                </span>
              </div>

              <div className="divide-y divide-[#EFF1F4]">
                {group.docs.map((doc) => (
                  <article
                    key={doc.id}
                    className="py-4 px-2 -mx-2 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F9FAFB] transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-md bg-[#EFF1F4] flex items-center justify-center text-[#1D3557]">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm sm:text-base font-medium text-[#111827]">
                          {doc.title}
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums text-[#6B7280]">
                          <span>{doc.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.sizeLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{doc.fileName}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-13 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => onOpenPdf(doc)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-[#E2E5E9] bg-white text-xs font-medium text-[#111827] hover:bg-[#EFF1F4] transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Read PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerFileDownload(doc.url, doc.fileName)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-[#1D3557] text-white text-xs font-medium hover:bg-[#152842] transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>

        {!hasHsk4Pdfs && (
          <p className="mt-6 text-xs text-[#6B7280]">
            HSK Level 4 textbook and workbook PDFs will appear here automatically once added to <code className="font-mono text-[#374151]">HSK 3.0/HSK 4/</code>.
          </p>
        )}
      </div>
    </section>
  );
}
