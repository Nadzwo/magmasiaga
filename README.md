# Siaga Bencana (SIGANA)

**Pendamping kesiapsiagaan keluarga berbasis lokasi rumah dan data resmi MAGMA Indonesia (PVMBG) untuk menghadapi empat bencana geologi: gunung api, tanah longsor (gerakan tanah), gempa bumi, dan tsunami.**

* **Status Repositori:** Paket Kebutuhan & Rancangan Terfinalisasi (**Disetujui / Siap Dibangun oleh Tim Developer**)
* **Kompetisi:** MAGMA API Hackathon 2026 — Tema *Geological Disaster Resilience*
* **Batas Pengumpulan Karya:** **13 Desember 2026, pukul 23:59 WIB**

---

## Mengapa SIGANA Dibuat?

Saat bencana geologi terjadi, kondisi panik sering membuat warga tertinggal dokumen penting (KTP, KK, akta lahir, ijazah), kehabisan obat rutin, serta kebingungan mengambil langkah penyelamatan diri — terutama bagi keluarga yang memiliki bayi, balita, lansia, ibu hamil/menyusui, atau penyandang disabilitas. Di sisi lain, saat darurat berlangsung, jaringan internet kerap terputus.

SIGANA menjembatani informasi resmi PVMBG di platform MAGMA menjadi langkah persiapan konkret untuk setiap keluarga:
1. **Di hari tenang (online):** Menandai lokasi rumah + mengisi profil singkat keluarga (tersimpan 100% di HP warga, bukan di server pusat) → menerima fakta kerawanan resmi MAGMA, daftar **Tas Siaga 3 × 24 jam** dengan alasan pemicu tiap barang, panduan keselamatan mandiri, dan **Kartu Darurat Keluarga** berkode QR padat (`SIG1|...`).
2. **Saat panik & internet mati:** Menekan **1 tombol Mode Darurat** tanpa perlu sinyal internet → langsung tampil aksi 60 detik sesuai jenis bencana, 4 barang ambil cepat paling kritis, dan Kartu Darurat Keluarga lengkap dengan penanda jujur waktu pembaruan terakhir data MAGMA.
3. **Saat tiba di posko / faskes (tanpa internet):** Relawan dan petugas kesehatan membuka halaman **`/posko`** untuk membaca/menempel kode kartu keluarga warga tanpa perlu akun masuk dan langsung melihat rekap kebutuhan kelompok rentan serta obat rutin di posko.

---

## Peta Dokumen Proyek (Urutan Baca untuk Tim Pengembang)

Seluruh kebutuhan fungsional, aturan lomba, struktur berkas, kontrak data, dan paket sumber terbuka sudah dikunci di dokumen-dokumen berikut:

1. **[docs/designs/kesiapsiagaan-keluarga-magma.md](./docs/designs/kesiapsiagaan-keluarga-magma.md)** — **Dokumen Rancangan Utama (Status: Disetujui)**. Berisi arsitektur `React 19 + Vite 6 + TypeScript 5 + Node.js 22 + Express 4` (tanpa SQLite), pemisahan 3 lapisan data, kontrak rute `/api/*`, struktur data baku (`OfficialHazardSnapshot`, `FamilyProfile`, `TriageQrPayload`), tabel aturan pasti BNPB × MAGMA, daftar pustaka + versi, serta rencana pengerjaan **Tahap 0–4**.
2. **[docs/MAGMA_API_REFERENCE.md](./docs/MAGMA_API_REFERENCE.md)** — **Panduan Layanan MAGMA Open API V2**. Rincian lengkap alamat endpoint yang dipakai SIGANA, kolom data balasan, penanganan nilai `null`, batas kuota (1x login/jam, 60/menit, 5.000/hari), dan pengaturan wajib peta WMS.
3. **[PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)** — Aturan teknis lomba, hasil klarifikasi panitia saat klinik 10 Desember 2026, dan bobot penilaian juri.
4. **[RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md](./RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md)** — Bukti kasus nyata (Semeru, Cianjur, Palu, Lewotobi, Marapi), rujukan *Buku Saku BNPB*, *Permen ESDM 15/2011*, dan batas klaim kesehatan/presentasi.
5. **[.env.example](./.env.example)** — Contoh berkas pengaturan rahasia server perantara.

---

## Ringkasan Peta Jalan Pengerjaan (Tahap 0–4)

Rincian lengkap tiap berkas dan titik uji tersedia di Bagian **Rencana Implementasi Rinci** pada [docs/designs/kesiapsiagaan-keluarga-magma.md](./docs/designs/kesiapsiagaan-keluarga-magma.md):

