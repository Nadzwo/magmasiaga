# Catatan Penggunaan Asisten AI

Peraturan lomba meminta penggunaan asisten AI didokumentasikan. Dokumen ini memuat hal yang dapat dibuktikan dari repositori, sesi kerja, dan keterangan tim.

## 1. Asisten yang dipakai

| Asisten | Peran | Dasar catatan |
|---|---|---|
| **Antigravity** (Google) | Brainstorming, penyusunan rancangan dan riset awal, visualisasi konsep (`concept_brief_magma_siaga.mp4`), serta verifikasi lokal dan tinjauan dokumen | Keterangan tim, 13 Desember 2026 |
| **Claude** (Anthropic), lewat Claude Code | Eksekusi kode dan dokumen kelengkapan | Keterangan tim dan riwayat Git |

## 2. Pekerjaan yang dibantu Claude

Bukti: baris `Co-authored-by: Claude` pada pesan commit.

| Commit | Pekerjaan |
|---|---|
| `8f85d62` | Fondasi proyek, mesin aturan Tas Siaga, kode QR `SIG1`, dan uji inti |
| `a8713f0` | Server perantara MAGMA (token, cache, sanitasi, rute Express) dan uji tiruan |
| `6ea1a3b` | Tampilan warga, Mode Darurat, dan halaman `/posko` |
| `58507d7` | Pembaruan dependensi untuk menutup temuan `npm audit` |
| `0b8c615` | Perbaikan peta dasar yang kosong |
| `ebb7ff7` | Pembedaan "gagal memuat data" dari "tidak ada kejadian" |
| `861bd66` | Desain ulang tampilan di `client/` |
| `e8214fe` | Perbaikan temuan audit mutu: mode offline, penandaan simulasi, aksesibilitas, halaman posko, dan copy, beserta ujinya |
| `bd71a1d` | Perbaikan peta abu-abu saat service worker aktif beserta ujinya |
| `becb9d2` | Adaptor pemasangan Vercel (`api/index.ts`, `vercel.json`) beserta ujinya |
| `638002d` | Perbaikan fungsi `/api` yang gagal di Vercel |
| `1448a84` | Pencatatan demo daring dan pencegahan unggah berkas rahasia ke Vercel |
| `67119a7` | Pencegahan pemotongan teks resmi MAGMA di tengah kata beserta ujinya |

Selain commit di atas, pada 13 Desember 2026 Claude juga membantu:

- menyusun dokumen `DEPENDENCIES.md`, `SECURITY_SCAN.md`, `AI_USAGE.md`, `DEMO_SCRIPT.md`, serta petunjuk instalasi di `README.md`.

## 3. Batas penggunaan AI di dalam produk

- SIGANA **tidak** memanggil model AI saat dijalankan. Tidak ada pustaka atau layanan AI di `package.json`.
- Daftar Tas Siaga dan panduan tindakan dihasilkan oleh aturan tetap di `shared/preparedness.ts`, bukan oleh model.
- Status dan rekomendasi bencana berasal dari MAGMA dan tidak ditulis ulang atau diprediksi oleh AI.

## 4. Aset visual dan media

- `concept_brief_magma_siaga.mp4`: dibuat dengan bantuan AI melalui Antigravity untuk mempermudah pemahaman konsep tim lewat visualisasi. Berkas ini bukan bagian dari aplikasi yang dijalankan dan bukan video demo final lomba.
- `client/public/icon-192.png` dan `client/public/icon-512.png`: ikon aplikasi PWA yang ditambahkan pada commit `6ea1a3b` saat implementasi Tahap 3 yang dibantu Claude.
- Video demo 90 detik (tidak disimpan di repositori): direkam otomatis dari aplikasi yang sudah daring dengan bantuan Claude, mengikuti `docs/DEMO_SCRIPT.md`. Suara narasi dibuat dengan *text-to-speech* Windows (Microsoft Andika) dan digabung memakai ffmpeg.

## 5. Peninjauan dan pengujian oleh tim

- **Maulana Hafidz Wibowo:** peninjau utama dan penyetuju hasil kerja AI (memeriksa rancangan, kode, hasil verifikasi otomatis, dan kesesuaian terhadap ketentuan lomba).
- **Stefanie Amalia** dan **Faiqa Mayesa Rahmah:** *user testing* (menguji alur dan tampilan aplikasi secara langsung dari sudut pandang pengguna).

## 6. Kerahasiaan bahan lomba

- Tidak ada kredensial rahasia (`MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, maupun `MAGMA_ACCESS_TOKEN`) yang pernah dibagikan ke asisten AI. Berkas `.env` diisi secara manual di komputer lokal tim dan diblokir di `.gitignore`.
- Yang diberikan kepada asisten AI hanyalah dokumentasi API MAGMA (dirujuk di `docs/MAGMA_API_REFERENCE.md`) dan ringkasan ketentuan operasional di `PROJECT_CONTEXT.md`.
- Berkas `NDA_hackathon2026.pdf` dan `Klinik MAGMA Api Hackathon 2026.zip` diblokir di `.gitignore` sehingga tidak pernah masuk ke repositori Git.
