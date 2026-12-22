import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';
import { defineConfig } from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
  '.json': 'application/json; charset=utf-8',
};

function createHskMediaMiddleware(sourceRoot: string) {
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const rawUrl = (req.url || '').split('?')[0];
    if (!rawUrl.startsWith('/HSK%203.0/') && !rawUrl.startsWith('/HSK 3.0/')) {
      next();
      return;
    }

    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(rawUrl);
    } catch {
      res.statusCode = 400;
      res.end('Bad Request');
      return;
    }

    const rel = decodedPath.replace(/^\/HSK 3\.0\/?/, '');
    const targetPath = path.resolve(sourceRoot, rel);

    // Prevent path traversal outside the HSK 3.0 directory
    if (!targetPath.startsWith(sourceRoot + path.sep) && targetPath !== sourceRoot) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    const stat = fs.statSync(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const range = req.headers.range;

    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');

    if (range) {
      const match = range.match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
        if (start >= stat.size || start > end) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${stat.size}`);
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Content-Length', String(end - start + 1));
        fs.createReadStream(targetPath, { start, end }).pipe(res);
        return;
      }
    }

    res.statusCode = 200;
    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(targetPath).pipe(res);
  };
}

function linkOrCopyDir(srcDir: string, destDir: string) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      linkOrCopyDir(src, dest);
    } else if (!fs.existsSync(dest)) {
      try {
        fs.linkSync(src, dest);
      } catch {
        fs.copyFileSync(src, dest);
      }
    }
  }
}

export default defineConfig(() => {
  const hskSourceRoot = path.resolve(__dirname, 'HSK 3.0');

  return {
    // Relative base ensures full compatibility with GitHub Pages project subpaths (/<repo>/)
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Serve HSK 3.0 MP3 & PDF files natively with byte-range seeking in dev and preview
      {
        name: 'serve-hsk-media',
        configureServer(server) {
          server.middlewares.use(createHskMediaMiddleware(hskSourceRoot));
        },
        configurePreviewServer(server) {
          server.middlewares.use(createHskMediaMiddleware(hskSourceRoot));
        },
      },
      // Publish HSK 3.0 media files into dist/ (using instant zero-duplication hardlinks where supported)
      {
        name: 'bundle-hsk-media',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir) && fs.existsSync(hskSourceRoot)) {
            linkOrCopyDir(hskSourceRoot, path.join(distDir, 'HSK 3.0'));
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
