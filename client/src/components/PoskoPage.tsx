// /posko — for volunteers & health workers. No login, works offline,
// data stays in this device's localStorage only.
import { useEffect, useRef, useState } from 'react';
import { emptyFamilyProfile, packTriageQr, parseTriageQr } from '../../../shared/preparedness';
import { Hero } from './Chrome';
import { addPoskoCard, loadPosko, newCardId, poskoTotals, removePoskoCard, savePosko, type PoskoState } from '../store/localStore';

interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
type BarcodeDetectorCtor = new (opts: { formats: string[] }) => BarcodeDetectorLike;

function getDetector(): BarcodeDetectorCtor | null {
  const w = window as unknown as { BarcodeDetector?: BarcodeDetectorCtor };
  return typeof w.BarcodeDetector === 'function' ? w.BarcodeDetector : null;
}

function sampleCode(): string {
  return packTriageQr(
    {
      ...emptyFamilyProfile(),
      householdCount: 5,
      infants: 1,
      elderly: 2,
      regionLabel: 'Contoh Desa Fiktif',
      emergencyContact: '08xx (contoh)',
      includeMedicalInQr: true,
      routineMedsAndAllergies: 'Contoh: obat hipertensi',
    },
    newCardId(),
  );
}

export function PoskoPage({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState<PoskoState>(() => loadPosko());
  const [input, setInput] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const Detector = getDetector();

  useEffect(() => savePosko(state), [state]);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopScan();
    };
  }, []);

  function submit(text: string) {
    const parsed = parseTriageQr(text.trim());
    if (!parsed.ok) {
      setMsg({ kind: 'err', text: parsed.error });
      return;
    }
    const r = addPoskoCard(state, parsed.payload);
    if (!r.added) {
      setMsg({ kind: 'err', text: `Kartu ${parsed.payload.cardId} sudah tercatat, tidak dihitung dua kali.` });
      return;
    }
    setState(r.state);
    setInput('');
    setMsg({ kind: 'ok', text: `Kartu ${parsed.payload.cardId} tercatat: ${parsed.payload.total} jiwa.` });
  }
  // The scan loop outlives renders, so it must call the newest submit().
  const submitRef = useRef(submit);
  submitRef.current = submit;

  function stopScan() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  }

  async function startScan() {
    if (!Detector || streamRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (!mountedRef.current || streamRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setScanning(true);
    } catch {
      setMsg({ kind: 'err', text: 'Kamera tidak bisa dibuka. Tempel kode teks secara manual.' });
    }
  }

  // Runs after React has mounted the <video>, so the loop can never start without it.
  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!scanning || !Detector || !video || !stream) return;
    let cancelled = false;
    let timer: number | undefined;
    let detector: BarcodeDetectorLike;
    try {
      detector = new Detector({ formats: ['qr_code'] });
    } catch {
      setMsg({ kind: 'err', text: 'Pemindai QR tidak didukung. Tempel kode teks secara manual.' });
      stopScan();
      return;
    }
    video.srcObject = stream;
    void video.play().catch(() => undefined);
    const tick = async () => {
      try {
        const first = (await detector.detect(video))[0];
        if (cancelled) return;
        if (first) {
          stopScan();
          submitRef.current(first.rawValue);
          return;
        }
      } catch {
        /* frame not ready */
      }
      if (!cancelled) timer = window.setTimeout(tick, 300);
    };
    void tick();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [scanning]);

  function removeCard(cardId: string) {
    if (!window.confirm(`Hapus kartu ${cardId} dari rekap?`)) return;
    setState((current) => removePoskoCard(current, cardId));
    setMsg({ kind: 'ok', text: `Kartu ${cardId} dihapus dari rekap.` });
  }

  function reset() {
    if (window.confirm('Hapus seluruh rekap posko di perangkat ini? Tindakan ini tidak bisa dibatalkan.')) {
      setState({ ...state, cards: [] });
      setMsg(null);
    }
  }

  const t = poskoTotals(state);

  return (
    <div className="app">
      <Hero tagline="Posko: rekap kebutuhan keluarga">
        <button type="button" className="btn btn--ghost hero__action" onClick={onBack}>Kembali ke halaman warga</button>
      </Hero>

      <main className="tab">
        <h2>Catat Kartu Darurat Keluarga</h2>
        <p className="hint">Tanpa akun, tanpa internet. Data rekap hanya tersimpan di perangkat ini.</p>

        <label className="field">
          <span>Tempel kode teks kartu (diawali SIG1|)</span>
          <textarea rows={3} maxLength={250} value={input} onChange={(e) => setInput(e.target.value)} placeholder="SIG1|…" />
        </label>
        <div className="row wrap">
          <button type="button" className="btn" onClick={() => submit(input)} disabled={!input.trim()}>Catat kartu</button>
          <button type="button" className="btn btn--ghost" onClick={() => setInput(sampleCode())}>Isi contoh kartu (fiktif)</button>
          {Detector && !scanning && <button type="button" className="btn btn--ghost" onClick={startScan}>Pindai QR</button>}
          {scanning && <button type="button" className="btn btn--ghost" onClick={stopScan}>Hentikan kamera</button>}
        </div>
        {!Detector && <p className="muted small">Pemindai QR bawaan tidak tersedia di peramban ini. Gunakan kamera HP untuk membaca QR lalu tempel kodenya.</p>}
        {scanning && <video ref={videoRef} className="scanner" muted playsInline />}
        {msg && <p className={msg.kind === 'ok' ? 'ok' : 'error'} role="status">{msg.text}</p>}

        <h3>Rekap kebutuhan posko</h3>
        <div className="totals">
          <Stat label="Keluarga" value={t.keluarga} />
          <Stat label="Jiwa" value={t.jiwa} />
          <Stat label="Bayi" value={t.bayi} />
          <Stat label="Balita" value={t.balita} />
          <Stat label="Lansia" value={t.lansia} />
          <Stat label="Hamil/menyusui" value={t.hamilMenyusui} />
          <Stat label="Disabilitas" value={t.disabilitas} />
          <Stat label="Ada catatan obat" value={t.denganCatatanMedis} />
        </div>

        {state.cards.length > 0 && (
          <>
            <h3>Daftar kartu ({state.cards.length})</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Wilayah</th>
                    <th>Jiwa</th>
                    <th>Rentan</th>
                    <th>Kontak</th>
                    <th>Obat/alergi</th>
                  </tr>
                </thead>
                <tbody>
                  {state.cards.map((c) => (
                    <tr key={c.cardId}>
                      <td>
                        {c.cardId}
                        <br />
                        <button type="button" className="btn btn--ghost btn--small" aria-label={`Hapus kartu ${c.cardId}`} onClick={() => removeCard(c.cardId)}>
                          Hapus
                        </button>
                      </td>
                      <td>{c.wilayah || '-'}</td>
                      <td>{c.total}</td>
                      <td>{[c.bayi && `${c.bayi} bayi`, c.balita && `${c.balita} balita`, c.lansia && `${c.lansia} lansia`, c.hamilMenyusui && `${c.hamilMenyusui} hamil/menyusui`, c.disabilitas && `${c.disabilitas} disabilitas`].filter(Boolean).join(', ') || '-'}</td>
                      <td>{c.kontak || '-'}</td>
                      <td>{c.medis !== '-' ? c.medis : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn--danger" onClick={reset}>Hapus rekap posko</button>
          </>
        )}
        <p className="muted small">SIGANA bukan kanal resmi PVMBG/BNPB. Rekap ini alat bantu pencatatan relawan.</p>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}
