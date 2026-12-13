// SIGANA — Shared data contracts, Tas Siaga rule engine, and QR codec.
// Used by both server (./server) and client (./client) — do not import
// anything Node-only or DOM-only here so this file stays isomorphic.

export const CURRENT_SCHEMA_VERSION = 1 as const;

// ---------------------------------------------------------------------------
// 1. Official hazard data contract (fed by the MAGMA proxy, see server/magma.ts)
// ---------------------------------------------------------------------------

export type HazardMode = 'live' | 'simulation';

export interface VolcanoFact {
  namobj: string;
  // KRB (Kawasan Rawan Bencana) zone index 1-3 from my-location.
  // NOT the volcano activity level (Level I-IV) — never display it as one.
  indga: string;
  remark: string | null;
}

export interface GroundMovementFact {
  unsur: string;
  wilayah: string;
  zona: string;
}

export interface EarthquakeFact {
  kelas: string;
  namobj: string;
}

export interface TsunamiFact {
  unsur: string;
  wilayah: string;
  tahun: number;
}

export interface MyLocationFacts {
  fetchedAt: string; // ISO timestamp
  isStale: boolean;
  failed: boolean;
  volcano: VolcanoFact | null;
  groundMovement: GroundMovementFact | null;
  earthquake: EarthquakeFact | null;
  tsunami: TsunamiFact | null;
}

export type StatusLevel = 1 | 2 | 3 | 4; // Level I..IV

export interface NearestVolcano {
  code: string;
  name: string;
  distanceKm: number;
  statusLevel: StatusLevel;
  statusLabel: string;
  recommendation: string;
  updatedAtWib: string;
}

export interface NearestEarthquake {
  id: string;
  title: string;
  distanceKm: number;
  magnitude: number;
  depthKm: number;
  intensity: string | null;
  tsunamiPotential: boolean;
  recommendation: string;
  updatedAtWib: string;
}

export interface NearestGroundMovement {
  id: string;
  title: string;
  distanceKm: number;
  vulnerability: string;
  excerpt: string;
  recommendation: string;
  url: string | null;
  updatedAtWib: string;
}

export interface FeedMeta {
  fetchedAtWib: string;
  isStale: boolean;
  isOlderThan30m: boolean;
}

export type EventFeed = 'volcano' | 'earthquake' | 'groundMovement';

export interface OfficialHazardSnapshot {
  mode: HazardMode;
  /**
   * Feeds that could not be fetched (no token, MAGMA down, timeout). A null
   * nearest* value only means "nothing nearby" when its feed is NOT listed
   * here — otherwise the UI must say the check failed, never imply safety.
   * Optional so snapshots saved by older builds still load.
   */
  failedFeeds?: EventFeed[];
  location: {
    lat: number;
    lng: number;
    provinsi: string | null;
    kabKota: string | null;
  };
  myLocation: MyLocationFacts;
  nearestVolcano: NearestVolcano | null;
  nearestEarthquake: NearestEarthquake | null;
  nearestGroundMovement: NearestGroundMovement | null;
  feedMeta: FeedMeta;
  /** Set by the client when the response arrives; ages saved data on the device. */
  receivedAt?: number;
}

// ---------------------------------------------------------------------------
// 2. Family profile (stored 100% client-side in localStorage)
// ---------------------------------------------------------------------------

export interface FamilyProfile {
  schemaVersion: typeof CURRENT_SCHEMA_VERSION;
  householdCount: number;
  infants: number;
  toddlers: number;
  elderly: number;
  pregnantOrNursing: number;
  disabilities: number;
  routineMedsAndAllergies: string;
  importantDocs: string[];
  emergencyContact: string;
  meetingPoint: string;
  regionLabel: string;
  includeMedicalInQr: boolean;
}

export function emptyFamilyProfile(): FamilyProfile {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    householdCount: 1,
    infants: 0,
    toddlers: 0,
    elderly: 0,
    pregnantOrNursing: 0,
    disabilities: 0,
    routineMedsAndAllergies: '',
    importantDocs: [],
    emergencyContact: '',
    meetingPoint: '',
    regionLabel: '',
    includeMedicalInQr: false,
  };
}

// ---------------------------------------------------------------------------
// 3. Tas Siaga checklist & 60-second action guides
// ---------------------------------------------------------------------------

export type HazardType = 'gempa' | 'tsunami' | 'gunung_api' | 'longsor';
export type ChecklistTier = 'ambil_cepat' | 'tas_siaga_72_jam';

