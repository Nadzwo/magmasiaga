# Siaga Bencana (SIGANA)

Pendamping kesiapsiagaan keluarga berbasis lokasi rumah dan data resmi MAGMA Indonesia (PVMBG) untuk menghadapi empat bencana geologi: gunung api, tanah longsor (gerakan tanah), gempa bumi, dan tsunami.

* Status: aplikasi sudah dibangun dan dipasang daring (Tahap 0 sampai 4 selesai, termasuk audit dependensi, dokumen kelengkapan, demo HTTPS, dan rekaman video demo 90 detik).
* Demo daring (HTTPS): https://sigana-gamma.vercel.app
* Kompetisi: MAGMA API Hackathon 2026, tema *Geological Disaster Resilience*
* Batas pengumpulan karya: **13 Desember 2026, pukul 23:59 WIB**

---

## Mengapa SIGANA Dibuat?

Saat bencana geologi terjadi, kondisi panik sering membuat warga tertinggal dokumen penting (KTP, KK, akta lahir, ijazah), kehabisan obat rutin, serta bingung mengambil langkah penyelamatan diri, terutama keluarga dengan bayi, balita, lansia, ibu hamil atau menyusui, dan penyandang disabilitas. Saat darurat berlangsung, jaringan internet juga kerap terputus.

SIGANA menjembatani informasi resmi PVMBG di platform MAGMA menjadi langkah persiapan konkret untuk setiap keluarga:

1. **Di hari tenang (online):** warga menandai lokasi rumah dan mengisi profil singkat keluarga (profil tersimpan di HP warga, tidak dikirim ke server). SIGANA lalu menampilkan fakta kerawanan resmi MAGMA, daftar Tas Siaga 3 × 24 jam beserta alasan tiap barang, panduan keselamatan mandiri, dan Kartu Darurat Keluarga berkode QR (`SIG1|...`).
2. **Saat panik dan internet mati:** tombol DARURAT di menu bawah membuka Mode Darurat tanpa sinyal, berisi aksi 60 detik sesuai jenis bencana, 4 barang ambil cepat, Kartu Darurat Keluarga, dan waktu pembaruan terakhir data MAGMA.
3. **Di posko atau faskes (tanpa internet):** relawan dan petugas kesehatan membuka halaman `/posko` untuk memindai atau menempel kode kartu warga tanpa akun, lalu melihat rekap kebutuhan kelompok rentan dan obat rutin.

---

## Instalasi dan Menjalankan

### Kebutuhan

* **Node.js 22.12 atau lebih baru** beserta npm (diuji dengan Node.js 22.18.0 dan npm 10.9.3).
* **Git**.
* Kredensial MAGMA API dari panitia (diperoleh lewat ketua tim, tidak ada di repositori).

Contoh perintah di bawah memakai PowerShell (Windows). Di macOS atau Linux, ganti `Copy-Item` dengan `cp`.

### 1. Pasang paket

Jalankan di folder proyek:

```powershell
npm install
```

### 2. Siapkan `.env`

Lewati perintah salin bila berkas `.env` sudah ada, agar isinya tidak tertimpa.

```powershell
Copy-Item .env.example .env
```

Isi `.env` dengan salah satu:

* `MAGMA_ACCESS_TOKEN`, atau
* `MAGMA_APP_ID` dan `MAGMA_SECRET_KEY`, lalu ambil token sekali saja:

```powershell
npm run token
```

Batas resmi MAGMA hanya **1 login berhasil per jam** per kredensial. Jangan pernah meng-commit `.env`.

### 3a. Mode pengembangan

```powershell
npm run dev
```

Buka `http://localhost:5173`. Server perantara berjalan di port 3000. Mode tanpa internet (PWA) tidak aktif di mode ini.

### 3b. Mode produksi (termasuk uji tanpa internet)

```powershell
npm run build
```

```powershell
npm start
```

Buka `http://localhost:3000`. Halaman relawan ada di `http://localhost:3000/posko`. Untuk menguji tanpa internet: buka aplikasi sekali, muat ulang, lalu aktifkan mode pesawat.

### 4. Pemeriksaan

```powershell
npm run typecheck
```

