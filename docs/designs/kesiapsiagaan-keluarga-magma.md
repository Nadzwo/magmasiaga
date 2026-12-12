# Rancangan Aplikasi: Siaga Bencana (SIGANA)

*   **Penulis:** Hafidz
*   **Status:** Disetujui (Approved)
*   **Tanggal:** 2026-12-12
*   **Nama Resmi Aplikasi:** Siaga Bencana (SIGANA) — nama singkat: **SIGANA**
*   **Tenggat Pengumpulan:** 13 Desember 2026, pukul 23:59 WIB

--------------------------------------------------------------------------------

## Ringkasan (Overview)

**Siaga Bencana (SIGANA)** adalah aplikasi web pendamping kesiapsiagaan keluarga berbasis lokasi rumah yang menerjemahkan data resmi **MAGMA Indonesia (PVMBG)** untuk empat bencana geologi (gunung api, tanah longsor/gerakan tanah, gempa bumi, dan tsunami) menjadi persiapan konkret yang disesuaikan dengan kondisi penghuni rumah.

Di hari biasa (kondisi tenang), warga menentukan titik lokasi rumah di peta (lewat GPS perangkat, ketuk titik di peta, atau memilih salah satu dari 3 lokasi contoh nyata) lalu mengisi profil singkat keluarga (jumlah jiwa, bayi, balita, lansia, ibu hamil/menyusui, penyandang disabilitas, catatan obat rutin & alergi pribadi, daftar dokumen penting, kontak darurat, dan titik kumpul keluarga). SIGANA mengambil fakta resmi dari MAGMA (cek kerawanan 4 bencana di titik rumah, status dan rekomendasi resmi gunung api terdekat, laporan gerakan tanah, serta kajian gempa terdekat) untuk menyusun **daftar Tas Siaga 3 × 24 jam**, **langkah penyelamatan diri mandiri**, dan **Kartu Darurat & Kesehatan Keluarga** lengkap dengan kode QR ringkas yang tetap bisa dibuka saat internet mati.

Saat bencana terjadi dan jaringan terputus, warga cukup menekan **1 tombol Mode Darurat** untuk melihat langkah cepat tanpa harus membaca peta atau formulir panjang. Begitu tiba di posko atau fasilitas kesehatan (faskes), relawan dan petugas kesehatan dapat membaca atau memindai/menempel kode Kartu Darurat Keluarga pada halaman **`/posko`** tanpa internet untuk langsung merekap kebutuhan kelompok rentan dan obat rutin di posko — tanpa akun masuk, tanpa menyimpan data pribadi warga di server pusat, dan tanpa mengubah status resmi PVMBG.

## Permasalahan (The Problem)

Berdasarkan riset lapangan di [RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md](../../RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md), masalah masyarakat di wilayah rawan bencana geologi bukan hanya soal informasi resmi belum tersedia, melainkan **jarak antara pengumuman resmi dengan kesiapan nyata di dalam rumah**:

1. **Kondisi panik membuat warga lupa menyelamatkan dokumen dan obat penting:** Saat bencana melanda, kepanikan membuat warga kesulitan berpikir jernih. Pada erupsi Semeru (November 2025), gempa Cianjur (2022 — lebih dari 1.000 dokumen dicetak ulang di posko), dan gempa/tsunami Palu (2018 — 7.942 perekaman KTP ulang), ribuan warga kehilangan KTP, KK, akta lahir, dan surat berharga karena tertinggal atau tertimbun.
2. **Beban tinggi pada kelompok rentan dan kebutuhan obat di pengungsian:** Data BNPB 2024 pada erupsi Lewotobi mencatat 20,2% pengungsi (1.412 dari 7.002 jiwa) termasuk kelompok rentan (743 lansia, 418 balita, 88 bayi, 93 ibu menyusui, 47 ibu hamil, dan 23 penyandang disabilitas), dengan 6.289 kasus keluhan kesehatan (terbanyak ISPA 2.318 kasus, hipertensi 347 kasus, dan penyakit kulit 339 kasus). Pada beberapa laporan kejadian (seperti catatan berita di Lebak dan Flores 2026), stok obat anak dan obat rutin dilaporkan sempat menipis sehingga pencatatan kebutuhan keluarga menjadi sangat penting.
3. **Kesiapsiagaan rumah tangga masih rendah:** Survei pada 112 kepala keluarga di sekitar Gunung Marapi menemukan 82,1% responden masih kurang siap (dan 91,1% belum punya rencana kesiapsiagaan keluarga), sementara studi berbasis data nasional 2017 mencatat hanya 8,03% rumah tangga yang mengetahui lingkungannya rawan bencana alam *(angka ini disebut sesuai lokasi, jumlah sampel, dan tahun penelitian masing-masing)*.
4. **Hambatan saat darurat dan keterbatasan situs resmi:** Situs resmi kebencanaan menyajikan data geologi umum untuk seluruh Indonesia, bukan terjemahan langkah pribadi sesuai isi rumah tangga. Di sisi lain, saat darurat berlangsung, jaringan internet sering padam sehingga aplikasi yang hanya bergantung pada koneksi langsung akan gagal justru ketika paling dibutuhkan.

**Solusi yang diusulkan:** Membangun aplikasi web ringan yang memisahkan tegas antara **Mode Persiapan** (hari tenang, terhubung ke data resmi MAGMA), **Mode Darurat 1 Ketuk** (saat panik, berjalan 100% tanpa internet), dan **Kartu Darurat Keluarga + Halaman Posko (`/posko`) Tanpa Internet** agar informasi kebutuhan keluarga langsung sampai ke relawan dan faskes tanpa membangun portal koordinasi berat yang rawan kosong dan rawan celah keamanan.

## Tujuan (Goals)

*   **Integrasi penuh dengan data resmi MAGMA (100% sumber utama):** Memanfaatkan layanan terpilih MAGMA Open API V2 — pengecekan kerawanan 4 bencana di titik rumah (`my-location`), daftar & status gunung api aktif beserta laporan aktivitas/rekomendasi resmi, laporan gerakan tanah, kajian gempa bumi (termasuk penanda potensi tsunami), dan lapisan peta kawasan rawan publik — tanpa bergantung pada layanan luar BMKG.
*   **Kepatuhan penuh terhadap aturan lomba dan keselamatan informasi:** Setiap tampilan kebencanaan mencantumkan sumber `MAGMA Indonesia, PVMBG`, waktu pembaruan (dengan WIB/zona waktu asli yang jelas), dan keterangan bahwa aplikasi bukan kanal peringatan resmi PVMBG; status dan rekomendasi resmi ditampilkan apa adanya tanpa prediksi zona/radius aman buatan sendiri dan tanpa logo pemerintah.
*   **Rekomendasi persiapan spesifik dan dapat ditelusuri sumbernya:** Menghasilkan daftar Tas Siaga 3 × 24 jam dan panduan keselamatan mandiri berdasarkan gabungan **fakta lokasi MAGMA × profil kelompok rentan keluarga** (merujuk Buku Saku & Panduan Keluarga BNPB serta Permen ESDM 15/2011), dengan alasan pemicu yang jelas pada setiap barang dan tanpa diagnosis maupun resep obat medis.
*   **Ketangguhan saat panik dan saat internet mati:** Menyediakan tombol **Mode Darurat (1 ketuk)** yang langsung membuka langkah keselamatan 60 detik pertama (dengan 4 tombol pilih jenis bencana), daftar ambil cepat barang paling kritis, dan Kartu Darurat Keluarga tanpa internet — disertai pita peringatan transparan mengenai tanggal dan jam terakhir data MAGMA tersimpan.
*   **Nilai guna langsung bagi relawan & faskes tanpa celah privasi:** Seluruh profil keluarga dan catatan obat/alergi hanya disimpan di perangkat warga; relawan dan faskes menerima ringkasan melalui Kartu Darurat Keluarga (layar/cetak/kode QR padat `<= 250` karakter) dan halaman `/posko` tanpa internet untuk merekap kebutuhan posko.
*   **Dapat didemonstrasikan utuh dalam 90 detik di hari tenang:** Menyediakan 3 lokasi contoh nyata (mengambil data asli MAGMA) serta **Mode Simulasi Latihan Keluarga** terpisah yang memakai nama gunung fiktif (`Gunung Contoh (Simulasi Latihan — Fiktif)`) dan tombol uji tanpa internet agar tidak pernah mengubah atau memalsukan status gunung api asli.
*   **Siap kumpul sebelum 13 Desember 2026 pukul 23:59 WIB:** Aplikasi berjalan daring lewat koneksi aman (HTTPS), seluruh pustaka pembangunnya berlisensi sumber terbuka yang jelas, bersih dari kebocoran kunci rahasia di riwayat kerja (Git), dilengkapi daftar komponen/lisensi, hasil pemeriksaan keamanan paket (`npm audit`), dokumentasi penggunaan AI, dan video demo **90 detik**.

