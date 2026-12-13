// SIGANA — Express proxy server.
// Serves the built client (dist/client) and three read-only API routes.
// No uploads, no admin, no database: family data never reaches this server.
import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { MagmaClient, validateCoords } from './magma.js';

export interface AppOptions {
  magma: MagmaClient;
  clientDir?: string;
  rateLimitPerMinute?: number;
}

/** Tiny fixed-window per-IP limiter for the location route (protects MAGMA quota). */
export function createRateLimiter(limitPerMinute: number, now: () => number = Date.now) {
  const hits = new Map<string, { windowStart: number; count: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? 'unknown';
    const t = now();
    const entry = hits.get(key);
    if (!entry || t - entry.windowStart >= 60_000) {
      hits.set(key, { windowStart: t, count: 1 });
      if (hits.size > 10_000) hits.clear(); // bounded memory
      return next();
    }
    entry.count += 1;
    if (entry.count > limitPerMinute) {
      res.setHeader('Retry-After', String(Math.ceil((entry.windowStart + 60_000 - t) / 1000)));
      return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi sebentar.' });
    }
    return next();
  };
}

export function createApp({ magma, clientDir, rateLimitPerMinute = 30 }: AppOptions) {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'"],
          // Leaflet positions tiles/markers with inline styles.
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:', 'blob:', 'https://tile.openstreetmap.org', 'https://vsi.esdm.go.id'],
          // Map hosts are here as a fallback in case a service worker fetches them.
          'connect-src': ["'self'", 'https://tile.openstreetmap.org', 'https://vsi.esdm.go.id'],
          'worker-src': ["'self'"],
          'manifest-src': ["'self'"],
          'object-src': ["'none'"],
          'frame-ancestors': ["'none'"],
        },
      },
      crossOriginEmbedderPolicy: false, // OSM/WMS tiles are cross-origin images
      // OpenStreetMap's tile usage policy blocks tile requests that carry no
      // Referer. Helmet's default ("no-referrer") made the basemap blank.
      // This sends only the origin (e.g. https://sigana.example) cross-site.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, tokenSource: magma.getTokenSource(), lastSync: magma.lastSync });
  });

  app.get('/api/hazards/summary', async (_req, res) => {
    try {
      res.json(await magma.getSummary());
    } catch {
      res.status(503).json({ error: 'Data MAGMA sedang tidak dapat diambil.' });
    }
  });

  app.get('/api/hazards/location', createRateLimiter(rateLimitPerMinute), async (req, res) => {
    const coords = validateCoords(req.query.lat, req.query.lng);
    if (!coords.ok) return res.status(400).json({ error: coords.error });
    try {
      return res.json(await magma.getLocationSnapshot(coords.lat, coords.lng));
    } catch {
      return res.status(503).json({ error: 'Data MAGMA sedang tidak dapat diambil.' });
    }
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Rute tidak ditemukan.' }));

  if (clientDir && fs.existsSync(path.join(clientDir, 'index.html'))) {
    app.use(express.static(clientDir, { index: false, maxAge: '1h' }));
    // SPA fallback so a direct reload of /posko works.
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(clientDir, 'index.html'));
    });
  }

  return app;
}

function loadEnvFile() {
  try {
    process.loadEnvFile?.('.env');
  } catch {
    // .env is optional (production injects env vars directly).
  }
}

const isMain = process.argv[1] != null && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  loadEnvFile();
  const magma = new MagmaClient({
    accessToken: process.env.MAGMA_ACCESS_TOKEN,
    appId: process.env.MAGMA_APP_ID,
    secretKey: process.env.MAGMA_SECRET_KEY,
  });
  const port = Number(process.env.PORT) || 3000;
  const app = createApp({ magma, clientDir: path.resolve(process.cwd(), 'dist/client') });
  app.listen(port, () => {
    console.log(`SIGANA server berjalan di port ${port} (token: ${magma.getTokenSource()})`);
  });
}
