// Tab 1 — one shared Leaflet map (OSM basemap + one MAGMA WMS layer at a time),
// home-point selection (GPS / tap / 3 real examples) and official results.
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { REFERENCE_LOCATIONS, type OfficialHazardSnapshot } from '../../../shared/preparedness';
import type { HomeLocation } from '../store/localStore';
import { hazardRows } from '../hazardText';
import { AttributionStrip } from './AttributionStrip';

const WMS_URL = 'https://vsi.esdm.go.id/data/api/public/geohazard/map-layer/wms';

const WMS_LAYERS = [
  { id: 'pmbgi:KRB_GA_2023_KSP', label: 'KRB Gunung Api' },
  { id: 'pmbgi:zkgt_indonesia', label: 'Gerakan Tanah' },
  { id: 'pmbgi:krb_gempa_bumi_indonesia', label: 'KRB Gempa Bumi' },
  { id: 'pmbgi:krb_tsunami_indonesia', label: 'KRB Tsunami' },
] as const;

type LayerId = (typeof WMS_LAYERS)[number]['id'] | 'none';

interface Props {
  home: HomeLocation | null;
  snapshot: OfficialHazardSnapshot | null;
  loading: boolean;
  error: string | null;
  offline: boolean;
  onSelectHome: (home: HomeLocation) => void;
  onRefresh: () => void;
}

function legendUrl(layer: string) {
  const qs = new URLSearchParams({ service: 'WMS', request: 'GetLegendGraphic', version: '1.1.1', format: 'image/png', layer });
  return `${WMS_URL}?${qs.toString()}`;
}

