import rawArchive from './archive-index.json';

export interface ArchiveTrack {
  id: string;
  level: number;
  collection: 'textbook' | 'workbook' | 'part-a' | 'part-b';
  collectionLabel: string;
  lesson: number;
  track: number;
  label: string;
  fileName: string;
  relativePath: string;
  url: string;
  sizeBytes: number;
  sizeLabel: string;
}

export interface ArchivePdf {
  id: string;
  level: number;
  category: string;
  title: string;
  fileName: string;
  relativePath: string;
  url: string;
  sizeBytes: number;
  sizeLabel: string;
}

export interface ArchiveCollectionSummary {
  key: 'textbook' | 'workbook' | 'part-a' | 'part-b';
  label: string;
  trackCount: number;
  lessonCount: number;
  totalBytes: number;
  totalSizeLabel: string;
}

export interface ArchiveLevelSummary {
  level: 1 | 2 | 3 | 4;
  audioCount: number;
  pdfCount: number;
  totalFiles: number;
  totalBytes: number;
  totalSizeLabel: string;
  collections: ArchiveCollectionSummary[];
}

export interface ArchiveIndex {
  generatedAt: string;
  totals: {
    totalFiles: number;
    audioCount: number;
    pdfCount: number;
    totalBytes: number;
    totalSizeLabel: string;
    largestFileName: string;
    largestFileSizeLabel: string;
    largestFileBytes: number;
    githubPagesLimitMB: number;
    githubFileLimitMB: number;
  };
  levels: ArchiveLevelSummary[];
  audioTracks: ArchiveTrack[];
  pdfDocs: ArchivePdf[];
}

export const ARCHIVE: ArchiveIndex = rawArchive as ArchiveIndex;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function triggerFileDownload(url: string, fileName: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
