// Mandatory on every hazard screen: source, update time, non-official disclaimer
// (AttributionStrip), plus honest banners at the top for simulation, offline and
// stale data (StatusBanners). No government logos.
import { SIMULATION_SCENARIO, type OfficialHazardSnapshot } from '../../../shared/preparedness';
import { isSnapshotOld } from '../rules';

export function StatusBanners({ snapshot, offline, now }: { snapshot: OfficialHazardSnapshot | null; offline: boolean; now: number }) {
  if (snapshot?.mode === 'simulation') {
    return (
      <div className="banner banner--sim no-print" role="alert">
        {SIMULATION_SCENARIO.bannerText}
      </div>
    );
  }
  if (offline) {
    return (
      <div className="banner banner--offline no-print" role="status">
        {snapshot
          ? 'Mode Tanpa Internet: menampilkan data MAGMA tersimpan terakhir di HP ini, bukan data terbaru.'
          : 'Mode Tanpa Internet: belum ada data MAGMA tersimpan di HP ini.'}
      </div>
    );
  }
  if (snapshot && (snapshot.feedMeta.isStale || isSnapshotOld(snapshot, now))) {
    return (
      <div className="banner banner--stale no-print" role="status">
        Sebagian data MAGMA belum bisa diperbarui atau sudah berumur lebih dari 30 menit. Selalu cek kanal resmi.
      </div>
    );
  }
  return null;
}

export function AttributionStrip({ snapshot, compact = false }: { snapshot: OfficialHazardSnapshot | null; compact?: boolean }) {
  const isSim = snapshot?.mode === 'simulation';
  const meta = snapshot?.feedMeta;
  return (
    <div className={`attribution ${compact ? 'attribution--compact' : ''}`} role="note">
      <p className="attribution__source">
        Sumber: <strong>MAGMA Indonesia, PVMBG</strong>
        {meta && !isSim ? <> · Diperbarui {meta.fetchedAtWib}</> : null}
        {!meta && !isSim ? <> · Belum ada data tersimpan</> : null}
      </p>
      <p className="attribution__disclaimer">
        SIGANA <strong>bukan kanal peringatan resmi PVMBG</strong>. Status dan rekomendasi ditampilkan apa adanya dari
        MAGMA. Saat darurat, ikuti arahan resmi BPBD/Pemda setempat.
      </p>
    </div>
  );
}
