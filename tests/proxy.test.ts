// All tests use a fake fetch — the real MAGMA server is NEVER called.
import { describe, it, expect, afterEach } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import {
  MagmaClient,
  validateCoords,
  roundCoord,
  cleanText,
  safeOfficialUrl,
  haversineKm,
  normaliseVolcanoes,
  normaliseMyLocation,
  normaliseGroundMovements,
  LOGIN_COOLDOWN_MS,
  TTL_DYNAMIC_MS,
  type FetchLike,
} from '../server/magma';
import { createApp } from '../server/index';

// ---------------------------------------------------------------------------
// Fake MAGMA fixtures
// ---------------------------------------------------------------------------

const VOLCANO_LIST = [
  { ga_code: 'MAR', ga_nama_gapi: 'Marapi', ga_lat_gapi: -0.381, ga_lon_gapi: 100.473, ga_status: 2, url: 'https://magma.esdm.go.id/v1/gunung-api/MAR' },
  { ga_code: 'FAR', ga_nama_gapi: 'Jauh', ga_lat_gapi: 3.5, ga_lon_gapi: 125.0, ga_status: 1 },
];
const VOLCANO_VAR = [
  {
    gunung_api: { code: 'MAR', nama: 'Marapi', status: 3 },
    laporan_terakhir: { tanggal: '2026-12-12', rekomendasi: '<p>Masyarakat <b>tidak</b> beraktivitas dalam radius 4,5 km.</p><script>alert(1)</script>' },
    url: 'https://magma.esdm.go.id/v1/gunung-api/laporan/1',
  },
];
const EARTHQUAKES = [
  { id: 'eq1', judul: 'Gempa M5.2 Padang', latitude: -1.0, longitude: 100.2, magnitude: 5.2, kedalaman: 10, intensitas: 'III MMI', berpotensi_tsunami: false, rekomendasi: '<p>Tetap tenang</p>', local_datetime: '2026-12-12 10:00', time_zone: 'WIB', url: 'https://magma.esdm.go.id/x' },
];
const GROUND = [
  { id: 'gm1', judul: 'Gerakan tanah Agam', latitude: -0.3, longitude: 100.2, kerentanan: 'Tinggi', deskripsi: 'Longsor', rekomendasi: null, local_datetime: '2026-12-11 08:00', time_zone: 'WIB', url: 'javascript:alert(1)' },
];
const MY_LOCATION = {
  data: {
    provinsi: 'Sumatera Barat',
    kab_kota: 'Tanah Datar',
    volcano: { namobj: 'KRB Marapi', indga: 2, remark: 'KRB II' },
    ground_movement: null,
    earthquake: { kelas: 'VI-VII MMI', namobj: 'KRB Gempa' },
    tsunami: null,
  },
};

interface FakeOpts {
  token401Once?: boolean;
  failAll?: boolean;
  loginStatus?: number;
}