* **Tahap 0 — Fondasi Proyek & Keamanan Awal:** Siapkan `package.json`, `tsconfig.json`, `vite.config.ts` (PWA offline + pengecualian API & peta WMS/OSM), dan `Dockerfile` (`node:22-alpine`). *(Berkas `.gitignore` dan `.env.example` sudah disiapkan di repo ini.)*
* **Tahap 1 — Kontrak Data, Mesin Aturan, & Kode QR (`shared/`):** Bangun tipe data bersama, aturan Tas Siaga 3 × 24 jam & aksi 60 detik berbasis BNPB/Permen ESDM 15/2011, pengemas kode teks QR `SIG1|...` (`<= 250` karakter), 3 lokasi contoh nyata, serta 1 skenario simulasi fiktif + uji otomatis (`tests/core.test.ts`).
* **Tahap 2 — Server Perantara MAGMA (`server/`):** Bangun pengelola tiket masuk (`MAGMA_ACCESS_TOKEN` utama + cadangan login tunggal jeda 65 menit), penyimpanan sementara di memori aktif server (`10 menit` kabar / `6 jam` lokasi), penyaring HTML (`sanitize-html`), validasi & pembulatan koordinat 3 desimal, 3 rute Express (`/api/health`, `/api/hazards/summary`, `/api/hazards/location`), `helmet` CSP, SPA fallback, dan uji tiruan (`tests/proxy.test.ts`).
* **Tahap 3 — Tampilan Warga, Mode Darurat, & `/posko` (`client/`):** Bangun 1 peta bersama Leaflet + OpenStreetMap + WMS MAGMA, pengisian profil keluarga lokal (`localStorage`), daftar Tas Siaga & Kartu Darurat Keluarga, tombol 1 ketuk Mode Darurat tanpa internet, halaman `/posko` (tempel kode, contoh kartu, `BarcodeDetector` opsional, cegah hitung ganda `cardId`), dan sakelar simulasi fiktif / uji tanpa internet.
* **Tahap 4 — Pemasangan Daring (HTTPS), Audit, & Kelengkapan Lomba:** Pasang di server HTTPS menyala terus, lengkapi dokumentasi instalasi di README ini, buat `./docs/DEPENDENCIES.md`, jalankan `npm audit --omit=dev --audit-level=high` (`./docs/SECURITY_SCAN.md`), catat penggunaan AI (`./docs/AI_USAGE.md`), dan rekam video demo **90 detik** (`./docs/DEMO_SCRIPT.md`).

---

## Daftar Aturan Wajib Lomba (Jangan Pernah Dilanggar)

1. **Kerahasiaan Kunci & NDA:** Salin `.env.example` menjadi `.env` untuk dijalankan di komputer lokal (minta `MAGMA_ACCESS_TOKEN` / `MAGMA_APP_ID` / `MAGMA_SECRET_KEY` langsung lewat jalur pribadi ketua tim). **Jangan pernah** mengunggah `.env`, `NDA_hackathon2026.pdf`, atau `Klinik MAGMA Api Hackathon 2026.zip` ke GitHub atau kode tampilan depan.
2. **Atribusi & Peringatan Non-Resmi di Setiap Layar Kebencanaan:** Wajib menampilkan `Sumber: MAGMA Indonesia, PVMBG`, jam pembaruan, serta keterangan bahwa aplikasi **bukan kanal peringatan resmi PVMBG**. Dilarang memakai logo PVMBG, Badan Geologi, atau Kementerian ESDM.
3. **Dilarang Mengubah / Meramal Status Resmi:** Status gunung api (`Level I–IV`) dan rekomendasi PVMBG wajib tampil apa adanya; jika titik rumah bernilai `null` pada peta MAGMA, jangan pernah menulis *"Aman"*; Mode Simulasi hanya boleh memakai nama fiktif (`Gunung Contoh (Simulasi Latihan — Fiktif)`).
4. **Kepatuhan Kuota & Peta:** Simpan sementara respons MAGMA di server perantara, jangan menarik potongan peta WMS/OpenStreetMap secara massal untuk disimpan offline, dan tampilkan pita peringatan transparan saat offline atau saat kabar dinamis berumur >30 menit.
5. **Keamanan & Komponen Sumber Terbuka:** Wajib validasi seluruh input (termasuk kode QR di `/posko`), sanitasi HTML, tanpa fitur unggah berkas/admin, memakai pustaka sumber terbuka yang jelas lisensinya, berjalan lewat **HTTPS**, serta melampirkan riwayat Git utuh dari awal pengerjaan.

---

## Glosarium (Penjelasan Istilah dengan Bahasa Sederhana)

* **MAGMA / PVMBG:** PVMBG adalah lembaga pemerintah di bawah Kementerian ESDM yang memantau bencana geologi; MAGMA adalah sistem resmi tempat data kebencanaan tersebut dipublikasikan.
* **Server Perantara:** Bagian aplikasi yang berjalan di komputer server (bukan di HP warga) untuk mengambil data MAGMA secara teratur dan menjaga kunci rahasia tetap aman.
* **`.env` & `.env.example`:** `.env` adalah berkas lokal tempat menyimpan kunci akses rahasia agar tidak masuk ke kode maupun GitHub; `.env.example` hanyalah kerangka contohnya yang boleh dibagikan ke tim.
* **`.gitignore`:** Daftar berkas terlarang agar file rahasia atau sementara tidak pernah ikut terkirim saat menyimpan riwayat kerja ke GitHub.
* **PWA (Mode Tanpa Internet):** Cara membuat halaman web tersimpan di HP setelah dibuka pertama kali saat online sehingga Mode Darurat dan `/posko` tetap berjalan ketika sinyal mati total.
* **Kode QR (`SIG1|...`):** Kotak pola hitam-putih berisi teks ringkas profil keluarga yang dapat dibaca atau ditempel ke halaman `/posko` tanpa koneksi internet.
* **HTTPS:** Sambungan situs web terenkripsi (ikon gembok), syarat wajib lomba dan syarat agar fitur tanpa internet bekerja di peramban HP.
* **Riwayat Kerja (Git):** Catatan perkembangan pembuatan kode dari awal hingga selesai yang wajib diserahkan ke panitia saat pengumpulan.
