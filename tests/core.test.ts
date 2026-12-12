import { describe, it, expect } from 'vitest';
import {
  buildChecklist,
  buildSimulationSnapshot,
  emptyFamilyProfile,
  packTriageQr,
  parseTriageQr,
  type OfficialHazardSnapshot,
  type FamilyProfile,
  type HazardType,
} from '../shared/preparedness';

function emptySnapshot(overrides: Partial<OfficialHazardSnapshot['myLocation']> = {}): OfficialHazardSnapshot {
  const nowIso = new Date().toISOString();
  return {
    mode: 'live',
    location: { lat: -6.2, lng: 106.8, provinsi: null, kabKota: null },
    myLocation: {
      fetchedAt: nowIso,
      isStale: false,
      failed: false,
      volcano: null,
      groundMovement: null,
      earthquake: null,
      tsunami: null,
      ...overrides,
    },
    nearestVolcano: null,
    nearestEarthquake: null,
    nearestGroundMovement: null,
    feedMeta: { fetchedAtWib: nowIso, isStale: false, isOlderThan30m: false },
  };
}

const HAZARD_FLAGS: Array<Partial<OfficialHazardSnapshot['myLocation']>> = [
  { volcano: { namobj: 'Gunung Contoh', indga: 'Level II', remark: null } },
  { groundMovement: { unsur: 'ZKGT', wilayah: 'Contoh', zona: 'Tinggi' } },
  { earthquake: { kelas: 'Tinggi', namobj: 'Contoh' } },
  { tsunami: { unsur: 'Potensi', wilayah: 'Contoh', tahun: 2020 } },
];

const VULNERABLE_PROFILES: Array<Partial<FamilyProfile>> = [
  { infants: 1 },
  { toddlers: 1 },
  { elderly: 1 },
  { pregnantOrNursing: 1 },
  { disabilities: 1 },
  { routineMedsAndAllergies: 'Amlodipine 5mg' },
];

describe('buildChecklist — 4 bencana x 6 kelompok rentan', () => {
  for (const hazard of HAZARD_FLAGS) {
    for (const vulnerable of VULNERABLE_PROFILES) {
      const hazardName = Object.keys(hazard)[0];
      const vulnName = Object.keys(vulnerable)[0];
      it(`menghasilkan item untuk hazard=${hazardName} + kelompok=${vulnName}`, () => {
        const snapshot = emptySnapshot(hazard);
        const profile: FamilyProfile = { ...emptyFamilyProfile(), ...vulnerable };
        const items = buildChecklist(snapshot, profile);
        expect(items.length).toBeGreaterThan(0);
        // No duplicate ids.
        const ids = items.map((i) => i.id);
        expect(new Set(ids).size).toBe(ids.length);
      });
    }
  }

  it('selalu menyertakan 4 item dasar ambil_cepat tanpa data kelompok rentan', () => {
    const items = buildChecklist(emptySnapshot(), emptyFamilyProfile());
    const quick = items.filter((i) => i.tier === 'ambil_cepat');
    expect(quick.length).toBeGreaterThanOrEqual(3); // obat rutin opsional
    const base = items.filter((i) => i.tier === 'tas_siaga_72_jam');
    expect(base.length).toBeGreaterThanOrEqual(5); // dasar BNPB selalu ada
  });

  it('tidak pernah menyertakan kata "Aman" meskipun seluruh data null', () => {
    const items = buildChecklist(emptySnapshot(), emptyFamilyProfile());
    const text = items.map((i) => `${i.label} ${i.reasonTag}`).join(' ').toLowerCase();
    expect(text).not.toContain('aman');
  });
});

describe('Kode QR Kartu Darurat (SIG1)', () => {
  it('menghasilkan kode <= 250 karakter dan dapat dibaca kembali', () => {
    const profile: FamilyProfile = {
      ...emptyFamilyProfile(),
      householdCount: 4,
      infants: 1,
      elderly: 1,
      regionLabel: 'Kec. Contoh, Kab. Contoh',
      emergencyContact: '0812-xxxx-xxxx',
      includeMedicalInQr: true,
      routineMedsAndAllergies: 'Amlodipine 5mg, alergi udang',
    };
    const qr = packTriageQr(profile, 'card-001');
    expect(qr.length).toBeLessThanOrEqual(250);
    expect(qr.startsWith('SIG1|')).toBe(true);

    const parsed = parseTriageQr(qr);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.payload.cardId).toBe('card-001');
      expect(parsed.payload.total).toBe(4);
      expect(parsed.payload.medis).toContain('Amlodipine');
    }
  });

  it('mengosongkan kolom medis saat sakelar privasi dimatikan', () => {
    const profile: FamilyProfile = {
      ...emptyFamilyProfile(),
      includeMedicalInQr: false,
      routineMedsAndAllergies: 'Rahasia medis',
    };
    const qr = packTriageQr(profile, 'card-002');
    const parsed = parseTriageQr(qr);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.payload.medis).toBe('-');
      expect(qr).not.toContain('Rahasia medis');
    }
  });

  it('membersihkan karakter pemisah "|" dan baris baru dari input pengguna', () => {
    const profile: FamilyProfile = {
      ...emptyFamilyProfile(),
      regionLabel: 'Kec. A|B\nC',
    };
    const qr = packTriageQr(profile, 'card-003');
    const parts = qr.split('|');
    expect(parts.length).toBe(11);
  });

  it('menolak kode QR palsu (prefix salah)', () => {
    const result = parseTriageQr('SIG2|a|1|0|0|0|0|0|x|y|-');
    expect(result.ok).toBe(false);
  });

  it('menolak kode QR dengan angka negatif atau di luar jangkauan', () => {
    const result = parseTriageQr('SIG1|card|-1|0|0|0|0|0|x|y|-');
    expect(result.ok).toBe(false);
  });

  it('menolak kode QR dengan jumlah kolom salah', () => {
    const result = parseTriageQr('SIG1|card|1|0|0|0|0|0|x|y');
    expect(result.ok).toBe(false);
  });
});

describe('Mode Simulasi Latihan', () => {
  it('selalu bertanda fiktif dan tidak memakai nama gunung nyata', () => {
    const snapshot = buildSimulationSnapshot();
    expect(snapshot.mode).toBe('simulation');
    expect(snapshot.nearestVolcano?.name).toContain('Simulasi');
    expect(snapshot.nearestVolcano?.name).toContain('Fiktif');
  });
});