function makeFakeFetch(opts: FakeOpts = {}) {
  const calls: string[] = [];
  let unauthorizedOnce = opts.token401Once ?? false;
  const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

  const fetchImpl: FetchLike = async (url, init) => {
    calls.push(url);
    if (opts.failAll) throw new Error('network down');
    if (url.includes('/api/login/stakeholder')) {
      if (opts.loginStatus && opts.loginStatus !== 200) return json({}, opts.loginStatus, { 'retry-after': '120' });
      return json({ token: 'fresh-token', type: 'Bearer' });
    }
    if (url.includes('/api/public/geohazard/my-location')) return json(MY_LOCATION);
    const auth = (init?.headers as Record<string, string> | undefined)?.Authorization;
    if (!auth?.startsWith('Bearer ')) return json({}, 401);
    if (unauthorizedOnce) {
      unauthorizedOnce = false;
      return json({}, 401);
    }
    if (url.endsWith('/api/v2/volcano/list')) return json(VOLCANO_LIST);
    if (url.endsWith('/api/v2/volcano/var')) return json({ data: VOLCANO_VAR });
    if (url.endsWith('/api/v2/earthquake-tsunami')) return json({ data: EARTHQUAKES });
    if (url.endsWith('/api/v2/ground-movement')) return json({ data: GROUND });
    return json({}, 404);
  };
  return { fetchImpl, calls };
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

describe('validateCoords & roundCoord', () => {
  it('menerima koordinat Indonesia dan membulatkan 3 desimal', () => {
    const r = validateCoords('-0.379712', '100.473388');
    expect(r).toEqual({ ok: true, lat: -0.38, lng: 100.473 });
    expect(roundCoord(-7.12349)).toBe(-7.123);
  });

  it.each([
    ['91', '100'],
    ['-12', '100'],
    ['0', '90'],
    ['0', '142'],
    ['abc', '100'],
    ['1e2', '100'],
    ['0x10', '100'],
    ['', ''],
    ['NaN', 'Infinity'],
  ])('menolak lat=%s lng=%s', (lat, lng) => {
    expect(validateCoords(lat, lng).ok).toBe(false);
  });

  it('menolak parameter bukan string (array query)', () => {
    expect(validateCoords(['1', '2'], '100').ok).toBe(false);
    expect(validateCoords(undefined, undefined).ok).toBe(false);
  });
});

describe('sanitasi HTML & URL', () => {
  it('membuang script dan tag HTML berbahaya', () => {
    const out = cleanText('<p>Halo <b>warga</b></p><script>alert(1)</script><img src=x onerror=alert(1)>');
    expect(out).toBe('Halo warga');
    expect(out).not.toMatch(/<|script|onerror/);
  });

  it('hanya mengizinkan tautan resmi esdm.go.id', () => {
    expect(safeOfficialUrl('https://magma.esdm.go.id/v1/x')).toBe('https://magma.esdm.go.id/v1/x');
    expect(safeOfficialUrl('javascript:alert(1)')).toBeNull();
    expect(safeOfficialUrl('https://evil.example/esdm.go.id')).toBeNull();
    expect(safeOfficialUrl('https://esdm.go.id.evil.com/')).toBeNull();
  });

  it('menghitung jarak Haversine dengan wajar', () => {
    // Jakarta -> Bandung ~ 115-125 km
    const d = haversineKm(-6.2, 106.816, -6.917, 107.619);
    expect(d).toBeGreaterThan(110);
    expect(d).toBeLessThan(130);
  });
});

describe('teks resmi tidak terpotong', () => {
  const panjang = `${'Warga di lereng agar waspada terhadap gerakan tanah susulan. '.repeat(30)}Selesai.`;

  it('teks kawasan rawan di titik rumah dan rekomendasi tetap utuh', () => {
    const lokasi = normaliseMyLocation({ data: { earthquake: { kelas: 'Tinggi', namobj: panjang } } });
    expect(lokasi.earthquake?.namobj).toBe(panjang);
    const [gerakan] = normaliseGroundMovements([{ ...GROUND[0], kerentanan: panjang, rekomendasi: panjang }]);
    expect(gerakan).toMatchObject({ vulnerability: panjang, recommendation: panjang });
  });

  it('cuplikan yang dipendekkan berhenti di batas kata dan diberi elipsis', () => {
    expect(cleanText('lereng curam rawan longsor', 16)).toBe('lereng curam\u2026');
    expect(cleanText('lereng curam', 16)).toBe('lereng curam');
  });
});

describe('normalisasi data gunung api', () => {
  it('memakai status laporan terbaru (var) dan menampilkan rekomendasi apa adanya tanpa HTML', () => {
    const v = normaliseVolcanoes(VOLCANO_LIST, { data: VOLCANO_VAR });
    const mar = v.find((x) => x.code === 'MAR')!;
    expect(mar.statusLevel).toBe(3);
    expect(mar.statusLabel).toBe('Level III (Siaga)');
    expect(mar.recommendation).toBe('Masyarakat tidak beraktivitas dalam radius 4,5 km.');
  });
});

// ---------------------------------------------------------------------------
// Token management
// ---------------------------------------------------------------------------

describe('pengelolaan token', () => {
  it('memakai MAGMA_ACCESS_TOKEN tanpa login', async () => {
    const { fetchImpl, calls } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl, accessToken: 'env-token', appId: 'a', secretKey: 's' });
    await c.getEarthquakes();
    expect(c.getTokenSource()).toBe('env');
    expect(calls.some((u) => u.includes('login'))).toBe(false);
  });

  it('login cadangan hanya sekali walau banyak permintaan bersamaan (single-flight)', async () => {
    const { fetchImpl, calls } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl, appId: 'a', secretKey: 's' });
    await Promise.all([c.login(), c.login(), c.login(), c.login()]);
    expect(calls.filter((u) => u.includes('login')).length).toBe(1);
    expect(c.getTokenSource()).toBe('login_cache');
  });

  it('menghormati jeda 65 menit antar login', async () => {
    let t = 1_000_000;
    const { fetchImpl, calls } = makeFakeFetch({ loginStatus: 401 });
    const c = new MagmaClient({ fetchImpl, appId: 'a', secretKey: 's', now: () => t });
    await c.login();
    await c.login();
    expect(calls.filter((u) => u.includes('login')).length).toBe(1);
    t += LOGIN_COOLDOWN_MS + 1;
    await c.login();
    expect(calls.filter((u) => u.includes('login')).length).toBe(2);
  });

  it('jika token env ditolak 401, login cadangan sekali lalu mengulang permintaan', async () => {
    const { fetchImpl, calls } = makeFakeFetch({ token401Once: true });
    const c = new MagmaClient({ fetchImpl, accessToken: 'old', appId: 'a', secretKey: 's' });
    const r = await c.getEarthquakes();
    expect(r.value.length).toBe(1);
    expect(calls.filter((u) => u.includes('login')).length).toBe(1);
  });

  it('tidak pernah mengirim kredensial ke selain endpoint login', async () => {
    const { fetchImpl, calls } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl, appId: 'APPID123', secretKey: 'SECRET456' });
    await c.getSummary();
    const leaked = calls.filter((u) => !u.includes('/api/login/') && (u.includes('APPID123') || u.includes('SECRET456')));
    expect(leaked).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Cache & stale fallback
