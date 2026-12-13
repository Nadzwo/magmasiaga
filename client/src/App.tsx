import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildSimulationSnapshot, type FamilyProfile, type OfficialHazardSnapshot } from '../../shared/preparedness';
import { loadHousehold, saveHousehold, type HomeLocation, type HouseholdState } from './store/localStore';
import { MapAndSetup } from './components/MapAndSetup';
import { PreparednessTab } from './components/PreparednessTab';
import { EmergencyOverlay } from './components/EmergencyOverlay';
import { PoskoPage } from './components/PoskoPage';
import { BottomNav, Hero, VolcanoStatus, type Tab } from './components/Chrome';

function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  }, []);
  return [path, navigate] as const;
}

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

export function App() {
  const [path, navigate] = usePath();
  const online = useOnline();
  const [household, setHousehold] = useState<HouseholdState>(() => loadHousehold());
  const [tab, setTab] = useState<Tab>('peta');
  const [emergency, setEmergency] = useState(false);
  const [simulation, setSimulation] = useState(false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offline = !online || simulatedOffline;

  useEffect(() => saveHousehold(household), [household]);

  const simSnapshot = useMemo(() => (simulation ? buildSimulationSnapshot() : null), [simulation]);
  // Simulation never overwrites the family's real saved snapshot.
  const snapshot: OfficialHazardSnapshot | null = simSnapshot ?? household.lastSnapshot;

  const fetchSnapshot = useCallback(
    async (home: HomeLocation) => {
      if (offline) {
        setError('Sedang tanpa internet — memakai data tersimpan terakhir (jika ada).');
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({ lat: home.lat.toFixed(5), lng: home.lng.toFixed(5) });
        const res = await fetch(`/api/hazards/location?${qs.toString()}`);
        const body = (await res.json().catch(() => null)) as OfficialHazardSnapshot | { error?: string } | null;
        if (!res.ok || !body || !('mode' in body)) {
          setError((body && 'error' in body && body.error) || 'Gagal mengambil data MAGMA. Coba lagi.');
          return;
        }
        setHousehold((h) => ({ ...h, lastSnapshot: body }));
      } catch {
        setError('Tidak bisa terhubung ke server. Data tersimpan terakhir tetap dipakai.');
      } finally {
        setLoading(false);
      }
    },
    [offline],
  );

  const selectHome = (home: HomeLocation) => {
    setHousehold((h) => ({ ...h, home, lastSnapshot: null }));
    void fetchSnapshot(home);
  };

  const updateProfile = (profile: FamilyProfile) => setHousehold((h) => ({ ...h, profile }));
  const toggleItem = (id: string) =>
    setHousehold((h) => ({
      ...h,
      checkedItemIds: h.checkedItemIds.includes(id) ? h.checkedItemIds.filter((x) => x !== id) : [...h.checkedItemIds, id],
    }));

  if (path.startsWith('/posko')) {
    return <PoskoPage onBack={() => navigate('/')} />;
  }

  return (
    <main className="app">
      <Hero tagline="Siaga bencana untuk keluargamu">
        {household.home && <p className="hero__home">Rumah: {household.home.label}</p>}
      </Hero>

      {tab === 'peta' && snapshot && <VolcanoStatus snapshot={snapshot} offline={offline} />}

      {tab === 'peta' && (
        <MapAndSetup
          home={household.home}
          snapshot={snapshot}
          loading={loading}
          error={error}
          offline={offline}
          onSelectHome={selectHome}
          onRefresh={() => household.home && void fetchSnapshot(household.home)}
        />
      )}
      {(tab === 'siaga' || tab === 'kartu') && (
        <PreparednessTab
          view={tab}
          profile={household.profile}
          cardId={household.cardId}
          snapshot={snapshot}
          checkedIds={household.checkedItemIds}
          onProfileChange={updateProfile}
          onToggleItem={toggleItem}
        />
      )}

      <section className="drill no-print" aria-label="Latihan & uji">
        <h3>Latihan keluarga & uji</h3>
        <label className="switch">
          <input type="checkbox" checked={simulation} onChange={(e) => setSimulation(e.target.checked)} />
          Mode Simulasi Latihan (data fiktif: Gunung Contoh)
        </label>
        <label className="switch">
          <input type="checkbox" checked={simulatedOffline} onChange={(e) => setSimulatedOffline(e.target.checked)} />
          Uji Mode Tanpa Internet
        </label>
      </section>

      <footer className="footer">
        Sumber data kebencanaan: MAGMA Indonesia, PVMBG. SIGANA bukan kanal peringatan resmi PVMBG. Peta dasar © kontributor OpenStreetMap.
      </footer>

      <BottomNav
        tab={tab}
        onTab={(t) => {
          setTab(t);
          window.scrollTo(0, 0);
        }}
        onEmergency={() => setEmergency(true)}
        onPosko={() => navigate('/posko')}
      />

      {emergency && <EmergencyOverlay snapshot={snapshot} profile={household.profile} cardId={household.cardId} offline={offline} onClose={() => setEmergency(false)} />}
    </main>
  );
}
