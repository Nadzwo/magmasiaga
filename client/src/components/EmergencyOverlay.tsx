// Mode Darurat: one tap, works fully offline (data from localStorage only).
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ACTION_GUIDES,
  buildChecklist,
  type FamilyProfile,
  type HazardType,
  type OfficialHazardSnapshot,
} from '../../../shared/preparedness';
import { suggestedHazard } from '../hazardText';
import { AttributionStrip, StatusBanners } from './AttributionStrip';
import { ContactText, FamilyCard } from './PreparednessTab';

interface Props {
  snapshot: OfficialHazardSnapshot | null;
  profile: FamilyProfile;
  cardId: string;
  offline: boolean;
  now: number;
  onClose: () => void;
}

/** No hazard facts at all: only the always-present BNPB base items apply. */
function neutralSnapshot(): OfficialHazardSnapshot {
  const now = new Date().toISOString();
  return {
    mode: 'live',
    location: { lat: 0, lng: 0, provinsi: null, kabKota: null },
    myLocation: { fetchedAt: now, isStale: true, failed: true, volcano: null, groundMovement: null, earthquake: null, tsunami: null },
    nearestVolcano: null,
    nearestEarthquake: null,
    nearestGroundMovement: null,
    feedMeta: { fetchedAtWib: '-', isStale: true, isOlderThan30m: true },
  };
}

const HAZARD_BUTTONS: Array<{ key: HazardType; label: string }> = [
  { key: 'gempa', label: 'Gempa' },
  { key: 'tsunami', label: 'Tsunami' },
  { key: 'gunung_api', label: 'Gunung Api' },
  { key: 'longsor', label: 'Longsor' },
];

export function EmergencyOverlay({ snapshot, profile, cardId, offline, now, onClose }: Props) {
  const [hazard, setHazard] = useState<HazardType>(() => suggestedHazard(snapshot));
  const [seconds, setSeconds] = useState(60);
  const [paused, setPaused] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Move focus into the dialog once, when it opens.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const finished = seconds === 0;
  useEffect(() => {
    if (paused || finished) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [paused, finished, hazard]);

  const restart = () => {
    setSeconds(60);
    setPaused(false);
  };
  const pickHazard = (next: HazardType) => {
    if (next === hazard) return;
    setHazard(next);
    restart();
  };

  // Without any snapshot we still show the BNPB base list (never invent hazards).
  const base = snapshot ?? neutralSnapshot();
  const quick = buildChecklist(base, profile).filter((i) => i.tier === 'ambil_cepat').slice(0, 4);
  const guide = ACTION_GUIDES[hazard];
  const sim = snapshot?.mode === 'simulation';

  return (
    <div className="emergency" role="dialog" aria-modal="true" aria-labelledby="em-title">
      <div className="emergency__top">
        <h2 id="em-title">Mode Darurat</h2>
        <button ref={closeRef} type="button" className="btn btn--ghost btn--light" onClick={onClose}>Tutup</button>
      </div>

      <StatusBanners snapshot={snapshot} offline={offline} now={now} />

      <p className="emergency__note">
        Panduan ini tidak menghubungi siapa pun. Butuh pertolongan segera?{' '}
        <a className="tel" href="tel:112">Telepon Darurat Nasional 112</a>
      </p>

      <div className="hazard-picker" role="radiogroup" aria-label="Jenis bencana">
        {HAZARD_BUTTONS.map((h) => (
          <button key={h.key} type="button" role="radio" aria-checked={hazard === h.key} className={`hazard-btn ${hazard === h.key ? 'hazard-btn--on' : ''}`} onClick={() => pickHazard(h.key)}>
            {h.label}
          </button>
        ))}
      </div>

      <div className="emergency__card emergency__card--main">
        <div className="row between">
          <h3>{guide.title}</h3>
          <div className="timer-box">
            <span className="timer" role="timer" aria-label={`Sisa ${seconds} detik`} style={{ '--p': `${(seconds / 60) * 100}%` } as CSSProperties}>
              <b>
                {seconds}
                <small>dtk</small>
              </b>
            </span>
            <button type="button" className="btn btn--ghost btn--small" onClick={finished ? restart : () => setPaused((p) => !p)}>
              {finished ? 'Ulangi' : paused ? 'Lanjut' : 'Jeda'}
            </button>
          </div>
        </div>
        <ol className="steps">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="small">{guide.officialNote}</p>
      </div>

      <div className="emergency__card">
        <h3>Ambil {quick.length} barang ini</h3>
        <ol className="steps">
          {quick.map((i) => (
            <li key={i.id}>{i.label}</li>
          ))}
        </ol>
        {profile.meetingPoint && <p><strong>Titik kumpul:</strong> {profile.meetingPoint}</p>}
        {profile.emergencyContact && (
          <p>
            <strong>Kontak darurat:</strong> <ContactText value={profile.emergencyContact} />
          </p>
        )}
      </div>

      {snapshot?.nearestVolcano && (
        <div className="emergency__card">
          <h3>{sim ? 'Simulasi latihan (data fiktif)' : 'Status resmi terakhir tersimpan'}</h3>
          <p>
            {snapshot.nearestVolcano.name}: <strong>{snapshot.nearestVolcano.statusLabel}</strong> ({snapshot.nearestVolcano.distanceKm} km)
          </p>
          {snapshot.nearestVolcano.recommendation && (
            <p className="small">
              {sim ? 'Catatan simulasi (fiktif)' : 'Rekomendasi PVMBG'}: {snapshot.nearestVolcano.recommendation}
            </p>
          )}
        </div>
      )}

      <FamilyCard profile={profile} cardId={cardId} />
      <AttributionStrip snapshot={snapshot} compact />
    </div>
  );
}
