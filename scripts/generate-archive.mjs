import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, 'HSK 3.0');
const OUT_JSON = path.join(ROOT, 'public', 'data', 'archive-index.json');

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else {
      const stat = fs.statSync(full);
      results.push({ full, rel: path.relative(SOURCE_DIR, full), size: stat.size });
    }
  }
  return results;
}

function encodeRelativeUrl(relPath) {
  const segments = ['HSK 3.0', ...relPath.split(path.sep)];
  return './' + segments.map((s) => encodeURIComponent(s)).join('/');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function getPdfCategory(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.includes('answer') || fileName.includes('答案')) return 'Answer Key';
  if (lower.includes('sample')) return 'Template';
  if (lower.includes('writing') && lower.includes('notebook')) return 'Writing Notebook';
  if ((lower.includes('work') && lower.includes('book')) || fileName.includes('练习册')) {
    return 'Workbook';
  }
  if (
    lower.includes('textbook') ||
    lower.includes('text book') ||
    lower.includes('course') ||
    fileName.includes('教程') ||
    fileName.includes('课本')
  ) {
    return 'Textbook';
  }
  return 'Document';
}

function getPdfSortRank(category) {
  const ranks = {
    Textbook: 0,
    Workbook: 1,
    'Answer Key': 2,
    'Writing Notebook': 3,
    Template: 4,
    Document: 5,
  };
  return ranks[category] ?? 9;
}

function detectPartLabel(fileName) {
  const lower = fileName.toLowerCase();
  if (
    fileName.includes('上') ||
    /(?:part[\s_-]*a|vol(?:ume)?[\s_-]*1|book[\s_-]*1|4[\s_-]*a)\b/i.test(lower) ||
    /[-_\s]1\b/.test(lower.replace(/hsk[-_\s]*[1-4]/gi, ''))
  ) {
    return ' (Part A)';
  }
  if (
    fileName.includes('下') ||
    /(?:part[\s_-]*b|vol(?:ume)?[\s_-]*2|book[\s_-]*2|4[\s_-]*b)\b/i.test(lower) ||
    /[-_\s]2\b/.test(lower.replace(/hsk[-_\s]*[1-4]/gi, ''))
  ) {
    return ' (Part B)';
  }
  return '';
}