## Bukan Tujuan (Non-Goals)

*   **Bukan kanal peringatan dini resmi atau penentu perintah evakuasi:** Aplikasi tidak mendahului pengumuman PVMBG, tidak mengubah atau menafsirkan ulang tingkat aktivitas gunung api, dan tidak menggantikan perintah evakuasi resmi pemerintah daerah (sesuai Permen ESDM 15/2011).
*   **Bukan sistem peramal bahaya atau penunjuk arah jalan evakuasi:** Tidak menghitung radius aman buatan sendiri, arah abu vulkanik buatan sendiri, skor bahaya tandingan, maupun rute jalan evakuasi otomatis (berisiko mengarahkan ke jalan rusak/putus).
*   **Bukan alarm peringatan dini tsunami seketika:** Dokumentasi MAGMA Open API V2 tidak menyediakan saluran peringatan tsunami langsung yang berdiri sendiri, sehingga aplikasi tidak mengklaim sebagai sirene tsunami langsung.
*   **Bukan portal manajemen relawan, logistik masker, atau akun multi-pihak:** Tidak membuat login relawan/faskes, pengisian stok posko terpusat, halaman administrasi, maupun fitur unggah foto/berkas (yang dilarang tanpa autentikasi ketat dalam aturan lomba).
*   **Bukan pemilih wilayah bertingkat tanpa koordinat:** Tidak memakai daftar pilihan provinsi/kota/kecamatan bertingkat atau pengunduhan database ribuan kecamatan, karena layanan wilayah MAGMA tidak mengembalikan titik koordinat peta. Warga tanpa GPS cukup mengetuk titik di peta atau memilih lokasi contoh nyata.
*   **Bukan penyimpan data pribadi warga di server pusat:** Tidak menyimpan alamat persis, identitas keluarga, atau catatan medis warga di server pusat (tidak menggunakan database server untuk data pengguna).
*   **Bukan diagnosis medis atau pemberi resep obat:** Fitur obat hanya mencatat kebutuhan obat rutin dan alergi yang sudah diketahui keluarga sendiri agar tidak tertinggal.
*   **Bukan pengunduh peta massal untuk mode tanpa internet:** Tidak menyimpan potongan peta MAGMA/OpenStreetMap secara massal demi mematuhi aturan pemakaian wajar; peta dinonaktifkan rapi saat sinyal mati.
*   **Bukan pembuat saran dengan kecerdasan buatan (AI) di dalam aplikasi berjalan:** Tidak memanggil layanan AI berbayar saat aplikasi dipakai warga agar saran keselamatan bersifat deterministik, merujuk langsung pada Buku Saku BNPB & Permen ESDM 15/2011, berlisensi sumber terbuka, dan bekerja tanpa internet.
*   **Bukan integrasi wajib BMKG dan bukan aplikasi banyak bahasa:** Fokus penuh pada Bahasa Indonesia dan data resmi MAGMA (kajian gempa bumi sudah tersedia di MAGMA).

## Pertanyaan Terbuka (Open Questions)

*Seluruh pertanyaan terbuka telah diselesaikan oleh penulis (**Hafidz**, 12 Desember 2026):*
*   **Nama Resmi Aplikasi:** **Siaga Bencana (SIGANA)** (nama pendek: `SIGANA`).
*   **Arsitektur Sistem:** **Satu proyek utuh React/Vite + Node.js/Express** tanpa database file SQLite (memakai penyimpanan tiket masuk di pengaturan server `MAGMA_ACCESS_TOKEN` dan penyimpanan sementara di memori aktif server).

## Alur Utama Pengguna (Critical User Journeys / CUJs)

### CUJ 1: Persiapan Lokasi Rumah & Profil Keluarga di Hari Tenang
*   **Kondisi Awal (Given):** Warga membuka SIGANA di HP atau komputer dengan koneksi internet aktif.
*   **Tindakan (When):** Warga menentukan lokasi rumah (mengetuk titik di peta, memakai GPS perangkat, atau memilih 1 dari 3 lokasi contoh nyata), lalu menekan tombol **"Cek Kerawanan Lokasi"** dan mengisi profil keluarga (jumlah jiwa, bayi, balita, lansia, ibu hamil/menyusui, disabilitas, catatan obat rutin & alergi pribadi, daftar dokumen penting, kontak darurat, dan titik kumpul keluarga).
*   **Hasil yang Diharapkan (Then):**
    1. SIGANA menampilkan **Kotak Fakta Resmi MAGMA** (zona kerawanan gunung api `KRB I–III`, gerakan tanah/longsor, gempa bumi, dan tsunami di titik rumah; gunung api aktif terdekat dalam `<= 30 km` beserta tingkat aktivitas `Level I–IV` dan rekomendasi resmi; serta kajian gempa/longsor terdekat dalam `<= 150 km`) lengkap dengan sumber `MAGMA Indonesia, PVMBG`, jam pembaruan, dan keterangan bukan kanal resmi. Bila suatu lapisan kerawanan di `my-location` bernilai kosong (`null`), ditampilkan teks *"Tidak termasuk zona terpetakan — bukan jaminan bebas bahaya"*, bukan *"Aman"*.
    2. SIGANA menyusun **Daftar Tas Siaga 3 × 24 jam** dan **Panduan Kesiapsiagaan** (berlabel jelas non-resmi) di mana setiap barang menampilkan alasan pemicunya.
    3. Seluruh profil, daftar centang, dan ringkasan fakta terakhir otomatis tersimpan di penyimpanan lokal perangkat warga (tidak dikirim ke server pusat).

### CUJ 2: Memantau Pembaruan Resmi MAGMA Tanpa Salah Tafsir
*   **Kondisi Awal (Given):** Warga sudah memiliki lokasi rumah tersimpan dan membuka SIGANA saat ingin memantau kondisi gunung api, gerakan tanah, atau gempa bumi.
*   **Tindakan (When):** Warga membuka panel pemantauan peta dan daftar kabar resmi MAGMA.
*   **Hasil yang Diharapkan (Then):**
    1. Satu peta bersama Leaflet + OpenStreetMap menampilkan maksimal **1 lapisan kawasan rawan resmi MAGMA** yang dapat diganti-ganti langsung dari peramban (mematuhi aturan pemakaian wajar tanpa menarik potongan peta massal), disertai status terbaru gunung api, kajian gempa bumi (termasuk penanda `berpotensi_tsunami`), dan laporan gerakan tanah dari server perantara.
    2. Tingkat aktivitas gunung api (`Level I–IV`) dan teks rekomendasi resmi PVMBG ditampilkan persis apa adanya berdampingan dengan panduan persiapan keluarga (menegaskan perintah mengungsi tetap menunggu arahan pemerintah daerah sesuai Permen ESDM 15/2011).

### CUJ 3: Mode Darurat 1 Ketuk Saat Panik & Internet Mati
*   **Kondisi Awal (Given):** Terjadi guncangan gempa atau kondisi darurat; warga panik dan jaringan internet HP terputus total (atau warga belum sempat mengisi profil lengkap sebelumnya).
*   **Tindakan (When):** Warga membuka SIGANA yang sudah tersimpan di HP lalu menekan tombol mencolok **Mode Darurat**.
*   **Hasil yang Diharapkan (Then):**
    1. Aplikasi langsung terbuka dari penyimpanan offline HP tanpa layar putih atau pesan error jaringan; peta langsung diganti pemberitahuan rapi bahwa peta membutuhkan internet.
    2. Muncul pita peringatan transparan lengkap dengan atribusi wajib: *"Sumber: MAGMA Indonesia, PVMBG • Bukan kanal peringatan resmi PVMBG • Mode Tanpa Internet — Menampilkan data tersimpan pada [tanggal & jam WIB]. Bukan data langsung saat ini."*
    3. Layar menampilkan tampilan huruf besar kontras tinggi berisi 3 bagian: **(a) Aksi 60 Detik Pertama** dengan **4 tombol pilih cepat 1 ketuk** (`Gempa` / `Tsunami` / `Gunung Api` / `Longsor`, otomatis terpilih berdasarkan kerawanan tertinggi rumah atau `Gempa` sebagai bawaan bila profil belum diisi), **(b) Daftar Ambil Cepat** (4 barang prioritas: obat rutin, map dokumen penting, air minum, dan senter/peluit), dan **(c) Kartu Darurat Keluarga**.

