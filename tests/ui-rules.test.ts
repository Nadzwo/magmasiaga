import { describe, it, expect } from 'vitest';
import {
  ACTION_GUIDES,
  REFERENCE_LOCATIONS,
  SIMULATION_SCENARIO,
  buildChecklist,
  buildSimulationSnapshot,
  emptyFamilyProfile,
  type OfficialHazardSnapshot,
} from '../shared/preparedness';
import { hazardRows } from '../client/src/hazardText';
import { removePoskoCard, setCount, type PoskoState } from '../client/src/store/localStore';
import { hazardQuery, isSnapshotOld, planHomeSelection, telHref } from '../client/src/rules';

const EM_DASH = '—';

function liveSnapshot(over: Partial<OfficialHazardSnapshot> = {}): OfficialHazardSnapshot {
  return { ...buildSimulationSnapshot(), mode: 'live', ...over };
}

describe('teks antarmuka', () => {
  it('tidak memakai em dash pada panduan, simulasi, dan baris fakta', () => {
    const sim = buildSimulationSnapshot();
    const rows = hazardRows({
      ...sim.myLocation,
      groundMovement: { unsur: 'A', wilayah: 'B', zona: 'C' },
      earthquake: { kelas: 'A', namobj: 'B' },
      tsunami: { unsur: 'A', wilayah: 'B', tahun: 2020 },
    });
    const emptyRows = hazardRows({ ...sim.myLocation, volcano: null });
    const failedRows = hazardRows({ ...sim.myLocation, volcano: null, failed: true });
    expect(JSON.stringify([ACTION_GUIDES, sim, SIMULATION_SCENARIO, rows, emptyRows, failedRows])).not.toContain(EM_DASH);
    expect(rows[3]?.value).toBe('A, B (2020)');
  });

  it('panduan 60 detik tidak pernah menyatakan keadaan sudah aman', () => {
    const steps = Object.values(ACTION_GUIDES).flatMap((g) => [...g.steps, g.officialNote]);
    expect(steps.join(' ')).not.toMatch(/\baman\b/i);
  });

  it('label lokasi contoh netral, tidak menyimpulkan bahaya', () => {
    for (const r of REFERENCE_LOCATIONS) {
      expect(r.label).toMatch(/^Contoh: /);
      expect(r.label).not.toMatch(/rawan|potensi/i);
    }
  });
});

describe('mode simulasi tidak boleh terbaca sebagai data resmi', () => {
  it('alasan barang tidak menyebut status resmi PVMBG', () => {
    const items = buildChecklist(buildSimulationSnapshot(), emptyFamilyProfile());
    const reason = items.find((i) => i.id === 'gn_siaga_awas')?.reasonTag ?? '';
    expect(reason).toMatch(/latihan/i);
    expect(reason).not.toContain('PVMBG');
  });

  it('baris fakta yang tidak disimulasikan diberi tahu apa adanya', () => {
    const rows = hazardRows(buildSimulationSnapshot().myLocation, true);
    expect(rows[1]?.value).toBe('Tidak disimulasikan');
  });
});

describe('koordinat yang dikirim ke server', () => {
  it('dibulatkan ke 3 desimal', () => {
    expect(hazardQuery({ lat: -0.379712345, lng: 100.473349999 })).toBe('lat=-0.380&lng=100.473');
  });
});

describe('ganti titik rumah tidak membuang data tersimpan', () => {
  const saved = liveSnapshot();
  it('offline dan ada data tersimpan: perubahan ditolak', () => {
    expect(planHomeSelection(saved, true)).toEqual({ applyNow: false, fetch: false });
  });
  it('online dan ada data tersimpan: diganti hanya setelah data baru tiba', () => {
    expect(planHomeSelection(saved, false)).toEqual({ applyNow: false, fetch: true });
  });
  it('belum ada data tersimpan: titik langsung dipasang', () => {
    expect(planHomeSelection(null, false)).toEqual({ applyNow: true, fetch: true });
    expect(planHomeSelection(null, true)).toEqual({ applyNow: true, fetch: false });
  });
});

describe('umur data tersimpan', () => {
  const now = 1_000_000_000;
  const minutes = (n: number) => n * 60_000;
  it('baru diterima: tidak usang', () => {
    expect(isSnapshotOld(liveSnapshot({ receivedAt: now - minutes(5) }), now)).toBe(false);
  });
  it('lebih dari 30 menit di perangkat: usang', () => {
    expect(isSnapshotOld(liveSnapshot({ receivedAt: now - minutes(31) }), now)).toBe(true);
  });
  it('tanpa catatan waktu terima: dianggap usang', () => {
    expect(isSnapshotOld(liveSnapshot(), now)).toBe(true);
  });
  it('server menandai usang: tetap usang', () => {
    const s = liveSnapshot({ receivedAt: now, feedMeta: { fetchedAtWib: '-', isStale: false, isOlderThan30m: true } });
    expect(isSnapshotOld(s, now)).toBe(true);
  });
});

describe('tautan telepon kontak darurat', () => {
  it('mengambil nomor dari teks bebas', () => {
    expect(telHref('Ibu Sari 0812-3456-7890')).toBe('tel:081234567890');
    expect(telHref('+62 812 3456 7890')).toBe('tel:+6281234567890');
  });
  it('tidak membuat tautan bila tidak ada nomor yang utuh', () => {
    expect(telHref('08xx (contoh)')).toBeNull();
    expect(telHref('Pak RT')).toBeNull();
    expect(telHref('')).toBeNull();
  });
});

describe('jumlah anggota keluarga', () => {
  it('kelompok rentan tidak bisa melebihi jumlah anggota', () => {
    const p = setCount({ ...emptyFamilyProfile(), householdCount: 2 }, 'disabilities', 5);
    expect(p.disabilities).toBe(2);
  });
  it('bayi, balita, dan lansia dijumlahkan tidak melebihi jumlah anggota', () => {
    const p = setCount({ ...emptyFamilyProfile(), householdCount: 3, infants: 1, toddlers: 1 }, 'elderly', 3);
    expect(p.elderly).toBe(1);
  });
  it('mengurangi jumlah anggota ikut merapikan kelompok rentan', () => {
    const p = setCount({ ...emptyFamilyProfile(), householdCount: 4, infants: 1, elderly: 2, disabilities: 3 }, 'householdCount', 2);
    expect(p).toMatchObject({ householdCount: 2, infants: 1, elderly: 1, disabilities: 2 });
  });
  it('jumlah anggota minimal 1 dan maksimal 50', () => {
    expect(setCount(emptyFamilyProfile(), 'householdCount', 0).householdCount).toBe(1);
    expect(setCount(emptyFamilyProfile(), 'householdCount', 99).householdCount).toBe(50);
  });
});

describe('hapus satu kartu di posko', () => {
  it('hanya menghapus kartu yang dipilih', () => {
    const card = { total: 1, bayi: 0, balita: 0, lansia: 0, hamilMenyusui: 0, disabilitas: 0, wilayah: '', kontak: '', medis: '-' };
    const state: PoskoState = { schemaVersion: 1, cards: [{ ...card, cardId: 'a' }, { ...card, cardId: 'b' }] };
    expect(removePoskoCard(state, 'a').cards.map((c) => c.cardId)).toEqual(['b']);
  });
});