function cleanPdfTitle(fileName, level) {
  const lower = fileName.toLowerCase();
  const baseNoExt = fileName.replace(/\.pdf$/i, '').trim();
  const category = getPdfCategory(fileName);
  const partSuffix = level === 4 ? detectPartLabel(baseNoExt) : '';

  if (category === 'Answer Key') {
    return level > 0 ? `HSK ${level} Workbook Answer Key${partSuffix}` : baseNoExt.replace(/[-_]+/g, ' ');
  }
  if (category === 'Template') {
    return 'Writing Practice Grid Sample';
  }
  if (category === 'Writing Notebook') {
    return level > 0 ? `HSK ${level} Writing Practice Notebook${partSuffix}` : baseNoExt.replace(/[-_]+/g, ' ');
  }
  if (category === 'Workbook') {
    return level > 0 ? `HSK ${level} Workbook${partSuffix}` : baseNoExt.replace(/[-_]+/g, ' ');
  }
  if (category === 'Textbook') {
    if (lower.includes('course')) {
      return level > 0 ? `HSK ${level} Coursebook${partSuffix}` : baseNoExt.replace(/[-_]+/g, ' ');
    }
    return level > 0 ? `HSK ${level} Textbook${partSuffix}` : baseNoExt.replace(/[-_]+/g, ' ');
  }
  return baseNoExt.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function detectLevelFromPath(relPath) {
  const firstSegment = relPath.split(path.sep)[0] || '';
  const match = firstSegment.match(/hsk[\s_-]*([1-4])/i);
  if (match) return Number(match[1]);
  const fullMatch = relPath.match(/\bhsk[\s_-]*([1-4])\b/i);
  return fullMatch ? Number(fullMatch[1]) : 0;
}

function parseTrackMeta(relPath) {
  const parts = relPath.split(path.sep);
  const fileName = parts[parts.length - 1];
  const joined = relPath;

  const level = detectLevelFromPath(relPath);

  let collection = 'textbook';
  let collectionLabel = 'Textbook Audio';

  if (level === 1) {
    if (joined.includes('workbook')) {
      collection = 'workbook';
      collectionLabel = 'Workbook Audio';
    } else {
      collection = 'textbook';
      collectionLabel = 'Textbook Audio';
    }
  } else if (level === 2) {
    if (joined.includes('Workbook')) {
      collection = 'workbook';
      collectionLabel = 'Workbook Audio';
    } else {
      collection = 'textbook';
      collectionLabel = 'Textbook Audio';
    }
  } else if (level === 3) {
    if (joined.includes('workbook')) {
      collection = 'workbook';
      collectionLabel = 'Workbook Audio';
    } else {
      collection = 'textbook';
      collectionLabel = 'Textbook Audio';
    }
  } else if (level === 4) {
    if (joined.includes('HSK4上')) {
      collection = 'part-a';
      collectionLabel = 'Part A · Textbook Audio (L1–L10)';
    } else {
      collection = 'part-b';
      collectionLabel = 'Part B · Textbook Audio (L11–L20)';
    }
  }

  let lesson = 1;
  let track = 1;

  // Match Chinese workbook format: 第10课(2).mp3
  const zhMatch = fileName.match(/^第(\d+)课/);
  // Match standard or double-dash typo formats: 01-1.mp3, 10--2.mp3, 2--6.mp3
  const stdMatch = fileName.match(/^(\d+)-+(\d+)/);

  if (zhMatch) {
    lesson = Number(zhMatch[1]);
    track = 1;
  } else if (stdMatch) {
    lesson = Number(stdMatch[1]);
    track = Number(stdMatch[2]);
  } else {
    const dirMatch = joined.match(/lesson[- ]?(\d+)/i);
    if (dirMatch) lesson = Number(dirMatch[1]);
  }

  return { level, collection, collectionLabel, lesson, track, fileName };
}

function buildArchive() {
  const srcJson = path.join(ROOT, 'src', 'data', 'archive-index.json');
  const files = walk(SOURCE_DIR);
  if (files.length === 0 && fs.existsSync(srcJson)) {
    console.warn(
      'HSK 3.0 directory was not found or is empty; keeping existing archive-index.json.'
    );
    fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
    fs.copyFileSync(srcJson, OUT_JSON);
    return;
  }
  const audioTracks = [];
  const pdfDocs = [];

  for (const f of files) {
    const ext = path.extname(f.rel).toLowerCase();
    const url = encodeRelativeUrl(f.rel);
    const idBase = f.rel.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

    if (ext === '.mp3') {
      const meta = parseTrackMeta(f.rel);
      const trackLabel =
        meta.level === 2 && meta.collection === 'workbook'
          ? `Lesson ${String(meta.lesson).padStart(2, '0')} Full Workbook Audio`
          : meta.level === 3 && meta.collection === 'workbook'
            ? `Lesson ${String(meta.lesson).padStart(2, '0')} Full Workbook Audio`
            : `Track ${String(meta.track).padStart(2, '0')}`;

      audioTracks.push({
        id: `mp3-${idBase}`,
        level: meta.level,
        collection: meta.collection,
        collectionLabel: meta.collectionLabel,
        lesson: meta.lesson,
        track: meta.track,
        label: trackLabel,
        fileName: meta.fileName,
        relativePath: `HSK 3.0/${f.rel.split(path.sep).join('/')}`,
        url,
        sizeBytes: f.size,
        sizeLabel: formatBytes(f.size),
      });
    } else if (ext === '.pdf') {
      const parts = f.rel.split(path.sep);
      const fileName = parts[parts.length - 1];
      const level = detectLevelFromPath(f.rel);
      const category = getPdfCategory(fileName);

      pdfDocs.push({
        id: `pdf-${idBase}`,
        level,
        category,
        title: cleanPdfTitle(fileName, level),
        fileName,
        relativePath: `HSK 3.0/${parts.join('/')}`,
        url,
        sizeBytes: f.size,
        sizeLabel: formatBytes(f.size),
      });
    }
  }

  audioTracks.sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    const order = { textbook: 0, 'part-a': 0, 'part-b': 1, workbook: 2 };
    if (order[a.collection] !== order[b.collection]) {
      return (order[a.collection] ?? 9) - (order[b.collection] ?? 9);
    }
    if (a.lesson !== b.lesson) return a.lesson - b.lesson;
    return a.track - b.track;
  });

  pdfDocs.sort((a, b) => {
    const la = a.level === 0 ? 99 : a.level;
    const lb = b.level === 0 ? 99 : b.level;
    if (la !== lb) return la - lb;
    const rankDiff = getPdfSortRank(a.category) - getPdfSortRank(b.category);
    if (rankDiff !== 0) return rankDiff;
    return a.title.localeCompare(b.title);
  });

  const levelSummaries = [1, 2, 3, 4].map((lvl) => {
    const lvlAudio = audioTracks.filter((t) => t.level === lvl);
    const lvlPdfs = pdfDocs.filter((p) => p.level === lvl);
    const collectionMap = new Map();
    for (const t of lvlAudio) {
      if (!collectionMap.has(t.collection)) {
        collectionMap.set(t.collection, {
          key: t.collection,
          label: t.collectionLabel,
          trackCount: 0,
          lessonSet: new Set(),
          totalBytes: 0,
        });
      }
      const c = collectionMap.get(t.collection);
      c.trackCount += 1;
      c.lessonSet.add(t.lesson);
      c.totalBytes += t.sizeBytes;
    }

    const totalBytes =
      lvlAudio.reduce((s, t) => s + t.sizeBytes, 0) +
      lvlPdfs.reduce((s, p) => s + p.sizeBytes, 0);

    return {
      level: lvl,
      audioCount: lvlAudio.length,
      pdfCount: lvlPdfs.length,
      totalFiles: lvlAudio.length + lvlPdfs.length,
      totalBytes,
      totalSizeLabel: formatBytes(totalBytes),
      collections: [...collectionMap.values()].map((c) => ({
        key: c.key,
        label: c.label,
        trackCount: c.trackCount,
        lessonCount: c.lessonSet.size,
        totalBytes: c.totalBytes,
        totalSizeLabel: formatBytes(c.totalBytes),
      })),
    };
  });

  const totalBytes =
    audioTracks.reduce((s, t) => s + t.sizeBytes, 0) +
    pdfDocs.reduce((s, p) => s + p.sizeBytes, 0);

  const largestFile = [...audioTracks, ...pdfDocs].sort((a, b) => b.sizeBytes - a.sizeBytes)[0];

  const payload = {
    generatedAt: new Date().toISOString(),
    totals: {
      totalFiles: audioTracks.length + pdfDocs.length,
      audioCount: audioTracks.length,
      pdfCount: pdfDocs.length,
      totalBytes,
      totalSizeLabel: formatBytes(totalBytes),
      largestFileName: largestFile?.fileName ?? '',
      largestFileSizeLabel: largestFile?.sizeLabel ?? '0 B',
      largestFileBytes: largestFile?.sizeBytes ?? 0,
      githubPagesLimitMB: 1024,
      githubFileLimitMB: 100,
    },
    levels: levelSummaries,
    audioTracks,
    pdfDocs,
  };

  const serialized = JSON.stringify(payload, null, 2);
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, serialized, 'utf8');

  fs.mkdirSync(path.dirname(srcJson), { recursive: true });
  fs.writeFileSync(srcJson, serialized, 'utf8');

  console.log(
    `Generated ${OUT_JSON} and ${srcJson}: ${payload.totals.totalFiles} files (${payload.totals.audioCount} MP3, ${payload.totals.pdfCount} PDF), ${payload.totals.totalSizeLabel}`
  );
}

buildArchive();