### CUJ 4: Serah Terima Kartu Darurat Keluarga ke Relawan / Faskes di Posko (Tanpa Internet)
*   **Kondisi Awal (Given):** Keluarga telah tiba di posko pengungsian atau fasilitas kesehatan dengan jaringan internet terganggu.
*   **Tindakan (When):** Warga membuka **Kartu Darurat Keluarga** di HP (atau menunjukkan versi cetak/kode teks) dengan pilihan sakelar privasi medis yang disetujui warga, lalu relawan/petugas faskes membukanya di halaman **`/posko`** pada HP petugas (baik menempel kode teks kartu, memindai QR lewat kamera perangkat bila didukung peramban, maupun memilih tombol contoh kartu saat demo).
*   **Hasil yang Diharapkan (Then):**
    1. Data ringkas keluarga (nomor kartu unik, jumlah jiwa, rincian bayi/balita/lansia/ibu hamil-menyusui/disabilitas, catatan obat rutin & alergi jika disetujui, kontak darurat, dan wilayah kabupaten/kota asal) langsung terbaca di HP relawan tanpa butuh internet maupun akun masuk.
    2. Halaman `/posko` menolak kode rusak/tidak sah dengan aman, mencegah hitung ganda jika nomor kartu yang sama dimasukkan dua kali, dan langsung menjumlahkan **Rekap Kebutuhan Posko** secara lokal di perangkat relawan.

### CUJ 5: Mode Simulasi Latihan Keluarga & Demo Juri dalam 90 Detik
*   **Kondisi Awal (Given):** Juri (atau keluarga) membuka SIGANA pada hari tenang dari kota yang tidak sedang mengalami bencana.
*   **Tindakan (When):** Pengguna memilih salah satu dari **3 Lokasi Contoh Nyata** (untuk melihat data asli MAGMA secara langsung) atau mengaktifkan sakelar **Mode Simulasi Latihan Keluarga** (memakai nama fiktif `Gunung Contoh (Simulasi Latihan — Fiktif)`) serta tombol **Uji Mode Tanpa Internet**.
*   **Hasil yang Diharapkan (Then):**
    1. Selama simulasi latihan aktif, muncul pita mencolok `SIMULASI LATIHAN — BUKAN KONDISI NYATA (DATA FIKTIF)` dan tidak pernah menempelkan status buatan di atas nama gunung api asli Indonesia (mematuhi Ketentuan Teknis Bagian 8.6).
    2. Simulasi berjalan di memori sementara peramban tanpa menimpa data asli keluarga warga, dan tombol uji tanpa internet membuktikan Mode Darurat, Tas Siaga, Kartu QR, serta `/posko` tetap berjalan lancar dalam 90 detik.

--------------------------------------------------------------------------------

## Rencana Teknis / Arsitektur (Technical Plan)

SIGANA dibangun sebagai **Satu Proyek Utuh Berbasis TypeScript** (`React 19 + Vite 6` untuk tampilan warga yang siap tanpa internet, digabung dengan `Node.js 22 + Express 4` sebagai server perantara MAGMA) — **tanpa database file SQLite** agar bebas dari kendala instalasi bawaan sistem dan aman saat unggah ulang server. Seluruh pustaka pembangunnya berlisensi sumber terbuka yang jelas dan dipasang di satu server daring HTTPS.

### 1. Gambaran Alur Data Keseluruhan

```text
[HP Warga / Peramban Web — React 19 + Vite 6 + Mode Tanpa Internet (PWA)]
  │
  ├── (Disimpan 100% di HP Warga — TIDAK dikirim ke server pusat)
  │     • Profil keluarga (jumlah jiwa, kelompok rentan, obat rutin/alergi,
  │       dokumen penting, kontak darurat, titik kumpul, wilayah asal)
  │     • Daftar centang Tas Siaga 3x24 jam & salinan fakta terakhir MAGMA
  │     • Mesin Aturan Pasti (Fakta MAGMA × Profil Keluarga -> Daftar & Aksi 60 Detik)
  │     • Kartu Darurat Keluarga + Kode QR padat (SIG1|... <= 250 karakter)
  │
  ├── (Khusus saat ada internet — Peta Visual Saja, 1 Peta Bersama)
  │     └── Peta Leaflet + OpenStreetMap + 1 Lapisan Peta MAGMA (WMS Publik langsung)
  │
  └── (Khusus saat ada internet — Ambil Data Resmi via 3 Rute Internal)
        ▼
[Server Perantara SIGANA — Node.js 22 + Express 4]
  • Memakai MAGMA_ACCESS_TOKEN dari pengaturan aman (.env) sebagai tiket utama
  • Cadangan masuk otomatis (single-flight + jeda 65 menit) bila token kosong/401
  • Penyimpanan sementara di memori aktif server (10 menit kabar, 6 jam lokasi/daftar)
    + cadangan saat gangguan (isStale: true)
  • Membersihkan teks format web (HTML) memakai sanitize-html & menyeragamkan WIB
  • Memeriksa batas koordinat Indonesia & membulatkan ke 3 desimal (~110 meter)
        ▼
[Sistem Resmi MAGMA Indonesia — PVMBG (https://vsi.esdm.go.id/data)]

--------------------------------------------------------------------------------
[Di Posko / Faskes — 100% Tanpa Internet]
[HP Warga: Kartu Darurat + QR / Kode Teks] ──▶ [HP Relawan: Halaman /posko]
                                                 • Tempel kode / pindai kamera opsional / contoh
                                                 • Cek keabsahan + cegah hitung ganda (cardId)
                                                 • Simpan & jumlahkan Rekap Posko di HP petugas
```

### 2. Pemisahan 3 Lapisan Data (Menjaga Aturan Lomba & Privasi Warga)

1. **Lapisan 1 — Fakta Resmi MAGMA (Hanya-Baca dari Server Perantara):**
   Berisi data persis dari PVMBG beserta sumber `MAGMA Indonesia, PVMBG`, jam terbit asli, dan jam terakhir diambil server perantara. Aplikasi **tidak pernah** mengubah tingkat aktivitas gunung api (`Level I–IV`), tidak mencampur skala zona `KRB I–III` dengan `Level I–IV`, tidak membuat skor bahaya baru, dan tidak menyimpulkan *"Aman"* bila suatu nilai bernilai `null` atau gagal diambil.
2. **Lapisan 2 — Profil & Data Pribadi Keluarga (100% di Perangkat Warga):**
   Disimpan penuh di penyimpanan lokal peramban (`localStorage` dengan kunci `sigana_household_v1` dan nomor versi `CURRENT_SCHEMA_VERSION = 1`). Tidak ada akun masuk, tidak ada unggah berkas/foto, dan tidak ada data kesehatan atau koordinat persis yang disimpan di server pusat (server hanya menerima koordinat yang dibulatkan ke 3 desimal `~110 m` untuk pencarian zona dan tidak mencatat pasangan koordinat + alamat IP ke log).
3. **Lapisan 3 — Mesin Aturan Pasti Kesiapsiagaan (Berjalan di HP Warga, Berlabel Non-Resmi):**
   Menggunakan tabel aturan pasti yang merujuk **Buku Saku BNPB**, **Panduan Kesiapsiagaan Keluarga BNPB**, dan **Permen ESDM 15/2011** (tanpa layanan AI berbayar saat aplikasi berjalan). Seluruh hasilnya diberi label mencolok: *"Panduan Kesiapsiagaan SIGANA — Bukan Peringatan atau Perintah Evakuasi Resmi PVMBG"*.

### 3. Peta Sambungan ke Layanan Resmi MAGMA Open API V2 (100% MAGMA)

