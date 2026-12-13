// Vercel deployment: static files come from the CDN, /api/* from one function (api/index.ts).
import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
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
  it('paket server bisa dimuat tanpa require(esm), seperti pemuat fungsi Vercel', () => {
    const script =
      "import s from 'sanitize-html'; process.stdout.write(s('<b>Gunung</b><script>x</script>', { allowedTags: [], allowedAttributes: {} }))";
    const out = execFileSync(process.execPath, ['--no-experimental-require-module', '--input-type=module', '-e', script], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    expect(out).toBe('Gunung');
  });

  it('berkas rahasia tidak ikut terunggah saat deploy dari folder proyek', () => {
    const lines = fs.readFileSync(new URL('../.vercelignore', import.meta.url), 'utf8').split(/\r?\n/);
    for (const p of ['.env', '.env.*', 'NDA_hackathon2026.pdf', 'Klinik MAGMA Api Hackathon 2026.zip', 'anti-slop', '.claude']) {
      expect(lines, p).toContain(p);
    }
  });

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