export interface ChecklistItem {
  id: string;
  tier: ChecklistTier;
  label: string;
  reasonTag: string;
}

export interface ActionGuide60s {
  hazardType: HazardType;
  title: string;
  steps: string[];
  officialNote: string;
}

export const ACTION_GUIDES: Record<HazardType, ActionGuide60s> = {
  gempa: {
    hazardType: 'gempa',
    title: 'Gempa Bumi: Aksi 60 Detik',
    steps: [
      'Lindungi kepala dan leher. Berlindung di bawah meja kokoh, jauhi kaca dan benda yang bisa jatuh.',
      'Tunggu guncangan benar-benar berhenti sebelum bergerak.',
      'Saat guncangan berhenti, keluar membawa Tas Siaga menuju titik kumpul keluarga.',
    ],
    officialNote: 'Ikuti arahan resmi BPBD atau Pemda setempat setelah guncangan berhenti.',
  },
  tsunami: {
    hazardType: 'tsunami',
    title: 'Potensi Tsunami: Aksi 60 Detik',
    steps: [
      'Jika merasakan gempa kuat atau lama di pesisir, jangan menunggu sirene atau pengumuman.',
      'Segera ke tempat yang lebih tinggi atau menjauh dari pantai.',
      'Bawa Tas Siaga ringan bila sempat, tapi utamakan kecepatan.',
    ],
    officialNote: 'Sumber: MAGMA Indonesia, PVMBG. Ikuti arahan evakuasi resmi BPBD atau Pemda.',
  },
  gunung_api: {
    hazardType: 'gunung_api',
    title: 'Gunung Api: Aksi 60 Detik',
    steps: [
      'Pakai masker dan kacamata pelindung dari abu vulkanik.',
      'Tutup pintu, jendela, dan ventilasi rumah dari abu.',
      'Pantau status resmi PVMBG dan ikuti perintah evakuasi BPBD atau Pemda.',
    ],
    officialNote: 'Status dan rekomendasi resmi mengikuti data MAGMA Indonesia, PVMBG, bukan prediksi aplikasi ini.',
  },
  longsor: {
    hazardType: 'longsor',
    title: 'Longsor (Gerakan Tanah): Aksi 60 Detik',
    steps: [
      'Saat hujan lebat, segera menjauh dari lereng curam dan aliran sungai.',
      'Waspadai retakan tanah baru, air keruh, atau gemuruh dari arah bukit.',
      'Pindah ke tempat yang datar dan stabil, jauh dari tebing.',
    ],
    officialNote: 'Sumber: MAGMA Indonesia, PVMBG. Ini bukan prediksi lokasi atau waktu longsor.',
  },
};

function pushUnique(list: ChecklistItem[], item: ChecklistItem) {
  if (!list.some((existing) => existing.id === item.id)) list.push(item);
}

/**
 * Deterministic Tas Siaga rule engine. Pure function of (snapshot, profile) —
 * never invents hazard facts; only reacts to what the MAGMA snapshot and the
 * user's own household profile already state.
 */