| Kebutuhan Aplikasi | Layanan Resmi MAGMA yang Dipakai | Lama Simpan Sementara | Aturan Pengamanan & Kesegaran Data |
| :--- | :--- | :--- | :--- |
| **Tiket masuk cadangan** | `POST /api/login/stakeholder` (`app_id` & `secret_key` di query) | Di `.env` (`MAGMA_ACCESS_TOKEN`) atau memori server | Hanya dipanggil bila `MAGMA_ACCESS_TOKEN` kosong atau ditolak `401`; memakai pengunci tunggal + jeda 65 menit & menghormati `Retry-After` pada `429`. Alamat query tidak pernah dicetak di log. |
| **Cek 4 bahaya di titik rumah** | `GET /api/public/geohazard/my-location` | 6 jam (per sel koordinat 3 desimal `~110 m`) | Publik (tanpa tiket masuk, batas 60/detik). Dijalankan hanya saat tombol *"Cek Kerawanan Lokasi"* ditekan. `null` dibedakan jelas dari gagal jaringan. |
| **Daftar & lokasi gunung api aktif** | `GET /api/v2/volcano/list` | 6 jam | Digabung dengan `/var` lewat kode `ga_code`; menyaring gunung terdekat dalam radius `<= 30 km` (atau yang masuk zona `volcano` dari `my-location`). |
| **Laporan aktivitas & rekomendasi gunung api** | `GET /api/v2/volcano/var` | 10 menit | Mengambil status `1–4` dan rekomendasi resmi PVMBG terbaru untuk semua gunung api dalam 1 panggilan. |
| **Laporan gerakan tanah (longsor)** | `GET /api/v2/ground-movement` | 10 menit | Halaman 1 (15 laporan nasional terbaru); memakai ringkasan teks 300 karakter & tautan ke situs MAGMA (menghindari menaikkan penghitung `hit` detail); disaring `<= 150 km` dengan pesan jujur bila kosong. |
| **Kajian gempa & penanda potensi tsunami** | `GET /api/v2/earthquake-tsunami` | 10 menit | Halaman 1 (15 kajian nasional terbaru); mengambil magnitudo, kedalaman, intensitas bila ada, `berpotensi_tsunami`, dan rekomendasi tersanitasi; disaring `<= 150 km` dengan pesan jujur bila kosong. |
| **Lapisan peta kawasan rawan (online)** | `GET /api/public/geohazard/map-layer/wms` | Tidak diunduh massal (tampil langsung di Leaflet) | Dipanggil langsung oleh Leaflet `GetMap` memakai `version=1.1.1`, `tiled=true`, `updateWhenIdle=true`, `keepBuffer=0`; maksimal 1 lapisan aktif (`pmbgi:KRB_GA_2023_KSP`, `pmbgi:zkgt_indonesia`, `pmbgi:krb_gempa_bumi_indonesia`, `pmbgi:krb_tsunami_indonesia`) dengan keterangan sumber OpenStreetMap & legenda warna statis. |

*(Catatan: Layanan daftar wilayah tanpa koordinat dan endpoint `/volcano/ven/latest` sengaja tidak dipakai untuk menjaga keringkasan dan keakuratan alur.)*

**Aturan Pita Data Kedaluwarsa (Ketentuan Teknis Bagian 8.4):** Pita peringatan kedaluwarsa tampil apabila **(a)** perangkat sedang offline / `simulatedOffline` aktif, **(b)** server mengembalikan salinan cadangan gangguan (`isStale: true`), atau **(c)** umur data kabar dinamis (`volcano/var`, `ground-movement`, `earthquake-tsunami`) melebihi **30 menit** (tidak dipicu oleh data peta statis yang memang disimpan sementara 6 jam).

### 4. Susunan Antarmuka Aplikasi (3 Tab Utama + 3 Mode Khusus)

1. **Tab 1 — Lokasi & Pantau Resmi MAGMA (Online, 1 Peta Bersama):** Satu peta interaktif Leaflet + OpenStreetMap (GPS, ketuk titik peta, atau 3 tombol lokasi contoh nyata) + sakelar memilih 1 lapisan peta MAGMA WMS + tombol **"Cek Kerawanan Lokasi"** + kartu hasil cek 4 bahaya rumah (`KRB I–III`, gerakan tanah, gempa, tsunami) dan daftar gunung api/gempa/longsor terdekat lengkap dengan `AttributionStrip`.
2. **Tab 2 — Profil Keluarga & Tas Siaga 3 × 24 Jam (Online & Tanpa Internet):** Pilihan cepat profil keluarga (jumlah jiwa, bayi, balita, lansia, ibu hamil/menyusui, disabilitas, catatan obat rutin & alergi, dokumen penting, kontak darurat, titik kumpul), persentase kesiapan tas siaga, daftar centang (`Daftar Ambil Cepat` & `Tas Siaga 3 × 24 Jam`) beserta alasan pemicu tiap barang, dan langkah keselamatan per bencana.
3. **Tab 3 — Kartu Darurat Keluarga (Online & Tanpa Internet):** Tampilan kartu siap baca & siap cetak + **kode QR padat (`SIG1|...`, maksimal 250 karakter)** + tombol salin kode teks + sakelar privasi **"Sertakan catatan medis (obat/alergi) di QR"**.
4. **Tombol Permanen — MODE DARURAT (1 Ketuk, 100% Tanpa Internet):** Mengambil alih seluruh layar menjadi tampilan huruf besar kontras tinggi berisi: `AttributionStrip` versi darurat + **4 tombol pilih bencana cepat** (`Gempa` / `Tsunami` / `Gunung Api` / `Longsor`) + **Aksi 60 Detik Pertama** + **Daftar Ambil Cepat** (4 barang kritis) + **Kartu Darurat Keluarga + QR**.
5. **Halaman Khusus — Posko & Faskes (`/posko`, 100% Tanpa Internet):** Halaman khusus relawan/petugas faskes. Mendukung **tempel kode teks kartu**, **tombol tambah contoh kartu**, dan **pindai kamera opsional** bila peramban mendukung `BarcodeDetector`, lengkap dengan pemeriksaan format `SIG1`, pembatasan angka wajar, pencegahan hitung ganda berdasarkan `cardId`, penyimpanan lokal di perangkat petugas (`sigana_posko_v1`), dan tombol reset rekap.
6. **Sakelar Terpisah — Mode Simulasi Latihan Keluarga & Uji Tanpa Internet:** Berjalan di memori sementara peramban memakai skenario fiktif (`Gunung Contoh (Simulasi Latihan — Fiktif)`) + sakelar `simulatedOffline` untuk memutus panggilan jaringan di dalam aplikasi sehingga alur demo 90 detik dapat diuji kapan saja tanpa menimpa data asli keluarga maupun mengubah data resmi MAGMA.

--------------------------------------------------------------------------------

## Persyaratan Non-Fungsional & Matriks Risiko

### Persyaratan Keamanan, Privasi, & Kepatuhan Lomba

