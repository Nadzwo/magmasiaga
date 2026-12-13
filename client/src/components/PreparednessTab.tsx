// Tab 2 (profil + Tas Siaga + panduan) and Tab 3 (Kartu Darurat Keluarga).
import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ACTION_GUIDES,
  buildChecklist,
  packTriageQr,
  type FamilyProfile,
  type HazardType,
  type OfficialHazardSnapshot,
} from '../../../shared/preparedness';
import { telHref } from '../rules';
import { setCount, type CountKey } from '../store/localStore';
import { AttributionStrip } from './AttributionStrip';

const DOC_OPTIONS = ['KTP', 'Kartu Keluarga', 'Akta lahir', 'Ijazah', 'Buku nikah', 'Kartu BPJS/KIS', 'Sertifikat tanah/rumah', 'Buku KIA'];

const COUNT_FIELDS: Array<{ key: CountKey; label: string }> = [
  { key: 'householdCount', label: 'Jumlah anggota keluarga' },
  { key: 'infants', label: 'Bayi (0–1 th)' },
  { key: 'toddlers', label: 'Balita (1–5 th)' },
  { key: 'elderly', label: 'Lansia' },
  { key: 'pregnantOrNursing', label: 'Ibu hamil/menyusui' },
  { key: 'disabilities', label: 'Penyandang disabilitas' },
];

/** A contact with a phone number in it can be tapped to call. */
export function ContactText({ value }: { value: string }) {
  const href = telHref(value);
  return href ? (
    <a className="tel" href={href}>
      {value}
    </a>
  ) : (
    <>{value}</>
  );
}