```powershell
npm test
```

```powershell
npm run audit
```

### 5. Pemasangan daring (HTTPS)

Demo dipasang di Vercel (paket Hobby), region Singapura.

* Berkas statis dilayani Vercel; rute `/api/*` dijalankan sebagai satu fungsi ([api/index.ts](./api/index.ts)). Pengaturannya ada di [vercel.json](./vercel.json).
* Pasang ulang dengan `npx vercel@latest deploy --prod`. [.vercelignore](./.vercelignore) mencegah `.env` dan berkas internal ikut terunggah.
* Di Vercel, isi **hanya** `MAGMA_ACCESS_TOKEN` sebagai *environment variable* (Production), lalu pasang ulang. Jangan isi App ID atau Secret Key: fungsi ini sengaja tidak login, karena setiap instance baru akan memakai jatah 1x login per jam.
* Cache dan pembatas laju disimpan di memori tiap instance, jadi tidak dibagi antar-instance.

Di server biasa (bukan Vercel):

* Perintah build: `npm ci --include=dev && npm run build`. Perintah jalan: `npm start`. Tersedia juga [Dockerfile](./Dockerfile).
* Isi `MAGMA_ACCESS_TOKEN` (atau `MAGMA_APP_ID` dan `MAGMA_SECRET_KEY`) sebagai *environment variable* rahasia di penyedia hosting. Jangan mengunggah berkas `.env`.
* `PORT` dibaca dari *environment variable* (bawaan 3000).
* Server tidak menyediakan sertifikat sendiri. Pasang di belakang penyedia atau *reverse proxy* yang memberikan **HTTPS**; tanpa HTTPS, mode tanpa internet, GPS, dan kamera pemindai tidak berfungsi di HP.

### Bila ada masalah

| Gejala | Tindakan |
|---|---|
| "Data MAGMA sedang tidak dapat diambil" | Periksa koneksi dan isi `.env`. Buka `/api/health` untuk melihat `tokenSource`. |
| Token ditolak (401) | Jalankan `npm run token -- --force`, lalu nyalakan ulang server. |
| Halaman kosong di port 3000 atau "Cannot GET /" | Jalankan `npm run build` sebelum `npm start`, dari folder proyek. |
| Tampilan lama masih muncul | Muat ulang halaman dua kali agar *service worker* memperbarui diri. |

### Dokumen kelengkapan lomba

* [docs/DEPENDENCIES.md](./docs/DEPENDENCIES.md): komponen, versi, sumber, dan lisensi.
* [docs/SECURITY_SCAN.md](./docs/SECURITY_SCAN.md): hasil pemindaian dependensi.
* [docs/AI_USAGE.md](./docs/AI_USAGE.md): catatan penggunaan asisten AI.
* [docs/DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md): naskah video demo 90 detik.

---

## Peta Dokumen Proyek (Urutan Baca untuk Tim Pengembang)

Seluruh kebutuhan fungsional, aturan lomba, struktur berkas, kontrak data, dan paket sumber terbuka sudah dikunci di dokumen-dokumen berikut:

1. [docs/designs/kesiapsiagaan-keluarga-magma.md](./docs/designs/kesiapsiagaan-keluarga-magma.md): dokumen rancangan utama (status: disetujui). Berisi arsitektur `React 19 + Vite 6 + TypeScript 5 + Node.js 22 + Express 4` (tanpa SQLite), pemisahan 3 lapisan data, kontrak rute `/api/*`, struktur data baku (`OfficialHazardSnapshot`, `FamilyProfile`, `TriageQrPayload`), tabel aturan pasti BNPB × MAGMA, daftar pustaka dan versi, serta rencana pengerjaan Tahap 0–4.
2. [docs/MAGMA_API_REFERENCE.md](./docs/MAGMA_API_REFERENCE.md): panduan layanan MAGMA Open API V2, berisi alamat endpoint yang dipakai SIGANA, kolom data balasan, penanganan nilai `null`, batas kuota (1x login/jam, 60/menit, 5.000/hari), dan pengaturan wajib peta WMS.
3. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md): aturan teknis lomba dan bobot penilaian juri.
4. [RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md](./RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md): bukti kasus nyata (Semeru, Cianjur, Palu, Lewotobi, Marapi), rujukan *Buku Saku BNPB*, *Permen ESDM 15/2011*, dan batas klaim kesehatan.
5. [.env.example](./.env.example): contoh berkas pengaturan rahasia server perantara.

