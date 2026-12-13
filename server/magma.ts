// SIGANA — MAGMA Open API V2 proxy client.
// Responsibilities:
//  - keep MAGMA credentials server-side only (never logged, never returned)
//  - token management: MAGMA_ACCESS_TOKEN first, single-flight login fallback
//    with a 65-minute cooldown (official limit: 1 successful login / hour)
//  - in-memory TTL cache (10 min dynamic feeds / 6 h static & per-location)
//    with stale fallback when MAGMA is slow (5 s timeout) or unreachable
//  - input validation (Indonesian bounding box) + 3-decimal coordinate rounding
//  - HTML sanitisation of every text field coming from MAGMA
import sanitizeHtml from 'sanitize-html';
import type {
  EarthquakeFact,
  EventFeed,
  GroundMovementFact,
  MyLocationFacts,
  NearestEarthquake,
  NearestGroundMovement,
  NearestVolcano,
  OfficialHazardSnapshot,
  StatusLevel,
  TsunamiFact,
  VolcanoFact,
} from '../shared/preparedness.js';

export const MAGMA_BASE_URL = 'https://vsi.esdm.go.id/data';

export const TTL_DYNAMIC_MS = 10 * 60 * 1000; // volcano/var, earthquake, ground movement
export const TTL_STATIC_MS = 6 * 60 * 60 * 1000; // volcano/list, my-location
export const FETCH_TIMEOUT_MS = 5000;
export const LOGIN_COOLDOWN_MS = 65 * 60 * 1000;
export const STALE_AFTER_MS = 30 * 60 * 1000;

export const NEAR_VOLCANO_KM = 30;
export const NEAR_EVENT_KM = 150;

// ---------------------------------------------------------------------------
// Pure helpers (exported for tests)
// ---------------------------------------------------------------------------

export const LAT_RANGE = { min: -11.5, max: 6.5 } as const;
export const LNG_RANGE = { min: 94.5, max: 141.5 } as const;

export function roundCoord(v: number): number {
  return Math.round(v * 1000) / 1000;
}

export type CoordResult = { ok: true; lat: number; lng: number } | { ok: false; error: string };

/** Validates raw query-string input. Rejects anything that is not a plain finite number inside Indonesia. */
export function validateCoords(latRaw: unknown, lngRaw: unknown): CoordResult {
  if (typeof latRaw !== 'string' || typeof lngRaw !== 'string') {
    return { ok: false, error: 'Parameter lat dan lng wajib diisi.' };
  }
  const numeric = /^-?\d{1,3}(\.\d{1,10})?$/;
  if (!numeric.test(latRaw.trim()) || !numeric.test(lngRaw.trim())) {
    return { ok: false, error: 'Format koordinat tidak valid.' };
  }
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { ok: false, error: 'Format koordinat tidak valid.' };
  }
  if (lat < LAT_RANGE.min || lat > LAT_RANGE.max || lng < LNG_RANGE.min || lng > LNG_RANGE.max) {
    return { ok: false, error: 'Koordinat berada di luar wilayah Indonesia.' };
  }
  return { ok: true, lat: roundCoord(lat), lng: roundCoord(lng) };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10;
}

/** Strips ALL HTML from MAGMA text, decoding entities, collapsing whitespace. */
/** Safety cap only: official hazard texts must reach the reader whole. */
const OFFICIAL_TEXT_MAX = 5000;

export function cleanText(value: unknown, maxLen = 2000): string {
  if (value == null) return '';
  const raw = Array.isArray(value) ? value.map((v) => String(v)).join('\n') : String(value);
  const stripped = sanitizeHtml(raw, { allowedTags: [], allowedAttributes: {} });
  const decoded = stripped
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  const text = decoded.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length <= maxLen) return text;
  // Never cut mid-word, and always show that something was left out.
  return `${text.slice(0, maxLen - 1).replace(/\s+\S*$/, '')}\u2026`;
}

/** Only allow links back to official MAGMA/ESDM pages. */
export function safeOfficialUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!/(^|\.)esdm\.go\.id$/.test(u.hostname)) return null;
    u.protocol = 'https:';
    return u.toString();
  } catch {
    return null;
  }
}

