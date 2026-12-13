// Mode Darurat — one tap, works fully offline (data from localStorage only).
import { useEffect, useState, type CSSProperties } from 'react';
import {
  ACTION_GUIDES,
  buildChecklist,
  type FamilyProfile,
  type HazardType,
  type OfficialHazardSnapshot,
} from '../../../shared/preparedness';
import { suggestedHazard } from '../hazardText';
import { AttributionStrip } from './AttributionStrip';
import { FamilyCard } from './PreparednessTab';

interface Props {
  snapshot: OfficialHazardSnapshot | null;
  profile: FamilyProfile;
  cardId: string;
  offline: boolean;
  onClose: () => void;
}

/** No hazard facts at all — only the always-present BNPB base items apply. */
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

const HAZARD_BUTTONS: Array<{ key: HazardType; label: string; icon: string }> = [
  { key: 'gempa', label: 'Gempa', icon: '🏚️' },
  { key: 'tsunami', label: 'Tsunami', icon: '🌊' },
  { key: 'gunung_api', label: 'Gunung Api', icon: '🌋' },
  { key: 'longsor', label: 'Longsor', icon: '⛰️' },
];

export function EmergencyOverlay({ snapshot, profile, cardId, offline, onClose }: Props) {
  const [hazard, setHazard] = useState<HazardType>(() => suggestedHazard(snapshot));
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Without any snapshot we still show the BNPB base list (never invent hazards).
  const base = snapshot ?? neutralSnapshot();
  const quick = buildChecklist(base, profile).filter((i) => i.tier === 'ambil_cepat').slice(0, 4);
  const guide = ACTION_GUIDES[hazard];

  return (
    <div className="emergency" role="dialog" aria-modal="true" aria-labelledby="em-title">
      <div className="emergency__top">
        <h2 id="em-title">Mode darurat</h2>
        <button type="button" className="btn btn--ghost btn--light" onClick={onClose}>Tutup</button>
      </div>

      <div className="hazard-picker" role="radiogroup" aria-label="Jenis bencana">
        {HAZARD_BUTTONS.map((h) => (
          <button key={h.key} type="button" role="radio" aria-checked={hazard === h.key} className={`hazard-btn ${hazard === h.key ? 'hazard-btn--on' : ''}`} onClick={() => setHazard(h.key)}>
            <span aria-hidden>{h.icon}</span> {h.label}
          </button>
        ))}
      </div>

      <div className="emergency__card emergency__card--main">
        <div className="row between">
          <h3>{guide.title}</h3>
          <span className="timer" aria-live="off" style={{ '--p': `${(seconds / 60) * 100}%` } as CSSProperties}>
            <b>{seconds}</b>
          </span>
        </div>
        <ol className="steps">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="small">{guide.officialNote}</p>
      </div>

      <div className="emergency__card">
        <h3>⚡ Ambil {quick.length} barang ini</h3>
        <ol className="steps">
          {quick.map((i) => (
            <li key={i.id}>{i.label}</li>
          ))}
        </ol>
        {profile.meetingPoint && <p><strong>Titik kumpul:</strong> {profile.meetingPoint}</p>}
        {profile.emergencyContact && <p><strong>Kontak darurat:</strong> {profile.emergencyContact}</p>}
      </div>

      {snapshot?.nearestVolcano && (
        <div className="emergency__card">
          <h3>Status resmi terakhir tersimpan</h3>
          <p>
            {snapshot.nearestVolcano.name}: <strong>{snapshot.nearestVolcano.statusLabel}</strong> ({snapshot.nearestVolcano.distanceKm} km)
          </p>
          {snapshot.nearestVolcano.recommendation && <p className="small">Rekomendasi PVMBG: {snapshot.nearestVolcano.recommendation}</p>}
        </div>
      )}

      <FamilyCard profile={profile} cardId={cardId} />
      <AttributionStrip snapshot={snapshot} offline={offline} compact />
    </div>
  );
}
