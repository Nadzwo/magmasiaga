// Ambil token MAGMA sekali lewat login, lalu simpan ke .env sebagai MAGMA_ACCESS_TOKEN.
// Pakai: npm run token            (menolak jika token sudah terisi)
//        npm run token -- --force (timpa token lama)
// Token, app_id, dan secret_key TIDAK PERNAH dicetak ke layar.
// Batas resmi: 1 login berhasil per jam per app_id, 10 gagal per jam.
import fs from 'node:fs';
import path from 'node:path';

const ENV_PATH = path.resolve(process.env.ENV_FILE ?? '.env');
const BASE_URL = process.env.MAGMA_BASE_URL_OVERRIDE ?? 'https://vsi.esdm.go.id/data';
const force = process.argv.includes('--force');

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

if (!fs.existsSync(ENV_PATH)) fail(`Berkas ${ENV_PATH} tidak ditemukan. Salin dulu .env.example menjadi .env.`);

const original = fs.readFileSync(ENV_PATH, 'utf8');
const eol = original.includes('\r\n') ? '\r\n' : '\n';

function readVar(name) {
  const m = original.match(new RegExp(`^${name}=(.*)$`, 'm'));
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
}

const appId = readVar('MAGMA_APP_ID');
const secretKey = readVar('MAGMA_SECRET_KEY');
const existing = readVar('MAGMA_ACCESS_TOKEN');

if (!appId || !secretKey) fail('MAGMA_APP_ID dan MAGMA_SECRET_KEY harus terisi di .env.');
if (existing && !force) {
  console.log('✓ MAGMA_ACCESS_TOKEN sudah terisi di .env, tidak perlu login.');
  console.log('  Jalankan "npm run token -- --force" hanya jika token lama ditolak (401).');
  process.exit(0);
}

const qs = new URLSearchParams({ app_id: appId, secret_key: secretKey });
let res;
try {
  res = await fetch(`${BASE_URL}/api/login/stakeholder?${qs}`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
} catch {
  fail('Tidak bisa menghubungi server MAGMA (cek koneksi internet).');
}

if (res.status === 429) {
  const retry = Number(res.headers.get('retry-after'));
  const wait = Number.isFinite(retry) && retry > 0 ? `${Math.ceil(retry / 60)} menit` : 'sekitar 1 jam';
  fail(`Jatah login habis (maks. 1x berhasil per jam). Coba lagi dalam ${wait}.`);
}
if (res.status === 401) fail('Login ditolak (401): MAGMA_APP_ID atau MAGMA_SECRET_KEY salah.');
if (res.status === 403) fail('Login ditolak (403): app_id nonaktif atau kedaluwarsa. Hubungi panitia.');
if (!res.ok) fail(`Login gagal dengan status ${res.status}.`);

let body;
try {
  body = await res.json();
} catch {
  fail('Balasan MAGMA bukan JSON yang valid.');
}
const token = typeof body?.token === 'string' ? body.token.trim() : '';
if (!token) fail('Balasan MAGMA tidak berisi token.');

const line = `MAGMA_ACCESS_TOKEN=${token}`;
const updated = /^MAGMA_ACCESS_TOKEN=.*$/m.test(original)
  ? original.replace(/^MAGMA_ACCESS_TOKEN=.*$/m, () => line)
  : `${original.replace(/\s*$/, '')}${eol}${line}${eol}`;

// Tulis ke berkas sementara dulu agar .env tidak rusak bila proses terhenti.
const tmp = `${ENV_PATH}.tmp`;
fs.writeFileSync(tmp, updated, { mode: 0o600 });
fs.renameSync(tmp, ENV_PATH);

console.log('✓ Token tersimpan di .env sebagai MAGMA_ACCESS_TOKEN (tidak ditampilkan).');
if (body.expired_at) console.log(`  Berlaku sampai: ${body.expired_at} UTC (sisa ${body.days_remaining ?? '?'} hari).`);
console.log('  Restart server agar token baru dipakai (tokenSource akan menjadi "env").');