const STATUS_LABELS: Record<StatusLevel, string> = {
  1: 'Level I (Normal)',
  2: 'Level II (Waspada)',
  3: 'Level III (Siaga)',
  4: 'Level IV (Awas)',
};

export function toStatusLevel(value: unknown): StatusLevel | null {
  const n = Number(value);
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : null;
}

export function statusLabel(level: StatusLevel): string {
  return STATUS_LABELS[level];
}

const WIB_FORMAT = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatWib(date: Date): string {
  return `${WIB_FORMAT.format(date)} WIB`;
}

/** Keeps MAGMA's own local time + zone (WIB/WITA/WIT) instead of re-converting. */
function localTimeLabel(localDatetime: unknown, timeZone: unknown, fallback: unknown): string {
  const t = cleanText(localDatetime, 40);
  const z = cleanText(timeZone, 6);
  if (t) return z ? `${t} ${z}` : t;
  return cleanText(fallback, 40);
}

function num(value: unknown): number | null {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

/** MAGMA list endpoints may return a bare array or { data: [...] }. */
function asArray(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  if (json && typeof json === 'object' && Array.isArray((json as { data?: unknown }).data)) {
    return (json as { data: unknown[] }).data;
  }
  return [];
}

function obj(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

// ---------------------------------------------------------------------------
// Normalised feed records
// ---------------------------------------------------------------------------

export interface VolcanoRecord {
  code: string;
  name: string;
  lat: number;
  lng: number;
  statusLevel: StatusLevel;
  statusLabel: string;
  recommendation: string;
  updatedAtWib: string;
  url: string | null;
}

export interface EarthquakeRecord {
  id: string;
  title: string;
  lat: number;
  lng: number;
  magnitude: number;
  depthKm: number;
  intensity: string | null;
  tsunamiPotential: boolean;
  recommendation: string;
  updatedAtWib: string;
  url: string | null;
}

export interface GroundMovementRecord {
  id: string;
  title: string;
  lat: number;
  lng: number;
  vulnerability: string;
  excerpt: string;
  recommendation: string;
  updatedAtWib: string;
  url: string | null;
}

export function normaliseVolcanoes(listJson: unknown, varJson: unknown): VolcanoRecord[] {
  const reports = new Map<string, Record<string, unknown>>();
  for (const raw of asArray(varJson)) {
    const r = obj(raw);
    const ga = obj(r?.gunung_api);
    const code = cleanText(ga?.code, 10);
    if (r && code) reports.set(code, r);
  }
  const out: VolcanoRecord[] = [];
  for (const raw of asArray(listJson)) {
    const v = obj(raw);
    if (!v) continue;
    const code = cleanText(v.ga_code, 10);
    const lat = num(v.ga_lat_gapi);
    const lng = num(v.ga_lon_gapi);
    if (!code || lat == null || lng == null) continue;
    const report = reports.get(code);
    const ga = obj(report?.gunung_api);
    const laporan = obj(report?.laporan_terakhir);
    // Status from the latest activity report wins; fall back to the list.
    const level = toStatusLevel(ga?.status) ?? toStatusLevel(v.ga_status);
    if (level == null) continue;
    out.push({
      code,
      name: cleanText(v.ga_nama_gapi, 80) || code,
      lat,
      lng,
      statusLevel: level,
      statusLabel: statusLabel(level),
      recommendation: cleanText(laporan?.rekomendasi, OFFICIAL_TEXT_MAX),
      updatedAtWib: cleanText(laporan?.tanggal, 20),
      url: safeOfficialUrl(report?.url ?? v.url),
    });
  }
  return out;
}

export function normaliseEarthquakes(json: unknown): EarthquakeRecord[] {
  const out: EarthquakeRecord[] = [];
  for (const raw of asArray(json)) {
    const e = obj(raw);
    if (!e) continue;
    const lat = num(e.latitude);
    const lng = num(e.longitude);
    if (lat == null || lng == null) continue;
    out.push({
      id: cleanText(e.id, 40),
      title: cleanText(e.judul, 200),
      lat,
      lng,
      magnitude: num(e.magnitude) ?? 0,
      depthKm: num(e.kedalaman) ?? 0,
      intensity: cleanText(e.intensitas, 60) || null,
      tsunamiPotential: e.berpotensi_tsunami === true || e.berpotensi_tsunami === 'true' || e.berpotensi_tsunami === 1,
      recommendation: cleanText(e.rekomendasi, OFFICIAL_TEXT_MAX),
      updatedAtWib: localTimeLabel(e.local_datetime, e.time_zone, e.date),
      url: safeOfficialUrl(e.url),
    });
  }
  return out;
}

export function normaliseGroundMovements(json: unknown): GroundMovementRecord[] {
  const out: GroundMovementRecord[] = [];
  for (const raw of asArray(json)) {
    const g = obj(raw);
    if (!g) continue;
    const lat = num(g.latitude);
    const lng = num(g.longitude);
    if (lat == null || lng == null) continue;
    out.push({
      id: cleanText(g.id, 40),
      title: cleanText(g.judul, 200),
      lat,
      lng,
      vulnerability: cleanText(g.kerentanan, OFFICIAL_TEXT_MAX),
      excerpt: cleanText(g.deskripsi, 300),
      recommendation: cleanText(g.rekomendasi, OFFICIAL_TEXT_MAX),
      updatedAtWib: localTimeLabel(g.local_datetime, g.time_zone, g.updated_at),
      url: safeOfficialUrl(g.url),
    });
  }
  return out;
}

export function normaliseMyLocation(json: unknown): {
  provinsi: string | null;
  kabKota: string | null;
  volcano: VolcanoFact | null;
  groundMovement: GroundMovementFact | null;
  earthquake: EarthquakeFact | null;
  tsunami: TsunamiFact | null;
} {
  const root = obj(json);
  const d = obj(root?.data) ?? root;
  const v = obj(d?.volcano);
  const g = obj(d?.ground_movement);
  const e = obj(d?.earthquake);
  const t = obj(d?.tsunami);
  return {
    provinsi: cleanText(d?.provinsi, 80) || null,
    kabKota: cleanText(d?.kab_kota, 80) || null,
    volcano: v ? { namobj: cleanText(v.namobj, OFFICIAL_TEXT_MAX), indga: cleanText(v.indga, 10), remark: cleanText(v.remark, OFFICIAL_TEXT_MAX) || null } : null,
    groundMovement: g ? { unsur: cleanText(g.unsur, OFFICIAL_TEXT_MAX), wilayah: cleanText(g.wilayah, OFFICIAL_TEXT_MAX), zona: cleanText(g.zona, OFFICIAL_TEXT_MAX) } : null,
    earthquake: e ? { kelas: cleanText(e.kelas, OFFICIAL_TEXT_MAX), namobj: cleanText(e.namobj, OFFICIAL_TEXT_MAX) } : null,
    tsunami: t ? { unsur: cleanText(t.unsur, OFFICIAL_TEXT_MAX), wilayah: cleanText(t.wilayah, OFFICIAL_TEXT_MAX), tahun: num(t.tahun) ?? 0 } : null,
  };
}

function nearest<T extends { lat: number; lng: number }>(
  items: T[],
  lat: number,
  lng: number,
  maxKm: number,
): (T & { distanceKm: number }) | null {
  let best: (T & { distanceKm: number }) | null = null;
  for (const item of items) {
    const distanceKm = haversineKm(lat, lng, item.lat, item.lng);
    if (distanceKm <= maxKm && (best == null || distanceKm < best.distanceKm)) {
      best = { ...item, distanceKm };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Client with token management + cache
// ---------------------------------------------------------------------------

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface MagmaClientOptions {
  fetchImpl?: FetchLike;
  accessToken?: string;
  appId?: string;
  secretKey?: string;
  now?: () => number;
  baseUrl?: string;
}

interface CacheEntry {
  value: unknown;
  fetchedAt: number;
  expiresAt: number;
}

export interface Fetched<T> {
  value: T;
  fetchedAt: number;
  isStale: boolean;
}

export class MagmaUnavailableError extends Error {}

/** Oldest fetch time across feeds; stale if any feed failed or served stale cache. */
function combineMeta(results: PromiseSettledResult<{ fetchedAt: number; isStale: boolean }>[], now: number) {
  let oldest = Number.POSITIVE_INFINITY;
  let isStale = false;
  for (const r of results) {
    if (r.status === 'rejected') {
      isStale = true;
      continue;
    }
    oldest = Math.min(oldest, r.value.fetchedAt);
    if (r.value.isStale) isStale = true;
  }
  return { oldest: Number.isFinite(oldest) ? oldest : now, isStale };
}

export type FeedName = 'volcano' | 'earthquake' | 'groundMovement' | 'myLocation';

export class MagmaClient {
  private readonly fetchImpl: FetchLike;
  private readonly now: () => number;
  private readonly baseUrl: string;
  private readonly appId: string;
  private readonly secretKey: string;

  private token: string | null;
  private tokenSource: 'env' | 'login_cache' | 'missing';
  private loginInFlight: Promise<string | null> | null = null;
  private nextLoginAllowedAt = 0;
  private apiBlockedUntil = 0;

  private readonly cache = new Map<string, CacheEntry>();
  private readonly inflight = new Map<string, Promise<unknown>>();
  readonly lastSync: Record<FeedName, string | null> = {
    volcano: null,
    earthquake: null,
    groundMovement: null,
    myLocation: null,
  };

  constructor(opts: MagmaClientOptions = {}) {
    this.fetchImpl = opts.fetchImpl ?? ((input, init) => fetch(input, init));
    this.now = opts.now ?? Date.now;
    this.baseUrl = opts.baseUrl ?? MAGMA_BASE_URL;
    this.appId = opts.appId ?? '';
    this.secretKey = opts.secretKey ?? '';
    this.token = opts.accessToken?.trim() || null;
    this.tokenSource = this.token ? 'env' : 'missing';
  }

  getTokenSource(): 'env' | 'login_cache' | 'missing' {
    return this.tokenSource;
  }

  private async timedFetch(url: string, init: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      return await this.fetchImpl(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  /** Single-flight login. Never more than one attempt per 65 minutes. */
  login(): Promise<string | null> {
    if (this.loginInFlight) return this.loginInFlight;
    if (!this.appId || !this.secretKey) return Promise.resolve(null);
    if (this.now() < this.nextLoginAllowedAt) return Promise.resolve(null);
    this.nextLoginAllowedAt = this.now() + LOGIN_COOLDOWN_MS;

    this.loginInFlight = (async () => {
      try {
        const qs = new URLSearchParams({ app_id: this.appId, secret_key: this.secretKey });
        const res = await this.timedFetch(`${this.baseUrl}/api/login/stakeholder?${qs.toString()}`, { method: 'POST' });
        if (res.status === 429) {
          const retry = Number(res.headers.get('retry-after'));
          if (Number.isFinite(retry) && retry > 0) {
            this.nextLoginAllowedAt = Math.max(this.nextLoginAllowedAt, this.now() + retry * 1000);
          }
          return null;
        }
        if (!res.ok) return null;
        const body = obj(await res.json());
        const token = typeof body?.token === 'string' ? body.token : null;
        if (token) {
          this.token = token;
          this.tokenSource = 'login_cache';
        }
        return token;
      } catch {
        // Never log credentials or the request URL (it contains them).
        return null;
      } finally {
        this.loginInFlight = null;
      }
    })();
    return this.loginInFlight;
  }

  private async getAuthed(path: string): Promise<unknown> {
    if (this.now() < this.apiBlockedUntil) throw new MagmaUnavailableError('rate_limited');
    let token = this.token ?? (await this.login());
    if (!token) throw new MagmaUnavailableError('no_token');

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await this.timedFetch(`${this.baseUrl}${path}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (res.status === 401 && attempt === 0) {
        this.token = null;
        this.tokenSource = 'missing';
        token = await this.login();
        if (!token) throw new MagmaUnavailableError('unauthorized');
        continue;
      }
      if (res.status === 429) {
        const retry = Number(res.headers.get('retry-after'));
        this.apiBlockedUntil = this.now() + (Number.isFinite(retry) && retry > 0 ? retry * 1000 : 60_000);
        throw new MagmaUnavailableError('rate_limited');
      }
      if (!res.ok) throw new MagmaUnavailableError(`http_${res.status}`);
      return res.json();
    }
    throw new MagmaUnavailableError('unauthorized');
  }

  private async getPublic(pathWithQuery: string): Promise<unknown> {
    const res = await this.timedFetch(`${this.baseUrl}${pathWithQuery}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new MagmaUnavailableError(`http_${res.status}`);
    return res.json();
  }

  /** TTL cache with request coalescing and stale-on-error fallback. */
  private async cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<Fetched<T>> {
    const hit = this.cache.get(key);
    const now = this.now();
    if (hit && hit.expiresAt > now) {
      return { value: hit.value as T, fetchedAt: hit.fetchedAt, isStale: false };
    }
    let pending = this.inflight.get(key) as Promise<T> | undefined;
    if (!pending) {
      pending = load();
      this.inflight.set(key, pending);
    }
    try {
      const value = await pending;
      const fetchedAt = this.now();
      this.cache.set(key, { value, fetchedAt, expiresAt: fetchedAt + ttlMs });
      return { value, fetchedAt, isStale: false };
    } catch (err) {
      if (hit) return { value: hit.value as T, fetchedAt: hit.fetchedAt, isStale: true };
      throw err;
    } finally {
      this.inflight.delete(key);
    }
  }

  private markSync(feed: FeedName, fetchedAt: number) {
    this.lastSync[feed] = new Date(fetchedAt).toISOString();
  }

  async getVolcanoes(): Promise<Fetched<VolcanoRecord[]>> {
    const list = await this.cached('volcano:list', TTL_STATIC_MS, () => this.getAuthed('/api/v2/volcano/list'));
    const vars = await this.cached('volcano:var', TTL_DYNAMIC_MS, () => this.getAuthed('/api/v2/volcano/var'));
    const fetchedAt = Math.min(list.fetchedAt, vars.fetchedAt);
    this.markSync('volcano', vars.fetchedAt);
    return { value: normaliseVolcanoes(list.value, vars.value), fetchedAt, isStale: list.isStale || vars.isStale };
  }

  async getEarthquakes(): Promise<Fetched<EarthquakeRecord[]>> {
    const r = await this.cached('earthquake', TTL_DYNAMIC_MS, () => this.getAuthed('/api/v2/earthquake-tsunami'));
    this.markSync('earthquake', r.fetchedAt);
    return { ...r, value: normaliseEarthquakes(r.value) };
  }

  async getGroundMovements(): Promise<Fetched<GroundMovementRecord[]>> {
    const r = await this.cached('ground', TTL_DYNAMIC_MS, () => this.getAuthed('/api/v2/ground-movement'));
    this.markSync('groundMovement', r.fetchedAt);
    return { ...r, value: normaliseGroundMovements(r.value) };
  }

  async getMyLocation(lat: number, lng: number) {
    const key = `myloc:${roundCoord(lat)},${roundCoord(lng)}`;
    const qs = new URLSearchParams({ lat: String(roundCoord(lat)), lng: String(roundCoord(lng)) });
    const r = await this.cached(key, TTL_STATIC_MS, () => this.getPublic(`/api/public/geohazard/my-location?${qs.toString()}`));
    this.markSync('myLocation', r.fetchedAt);
    return { ...r, value: normaliseMyLocation(r.value) };
  }

  private feedMeta(fetchedAt: number, isStale: boolean) {
    return {
      fetchedAtWib: formatWib(new Date(fetchedAt)),
      isStale,
      isOlderThan30m: this.now() - fetchedAt > STALE_AFTER_MS,
    };
  }

  /** Each feed fails independently so one MAGMA outage never blanks the whole screen. */
  async getSummary() {
    const [v, e, g] = await Promise.allSettled([this.getVolcanoes(), this.getEarthquakes(), this.getGroundMovements()]);
    const meta = combineMeta([v, e, g], this.now());
    return {
      volcanoes: v.status === 'fulfilled' ? v.value.value : [],
      earthquakes: e.status === 'fulfilled' ? e.value.value : [],
      groundMovements: g.status === 'fulfilled' ? g.value.value : [],
      failedFeeds: [
        v.status === 'rejected' ? 'volcano' : null,
        e.status === 'rejected' ? 'earthquake' : null,
        g.status === 'rejected' ? 'groundMovement' : null,
      ].filter((x): x is string => x != null),
      fetchedAt: new Date(meta.oldest).toISOString(),
      ...this.feedMeta(meta.oldest, meta.isStale),
    };
  }

  async getLocationSnapshot(lat: number, lng: number): Promise<OfficialHazardSnapshot> {
    const [loc, v, e, g] = await Promise.allSettled([
      this.getMyLocation(lat, lng),
      this.getVolcanoes(),
      this.getEarthquakes(),
      this.getGroundMovements(),
    ]);

    const nowIso = new Date(this.now()).toISOString();
    const myLocation: MyLocationFacts =
      loc.status === 'fulfilled'
        ? {
            fetchedAt: new Date(loc.value.fetchedAt).toISOString(),
            isStale: loc.value.isStale,
            failed: false,
            volcano: loc.value.value.volcano,
            groundMovement: loc.value.value.groundMovement,
            earthquake: loc.value.value.earthquake,
            tsunami: loc.value.value.tsunami,
          }
        : { fetchedAt: nowIso, isStale: true, failed: true, volcano: null, groundMovement: null, earthquake: null, tsunami: null };

    const nv = v.status === 'fulfilled' ? nearest(v.value.value, lat, lng, NEAR_VOLCANO_KM) : null;
    const ne = e.status === 'fulfilled' ? nearest(e.value.value, lat, lng, NEAR_EVENT_KM) : null;
    const ng = g.status === 'fulfilled' ? nearest(g.value.value, lat, lng, NEAR_EVENT_KM) : null;

    const nearestVolcano: NearestVolcano | null = nv
      ? { code: nv.code, name: nv.name, distanceKm: nv.distanceKm, statusLevel: nv.statusLevel, statusLabel: nv.statusLabel, recommendation: nv.recommendation, updatedAtWib: nv.updatedAtWib }
      : null;
    const nearestEarthquake: NearestEarthquake | null = ne
      ? { id: ne.id, title: ne.title, distanceKm: ne.distanceKm, magnitude: ne.magnitude, depthKm: ne.depthKm, intensity: ne.intensity, tsunamiPotential: ne.tsunamiPotential, recommendation: ne.recommendation, updatedAtWib: ne.updatedAtWib }
      : null;
    const nearestGroundMovement: NearestGroundMovement | null = ng
      ? { id: ng.id, title: ng.title, distanceKm: ng.distanceKm, vulnerability: ng.vulnerability, excerpt: ng.excerpt, recommendation: ng.recommendation, url: ng.url, updatedAtWib: ng.updatedAtWib }
      : null;

    const meta = combineMeta([loc, v, e, g], this.now());

    const failedFeeds: EventFeed[] = [];
    if (v.status === 'rejected') failedFeeds.push('volcano');
    if (e.status === 'rejected') failedFeeds.push('earthquake');
    if (g.status === 'rejected') failedFeeds.push('groundMovement');

    return {
      mode: 'live',
      failedFeeds,
      location: {
        lat,
        lng,
        provinsi: loc.status === 'fulfilled' ? loc.value.value.provinsi : null,
        kabKota: loc.status === 'fulfilled' ? loc.value.value.kabKota : null,
      },
      myLocation,
      nearestVolcano,
      nearestEarthquake,
      nearestGroundMovement,
      feedMeta: this.feedMeta(meta.oldest, meta.isStale),
    };
  }
}