export function buildChecklist(
  snapshot: OfficialHazardSnapshot,
  profile: FamilyProfile,
): ChecklistItem[] {
  const items: ChecklistItem[] = [];

  // --- Tier: ambil_cepat (4 priority items, <60s grab list) ---
  if (profile.routineMedsAndAllergies.trim().length > 0) {
    pushUnique(items, {
      id: 'ambil_obat_rutin',
      tier: 'ambil_cepat',
      label: 'Catatan & persediaan obat rutin pribadi',
      reasonTag: 'Diisi di profil keluarga (obat rutin/alergi)',
    });
  }
  pushUnique(items, {
    id: 'ambil_dokumen',
    tier: 'ambil_cepat',
    label: 'Map kedap air berisi dokumen penting (KTP, KK, akta, ijazah)',
    reasonTag: 'Dasar kesiapsiagaan BNPB',
  });
  pushUnique(items, {
    id: 'ambil_air',
    tier: 'ambil_cepat',
    label: 'Air minum darurat',
    reasonTag: 'Dasar kesiapsiagaan BNPB',
  });
  pushUnique(items, {
    id: 'ambil_senter_peluit',
    tier: 'ambil_cepat',
    label: 'Senter & peluit',
    reasonTag: 'Dasar kesiapsiagaan BNPB',
  });

  // --- Tier: tas_siaga_72_jam — BNPB base (always present) ---
  pushUnique(items, { id: 'dasar_makanan', tier: 'tas_siaga_72_jam', label: 'Makanan tahan lama untuk 3 hari', reasonTag: 'Dasar BNPB 3x24 jam' });
  pushUnique(items, { id: 'dasar_p3k', tier: 'tas_siaga_72_jam', label: 'P3K standar', reasonTag: 'Dasar BNPB 3x24 jam' });
  pushUnique(items, { id: 'dasar_uang', tier: 'tas_siaga_72_jam', label: 'Uang tunai secukupnya', reasonTag: 'Dasar BNPB 3x24 jam' });
  pushUnique(items, { id: 'dasar_pakaian', tier: 'tas_siaga_72_jam', label: 'Pakaian ganti & jas hujan', reasonTag: 'Dasar BNPB 3x24 jam' });
  pushUnique(items, { id: 'dasar_powerbank', tier: 'tas_siaga_72_jam', label: 'Power bank', reasonTag: 'Dasar BNPB 3x24 jam' });

  const hasVolcanoNearby =
    snapshot.myLocation.volcano != null ||
    (snapshot.nearestVolcano != null && snapshot.nearestVolcano.distanceKm <= 30);
  const hasGroundMovementNearby =
    snapshot.myLocation.groundMovement != null ||
    (snapshot.nearestGroundMovement != null && snapshot.nearestGroundMovement.distanceKm <= 150);
  const hasEarthquakeNearby =
    snapshot.myLocation.earthquake != null ||
    (snapshot.nearestEarthquake != null && snapshot.nearestEarthquake.distanceKm <= 150);
  const hasTsunamiNearby =
    snapshot.myLocation.tsunami != null ||
    snapshot.nearestEarthquake?.tsunamiPotential === true;

  if (hasVolcanoNearby) {
    pushUnique(items, { id: 'gn_masker', tier: 'tas_siaga_72_jam', label: 'Masker N95/partikulat', reasonTag: 'Rawan gunung api di sekitar lokasi rumah' });
    pushUnique(items, { id: 'gn_kacamata', tier: 'tas_siaga_72_jam', label: 'Kacamata pelindung debu', reasonTag: 'Rawan gunung api di sekitar lokasi rumah' });
    pushUnique(items, { id: 'gn_wadah_air', tier: 'tas_siaga_72_jam', label: 'Penutup wadah air bersih', reasonTag: 'Rawan gunung api di sekitar lokasi rumah' });
    if (snapshot.nearestVolcano != null && snapshot.nearestVolcano.statusLevel >= 3) {
      pushUnique(items, {
        id: 'gn_siaga_awas',
        tier: 'tas_siaga_72_jam',
        label: 'Siapkan diri mengungsi, tunggu arahan resmi Pemda/BPBD',
        reasonTag:
          snapshot.mode === 'simulation'
            ? `Latihan (data fiktif): ${snapshot.nearestVolcano.statusLabel}`
            : `Status resmi PVMBG: ${snapshot.nearestVolcano.statusLabel} (Permen ESDM 15/2011)`,
      });
    }
  }

  if (hasGroundMovementNearby) {
    pushUnique(items, { id: 'ls_sepatu', tier: 'tas_siaga_72_jam', label: 'Sepatu dengan alas kuat', reasonTag: 'Rawan gerakan tanah di sekitar lokasi rumah' });
    pushUnique(items, { id: 'ls_senter_kepala', tier: 'tas_siaga_72_jam', label: 'Senter kepala (headlamp)', reasonTag: 'Rawan gerakan tanah di sekitar lokasi rumah' });
    pushUnique(items, { id: 'ls_kantong_elektronik', tier: 'tas_siaga_72_jam', label: 'Kantong pelindung air untuk elektronik', reasonTag: 'Rawan gerakan tanah di sekitar lokasi rumah' });
  }

  if (hasEarthquakeNearby) {
    pushUnique(items, { id: 'gp_peluit', tier: 'tas_siaga_72_jam', label: 'Peluit darurat', reasonTag: 'Rawan gempa bumi di sekitar lokasi rumah' });
    pushUnique(items, { id: 'gp_sarung_tangan', tier: 'tas_siaga_72_jam', label: 'Sarung tangan kerja', reasonTag: 'Rawan gempa bumi di sekitar lokasi rumah' });
    pushUnique(items, { id: 'gp_alas_kaki', tier: 'tas_siaga_72_jam', label: 'Alas kaki di samping tempat tidur', reasonTag: 'Rawan gempa bumi di sekitar lokasi rumah' });
  }

  if (hasTsunamiNearby) {
    pushUnique(items, {
      id: 'ts_tas_ringan',
      tier: 'tas_siaga_72_jam',
      label: 'Tas jinjing ringan, siap dibawa lari ke tempat tinggi',
      reasonTag: 'Potensi tsunami di sekitar lokasi rumah',
    });
  }

  // --- Vulnerable-group modifiers ---
  if (profile.infants > 0) {
    pushUnique(items, { id: 'bayi_popok', tier: 'tas_siaga_72_jam', label: 'Popok, pakaian hangat, selimut & kebutuhan makan bayi', reasonTag: `${profile.infants} bayi dalam keluarga` });
  }
  if (profile.toddlers > 0) {
    pushUnique(items, { id: 'balita_makanan', tier: 'tas_siaga_72_jam', label: 'Makanan balita & mainan penenang', reasonTag: `${profile.toddlers} balita dalam keluarga` });
  }
  if (profile.elderly > 0) {
    pushUnique(items, { id: 'lansia_bantu', tier: 'tas_siaga_72_jam', label: 'Selimut ekstra, alat bantu jalan/kacamata, pengingat obat kronis', reasonTag: `${profile.elderly} lansia dalam keluarga` });
  }
  if (profile.pregnantOrNursing > 0) {
    pushUnique(items, { id: 'ibu_kia', tier: 'tas_siaga_72_jam', label: 'Buku KIA, kain gendong, nutrisi ibu', reasonTag: 'Ada ibu hamil/menyusui dalam keluarga' });
  }
  if (profile.disabilities > 0) {
    pushUnique(items, { id: 'disabilitas_catatan', tier: 'tas_siaga_72_jam', label: 'Catatan alat bantu khusus & pendamping evakuasi', reasonTag: 'Ada penyandang disabilitas dalam keluarga' });
  }
  if (profile.routineMedsAndAllergies.trim().length > 0) {
    pushUnique(items, {
      id: 'obat_rutin_72jam',
      tier: 'tas_siaga_72_jam',
      label: 'Daftar obat rutin 3–7 hari & kartu alergi',
      reasonTag: 'Diisi di profil keluarga (obat rutin/alergi)',
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 4. QR codec — SIG1|<cardId>|<total>|<bayi>|<balita>|<lansia>|<hamilMenyusui>
//    |<disabilitas>|<wilayahMax25>|<kontakMax25>|<medisMax80>   (<= 250 chars)
// ---------------------------------------------------------------------------

export interface TriageQrPayload {
  cardId: string;
  total: number;
  bayi: number;
  balita: number;
  lansia: number;
  hamilMenyusui: number;
  disabilitas: number;
  wilayah: string;
  kontak: string;
  medis: string; // '-' when privacy switch is off
}

const QR_PREFIX = 'SIG1';
const QR_MAX_LEN = 250;

function sanitizeField(value: string, maxLen: number): string {
  // Strip the delimiter character and newlines so the pipe-delimited format
  // can never be corrupted by user-entered text.
  return value.replace(/[|\r\n]/g, ' ').trim().slice(0, maxLen);
}

export function packTriageQr(profile: FamilyProfile, cardId: string): string {
  const medis = profile.includeMedicalInQr
    ? sanitizeField(profile.routineMedsAndAllergies, 80) || '-'
    : '-';
  const fields = [
    QR_PREFIX,
    sanitizeField(cardId, 32),
    String(profile.householdCount),
    String(profile.infants),
    String(profile.toddlers),
    String(profile.elderly),
    String(profile.pregnantOrNursing),
    String(profile.disabilities),
    sanitizeField(profile.regionLabel, 25),
    sanitizeField(profile.emergencyContact, 25),
    medis,
  ];
  const packed = fields.join('|');
  if (packed.length > QR_MAX_LEN) {
    throw new Error('Kode Kartu Darurat melebihi 250 karakter.');
  }
  return packed;
}

export type ParseQrResult =
  | { ok: true; payload: TriageQrPayload }
  | { ok: false; error: string };

function parseCount(raw: string | undefined): number | null {
  if (raw == null) return null;
  if (!/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 50) return null;
  return n;
}

export function parseTriageQr(text: string): ParseQrResult {
  if (typeof text !== 'string' || text.length === 0 || text.length > QR_MAX_LEN) {
    return { ok: false, error: 'Kode tidak valid atau terlalu panjang.' };
  }
  const parts = text.trim().split('|');
  if (parts.length !== 11 || parts[0] !== QR_PREFIX) {
    return { ok: false, error: 'Format kode bukan Kartu Darurat Keluarga SIGANA (SIG1).' };
  }
  const [, cardIdRaw, totalRaw, bayiRaw, balitaRaw, lansiaRaw, hamilRaw, disabilitasRaw, wilayahRaw, kontakRaw, medisRaw] = parts;
  const cardId = sanitizeField(cardIdRaw ?? '', 32);
  if (cardId.length === 0) return { ok: false, error: 'Kartu tidak memiliki ID yang valid.' };

  const total = parseCount(totalRaw);
  const bayi = parseCount(bayiRaw);
  const balita = parseCount(balitaRaw);
  const lansia = parseCount(lansiaRaw);
  const hamilMenyusui = parseCount(hamilRaw);
  const disabilitas = parseCount(disabilitasRaw);
  if (
    total == null || bayi == null || balita == null ||
    lansia == null || hamilMenyusui == null || disabilitas == null
  ) {
    return { ok: false, error: 'Angka pada kode tidak valid (harus 0-50).' };
  }

  return {
    ok: true,
    payload: {
      cardId,
      total,
      bayi,
      balita,
      lansia,
      hamilMenyusui,
      disabilitas,
      wilayah: sanitizeField(wilayahRaw ?? '', 25),
      kontak: sanitizeField(kontakRaw ?? '', 25),
      medis: sanitizeField(medisRaw ?? '-', 80),
    },
  };
}

// ---------------------------------------------------------------------------
// 5. Reference locations: 3 real example points + 1 fictional drill scenario
// ---------------------------------------------------------------------------

export interface ReferenceLocation {
  id: string;
  label: string;
  hazardHint: HazardType;
  lat: number;
  lng: number;
}

/** Real reference points for the map's "contoh lokasi" quick-pick. */
export const REFERENCE_LOCATIONS: ReferenceLocation[] = [
  { id: 'gunung-marapi', label: 'Contoh: Sekitar Gunung Marapi, Sumatra Barat', hazardHint: 'gunung_api', lat: -0.3797, lng: 100.4733 },
  { id: 'zona-longsor-banjarnegara', label: 'Contoh: Banjarnegara, Jawa Tengah', hazardHint: 'longsor', lat: -7.3914, lng: 109.6911 },
  { id: 'pesisir-padang', label: 'Contoh: Pesisir Kota Padang, Sumatra Barat', hazardHint: 'tsunami', lat: -0.9471, lng: 100.4172 },
];

/** Fictional-only drill scenario. Never a real place/volcano name. */
export const SIMULATION_SCENARIO = {
  id: 'simulasi-gunung-contoh',
  label: 'Gunung Contoh (Simulasi Latihan, Fiktif)',
  bannerText: 'SIMULASI LATIHAN: BUKAN KONDISI NYATA (DATA FIKTIF)',
  hazardHint: 'gunung_api' as HazardType,
};

export function buildSimulationSnapshot(): OfficialHazardSnapshot {
  const nowIso = new Date().toISOString();
  return {
    mode: 'simulation',
    location: { lat: -7.0, lng: 110.0, provinsi: 'Simulasi', kabKota: 'Simulasi' },
    myLocation: {
      fetchedAt: nowIso,
      isStale: false,
      failed: false,
      volcano: { namobj: SIMULATION_SCENARIO.label, indga: '2', remark: 'Data latihan, bukan data resmi.' },
      groundMovement: null,
      earthquake: null,
      tsunami: null,
    },
    nearestVolcano: {
      code: 'SIM-000',
      name: SIMULATION_SCENARIO.label,
      distanceKm: 5,
      statusLevel: 3,
      statusLabel: 'Level III (Siaga), simulasi',
      recommendation: 'Latihan: ikuti aksi 60 detik dan siapkan Tas Siaga. Ini bukan status PVMBG yang sesungguhnya.',
      updatedAtWib: nowIso,
    },
    nearestEarthquake: null,
    nearestGroundMovement: null,
    feedMeta: { fetchedAtWib: nowIso, isStale: false, isOlderThan30m: false },
  };
}