export function MapAndSetup({ home, snapshot, loading, error, offline, onSelectHome, onRefresh }: Props) {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const wmsRef = useRef<L.TileLayer.WMS | null>(null);
  const onSelectRef = useRef(onSelectHome);
  onSelectRef.current = onSelectHome;

  const [layer, setLayer] = useState<LayerId>('pmbgi:KRB_GA_2023_KSP');
  const [tilesFailed, setTilesFailed] = useState(false);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);

  // Create the map once.
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = L.map(mapEl.current, { center: [-2.5, 118], zoom: 5, minZoom: 4, maxZoom: 16 });
    // Single host, as now recommended by the OSM tile usage policy.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; kontributor OpenStreetMap',
      maxZoom: 19,
      updateWhenIdle: true,
      keepBuffer: 0,
    })
      .on('tileerror', () => setTilesFailed(true))
      .on('tileload', () => setTilesFailed(false))
      .addTo(map);
    map.on('click', (e: L.LeafletMouseEvent) => {
      onSelectRef.current({ lat: e.latlng.lat, lng: e.latlng.lng, label: 'Titik yang diketuk di peta' });
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // One WMS layer at a time (quota-friendly).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    wmsRef.current?.remove();
    wmsRef.current = null;
    if (layer === 'none' || offline) return;
    wmsRef.current = L.tileLayer
      .wms(WMS_URL, {
        layers: layer,
        format: 'image/png',
        transparent: true,
        version: '1.1.1',
        opacity: 0.6,
        updateWhenIdle: true,
        keepBuffer: 0,
        attribution: 'Lapisan bahaya: MAGMA Indonesia, PVMBG',
        // extra WMS param required by MAGMA
        tiled: true,
      } as L.WMSOptions & { tiled: boolean })
      .addTo(map);
  }, [layer, offline]);

  // Home marker.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markerRef.current?.remove();
    markerRef.current = null;
    if (!home) return;
    markerRef.current = L.circleMarker([home.lat, home.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#e11d48', fillOpacity: 1 })
      .bindTooltip('Rumah saya')
      .addTo(map);
    map.setView([home.lat, home.lng], Math.max(map.getZoom(), 11));
  }, [home]);

  function useGps() {
    if (!('geolocation' in navigator)) {
      setGpsMsg('GPS tidak tersedia di perangkat ini. Ketuk peta atau pilih lokasi contoh.');
      return;
    }
    setGpsMsg('Mencari lokasi…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsMsg(null);
        onSelectHome({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'Lokasi GPS saya' });
      },
      () => setGpsMsg('Izin lokasi ditolak atau gagal. Ketuk titik rumah di peta.'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  const rows = snapshot ? hazardRows(snapshot.myLocation) : null;
  const failed = new Set(snapshot?.failedFeeds ?? []);
  const failedText = (what: string) => (
    <p className="error">Gagal memuat data {what} dari MAGMA — belum bisa dipastikan. Coba Perbarui, atau cek kanal resmi.</p>
  );

  return (
    <section className="tab" aria-labelledby="tab1-title">
      <h2 id="tab1-title">1. Tandai Rumah & Cek Kerawanan</h2>
      <p className="hint">Ketuk lokasi rumah di peta, pakai GPS, atau pilih contoh. Titik dibulatkan ±110 m dan tidak disimpan di server.</p>

      <div className="row wrap">
        <button type="button" className="btn" onClick={useGps}>📍 Pakai GPS</button>
        {REFERENCE_LOCATIONS.map((r) => (
          <button key={r.id} type="button" className="btn btn--ghost" onClick={() => onSelectHome({ lat: r.lat, lng: r.lng, label: r.label })}>
            {r.label}
          </button>
        ))}
      </div>
      {gpsMsg && <p className="hint">{gpsMsg}</p>}

      <div className="row wrap" role="radiogroup" aria-label="Lapisan peta bahaya MAGMA">
        {WMS_LAYERS.map((l) => (
          <label key={l.id} className={`chip ${layer === l.id ? 'chip--on' : ''}`}>
            <input type="radio" name="layer" checked={layer === l.id} onChange={() => setLayer(l.id)} /> {l.label}
          </label>
        ))}
        <label className={`chip ${layer === 'none' ? 'chip--on' : ''}`}>
          <input type="radio" name="layer" checked={layer === 'none'} onChange={() => setLayer('none')} /> Tanpa lapisan
        </label>
      </div>

      <div className="map-wrap">
        <div ref={mapEl} className="map" aria-label="Peta lokasi rumah" />
        {(offline || tilesFailed) && <div className="map-overlay">Peta butuh internet. Mode Darurat & Kartu tetap bisa dipakai.</div>}
      </div>
      {layer !== 'none' && !offline && (
        <img className="legend" src={legendUrl(layer)} alt="Legenda lapisan peta MAGMA" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
      )}

      {home && (
        <div className="card">
          <div className="row between">
            <div>
              <strong>{home.label}</strong>
              <div className="muted">
                {home.lat.toFixed(3)}, {home.lng.toFixed(3)}
                {snapshot?.location.kabKota ? ` · ${snapshot.location.kabKota}, ${snapshot.location.provinsi ?? ''}` : ''}
              </div>
            </div>
            <button type="button" className="btn btn--small" onClick={onRefresh} disabled={loading || offline}>
              {loading ? 'Memuat…' : 'Perbarui'}
            </button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      )}

      {snapshot && rows && (
        <>
          <h3>Fakta resmi di titik rumah (MAGMA my-location)</h3>
          <ul className="facts">
            {rows.map((r) => (
              <li key={r.key} className={r.mapped ? 'fact fact--mapped' : 'fact'}>
                <span className="fact__title">{r.title}</span>
                <span className="fact__value">{r.value}</span>
              </li>
            ))}
          </ul>

          <h3>Kejadian & status resmi terdekat</h3>
          <div className="grid">
            <div className="card">
              <h4>Gunung api ≤ 30 km</h4>
              {snapshot.nearestVolcano ? (
                <>
                  <p>
                    <strong>{snapshot.nearestVolcano.name}</strong> · {snapshot.nearestVolcano.distanceKm} km
                  </p>
                  <p className={`status status--${snapshot.nearestVolcano.statusLevel}`}>{snapshot.nearestVolcano.statusLabel}</p>
                  {snapshot.nearestVolcano.recommendation && <p className="reco">Rekomendasi PVMBG: {snapshot.nearestVolcano.recommendation}</p>}
                  {snapshot.nearestVolcano.updatedAtWib && <p className="muted">Laporan: {snapshot.nearestVolcano.updatedAtWib}</p>}
                </>
              ) : failed.has('volcano') ? (
                failedText('status gunung api')
              ) : (
                <p className="muted">Tidak ada gunung api terpantau dalam 30 km dari daftar MAGMA.</p>
              )}
            </div>
            <div className="card">
              <h4>Kajian gempa ≤ 150 km</h4>
              {snapshot.nearestEarthquake ? (
                <>
                  <p><strong>{snapshot.nearestEarthquake.title}</strong></p>
                  <p>
                    M{snapshot.nearestEarthquake.magnitude} · kedalaman {snapshot.nearestEarthquake.depthKm} km · {snapshot.nearestEarthquake.distanceKm} km dari rumah
                    {snapshot.nearestEarthquake.intensity ? ` · ${snapshot.nearestEarthquake.intensity}` : ''}
                  </p>
                  <p className={snapshot.nearestEarthquake.tsunamiPotential ? 'status status--4' : 'muted'}>
                    {snapshot.nearestEarthquake.tsunamiPotential ? 'Kajian MAGMA: berpotensi tsunami' : 'Kajian MAGMA: tidak berpotensi tsunami'}
                  </p>
                  {snapshot.nearestEarthquake.recommendation && <p className="reco">Rekomendasi PVMBG: {snapshot.nearestEarthquake.recommendation}</p>}
                  <p className="muted">{snapshot.nearestEarthquake.updatedAtWib}</p>
                </>
              ) : failed.has('earthquake') ? (
                failedText('kajian gempa')
              ) : (
                <p className="muted">Tidak ada kajian gempa terbaru dalam 150 km.</p>
              )}
            </div>
            <div className="card">
              <h4>Laporan gerakan tanah ≤ 150 km</h4>
              {snapshot.nearestGroundMovement ? (
                <>
                  <p><strong>{snapshot.nearestGroundMovement.title}</strong> · {snapshot.nearestGroundMovement.distanceKm} km</p>
                  {snapshot.nearestGroundMovement.vulnerability && <p>Kerentanan: {snapshot.nearestGroundMovement.vulnerability}</p>}
                  {snapshot.nearestGroundMovement.excerpt && <p className="muted">{snapshot.nearestGroundMovement.excerpt}</p>}
                  <p className="reco">
                    {snapshot.nearestGroundMovement.recommendation
                      ? `Rekomendasi PVMBG: ${snapshot.nearestGroundMovement.recommendation}`
                      : 'Rekomendasi masih dievaluasi PVMBG.'}
                  </p>
                  {snapshot.nearestGroundMovement.url && (
                    <a href={snapshot.nearestGroundMovement.url} target="_blank" rel="noopener noreferrer">Baca laporan resmi di MAGMA</a>
                  )}
                </>
              ) : failed.has('groundMovement') ? (
                failedText('laporan gerakan tanah')
              ) : (
                <p className="muted">Tidak ada laporan gerakan tanah terbaru dalam 150 km.</p>
              )}
            </div>
          </div>
        </>
      )}

      <AttributionStrip snapshot={snapshot} offline={offline} />
    </section>
  );
}