// ---------------------------------------------------------------------------

describe('cache & cadangan isStale', () => {
  it('menyimpan sementara 10 menit — tidak memanggil MAGMA ulang', async () => {
    let t = 0;
    const { fetchImpl, calls } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl, accessToken: 'tok', now: () => t });
    await c.getEarthquakes();
    t += TTL_DYNAMIC_MS - 1000;
    await c.getEarthquakes();
    expect(calls.filter((u) => u.includes('earthquake')).length).toBe(1);
  });

  it('mengembalikan data lama dengan isStale=true saat MAGMA gagal', async () => {
    let t = 0;
    let down = false;
    const base = makeFakeFetch();
    const fetchImpl: FetchLike = async (u, i) => {
      if (down) throw new Error('timeout');
      return base.fetchImpl(u, i);
    };
    const c = new MagmaClient({ fetchImpl, accessToken: 'tok', now: () => t });
    const first = await c.getEarthquakes();
    expect(first.isStale).toBe(false);
    down = true;
    t += TTL_DYNAMIC_MS + 1;
    const second = await c.getEarthquakes();
    expect(second.isStale).toBe(true);
    expect(second.value.length).toBe(1);
  });

  it('membedakan gagal jaringan (failed=true) dari null (di luar zona)', async () => {
    const { fetchImpl } = makeFakeFetch({ failAll: true });
    const c = new MagmaClient({ fetchImpl, accessToken: 'tok' });
    const snap = await c.getLocationSnapshot(-0.38, 100.473);
    expect(snap.myLocation.failed).toBe(true);
    expect(snap.feedMeta.isStale).toBe(true);
    expect(snap.failedFeeds).toEqual(['volcano', 'earthquake', 'groundMovement']);
    expect(JSON.stringify(snap)).not.toMatch(/\baman\b/i);
  });
});

// ---------------------------------------------------------------------------
// Snapshot assembly
// ---------------------------------------------------------------------------