---

## Status Pengerjaan (Tahap 0–4)

Rincian rancangan tiap berkas ada di bagian Rencana Implementasi Rinci pada [docs/designs/kesiapsiagaan-keluarga-magma.md](./docs/designs/kesiapsiagaan-keluarga-magma.md).

* **Tahap 0, fondasi proyek dan keamanan awal (selesai):** `package.json`, `tsconfig.json`, `vite.config.ts` (PWA offline; balasan API serta peta WMS/OSM tidak disimpan), dan `Dockerfile` (`node:22-alpine`).
* **Tahap 1, kontrak data, mesin aturan, dan kode QR di `shared/` (selesai):** tipe data bersama, aturan Tas Siaga 3 × 24 jam dan aksi 60 detik berbasis BNPB/Permen ESDM 15/2011, kode teks QR `SIG1|...` (maksimal 250 karakter), 3 lokasi contoh, 1 skenario simulasi fiktif, dan uji otomatis.
* **Tahap 2, server perantara MAGMA di `server/` (selesai):** pengelola tiket masuk (`MAGMA_ACCESS_TOKEN` utama, cadangan login tunggal berjeda 65 menit), penyimpanan sementara di memori server (10 menit untuk kabar, 6 jam untuk lokasi), penyaring HTML (`sanitize-html`), validasi dan pembulatan koordinat 3 desimal, rute `/api/health`, `/api/hazards/summary`, `/api/hazards/location`, `helmet` CSP, SPA fallback, dan uji tiruan.
* **Tahap 3, tampilan warga, Mode Darurat, dan `/posko` di `client/` (selesai):** peta Leaflet dengan OpenStreetMap dan WMS MAGMA, profil keluarga lokal (`localStorage`), daftar Tas Siaga, Kartu Darurat Keluarga, Mode Darurat tanpa internet, halaman `/posko` (tempel atau pindai kode, contoh kartu, hapus per kartu, cegah hitung ganda), serta sakelar simulasi fiktif dan uji tanpa internet.
* **Tahap 4, pemasangan daring, audit, dan kelengkapan lomba (selesai):** petunjuk instalasi, `docs/DEPENDENCIES.md`, `docs/SECURITY_SCAN.md`, `docs/AI_USAGE.md`, dan naskah `docs/DEMO_SCRIPT.md` sudah lengkap. Aplikasi sudah dipasang di HTTPS (Vercel) dan video demo 90 detik sudah direkam.

---

## Daftar Aturan Wajib Lomba (Jangan Pernah Dilanggar)

1. **Kerahasiaan Kunci & NDA:** Salin `.env.example` menjadi `.env` untuk dijalankan di komputer lokal (minta `MAGMA_ACCESS_TOKEN` / `MAGMA_APP_ID` / `MAGMA_SECRET_KEY` langsung lewat jalur pribadi ketua tim). **Jangan pernah** mengunggah `.env`, `NDA_hackathon2026.pdf`, atau `Klinik MAGMA Api Hackathon 2026.zip` ke GitHub atau kode tampilan depan.
2. **Atribusi & Peringatan Non-Resmi di Setiap Layar Kebencanaan:** Wajib menampilkan `Sumber: MAGMA Indonesia, PVMBG`, jam pembaruan, serta keterangan bahwa aplikasi **bukan kanal peringatan resmi PVMBG**. Dilarang memakai logo PVMBG, Badan Geologi, atau Kementerian ESDM.
3. **Dilarang Mengubah / Meramal Status Resmi:** Status gunung api (`Level I–IV`) dan rekomendasi PVMBG wajib tampil apa adanya; jika titik rumah bernilai `null` pada peta MAGMA, jangan pernah menulis *"Aman"*; Mode Simulasi hanya boleh memakai nama fiktif (`Gunung Contoh (Simulasi Latihan, Fiktif)`).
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
