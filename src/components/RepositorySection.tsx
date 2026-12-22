import { Check, Copy, Download, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { downloadManifestTemplate } from '../utils/downloads';

const REPO_TREE = `hsk3-archive/
├── public/
│   ├── data/
│   │   └── manifest.json        # Level syllabus metadata & file paths
│   ├── audio/
│   │   ├── hsk1/                # hsk1-unit-01.mp3, ...
│   │   ├── hsk2/                # hsk2-unit-01.mp3, ...
│   │   ├── hsk3/                # hsk3-unit-01.mp3, ...
│   │   └── hsk4/                # hsk4-unit-01.mp3, ...
│   └── pdfs/
│       ├── hsk1/                # hsk1-unit-01-companion.pdf, ...
│       ├── hsk2/                # hsk2-unit-01-companion.pdf, ...
│       ├── hsk3/                # hsk3-unit-01-companion.pdf, ...
│       └── hsk4/                # hsk4-unit-01-companion.pdf, ...
├── src/
│   ├── data/                    # Static JSON/TS syllabus & lesson records
│   └── components/              # Audio player, PDF reader, dictionary
└── .github/workflows/pages.yml  # Zero-backend GitHub Pages deploy`;

const MANIFEST_SNIPPET = `{
  "id": "hsk1-u01",
  "level": 1,
  "title": "First Meeting at the Café",
  "audioUrl": "./audio/hsk1/hsk1-unit-01.mp3",
  "pdfUrl": "./pdfs/hsk1/hsk1-unit-01-companion.pdf"
}`;

export function RepositorySection() {
  const [copiedTree, setCopiedTree] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(REPO_TREE).then(() => {
      setCopiedTree(true);
      window.setTimeout(() => setCopiedTree(false), 1800);
    });
  };

  return (
    <section id="repository" className="no-print py-14 lg:py-20 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Guidance */}
          <div className="lg:col-span-5">
            <p className="text-xs font-mono text-[#6B7280]">Static Repository Layout</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Ready for GitHub Pages
            </h2>
            <p className="mt-4 text-sm text-[#4B5563] leading-relaxed">
              Every lesson, transcript, and vocabulary entry runs entirely in the browser with no server or database required. Host the site directly from a GitHub repository and add your own recordings or official PDFs whenever ready.
            </p>

            <ol className="mt-6 space-y-4 text-sm text-[#374151]">
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#6B7280] pt-0.5 tabular-nums">01</span>
                <span>
                  Place MP3 audio files under <code className="font-mono text-xs bg-[#EFF1F4] px-1.5 py-0.5 rounded">public/audio/hsk1–4/</code> and companion PDF booklets under <code className="font-mono text-xs bg-[#EFF1F4] px-1.5 py-0.5 rounded">public/pdfs/hsk1–4/</code>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#6B7280] pt-0.5 tabular-nums">02</span>
                <span>
                  Point each lesson’s <code className="font-mono text-xs bg-[#EFF1F4] px-1.5 py-0.5 rounded">audioUrl</code> and <code className="font-mono text-xs bg-[#EFF1F4] px-1.5 py-0.5 rounded">pdfUrl</code> fields to those relative paths.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs text-[#6B7280] pt-0.5 tabular-nums">03</span>
                <span>
                  Push to GitHub and enable GitHub Pages on the <code className="font-mono text-xs bg-[#EFF1F4] px-1.5 py-0.5 rounded">dist/</code> build output.
                </span>
              </li>
            </ol>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={downloadManifestTemplate}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#1D3557] rounded-md hover:bg-[#152842] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download manifest.json</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#111827] border border-[#E2E5E9] bg-white rounded-md hover:bg-[#EFF1F4] transition-colors whitespace-nowrap"
              >
                {copiedTree ? <Check className="w-3.5 h-3.5 text-[#1D3557]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTree ? 'Copied layout' : 'Copy folder tree'}</span>
              </button>
            </div>
          </div>

          {/* Right Code Preview */}
          <div className="lg:col-span-7 space-y-5">
            <div className="border border-[#E2E5E9] rounded-md overflow-hidden bg-[#F9FAFB]">
              <div className="px-4 py-2.5 border-b border-[#E2E5E9] bg-white flex items-center gap-2 text-xs font-mono text-[#4B5563]">
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Directory structure</span>
              </div>
              <pre className="p-4 sm:p-5 text-xs font-mono leading-relaxed text-[#1F2937] overflow-x-auto">
                <code>{REPO_TREE}</code>
              </pre>
            </div>

            <div className="border border-[#E2E5E9] rounded-md overflow-hidden bg-[#F9FAFB]">
              <div className="px-4 py-2.5 border-b border-[#E2E5E9] bg-white text-xs font-mono text-[#4B5563]">
                Optional media link entry
              </div>
              <pre className="p-4 sm:p-5 text-xs font-mono leading-relaxed text-[#1F2937] overflow-x-auto">
                <code>{MANIFEST_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
