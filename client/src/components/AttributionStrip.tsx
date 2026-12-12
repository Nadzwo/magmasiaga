// Mandatory on every hazard screen: source, update time, non-official disclaimer,
// plus honest banners for offline / stale data / simulation. No government logos.
import { SIMULATION_SCENARIO, type OfficialHazardSnapshot } from '../../../shared/preparedness';

interface Props {
  snapshot: OfficialHazardSnapshot | null;
  offline: boolean;
  compact?: boolean;
}

export function AttributionStrip({ snapshot, offline, compact = false }: Props) {
  const isSim = snapshot?.mode === 'simulation';
  const meta = snapshot?.feedMeta;
  return (
    <div className={`attribution ${compact ? 'attribution--compact' : ''}`} role="note">
      {isSim && (
        <div className="banner banner--sim" role="alert">
          {SIMULATION_SCENARIO.bannerText}
        </div>
      )}
      {offline && !isSim && (
        <div className="banner banner--offline" role="status">
          Mode Tanpa Internet — menampilkan data MAGMA tersimpan terakhir di HP ini, bukan data terbaru.
        </div>
      )}
      {!offline && !isSim && meta && (meta.isStale || meta.isOlderThan30m) && (
        <div className="banner banner--stale" role="status">
          Sebagian data MAGMA belum bisa diperbarui atau sudah berumur lebih dari 30 menit. Selalu cek kanal resmi.
        </div>
      )}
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
