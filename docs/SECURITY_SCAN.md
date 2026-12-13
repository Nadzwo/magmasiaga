# Hasil Pemindaian Dependensi SIGANA

| Keterangan | Nilai |
|---|---|
| Tanggal | 13 Desember 2026 |
| Lingkungan | Node.js 22.18.0, npm 10.9.3, Windows 11 |
| Basis kode | Commit `e8214fe`; dipindai ulang setelah perbaikan temuan audit mutu |

## 1. Perintah wajib (dependensi runtime)

```bash
npm audit --omit=dev --audit-level=high
```

Keluaran (kode keluar 0):

```text
found 0 vulnerabilities
```

Ringkasan dari `npm audit --omit=dev --json`:

| Tingkat | Jumlah |
|---|---|
| critical | 0 |
| high | 0 |
| moderate | 0 |
| low | 0 |
| info | 0 |

## 2. Pemeriksaan tambahan (termasuk dependensi pengembangan)

```bash
npm audit --audit-level=high
```

Keluaran (kode keluar 0):

```text
found 0 vulnerabilities
```

## 3. Riwayat perbaikan

Commit `58507d7` memperbarui dependensi untuk menutup temuan `npm audit`: `vitest` dinaikkan ke versi 5 dan `glob` ditimpa ke versi 15.

## 4. Pemeriksaan pendukung pada hari yang sama

| Perintah | Hasil |
|---|---|
| `npm run typecheck` | Lulus tanpa galat |
| `npm test` | 91 tes lulus dari 4 berkas |
| `npm run build` | Berhasil |

## 5. Batasan

- `npm audit` hanya mencocokkan versi paket dengan basis data kerentanan yang sudah diketahui. Ini bukan uji penetrasi dan bukan tinjauan kode.
- Hasil berlaku pada tanggal pemindaian. Jalankan ulang dengan `npm run audit` setelah mengubah dependensi.
- Image Docker tidak dibangun maupun dipindai, karena Docker tidak tersedia di mesin pemindaian. Yang diperiksa hanya pemasangan `npm ci` dari `package-lock.json`, termasuk paket opsional untuk Linux musl.