describe('getLocationSnapshot', () => {
  it('tanpa token: my-location publik tetap jalan, tiga feed ber-token ditandai gagal', async () => {
    const { fetchImpl } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl }); // no token, no app id/secret
    const snap = await c.getLocationSnapshot(-0.38, 100.473);
    expect(snap.myLocation.failed).toBe(false);
    expect(snap.myLocation.volcano).not.toBeNull();
    expect(snap.nearestVolcano).toBeNull();
    expect(snap.failedFeeds).toEqual(['volcano', 'earthquake', 'groundMovement']);
  });

  it('menggabungkan my-location + gunung api <=30 km + kejadian <=150 km', async () => {
    const { fetchImpl } = makeFakeFetch();
    const c = new MagmaClient({ fetchImpl, accessToken: 'tok' });
    const snap = await c.getLocationSnapshot(-0.38, 100.473);
    expect(snap.mode).toBe('live');
    expect(snap.failedFeeds).toEqual([]);
    expect(snap.location.provinsi).toBe('Sumatera Barat');
    expect(snap.myLocation.failed).toBe(false);
    expect(snap.myLocation.groundMovement).toBeNull();
    expect(snap.nearestVolcano?.code).toBe('MAR');
    expect(snap.nearestVolcano?.statusLevel).toBe(3);
    expect(snap.nearestEarthquake?.id).toBe('eq1');
    expect(snap.nearestGroundMovement?.id).toBe('gm1');
    expect(snap.nearestGroundMovement?.url).toBeNull(); // javascript: link dibuang
  });
});

// ---------------------------------------------------------------------------
// HTTP routes
// ---------------------------------------------------------------------------

let server: Server | null = null;
afterEach(() => {
  server?.close();
  server = null;
});

async function startApp(rateLimitPerMinute = 30) {
  const { fetchImpl } = makeFakeFetch();
  const magma = new MagmaClient({ fetchImpl, accessToken: 'super-secret-token', appId: 'APPID', secretKey: 'SECRET' });
  const app = createApp({ magma, rateLimitPerMinute });
  server = app.listen(0);
  await new Promise((r) => server!.once('listening', r));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

describe('rute Express', () => {
  it('/api/health tidak pernah membocorkan token atau kunci', async () => {
    const base = await startApp();
    const res = await fetch(`${base}/api/health`);
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(JSON.parse(text)).toMatchObject({ ok: true, tokenSource: 'env' });
    expect(text).not.toMatch(/super-secret-token|APPID|SECRET/);
  });

  it('/api/hazards/location menolak koordinat tidak valid dengan 400', async () => {
    const base = await startApp();
    const res = await fetch(`${base}/api/hazards/location?lat=999&lng=100`);
    expect(res.status).toBe(400);
  });

  it('/api/hazards/location mengembalikan snapshot dan header keamanan', async () => {
    const base = await startApp();
    const res = await fetch(`${base}/api/hazards/location?lat=-0.38&lng=100.473`);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-powered-by')).toBeNull();
    // OSM tiles are refused without a Referer — must not be "no-referrer".
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('content-security-policy')).toContain('https://tile.openstreetmap.org');
    const body = await res.json();
    expect(body.nearestVolcano.code).toBe('MAR');
  });

  it('/api/hazards/summary mengembalikan 3 feed', async () => {
    const base = await startApp();
    const body = await (await fetch(`${base}/api/hazards/summary`)).json();
    expect(body.volcanoes.length).toBe(2);
    expect(body.earthquakes.length).toBe(1);
    expect(body.groundMovements.length).toBe(1);
  });

  it('membatasi permintaan berlebihan per IP (429)', async () => {
    const base = await startApp(2);
    const url = `${base}/api/hazards/location?lat=-0.38&lng=100.473`;
    await fetch(url);
    await fetch(url);
    const third = await fetch(url);
    expect(third.status).toBe(429);
  });

  it('rute /api yang tidak dikenal mengembalikan 404 JSON', async () => {
    const base = await startApp();
    const res = await fetch(`${base}/api/tidak-ada`);
    expect(res.status).toBe(404);
  });
});