*   **Keamanan & Privasi (Menjawab Ketentuan Teknis Bagian 7.1–7.5; bobot keamanan 7% dari 20% aspek Kualitas Implementasi Teknis):**
    - Kunci rahasia (`MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, `MAGMA_ACCESS_TOKEN`) hanya berada di server perantara via `.env`, tidak pernah masuk ke kode tampilan warga maupun riwayat Git; `.gitignore`, `.dockerignore`, dan `.env.example` disiapkan sejak tahap awal.
    - Masukan koordinat `lat`/`lng` diperiksa ketat (angka valid dalam batas wilayah Indonesia `-11.5..6.5` dan `94.5..141.5`) dan dibulatkan ke 3 desimal (`Math.round(v * 1000) / 1000`) sebelum diproses/disimpan sementara.
    - Seluruh teks format HTML dari MAGMA disaring di server menggunakan `sanitize-html` (hanya teks aman/paragraf dasar tanpa skrip atau tautan berbahaya).
    - Nol data pribadi warga disimpan di server pusat; tidak ada fitur unggah berkas dan tidak ada halaman administrasi.
    - Server Express memakai `helmet` (dengan aturan CSP yang mengizinkan peta `tile.openstreetmap.org`, `vsi.esdm.go.id`, dan gambar QR lokal `data:`), `app.set('trust proxy', 1)`, dan berjalan di alamat aman **HTTPS**.
*   **Kepatuhan Lisensi & Pengumpulan:**
    - Seluruh pustaka kode pembangun memakai lisensi sumber terbuka yang jelas (`MIT`, `Apache-2.0`, `BSD-2-Clause`) beserta peta OpenStreetMap (`ODbL`). Data resmi MAGMA Open API V2 tetap milik PVMBG (bukan lisensi sumber terbuka, sesuai Peraturan Bagian 9.9) dan didokumentasikan terpisah pada bagian sumber data di `./docs/DEPENDENCIES.md`.
    - Setiap komponen di `./docs/DEPENDENCIES.md` dicatat lengkap **nama, versi, sumber, dan jenis lisensinya** (Peraturan Bagian 6.5 & Ketentuan Teknis Bagian 10.7).

### Risiko, Batasan, & Mitigasi

| Risiko / Batasan Nyata | Dampak Jika Terjadi | Mitigasi di SIGANA |
| :--- | :--- | :--- |
| **Batas masuk MAGMA 1x/jam (`429`) saat server diunggah ulang** | Seluruh layanan `/api/v2/*` terkunci hingga 60 menit | Memakai `MAGMA_ACCESS_TOKEN` di pengaturan lingkungan server (`.env`) sebagai tiket utama sehingga server tidak perlu masuk ulang saat dimuat ulang; fungsi login hanya cadangan dengan kunci tunggal & jeda 65 menit. |
| **Mode tanpa internet dibuka sebelum aplikasi pernah dikunjungi online** | Rangka aplikasi/halaman `/posko` belum tersimpan di HP | Mendokumentasikan syarat **1× buka awal saat ada internet**, dan mengemas seluruh rute (`/` dan `/posko`) ke dalam daftar simpan awal Workbox (`navigateFallback: '/index.html'`). |
| **Daftar gempa/longsor MAGMA dibatasi 15 kejadian nasional per halaman** | Kejadian di provinsi pengguna bisa tertimpa kejadian di pulau lain | Menyaring halaman 1 dalam radius `<= 150 km` dari rumah dan menampilkan pesan transparan bila tidak ada di 15 laporan nasional terbaru (tidak memanggil banyak halaman berulang agar kuota 5.000/hari aman). |
| **QR terlalu rapat, kamera ditolak, kartu dipindai 2×, atau terbaca orang lain** | Gagal pindai di posko gelap, rekap dobel, atau bocor info obat | Memadatkan QR ke teks datar `SIG1\|...` (`<= 250` karakter), menyediakan jalur tempel kode teks manual + tombol contoh, mencegah hitung ganda lewat `cardId`, dan menyediakan sakelar privasi medis. |
| **Titik rumah di luar poligon peta MAGMA (`null`) atau jaringan lambat (*lie-fi*)** | Berbahaya bila dianggap "Aman", atau layar macet memutar | Membedakan `null` ("Tidak termasuk zona terpetakan — bukan jaminan bebas bahaya") dari error jaringan; memasang batas tunggu 5 detik yang beralih rapi ke cadangan cache + pita kedaluwarsa. |

--------------------------------------------------------------------------------

## Alternatif yang Dipertimbangkan (Alternatives Considered)

### Alternatif A: Portal Koordinasi Multi-Pihak (Warga + Pengungsi + Faskes + Relawan + Penyedia Masker)
*   **Kelebihan:** Terlihat mencakup rantai penanganan bencana dari hulu ke hilir dalam satu tempat.
*   **Kekurangan:** Membutuhkan akun banyak peran, pengelolaan stok langsung, dan menambah celah keamanan unggah berkas/halaman administrasi dalam tenggat singkat, serta berisiko kosong datanya saat demo.
*   **Alasan Penolakan:** Ditolak oleh penulis; digantikan **Kartu Darurat Keluarga + Halaman Posko (`/posko`) Tanpa Internet**.

### Alternatif B: Pengiriman Kabar Otomatis Seketika (*Webhook*) Sebelum Pengumuman Resmi Pemerintah
*   **Kelebihan:** Secara teori bisa memberi tahu warga lebih awal.
*   **Kekurangan:** Melanggar **Ketentuan Teknis Bagian 8.3 & 8.6** (larangan mengubah, menafsirkan ulang, atau menyajikan status tidak sesuai sumber resmi — berisiko dinyatakan tidak memenuhi syarat penilaian), dan dokumentasi MAGMA Open API V2 memang tidak menyediakan layanan tersebut.
*   **Alasan Penolakan:** Ditolak karena melanggar aturan lomba dan tidak didukung oleh MAGMA.

### Alternatif C: Menyimpan Profil Keluarga, Alamat Persis, dan Catatan Obat di Server Pusat
*   **Kelebihan:** Data bisa dipulihkan bila warga berganti perangkat saat online.
*   **Kekurangan:** Menimbulkan risiko besar perlindungan data pribadi (UU PDP No. 27/2022), memperluas risiko audit keamanan lomba, dan gagal diakses saat internet mati.
*   **Alasan Penolakan:** Ditolak; seluruh data keluarga disimpan 100% di HP warga.

### Alternatif D: Mewajibkan Penggabungan Data Gempa BMKG Sejak Awal
*   **Kelebihan:** Menambah catatan gempa kecil di luar kajian gempa MAGMA.
*   **Kekurangan:** Menambah titik rawan error dari pihak luar, kewajiban atribusi/lisensi tambahan, dan tidak menambah nilai pada aspek integrasi MAGMA (20%), padahal kajian gempa bumi sudah tersedia langsung di MAGMA.
*   **Alasan Penolakan:** Ditolak oleh penulis; SIGANA berfokus 100% pada data resmi MAGMA.

### Alternatif E: Memakai Kecerdasan Buatan (AI) di Dalam Aplikasi Berjalan
*   **Kelebihan:** Kalimat saran bisa dibuat lebih bebas untuk berbagai pertanyaan pengguna.
*   **Kekurangan:** Berisiko mengeluarkan saran medis/keselamatan yang meleset, tidak berjalan saat internet mati, dan umumnya memakai layanan berbayar non-sumber-terbuka.
*   **Alasan Penolakan:** Ditolak; digantikan mesin aturan deterministik berbasis Buku Saku BNPB & Permen ESDM 15/2011.

### Alternatif F: Mengunduh Potongan Peta Secara Massal untuk Mode Tanpa Internet
*   **Kelebihan:** Peta tetap bisa digeser saat sinyal mati.
*   **Kekurangan:** Melanggar ketentuan pemakaian wajar peta MAGMA (larangan penarikan potongan peta massal) serta memberatkan penyimpanan HP warga.
*   **Alasan Penolakan:** Ditolak; digantikan ringkasan teks kondisi bahaya rumah yang ringan beserta jam pembaruan terakhir.

### Alternatif G: Memakai Nama Kerja Lama yang Mengandung Kata "MAGMA"
*   **Kelebihan:** Langsung mengaitkan nama dengan sumber data lomba.
*   **Kekurangan:** Berisiko memberi kesan keliru seolah-olah aplikasi merupakan kanal resmi milik PVMBG (dilarang pada Ketentuan Teknis Bagian 8.5).
*   **Alasan Penolakan:** Ditolak oleh penulis; diganti resmi menjadi **Siaga Bencana (SIGANA)** sambil tetap mencantumkan `Sumber: MAGMA Indonesia, PVMBG` di setiap tampilan kebencanaan.

### Alternatif H: Arsitektur Dua Proyek Terpisah (React + Python FastAPI) atau Kerangka Server Penuh (Django/Laravel)
*   **Kelebihan:** Memisahkan bahasa olah data (Python) atau menyediakan kerangka server lengkap sejak awal.
*   **Kekurangan:** Dua proyek terpisah menggandakan pekerjaan pemasangan daring, dua audit paket, dan pengaturan komunikasi lintas-alamat; kerangka server penuh kurang alami untuk Mode Darurat & `/posko` tanpa internet.
*   **Alasan Penolakan:** Ditolak oleh penulis; dipilih satu proyek utuh `React/Vite + Node.js/Express`.

### Alternatif I: Memakai Database File SQLite & Antrean Jeda 3 Detik Lintas-Semua-Layanan
*   **Kelebihan:** Token tersimpan di file lokal dan permintaan ke MAGMA diberi jarak waktu kaku.
*   **Kekurangan:** Database file SQLite berisiko terhapus jika wadah aplikasi dijalankan di server sementara saat pengumpulan cepat dan menambah ketergantungan paket native; sementara antrean jeda 3 detik lintas-layanan membuat 4–5 permintaan awal memakan 12–18 detik sehingga selalu gagal melewati batas tunggu 5 detik.
*   **Alasan Penolakan:** Ditolak; diganti `MAGMA_ACCESS_TOKEN` di `.env` + memori aktif server + penyimpanan sementara per layanan (cukup mencegah polling `< 3 detik` tanpa memblokir permintaan berbeda).

### Alternatif J: Pemilih Wilayah Bertingkat Tanpa Koordinat, Endpoint `/volcano/ven/latest`, & Pemindai Kamera WASM Berat
*   **Kelebihan:** Dropdown Provinsi/Kab/Kec terlihat familiar, dan pemindai kamera pihak ketiga berjalan di lebih banyak peramban lama.
*   **Kekurangan:** Layanan daftar wilayah MAGMA tidak menyediakan koordinat peta (sehingga buntu saat memanggil `my-location` tanpa mengunduh ribuan data titik kecamatan eksternal); `/volcano/ven/latest` hanya mengembalikan 1 kejadian nasional yang sudah terwakili di `/var`; dan pustaka kamera WASM memperbesar berkas simpan offline serta rawan gagal saat demo tanpa kamera.
*   **Alasan Penolakan:** Ditolak untuk menjaga keringkasan sebelum tenggat 13 Desember 2026; lokasi tanpa GPS memakai ketuk peta + 3 lokasi contoh nyata, dan `/posko` mengutamakan tempel kode teks + contoh kartu + `BarcodeDetector` bawaan bila tersedia.

--------------------------------------------------------------------------------

## Sumber Pendukung & Rencana Pengembangan Lanjutan

*   **Sumber Pendukung Proyek:**
    - [PROJECT_CONTEXT.md](../../PROJECT_CONTEXT.md) — konteks lomba, klarifikasi klinik 10 Desember 2026, dan bobot penilaian.
    - [RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md](../../RESEARCH_KESIAPSIAGAAN_PASCA_EVAKUASI.md) — bukti lapangan Semeru/Cianjur/Palu/Lewotobi/Marapi, rujukan Buku Saku BNPB, dan Permen ESDM 15/2011.
    - Peraturan dan Ketentuan serta Ketentuan Teknis dan Keamanan MAGMA API Hackathon 2026 (`Peraturan_MAGMA_API_Hack_2026.docx.txt`).
    - [MAGMA_API_REFERENCE.md](../MAGMA_API_REFERENCE.md) — ringkasan layanan, kolom data, tipe respons, dan batas kuota resmi MAGMA Open API V2 untuk kebutuhan pembangunan SIGANA.
    - Dokumentasi resmi [MAGMA Open API V2](https://documenter.getpostman.com/view/8106830/2sBY4Mu1rW#intro).
*   **Potensi Pengembangan Pasca-Lomba (Untuk Aspek Keberlanjutan 15%):**
    - Penambahan foto kamera pantau (CCTV) gunung api resmi MAGMA (`/api/v2/volcano/visual`) langsung di kartu pemantauan gunung api terdekat.
    - Dukungan banyak bahasa daerah dan bahasa Inggris untuk wisatawan di kawasan gunung api dan pesisir.
    - Ekspor rekap kebutuhan posko dari halaman `/posko` dalam format file tabel siap kirim (CSV) ke BPBD/Dinas Kesehatan begitu sinyal internet pulih kembali.

--------------------------------------------------------------------------------

## Rencana Implementasi Rinci (Detailed Implementation Plan)

Seluruh paket, struktur data, aturan pasti, berkas target, dan tahapan pengerjaan di bawah ini dikunci agar dapat langsung dibangun tanpa keputusan desain tambahan.

### 1. Daftar Pustaka & Versi yang Dipakai (100% Sumber Terbuka)

*   **Runtime & Bahasa:** Node.js `22` (`node:22-alpine`), `typescript` (`^5.7.2`, Apache-2.0), `tsx` (`^4.19.2`, MIT).
*   **Tampilan Warga & Mode Tanpa Internet:** `react` (`^19.0.0`, MIT), `react-dom` (`^19.0.0`, MIT), `leaflet` (`^1.9.4`, BSD-2-Clause), `qrcode` (`^1.5.4`, MIT), `vite` (`^6.0.3`, MIT), `vite-plugin-pwa` (`^0.21.1`, MIT), `@vitejs/plugin-react` (`^4.3.4`, MIT).
*   **Server Perantara & Keamanan:** `express` (`^4.21.2`, MIT), `helmet` (`^8.0.0`, MIT), `sanitize-html` (`^2.14.0`, MIT).
*   **Pengujian & Tipe:** `vitest` (`^2.1.8`, MIT), `@types/express`, `@types/leaflet`, `@types/node`, `@types/qrcode`, `@types/react`, `@types/react-dom`, `@types/sanitize-html` (seluruhnya MIT).
*   **Gaya Tampilan:** CSS murni terstruktur (`./client/src/styles.css`) tanpa tambahan kerangka CSS eksternal untuk menjaga kecepatan bangun dan ukuran berkas offline tetap kecil.

### 2. Kontrak Data & Rute Server Baku

#### Rute Server Express (`./server/index.ts`)
1.  `GET /api/health` → `{ ok: true, tokenSource: 'env' | 'login_cache' | 'missing', lastSync: { volcano, earthquake, groundMovement, myLocation } }` (tidak pernah mengembalikan isi token/kunci).
2.  `GET /api/hazards/summary` → Mengembalikan data nasional tercache (`volcanoes[]`, `earthquakes[]`, `groundMovements[]`, `fetchedAt`, `isStale`).
3.  `GET /api/hazards/location?lat=<number>&lng=<number>` → Memvalidasi `lat` (`-11.5..6.5`) dan `lng` (`94.5..141.5`), membulatkan ke 3 desimal (`Math.round(v * 1000) / 1000`), lalu mengembalikan `OfficialHazardSnapshot` (fakta `my-location` untuk titik rumah + gunung api terdekat `<= 30 km` + kajian gempa & gerakan tanah terdekat `<= 150 km`).
4.  `GET *` (selain `/api/*`) → Mengembalikan `./dist/client/index.html` (SPA fallback agar muat ulang langsung pada `/posko` tidak mengembalikan 404).

#### Struktur Data Bersama (`./shared/preparedness.ts`)
*   `CURRENT_SCHEMA_VERSION = 1` (disimpan di `localStorage` kunci `sigana_household_v1` dan `sigana_posko_v1`).
*   `OfficialHazardSnapshot`: `{ mode: 'live' | 'simulation', location: { lat, lng, provinsi, kabKota }, myLocation: { fetchedAt, isStale, failed, volcano: { namobj, indga, remark } | null, groundMovement: { unsur, wilayah, zona } | null, earthquake: { kelas, namobj } | null, tsunami: { unsur, wilayah, tahun } | null }, nearestVolcano: { code, name, distanceKm, statusLevel, statusLabel, recommendation, updatedAtWib } | null, nearestEarthquake: { id, title, distanceKm, magnitude, depthKm, intensity, tsunamiPotential, recommendation, updatedAtWib } | null, nearestGroundMovement: { id, title, distanceKm, vulnerability, excerpt, recommendation, url, updatedAtWib } | null, feedMeta: { fetchedAtWib, isStale, isOlderThan30m } }`.
*   `FamilyProfile`: `{ schemaVersion: 1, householdCount: number, infants: number, toddlers: number, elderly: number, pregnantOrNursing: number, disabilities: number, routineMedsAndAllergies: string, importantDocs: string[], emergencyContact: string, meetingPoint: string, regionLabel: string, includeMedicalInQr: boolean }`.
*   `ChecklistItem`: `{ id: string, tier: 'ambil_cepat' | 'tas_siaga_72_jam', label: string, reasonTag: string }`.
*   `ActionGuide60s`: `{ hazardType: 'gempa' | 'tsunami' | 'gunung_api' | 'longsor', title: string, steps: string[], officialNote: string }`.
*   `TriageQrPayload` (Format teks padat `<= 250` karakter): `SIG1|<cardId>|<total>|<bayi>|<balita>|<lansia>|<hamilMenyusui>|<disabilitas>|<wilayahMax25>|<kontakMax25>|<medisMax80>` (tanda `|` dan baris baru dari input pengguna dibersihkan; saat `includeMedicalInQr === false`, kolom `<medis>` dikosongkan menjadi `-`; saat dipindai/ditempel di `/posko`, tiap angka divalidasi `0..50` dan `cardId` mencegah hitung ganda).

#### Matriks Aturan Pasti Tas Siaga & Aksi 60 Detik (`./shared/preparedness.ts`)
*   **4 Barang Prioritas `ambil_cepat` (<60 detik):** (1) Catatan & persediaan obat rutin pribadi (jika diisi), (2) Map kedap air dokumen penting (`importantDocs`), (3) Air minum darurat, (4) Senter & peluit.
*   **Pemicu Tambahan `tas_siaga_72_jam`:**
    - *Dasar BNPB 3 × 24 jam (selalu ada):* Makanan tahan lama 3 hari, P3K standar, uang tunai secukupnya, pakaian ganti & jas hujan, powerbank.
    - *Gunung Api (`myLocation.volcano != null` atau `nearestVolcano <= 30 km`):* Masker N95/partikulat, kacamata pelindung debu, penutup wadah air bersih; jika `statusLevel >= 3` (Siaga/Awas) tampilkan pengingat persiapan mengungsi menunggu arahan pemda (Permen ESDM 15/2011).
    - *Gerakan Tanah (`groundMovement != null` atau `nearestGroundMovement <= 150 km`):* Sepatu alas kuat, senter kepala, kantong pelindung elektronik; pesan waspada tanda retakan tanah saat hujan lebat.
    - *Gempa Bumi (`earthquake != null` atau `nearestEarthquake <= 150 km`):* Peluit darurat, sarung tangan kerja, alas kaki di samping tempat tidur.
    - *Tsunami (`tsunami != null` atau `nearestEarthquake.tsunamiPotential === true`):* Tas jinjing ultra-ringan siap lari ke tempat tinggi (prioritas kecepatan di atas beban barang).
    - *Pengubah Kelompok Rentan:* `infants > 0` → popok, pakaian hangat, selimut & kebutuhan makan bayi; `toddlers > 0` → makanan balita & mainan penenang; `elderly > 0` → selimut ekstra, alat bantu jalan/kacamata, pengingat obat kronis; `pregnantOrNursing > 0` → buku KIA, kain gendong, nutrisi ibu; `disabilities > 0` → catatan alat bantu khusus & pendamping evakuasi; `routineMedsAndAllergies` terisi → daftar obat rutin 3–7 hari & kartu alergi.
*   **4 Aksi 60 Detik Mode Darurat:** `gempa` (Lindungi kepala di bawah meja kokoh / jauh dari kaca → tunggu guncangan berhenti → baru keluar bawa Tas Siaga menuju titik kumpul), `tsunami` (Setelah gempa kuat/lama di pesisir, segera bergerak ke tempat lebih tinggi tanpa menunggu sirene), `gunung_api` (Gunakan masker & kacamata, tutup rumah dari abu, pantau status resmi PVMBG & ikuti perintah evakuasi BPBD/Pemda), `longsor` (Segera menjauh dari lereng curam/aliran sungai saat hujan lebat atau muncul retakan/suara gemuruh).

### 3. Tahapan Pengerjaan & Daftar Berkas (~17 Berkas Target)

#### Tahap 0 — Kebersihan Repo & Fondasi Proyek
1. **`./.gitignore`** *(Buat Baru)* — Memblokir `NDA_hackathon2026.pdf`, `Klinik MAGMA Api Hackathon 2026.zip`, `.env`, `design_draft.md`, `dist/`, dan `node_modules/`.
2. **`./.dockerignore`** *(Buat Baru)* — Memblokir file NDA, arsip chat klinik, `.env`, `.git/`, dan `node_modules/` agar tidak masuk ke kemasan Docker.
3. **`./.env.example`** *(Buat Baru)* — Contoh pengaturan: `PORT=3000`, `NODE_ENV=development`, `MAGMA_ACCESS_TOKEN=`, `MAGMA_APP_ID=`, `MAGMA_SECRET_KEY=`.
4. **`./package.json`** & **`./tsconfig.json`** *(Buat Baru)* — Mendefinisikan seluruh paket berlisensi sumber terbuka di atas serta skrip `dev`, `build`, `start`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), dan `audit` (`npm audit --omit=dev --audit-level=high`).
5. **`./vite.config.ts`** *(Buat Baru)* — Mengatur `root: 'client'`, `build.outDir: '../dist/client'`, proxy `/api` saat pengembangan ke port server, serta `vite-plugin-pwa` (nama `Siaga Bencana (SIGANA)`, `short_name: 'SIGANA'`, `navigateFallback: '/index.html'`, `navigateFallbackDenylist: [/^\/api\//]`, dan aturan `NetworkOnly` untuk `vsi.esdm.go.id` WMS serta `tile.openstreetmap.org` agar tidak menarik peta massal).
6. **`./Dockerfile`** *(Buat Baru)* — Wadah `node:22-alpine` tanpa penyimpanan file lokal yang membangun tampilan warga dan menjalankan server Express pada `PORT`.
*   *Titik Uji Tahap 0:* `npm install && npm run typecheck` berjalan tanpa error.

#### Tahap 1 — Kontrak Data, Mesin Aturan Pasti, Kode QR, & Pengujian Inti
7. **`./shared/preparedness.ts`** *(Buat Baru)* — Berisi seluruh tipe data baku (`OfficialHazardSnapshot`, `FamilyProfile`, `ChecklistItem`, `ActionGuide60s`, `TriageQrPayload`), konstanta `CURRENT_SCHEMA_VERSION = 1`, matriks aturan BNPB/Permen ESDM 15/2011, pengemas/pemvalidasi kode teks QR `SIG1|...`, daftar **3 lokasi contoh nyata** (Gunung Marapi/Semeru/Lewotobi dinamis atau titik referensi Indonesia, zona longsor Banjarnegara/Bogor, pesisir Palu/Padang), dan 1 skenario **Mode Simulasi Latihan** fiktif (`Gunung Contoh (Simulasi Latihan — Fiktif)`).
8. **`./tests/core.test.ts`** *(Buat Baru)* — Menguji seluruh kombinasi 4 bencana × 6 kelompok rentan, memastikan data kosong (`null`) tidak pernah memunculkan kata `"Aman"`, memastikan panjang QR `<= 250` karakter, sakelar privasi menghapus `<medis>`, dan kode QR palsu/angka negatif ditolak.
*   *Titik Uji Tahap 1:* `npm test` lulus 100% pada `tests/core.test.ts`.

#### Tahap 2 — Server Perantara MAGMA & Pengujian Tiruan
9. **`./server/magma.ts`** *(Buat Baru)* — Mengelola token (`MAGMA_ACCESS_TOKEN` utama + cadangan `POST /api/login/stakeholder` dengan pengunci tunggal, jeda 65 menit, dan `Retry-After` pada `429`), penyimpanan sementara di memori aktif (`Map` TTL 10 menit / 6 jam + cadangan `isStale: true` pada timeout 5 detik), validasi `lat`/`lng` Indonesia & pembulatan 3 desimal, pembersihan HTML memakai `sanitize-html`, penyeragaman jam WIB/zona asli, dan perhitungan jarak Haversine.
10. **`./server/index.ts`** *(Buat Baru)* — Menjalankan Express dengan `helmet` (CSP izin peta OSM, MAGMA WMS, dan `data:`), `app.set('trust proxy', 1)`, 3 rute `/api/health`, `/api/hazards/summary`, `/api/hazards/location`, penyajian berkas `dist/client`, serta `GET *` fallback ke `index.html`.
11. **`./tests/proxy.test.ts`** *(Buat Baru)* — Menguji validasi koordinat, pembulatan 3 desimal, sanitasi HTML berbahaya, pengunci login tunggal, dan cadangan `isStale: true` **100% menggunakan `fetch` tiruan** (tidak pernah menembak server MAGMA asli saat tes).
*   *Titik Uji Tahap 2:* `npm test && npm run typecheck` lulus 100%.

#### Tahap 3 — Tampilan Warga, Mode Darurat, & Halaman `/posko` Tanpa Internet
12. **`./client/index.html`**, **`./client/src/styles.css`**, **`./client/public/icon-192.png`**, **`./client/public/icon-512.png`**, & **`./client/src/main.tsx`** *(Buat Baru)* — Judul halaman `Siaga Bencana (SIGANA)`, tampilan responsif kontras tinggi ramah layar HP, ikon aplikasi, dan pendaftaran penyimpan offline PWA.
13. **`./client/src/store/localStore.ts`** *(Buat Baru)* — Menyimpan profil warga (`sigana_household_v1`) dan rekap posko (`sigana_posko_v1`) secara aman di `localStorage`, memulihkan data rusak dengan aman, memeriksa `CURRENT_SCHEMA_VERSION`, dan mencegah hitung ganda lewat `cardId`.
14. **`./client/src/components/AttributionStrip.tsx`** *(Buat Baru)* — Menampilkan pita sumber `MAGMA Indonesia, PVMBG`, jam pembaruan WIB, disclaimer bukan kanal resmi PVMBG, tanpa logo pemerintah, serta pita status **Mode Tanpa Internet / Data >30 Menit** dan pita **SIMULASI LATIHAN — BUKAN KONDISI NYATA**.
15. **`./client/src/components/MapAndSetup.tsx`** *(Buat Baru)* — **Tab 1**: Satu peta bersama Leaflet + OpenStreetMap (dengan `version=1.1.1`, `tiled=true`, `updateWhenIdle=true`, `keepBuffer=0`, legenda statis, dan penanganan `tileerror` saat offline) + GPS/ketuk peta/3 lokasi contoh nyata + hasil resmi 4 bahaya rumah & kejadian terdekat.
16. **`./client/src/components/PreparednessTab.tsx`** *(Buat Baru)* — **Tab 2 & Tab 3**: Pengisian profil kelompok rentan, daftar Tas Siaga 3 × 24 jam + alasan tiap barang, panduan keselamatan per bencana, serta **Kartu Darurat Keluarga** (tampilan cetak, QR `qrcode`, salin kode teks, sakelar privasi medis).
17. **`./client/src/components/EmergencyOverlay.tsx`** & **`./client/src/components/PoskoPage.tsx`** & **`./client/src/App.tsx`** *(Buat Baru)* — Layar **Mode Darurat 1 Ketuk** (4 tombol pilih bencana + 60 detik aksi + 4 barang ambil cepat + Kartu QR + `AttributionStrip`), halaman **`/posko`** offline (tempel kode teks, tombol contoh kartu, opsional `BarcodeDetector`, rekap posko, tombol reset), serta pengatur navigasi utama + sakelar simulasi fiktif + tombol `Uji Mode Tanpa Internet` (`simulatedOffline`).
*   *Titik Uji Tahap 3:* `npm run build && npm run typecheck && npm test` lulus tanpa error.

#### Tahap 4 — Dokumentasi Wajib Lomba, Audit Keamanan, Pemasangan HTTPS, & Demo 90 Detik
18. **`./README.md`**, **`./docs/DEPENDENCIES.md`**, **`./docs/SECURITY_SCAN.md`**, **`./docs/AI_USAGE.md`**, & **`./docs/DEMO_SCRIPT.md`** *(Buat Baru)* — Dokumentasi lengkap aplikasi untuk juri, tabel komponen sumber terbuka + atribusi terpisah data PVMBG, lampiran hasil `npm audit`, catatan penggunaan asisten AI, dan naskah video demo **90 detik**.

### 4. Rencana Pengujian & Verifikasi Akhir (Sebelum 13 Des 2026, 23:59 WIB)

*   **Bangun & Uji Otomatis:** `npm run typecheck`, `npm test`, dan `npm run build` lulus 100% dengan panggilan tiruan.
*   **Pemeriksaan Keamanan Paket & Kebersihan Riwayat Git:**
    - Menjalankan `npm audit --omit=dev --audit-level=high` dan mencatat hasilnya di `./docs/SECURITY_SCAN.md`.
    - Menjalankan `git ls-files` dan `git log -S` untuk memastikan **nol** jejak `MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, `MAGMA_ACCESS_TOKEN`, `NDA_hackathon2026.pdf`, `Klinik MAGMA Api Hackathon 2026.zip`, dan `.env` di seluruh riwayat commit.
*   **Uji Nyata Daring (HTTPS) & Mode Tanpa Internet:**
    - Mengakses `/api/health` dan halaman utama di alamat HTTPS untuk memastikan peta OSM + WMS MAGMA, cek titik rumah, serta pengisian profil berjalan normal.
    - Mengaktifkan Mode Pesawat / mematikan koneksi internet peramban, lalu **memuat ulang** halaman `/` dan `/posko` langsung di peramban untuk membuktikan Mode Darurat, Tas Siaga, Kartu QR, dan `/posko` tetap tampil utuh dengan pita peringatan data tersimpan.
    - Menguji Mode Simulasi Latihan untuk memastikan pita `SIMULASI LATIHAN — BUKAN KONDISI NYATA (DATA FIKTIF)` tampil jelas dan data asli keluarga tidak berubah.
*   **Rekam Video Demo 90 Detik:** Mengikuti `./docs/DEMO_SCRIPT.md`.

--------------------------------------------------------------------------------

## Glosarium (Penjelasan Istilah dengan Bahasa Sederhana)

*   **MAGMA / PVMBG:** PVMBG adalah lembaga pemerintah di bawah Kementerian ESDM yang memantau gunung api, gempa bumi, tsunami, dan tanah longsor di Indonesia. MAGMA adalah sistem resmi tempat seluruh data kebencanaan itu diterbitkan.
*   **BNPB & BPBD:** BNPB adalah Badan Nasional Penanggulangan Bencana di tingkat pusat (penerbit *Buku Saku* standar Tas Siaga 3 × 24 jam). BPBD adalah Badan Penanggulangan Bencana Daerah di tingkat provinsi atau kabupaten/kota yang mengeluarkan arahan evakuasi lapangan bersama pemerintah daerah.
*   **Permen ESDM 15/2011:** Peraturan resmi pemerintah tentang arti tingkat aktivitas gunung api (Normal, Waspada, Siaga, Awas) yang menegaskan bahwa perintah mengungsi dikeluarkan pemerintah daerah berdasarkan rekomendasi teknis PVMBG.
*   **KRB vs. Tingkat Aktivitas Gunung Api:** KRB (Kawasan Rawan Bencana) adalah peta wilayah berisiko di sekitar gunung api, gempa, atau tsunami (skala I–III untuk gunung api). Tingkat Aktivitas adalah status aktif gunung api saat ini (Level I Normal, II Waspada, III Siaga, IV Awas). Keduanya berbeda dan tidak boleh dicampur.
*   **ZKGT (Zona Kerentanan Gerakan Tanah):** Peta resmi dari PVMBG yang menunjukkan tingkat kerawanan suatu wilayah terhadap tanah longsor.
*   **Kelompok Rentan:** Anggota keluarga yang membutuhkan perhatian dan perlengkapan khusus saat darurat, yaitu bayi, balita, lansia, ibu hamil, ibu menyusui, penyandang disabilitas, dan penderita penyakit yang butuh obat rutin harian.
*   **ISPA & Hipertensi:** ISPA adalah gangguan infeksi saluran pernapasan (sering meningkat di pengungsian akibat debu/abu vulkanik); hipertensi adalah tekanan darah tinggi yang memerlukan obat rutin harian.
*   **Titik Koordinat (`lat` / `lng`) & Pembulatan 3 Desimal:** Sepasang angka lintang dan bujur lokasi di peta. Membulatkan hingga 3 angka di belakang koma berarti mengecek area sekitar `~110 meter` agar alamat rumah persis milik warga tetap terjaga privasinya.
*   **Server Perantara & Memori Aktif Server:** Komputer pusat milik aplikasi SIGANA yang mengambil data dari MAGMA secara sopan dan menyimpannya sementara di memori cepat komputer (RAM) agar kunci rahasia panitia tidak bocor ke HP warga dan batas kuota MAGMA terjaga — tanpa perlu memasang database file terpisah.
*   **`MAGMA_ACCESS_TOKEN`:** Tiket izin masuk jangka panjang dari MAGMA yang disimpan di pengaturan aman server agar SIGANA tidak perlu masuk berulang kali saat server diperbarui (mengingat batas resmi hanya 1 kali masuk berhasil per jam).
*   **Pengunci Tunggal (*Single-Flight Lock*):** Pengatur antrean di server perantara agar jika banyak warga membuka aplikasi bersamaan di detik yang sama, server cukup meminta data ke MAGMA satu kali saja.
*   **Sanitasi HTML:** Proses membersihkan teks laporan dari MAGMA yang masih mengandung kode format halaman web (`sanitize-html`) agar tampil rapi dan aman dari sisipan kode berbahaya.
*   **Leaflet, OpenStreetMap, & WMS:** Alat peta interaktif (Leaflet) dan peta dasar dunia (OpenStreetMap) yang bersifat sumber terbuka, tempat 1 lapisan gambar peta kawasan rawan MAGMA (WMS dengan aturan `version=1.1.1` dan `tiled=true`) ditempelkan saat ada internet.
*   **PWA (Aplikasi Web Siap Tanpa Internet) & `navigateFallback`:** Teknologi web standar yang membuat halaman aplikasi tersimpan otomatis di HP setelah dibuka 1 kali saat online, dan mengarahkan semua halaman (termasuk `/posko`) agar tetap terbuka walau jaringan mati total.
*   **Kode QR:** Kotak pola hitam-putih berisi teks ringkas kebutuhan keluarga (`SIG1|...`) agar mudah dibaca atau dipindai petugas posko/faskes tanpa butuh internet.
*   **HTTPS & `helmet` (CSP):** HTTPS adalah sambungan situs terenkripsi (wajib untuk mode offline dan keamanan lomba); `helmet` adalah pelindung standar server web agar peramban hanya memuat peta dan skrip dari sumber yang diizinkan.
*   **TypeScript & `schemaVersion`:** TypeScript memeriksa kecocokan bentuk data sebelum aplikasi dijalankan; `schemaVersion` adalah nomor versi pada data tersimpan di HP warga agar aplikasi tetap aman saat struktur data diperbarui.
*   **`npm audit`, `.gitignore`, & `.dockerignore`:** `npm audit` memeriksa daftar komponen aplikasi terhadap basis data kerentanan yang sudah diketahui; `.gitignore` dan `.dockerignore` adalah daftar larangan agar berkas rahasia (NDA, arsip klinik, dan `.env`) tidak pernah ikut masuk ke riwayat kerja Git maupun kemasan `Dockerfile`.
*   **`Dockerfile` & Riwayat Kerja (Git):** `Dockerfile` adalah resep otomatis untuk mengemas aplikasi agar mudah dipasang di server daring HTTPS; Git adalah buku catatan otomatis seluruh perkembangan kode yang wajib diserahkan ke panitia.
