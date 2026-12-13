import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildSimulationSnapshot, type FamilyProfile, type OfficialHazardSnapshot } from '../../shared/preparedness';
import { loadHousehold, saveHousehold, type HomeLocation, type HouseholdState } from './store/localStore';
import { MapAndSetup } from './components/MapAndSetup';
import { PreparednessTab } from './components/PreparednessTab';
import { EmergencyOverlay } from './components/EmergencyOverlay';
import { PoskoPage } from './components/PoskoPage';
import { StatusBanners } from './components/AttributionStrip';
import { BottomNav, Hero, VolcanoStatus, type Tab } from './components/Chrome';
import { hazardQuery, planHomeSelection } from './rules';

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

/** Re-renders on an interval so the "older than 30 minutes" banner appears on an idle screen. */
function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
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
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  // Only the newest request may write its result.
  const requestRef = useRef(0);
  const openerRef = useRef<HTMLElement | null>(null);
  const now = useNow(60_000);

  const offline = !online || simulatedOffline;

  useEffect(() => saveHousehold(household), [household]);

  const simSnapshot = useMemo(() => (simulation ? buildSimulationSnapshot() : null), [simulation]);
  // Simulation never overwrites the family's real saved snapshot.
  const snapshot: OfficialHazardSnapshot | null = simSnapshot ?? household.lastSnapshot;

  const fetchSnapshot = useCallback(
    async (home: HomeLocation, isNewPoint = false) => {
      if (offline) {
        setError('Sedang tanpa internet. Data tersimpan terakhir tetap dipakai (jika ada).');
        return;
      }
      const request = ++requestRef.current;
      const unchanged = isNewPoint ? ' Titik rumah belum diganti.' : '';
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/hazards/location?${hazardQuery(home)}`);
        const body = (await res.json().catch(() => null)) as OfficialHazardSnapshot | { error?: string } | null;
        if (request !== requestRef.current) return;
        if (!res.ok || !body || !('mode' in body)) {
          setError(((body && 'error' in body && body.error) || 'Gagal mengambil data MAGMA. Coba lagi.') + unchanged);
          return;
        }
        // Home and its data change together, so saved facts never describe another point.
        setHousehold((h) => ({ ...h, home, lastSnapshot: { ...body, receivedAt: Date.now() } }));
      } catch {
        if (request === requestRef.current) setError('Tidak bisa terhubung ke server. Data tersimpan terakhir tetap dipakai.' + unchanged);
      } finally {
        if (request === requestRef.current) {
          setLoading(false);
          setPendingLabel(null);
        }
      }
    },
    [offline],
  );

  const selectHome = (home: HomeLocation) => {
    const plan = planHomeSelection(household.lastSnapshot, offline);
    if (plan.applyNow) setHousehold((h) => ({ ...h, home }));
    if (!plan.fetch) {
      requestRef.current += 1;
      setLoading(false);
      setPendingLabel(null);
      setError(
        plan.applyNow
          ? 'Sedang tanpa internet. Titik rumah disimpan. Tekan Perbarui setelah online untuk mengambil data.'
          : 'Sedang tanpa internet. Titik rumah tidak diubah agar data tersimpan tidak hilang. Ganti lagi saat online.',
      );
      return;
    }
    setPendingLabel(plan.applyNow ? null : home.label);
    void fetchSnapshot(home, !plan.applyNow);
  };

  const openEmergency = () => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setEmergency(true);
  };
  const closeEmergency = () => {
    setEmergency(false);
    requestAnimationFrame(() => openerRef.current?.focus());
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
    <>
      <div className="app" inert={emergency}>
        <Hero tagline="Siaga bencana untuk keluargamu">
          {household.home && (
            <p className="hero__home">{household.home.label.startsWith('Contoh:') ? household.home.label : `Rumah: ${household.home.label}`}</p>
          )}
        </Hero>

        <main>
          <StatusBanners snapshot={snapshot} offline={offline} now={now} />

          {tab === 'peta' && snapshot && <VolcanoStatus snapshot={snapshot} offline={offline} now={now} />}

          {tab === 'peta' && (
            <MapAndSetup
              home={household.home}
              snapshot={snapshot}
              loading={loading}
              error={error}
              pendingLabel={pendingLabel}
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
              onEditProfile={() => {
                setTab('siaga');
                requestAnimationFrame(() => document.getElementById('profil')?.scrollIntoView());
              }}
            />
          )}

          <section className="drill no-print" aria-labelledby="drill-title">
            <h2 id="drill-title" className="drill__title">Latihan keluarga & uji</h2>
            <label className="switch">
              <input type="checkbox" checked={simulation} onChange={(e) => setSimulation(e.target.checked)} />
              Mode Simulasi Latihan (data fiktif: Gunung Contoh)
            </label>
            <label className="switch">
              <input type="checkbox" checked={simulatedOffline} onChange={(e) => setSimulatedOffline(e.target.checked)} />
              Uji Mode Tanpa Internet
            </label>
          </section>
        </main>

        <footer className="footer">
          Sumber data kebencanaan: MAGMA Indonesia, PVMBG. SIGANA bukan kanal peringatan resmi PVMBG. Peta dasar © kontributor OpenStreetMap.
        </footer>
      </div>

      <BottomNav
        tab={tab}
        inert={emergency}
        onTab={(t) => {
          setTab(t);
          window.scrollTo(0, 0);
        }}
        onEmergency={openEmergency}
        onPosko={() => navigate('/posko')}
      />

      {emergency && (
        <EmergencyOverlay snapshot={snapshot} profile={household.profile} cardId={household.cardId} offline={offline} now={now} onClose={closeEmergency} />
      )}
    </>
  );
}
