import { describe, it, expect } from 'vitest';
import { emptyFamilyProfile, packTriageQr, parseTriageQr } from '../shared/preparedness';
import {
  HOUSEHOLD_KEY,
  addPoskoCard,
  defaultHousehold,
  loadHousehold,
  loadPosko,
  poskoTotals,
  saveHousehold,
  type PoskoState,
} from '../client/src/store/localStore';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('penyimpanan lokal keluarga', () => {
  it('menyimpan dan memuat ulang profil', () => {
    const s = memoryStorage();
    const h = { ...defaultHousehold(), profile: { ...emptyFamilyProfile(), elderly: 2 } };
    saveHousehold(h, s);
    const loaded = loadHousehold(s);
    expect(loaded.profile.elderly).toBe(2);
    expect(loaded.cardId).toBe(h.cardId);
  });

  it('pulih dengan aman dari JSON rusak', () => {
    const s = memoryStorage({ [HOUSEHOLD_KEY]: '{rusak' });
    const loaded = loadHousehold(s);
    expect(loaded.profile.householdCount).toBe(1);
  });

  it('mengabaikan versi skema yang berbeda', () => {
    const s = memoryStorage({ [HOUSEHOLD_KEY]: JSON.stringify({ schemaVersion: 99, profile: { elderly: 5 } }) });
    expect(loadHousehold(s).profile.elderly).toBe(0);
  });

  it('membersihkan nilai di luar jangkauan & koordinat di luar Indonesia', () => {
    const s = memoryStorage({
      [HOUSEHOLD_KEY]: JSON.stringify({ schemaVersion: 1, cardId: 'abcdefabcdef', profile: { infants: -3, elderly: 999, householdCount: 0 }, home: { lat: 40, lng: 2 } }),
    });
    const h = loadHousehold(s);
    expect(h.profile.infants).toBe(0);
    expect(h.profile.elderly).toBe(0);
    expect(h.profile.householdCount).toBe(1);
    expect(h.home).toBeNull();
  });

  it('tidak pernah menyimpan snapshot simulasi sebagai data tersimpan', () => {
    const s = memoryStorage({
      [HOUSEHOLD_KEY]: JSON.stringify({ schemaVersion: 1, lastSnapshot: { mode: 'simulation', myLocation: {}, feedMeta: {}, location: {} } }),
    });
    expect(loadHousehold(s).lastSnapshot).toBeNull();
  });
});

describe('rekap posko', () => {
  const card = (id: string, total: number, lansia = 0) => {
    const r = parseTriageQr(packTriageQr({ ...emptyFamilyProfile(), householdCount: total, elderly: lansia }, id));
    if (!r.ok) throw new Error('fixture');
    return r.payload;
  };

  it('mencegah hitung ganda kartu yang sama', () => {
    let state: PoskoState = { schemaVersion: 1, cards: [] };
    const a = addPoskoCard(state, card('aaa', 4, 1));
    expect(a.added).toBe(true);
    state = a.state;
    const dup = addPoskoCard(state, card('aaa', 4, 1));
    expect(dup.added).toBe(false);
    state = addPoskoCard(state, card('bbb', 3)).state;
    const t = poskoTotals(state);
    expect(t.keluarga).toBe(2);
    expect(t.jiwa).toBe(7);
    expect(t.lansia).toBe(1);
  });

  it('memuat rekap kosong bila penyimpanan tidak tersedia', () => {
    expect(loadPosko(null).cards).toEqual([]);
  });
});
