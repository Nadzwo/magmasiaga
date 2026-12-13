// SIGANA — local-only persistence. Family data lives ONLY in this browser's
// localStorage; it is never sent to the SIGANA server or to MAGMA.
import {
  CURRENT_SCHEMA_VERSION,
  emptyFamilyProfile,
  type FamilyProfile,
  type OfficialHazardSnapshot,
  type TriageQrPayload,
} from '../../../shared/preparedness';

export const HOUSEHOLD_KEY = 'sigana_household_v1';
export const POSKO_KEY = 'sigana_posko_v1';

export interface HomeLocation {
  lat: number;
  lng: number;
  label: string;
}

export interface HouseholdState {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  cardId: string;
  profile: FamilyProfile;
  home: HomeLocation | null;
  /** Last live MAGMA snapshot — powers Mode Darurat when offline. Never a simulation snapshot. */
  lastSnapshot: OfficialHazardSnapshot | null;
  checkedItemIds: string[];
}

export interface PoskoState {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  cards: TriageQrPayload[];
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function storage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // e.g. privacy mode
  }
}

export function newCardId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function clampCount(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 50 ? n : fallback;
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

/** Rebuilds a profile from untrusted JSON, falling back field-by-field. */
export function sanitizeProfile(raw: unknown): FamilyProfile {
  const base = emptyFamilyProfile();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    householdCount: Math.max(1, clampCount(r.householdCount, 1)),
    infants: clampCount(r.infants),
    toddlers: clampCount(r.toddlers),
    elderly: clampCount(r.elderly),
    pregnantOrNursing: clampCount(r.pregnantOrNursing),
    disabilities: clampCount(r.disabilities),
    routineMedsAndAllergies: str(r.routineMedsAndAllergies, 300),
    importantDocs: Array.isArray(r.importantDocs) ? r.importantDocs.filter((d): d is string => typeof d === 'string').map((d) => d.slice(0, 60)).slice(0, 20) : [],
    emergencyContact: str(r.emergencyContact, 60),
    meetingPoint: str(r.meetingPoint, 120),
    regionLabel: str(r.regionLabel, 60),
    includeMedicalInQr: r.includeMedicalInQr === true,
  };
}

function sanitizeHome(raw: unknown): HomeLocation | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const lat = Number(r.lat);
  const lng = Number(r.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -11.5 || lat > 6.5 || lng < 94.5 || lng > 141.5) return null;
  return { lat, lng, label: str(r.label, 120) };
}

function sanitizeSnapshot(raw: unknown): OfficialHazardSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<OfficialHazardSnapshot>;
  if (r.mode !== 'live' || !r.myLocation || !r.feedMeta || !r.location) return null;
  return r as OfficialHazardSnapshot;
}

export function defaultHousehold(): HouseholdState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    cardId: newCardId(),
    profile: emptyFamilyProfile(),
    home: null,
    lastSnapshot: null,
    checkedItemIds: [],
  };
}

export function loadHousehold(s: StorageLike | null = storage()): HouseholdState {
  const fallback = defaultHousehold();
  if (!s) return fallback;
  try {
    const raw = s.getItem(HOUSEHOLD_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) return fallback;
    const cardId = typeof parsed.cardId === 'string' && /^[0-9a-f]{12}$/.test(parsed.cardId) ? parsed.cardId : fallback.cardId;
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      cardId,
      profile: sanitizeProfile(parsed.profile),
      home: sanitizeHome(parsed.home),
      lastSnapshot: sanitizeSnapshot(parsed.lastSnapshot),
      checkedItemIds: Array.isArray(parsed.checkedItemIds) ? parsed.checkedItemIds.filter((x): x is string => typeof x === 'string').slice(0, 100) : [],
    };
  } catch {
    return fallback; // corrupted JSON — recover safely
  }
}

export function saveHousehold(state: HouseholdState, s: StorageLike | null = storage()): void {
  try {
    s?.setItem(HOUSEHOLD_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded / privacy mode: app keeps working in memory
  }
}

export function loadPosko(s: StorageLike | null = storage()): PoskoState {
  const empty: PoskoState = { schemaVersion: CURRENT_SCHEMA_VERSION, cards: [] };
  if (!s) return empty;
  try {
    const raw = s.getItem(POSKO_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<PoskoState>;
    if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION || !Array.isArray(parsed.cards)) return empty;
    return { schemaVersion: CURRENT_SCHEMA_VERSION, cards: parsed.cards.slice(0, 2000) };
  } catch {
    return empty;
  }
}

export function savePosko(state: PoskoState, s: StorageLike | null = storage()): void {
  try {
    s?.setItem(POSKO_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export type AddCardResult = { added: true; state: PoskoState } | { added: false; state: PoskoState; reason: 'duplicate' };

/** Adds a scanned card, refusing to double-count the same cardId. */
export function addPoskoCard(state: PoskoState, card: TriageQrPayload): AddCardResult {
  if (state.cards.some((c) => c.cardId === card.cardId)) {
    return { added: false, state, reason: 'duplicate' };
  }
  return { added: true, state: { ...state, cards: [...state.cards, card] } };
}

export function removePoskoCard(state: PoskoState, cardId: string): PoskoState {
  return { ...state, cards: state.cards.filter((c) => c.cardId !== cardId) };
}

export type CountKey = 'householdCount' | 'infants' | 'toddlers' | 'elderly' | 'pregnantOrNursing' | 'disabilities';

/** Age groups cannot overlap each other; pregnancy and disability can overlap with them. */
const AGE_GROUPS = ['infants', 'toddlers', 'elderly'] as const;

/**
 * Keeps head counts consistent: no group is larger than the household, and the
 * age groups together never exceed it. The edited field gives way first.
 */
export function setCount(profile: FamilyProfile, key: CountKey, value: number): FamilyProfile {
  const next = { ...profile, [key]: Math.min(50, Math.max(0, Math.trunc(value) || 0)) };
  next.householdCount = Math.max(1, next.householdCount);
  let room = next.householdCount;
  for (const age of [...AGE_GROUPS.filter((g) => g !== key), ...AGE_GROUPS.filter((g) => g === key)]) {
    next[age] = Math.min(next[age], room);
    room -= next[age];
  }
  next.pregnantOrNursing = Math.min(next.pregnantOrNursing, next.householdCount);
  next.disabilities = Math.min(next.disabilities, next.householdCount);
  return next;
}

export interface PoskoTotals {
  keluarga: number;
  jiwa: number;
  bayi: number;
  balita: number;
  lansia: number;
  hamilMenyusui: number;
  disabilitas: number;
  denganCatatanMedis: number;
}

export function poskoTotals(state: PoskoState): PoskoTotals {
  return state.cards.reduce<PoskoTotals>(
    (t, c) => ({
      keluarga: t.keluarga + 1,
      jiwa: t.jiwa + c.total,
      bayi: t.bayi + c.bayi,
      balita: t.balita + c.balita,
      lansia: t.lansia + c.lansia,
      hamilMenyusui: t.hamilMenyusui + c.hamilMenyusui,
      disabilitas: t.disabilitas + c.disabilitas,
      denganCatatanMedis: t.denganCatatanMedis + (c.medis && c.medis !== '-' ? 1 : 0),
    }),
    { keluarga: 0, jiwa: 0, bayi: 0, balita: 0, lansia: 0, hamilMenyusui: 0, disabilitas: 0, denganCatatanMedis: 0 },
  );
}