function Stepper({ profile, field, label, onChange }: { profile: FamilyProfile; field: CountKey; label: string; onChange: (p: FamilyProfile) => void }) {
  const value = profile[field];
  const down = setCount(profile, field, value - 1);
  const up = setCount(profile, field, value + 1);
  return (
    <div className="field" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Kurangi ${label}`} disabled={down[field] >= value} onClick={() => onChange(down)}>
          −
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`Tambah ${label}`} disabled={up[field] <= value} onClick={() => onChange(up)}>
          +
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function useQrDataUrl(text: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (!text) {
      setUrl(null);
      return;
    }
    QRCode.toDataURL(text, { errorCorrectionLevel: 'M', margin: 1, width: 240 })
      .then((u) => alive && setUrl(u))
      .catch(() => alive && setUrl(null));
    return () => {
      alive = false;
    };
  }, [text]);
  return url;
}

export function FamilyCard({ profile, cardId }: { profile: FamilyProfile; cardId: string }) {
  const code = useMemo(() => {
    try {
      return packTriageQr(profile, cardId);
    } catch {
      return null;
    }
  }, [profile, cardId]);
  const qr = useQrDataUrl(code);
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const vulnerable = [
    profile.infants && `${profile.infants} bayi`,
    profile.toddlers && `${profile.toddlers} balita`,
    profile.elderly && `${profile.elderly} lansia`,
    profile.pregnantOrNursing && `${profile.pregnantOrNursing} ibu hamil/menyusui`,
    profile.disabilities && `${profile.disabilities} disabilitas`,
  ].filter(Boolean);

  return (
    <div className="family-card printable">
      <div className="family-card__head">
        <strong>Kartu Darurat Keluarga</strong>
        <span className="muted">ID {cardId}</span>
      </div>
      <div className="family-card__body">
        {qr ? <img src={qr} alt="Kode QR Kartu Darurat Keluarga" className="qr" /> : <div className="qr qr--empty">QR</div>}
        <dl>
          <dt>Jumlah jiwa</dt>
          <dd>{profile.householdCount}</dd>
          <dt>Kelompok rentan</dt>
          <dd>{vulnerable.length ? vulnerable.join(', ') : '-'}</dd>
          <dt>Wilayah</dt>
          <dd>{profile.regionLabel || '-'}</dd>
          <dt>Kontak darurat</dt>
          <dd>{profile.emergencyContact ? <ContactText value={profile.emergencyContact} /> : '-'}</dd>
          <dt>Titik kumpul</dt>
          <dd>{profile.meetingPoint || '-'}</dd>
          {profile.includeMedicalInQr && (
            <>
              <dt>Obat/alergi</dt>
              <dd>{profile.routineMedsAndAllergies || '-'}</dd>
            </>
          )}
        </dl>
      </div>
      {code && (
        <div className="family-card__code">
          <code>{code}</code>
          <button type="button" className="btn btn--small no-print" onClick={copy}>{copied ? 'Tersalin' : 'Salin kode teks'}</button>
        </div>
      )}
      <p className="muted small">Tunjukkan QR atau kode teks ini ke relawan/petugas di posko (halaman /posko, bisa tanpa internet).</p>
    </div>
  );
}

// ---------------------------------------------------------------------------

interface Props {
  view: 'siaga' | 'kartu';
  profile: FamilyProfile;
  cardId: string;
  snapshot: OfficialHazardSnapshot | null;
  checkedIds: string[];
  onProfileChange: (p: FamilyProfile) => void;
  onToggleItem: (id: string) => void;
  onEditProfile: () => void;
}

export function PreparednessTab({ view, profile, cardId, snapshot, checkedIds, onProfileChange, onToggleItem, onEditProfile }: Props) {
  const [guide, setGuide] = useState<HazardType>('gempa');
  const items = useMemo(() => (snapshot ? buildChecklist(snapshot, profile) : null), [snapshot, profile]);

  const set = <K extends keyof FamilyProfile>(key: K, value: FamilyProfile[K]) => onProfileChange({ ...profile, [key]: value });

  if (view === 'kartu') {
    return (
      <section className="tab" aria-labelledby="tab3-title">
        <h2 id="tab3-title">Kartu Darurat Keluarga</h2>
        <label className="switch">
          <input type="checkbox" checked={profile.includeMedicalInQr} onChange={(e) => set('includeMedicalInQr', e.target.checked)} />
          Sertakan catatan obat & alergi di kartu (data kesehatan: aktifkan hanya bila setuju dibaca petugas)
        </label>
        <FamilyCard profile={profile} cardId={cardId} />
        <div className="row wrap no-print">
          <button type="button" className="btn" onClick={onEditProfile}>Isi atau ubah profil keluarga</button>
          <button type="button" className="btn btn--ghost" onClick={() => window.print()}>Cetak / simpan PDF</button>
        </div>
      </section>
    );
  }

  const quick = items?.filter((i) => i.tier === 'ambil_cepat') ?? [];
  const bag = items?.filter((i) => i.tier === 'tas_siaga_72_jam') ?? [];
  const done = items ? items.filter((i) => checkedIds.includes(i.id)).length : 0;

  return (
    <section className="tab" aria-labelledby="tab2-title">
      <div className="bag-head">
        <h2 id="tab2-title">Tas Siaga 3 × 24 jam</h2>
        {items ? (
          <>
            <p className="bag-head__count">
              <b>{done}</b> dari {items.length} barang sudah siap
            </p>
            <progress max={items.length} value={done} aria-label="Kesiapan Tas Siaga" />
          </>
        ) : (
          <p>Tandai lokasi rumah agar daftar barang bisa disusun.</p>
        )}
      </div>
      <p className="hint">Profil keluarga tersimpan hanya di HP ini, tidak dikirim ke server.</p>

      <fieldset id="profil" className="card">
        <legend>Anggota keluarga</legend>
        <div className="grid grid--fields">
          {COUNT_FIELDS.map((f) => (
            <Stepper key={f.key} profile={profile} field={f.key} label={f.label} onChange={onProfileChange} />
          ))}
        </div>
        <p className="muted small">Kelompok rentan tidak bisa melebihi jumlah anggota keluarga. Naikkan jumlah anggota lebih dulu.</p>
        <label className="field">
          <span>Obat rutin & alergi (opsional)</span>
          <textarea maxLength={300} rows={2} value={profile.routineMedsAndAllergies} onChange={(e) => set('routineMedsAndAllergies', e.target.value)} placeholder="cth. Amlodipine 5 mg pagi; alergi penisilin" />
        </label>
        <div className="field">
          <span>Dokumen penting yang dimiliki</span>
          <div className="row wrap">
            {DOC_OPTIONS.map((d) => (
              <label key={d} className={`chip ${profile.importantDocs.includes(d) ? 'chip--on' : ''}`}>
                <input
                  type="checkbox"
                  checked={profile.importantDocs.includes(d)}
                  onChange={(e) => set('importantDocs', e.target.checked ? [...profile.importantDocs, d] : profile.importantDocs.filter((x) => x !== d))}
                />{' '}
                {d}
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid--fields">
          <label className="field">
            <span>Wilayah (kecamatan/desa)</span>
            <input maxLength={60} value={profile.regionLabel} onChange={(e) => set('regionLabel', e.target.value)} />
          </label>
          <label className="field">
            <span>Kontak darurat</span>
            <input maxLength={60} inputMode="tel" value={profile.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} />
          </label>
          <label className="field">
            <span>Titik kumpul keluarga</span>
            <input maxLength={120} value={profile.meetingPoint} onChange={(e) => set('meetingPoint', e.target.value)} />
          </label>
        </div>
      </fieldset>

      {!items ? (
        <p className="card">Tandai lokasi rumah di menu Peta dulu agar daftar Tas Siaga menyesuaikan kerawanan resmi MAGMA di sekitar rumah.</p>
      ) : (
        <>
          <div className="card">
            <h3 className="card__title">Ambil cepat (&lt; 60 detik)</h3>
            <Checklist items={quick} checkedIds={checkedIds} onToggle={onToggleItem} />
          </div>
          <div className="card">
            <h3 className="card__title">Tas Siaga 3 × 24 jam</h3>
            <Checklist items={bag} checkedIds={checkedIds} onToggle={onToggleItem} />
          </div>
          <p className="muted small">Dasar daftar: panduan kesiapsiagaan BNPB (Tas Siaga Bencana) & Permen ESDM 15/2011. Alasan tiap barang ditulis di bawahnya.</p>
        </>
      )}

      <h3>Panduan keselamatan</h3>
      <div className="row wrap" role="tablist">
        {(Object.keys(ACTION_GUIDES) as HazardType[]).map((h) => (
          <button key={h} type="button" role="tab" aria-selected={guide === h} className={`chip ${guide === h ? 'chip--on' : ''}`} onClick={() => setGuide(h)}>
            {ACTION_GUIDES[h].title.split(': ')[0]}
          </button>
        ))}
      </div>
      <div className="card">
        <h4>{ACTION_GUIDES[guide].title}</h4>
        <ol>
          {ACTION_GUIDES[guide].steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="muted small">{ACTION_GUIDES[guide].officialNote}</p>
      </div>

      <AttributionStrip snapshot={snapshot} compact />
    </section>
  );
}

function Checklist({ items, checkedIds, onToggle }: { items: ReturnType<typeof buildChecklist>; checkedIds: string[]; onToggle: (id: string) => void }) {
  return (
    <ul className="checklist">
      {items.map((i) => (
        <li key={i.id}>
          <label>
            <input type="checkbox" checked={checkedIds.includes(i.id)} onChange={() => onToggle(i.id)} />
            <span>
              {i.label}
              <small className="reason">Alasan: {i.reasonTag}</small>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
