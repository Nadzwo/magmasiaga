// Visual shell: orange hero with mountain contour lines, official-status card
// and the thumb-reach bottom navigation. No government logos.
import type { ReactNode } from 'react';
import type { OfficialHazardSnapshot } from '../../../shared/preparedness';
import { isSnapshotOld } from '../rules';

export type Tab = 'peta' | 'siaga' | 'kartu';

export function Hero({ tagline, children }: { tagline: string; children?: ReactNode }) {
  return (
    <header className="hero">
      <svg className="hero__contour" viewBox="0 0 300 300" aria-hidden="true">
        <path d="M150 122c16-4 34 8 32 26s-22 30-38 22-22-44 6-48z" />
        <path d="M148 100c34-8 62 16 60 46s-42 56-72 42-38-80 12-88z" />
        <path d="M146 76c52-12 94 24 90 70s-62 84-108 62-56-118 18-132z" />
        <path d="M144 50c72-16 130 34 124 96s-88 114-148 84-76-162 24-180z" />
        <path d="M142 22c94-20 168 44 160 124s-112 146-192 108-98-210 32-232z" />
      </svg>
      <h1 className="hero__brand">SIGANA</h1>
      <p className="hero__tagline">{tagline}</p>
      {children}
    </header>
  );
}

/** Shown only when MAGMA reports a nearby volcano; absence is never rendered as "safe". */
export function VolcanoStatus({ snapshot, offline, now }: { snapshot: OfficialHazardSnapshot; offline: boolean; now: number }) {
  const volcano = snapshot.nearestVolcano;
  if (!volcano) return null;
  const isSim = snapshot.mode === 'simulation';
  const stale = !isSim && (offline || snapshot.feedMeta.isStale || isSnapshotOld(snapshot, now));
  return (
    <section className="status-card" aria-label="Status gunung api terdekat">
      <p className="status-card__name">
        {volcano.name}, {volcano.distanceKm} km dari rumah
      </p>
      <p className="status-card__level">{volcano.statusLabel}</p>
      <div className={`meter meter--${volcano.statusLevel}`} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="status-card__source">
        {isSim ? 'Simulasi latihan, data fiktif' : `MAGMA Indonesia, PVMBG, diperbarui ${snapshot.feedMeta.fetchedAtWib}`}
      </p>
      {stale && <p className="status-card__stale">Data tersimpan atau belum diperbarui. Cek kanal resmi.</p>}
    </section>
  );
}

const ICONS: Record<Tab | 'posko', string> = {
  peta: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  siaga: 'M5 8h14v12H5zM9 8V5h6v3M9 13h6',
  kartu: 'M3 5h18v14H3zM7 9h4v4H7zM14 10h4M14 14h4',
  posko: 'M3 20L12 4l9 16zM10 20v-5h4v5',
};

function NavButton({ icon, label, active, onClick }: { icon: Tab | 'posko'; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`bottomnav__btn ${active ? 'bottomnav__btn--on' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ICONS[icon]} />
      </svg>
      {label}
    </button>
  );
}

interface NavProps {
  tab: Tab;
  onTab: (t: Tab) => void;
  onEmergency: () => void;
  onPosko: () => void;
  inert?: boolean;
}

export function BottomNav({ tab, onTab, onEmergency, onPosko, inert }: NavProps) {
  return (
    <nav className="bottomnav no-print" aria-label="Menu utama" inert={inert}>
      <div className="bottomnav__inner">
        <NavButton icon="peta" label="Peta" active={tab === 'peta'} onClick={() => onTab('peta')} />
        <NavButton icon="siaga" label="Tas Siaga" active={tab === 'siaga'} onClick={() => onTab('siaga')} />
        <button type="button" className="sos" onClick={onEmergency} aria-label="Darurat panduan: tetap jalan tanpa internet, tidak menghubungi petugas">
          <b>DARURAT</b>
          panduan
        </button>
        <NavButton icon="kartu" label="Kartu" active={tab === 'kartu'} onClick={() => onTab('kartu')} />
        <NavButton icon="posko" label="Posko" onClick={onPosko} />
      </div>
    </nav>
  );
}
