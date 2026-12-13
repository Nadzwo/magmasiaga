// Vercel deployment: static files come from the CDN, /api/* from one function (api/index.ts).
import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import type { Express } from 'express';
import { MagmaClient } from '../server/magma';
import { createApp } from '../server/index';

const realFetch = globalThis.fetch;
const config = () => JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

async function get(app: Express, ...paths: string[]) {
  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    const out: Response[] = [];
    for (const p of paths) out.push(await realFetch(`http://127.0.0.1:${port}${p}`));
    return out;
  } finally {
    server.close();
  }
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('deploy Vercel', () => {
  it('fungsi /api menjawab dan tidak pernah login, walau App ID dan Secret Key ada', async () => {
    const outbound: string[] = [];
    vi.stubEnv('MAGMA_ACCESS_TOKEN', '');
    vi.stubEnv('MAGMA_APP_ID', 'uji');
    vi.stubEnv('MAGMA_SECRET_KEY', 'uji');
    vi.stubGlobal('fetch', async (input: unknown) => {
      outbound.push(String(input));
      return new Response('[]', { status: 401 });
    });
    const { default: app } = await import('../api/index');
    const [health] = await get(app, '/api/health', '/api/hazards/summary');
    expect(await health!.json()).toMatchObject({ ok: true, tokenSource: 'missing' });
    expect(outbound.filter((u) => u.includes('/login/'))).toEqual([]);
  });

  it('file statis mendapat header keamanan yang sama dengan server Express', async () => {
    const magma = new MagmaClient({ accessToken: 'uji', fetchImpl: async () => new Response('[]') });
    const [res] = await get(createApp({ magma }), '/api/health');
    const rule = config().headers.find((h: { source: string }) => h.source === '/(.*)');
    const fromVercel = Object.fromEntries(rule.headers.map((h: { key: string; value: string }) => [h.key.toLowerCase(), h.value]));
    for (const name of ['content-security-policy', 'referrer-policy', 'x-content-type-options', 'x-frame-options']) {
      expect(fromVercel[name], name).toBe(res!.headers.get(name));
    }
  });

  it('mengarahkan /api ke fungsi dan halaman lain ke aplikasi, di Singapura', () => {
    const c = config();
    expect(c).toMatchObject({ framework: null, outputDirectory: 'dist/client', regions: ['sin1'] });
    expect(c.rewrites).toEqual([
      { source: '/api/(.*)', destination: '/api/index' },
      { source: '/((?!api/).*)', destination: '/index.html' },
    ]);
  });
});
